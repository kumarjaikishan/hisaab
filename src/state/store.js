import { getTodayParts, shiftMonth } from '../utils/date.js';

const STORAGE_KEY = 'cadence_calendars_v1';
const ACTIVE_CALENDAR_KEY = 'cadence_active_calendar_v1';
const THEME_KEY = 'cadence_theme_v1';
const PROFILE_KEY = 'hisaab_profile_v1';
const ACCENT_KEY = 'hisaab_accent_v1';

export const ACCENT_THEMES = [
  // Gradients
  { id: 'orange', label: 'Sunset', kind: 'gradient', swatch: 'linear-gradient(145deg, #ff8e42, #f2541b)' },
  { id: 'ocean', label: 'Ocean', kind: 'gradient', swatch: 'linear-gradient(145deg, #3b82f6, #1d4ed8)' },
  { id: 'emerald', label: 'Forest', kind: 'gradient', swatch: 'linear-gradient(145deg, #10b981, #047857)' },
  { id: 'crimson', label: 'Ruby', kind: 'gradient', swatch: 'linear-gradient(145deg, #f43f5e, #be123c)' },
  { id: 'royal-gold', label: 'Gold', kind: 'gradient', swatch: 'linear-gradient(145deg, #e0ad48, #9a6b16)' },
  { id: 'plum', label: 'Velvet', kind: 'gradient', swatch: 'linear-gradient(145deg, #9d4edd, #5a189a)' },
  // Solids / Classic
  { id: 'slate', label: 'Slate', kind: 'solid', swatch: '#283242' },
  { id: 'navy', label: 'Navy', kind: 'solid', swatch: '#1e3a5f' },
  { id: 'burgundy', label: 'Burgundy', kind: 'solid', swatch: '#7f1d1d' },
  { id: 'teal', label: 'Teal', kind: 'solid', swatch: '#0f766e' },
];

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

function loadAccent() {
  try {
    const saved = localStorage.getItem(ACCENT_KEY);
    if (saved && ACCENT_THEMES.some((a) => a.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'slate';
}

function sanitizeAvatarUrl(url) {
  if (typeof url !== 'string') return '';
  if (url.startsWith('data:image/') || url.startsWith('https://')) {
    return url;
  }
  return '';
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { name: '', avatarDataUrl: '' };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === 'string' ? parsed.name.trim() : '',
      avatarDataUrl: sanitizeAvatarUrl(parsed?.avatarDataUrl),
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
  accent: loadAccent(),
  profile: loadProfile(),
  user: null,
  authReady: false,
  syncStatus: 'local', // 'local' | 'syncing' | 'synced' | 'offline' | 'error'
  syncError: null,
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
  settingsModal: {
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

let firebaseModule = null;
let unsubscribeRemote = null;
let cloudSaveTimer = null;
let isApplyingRemote = false;
let hasMergedInitialSnapshot = false;

function scheduleCloudSave() {
  if (isApplyingRemote || !state.user || !firebaseModule) return;

  if (state.syncStatus !== 'syncing') {
    state.syncStatus = 'syncing';
    state.syncError = null;
    notify();
  }

  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(async () => {
    if (!state.user || !firebaseModule) return;
    try {
      await firebaseModule.saveUserData(state.user.uid, {
        calendars: state.calendars,
        activeCalendarId: state.activeCalendarId,
        profile: state.profile,
        settings: {
          theme: state.theme,
          accent: state.accent,
        },
      });
      state.syncStatus = navigator.onLine ? 'synced' : 'offline';
      state.syncError = null;
      notify();
    } catch (err) {
      state.syncStatus = navigator.onLine ? 'error' : 'offline';
      state.syncError = firebaseModule.formatAuthError(err);
      notify();
    }
  }, 350);
}

function persistCalendars({ sync = true } = {}) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.calendars));
  } catch {
    // Ignore quota errors gracefully
  }
  if (sync) scheduleCloudSave();
}

function persistActiveCalendarId({ sync = true } = {}) {
  try {
    if (state.activeCalendarId) {
      localStorage.setItem(ACTIVE_CALENDAR_KEY, state.activeCalendarId);
    } else {
      localStorage.removeItem(ACTIVE_CALENDAR_KEY);
    }
  } catch {
    // Ignore storage errors gracefully
  }
  if (sync) scheduleCloudSave();
}

function persistProfileLocal() {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(state.profile));
  } catch {
    // Ignore storage quota errors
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

export function openSettingsModal() {
  state.settingsModal = { open: true };
  notify();
}

export function closeSettingsModal() {
  state.settingsModal = { open: false };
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
      typeof avatarDataUrl === 'string'
        ? sanitizeAvatarUrl(avatarDataUrl)
        : state.profile.avatarDataUrl,
  };
  persistProfileLocal();
  state.profileModal = { open: false };
  scheduleCloudSave();
  notify();
}

