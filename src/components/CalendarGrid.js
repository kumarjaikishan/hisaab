import { formatReadableDate, getMonthGrid, getTodayParts, WEEKDAYS } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderCalendarGrid(container, state) {
  const { activeCalendar, viewYear, viewMonthIndex, selectedDateIso } = state;
  if (!activeCalendar) {
    container.innerHTML = `
      <div class="neu-card rounded-3xl p-7 sm:p-14 text-center">
        <div class="neu-inset-sm mx-auto w-14 h-14 rounded-2xl flex items-center justify-center neu-text-secondary mb-5">
          <i data-lucide="calendar-plus" class="w-6 h-6"></i>
        </div>
        <h3 class="text-base sm:text-lg font-semibold tracking-tight neu-text-primary">
          Create your first task
        </h3>
        <p class="text-xs sm:text-sm neu-text-muted max-w-md mx-auto mt-2 leading-relaxed">
          Track anything daily — Milk delivery, Daily work, Gym, Reading, or any habit — with tactile Yes/No check-ins and live monthly reports.
        </p>
        <div class="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 max-w-xs sm:max-w-none mx-auto">
          <button
            type="button"
            data-action="open-create-modal"
            class="neu-btn-primary inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold"
          >
            <i data-lucide="plus" class="w-4 h-4"></i>
            Create New Task
          </button>
          ${
            !state.user
              ? `<button
                   type="button"
                   data-action="open-profile-modal"
                   class="neu-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold neu-text-secondary"
                 >
                   <i data-lucide="cloud" class="w-3.5 h-3.5"></i>
                   Sign in to Restore
                 </button>`
              : ''
          }
        </div>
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

  const weekdayHeadersHtml = WEEKDAYS.map(
    (day) => `
      <div class="neu-weekday-chip py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-center text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider select-none">
        ${day}
      </div>
    `
  ).join('');

  const cellsHtml = cells
    .map((cell) => {
      if (!cell.isCurrentMonth) {
        return `<div aria-hidden="true" class="neu-cell-empty min-h-[54px] sm:min-h-[90px] rounded-[10px] sm:rounded-2xl"></div>`;
      }

      const status = entries[cell.iso] || null;
      const isSelected = cell.iso === activeSelectedIso;

      const cellStateClass =
        status === 'yes'
          ? 'neu-cell-yes'
          : status === 'no'
            ? 'neu-cell-no'
            : 'neu-cell';

      const todayClass = cell.isToday ? 'neu-cell-today' : '';
      const selectedClass = isSelected ? 'neu-cell-selected' : '';

      const dayNumberClass = cell.isToday
        ? 'neu-brand-mark px-1.5 py-0.5 rounded-md font-semibold'
        : 'neu-text-primary font-semibold';

      // Embossed 3D icon badge for Yes / No, subtle debossed icon slot for unmarked
      const cellStatusIconHtml =
        status === 'yes'
          ? `<span title="${escapeHtml(yesLabel)}" class="neu-badge-solid-yes inline-flex items-center justify-center w-5 h-5 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl">
               <i data-lucide="check" class="w-3 h-3 sm:w-5 sm:h-5 stroke-[2.75]"></i>
             </span>`
          : status === 'no'
            ? `<span title="${escapeHtml(noLabel)}" class="neu-badge-solid-no inline-flex items-center justify-center w-5 h-5 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl">
                 <i data-lucide="x" class="w-3 h-3 sm:w-5 sm:h-5 stroke-[2.75]"></i>
               </span>`
            : `<span title="Not marked" class="neu-cell-placeholder-icon inline-flex items-center justify-center w-5 h-5 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl">
                 <i data-lucide="circle-dashed" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>
               </span>`;

      return `
        <div
          data-action="open-day-modal"
          data-iso="${cell.iso}"
          role="button"
          tabindex="0"
          aria-label="${cell.iso}${cell.isToday ? ' (Today)' : ''}: ${status || 'Unmarked'}"
          class="calendar-cell group relative min-h-[54px] sm:min-h-[90px] p-1 sm:p-2.5 rounded-[10px] sm:rounded-2xl flex flex-col justify-between cursor-pointer select-none ${cellStateClass} ${todayClass} ${selectedClass}"
        >
          <!-- Top Row: Day number + Today label -->
          <div class="flex items-center justify-between gap-0.5">
            <span class="text-[11px] sm:text-xs tabular-nums leading-none ${dayNumberClass}">
              ${cell.day}
            </span>
            ${
              cell.isToday
                ? `<span class="hidden sm:inline text-[9px] font-semibold uppercase tracking-wider neu-text-secondary">
                     Today
                   </span>`
                : ''
            }
          </div>

          <!-- Center: Sculpted 3D status indicator -->
          <div class="my-0.5 sm:my-1 flex-1 flex items-center justify-center">
            ${cellStatusIconHtml}
          </div>
        </div>
      `;
    })
    .join('');

  const isCurrentMonth =
    viewYear === today.year && viewMonthIndex === today.monthIndex;
  const todayStatus = entries[today.iso] || null;

  const quickTodayBarHtml = isCurrentMonth
    ? `
      <div class="neu-inset-xs rounded-2xl px-3 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-2.5">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="text-[11px] font-semibold uppercase tracking-wider neu-text-secondary">Today</span>
            <span class="sm:hidden text-[11px] neu-text-muted tabular-nums whitespace-nowrap">${escapeHtml(new Date(today.year, today.monthIndex, today.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</span>
            <span class="hidden sm:inline text-[11px] neu-text-muted tabular-nums truncate">${escapeHtml(formatReadableDate(today.iso))}</span>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-action="mark-day"
            data-iso="${today.iso}"
            data-status="yes"
            title="Mark today as ${escapeHtml(yesLabel)} (shortcut: Y)"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              todayStatus === 'yes' ? 'neu-choice-yes-active' : 'neu-btn neu-text-yes'
            }"
          >
            <i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.75]"></i>
            <span>${escapeHtml(yesLabel)}</span>
            <kbd class="hidden sm:inline-block text-[9px] opacity-65 font-sans">Y</kbd>
          </button>
          <button
            type="button"
            data-action="mark-day"
            data-iso="${today.iso}"
            data-status="no"
            title="Mark today as ${escapeHtml(noLabel)} (shortcut: N)"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              todayStatus === 'no' ? 'neu-choice-no-active' : 'neu-btn neu-text-no'
            }"
          >
            <i data-lucide="x" class="w-3.5 h-3.5 stroke-[2.75]"></i>
            <span>${escapeHtml(noLabel)}</span>
            <kbd class="hidden sm:inline-block text-[9px] opacity-65 font-sans">N</kbd>
          </button>
        </div>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="neu-card rounded-2xl sm:rounded-3xl p-2 sm:p-5 space-y-2.5 sm:space-y-4">
      <!-- 7-column Individually Embossed Weekday Chips -->
      <div class="grid grid-cols-7 gap-1 sm:gap-2.5">
        ${weekdayHeadersHtml}
      </div>

      <!-- Full Month Tactile Keypad Grid -->
      <div class="grid grid-cols-7 gap-1 sm:gap-2.5">
        ${cellsHtml}
      </div>

      <!-- Quick One-Tap Today Check-In Bar -->
      ${quickTodayBarHtml}
    </div>
  `;
}
