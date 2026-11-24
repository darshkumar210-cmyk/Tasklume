import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const GROQ_MODEL =
  process.env.GROQ_MODEL || "openai/gpt-oss-120b";

const GROQ_FALLBACK_MODEL = "openai/gpt-oss-20b";
export const CONTACT_RECIPIENT =
  process.env.CONTACT_RECIPIENT_EMAIL?.trim() || 'darshkumar210@gmail.com';

// Rate limit store (sliding window in-memory per IP)
const rateLimitMap = new Map<string, number[]>();
export const AI_WINDOW_MS = 60_000;
export const AI_MAX_REQUESTS = 15;
export const GENERAL_WINDOW_MS = 60_000;
export const GENERAL_MAX_REQUESTS = 60;

export const memoryFeedback: Array<{
  id: string;
  name?: string;
  email?: string;
  subject: string;
  message: string;
  toolSlug?: string;
  createdAt: string;
}> = [];

export const memoryUsageCounts = new Map<string, { views: number; completions: number }>();

export const ALL_TOOL_SLUGS = [
  'pdf-merger',
  'pdf-splitter',
  'pdf-compressor',
  'pdf-page-extractor',
  'pdf-page-organizer',
  'pdf-to-images',
  'image-compressor',
  'image-resizer',
  'image-format-converter',
  'image-cropper',
  'image-color-picker',
  'image-to-base64',
  'word-counter',
  'character-counter',
  'case-converter',
  'duplicate-line-remover',
  'text-cleaner',
  'lorem-ipsum-generator',
  'percentage-calculator',
  'date-difference-calculator',
  'age-calculator',
  'time-duration-calculator',
  'average-calculator',
  'unit-converter',
  'json-formatter',
  'json-validator',
  'json-to-csv',
  'base64-encoder-decoder',
  'url-encoder-decoder',
  'html-entity-encoder-decoder',
  'ai-summarizer',
  'ai-writing-improver',
  'ai-email-rewriter',
  'ai-paragraph-simplifier',
  'ai-task-discoverer',
];

export const ALL_CATEGORY_SLUGS = ['pdf', 'image', 'text', 'calculators', 'developer', 'ai'];

export const ALL_GUIDE_SLUGS = [
  'compress-and-merge-pdfs-safely-in-browser',
  'image-formats-jpg-png-webp-guide',
  'clean-text-and-remove-duplicates-fast',
  'json-to-csv-for-spreadsheets',
  'local-vs-server-processing-privacy',
  'everyday-date-time-percentage-calculations',
];

export function checkRateLimit(key: string, windowMs: number, maxRequests: number): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    rateLimitMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

const providerCooldownUntil = new Map<'groq' | 'gemini', number>();

export function getAvailableProviders() {
  return {
    groq: Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim()),
    gemini: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
  };
}

export function isProviderInCooldown(provider: 'groq' | 'gemini'): boolean {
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

async function callGemini(systemInstruction: string, prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
      timeout: 15_000,
    },
  });

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new Error('Gemini returned an empty response');
      }
      return text;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (!isTransientOrFallbackError(lastError.message)) {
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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);

  try {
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
      signal: controller.signal,
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawBody = await res.text().catch(() => '');

    if (!res.ok) {
      const looksLikeHtml =
        contentType.includes('text/html') || /^\s*<!doctype|^\s*<html/i.test(rawBody);
      const summary = looksLikeHtml
        ? 'Upstream gateway returned HTML instead of JSON'
        : rawBody.slice(0, 160);
      throw new Error(
        `Provider returned HTTP ${res.status}${summary ? `: ${summary}` : ''}`,
      );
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
  } finally {
    clearTimeout(timer);
  }
}

async function callGroq(systemInstruction: string, prompt: string): Promise<string> {
  const result = await callGroqChat(systemInstruction, [{ role: 'user', content: prompt }]);
  return result.text;
}

function isGroqModelUnavailableError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('model_not_found') ||
    lower.includes('model not found') ||
    lower.includes('model_decommissioned') ||
    lower.includes('model decommissioned') ||
    lower.includes('unknown model') ||
    lower.includes('model does not exist') ||
    lower.includes('model is not available')
  );
}

