import { z } from 'zod';
import {
  ALL_TOOL_SLUGS,
  buildRobotsTxt,
  buildSitemapXml,
  resolveSiteBaseUrl,
} from './data/siteRoutes.ts';

export interface WorkerEnv {
  ASSETS?: Fetcher;
  APP_URL?: string;
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  CONTACT_RECIPIENT_EMAIL?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  TASKLUME_ADMIN_TOKEN?: string;
  GOOGLE_SITE_VERIFICATION?: string;
  ALLOWED_ORIGINS?: string;
}

const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
const GROQ_FALLBACK_MODEL = 'openai/gpt-oss-20b';
const DEFAULT_GEMINI_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const MAX_JSON_BODY_BYTES = 131_072; // 128 KB

const AI_WINDOW_MS = 60_000;
const AI_MAX_REQUESTS = 15;
const GENERAL_WINDOW_MS = 60_000;
const GENERAL_MAX_REQUESTS = 60;
const DUPLICATE_FEEDBACK_WINDOW_MS = 60_000;

// Per-isolate sliding window and short-lived operational caches
const rateLimitMap = new Map<string, number[]>();
const providerCooldownUntil = new Map<'groq' | 'gemini', number>();
const recentFeedbackFingerprints = new Map<string, number>();

export const memoryFeedback: Array<{
  id: string;
  name?: string;
  email?: string;
  subject: string;
  message: string;
  toolSlug?: string;
  createdAt: string;
}> = [];

export const memoryUsageCounts = new Map<string, { views: number; completions: number; errors: number }>();

const TOOL_SLUG_SET = new Set<string>(ALL_TOOL_SLUGS);

class HttpRequestError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return 'unknown';
}

function checkRateLimit(key: string, windowMs: number, maxRequests: number): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    rateLimitMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);

  if (rateLimitMap.size > 2000) {
    for (const [k, list] of rateLimitMap.entries()) {
      if (list.every((ts) => now - ts >= windowMs)) {
        rateLimitMap.delete(k);
      }
    }
  }
  return true;
}

function sanitizeErrorMessage(message: string): string {
  return message
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[redacted]')
    .replace(/\b(AIza[0-9A-Za-z_-]{15,}|gsk_[0-9A-Za-z_-]{15,}|re_[0-9A-Za-z_-]{15,}|sk-[0-9A-Za-z_-]{15,})\b/g, '[redacted]');
}

function getCorsHeaders(request: Request, env: WorkerEnv, isAdminRoute = false): Record<string, string> {
  const origin = request.headers.get('origin')?.trim();
  if (!origin) return {};

  const requestOrigin = new URL(request.url).origin;
  const configuredOrigin = resolveSiteBaseUrl(env.APP_URL);
  const extraOrigins = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const allowedSet = new Set([requestOrigin, ...extraOrigins]);
  if (configuredOrigin) allowedSet.add(configuredOrigin);

  if (!allowedSet.has(origin)) {
    return {};
  }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': isAdminRoute ? 'GET, OPTIONS' : 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': isAdminRoute ? 'Content-Type, Authorization' : 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(
  status: number,
  payload: unknown,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      ...extraHeaders,
    },
  });
}

async function readJsonBody(request: Request): Promise<unknown> {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (
    contentType &&
    !contentType.includes('application/json') &&
    !contentType.includes('+json') &&
    !contentType.includes('text/plain')
  ) {
    throw new HttpRequestError(415, 'Unsupported Content-Type. Expected application/json.');
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_JSON_BODY_BYTES) {
      throw new HttpRequestError(413, 'Request payload exceeds 128 KB limit.');
    }
  }

  if (!request.body) {
    return {};
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        await reader.cancel().catch(() => {});
        throw new HttpRequestError(413, 'Request payload exceeds 128 KB limit.');
      }
      chunks.push(value);
    }
  }

  if (totalBytes === 0) return {};

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const raw = new TextDecoder().decode(combined).trim();
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpRequestError(400, 'Invalid JSON payload.');
  }
}

