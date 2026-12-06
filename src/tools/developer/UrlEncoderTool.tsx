import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Eraser } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

export default function UrlEncoderTool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('decode');
  const [scope, setScope] = useState<'component' | 'full'>('component');
  const [input, setInput] = useState('https://tasklume-ashen.vercel.app/tools?q=merge%20pdf%20%26%20compress&lang=en');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input) return { output: '', error: null as string | null, params: [] as Array<[string, string]> };
    try {
      const output =
        mode === 'encode'
          ? scope === 'component'
            ? encodeURIComponent(input)
            : encodeURI(input)
          : scope === 'component'
            ? decodeURIComponent(input.replace(/\+/g, ' '))
            : decodeURI(input);

      let params: Array<[string, string]> = [];
      const candidateUrl = mode === 'decode' ? output : input;
      const qIdx = candidateUrl.indexOf('?');
      const queryPart = qIdx >= 0 ? candidateUrl.slice(qIdx + 1) : candidateUrl.includes('=') ? candidateUrl : '';
      if (queryPart) {
        try {
          const sp = new URLSearchParams(queryPart);
          params = Array.from(sp.entries());
        } catch {
          params = [];
        }
      }

      return { output, error: null, params };
    } catch {
      return {
        output: '',
        error: 'Malformed percent-encoded sequence (for example an incomplete % token).',
        params: [],
      };
    }
  }, [input, mode, scope]);

  const handleCopy = async () => {
    if (!result.output) return;
    if (await copyToClipboard(result.output)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            {(['encode', 'decode'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  mode === m
                    ? 'bg-blue-600 text-white dark:bg-blue-600'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            {[
              { id: 'component' as const, label: 'Component (encodeURIComponent)' },
              { id: 'full' as const, label: 'Full URL (encodeURI)' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScope(s.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  scope === s.id
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!result.error && result.output) {
                setInput(result.output);
                setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
              }
            }}
            disabled={!result.output || Boolean(result.error)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Swap
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 disabled:opacity-40"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {result.error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-300">
          {result.error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Input</span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={7}
            spellCheck={false}
            aria-label="URL input"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Output</span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!result.output}
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 dark:bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <textarea
            readOnly
            value={result.output}
            rows={7}
            spellCheck={false}
            aria-label="URL output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>

      {result.params.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Parsed Query Parameters ({result.params.length})
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
              <tr>
                <th className="px-4 py-2 font-semibold">Key</th>
                <th className="px-4 py-2 font-semibold">Decoded Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.params.map(([k, v], idx) => (
                <tr key={`${k}-${idx}`}>
                  <td className="px-4 py-2 font-mono font-semibold text-blue-700 dark:text-blue-400">{k}</td>
                  <td className="px-4 py-2 font-mono text-slate-800 dark:text-slate-200 break-all">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