async function callGroqChat(
  systemInstruction: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<{ text: string; model: string }> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured');
  }

  // Try the configured primary model first, then the supported fallback model.
  const modelsToTry = [...new Set([GROQ_MODEL, GROQ_FALLBACK_MODEL])];
  let lastError: Error | null = null;
  const fullMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemInstruction },
    ...messages,
  ];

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
      const canRetryNextModel =
        isGroqModelUnavailableError(lastError.message) ||
        lastError.message.includes('404') ||
        isTransientOrFallbackError(lastError.message);
      if (!canRetryNextModel) {
        throw lastError;
      }
    }
  }

  throw lastError || new Error('Groq request failed');
}

async function callGeminiChat(
  systemInstruction: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<{ text: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
      timeout: 15_000,
    },
  });

  const contents = messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new Error('Gemini returned an empty response');
      }
      return { text, model };
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (!isTransientOrFallbackError(lastError.message)) {
        throw lastError;
      }
    }
  }

  throw lastError || new Error('Gemini request failed');
}

export async function runChatWithFallback(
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
  const available = getAvailableProviders();
  const defaultPriority: Array<'groq' | 'gemini'> = ['groq', 'gemini'];
  const baseOrder: Array<'groq' | 'gemini'> =
    preferredProvider === 'auto'
      ? defaultPriority
      : [preferredProvider, ...defaultPriority.filter((p) => p !== preferredProvider)];

  const configuredOrder = baseOrder.filter((p) => available[p]);
  if (configuredOrder.length === 0) {
    const err = new Error(
      'No AI provider keys are configured on the server. All 30 core browser tools continue to work without an API key.',
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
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
        const result = await callGroqChat(systemInstruction, messages);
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
        const result = await callGeminiChat(systemInstruction, messages);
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
      const message = err instanceof Error ? err.message : 'Unknown upstream error';
      if (isTransientOrFallbackError(message)) {
        providerCooldownUntil.set(provider, Date.now() + 60_000);
      }
      errors.push(`${provider}: ${message}`);
    }
  }

  const err = new Error(`All configured AI providers failed (${errors.join('; ')})`);
  (err as Error & { statusCode?: number }).statusCode = 502;
  throw err;
}

export async function runAiWithFallback(
  preferredProvider: 'auto' | 'gemini' | 'groq',
  systemInstruction: string,
  prompt: string,
): Promise<{
  output: string;
  provider: string;
  primaryProvider: string;
  fallbackUsed: boolean;
  attemptedProviders: string[];
}> {
  const available = getAvailableProviders();
  const defaultPriority: Array<'groq' | 'gemini'> = ['groq', 'gemini'];
  const baseOrder: Array<'groq' | 'gemini'> =
    preferredProvider === 'auto'
      ? defaultPriority
      : [preferredProvider, ...defaultPriority.filter((p) => p !== preferredProvider)];

  const configuredOrder = baseOrder.filter((p) => available[p]);
  if (configuredOrder.length === 0) {
    const err = new Error(
      'No AI provider keys are configured on the server. All 30 core browser tools continue to work without an API key.',
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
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
        const output = await callGroq(systemInstruction, prompt);
        return {
          output,
          provider: 'groq',
          primaryProvider,
          fallbackUsed: provider !== primaryProvider,
          attemptedProviders,
        };
      }
      if (provider === 'gemini') {
        const output = await callGemini(systemInstruction, prompt);
        return {
          output,
          provider: 'gemini',
          primaryProvider,
          fallbackUsed: provider !== primaryProvider,
          attemptedProviders,
        };
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown upstream error';
      if (isTransientOrFallbackError(message)) {
        providerCooldownUntil.set(provider, Date.now() + 60_000);
      }
      errors.push(`${provider}: ${message}`);
    }
  }

  const err = new Error(`All configured AI providers failed (${errors.join('; ')})`);
  (err as Error & { statusCode?: number }).statusCode = 502;
  throw err;
}

// NOTE: This checks only whether the client configuration file exists.
// It does NOT prove that Firebase initializes or that Firestore is reachable.
// Keep the export name for compatibility with the existing health endpoint.
export function isFirebaseConfigured(): boolean {
  try {
    return fs.existsSync(path.resolve(process.cwd(), 'firebase-applet-config.json'));
  } catch {
    return false;
  }
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() ||
      (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()),
  );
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

