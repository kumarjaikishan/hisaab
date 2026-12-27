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
  const {
    calendars,
    activeCalendar,
    viewYear,
    viewMonthIndex,
    theme,
    profile,
    user,
    syncStatus,
  } = state;
  const monthLabel = formatShortMonthYear(viewYear, viewMonthIndex);
  const profileName = profile?.name || user?.displayName || '';
  const profileAvatar = profile?.avatarDataUrl || user?.photoURL || '';
  const profileInitials = getInitials(profileName);

  const syncDotClass =
    syncStatus === 'synced'
      ? 'neu-sync-synced'
      : syncStatus === 'syncing'
        ? 'neu-sync-syncing'
        : syncStatus === 'error'
          ? 'neu-sync-error'
          : syncStatus === 'offline'
            ? 'neu-sync-offline'
            : 'neu-sync-local';

  const syncSubLabel = user
    ? syncStatus === 'synced'
      ? 'Cloud synced'
      : syncStatus === 'syncing'
        ? 'Syncing…'
        : syncStatus === 'error'
          ? 'Sync error'
          : 'Offline (cached)'
    : 'Sign in to sync';

  const avatarSmallHtml = profileAvatar
    ? `<img src="${escapeHtml(profileAvatar)}" alt="${escapeHtml(profileName || 'Profile')}" class="w-full h-full object-cover" />`
    : profileInitials
      ? `<span class="text-[10px] lg:text-[11px] font-semibold neu-text-primary">${escapeHtml(profileInitials)}</span>`
      : `<i data-lucide="user" class="w-3 h-3 lg:w-3.5 lg:h-3.5 neu-text-secondary"></i>`;

  const themeToggleHtml = `
    <button
      type="button"
      data-action="toggle-theme"
      role="switch"
      aria-checked="${theme === 'dark'}"
      aria-label="Toggle dark mode"
      title="${theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}"
      class="neu-theme-toggle w-[42px] h-7 p-[3px] sm:w-[52px] sm:h-8 sm:p-1 rounded-full flex items-center shrink-0 cursor-pointer"
    >
      <span class="neu-theme-thumb w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-full flex items-center justify-center">
        ${theme === 'dark'
      ? `<svg class="w-2.5 h-2.5 sm:w-3 sm:h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`
      : `<svg class="w-2.5 h-2.5 sm:w-3 sm:h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
    }
      </span>
    </button>
  `;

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
          class="shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${isActive
          ? 'neu-task-item-active neu-text-primary'
          : 'neu-btn neu-text-secondary'
        }"
        >
          <span class="w-2.5 h-2.5 rounded-full shrink-0 neu-gem ${dotClass}"></span>
          <span class="max-w-[120px] truncate">${escapeHtml(cal.name)}</span>
          <span class="tabular-nums text-[11px] neu-text-muted">${report.yesCount}/${report.totalDays}</span>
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
          class="group relative flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer ${isActive ? 'neu-task-item-active' : 'neu-task-item'
        }"
          data-action="select-calendar"
          data-id="${escapeHtml(cal.id)}"
          role="button"
          tabindex="0"
        >
          <div class="flex items-center gap-2.5 min-w-0 flex-1">
            <span class="w-2.5 h-2.5 rounded-full shrink-0 neu-gem ${dotClass}"></span>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-semibold tracking-tight truncate neu-text-primary">${escapeHtml(cal.name)}</div>
              <div class="text-[11px] neu-text-muted tabular-nums truncate">
                ${report.yesCount} ${escapeHtml(cal.yesLabel.toLowerCase())} · ${report.noCount} ${escapeHtml(cal.noLabel.toLowerCase())} · ${escapeHtml(monthLabel)}
              </div>
            </div>
          </div>

          <div class="flex items-center shrink-0">
            <!-- Default: % badge pinned flush right (no hidden spacer gap) -->
            <span class="group-hover:hidden group-focus-within:hidden text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-lg ${isActive ? 'neu-badge' : 'neu-inset-xs neu-text-secondary'
        }">
              ${report.rateOfMarked}%
            </span>

            <!-- Hover / Focus: compact Edit & Delete replace badge cleanly -->
            <div class="hidden group-hover:flex group-focus-within:flex items-center gap-0.5">
              <button
                type="button"
                data-action="edit-calendar"
                data-id="${escapeHtml(cal.id)}"
                title="Edit task"
                aria-label="Edit ${escapeHtml(cal.name)}"
                class="neu-icon-btn p-1.5 rounded-lg"
              >
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
              <button
                type="button"
                data-action="delete-calendar"
                data-id="${escapeHtml(cal.id)}"
                title="Delete task"
                aria-label="Delete ${escapeHtml(cal.name)}"
                class="neu-icon-btn neu-icon-btn-danger p-1.5 rounded-lg"
              >
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <!-- Top Brand Row -->
    <div class="shrink-0 px-3 py-2.5 lg:px-5 lg:py-4 neu-divider-b-lg flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 lg:gap-3">
        <div class="neu-brand-mark w-8 h-8 lg:w-9 lg:h-9 rounded-lg lg:rounded-xl flex items-center justify-center shrink-0">
          <i data-lucide="book-open" class="w-3.5 h-3.5 lg:w-4 lg:h-4"></i>
        </div>
        <div>
          <h1 class="text-[13px] lg:text-sm font-semibold tracking-tight neu-text-primary leading-none">
            Hisaab
          </h1>
          <p class="text-[10px] lg:text-[11px] neu-text-muted mt-0.5 lg:mt-1 leading-none">
            by webnex
          </p>
        </div>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          data-action="open-profile-modal"
          title="${escapeHtml(profileName ? `${profileName} — ${syncSubLabel}` : 'Set up profile & cloud sync')}"
          aria-label="Profile and cloud sync"
          class="lg:hidden relative neu-avatar-frame w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
        >
          <span class="neu-avatar-inner w-full h-full rounded-[6px] overflow-hidden flex items-center justify-center">
            ${avatarSmallHtml}
          </span>
          <span class="neu-sync-dot ${syncDotClass} absolute -bottom-0.5 -right-0.5"></span>
        </button>

        <button
          type="button"
          data-action="open-settings-modal"
          aria-label="Settings"
          title="Settings — Colors & Backup"
          class="lg:hidden neu-btn w-7 h-7 rounded-lg flex items-center justify-center neu-text-secondary shrink-0"
        >
          <i data-lucide="settings" class="w-3.5 h-3.5"></i>
        </button>

        ${themeToggleHtml}
      </div>
    </div>

    <!-- Mobile Horizontal Calendar Switcher (hidden when empty) -->
    ${calendars.length > 0
      ? `<div class="lg:hidden flex items-center gap-2 px-3 pt-1 pb-3">
             <button
               type="button"
               data-action="open-create-modal"
               aria-label="Create new task"
               class="neu-btn-primary shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold"
             >
               <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                 <path d="M12 5v14M5 12h14" />
               </svg>
               <span>New</span>
             </button>
             <div class="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 pr-1 min-w-0 flex-1">
               ${mobilePillsHtml}
             </div>
           </div>`
      : ''
    }

    <!-- Desktop Vertical Task List (Scrollable middle region with shadow clearance) -->
    <div class="hidden lg:flex lg:flex-col lg:flex-1 lg:min-h-0 px-3 pt-4 pb-2 gap-2.5">
      <div class="shrink-0 flex items-center justify-between px-2">
        <span class="text-[11px] font-semibold uppercase tracking-wider neu-text-muted">
          Tasks (${calendars.length})
        </span>
        ${calendars.length > 0
      ? `<button
                 type="button"
                 data-action="open-create-modal"
                 class="neu-btn-primary inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg"
               >
                 <i data-lucide="plus" class="w-3 h-3"></i>
                 <span>New</span>
               </button>`
      : ''
    }
      </div>

      <div class="flex-1 min-h-0 overflow-y-auto px-2 py-2 space-y-2.5">
        ${calendars.length > 0
      ? desktopItemsHtml
      : `<div class="neu-inset-sm px-4 py-7 text-center rounded-2xl">
                 <p class="text-xs neu-text-muted">No tasks created yet.</p>
               </div>`
    }
      </div>
    </div>

    <!-- Desktop Bottom Profile & Settings (Pinned cleanly at bottom) -->
    <div class="hidden lg:block shrink-0 p-3.5 neu-divider-t">
      <div class="flex items-stretch gap-2">
        <button
          type="button"
          data-action="open-profile-modal"
          class="neu-btn flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="neu-avatar-frame w-9 h-9 rounded-xl shrink-0 flex items-center justify-center">
              <div class="neu-avatar-inner w-full h-full rounded-[10px] overflow-hidden flex items-center justify-center">
                ${avatarSmallHtml}
              </div>
            </div>
            <div class="min-w-0">
              <div class="text-xs font-semibold neu-text-primary truncate">
                ${escapeHtml(profileName || 'Set up profile')}
              </div>
              <div class="flex items-center gap-1.5 text-[11px] neu-text-muted truncate mt-0.5">
                <span class="neu-sync-dot ${syncDotClass}"></span>
                <span class="truncate">${escapeHtml(syncSubLabel)}</span>
              </div>
            </div>
          </div>
          <i data-lucide="pencil" class="w-3.5 h-3.5 neu-text-muted shrink-0"></i>
        </button>

        <button
          type="button"
          data-action="open-settings-modal"
          aria-label="Settings"
          title="Settings — Colors & Backup"
          class="neu-btn w-11 rounded-xl flex items-center justify-center neu-text-secondary shrink-0"
        >
          <i data-lucide="settings" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `;
}
