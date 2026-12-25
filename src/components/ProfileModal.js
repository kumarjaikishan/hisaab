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
              Your Profile
            </h3>
            <p class="text-[11px] neu-text-muted mt-0.5">
              Saved locally in your browser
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
