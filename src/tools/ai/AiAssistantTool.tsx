import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Info,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { getToolBySlug } from '../../data/tools';
import { copyToClipboard, reportToolEvent } from '../../utils/format';
import { searchTools } from '../../utils/search';

export type AiToolSlug =
  | 'ai-summarizer'
  | 'ai-writing-improver'
  | 'ai-email-rewriter'
  | 'ai-paragraph-simplifier'
  | 'ai-task-discoverer';

interface AiAssistantToolProps {
  slug: AiToolSlug;
  onNavigate?: (path: string) => void;
}

const STYLE_OPTIONS: Record<Exclude<AiToolSlug, 'ai-task-discoverer'>, string[]> = {
  'ai-summarizer': ['Concise bullet points', 'Executive brief (3–4 sentences)', 'One-sentence TL;DR'],
  'ai-writing-improver': ['Clear and natural', 'Concise and direct', 'Formal and polished', 'Warm and approachable'],
  'ai-email-rewriter': ['Professional and polite', 'Friendly and brief', 'Direct and action-oriented', 'Diplomatic'],
  'ai-paragraph-simplifier': ['Plain everyday English', 'Beginner-friendly (short sentences)', 'Key points only'],
};

const ACTION_LABELS: Record<AiToolSlug, string> = {
  'ai-summarizer': 'Summarize Text',
  'ai-writing-improver': 'Improve Writing',
  'ai-email-rewriter': 'Rewrite Email',
  'ai-paragraph-simplifier': 'Simplify Paragraph',
  'ai-task-discoverer': 'Find Best Tools',
};

const SAMPLE_INPUTS: Record<AiToolSlug, string> = {
  'ai-summarizer':
    'During Q3, our product engineering team moved 30 core document and image utilities directly into client-side WebAssembly and HTML5 Canvas pipelines. Server load dropped by 64% because PDF merging, splitting, and image resizing no longer required remote file queues. For Q4, priorities shift toward offline guide indexing, faster mobile touch targets on the image cropper, and automated failover between Groq Cloud and Google Gemini for optional writing tools.',
  'ai-writing-improver':
    'We wanted to let you know that the new update is basically ready now and it fixes most of the issues people were talking about last week, so please try it out and tell us if anything still seems weird or slow on your computer.',
  'ai-email-rewriter':
    'hey sam, just checking in on the Q4 invoice pdfs and product photos. can you send the updated folder before thursday 3pm so design can finalize the launch deck? thanks!',
  'ai-paragraph-simplifier':
    'Notwithstanding the aforementioned stipulations regarding client-side memory allocation, the utility reserves the operational prerogative to throttle synchronous batch transformations whenever concurrent file buffer sizes exceed nominal browser heap thresholds.',
  'ai-task-discoverer':
    'I have a 12-page scanned PDF where page 3 is upside down, and I also want to export page 1 as a compressed WebP image.',
};

const PROVIDER_LABELS: Record<string, string> = {
  groq: 'Groq Cloud (Llama 3.1 8B Instant)',
  gemini: 'Google Gemini',
};

async function safeParseJson<T = Record<string, unknown>>(res: Response): Promise<T> {
  const raw = await res.text();
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error(`Empty response from API (HTTP ${res.status}).`);
  }
  if (trimmed.startsWith('<')) {
    throw new Error('Server returned an HTML page instead of API JSON. Verify /api routes and server secrets.');
  }
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(`Invalid JSON response from API (HTTP ${res.status}).`);
  }
}

