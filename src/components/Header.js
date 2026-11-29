import { formatMonthYear, formatReadableDate, getTodayParts } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderHeader(container, state) {
  const { activeCalendar, viewYear, viewMonthIndex } = state;
  if (!activeCalendar) {
    container.innerHTML = `
      <div class="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
        <div>
          <h2 class="text-base sm:text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            No Task Selected
          </h2>
          <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Create a task to start tracking daily Yes / No entries.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            data-action="import-data"
            title="Import tasks from JSON"
            class="px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Import
          </button>
          <button
            type="button"
            data-action="open-create-modal"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors active:scale-[0.98]"
          >
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            Create Task
          </button>
        </div>
      </div>
    `;
    return;
  }

  const today = getTodayParts();
  const monthYearLabel = formatMonthYear(viewYear, viewMonthIndex);
  const isViewingCurrentMonth =
    viewYear === today.year && viewMonthIndex === today.monthIndex;

  const monthPrefix = `${viewYear}-${String(viewMonthIndex + 1).padStart(2, '0')}-`;
  const hasMonthEntries = Object.keys(activeCalendar.entries || {}).some((k) =>
    k.startsWith(monthPrefix)
  );

  container.innerHTML = `
    <div class="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      <!-- Top/Left: Active Calendar Title & Quick Today Check-in -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between lg:justify-start gap-2.5 sm:gap-4 min-w-0">
        <div class="flex items-start justify-between gap-2 min-w-0">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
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
              <button
                type="button"
                data-action="delete-calendar"
                data-id="${escapeHtml(activeCalendar.id)}"
                title="Delete this calendar"
                class="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900/60 transition-colors shrink-0"
              >
                <i data-lucide="trash-2" class="w-3 h-3"></i>
                Delete
              </button>
            </div>
            ${
              activeCalendar.description
                ? `<p class="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">${escapeHtml(activeCalendar.description)}</p>`
                : `<p class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Tap any date to mark or clear</p>`
            }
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
          data-action="clear-month"
          ${!hasMonthEntries ? 'disabled' : ''}
          title="Clear all marks for ${escapeHtml(monthYearLabel)}"
          class="inline-flex items-center gap-1 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium bg-white dark:bg-zinc-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors ${
            !hasMonthEntries ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''
          }"
        >
          <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          Clear Month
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