export async function sendContactEmail(entry: {
  id: string;
  name?: string;
  email?: string;
  subject: string;
  message: string;
  toolSlug?: string;
  createdAt: string;
}): Promise<{ sent: boolean; provider?: 'resend' | 'smtp'; error?: string }> {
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

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromAddress =
        process.env.RESEND_FROM_EMAIL?.trim() || 'Tasklume Contact <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [CONTACT_RECIPIENT],
          ...(safeReplyTo ? { reply_to: safeReplyTo } : {}),
          subject: emailSubject,
          text: plainBody,
          html: htmlBody,
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        return { sent: false, error: `Email API error (${res.status}): ${errText.slice(0, 120)}` };
      }
      return { sent: true, provider: 'resend' };
    } catch (err) {
      return {
        sent: false,
        error: err instanceof Error ? err.message : 'Resend delivery failed',
      };
    }
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    try {
      const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      await transporter.sendMail({
        from: `"${safeName.replace(/"/g, '')} via Tasklume" <${smtpUser}>`,
        to: CONTACT_RECIPIENT,
        ...(safeReplyTo ? { replyTo: safeReplyTo } : {}),
        subject: emailSubject,
        text: plainBody,
        html: htmlBody,
      });
      return { sent: true, provider: 'smtp' };
    } catch (err) {
      return {
        sent: false,
        error: err instanceof Error ? err.message : 'SMTP delivery failed',
      };
    }
  }

  return { sent: false };
}

export const aiProcessSchema = z.object({
  mode: z.enum(['summarize', 'improve', 'email', 'simplify']),
  text: z
    .string()
    .trim()
    .min(10, 'Please enter at least 10 characters.')
    .max(25_000, 'Input exceeds 25,000 characters.'),
  style: z.string().trim().max(60).optional(),
  provider: z.enum(['auto', 'gemini', 'groq']).default('auto'),
});

export const aiDiscoverSchema = z.object({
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

export const aiChatSchema = z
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

export const feedbackSchema = z.object({
  name: z.string().trim().max(100).optional(),
  email: z.string().trim().email('Enter a valid email address.').max(150).optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Please enter a subject.').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
  toolSlug: z.string().trim().max(120).optional(),
});

export const usageEventSchema = z.object({
  toolSlug: z.string().trim().min(2).max(120),
  eventType: z.enum(['view', 'complete', 'error']),
  processingMode: z.enum(['local', 'server-ai']).default('local'),
});

export function getHealthPayload() {
  const providers = getAvailableProviders();
  return {
    status: 'ok',
    aiConfigured: providers.gemini || providers.groq,
    groqModel: GROQ_MODEL,
    providers,
    firebaseConfigured: isFirebaseConfigured(),
    emailConfigured: isEmailConfigured(),
    contactRecipient: CONTACT_RECIPIENT,
  };
}

export function getAiStatusPayload() {
  const providers = getAvailableProviders();
  const primaryOrder = ['groq', 'gemini'] as const;
  const activePrimary = primaryOrder.find((p) => providers[p]) || null;
  return {
    available: providers.gemini || providers.groq,
    primaryProvider: activePrimary,
    groqModel: GROQ_MODEL,
    priorityOrder: primaryOrder,
    providers,
    cooldowns: {
      groq: isProviderInCooldown('groq'),
      gemini: isProviderInCooldown('gemini'),
    },
  };
}

export async function handleAiProcess(
  body: unknown,
  ip: string,
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!checkRateLimit(`ai:${ip}`, AI_WINDOW_MS, AI_MAX_REQUESTS)) {
    return {
      status: 429,
      body: { error: 'Rate limit exceeded. Please wait a minute before sending another AI request.' },
    };
  }

  const parsed = aiProcessSchema.safeParse(body);
  if (!parsed.success) {
    return {
      status: 400,
      body: { error: parsed.error.issues[0]?.message || 'Invalid request input.' },
    };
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

  try {
    const result = await runAiWithFallback(provider, systemInstruction, userPrompt);
    return {
      status: 200,
      body: {
        output: result.output,
        provider: result.provider,
        primaryProvider: result.primaryProvider,
        fallbackUsed: result.fallbackUsed,
        attemptedProviders: result.attemptedProviders,
      },
    };
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode || 500;
    return {
      status: statusCode,
      body: { error: err instanceof Error ? err.message : 'Unable to process AI request.' },
    };
  }
}

export async function handleAiDiscover(
  body: unknown,
  ip: string,
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!checkRateLimit(`ai:${ip}`, AI_WINDOW_MS, AI_MAX_REQUESTS)) {
    return {
      status: 429,
      body: { error: 'Rate limit exceeded. Try local search or wait a minute.' },
    };
  }

  const parsed = aiDiscoverSchema.safeParse(body);
  if (!parsed.success) {
    return {
      status: 400,
      body: { error: parsed.error.issues[0]?.message || 'Invalid query.' },
    };
  }

  const { query, provider } = parsed.data;
  const systemInstruction = `You are the Tasklume tool router. Given a user goal, recommend up to 3 tool slugs from this exact allowlist: ${ALL_TOOL_SLUGS.join(', ')}. Respond strictly as JSON: {"recommendations":[{"slug":"tool-slug","reason":"short 1-sentence reason"}]}.`;

  try {
    const result = await runAiWithFallback(provider, systemInstruction, `User goal: ${query}`);
    const jsonMatch = result.output.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { status: 502, body: { error: 'Unable to parse AI tool suggestions.' } };
    }
    const parsedJson = JSON.parse(jsonMatch[0]) as {
      recommendations?: Array<{ slug?: string; reason?: string }>;
    };
    const validRecs = (parsedJson.recommendations || [])
      .filter((r) => typeof r.slug === 'string' && ALL_TOOL_SLUGS.includes(r.slug))
      .slice(0, 3)
      .map((r) => ({
        slug: r.slug!,
        reason: typeof r.reason === 'string' ? r.reason.slice(0, 200) : 'Recommended for your task.',
      }));

    return {
      status: 200,
      body: {
        recommendations: validRecs,
        provider: result.provider,
        primaryProvider: result.primaryProvider,
        fallbackUsed: result.fallbackUsed,
      },
    };
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode || 500;
    return {
      status: statusCode,
      body: { error: err instanceof Error ? err.message : 'AI task discovery unavailable.' },
    };
  }
}

