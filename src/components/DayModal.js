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
      ? `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-600/20">
           <i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.5]"></i>
           Currently: ${escapeHtml(yesLabel)}
         </span>`
      : status === 'no'
        ? `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-rose-600/10 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 border border-rose-600/20">
             <i data-lucide="x" class="w-3.5 h-3.5 stroke-[2.5]"></i>
             Currently: ${escapeHtml(noLabel)}
           </span>`
        : `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
             <i data-lucide="circle-dashed" class="w-3.5 h-3.5"></i>
             Not marked yet
           </span>`;

  container.innerHTML = `
    <div
      class="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-zinc-950/50 animate-fade-in"
      data-action="day-modal-backdrop"
    >
      <div
        class="w-full max-w-sm rounded-t-xl sm:rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] shadow-lg overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-modal-title"
      >
        <!-- Header -->
        <div class="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                ${escapeHtml(activeCalendar.name)}
              </span>
              ${
                isToday
                  ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">Today</span>`
                  : ''
              }
            </div>
            <h3 id="day-modal-title" class="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mt-1 tabular-nums">
              ${escapeHtml(formatReadableDate(iso))}
            </h3>
          </div>

          <button
            type="button"
            data-action="close-day-modal"
            aria-label="Close modal"
            class="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors"
          >
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Body: Yes / No Choice Cards -->
        <div class="p-5 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs text-zinc-500 dark:text-zinc-400">
              Select status for this date:
            </span>
            ${currentStatusBadge}
          </div>

          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              data-action="modal-mark-day"
              data-iso="${iso}"
              data-status="yes"
              class="group flex flex-col items-center justify-center gap-2 p-4 rounded-lg border text-center transition-all active:scale-[0.98] ${
                status === 'yes'
                  ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-600/20'
                  : 'bg-zinc-50/70 dark:bg-zinc-900/50 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30'
              }"
            >
              <span class="w-11 h-11 rounded-lg flex items-center justify-center border ${
                status === 'yes'
                  ? 'bg-white/20 border-white/30 text-white'
                  : 'bg-emerald-600/10 border-emerald-500/25 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
              }">
                <i data-lucide="check" class="w-6 h-6 stroke-[2.75]"></i>
              </span>
              <div>
                <div class="text-sm font-semibold tracking-tight">${escapeHtml(yesLabel)}</div>
                <div class="text-[11px] ${
                  status === 'yes' ? 'text-emerald-100' : 'text-zinc-500 dark:text-zinc-400'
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
              class="group flex flex-col items-center justify-center gap-2 p-4 rounded-lg border text-center transition-all active:scale-[0.98] ${
                status === 'no'
                  ? 'bg-rose-600 text-white border-rose-600 ring-2 ring-rose-600/20'
                  : 'bg-zinc-50/70 dark:bg-zinc-900/50 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 hover:border-rose-500 hover:bg-rose-50/60 dark:hover:bg-rose-950/30'
              }"
            >
              <span class="w-11 h-11 rounded-lg flex items-center justify-center border ${
                status === 'no'
                  ? 'bg-white/20 border-white/30 text-white'
                  : 'bg-rose-600/10 border-rose-500/25 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
              }">
                <i data-lucide="x" class="w-6 h-6 stroke-[2.75]"></i>
              </span>
              <div>
                <div class="text-sm font-semibold tracking-tight">${escapeHtml(noLabel)}</div>
                <div class="text-[11px] ${
                  status === 'no' ? 'text-rose-100' : 'text-zinc-500 dark:text-zinc-400'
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
            class="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border transition-all active:scale-[0.98] ${
              status === null
                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                : 'bg-zinc-50/70 dark:bg-zinc-900/50 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
            }"
          >
            <span class="inline-flex items-center gap-2.5">
              <i data-lucide="circle-dashed" class="w-4 h-4"></i>
              <span class="text-xs font-semibold tracking-tight">Unmarked / Clear</span>
            </span>
            <span class="text-[11px] ${
              status === null ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400 dark:text-zinc-500'
            }">
              Remove status
            </span>
          </button>
        </div>

        <!-- Footer -->
        <div class="px-5 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 flex items-center justify-end gap-2">
          <button
            type="button"
            data-action="close-day-modal"
            class="w-full sm:w-auto px-4 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  `;
}
