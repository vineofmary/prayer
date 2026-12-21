import { describe, it, expect, beforeAll } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

describe('Text Processing & Liturgical Formatting', () => {
  let app;

  beforeAll(() => {
    app = loadApp();
  });

  describe('hasActualContent', () => {
    it('detects when text contains meaningful content', () => {
      expect(app.hasActualContent('በስመ አብ ወወልድ', 'geez_script')).toBe(true);
      expect(app.hasActualContent('Glory to God in the highest', 'english')).toBe(true);
    });

    it('returns false for empty or rubric-only placeholders', () => {
      expect(app.hasActualContent('', 'english')).toBe(false);
      expect(app.hasActualContent('   ', 'english')).toBe(false);
      expect(app.hasActualContent(null, 'english')).toBe(false);
    });
  });

  describe('isChantStanza', () => {
    it('correctly identifies chant stanzas with assembly / People responses in English', () => {
      const chantPrayer = {
        english: 'People: Blessed be the Lord God of Israel',
      };
      expect(app.isChantStanza(chantPrayer)).toBe(true);
    });

    it('correctly identifies chant stanzas with Ge\'ez assembly markers', () => {
      const chantPrayerGeez = {
        geez_script: 'ሕዝብ፡ ይትባረክ እግዚአብሔር አምላከ እስራኤል',
      };
      expect(app.isChantStanza(chantPrayerGeez)).toBe(true);
    });

    it('returns false for priestly solo prayers without people chants', () => {
      const soloPrayer = {
        english: 'Priest: Peace be unto you all.',
      };
      expect(app.isChantStanza(soloPrayer)).toBe(false);
    });
  });

  describe('filterGeezPhoneticForPeople', () => {
    it('returns chant text when People chant toggle is enabled', () => {
      const prayer = {
        english: 'People: Amen',
      };
      const phoneticText = 'People: Amen';
      const filtered = app.filterGeezPhoneticForPeople(phoneticText, prayer);
      expect(filtered).toBeTruthy();
    });
  });

  describe('applyLoanwordOrigins & LOANWORD_MAPPING', () => {
    it('exports LOANWORD_MAPPING and sets window.LOANWORD_MAPPING', () => {
      expect(app.LOANWORD_MAPPING).toBeDefined();
      expect(window.LOANWORD_MAPPING).toBeDefined();
      expect(app.LOANWORD_MAPPING['ክርስቶስ']).toBeDefined();
      expect(app.LOANWORD_MAPPING['ክርስቶስ'].lang).toBe('Greek');
      expect(app.LOANWORD_MAPPING['ኢየሱስ'].meaning).toContain('Salvation');
      expect(app.LOANWORD_MAPPING['ሃሌ ሉያ'].lang).toBe('Hebrew');
      expect(app.LOANWORD_MAPPING['ሃሌሉያ']).toBeDefined();
      expect(app.LOANWORD_MAPPING['ወንጌለ']).toBeDefined();
      expect(app.LOANWORD_MAPPING['ታቦተ']).toBeDefined();
      expect(app.LOANWORD_MAPPING['መልከ ጼዴቅ']).toBeDefined();
      expect(app.LOANWORD_MAPPING['ሙሴ']).toBeDefined();
    });

    it('wraps loanwords with tooltip markup and data attributes in Ge\'ez text', () => {
      // Simulate showLoanwordOrigins enabled in global settings
      window.displayOptions = { showLoanwordOrigins: true };

      const sampleText = 'ዲያቆን፤ ሃሌ ሉያ ቁሙ ወአጽምኡ ወንጌለ ቅዱሰ፥ ዜናሁ ለእግዚእነ ወመድኃኒነ ኢየሱስ ክርስቶስ።';
      const result = app.applyLoanwordOrigins(sampleText, 'geez_script');

      expect(result).toContain('data-word="ክርስቶስ"');
      expect(result).toContain('data-word="ኢየሱስ"');
      expect(result).toContain('data-word="ሃሌ ሉያ"');
      expect(result).toContain('data-word="ወንጌለ"');
      expect(result).toContain('loanword-origin');
    });

    it('matches single-word compound variants like ሃሌሉያ and ኤጲስቆጶስ', () => {
      window.displayOptions = { showLoanwordOrigins: true };

      const sample1 = 'ሃሌሉያ ዮሴፍ ወኒቆዲሞስ ገነዝዎ ለኢየሱስ';
      const result1 = app.applyLoanwordOrigins(sample1, 'geez_script');
      expect(result1).toContain('data-word="ሃሌሉያ"');

      const sample2 = 'ኤጲስቆጶስ እንደ እግዚአብሔር መጋቢ';
      const result2 = app.applyLoanwordOrigins(sample2, 'geez_script');
      expect(result2).toContain('data-word="ኤጲስቆጶስ"');
    });

    it('processes geez_psalms language key when enabled', () => {
      window.displayOptions = { showLoanwordOrigins: true };

      const psalmVerse = 'መዝሙር ዘዳዊት ሃሌ ሉያ።';
      const result = app.applyLoanwordOrigins(psalmVerse, 'geez_psalms');
      expect(result).toContain('data-word="ዳዊት"');
      expect(result).toContain('data-word="ሃሌ ሉያ"');
    });
  });

  describe('Script-aware custom name placeholders & Tigrayan Tigrinya speaker labels', () => {
    it('substitutes script-appropriate defaults without mixed Latin/Ethiopic or duplicate Abba/ኣባ/አባ', () => {
      const prev = app.getCustomNames();
      try {
        app.setCustomNames({
          servant: '{Names}',
          patriarch: 'Abba Mathias I (አባ ማትያስ ቀዳማዊ)',
          bishop: 'Abba Theophilus (አባ ቴዎፍሎስ)',
          country: 'Ethiopia, Eritrea, and America',
          headOfState: '...'
        });

        const tigHierarchy = app.formatPrayerText(
          'ካህን ንፍቅ፤ ብኣፍ ክቡር ርእሰ ሊቃነ ጳጳሳት ኣባ {{PATRIARCH NAME}}ን ብፁዕ ሊቀ ጳጳስና ኣባ {{BISHOP NAME}}ን።',
          'tigrinya_script',
          '',
          false
        );
        expect(tigHierarchy).toContain('ኣባ ማትያስ ቀዳማዊን');
        expect(tigHierarchy).toContain('ኣባ ቴዎፍሎስን');
        expect(tigHierarchy).not.toContain('ኣባ ኣባ');
        expect(tigHierarchy).not.toContain('Abba');

        const tigCountry = app.formatPrayerText(
          'ካህን፤ ኦ ጐይታ፥ ንሃገርና {{COUNTRY}} ዘክራ።',
          'tigrinya_script',
          '',
          false
        );
        expect(tigCountry).toContain('ኢትዮጵያን ኤርትራን ኣሜሪካን');
        expect(tigCountry).not.toContain('Ethiopia');

        const geezCountry = app.formatPrayerText(
          'ካህን፤ ተዘከራ እግዚኦ ለሀገሪትነ {{COUNTRY}}።',
          'geez_script',
          '',
          false
        );
        expect(geezCountry).toContain('ኢትዮጵያ ወኤርትራ ወአሜሪካ');

        const amCountry = app.formatPrayerText(
          'ካህን፤ ሀገራችንን {{COUNTRY}} አስባት።',
          'amharic_script',
          '',
          false
        );
        expect(amCountry).toContain('ኢትዮጵያ፣ ኤርትራና አሜሪካ');

        const engHierarchy = app.formatPrayerText(
          'Priest: May her prayer be with our Patriarch {{PATRIARCH NAME}}.',
          'english',
          '',
          true
        );
        expect(engHierarchy).toContain('Patriarch Abba Mathias I.');
        expect(engHierarchy).not.toContain('አባ ማትያስ');
      } finally {
        app.setCustomNames(prev);
      }
    });

    it('preserves user-customized names verbatim while still collapsing duplicate honorifics', () => {
      const prev = app.getCustomNames();
      try {
        app.setCustomNames({
          ...prev,
          patriarch: '',
          bishop: 'ኣባ ጴጥሮስ',
          country: 'ትግራይን ኢትዮጵያን'
        });

        const customTig = app.formatPrayerText(
          'ዲያቆን ንፍቅ፤ ምእንቲ ኣብ ሃገር ኣቦታትና ዝተሸመ ብፁዕ ሊቀ ጳጳስና ኣባ {{BISHOP NAME}}፥ ንሃገርና {{COUNTRY}} ዘክራ።',
          'tigrinya_script',
          '',
          false
        );
        expect(customTig).toContain('ኣባ ጴጥሮስ');
        expect(customTig).not.toContain('ኣባ ኣባ');
        expect(customTig).toContain('ትግራይን ኢትዮጵያን');
      } finally {
        app.setCustomNames(prev);
      }
    });

    it('highlights normalized Tigrayan Tigrinya speaker labels (ኵሉኹም, ሊቀ ጳጳስ, ሕዝቢ)', () => {
      expect(app.speakerKeywords.tigrinya_script).toContain('ኵሉኹም');
      expect(app.speakerKeywords.tigrinya_script).toContain('ሊቀ ጳጳስ');
      expect(app.speakerKeywords.tigrinya_script).toContain('ሕዝቢ');
      expect(app.speakerKeywords.tigrinya_phonetic).toContain('kwlukhum');
      expect(app.speakerKeywords.tigrinya_phonetic).toContain('līḳe p̣ap̣as');
    });
  });

  describe('Official French, German & 1959 Marcos Daoud Arabic Support', () => {
    it('registers French, German, and Arabic in the main official language list without auto-translation flags', () => {
      expect(app.LANGUAGE_REGISTRY.french).toEqual({
        name: 'Français (French)',
        category: 'main',
        isAuto: false
      });
      expect(app.LANGUAGE_REGISTRY.german).toEqual({
        name: 'Deutsch (German)',
        category: 'main',
        isAuto: false
      });
      expect(app.LANGUAGE_REGISTRY.arabic).toEqual({
        name: 'العربية (Arabic)',
        category: 'main',
        isAuto: false
      });
    });

    it('localizes custom hierarchy & country placeholders in French, German, and Arabic and collapses duplicate honorifics', () => {
      const prev = app.getCustomNames();
      try {
        app.setCustomNames({
          servant: '{Names}',
          patriarch: 'Abba Mathias I (አባ ማትያስ ቀዳማዊ)',
          bishop: 'Abba Theophilus (አባ ቴዎፍሎስ)',
          country: 'Ethiopia, Eritrea, and America',
          headOfState: '...'
        });

        const arHierarchyWithTitle = app.formatPrayerText(
          'الكاهن المساعد: عن فم أبينا المكرم رئيس الأساقفة أنبا {{PATRIARCH NAME}} وأبينا المطران الطوباوي أنبا {{BISHOP NAME}}.',
          'arabic',
          '',
          false
        );
        expect(arHierarchyWithTitle).toContain('أنبا متياس الأول');
        expect(arHierarchyWithTitle).toContain('أنبا ثاؤفيلس');
        expect(arHierarchyWithTitle).not.toContain('أنبا أنبا');
        expect(arHierarchyWithTitle).not.toContain('Abba');

        const arHierarchyBare = app.formatPrayerText(
          'الكاهن: فلتكن صلاتها وبركتها مع بطريركنا {{PATRIARCH NAME}} ومطراننا {{BISHOP NAME}}.',
          'arabic',
          '',
          false
        );
        expect(arHierarchyBare).toContain('مع بطريركنا أنبا متياس الأول');
        expect(arHierarchyBare).toContain('ومطراننا أنبا ثاؤفيلس');

        const arCountry = app.formatPrayerText(
          'الكاهن: اذكر يا رب بلادنا {{COUNTRY}}.',
          'arabic',
          '',
          false
        );
        expect(arCountry).toContain('إثيوبيا وإريتريا وأمريكا');

        const frHierarchyAndCountry = app.formatPrayerText(
          'Prêtre: Souviens-toi de notre patriarche Abba {{PATRIARCH NAME}}, de notre archevêque {{BISHOP NAME}} et de notre pays, {{COUNTRY}}.',
          'french',
          '',
          false
        );
        expect(frHierarchyAndCountry).toContain('Abba Mathias Ier');
        expect(frHierarchyAndCountry).not.toContain('Abba Abba');
        expect(frHierarchyAndCountry).toContain('Abba Théophile');
        expect(frHierarchyAndCountry).toContain('Éthiopie, Érythrée et Amérique');

        const deHierarchyAndCountry = app.formatPrayerText(
          'Priester: Gedenke unseres Patriarchen Abba {{PATRIARCH NAME}}, unseres Erzbischofs {{BISHOP NAME}} und unseres Landes {{COUNTRY}}.',
          'german',
          '',
          false
        );
        expect(deHierarchyAndCountry).toContain('Abba Mathias I.');
        expect(deHierarchyAndCountry).not.toContain('Abba Abba');
        expect(deHierarchyAndCountry).toContain('Abba Theophilus');
        expect(deHierarchyAndCountry).toContain('Äthiopien, Eritrea und Amerika');
      } finally {
        app.setCustomNames(prev);
      }
    });

    it('formats French, German, and Arabic speaker labels, conjunctions, chant stanzas, and Gospel/Epistle authors', () => {
      const prevOpts = app.getDisplayOptions();
      try {
        app.setDisplayOptions({ showSpeakerLabels: true });

        const frFormatted = app.formatPrayerText(
          'Diacre assistant: Tenez-vous debout pour la prière.\nPrêtre assistant: La paix soit avec vous tous.',
          'french',
          '',
          false
        );
        expect(frFormatted).toContain('<span class="speaker-label">Diacre assistant:</span>');
        expect(frFormatted).toContain('<span class="speaker-label">Prêtre assistant:</span>');

        const deFormatted = app.formatPrayerText(
          'Diakon oder Priester: Betet.\nAssistierender Priester: Friede sei mit euch allen.',
          'german',
          '',
          false
        );
        expect(deFormatted).toContain('<span class="speaker-label">Diakon oder Priester:</span>');
        expect(deFormatted).toContain('<span class="speaker-label">Assistierender Priester:</span>');

        const arFormatted = app.formatPrayerText(
          'الشماس أو الكاهن: صلوا.\nالكاهن المساعد: السلام لجميعكم.',
          'arabic',
          '',
          false
        );
        expect(arFormatted).toContain('<span class="speaker-label">الشماس أو الكاهن:</span>');
        expect(arFormatted).toContain('<span class="speaker-label">الكاهن المساعد:</span>');
      } finally {
        app.setDisplayOptions(prevOpts);
      }

      expect(app.isChantStanza({ french: 'Fidèles: Amen.' })).toBe(true);
      expect(app.isChantStanza({ french: '፨ Diacre (Fidèles répètent): Seigneur aie pitié de nous.' })).toBe(true);
      expect(app.isChantStanza({ german: 'Volk: Amen.' })).toBe(true);
      expect(app.isChantStanza({ arabic: 'الشعب: آمين.' })).toBe(true);
      expect(app.isChantStanza({ german: '፨ Diakon (Volk wiederholt): Kyrie eleison.' })).toBe(true);
      expect(app.isChantStanza({ arabic: '፨ الشماس (ويردد الشعب): يا رب ارحم.' })).toBe(true);

      expect(app.getGospelAuthor('french', 'gospel')).toBeTruthy();
      expect(app.getGospelAuthor('german', 'gospel')).toBeTruthy();
      expect(app.getGospelAuthor('arabic', 'gospel')).toBeTruthy();
      expect(app.getUniversalEpistleAuthor('french')).toBeTruthy();
      expect(app.getUniversalEpistleAuthor('german')).toBeTruthy();
      expect(app.getUniversalEpistleAuthor('arabic')).toBeTruthy();
    });

    it('appends (judgement) after wrath in specified prayers/stanzas and consolidates Melk’aKwirban-18 with Priest (People repeat)', async () => {
      const fs = await import('fs');
      const path = await import('path');

      const prayersSrc = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/prayers.js'), 'utf8');
      const prayersMatches = prayersSrc.match(/wrath \(judgement\)/g) || [];
      expect(prayersMatches.length).toBe(7);
      expect(prayersSrc).not.toMatch(/from the wrath of her Son/);

      const scriptSrc = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/script.js'), 'utf8');
      expect(scriptSrc).toContain('save us from His wrath (judgement) and shield us');
      expect(scriptSrc).not.toContain('save us from His wrath and shield us');

      const kidaseSrc = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/kidase.js'), 'utf8');
      expect(kidaseSrc).toContain('grant them rest and relief from His wrath (judgement).');
      expect(kidaseSrc).toContain('provoking to wrath (judgement) our Lord Jesus Christ,');

      // All 13 Melk’aKwirban-18 occurrences (Apostles, St.Mary, St.Jacob, Lord, The300, St.Athanasius, St.Basil, St.Gregory, St.Epiphanius, Chrysostom, St.Cyril, Dioscorus, Gregory2) use consolidated Priest (People repeat)
      const melkaMatches = kidaseSrc.match(/"stanza": "Melk’aKwirban-18",\n\s*"english": "፨ Priest \(People repeat\): O Lord, have compassion on us, Christ\. \(3x\)\\n፨ Priest \(People repeat\): For the sake of Mary, have compassion on us, Christ\. \(3x\)"/g) || [];
      expect(melkaMatches.length).toBe(13);

      // Verify Anaphora of Our Lord Jesus Christ dataset presence, speaker labels, phonetics, and strict No-AI-Translation rule
      const vm = await import('node:vm');
      const ctx = { window: {} };
      vm.runInNewContext(kidaseSrc + '\nwindow.kidaseData = kidaseData;', ctx);
      const lordCards = ctx.window.kidaseData.lord;
      expect(Array.isArray(lordCards)).toBe(true);
      expect(lordCards.length).toBeGreaterThan(250);
      const lord1 = lordCards.find(c => c.chapter === 'Lord' && c.stanza === '1');
      expect(lord1).toBeDefined();
      expect(lord1.geez_script).toContain('እመጽሐፈ ኪዳን');
      expect(lord1.tigrinya_script).toContain('መጽሓፍ ኪዳን');
      expect(lord1.spanish_pr).toContain('Sacerdote:');
      expect(lord1.arabic).toContain('الكاهن:');
      // Stanzas 4, 5, 6 are omitted in the Puerto Rico Spanish PDF and must remain empty (no AI translation)
      for (const s of ['4', '5', '6']) {
        const c = lordCards.find(x => x.chapter === 'Lord' && x.stanza === s);
        expect(c).toBeDefined();
        expect(c.spanish_pr).toBe('');
      }
      // Zero "räre" artifacts and zero leftover Ethiopic characters in phonetics
      for (const c of lordCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
      }

      // Verify Anaphora of the 300 (ቅዳሴ ሠለስቱ ምእት) dataset presence, placeholders, phonetics, and strict No-AI-Translation rule
      const the300Cards = ctx.window.kidaseData.the300;
      expect(Array.isArray(the300Cards)).toBe(true);
      expect(the300Cards.length).toBeGreaterThan(300);
      const the300St11 = the300Cards.find(c => c.chapter === 'The300' && c.stanza === '11');
      expect(the300St11).toBeDefined();
      expect(the300St11.geez_script).toContain('ዘ፫፻፲ወ፰ቱ ርቱዓነ ሃይማኖት');
      expect(the300St11.amharic_script).toContain('{{PATRIARCH NAME}}');
      expect(the300St11.tigrinya_script).toContain('{{COUNTRY}}');
      expect(the300St11.arabic).toContain('الكاهن:');
      expect(the300St11.english).toContain('{{BISHOP NAME}}');
      // Unavailable languages on The300-specific cards must remain empty (no AI translation)
      for (const c of the300Cards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'The300' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'spanish_pr', 'french', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Athanasius (ቅዳሴ አትናቴዎስ) dataset presence, placeholders, phonetics, and strict No-AI-Translation rule
      const athCards = ctx.window.kidaseData.athanasius;
      expect(Array.isArray(athCards)).toBe(true);
      expect(athCards.length).toBeGreaterThan(330);
      const athSt1 = athCards.find(c => c.chapter === 'St.Athanasius' && c.stanza === '1');
      expect(athSt1).toBeDefined();
      expect(athSt1.geez_script).toContain('ዘቅዱስ አትናቴዎስ');
      expect(athSt1.amharic_script).toContain('{{PATRIARCH NAME}}');
      expect(athSt1.tigrinya_script).toContain('{{COUNTRY}}');
      expect(athSt1.arabic).toContain('الكاهن:');
      expect(athSt1.english).toContain('{{BISHOP NAME}}');
      const athSt165 = athCards.find(c => c.chapter === 'St.Athanasius' && c.stanza === '165');
      expect(athSt165).toBeDefined();
      expect(athSt165.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      // Unavailable languages on St.Athanasius-specific cards must remain empty (no AI translation)
      for (const c of athCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'St.Athanasius' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'spanish_pr', 'french', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Basil (ቅዳሴ ባስልዮስ) dataset presence, placeholders, phonetics, and strict No-AI-Translation rule
      const basilCards = ctx.window.kidaseData.basil;
      expect(Array.isArray(basilCards)).toBe(true);
      expect(basilCards.length).toBeGreaterThan(280);
      const basilSt1 = basilCards.find(c => c.chapter === 'St.Basil' && c.stanza === '1');
      expect(basilSt1).toBeDefined();
      expect(basilSt1.geez_script).toContain('ዘቅዱስ ባስልዮስ');
      expect(basilSt1.tigrinya_script).toContain('{{COUNTRY}}');
      expect(basilSt1.arabic).toContain('الكاهن:');
      const basilSt48 = basilCards.find(c => c.chapter === 'St.Basil' && c.stanza === '48');
      expect(basilSt48).toBeDefined();
      expect(basilSt48.geez_script).toContain('{{PATRIARCH NAME}}');
      expect(basilSt48.amharic_script).toContain('{{BISHOP NAME}}');
      expect(basilSt48.english).toContain('{{PATRIARCH NAME}}');
      expect(basilSt48.arabic).toContain('{{BISHOP NAME}}');
      const basilSt64 = basilCards.find(c => c.chapter === 'St.Basil' && c.stanza === '64');
      expect(basilSt64).toBeDefined();
      expect(basilSt64.english).toContain('{{COUNTRY}}');
      const basilSt132 = basilCards.find(c => c.chapter === 'St.Basil' && c.stanza === '132');
      expect(basilSt132).toBeDefined();
      expect(basilSt132.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      // Unavailable languages on St.Basil-specific cards must remain empty (no AI translation)
      for (const c of basilCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'St.Basil' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'spanish_pr', 'french', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Gregory of Nyssa (ቅዳሴ ጎርጎርዮስ ዘኑሲስ) dataset presence, 7 languages, placeholders, phonetics, and strict No-AI-Translation rule
      const gregoryCards = ctx.window.kidaseData.gregory;
      expect(Array.isArray(gregoryCards)).toBe(true);
      expect(gregoryCards.length).toBeGreaterThan(240);
      const gregorySt2 = gregoryCards.find(c => c.chapter === 'St.Gregory' && c.stanza === '2');
      expect(gregorySt2).toBeDefined();
      expect(gregorySt2.geez_script).toContain('ዘቅዱስ ጎርጎርዮስ');
      expect(gregorySt2.english).toContain('{{COUNTRY}}');
      expect(gregorySt2.spanish_pr).toContain('{{COUNTRY}}');
      expect(gregorySt2.german).toContain('{{COUNTRY}}');
      const gregorySt53 = gregoryCards.find(c => c.chapter === 'St.Gregory' && c.stanza === '53');
      expect(gregorySt53).toBeDefined();
      expect(gregorySt53.geez_script).toContain('{{PATRIARCH NAME}}');
      expect(gregorySt53.amharic_script).toContain('{{BISHOP NAME}}');
      expect(gregorySt53.english).toContain('{{PATRIARCH NAME}}');
      expect(gregorySt53.arabic).toContain('{{BISHOP NAME}}');
      expect(gregorySt53.spanish_pr).toContain('{{PATRIARCH NAME}}');
      expect(gregorySt53.german).toContain('{{BISHOP NAME}}');
      const gregorySt95 = gregoryCards.find(c => c.chapter === 'St.Gregory' && c.stanza === '95');
      expect(gregorySt95).toBeDefined();
      expect(gregorySt95.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      // Unavailable languages on St.Gregory-specific cards must remain empty (and german === '' on §§105-107)
      for (const c of gregoryCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'St.Gregory' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'french', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
          if (['105', '106', '107'].includes(c.stanza)) {
            expect(c.german).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Epiphanius (ቅዳሴ ኤጲፋንዮስ) dataset presence, 5 languages, placeholders, phonetics, and strict No-AI-Translation rule
      const epCards = ctx.window.kidaseData.epiphanius;
      expect(Array.isArray(epCards)).toBe(true);
      expect(epCards.length).toBeGreaterThan(270);
      const epSt1 = epCards.find(c => c.chapter === 'St.Epiphanius' && c.stanza === '1');
      expect(epSt1).toBeDefined();
      expect(epSt1.geez_script).toContain('ዘቅዱስ ኤጲፋንዮስ');
      expect(epSt1.geez_script).toContain('{{PATRIARCH NAME}}');
      expect(epSt1.amharic_script).toContain('{{BISHOP NAME}}');
      expect(epSt1.tigrinya_script).toContain('{{COUNTRY}}');
      expect(epSt1.english).toContain('{{PATRIARCH NAME}}');
      expect(epSt1.arabic).toContain('{{BISHOP NAME}}');
      const epSt105 = epCards.find(c => c.chapter === 'St.Epiphanius' && c.stanza === '105');
      expect(epSt105).toBeDefined();
      expect(epSt105.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      const epSt115 = epCards.find(c => c.chapter === 'St.Epiphanius' && c.stanza === '115');
      expect(epSt115).toBeDefined();
      expect(epSt115.english).toContain('O Master, because You have hid');
      // Unavailable languages on St.Epiphanius-specific cards must remain empty (strict No-AI-Translation rule)
      for (const c of epCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'St.Epiphanius' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'spanish_pr', 'french', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. John Chrysostom (ቅዳሴ ዮሐንስ አፈ ወርቅ) dataset presence, 6 languages, placeholders, phonetics, and strict No-AI-Translation rule
      const chCards = ctx.window.kidaseData.chrysostom;
      expect(Array.isArray(chCards)).toBe(true);
      expect(chCards.length).toBeGreaterThan(270);
      const chSt1 = chCards.find(c => c.chapter === 'Chrysostom' && c.stanza === '1');
      expect(chSt1).toBeDefined();
      expect(chSt1.geez_script).toContain('ዮሐንስ አፈ ወርቅ');
      expect(chSt1.geez_script).toContain('{{PATRIARCH NAME}}');
      expect(chSt1.amharic_script).toContain('{{BISHOP NAME}}');
      expect(chSt1.tigrinya_script).toContain('{{COUNTRY}}');
      expect(chSt1.english).toContain('{{PATRIARCH NAME}}');
      expect(chSt1.arabic).toContain('{{BISHOP NAME}}');
      expect(chSt1.spanish_pr).toContain('{{PATRIARCH NAME}}');
      const chSt88Mercy = chCards.find(c => c.chapter === 'Chrysostom' && c.stanza === '88' && c.english.includes('According to Your mercy'));
      expect(chSt88Mercy).toBeDefined();
      expect(chSt88Mercy.spanish_pr).toBe(''); // Omitted in Puerto Rico Spanish PDF (strict No-AI-Translation rule)
      const chSt89 = chCards.find(c => c.chapter === 'Chrysostom' && c.stanza === '89');
      expect(chSt89).toBeDefined();
      expect(chSt89.geez_script).toContain('ዝኬ ውእቱ ሣህሉ ለእግዚአብሔር ዘፈነወ ወልዶ ዋሕደ ዘያዐትት ኃጢአተ ዓለም');
      const chSt100 = chCards.find(c => c.chapter === 'Chrysostom' && c.stanza === '100');
      expect(chSt100).toBeDefined();
      expect(chSt100.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      // Unavailable languages on Chrysostom-specific cards must remain empty (strict No-AI-Translation rule)
      for (const c of chCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'Chrysostom' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'french', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Cyril (ቅዳሴ ቄርሎስ) dataset presence, 5 languages, placeholders, phonetics, and strict No-AI-Translation rule
      const cyCards = ctx.window.kidaseData.cyril;
      expect(Array.isArray(cyCards)).toBe(true);
      expect(cyCards.length).toBeGreaterThan(270);
      const cySt1 = cyCards.find(c => c.chapter === 'St.Cyril' && c.stanza === '1');
      expect(cySt1).toBeDefined();
      expect(cySt1.geez_script).toContain('ቅዱስ ቄርሎስ');
      expect(cySt1.geez_script).toContain('{{PATRIARCH NAME}}');
      expect(cySt1.amharic_script).toContain('{{BISHOP NAME}}');
      expect(cySt1.tigrinya_script).toContain('{{COUNTRY}}');
      expect(cySt1.english).toContain('{{PATRIARCH NAME}}');
      expect(cySt1.arabic).toContain('{{BISHOP NAME}}');
      const cySt70 = cyCards.find(c => c.chapter === 'St.Cyril' && c.stanza === '70');
      expect(cySt70).toBeDefined();
      expect(cySt70.geez_script).toContain('ሜሎስ ሰይፈ እሳት');
      expect(cySt70.geez_script).toContain('ይረድ ወይምጻእ');
      const cySt88 = cyCards.find(c => c.chapter === 'St.Cyril' && c.stanza === '88');
      expect(cySt88).toBeDefined();
      expect(cySt88.tigrinya_script).toBe(''); // Genuinely omitted in EriOTC (strict No-AI-Translation rule)
      expect(cySt88.tigrinya_phonetic).toBe('');
      const cySt94 = cyCards.find(c => c.chapter === 'St.Cyril' && c.stanza === '94');
      expect(cySt94).toBeDefined();
      expect(cySt94.amharic_script).toContain('ባለመቀላቀልም'); // Fixes Tensae 2010 print typo
      const cySt107 = cyCards.find(c => c.chapter === 'St.Cyril' && c.stanza === '107');
      expect(cySt107).toBeDefined();
      expect(cySt107.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      // Unavailable languages on Cyril-specific cards must remain empty (strict No-AI-Translation rule)
      for (const c of cyCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'St.Cyril' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'spanish_pr', 'french', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Jacob of Serug (ቅዳሴ ያዕቆብ ዘሥሩግ) audited dataset, 5 languages, placeholders, phonetics, and strict No-AI-Translation rule
      const jaCards = ctx.window.kidaseData.jacob;
      expect(Array.isArray(jaCards)).toBe(true);
      expect(jaCards.length).toBe(296);
      expect(jaCards[0].arabic).toContain('قداس القديس يعقوب السروجي');
      expect(jaCards[0].instruction).toContain('Pagumen');
      const jaSt1 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '1');
      expect(jaSt1).toBeDefined();
      expect(jaSt1.geez_script).toContain('ዘቅዱስ ያዕቆብ ኤጲስቆጶስ ዘሥሩግ');
      expect(jaSt1.geez_script).toContain('{{PATRIARCH NAME}}');
      const jaSt4 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '4');
      expect(jaSt4.geez_script).toContain('ወንስእሎ');
      const jaSt20 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '20');
      expect(jaSt20.english).toContain('sent by Your Father');
      expect(jaSt20.arabic).toContain('من قبل أبيك');
      const jaSt22 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '22');
      expect(jaSt22.amharic_script).toContain('ተጠመቅህ');
      const jaSt24 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '24');
      expect(jaSt24.arabic).toContain('من حنان');
      expect(jaSt24.arabic).not.toContain('حنانيا');
      const jaSt53 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '53');
      expect(jaSt53.english).toContain('gate of light');
      expect(jaSt53.english).toContain('[pointing]');
      expect(jaSt53.geez_script).toContain('[እማሬ]');
      expect(jaSt53.tigrinya_script).toContain('[ምልክታ]');
      expect(jaSt53.arabic).toContain('[مشيراً]');
      const jaSt104 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '104');
      expect(jaSt104.tigrinya_script).toContain('ጐይታናን ኣምላኽናን');
      const jaSt108 = jaCards.find(c => c.chapter === 'St.Jacob' && c.stanza === '108');
      expect(jaSt108.english).toContain('guide them that they may reach them');
      const jaEndBanner = jaCards[278];
      expect(jaEndBanner.tigrinya_script).toContain('ተፈጸመ ቅዳሴ ያዕቆብ ዘሥሩግ');
      expect(jaEndBanner.arabic).toContain('تمّ قداس القديس يعقوب السروجي');
      const sharedDialogueStanzas = new Set(['2', '14', '41', '52', '56', '61', '70', '79', '80', '81']);
      for (const c of jaCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'St.Jacob' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          const emptyLangs = sharedDialogueStanzas.has(c.stanza)
            ? ['spanish', 'spanish_pr', 'greek', 'hebrew', 'malayalam']
            : ['spanish', 'spanish_pr', 'french', 'german', 'greek', 'hebrew', 'malayalam'];
          for (const lang of emptyLangs) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Dioscorus (ቅዳሴ ዲዮስቆሮስ) audited dataset, 7 languages, placeholders, phonetics, and strict No-AI-Translation rule
      const dioCards = ctx.window.kidaseData.dioscorus;
      expect(Array.isArray(dioCards)).toBe(true);
      expect(dioCards.length).toBe(253);
      expect(dioCards[0].geez_script).toContain('ቅዳሴ ዘቅዱስ ዲዮስቆሮስ');
      expect(dioCards[0].arabic).toContain('قداس القديس ديوسقوروس');
      expect(dioCards[0].spanish_pr).toContain('LA ANÁFORA DE SAN DIÓSCORO');
      expect(dioCards[0].french).toContain('ANAPHORE DE SAINT DIOSCOROS');
      const dioSt1 = dioCards.find(c => c.chapter === 'Dioscorus' && c.stanza === '1');
      expect(dioSt1).toBeDefined();
      expect(dioSt1.geez_script).toContain('{{PATRIARCH NAME}}');
      expect(dioSt1.geez_script).toContain('{{BISHOP NAME}}');
      expect(dioSt1.amharic_script).toContain('{{BISHOP NAME}}');
      expect(dioSt1.tigrinya_script).toContain('{{COUNTRY}}');
      expect(dioSt1.english).toContain('{{PATRIARCH NAME}}');
      expect(dioSt1.arabic).toContain('{{BISHOP NAME}}');
      expect(dioSt1.spanish_pr).toContain('{{PATRIARCH NAME}}');
      expect(dioSt1.french).toContain('saint Dioscoros');
      const dioSt3 = dioCards.find(c => c.chapter === 'Dioscorus' && c.stanza === '3');
      expect(dioSt3).toBeDefined();
      expect(dioSt3.geez_script).toContain('በትሥልስቱ');
      const dioSt38 = dioCards.find(c => c.chapter === 'Dioscorus' && c.stanza === '38');
      expect(dioSt38).toBeDefined();
      expect(dioSt38.arabic).toBe(''); // Daoud 1959 scan omits book p. 298 (strict No-AI-Translation rule)
      const dioSt77 = dioCards.find(c => c.chapter === 'Dioscorus' && c.stanza === '77');
      expect(dioSt77).toBeDefined();
      expect(dioSt77.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      const dioSt87 = dioCards.find(c => c.chapter === 'Dioscorus' && c.stanza === '87');
      expect(dioSt87).toBeDefined();
      expect(dioSt87.tigrinya_script).toContain('ምፍራህ ስምካውን');
      expect(dioSt87.french).toBe(''); // Omitted in French PDF (strict No-AI-Translation rule)
      for (const c of dioCards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'Dioscorus' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify Anaphora of St. Gregory of Neocaesarea / St. Gregory II (ቅዳሴ ጎርጎርዮስ ካልዕ) audited dataset, 6 languages, placeholders, phonetics, and strict No-AI-Translation rule
      const greg2Cards = ctx.window.kidaseData.gregory2;
      expect(Array.isArray(greg2Cards)).toBe(true);
      expect(greg2Cards.length).toBe(239);
      expect(greg2Cards[0].geez_script).toContain('ቅዳሴ ጎርጎርዮስ ካልዕ');
      expect(greg2Cards[0].arabic).toContain('قداس القديس غريغوريوس الثاني');
      expect(greg2Cards[0].spanish_pr).toContain('LA ANÁFORA DE SAN GREGORIO II');
      expect(greg2Cards[0].french).toBe('');
      const greg2St1 = greg2Cards.find(c => c.chapter === 'Gregory2' && c.stanza === '1');
      expect(greg2St1).toBeDefined();
      expect(greg2St1.geez_script).toContain('{{PATRIARCH NAME}}');
      expect(greg2St1.geez_script).toContain('{{BISHOP NAME}}');
      expect(greg2St1.geez_script).toContain('{{COUNTRY}}');
      expect(greg2St1.amharic_script).toContain('{{BISHOP NAME}}');
      expect(greg2St1.tigrinya_script).toContain('{{COUNTRY}}');
      expect(greg2St1.english).toContain('{{PATRIARCH NAME}}');
      expect(greg2St1.arabic).toContain('{{BISHOP NAME}}');
      expect(greg2St1.spanish_pr).toContain('{{PATRIARCH NAME}}');
      const greg2St6 = greg2Cards.find(c => c.chapter === 'Gregory2' && c.stanza === '6');
      expect(greg2St6).toBeDefined();
      expect(greg2St6.geez_script).toContain('ወ፰ቱ ግሩማን');
      const greg2St55 = greg2Cards.find(c => c.chapter === 'Gregory2' && c.stanza === '55');
      expect(greg2St55).toBeDefined();
      expect(greg2St55.geez_script).toContain('ልደቶ ለክርስቶስ');
      expect(greg2St55.english).toContain('birth of Christ');
      const greg2St63 = greg2Cards.find(c => c.chapter === 'Gregory2' && c.stanza === '63');
      expect(greg2St63).toBeDefined();
      expect(greg2St63.geez_script).toContain('እግዚኦ መሐረነ ክርስቶስ');
      expect(greg2St63.english).toContain('3 times in a loud chant');
      expect(greg2St63.english).toContain('15 times in a low chant');
      for (const c of greg2Cards) {
        const phon = `${c.geez_phonetic || ''} ${c.amharic_phonetic || ''} ${c.tigrinya_phonetic || ''}`;
        expect(phon).not.toMatch(/räre/i);
        expect(phon).not.toMatch(/[\u1200-\u135A\u1369-\u137C]/);
        if (c.chapter === 'Gregory2' && !c.stanza.startsWith('Melk') && c.stanza !== 'End') {
          for (const lang of ['spanish', 'french', 'german', 'greek', 'hebrew', 'malayalam']) {
            expect(c[lang]).toBe('');
          }
        }
      }

      // Verify minimal Anaphora card display prefixes (no "St." prefix) across all Anaphoras
      expect(app.getPrayerLabel({ chapter: 'St.Mary', stanza: '1' }, true)).toBe('Mary-1');
      expect(app.getPrayerLabel({ chapter: 'St.Athanasius', stanza: '1' }, true)).toBe('Athanasius-1');
      expect(app.getPrayerLabel({ chapter: 'St.Basil', stanza: '1' }, true)).toBe('Basil-1');
      expect(app.getPrayerLabel({ chapter: 'St.Gregory', stanza: '1' }, true)).toBe('Gregory-1');
      expect(app.getPrayerLabel({ chapter: 'St.Epiphanius', stanza: '1' }, true)).toBe('Epiphanius-1');
      expect(app.getPrayerLabel({ chapter: 'Chrysostom', stanza: '1' }, true)).toBe('Chrysostom-1');
      expect(app.getPrayerLabel({ chapter: 'St.Cyril', stanza: '1' }, true)).toBe('Cyril-1');
      expect(app.getPrayerLabel({ chapter: 'St.Jacob', stanza: '1' }, true)).toBe('Jacob-1');
      expect(app.getPrayerLabel({ chapter: 'Dioscorus', stanza: '1' }, true)).toBe('Dioscorus-1');
      expect(app.getPrayerLabel({ chapter: 'Gregory2', stanza: '1' }, true)).toBe('Gregory2-1');

      // Verify chant recognition & Ge'ez phonetic filtering work seamlessly on the consolidated card
      const melkaCard = {
        english: '፨ Priest (People repeat): O Lord, have compassion on us, Christ. (3x)\n፨ Priest (People repeat): For the sake of Mary, have compassion on us, Christ. (3x)',
        geez_script: '፨ ካህን (ሕዝብ ከማሁ)፤ እግዚኦ መሐረነ ክርስቶስ። (፫ተ ጊዜ)\n፨ ካህን (ሕዝብ ከማሁ)፤ በእንተ ማርያም መሐረነ ክርስቶስ። (፫ተ ጊዜ)',
        geez_phonetic: "፨ kahn (ḥzb kemahu): 'igzī'o meḥarene krstos. (selestute gīzé)\n፨ kahn (ḥzb kemahu): be'inte maryam meḥarene krstos. (selestute gīzé)"
      };
      expect(app.isChantStanza({ geez_script: melkaCard.geez_script })).toBe(true);
      expect(app.isChantStanza({ english: melkaCard.english })).toBe(true);
      const filteredPhonetic = app.filterGeezPhoneticForPeople(melkaCard.geez_phonetic, melkaCard);
      expect(filteredPhonetic).toContain("'igzī'o meḥarene krstos");
      expect(filteredPhonetic).toContain("be'inte maryam meḥarene krstos");
    });
  });
});