export function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(THEME_KEY, state.theme);
  } catch {
    // ignore
  }
  scheduleCloudSave();
  notify();
}

export function exportAllData() {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      profile: state.profile,
      settings: {
        theme: state.theme,
        accent: state.accent,
      },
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
        avatarDataUrl: sanitizeAvatarUrl(parsed.profile.avatarDataUrl),
      };
      persistProfileLocal();
    }

    if (parsed && !Array.isArray(parsed) && parsed.settings && typeof parsed.settings === 'object') {
      if (parsed.settings.theme === 'dark' || parsed.settings.theme === 'light') {
        state.theme = parsed.settings.theme;
        try { localStorage.setItem(THEME_KEY, state.theme); } catch {}
      }
      if (parsed.settings.accent && ACCENT_THEMES.some((a) => a.id === parsed.settings.accent)) {
        state.accent = parsed.settings.accent;
        try { localStorage.setItem(ACCENT_KEY, state.accent); } catch {}
      }
    }

    scheduleCloudSave();
    notify();
    return true;
  } catch {
    return false;
  }
}

function mergeCalendars(localList, remoteList) {
  const merged = remoteList.map((c) => ({ ...c, entries: { ...(c.entries || {}) } }));
  let changed = false;

  for (const localCal of localList) {
    const byId = merged.find((c) => c.id === localCal.id);
    const byName =
      !byId &&
      merged.find((c) => c.name.trim().toLowerCase() === localCal.name.trim().toLowerCase());
    const target = byId || byName;

    if (!target) {
      merged.push({ ...localCal, entries: { ...(localCal.entries || {}) } });
      changed = true;
      continue;
    }

    const localEntries = localCal.entries || {};
    for (const [dateIso, status] of Object.entries(localEntries)) {
      if ((status === 'yes' || status === 'no') && !target.entries[dateIso]) {
        target.entries[dateIso] = status;
        changed = true;
      }
    }
  }

  return { merged, changed };
}

export async function syncNow() {
  if (!state.user || !firebaseModule) {
    return { ok: false, error: 'Sign in with Google first to sync' };
  }
  clearTimeout(cloudSaveTimer);
  state.syncStatus = 'syncing';
  state.syncError = null;
  notify();
  try {
    await firebaseModule.saveUserData(state.user.uid, {
      calendars: state.calendars,
      activeCalendarId: state.activeCalendarId,
      profile: state.profile,
      settings: {
        theme: state.theme,
        accent: state.accent,
      },
    });
    state.syncStatus = navigator.onLine ? 'synced' : 'offline';
    state.syncError = null;
    notify();
    return { ok: true, count: state.calendars.length };
  } catch (err) {
    const message = firebaseModule.formatAuthError(err);
    state.syncStatus = navigator.onLine ? 'error' : 'offline';
    state.syncError = message;
    notify();
    return { ok: false, error: message };
  }
}

