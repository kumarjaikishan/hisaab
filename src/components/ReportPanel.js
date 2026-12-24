import { formatMonthYear } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';
import { computeMonthlyReport } from '../utils/report.js';

export function renderReportPanel(container, state) {
  const { activeCalendar, viewYear, viewMonthIndex } = state;
  if (!activeCalendar) {
    container.innerHTML = '';
    return;
  }

  const report = computeMonthlyReport(activeCalendar, viewYear, viewMonthIndex);
  const monthLabel = formatMonthYear(viewYear, viewMonthIndex);
  const yesLabel = activeCalendar.yesLabel || 'Yes';
  const noLabel = activeCalendar.noLabel || 'No';

  const yesPctBar = report.totalDays > 0 ? (report.yesCount / report.totalDays) * 100 : 0;
  const noPctBar = report.totalDays > 0 ? (report.noCount / report.totalDays) * 100 : 0;
  const unmarkedPctBar =
    report.totalDays > 0 ? (report.unmarkedElapsed / report.totalDays) * 100 : 0;

  const weeklyRowsHtml = report.weeklySummary
    .map((w) => {
      const marked = w.yes + w.no;
      const pct = marked > 0 ? Math.round((w.yes / marked) * 100) : 0;
      const rateColor =
        marked === 0
          ? 'text-zinc-400 dark:text-zinc-500'
          : pct >= 75
            ? 'text-emerald-700 dark:text-emerald-400'
            : pct >= 40
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-rose-600 dark:text-rose-400';

      return `
        <tr class="border-t border-zinc-100 dark:border-zinc-800/80">
          <td class="py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">Week ${w.week}</td>
          <td class="py-2 text-xs text-right tabular-nums font-medium text-emerald-700 dark:text-emerald-400">${w.yes}</td>
          <td class="py-2 text-xs text-right tabular-nums font-medium text-rose-700 dark:text-rose-400">${w.no}</td>
          <td class="py-2 text-xs text-right tabular-nums text-zinc-400 dark:text-zinc-500">${w.unmarked}</td>
          <td class="py-2 text-xs text-right tabular-nums font-semibold ${rateColor}">${marked > 0 ? `${pct}%` : '—'}</td>
        </tr>
      `;
    })
    .join('');

  const weekdayRowsHtml = report.weekdayBreakdown
    .map((d) => {
      const pct = d.total > 0 ? Math.round((d.yes / d.total) * 100) : 0;
      return `
        <div class="flex items-center gap-2.5">
          <span class="w-8 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">${d.label}</span>
          <div class="flex-1 h-2 rounded-sm bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex">
            ${
              d.total > 0
                ? `<div class="h-full bg-emerald-500" style="width: ${pct}%"></div>
                   <div class="h-full bg-rose-500" style="width: ${100 - pct}%"></div>`
                : ''
            }
          </div>
          <span class="w-12 text-right text-[11px] tabular-nums text-zinc-600 dark:text-zinc-400">
            ${d.yes}/${d.total}
          </span>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <!-- Monthly Report Header & KPIs -->
    <div class="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] p-4 shadow-sm space-y-4">
      <div class="flex items-start justify-between gap-2">
        <div>
          <span class="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Monthly Report
          </span>
          <h3 class="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mt-0.5">
            ${escapeHtml(monthLabel)}
          </h3>
        </div>
        <span class="text-[11px] font-medium tabular-nums px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300">
          ${report.elapsedDays}/${report.totalDays} days elapsed
        </span>
      </div>

      <!-- 2x2 Compact Metric Grid -->
      <div class="grid grid-cols-2 gap-2.5">
        <div class="p-3 rounded-md border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40">
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <span class="inline-flex items-center justify-center w-3.5 h-3.5 rounded-xs bg-emerald-600 text-white">
              <i data-lucide="check" class="w-2.5 h-2.5 stroke-[3]"></i>
            </span>
            ${escapeHtml(yesLabel)} Days
          </div>
          <div class="mt-1 flex items-baseline gap-1.5">
            <span class="text-2xl font-semibold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
              ${report.yesCount}
            </span>
            <span class="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              / ${report.isCurrentMonth ? report.elapsedDays : report.totalDays} ${report.isCurrentMonth ? 'till date' : ''}
            </span>
          </div>
          ${
            report.isCurrentMonth
              ? `<div class="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                   ${report.yesCount} / ${report.totalDays} total monthly
                 </div>`
              : ''
          }
        </div>

        <div class="p-3 rounded-md border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40">
          <div class="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <span class="inline-flex items-center justify-center w-3.5 h-3.5 rounded-xs bg-rose-600 text-white">
              <i data-lucide="x" class="w-2.5 h-2.5 stroke-[3]"></i>
            </span>
            ${escapeHtml(noLabel)} Days
          </div>
          <div class="mt-1 flex items-baseline gap-1.5">
            <span class="text-2xl font-semibold tracking-tight tabular-nums text-rose-600 dark:text-rose-400">
              ${report.noCount}
            </span>
            <span class="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              / ${report.isCurrentMonth ? report.elapsedDays : report.totalDays} ${report.isCurrentMonth ? 'till date' : 'missed'}
            </span>
          </div>
          ${
            report.isCurrentMonth
              ? `<div class="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                   ${report.noCount} / ${report.totalDays} total monthly
                 </div>`
              : ''
          }
        </div>

        <div class="p-3 rounded-md border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40">
          <div class="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Completion Rate
          </div>
          <div class="mt-1 flex items-baseline gap-1.5">
            <span class="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
              ${report.isCurrentMonth ? report.rateOfElapsed : report.rateOfMarked}%
            </span>
            <span class="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
              ${report.isCurrentMonth ? 'till date' : 'of marked'}
            </span>
          </div>
          <div class="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
            ${report.rateOfMonth}% of ${report.totalDays}d month
          </div>
        </div>

        <div class="p-3 rounded-md border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40">
          <div class="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Current Streak
          </div>
          <div class="mt-1 flex items-baseline gap-1.5">
            <span class="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
              ${report.currentStreak}d
            </span>
            <span class="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
              best ${report.monthLongestStreak}d
            </span>
          </div>
        </div>
      </div>

      <!-- Segmented Month Progress Bar -->
      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
          <span>Month distribution</span>
          <span>${report.markedCount} marked · ${report.remainingDays} upcoming</span>
        </div>
        <div class="h-2.5 w-full rounded-sm bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex">
          <div class="h-full bg-emerald-500 transition-all duration-300" style="width: ${yesPctBar}%" title="${escapeHtml(yesLabel)}: ${report.yesCount}"></div>
          <div class="h-full bg-rose-500 transition-all duration-300" style="width: ${noPctBar}%" title="${escapeHtml(noLabel)}: ${report.noCount}"></div>
          <div class="h-full bg-zinc-300 dark:bg-zinc-600 transition-all duration-300" style="width: ${unmarkedPctBar}%" title="Unmarked elapsed: ${report.unmarkedElapsed}"></div>
        </div>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums pt-0.5">
          <span class="inline-flex items-center gap-1">
            <span class="w-2 h-2 rounded-xs bg-emerald-500"></span>
            ${escapeHtml(yesLabel)} (${report.yesCount})
          </span>
          <span class="inline-flex items-center gap-1">
            <span class="w-2 h-2 rounded-xs bg-rose-500"></span>
            ${escapeHtml(noLabel)} (${report.noCount})
          </span>
          <span class="inline-flex items-center gap-1">
            <span class="w-2 h-2 rounded-xs bg-zinc-300 dark:bg-zinc-600"></span>
            Unmarked (${report.unmarkedElapsed})
          </span>
        </div>
      </div>
    </div>

    <!-- Weekly Breakdown -->
    <div class="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] p-4 shadow-sm">
      <div class="flex items-center justify-between mb-2">
        <h4 class="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Weekly Breakdown
        </h4>
        <span class="text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums">
          ${escapeHtml(monthLabel)}
        </span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
              <th class="pb-1.5 font-medium">Week</th>
              <th class="pb-1.5 text-right font-medium">${escapeHtml(yesLabel)}</th>
              <th class="pb-1.5 text-right font-medium">${escapeHtml(noLabel)}</th>
              <th class="pb-1.5 text-right font-medium">Open</th>
              <th class="pb-1.5 text-right font-medium">Rate</th>
            </tr>
          </thead>
          <tbody>
            ${weeklyRowsHtml}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Day of Week Pattern -->
    <div class="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] p-4 shadow-sm space-y-2.5">
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Day-of-Week Pattern
        </h4>
        <span class="text-[11px] text-zinc-400 dark:text-zinc-500">
          ${escapeHtml(yesLabel)} / Marked
        </span>
      </div>
      <div class="space-y-2">
        ${weekdayRowsHtml}
      </div>
      <div class="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
        <span>All-time recorded</span>
        <span>${report.allTimeYes} ${escapeHtml(yesLabel.toLowerCase())} · ${report.allTimeNo} ${escapeHtml(noLabel.toLowerCase())}</span>
      </div>
    </div>
  `;
}