export async function handleAiChat(
  body: unknown,
  ip: string,
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!checkRateLimit(`ai:${ip}`, AI_WINDOW_MS, AI_MAX_REQUESTS)) {
    return {
      status: 429,
      body: { error: 'Rate limit exceeded. Please wait a minute before sending another chat message.' },
    };
  }

  const parsed = aiChatSchema.safeParse(body);
  if (!parsed.success) {
    return {
      status: 400,
      body: { error: parsed.error.issues[0]?.message || 'Invalid chat request payload.' },
    };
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

  try {
    const result = await runChatWithFallback(
      provider,
      systemParts.join('\n\n'),
      normalizedMessages,
    );
    return {
      status: 200,
      body: {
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
    };
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode || 500;
    return {
      status: statusCode,
      body: { error: err instanceof Error ? err.message : 'Unable to process chat request.' },
    };
  }
}

export async function handleFeedbackSubmission(
  body: unknown,
  ip: string,
): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!checkRateLimit(`general:${ip}`, GENERAL_WINDOW_MS, GENERAL_MAX_REQUESTS)) {
    return { status: 429, body: { error: 'Too many submissions. Please try again shortly.' } };
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return {
      status: 400,
      body: { error: parsed.error.issues[0]?.message || 'Invalid feedback payload.' },
    };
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

  memoryFeedback.unshift(entry);
  if (memoryFeedback.length > 200) memoryFeedback.pop();

  const emailResult = await sendContactEmail(entry);

  return {
    status: 201,
    body: {
      ok: true,
      id: entry.id,
      emailSent: emailResult.sent,
      emailProvider: emailResult.provider || null,
      recipient: CONTACT_RECIPIENT,
      storage: 'server-memory',
    },
  };
}

export function handleUsageEvent(
  body: unknown,
  ip: string,
): { status: number; body: Record<string, unknown> } {
  if (!checkRateLimit(`events:${ip}`, GENERAL_WINDOW_MS, 120)) {
    return { status: 429, body: { error: 'Too many events' } };
  }

  const parsed = usageEventSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { error: 'Invalid event payload' } };
  }

  const { toolSlug, eventType } = parsed.data;
  const current = memoryUsageCounts.get(toolSlug) || { views: 0, completions: 0 };
  if (eventType === 'view') current.views += 1;
  if (eventType === 'complete') current.completions += 1;
  memoryUsageCounts.set(toolSlug, current);

  return { status: 202, body: { accepted: true } };
}
