import { useState } from 'react';
import { Check, CheckCircle2, Copy, Download, Eraser, FileJson, Minimize2, Sparkles } from 'lucide-react';
import { copyToClipboard, downloadText, formatBytes, reportToolEvent } from '../../utils/format';

const SAMPLE_JSON = `{"platform":"Tasklume","tagline":"Every task. One simple solution.","categories":["pdf","image","text","calculators","developer"],"metrics":{"coreTools":30,"requiresLogin":false},"processing":{"clientSide":true,"serverAiOptional":true}}`;

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortObjectKeys(record[key]);
    }
    return sorted;
  }
  return value;
}

export default function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [output, setOutput] = useState(() => JSON.stringify(JSON.parse(SAMPLE_JSON), null, 2));
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [sortKeys, setSortKeys] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runTransform = (minify: boolean) => {
    setError(null);
    if (!input.trim()) {
      setOutput('');
      setError('Paste a JSON string first.');
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const data = sortKeys ? sortObjectKeys(parsed) : parsed;
      const space = minify ? undefined : indent === 'tab' ? '\t' : Number(indent);
      const formatted = JSON.stringify(data, null, space);
      setOutput(formatted);
      reportToolEvent('json-formatter', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON syntax.');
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            Indent:
            <select
              value={indent}
              onChange={(e) => setIndent(e.target.value as '2' | '4' | 'tab')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="2">2 Spaces</option>
              <option value="4">4 Spaces</option>
              <option value="tab">Tab</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(e) => setSortKeys(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Sort keys alphabetically
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runTransform(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Format JSON
          </button>
          <button
            type="button"
            onClick={() => runTransform(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Minify
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 font-mono text-xs text-red-700 dark:text-red-300">
          Syntax Error: {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Input JSON</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setInput(SAMPLE_JSON);
                  setError(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                Sample
              </button>
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setOutput('');
                  setError(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={14}
            spellCheck={false}
            placeholder='{"key": "value"}'
            aria-label="JSON input editor"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              {output && !error && <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />}
              Formatted Output ({formatBytes(new Blob([output]).size)})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadText(output, 'formatted.json', 'application/json')}
                disabled={!output}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .json
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output}
                className="inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-white px-2.5 py-1 text-xs font-semibold text-white dark:text-slate-900 disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <textarea
            readOnly
            value={output}
            rows={14}
            spellCheck={false}
            aria-label="Formatted JSON output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
