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

  describe('1. Standalone Teklil (Crowning / Matrimony) subsections, ordering & Slides Mode skips', () => {
    const EXPECTED_TEKLIL_SUBSECTIONS = [
      '0. Marriage Declaration',
      '1. Vow of the Bridegroom | ቃለ መሐላ ዘመርዓዊ',
      '1. Vow of the Bride | ቃለ መሐላ ዘመርዓት',
      '2. Prayer over the Covenant Ring | ጸሎት ላዕለ ኅልቀት ዘኪዳን',
      '3. Prayer of Blessing (Rings) | ጸሎተ ቡራኬ',
      '4. Prayer of Crowning (Matrimony) | ጸሎተ ተክሊል',
      '5. Prayer over the Vestments | ጸሎት ላዕለ አልባስ',
      '6. Prayer over the Oil | ጸሎት ላዕለ ዘይት',
      '7. Prayer after the Oil | ጸሎት ድኀረ ዘይት',
      '8. Prayer over the Crowns | ጸሎት ላዕለ አክሊላት',
      '9. Prayer after the Crowns | ጸሎት ድኅረ አክሊላት',
      '10. Prayer of Blessing | ጸሎተ ቡራኬ',
      '11. Prayer of Thanksgiving of Saint Basil | ጸሎተ አኰቴት ዘቅዱስ ባስልዮስ',
      '12. Prayer of Oblation of the Apostles | ጸሎተ መባእ ዘሐዋርያት',
      '13. Epistle of Paul to the People of Ephesus (Ephesians 5:25-33) | መልእክተ ጳውሎስ ኀበ ሰብአ ኤፌሶን',
      '14. Prayer of the Gospel | ጸሎተ ወንጌል',
      '15. Exhortation & Prayer of Blessing | ምክር ወጸሎተ ቡራኬ',
    ];

    function setupTeklilState({
      collapsed = true,
      showMatins = false,
      hideQuietPrayers = false,
      presentationMode = 'scroll',
      extraLocalStorage = {},
    } = {}) {
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('activePrimaryTab', 'liturgy');
      localStorage.setItem(
        'liturgyTabProfile',
        JSON.stringify({
          showDailyPrayer: false,
          selectedWidaseMaryamDay: 'None',
          showGateOfLight: false,
          showYewediswaMelaekt: false,
          showSupplications: false,
          selectedPsalms: [],
          selectedProphetSongs: [],
          showDailyLectionary: false,
          showSeatatReadings: false,
          showVespers: false,
          showPrepPsalms: false,
          showMatins,
          isKidaseModeActive: false,
          showAnaphora: false,
          showTeklil: true,
        })
      );
      localStorage.setItem('showTeklil', 'true');
      localStorage.setItem('showMatins', showMatins ? 'true' : 'false');
      localStorage.setItem('areAllSectionsCollapsed', collapsed ? 'true' : 'false');
      localStorage.setItem('collapsedSections', '{}');
      localStorage.setItem('hideQuietPrayers', hideQuietPrayers ? 'true' : 'false');
      localStorage.setItem(
        'displayOptions',
        JSON.stringify({ presentationMode, showPrayerLabels: true })
      );
      Object.entries(extraLocalStorage).forEach(([k, v]) => localStorage.setItem(k, v));

      app.loadSettings();
      app.applyDeepLinkStateBeforeRender({
        entry: {
          tab: 'liturgy',
          state: {
            showTeklil: true,
            showMatins,
            showDailyPrayer: false,
            showVespers: false,
            isKidaseModeActive: false,
            showAnaphora: false,
          },
        },
      });
    }

    it('renders standalone Teklil with top-level parent header, 17 collapsible subsections, Crowning-* footer labels, and NO Kidan', async () => {
      setupTeklilState({ collapsed: true, showMatins: false });
      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');
      const headers = Array.from(prayerDisplay.querySelectorAll('.section-title'));
      const teklilHeader = headers[0];
      const subHeaders = headers.slice(1);

      expect(teklilHeader).toBeTruthy();
      expect(teklilHeader.textContent).toContain('Teklil — Crowning (Matrimony) Prayer | ጸሎተ ተክሊል');
      expect(teklilHeader.classList.contains('collapsible')).toBe(true);
      expect(teklilHeader.classList.contains('non-collapsible')).toBe(false);
      expect(teklilHeader.dataset.isParentGroup).toBe('true');

      // Standalone Teklil MUST NOT include Kidan
      expect(headers.some((h) => h.textContent.includes('Prayer of the Covenant'))).toBe(false);

      // Exactly 17 collapsible subsections matching the approved Ge'ez/English titles
      expect(subHeaders.length).toBe(17);
      const actualTitles = subHeaders.map((h) =>
        (h.querySelector('.sub-title-content')?.textContent || '').trim()
      );
      expect(actualTitles).toEqual(EXPECTED_TEKLIL_SUBSECTIONS);
      expect(subHeaders.every((h) => h.classList.contains('collapsible'))).toBe(true);

      const introHeader = subHeaders[0];
      const exhortationHeader = subHeaders[16];
      const crowningCard1 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-1"]');
      const crowningExhortCard = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-76"]');

      expect(crowningCard1).toBeTruthy();
      expect(crowningExhortCard).toBeTruthy();
      expect(crowningCard1.querySelector('.prayer-label')?.textContent).toContain('Crowning-1');
      expect(crowningExhortCard.querySelector('.prayer-label')?.textContent).toContain('Crowning-76');

      // Default collapsed state hides all subsections and cards
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(introHeader.style.display).toBe('none');
      expect(exhortationHeader.style.display).toBe('none');
      expect(crowningCard1.style.display).toBe('none');
      expect(crowningExhortCard.style.display).toBe('none');

      // Clicking Teklil parent header reveals collapsible subsections (still collapsed until clicked)
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(false);
      expect(introHeader.style.display).toBe('');
      expect(exhortationHeader.style.display).toBe('');
      expect(introHeader.classList.contains('collapsed')).toBe(true);
      expect(crowningCard1.style.display).toBe('none');
      expect(crowningExhortCard.style.display).toBe('none');

      // Clicking Introduction & Exhortation subsections expands their cards
      introHeader.click();
      expect(crowningCard1.style.display).toBe('');
      exhortationHeader.click();
      expect(crowningExhortCard.style.display).toBe('');

      // Clicking Teklil parent header again cleanly re-collapses ALL subsections & cards
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(introHeader.style.display).toBe('none');
      expect(exhortationHeader.style.display).toBe('none');
      expect(crowningCard1.style.display).toBe('none');
      expect(crowningExhortCard.style.display).toBe('none');
    });

    it('renders full Teklil BEFORE Matins (keeping Matins Prayer of the Gospel + Kidan) when both are selected', () => {
      setupTeklilState({ collapsed: false, showMatins: true });
      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');
      const headers = Array.from(prayerDisplay.querySelectorAll('.section-title'));
      const teklilIdx = headers.findIndex((h) => h.textContent.includes('Crowning (Matrimony) Prayer'));
      const teklilExhortIdx = headers.findIndex((h) =>
        h.textContent.includes('Exhortation & Prayer of Blessing | ምክር ወጸሎተ ቡራኬ')
      );
      const matinsIdx = headers.findIndex((h) => h.textContent.includes('Morning Prayer | ጸሎተ ነግህ'));
      const kidanIdx = headers.findIndex((h) => h.textContent.includes('Prayer of the Covenant'));

      expect(teklilIdx).toBeGreaterThanOrEqual(0);
      expect(teklilExhortIdx).toBeGreaterThan(teklilIdx);
      expect(matinsIdx).toBeGreaterThan(teklilExhortIdx);
      expect(kidanIdx).toBeGreaterThan(matinsIdx);

      // Both Teklil and Matins have their own Prayer of the Gospel section
      const gospelHeaders = headers.filter((h) => h.textContent.includes('Prayer of the Gospel | ጸሎተ ወንጌል'));
      expect(gospelHeaders.length).toBe(2);
      expect(headers.indexOf(gospelHeaders[0])).toBeLessThan(matinsIdx);
      expect(headers.indexOf(gospelHeaders[1])).toBeGreaterThan(matinsIdx);
    });

    it('supports Slides Mode Skip Crowns (-> Crowning-70) and Skip to Misbak (-> Teklil 3-181) on both subsection headers and cards', () => {
      setupTeklilState({ collapsed: false, showMatins: true, presentationMode: 'scroll' });
      app._renderPrayersSync();
      window.togglePresentationMode();
      app._renderPrayersSync();

      expect(document.body.classList.contains('presentation-mode-slides')).toBe(true);

      const prayerDisplay = document.getElementById('prayer-display');
      const allSlides = Array.from(
        prayerDisplay.querySelectorAll('.prayer-card, .section-title.collapsible')
      );

      const declarationHeader = allSlides.find(
        (el) =>
          el.classList.contains('section-title') &&
          el.textContent.includes('0. Marriage Declaration')
      );
      const card1 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-1"]');
      const card12 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-12"]');
      const crownsHeader = allSlides.find(
        (el) =>
          el.classList.contains('section-title') &&
          el.textContent.includes('8. Prayer over the Crowns | ጸሎት ላዕለ አክሊላት')
      );
      const card55 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-55"]');
      const card70 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-70"]');
      const card75 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-75"]');
      const thanksgivingHeader = allSlides.find(
        (el) =>
          el.classList.contains('section-title') &&
          el.textContent.includes('11. Prayer of Thanksgiving of Saint Basil')
      );
      const matinsHeader = allSlides.find(
        (el) =>
          el.classList.contains('section-title') &&
          el.textContent.includes('Morning Prayer | ጸሎተ ነግህ')
      );

      // Two 3-181 cards exist (one in Teklil, one in Matins); Skip to Misbak MUST land on Teklil's 3-181
      const all3181 = Array.from(prayerDisplay.querySelectorAll('.prayer-card[data-card-id="3-181"]'));
      expect(all3181.length).toBe(2);
      const teklil3181 = all3181[0];
      expect(allSlides.indexOf(teklil3181)).toBeLessThan(allSlides.indexOf(matinsHeader));

      // 0a. Skip to Vows on 0. Marriage Declaration header -> Crowning-12
      const headerSkipVowsBtn = declarationHeader?.querySelector('.teklil-section-skip-btn');
      expect(headerSkipVowsBtn).toBeTruthy();
      expect(headerSkipVowsBtn.textContent).toContain('Skip to Vows');
      app.jumpToSlideByIndex(allSlides.indexOf(declarationHeader));
      headerSkipVowsBtn.click();
      expect(card12.classList.contains('active-slide')).toBe(true);

      // 0b. Skip to Vows on Crowning-1 -> Crowning-12
      const card1SkipVowsBtn = card1?.querySelector('.teklil-card-skip-btn');
      expect(card1SkipVowsBtn).toBeTruthy();
      expect(card1SkipVowsBtn.textContent).toContain('Skip to Vows');
      app.jumpToSlideByIndex(allSlides.indexOf(card1));
      card1SkipVowsBtn.click();
      expect(card12.classList.contains('active-slide')).toBe(true);

      // 1. Skip Crowns on subsection header -> Crowning-70
      const headerSkipCrownsBtn = crownsHeader?.querySelector('.teklil-section-skip-btn');
      expect(headerSkipCrownsBtn).toBeTruthy();
      expect(headerSkipCrownsBtn.textContent).toContain('Skip Crowns');
      app.jumpToSlideByIndex(allSlides.indexOf(crownsHeader));
      headerSkipCrownsBtn.click();
      expect(card70.classList.contains('active-slide')).toBe(true);

      // 2. Skip Crowns on Crowning-55 -> Crowning-70
      const card55SkipBtn = card55?.querySelector('.teklil-card-skip-btn');
      expect(card55SkipBtn).toBeTruthy();
      expect(card55SkipBtn.textContent).toContain('Skip Crowns');
      app.jumpToSlideByIndex(allSlides.indexOf(card55));
      expect(card55.classList.contains('active-slide')).toBe(true);
      card55SkipBtn.click();
      expect(card70.classList.contains('active-slide')).toBe(true);

      // 3. Skip to Misbak on Crowning-75 -> Teklil's 3-181
      const card75SkipBtn = card75?.querySelector('.teklil-card-skip-btn');
      expect(card75SkipBtn).toBeTruthy();
      expect(card75SkipBtn.textContent).toContain('Skip to Misbak');
      app.jumpToSlideByIndex(allSlides.indexOf(card75));
      card75SkipBtn.click();
      expect(teklil3181.classList.contains('active-slide')).toBe(true);

      // 4. Skip to Misbak on Prayer of Thanksgiving header -> Teklil's 3-181
      const headerSkipMisbakBtn = thanksgivingHeader?.querySelector('.teklil-section-skip-btn');
      expect(headerSkipMisbakBtn).toBeTruthy();
      expect(headerSkipMisbakBtn.textContent).toContain('Skip to Misbak');
      app.jumpToSlideByIndex(allSlides.indexOf(thanksgivingHeader));
      headerSkipMisbakBtn.click();
      expect(teklil3181.classList.contains('active-slide')).toBe(true);

      // CSS hides skip buttons outside Slides Mode and shows them inside Slides Mode
      const css = fs.readFileSync(path.join(ROOT_DIR, 'app/src/main/assets/css/style.css'), 'utf8');
      expect(css).toContain('.teklil-slide-skip-btn');
      expect(css).toContain('body.presentation-mode-slides .teklil-slide-skip-btn');
    });

    it('auto-expands standalone Teklil when deep-linking directly to /teklil (Crowning-1) and resolves legacy Teklil-* links', async () => {
      setupTeklilState({ collapsed: true, showMatins: false });

      const target = app.resolveDeepLinkSlug('teklil');
      expect(target?.cardId).toBe('Crowning-1');
      app.applyDeepLinkStateBeforeRender({ entry: target });
      app._renderPrayersSync();

      const navigated = app.applyDeepLinkNavigation(target);
      expect(navigated).toBe(true);

      const prayerDisplay = document.getElementById('prayer-display');
      const crowningCard1 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-1"]');
      expect(crowningCard1.style.display).toBe('');

      // Legacy ?card=Teklil-12 URL resolves to Crowning-12
      const legacyNavigated = app.applyDeepLinkNavigation({ cardId: 'Teklil-12' });
      expect(legacyNavigated).toBe(true);
      const crowningCard12 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-12"]');
      expect(crowningCard12.style.display).toBe('');
    }, 60000);

    it('populates Ephesians intro in Ge\'ez/Amharic/phonetics, excludes 1 Cor 16:22 anathema, substitutes names across phonetics, and respects quiet prayer filter (Crowning-20 inaudible, 54a-54d audible)', () => {
      setupTeklilState({
        collapsed: false,
        showMatins: false,
        hideQuietPrayers: false,
        extraLocalStorage: {
          bridegroomName: 'Dawit',
          brideName: 'Makeda',
          displayedLanguages: JSON.stringify({
            geez_script: true,
            geez_phonetic: true,
            amharic_script: true,
            amharic_phonetic: true,
            english: true,
          }),
        },
      });

      // Default: hideQuietPrayers = false -> Inaudible Prayers (Crowning-20, 4-6, 4-23) are hidden; 54a-54d are visible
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
      const oathCard12 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-12"]');
      expect(oathCard12).toBeTruthy();
      expect(oathCard12.textContent).toContain('Makeda');
      expect(oathCard12.textContent).not.toContain('{{BRIDE_NAME}}');

      // Prayer after the Oil (54a-54d) is audible (visible by default)
      for (const id of ['Crowning-54a', 'Crowning-54b', 'Crowning-54c', 'Crowning-54d']) {
        expect(prayerDisplay.querySelector(`.prayer-card[data-card-id="${id}"]`)).toBeTruthy();
      }

      // Crowning-20 and Exhortation quiet prayers (4-6, 4-23) are hidden when hideQuietPrayers is false
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-20"]')).toBeNull();
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="4-6"]')).toBeNull();
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="4-23"]')).toBeNull();

      // When hideQuietPrayers = true (Show Inaudible Prayers ON), Crowning-20 & Exhortation quiet prayers render
      localStorage.setItem('hideQuietPrayers', 'true');
      app.loadSettings();
      app._renderPrayersSync();
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-20"]')).toBeTruthy();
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

    it('contains 113 uniquely keyed Crowning cards including all restored liturgical passages and textual corrections', () => {
      const prayers = window.teklilData?.prayers || [];
      expect(prayers.length).toBe(113);
      expect(prayers.every((p) => p.chapter === 'Crowning')).toBe(true);

      const stanzas = prayers.map((p) => p.stanza);
      expect(new Set(stanzas).size).toBe(prayers.length);
      expect(stanzas).not.toContain('2-1');
      expect(stanzas).not.toContain('2-2');

      const byStanza = Object.fromEntries(prayers.map((p) => [p.stanza, p]));

      // Crowning-20 is marked Inaudible Prayer; Prayer after the Oil (54a-54d) is audible
      expect(byStanza['20'].instruction).toBe('Inaudible Prayer');
      for (const id of ['54a', '54b', '54c', '54d']) {
        expect(byStanza[id]).toBeTruthy();
        expect(byStanza[id].instruction).toBe('');
        expect(byStanza[id].english.length).toBeGreaterThan(20);
        expect(byStanza[id].geez_script.length).toBeGreaterThan(20);
      }

      // Restored authoritative passages
      expect(byStanza['40b']).toBeTruthy();
      expect(byStanza['40b'].geez_script).toContain('ልብሰ ፍሥሓ ወሐሤት');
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
