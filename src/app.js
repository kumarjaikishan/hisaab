import {
  closeDayModal,
  closeModal,
  createCalendar,
  deleteCalendar,
  exportAllData,
  getState,
  goToToday,
  importAllData,
  navigateMonth,
  openDayModal,
  openModal,
  selectDate,
  setActiveCalendar,
  setDayStatus,
  subscribe,
  toggleTheme,
  updateCalendar,
} from './state/store.js';
import { getTodayParts } from './utils/date.js';
import { escapeHtml } from './utils/html.js';
import { renderSidebar } from './components/Sidebar.js';
import { renderHeader } from './components/Header.js';
import { renderCalendarGrid } from './components/CalendarGrid.js';
import { renderReportPanel } from './components/ReportPanel.js';
import { renderCalendarModal } from './components/CalendarModal.js';
import { renderDayModal } from './components/DayModal.js';

const sidebarRoot = document.getElementById('sidebar-root');
const headerRoot = document.getElementById('header-root');
const calendarRoot = document.getElementById('calendar-root');
const reportRoot = document.getElementById('report-root');
const modalRoot = document.getElementById('modal-root');
const dayModalRoot = document.getElementById('day-modal-root');
const toastRoot = document.getElementById('toast-root');

let toastTimer = null;

function showToast(message) {
  if (!toastRoot) return;
  toastRoot.innerHTML = `
    <div class="px-3.5 py-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shadow-sm animate-fade-in">
      ${escapeHtml(message)}
    </div>
  `;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastRoot.innerHTML = '';
  }, 2400);
}

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

function render(state) {
  applyTheme(state.theme);
  renderSidebar(sidebarRoot, state);
  renderHeader(headerRoot, state);
  renderCalendarGrid(calendarRoot, state);
  renderReportPanel(reportRoot, state);
  renderCalendarModal(modalRoot, state);
  renderDayModal(dayModalRoot, state);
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
      const ok = deleteCalendar(id);
      if (ok) {
        closeModal();
        closeDayModal();
        showToast('Calendar deleted');
      }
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
    default:
      break;
  }
});

// Delegated form submission for Create / Edit Calendar
document.addEventListener('submit', (e) => {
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
  if (state.modal.open || state.dayModal.open || tag === 'INPUT' || tag === 'TEXTAREA') {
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

// Subscribe & Initial Render
subscribe(render);
render(getState());
