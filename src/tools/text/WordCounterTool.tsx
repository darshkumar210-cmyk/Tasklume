import { useMemo, useState } from 'react';
import { Check, Copy, Eraser, FileText } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const SAMPLE_TEXT = `Tasklume brings everyday digital utilities together in one clean workspace. Whether you are checking an essay word limit, formatting API responses, or resizing product photography, every core tool runs right inside your browser.

Fast feedback matters. Clear metrics help writers trim filler words, balance paragraph rhythm, and pace spoken presentations naturally.`;

export default function WordCounterTool() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsArray = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = wordsArray.length;
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+(?=\s|$)/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;

    const readingMinutes = wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / 225));
    const speakingMinutes = wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / 130));

    const freq = new Map<string, number>();
    for (const raw of wordsArray) {
      const clean = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
      if (clean.length < 3) continue;
      freq.set(clean, (freq.get(clean) || 0) + 1);
    }
    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      wordCount,
      charCount,
      charNoSpaces,
      sentences,
      paragraphs,
      readingMinutes,
      speakingMinutes,
      topWords,
    };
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
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', value: stats.wordCount },
          { label: 'Characters', value: stats.charCount },
          { label: 'No Spaces', value: stats.charNoSpaces },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Paragraphs', value: stats.paragraphs },
          { label: 'Read Time', value: stats.wordCount === 0 ? '0 min' : `${stats.readingMinutes} min` },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{metric.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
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
        rows={10}
        placeholder="Type or paste your text here to count words, sentences, paragraphs, and reading time..."
        aria-label="Text input for word counter"
        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="tabular-nums">
          Estimated speaking time (130 WPM):{' '}
          <strong className="text-slate-900 dark:text-slate-100">
            {stats.wordCount === 0 ? '0 min' : `${stats.speakingMinutes} min`}
          </strong>
        </span>
        {stats.topWords.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span>Top words:</span>
            {stats.topWords.map(([word, count], idx) => (
              <span key={word} className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                {word} ({count}){idx < stats.topWords.length - 1 ? ' ·' : ''}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
