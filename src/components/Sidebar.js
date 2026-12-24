import { CALENDAR_COLORS } from '../state/store.js';
import { computeMonthlyReport } from '../utils/report.js';
import { formatShortMonthYear } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

function getColorDot(colorId) {
  const found = CALENDAR_COLORS.find((c) => c.id === colorId);
  return found ? found.dot : 'bg-zinc-700 dark:bg-zinc-300';
}

function getInitials(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

export function renderSidebar(container, state) {
  const { calendars, activeCalendar, viewYear, viewMonthIndex, theme, profile } = state;
  const monthLabel = formatShortMonthYear(viewYear, viewMonthIndex);
  const profileName = profile?.name || '';
  const profileAvatar = profile?.avatarDataUrl || '';
  const profileInitials = getInitials(profileName);

  const avatarSmallHtml = profileAvatar
    ? `<img src="${escapeHtml(profileAvatar)}" alt="${escapeHtml(profileName || 'Profile')}" class="w-full h-full object-cover" />`
    : profileInitials
      ? `<span class="text-[11px] font-semibold">${escapeHtml(profileInitials)}</span>`
      : `<i data-lucide="user" class="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400"></i>`;

  const mobilePillsHtml = calendars
    .map((cal) => {
      const isActive = activeCalendar && cal.id === activeCalendar.id;
      const report = computeMonthlyReport(cal, viewYear, viewMonthIndex);
      const dotClass = getColorDot(cal.color);

      return `
        <button
          type="button"
          data-action="select-calendar"
          data-id="${escapeHtml(cal.id)}"
          class="shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
            isActive
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
              : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }"
        >
          <span class="w-2 h-2 rounded-xs shrink-0 ${dotClass}"></span>
          <span class="max-w-[120px] truncate">${escapeHtml(cal.name)}</span>
          <span class="tabular-nums text-[11px] ${
            isActive ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400 dark:text-zinc-500'
          }">${report.yesCount}/${report.totalDays}</span>
        </button>
      `;
    })
    .join('');

  const desktopItemsHtml = calendars
    .map((cal) => {
      const isActive = activeCalendar && cal.id === activeCalendar.id;
      const report = computeMonthlyReport(cal, viewYear, viewMonthIndex);
      const dotClass = getColorDot(cal.color);

      return `
        <div
          class="group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-md border transition-colors duration-150 cursor-pointer ${
            isActive
              ? 'bg-zinc-100/90 dark:bg-zinc-800/80 border-zinc-300 dark:border-zinc-700 border-l-2 border-l-zinc-900 dark:border-l-zinc-100 text-zinc-900 dark:text-zinc-100'
              : 'bg-transparent border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
          }"
          data-action="select-calendar"
          data-id="${escapeHtml(cal.id)}"
          role="button"
          tabindex="0"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-2 h-2 rounded-sm shrink-0 ${dotClass}"></span>
            <div class="min-w-0">
              <div class="text-sm font-medium truncate">${escapeHtml(cal.name)}</div>
              <div class="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                ${report.yesCount} ${escapeHtml(cal.yesLabel.toLowerCase())} · ${report.noCount} ${escapeHtml(cal.noLabel.toLowerCase())} in ${escapeHtml(monthLabel)}
              </div>
            </div>
          </div>

          <div class="flex items-center gap-1 shrink-0">
            <span class="text-xs font-medium tabular-nums px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
              ${report.rateOfMarked}%
            </span>
            <button
              type="button"
              data-action="edit-calendar"
              data-id="${escapeHtml(cal.id)}"
              title="Edit calendar"
              class="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 dark:text-zinc-400 transition-opacity"
            >
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            </button>
            <button
              type="button"
              data-action="delete-calendar"
              data-id="${escapeHtml(cal.id)}"
              title="Delete calendar"
              class="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950/60 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-opacity"
            >
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <!-- Top Brand Row -->
    <div class="shrink-0 px-3 py-2.5 lg:p-4 lg:border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        <div class="w-7 h-7 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center">
          <i data-lucide="book-open" class="w-4 h-4"></i>
        </div>
        <div>
          <h1 class="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-none">
            Hisaab
          </h1>
          <p class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-none">
            by webnex
          </p>
        </div>
      </div>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          data-action="open-create-modal"
          class="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 active:scale-[0.98]"
        >
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New
        </button>

        <button
          type="button"
          data-action="open-profile-modal"
          title="${escapeHtml(profileName ? `${profileName} — Edit profile` : 'Set up profile')}"
          class="lg:hidden w-7 h-7 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 transition-colors"
        >
          ${avatarSmallHtml}
        </button>

        <button
          type="button"
          data-action="toggle-theme"
          title="Toggle dark mode"
          class="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          ${
            theme === 'dark'
              ? `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
              : `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`
          }
        </button>
      </div>
    </div>

    <!-- Mobile Horizontal Calendar Switcher -->
    <div class="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar px-3 pb-2.5">
      ${
        calendars.length > 0
          ? mobilePillsHtml
          : `<span class="text-xs text-zinc-500 dark:text-zinc-400 py-1">No tasks yet — tap New to create one</span>`
      }
    </div>

    <!-- Desktop Vertical Task List (Scrollable middle region) -->
    <div class="hidden lg:flex lg:flex-col lg:flex-1 lg:min-h-0 p-3 gap-3">
      <div class="shrink-0 flex items-center justify-between px-1">
        <span class="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Tasks (${calendars.length})
        </span>
        <button
          type="button"
          data-action="open-create-modal"
          class="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:text-zinc-600 dark:hover:text-zinc-300 px-2 py-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <span>+ New</span>
        </button>
      </div>

      <div class="flex-1 min-h-0 overflow-y-auto space-y-1 pr-0.5">
        ${
          calendars.length > 0
            ? desktopItemsHtml
            : `<div class="px-3 py-6 text-center rounded-md border border-dashed border-zinc-200 dark:border-zinc-800">
                 <p class="text-xs text-zinc-500 dark:text-zinc-400">No tasks created yet.</p>
               </div>`
        }
      </div>
    </div>

    <!-- Desktop Bottom CTA & Local Profile (Pinned at bottom) -->
    <div class="hidden lg:block shrink-0 p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 space-y-2.5">
      <button
        type="button"
        data-action="open-create-modal"
        class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors active:scale-[0.98]"
      >
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Create New Task
      </button>

      <button
        type="button"
        data-action="open-profile-modal"
        class="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors text-left"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex items-center justify-center shrink-0 text-zinc-700 dark:text-zinc-200">
            ${avatarSmallHtml}
          </div>
          <div class="min-w-0">
            <div class="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
              ${escapeHtml(profileName || 'Set up profile')}
            </div>
            <div class="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              ${profileName ? 'Local profile' : 'Add name & photo'}
            </div>
          </div>
        </div>
        <i data-lucide="pencil" class="w-3.5 h-3.5 text-zinc-400 shrink-0"></i>
      </button>
    </div>
  `;
}
