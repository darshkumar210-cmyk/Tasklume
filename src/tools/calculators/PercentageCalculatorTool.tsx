import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  return Number(n.toFixed(4)).toString();
}

export default function PercentageCalculatorTool() {
  const [p1, setP1] = useState('15');
  const [v1, setV1] = useState('240');

  const [x2, setX2] = useState('45');
  const [y2, setY2] = useState('180');

  const [from3, setFrom3] = useState('120');
  const [to3, setTo3] = useState('150');

  const handleReset = () => {
    setP1('');
    setV1('');
    setX2('');
    setY2('');
    setFrom3('');
    setTo3('');
  };

  const nP1 = parseFloat(p1);
  const nV1 = parseFloat(v1);
  const res1 = Number.isFinite(nP1) && Number.isFinite(nV1) ? (nP1 / 100) * nV1 : null;

  const nX2 = parseFloat(x2);
  const nY2 = parseFloat(y2);
  const valid2 = Number.isFinite(nX2) && Number.isFinite(nY2) && nY2 !== 0;
  const res2 = valid2 ? (nX2 / nY2) * 100 : null;

  const nFrom3 = parseFloat(from3);
  const nTo3 = parseFloat(to3);
  const valid3 = Number.isFinite(nFrom3) && Number.isFinite(nTo3) && nFrom3 !== 0;
  const res3 = valid3 ? ((nTo3 - nFrom3) / Math.abs(nFrom3)) * 100 : null;

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset All
        </button>
      </div>

      {/* Mode 1: What is X% of Y? */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          1. What is X% of Y?
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-slate-600 dark:text-slate-400">What is</span>
          <input
            type="number"
            value={p1}
            onChange={(e) => setP1(e.target.value)}
            placeholder="15"
            aria-label="Percentage value"
            className="w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />
          <span className="text-slate-600 dark:text-slate-400">% of</span>
          <input
            type="number"
            value={v1}
            onChange={(e) => setV1(e.target.value)}
            placeholder="240"
            aria-label="Base number"
            className="w-32 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />
          <span className="text-slate-500">=</span>
          <span className="font-mono text-lg font-bold text-blue-700 dark:text-blue-400 tabular-nums">
            {res1 !== null ? fmtNum(res1) : '—'}
          </span>
        </div>
        {res1 !== null && (
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Formula: ({nP1} / 100) × {nV1} = {fmtNum(res1)}
          </p>
        )}
      </div>

      {/* Mode 2: X is what % of Y? */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          2. X is what percentage of Y?
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <input
            type="number"
            value={x2}
            onChange={(e) => setX2(e.target.value)}
            placeholder="45"
            aria-label="Part value"
            className="w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />
          <span className="text-slate-600 dark:text-slate-400">is what % of</span>
          <input
            type="number"
            value={y2}
            onChange={(e) => setY2(e.target.value)}
            placeholder="180"
            aria-label="Total value"
            className="w-32 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />
          <span className="text-slate-500">=</span>
          <span className="font-mono text-lg font-bold text-blue-700 dark:text-blue-400 tabular-nums">
            {res2 !== null ? `${fmtNum(res2)}%` : '—'}
          </span>
        </div>
        {Number.isFinite(nY2) && nY2 === 0 && (
          <p className="text-xs text-red-600 dark:text-red-400">Total value (Y) cannot be 0.</p>
        )}
        {res2 !== null && (
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Formula: ({nX2} / {nY2}) × 100 = {fmtNum(res2)}%
          </p>
        )}
      </div>

      {/* Mode 3: Percentage Increase / Decrease */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          3. Percentage Increase or Decrease
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-slate-600 dark:text-slate-400">From</span>
          <input
            type="number"
            value={from3}
            onChange={(e) => setFrom3(e.target.value)}
            placeholder="120"
            aria-label="Starting value"
            className="w-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />
          <span className="text-slate-600 dark:text-slate-400">to</span>
          <input
            type="number"
            value={to3}
            onChange={(e) => setTo3(e.target.value)}
            placeholder="150"
            aria-label="Ending value"
            className="w-32 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />
          <span className="text-slate-500">=</span>
          <span
            className={`font-mono text-lg font-bold tabular-nums ${
              res3 === null
                ? 'text-slate-400'
                : res3 >= 0
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {res3 !== null ? `${res3 > 0 ? '+' : ''}${fmtNum(res3)}%` : '—'}
          </span>
        </div>
        {Number.isFinite(nFrom3) && nFrom3 === 0 && (
          <p className="text-xs text-red-600 dark:text-red-400">Starting value cannot be 0 for percentage change.</p>
        )}
        {res3 !== null && (
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Difference: {nTo3 - nFrom3 > 0 ? '+' : ''}{fmtNum(nTo3 - nFrom3)} ({res3 >= 0 ? 'increase' : 'decrease'})
          </p>
        )}
      </div>
    </div>
  );
}
