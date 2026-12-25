import { getTodayParts, shiftMonth } from '../utils/date.js';

const STORAGE_KEY = 'cadence_calendars_v1';
const ACTIVE_CALENDAR_KEY = 'cadence_active_calendar_v1';
const THEME_KEY = 'cadence_theme_v1';
const PROFILE_KEY = 'hisaab_profile_v1';

export const CALENDAR_COLORS = [
  { id: 'zinc', label: 'Neutral', dot: 'bg-zinc-700 dark:bg-zinc-300' },
  { id: 'blue', label: 'Cobalt', dot: 'bg-blue-600' },
  { id: 'emerald', label: 'Emerald', dot: 'bg-emerald-600' },
  { id: 'amber', label: 'Amber', dot: 'bg-amber-500' },
  { id: 'rose', label: 'Rose', dot: 'bg-rose-600' },
];

function sanitizeCalendars(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((c) => c && typeof c === 'object' && typeof c.name === 'string' && c.name.trim())
    .map((c) => {
      const cleanEntries = {};
      if (c.entries && typeof c.entries === 'object') {
        for (const [k, v] of Object.entries(c.entries)) {
          if (v === 'yes' || v === 'no') {
            cleanEntries[k] = v;
          }
        }
      }
      return {
        id: String(c.id || `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
        name: c.name.trim(),
        description: typeof c.description === 'string' ? c.description.trim() : '',
        yesLabel: typeof c.yesLabel === 'string' && c.yesLabel.trim() ? c.yesLabel.trim() : 'Yes',
        noLabel: typeof c.noLabel === 'string' && c.noLabel.trim() ? c.noLabel.trim() : 'No',
        color: typeof c.color === 'string' ? c.color : 'zinc',
        createdAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
        entries: cleanEntries,
      };
    });
}

function loadCalendars() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    return sanitizeCalendars(JSON.parse(raw));
  } catch {
    return [];
  }
}

function loadActiveCalendarId(calendars) {
  try {
    const saved = localStorage.getItem(ACTIVE_CALENDAR_KEY);
    if (saved && calendars.some((c) => c.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return calendars[0]?.id || null;
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    return 'light';
  }
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { name: '', avatarDataUrl: '' };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === 'string' ? parsed.name.trim() : '',
      avatarDataUrl:
        typeof parsed?.avatarDataUrl === 'string' && parsed.avatarDataUrl.startsWith('data:image/')
          ? parsed.avatarDataUrl
          : '',
    };
  } catch {
    return { name: '', avatarDataUrl: '' };
  }
}

const today = getTodayParts();
const initialCalendars = loadCalendars();

const state = {
  calendars: initialCalendars,
  activeCalendarId: loadActiveCalendarId(initialCalendars),
  viewYear: today.year,
  viewMonthIndex: today.monthIndex,
  selectedDateIso: today.iso,
  theme: loadTheme(),
  profile: loadProfile(),
  modal: {
    open: false,
    mode: 'create', // 'create' | 'edit'
    calendarId: null,
  },
  dayModal: {
    open: false,
    iso: null,
  },
  profileModal: {
    open: false,
  },
  confirmModal: {
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    actionType: null,
    payload: null,
  },
};

const listeners = new Set();

function persistCalendars() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.calendars));
  } catch {
    // Ignore quota errors gracefully
  }
}

function persistActiveCalendarId() {
  try {
    if (state.activeCalendarId) {
      localStorage.setItem(ACTIVE_CALENDAR_KEY, state.activeCalendarId);
    } else {
      localStorage.removeItem(ACTIVE_CALENDAR_KEY);
    }
  } catch {
    // Ignore storage errors gracefully
  }
}

function notify() {
  for (const fn of listeners) {
    fn(getState());
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  const activeCalendar =
    state.calendars.find((c) => c.id === state.activeCalendarId) ||
    state.calendars[0] ||
    null;
  return {
    ...state,
    activeCalendar,
  };
}

export function setActiveCalendar(id) {
  if (state.calendars.some((c) => c.id === id)) {
    state.activeCalendarId = id;
    persistActiveCalendarId();
    notify();
  }
}

export function navigateMonth(delta) {
  const next = shiftMonth(state.viewYear, state.viewMonthIndex, delta);
  state.viewYear = next.year;
  state.viewMonthIndex = next.monthIndex;
  notify();
}

export function goToToday() {
  const now = getTodayParts();
  state.viewYear = now.year;
  state.viewMonthIndex = now.monthIndex;
  state.selectedDateIso = now.iso;
  notify();
}

export function selectDate(iso) {
  state.selectedDateIso = iso;
  notify();
}

/**
 * Sets a specific status ('yes' | 'no' | null) for a date on the active calendar.
 * If the same status is passed again, it clears the mark (toggles off) when toggleOff=true.
 */
export function setDayStatus(iso, status, { toggleOff = true } = {}) {
  const cal = state.calendars.find((c) => c.id === state.activeCalendarId);
  if (!cal) return;

  const nextEntries = { ...(cal.entries || {}) };

  if (status === null || (toggleOff && nextEntries[iso] === status)) {
    delete nextEntries[iso];
  } else {
    nextEntries[iso] = status;
  }

  state.calendars = state.calendars.map((c) =>
    c.id === cal.id ? { ...c, entries: nextEntries } : c
  );
  state.selectedDateIso = iso;
  persistCalendars();
  notify();
}

/**
 * Cycles a date through: unmarked -> yes -> no -> unmarked.
 */
export function cycleDayStatus(iso) {
  const cal = state.calendars.find((c) => c.id === state.activeCalendarId);
  if (!cal) return;

  const current = cal.entries?.[iso] || null;
  const next = current === null ? 'yes' : current === 'yes' ? 'no' : null;
  setDayStatus(iso, next, { toggleOff: false });
}

/**
 * Removes all marked entries for the given (year, monthIndex) on the active task.
 */
export function clearMonthEntries(year, monthIndex) {
  const cal = state.calendars.find((c) => c.id === state.activeCalendarId);
  if (!cal || !cal.entries) return 0;

  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
  const nextEntries = { ...cal.entries };
  let removed = 0;

  for (const key of Object.keys(nextEntries)) {
    if (key.startsWith(prefix)) {
      delete nextEntries[key];
      removed += 1;
    }
  }

  if (removed > 0) {
    state.calendars = state.calendars.map((c) =>
      c.id === cal.id ? { ...c, entries: nextEntries } : c
    );
    persistCalendars();
    notify();
  }
  return removed;
}

export function createCalendar({ name, description, yesLabel, noLabel, color }) {
  const trimmedName = name.trim();
  if (!trimmedName) return null;

  const newCal = {
    id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmedName,
    description: (description || '').trim(),
    yesLabel: (yesLabel || 'Yes').trim() || 'Yes',
    noLabel: (noLabel || 'No').trim() || 'No',
    color: color || 'zinc',
    createdAt: Date.now(),
    entries: {},
  };

  state.calendars = [...state.calendars, newCal];
  state.activeCalendarId = newCal.id;
  state.modal = { open: false, mode: 'create', calendarId: null };
  persistCalendars();
  persistActiveCalendarId();
  notify();
  return newCal;
}

export function updateCalendar(id, { name, description, yesLabel, noLabel, color }) {
  const idx = state.calendars.findIndex((c) => c.id === id);
  if (idx === -1) return;

  const existing = state.calendars[idx];
  const updated = {
    ...existing,
    name: name.trim() || existing.name,
    description: (description || '').trim(),
    yesLabel: (yesLabel || 'Yes').trim() || 'Yes',
    noLabel: (noLabel || 'No').trim() || 'No',
    color: color || existing.color,
  };

  state.calendars = state.calendars.map((c) => (c.id === id ? updated : c));
  state.modal = { open: false, mode: 'create', calendarId: null };
  persistCalendars();
  notify();
}

export function deleteCalendar(id) {
  const exists = state.calendars.some((c) => c.id === id);
  if (!exists) return false;

  state.calendars = state.calendars.filter((c) => c.id !== id);
  if (state.activeCalendarId === id) {
    state.activeCalendarId = state.calendars[0]?.id || null;
  }
  persistCalendars();
  persistActiveCalendarId();
  notify();
  return true;
}

export function openModal(mode = 'create', calendarId = null) {
  state.modal = { open: true, mode, calendarId };
  notify();
}

export function closeModal() {
  state.modal = { open: false, mode: 'create', calendarId: null };
  notify();
}

export function openDayModal(iso) {
  state.selectedDateIso = iso;
  state.dayModal = { open: true, iso };
  notify();
}

export function closeDayModal() {
  state.dayModal = { open: false, iso: null };
  notify();
}

export function openProfileModal() {
  state.profileModal = { open: true };
  notify();
}

export function closeProfileModal() {
  state.profileModal = { open: false };
  notify();
}

export function openConfirmModal({ title, message, confirmLabel = 'Confirm', actionType, payload = null }) {
  state.confirmModal = {
    open: true,
    title,
    message,
    confirmLabel,
    actionType,
    payload,
  };
  notify();
}

export function closeConfirmModal() {
  state.confirmModal = {
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    actionType: null,
    payload: null,
  };
  notify();
}

export function updateProfile({ name, avatarDataUrl }) {
  state.profile = {
    name: typeof name === 'string' ? name.trim() : state.profile.name,
    avatarDataUrl:
      typeof avatarDataUrl === 'string' ? avatarDataUrl : state.profile.avatarDataUrl,
  };
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
  } catch {
    // Ignore storage quota errors
  }
  state.profileModal = { open: false };
  notify();
}

export function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(THEME_KEY, state.theme);
  } catch {
    // ignore
  }
  notify();
}

export function exportAllData() {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      profile: state.profile,
      calendars: state.calendars,
    },
    null,
    2
  );
}

export function importAllData(jsonText) {
  try {
    const parsed = JSON.parse(jsonText);
    const list = Array.isArray(parsed) ? parsed : parsed?.calendars;
    const clean = sanitizeCalendars(list);
    if (clean.length === 0) return false;

    state.calendars = clean;
    state.activeCalendarId = clean[0].id;
    persistCalendars();
    persistActiveCalendarId();

    if (parsed && !Array.isArray(parsed) && parsed.profile && typeof parsed.profile === 'object') {
      state.profile = {
        name: typeof parsed.profile.name === 'string' ? parsed.profile.name.trim() : '',
        avatarDataUrl:
          typeof parsed.profile.avatarDataUrl === 'string' &&
          parsed.profile.avatarDataUrl.startsWith('data:image/')
            ? parsed.profile.avatarDataUrl
            : '',
      };
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
      } catch {
        // ignore
      }
    }

    notify();
    return true;
  } catch {
    return false;
  }
}

// Keep multiple open browser tabs in sync automatically
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state.calendars = loadCalendars();
      if (!state.calendars.some((c) => c.id === state.activeCalendarId)) {
        state.activeCalendarId = state.calendars[0]?.id || null;
      }
      notify();
    } else if (e.key === ACTIVE_CALENDAR_KEY) {
      state.activeCalendarId = loadActiveCalendarId(state.calendars);
      notify();
    } else if (e.key === THEME_KEY) {
      state.theme = loadTheme();
      notify();
    } else if (e.key === PROFILE_KEY) {
      state.profile = loadProfile();
      notify();
    }
  });
}
