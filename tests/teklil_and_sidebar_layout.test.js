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
      '3. Prayer of Blessing the Rings | ጸሎተ ቡራኬ',
      '4. Prayer of Crowning (Matrimony) | ጸሎተ ተክሊል',
      '5. Prayer over the Vestments | ጸሎት ላዕለ አልባስ',
      '6. Prayer over the Oil | ጸሎት ላዕለ ዘይት',
      '7. Prayer after the Oil | ጸሎት ድኀረ ዘይት',
      '8. Prayer over the Crowns | ጸሎት ላዕለ አክሊላት',
      '9. Prayer after the Crowns | ጸሎት ድኅረ አክሊላት',
      '10. Prayer of Blessing the Marriage | ጸሎተ ቡራኬ',
      '11. Prayer of Thanksgiving of Saint Basil | ጸሎተ አኰቴት ዘቅዱስ ባስልዮስ',
      '12. Prayer of Oblation of the Apostles | ጸሎተ መባእ ዘሐዋርያት',
      '13. Epistle of Paul to the People of Ephesus (Ephesians 5:25-33) | መልእክተ ጳውሎስ ኀበ ሰብአ ኤፌሶን',
      '14. Prayer of the Gospel | ጸሎተ ወንጌል',
      '14. Crowning Psalm (Misbak) | ምስባክ ዘተክሊል — Psalm 18:5-6 (19:5-6 NKJV)',
      '14. Crowning Gospel | ወንጌል ዘተክሊል — Matthew 19:3-9',
      '14. Nicene Creed | ጸሎተ ሃይማኖት',
      '15. Marriage Exhortation (Advice) | ምክር',
      '15. Closing Prayer of Blessing | ጸሎተ ቡራኬ',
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

    it('renders standalone Teklil with top-level parent header, 21 collapsible subsections, Crowning-* footer labels, NO HYMN card, and NO Kidan', async () => {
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

      // Standalone Teklil MUST NOT include Kidan or the trailing "፨ HYMN ፨" card
      expect(headers.some((h) => h.textContent.includes('Prayer of the Covenant'))).toBe(false);
      const allCards = Array.from(prayerDisplay.querySelectorAll('.prayer-card'));
      expect(allCards.some((c) => c.textContent.includes('፨ HYMN ፨'))).toBe(false);

      // Exactly 21 collapsible subsections matching the approved Ge'ez/English titles
      expect(subHeaders.length).toBe(21);
      const actualTitles = subHeaders.map((h) =>
        (h.querySelector('.sub-title-content')?.textContent || '').trim()
      );
      expect(actualTitles).toEqual(EXPECTED_TEKLIL_SUBSECTIONS);
      expect(subHeaders.every((h) => h.classList.contains('collapsible'))).toBe(true);

      const introHeader = subHeaders[0];
      const exhortationHeader = subHeaders[19];
      const closingBlessingHeader = subHeaders[20];
      const crowningCard1 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-1"]');
      const crowningExhortCard = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-76"]');
      const crowningClosingCard = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-93b"]');

      expect(crowningCard1).toBeTruthy();
      expect(crowningExhortCard).toBeTruthy();
      expect(crowningClosingCard).toBeTruthy();
      expect(crowningCard1.querySelector('.prayer-label')?.textContent).toContain('Crowning-1');
      expect(crowningExhortCard.querySelector('.prayer-label')?.textContent).toContain('Crowning-76');
      expect(crowningClosingCard.querySelector('.prayer-label')?.textContent).toContain('Crowning-93b');

      // Default collapsed state hides all subsections and cards
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(introHeader.style.display).toBe('none');
      expect(exhortationHeader.style.display).toBe('none');
      expect(closingBlessingHeader.style.display).toBe('none');
      expect(crowningCard1.style.display).toBe('none');
      expect(crowningExhortCard.style.display).toBe('none');
      expect(crowningClosingCard.style.display).toBe('none');

      // Clicking Teklil parent header reveals collapsible subsections (still collapsed until clicked)
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(false);
      expect(introHeader.style.display).toBe('');
      expect(exhortationHeader.style.display).toBe('');
      expect(closingBlessingHeader.style.display).toBe('');
      expect(introHeader.classList.contains('collapsed')).toBe(true);
      expect(crowningCard1.style.display).toBe('none');
      expect(crowningExhortCard.style.display).toBe('none');
      expect(crowningClosingCard.style.display).toBe('none');

      // Clicking Introduction, Exhortation & Closing Blessing subsections expands their cards
      introHeader.click();
      expect(crowningCard1.style.display).toBe('');
      exhortationHeader.click();
      expect(crowningExhortCard.style.display).toBe('');
      closingBlessingHeader.click();
      expect(crowningClosingCard.style.display).toBe('');

      // Clicking Teklil parent header again cleanly re-collapses ALL subsections & cards
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(introHeader.style.display).toBe('none');
      expect(exhortationHeader.style.display).toBe('none');
      expect(closingBlessingHeader.style.display).toBe('none');
      expect(crowningCard1.style.display).toBe('none');
      expect(crowningExhortCard.style.display).toBe('none');
      expect(crowningClosingCard.style.display).toBe('none');
    });

    it('renders full Teklil BEFORE Matins (keeping Matins Prayer of the Gospel + Kidan) when both are selected', () => {
      setupTeklilState({ collapsed: false, showMatins: true });
      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');
      const headers = Array.from(prayerDisplay.querySelectorAll('.section-title'));
      const teklilIdx = headers.findIndex((h) => h.textContent.includes('Crowning (Matrimony) Prayer'));
      const teklilClosingIdx = headers.findIndex((h) =>
        h.textContent.includes('15. Closing Prayer of Blessing | ጸሎተ ቡራኬ')
      );
      const matinsIdx = headers.findIndex((h) => h.textContent.includes('Morning Prayer | ጸሎተ ነግህ'));
      const kidanIdx = headers.findIndex((h) => h.textContent.includes('Prayer of the Covenant'));

      expect(teklilIdx).toBeGreaterThanOrEqual(0);
      expect(teklilClosingIdx).toBeGreaterThan(teklilIdx);
      expect(matinsIdx).toBeGreaterThan(teklilClosingIdx);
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

    it('uses dedicated teklilPsalm (Psalms 19:5-6) and teklilGospel (Matthew 19:3-9) defaults without clobbering Matins readings', () => {
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('showTeklil', 'true');
      localStorage.setItem('showMatins', 'false');
      app.loadSettings();

      // Morning Psalm/Gospel settings stay tied to Matins so Teklil never clobbers Matins readings
      const psalmsGospelGroup = document.getElementById('morning-psalm-gospel-settings');
      expect(psalmsGospelGroup.style.display).toBe('none');

      const scriptSrc = fs.readFileSync(
        path.join(ROOT_DIR, 'app/src/main/assets/js/script.js'),
        'utf8'
      );
      expect(scriptSrc).not.toContain("morningGospel = 'Matthew 9:1-13'");
      expect(scriptSrc).toContain("teklilPsalm: 'Psalms 19:5-6'");
      expect(scriptSrc).toContain("teklilGospel: 'Matthew 19:3-9'");
    });

    it('dynamically filters Gospel intro (3-191, 3-212), author substitution, and response (3-213..3-216) independently for Vespers, Teklil, Matins, and Order of the Liturgy', () => {
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('activePrimaryTab', 'liturgy');
      localStorage.setItem('areAllSectionsCollapsed', 'false');
      localStorage.setItem('collapsedSections', '{}');
      localStorage.setItem('hideQuietPrayers', 'false');
      localStorage.setItem(
        'displayedLanguages',
        JSON.stringify({
          geez_script: true,
          amharic_script: true,
          english: true,
        })
      );
      localStorage.setItem(
        'kidaseLectionaryRefs',
        JSON.stringify({
          eveningPsalm: 'Psalms 141:1-2',
          eveningGospel: 'Mark 4:1-9',
          teklilPsalm: 'Psalms 19:5-6',
          teklilGospel: 'Matthew 19:3-9',
          morningPsalm: 'Psalms 34:7-8',
          morningGospel: 'John 1:1-14',
          pauline: 'Romans 9:17-30',
          universal: 'Jude 1:6-14',
          acts: 'Acts 10:3-9',
          psalm: 'Psalms 33:16-17',
          gospel: 'Luke 18:1-9',
        })
      );
      app.loadSettings();
      app.applyDeepLinkStateBeforeRender({
        entry: {
          tab: 'liturgy',
          state: {
            showVespers: true,
            showTeklil: true,
            showMatins: true,
            isKidaseModeActive: true,
            showAnaphora: false,
            showDailyPrayer: false,
          },
        },
      });
      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');
      const children = Array.from(prayerDisplay.children);

      const getSectionCardsBetween = (startTitleSubstr, endTitleSubstr) => {
        const startIdx = children.findIndex(
          (el) => el.classList.contains('section-title') && el.textContent.includes(startTitleSubstr)
        );
        const endIdx = endTitleSubstr
          ? children.findIndex(
              (el, idx) =>
                idx > startIdx &&
                el.classList.contains('section-title') &&
                el.textContent.includes(endTitleSubstr)
            )
          : children.length;
        expect(startIdx).toBeGreaterThanOrEqual(0);
        expect(endIdx).toBeGreaterThan(startIdx);
        return children
          .slice(startIdx, endIdx)
          .filter((el) => el.classList.contains('prayer-card'));
      };

      const checkGospelBlock = (cards, expectedBook, expectedGeezAuthor, expectedStanza) => {
        const intro191 = cards.filter((c) => c.dataset.cardId === '3-191');
        const intro212 = cards.filter((c) => c.dataset.cardId === '3-212');
        const responses = cards.filter((c) =>
          ['3-213', '3-214', '3-215', '3-216'].includes(c.dataset.cardId)
        );

        expect(intro191.length).toBe(1);
        expect(responses.length).toBeGreaterThan(0);
        expect(responses.every((c) => c.dataset.cardId === expectedStanza)).toBe(true);

        const text191 = intro191[0].textContent;
        const text212 = intro212.map((c) => c.textContent).join(' ');

        // Never leak the un-substituted Ge'ez/Amharic evangelist slash-list or placeholders
        expect(text191).not.toContain('ማቴዎስ / ማርቆስ / ሉቃስ');
        expect(text191).not.toContain('{{');
        expect(text212).not.toContain('{{');

        if (expectedBook === 'John') {
          expect(text191).toContain('which John preached');
          expect(text212).toContain('Word of our Lord and Savior Jesus Christ');
          expect(text212).not.toContain('Awlogios Kyrios');
        } else {
          expect(text191).toContain(`which ${expectedBook} proclaimed`);
          expect(text191).toContain(expectedGeezAuthor);
          expect(text212).toContain(`Gospel of ${expectedBook}`);
          expect(text212).toContain(expectedGeezAuthor);
          expect(text212).not.toContain('honor of His Kingdom');
        }
      };

      // 1. Vespers (Mark)
      checkGospelBlock(
        getSectionCardsBetween('Evening Prayer | ጸሎተ ሠርክ', 'Crowning (Matrimony) Prayer'),
        'Mark',
        'ማርቆስ',
        '3-214'
      );

      // 2. Teklil (Matthew)
      checkGospelBlock(
        getSectionCardsBetween('14. Crowning Gospel | ወንጌል ዘተክሊል — Matthew 19:3-9', '14. Nicene Creed'),
        'Matthew',
        'ማቴዎስ',
        '3-213'
      );

      // 3. Matins (John)
      checkGospelBlock(
        getSectionCardsBetween('Morning Prayer | ጸሎተ ነግህ', 'Order of the Liturgy | ሥርዓተ ቅዳሴ'),
        'John',
        'ዮሐንስ',
        '3-216'
      );

      // 4. Order of the Liturgy (Luke)
      checkGospelBlock(
        getSectionCardsBetween('Order of the Liturgy | ሥርዓተ ቅዳሴ', null),
        'Luke',
        'ሉቃስ',
        '3-215'
      );

      // 5. Dynamically updating Teklil's Gospel via the inline card footer picker updates ONLY Teklil's title, intro (3-191, 3-212), and response (3-216)
      // Simulate user expanding the Crowning Gospel subsection first so we also verify stable stateKey keeps it expanded after title changes
      const initialTeklilGospelHeader = children.find(
        (el) =>
          el.classList.contains('section-title') &&
          el.textContent.includes('14. Crowning Gospel | ወንጌል ዘተክሊል — Matthew 19:3-9')
      );
      expect(initialTeklilGospelHeader).toBeTruthy();
      if (initialTeklilGospelHeader.classList.contains('collapsed')) {
        initialTeklilGospelHeader.click();
      }
      expect(initialTeklilGospelHeader.classList.contains('collapsed')).toBe(false);

      const teklilGospelReadingCard = prayerDisplay.querySelector('.prayer-card[data-reading-type="teklilGospel"]');
      expect(teklilGospelReadingCard).toBeTruthy();
      const footerSelects = teklilGospelReadingCard.querySelectorAll('.card-inline-lectionary-picker select');
      expect(footerSelects.length).toBeGreaterThanOrEqual(4);
      footerSelects[0].value = 'John';
      footerSelects[0].dispatchEvent(new Event('change', { bubbles: true }));
      footerSelects[1].value = '2';
      footerSelects[1].dispatchEvent(new Event('change', { bubbles: true }));
      footerSelects[2].value = '1';
      footerSelects[2].dispatchEvent(new Event('change', { bubbles: true }));
      footerSelects[3].value = '11';
      footerSelects[3].dispatchEvent(new Event('change', { bubbles: true }));
      const applyBtn = teklilGospelReadingCard.querySelector('.card-inline-lectionary-picker .lectionary-go-btn');
      expect(applyBtn).toBeTruthy();
      applyBtn.click();
      app._renderPrayersSync();

      const updatedChildren = Array.from(prayerDisplay.children);
      const johnTeklilStart = updatedChildren.findIndex(
        (el) =>
          el.classList.contains('section-title') &&
          el.textContent.includes('14. Crowning Gospel | ወንጌል ዘተክሊል — John 2:1-11')
      );
      const johnTeklilEnd = updatedChildren.findIndex(
        (el, idx) =>
          idx > johnTeklilStart &&
          el.classList.contains('section-title') &&
          el.textContent.includes('14. Nicene Creed')
      );
      expect(johnTeklilStart).toBeGreaterThanOrEqual(0);
      expect(updatedChildren[johnTeklilStart].classList.contains('collapsed')).toBe(false);
      const johnTeklilCards = updatedChildren
        .slice(johnTeklilStart, johnTeklilEnd)
        .filter((el) => el.classList.contains('prayer-card'));
      checkGospelBlock(johnTeklilCards, 'John', 'ዮሐንስ', '3-216');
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

    it('includes sourced Arabic (81 cards) and Bohairic Unicode Coptic (9 cards), leaves unmatched cards blank, and substitutes couple names', () => {
      const prayers = window.teklilData?.prayers || [];
      const byStanza = Object.fromEntries(prayers.map((p) => [p.stanza, p]));

      const withArabic = prayers.filter((p) => (p.arabic || '').trim().length > 0);
      const withCoptic = prayers.filter((p) => (p.coptic || '').trim().length > 0);
      expect(withArabic.length).toBe(81);
      expect(withCoptic.length).toBe(9);

      // Unmatched cards MUST remain blank in both Arabic and Coptic
      const blankIds = [
        '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11',
        '12', '13', '14', '15', '16', '17', '18', '19', '20',
        '22', '23', '24', '25', '26', '27', '28', '29', '30', '31',
        '93', '99b',
      ];
      for (const id of blankIds) {
        expect(byStanza[id].arabic).toBe('');
        expect(byStanza[id].coptic).toBe('');
      }

      // Coptic cards use Bohairic Unicode (U+2C80-U+2CFF / U+03E2-U+03EF) and never raw CS ASCII
      const copticIds = ['32', '54a', '54b', '54c', '54d', '74', '75', '105', '106'];
      for (const id of copticIds) {
        expect(byStanza[id].coptic).toMatch(/[\u2C80-\u2CFF\u03E2-\u03EF]/);
        expect(byStanza[id].coptic).not.toMatch(/[a-zA-Z`@]/);
      }

      // Key Arabic spot checks
      expect(byStanza['33'].arabic).toContain('جبل الإنسان');
      expect(byStanza['49'].arabic).toContain('{{BRIDEGROOM_NAME}}');
      expect(byStanza['49'].arabic).toContain('{{BRIDE_NAME}}');
      expect(byStanza['79'].arabic).toContain('{{BRIDEGROOM_NAME}}');
      expect(byStanza['84'].arabic).toContain('{{BRIDE_NAME}}');
      expect(byStanza['103'].arabic).toContain('مرقس الإنجيلي الرسول');
      expect(byStanza['103'].arabic).not.toContain('بيشوي');
    });

    it('resolves /teklil, /crowning, /wedding, /matrimony, /holy-matrimony, and ?groom/?bride to truly standalone Teklil (no Matins or Divine Liturgy)', () => {
      for (const slug of ['teklil', 'crowning', 'teklil-prayers', 'wedding', 'matrimony', 'holy-matrimony']) {
        const entry = app.resolveDeepLinkSlug(slug);
        expect(entry?.slug).toBe('teklil');
        expect(entry?.state).toEqual({
          showTeklil: true,
          showVespers: false,
          showPrepPsalms: false,
          showMatins: false,
          isKidaseModeActive: false,
          showAnaphora: false,
        });
      }

      // Simulate returning user whose saved Liturgy tab had full Divine Liturgy + Matins enabled
      localStorage.setItem('settingsVersion', '4.5.5');
      localStorage.setItem('activePrimaryTab', 'liturgy');
      localStorage.setItem('showMatins', 'true');
      localStorage.setItem('isKidaseModeActive', 'true');
      localStorage.setItem('showAnaphora', 'true');
      localStorage.setItem('showTeklil', 'false');
      localStorage.setItem('areAllSectionsCollapsed', 'false');
      localStorage.setItem(
        'displayedLanguages',
        JSON.stringify({ english: true, arabic: true, coptic: true })
      );
      app.loadSettings();

      const parsed = app.parseDeepLinkFromLocation({
        pathname: '/crowning',
        search: '?groom=Yohannes&bride=Miriam&lang=en,ar,cop',
      });
      expect(parsed?.slug).toBe('teklil');
      expect(parsed?.bridegroomName).toBe('Yohannes');
      expect(parsed?.brideName).toBe('Miriam');

      app.applyDeepLinkStateBeforeRender(parsed);
      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');
      const headers = Array.from(prayerDisplay.querySelectorAll('.section-title')).map((h) => h.textContent);
      expect(headers.some((t) => t.includes('Crowning (Matrimony) Prayer'))).toBe(true);
      expect(headers.some((t) => t.includes('Morning Prayer | ጸሎተ ነግህ'))).toBe(false);
      expect(headers.some((t) => t.includes('Order of the Liturgy | ሥርዓተ ቅዳሴ'))).toBe(false);

      // Couple names from URL query params render in English & Arabic; Coptic renders cleanly
      const card49 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-49"]');
      const card32 = prayerDisplay.querySelector('.prayer-card[data-card-id="Crowning-32"]');
      expect(card49?.textContent).toContain('Yohannes');
      expect(card49?.textContent).toContain('Miriam');
      expect(card49?.textContent).toContain('لتقديس عبديك Yohannes وMiriam');
      expect(card32?.textContent).toContain('Ϥⲥ̀ⲙⲁⲣⲱⲟⲩⲧ');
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