async function constantTimeEquals(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const viewA = new Uint8Array(hashA);
  const viewB = new Uint8Array(hashB);
  let diff = a.length ^ b.length;
  for (let i = 0; i < viewA.length; i += 1) {
    diff |= viewA[i] ^ viewB[i];
  }
  return diff === 0;
}

function getAvailableProviders(env: WorkerEnv) {
  return {
    groq: Boolean(env.GROQ_API_KEY?.trim()),
    gemini: Boolean(env.GEMINI_API_KEY?.trim()),
  };
}

function isProviderInCooldown(provider: 'groq' | 'gemini'): boolean {
  const until = providerCooldownUntil.get(provider);
  if (!until) return false;
  if (Date.now() >= until) {
    providerCooldownUntil.delete(provider);
    return false;
  }
  return true;
}

function isTransientOrFallbackError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('429') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('too many requests') ||
    lower.includes('503') ||
    lower.includes('504') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('timeout') ||
    lower.includes('aborted') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  );
}

async function callGeminiChat(
  env: WorkerEnv,
  systemInstruction: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<{ text: string; model: string }> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const configuredGeminiModel = env.GEMINI_MODEL?.trim();
  const modelsToTry = configuredGeminiModel
    ? [configuredGeminiModel, ...DEFAULT_GEMINI_MODELS.filter((m) => m !== configuredGeminiModel)]
    : [...DEFAULT_GEMINI_MODELS];

  const contents = messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
            'User-Agent': 'aistudio-build',
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 1200,
            },
          }),
          signal: AbortSignal.timeout(15_000),
        },
      );

      const rawBody = await res.text().catch(() => '');
      const contentType = (res.headers.get('content-type') || '').toLowerCase();

      if (!res.ok) {
        const looksLikeHtml = contentType.includes('text/html') || /^\s*<!doctype|^\s*<html/i.test(rawBody);
        const detail = looksLikeHtml
          ? 'Upstream gateway returned HTML instead of JSON'
          : sanitizeErrorMessage(rawBody.slice(0, 180));
        throw new Error(`Gemini returned HTTP ${res.status}${detail ? `: ${detail}` : ''}`);
      }

      const data = JSON.parse(rawBody) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const text = (data.candidates?.[0]?.content?.parts || [])
        .map((part) => part.text || '')
        .join('')
        .trim();

      if (!text) {
        throw new Error('Gemini returned an empty response');
      }

      return { text, model };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const lower = lastError.message.toLowerCase();
      const canRetry =
        lower.includes('404') ||
        lower.includes('not found') ||
        isTransientOrFallbackError(lastError.message);
      if (!canRetry) {
        throw lastError;
      }
    }
  }

  throw lastError || new Error('Gemini request failed');
}

async function callOpenAiCompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
): Promise<string> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 1200,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const rawBody = await res.text().catch(() => '');

  if (!res.ok) {
    const looksLikeHtml = contentType.includes('text/html') || /^\s*<!doctype|^\s*<html/i.test(rawBody);
    const summary = looksLikeHtml
      ? 'Upstream gateway returned HTML instead of JSON'
      : sanitizeErrorMessage(rawBody.slice(0, 160));
    throw new Error(`Provider returned HTTP ${res.status}${summary ? `: ${summary}` : ''}`);
  }

  if (contentType.includes('text/html') || /^\s*<!doctype|^\s*<html/i.test(rawBody)) {
    throw new Error('Upstream provider returned HTML instead of API JSON');
  }

  let data: {
    choices?: Array<{ message?: { content?: string } }>;
  };
  try {
    data = JSON.parse(rawBody) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
  } catch {
    throw new Error('Upstream provider returned malformed non-JSON payload');
  }

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('Provider returned an empty completion');
  }
  return content;
}

