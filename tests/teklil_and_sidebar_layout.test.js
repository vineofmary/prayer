import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadApp } from './helpers/loadApp.js';

const ROOT_DIR = path.resolve(process.cwd());

describe('Teklil Collapsible Sections & Sidebar Chrome-Bar Layout Polish', () => {
  let app;

  beforeAll(() => {
    app = loadApp();
    for (const file of ['prayers.js', 'songs.js', 'kidase.js', 'teklil.js']) {
      const filePath = path.resolve(ROOT_DIR, 'app/src/main/assets/js', file);
      const raw = fs.readFileSync(filePath, 'utf8');
      new Function(
        'window',
        raw +
          '\nif (typeof prayers !== "undefined") window.prayers = prayers;' +
          '\nif (typeof prophetSongs !== "undefined") window.prophetSongs = prophetSongs;' +
          '\nif (typeof songs !== "undefined") window.songs = songs;' +
          '\nif (typeof kidaseData !== "undefined") window.kidaseData = kidaseData;' +
          '\nif (typeof teklilData !== "undefined") window.teklilData = teklilData;'
      )(window);
    }
  });

  beforeEach(() => {
    localStorage.clear();
    document.body.classList.remove(
      'header-is-hidden',
      'bottom-nav-is-hidden',
      'presentation-mode-slides',
      'slides-mode'
    );
    app.setChromeBarsHidden(false);
  });

  describe('1. Standalone Teklil (Crowning / Matrimony) section collapse & expand', () => {
    it('renders standalone Teklil as a collapsible parent group that collapses and expands cleanly (including Exhortation)', async () => {
      // Enable ONLY standalone Teklil (showTeklil: true, showMatins: false)
      localStorage.setItem('showTeklil', 'true');
      localStorage.setItem('showMatins', 'false');
      localStorage.setItem('showDailyPrayer', 'false');
      localStorage.setItem('showVespers', 'false');
      localStorage.setItem('showDailyLectionary', 'false');
      localStorage.setItem('showSeatatReadings', 'false');
      localStorage.setItem('showPrepPsalms', 'false');
      localStorage.setItem('isKidaseModeActive', 'false');
      localStorage.setItem('showAnaphora', 'false');
      localStorage.setItem('selectedWidaseMaryamDay', 'None');
      localStorage.setItem('selectedPsalms', '[]');
      localStorage.setItem('selectedProphetSongs', '[]');
      localStorage.setItem('areAllSectionsCollapsed', 'true');
      localStorage.setItem('collapsedSections', '{}');
      app.loadSettings();
      app.applyDeepLinkStateBeforeRender({
        entry: { state: { showTeklil: true, showMatins: false, showDailyPrayer: false } },
      });

      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');
      const headers = Array.from(prayerDisplay.querySelectorAll('.section-title'));
      const teklilHeader = headers.find((h) => h.textContent.includes('Crowning (Matrimony)'));
      const kidanHeader = headers.find((h) => h.textContent.includes('Prayer of the Covenant'));
      const gospelHeader = headers.find((h) => h.textContent.includes('Prayer of the Gospel'));
      const exhortationHeader = headers.find((h) => h.textContent.includes('Exhortation'));
      const teklilCard1 = prayerDisplay.querySelector('.prayer-card[data-card-id="Teklil-1"]');
      const teklilExhortCard = prayerDisplay.querySelector('.prayer-card[data-card-id="Teklil-76"]');

      expect(teklilHeader).toBeTruthy();
      expect(kidanHeader).toBeTruthy();
      expect(gospelHeader).toBeTruthy();
      expect(exhortationHeader).toBeTruthy();
      expect(teklilCard1).toBeTruthy();
      expect(teklilExhortCard).toBeTruthy();

      // Standalone Teklil MUST be collapsible (never .non-collapsible) and a parent group
      expect(teklilHeader.classList.contains('collapsible')).toBe(true);
      expect(teklilHeader.classList.contains('non-collapsible')).toBe(false);
      expect(teklilHeader.dataset.isParentGroup).toBe('true');
      expect(kidanHeader.classList.contains('collapsible')).toBe(true);
      expect(gospelHeader.classList.contains('collapsible')).toBe(true);
      expect(exhortationHeader.classList.contains('collapsible')).toBe(true);

      // Default collapsed state hides main Teklil cards AND nested Kidan, Gospel, Exhortation headers + cards
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(teklilCard1.style.display).toBe('none');
      expect(kidanHeader.style.display).toBe('none');
      expect(gospelHeader.style.display).toBe('none');
      expect(exhortationHeader.style.display).toBe('none');
      expect(teklilExhortCard.style.display).toBe('none');

      // Clicking Teklil header expands Crowning cards and reveals collapsible nested sub-headers
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(false);
      expect(teklilCard1.style.display).toBe('');
      expect(kidanHeader.style.display).toBe('');
      expect(gospelHeader.style.display).toBe('');
      expect(exhortationHeader.style.display).toBe('');
      // Nested sub-headers start collapsed until explicitly clicked
      expect(kidanHeader.classList.contains('collapsed')).toBe(true);
      expect(gospelHeader.classList.contains('collapsed')).toBe(true);
      expect(exhortationHeader.classList.contains('collapsed')).toBe(true);
      expect(teklilExhortCard.style.display).toBe('none');

      // Clicking Exhortation expands its cards
      exhortationHeader.click();
      expect(exhortationHeader.classList.contains('collapsed')).toBe(false);
      expect(teklilExhortCard.style.display).toBe('');

      // Clicking Teklil header again cleanly re-collapses ALL Teklil cards AND nested sub-headers
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(teklilCard1.style.display).toBe('none');
      expect(kidanHeader.style.display).toBe('none');
      expect(gospelHeader.style.display).toBe('none');
      expect(exhortationHeader.style.display).toBe('none');
      expect(teklilExhortCard.style.display).toBe('none');
    });

    it('auto-expands standalone Teklil when deep-linking directly to /teklil (Teklil-1)', async () => {
      localStorage.setItem('showTeklil', 'true');
      localStorage.setItem('showMatins', 'false');
      localStorage.setItem('areAllSectionsCollapsed', 'true');
      localStorage.setItem('collapsedSections', '{}');
      app.loadSettings();

      const target = app.resolveDeepLinkSlug('teklil');
      expect(target?.cardId).toBe('Teklil-1');
      app.applyDeepLinkStateBeforeRender({ entry: target });
      app._renderPrayersSync();

      const navigated = app.applyDeepLinkNavigation(target);
      expect(navigated).toBe(true);

      const prayerDisplay = document.getElementById('prayer-display');
      const teklilCard1 = prayerDisplay.querySelector('.prayer-card[data-card-id="Teklil-1"]');
      expect(teklilCard1.style.display).toBe('');
    }, 60000);

    it('populates Ephesians intro in Ge\'ez/Amharic/phonetics, excludes 1 Cor 16:22 anathema, substitutes names across phonetics, and respects quiet prayer filter in Exhortation', () => {
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('showTeklil', 'true');
      localStorage.setItem('showMatins', 'false');
      localStorage.setItem('showDailyPrayer', 'false');
      localStorage.setItem('showVespers', 'false');
      localStorage.setItem('showDailyLectionary', 'false');
      localStorage.setItem('showSeatatReadings', 'false');
      localStorage.setItem('showPrepPsalms', 'false');
      localStorage.setItem('isKidaseModeActive', 'false');
      localStorage.setItem('showAnaphora', 'false');
      localStorage.setItem('selectedWidaseMaryamDay', 'None');
      localStorage.setItem('selectedPsalms', '[]');
      localStorage.setItem('selectedProphetSongs', '[]');
      localStorage.setItem('areAllSectionsCollapsed', 'false');
      localStorage.setItem('collapsedSections', '{}');
      localStorage.setItem('bridegroomName', 'Dawit');
      localStorage.setItem('brideName', 'Makeda');
      localStorage.setItem(
        'displayedLanguages',
        JSON.stringify({
          geez_script: true,
          geez_phonetic: true,
          amharic_script: true,
          amharic_phonetic: true,
          english: true,
        })
      );

      // Default: hideQuietPrayers = false -> Inaudible Prayers are filtered out of Exhortation
      localStorage.setItem('hideQuietPrayers', 'false');
      app.loadSettings();
      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');

      // Ephesians intro card has populated Ge'ez, Amharic, and phonetics
      const ephIntro = prayerDisplay.querySelector('.prayer-card[data-card-id="Ephesians-Intro"]');
      expect(ephIntro).toBeTruthy();
      expect(ephIntro.textContent).toContain('ምንባብ እመልእክተ ጳውሎስ');
      expect(ephIntro.textContent).toContain('ከሐዋርያው ከቅዱስ ጳውሎስ');
      expect(ephIntro.textContent).toContain("mnbab 'imel'ikte");

      // Pauline blessing (3-136) includes the 2 Conclusion cards and excludes 1 Corinthians 16:22 anathema
      const paulineCards = Array.from(
        prayerDisplay.querySelectorAll('.prayer-card[data-card-id="3-136"]')
      );
      expect(paulineCards.length).toBe(2);
      const paulineCombined = paulineCards.map((c) => c.textContent).join(' ');
      expect(paulineCombined).toContain('blessing of the Father');
      expect(paulineCombined).not.toContain('anathema');

      // Name placeholders substitute across English, Ge'ez, Amharic, and phonetics (Card 12 has {{BRIDE_NAME}})
      const oathCard12 = prayerDisplay.querySelector('.prayer-card[data-card-id="Teklil-12"]');
      expect(oathCard12).toBeTruthy();
      expect(oathCard12.textContent).toContain('Makeda');
      expect(oathCard12.textContent).not.toContain('{{BRIDE_NAME}}');

      // Exhortation quiet prayers (e.g., 4-6) are hidden when hideQuietPrayers is false
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="4-6"]')).toBeNull();
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="4-23"]')).toBeNull();

      // When hideQuietPrayers = true (Show Inaudible Prayers ON), Exhortation quiet prayers render
      localStorage.setItem('hideQuietPrayers', 'true');
      app.loadSettings();
      app._renderPrayersSync();
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="4-6"]')).toBeTruthy();
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="4-23"]')).toBeTruthy();
    });

    it('defaults Teklil Morning Gospel to Matthew 19:3-9 (not Matthew 9:1-13) and shows Psalm/Gospel settings when showTeklil is active', () => {
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('showTeklil', 'true');
      localStorage.setItem('showMatins', 'false');
      app.loadSettings();

      const psalmsGospelGroup = document.getElementById('morning-psalm-gospel-settings');
      expect(psalmsGospelGroup.style.display).toBe('block');

      // Verify script.js Teklil toggle & deep-link defaults use Matthew 19:3-9, never Matthew 9:1-13
      const scriptSrc = fs.readFileSync(
        path.join(ROOT_DIR, 'app/src/main/assets/js/script.js'),
        'utf8'
      );
      expect(scriptSrc).not.toContain("morningGospel = 'Matthew 9:1-13'");
      expect(scriptSrc).toContain("kidaseLectionaryRefs.morningGospel = 'Matthew 19:3-9'");
    });
  });

  describe('1b. Teklil Dataset Integrity, Authoritative Texts, Phonetics & Asset Sync', () => {
    it('maintains byte-for-byte parity between app/src/main/assets/js and public/js for teklil.js and script.js', () => {
      for (const file of ['teklil.js', 'script.js']) {
        const androidFile = fs.readFileSync(
          path.join(ROOT_DIR, 'app/src/main/assets/js', file),
          'utf8'
        );
        const publicFile = fs.readFileSync(path.join(ROOT_DIR, 'public/js', file), 'utf8');
        expect(androidFile).toBe(publicFile);
      }
    });

    it('contains 113 uniquely keyed Teklil cards including all restored liturgical passages and textual corrections', () => {
      const prayers = window.teklilData?.prayers || [];
      expect(prayers.length).toBe(113);

      const stanzas = prayers.map((p) => p.stanza);
      expect(new Set(stanzas).size).toBe(prayers.length);
      expect(stanzas).not.toContain('2-1');
      expect(stanzas).not.toContain('2-2');

      const byStanza = Object.fromEntries(prayers.map((p) => [p.stanza, p]));

      // Restored authoritative passages
      expect(byStanza['40b']).toBeTruthy();
      expect(byStanza['40b'].geez_script).toContain('ልብሰ ፍሥሓ ወሐሤት');
      for (const id of ['54a', '54b', '54c', '54d']) {
        expect(byStanza[id]).toBeTruthy();
        expect(byStanza[id].english.length).toBeGreaterThan(20);
        expect(byStanza[id].geez_script.length).toBeGreaterThan(20);
      }
      expect(byStanza['90'].english).toContain('stars of heaven');
      expect(byStanza['90'].english).toContain('sand of the sea');
      expect(byStanza['93b']).toBeTruthy();
      expect(byStanza['93b'].english).toContain('Noah');
      expect(byStanza['99b']).toBeTruthy();
      expect(byStanza['99b'].english).toContain('kingdom');

      // Specific user-approved corrections
      expect(byStanza['2'].english).toContain('{{BRIDEGROOM_NAME}}');
      expect(byStanza['2'].english).toContain('{{BRIDE_NAME}}');
      expect(byStanza['71'].geez_script).toContain('ለአዳም ወለሔዋን');
      expect(byStanza['103'].english).toContain('Saint Mark, the Apostle and Evangelist');
      expect(byStanza['106'].english).toContain('People: And with your spirit.');
    });

    it('keeps opening Q&A (1-11, 20) English-only, populates Ge\'ez/Amharic/phonetics on all other cards cleanly, and avoids AI translations', () => {
      const prayers = window.teklilData?.prayers || [];
      const englishOnlyIds = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '20']);
      const strayEthiopicRe = /[\u1200-\u135A\u1369-\u137C]/;

      for (const p of prayers) {
        expect(p.english && p.english.trim().length > 0).toBe(true);

        if (englishOnlyIds.has(p.stanza)) {
          expect(p.geez_script || '').toBe('');
          expect(p.amharic_script || '').toBe('');
          expect(p.geez_phonetic || '').toBe('');
          expect(p.amharic_phonetic || '').toBe('');
        } else {
          expect(p.geez_script && p.geez_script.trim().length > 0).toBe(true);
          expect(p.amharic_script && p.amharic_script.trim().length > 0).toBe(true);
          expect(p.geez_phonetic && p.geez_phonetic.trim().length > 0).toBe(true);
          expect(p.amharic_phonetic && p.amharic_phonetic.trim().length > 0).toBe(true);

          for (const field of ['geez_phonetic', 'amharic_phonetic', 'tigrinya_phonetic']) {
            const val = p[field] || '';
            expect(val).not.toContain('räre');
            expect(strayEthiopicRe.test(val)).toBe(false);
          }
        }

        // Strict No-AI-Translation: only 105-106 carry existing Tigrinya/Spanish
        if (p.stanza !== '105' && p.stanza !== '106') {
          expect(p.tigrinya_script || '').toBe('');
          expect(p.spanish || '').toBe('');
        }
        expect(p.arabic_script || '').toBe('');
        expect(p.french || '').toBe('');
        expect(p.german || '').toBe('');
      }
    });
  });

  describe('2 & 3. Dynamic Chrome-Bar Sync & Sidebar Clearance (Bottom Nav + Hidden Header)', () => {
    it('mirrors header and bottom-nav visibility cleanly onto header, bottom-nav-bar, and document.body', () => {
      const header = document.querySelector('header');
      const bottomNav = document.getElementById('bottom-nav-bar');

      app.setChromeBarsHidden(true);
      expect(header.classList.contains('header-hidden')).toBe(true);
      expect(bottomNav.classList.contains('nav-hidden')).toBe(true);
      expect(document.body.classList.contains('header-is-hidden')).toBe(true);
      expect(document.body.classList.contains('bottom-nav-is-hidden')).toBe(true);

      app.setChromeBarsHidden(false);
      expect(header.classList.contains('header-hidden')).toBe(false);
      expect(bottomNav.classList.contains('nav-hidden')).toBe(false);
      expect(document.body.classList.contains('header-is-hidden')).toBe(false);
      expect(document.body.classList.contains('bottom-nav-is-hidden')).toBe(false);
    });

    it('clears the 60px mobile bottom nav bar when visible, reclaims height when hidden, and removes the top header gap when header hides', () => {
      const androidCss = fs.readFileSync(
        path.join(ROOT_DIR, 'app/src/main/assets/css/style.css'),
        'utf8'
      );
      const publicCss = fs.readFileSync(path.join(ROOT_DIR, 'public/css/style.css'), 'utf8');
      expect(androidCss).toBe(publicCss);

      // Issue #2: Mobile bottom-nav clearance when visible + reclamation when hidden
      expect(androidCss).toContain('padding-bottom: calc(60px + env(safe-area-inset-bottom, 0px));');
      expect(androidCss).toContain('body.bottom-nav-is-hidden .sidebar');
      expect(androidCss).toContain('padding-bottom: env(safe-area-inset-bottom, 0px);');

      // Issue #3: No awkward top black gap when header is hidden on desktop or mobile (respects safe-area-inset-top)
      expect(androidCss).toContain('body.header-is-hidden .sidebar');
      expect(androidCss).toContain('padding-top: env(safe-area-inset-top, 0px);');
      expect(androidCss).toContain('top: env(safe-area-inset-top, 0px);');
      expect(androidCss).toContain('transform: translateY(calc(-100% - 4px));');
      expect(androidCss).toContain('transform: translateY(calc(100% + 4px));');
    });
  });
});
