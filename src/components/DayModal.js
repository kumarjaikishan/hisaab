import { formatReadableDate, getTodayParts } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderDayModal(container, state) {
  const { dayModal, activeCalendar } = state;
  if (!dayModal?.open || !dayModal.iso || !activeCalendar) {
    container.innerHTML = '';
    return;
  }

  const iso = dayModal.iso;
  const today = getTodayParts();
  const isToday = iso === today.iso;
  const status = activeCalendar.entries?.[iso] || null;
  const yesLabel = activeCalendar.yesLabel || 'Yes';
  const noLabel = activeCalendar.noLabel || 'No';

  const currentStatusBadge =
    status === 'yes'
      ? `<span class="neu-badge-yes inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold">
           <i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.75]"></i>
           ${escapeHtml(yesLabel)}
         </span>`
      : status === 'no'
        ? `<span class="neu-badge-no inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold">
             <i data-lucide="x" class="w-3.5 h-3.5 stroke-[2.75]"></i>
             ${escapeHtml(noLabel)}
           </span>`
        : `<span class="neu-inset-xs inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold neu-text-muted">
             <i data-lucide="circle-dashed" class="w-3.5 h-3.5"></i>
             Not marked
           </span>`;

  container.innerHTML = `
    <div
      class="neu-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      data-action="day-modal-backdrop"
    >
      <div
        class="neu-modal animate-pop-up w-full max-w-sm rounded-t-3xl sm:rounded-3xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-modal-title"
      >
        <!-- Header -->
        <div class="px-6 py-4 neu-divider-b flex items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-semibold uppercase tracking-wider neu-text-muted">
                ${escapeHtml(activeCalendar.name)}
              </span>
              ${
                isToday
                  ? `<span class="neu-brand-mark px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider">Today</span>`
                  : ''
              }
            </div>
            <h3 id="day-modal-title" class="text-base font-semibold tracking-tight neu-text-primary mt-1.5 tabular-nums">
              ${escapeHtml(formatReadableDate(iso))}
            </h3>
          </div>

          <button
            type="button"
            data-action="close-day-modal"
            aria-label="Close modal"
            class="neu-btn p-1.5 rounded-xl neu-text-secondary"
          >
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Body: Tactile 3D Yes / No Choice Cards -->
        <div class="p-6 space-y-5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium neu-text-secondary">
              Select status for this date:
            </span>
            ${currentStatusBadge}
          </div>

          <div class="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              data-action="modal-mark-day"
              data-iso="${iso}"
              data-status="yes"
              class="flex flex-col items-center justify-center gap-2.5 p-4 rounded-2xl text-center ${
                status === 'yes' ? 'neu-choice-yes-active' : 'neu-choice-yes'
              }"
            >
              <span class="w-12 h-12 rounded-2xl flex items-center justify-center ${
                status === 'yes'
                  ? 'bg-white/20 text-white shadow-inner'
                  : 'neu-inset-yes neu-text-yes'
              }">
                <i data-lucide="check" class="w-6 h-6 stroke-[2.75]"></i>
              </span>
              <div>
                <div class="text-sm font-semibold tracking-tight">${escapeHtml(yesLabel)}</div>
                <div class="text-[11px] ${
                  status === 'yes' ? 'text-emerald-50/90' : 'neu-text-muted'
                }">
                  Happened
                </div>
              </div>
            </button>

            <button
              type="button"
              data-action="modal-mark-day"
              data-iso="${iso}"
              data-status="no"
              class="flex flex-col items-center justify-center gap-2.5 p-4 rounded-2xl text-center ${
                status === 'no' ? 'neu-choice-no-active' : 'neu-choice-no'
              }"
            >
              <span class="w-12 h-12 rounded-2xl flex items-center justify-center ${
                status === 'no'
                  ? 'bg-white/20 text-white shadow-inner'
                  : 'neu-inset-no neu-text-no'
              }">
                <i data-lucide="x" class="w-6 h-6 stroke-[2.75]"></i>
              </span>
              <div>
                <div class="text-sm font-semibold tracking-tight">${escapeHtml(noLabel)}</div>
                <div class="text-[11px] ${
                  status === 'no' ? 'text-rose-50/90' : 'neu-text-muted'
                }">
                  Missed
                </div>
              </div>
            </button>
          </div>

          <!-- Unmarked / Clear Option -->
          <button
            type="button"
            data-action="modal-clear-day"
            data-iso="${iso}"
            class="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl ${
              status === null ? 'neu-btn-primary' : 'neu-btn neu-text-secondary'
            }"
          >
            <span class="inline-flex items-center gap-2.5">
              <i data-lucide="circle-dashed" class="w-4 h-4"></i>
              <span class="text-xs font-semibold tracking-tight">Unmarked / Clear</span>
            </span>
            <span class="text-[11px] ${
              status === null ? 'opacity-80' : 'neu-text-muted'
            }">
              Remove status
            </span>
          </button>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 neu-divider-t flex items-center justify-end gap-2">
          <button
            type="button"
            data-action="close-day-modal"
            class="neu-btn w-full sm:w-auto px-5 py-2 rounded-xl text-xs font-semibold neu-text-secondary"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  `;
}
