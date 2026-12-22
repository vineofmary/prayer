import { describe, it, expect, beforeAll } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

describe('State Serialization & Unicode URL Encoding', () => {
  let app;

  beforeAll(() => {
    app = loadApp();
  });

  describe('toBase64 & fromBase64 (Unicode Safe)', () => {
    it('round-trips ASCII strings cleanly', () => {
      const ascii = 'The Mount of Mercy - Liturgical Prayer Service';
      const encoded = app.toBase64(ascii);
      expect(encoded).toBeTruthy();
      expect(app.fromBase64(encoded)).toBe(ascii);
    });

    it('round-trips Ge\'ez and Amharic Unicode script without mojibake', () => {
      const ethiopic = 'በስመ አብ ወወልድ ወመንፈስ ቅዱስ አሐዱ አምላክ አሜን።';
      const encoded = app.toBase64(ethiopic);
      expect(encoded).toBeTruthy();
      expect(app.fromBase64(encoded)).toBe(ethiopic);
    });

    it('round-trips Tigrinya text accurately', () => {
      const tigrinya = 'ቅዳሴ ጎይታናን መድሓኒናን ኢየሱስ ክርስቶስ';
      const encoded = app.toBase64(tigrinya);
      expect(app.fromBase64(encoded)).toBe(tigrinya);
    });

    it('round-trips complex JSON objects as state payload', () => {
      const stateObj = {
        v: '2',
        k: true,
        skd: 'Sunday',
        selectedPsalms: [1, 23, 50, 118, 150],
        bgn: 'ገብረ መስቀል',
        bn: 'ወለተ ማርያም',
      };
      const jsonStr = JSON.stringify(stateObj);
      const encoded = app.toBase64(jsonStr);
      const decodedJson = JSON.parse(app.fromBase64(encoded));
      expect(decodedJson).toEqual(stateObj);
    });
  });

  describe('slugifyTitle', () => {
    it('returns official short slugs for known liturgical sections', () => {
      expect(app.slugifyTitle('Daily Prayer | ዘዘወትር ጸሎት')).toBe('dp');
      expect(app.slugifyTitle('Order of the Liturgy | ሥርዐተ ቅዳሴ')).toBe('ok');
      expect(app.slugifyTitle('Anaphora of the Apostles | አኰቴተ ቍርባን ዘሐዋርያት')).toBe('aa');
      expect(app.slugifyTitle('Anaphora of Our Lord Jesus Christ | ቅዳሴ እግዚእ')).toBe('al');
      expect(app.slugifyTitle('Anaphora of Our Lady Mary | አኰቴተ ቍርባን ዘእግዝእትነ ማርያም')).toBe('am');
      expect(app.slugifyTitle('Anaphora of the 300 | ቅዳሴ ሠለስቱ ምእት')).toBe('300');
      expect(app.slugifyTitle('Anaphora of St. Athanasius | ቅዳሴ አትናቴዎስ')).toBe('ath');
      expect(app.slugifyTitle('Anaphora of St. Basil | ቅዳሴ ባስልዮስ')).toBe('bl');
      expect(app.slugifyTitle('Anaphora of St. Gregory of Nyssa | ቅዳሴ ጎርጎርዮስ ዘኑሲስ')).toBe('g1');
      expect(app.slugifyTitle('Anaphora of St. Epiphanius | ቅዳሴ ኤጲፋንዮስ')).toBe('ep');
      expect(app.slugifyTitle('Anaphora of St. John Chrysostom | ቅዳሴ ዮሐንስ አፈ ወርቅ')).toBe('ch');
      expect(app.slugifyTitle('Anaphora of St. Cyril | ቅዳሴ ቄርሎስ')).toBe('cy');
      expect(app.slugifyTitle('Anaphora of St. Jacob of Serug | ቅዳሴ ያዕቆብ ዘሥሩግ')).toBe('aj');
      expect(app.slugifyTitle('Anaphora of St. Dioscorus | ቅዳሴ ዲዮስቆሮስ')).toBe('di');
      expect(app.slugifyTitle('Anaphora of St. Gregory of Neocaesarea | ቅዳሴ ጎርጎርዮስ ካልዕ')).toBe('g2');
      expect(app.slugifyTitle('Sunday | ዘእሁድ')).toBe('d_sun');
    });

    it('handles dynamic titles by slugifying the primary language section', () => {
      expect(app.slugifyTitle('Vespers Prayer | ጸሎተ ሠርክ')).toBe('vesperspraye');
      expect(app.slugifyTitle('')).toBe('');
      expect(app.slugifyTitle(null)).toBe('');
    });

    it('produces distinct non-colliding slugs for parent::child composite keys', () => {
      const matinsParent = '<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ';
      const matinsGospel = '<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ Prayer of the Gospel | ጸሎተ ወንጌል';
      const matinsKidan = '<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ <i>Kidan</i> — Prayer of the Covenant | ጸሎተ ኪዳን';
      expect(app.slugifyTitle(matinsParent)).not.toBe(app.slugifyTitle(matinsGospel));
      expect(app.slugifyTitle(matinsParent)).not.toBe(app.slugifyTitle(matinsKidan));
      expect(app.slugifyTitle(matinsGospel)).not.toBe(app.slugifyTitle(matinsKidan));

      const kidaseParent = '<i>Ḳidasé</i> — Liturgy | ቅዳሴ';
      const kidaseOrder = '<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Order of the Liturgy | ሥርዓተ ቅዳሴ';
      const kidaseApostles = '<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of the Apostles | ቅዳሴ ሐዋርያት';
      expect(app.slugifyTitle(kidaseParent)).not.toBe(app.slugifyTitle(kidaseOrder));
      expect(app.slugifyTitle(kidaseParent)).not.toBe(app.slugifyTitle(kidaseApostles));
      expect(app.slugifyTitle(kidaseOrder)).not.toBe(app.slugifyTitle(kidaseApostles));
    });
  });

  describe('Pray & Liturgy Tab Default Profiles & Re-click Reset Behavior', () => {
    it('collapses all top-level and nested sections by default on the Liturgy tab', () => {
      const litProfile = app.getLiturgyTabDefaultProfile();
      expect(litProfile.areAllSectionsCollapsed).toBe(true);
      expect(litProfile.selectedProphetSongs).toHaveLength(15);
      expect(litProfile.selectedProphetSongs[0]).toBe('firstSongOfMoses');
      const cs = litProfile.collapsedSections;

      // All top-level and nested sections collapsed by default
      expect(cs['Daily Prayer | ዘዘወትር ጸሎት']).toBe(true);
      expect(cs['<i>Vespers</i> — Evening Prayer | ጸሎተ ሠርክ']).toBe(true);
      expect(cs['Songs of the Prophets | መኃልየ ነቢያት']).toBe(true);
      expect(cs["<i>Se'atat</i> Readings | ምንባባተ ሰዓታት"]).toBe(true);
      expect(cs['Pre-Liturgy Psalms | መዝሙር ዘዳዊት ዘቅድመ ቅዳሴ']).toBe(true);

      expect(cs['<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ']).toBe(true);
      expect(cs['<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ Prayer of the Gospel | ጸሎተ ወንጌል']).toBe(true);
      expect(cs['<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ <i>Kidan</i> — Prayer of the Covenant | ጸሎተ ኪዳን']).toBe(true);

      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Order of the Liturgy | ሥርዓተ ቅዳሴ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of the Apostles | ቅዳሴ ሐዋርያት']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of Our Lord Jesus Christ | ቅዳሴ እግዚእ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of Mary | ቅዳሴ ማርያም']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of the 300 | ቅዳሴ ሠለስቱ ምእት']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Athanasius | ቅዳሴ አትናቴዎስ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Basil | ቅዳሴ ባስልዮስ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Gregory of Nyssa | ቅዳሴ ጎርጎርዮስ ዘኑሲስ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Epiphanius | ቅዳሴ ኤጲፋንዮስ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. John Chrysostom | ቅዳሴ ዮሐንስ አፈ ወርቅ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Cyril | ቅዳሴ ቄርሎስ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Jacob of Serug | ቅዳሴ ያዕቆብ ዘሥሩግ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Dioscorus | ቅዳሴ ዲዮስቆሮስ']).toBe(true);
      expect(cs['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Anaphora of St. Gregory of Neocaesarea | ቅዳሴ ጎርጎርዮስ ካልዕ']).toBe(true);
    });

    it('preserves Pray tab collapsed state when switching from Liturgy to Pray and when re-clicking Pray or Liturgy', () => {
      // 1. Apply Pray tab default profile
      const prayDefault = app.getPrayTabDefaultProfile();
      app.applyTabProfile(prayDefault);
      let snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.areAllSectionsCollapsed).toBe(true);
      expect(snap.isKidaseModeActive).toBe(false);
      expect(snap.selectedPsalms).toEqual([50]);
      expect(app.getActivePrayerViewPresetSummary()).toBe('Preset for Prayer: Daily Prayer, Theotokia, Psalter, Readings');

      // 2. Switch to Liturgy tab
      app.switchPrimaryTab('liturgy');
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('liturgy');
      expect(snap.areAllSectionsCollapsed).toBe(true);
      expect(snap.isKidaseModeActive).toBe(true);
      expect(snap.showPrepPsalms).toBe(true);
      expect(snap.showVespers).toBe(true);
      expect(snap.showMatins).toBe(true);
      expect(snap.showSeatatReadings).toBe(true);
      expect(snap.collapsedSections['Daily Prayer | ዘዘወትር ጸሎት']).toBe(true);
      expect(snap.collapsedSections['<i>Vespers</i> — Evening Prayer | ጸሎተ ሠርክ']).toBe(true);
      expect(snap.collapsedSections['<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ']).toBe(true);
      expect(snap.collapsedSections['<i>Ḳidasé</i> — Liturgy | ቅዳሴ']).toBe(true);

      // 3. Switch back to Pray tab -> must remain collapsed (not overwritten by Liturgy DOM)
      app.switchPrimaryTab('pray');
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.areAllSectionsCollapsed).toBe(true);
      expect(snap.isKidaseModeActive).toBe(false);
      expect(snap.selectedPsalms).toEqual([50]);

      // 4. Re-click Pray tab while already on Pray tab -> resets to Pray defaults
      app.switchPrimaryTab('pray');
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe( 'pray');
      expect(snap.areAllSectionsCollapsed).toBe(true);
      expect(snap.collapsedSections).toEqual({});

      // 5. Switch to Liturgy and re-click Liturgy -> resets to Liturgy defaults (all collapsed)
      app.switchPrimaryTab('liturgy');
      app.switchPrimaryTab('liturgy');
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('liturgy');
      expect(snap.areAllSectionsCollapsed).toBe(true);
      expect(snap.collapsedSections['Daily Prayer | ዘዘወትር ጸሎት']).toBe(true);
      expect(snap.collapsedSections['<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ']).toBe(true);
      expect(snap.collapsedSections['<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ Prayer of the Gospel | ጸሎተ ወንጌል']).toBe(true);
      expect(snap.collapsedSections['<i>Ḳidasé</i> — Liturgy | ቅዳሴ']).toBe(true);
      expect(snap.collapsedSections['<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Order of the Liturgy | ሥርዓተ ቅዳሴ']).toBe(true);
    });

    it('renders exact DOM collapse states on Pray & Liturgy tabs and resets cleanly when re-clicking active tabs', async () => {
      const fs = await import('fs');
      const path = await import('path');
      for (const file of ['prayers.js', 'songs.js', 'kidase.js', 'eotc_lectionary.js']) {
        const filePath = path.resolve(process.cwd(), 'app/src/main/assets/js', file);
        const raw = fs.readFileSync(filePath, 'utf8');
        new Function('window', raw + '\nif (typeof prayers !== "undefined") window.prayers = prayers; if (typeof prophetSongs !== "undefined") window.prophetSongs = prophetSongs; if (typeof songs !== "undefined") window.songs = songs; if (typeof SEATAT_LECTIONARY_DATA !== "undefined") window.SEATAT_LECTIONARY_DATA = SEATAT_LECTIONARY_DATA; if (typeof kidaseData !== "undefined") window.kidaseData = kidaseData; if (typeof getEotcLectionaryEntry !== "undefined") window.getEotcLectionaryEntry = getEotcLectionaryEntry; if (typeof getEotcFeastInfo !== "undefined") window.getEotcFeastInfo = getEotcFeastInfo;')(window);
      }

      await app.loadSettings();

      // 1. Verify initial Pray tab DOM
      app.switchPrimaryTab('pray');
      app._renderPrayersSync();
      const prayerDisplay = document.getElementById('prayer-display');
      let prayHeaders = Array.from(prayerDisplay.querySelectorAll('.section-title.collapsible'));
      expect(prayHeaders.length).toBeGreaterThan(0);
      expect(prayHeaders.every(h => h.classList.contains('collapsed'))).toBe(true);

      // Verify static preset summary is removed from #prayer-display and shown as floating 5s toast with countdown bar
      expect(prayerDisplay.querySelector('.prayer-view-preset-summary')).toBeNull();
      const presetToast = document.getElementById('preset-toast-popup');
      expect(presetToast).toBeTruthy();
      expect(presetToast.classList.contains('show')).toBe(true);
      expect(presetToast.querySelector('.preset-toast-text')?.textContent).toBe('Preset for Prayer: Daily Prayer, Theotokia, Psalter, Readings');
      expect(presetToast.querySelector('.preset-toast-progress-bar')).toBeTruthy();
      // Clicking toast dismisses it cleanly
      presetToast.click();
      expect(presetToast.classList.contains('show')).toBe(false);

      // Verify Pray tab top-level sections are simplified & default-collapsed:
      // Daily Prayer, Theotokia (collapsible!), Psalms & Songs of the Prophets (collapsible!), Daily Scripture Readings
      const visiblePrayTopHeaders = Array.from(prayerDisplay.querySelectorAll('.section-title'))
        .filter(h => h.style.display !== 'none')
        .map(h => h.dataset.stateKey);
      expect(visiblePrayTopHeaders).toEqual([
        'Daily Prayer | ዘዘወትር ጸሎት',
        '<i>Theotokia</i> — The Praises of the Mother of God',
        'Psalms & Songs of the Prophets',
        'Daily Scripture Readings'
      ]);

      // Verify Daily Prayer first-card preview class, sneak-peek card, and "Continue Praying" button exist on Pray tab
      const firstDailyCard = prayerDisplay.querySelector('.prayer-card[data-daily-preview-role="first"]');
      const sneakPeekCard = prayerDisplay.querySelector('.daily-prayer-sneak-peek-card');
      const expandPreviewBtn = prayerDisplay.querySelector('.expand-daily-prayer-preview-btn');
      expect(firstDailyCard).toBeTruthy();
      expect(firstDailyCard.classList.contains('daily-prayer-preview-first-card')).toBe(true);
      expect(firstDailyCard.querySelector('.prayer-label')?.textContent).toContain('Daily Prayer | ዘዘወትር ጸሎት - I Seal My Face...');
      expect(sneakPeekCard).toBeTruthy();
      expect(expandPreviewBtn).toBeTruthy();
      expect(expandPreviewBtn.textContent).toBe('Continue Praying');

      // 2. Expand Daily Prayer via Continue Praying button -> first card footer label becomes visible (preview class removed)
      expandPreviewBtn.click();
      expect(prayHeaders[0].classList.contains('collapsed')).toBe(false);
      expect(firstDailyCard.classList.contains('daily-prayer-preview-first-card')).toBe(false);
      expect(expandPreviewBtn.style.display).toBe('none');

      // Collapse Daily Prayer back -> preview class & Continue Praying button return
      prayHeaders[0].click();
      expect(prayHeaders[0].classList.contains('collapsed')).toBe(true);
      expect(firstDailyCard.classList.contains('daily-prayer-preview-first-card')).toBe(true);
      expect(expandPreviewBtn.style.display).toBe('');

      // Expand Theotokia parent group -> child sections appear; collapse back -> child sections hide
      const theotokiaHdr = prayerDisplay.querySelector(`.section-title[data-state-key="${CSS.escape('<i>Theotokia</i> — The Praises of the Mother of God')}"]`);
      const praiseOfMaryChild = prayerDisplay.querySelector(`.section-title[data-state-key="${CSS.escape('<i>Theotokia</i> — The Praises of the Mother of God::→ Prayer of Saint Ephraim: The Praises of Mary | ውዳሴ ማርያም')}"]`);
      expect(theotokiaHdr?.classList.contains('collapsible')).toBe(true);
      expect(theotokiaHdr?.classList.contains('collapsed')).toBe(true);
      expect(praiseOfMaryChild?.style.display).toBe('none');
      theotokiaHdr.click();
      expect(praiseOfMaryChild?.style.display).toBe('');
      theotokiaHdr.click();
      expect(praiseOfMaryChild?.style.display).toBe('none');

      // Expand All -> preview class removed; Collapse All -> preview class restored
      app.setupEventListeners();
      const expandAllBtn = document.getElementById('expand-collapse-all-button');
      if (expandAllBtn) {
        expandAllBtn.click();
        expect(firstDailyCard.classList.contains('daily-prayer-preview-first-card')).toBe(false);
        expandAllBtn.click();
        expect(firstDailyCard.classList.contains('daily-prayer-preview-first-card')).toBe(true);
      }

      // Expand Daily Prayer and Theotokia on Pray tab, then re-click Pray tab
      prayHeaders[0].click();
      expect(prayHeaders[0].classList.contains('collapsed')).toBe(false);
      expect(firstDailyCard.classList.contains('daily-prayer-preview-first-card')).toBe(false);
      theotokiaHdr.click();
      expect(theotokiaHdr.classList.contains('collapsed')).toBe(false);

      // Re-click Pray tab -> all collapsible headers return to collapsed, preview restored, and toast pops again
      app.switchPrimaryTab('pray');
      app._renderPrayersSync();
      prayHeaders = Array.from(prayerDisplay.querySelectorAll('.section-title.collapsible'));
      expect(prayHeaders.every(h => h.classList.contains('collapsed'))).toBe(true);
      expect(prayerDisplay.querySelector('.prayer-card[data-daily-preview-role="first"]')?.classList.contains('daily-prayer-preview-first-card')).toBe(true);

      // 3. Switch to Liturgy tab -> ONLY 3 visible top-level sections: Before Liturgy, Matins, Kidase!
      app.switchPrimaryTab('liturgy');
      app._renderPrayersSync();
      const getHeader = (stateKey) => prayerDisplay.querySelector(`.section-title[data-state-key="${CSS.escape(stateKey)}"]`);

      const litToast = document.getElementById('preset-toast-popup');
      expect(litToast?.classList.contains('show')).toBe(true);
      expect(litToast?.querySelector('.preset-toast-text')?.textContent).toContain('Preset for Liturgy:');

      const visibleLiturgyTopHeaders = Array.from(prayerDisplay.querySelectorAll('.section-title'))
        .filter(h => h.style.display !== 'none')
        .map(h => h.dataset.stateKey);
      expect(visibleLiturgyTopHeaders).toEqual([
        'Before Liturgy | ዘቅድመ ቅዳሴ',
        '<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ',
        '<i>Ḳidasé</i> — Liturgy | ቅዳሴ'
      ]);

      const beforeLiturgyHdr = getHeader('Before Liturgy | ዘቅድመ ቅዳሴ');
      const dailyHdr = getHeader('Before Liturgy | ዘቅድመ ቅዳሴ::Daily Prayer | ዘዘወትር ጸሎት');
      const vespersHdr = getHeader('Before Liturgy | ዘቅድመ ቅዳሴ::<i>Vespers</i> — Evening Prayer | ጸሎተ ሠርክ');
      const vespersGospelHdr = getHeader('Before Liturgy | ዘቅድመ ቅዳሴ::<i>Vespers</i> — Evening Prayer | ጸሎተ ሠርክ::→ Prayer of the Gospel | ጸሎተ ወንጌል');
      const prophetsHdr = getHeader('Before Liturgy | ዘቅድመ ቅዳሴ::Songs of the Prophets | መኃልየ ነቢያት');
      const seatatHdr = getHeader("Before Liturgy | ዘቅድመ ቅዳሴ::<i>Se'atat</i> Readings | ምንባባተ ሰዓታት");
      const matinsHdr = getHeader('<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ');
      const matinsGospelHdr = getHeader('<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ Prayer of the Gospel | ጸሎተ ወንጌል');
      const matinsKidanHdr = getHeader('<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ <i>Kidan</i> — Prayer of the Covenant | ጸሎተ ኪዳን');
      const kidaseHdr = getHeader('<i>Ḳidasé</i> — Liturgy | ቅዳሴ');
      const kidaseOrderHdr = getHeader('<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Order of the Liturgy | ሥርዓተ ቅዳሴ');
      const kidaseAnaphoraHdr = Array.from(prayerDisplay.querySelectorAll('.section-title[data-state-key^="<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ "]'))
        .find(el => (el.dataset.stateKey || '').includes('Anaphora'));

      expect(beforeLiturgyHdr?.classList.contains('collapsed')).toBe(true);
      expect(dailyHdr?.classList.contains('collapsed')).toBe(true);
      expect(dailyHdr?.style.display).toBe('none');
      expect(vespersHdr?.classList.contains('collapsed')).toBe(true);
      expect(vespersHdr?.style.display).toBe('none');
      expect(vespersGospelHdr?.style.display).toBe('none');
      expect(prophetsHdr?.classList.contains('collapsed')).toBe(true);
      expect(prophetsHdr?.style.display).toBe('none');
      expect(seatatHdr?.classList.contains('collapsed')).toBe(true);
      expect(seatatHdr?.style.display).toBe('none');

      // Expanding "Before Liturgy" reveals level-1 children (with zero duplicates!) while keeping level-2 children hidden until opened!
      beforeLiturgyHdr.click();
      const visibleAfterBeforeExpand = Array.from(prayerDisplay.querySelectorAll('.section-title'))
        .filter(h => h.style.display !== 'none')
        .map(h => h.dataset.stateKey);
      expect(visibleAfterBeforeExpand).toEqual([
        'Before Liturgy | ዘቅድመ ቅዳሴ',
        'Before Liturgy | ዘቅድመ ቅዳሴ::Daily Prayer | ዘዘወትር ጸሎት',
        'Before Liturgy | ዘቅድመ ቅዳሴ::Songs of the Prophets | መኃልየ ነቢያት',
        'Before Liturgy | ዘቅድመ ቅዳሴ::<i>Vespers</i> — Evening Prayer | ጸሎተ ሠርክ',
        "Before Liturgy | ዘቅድመ ቅዳሴ::<i>Se'atat</i> Readings | ምንባባተ ሰዓታት",
        '<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ',
        '<i>Ḳidasé</i> — Liturgy | ቅዳሴ'
      ]);
      expect(vespersGospelHdr?.style.display).toBe('none');
      // Expanding Vespers reveals Prayer of the Gospel (level-2), then collapsing Before Liturgy hides both!
      vespersHdr.click();
      expect(vespersGospelHdr?.style.display).toBe('');
      beforeLiturgyHdr.click();
      expect(vespersHdr?.style.display).toBe('none');
      expect(vespersGospelHdr?.style.display).toBe('none');

      // Verify Holy Trinity icon is hidden when Daily Prayer is collapsed on Liturgy tab
      const trinityIcon = prayerDisplay.querySelector('.holy-trinity-icon');
      expect(trinityIcon).toBeTruthy();
      expect(trinityIcon.style.display).toBe('none');

      // Simulate inline lectionary pickers being created & refreshed (as happens when Bible data finishes loading)
      const inlinePicker = document.createElement('div');
      inlinePicker.classList.add('card-inline-lectionary-picker');
      prayerDisplay.appendChild(inlinePicker);
      app.createLectionaryPicker(inlinePicker, 'morningPsalm', ['Psalms']);
      app.refreshLectionaryPickers();
      app._renderPrayersSync();

      // Before Liturgy & Daily Prayer MUST remain collapsed/hidden after inline lectionary picker sync
      expect(getHeader('Before Liturgy | ዘቅድመ ቅዳሴ')?.classList.contains('collapsed')).toBe(true);
      expect(getHeader('Before Liturgy | ዘቅድመ ቅዳሴ::Daily Prayer | ዘዘወትር ጸሎት')?.classList.contains('collapsed')).toBe(true);
      expect(prayerDisplay.querySelector('.holy-trinity-icon')?.style.display).toBe('none');

      // Matins & Kidase and their sub-sections are all collapsed and hidden under collapsed parents
      expect(matinsHdr?.classList.contains('collapsed')).toBe(true);
      expect(matinsGospelHdr?.classList.contains('collapsed')).toBe(true);
      expect(matinsGospelHdr?.style.display).toBe('none');
      expect(matinsKidanHdr?.classList.contains('collapsed')).toBe(true);
      expect(matinsKidanHdr?.style.display).toBe('none');

      expect(kidaseHdr?.classList.contains('collapsed')).toBe(true);
      expect(kidaseOrderHdr?.classList.contains('collapsed')).toBe(true);
      expect(kidaseOrderHdr?.style.display).toBe('none');
      expect(kidaseAnaphoraHdr?.classList.contains('collapsed')).toBe(true);
      expect(kidaseAnaphoraHdr?.style.display).toBe('none');

      // 4. Modify Liturgy collapse states (expand Before Liturgy and Matins), then re-click Liturgy tab
      const currentBeforeHdr = getHeader('Before Liturgy | ዘቅድመ ቅዳሴ');
      const currentMatinsHdr = getHeader('<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ');
      currentBeforeHdr.click();
      currentMatinsHdr.click();
      expect(currentBeforeHdr.classList.contains('collapsed')).toBe(false);
      expect(currentMatinsHdr.classList.contains('collapsed')).toBe(false);

      // Re-click Liturgy tab -> resets to exact default Liturgy view (all sections collapsed)
      app.switchPrimaryTab('liturgy');
      app._renderPrayersSync();
      expect(getHeader('Before Liturgy | ዘቅድመ ቅዳሴ')?.classList.contains('collapsed')).toBe(true);
      expect(prayerDisplay.querySelector('.holy-trinity-icon')?.style.display).toBe('none');
      expect(getHeader('<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ')?.classList.contains('collapsed')).toBe(true);
      expect(getHeader('<i>Matins</i> — Morning Prayer | ጸሎተ ነግህ::→ Prayer of the Gospel | ጸሎተ ወንጌል')?.classList.contains('collapsed')).toBe(true);
      expect(getHeader('<i>Ḳidasé</i> — Liturgy | ቅዳሴ')?.classList.contains('collapsed')).toBe(true);
      expect(getHeader('<i>Ḳidasé</i> — Liturgy | ቅዳሴ::→ Order of the Liturgy | ሥርዓተ ቅዳሴ')?.classList.contains('collapsed')).toBe(true);
    }, 60000);

    it('defers card-inline lectionary dropdown updates until the Go button is clicked and stays on the reading slide in Slides Mode', () => {
      // Use a focused Liturgy profile (Order of the Liturgy only) for fast DOM rendering in Happy-DOM
      app.applyTabProfile({
        ...app.getLiturgyTabDefaultProfile(),
        showDailyPrayer: false,
        showGateOfLight: false,
        showYewediswaMelaekt: false,
        showVespers: false,
        showMatins: false,
        showPrepPsalms: false,
        showSeatatReadings: false,
        showAnaphora: false,
        showSupplications: false,
        selectedPsalms: [],
        selectedProphetSongs: [],
        isKidaseModeActive: true
      });
      app._renderPrayersSync();
      const prayerDisplay = document.getElementById('prayer-display');

      // Find the Pauline Epistle opening slide and the card right before it
      let allSlides = Array.from(prayerDisplay.querySelectorAll('.prayer-card, .section-title.collapsible'));
      let paulineCard = prayerDisplay.querySelector('.prayer-card[data-reading-type="pauline"]');
      expect(paulineCard).toBeTruthy();
      const paulineSlideIdx = allSlides.indexOf(paulineCard);
      expect(paulineSlideIdx).toBeGreaterThan(0);

      // Enter slides mode from the card right before Pauline Epistle
      const prevCard = allSlides[paulineSlideIdx - 1];
      app.togglePresentationMode({
        signature: prevCard.dataset.prayerSignature,
        cardId: prevCard.dataset.cardId,
        prayerIndex: prevCard.dataset.prayerIndex
      });
      expect(app.getActiveLectionaryReadingsSnapshot().presentationMode).toBe('slides');

      // Advance one slide to the Pauline reading slide
      app.nextSlide();
      allSlides = Array.from(prayerDisplay.querySelectorAll('.prayer-card, .section-title.collapsible'));
      paulineCard = prayerDisplay.querySelector('.prayer-card[data-reading-type="pauline"]');
      const activePaulineIdx = allSlides.indexOf(paulineCard);
      expect(app.getActiveLectionaryReadingsSnapshot().currentSlideIndex).toBe(activePaulineIdx);

      const inlinePicker = paulineCard.querySelector('.card-inline-lectionary-picker');
      expect(inlinePicker).toBeTruthy();
      const goBtn = inlinePicker.querySelector('.lectionary-go-btn');
      expect(goBtn).toBeTruthy();
      expect(goBtn.classList.contains('has-pending-changes')).toBe(false);

      const initialRef = app.getActiveLectionaryReadingsSnapshot().kidaseLectionaryRefs.pauline;
      const selects = inlinePicker.querySelectorAll('.lectionary-picker-single-row select');
      expect(selects.length).toBe(4); // Book, Ch, Start, End
      const [bookSel, chSel, startSel, endSel] = selects;

      // Change Book to Galatians -> should NOT re-render or jump slides yet
      bookSel.value = 'Galatians';
      bookSel.dispatchEvent(new Event('change'));
      expect(app.getActiveLectionaryReadingsSnapshot().kidaseLectionaryRefs.pauline).toBe(initialRef);
      expect(app.getActiveLectionaryReadingsSnapshot().currentSlideIndex).toBe(activePaulineIdx);
      expect(goBtn.classList.contains('has-pending-changes')).toBe(true);
      // DOM card was NOT wiped/replaced while user is still configuring dropdowns
      expect(prayerDisplay.contains(paulineCard)).toBe(true);

      // Change Chapter to 2, Start to 1, End to 5 -> still deferred
      chSel.value = '2';
      chSel.dispatchEvent(new Event('change'));
      startSel.value = '1';
      startSel.dispatchEvent(new Event('change'));
      endSel.value = '5';
      endSel.dispatchEvent(new Event('change'));
      expect(app.getActiveLectionaryReadingsSnapshot().kidaseLectionaryRefs.pauline).toBe(initialRef);
      expect(app.getActiveLectionaryReadingsSnapshot().currentSlideIndex).toBe(activePaulineIdx);

      // Now click the Go button -> commits ref, re-renders, and jumps directly to the updated Pauline slide
      goBtn.click();
      app._renderPrayersSync();

      const afterSnap = app.getActiveLectionaryReadingsSnapshot();
      expect(afterSnap.kidaseLectionaryRefs.pauline).toBe('Galatians 2:1-5');

      allSlides = Array.from(prayerDisplay.querySelectorAll('.prayer-card, .section-title.collapsible'));
      const updatedPaulineCard = prayerDisplay.querySelector('.prayer-card[data-reading-type="pauline"]');
      expect(updatedPaulineCard).toBeTruthy();
      const updatedPaulineIdx = allSlides.indexOf(updatedPaulineCard);
      expect(afterSnap.currentSlideIndex).toBe(updatedPaulineIdx);

      // Exit slides mode to restore clean state
      app.togglePresentationMode();
    }, 30000);

    it('defaults Scroll Mode to minimal borderless cards with vertical dividers and toggles card borders cleanly', async () => {
      localStorage.clear();
      await app.loadSettings();
      app.setupEventListeners();

      const borderToggle = document.getElementById('scroll-card-borders-toggle');
      const borderLabel = document.getElementById('scroll-card-borders-label');
      expect(borderToggle).toBeTruthy();
      expect(borderLabel).toBeTruthy();

      // Default Scroll Mode state: showScrollCardBorders = false, no .scroll-card-borders body class
      expect(app.getDisplayOptions().presentationMode).toBe('scroll');
      expect(app.getDisplayOptions().showScrollCardBorders).toBe(false);
      expect(borderToggle.checked).toBe(false);
      expect(borderLabel.style.display).toBe('block');
      expect(document.body.classList.contains('scroll-card-borders')).toBe(false);

      // Toggle ON rectangular card borders in Scroll Mode
      borderToggle.checked = true;
      borderToggle.dispatchEvent(new Event('change'));
      expect(app.getDisplayOptions().showScrollCardBorders).toBe(true);
      expect(document.body.classList.contains('scroll-card-borders')).toBe(true);

      // Existing users whose saved displayOptions lack showScrollCardBorders default to false
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('displayOptions', JSON.stringify({ presentationMode: 'scroll' }));
      await app.loadSettings();
      expect(app.getDisplayOptions().showScrollCardBorders).toBe(false);
      expect(document.body.classList.contains('scroll-card-borders')).toBe(false);

      // Verify saved showScrollCardBorders: true is restored on loadSettings()
      localStorage.setItem('displayOptions', JSON.stringify({ showScrollCardBorders: true }));
      await app.loadSettings();
      expect(app.getDisplayOptions().showScrollCardBorders).toBe(true);
      expect(document.getElementById('scroll-card-borders-toggle').checked).toBe(true);
      expect(document.body.classList.contains('scroll-card-borders')).toBe(true);

      // Slides Mode hides the Scroll Mode card borders setting label
      app.setDisplayOptions({ presentationMode: 'slides' });
      app.applyTheme();
      expect(borderLabel.style.display).toBe('none');

      // Restoring Scroll Mode shows the label again; toggling back OFF restores minimal default
      app.setDisplayOptions({ presentationMode: 'scroll' });
      app.applyTheme();
      expect(borderLabel.style.display).toBe('block');
      borderToggle.checked = false;
      borderToggle.dispatchEvent(new Event('change'));
      expect(app.getDisplayOptions().showScrollCardBorders).toBe(false);
      expect(document.body.classList.contains('scroll-card-borders')).toBe(false);

      // Prayer Card Footer Line toggle: defaults to true (visible), toggling OFF adds .hide-prayer-footer-divider
      const footerLineToggle = document.getElementById('prayer-footer-divider-toggle');
      expect(footerLineToggle).toBeTruthy();
      expect(app.getDisplayOptions().showPrayerFooterDivider).toBe(true);
      expect(footerLineToggle.checked).toBe(true);
      expect(document.body.classList.contains('hide-prayer-footer-divider')).toBe(false);

      footerLineToggle.checked = false;
      footerLineToggle.dispatchEvent(new Event('change'));
      expect(app.getDisplayOptions().showPrayerFooterDivider).toBe(false);
      expect(document.body.classList.contains('hide-prayer-footer-divider')).toBe(true);

      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('displayOptions', JSON.stringify({ showPrayerFooterDivider: false }));
      await app.loadSettings();
      expect(app.getDisplayOptions().showPrayerFooterDivider).toBe(false);
      expect(footerLineToggle.checked).toBe(false);
      expect(document.body.classList.contains('hide-prayer-footer-divider')).toBe(true);

      footerLineToggle.checked = true;
      footerLineToggle.dispatchEvent(new Event('change'));
      expect(app.getDisplayOptions().showPrayerFooterDivider).toBe(true);
      expect(document.body.classList.contains('hide-prayer-footer-divider')).toBe(false);
    }, 30000);

    it('supports Ethiopia and Eritrea theme presets in Light & Dark modes with persistence and Android/Web parity', async () => {
      const fs = await import('fs');
      const path = await import('path');

      localStorage.clear();
      await app.loadSettings();
      app.setupEventListeners();

      const paletteSel = document.getElementById('palette-selector');
      const themeBtn = document.getElementById('theme-toggle');
      expect(paletteSel).toBeTruthy();
      expect(themeBtn).toBeTruthy();

      const optionMap = Object.fromEntries(Array.from(paletteSel.options).map(o => [o.value, o.textContent.trim()]));
      expect(optionMap.ethiopia).toBe('Ethiopia');
      expect(optionMap.eritrea).toBe('Eritrea');

      // Verify React LeftSidebar.tsx keeps exact option parity
      const reactSidebarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/LeftSidebar.tsx'), 'utf8');
      expect(reactSidebarSrc).toContain('<option value="ethiopia">Ethiopia</option>');
      expect(reactSidebarSrc).toContain('<option value="eritrea">Eritrea</option>');

      // Verify live Ethiopia Dark & Light switching via #palette-selector & #theme-toggle
      paletteSel.value = 'ethiopia';
      paletteSel.dispatchEvent(new Event('change'));
      expect(document.body.classList.contains('theme-ethiopia-dark')).toBe(true);

      themeBtn.click();
      expect(document.body.classList.contains('theme-ethiopia-light')).toBe(true);

      // Verify Ethiopia restores cleanly from saved localStorage theme
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('theme', JSON.stringify({ palette: 'ethiopia', mode: 'light' }));
      await app.loadSettings();
      expect(document.body.classList.contains('theme-ethiopia-light')).toBe(true);
      expect(paletteSel.value).toBe('ethiopia');

      // Verify live Eritrea Light & Dark switching via #palette-selector & #theme-toggle
      paletteSel.value = 'eritrea';
      paletteSel.dispatchEvent(new Event('change'));
      expect(document.body.classList.contains('theme-eritrea-light')).toBe(true);

      themeBtn.click();
      expect(document.body.classList.contains('theme-eritrea-dark')).toBe(true);

      // Verify Eritrea restores cleanly from saved localStorage theme
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('theme', JSON.stringify({ palette: 'eritrea', mode: 'dark' }));
      await app.loadSettings();
      expect(document.body.classList.contains('theme-eritrea-dark')).toBe(true);
      expect(paletteSel.value).toBe('eritrea');

      // Verify CSS defines both palettes (Light & Dark), heritage ribbon accents, and dark language-color rules
      const cssSrc = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/css/style.css'), 'utf8');
      for (const selector of [
        'body.theme-ethiopia-light',
        'body.theme-ethiopia-dark',
        'body.theme-eritrea-light',
        'body.theme-eritrea-dark',
        'body.language-colors-greyscale.theme-ethiopia-dark',
        'body.language-colors-greyscale.theme-eritrea-dark',
        'body.language-colors-pastel.theme-ethiopia-dark',
        'body.language-colors-pastel.theme-eritrea-dark',
        'body.language-colors-vibrant.theme-ethiopia-dark',
        'body.language-colors-vibrant.theme-eritrea-dark'
      ]) {
        expect(cssSrc).toContain(selector);
      }
      expect(cssSrc).toContain('--theme-heritage-ribbon:');

      // Restore Traditional Light default
      paletteSel.value = 'traditional';
      paletteSel.dispatchEvent(new Event('change'));
    }, 30000);
  });

  describe('Share Link Freshness, Root-Path Short Links & Service Worker Cache Hardening', () => {
    it('generates clean root /#id= short links even from deep-link subpaths like /teklil and enforces no-cache HTML/SW headers', async () => {
      const fs = await import('fs');
      const path = await import('path');

      // 1. Short links generated while browsing /teklil must always use root /#id=... (never /teklil#id=...)
      window.history.replaceState(null, '', '/teklil');
      const shortUrl = await app.createShortLinkUrl();
      const parsed = new URL(shortUrl);
      expect(parsed.pathname).toBe('/');
      expect(parsed.hash.startsWith('#id=') || parsed.hash.startsWith('#s=')).toBe(true);
      window.history.replaceState(null, '', '/');

      // 2. Cloud Run nginx.conf & Firebase Hosting firebase.json prevent heuristic caching of index.html and service-worker.js
      const nginxConf = fs.readFileSync(path.resolve(process.cwd(), 'deploy/nginx.conf'), 'utf8');
      expect(nginxConf).toContain('location = /service-worker.js');
      expect(nginxConf).toContain('Cache-Control "no-cache, no-store, must-revalidate"');
      expect(nginxConf).toContain('Cache-Control "no-cache, must-revalidate"');

      const firebaseCfg = fs.readFileSync(path.resolve(process.cwd(), 'firebase.json'), 'utf8');
      expect(firebaseCfg).toContain('"/service-worker.js"');
      expect(firebaseCfg).toContain('"no-cache, no-store, must-revalidate"');
      expect(firebaseCfg).toContain('"**/*.html"');

      // 3. Service Worker bypasses HTTP disk cache on HTML navigations & install precache, and script.js auto-refreshes returning tabs on SW upgrade
      const swSrc = fs.readFileSync(path.resolve(process.cwd(), 'public/service-worker.js'), 'utf8');
      expect(swSrc).toContain("fetch(event.request, { cache: 'no-cache' })");
      expect(swSrc).toContain("cache: 'reload'");

      const scriptSrc = fs.readFileSync(path.resolve(process.cwd(), 'public/js/script.js'), 'utf8');
      expect(scriptSrc).toContain("updateViaCache: 'none'");
      expect(scriptSrc).toContain('reg.update()');
      expect(scriptSrc).toContain('!hasShortLinkId');
    });
  });
});
