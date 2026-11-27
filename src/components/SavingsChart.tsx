import React from 'react';
import { MonthlyBillEntry } from '../types/solar';
import { formatInr } from '../utils/solarCalculator';

interface SavingsChartProps {
  bills: MonthlyBillEntry[];
  emptyMessage?: string;
}

export const SavingsChart: React.FC<SavingsChartProps> = ({
  bills,
  emptyMessage = 'Log at least one monthly electricity bill to compare estimated versus actual solar savings.',
}) => {
  if (bills.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-600 dark:text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const recentBills = bills.slice(-6);
  const maxVal = Math.max(
    1000,
    ...recentBills.flatMap((b) => [b.estimatedSavingsInr, Math.max(0, b.actualSavingsInr)])
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-400 inline-block" aria-hidden="true" />
            Estimated Savings
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-emerald-700 inline-block" aria-hidden="true" />
            Actual Savings
          </span>
        </div>
        <span className="font-mono-num">Last {recentBills.length} months</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 items-end pt-2">
        {recentBills.map((entry) => {
          const estPct = Math.max(8, Math.round((entry.estimatedSavingsInr / maxVal) * 100));
          const actPct = Math.max(
            8,
            Math.round((Math.max(0, entry.actualSavingsInr) / maxVal) * 100)
          );

          return (
            <div
              key={entry.id}
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between gap-2"
            >
              <div className="h-28 flex items-end justify-center gap-2">
                <div className="flex flex-col items-center justify-end h-full w-6">
                  <div
                    className="w-full rounded-t-md bg-amber-400 transition-all"
                    style={{ height: `${estPct}%` }}
                    title={`Estimated: ${formatInr(entry.estimatedSavingsInr)}`}
                  />
                </div>
                <div className="flex flex-col items-center justify-end h-full w-6">
                  <div
                    className="w-full rounded-t-md bg-emerald-700 transition-all"
                    style={{ height: `${actPct}%` }}
                    title={`Actual: ${formatInr(entry.actualSavingsInr)}`}
                  />
                </div>
              </div>

              <div className="text-center space-y-0.5 border-t border-slate-200 dark:border-slate-800 pt-2">
                <div className="text-xs font-semibold text-slate-900 dark:text-white font-mono-num">
                  {entry.month}
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono-num font-medium">
                  {formatInr(entry.actualSavingsInr)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                  Est {formatInr(entry.estimatedSavingsInr)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
