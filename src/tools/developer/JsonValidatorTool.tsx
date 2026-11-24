import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Eraser, FileJson } from 'lucide-react';

const SAMPLE_VALID_JSON = `{
  "service": "tasklume",
  "version": "1.0",
  "features": [
    { "name": "PDF Merger", "local": true },
    { "name": "JSON Validator", "local": true }
  ]
}`;

const SAMPLE_INVALID_JSON = `{
  "service": "tasklume",
  "items": [1, 2, 3, ],
  "active": true
}`;

function inspectJsonStructure(val: unknown): { keys: number; arrays: number; primitives: number; maxDepth: number } {
  let keys = 0;
  let arrays = 0;
  let primitives = 0;

  function walk(node: unknown, depth: number): number {
    if (Array.isArray(node)) {
      arrays += 1;
      let maxD = depth;
      for (const item of node) {
        maxD = Math.max(maxD, walk(item, depth + 1));
      }
      return maxD;
    }
    if (node !== null && typeof node === 'object') {
      const entries = Object.entries(node as Record<string, unknown>);
      keys += entries.length;
      let maxD = depth;
      for (const [, v] of entries) {
        maxD = Math.max(maxD, walk(v, depth + 1));
      }
      return maxD;
    }
    primitives += 1;
    return depth;
  }

  const maxDepth = walk(val, 1);
  return { keys, arrays, primitives, maxDepth };
}

function getLineColFromError(input: string, errMsg: string): { line: number; col: number } | null {
  const posMatch = errMsg.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const slice = input.slice(0, pos);
    const lines = slice.split('\n');
    return { line: lines.length, col: lines[lines.length - 1].length + 1 };
  }
  const lineColMatch = errMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineColMatch) {
    return { line: Number(lineColMatch[1]), col: Number(lineColMatch[2]) };
  }
  return null;
}

export default function JsonValidatorTool() {
  const [input, setInput] = useState(SAMPLE_VALID_JSON);

  const validation = useMemo(() => {
    if (!input.trim()) {
      return { status: 'empty' as const };
    }
    try {
      const parsed = JSON.parse(input);
      const rootType = Array.isArray(parsed) ? 'Array' : parsed === null ? 'Null' : typeof parsed;
      const stats = inspectJsonStructure(parsed);
      const bytes = new Blob([input]).size;
      return {
        status: 'valid' as const,
        rootType,
        bytes,
        ...stats,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid JSON syntax.';
      const loc = getLineColFromError(input, message);
      return {
        status: 'invalid' as const,
        message,
        loc,
      };
    }
  }, [input]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_VALID_JSON)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
            Valid Sample
          </button>
          <button
            type="button"
            onClick={() => setInput(SAMPLE_INVALID_JSON)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Invalid Sample
          </button>
        </div>

        <button
          type="button"
          onClick={() => setInput('')}
          disabled={!input}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 disabled:opacity-40"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={11}
        spellCheck={false}
        placeholder="Paste JSON here to validate syntax and inspect structure..."
        aria-label="JSON validation editor"
        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
      />

      {validation.status === 'empty' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-5 text-center text-sm text-slate-500 dark:text-slate-400">
          Paste any JSON snippet above to validate syntax instantaneously.
        </div>
      )}

      {validation.status === 'valid' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-sm font-semibold text-blue-900 dark:text-blue-200">
            <CheckCircle2 className="h-5 w-5 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>Valid JSON ({validation.rootType} root · {validation.bytes.toLocaleString()} bytes)</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Object Keys', value: validation.keys },
              { label: 'Arrays', value: validation.arrays },
              { label: 'Primitive Values', value: validation.primitives },
              { label: 'Max Nesting Depth', value: validation.maxDepth },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {validation.status === 'invalid' && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 space-y-1"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-red-800 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Invalid JSON
              {validation.loc ? ` (near line ${validation.loc.line}, column ${validation.loc.col})` : ''}
            </span>
          </div>
          <p className="font-mono text-xs text-red-700 dark:text-red-300">{validation.message}</p>
        </div>
      )}
    </div>
  );
}
