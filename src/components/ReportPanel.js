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
          ? 'neu-text-muted'
          : pct >= 75
            ? 'neu-text-yes'
            : pct >= 40
              ? 'neu-text-amber'
              : 'neu-text-no';

      return `
        <tr class="neu-row-divider">
          <td class="py-2.5 text-xs font-semibold neu-text-primary">Week ${w.week}</td>
          <td class="py-2.5 text-xs text-right tabular-nums font-semibold neu-text-yes">${w.yes}</td>
          <td class="py-2.5 text-xs text-right tabular-nums font-semibold neu-text-no">${w.no}</td>
          <td class="py-2.5 text-xs text-right tabular-nums neu-text-muted">${w.unmarked}</td>
          <td class="py-2.5 text-xs text-right tabular-nums font-semibold ${rateColor}">${marked > 0 ? `${pct}%` : '—'}</td>
        </tr>
      `;
    })
    .join('');

  const weekdayRowsHtml = report.weekdayBreakdown
    .map((d) => {
      const pct = d.total > 0 ? Math.round((d.yes / d.total) * 100) : 0;
      return `
        <div class="flex items-center gap-3">
          <span class="w-8 text-[11px] font-semibold neu-text-secondary">${d.label}</span>
          <div class="neu-track flex-1 h-2.5 rounded-full overflow-hidden flex">
            ${
              d.total > 0
                ? `<div class="neu-fill-yes h-full transition-all duration-300" style="width: ${pct}%"></div>
                   <div class="neu-fill-no h-full transition-all duration-300" style="width: ${100 - pct}%"></div>`
                : ''
            }
          </div>
          <span class="w-11 text-right text-[11px] font-medium tabular-nums neu-text-secondary">
            ${d.yes}/${d.total}
          </span>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <!-- Monthly Report Header & Debossed KPI Wells -->
    <div class="neu-card rounded-3xl p-4 sm:p-5 space-y-4 sm:space-y-5 min-w-0">
      <div class="flex flex-wrap items-start justify-between gap-2 min-w-0">
        <div class="min-w-0">
          <span class="text-[11px] font-semibold uppercase tracking-wider neu-text-muted">
            Monthly Report
          </span>
          <h3 class="text-base font-semibold tracking-tight neu-text-primary mt-0.5 truncate">
            ${escapeHtml(monthLabel)}
          </h3>
        </div>
        <span class="neu-inset-xs text-[11px] font-semibold tabular-nums px-2.5 py-1 rounded-xl neu-text-secondary whitespace-nowrap shrink-0">
          ${report.elapsedDays}/${report.totalDays} elapsed
        </span>
      </div>

      <!-- 2x2 Debossed Metric Wells -->
      <div class="grid grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
        <div class="neu-inset-yes p-3 rounded-2xl min-w-0">
          <div class="flex items-center gap-1.5 text-[11px] font-semibold neu-text-secondary truncate">
            <span class="neu-badge-solid-yes inline-flex items-center justify-center w-4 h-4 rounded-md shrink-0">
              <i data-lucide="check" class="w-2.5 h-2.5 stroke-[3]"></i>
            </span>
            <span class="truncate">${escapeHtml(yesLabel)} Days</span>
          </div>
          <div class="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span class="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums neu-text-yes">
              ${report.yesCount}
            </span>
            <span class="text-[10px] sm:text-[11px] neu-text-muted tabular-nums">
              / ${report.isCurrentMonth ? report.elapsedDays : report.totalDays} ${report.isCurrentMonth ? 'till date' : ''}
            </span>
          </div>
          ${
            report.isCurrentMonth
              ? `<div class="mt-1 text-[10px] sm:text-[11px] neu-text-muted tabular-nums truncate">
                   ${report.yesCount}/${report.totalDays} month
                 </div>`
              : ''
          }
        </div>

        <div class="neu-inset-no p-3 rounded-2xl min-w-0">
          <div class="flex items-center gap-1.5 text-[11px] font-semibold neu-text-secondary truncate">
            <span class="neu-badge-solid-no inline-flex items-center justify-center w-4 h-4 rounded-md shrink-0">
              <i data-lucide="x" class="w-2.5 h-2.5 stroke-[3]"></i>
            </span>
            <span class="truncate">${escapeHtml(noLabel)} Days</span>
          </div>
          <div class="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span class="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums neu-text-no">
              ${report.noCount}
            </span>
            <span class="text-[10px] sm:text-[11px] neu-text-muted tabular-nums">
              / ${report.isCurrentMonth ? report.elapsedDays : report.totalDays} ${report.isCurrentMonth ? 'till date' : 'missed'}
            </span>
          </div>
          ${
            report.isCurrentMonth
              ? `<div class="mt-1 text-[10px] sm:text-[11px] neu-text-muted tabular-nums truncate">
                   ${report.noCount}/${report.totalDays} month
                 </div>`
              : ''
          }
        </div>

        <div class="neu-inset-sm p-3 rounded-2xl min-w-0">
          <div class="text-[11px] font-semibold neu-text-muted truncate">
            Completion
          </div>
          <div class="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span class="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums neu-text-primary">
              ${report.isCurrentMonth ? report.rateOfElapsed : report.rateOfMarked}%
            </span>
            <span class="text-[10px] sm:text-[11px] neu-text-muted tabular-nums">
              ${report.isCurrentMonth ? 'till date' : 'marked'}
            </span>
          </div>
          <div class="mt-1 text-[10px] sm:text-[11px] neu-text-muted tabular-nums truncate">
            ${report.rateOfMonth}% of ${report.totalDays}d
          </div>
        </div>

        <div class="neu-inset-sm p-3 rounded-2xl min-w-0">
          <div class="text-[11px] font-semibold neu-text-muted truncate">
            Current Streak
          </div>
          <div class="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span class="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums neu-text-primary">
              ${report.currentStreak}d
            </span>
            <span class="text-[10px] sm:text-[11px] neu-text-muted tabular-nums">
              best ${report.monthLongestStreak}d
            </span>
          </div>
        </div>
      </div>

      <!-- Segmented Month Progress Trough -->
      <div class="space-y-2">
        <div class="flex items-center justify-between text-[11px] font-medium neu-text-muted tabular-nums">
          <span>Month distribution</span>
          <span>${report.markedCount} marked · ${report.remainingDays} upcoming</span>
        </div>
        <div class="neu-track h-3.5 w-full rounded-full p-0.5">
          <div class="w-full h-full rounded-full overflow-hidden flex">
            <div class="neu-fill-yes h-full transition-all duration-300" style="width: ${yesPctBar}%" title="${escapeHtml(yesLabel)}: ${report.yesCount}"></div>
            <div class="neu-fill-no h-full transition-all duration-300" style="width: ${noPctBar}%" title="${escapeHtml(noLabel)}: ${report.noCount}"></div>
            <div class="neu-fill-unmarked h-full transition-all duration-300" style="width: ${unmarkedPctBar}%" title="Unmarked elapsed: ${report.unmarkedElapsed}"></div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] font-medium neu-text-secondary tabular-nums pt-0.5">
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full neu-gem bg-emerald-500"></span>
            ${escapeHtml(yesLabel)} (${report.yesCount})
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full neu-gem bg-rose-500"></span>
            ${escapeHtml(noLabel)} (${report.noCount})
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full neu-gem" style="background: var(--neu-unmarked-bar)"></span>
            Unmarked (${report.unmarkedElapsed})
          </span>
        </div>
      </div>
    </div>

    <!-- Weekly Breakdown -->
    <div class="neu-card rounded-3xl p-4 sm:p-5 min-w-0">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h4 class="text-xs font-semibold uppercase tracking-wider neu-text-muted">
          Weekly Breakdown
        </h4>
        <span class="text-[11px] font-medium neu-text-muted tabular-nums">
          ${escapeHtml(monthLabel)}
        </span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="text-[11px] font-semibold neu-text-muted">
              <th class="pb-2 font-semibold">Week</th>
              <th class="pb-2 text-right font-semibold">${escapeHtml(yesLabel)}</th>
              <th class="pb-2 text-right font-semibold">${escapeHtml(noLabel)}</th>
              <th class="pb-2 text-right font-semibold">Open</th>
              <th class="pb-2 text-right font-semibold">Rate</th>
            </tr>
          </thead>
          <tbody>
            ${weeklyRowsHtml}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Day of Week Pattern -->
    <div class="neu-card rounded-3xl p-4 sm:p-5 space-y-3 min-w-0">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h4 class="text-xs font-semibold uppercase tracking-wider neu-text-muted">
          Day-of-Week Pattern
        </h4>
        <span class="text-[11px] font-medium neu-text-muted">
          ${escapeHtml(yesLabel)} / Marked
        </span>
      </div>
      <div class="space-y-2.5">
        ${weekdayRowsHtml}
      </div>
      <div class="pt-3 neu-divider-t flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium neu-text-muted tabular-nums">
        <span>All-time recorded</span>
        <span class="neu-text-secondary">${report.allTimeYes} ${escapeHtml(yesLabel.toLowerCase())} · ${report.allTimeNo} ${escapeHtml(noLabel.toLowerCase())}</span>
      </div>
    </div>
  `;
}
