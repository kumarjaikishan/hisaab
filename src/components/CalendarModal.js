import { CALENDAR_COLORS } from '../state/store.js';
import { escapeHtml } from '../utils/html.js';

export function renderCalendarModal(container, state) {
  const { modal, calendars } = state;
  if (!modal.open) {
    container.innerHTML = '';
    return;
  }

  const isEdit = modal.mode === 'edit';
  const target = isEdit ? calendars.find((c) => c.id === modal.calendarId) : null;

  const nameVal = target ? target.name : '';
  const descVal = target ? target.description : '';
  const yesVal = target ? target.yesLabel : 'Yes';
  const noVal = target ? target.noLabel : 'No';
  const colorVal = target ? target.color : 'blue';
  const canDelete = isEdit && calendars.length > 1;

  const colorOptionsHtml = CALENDAR_COLORS.map((c) => {
    const selected = c.id === colorVal;
    return `
      <label class="cursor-pointer">
        <input type="radio" name="color" value="${c.id}" class="sr-only peer" ${selected ? 'checked' : ''} />
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 peer-checked:border-zinc-900 dark:peer-checked:border-zinc-100 peer-checked:bg-zinc-100 dark:peer-checked:bg-zinc-800">
          <span class="w-2.5 h-2.5 rounded-sm ${c.dot}"></span>
          ${c.label}
        </span>
      </label>
    `;
  }).join('');

  container.innerHTML = `
    <div
      class="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-zinc-950/50 animate-fade-in"
      data-action="modal-backdrop"
    >
      <div
        class="w-full max-w-md rounded-t-xl sm:rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0e] shadow-lg overflow-hidden max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div class="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h3 id="modal-title" class="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            ${isEdit ? 'Edit Calendar' : 'Create New Calendar'}
          </h3>
          <button
            type="button"
            data-action="close-modal"
            class="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form id="calendar-form" data-mode="${modal.mode}" data-id="${escapeHtml(modal.calendarId || '')}" class="p-5 space-y-4">
          <div>
            <label for="cal-name" class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Calendar Name
            </label>
            <input
              id="cal-name"
              name="name"
              type="text"
              required
              maxlength="40"
              value="${escapeHtml(nameVal)}"
              placeholder="e.g. Milk Delivery, Daily Work, Gym, Reading"
              class="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>

          <div>
            <label for="cal-desc" class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Description <span class="text-zinc-400 font-normal">(optional)</span>
            </label>
            <input
              id="cal-desc"
              name="description"
              type="text"
              maxlength="80"
              value="${escapeHtml(descVal)}"
              placeholder="e.g. Track whether morning milk was delivered"
              class="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="cal-yes" class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Positive Label
              </label>
              <input
                id="cal-yes"
                name="yesLabel"
                type="text"
                maxlength="14"
                value="${escapeHtml(yesVal)}"
                placeholder="Yes"
                class="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
              />
            </div>
            <div>
              <label for="cal-no" class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Negative Label
              </label>
              <input
                id="cal-no"
                name="noLabel"
                type="text"
                maxlength="14"
                value="${escapeHtml(noVal)}"
                placeholder="No"
                class="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
              />
            </div>
          </div>

          <div>
            <span class="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Tag Color
            </span>
            <div class="flex flex-wrap gap-1.5">
              ${colorOptionsHtml}
            </div>
          </div>

          <div class="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
            ${
              canDelete
                ? `<button
                     type="button"
                     data-action="delete-calendar"
                     data-id="${escapeHtml(target.id)}"
                     class="px-3 py-1.5 rounded-md text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                   >
                     Delete Calendar
                   </button>`
                : '<span></span>'
            }

            <div class="flex items-center gap-2">
              <button
                type="button"
                data-action="close-modal"
                class="px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-4 py-1.5 rounded-md text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors active:scale-[0.98]"
              >
                ${isEdit ? 'Save Changes' : 'Create Calendar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `;

  // Focus the name input automatically
  const nameInput = container.querySelector('#cal-name');
  if (nameInput) {
    nameInput.focus();
    nameInput.setSelectionRange(nameInput.value.length, nameInput.value.length);
  }
}
