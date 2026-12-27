import { ACCENT_THEMES } from '../state/store.js';
import { formatMonthYear } from '../utils/date.js';
import { escapeHtml } from '../utils/html.js';

export function renderSettingsModal(container, state) {
  const { settingsModal, accent, activeCalendar, viewYear, viewMonthIndex } = state;
  if (!settingsModal?.open) {
    container.innerHTML = '';
    return;
  }

  const activeAccent = accent || 'slate';
  const activeLabel = ACCENT_THEMES.find((a) => a.id === activeAccent)?.label || 'Slate';
  const monthLabel = formatMonthYear(viewYear, viewMonthIndex);
  const hasActive = Boolean(activeCalendar);

  const renderSwatch = (a) => {
    const isActive = a.id === activeAccent;
    return `
      <button
        type="button"
        data-action="set-accent"
        data-accent="${a.id}"
        aria-pressed="${isActive}"
        class="neu-accent-swatch ${isActive ? 'neu-accent-swatch-active' : ''} flex items-center gap-2 px-2.5 py-2 rounded-xl text-[11px] font-semibold"
      >
        <span class="w-4 h-4 rounded-full shrink-0 neu-gem" style="background: ${a.swatch}"></span>
        <span class="truncate">${escapeHtml(a.label)}</span>
      </button>
    `;
  };

  const gradientSwatchesHtml = ACCENT_THEMES.filter((a) => a.kind === 'gradient')
    .map(renderSwatch)
    .join('');
  const solidSwatchesHtml = ACCENT_THEMES.filter((a) => a.kind === 'solid')
    .map(renderSwatch)
    .join('');

  container.innerHTML = `
    <div
      class="neu-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 animate-fade-in"
      data-action="settings-modal-backdrop"
    >
      <div
        class="neu-modal animate-pop-up w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[90vh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        <div class="shrink-0 px-6 py-4 neu-divider-b flex items-center justify-between">
          <div>
            <h3 id="settings-modal-title" class="text-sm font-semibold tracking-tight neu-text-primary">
              Settings
            </h3>
            <p class="text-[11px] neu-text-muted mt-0.5">
              Appearance, colors &amp; data backup
            </p>
          </div>
          <button
            type="button"
            data-action="close-settings-modal"
            aria-label="Close settings"
            class="neu-btn p-1.5 rounded-xl neu-text-secondary"
          >
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
          <!-- Accent Theme Picker -->
          <div class="neu-inset-sm rounded-2xl p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i data-lucide="palette" class="w-4 h-4 neu-text-secondary"></i>
                <span class="text-xs font-semibold neu-text-primary">Accent Color</span>
              </div>
              <span class="text-[11px] font-medium neu-text-muted capitalize">${escapeHtml(activeLabel)}</span>
            </div>

            <div class="space-y-2">
              <div class="text-[10px] font-semibold uppercase tracking-wider neu-text-muted">Gradients &amp; Royal</div>
              <div class="grid grid-cols-3 gap-2">
                ${gradientSwatchesHtml}
              </div>
            </div>

            <div class="space-y-2">
              <div class="text-[10px] font-semibold uppercase tracking-wider neu-text-muted">Classic Solids</div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                ${solidSwatchesHtml}
              </div>
            </div>
          </div>

          <!-- Backup & Data (Import / Export JSON / CSV) -->
          <div class="neu-inset-sm rounded-2xl p-4 space-y-3">
            <div>
              <div class="flex items-center gap-2">
                <i data-lucide="database" class="w-4 h-4 neu-text-secondary"></i>
                <span class="text-xs font-semibold neu-text-primary">Backup &amp; Data</span>
              </div>
              <p class="text-[11px] neu-text-muted mt-1 leading-relaxed">
                Save or restore all tasks as JSON, or export a monthly CSV sheet for billing &amp; attendance.
              </p>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                data-action="import-data"
                class="neu-btn px-3 py-2 rounded-xl text-xs font-semibold neu-text-primary inline-flex items-center justify-center gap-1.5"
              >
                <i data-lucide="upload" class="w-3.5 h-3.5"></i>
                Import JSON
              </button>
              <button
                type="button"
                data-action="export-data"
                class="neu-btn px-3 py-2 rounded-xl text-xs font-semibold neu-text-primary inline-flex items-center justify-center gap-1.5"
              >
                <i data-lucide="download" class="w-3.5 h-3.5"></i>
                Export JSON
              </button>
            </div>
            ${
              hasActive
                ? `<button
                     type="button"
                     data-action="export-csv"
                     class="neu-btn w-full px-3 py-2 rounded-xl text-xs font-semibold neu-text-primary inline-flex items-center justify-center gap-1.5"
                   >
                     <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i>
                     Export CSV (${escapeHtml(monthLabel)})
                   </button>`
                : ''
            }
          </div>

          ${
            hasActive
              ? `<!-- Month Maintenance -->
                 <div class="neu-inset-sm rounded-2xl p-4 flex items-center justify-between gap-3">
                   <div class="min-w-0">
                     <div class="text-xs font-semibold neu-text-primary truncate">
                       Clear ${escapeHtml(monthLabel)}
                     </div>
                     <p class="text-[11px] neu-text-muted truncate mt-0.5">
                       Unmark all dates for "${escapeHtml(activeCalendar.name)}"
                     </p>
                   </div>
                   <button
                     type="button"
                     data-action="clear-month"
                     class="neu-btn-danger shrink-0 px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                   >
                     <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
                     Clear
                   </button>
                 </div>`
              : ''
          }
        </div>

        <div class="shrink-0 px-6 py-4 neu-divider-t flex items-center justify-end">
          <button
            type="button"
            data-action="close-settings-modal"
            class="neu-btn px-5 py-2 rounded-xl text-xs font-semibold neu-text-primary"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  `;
}
