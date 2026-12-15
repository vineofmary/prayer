import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadApp } from './helpers/loadApp.js';

describe('Servants Corner Overlap Fix, Prayer Night Kidan ZeSerk, Manual Vespers Ordering & Pre-Liturgy Kidan Controls', () => {
  let app;
  let learning;

  beforeAll(async () => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    for (const file of ['prayers.js', 'kidase.js', 'servants.js', 'typical_psalms.js']) {
      const filePath = path.resolve(process.cwd(), 'app/src/main/assets/js', file);
      const raw = fs.readFileSync(filePath, 'utf8');
      new Function(
        'window',
        raw +
          '\nif (typeof prayers !== "undefined") { window.prayers = prayers; globalThis.prayers = prayers; }' +
          '\nif (typeof kidaseData !== "undefined") { window.kidaseData = kidaseData; globalThis.kidaseData = kidaseData; }' +
          '\nif (typeof servantsPrayers !== "undefined") { window.servantsPrayers = servantsPrayers; globalThis.servantsPrayers = servantsPrayers; }' +
          '\nif (typeof TYPICAL_PSALMS !== "undefined") { window.TYPICAL_PSALMS = TYPICAL_PSALMS; globalThis.TYPICAL_PSALMS = TYPICAL_PSALMS; }'
      )(window);
    }

    app = loadApp();

    const lexiconPath = path.resolve(process.cwd(), 'app/src/main/assets/js/geez_lexicon.js');
    new Function('window', 'document', fs.readFileSync(lexiconPath, 'utf8'))(window, document);

    const learningPath = path.resolve(process.cwd(), 'app/src/main/assets/js/learning_service.js');
    new Function('window', 'document', fs.readFileSync(learningPath, 'utf8'))(window, document);
    learning = window.MountOfMercyLearning;

    // Load local Ge'ez Psalms JSON so bibleData.loaded === true without hitting the network
    const prevFetch = window.fetch;
    const geezPsalmsPath = path.resolve(process.cwd(), 'app/src/main/assets/bible/ግእዝ_Psalms_1-151_with_Songs_of_the_Prophets.json');
    const geezPsalmsText = fs.readFileSync(geezPsalmsPath, 'utf8');
    window.fetch = async (url) => {
      if (String(url).includes('Psalms_1-151')) {
        return { ok: true, status: 200, json: async () => JSON.parse(geezPsalmsText) };
      }
      return { ok: false, status: 404, json: async () => null };
    };
    globalThis.fetch = window.fetch;
    await app.loadBibleData();
    window.fetch = prevFetch;
    globalThis.fetch = prevFetch;
  });

  it('opens Prayers for Servants from the Home tile without Home overlapping it, clears stale servant DOM on exit, and navigates back cleanly', () => {
    learning.openHomeHub();
    expect(learning.isLearningMode).toBe(true);
    expect(document.body.classList.contains('learning-mode-active')).toBe(true);

    const servantsTile = document.querySelector('#learning-view [data-hub-tile="servants"]');
    expect(servantsTile).not.toBeNull();
    servantsTile.click();

    // Home Hub must cleanly exit so #learning-view does NOT cover #prayer-display
    expect(learning.isLearningMode).toBe(false);
    expect(document.body.classList.contains('learning-mode-active')).toBe(false);
    expect(document.getElementById('learning-view').classList.contains('hidden')).toBe(true);
    expect(document.body.classList.contains('servants-corner-active')).toBe(true);

    const pDisplay = document.getElementById('prayer-display');
    expect(pDisplay.classList.contains('hidden')).toBe(false);
    expect(pDisplay.dataset.servantsRendered).toBe('true');
    const servantsHeader = document.getElementById('servants-header');
    expect(servantsHeader).not.toBeNull();
    expect(servantsHeader.textContent).toContain('Prayers for Servants | ጸሎታት ለአግብርት');
    expect(pDisplay.querySelectorAll('.prayer-card')).toHaveLength(window.servantsPrayers.length);
    expect(pDisplay.textContent).toContain('A prayer of the spiritual servant');

    // Clicking Back arrow returns directly to Home Hub, removes #servants-header, and clears stale servant cards
    document.getElementById('servants-back-btn').click();
    expect(document.getElementById('servants-header')).toBeNull();
    expect(document.body.classList.contains('servants-corner-active')).toBe(false);
    expect(pDisplay.dataset.servantsRendered).toBeUndefined();
    expect(pDisplay.children.length).toBe(0);
    expect(learning.isLearningMode).toBe(true);
    expect(learning.getState().viewMode).toBe('home');

    // Re-opening Servants Corner and switching primary tab to Pray also cleans up cleanly
    app.openServantsCorner();
    expect(document.getElementById('servants-header')).not.toBeNull();
    app.switchPrimaryTab('pray');
    expect(document.getElementById('servants-header')).toBeNull();
    expect(document.body.classList.contains('servants-corner-active')).toBe(false);
  });

  it('defaults Prayer Night Kidan ZeSerk checkbox to unchecked, places Kidan ZeSerk right after the last Psalm & before Closing Prayer when checked, and places manual Vespers after Psalms', () => {
    // 1. Open Prayer Night modal -> Kidan ZeSerk checkbox exists and is UNCHECKED by default
    learning.openHomeHub();
    document.querySelector('#learning-view [data-hub-tile="prayer_night"]').click();
    const pickerModal = document.getElementById('home-psalm-picker-modal');
    expect(pickerModal).not.toBeNull();
    const kidanToggle = pickerModal.querySelector('#home-prayer-night-kidan-toggle');
    expect(kidanToggle).not.toBeNull();
    expect(kidanToggle.checked).toBe(false);

    // Launch Prayer Night with checkbox UNCHECKED -> NO Kidan section rendered
    pickerModal.querySelector('#home-psalm-custom-input').value = '118, 135';
    pickerModal.querySelector('#home-psalm-start-btn').click();
    app._renderPrayersSync();
    let headings = Array.from(document.querySelectorAll('#prayer-display .section-title')).map(el => el.textContent);
    expect(headings.some(h => /Kidan.*Prayer of the Covenant/i.test(h))).toBe(false);

    // 2. Open Prayer Night modal again, check Kidan ZeSerk -> Kidan appears strictly AFTER Psalm 135 & BEFORE Closing Prayer, with NO Prayer of the Gospel
    learning.openHomeHub();
    document.querySelector('#learning-view [data-hub-tile="prayer_night"]').click();
    const kidanToggle2 = pickerModal.querySelector('#home-prayer-night-kidan-toggle');
    expect(kidanToggle2.checked).toBe(false);
    kidanToggle2.checked = true;
    pickerModal.querySelector('#home-psalm-custom-input').value = '118, 135';
    pickerModal.querySelector('#home-psalm-start-btn').click();
    app._renderPrayersSync();

    headings = Array.from(document.querySelectorAll('#prayer-display .section-title')).map(el => el.textContent);
    const psalmsIdx = headings.findIndex(h => h.includes('Psalms & Songs of the Prophets'));
    const lastPsalmIdx = headings.findIndex(h => h.includes('Psalm 135'));
    const kidanIdx = headings.findIndex(h => /Kidan.*Prayer of the Covenant/i.test(h));
    const closingIdx = headings.findIndex(h => h.includes('Closing Prayer') || h.includes('ሰአሊ ለነ ማርያም'));
    expect(psalmsIdx).toBeGreaterThanOrEqual(0);
    expect(lastPsalmIdx).toBeGreaterThan(psalmsIdx);
    expect(kidanIdx).toBeGreaterThan(lastPsalmIdx);
    expect(closingIdx).toBeGreaterThan(kidanIdx);
    expect(headings.some(h => /Prayer of the Gospel/i.test(h))).toBe(false);

    // Prayer Night Kidan defaults to Evening (ZeSerk) ONLY (no Midnight / Morning parts)
    const pnKidanCards = Array.from(document.querySelectorAll('#prayer-display .prayer-card[data-kidan-context="prayer_night"]'));
    expect(pnKidanCards.length).toBeGreaterThan(0);
    const pnParts = new Set(pnKidanCards.map(c => c.dataset.kidanPart));
    expect(pnParts.has('afternoon')).toBe(true);
    expect(pnParts.has('midnight')).toBe(false);
    expect(pnParts.has('morning')).toBe(false);

    // 3. Manual Vespers toggled ON alongside Psalms renders Vespers AFTER Psalms & its Closing Prayer
    const vespersCheckbox = document.getElementById('show-vespers');
    expect(vespersCheckbox).not.toBeNull();
    app.applyHomePreset('yaredawi_psalter', { psalms: [1, 2], prophetSongs: [] });
    vespersCheckbox.checked = true;
    vespersCheckbox.dispatchEvent(new Event('change'));
    app._renderPrayersSync();
    const manualHeadings = Array.from(document.querySelectorAll('#prayer-display .section-title')).map(el => el.textContent);
    const psIdx = manualHeadings.findIndex(h => h.includes('Psalms & Songs of the Prophets'));
    const clIdx = manualHeadings.findIndex(h => h.includes('Closing Prayer') || h.includes('ሰአሊ ለነ ማርያም'));
    const vespIdx = manualHeadings.findIndex(h => h.includes('Vespers') || h.includes('Sunset Prayer') || h.includes('ጸሎተ ሠርክ'));
    expect(psIdx).toBeGreaterThanOrEqual(0);
    expect(clIdx).toBeGreaterThan(psIdx);
    expect(vespIdx).toBeGreaterThan(clIdx);

    vespersCheckbox.checked = false;
    vespersCheckbox.dispatchEvent(new Event('change'));
  });

  it('provides independent Matins & Vespers Kidan scope/quiet controls, keeps Order of the Liturgy untouched, and supports 1-tap Skip to People & Kidan quick-jump popover in Slides Mode', () => {
    localStorage.removeItem('preLiturgyKidanPrefs');
    app.updatePreLiturgyKidanPref('matins', { scope: 'all', showQuiet: true });
    app.updatePreLiturgyKidanPref('vespers', { scope: 'afternoon', showQuiet: true });

    // Start from a clean Pray profile with ONLY Vespers + Matins + Order of the Liturgy (fast & lean!)
    app.applyHomePreset('daily_prayer');
    const dailyToggle = document.getElementById('show-daily-prayer-toggle');
    if (dailyToggle && dailyToggle.checked) {
      dailyToggle.checked = false;
      dailyToggle.dispatchEvent(new Event('change'));
    }
    const vespersToggle = document.getElementById('show-vespers');
    const matinsToggle = document.getElementById('show-matins');
    const kidaseToggle = document.getElementById('kidase-mode-toggle');
    vespersToggle.checked = true;
    vespersToggle.dispatchEvent(new Event('change'));
    matinsToggle.checked = true;
    matinsToggle.dispatchEvent(new Event('change'));
    if (kidaseToggle && !kidaseToggle.checked) {
      kidaseToggle.checked = true;
      kidaseToggle.dispatchEvent(new Event('change'));
    }
    app._renderPrayersSync();

    // 1. Order of the Liturgy cards do NOT carry data-kidan-context (Order of the Liturgy Kidan filtering stays 100% untouched)
    const orderCardsWithoutContext = Array.from(document.querySelectorAll('#prayer-display .prayer-card:not([data-kidan-context])'));
    expect(orderCardsWithoutContext.length).toBeGreaterThan(20);

    // Turn Order of the Liturgy off for the rapid interactive Kidan clicks below so Happy-DOM stays super fast
    if (kidaseToggle && kidaseToggle.checked) {
      kidaseToggle.checked = false;
      kidaseToggle.dispatchEvent(new Event('change'));
      app._renderPrayersSync();
    }

    // 2. Matins defaults: All 3 Kidans + Quiet Prayers Shown
    const matinsCards = Array.from(document.querySelectorAll('#prayer-display .prayer-card[data-kidan-context="matins"]'));
    const matinsParts = new Set(matinsCards.map(c => c.dataset.kidanPart));
    expect(matinsParts.has('midnight')).toBe(true);
    expect(matinsParts.has('morning')).toBe(true);
    expect(matinsParts.has('afternoon')).toBe(true);
    expect(matinsCards.some(c => c.dataset.kidanQuiet === 'true')).toBe(true);

    // 3. Vespers defaults: Evening (ZeSerk) ONLY + Quiet Prayers Shown
    const vespersCards = Array.from(document.querySelectorAll('#prayer-display .prayer-card[data-kidan-context="vespers"]'));
    const vespersParts = new Set(vespersCards.map(c => c.dataset.kidanPart));
    expect(vespersParts.has('afternoon')).toBe(true);
    expect(vespersParts.has('midnight')).toBe(false);
    expect(vespersParts.has('morning')).toBe(false);
    expect(vespersCards.some(c => c.dataset.kidanQuiet === 'true')).toBe(true);

    // 4. Inline header controls exist independently for Matins and Vespers
    const matinsQuietBtn = document.querySelector('.kidan-quiet-toggle-btn[data-kidan-context="matins"]');
    const vespersQuietBtn = document.querySelector('.kidan-quiet-toggle-btn[data-kidan-context="vespers"]');
    expect(matinsQuietBtn).not.toBeNull();
    expect(vespersQuietBtn).not.toBeNull();
    expect(matinsQuietBtn.textContent).toBe('Quiet: Shown');
    expect(vespersQuietBtn.textContent).toBe('Quiet: Shown');

    // Hiding quiet prayers in Matins hides ONLY Matins quiet prayers; Vespers stays Quiet: Shown!
    matinsQuietBtn.click();
    const matinsAfterHide = Array.from(document.querySelectorAll('#prayer-display .prayer-card[data-kidan-context="matins"]'));
    const vespersAfterMatinsHide = Array.from(document.querySelectorAll('#prayer-display .prayer-card[data-kidan-context="vespers"]'));
    expect(matinsAfterHide.some(c => c.dataset.kidanQuiet === 'true')).toBe(false);
    expect(vespersAfterMatinsHide.some(c => c.dataset.kidanQuiet === 'true')).toBe(true);
    expect(document.querySelector('.kidan-quiet-toggle-btn[data-kidan-context="matins"]').textContent).toBe('Quiet: Hidden');
    expect(document.querySelector('.kidan-quiet-toggle-btn[data-kidan-context="vespers"]').textContent).toBe('Quiet: Shown');

    // Restore Matins quiet prayers & disable dynamic font sizing loop for instant Happy-DOM slide checks
    document.querySelector('.kidan-quiet-toggle-btn[data-kidan-context="matins"]').click();
    const dynToggle = document.getElementById('dynamic-font-sizing');
    if (dynToggle && dynToggle.checked) {
      dynToggle.checked = false;
      dynToggle.dispatchEvent(new Event('change'));
    }

    // 5. Switch to Slides Mode via the real #presentation-mode-toggle-header pill
    const slidesToggleBtn = document.getElementById('presentation-mode-toggle-header');
    expect(slidesToggleBtn).not.toBeNull();
    slidesToggleBtn.click();
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);

    // Quiet Matins card has single-row .kidan-skip-refrain-btn inside .prayer-footer pointing to next audible refrain
    const firstQuietMatinsCard = document.querySelector('#prayer-display .prayer-card[data-kidan-context="matins"][data-kidan-quiet="true"]');
    expect(firstQuietMatinsCard).not.toBeNull();
    const skipBtn = firstQuietMatinsCard.querySelector('.prayer-footer .kidan-skip-refrain-btn');
    expect(skipBtn).not.toBeNull();
    const targetUid = skipBtn.dataset.jumpKidanUid;
    expect(targetUid).toBeTruthy();

    // Clicking ⏭ People jumps directly to that exact audible refrain slide!
    skipBtn.click();
    const activeSlide = document.querySelector('#prayer-display .active-slide');
    expect(activeSlide).not.toBeNull();
    expect(activeSlide.dataset.kidanUid).toBe(targetUid);
    expect(activeSlide.dataset.kidanQuiet).toBe('false');

    // Clicking Kidan ▾ lazily builds and opens .kidan-quick-popover with Quiet toggle, 4 Show Parts pills, and 5 Jump Directly To buttons
    const menuBtn = firstQuietMatinsCard.querySelector('.prayer-footer .kidan-quick-menu-btn');
    expect(menuBtn).not.toBeNull();
    expect(firstQuietMatinsCard.querySelector('.prayer-footer .kidan-quick-popover')).toBeNull();
    menuBtn.click();
    const popover = firstQuietMatinsCard.querySelector('.prayer-footer .kidan-quick-popover');
    expect(popover).not.toBeNull();
    expect(popover.classList.contains('open')).toBe(true);
    expect(popover.querySelectorAll('[data-kidan-pop-scope]')).toHaveLength(4);
    expect(popover.querySelectorAll('[data-kidan-pop-jump]')).toHaveLength(5);

    // Clicking "Evening (ZeSerk)" in Jump Directly To jumps straight to data-kidan-part="afternoon"
    popover.querySelector('[data-kidan-pop-jump="afternoon"]').click();
    const afterJumpSlide = document.querySelector('#prayer-display .active-slide');
    expect(afterJumpSlide).not.toBeNull();
    expect(afterJumpSlide.dataset.kidanContext).toBe('matins');
    expect(afterJumpSlide.dataset.kidanPart).toBe('afternoon');

    // Restore scroll mode cleanly
    slidesToggleBtn.click();
    expect(document.body.classList.contains('presentation-mode-slides')).toBe(false);
  });
});
