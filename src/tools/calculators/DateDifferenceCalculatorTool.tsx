import { useMemo, useState } from 'react';
import {
  addDays,
  differenceInBusinessDays,
  differenceInCalendarDays,
  differenceInHours,
  differenceInWeeks,
  intervalToDuration,
  isValid,
  parseISO,
} from 'date-fns';
import { ArrowLeftRight, RotateCcw } from 'lucide-react';

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function addDaysIso(days: number): string {
  return addDays(new Date(), days).toISOString().split('T')[0];
}

export default function DateDifferenceCalculatorTool() {
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState(() => addDaysIso(45));
  const [inclusive, setInclusive] = useState(false);

  const calculation = useMemo(() => {
    if (!startDate || !endDate) return { error: 'Select both a start date and an end date.' };
    const start = parseISO(startDate);
    const endRaw = parseISO(endDate);
    if (!isValid(start) || !isValid(endRaw)) {
      return { error: 'Enter valid calendar dates.' };
    }

    const swapped = endRaw < start;
    const earlier = swapped ? endRaw : start;
    const laterRaw = swapped ? start : endRaw;
    const later = inclusive ? addDays(laterRaw, 1) : laterRaw;

    const totalDays = differenceInCalendarDays(later, earlier);
    const totalWeeks = differenceInWeeks(later, earlier);
    const remainingDaysAfterWeeks = totalDays % 7;
    const totalHours = differenceInHours(later, earlier);
    const weekdays = differenceInBusinessDays(later, earlier);
    const duration = intervalToDuration({ start: earlier, end: later });

    return {
      swapped,
      totalDays,
      totalWeeks,
      remainingDaysAfterWeeks,
      totalHours,
      weekdays,
      years: duration.years || 0,
      months: duration.months || 0,
      days: duration.days || 0,
    };
  }, [startDate, endDate, inclusive]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Start Date
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              setStartDate(endDate);
              setEndDate(startDate);
            }}
            aria-label="Swap start and end dates"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            End Date
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={inclusive}
              onChange={(e) => setInclusive(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Include end date (+1 day)
          </label>

          <button
            type="button"
            onClick={() => {
              setStartDate(todayIso());
              setEndDate(addDaysIso(30));
              setInclusive(false);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to 30 days
          </button>
        </div>
      </div>

      {'error' in calculation ? (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {calculation.error}
        </div>
      ) : (
        <div className="space-y-4">
          {calculation.swapped && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Note: End date is earlier than start date; showing absolute elapsed duration.
            </p>
          )}

          <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-5">
            <p className="text-xs font-medium text-blue-800 dark:text-blue-300">Calendar Breakdown</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {calculation.years > 0 ? `${calculation.years} year${calculation.years === 1 ? '' : 's'}, ` : ''}
              {calculation.months} month{calculation.months === 1 ? '' : 's'}, {calculation.days} day{calculation.days === 1 ? '' : 's'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Days', value: calculation.totalDays.toLocaleString() },
              {
                label: 'Weeks + Days',
                value: `${calculation.totalWeeks}w ${calculation.remainingDaysAfterWeeks}d`,
              },
              { label: 'Weekdays (Mon–Fri)', value: calculation.weekdays.toLocaleString() },
              { label: 'Total Hours', value: calculation.totalHours.toLocaleString() },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
