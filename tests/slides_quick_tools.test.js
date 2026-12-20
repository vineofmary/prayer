import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadApp } from './helpers/loadApp.js';

describe('Slides Mode Quick Tools (Targuma, Anaphora, Miracle of Mary, Section Jump & Drawers)', () => {
  let app;

  beforeAll(() => {
    if (typeof localStorage !== 'undefined') localStorage.clear();

    const prayersCode = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/prayers.js'), 'utf8');
    window.prayers = new Function(`${prayersCode}\nreturn prayers;`)();

    const kidaseCode = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/kidase.js'), 'utf8');
    window.kidaseData = new Function(`${kidaseCode}\nreturn kidaseData;`)();

    const miraclesCode = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/miracles_of_mary.js'), 'utf8');
    window.MIRACLES_OF_MARY = new Function(`${miraclesCode}\nreturn MIRACLES_OF_MARY;`)();

    app = loadApp();
    app.setupEventListeners();

    const targumaCode = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/targuma_service.js'), 'utf8');
    new Function('window', 'document', 'firebase', targumaCode)(window, document, window.firebase);
  });

  beforeEach(() => {
    if (document.body.classList.contains('targuma-mode-active') && window.targumaService) {
      window.targumaService.exitTargumaMode();
    }
    if (document.body.classList.contains('presentation-mode-slides')) {
      app.togglePresentationMode();
    }
    app.applyHomePreset('custom_build', {
      customSelection: {
        showDailyPrayer: true,
        showAnaphora: true,
        selectedAnaphora: 'apostles'
      }
    });
    app._renderPrayersSync();
  });

  it('renders a compact Slides Tools trigger button on prayer cards and opens the floating quick tools menu in Slides Mode', () => {
    // Scroll mode does not bloat cards with Slides-only Tools button
    expect(document.querySelector('#prayer-display .prayer-card .slides-tools-btn')).toBeNull();

    app.togglePresentationMode();
    app._renderPrayersSync();
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);

    const firstToolsBtn = document.querySelector('#prayer-display .prayer-card .slides-tools-btn');
    expect(firstToolsBtn).not.toBeNull();

    firstToolsBtn.click();
    const menu = document.getElementById('slides-quick-tools-menu');
    expect(menu).not.toBeNull();
    expect(menu.classList.contains('open')).toBe(true);
    expect(menu.querySelector('#slides-tools-targuma-btn')).not.toBeNull();
    expect(menu.querySelector('#slides-tools-anaphora-select')).not.toBeNull();
    expect(menu.querySelector('#slides-tools-miracle-pick-btn')).not.toBeNull();
    expect(menu.querySelector('#slides-tools-section-jump')).not.toBeNull();
    expect(menu.querySelector('#slides-tools-settings-btn')).not.toBeNull();
    expect(menu.querySelector('#slides-tools-prayers-btn')).not.toBeNull();

    // Escape closes the quick tools menu first without exiting Slides Mode
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(menu.classList.contains('open')).toBe(false);
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);
  });

  it('switches Anaphora and jumps straight to the new Anaphora directly from Slides Tools', () => {
    app.togglePresentationMode();
    const menu = app.openSlidesQuickToolsMenu();
    const selectEl = menu.querySelector('#slides-tools-anaphora-select');

    selectEl.value = 'mary';
    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    expect(menu.classList.contains('open')).toBe(true);

    const jumpBtn = menu.querySelector('#slides-tools-anaphora-jump-btn');
    jumpBtn.click();

    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);
    expect(document.getElementById('anaphora-selector')?.value).toBe('mary');
    expect(document.querySelector('#prayer-display .prayer-card[data-card-id="St.Mary-1"]')).not.toBeNull();

    // Switching to The 300 jumps to The300-11 (past the 1-10 exhortation insertions)
    app.selectAnaphoraFromSlides('the300', { jumpToStart: true });
    expect(document.getElementById('anaphora-selector')?.value).toBe('the300');
    expect(document.querySelector('#prayer-display .active-slide')?.dataset?.cardId).toBe('The300-11');
  });

  it('opens the Miracle of Mary selector directly over Slides Mode and jumps to Miracle-1 on selection', () => {
    app.togglePresentationMode();
    const menu = app.openSlidesQuickToolsMenu();
    menu.querySelector('#slides-tools-miracle-pick-btn').click();

    const modalEl = document.getElementById('miracle-modal');
    expect(modalEl?.style.display).toBe('block');
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);

    const firstStory = Array.isArray(window.MIRACLES_OF_MARY) ? window.MIRACLES_OF_MARY[0] : null;
    expect(firstStory).not.toBeNull();
    window.selectMiracleById(firstStory.id);

    expect(modalEl?.style.display).toBe('none');
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);
    expect(document.querySelector('#prayer-display .prayer-card[data-card-id="Miracle-1"]')).not.toBeNull();
  });

  it('launches Targuma from Slides Mode and cleanly restores Slides Mode when clicking Targuma Exit', () => {
    app.togglePresentationMode();
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);

    const launched = app.launchTargumaFromSlides();
    expect(launched).toBe(true);
    expect(document.body.classList.contains('targuma-mode-active')).toBe(true);
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(false);

    // Click Targuma's own Exit button -> returns directly back into Slides Mode
    const targumaExitBtn = document.getElementById('targuma-exit-btn');
    expect(targumaExitBtn).not.toBeNull();
    targumaExitBtn.click();

    expect(document.body.classList.contains('targuma-mode-active')).toBe(false);
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);
  });

  it('opens Settings and Prayers drawers over Slides Mode and closes them cleanly with Escape or Done button', () => {
    app.togglePresentationMode();
    const menu = app.openSlidesQuickToolsMenu();
    menu.querySelector('#slides-tools-settings-btn').click();

    expect(document.body.classList.contains('sidebar-left-open')).toBe(true);
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);

    // Escape closes sidebar without exiting Slides Mode
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.body.classList.contains('sidebar-left-open')).toBe(false);
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);

    // Open Prayers drawer and close via Done button
    const menu2 = app.openSlidesQuickToolsMenu();
    menu2.querySelector('#slides-tools-prayers-btn').click();
    expect(document.body.classList.contains('sidebar-right-open')).toBe(true);
    document.getElementById('right-sidebar-slides-close-btn')?.click();
    expect(document.body.classList.contains('sidebar-right-open')).toBe(false);
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);
  });
});
