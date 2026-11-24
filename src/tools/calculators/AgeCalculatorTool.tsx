import { useMemo, useState } from 'react';
import {
  addYears,
  differenceInCalendarDays,
  differenceInHours,
  differenceInWeeks,
  format,
  intervalToDuration,
  isValid,
  parseISO,
} from 'date-fns';
import { RotateCcw } from 'lucide-react';

function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

export default function AgeCalculatorTool() {
  const [birthDate, setBirthDate] = useState('1995-07-14');
  const [asOfDate, setAsOfDate] = useState(todayIso);

  const age = useMemo(() => {
    if (!birthDate || !asOfDate) return { error: 'Enter both a date of birth and target date.' };
    const dob = parseISO(birthDate);
    const target = parseISO(asOfDate);
    if (!isValid(dob) || !isValid(target)) {
      return { error: 'Please enter valid dates.' };
    }
    if (dob > target) {
      return { error: 'Date of birth cannot be later than the "Age As Of" date.' };
    }

    const duration = intervalToDuration({ start: dob, end: target });
    const totalDays = differenceInCalendarDays(target, dob);
    const totalWeeks = differenceInWeeks(target, dob);
    const totalHours = differenceInHours(target, dob);

    let nextBirthday = new Date(target.getFullYear(), dob.getMonth(), dob.getDate());
    if (nextBirthday <= target) {
      nextBirthday = addYears(nextBirthday, 1);
    }
    const daysToNextBirthday = differenceInCalendarDays(nextBirthday, target);

    return {
      years: duration.years || 0,
      months: duration.months || 0,
      days: duration.days || 0,
      totalDays,
      totalWeeks,
      totalHours,
      daysToNextBirthday,
      birthWeekday: format(dob, 'EEEE'),
      nextBirthdayLabel: format(nextBirthday, 'MMM d, yyyy'),
    };
  }, [birthDate, asOfDate]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Date of Birth
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Calculate Age As Of
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setBirthDate('1995-07-14');
              setAsOfDate(todayIso());
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to today
          </button>
        </div>
      </div>

      {'error' in age ? (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {age.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-5">
            <p className="text-xs font-medium text-blue-800 dark:text-blue-300">Exact Age</p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {age.years} years, {age.months} months, {age.days} days
            </p>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              Born on a {age.birthWeekday} · Next birthday ({age.nextBirthdayLabel}) in{' '}
              <strong className="tabular-nums text-slate-900 dark:text-slate-100">
                {age.daysToNextBirthday} days
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Total Weeks Lived', value: age.totalWeeks.toLocaleString() },
              { label: 'Total Days Lived', value: age.totalDays.toLocaleString() },
              { label: 'Approximate Hours', value: age.totalHours.toLocaleString() },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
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