async function callGroqChat(
  env: WorkerEnv,
  systemInstruction: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<{ text: string; model: string }> {
  const apiKey = env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured');
  }

  const primaryModel = env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const modelsToTry =
    primaryModel === GROQ_FALLBACK_MODEL ? [primaryModel] : [primaryModel, GROQ_FALLBACK_MODEL];
  const fullMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemInstruction },
    ...messages,
  ];

  let lastError: Error | null = null;
  for (const model of modelsToTry) {
    try {
      const text = await callOpenAiCompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        apiKey,
        model,
        fullMessages,
      );
      return { text, model };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const lower = lastError.message.toLowerCase();
      const canRetryNextModel =
        lower.includes('model_not_found') ||
        lower.includes('model not found') ||
        lower.includes('decommission') ||
        lower.includes('unsupported model') ||
        lower.includes('404') ||
        isTransientOrFallbackError(lastError.message);
      if (!canRetryNextModel) {
        throw lastError;
      }
    }
  }

  throw lastError || new Error('Groq request failed');
}

async function runChatWithFallback(
  env: WorkerEnv,
  preferredProvider: 'auto' | 'gemini' | 'groq',
  systemInstruction: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<{
  output: string;
  model: string;
  provider: string;
  primaryProvider: string;
  fallbackUsed: boolean;
  attemptedProviders: string[];
}> {
  const available = getAvailableProviders(env);
  const defaultPriority: Array<'groq' | 'gemini'> = ['groq', 'gemini'];
  const baseOrder: Array<'groq' | 'gemini'> =
    preferredProvider === 'auto'
      ? defaultPriority
      : [preferredProvider, ...defaultPriority.filter((p) => p !== preferredProvider)];

  const configuredOrder = baseOrder.filter((p) => available[p]);
  if (configuredOrder.length === 0) {
    throw new HttpRequestError(
      503,
      'No AI provider keys are configured on the server. All 30 core browser tools continue to work without an API key.',
    );
  }

  const readyProviders = configuredOrder.filter((p) => !isProviderInCooldown(p));
  const cooledProviders = configuredOrder.filter((p) => isProviderInCooldown(p));
  const activeOrder = [...readyProviders, ...cooledProviders];
  const primaryProvider = configuredOrder[0];

  const attemptedProviders: string[] = [];
  const errors: string[] = [];

  for (const provider of activeOrder) {
    attemptedProviders.push(provider);
    try {
      if (provider === 'groq') {
        const result = await callGroqChat(env, systemInstruction, messages);
        return {
          output: result.text,
          model: result.model,
          provider: 'groq',
          primaryProvider,
          fallbackUsed: provider !== primaryProvider,
          attemptedProviders,
        };
      }
      if (provider === 'gemini') {
        const result = await callGeminiChat(env, systemInstruction, messages);
        return {
          output: result.text,
          model: result.model,
          provider: 'gemini',
          primaryProvider,
          fallbackUsed: provider !== primaryProvider,
          attemptedProviders,
        };
      }
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Unknown upstream error';
      const safeMessage = sanitizeErrorMessage(rawMessage);
      if (isTransientOrFallbackError(safeMessage)) {
        providerCooldownUntil.set(provider, Date.now() + 60_000);
      }
      errors.push(`${provider}: ${safeMessage}`);
    }
  }

  throw new HttpRequestError(502, `AI providers are temporarily unavailable (${errors.join('; ')})`);
}

function sanitizeHeaderField(value?: string): string {
  return (value || '').replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendResendEmail(
  env: WorkerEnv,
  recipient: string,
  entry: {
    id: string;
    name?: string;
    email?: string;
    subject: string;
    message: string;
    toolSlug?: string;
    createdAt: string;
  },
): Promise<{ sent: boolean; provider?: 'resend'; error?: string }> {
  const resendKey = env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return { sent: false };
  }

  const safeSubject = sanitizeHeaderField(entry.subject).slice(0, 150);
  const safeName = sanitizeHeaderField(entry.name || 'Tasklume Visitor').slice(0, 100);
  const safeReplyTo = entry.email ? sanitizeHeaderField(entry.email).slice(0, 150) : undefined;
  const emailSubject = `[Tasklume Contact] ${safeSubject}`;

  const plainBody = [
    `New Tasklume Contact Message`,
    `--------------------------------`,
    `Reference ID: ${entry.id}`,
    `From Name: ${safeName}`,
    `Reply Email: ${safeReplyTo || 'Not provided'}`,
    ...(entry.toolSlug ? [`Tool: ${sanitizeHeaderField(entry.toolSlug)}`] : []),
    `Submitted At: ${entry.createdAt}`,
    ``,
    `Message:`,
    entry.message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.6;">
      <h2 style="margin: 0 0 12px; color: #1d4ed8;">New Tasklume Contact Message</h2>
      <p style="margin: 4px 0;"><strong>From:</strong> ${escapeHtml(safeName)}${safeReplyTo ? ` (${escapeHtml(safeReplyTo)})` : ''}</p>
      <p style="margin: 4px 0;"><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p>
      ${entry.toolSlug ? `<p style="margin: 4px 0;"><strong>Tool:</strong> ${escapeHtml(entry.toolSlug)}</p>` : ''}
      <p style="margin: 4px 0 16px; color: #64748b; font-size: 12px;">Reference: ${escapeHtml(entry.id)} · ${escapeHtml(entry.createdAt)}</p>
      <div style="padding: 14px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc; white-space: pre-wrap;">${escapeHtml(entry.message)}</div>
    </div>
  `;

  try {
    const fromAddress = env.RESEND_FROM_EMAIL?.trim() || 'Tasklume Contact <onboarding@resend.dev>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        ...(safeReplyTo ? { reply_to: safeReplyTo } : {}),
        subject: emailSubject,
        text: plainBody,
        html: htmlBody,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return {
        sent: false,
        error: `Email API error (${res.status}): ${sanitizeErrorMessage(errText.slice(0, 120))}`,
      };
    }

    return { sent: true, provider: 'resend' };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? sanitizeErrorMessage(err.message) : 'Resend delivery failed',
    };
  }
}

const aiProcessSchema = z.object({
  mode: z.enum(['summarize', 'improve', 'email', 'simplify']),
  text: z
    .string()
    .trim()
    .min(10, 'Please enter at least 10 characters.')
    .max(25_000, 'Input exceeds 25,000 characters.'),
  style: z.string().trim().max(60).optional(),
  provider: z.enum(['auto', 'gemini', 'groq']).default('auto'),
});

const aiDiscoverSchema = z.object({
  query: z.string().trim().min(3, 'Describe what you want to accomplish.').max(500, 'Query is too long.'),
  provider: z.enum(['auto', 'gemini', 'groq']).default('auto'),
});

const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z
    .string()
    .trim()
    .min(1, 'Message content cannot be empty.')
    .max(16_000, 'Individual message exceeds 16,000 characters.'),
});

const aiChatSchema = z
  .object({
    messages: z
      .array(chatMessageSchema)
      .min(1, 'Provide at least one message.')
      .max(30, 'Conversation exceeds 30 messages.')
      .optional(),
    message: z
      .string()
      .trim()
      .min(1, 'Message cannot be empty.')
      .max(25_000, 'Message exceeds 25,000 characters.')
      .optional(),
    prompt: z
      .string()
      .trim()
      .min(1, 'Prompt cannot be empty.')
      .max(25_000, 'Prompt exceeds 25,000 characters.')
      .optional(),
    systemInstruction: z.string().trim().max(2_000, 'System instruction exceeds 2,000 characters.').optional(),
    provider: z.enum(['auto', 'gemini', 'groq']).default('auto'),
  })
  .superRefine((data, ctx) => {
    const hasMessages = Array.isArray(data.messages) && data.messages.length > 0;
    const hasSingleText = Boolean(data.message || data.prompt);
    if (!hasMessages && !hasSingleText) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide either a non-empty messages array or a message/prompt string.',
      });
      return;
    }

    if (hasMessages) {
      const hasUserTurn = data.messages!.some((m) => m.role === 'user');
      if (!hasUserTurn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Messages must include at least one user message.',
        });
      }
      const totalLength = data.messages!.reduce((acc, m) => acc + m.content.length, 0);
      if (totalLength > 32_000) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Total conversation size exceeds 32,000 characters.',
        });
      }
    }
  });

const feedbackSchema = z.object({
  name: z.string().trim().max(100).optional(),
  email: z.string().trim().email('Enter a valid email address.').max(150).optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Please enter a subject.').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
  toolSlug: z.string().trim().max(120).optional(),
  website: z.string().max(120).optional(), // Optional honeypot field
});

const usageEventSchema = z.object({
  toolSlug: z.string().trim().min(2).max(120),
  eventType: z.enum(['view', 'complete', 'error']),
  processingMode: z.enum(['local', 'server-ai']).default('local'),
});

export function getHealthPayload(env: WorkerEnv) {
  const providers = getAvailableProviders(env);
  const recipient = env.CONTACT_RECIPIENT_EMAIL?.trim() || DEFAULT_CONTACT_RECIPIENT;
  return {
    status: 'ok',
    runtime: 'cloudflare-worker',
    aiConfigured: providers.gemini || providers.groq,
    groqModel: env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL,
    providers,
    emailConfigured: Boolean(env.RESEND_API_KEY?.trim()),
    emailProvider: env.RESEND_API_KEY?.trim() ? 'resend' : null,
    contactRecipient: recipient,
  };
}

export function getAiStatusPayload(env: WorkerEnv) {
  const providers = getAvailableProviders(env);
  const primaryOrder = ['groq', 'gemini'] as const;
  const activePrimary = primaryOrder.find((p) => providers[p]) || null;
  return {
    available: providers.gemini || providers.groq,
    primaryProvider: activePrimary,
    groqModel: env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL,
    priorityOrder: primaryOrder,
    providers,
    cooldowns: {
      groq: isProviderInCooldown('groq'),
      gemini: isProviderInCooldown('gemini'),
    },
  };
}

export async function handleWorkerApiOrSeo(request: Request, env: WorkerEnv): Promise<Response | null> {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  if (pathname === '/robots.txt' && (method === 'GET' || method === 'HEAD')) {
    const baseUrl = resolveSiteBaseUrl(env.APP_URL);
    return new Response(method === 'HEAD' ? null : buildRobotsTxt(baseUrl), {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (pathname === '/sitemap.xml' && (method === 'GET' || method === 'HEAD')) {
    const baseUrl = resolveSiteBaseUrl(env.APP_URL);
    return new Response(method === 'HEAD' ? null : buildSitemapXml(baseUrl), {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (!pathname.startsWith('/api/')) {
    return null;
  }

  const isAdminRoute = pathname === '/api/admin/stats';
  const corsHeaders = getCorsHeaders(request, env, isAdminRoute);

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        ...corsHeaders,
        'Cache-Control': 'no-store',
      },
    });
  }

  const ip = getClientIp(request);

  try {
    if (pathname === '/api/health') {
      if (method !== 'GET') {
        return jsonResponse(405, { error: 'Method not allowed. Use GET.' }, { Allow: 'GET', ...corsHeaders });
      }
      return jsonResponse(200, getHealthPayload(env), corsHeaders);
    }

    if (pathname === '/api/ai/status') {
      if (method !== 'GET') {
        return jsonResponse(405, { error: 'Method not allowed. Use GET.' }, { Allow: 'GET', ...corsHeaders });
      }
      return jsonResponse(200, getAiStatusPayload(env), corsHeaders);
    }

    if (pathname === '/api/ai/process') {
      if (method !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed. Use POST.' }, { Allow: 'POST', ...corsHeaders });
      }
      if (!checkRateLimit(`ai:${ip}`, AI_WINDOW_MS, AI_MAX_REQUESTS)) {
        return jsonResponse(
          429,
          { error: 'Rate limit exceeded. Please wait a minute before sending another AI request.' },
          corsHeaders,
        );
      }

      const body = await readJsonBody(request);
      const parsed = aiProcessSchema.safeParse(body);
      if (!parsed.success) {
        return jsonResponse(
          400,
          { error: parsed.error.issues[0]?.message || 'Invalid request input.' },
          corsHeaders,
        );
      }

      const { mode, text, style, provider } = parsed.data;
      let systemInstruction =
        'You are a clear, concise writing utility. Return only the processed output with no conversational preamble.';
      let userPrompt = text;

      if (mode === 'summarize') {
        const format = style || 'concise bullet points';
        systemInstruction = `Summarize the user's text in ${format}. Preserve factual accuracy, omit filler, and do not invent facts not present in the source text.`;
        userPrompt = `Source text:\n\n${text}`;
      } else if (mode === 'improve') {
        const tone = style || 'clear and natural';
        systemInstruction = `Improve the grammar, clarity, flow, and punctuation of the user's writing while keeping their original meaning. Use a ${tone} tone. Return only the revised text.`;
        userPrompt = `Original draft:\n\n${text}`;
      } else if (mode === 'email') {
        const tone = style || 'professional and polite';
        systemInstruction = `Rewrite the user's email draft into a ${tone} email with a clean subject line suggestion at the top and well-structured paragraphs. Keep all key details intact.`;
        userPrompt = `Email draft:\n\n${text}`;
      } else if (mode === 'simplify') {
        const level = style || 'plain everyday English';
        systemInstruction = `Rewrite the user's text into ${level}. Use shorter sentences and simpler vocabulary without losing the core meaning. Return only the simplified text.`;
        userPrompt = `Complex text:\n\n${text}`;
      }

      const result = await runChatWithFallback(env, provider, systemInstruction, [
        { role: 'user', content: userPrompt },
      ]);
      return jsonResponse(
        200,
        {
          output: result.output,
          provider: result.provider,
          primaryProvider: result.primaryProvider,
          fallbackUsed: result.fallbackUsed,
          attemptedProviders: result.attemptedProviders,
        },
        corsHeaders,
      );
    }

    if (pathname === '/api/ai/discover') {
      if (method !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed. Use POST.' }, { Allow: 'POST', ...corsHeaders });
      }
      if (!checkRateLimit(`ai:${ip}`, AI_WINDOW_MS, AI_MAX_REQUESTS)) {
        return jsonResponse(
          429,
          { error: 'Rate limit exceeded. Try local search or wait a minute.' },
          corsHeaders,
        );
      }

      const body = await readJsonBody(request);
      const parsed = aiDiscoverSchema.safeParse(body);
      if (!parsed.success) {
        return jsonResponse(
          400,
          { error: parsed.error.issues[0]?.message || 'Invalid query.' },
          corsHeaders,
        );
      }

      const { query, provider } = parsed.data;
      const systemInstruction = `You are the Tasklume tool router. Given a user goal, recommend up to 3 tool slugs from this exact allowlist: ${ALL_TOOL_SLUGS.join(', ')}. Respond strictly as JSON: {"recommendations":[{"slug":"tool-slug","reason":"short 1-sentence reason"}]}.`;

      const result = await runChatWithFallback(env, provider, systemInstruction, [
        { role: 'user', content: `User goal: ${query}` },
      ]);
      const jsonMatch = result.output.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return jsonResponse(502, { error: 'Unable to parse AI tool suggestions.' }, corsHeaders);
      }
      const parsedJson = JSON.parse(jsonMatch[0]) as {
        recommendations?: Array<{ slug?: string; reason?: string }>;
      };
      const validRecs = (parsedJson.recommendations || [])
        .filter((r) => typeof r.slug === 'string' && TOOL_SLUG_SET.has(r.slug))
        .slice(0, 3)
        .map((r) => ({
          slug: r.slug!,
          reason: typeof r.reason === 'string' ? r.reason.slice(0, 200) : 'Recommended for your task.',
        }));

      return jsonResponse(
        200,
        {
          recommendations: validRecs,
          provider: result.provider,
          primaryProvider: result.primaryProvider,
          fallbackUsed: result.fallbackUsed,
        },
        corsHeaders,
      );
    }

    if (pathname === '/api/ai/chat') {
      if (method !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed. Use POST.' }, { Allow: 'POST', ...corsHeaders });
      }
      if (!checkRateLimit(`ai:${ip}`, AI_WINDOW_MS, AI_MAX_REQUESTS)) {
        return jsonResponse(
          429,
          { error: 'Rate limit exceeded. Please wait a minute before sending another chat message.' },
          corsHeaders,
        );
      }

      const body = await readJsonBody(request);
      const parsed = aiChatSchema.safeParse(body);
      if (!parsed.success) {
        return jsonResponse(
          400,
          { error: parsed.error.issues[0]?.message || 'Invalid chat request payload.' },
          corsHeaders,
        );
      }

      const { messages, message, prompt, systemInstruction, provider } = parsed.data;
      const systemParts: string[] = [
        'You are the Tasklume assistant. Provide clear, accurate, concise answers.',
      ];
      if (systemInstruction) {
        systemParts.push(systemInstruction);
      }

      const normalizedMessages: Array<{ role: 'user' | 'assistant'; content: string }> = [];
      if (messages && messages.length > 0) {
        for (const entry of messages) {
          if (entry.role === 'system') {
            systemParts.push(entry.content);
          } else {
            normalizedMessages.push({ role: entry.role, content: entry.content });
          }
        }
      } else {
        const singleText = (message || prompt || '').trim();
        normalizedMessages.push({ role: 'user', content: singleText });
      }

      const result = await runChatWithFallback(
        env,
        provider,
        systemParts.join('\n\n'),
        normalizedMessages,
      );

      return jsonResponse(
        200,
        {
          reply: result.output,
          output: result.output,
          message: {
            role: 'assistant',
            content: result.output,
          },
          provider: result.provider,
          model: result.model,
          primaryProvider: result.primaryProvider,
          fallbackUsed: result.fallbackUsed,
          attemptedProviders: result.attemptedProviders,
        },
        corsHeaders,
      );
    }

    if (pathname === '/api/feedback') {
      if (method !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed. Use POST.' }, { Allow: 'POST', ...corsHeaders });
      }
      if (!checkRateLimit(`general:${ip}`, GENERAL_WINDOW_MS, GENERAL_MAX_REQUESTS)) {
        return jsonResponse(
          429,
          { error: 'Too many submissions. Please try again shortly.' },
          corsHeaders,
        );
      }

      const body = await readJsonBody(request);
      const parsed = feedbackSchema.safeParse(body);
      if (!parsed.success) {
        return jsonResponse(
          400,
          { error: parsed.error.issues[0]?.message || 'Invalid feedback payload.' },
          corsHeaders,
        );
      }

      // Honeypot check: quietly return 202 without sending email or storing spam
      if (parsed.data.website && parsed.data.website.trim().length > 0) {
        return jsonResponse(202, { ok: true, id: crypto.randomUUID(), emailSent: false }, corsHeaders);
      }

      const fingerprint = `${ip}:${parsed.data.subject.toLowerCase()}:${parsed.data.message.slice(0, 120).toLowerCase()}`;
      const now = Date.now();
      const lastSeen = recentFeedbackFingerprints.get(fingerprint);
      if (lastSeen && now - lastSeen < DUPLICATE_FEEDBACK_WINDOW_MS) {
        return jsonResponse(
          429,
          { error: 'This message was already submitted a moment ago. Please wait before resending.' },
          corsHeaders,
        );
      }
      recentFeedbackFingerprints.set(fingerprint, now);
      if (recentFeedbackFingerprints.size > 500) {
        for (const [k, ts] of recentFeedbackFingerprints.entries()) {
          if (now - ts >= DUPLICATE_FEEDBACK_WINDOW_MS) {
            recentFeedbackFingerprints.delete(k);
          }
        }
      }

      const recipient = env.CONTACT_RECIPIENT_EMAIL?.trim();
      if (!recipient) {
        return jsonResponse(503, { error: 'Contact email recipient is not configured on the server.' }, corsHeaders);
      }
      if (!env.RESEND_API_KEY?.trim()) {
        return jsonResponse(503, { error: 'Email delivery is not configured yet. Please try again later.' }, corsHeaders);
      }

      const entry = {
        id: crypto.randomUUID(),
        name: parsed.data.name || undefined,
        email: parsed.data.email || undefined,
        subject: parsed.data.subject,
        message: parsed.data.message,
        toolSlug: parsed.data.toolSlug || undefined,
        createdAt: new Date().toISOString(),
      };

      const emailResult = await sendResendEmail(env, recipient, entry);
      if (!emailResult.sent) {
        return jsonResponse(502, { error: 'The message could not be delivered. Please try again later.' }, corsHeaders);
      }

      memoryFeedback.unshift(entry);
      if (memoryFeedback.length > 200) memoryFeedback.pop();

      return jsonResponse(
        201,
        {
          ok: true,
          id: entry.id,
          emailSent: true,
          emailProvider: 'resend',
        },
        corsHeaders,
      );
    }

    if (pathname === '/api/events') {
      if (method !== 'POST') {
        return jsonResponse(405, { error: 'Method not allowed. Use POST.' }, { Allow: 'POST', ...corsHeaders });
      }
      if (!checkRateLimit(`events:${ip}`, GENERAL_WINDOW_MS, 120)) {
        return jsonResponse(429, { error: 'Too many events' }, corsHeaders);
      }

      const body = await readJsonBody(request);
      const parsed = usageEventSchema.safeParse(body);
      if (!parsed.success) {
        return jsonResponse(400, { error: 'Invalid event payload' }, corsHeaders);
      }

      const { toolSlug, eventType } = parsed.data;
      const current = memoryUsageCounts.get(toolSlug) || { views: 0, completions: 0, errors: 0 };
      if (eventType === 'view') current.views += 1;
      if (eventType === 'complete') current.completions += 1;
      if (eventType === 'error') current.errors += 1;
      memoryUsageCounts.set(toolSlug, current);

      return jsonResponse(202, { accepted: true }, corsHeaders);
    }

    if (pathname === '/api/admin/stats') {
      if (method !== 'GET') {
        return jsonResponse(405, { error: 'Method not allowed. Use GET.' }, { Allow: 'GET', ...corsHeaders });
      }
      const expectedToken = env.TASKLUME_ADMIN_TOKEN?.trim();
      if (!expectedToken) {
        return jsonResponse(
          503,
          { error: 'Admin stats endpoint is disabled until TASKLUME_ADMIN_TOKEN is configured.' },
          corsHeaders,
        );
      }

      const authHeader = request.headers.get('authorization') || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token || !(await constantTimeEquals(token, expectedToken))) {
        return jsonResponse(401, { error: 'Unauthorized' }, corsHeaders);
      }

      return jsonResponse(
        200,
        {
          feedbackCount: memoryFeedback.length,
          recentFeedback: memoryFeedback.slice(0, 20),
          toolUsage: Object.fromEntries(memoryUsageCounts),
        },
        corsHeaders,
      );
    }

    return jsonResponse(404, { error: 'API route not found.' }, corsHeaders);
  } catch (err) {
    if (err instanceof HttpRequestError) {
      return jsonResponse(err.statusCode, { error: sanitizeErrorMessage(err.message) }, corsHeaders);
    }
    const message = err instanceof Error ? sanitizeErrorMessage(err.message) : 'Unexpected server error.';
    return jsonResponse(500, { error: message }, corsHeaders);
  }
}