export default function AiAssistantTool({ slug, onNavigate }: AiAssistantToolProps) {
  const isDiscovery = slug === 'ai-task-discoverer';
  const [text, setText] = useState('');
  const [style, setStyle] = useState(
    isDiscovery ? '' : STYLE_OPTIONS[slug as Exclude<AiToolSlug, 'ai-task-discoverer'>][0],
  );
  const [provider, setProvider] = useState<'auto' | 'groq' | 'gemini'>('auto');
  const [aiStatus, setAiStatus] = useState<{
    checked: boolean;
    available: boolean;
    primaryProvider: string | null;
    groqModel?: string;
    providers: { groq: boolean; gemini: boolean };
  }>({
    checked: false,
    available: false,
    primaryProvider: null,
    providers: { groq: false, gemini: false },
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState('');
  const [usedProvider, setUsedProvider] = useState<string | null>(null);
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const [recommendations, setRecommendations] = useState<
    Array<{ slug: string; reason: string; source: 'ai' | 'local' }>
  >([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setError(null);
    setOutput('');
    setRecommendations([]);
    setUsedProvider(null);
    setFallbackUsed(false);
    if (!isDiscovery) {
      setStyle(STYLE_OPTIONS[slug as Exclude<AiToolSlug, 'ai-task-discoverer'>][0]);
    }
  }, [slug, isDiscovery]);

  useEffect(() => {
    let active = true;
    fetch('/api/ai/status')
      .then((res) =>
        safeParseJson<{
          available?: boolean;
          primaryProvider?: string | null;
          groqModel?: string;
          providers?: { groq: boolean; gemini: boolean };
        }>(res),
      )
      .then((data) => {
        if (!active) return;
        setAiStatus({
          checked: true,
          available: Boolean(data.available),
          primaryProvider: data.primaryProvider || null,
          groqModel: data.groqModel,
          providers: data.providers || { groq: false, gemini: false },
        });
      })
      .catch(() => {
        if (!active) return;
        setAiStatus((prev) => ({ ...prev, checked: true }));
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async () => {
    setError(null);
    setOutput('');
    setRecommendations([]);
    setUsedProvider(null);
    setFallbackUsed(false);

    if (isDiscovery) {
      if (text.trim().length < 3) {
        setError('Describe what you want to accomplish (at least 3 characters).');
        return;
      }

      setLoading(true);
      try {
        const res = await fetch('/api/ai/discover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: text, provider }),
        });
        const data = await safeParseJson<{
          error?: string;
          provider?: string;
          fallbackUsed?: boolean;
          recommendations?: Array<{ slug: string; reason: string }>;
        }>(res);
        if (!res.ok) {
          throw new Error(data.error || `AI discovery unavailable (HTTP ${res.status})`);
        }
        setUsedProvider(data.provider || null);
        setFallbackUsed(Boolean(data.fallbackUsed));
        setRecommendations(
          (data.recommendations || []).map((r) => ({
            ...r,
            source: 'ai' as const,
          })),
        );
        reportToolEvent(slug, 'complete', 'server-ai');
      } catch (err) {
        const localMatches = searchTools(text, 3);
        if (localMatches.length > 0) {
          setRecommendations(
            localMatches.map((m) => ({
              slug: m.tool.slug,
              reason: m.tool.shortDescription,
              source: 'local',
            })),
          );
          setError(
            `${err instanceof Error ? err.message : 'AI provider unavailable.'} Showing local Tasklume matches instead.`,
          );
        } else {
          setError(err instanceof Error ? err.message : 'AI discovery failed.');
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    if (text.trim().length < 10) {
      setError('Enter at least 10 characters to process.');
      return;
    }

    const modeMap: Record<Exclude<AiToolSlug, 'ai-task-discoverer'>, 'summarize' | 'improve' | 'email' | 'simplify'> = {
      'ai-summarizer': 'summarize',
      'ai-writing-improver': 'improve',
      'ai-email-rewriter': 'email',
      'ai-paragraph-simplifier': 'simplify',
    };

    setLoading(true);
    try {
      const res = await fetch('/api/ai/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: modeMap[slug as Exclude<AiToolSlug, 'ai-task-discoverer'>],
          text,
          style,
          provider,
        }),
      });
      const data = await safeParseJson<{
        error?: string;
        output?: string;
        provider?: string;
        fallbackUsed?: boolean;
      }>(res);
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setOutput(data.output || '');
      setUsedProvider(data.provider || null);
      setFallbackUsed(Boolean(data.fallbackUsed));
      reportToolEvent(slug, 'complete', 'server-ai');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process AI request.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    if (await copyToClipboard(output)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      {/* Provider Routing Status Strip */}
      {aiStatus.checked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              AI Routing:
            </span>
            <span className="inline-flex items-center gap-1.5">
              {aiStatus.providers.groq ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              ) : (
                <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span>
                Primary: <strong>Groq Cloud ({aiStatus.groqModel || 'llama-3.1-8b-instant'})</strong>{' '}
                {aiStatus.providers.groq ? '(Ready)' : '(Key not set)'}
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span className="inline-flex items-center gap-1.5">
              {aiStatus.providers.gemini ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              ) : (
                <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span>
                Failover: <strong>Google Gemini</strong> {aiStatus.providers.gemini ? '(Ready)' : '(Key not set)'}
              </span>
            </span>
          </div>

          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Auto-switches on rate limits or errors
          </span>
        </div>
      )}

      {aiStatus.checked && !aiStatus.available && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">No AI server provider key is configured</p>
            <p className="mt-1 text-amber-800 dark:text-amber-300">
              Configure <code className="font-mono">GROQ_API_KEY</code> (primary) and/or <code className="font-mono">GEMINI_API_KEY</code> (failover) in server Secrets to activate AI helpers. All 30 core PDF, image, text, calculator, and developer tools remain 100% functional without any API key.
            </p>
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {!isDiscovery && (
            <label className="flex flex-1 sm:flex-initial items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              Style:
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="min-h-[40px] flex-1 sm:flex-initial rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {STYLE_OPTIONS[slug as Exclude<AiToolSlug, 'ai-task-discoverer'>].map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-1 sm:flex-initial items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            Provider:
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as 'auto' | 'groq' | 'gemini')}
              className="min-h-[40px] flex-1 sm:flex-initial rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            >
              <option value="auto">Auto (Groq primary → Gemini failover)</option>
              <option value="groq">Groq Cloud (Llama 3.1 8B Instant)</option>
              <option value="gemini">Google Gemini</option>
            </select>
          </label>
        </div>

        <div className="flex w-full sm:w-auto flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setText(SAMPLE_INPUTS[slug])}
            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sample
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex min-h-[44px] flex-[2] sm:flex-initial items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
            {loading ? 'Processing...' : ACTION_LABELS[slug]}
          </button>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={isDiscovery ? 4 : 8}
        maxLength={isDiscovery ? 500 : 25000}
        placeholder={
          isDiscovery
            ? 'Describe your goal (e.g., "I need to combine two invoices and turn page 2 into a PNG")...'
            : 'Paste your text here (processed securely via server-side API route with Groq primary & Gemini failover)...'
        }
        aria-label="AI tool input"
        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {output && !isDiscovery && (
        <div className="space-y-2.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/45 dark:bg-blue-950/25 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Result
              {usedProvider ? ` · via ${PROVIDER_LABELS[usedProvider] || usedProvider}` : ''}
              {fallbackUsed ? ' (automatic failover)' : ''}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-slate-900 dark:bg-white px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-900"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900 dark:text-slate-100">
            {output}
          </div>
        </div>
      )}

      {isDiscovery && recommendations.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Recommended Tools
            {usedProvider ? ` · routed via ${PROVIDER_LABELS[usedProvider] || usedProvider}` : ''}
            {fallbackUsed ? ' (automatic failover)' : ''}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recommendations.map((rec) => {
              const toolDef = getToolBySlug(rec.slug);
              if (!toolDef) return null;
              return (
                <a
                  key={rec.slug}
                  href={`/tool/${rec.slug}`}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate(`/tool/${rec.slug}`);
                    }
                  }}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-600 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{toolDef.name}</p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{rec.reason}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Open tool <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
