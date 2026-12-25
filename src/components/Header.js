import { formatMonthYear, getTodayParts } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderHeader(container, state) {
  const { activeCalendar, viewYear, viewMonthIndex } = state;
  if (!activeCalendar) {
    container.innerHTML = `
      <div class="max-w-[1600px] mx-auto flex items-center justify-between gap-3">
        <div class="min-w-0">
          <h2 class="text-sm sm:text-lg font-semibold tracking-tight neu-text-primary truncate">
            Your Workspace
          </h2>
          <p class="text-xs neu-text-muted mt-0.5 truncate">
            Create a task or import a backup to begin
          </p>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            data-action="import-data"
            title="Import tasks from JSON"
            class="neu-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold neu-text-secondary"
          >
            <i data-lucide="upload" class="w-3.5 h-3.5"></i>
            <span>Import</span>
          </button>
          <button
            type="button"
            data-action="open-create-modal"
            class="hidden sm:inline-flex neu-btn-primary items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold"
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

  container.innerHTML = `
    <div class="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
      <!-- Top/Left: Active Calendar Title & Quick Actions -->
      <div class="flex items-start justify-between gap-3 min-w-0">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2 min-w-0">
            <h2 class="text-base sm:text-lg font-semibold tracking-tight neu-text-primary truncate">
              ${escapeHtml(activeCalendar.name)}
            </h2>
            <button
              type="button"
              data-action="edit-calendar"
              data-id="${escapeHtml(activeCalendar.id)}"
              title="Edit task"
              class="hidden sm:inline-flex neu-btn items-center gap-1 text-[11px] font-semibold neu-text-secondary px-2.5 py-1 rounded-lg shrink-0"
            >
              <i data-lucide="pencil" class="w-3 h-3"></i>
              Edit
            </button>
            <button
              type="button"
              data-action="delete-calendar"
              data-id="${escapeHtml(activeCalendar.id)}"
              title="Delete this calendar"
              class="hidden sm:inline-flex neu-btn-danger items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg shrink-0"
            >
              <i data-lucide="trash-2" class="w-3 h-3"></i>
              Delete
            </button>
          </div>
          ${
            activeCalendar.description
              ? `<p class="text-xs neu-text-muted truncate mt-0.5">${escapeHtml(activeCalendar.description)}</p>`
              : `<p class="hidden sm:block text-xs neu-text-muted mt-0.5">Tap any date tile to mark or clear</p>`
          }
        </div>

        <!-- Mobile: single clean Edit button (Delete lives safely inside Edit Task modal) -->
        <button
          type="button"
          data-action="edit-calendar"
          data-id="${escapeHtml(activeCalendar.id)}"
          aria-label="Edit or delete task"
          title="Edit or delete task"
          class="sm:hidden neu-btn p-2 rounded-xl neu-text-secondary shrink-0"
        >
          <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
        </button>
      </div>

      <!-- Bottom/Right: Hardware-Style Month Stepper & Actions -->
      <div class="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
        <div class="neu-inset-sm inline-flex items-center flex-1 sm:flex-initial p-1 rounded-xl gap-1">
          <button
            type="button"
            data-action="prev-month"
            title="Previous month (Left arrow)"
            class="neu-btn p-2 sm:p-1.5 rounded-lg neu-text-secondary"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <span class="flex-1 sm:flex-initial px-3 py-1 text-xs sm:text-sm font-semibold tracking-tight neu-text-primary tabular-nums sm:min-w-[140px] text-center">
            ${escapeHtml(monthYearLabel)}
          </span>
          <button
            type="button"
            data-action="next-month"
            title="Next month (Right arrow)"
            class="neu-btn p-2 sm:p-1.5 rounded-lg neu-text-secondary"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          data-action="go-today"
          ${isViewingCurrentMonth ? 'disabled' : ''}
          class="neu-btn px-3.5 py-2 sm:py-2 rounded-xl text-xs font-semibold neu-text-primary"
        >
          Today
        </button>

        <button
          type="button"
          data-action="import-data"
          title="Import tasks from JSON"
          class="neu-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold neu-text-secondary"
        >
          <i data-lucide="upload" class="w-3.5 h-3.5"></i>
          <span class="hidden sm:inline">Import</span>
        </button>

        <button
          type="button"
          data-action="export-data"
          title="Export all tasks as JSON"
          class="neu-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold neu-text-secondary"
        >
          <i data-lucide="download" class="w-3.5 h-3.5"></i>
          <span class="hidden sm:inline">Export</span>
        </button>
      </div>
    </div>
  `;
}
