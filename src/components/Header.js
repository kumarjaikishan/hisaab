import { formatMonthYear, formatReadableDate, getTodayParts } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderHeader(container, state) {
  const { activeCalendar, viewYear, viewMonthIndex } = state;
  if (!activeCalendar) {
    container.innerHTML = '';
    return;
  }

  const today = getTodayParts();
  const todayStatus = activeCalendar.entries?.[today.iso] || null;
  const monthYearLabel = formatMonthYear(viewYear, viewMonthIndex);
  const isViewingCurrentMonth =
    viewYear === today.year && viewMonthIndex === today.monthIndex;

  container.innerHTML = `
    <div class="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      <!-- Top/Left: Active Calendar Title & Quick Today Check-in -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between lg:justify-start gap-2.5 sm:gap-4 min-w-0">
        <div class="flex items-start justify-between gap-2 min-w-0">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h2 class="text-base sm:text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                ${escapeHtml(activeCalendar.name)}
              </h2>
              <button
                type="button"
                data-action="edit-calendar"
                data-id="${escapeHtml(activeCalendar.id)}"
                class="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                Edit
              </button>
            </div>
            ${
              activeCalendar.description
                ? `<p class="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">${escapeHtml(activeCalendar.description)}</p>`
                : `<p class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Tap any day to mark ${escapeHtml(activeCalendar.yesLabel)} / ${escapeHtml(activeCalendar.noLabel)}</p>`
            }
          </div>
        </div>

        <!-- Quick Check-in for Today (Full-width & touch-friendly on mobile) -->
        <div class="flex items-center justify-between sm:justify-start gap-2 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 shrink-0">
          <span class="text-xs font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
            Today (${escapeHtml(formatReadableDate(today.iso).split(',')[1].trim())})
          </span>
          <div class="inline-flex items-center gap-1.5 flex-1 sm:flex-initial justify-end">
            <button
              type="button"
              data-action="mark-day"
              data-iso="${today.iso}"
              data-status="yes"
              class="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-1.5 sm:py-1 rounded text-xs font-medium transition-colors active:scale-[0.98] ${
                todayStatus === 'yes'
                  ? 'bg-emerald-600 text-white border border-emerald-600'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400'
              }"
            >
              <i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.5]"></i>
              ${escapeHtml(activeCalendar.yesLabel)}
            </button>
            <button
              type="button"
              data-action="mark-day"
              data-iso="${today.iso}"
              data-status="no"
              class="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-1.5 sm:py-1 rounded text-xs font-medium transition-colors active:scale-[0.98] ${
                todayStatus === 'no'
                  ? 'bg-rose-600 text-white border border-rose-600'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 hover:text-rose-700 dark:hover:text-rose-400'
              }"
            >
              <i data-lucide="x" class="w-3.5 h-3.5 stroke-[2.5]"></i>
              ${escapeHtml(activeCalendar.noLabel)}
            </button>
          </div>
        </div>
      </div>

      <!-- Bottom/Right: Month Navigation & Export -->
      <div class="flex items-center justify-between lg:justify-end gap-2 shrink-0">
        <div class="inline-flex items-center flex-1 sm:flex-initial rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <button
            type="button"
            data-action="prev-month"
            title="Previous month (Left arrow)"
            class="px-3 py-2 sm:px-2.5 sm:py-1.5 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-l-md border-r border-zinc-200 dark:border-zinc-800 transition-colors"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <span class="flex-1 sm:flex-initial px-3 py-1.5 text-xs sm:text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums sm:min-w-[138px] text-center">
            ${escapeHtml(monthYearLabel)}
          </span>
          <button
            type="button"
            data-action="next-month"
            title="Next month (Right arrow)"
            class="px-3 py-2 sm:px-2.5 sm:py-1.5 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-r-md border-l border-zinc-200 dark:border-zinc-800 transition-colors"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          data-action="go-today"
          ${isViewingCurrentMonth ? 'disabled' : ''}
          class="px-3 py-2 sm:py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors ${
            isViewingCurrentMonth ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''
          }"
        >
          Today
        </button>

        <button
          type="button"
          data-action="import-data"
          title="Import calendars from JSON"
          class="px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          Import
        </button>

        <button
          type="button"
          data-action="export-data"
          title="Export all calendars as JSON"
          class="px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          Export
        </button>
      </div>
    </div>
  `;
}
