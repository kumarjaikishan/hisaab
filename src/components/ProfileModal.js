import { escapeHtml } from '../utils/html.js';

function getInitials(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

/**
 * Resizes and center-crops an image File into a 160x160 JPEG Data URL
 * so it stays lightweight inside localStorage.
 */
export function resizeAvatarFile(file, size = 160) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function renderProfileModal(container, state) {
  const { profileModal, profile, user, syncStatus, syncError } = state;
  if (!profileModal?.open) {
    container.innerHTML = '';
    return;
  }

  const nameVal = profile?.name || '';
  const avatarVal = profile?.avatarDataUrl || '';
  const initials = getInitials(nameVal);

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

  const syncBadgeText =
    syncStatus === 'synced'
      ? 'Synced'
      : syncStatus === 'syncing'
        ? 'Syncing…'
        : syncStatus === 'error'
          ? 'Sync error'
          : syncStatus === 'offline'
            ? 'Offline'
            : 'Local only';

  const googleSvg = `
    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"/>
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24z"/>
      <path fill="#FBBC05" d="M5.27 14.29a7.18 7.18 0 0 1 0-4.58V6.6H1.26a12 12 0 0 0 0 10.8l4.01-3.11z"/>
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.11C6.22 6.86 8.87 4.75 12 4.75z"/>
    </svg>
  `;

  const localCount = Array.isArray(state.calendars) ? state.calendars.length : 0;

  const cloudSyncSectionHtml = user
    ? `
      <div class="neu-inset-sm rounded-2xl p-4 space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="neu-sync-dot ${syncDotClass}"></span>
              <span class="text-xs font-semibold neu-text-primary">Cloud Sync Active</span>
            </div>
            <p class="text-[11px] neu-text-muted truncate mt-1">
              ${escapeHtml(user.email || user.displayName || 'Google Account')}
            </p>
          </div>
          <span class="neu-badge px-2 py-0.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider shrink-0">
            ${escapeHtml(syncBadgeText)}
          </span>
        </div>
        ${
          syncError
            ? `<p class="text-[11px] neu-text-no leading-relaxed">${escapeHtml(syncError)}</p>`
            : `<p class="text-[11px] neu-text-muted leading-relaxed">
                 ${localCount} task${localCount === 1 ? '' : 's'} synced automatically with your account.
               </p>`
        }
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-action="force-sync"
            class="neu-btn px-3 py-2 rounded-xl text-xs font-semibold neu-text-primary inline-flex items-center justify-center gap-1.5"
          >
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            Sync Now
          </button>
          <button
            type="button"
            data-action="google-sign-out"
            class="neu-btn-danger px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            Sign Out
          </button>
        </div>
      </div>
    `
    : `
      <div class="neu-inset-sm rounded-2xl p-4 space-y-3">
        <div>
          <div class="flex items-center gap-2">
            <i data-lucide="cloud" class="w-4 h-4 neu-text-secondary"></i>
            <span class="text-xs font-semibold neu-text-primary">Cloud Sync (Firebase)</span>
          </div>
          <p class="text-[11px] neu-text-muted mt-1 leading-relaxed">
            ${
              localCount > 0
                ? `You have <strong class="neu-text-primary font-semibold">${localCount} existing task${localCount === 1 ? '' : 's'}</strong> on this device. Sign in with Google to safely back them up and merge them into your account — nothing will be lost.`
                : 'Sign in with Google to sync all tasks and history automatically across your phone and laptop.'
            }
          </p>
        </div>
        ${
          syncError
            ? `<p class="text-[11px] neu-text-no leading-relaxed">${escapeHtml(syncError)}</p>`
            : ''
        }
        <button
          type="button"
          data-action="google-sign-in"
          class="neu-btn w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold neu-text-primary inline-flex items-center justify-center gap-2.5"
        >
          ${googleSvg}
          <span>${localCount > 0 ? 'Sign In &amp; Sync Existing Data' : 'Continue with Google'}</span>
        </button>
      </div>
    `;

  container.innerHTML = `
    <div
      class="neu-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      data-action="profile-modal-backdrop"
    >
      <div
        class="neu-modal animate-pop-up w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
      >
        <div class="px-6 py-4 neu-divider-b flex items-center justify-between">
          <div>
            <h3 id="profile-modal-title" class="text-sm font-semibold tracking-tight neu-text-primary">
              Profile &amp; Cloud Sync
            </h3>
            <p class="text-[11px] neu-text-muted mt-0.5">
              ${user ? 'Synced with your Google account' : 'Saved locally until you sign in'}
            </p>
          </div>
          <button
            type="button"
            data-action="close-profile-modal"
            aria-label="Close modal"
            class="neu-btn p-1.5 rounded-xl neu-text-secondary"
          >
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <form id="profile-form" class="p-6 space-y-5">
          ${cloudSyncSectionHtml}

          <input type="hidden" name="avatarDataUrl" id="profile-avatar-data" value="${escapeHtml(avatarVal)}" />

          <!-- Double-bezel Avatar Upload & Preview -->
          <div class="flex items-center gap-4">
            <div class="neu-avatar-frame w-[72px] h-[72px] rounded-2xl shrink-0 flex items-center justify-center">
              <div
                id="profile-avatar-preview"
                class="neu-avatar-inner w-full h-full rounded-[14px] overflow-hidden flex items-center justify-center text-sm font-semibold neu-text-primary"
              >
                ${
                  avatarVal
                    ? `<img src="${escapeHtml(avatarVal)}" alt="Profile" class="w-full h-full object-cover" />`
                    : initials
                      ? `<span>${escapeHtml(initials)}</span>`
                      : `<i data-lucide="user" class="w-6 h-6 neu-text-muted"></i>`
                }
              </div>
            </div>

            <div class="space-y-2 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <label class="neu-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold neu-text-primary cursor-pointer">
                  <i data-lucide="upload" class="w-3.5 h-3.5"></i>
                  Upload Photo
                  <input id="profile-avatar-input" type="file" accept="image/*" class="sr-only" />
                </label>

                <button
                  type="button"
                  id="remove-avatar-btn"
                  data-action="remove-profile-avatar"
                  class="${avatarVal ? '' : 'hidden '}neu-btn-danger px-3 py-2 rounded-xl text-xs font-semibold"
                >
                  Remove
                </button>
              </div>
              <p class="text-[11px] neu-text-muted">
                JPG, PNG, or WebP. Automatically resized locally.
              </p>
            </div>
          </div>

          <!-- Display Name -->
          <div>
            <label for="profile-name" class="block text-xs font-semibold neu-text-secondary mb-1.5">
              Display Name
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              maxlength="40"
              value="${escapeHtml(nameVal)}"
              placeholder="e.g. Jai Kishan"
              class="neu-input w-full px-3.5 py-2.5 text-sm rounded-xl"
            />
          </div>

          <!-- Actions -->
          <div class="pt-4 neu-divider-t flex items-center justify-end gap-2.5">
            <button
              type="button"
              data-action="close-profile-modal"
              class="neu-btn px-4 py-2 rounded-xl text-xs font-semibold neu-text-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="neu-btn-primary px-4 py-2 rounded-xl text-xs font-semibold"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  const nameInput = container.querySelector('#profile-name');
  if (nameInput) {
    nameInput.focus();
    nameInput.setSelectionRange(nameInput.value.length, nameInput.value.length);
  }
}
