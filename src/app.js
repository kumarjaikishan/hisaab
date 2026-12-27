import {
  clearMonthEntries,
  closeConfirmModal,
  closeDayModal,
  closeModal,
  closeProfileModal,
  closeSettingsModal,
  createCalendar,
  deleteCalendar,
  exportAllData,
  getState,
  goToToday,
  importAllData,
  initCloudSync,
  navigateMonth,
  openConfirmModal,
  openDayModal,
  openModal,
  openProfileModal,
  openSettingsModal,
  selectDate,
  setAccent,
  setActiveCalendar,
  setDayStatus,
  signInWithGoogle,
  signOutAccount,
  subscribe,
  syncNow,
  toggleTheme,
  updateCalendar,
  updateProfile,
} from './state/store.js';
import { formatMonthYear, getTodayParts } from './utils/date.js';
import { escapeHtml } from './utils/html.js';
import { buildMonthlyCsv } from './utils/report.js';
import { renderSidebar } from './components/Sidebar.js';
import { renderHeader } from './components/Header.js';
import { renderCalendarGrid } from './components/CalendarGrid.js';
import { renderReportPanel } from './components/ReportPanel.js';
import { renderCalendarModal } from './components/CalendarModal.js';
import { renderDayModal } from './components/DayModal.js';
import { renderProfileModal, resizeAvatarFile } from './components/ProfileModal.js';
import { renderSettingsModal } from './components/SettingsModal.js';
import { renderConfirmModal } from './components/ConfirmModal.js';

const sidebarRoot = document.getElementById('sidebar-root');
const headerRoot = document.getElementById('header-root');
const calendarRoot = document.getElementById('calendar-root');
const reportRoot = document.getElementById('report-root');
const modalRoot = document.getElementById('modal-root');
const dayModalRoot = document.getElementById('day-modal-root');
const profileModalRoot = document.getElementById('profile-modal-root');
const settingsModalRoot = document.getElementById('settings-modal-root');
const confirmModalRoot = document.getElementById('confirm-modal-root');
const toastRoot = document.getElementById('toast-root');

let toastTimer = null;

function showToast(message) {
  if (!toastRoot) return;
  toastRoot.innerHTML = `
    <div class="neu-toast px-4 py-2.5 rounded-2xl text-xs font-semibold animate-pop-up">
      ${escapeHtml(message)}
    </div>
  `;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastRoot.innerHTML = '';
  }, 2400);
}

function applyTheme(theme, accent) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.dataset.accent = accent || 'slate';
  const meta = document.getElementById('theme-color-meta');
  if (meta) {
    meta.setAttribute('content', isDark ? '#262a30' : '#e0e5ec');
  }
}

function updateScrollLock(state) {
  const anyModalOpen = Boolean(
    state.modal?.open ||
    state.dayModal?.open ||
    state.profileModal?.open ||
    state.settingsModal?.open ||
    state.confirmModal?.open
  );
  document.documentElement.classList.toggle('neu-modal-open', anyModalOpen);
  document.body.classList.toggle('neu-modal-open', anyModalOpen);
}

let prevRender = null;

