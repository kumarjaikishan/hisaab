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
  const canDelete = isEdit;

  const colorOptionsHtml = CALENDAR_COLORS.map((c) => {
    const selected = c.id === colorVal;
    return `
      <label class="cursor-pointer">
        <input type="radio" name="color" value="${c.id}" class="sr-only peer" ${selected ? 'checked' : ''} />
        <span class="neu-color-chip inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold">
          <span class="w-2.5 h-2.5 rounded-full neu-gem ${c.dot}"></span>
          ${c.label}
        </span>
      </label>
    `;
  }).join('');

  container.innerHTML = `
    <div
      class="neu-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      data-action="modal-backdrop"
    >
      <div
        class="neu-modal animate-pop-up w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[90vh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div class="shrink-0 px-6 py-4 neu-divider-b flex items-center justify-between">
          <h3 id="modal-title" class="text-sm font-semibold tracking-tight neu-text-primary">
            ${isEdit ? 'Edit Task' : 'Create New Task'}
          </h3>
          <button
            type="button"
            data-action="close-modal"
            aria-label="Close modal"
            class="neu-btn p-1.5 rounded-xl neu-text-secondary"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form id="calendar-form" data-mode="${modal.mode}" data-id="${escapeHtml(modal.calendarId || '')}" class="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div class="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
          <div>
            <label for="cal-name" class="block text-xs font-semibold neu-text-secondary mb-1.5">
              Task Name
            </label>
            <input
              id="cal-name"
              name="name"
              type="text"
              required
              maxlength="40"
              value="${escapeHtml(nameVal)}"
              placeholder="e.g. Milk Delivery, Daily Work, Gym, Reading"
              class="neu-input w-full px-3.5 py-2.5 text-sm rounded-xl"
            />
          </div>

          <div>
            <label for="cal-desc" class="block text-xs font-semibold neu-text-secondary mb-1.5">
              Description <span class="neu-text-muted font-normal">(optional)</span>
            </label>
            <input
              id="cal-desc"
              name="description"
              type="text"
              maxlength="80"
              value="${escapeHtml(descVal)}"
              placeholder="e.g. Track whether morning milk was delivered"
              class="neu-input w-full px-3.5 py-2.5 text-sm rounded-xl"
            />
          </div>

          <div class="grid grid-cols-2 gap-3.5">
            <div>
              <label for="cal-yes" class="block text-xs font-semibold neu-text-secondary mb-1.5">
                Positive Label
              </label>
              <input
                id="cal-yes"
                name="yesLabel"
                type="text"
                maxlength="14"
                value="${escapeHtml(yesVal)}"
                placeholder="Yes"
                class="neu-input w-full px-3.5 py-2.5 text-sm rounded-xl"
              />
            </div>
            <div>
              <label for="cal-no" class="block text-xs font-semibold neu-text-secondary mb-1.5">
                Negative Label
              </label>
              <input
                id="cal-no"
                name="noLabel"
                type="text"
                maxlength="14"
                value="${escapeHtml(noVal)}"
                placeholder="No"
                class="neu-input w-full px-3.5 py-2.5 text-sm rounded-xl"
              />
            </div>
          </div>

          <div>
            <span class="block text-xs font-semibold neu-text-secondary mb-2">
              Tag Color
            </span>
            <div class="flex flex-wrap gap-2">
              ${colorOptionsHtml}
            </div>
          </div>

          </div>

          <div class="shrink-0 px-6 py-4 neu-divider-t flex items-center justify-between gap-2">
            ${
              canDelete
                ? `<button
                     type="button"
                     data-action="delete-calendar"
                     data-id="${escapeHtml(target.id)}"
                     class="neu-btn-danger px-3.5 py-2 rounded-xl text-xs font-semibold"
                   >
                     Delete Task
                   </button>`
                : '<span></span>'
            }

            <div class="flex items-center gap-2.5">
              <button
                type="button"
                data-action="close-modal"
                class="neu-btn px-4 py-2 rounded-xl text-xs font-semibold neu-text-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="neu-btn-primary px-4 py-2 rounded-xl text-xs font-semibold"
              >
                ${isEdit ? 'Save Changes' : 'Create Task'}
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
