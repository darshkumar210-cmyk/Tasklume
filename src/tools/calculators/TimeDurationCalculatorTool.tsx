import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

function parseTimeToSeconds(timeStr: string): number | null {
  const parts = timeStr.split(':').map((p) => Number(p));
  if (parts.length < 2 || parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
    return null;
  }
  const [h, m, s = 0] = parts;
  return h * 3600 + m * 60 + s;
}

function formatHms(totalSeconds: number): string {
  const abs = Math.abs(Math.round(totalSeconds));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const sign = totalSeconds < 0 ? '-' : '';
  return `${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TimeDurationCalculatorTool() {
  const [mode, setMode] = useState<'between' | 'math'>('between');

  // Mode 1: Time between two clock times
  const [startTime, setStartTime] = useState('08:45:00');
  const [endTime, setEndTime] = useState('17:15:00');
  const [overnight, setOvernight] = useState(false);

  // Mode 2: Add / Subtract durations
  const [hA, setHA] = useState('2');
  const [mA, setMA] = useState('45');
  const [sA, setSA] = useState('0');
  const [op, setOp] = useState<'+' | '-'>('+');
  const [hB, setHB] = useState('1');
  const [mB, setMB] = useState('35');
  const [sB, setSB] = useState('30');

  const betweenResult = useMemo(() => {
    const s1 = parseTimeToSeconds(startTime);
    const s2 = parseTimeToSeconds(endTime);
    if (s1 === null || s2 === null) {
      return { error: 'Enter valid start and end times.' };
    }
    let diff = s2 - s1;
    if (diff < 0 || (overnight && s2 <= s1)) {
      diff = 86400 - s1 + s2;
    }
    return {
      totalSeconds: diff,
      hms: formatHms(diff),
      decimalHours: (diff / 3600).toFixed(2),
      totalMinutes: (diff / 60).toFixed(1),
    };
  }, [startTime, endTime, overnight]);

  const mathResult = useMemo(() => {
    const a = (Number(hA) || 0) * 3600 + (Number(mA) || 0) * 60 + (Number(sA) || 0);
    const b = (Number(hB) || 0) * 3600 + (Number(mB) || 0) * 60 + (Number(sB) || 0);
    const total = op === '+' ? a + b : a - b;
    return {
      totalSeconds: total,
      hms: formatHms(total),
      decimalHours: (total / 3600).toFixed(2),
      totalMinutes: (total / 60).toFixed(1),
    };
  }, [hA, mA, sA, op, hB, mB, sB]);

  const activeResult = mode === 'between' ? betweenResult : mathResult;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
          {[
            { id: 'between' as const, label: 'Time Between Clock Times' },
            { id: 'math' as const, label: 'Add / Subtract Durations' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === tab.id
                  ? 'bg-blue-600 text-white dark:bg-blue-600'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setStartTime('09:00:00');
            setEndTime('17:00:00');
            setOvernight(false);
            setHA('0');
            setMA('0');
            setSA('0');
            setHB('0');
            setMB('0');
            setSB('0');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {mode === 'between' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Start Time
              <input
                type="time"
                step="1"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              End Time
              <input
                type="time"
                step="1"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={overnight}
              onChange={(e) => setOvernight(e.target.checked)}
              className="rounded accent-blue-600"
            />
            End time is on the following day (overnight shift)
          </label>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Hours
                <input
                  type="number"
                  min={0}
                  value={hA}
                  onChange={(e) => setHA(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-sm tabular-nums"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Min
                <input
                  type="number"
                  min={0}
                  value={mA}
                  onChange={(e) => setMA(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-sm tabular-nums"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Sec
                <input
                  type="number"
                  min={0}
                  value={sA}
                  onChange={(e) => setSA(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-sm tabular-nums"
                />
              </label>
            </div>

            <div className="flex justify-center gap-1.5">
              {(['+', '-'] as const).map((symbol) => (
                <button
                  key={symbol}
                  type="button"
                  onClick={() => setOp(symbol)}
                  className={`h-10 w-10 rounded-lg font-mono text-base font-bold transition-colors ${
                    op === symbol
                      ? 'bg-blue-600 text-white dark:bg-blue-600'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {symbol}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Hours
                <input
                  type="number"
                  min={0}
                  value={hB}
                  onChange={(e) => setHB(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-sm tabular-nums"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Min
                <input
                  type="number"
                  min={0}
                  value={mB}
                  onChange={(e) => setMB(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-sm tabular-nums"
                />
              </label>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Sec
                <input
                  type="number"
                  min={0}
                  value={sB}
                  onChange={(e) => setSB(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 font-mono text-sm tabular-nums"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {'error' in activeResult ? (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {activeResult.error}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
            <p className="text-xs text-blue-800 dark:text-blue-300">Duration (HH:MM:SS)</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {activeResult.hms}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Decimal Hours</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {activeResult.decimalHours} h
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Minutes</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {activeResult.totalMinutes} m
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
