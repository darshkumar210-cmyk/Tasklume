import { useMemo, useState } from 'react';
import { Check, Copy, Download, Eraser, FileText } from 'lucide-react';
import { copyToClipboard, downloadText } from '../../utils/format';

const SAMPLE_LIST = `design-system@tasklume.app
alex.rivera@example.com
ops@tasklume.app
ALEX.RIVERA@example.com
support@tasklume.app
design-system@tasklume.app

billing@tasklume.app
ops@tasklume.app`;

export default function DuplicateLineRemoverTool() {
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [sortMode, setSortMode] = useState<'none' | 'asc' | 'desc'>('none');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input) {
      return { output: '', originalCount: 0, uniqueCount: 0, removedCount: 0 };
    }

    const rawLines = input.split(/\r\n|\r|\n/);
    const seen = new Set<string>();
    const kept: string[] = [];

    for (const raw of rawLines) {
      const processed = trimLines ? raw.trim() : raw;
      if (removeEmpty && processed.length === 0) continue;
      const key = caseSensitive ? processed : processed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        kept.push(processed);
      }
    }

    if (sortMode === 'asc') {
      kept.sort((a, b) => a.localeCompare(b));
    } else if (sortMode === 'desc') {
      kept.sort((a, b) => b.localeCompare(a));
    }

    return {
      output: kept.join('\n'),
      originalCount: rawLines.length,
      uniqueCount: kept.length,
      removedCount: Math.max(0, rawLines.length - kept.length),
    };
  }, [input, caseSensitive, trimLines, removeEmpty, sortMode]);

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
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Case-sensitive
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={trimLines}
              onChange={(e) => setTrimLines(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Trim spaces
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={removeEmpty}
              onChange={(e) => setRemoveEmpty(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Remove empty lines
          </label>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
          Sort:
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as 'none' | 'asc' | 'desc')}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          >
            <option value="none">Keep original order</option>
            <option value="asc">Sort A → Z</option>
            <option value="desc">Sort Z → A</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              Input ({result.originalCount} lines)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInput(SAMPLE_LIST)}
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
            placeholder="Paste one item per line..."
            aria-label="Input lines"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              Unique Output ({result.uniqueCount} lines · {result.removedCount} removed)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadText(result.output, 'unique-lines.txt')}
                disabled={!result.output}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .txt
              </button>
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
          </div>

          <textarea
            readOnly
            value={result.output}
            rows={10}
            placeholder="Deduplicated lines appear here automatically..."
            aria-label="Deduplicated output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
