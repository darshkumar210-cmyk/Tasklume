import { useMemo, useState } from 'react';
import { Eraser, FileText } from 'lucide-react';

const SAMPLE_NUMBERS = '12, 18, 20, 20, 25, 31, 42';

function fmt(n: number): string {
  return Number.isFinite(n) ? Number(n.toFixed(4)).toString() : '—';
}

export default function AverageCalculatorTool() {
  const [input, setInput] = useState(SAMPLE_NUMBERS);

  const stats = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      return { empty: true as const };
    }

    const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
    const invalidTokens: string[] = [];
    const nums: number[] = [];

    for (const token of tokens) {
      const parsed = Number(token);
      if (!Number.isFinite(parsed)) {
        invalidTokens.push(token);
      } else {
        nums.push(parsed);
      }
    }

    if (nums.length === 0) {
      return { error: `No valid numbers found. Invalid entries: ${invalidTokens.join(', ')}` };
    }

    const sorted = [...nums].sort((a, b) => a - b);
    const count = nums.length;
    const sum = nums.reduce((acc, v) => acc + v, 0);
    const mean = sum / count;

    const mid = Math.floor(count / 2);
    const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

    const freq = new Map<number, number>();
    let maxFreq = 0;
    for (const n of nums) {
      const next = (freq.get(n) || 0) + 1;
      freq.set(n, next);
      if (next > maxFreq) maxFreq = next;
    }
    const modes =
      maxFreq > 1
        ? Array.from(freq.entries())
            .filter(([, f]) => f === maxFreq)
            .map(([n]) => n)
        : [];

    const min = sorted[0];
    const max = sorted[count - 1];
    const range = max - min;

    const sqDiffSum = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0);
    const popStdDev = Math.sqrt(sqDiffSum / count);
    const sampleStdDev = count > 1 ? Math.sqrt(sqDiffSum / (count - 1)) : 0;

    return {
      empty: false as const,
      invalidTokens,
      count,
      sum,
      mean,
      median,
      modes,
      min,
      max,
      range,
      popStdDev,
      sampleStdDev,
    };
  }, [input]);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="avg-input" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Enter numbers separated by commas, spaces, or new lines
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_NUMBERS)}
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
          id="avg-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          placeholder="e.g. 14, 22, 18, 25, 31"
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
        />
      </div>

      {'error' in stats && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {stats.error}
        </div>
      )}

      {!('error' in stats) && stats.empty && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Enter at least one number above to calculate mean, median, mode, and spread.
        </div>
      )}

      {!('error' in stats) && !stats.empty && (
        <div className="space-y-4">
          {stats.invalidTokens.length > 0 && (
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Ignored non-numeric entries: {stats.invalidTokens.join(', ')}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Mean (Average)', value: fmt(stats.mean), highlight: true },
              { label: 'Median', value: fmt(stats.median), highlight: false },
              {
                label: 'Mode',
                value: stats.modes.length > 0 ? stats.modes.map(fmt).join(', ') : 'No repeats',
                highlight: false,
              },
              { label: 'Sum', value: fmt(stats.sum), highlight: false },
              { label: 'Count', value: stats.count.toLocaleString(), highlight: false },
              { label: 'Min / Max', value: `${fmt(stats.min)} / ${fmt(stats.max)}`, highlight: false },
              { label: 'Range', value: fmt(stats.range), highlight: false },
              { label: 'Std Dev (Sample)', value: fmt(stats.sampleStdDev), highlight: false },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-xl border p-4 ${
                  item.highlight
                    ? 'border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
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
    </div>
  );
}
