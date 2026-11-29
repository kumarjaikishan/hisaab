import { formatReadableDate, getMonthGrid, getTodayParts, WEEKDAYS } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderCalendarGrid(container, state) {
  const { activeCalendar, viewYear, viewMonthIndex, selectedDateIso } = state;
  if (!activeCalendar) {
    container.innerHTML = '';
    return;
  }

  const today = getTodayParts();
  const activeSelectedIso = selectedDateIso || today.iso;
  const cells = getMonthGrid(viewYear, viewMonthIndex);
  const entries = activeCalendar.entries || {};
  const yesLabel = activeCalendar.yesLabel || 'Yes';
  const noLabel = activeCalendar.noLabel || 'No';
  const selectedStatus = entries[activeSelectedIso] || null;
  const isSelectedToday = activeSelectedIso === today.iso;

  const weekdayHeadersHtml = WEEKDAYS.map(
    (day) => `
      <div class="py-1.5 sm:py-2 text-center text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
        ${day}
      </div>
    `
  ).join('');

  const cellsHtml = cells
    .map((cell) => {
      const status = entries[cell.iso] || null;
      const isOutside = !cell.isCurrentMonth;
      const isSelected = cell.iso === activeSelectedIso;

      let surfaceClass =
        'bg-white dark:bg-[#0c0c0e] hover:bg-zinc-50 dark:hover:bg-zinc-900/80 border-zinc-200/80 dark:border-zinc-800/80';

      if (isOutside) {
        surfaceClass =
          'bg-zinc-50/70 dark:bg-zinc-950/60 text-zinc-400 dark:text-zinc-600 border-zinc-200/60 dark:border-zinc-800/50 hover:bg-zinc-100/60 dark:hover:bg-zinc-900/40';
      } else if (status === 'yes') {
        surfaceClass =
          'bg-emerald-50/85 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/45';
      } else if (status === 'no') {
        surfaceClass =
          'bg-rose-50/85 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70 hover:bg-rose-50 dark:hover:bg-rose-950/45';
      }

      const ringClass = cell.isToday
        ? 'ring-2 ring-inset ring-zinc-900 dark:ring-zinc-100 z-10'
        : isSelected
          ? 'ring-1 ring-inset ring-zinc-400 dark:ring-zinc-500 z-10'
          : '';

      const dayNumberClass = cell.isToday
        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 px-1.5 py-0.5 rounded font-semibold'
        : isOutside
          ? 'text-zinc-400 dark:text-zinc-600 font-normal'
          : 'text-zinc-800 dark:text-zinc-200 font-medium';

      // Mobile compact indicator (Lucide icon) vs Desktop full label badge with icon
      const mobileStatusHtml =
        status === 'yes'
          ? `<span class="sm:hidden inline-flex items-center justify-center w-6 h-6 rounded-md bg-emerald-600/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
               <i data-lucide="check-circle-2" class="w-4 h-4"></i>
             </span>`
          : status === 'no'
            ? `<span class="sm:hidden inline-flex items-center justify-center w-6 h-6 rounded-md bg-rose-600/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                 <i data-lucide="x-circle" class="w-4 h-4"></i>
               </span>`
            : `<span class="sm:hidden inline-flex items-center justify-center w-6 h-6 text-zinc-300 dark:text-zinc-700">
                 <i data-lucide="circle-dashed" class="w-3.5 h-3.5"></i>
               </span>`;

      const desktopStatusBadgeHtml =
        status === 'yes'
          ? `<span class="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-600/20 dark:border-emerald-500/30">
               <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"></i>
               ${escapeHtml(yesLabel)}
             </span>`
          : status === 'no'
            ? `<span class="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-rose-600/10 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 border border-rose-600/20 dark:border-rose-500/30">
                 <i data-lucide="x-circle" class="w-3.5 h-3.5 text-rose-600 dark:text-rose-400"></i>
                 ${escapeHtml(noLabel)}
               </span>`
            : `<span class="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-300 dark:text-zinc-700" title="Not marked">
                 <i data-lucide="circle-dashed" class="w-3.5 h-3.5"></i>
               </span>`;

      return `
        <div
          data-action="select-day"
          data-iso="${cell.iso}"
          role="button"
          tabindex="0"
          aria-label="${cell.iso}${cell.isToday ? ' (Today)' : ''}: ${status || 'Unmarked'}"
          class="calendar-cell relative min-h-[58px] sm:min-h-[100px] p-1 sm:p-2 border-r border-b flex flex-col justify-between cursor-pointer select-none ${surfaceClass} ${ringClass}"
        >
          <!-- Top Row: Day number + Today pill -->
          <div class="flex items-center justify-between gap-0.5">
            <span class="text-[11px] sm:text-xs tabular-nums leading-none ${dayNumberClass}">
              ${cell.day}
            </span>
            ${
              cell.isToday
                ? `<span class="hidden sm:inline text-[10px] font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                     Today
                   </span>`
                : ''
            }
          </div>

          <!-- Middle: Mobile compact icon / Desktop status badge -->
          <div class="my-0.5 sm:my-1 flex items-center justify-center sm:justify-start">
            ${mobileStatusHtml}
            ${desktopStatusBadgeHtml}
          </div>

          <!-- Bottom: Yes / No buttons shown ONLY when this date is clicked/selected -->
          ${
            isSelected
              ? `<div class="hidden sm:flex items-center gap-1">
                   <button
                     type="button"
                     data-action="mark-day"
                     data-iso="${cell.iso}"
                     data-status="yes"
                     title="Mark ${escapeHtml(yesLabel)}"
                     class="flex-1 inline-flex items-center justify-center gap-0.5 py-0.5 text-[10px] font-medium rounded border transition-colors ${
                       status === 'yes'
                         ? 'bg-emerald-600 text-white border-emerald-600'
                         : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300'
                     }"
                   >
                     <i data-lucide="check" class="w-3 h-3 stroke-[2.5]"></i>
                     ${escapeHtml(yesLabel)}
                   </button>
                   <button
                     type="button"
                     data-action="mark-day"
                     data-iso="${cell.iso}"
                     data-status="no"
                     title="Mark ${escapeHtml(noLabel)}"
                     class="flex-1 inline-flex items-center justify-center gap-0.5 py-0.5 text-[10px] font-medium rounded border transition-colors ${
                       status === 'no'
                         ? 'bg-rose-600 text-white border-rose-600'
                         : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-rose-500 hover:text-rose-700 dark:hover:text-rose-300'
                     }"
                   >
                     <i data-lucide="x" class="w-3 h-3 stroke-[2.5]"></i>
                     ${escapeHtml(noLabel)}
                   </button>
                 </div>`
              : `<div class="hidden sm:block h-4"></div>`
          }
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] overflow-hidden shadow-sm">
      <!-- 7-column Weekday Header -->
      <div class="grid grid-cols-7 bg-zinc-50/80 dark:bg-zinc-900/50">
        ${weekdayHeadersHtml}
      </div>

      <!-- Full Month Grid -->
      <div class="grid grid-cols-7">
        ${cellsHtml}
      </div>

      <!-- Selected Day Quick Action Bar (Thumb-friendly on mobile) -->
      <div class="px-3 sm:px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div class="flex items-center gap-2 text-xs">
          <span class="font-medium text-zinc-900 dark:text-zinc-100 tabular-nums">
            ${escapeHtml(formatReadableDate(activeSelectedIso))}
          </span>
          ${
            isSelectedToday
              ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">Today</span>`
              : ''
          }
        </div>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            data-action="mark-day"
            data-iso="${activeSelectedIso}"
            data-status="yes"
            class="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors active:scale-[0.98] ${
              selectedStatus === 'yes'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-emerald-500'
            }"
          >
            <i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.5]"></i>
            ${escapeHtml(yesLabel)}
          </button>
          <button
            type="button"
            data-action="mark-day"
            data-iso="${activeSelectedIso}"
            data-status="no"
            class="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors active:scale-[0.98] ${
              selectedStatus === 'no'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-rose-500'
            }"
          >
            <i data-lucide="x" class="w-3.5 h-3.5 stroke-[2.5]"></i>
            ${escapeHtml(noLabel)}
          </button>
          <button
            type="button"
            data-action="clear-day"
            data-iso="${activeSelectedIso}"
            ${!selectedStatus ? 'disabled' : ''}
            class="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors ${
              !selectedStatus ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''
            }"
          >
            <i data-lucide="rotate-ccw" class="w-3 h-3"></i>
            Clear
          </button>
        </div>
      </div>

      <!-- Footer Legend & Keyboard Hints -->
      <div class="px-3 sm:px-4 py-2 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
        <div class="flex flex-wrap items-center gap-3 sm:gap-4">
          <span class="inline-flex items-center gap-1">
            <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"></i>
            ${escapeHtml(yesLabel)}
          </span>
          <span class="inline-flex items-center gap-1">
            <i data-lucide="x-circle" class="w-3.5 h-3.5 text-rose-600 dark:text-rose-400"></i>
            ${escapeHtml(noLabel)}
          </span>
          <span class="inline-flex items-center gap-1">
            <i data-lucide="circle-dashed" class="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-600"></i>
            Unmarked
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-sm ring-2 ring-zinc-900 dark:ring-zinc-100"></span>
            Today
          </span>
        </div>
        <div class="hidden sm:flex items-center gap-3 tabular-nums">
          <span>Click a date to show Yes / No</span>
          <span>·</span>
          <span><kbd class="px-1 py-0.5 rounded bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-[10px]">Y</kbd> / <kbd class="px-1 py-0.5 rounded bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-[10px]">N</kbd> mark today</span>
          <span>·</span>
          <span><kbd class="px-1 py-0.5 rounded bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-[10px]">←</kbd> <kbd class="px-1 py-0.5 rounded bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-[10px]">→</kbd> month</span>
        </div>
      </div>
    </div>
  `;
}
