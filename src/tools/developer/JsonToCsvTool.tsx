import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { Check, Copy, Download, Eraser, FileSpreadsheet } from 'lucide-react';
import { copyToClipboard, downloadText, reportToolEvent } from '../../utils/format';

const SAMPLE_ARRAY = `[
  { "id": 101, "name": "Ada Lovelace", "plan": { "tier": "Pro", "active": true }, "country": "UK" },
  { "id": 102, "name": "Grace Hopper", "plan": { "tier": "Team", "active": true }, "country": "US" },
  { "id": 103, "name": "Alan Turing", "plan": { "tier": "Free", "active": false }, "country": "UK" }
]`;

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, string | number | boolean | null> {
  const flat: Record<string, string | number | boolean | null> = {};
  for (const [key, val] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      Object.assign(flat, flattenObject(val as Record<string, unknown>, nextKey));
    } else if (Array.isArray(val)) {
      flat[nextKey] = JSON.stringify(val);
    } else if (val === undefined) {
      flat[nextKey] = '';
    } else {
      flat[nextKey] = val as string | number | boolean | null;
    }
  }
  return flat;
}

export default function JsonToCsvTool() {
  const [input, setInput] = useState(SAMPLE_ARRAY);
  const [delimiter, setDelimiter] = useState<',' | ';' | '\t'>(',');
  const [flatten, setFlatten] = useState(true);
  const [copied, setCopied] = useState(false);

  const conversion = useMemo(() => {
    if (!input.trim()) return { empty: true as const };

    try {
      const parsed = JSON.parse(input);
      let rows: unknown[] = [];

      if (Array.isArray(parsed)) {
        rows = parsed;
      } else if (parsed !== null && typeof parsed === 'object') {
        const firstArray = Object.values(parsed as Record<string, unknown>).find((v) => Array.isArray(v));
        rows = Array.isArray(firstArray) ? firstArray : [parsed];
      } else {
        return { error: 'JSON root must be an array of objects or an object.' };
      }

      if (rows.length === 0) {
        return { error: 'JSON array is empty. Add at least one object.' };
      }

      const normalized = rows.map((row) => {
        if (row === null || typeof row !== 'object' || Array.isArray(row)) {
          return { value: String(row) };
        }
        return flatten
          ? flattenObject(row as Record<string, unknown>)
          : Object.fromEntries(
              Object.entries(row as Record<string, unknown>).map(([k, v]) => [
                k,
                v !== null && typeof v === 'object' ? JSON.stringify(v) : (v ?? ''),
              ]),
            );
      });

      const allHeaders = Array.from(
        normalized.reduce((set, row) => {
          Object.keys(row).forEach((k) => set.add(k));
          return set;
        }, new Set<string>()),
      );

      const csv = Papa.unparse(
        {
          fields: allHeaders,
          data: normalized.map((row) => allHeaders.map((h) => (h in row ? row[h] : ''))),
        },
        { delimiter },
      );

      return {
        empty: false as const,
        csv,
        headers: allHeaders,
        rows: normalized,
      };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid JSON input.',
      };
    }
  }, [input, delimiter, flatten]);

  const handleCopy = async () => {
    if ('csv' in conversion && conversion.csv) {
      if (await copyToClipboard(conversion.csv)) {
        setCopied(true);
        reportToolEvent('json-to-csv', 'complete', 'local');
        setTimeout(() => setCopied(false), 1500);
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            Delimiter:
            <select
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value as ',' | ';' | '\t')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (TSV)</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={flatten}
              onChange={(e) => setFlatten(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Flatten nested objects (dot notation)
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_ARRAY)}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            Sample
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">JSON Input</span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder='[{"name": "Ada", "role": "Engineer"}]'
            aria-label="JSON array input"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">CSV Output</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!('csv' in conversion)}
                onClick={() => {
                  if ('csv' in conversion && conversion.csv) {
                    downloadText(conversion.csv, 'export.csv', 'text/csv;charset=utf-8');
                    reportToolEvent('json-to-csv', 'complete', 'local');
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download .csv
              </button>
              <button
                type="button"
                disabled={!('csv' in conversion)}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-md bg-blue-600 dark:bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <textarea
            readOnly
            value={'csv' in conversion ? conversion.csv : ''}
            rows={10}
            spellCheck={false}
            placeholder="CSV output appears here..."
            aria-label="CSV output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>
      </div>

      {'error' in conversion && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 font-mono text-xs text-red-700 dark:text-red-300">
          {conversion.error}
        </div>
      )}

      {'rows' in conversion && conversion.rows && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
            Table Preview ({conversion.rows.length} rows × {conversion.headers.length} columns)
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                {conversion.headers.map((h) => (
                  <th key={h} className="border-b border-slate-200 dark:border-slate-800 px-4 py-2 font-mono font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {conversion.rows.slice(0, 20).map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {conversion.headers.map((h) => (
                    <td key={h} className="px-4 py-2 font-mono text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {String(row[h] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
