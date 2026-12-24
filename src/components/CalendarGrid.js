import { formatReadableDate, getMonthGrid, getTodayParts, WEEKDAYS } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderCalendarGrid(container, state) {
  const { activeCalendar, viewYear, viewMonthIndex, selectedDateIso } = state;
  if (!activeCalendar) {
    container.innerHTML = `
      <div class="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] p-8 sm:p-12 text-center shadow-sm">
        <div class="mx-auto w-11 h-11 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-300 mb-4">
          <i data-lucide="calendar-plus" class="w-5 h-5"></i>
        </div>
        <h3 class="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Create your first task
        </h3>
        <p class="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1.5 leading-relaxed">
          Start tracking anything daily — Milk delivery, Daily work, Gym, Reading, or any custom habit — with instant Yes/No check-ins and live monthly reports.
        </p>
        <button
          type="button"
          data-action="open-create-modal"
          class="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors active:scale-[0.98]"
        >
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          Create New Task
        </button>
      </div>
    `;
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
      if (!cell.isCurrentMonth) {
        return `<div aria-hidden="true" class="min-h-[58px] sm:min-h-[96px] border-r border-b border-zinc-200/60 dark:border-zinc-800/50 bg-zinc-50/50 dark:bg-zinc-950/40"></div>`;
      }

      const status = entries[cell.iso] || null;
      const isSelected = cell.iso === activeSelectedIso;

      let surfaceClass = cell.isToday
        ? 'bg-zinc-50/90 dark:bg-zinc-900/70 hover:bg-zinc-100/80 dark:hover:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80'
        : 'bg-white dark:bg-[#0c0c0e] hover:bg-zinc-50/90 dark:hover:bg-zinc-900/70 border-zinc-200/80 dark:border-zinc-800/80';

      if (status === 'yes') {
        surfaceClass =
          'bg-emerald-50/85 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 hover:bg-emerald-50 dark:hover:bg-emerald-950/50';
      } else if (status === 'no') {
        surfaceClass =
          'bg-rose-50/85 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70 hover:bg-rose-50 dark:hover:bg-rose-950/50';
      }

      const ringClass = cell.isToday
        ? 'ring-2 ring-inset ring-zinc-900 dark:ring-zinc-100 z-10'
        : isSelected
          ? 'ring-1 ring-inset ring-zinc-400 dark:ring-zinc-500 z-10'
          : '';

      const dayNumberClass = cell.isToday
        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 px-1.5 py-0.5 rounded font-semibold'
        : 'text-zinc-800 dark:text-zinc-200 font-medium';

      // Icon-only status indicator on the date cell (no "Yes" / "No" text)
      const cellStatusIconHtml =
        status === 'yes'
          ? `<span title="${escapeHtml(yesLabel)}" class="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-emerald-600 text-white shadow-xs">
               <i data-lucide="check" class="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.75]"></i>
             </span>`
          : status === 'no'
            ? `<span title="${escapeHtml(noLabel)}" class="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-rose-600 text-white shadow-xs">
                 <i data-lucide="x" class="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.75]"></i>
               </span>`
            : `<span title="Not marked" class="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 text-zinc-200 dark:text-zinc-800 group-hover:text-zinc-400 dark:group-hover:text-zinc-600 transition-colors">
                 <i data-lucide="circle-dashed" class="w-4 h-4"></i>
               </span>`;

      return `
        <div
          data-action="open-day-modal"
          data-iso="${cell.iso}"
          role="button"
          tabindex="0"
          aria-label="${cell.iso}${cell.isToday ? ' (Today)' : ''}: ${status || 'Unmarked'}"
          class="calendar-cell group relative min-h-[58px] sm:min-h-[96px] p-1 sm:p-2 border-r border-b flex flex-col justify-between cursor-pointer select-none ${surfaceClass} ${ringClass}"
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

          <!-- Center: Icon-only status -->
          <div class="my-1 flex-1 flex items-center justify-center">
            ${cellStatusIconHtml}
          </div>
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

      <!-- Full Month Grid (-mr-px -mb-px prevents double borders on outer edges) -->
      <div class="grid grid-cols-7 -mr-px -mb-px">
        ${cellsHtml}
      </div>
    </div>
  `;
}
