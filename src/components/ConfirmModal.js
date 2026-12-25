import { escapeHtml } from '../utils/html.js';

export function renderConfirmModal(container, state) {
  const { confirmModal } = state;
  if (!confirmModal?.open) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div
      class="neu-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      data-action="confirm-modal-backdrop"
    >
      <div
        class="neu-modal animate-pop-up w-full max-w-sm rounded-t-3xl sm:rounded-3xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div class="p-6 flex items-start gap-4">
          <div class="neu-inset-no w-11 h-11 rounded-2xl neu-text-no flex items-center justify-center shrink-0">
            <i data-lucide="alert-triangle" class="w-5 h-5"></i>
          </div>
          <div class="min-w-0">
            <h3 id="confirm-modal-title" class="text-sm font-semibold tracking-tight neu-text-primary">
              ${escapeHtml(confirmModal.title)}
            </h3>
            <p class="text-xs neu-text-muted mt-1.5 leading-relaxed">
              ${escapeHtml(confirmModal.message)}
            </p>
          </div>
        </div>

        <div class="px-6 py-4 neu-divider-t flex items-center justify-end gap-2.5">
          <button
            type="button"
            data-action="close-confirm-modal"
            class="neu-btn px-4 py-2 rounded-xl text-xs font-semibold neu-text-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            data-action="confirm-modal-proceed"
            class="neu-btn-danger-solid inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold"
          >
            <i data-lucide="${confirmModal.actionType === 'delete-calendar' ? 'trash-2' : 'rotate-ccw'}" class="w-3.5 h-3.5"></i>
            ${escapeHtml(confirmModal.confirmLabel || 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  `;
}
