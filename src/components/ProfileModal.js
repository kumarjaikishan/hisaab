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
  const { profileModal, profile } = state;
  if (!profileModal?.open) {
    container.innerHTML = '';
    return;
  }

  const nameVal = profile?.name || '';
  const avatarVal = profile?.avatarDataUrl || '';
  const initials = getInitials(nameVal);

  container.innerHTML = `
    <div
      class="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-zinc-950/50 animate-fade-in"
      data-action="profile-modal-backdrop"
    >
      <div
        class="w-full max-w-md rounded-t-xl sm:rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] shadow-lg overflow-hidden max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
      >
        <div class="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h3 id="profile-modal-title" class="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Your Profile
            </h3>
            <p class="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Saved locally in your browser
            </p>
          </div>
          <button
            type="button"
            data-action="close-profile-modal"
            class="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
          >
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <form id="profile-form" class="p-5 space-y-5">
          <input type="hidden" name="avatarDataUrl" id="profile-avatar-data" value="${escapeHtml(avatarVal)}" />

          <!-- Avatar Upload & Preview -->
          <div class="flex items-center gap-4">
            <div
              id="profile-avatar-preview"
              class="w-16 h-16 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex items-center justify-center shrink-0 text-sm font-semibold text-zinc-700 dark:text-zinc-200"
            >
              ${
                avatarVal
                  ? `<img src="${escapeHtml(avatarVal)}" alt="Profile" class="w-full h-full object-cover" />`
                  : initials
                    ? `<span>${escapeHtml(initials)}</span>`
                    : `<i data-lucide="user" class="w-6 h-6 text-zinc-400"></i>`
              }
            </div>

            <div class="space-y-1.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors">
                  <i data-lucide="upload" class="w-3.5 h-3.5"></i>
                  Upload Photo
                  <input id="profile-avatar-input" type="file" accept="image/*" class="sr-only" />
                </label>

                <button
                  type="button"
                  id="remove-avatar-btn"
                  data-action="remove-profile-avatar"
                  class="${avatarVal ? '' : 'hidden '}px-2.5 py-1.5 rounded-md text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  Remove
                </button>
              </div>
              <p class="text-[11px] text-zinc-500 dark:text-zinc-400">
                JPG, PNG, or WebP. Automatically resized locally.
              </p>
            </div>
          </div>

          <!-- Display Name -->
          <div>
            <label for="profile-name" class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Display Name
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              maxlength="40"
              value="${escapeHtml(nameVal)}"
              placeholder="e.g. Jai Kishan"
              class="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>

          <!-- Actions -->
          <div class="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2">
            <button
              type="button"
              data-action="close-profile-modal"
              class="px-3.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-1.5 rounded-md text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors active:scale-[0.98]"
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