function render(state) {
  applyTheme(state.theme, state.accent);
  updateScrollLock(state);

  // Full-width empty state when no tasks exist
  const hasActive = Boolean(state.activeCalendar);
  calendarRoot.classList.toggle('xl:col-span-8', hasActive);
  calendarRoot.classList.toggle('xl:col-span-12', !hasActive);
  reportRoot.classList.toggle('hidden', !hasActive);

  const coreChanged =
    !prevRender ||
    prevRender.calendars !== state.calendars ||
    prevRender.activeCalendarId !== state.activeCalendarId ||
    prevRender.viewYear !== state.viewYear ||
    prevRender.viewMonthIndex !== state.viewMonthIndex ||
    prevRender.selectedDateIso !== state.selectedDateIso ||
    prevRender.theme !== state.theme ||
    prevRender.accent !== state.accent ||
    prevRender.profile !== state.profile ||
    prevRender.user !== state.user ||
    prevRender.syncStatus !== state.syncStatus;

  if (coreChanged) {
    renderSidebar(sidebarRoot, state);
    renderHeader(headerRoot, state);
    renderCalendarGrid(calendarRoot, state);
    renderReportPanel(reportRoot, state);
  }

  if (!prevRender || prevRender.modal !== state.modal) {
    renderCalendarModal(modalRoot, state);
  }
  if (!prevRender || prevRender.dayModal !== state.dayModal) {
    renderDayModal(dayModalRoot, state);
  }
  if (
    !prevRender ||
    prevRender.profileModal !== state.profileModal ||
    prevRender.user !== state.user ||
    prevRender.syncStatus !== state.syncStatus ||
    prevRender.syncError !== state.syncError
  ) {
    renderProfileModal(profileModalRoot, state);
  }
  if (
    !prevRender ||
    prevRender.settingsModal !== state.settingsModal ||
    prevRender.accent !== state.accent ||
    prevRender.activeCalendarId !== state.activeCalendarId ||
    prevRender.viewYear !== state.viewYear ||
    prevRender.viewMonthIndex !== state.viewMonthIndex
  ) {
    renderSettingsModal(settingsModalRoot, state);
  }
  if (!prevRender || prevRender.confirmModal !== state.confirmModal) {
    renderConfirmModal(confirmModalRoot, state);
  }

  prevRender = {
    calendars: state.calendars,
    activeCalendarId: state.activeCalendarId,
    viewYear: state.viewYear,
    viewMonthIndex: state.viewMonthIndex,
    selectedDateIso: state.selectedDateIso,
    theme: state.theme,
    accent: state.accent,
    profile: state.profile,
    user: state.user,
    syncStatus: state.syncStatus,
    syncError: state.syncError,
    modal: state.modal,
    dayModal: state.dayModal,
    profileModal: state.profileModal,
    settingsModal: state.settingsModal,
    confirmModal: state.confirmModal,
  };

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Delegated click handler
document.addEventListener('click', (e) => {
  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;

  const action = actionEl.dataset.action;

  switch (action) {
    case 'select-calendar': {
      setActiveCalendar(actionEl.dataset.id);
      break;
    }
    case 'open-create-modal': {
      openModal('create');
      break;
    }
    case 'edit-calendar': {
      e.stopPropagation();
      openModal('edit', actionEl.dataset.id);
      break;
    }
    case 'close-modal': {
      closeModal();
      break;
    }
    case 'modal-backdrop': {
      if (e.target === actionEl) {
        closeModal();
      }
      break;
    }
    case 'delete-calendar': {
      e.stopPropagation();
      const id = actionEl.dataset.id;
      const target = getState().calendars.find((c) => c.id === id);
      if (!target) break;
      const entryCount = Object.keys(target.entries || {}).length;
      openConfirmModal({
        title: `Delete "${target.name}"?`,
        message:
          entryCount > 0
            ? `This task and its ${entryCount} recorded ${entryCount === 1 ? 'entry' : 'entries'} will be permanently removed. This cannot be undone.`
            : 'This task will be permanently removed. This cannot be undone.',
        confirmLabel: 'Delete Task',
        actionType: 'delete-calendar',
        payload: { id, name: target.name },
      });
      break;
    }
    case 'prev-month': {
      navigateMonth(-1);
      break;
    }
    case 'next-month': {
      navigateMonth(1);
      break;
    }
    case 'go-today': {
      goToToday();
      break;
    }
    case 'clear-month': {
      const { activeCalendar, viewYear, viewMonthIndex } = getState();
      if (!activeCalendar) break;
      closeSettingsModal();
      const label = formatMonthYear(viewYear, viewMonthIndex);
      openConfirmModal({
        title: `Clear ${label}?`,
        message: `All marked dates for "${activeCalendar.name}" in ${label} will be unmarked. This cannot be undone.`,
        confirmLabel: 'Clear Month',
        actionType: 'clear-month',
        payload: { viewYear, viewMonthIndex, label },
      });
      break;
    }
    case 'close-confirm-modal': {
      closeConfirmModal();
      break;
    }
    case 'confirm-modal-backdrop': {
      if (e.target === actionEl) {
        closeConfirmModal();
      }
      break;
    }
    case 'confirm-modal-proceed': {
      const { confirmModal } = getState();
      if (confirmModal.actionType === 'clear-month' && confirmModal.payload) {
        const { viewYear, viewMonthIndex, label } = confirmModal.payload;
        const removed = clearMonthEntries(viewYear, viewMonthIndex);
        closeConfirmModal();
        showToast(removed > 0 ? `Cleared ${removed} marks in ${label}` : `No marks in ${label}`);
      } else if (confirmModal.actionType === 'delete-calendar' && confirmModal.payload) {
        const { id, name } = confirmModal.payload;
        const ok = deleteCalendar(id);
        closeConfirmModal();
        if (ok) {
          closeModal();
          closeDayModal();
          showToast(`Deleted "${name}"`);
        }
      } else {
        closeConfirmModal();
      }
      break;
    }
    case 'mark-day': {
      e.stopPropagation();
      const iso = actionEl.dataset.iso;
      const status = actionEl.dataset.status;
      setDayStatus(iso, status, { toggleOff: true });
      break;
    }
    case 'clear-day': {
      e.stopPropagation();
      const iso = actionEl.dataset.iso;
      setDayStatus(iso, null, { toggleOff: false });
      break;
    }
    case 'open-day-modal': {
      const iso = actionEl.dataset.iso;
      openDayModal(iso);
      break;
    }
    case 'close-day-modal': {
      closeDayModal();
      break;
    }
    case 'day-modal-backdrop': {
      if (e.target === actionEl) {
        closeDayModal();
      }
      break;
    }
    case 'modal-mark-day': {
      const iso = actionEl.dataset.iso;
      const status = actionEl.dataset.status;
      setDayStatus(iso, status, { toggleOff: false });
      closeDayModal();
      break;
    }
    case 'modal-clear-day': {
      const iso = actionEl.dataset.iso;
      setDayStatus(iso, null, { toggleOff: false });
      closeDayModal();
      break;
    }
    case 'open-profile-modal': {
      openProfileModal();
      break;
    }
    case 'open-settings-modal': {
      openSettingsModal();
      break;
    }
    case 'close-settings-modal': {
      closeSettingsModal();
      break;
    }
    case 'settings-modal-backdrop': {
      if (e.target === actionEl) {
        closeSettingsModal();
      }
      break;
    }
    case 'set-accent': {
      setAccent(actionEl.dataset.accent);
      break;
    }
    case 'force-sync': {
      syncNow().then((res) => {
        if (res.ok) {
          showToast(`Synced ${res.count} task${res.count === 1 ? '' : 's'} to cloud`);
        } else if (res.error) {
          showToast(res.error);
        }
      });
      break;
    }
    case 'google-sign-in': {
      const localCount = getState().calendars.length;
      signInWithGoogle().then((res) => {
        if (res.ok) {
          showToast(
            localCount > 0
              ? `Signed in — syncing your ${localCount} existing task${localCount === 1 ? '' : 's'}`
              : `Signed in as ${res.user?.email || 'Google user'}`
          );
        } else if (res.error && res.error !== 'Sign-in cancelled') {
          showToast(res.error);
        }
      });
      break;
    }
    case 'google-sign-out': {
      signOutAccount().then((res) => {
        if (res.ok) {
          showToast('Signed out — local copy kept');
        } else if (res.error) {
          showToast(res.error);
        }
      });
      break;
    }
    case 'close-profile-modal': {
      closeProfileModal();
      break;
    }
    case 'profile-modal-backdrop': {
      if (e.target === actionEl) {
        closeProfileModal();
      }
      break;
    }
    case 'remove-profile-avatar': {
      const hidden = document.getElementById('profile-avatar-data');
      const preview = document.getElementById('profile-avatar-preview');
      const removeBtn = document.getElementById('remove-avatar-btn');
      if (hidden) hidden.value = '';
      if (removeBtn) removeBtn.classList.add('hidden');
      if (preview) {
        preview.innerHTML = `<i data-lucide="user" class="w-6 h-6 neu-text-muted"></i>`;
        if (window.lucide) window.lucide.createIcons();
      }
      break;
    }
    case 'select-day': {
      const iso = actionEl.dataset.iso;
      selectDate(iso);
      break;
    }
    case 'toggle-theme': {
      toggleTheme();
      break;
    }
    case 'import-data': {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json,.json';
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        const text = await file.text();
        const ok = importAllData(text);
        showToast(ok ? 'Calendars imported & synced' : 'Invalid backup file');
      };
      input.click();
      break;
    }
    case 'export-data': {
      const json = exportAllData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hisaab-calendars-${getTodayParts().iso}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported calendars JSON');
      break;
    }
    case 'export-csv': {
      const { activeCalendar, viewYear, viewMonthIndex } = getState();
      if (!activeCalendar) break;
      const csv = buildMonthlyCsv(activeCalendar, viewYear, viewMonthIndex);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = activeCalendar.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'task';
      const monthTag = `${viewYear}-${String(viewMonthIndex + 1).padStart(2, '0')}`;
      a.href = url;
      a.download = `hisaab-${slug}-${monthTag}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${formatMonthYear(viewYear, viewMonthIndex)} CSV`);
      break;
    }
    default:
      break;
  }
});

