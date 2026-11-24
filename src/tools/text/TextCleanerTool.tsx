import { useMemo, useState } from 'react';
import { Check, Copy, Eraser, FileText } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const SAMPLE_MESSY_TEXT = `<p>Welcome   to   Tasklume!  </p>
This   sentence was copied
across   hard line breaks
from a   PDF document.


Visit https://example.com/docs for   details   and   notes.`;

export default function TextCleanerTool() {
  const [input, setInput] = useState('');
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState(false);
  const [unwrapBreaks, setUnwrapBreaks] = useState(false);
  const [stripHtml, setStripHtml] = useState(true);
  const [stripUrls, setStripUrls] = useState(false);
  const [copied, setCopied] = useState(false);

  const cleaned = useMemo(() => {
    let text = input;
    if (!text) return '';

    text = text.replace(/\r\n|\r/g, '\n');

    if (stripHtml) {
      text = text.replace(/<[^>]*>/g, '');
    }

    if (stripUrls) {
      text = text.replace(/https?:\/\/[^\s]+/gi, '');
    }

    if (unwrapBreaks) {
      text = text
        .split(/\n\s*\n/)
        .map((para) => para.replace(/\n+/g, ' '))
        .join('\n\n');
    }

    if (trimLines) {
      text = text
        .split('\n')
        .map((line) => line.trim())
        .join('\n');
    }

    if (collapseSpaces) {
      text = text.replace(/[ \t\u00A0]+/g, ' ');
    }

    if (removeEmptyLines) {
      text = text
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .join('\n');
    }

    return text.trim();
  }, [input, collapseSpaces, trimLines, removeEmptyLines, unwrapBreaks, stripHtml, stripUrls]);

  const handleCopy = async () => {
    if (!cleaned) return;
    if (await copyToClipboard(cleaned)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 text-xs text-slate-700 dark:text-slate-300">
        {[
          { label: 'Collapse extra spaces', checked: collapseSpaces, set: setCollapseSpaces },
          { label: 'Trim line edges', checked: trimLines, set: setTrimLines },
          { label: 'Remove blank lines', checked: removeEmptyLines, set: setRemoveEmptyLines },
          { label: 'Unwrap hard line breaks', checked: unwrapBreaks, set: setUnwrapBreaks },
          { label: 'Strip HTML tags', checked: stripHtml, set: setStripHtml },
          { label: 'Remove URLs', checked: stripUrls, set: setStripUrls },
        ].map((opt) => (
          <label key={opt.label} className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={opt.checked}
              onChange={(e) => opt.set(e.target.checked)}
              className="rounded accent-blue-600"
            />
            {opt.label}
          </label>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Raw Input</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInput(SAMPLE_MESSY_TEXT)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Sample
              </button>
              <button
                type="button"
                onClick={() => setInput('')}
                disabled={!input}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 disabled:opacity-40"
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            placeholder="Paste messy text here..."
            aria-label="Raw text input"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              Cleaned Output ({cleaned.length} chars)
            </span>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!cleaned}
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 dark:bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy Clean Text'}
            </button>
          </div>
          <textarea
            readOnly
            value={cleaned}
            rows={10}
            placeholder="Cleaned text appears here..."
            aria-label="Cleaned text output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
