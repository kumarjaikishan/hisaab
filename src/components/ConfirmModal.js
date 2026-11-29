import { escapeHtml } from '../utils/html.js';

export function renderConfirmModal(container, state) {
  const { confirmModal } = state;
  if (!confirmModal?.open) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div
      class="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-zinc-950/50 animate-fade-in"
      data-action="confirm-modal-backdrop"
    >
      <div
        class="w-full max-w-sm rounded-t-xl sm:rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] shadow-lg overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div class="p-5 flex items-start gap-3.5">
          <div class="w-9 h-9 rounded-md bg-rose-600/10 border border-rose-500/25 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400 flex items-center justify-center shrink-0">
            <i data-lucide="alert-triangle" class="w-4.5 h-4.5"></i>
          </div>
          <div class="min-w-0">
            <h3 id="confirm-modal-title" class="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              ${escapeHtml(confirmModal.title)}
            </h3>
            <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              ${escapeHtml(confirmModal.message)}
            </p>
          </div>
        </div>

        <div class="px-5 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 flex items-center justify-end gap-2">
          <button
            type="button"
            data-action="close-confirm-modal"
            class="px-3.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            data-action="confirm-modal-proceed"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium bg-rose-600 text-white hover:bg-rose-700 transition-colors active:scale-[0.98]"
          >
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
            ${escapeHtml(confirmModal.confirmLabel || 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  `;
}