// Handle profile avatar upload & client-side resize
document.addEventListener('change', async (e) => {
  if (e.target.id !== 'profile-avatar-input') return;
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const dataUrl = await resizeAvatarFile(file, 160);
    const hidden = document.getElementById('profile-avatar-data');
    const preview = document.getElementById('profile-avatar-preview');
    const removeBtn = document.getElementById('remove-avatar-btn');
    if (hidden) hidden.value = dataUrl;
    if (removeBtn) removeBtn.classList.remove('hidden');
    if (preview) {
      preview.innerHTML = `<img src="${dataUrl}" alt="Profile" class="w-full h-full object-cover" />`;
    }
  } catch {
    showToast('Could not load image');
  }
});

// Delegated form submission for Create / Edit Calendar and Profile
document.addEventListener('submit', (e) => {
  if (e.target.id === 'profile-form') {
    e.preventDefault();
    const formData = new FormData(e.target);
    updateProfile({
      name: formData.get('name') || '',
      avatarDataUrl: formData.get('avatarDataUrl') || '',
    });
    showToast('Profile saved locally');
    return;
  }

  if (e.target.id !== 'calendar-form') return;
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);
  const payload = {
    name: formData.get('name') || '',
    description: formData.get('description') || '',
    yesLabel: formData.get('yesLabel') || 'Yes',
    noLabel: formData.get('noLabel') || 'No',
    color: formData.get('color') || 'zinc',
  };

  if (form.dataset.mode === 'edit' && form.dataset.id) {
    updateCalendar(form.dataset.id, payload);
    showToast('Calendar updated');
  } else {
    const created = createCalendar(payload);
    if (created) {
      showToast(`Created "${created.name}"`);
    }
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  const state = getState();

  if (e.key === 'Escape' && state.confirmModal.open) {
    closeConfirmModal();
    return;
  }

  if (e.key === 'Escape' && state.settingsModal.open) {
    closeSettingsModal();
    return;
  }

  if (e.key === 'Escape' && state.profileModal.open) {
    closeProfileModal();
    return;
  }

  if (e.key === 'Escape' && state.dayModal.open) {
    closeDayModal();
    return;
  }

  if (e.key === 'Escape' && state.modal.open) {
    closeModal();
    return;
  }

  // Ignore shortcuts when typing in inputs or when modal is open
  const tag = document.activeElement?.tagName;
  if (
    state.modal.open ||
    state.dayModal.open ||
    state.profileModal.open ||
    state.settingsModal.open ||
    state.confirmModal.open ||
    tag === 'INPUT' ||
    tag === 'TEXTAREA'
  ) {
    return;
  }

  if (e.key === 'ArrowLeft') {
    navigateMonth(-1);
  } else if (e.key === 'ArrowRight') {
    navigateMonth(1);
  } else if (e.key === 'y' || e.key === 'Y') {
    setDayStatus(getTodayParts().iso, 'yes', { toggleOff: true });
  } else if (e.key === 'n' || e.key === 'N') {
    setDayStatus(getTodayParts().iso, 'no', { toggleOff: true });
  } else if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.action === 'open-day-modal') {
    e.preventDefault();
    openDayModal(e.target.dataset.iso);
  } else if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.action === 'select-calendar') {
    e.preventDefault();
    setActiveCalendar(e.target.dataset.id);
  }
});

// Mobile touch swipe left/right on calendar grid to change months
let swipeStartX = 0;
let swipeStartY = 0;
if (calendarRoot) {
  calendarRoot.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      swipeStartX = e.touches[0].clientX;
      swipeStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  calendarRoot.addEventListener(
    'touchend',
    (e) => {
      const st = getState();
      if (
        !st.activeCalendar ||
        st.modal.open ||
        st.dayModal.open ||
        st.profileModal.open ||
        st.settingsModal.open ||
        st.confirmModal.open ||
        e.changedTouches.length !== 1
      ) {
        return;
      }
      const dx = e.changedTouches[0].clientX - swipeStartX;
      const dy = e.changedTouches[0].clientY - swipeStartY;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        navigateMonth(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );
}

// Subscribe & Initial Render
subscribe(render);
render(getState());
initCloudSync();

// Register lightweight offline-capable PWA service worker
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