export async function initCloudSync() {
  if (typeof window === 'undefined') return;
  try {
    firebaseModule = await import('./firebase.js');
  } catch (err) {
    state.authReady = true;
    state.syncStatus = 'offline';
    state.syncError = 'Could not load Firebase SDK';
    notify();
    return;
  }

  window.addEventListener('online', () => {
    if (state.user && state.syncStatus === 'offline') {
      scheduleCloudSave();
    }
  });

  window.addEventListener('offline', () => {
    if (state.user) {
      state.syncStatus = 'offline';
      notify();
    }
  });

  firebaseModule.watchAuthState((firebaseUser) => {
    if (unsubscribeRemote) {
      unsubscribeRemote();
      unsubscribeRemote = null;
    }
    clearTimeout(cloudSaveTimer);

    state.authReady = true;
    hasMergedInitialSnapshot = false;

    if (!firebaseUser) {
      state.user = null;
      state.syncStatus = 'local';
      state.syncError = null;
      notify();
      return;
    }

    state.user = {
      uid: firebaseUser.uid,
      displayName: firebaseUser.displayName || '',
      email: firebaseUser.email || '',
      photoURL: firebaseUser.photoURL || '',
    };
    state.syncStatus = 'syncing';
    state.syncError = null;

    // Seed local profile from Google account if currently blank
    let profileSeeded = false;
    if (!state.profile.name && firebaseUser.displayName) {
      state.profile = { ...state.profile, name: firebaseUser.displayName.trim() };
      profileSeeded = true;
    }
    if (!state.profile.avatarDataUrl && firebaseUser.photoURL) {
      state.profile = { ...state.profile, avatarDataUrl: sanitizeAvatarUrl(firebaseUser.photoURL) };
      profileSeeded = true;
    }
    if (profileSeeded) {
      persistProfileLocal();
    }

    notify();

    unsubscribeRemote = firebaseModule.subscribeUserData(
      firebaseUser.uid,
      ({ exists, data, fromCache }) => {
        if (!exists) {
          hasMergedInitialSnapshot = true;
          // First time signing in — push any existing local data up to Firestore
          if (state.calendars.length > 0 || state.profile.name || state.profile.avatarDataUrl) {
            scheduleCloudSave();
          } else {
            state.syncStatus = fromCache ? 'offline' : 'synced';
            state.syncError = null;
            notify();
          }
          return;
        }

        const remoteCalendars = sanitizeCalendars(data?.calendars);
        const hasLocalBeforeMerge = state.calendars.length > 0;

        // If cloud doc is empty on initial sign-in but local device has tasks, upload them
        if (!hasMergedInitialSnapshot && remoteCalendars.length === 0 && hasLocalBeforeMerge && !fromCache) {
          hasMergedInitialSnapshot = true;
          scheduleCloudSave();
          return;
        }

        // Only run non-destructive merge on the initial snapshot after sign-in;
        // subsequent updates trust Firestore so deleted tasks are never resurrected.
        const shouldMerge = !hasMergedInitialSnapshot;
        const { merged, changed } = shouldMerge
          ? mergeCalendars(state.calendars, remoteCalendars)
          : { merged: remoteCalendars, changed: false };
        if (!fromCache) {
          hasMergedInitialSnapshot = true;
        }

        isApplyingRemote = true;
        try {
          state.calendars = merged;

          const remoteActiveId = data?.activeCalendarId;
          if (remoteActiveId && merged.some((c) => c.id === remoteActiveId)) {
            state.activeCalendarId = remoteActiveId;
          } else if (!merged.some((c) => c.id === state.activeCalendarId)) {
            state.activeCalendarId = merged[0]?.id || null;
          }

          if (data?.profile && typeof data.profile === 'object') {
            const remoteName = typeof data.profile.name === 'string' ? data.profile.name.trim() : '';
            const remoteAvatar = sanitizeAvatarUrl(data.profile.avatarDataUrl);
            if (remoteName || remoteAvatar) {
              state.profile = {
                name: state.profile.name || remoteName,
                avatarDataUrl: state.profile.avatarDataUrl || remoteAvatar,
              };
              persistProfileLocal();
            }
          }

          if (data?.settings && typeof data.settings === 'object') {
            if (data.settings.theme === 'dark' || data.settings.theme === 'light') {
              state.theme = data.settings.theme;
              try { localStorage.setItem(THEME_KEY, state.theme); } catch {}
            }
            if (data.settings.accent && ACCENT_THEMES.some((a) => a.id === data.settings.accent)) {
              state.accent = data.settings.accent;
              try { localStorage.setItem(ACCENT_KEY, state.accent); } catch {}
            }
          }

          persistCalendars({ sync: false });
          persistActiveCalendarId({ sync: false });
          state.syncStatus = fromCache ? 'offline' : 'synced';
          state.syncError = null;
          notify();
        } finally {
          isApplyingRemote = false;
        }

        // If local device contributed new tasks or unmarked dates, push the merged result up
        if (changed && !fromCache) {
          scheduleCloudSave();
        }
      },
      (err) => {
        state.syncStatus = navigator.onLine ? 'error' : 'offline';
        state.syncError = firebaseModule.formatAuthError(err);
        notify();
      }
    );
  });
}

export async function signInWithGoogle() {
  if (!firebaseModule) {
    firebaseModule = await import('./firebase.js');
  }
  try {
    state.syncStatus = 'syncing';
    state.syncError = null;
    notify();
    const user = await firebaseModule.signInWithGooglePopup();
    return { ok: true, user };
  } catch (err) {
    const message = firebaseModule.formatAuthError(err);
    state.syncStatus = state.user ? 'error' : 'local';
    state.syncError = message === 'Sign-in cancelled' ? null : message;
    notify();
    return { ok: false, error: message };
  }
}

export function setAccent(accentId) {
  if (!ACCENT_THEMES.some((a) => a.id === accentId)) return;
  state.accent = accentId;
  try {
    localStorage.setItem(ACCENT_KEY, accentId);
  } catch {
    // ignore
  }
  scheduleCloudSave();
  notify();
}

export async function signOutAccount() {
  if (!firebaseModule) return { ok: true };
  try {
    clearTimeout(cloudSaveTimer);
    if (unsubscribeRemote) {
      unsubscribeRemote();
      unsubscribeRemote = null;
    }
    await firebaseModule.signOutFromFirebase();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: firebaseModule.formatAuthError(err) };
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
    } else if (e.key === ACCENT_KEY) {
      state.accent = loadAccent();
      notify();
    } else if (e.key === PROFILE_KEY) {
      state.profile = loadProfile();
      notify();
    }
  });
}
