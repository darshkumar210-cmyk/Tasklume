import { useMemo, useState } from 'react';
import { Check, Copy, Eraser, FileText } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const SAMPLE_TEXT =
  'Free browser-based tools to simplify your digital life. No installation. No unnecessary registration.';

const PLATFORM_LIMITS = [
  { label: 'SEO Title Tag', limit: 60 },
  { label: 'SEO Meta Description', limit: 160 },
  { label: 'SMS Segment (GSM-7)', limit: 160 },
  { label: 'X / Post', limit: 280 },
];

export default function CharacterCounterTool() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const metrics = useMemo(() => {
    const withSpaces = text.length;
    const withoutSpaces = text.replace(/\s/g, '').length;
    const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
    const utf8Bytes = new TextEncoder().encode(text).length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { withSpaces, withoutSpaces, lines, utf8Bytes, words };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    if (await copyToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Characters', value: metrics.withSpaces },
          { label: 'Without Spaces', value: metrics.withoutSpaces },
          { label: 'Words', value: metrics.words },
          { label: 'Lines', value: metrics.lines },
          { label: 'UTF-8 Bytes', value: metrics.utf8Bytes },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {item.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setText(SAMPLE_TEXT)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sample Text
          </button>
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!text}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-40"
        >
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Text'}
        </button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder="Paste or type text to inspect exact character counts and UTF-8 byte lengths..."
        aria-label="Text input for character counter"
        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PLATFORM_LIMITS.map((item) => {
          const pct = Math.min(100, Math.round((metrics.withSpaces / item.limit) * 100));
          const over = metrics.withSpaces > item.limit;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
                <span
                  className={`font-mono tabular-nums ${
                    over ? 'font-semibold text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {metrics.withSpaces} / {item.limit}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  style={{ width: `${pct}%` }}
                  className={`h-full transition-all ${over ? 'bg-red-500' : 'bg-blue-600 dark:bg-blue-400'}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
