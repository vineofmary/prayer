import fs from 'fs';
import path from 'path';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

function loadBrowserScriptIntoWindow(relPath) {
  const fullPath = path.resolve(process.cwd(), relPath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const fn = new Function('window', 'document', `${raw}\n` +
    `if (typeof WeahaduBibleService !== 'undefined') { window.WeahaduBibleService = WeahaduBibleService; globalThis.WeahaduBibleService = WeahaduBibleService; }\n` +
    `if (typeof typicalPsalms !== 'undefined') { window.typicalPsalms = typicalPsalms; globalThis.typicalPsalms = typicalPsalms; }\n` +
    `if (typeof TYPICAL_PSALMS !== 'undefined') { window.TYPICAL_PSALMS = TYPICAL_PSALMS; globalThis.TYPICAL_PSALMS = TYPICAL_PSALMS; }\n` +
    `if (typeof prayers !== 'undefined') { window.prayers = prayers; globalThis.prayers = prayers; }\n` +
    `if (typeof songs !== 'undefined') { window.songs = songs; globalThis.songs = songs; }\n` +
    `if (typeof kidaseData !== 'undefined') { window.kidaseData = kidaseData; globalThis.kidaseData = kidaseData; }\n`
  );
  fn(window, document);
}

describe('Canonical 1938 AD EOTC Annual Lectionary (All 13 Months / 366 Days)', () => {
  let app;

  beforeAll(async () => {
    const assetsRoot = path.resolve(process.cwd(), 'app/src/main/assets');
    globalThis.fetch = async (urlStr) => {
      let cleanRel = String(urlStr);
      try {
        if (/^https?:\/\//i.test(cleanRel)) {
          const parsed = new URL(cleanRel);
          cleanRel = parsed.pathname;
        }
      } catch (_) {}
      cleanRel = decodeURIComponent(cleanRel.replace(/^\.?\/+/, '').split('?')[0]);
      // Serve only canon.json and modular per-book JSON files (skip huge 40MB+ monolithic root bible/*.json files)
      const isAllowedModularFile =
        cleanRel === 'bible/canon.json' ||
        /^bible\/[^/]+\/(?:books\/)?[^/]+\.json$/i.test(cleanRel);
      const targetPath = path.join(assetsRoot, cleanRel);
      if (!isAllowedModularFile || !fs.existsSync(targetPath)) {
        return { ok: false, status: 404, json: async () => null };
      }
      const txt = fs.readFileSync(targetPath, 'utf8');
      return {
        ok: true,
        status: 200,
        json: async () => JSON.parse(txt),
      };
    };
    window.fetch = globalThis.fetch;

    loadBrowserScriptIntoWindow('app/src/main/assets/js/prayers.js');
    loadBrowserScriptIntoWindow('app/src/main/assets/js/songs.js');
    loadBrowserScriptIntoWindow('app/src/main/assets/js/typical_psalms.js');
    loadBrowserScriptIntoWindow('app/src/main/assets/js/eotc_lectionary.js');
    loadBrowserScriptIntoWindow('app/src/main/assets/js/bible_service.js');
    app = loadApp();
    await window.WeahaduBibleService.init();
  });

  afterEach(async () => {
    app.clearCustomDateTimeOverride({ render: false });
    const pd = document.getElementById('prayer-display');
    if (pd) pd.innerHTML = '';
    // Yield one macrotask so V8 runs ClearKeptObjects() and releases happy-dom WeakRef NodeList caches between tests
    await new Promise(resolve => setImmediate(resolve));
  });

  function ethToGregDate(ethY, ethM, ethD, { forWazemaEvening = false, hours = 8, minutes = 0 } = {}) {
    const g = window.ethiopianToGregorian(ethY, ethM, ethD, { forWazemaEvening });
    return new Date(g.year, g.month - 1, g.day, hours, minutes, 0);
  }

  describe('Dataset Completeness & 1938 AD Scan Verification (All 366 Days: 1/1–13/6)', () => {
    it('contains all 366 Ethiopian calendar days across all 13 months (Meskerem 1 through Pagumen 6)', () => {
      const keys = Object.keys(window.EOTC_LECTIONARY);
      expect(keys).toHaveLength(366);

      for (let m = 1; m <= 12; m++) {
        for (let d = 1; d <= 30; d++) {
          const entry = window.getEotcLectionaryEntry(m, d);
          expect(entry, `Missing entry for ${m}/${d}`).toBeTruthy();
          expect(entry.qidase, `Missing qidase for ${m}/${d}`).toBeTruthy();
          expect(entry.qidase.sets.length).toBeGreaterThanOrEqual(1);
        }
      }
      for (let d = 1; d <= 6; d++) {
        const entry = window.getEotcLectionaryEntry(13, d);
        expect(entry, `Missing entry for 13/${d}`).toBeTruthy();
        expect(entry.qidase.sets.length).toBeGreaterThanOrEqual(1);
      }
    });

    it('validates all ~4,145 Scripture & LXX Psalm references across all 366 days', () => {
      for (const [dayKey, entry] of Object.entries(window.EOTC_LECTIONARY)) {
        for (const r of entry.morning) {
          expect(typeof r).toBe('string');
          expect(r.trim().length).toBeGreaterThan(2);
        }
        if (entry.matins) {
          if (entry.matins.psalmLxx !== null) {
            const mt = window.convertLxxPsalmRefToMt(entry.matins.psalmLxx, app.getMtFromLxx);
            expect(mt, `Invalid matins.psalmLxx on ${dayKey}: ${entry.matins.psalmLxx}`).toMatch(/^Psalms \d+:\d+/);
          }
          if (entry.matins.gospel !== null) {
            expect(entry.matins.gospel).toMatch(/^(?:Matthew|Mark|Luke|John)\s+\d+:\d+/);
          }
        }
        for (const field of ['pauline', 'universal', 'acts']) {
          expect(typeof entry.qidase[field], `Missing qidase.${field} on ${dayKey}`).toBe('string');
          expect(entry.qidase[field].trim().length).toBeGreaterThan(3);
        }
        for (const s of entry.qidase.sets) {
          const mt = window.convertLxxPsalmRefToMt(s.psalmLxx, app.getMtFromLxx);
          expect(mt, `Invalid qidase psalmLxx on ${dayKey}: ${s.psalmLxx}`).toMatch(/^Psalms \d+:\d+/);
          expect(s.gospel, `Invalid qidase gospel on ${dayKey}: ${s.gospel}`).toMatch(/^(?:Matthew|Mark|Luke|John)\s+\d+:\d+/);
        }
        for (const r of entry.evening) {
          expect(typeof r).toBe('string');
          expect(r.trim().length).toBeGreaterThan(2);
        }
      }
    });

    it('includes authoritative 1938 AD Yä-Betä Krəstiyan Ṣälot scan corrections across all 13 months', () => {
      // Sep–Nov (Book pp. 139–141)
      expect(window.getEotcLectionaryEntry(1, 3).morning).toContain('Acts 2:22-47');
      expect(window.getEotcLectionaryEntry(1, 13).evening).toContain('Acts 16:1-15');
      expect(window.getEotcLectionaryEntry(1, 16).morning).toContain('Matthew 22');
      expect(window.getEotcLectionaryEntry(1, 16).evening).toContain('Matthew 23');
      expect(window.getEotcLectionaryEntry(1, 17).matins.gospel).toBe('Matthew 5:1-17');
      expect(window.getEotcLectionaryEntry(1, 20).evening).toContain('Matthew 28');
      expect(window.getEotcLectionaryEntry(1, 25).evening).toContain('Romans 8:18-39');
      expect(window.getEotcLectionaryEntry(2, 4).morning).toContain('Exodus 16');
      expect(window.getEotcLectionaryEntry(2, 9).evening).toContain('1 Corinthians 15:33-End');
      expect(window.getEotcLectionaryEntry(2, 10).qidase.sets[0].gospel).toBe('Mark 13:9-End');
      expect(window.getEotcLectionaryEntry(2, 12).matins.psalmLxx).toBe('88:9-10');
      expect(window.getEotcLectionaryEntry(2, 16).morning).toContain('John 3');
      expect(window.getEotcLectionaryEntry(2, 17).morning).toContain('John 5');
      expect(window.getEotcLectionaryEntry(2, 20).morning).toContain('John 11');
      expect(window.getEotcLectionaryEntry(2, 25).qidase.pauline).toBe('Ephesians 6:14-End');
      expect(window.getEotcLectionaryEntry(2, 25).qidase.sets[0].gospel).toBe('Matthew 5:1-17');
      expect(window.getEotcLectionaryEntry(3, 18).qidase.pauline).toBe('Titus 2:1-End');
      expect(window.getEotcLectionaryEntry(3, 20).qidase.universal).toBe('1 Peter 5:1-End');
      expect(window.getEotcLectionaryEntry(3, 20).evening).toContain('Hebrews 12');

      // Dec–Aug (Book pp. 141–150 & Festal Tables pp. 159–164)
      expect(window.getEotcLectionaryEntry(3, 22).evening).toContain('Mark 10');
      expect(window.getEotcLectionaryEntry(3, 26).evening).toContain('1 Peter 4:12-19');
      expect(window.getEotcLectionaryEntry(4, 23).matins.gospel).toBe('Matthew 22:41-End'); // King David Matins Gospel restored
      expect(window.getEotcLectionaryEntry(4, 27).qidase.pauline).toBe('Romans 16:17-End');
      expect(window.getEotcLectionaryEntry(4, 29).qidase.anaphora).toBe(14); // Genna: St. Gregory II
      expect(window.getEotcLectionaryEntry(5, 5).morning).toEqual(['1 Samuel 6', '1 Corinthians 2', 'Matthew 22']);
      expect(window.getEotcLectionaryEntry(5, 7).evening).toEqual(['1 Samuel 10', '1 Corinthians 6', 'Matthew 26']);
      expect(window.getEotcLectionaryEntry(5, 11).qidase.anaphora).toBe(9); // Timket: St. Epiphanius
      expect(window.getEotcLectionaryEntry(5, 21).matins.gospel).toBe('Luke 1:39-57'); // Aster'eyo Maryam Matins Gospel restored
      expect(window.getEotcLectionaryEntry(5, 22).qidase.pauline).toBe('Ephesians 6:10-End');
      expect(window.getEotcLectionaryEntry(6, 14).evening).toContain('2 Kings 1');
      expect(window.getEotcLectionaryEntry(6, 18).morning).toContain('2 Kings 7');
      expect(window.getEotcLectionaryEntry(6, 28).qidase.pauline).toBe('Hebrews 11:8-22');
      expect(window.getEotcLectionaryEntry(7, 2).qidase.sets[0].psalmLxx).toBe('36:30-31');
      expect(window.getEotcLectionaryEntry(7, 7).qidase.universal).toBe('1 John 2:14-20');
      expect(window.getEotcLectionaryEntry(8, 3).qidase.pauline).toBe('Galatians 1:20-2:6');
      expect(window.getEotcLectionaryEntry(8, 23).evening).toContain('Ecclesiastes 9');
      expect(window.getEotcLectionaryEntry(8, 25).morning).toContain('Ecclesiastes 12');
      expect(window.getEotcLectionaryEntry(8, 25).evening).toContain('Jeremiah 1');
      expect(window.getEotcLectionaryEntry(9, 8).evening).toContain('Jeremiah 25');
      expect(window.getEotcLectionaryEntry(9, 25).qidase.sets[0].gospel).toBe('Mark 15:40-42');
      expect(window.getEotcLectionaryEntry(9, 28).morning).toContain('Ezekiel 7');
      expect(window.getEotcLectionaryEntry(10, 15).qidase.pauline).toBe('Ephesians 6:10-End');
      expect(window.getEotcLectionaryEntry(10, 23).morning).toContain('Luke 12:1-31');
      expect(window.getEotcLectionaryEntry(10, 23).evening).toContain('Luke 12:32-59');
      expect(window.getEotcLectionaryEntry(10, 28).qidase.sets[0].gospel).toBe('Mark 3:23-32');
      expect(window.getEotcLectionaryEntry(11, 1).qidase.acts).toBe('Acts 9:36-End');
      expect(window.getEotcLectionaryEntry(11, 24).morning).toContain('Judith 16');
      expect(window.getEotcLectionaryEntry(11, 24).evening).toContain('Wisdom of Solomon 1');
      expect(window.getEotcLectionaryEntry(11, 26).evening).toContain('Galatians 6');
      expect(window.getEotcLectionaryEntry(12, 3).evening).toContain('Colossians 4');
      expect(window.getEotcLectionaryEntry(12, 10).evening).toContain('2 Timothy 2');
      expect(window.getEotcLectionaryEntry(12, 11).evening).toContain('2 Timothy 4');
      expect(window.getEotcLectionaryEntry(12, 22).evening).toContain('Hebrews 12');
    });

    it('maps Anaphora 2 (Our Lord) to "lord", Anaphora 4 (St. Mary) to "mary", Anaphora 5 (The 300) to "the300", Anaphora 6 (St. Athanasius) to "athanasius", Anaphora 7 (St. Basil) to "basil", Anaphora 8 (St. Gregory of Nyssa) to "gregory", Anaphora 9 (St. Epiphanius) to "epiphanius", Anaphora 10 (St. John Chrysostom) to "chrysostom", Anaphora 11 (St. Cyril) to "cyril", Anaphora 12 (St. Jacob of Serug) to "jacob", Anaphora 13 (St. Dioscorus) to "dioscorus", Anaphora 14 (St. Gregory of Neocaesarea) to "gregory2", and defaults unbundled Anaphoras to "apostles"', () => {
      expect(window.resolveAppAnaphoraKey(2)).toBe('lord');
      expect(window.resolveAppAnaphoraKey(4)).toBe('mary');
      expect(window.resolveAppAnaphoraKey(5)).toBe('the300');
      expect(window.resolveAppAnaphoraKey(6)).toBe('athanasius');
      expect(window.resolveAppAnaphoraKey(7)).toBe('basil');
      expect(window.resolveAppAnaphoraKey(8)).toBe('gregory');
      expect(window.resolveAppAnaphoraKey(9)).toBe('epiphanius');
      expect(window.resolveAppAnaphoraKey(10)).toBe('chrysostom');
      expect(window.resolveAppAnaphoraKey(11)).toBe('cyril');
      expect(window.resolveAppAnaphoraKey(12)).toBe('jacob');
      expect(window.resolveAppAnaphoraKey(13)).toBe('dioscorus');
      expect(window.resolveAppAnaphoraKey(14)).toBe('gregory2');
      expect(window.resolveAppAnaphoraKey(1)).toBe('apostles');
      expect(window.resolveAppAnaphoraKey(null)).toBe('apostles');
      for (const id of [3]) {
        expect(window.resolveAppAnaphoraKey(id)).toBe('apostles');
      }
      // Feast of St. Michael the Archangel (Megabit 12 = 7/12) and Meskerem 3 (1/3) appoint Anaphora 12 (St. Jacob of Serug)
      expect(window.getEotcLectionaryEntry(7, 12).qidase.anaphora).toBe(12);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(7, 12).qidase.anaphora)).toBe('jacob');
      expect(window.getEotcLectionaryEntry(1, 3).qidase.anaphora).toBe(12);
      // Hidar 6 (3/6, Qosquam) appoints Anaphora 2 (Our Lord)
      expect(window.getEotcLectionaryEntry(3, 6).qidase.anaphora).toBe(2);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(3, 6).qidase.anaphora)).toBe('lord');
      // Hidar 8 (3/8, Four Living Creatures) & Meskerem 21 (1/21) appoint Anaphora 5 (The 300)
      expect(window.getEotcLectionaryEntry(3, 8).qidase.anaphora).toBe(5);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(3, 8).qidase.anaphora)).toBe('the300');
      expect(window.getEotcLectionaryEntry(1, 21).qidase.anaphora).toBe(5);
      // Ginbot 7 (9/7, St. Athanasius) & Hamle 15 (11/15) appoint Anaphora 6 (St. Athanasius)
      expect(window.getEotcLectionaryEntry(9, 7).qidase.anaphora).toBe(6);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(9, 7).qidase.anaphora)).toBe('athanasius');
      expect(window.getEotcLectionaryEntry(11, 15).qidase.anaphora).toBe(6);
      // Meskerem 11 (1/11) & Meskerem 13 (1/13, Miracle of St. Basil) appoint Anaphora 7 (St. Basil)
      expect(window.getEotcLectionaryEntry(1, 11).qidase.anaphora).toBe(7);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(1, 11).qidase.anaphora)).toBe('basil');
      expect(window.getEotcLectionaryEntry(1, 13).qidase.anaphora).toBe(7);
      // Tikimt 12 (2/12) & Tir 5 (5/5) appoint Anaphora 8 (St. Gregory of Nyssa)
      expect(window.getEotcLectionaryEntry(2, 12).qidase.anaphora).toBe(8);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(2, 12).qidase.anaphora)).toBe('gregory');
      expect(window.getEotcLectionaryEntry(5, 5).qidase.anaphora).toBe(8);
      // Ginbot 17 (9/17, Feast of St. Epiphanius) & Tir 11 (5/11, Timket) appoint Anaphora 9 (St. Epiphanius)
      expect(window.getEotcLectionaryEntry(9, 17).qidase.anaphora).toBe(9);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(9, 17).qidase.anaphora)).toBe('epiphanius');
      expect(window.getEotcLectionaryEntry(5, 11).qidase.anaphora).toBe(9);
      // Meskerem 17 (1/17, Feast of Meskel) & Ginbot 27 (9/27) appoint Anaphora 10 (St. John Chrysostom)
      expect(window.getEotcLectionaryEntry(1, 17).qidase.anaphora).toBe(10);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(1, 17).qidase.anaphora)).toBe('chrysostom');
      expect(window.getEotcLectionaryEntry(9, 27).qidase.anaphora).toBe(10);
      // Hamle 3 (11/3, Feast of St. Cyril) & Meskerem 12 (1/12) appoint Anaphora 11 (St. Cyril)
      expect(window.getEotcLectionaryEntry(11, 3).qidase.anaphora).toBe(11);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(11, 3).qidase.anaphora)).toBe('cyril');
      expect(window.getEotcLectionaryEntry(1, 12).qidase.anaphora).toBe(11);
      // Meskerem 9 (1/9) & Pagumen 3 (13/3, St. Raphael) appoint Anaphora 13 (St. Dioscorus)
      expect(window.getEotcLectionaryEntry(1, 9).qidase.anaphora).toBe(13);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(1, 9).qidase.anaphora)).toBe('dioscorus');
      expect(window.getEotcLectionaryEntry(13, 3).qidase.anaphora).toBe(13);
      // Tahsas 29 (4/29, Feast of the Nativity / Genna) appoints Anaphora 14 (St. Gregory of Neocaesarea)
      expect(window.getEotcLectionaryEntry(4, 29).qidase.anaphora).toBe(14);
      expect(window.resolveAppAnaphoraKey(window.getEotcLectionaryEntry(4, 29).qidase.anaphora)).toBe('gregory2');
    });
  });

  describe('LXX -> MT Psalm Conversion & 6:00 PM (Wazema) Liturgical Day Transition', () => {
    it('converts Septuagint Misbak references accurately to NKJV/MT numbering', () => {
      expect(window.convertLxxPsalmRefToMt('83:6-7', app.getMtFromLxx)).toBe('Psalms 84:6-7');
      expect(window.convertLxxPsalmRefToMt('113:22-23', app.getMtFromLxx)).toBe('Psalms 115:14-15');
      expect(window.convertLxxPsalmRefToMt('115:6-7', app.getMtFromLxx)).toBe('Psalms 116:15-16');
      expect(window.convertLxxPsalmRefToMt('147:1-2', app.getMtFromLxx)).toBe('Psalms 147:12-13');
      expect(window.convertLxxPsalmRefToMt('1:2-3', app.getMtFromLxx)).toBe('Psalms 1:2-3');
    });

    it('treats 6:00 PM (18:00) as the start of the next liturgical day across Calendar, Wudasie, Se\'atat, and Qidase', () => {
      // Saturday, Sep 26, 2026 at 5:59 PM -> still Saturday (Meskerem 16 = 1/16, 2014 Gitsawe A-2 Our Lord -> 'lord')
      const satBefore6pm = new Date(2026, 8, 26, 17, 59, 0);
      app.setCustomDateTimeOverride(satBefore6pm);

      const ethBefore = app.computeEthiopianDate(app.getEffectiveDate());
      expect(ethBefore.ethMonth).toBe(1);
      expect(ethBefore.ethDay).toBe(16);
      expect(ethBefore.isWazemaEvening).toBe(false);

      let snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.selectedAnaphora).toBe('lord'); // 2014 1/16 is A-2 (Anaphora of Our Lord -> 'lord')
      expect(snap.kidaseLectionaryRefs.pauline).toBe('1 Corinthians 3:10-18');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('John 9:1-12');

      // Saturday, Sep 26, 2026 at 6:01 PM -> Sunday (Meskerem 17 = 1/17 Meskel!, A-10 -> 'chrysostom')
      const satAfter6pm = new Date(2026, 8, 26, 18, 1, 0);
      app.setCustomDateTimeOverride(satAfter6pm);

      const ethAfter = app.computeEthiopianDate(app.getEffectiveDate());
      expect(ethAfter.ethMonth).toBe(1);
      expect(ethAfter.ethDay).toBe(17);
      expect(ethAfter.isWazemaEvening).toBe(true);

      const litDay = app.getLiturgicalDateObject(app.getEffectiveDate());
      expect(litDay.getDay()).toBe(0); // Sunday!

      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.selectedAnaphora).toBe('chrysostom'); // 1/17 is A-10 (Anaphora of St. John Chrysostom -> 'chrysostom')
      expect(snap.kidaseLectionaryRefs.morningPsalm).toBe('Psalms 60:4-5'); // 2014 Matins Ps 59:4-5 LXX
      expect(snap.kidaseLectionaryRefs.morningGospel).toBe('John 3:14-22');
      expect(snap.kidaseLectionaryRefs.pauline).toBe('1 Timothy 5:9-16');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('Matthew 8:16-28');
      expect(snap.kidaseLectionaryRefs.eveningPsalm).toBe('Psalms 56:6-7'); // 2014 Vespers Ps 55:6-7 LXX
      expect(snap.kidaseLectionaryRefs.eveningGospel).toBe('John 7:1-6');
    });

    it('round-trips Ethiopian <-> Gregorian dates before and after 6:00 PM across the full year', () => {
      for (const [m, d] of [[1, 17], [4, 29], [5, 11], [8, 23], [11, 24], [12, 16]]) {
        const gregDay = ethToGregDate(2019, m, d, { forWazemaEvening: false, hours: 9, minutes: 0 });
        const backDay = app.computeEthiopianDate(gregDay);
        expect(backDay.ethYear).toBe(2019);
        expect(backDay.ethMonth).toBe(m);
        expect(backDay.ethDay).toBe(d);

        const gregEve = ethToGregDate(2019, m, d, { forWazemaEvening: true, hours: 19, minutes: 30 });
        const backEve = app.computeEthiopianDate(gregEve);
        expect(backEve.ethYear).toBe(2019);
        expect(backEve.ethMonth).toBe(m);
        expect(backEve.ethDay).toBe(d);
        expect(backEve.isWazemaEvening).toBe(true);
      }
    });
  });

  describe('Ordinary Matins Fallback, Multi-Reading Set Switcher & Header Clock UI', () => {
    it('populates full 2013/14 Patriarchate Matins, Qidase & Vespers readings on ordinary weekdays (e.g. 1/3 in 2018 E.C.)', () => {
      // Meskerem 3, 2018 E.C. is Saturday (ordinary fixed day -> Daily 2014 is primary)
      const greg = ethToGregDate(2018, 1, 3, { forWazemaEvening: false, hours: 7, minutes: 30 });
      app.setCustomDateTimeOverride(greg);

      const snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.kidaseLectionaryRefs.morningPsalm).toBe('Psalms 4:2-3');
      expect(snap.kidaseLectionaryRefs.morningGospel).toBe('Matthew 3:7-10');
      expect(snap.kidaseLectionaryRefs.pauline).toBe('2 Thessalonians 3:13-End');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('Matthew 18:18-23');
      expect(snap.kidaseLectionaryRefs.eveningPsalm).toBe('Psalms 55:17-18');
      expect(snap.kidaseLectionaryRefs.eveningGospel).toBe('Matthew 11:15-20');
    });

    it('switches Qidase reading profiles cleanly on multi-reading feast & Sunday days (e.g. 1/17 Meskel & 2/6)', () => {
      // Meskerem 17, 2019 E.C. is a Sunday Meskel -> exposes Default, Alternative (ዓዲ), and Sunday (Meskel Sunday)
      const meskelGreg = ethToGregDate(2019, 1, 17, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(meskelGreg);

      const meskelProfiles = app.getActiveKidaseProfilesForDate();
      expect(meskelProfiles.map(p => p.shortLabel)).toEqual(['Default', 'Alternative', 'Sunday']);

      let snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.kidaseLectionaryRefs.psalm).toBe('Psalms 60:4-5');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('Matthew 8:16-28');

      // Switch to Alternative (ዓዲ) on Meskel (1/17) -> Ps 131:6-7 LXX (Psalms 132:6-7) & John 19:25-28
      app.selectKidaseReadingSet(1);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.selectedKidaseReadingSetIndex).toBe(1);
      expect(snap.kidaseLectionaryRefs.psalm).toBe('Psalms 132:6-7');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('John 19:25-28');

      // Switch to Meskel Sunday seasonal profile -> 1 Corinthians 1:10-End & Mark 8:27-End
      app.selectKidaseReadingSet(2);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.selectedKidaseReadingSetIndex).toBe(2);
      expect(snap.kidaseLectionaryRefs.pauline).toBe('1 Corinthians 1:10-End');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('Mark 8:27-End');

      // Check Tikimt 6 = 2/6 (2014 Primary A-4 St. Mary + 1938 Prayer Book alternate for Prophetess Hannah)
      const tikimt6Greg = ethToGregDate(2019, 2, 6, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(tikimt6Greg);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.selectedAnaphora).toBe('mary');
      expect(snap.kidaseLectionaryRefs.pauline).toBe('1 Timothy 5:5-10');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('Matthew 10:32-End');

      const tikimt6Profiles = app.getActiveKidaseProfilesForDate();
      expect(tikimt6Profiles[0].shortLabel).toBe('Default');
      // 1938 Prayer Book set for Prophetess Hannah on Tikimt 6 has a genuine Gospel book difference (Luke 2:36-39)
      const legacyIdx = tikimt6Profiles.findIndex(p => p.shortLabel === '1938 Prayer Book');
      expect(legacyIdx).toBeGreaterThan(0);
      app.selectKidaseReadingSet(legacyIdx);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.selectedKidaseReadingSetIndex).toBe(legacyIdx);
      expect(snap.kidaseLectionaryRefs.psalm).toBe('Psalms 113:9');
      expect(snap.kidaseLectionaryRefs.gospel).toBe('Luke 2:36-39');
    });

    it('renders Church Date prefix, accurate liturgical hours (Dawn / 1st–12th Hour / Compline / Midnight), clock right of Hour, and English-only Feast Day prefix', () => {
      // Verify exact Ethiopian / Biblical liturgical hour mapping (fixing +1 off-by-one bug)
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 6, 30, 0)).hourLabel).toBe('Dawn');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 7, 15, 0)).hourLabel).toBe('1st Hour');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 9, 0, 0)).hourLabel).toBe('3rd Hour');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 12, 0, 0)).hourLabel).toBe('6th Hour');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 15, 0, 0)).hourLabel).toBe('9th Hour');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 17, 0, 0)).hourLabel).toBe('11th Hour');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 18, 47, 0)).hourLabel).toBe('12th Hour');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 19, 0, 0)).hourLabel).toBe('Compline');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 23, 30, 0)).hourLabel).toBe('Compline');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 0, 15, 0)).hourLabel).toBe('Midnight');
      expect(app.getLiturgicalHourInfo(new Date(2026, 11, 20, 5, 45, 0)).hourLabel).toBe('Midnight');

      app.renderLiturgicalCalendarBar();
      const bar = document.getElementById('liturgical-calendar-bar');
      expect(bar).toBeTruthy();

      const datePrefix = bar.querySelector('.cal-date-prefix');
      const hourBtn = bar.querySelector('[data-cal-action="hour"]');
      const clockBtn = bar.querySelector('[data-cal-action="datetime"]');
      expect(datePrefix?.textContent.trim()).toBe('Church Date:');
      expect(hourBtn).toBeTruthy();
      expect(clockBtn).toBeTruthy();
      expect(clockBtn.textContent.trim()).toBe(''); // icon-only, no word text
      expect(clockBtn.querySelector('svg')).toBeTruthy();
      expect(hourBtn.nextElementSibling).toBe(clockBtn);
      expect(clockBtn.classList.contains('is-overridden')).toBe(false);

      // Activate override -> adds .is-overridden state
      app.setCustomDateTimeOverride(new Date(2026, 9, 15, 9, 0, 0));
      const clockBtnAfter = bar.querySelector('[data-cal-action="datetime"]');
      expect(clockBtnAfter.classList.contains('is-overridden')).toBe(true);

      // Ordinary day (Tikimt 5, 2019 ዓ.ም.) -> no feast day line in header
      const ordinaryDay = ethToGregDate(2019, 2, 5, { forWazemaEvening: false, hours: 9, minutes: 0 });
      app.setCustomDateTimeOverride(ordinaryDay);
      expect(bar.querySelector('.cal-feast-desktop')).toBeNull();
      const mobileFeastOrd = document.getElementById('header-feast-mobile-line');
      expect(mobileFeastOrd).toBeTruthy();
      expect(mobileFeastOrd.hidden).toBe(true);

      // Feast day (Tikimt 29, 2019 ዓ.ም.) -> displays "Feast Day: Feast of God the Son" (English-only, no Ge'ez text) in desktop & mobile header elements
      const tikimt29 = ethToGregDate(2019, 2, 29, { forWazemaEvening: false, hours: 9, minutes: 0 });
      app.setCustomDateTimeOverride(tikimt29);
      const desktopFeastEl = bar.querySelector('.cal-feast-desktop');
      expect(desktopFeastEl).toBeTruthy();
      expect(desktopFeastEl.textContent.trim()).toBe('Feast Day: Feast of God the Son');
      expect(desktopFeastEl.textContent).not.toContain('በዓለ ወልድ');
      const mobileFeastEl = document.getElementById('header-feast-mobile-line');
      expect(mobileFeastEl.hidden).toBe(false);
      expect(mobileFeastEl.textContent.trim()).toBe('Feast Day: Feast of God the Son');
      expect(mobileFeastEl.textContent).not.toContain('በዓለ ወልድ');
    });

    it('renders Morning/Sunset Daily Readings with 5 PM auto-switch, pill toggle, day arrows, Ge\'ez year, Feast subtitle, and Se\'atat-style subsection titles', async () => {
      const toggleLabel = document.querySelector('#show-daily-lectionary-toggle')?.parentElement?.textContent || '';
      expect(toggleLabel).toContain('Daily Readings | ምንባባት ዘለለዕለቱ');
      expect(toggleLabel).not.toContain('ዘየዕለቱ');

      // 1. Before 5:00 PM (8:00 AM on Meskerem 1, 2019 ዓ.ም. — Feast of Ethiopian New Year / St. John the Baptist)
      const meskerem1Morning = ethToGregDate(2019, 1, 1, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(meskerem1Morning, { render: false });
      app.setDailyLectionaryPeriod(null, { render: false });
      app.stepDailyLectionaryDayOffset(0, { reset: true, render: false });

      expect(app.getEffectiveDailyLectionaryPeriod()).toBe('morning');
      const morningCalls = [];
      app.renderDailyLectionarySection((title, isCollapsible, meta, options) => morningCalls.push({ title, isCollapsible, meta, options }));

      expect(morningCalls[0].title).toBe('Daily Scripture Readings');
      expect(morningCalls[0].meta.date).toBe('Meskerem 1, 2019 ዓ.ም. | መስከረም ፩፣ ፳፻፲፱ ዓ.ም.');
      expect(morningCalls[0].meta.feast).toBe('Head of the Year (New Year) & St. John the Baptist | ርእሰ ዐውደ ዓመት ወዮሐንስ መጥምቅ');
      expect(morningCalls[0].meta.customElement).toBeTruthy();

      const morningTitles = morningCalls.map(c => c.title);
      expect(morningTitles).toContain('→ <i>Matins</i> (Psalm 65:11) | ምስባክ ዘነግህ');
      expect(morningTitles).toContain('→ <i>Matins</i> (Luke 4:16-23) | ወንጌል ዘነግህ');
      expect(morningCalls[1].options?.leadingBadgeLabel).toBe('FEAST');
      expect(morningCalls[1].options?.leadingBadgeVariant).toBe('feast');
      expect(morningCalls[2].options?.leadingBadgeLabel).toBe('FEAST');
      expect(morningCalls[2].options?.leadingBadgeVariant).toBe('feast');
      expect(morningTitles.some(t => t.includes('ዘሠርክ'))).toBe(false);

      // Verify actual rendered DOM on a feast day with BOTH continuous Morning Readings and Festal Matins (Tikimt 29)
      const tikimt29Morning = ethToGregDate(2019, 2, 29, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(tikimt29Morning, { render: false });
      await app.renderPrayers();
      const renderedSubsections = Array.from(document.querySelectorAll('#prayer-display .section-title.sub-section-title'));
      const matinsHeaders = renderedSubsections.filter(el => el.innerHTML.includes('<i>Matins</i>'));
      const dailyPlanHeaders = renderedSubsections.filter(el => el.innerHTML.includes('ዘነግህ') && !el.innerHTML.includes('<i>Matins</i>'));
      expect(matinsHeaders.length).toBeGreaterThanOrEqual(2);
      expect(dailyPlanHeaders.length).toBeGreaterThanOrEqual(1);
      for (const mh of matinsHeaders) {
        const subContent = mh.querySelector('.sub-title-content');
        const badge = subContent?.firstElementChild;
        expect(badge).toBeTruthy();
        expect(badge.classList.contains('festal-reading-badge')).toBe(true);
        expect(badge.classList.contains('reading-leading-badge')).toBe(true);
        expect(badge.textContent).toBe('FEAST');
      }
      for (const dh of dailyPlanHeaders) {
        const subContent = dh.querySelector('.sub-title-content');
        const badge = subContent?.firstElementChild;
        expect(badge).toBeTruthy();
        expect(badge.classList.contains('daily-reading-badge')).toBe(true);
        expect(badge.classList.contains('reading-leading-badge')).toBe(true);
        expect(badge.textContent).toBe('DAILY');
      }

      // 2. At/after 5:00 PM (5:15 PM local on Hidar 2, 2019 ዓ.ም. — non-feast day) -> Sunset Readings with NO DAILY/FEAST pills
      const hidar2At515Pm = ethToGregDate(2019, 3, 2, { forWazemaEvening: false, hours: 17, minutes: 15 });
      app.setCustomDateTimeOverride(hidar2At515Pm);
      expect(app.getEffectiveDailyLectionaryPeriod()).toBe('sunset');

      const sunsetCalls = [];
      app.renderDailyLectionarySection((title, isCollapsible, meta, options) => sunsetCalls.push({ title, isCollapsible, meta, options }));
      expect(sunsetCalls[0].title).toBe('Daily Scripture Readings');
      expect(sunsetCalls[0].meta.date).toBe('Hidar 2, 2019 ዓ.ም. | ኅዳር ፪፣ ፳፻፲፱ ዓ.ም.');
      const sunsetTitles = sunsetCalls.map(c => c.title);
      expect(sunsetTitles).toContain('→ Torah (Deuteronomy 18:13-22) | ኦሪት ዘሠርክ');
      expect(sunsetTitles).toContain('→ Pauline Epistle (1 Thessalonians 4:13-18) | መልእክተ ጳውሎስ ዘሠርክ');
      expect(sunsetTitles).toContain('→ Gospel (Matthew 12:9-21) | ወንጌል ዘሠርክ');
      expect(sunsetTitles.some(t => t.includes('ዘነግህ'))).toBe(false);
      expect(sunsetCalls.slice(1).every(c => !c.options?.leadingBadgeLabel)).toBe(true);
      expect(app.formatDailyReadingSubsectionTitle('Isaiah 40', 'sunset')).toBe('Prophecy (Isaiah 40) | ትንቢት ዘሠርክ');

      // 3. Manual Morning/Sunset pill override on a non-feast day (Hidar 2 Morning) -> NO DAILY/FEAST pills
      app.setDailyLectionaryPeriod('morning', { render: false });
      expect(app.getEffectiveDailyLectionaryPeriod()).toBe('morning');
      const hidar2MorningCalls = [];
      app.renderDailyLectionarySection((title, _c, _m, options) => hidar2MorningCalls.push({ title, options }));
      expect(hidar2MorningCalls[0].title).toBe('Daily Scripture Readings');
      expect(hidar2MorningCalls.map(c => c.title)).toContain('→ Torah (Deuteronomy 18:1-12) | ኦሪት ዘነግህ');
      expect(hidar2MorningCalls.slice(1).every(c => !c.options?.leadingBadgeLabel)).toBe(true);

      app.stepDailyLectionaryDayOffset(1, { render: false });
      const hidar3Calls = [];
      app.renderDailyLectionarySection((title, _c, meta) => hidar3Calls.push({ title, meta }));
      expect(hidar3Calls[0].meta.date).toBe('Hidar 3, 2019 ዓ.ም. | ኅዳር ፫፣ ፳፻፲፱ ዓ.ም.');
      expect(hidar3Calls[0].meta.customElement.querySelector('.daily-readings-today-chip')).toBeTruthy();

      app.stepDailyLectionaryDayOffset(0, { reset: true, render: false });
      app.setDailyLectionaryPeriod(null, { render: false });

      // 4. Updated colon/comma format without middle dot in formatLocalizedReadingLabel (Sunset normalized to Evening)
      expect(app.formatLocalizedReadingLabel('Deuteronomy 18:13-22', 'Sunset', 'ዘሠርክ')).toBe('Evening: Deuteronomy 18:13-22 | ዘሠርክ፥ ዘዳግም ፲፰፥፲፫-፳፪');
      expect(app.formatLocalizedReadingLabel('Deuteronomy 18:13-22', 'Evening', 'ዘሠርክ')).toBe('Evening: Deuteronomy 18:13-22 | ዘሠርክ፥ ዘዳግም ፲፰፥፲፫-፳፪');
      expect(app.formatLocalizedReadingLabel('Deuteronomy 18:1-12', 'Morning', 'ዘነግህ')).toBe('Morning: Deuteronomy 18:1-12 | ዘነግህ፥ ዘዳግም ፲፰፥፩-፲፪');
      expect(app.formatLocalizedReadingLabel('Tobit 1', 'Sunset', 'ዘሠርክ')).toBe('Evening: Tobit 1 | ዘሠርክ፥ ጦቢት ፩');
      expect(app.formatLocalizedReadingLabel('Judith 16', 'Morning', 'ዘነግህ')).toBe('Morning: Judith 16 | ዘነግህ፥ ዮዲት ፲፮');
      const eveningBtn = hidar3Calls[0].meta.customElement.querySelector('.daily-readings-period-btn[data-period="sunset"]');
      expect(eveningBtn?.textContent).toBe('Evening');
    });

    it('renders updated Liturgical Date & Time modal without preset pills/badge and with collapsible 1938 AD scan viewer + feedback link', () => {
      const hidar2 = ethToGregDate(2019, 3, 2, { forWazemaEvening: false, hours: 9, minutes: 0 });
      app.setCustomDateTimeOverride(hidar2);
      app.openCalendarInfoModal('datetime');

      const body = document.getElementById('calendar-info-body');
      expect(body).toBeTruthy();
      expect(body.textContent).toContain("Select any date and hour to preview or pray its appointed prayers and Scripture readings. Note: each day at 6:00 PM, the Church's liturgical day advances to the next day.");
      expect(body.querySelector('.cal-dt-presets')).toBeNull();
      expect(body.textContent).not.toContain('Appointed Readings Available');
      expect(body.textContent).not.toContain('Matins · 7 AM');

      // Transparency footer & collapsible 1938 AD scans drawer (hidden by default)
      const scansToggle = body.querySelector('#cal-dt-toggle-scans-link');
      const feedbackLink = body.querySelector('#cal-dt-open-feedback-link');
      const scansDrawer = body.querySelector('#cal-dt-scans-drawer');
      expect(scansToggle).toBeTruthy();
      expect(feedbackLink).toBeTruthy();
      expect(scansDrawer).toBeTruthy();
      expect(scansDrawer.hidden).toBe(true);

      // Click first "here" -> reveals 1938 AD scan synced to Hidar Morning (Book p. 142)
      scansToggle.click();
      expect(scansDrawer.hidden).toBe(false);
      const scanImg = scansDrawer.querySelector('#cal-dt-scan-img');
      expect(scanImg?.getAttribute('src')).toContain('img/lectionary-1938/p142.webp');

      // Click second "here" -> closes Date/Time modal and opens #feedback-modal
      feedbackLink.click();
      const calModal = document.getElementById('calendar-info-modal');
      const feedbackModal = document.getElementById('feedback-modal');
      expect(calModal?.style.display).toBe('none');
      expect(feedbackModal?.style.display).toBe('block');
    });

    it('maps 1938 scans accurately by month & Morning/Sunset period and opens scans directly from Daily Scripture Readings on Tahsas 24', () => {
      expect(window.get1938ScanPageForMonth(3, 'morning')).toBe(142);
      expect(window.get1938ScanPageForMonth(3, 'sunset')).toBe(143);
      expect(window.get1938ScanPageForMonth(4, 'morning')).toBe(144);
      expect(window.get1938ScanPageForMonth(4, 'sunset')).toBe(145);
      expect(window.get1938ScanPageForMonth(13, 'morning')).toBe(162);
      expect(window.get1938ScanPageForMonth(13, 'sunset')).toBe(163);

      // Verify Tahsas 24 (Nativity of Abune Tekle Haymanot) shows festalHiatus rubric note & (i) scan button
      const tahsas24 = ethToGregDate(2019, 4, 24, { forWazemaEvening: false, hours: 9, minutes: 0 });
      app.setCustomDateTimeOverride(tahsas24, { render: false });
      app.applyHomePreset('daily_scriptures');
      app.setDailyLectionaryPeriod('morning', { keepExpanded: true, render: false });
      app._renderPrayersSync();

      const hiatusNote = document.querySelector('#prayer-display .daily-readings-hiatus-note');
      expect(hiatusNote).not.toBeNull();
      expect(hiatusNote.textContent).toContain('ከበዓላት ይበል');

      const scansInfoBtn = document.getElementById('daily-readings-scans-info-btn');
      expect(scansInfoBtn).not.toBeNull();
      scansInfoBtn.click();

      const body = document.getElementById('calendar-info-body');
      const scanImg = body?.querySelector('#cal-dt-scan-img');
      expect(scanImg?.getAttribute('src')).toContain('img/lectionary-1938/p144.webp');

      // Switch to Sunset -> (i) scan button opens Tahsas Evening scan (Book p. 145)
      app.setDailyLectionaryPeriod('sunset', { keepExpanded: true, render: false });
      app._renderPrayersSync();
      document.getElementById('daily-readings-scans-info-btn').click();
      expect(document.querySelector('#calendar-info-body #cal-dt-scan-img')?.getAttribute('src')).toContain('img/lectionary-1938/p145.webp');

      app.clearCustomDateTimeOverride({ render: false });
    });
  });

  describe('Scripture Reference Parser & 81-Canon / Deuterocanonical Resolution Across All 366 Days', () => {
    it('resolves multi-chapter, cross-chapter, OT historical/prophetic, Proverbs 25–31 (Admonition), and Deuterocanonical books', async () => {
      const booksToLoad = [
        'Genesis', '1 John', 'Mark', 'Sirach', 'Baruch', 'Rest of Jeremiah',
        'Susanna', 'Daniel', 'Bel and the Dragon', 'Rest of Daniel',
        'Azariah', 'Song of the Three Holy Children', 'Ephesians', 'Matthew',
        'Tobit', 'Judith', 'Wisdom of Solomon', 'Ecclesiastes', 'Proverbs',
        'Book of Admonition', 'Ruth', 'Malachi', 'Galatians'
      ];
      for (const b of booksToLoad) {
        await window.WeahaduBibleService.fetchBook('en-kjv', b);
        await window.WeahaduBibleService.fetchBook('am-2000', b);
        await window.WeahaduBibleService.fetchBook('gez-2014', b);
        await window.WeahaduBibleService.fetchBook('gez-1980', b);
      }

      // Multi-chapter & Cross-chapter (including 8/3 Galatians 1:20-2:6)
      expect(app.getBibleVersesFromRef('Genesis 9-10')?.english?.length).toBeGreaterThan(45);
      expect(app.getBibleVersesFromRef('1 John 2:28-3:10')?.english?.length).toBe(12);
      expect(app.getBibleVersesFromRef('Mark 8:34-9:2')?.english?.length).toBe(7);
      expect(app.getBibleVersesFromRef('Galatians 1:20-2:6')?.english?.length).toBe(11);

      // Dec–Aug OT & Deuterocanonical books across English, Amharic, and Ge'ez (with gez-2014 -> gez-1980 fallback)
      for (const ref of ['Tobit 1', 'Judith 16', 'Wisdom of Solomon 1', 'Ecclesiastes 9', 'Ruth 1', 'Malachi 4']) {
        const res = app.getBibleVersesFromRef(ref);
        expect(res?.english?.length, `${ref} English`).toBeGreaterThan(4);
        expect(res?.amharic_script?.length, `${ref} Amharic`).toBeGreaterThan(4);
        expect(res?.geez_script?.length, `${ref} Ge'ez`).toBeGreaterThan(4);
      }

      // Proverbs 25–31 EOTC 81-canon alignment (Book of Admonition 1–6 + LXX Proverbs 24:28-81)
      for (const ref of ['Proverbs 25', 'Proverbs 30', 'Proverbs 31']) {
        const res = app.getBibleVersesFromRef(ref);
        expect(res?.english?.length, `${ref} English`).toBeGreaterThan(20);
        expect(res?.amharic_script?.length, `${ref} Amharic`).toBeGreaterThan(20);
        expect(res?.geez_script?.length, `${ref} Ge'ez`).toBeGreaterThan(20);
      }
      expect(app.getBibleVersesFromRef('Proverbs 31')?.amharic_script?.length).toBe(31);

      // Pagumen Deuterocanonical books
      expect(app.getBibleVersesFromRef('Sirach 42')?.english?.length).toBeGreaterThan(15);
      expect(app.getBibleVersesFromRef('Baruch 6')?.amharic_script?.length).toBeGreaterThan(50);
      expect(app.getBibleVersesFromRef('Susanna 1')?.english?.length).toBeGreaterThan(50);
      expect(app.getBibleVersesFromRef('Susanna 1')?.amharic_script?.length).toBeGreaterThan(50);
      expect(app.getBibleVersesFromRef('Bel and the Dragon 1')?.amharic_script?.length).toBeGreaterThan(30);
      expect(app.getBibleVersesFromRef('Bel and the Dragon 1')?.geez_script?.length).toBeGreaterThan(30);
      expect(app.getBibleVersesFromRef('Azariah 1:1-34')?.english?.length).toBeGreaterThan(15);
      expect(app.getBibleVersesFromRef('Azariah 1:35-68')?.geez_script?.length).toBeGreaterThan(10);
    });
  });

  describe('Expanded Typical Psalm Chants (Misbak) Alignment, Disambiguation & Instant Search', () => {
    it('expands TYPICAL_PSALMS to 350+ compact single-line Ge\'ez chants with 100% Bible alignment across English, Amharic, Ge\'ez & Tigrinya', async () => {
      await window.WeahaduBibleService.fetchBook('en-kjv', 'Psalms');
      await window.WeahaduBibleService.fetchBook('am-2000', 'Psalms');
      await window.WeahaduBibleService.fetchBook('gez-1980', 'Psalms');
      await window.WeahaduBibleService.fetchBook('ti-1997', 'Psalms');

      const tp = window.TYPICAL_PSALMS;
      expect(Array.isArray(tp)).toBe(true);
      expect(tp.length).toBeGreaterThanOrEqual(350);

      const seenIds = new Set();
      const seenGeez = new Set();

      for (const entry of tp) {
        expect(entry.id).toBeTruthy();
        expect(seenIds.has(entry.id), `Duplicate Misbak id: ${entry.id}`).toBe(false);
        seenIds.add(entry.id);

        // Compact single-paragraph Ge'ez chant text (no multi-line newline breaks)
        expect(entry.g).toBeTruthy();
        expect(entry.g.includes('\n'), `Unexpected newline in Misbak ${entry.id}`).toBe(false);
        expect(seenGeez.has(entry.g), `Duplicate Ge'ez text in Misbak ${entry.id}`).toBe(false);
        seenGeez.add(entry.g);

        // Valid LXX <-> MT Psalm chapter mapping (no unmapped lc === mc copy-paste bugs in Psalms 10..146)
        const sMt = app.getMtFromLxx(entry.lc, entry.ls);
        expect(entry.mc, `Chapter mismatch on ${entry.id}`).toBe(sMt.mtChapter);
        expect(entry.ms).toBeLessThanOrEqual(entry.me);
        expect(entry.ls).toBeLessThanOrEqual(entry.le);

        // Every Misbak entry must resolve non-empty verses across app Bibles
        const ref = `Psalms ${entry.mc}:${entry.ms}-${entry.me}`;
        app.setSelectedTypicalPsalmId('psalm', entry.id);
        const resolved = app.getBibleVersesFromRef(ref, 'psalm');
        expect(resolved?.english?.length, `Empty English for ${entry.id} (${ref})`).toBeGreaterThan(0);
        expect(resolved?.amharic_script?.length, `Empty Amharic for ${entry.id} (LXX ${entry.lc}:${entry.ls}-${entry.le})`).toBeGreaterThan(0);
        expect(resolved?.tigrinya_script?.length, `Empty Tigrinya for ${entry.id} (${ref})`).toBeGreaterThan(0);
      }
      app.setSelectedTypicalPsalmId('psalm', null);
    });

    it('achieves 100% coverage across all 490 Matins & Qidase Psalm references in the 366-day EOTC Lectionary', () => {
      let totalRefs = 0;
      let coveredRefs = 0;

      for (const [dayKey, entry] of Object.entries(window.EOTC_LECTIONARY)) {
        const lxxRefs = [];
        if (entry.matins?.psalmLxx) lxxRefs.push(entry.matins.psalmLxx);
        if (entry.qidase?.sets) {
          for (const s of entry.qidase.sets) {
            if (s.psalmLxx) lxxRefs.push(s.psalmLxx);
          }
        }
        for (const r of lxxRefs) {
          totalRefs++;
          const mtRef = window.convertLxxPsalmRefToMt(r, app.getMtFromLxx);
          const m = mtRef.match(/^Psalms\s+(\d+):(\d+)(?:-(\d+))?$/);
          expect(m, `Failed to parse MT ref ${mtRef} on ${dayKey}`).toBeTruthy();
          const ch = parseInt(m[1], 10);
          const start = parseInt(m[2], 10);
          const end = m[3] ? parseInt(m[3], 10) : start;
          const found = app.findTypicalPsalm('Psalms', ch, start, end);
          expect(found, `Uncovered lectionary Psalm ${r} (${mtRef}) on ${dayKey}`).toBeTruthy();
          if (found) coveredRefs++;
        }
      }

      expect(totalRefs).toBe(490);
      expect(coveredRefs).toBe(490);
    });

    it('disambiguates distinct Misbak chants that share the same verse range (e.g. Psalms 51:11-12 & Psalms 139:7-8)', () => {
      const shared51 = window.TYPICAL_PSALMS.filter(p => p.mc === 51 && p.ms === 11 && p.me === 12);
      expect(shared51.length).toBeGreaterThanOrEqual(2);
      const [first51, second51] = shared51;
      expect(first51.id).not.toBe(second51.id);
      expect(first51.g).not.toBe(second51.g);

      // Default lookup without preferred id returns first match
      app.setSelectedTypicalPsalmId('psalm', null);
      expect(app.findTypicalPsalm('Psalms', 51, 11, 12, 'psalm')?.id).toBe(first51.id);

      // Selecting the second chant preserves its exact id & Ge'ez text
      app.setSelectedTypicalPsalmId('psalm', second51.id);
      const picked = app.findTypicalPsalm('Psalms', 51, 11, 12, 'psalm');
      expect(picked?.id).toBe(second51.id);
      expect(picked?.g).toBe(second51.g);

      // URL state round-trip preserves selectedTypicalPsalmIds
      const urlState = app.buildUrlStateObject();
      expect(urlState.tpi?.psalm).toBe(second51.id);

      // Clearing resets back to default
      app.setSelectedTypicalPsalmId('psalm', null);
      expect(app.findTypicalPsalm('Psalms', 51, 11, 12, 'psalm')?.id).toBe(first51.id);
    });

    it('filters Typical Psalms modal instantaneously by phonetic incipit, Ge\'ez homophones, LXX/OSB ref, Ge\'ez numerals, and KJV ref', () => {
      let chosenIdx = -1;
      app.openTypicalPsalmsModal((idx) => { chosenIdx = idx; });

      const searchInput = document.getElementById('typical-psalms-search-input');
      const countEl = document.getElementById('typical-psalms-results-count');
      const listEl = document.getElementById('typical-psalms-list');
      expect(searchInput).toBeTruthy();
      expect(countEl?.textContent).toContain(`${window.TYPICAL_PSALMS.length}`);
      expect(listEl?.querySelectorAll('.typical-psalm-option').length).toBe(window.TYPICAL_PSALMS.length);

      // 1. Filter by phonetic incipit
      searchInput.value = 'Menfesike Qidus';
      searchInput.dispatchEvent(new window.Event('input', { bubbles: true }));
      const phonMatches = listEl.querySelectorAll('.typical-psalm-option');
      expect(phonMatches.length).toBeGreaterThanOrEqual(1);
      expect(phonMatches.length).toBeLessThan(10);
      expect(countEl.textContent).toContain('Showing');

      // 2. Filter by Ge'ez script (with homophone tolerance: አድህነኒ -> አድኅነኒ)
      searchInput.value = 'አድህነኒ እምእለ';
      searchInput.dispatchEvent(new window.Event('input', { bubbles: true }));
      const geezMatches = listEl.querySelectorAll('.typical-psalm-option');
      expect(geezMatches.length).toBeGreaterThanOrEqual(1);
      expect(geezMatches[0].textContent).toContain('142:6-7 KJV');

      // 3. Filter by LXX/OSB reference & Ge'ez numeral
      expect(app.filterTypicalPsalms('141:6').some(r => r.item.lc === 141 && r.item.ls === 6)).toBe(true);
      expect(app.filterTypicalPsalms('፵፬:፱').some(r => r.item.lc === 44 && r.item.ls === 9)).toBe(true);
      expect(app.filterTypicalPsalms('Psalm 45:9').some(r => r.item.mc === 45 && r.item.ms === 9)).toBe(true);

      // Clicking a filtered option passes its true TYPICAL_PSALMS index to the callback
      geezMatches[0].click();
      expect(chosenIdx).toBeGreaterThanOrEqual(0);
      expect(window.TYPICAL_PSALMS[chosenIdx].mc).toBe(142);
    });
  });

  describe('2013/14 Patriarchate Gitsawe Engine, Canonical Fasting & Scroll/Slides Parish Toggles', () => {
    it('ships complete 2013/14 Fixed Daily (366 days), Seasonal Sundays (66 sections), and Nineveh + Abiy Tsom/Pascha fasts', () => {
      expect(Object.keys(window.EOTC_GITSAWE_2014_DAILY).length).toBe(366);
      expect(window.EOTC_GITSAWE_2014_SUNDAYS.length).toBe(66);
      expect(window.EOTC_GITSAWE_2014_FASTS.nineveh.days.length).toBe(3);
      expect(window.EOTC_GITSAWE_2014_FASTS.abiyTsom.days.length).toBe(53);
    });

    it('evaluates all 7 canonical EOTC fasts (ሰባቱ አጽዋማት), 50-day Paschal fast-free season, and Genna/Timket Wed/Fri overrides', () => {
      const bh = window.computeEotcBahireHasab(2018);
      expect(bh.moveableDates.nineveh).toEqual({ year: 2018, month: 5, day: 25 });
      expect(bh.moveableDates.abiyTsom).toEqual({ year: 2018, month: 6, day: 9 });
      expect(bh.moveableDates.tinsae).toEqual({ year: 2018, month: 8, day: 4 });
      expect(bh.moveableDates.paraclete).toEqual({ year: 2018, month: 9, day: 23 });

      // 1. Fast of Nineveh (Yekatit 25, 2018)
      const ninevehDay1 = window.getEotcFastingStatus(2018, 5, 25);
      expect(ninevehDay1.isFastingDay).toBe(true);
      expect(ninevehDay1.primaryFast?.id).toBe('tsome_nenewe');
      expect(ninevehDay1.specialFastId).toBe('nineveh');

      // 2. Great Lent & Holy Week (Miyazia 1, 2018 = Holy Wednesday)
      const holyWed = window.getEotcFastingStatus(2018, 8, 1);
      expect(holyWed.isFastingDay).toBe(true);
      expect(holyWed.primaryFast?.id).toBe('semone_himamat');

      // 3. 50-Day Paschal Fast-Free Season (Miyazia 7, 2018 = Bright Wednesday -> NOT a fasting day!)
      const brightWed = window.getEotcFastingStatus(2018, 8, 7);
      expect(brightWed.isFastFreeSeason).toBe(true);
      expect(brightWed.isFastingDay).toBe(false);

      // 4. Fast of the Apostles (Ginbot 24, 2018 = Monday after Pentecost)
      const apostlesDay1 = window.getEotcFastingStatus(2018, 9, 24);
      expect(apostlesDay1.isFastingDay).toBe(true);
      expect(apostlesDay1.primaryFast?.id).toBe('tsome_hawariyat');

      // 5. Fast of the Assumption / Filseta (Nehasse 7, 2018)
      const filsetaDay = window.getEotcFastingStatus(2018, 12, 7);
      expect(filsetaDay.isFastingDay).toBe(true);
      expect(filsetaDay.primaryFast?.id).toBe('tsome_filseta');

      // 6. Fast of the Prophets / Advent + Paramony Gahad (Tahsas 28, 2018 -> Eve of Genna)
      const gahadGenna = window.getEotcFastingStatus(2018, 4, 28);
      expect(gahadGenna.isFastingDay).toBe(true);
      expect(gahadGenna.activeFasts.map(f => f.id)).toEqual(expect.arrayContaining(['tsome_nebiyat', 'tsome_gahad']));

      // 7. Genna (Tahsas 29) & Timket (Tir 11) are Fast-Free even if falling on Wednesday/Friday
      const timketFri = window.getEotcFastingStatus(2018, 5, 11, 5);
      expect(timketFri.isFastFreeSeason).toBe(true);
      expect(timketFri.isFastingDay).toBe(false);

      // 8. Ordinary Wednesday outside Paschal season -> Weekly Fast of Salvation (ጾመ ድኅነት)
      const ordWed = window.getEotcFastingStatus(2018, 2, 4, 3);
      expect(ordWed.isFastingDay).toBe(true);
      expect(ordWed.primaryFast?.id).toBe('tsome_dihnet');
    });

    it('surfaces clean Sunday Mezmur toggles (Default, Prev Sunday, Next Sunday, Daily), Pentecost -> Tinsae rubric, and 1938 Prayer Book chapter-diff filter', () => {
      // Tikimt 15, 2019 E.C. is a Sunday in Zemene Tsige (3rd Sunday of Tsige -> Default, Prev Sunday, Next Sunday, Daily)
      const tsigeSun = ethToGregDate(2019, 2, 15, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(tsigeSun);
      const tsigeProfiles = app.getActiveKidaseProfilesForDate();
      const labels = tsigeProfiles.map(p => p.shortLabel);
      expect(labels[0]).toBe('Default');
      expect(labels).toContain('Prev Sunday');
      expect(labels).toContain('Next Sunday');
      expect(labels).toContain('Daily (Tikimt 15)');
      expect(tsigeProfiles[0].subtitle).toContain('Zemene Tsige Week 3');

      // Hidar 27, 2019 E.C. (4th Sunday of Astemhiro): 1938 Qidase has identical 4 core readings
      // and differs only by 1 Psalm verse (39:1 vs 39:1-2), so 1938 Prayer Book is omitted cleanly!
      const hidar27Profiles = window.getEotcKidaseProfilesForDate(
        2019, 3, 27, 0,
        (lxx) => window.convertLxxPsalmRefToMt(lxx, app.getMtFromLxx),
        window.EOTC_LECTIONARY['3/27']
      );
      expect(hidar27Profiles.map(p => p.shortLabel)).toEqual([
        'Default',
        'Prev Sunday',
        'Next Sunday',
        'Daily (Hidar 27)'
      ]);
      expect(hidar27Profiles[0].subtitle).toContain('Astemhiro Week 4');

      // Tikimt 8, 2019 E.C.: 1938 Qidase has genuinely different chapters/books, so 1938 Prayer Book IS surfaced!
      const tikimt8Profiles = window.getEotcKidaseProfilesForDate(
        2019, 2, 8, null,
        (lxx) => window.convertLxxPsalmRefToMt(lxx, app.getMtFromLxx),
        window.EOTC_LECTIONARY['2/8']
      );
      expect(tikimt8Profiles.map(p => p.shortLabel)).toContain('1938 Prayer Book');

      // All 365 days of 2019 E.C. have unique profile labels (zero duplicate pill/dropdown labels)
      // and 1938 Prayer Book only appears on days with genuine chapter/book differences (~56 days).
      let legacyDays = 0;
      for (let m = 1; m <= 13; m++) {
        const maxD = m === 13 ? 5 : 30;
        for (let d = 1; d <= maxD; d++) {
          const dayProfs = window.getEotcKidaseProfilesForDate(
            2019, m, d, null,
            (lxx) => window.convertLxxPsalmRefToMt(lxx, app.getMtFromLxx),
            window.EOTC_LECTIONARY[`${m}/${d}`]
          );
          const dayLabels = dayProfs.map(p => p.shortLabel);
          expect(new Set(dayLabels).size).toBe(dayLabels.length);
          if (dayProfs.some(p => p.category === 'legacy-1938')) legacyDays++;
        }
      }
      expect(legacyDays).toBeGreaterThanOrEqual(45);
      expect(legacyDays).toBeLessThanOrEqual(65);

      // Pentecost Sunday (Ginbot 23, 2018 E.C.) -> automatically resolves empty 8th Sunday liturgy to Tinsae Resurrection Qidase!
      const pentecostProfiles = window.getEotcKidaseProfilesForDate(2018, 9, 23, 0, (lxx) => window.convertLxxPsalmRefToMt(lxx, app.getMtFromLxx));
      expect(pentecostProfiles[0].id).toBe('sunday-pentecost-tinsae');
      expect(pentecostProfiles[0].shortLabel).toBe('Default');
      expect(pentecostProfiles[0].subtitle).toContain('Pentecost');
      expect(pentecostProfiles[0].refs.pauline).toBe('1 Corinthians 15:20-41');
      expect(pentecostProfiles[0].refs.gospel).toBe('John 20:1-19');

      // Zewerede (1st Sunday of Great Lent, Yekatit 8, 2018 E.C., dayOffset = -1 before Monday of Lent!)
      const zeweredeProfiles = window.getEotcKidaseProfilesForDate(2018, 6, 8, 0, (lxx) => window.convertLxxPsalmRefToMt(lxx, app.getMtFromLxx));
      expect(zeweredeProfiles[0].shortLabel).toBe('Default');
      expect(zeweredeProfiles[0].subtitle).toContain('Zewerede (1st Lent)');
      expect(zeweredeProfiles[0].category).toBe('fast');
    });

    it('renders compact Slides Mode dropdown without card captions and omits redundant Lectionary label in Right Sidebar', () => {
      const hidar27Sun = ethToGregDate(2019, 3, 27, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(hidar27Sun, { render: false });
      app.switchPrimaryTab('liturgy');
      app._renderPrayersSync();

      // Right Sidebar shows concise pills without redundant "Lectionary:" prefix + keeps caption below pills
      const sidebarContainer = document.getElementById('kidase-reading-set-container');
      const sidebarPill = sidebarContainer?.querySelector('.lectionary-set-pill');
      expect(sidebarPill).toBeTruthy();
      expect(sidebarPill.querySelector('.lectionary-set-pill-label')).toBeNull();
      const btnLabels = Array.from(sidebarPill.querySelectorAll('.lectionary-set-pill-btn')).map(b => b.textContent);
      expect(btnLabels).toEqual(['Default', 'Prev Sunday', 'Next Sunday', 'Daily (Hidar 27)']);
      expect(sidebarContainer.querySelector('.kidase-active-profile-caption')?.textContent).toContain('Astemhiro Week 4');

      // Compact Slides Mode <select> dropdown has identical concise options & switches profile on change
      const selectEl = sidebarPill.querySelector('.lectionary-set-select');
      expect(selectEl).toBeTruthy();
      const optLabels = Array.from(selectEl.options).map(o => o.textContent);
      expect(optLabels).toEqual(['Default', 'Prev Sunday', 'Next Sunday', 'Daily (Hidar 27)']);
      expect(selectEl.value).toBe('0');

      // No caption is ever injected into prayer/psalm card footers
      expect(document.querySelector('#prayer-display .kidase-active-profile-caption')).toBeNull();

      // Switching via the <select> dropdown updates the active lectionary profile immediately
      selectEl.value = '1';
      selectEl.dispatchEvent(new window.Event('change', { bubbles: true }));
      const snapAfter = app.getActiveLectionaryReadingsSnapshot();
      expect(snapAfter.selectedKidaseReadingSetIndex).toBe(1);
      expect(document.querySelector('#kidase-reading-set-container .kidase-active-profile-caption')?.textContent).toContain('Astemhiro Week 3');
    });

    it('keeps 1938 continuous Bible Reading Plan on Pray tab while serving 2013/14 Gitsawe + Scroll & Slides toggles on Liturgy tab', async () => {
      if (!window.kidaseData) loadBrowserScriptIntoWindow('app/src/main/assets/js/kidase.js');
      await window.WeahaduBibleService.fetchBook('en-kjv', 'Matthew');
      await window.WeahaduBibleService.fetchBook('en-kjv', 'John');
      await window.WeahaduBibleService.fetchBook('en-kjv', '1 Timothy');
      await window.WeahaduBibleService.fetchBook('en-kjv', '1 Corinthians');
      await window.WeahaduBibleService.fetchBook('en-kjv', 'Psalms');

      // 1a. Ordinary day (Meskerem 18, 2019 E.C.) on Pray Tab -> continuous 1938 Bible Reading Plan (Genesis + Acts)!
      app.switchPrimaryTab('pray');
      const meskerem18Morning = ethToGregDate(2019, 1, 18, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(meskerem18Morning, { render: false });
      app.setDailyLectionaryPeriod('morning', { render: false });
      const ordPrayCalls = [];
      app.renderDailyLectionarySection((title, isCollapsible, meta) => ordPrayCalls.push({ title, meta }));
      const ordPrayTitles = ordPrayCalls.map(c => c.title).join(' | ');
      expect(ordPrayTitles).toContain('Genesis');
      expect(ordPrayTitles).toContain('Acts');

      // 1b. Meskerem 17, 2019 E.C. (Sunday Meskel) at 8:00 AM -> Pray Tab uses 1938 Matins (Psalm 84:6-7 / Matthew 5:1-17)
      // while Liturgy Tab uses 2013/14 Patriarchate Gitsawe (Psalms 60:4-5 / John 3:14-22 & Matthew 8:16-28)!
      const meskelMorning = ethToGregDate(2019, 1, 17, { forWazemaEvening: false, hours: 8, minutes: 0 });
      app.setCustomDateTimeOverride(meskelMorning, { render: false });

      const prayCalls = [];
      app.renderDailyLectionarySection((title, isCollapsible, meta) => prayCalls.push({ title, meta }));
      const prayTitles = prayCalls.map(c => c.title).join(' | ');
      expect(prayTitles).toContain('Psalm 84:6-7');
      expect(prayTitles).toContain('Matthew 5:1-17');

      // 2. Liturgy Tab in Scroll Mode renders Parish Lectionary pills on reading cards & Right Sidebar
      app.switchPrimaryTab('liturgy');
      app._renderPrayersSync();

      const sidebarPill = document.querySelector('#kidase-reading-set-container .lectionary-set-pill');
      expect(sidebarPill).toBeTruthy();
      expect(sidebarPill.querySelector('.lectionary-set-pill-label')).toBeNull();
      const sidebarBtnLabels = Array.from(sidebarPill.querySelectorAll('.lectionary-set-pill-btn')).map(b => b.textContent);
      expect(sidebarBtnLabels).toEqual(['Default', 'Alternative', 'Sunday']);

      const gospelOpeningCard = document.querySelector('.prayer-card[data-reading-type="gospel"]');
      expect(gospelOpeningCard).toBeTruthy();
      expect(gospelOpeningCard.querySelector('.lectionary-set-pill')).toBeTruthy();
      expect(gospelOpeningCard.querySelector('.lectionary-set-select')).toBeTruthy();
      expect(gospelOpeningCard.textContent).toContain('Matthew 8:16-28');

      // Multi-verse Gospel cards (verses 2..N) also carry compact .slide-only-lectionary-pill-wrap for Slides Mode!
      const allGospelVerseCards = document.querySelectorAll('.prayer-card[data-reading-slot="gospel"]');
      expect(allGospelVerseCards.length).toBeGreaterThan(3);
      expect(allGospelVerseCards[2].querySelector('.slide-only-lectionary-pill-wrap .lectionary-set-select')).toBeTruthy();

      // 3. Enter Slides Mode on Gospel, advance to Verse 3, and switch to "Alternative" (ዓዲ) via the compact dropdown!
      app.togglePresentationMode({ readingType: 'gospel' });
      expect(app.getDisplayOptions().presentationMode).toBe('slides');
      app.nextSlide();
      app.nextSlide(); // Now on Verse 3 of Gospel (data-reading-slot="gospel", without data-reading-type!)

      const slidesNow = document.querySelectorAll('#prayer-display .prayer-card, #prayer-display .section-title.collapsible');
      const verse3Slide = slidesNow[app.getActiveLectionaryReadingsSnapshot().currentSlideIndex];
      expect(verse3Slide.dataset.readingSlot).toBe('gospel');
      expect(verse3Slide.dataset.readingType).toBeUndefined();

      const selectOnVerse3 = verse3Slide.querySelector('.lectionary-set-select');
      expect(selectOnVerse3).toBeTruthy();
      const altOpt = Array.from(selectOnVerse3.options).find(o => o.textContent === 'Alternative');
      expect(altOpt).toBeTruthy();
      selectOnVerse3.value = altOpt.value;
      selectOnVerse3.dispatchEvent(new window.Event('change', { bubbles: true }));
      // Wait for async renderPrayers() DOM rebuild triggered by dropdown change
      await new Promise(resolve => setTimeout(resolve, 150));

      // Verify Slides Mode switched to John 19:25-28 AND stayed anchored on the Gospel opening slide!
      const snapAfter = app.getActiveLectionaryReadingsSnapshot();
      expect(snapAfter.selectedKidaseReadingSetIndex).toBe(1);
      expect(snapAfter.kidaseLectionaryRefs.gospel).toBe('John 19:25-28');

      const slidesAfter = document.querySelectorAll('#prayer-display .prayer-card, #prayer-display .section-title.collapsible');
      const activeSlideAfter = slidesAfter[snapAfter.currentSlideIndex];
      expect(activeSlideAfter.dataset.readingType).toBe('gospel');
      expect(activeSlideAfter.textContent).toContain('John 19:25-28');

      // Clean up presentation mode back to scroll
      app.togglePresentationMode();
    }, 60000);

    it('renders inline liturgical date control in opening Bible card footers (Scroll & Slides, single-profile & multi-profile, plus Daily Readings) and keeps slide anchor on date change', async () => {
      if (!window.kidaseData) loadBrowserScriptIntoWindow('app/src/main/assets/js/kidase.js');
      for (const b of ['Matthew', 'Mark', 'Luke', 'John', 'Psalms', 'Genesis', 'Acts', 'Romans', '1 Timothy', '2 Corinthians']) {
        await window.WeahaduBibleService.fetchBook('en-kjv', b);
      }

      // 1. Ordinary weekday with single profile on Liturgy tab -> date pill still renders in opening card footer even without Lectionary edition pill
      const ordWeekday = ethToGregDate(2019, 1, 18, { forWazemaEvening: false, hours: 8, minutes: 0 }); // Meskerem 18, 2019 (Monday)
      app.setCustomDateTimeOverride(ordWeekday, { render: false });
      app.switchPrimaryTab('liturgy');
      app._renderPrayersSync();

      const gospelOpening = document.querySelector('.prayer-card[data-reading-type="gospel"]');
      expect(gospelOpening).toBeTruthy();
      const gospelDatePill = gospelOpening.querySelector('.inline-liturgical-date-pill');
      expect(gospelDatePill).toBeTruthy();
      expect(gospelDatePill.classList.contains('is-overridden')).toBe(true);
      expect(gospelDatePill.querySelector('.inline-liturgical-date-text')?.textContent).toBe('Meskerem 18, 2019');
      expect(gospelDatePill.querySelector('.inline-liturgical-date-reset')).toBeTruthy();

      // Multi-verse Gospel verse 2 should NOT duplicate the date pill (only opening card has it)
      const gospelCards = document.querySelectorAll('.prayer-card[data-reading-slot="gospel"]');
      expect(gospelCards.length).toBeGreaterThan(1);
      expect(gospelCards[1].querySelector('.inline-liturgical-date-pill')).toBeNull();

      // 2. Enter Slides Mode on Gospel, step BACK (-1 day) to Meskerem 17 (Meskel), verify readings update & slide stays anchored on Gospel!
      app.togglePresentationMode({ readingType: 'gospel' });
      expect(app.getDisplayOptions().presentationMode).toBe('slides');

      const prevBtn = document.querySelector('.prayer-card[data-reading-type="gospel"] .inline-liturgical-date-step[data-dir="-1"]');
      expect(prevBtn).toBeTruthy();
      prevBtn.click();
      await new Promise(resolve => setTimeout(resolve, 150));

      const snapMeskel = app.getActiveLectionaryReadingsSnapshot();
      const ethMeskel = app.computeEthiopianDate(app.getEffectiveDate());
      expect(ethMeskel.ethMonth).toBe(1);
      expect(ethMeskel.ethDay).toBe(17);
      expect(snapMeskel.kidaseLectionaryRefs.gospel).toBe('Matthew 8:16-28');

      const slidesAfterStep = document.querySelectorAll('#prayer-display .prayer-card, #prayer-display .section-title.collapsible');
      const anchoredSlide = slidesAfterStep[snapMeskel.currentSlideIndex];
      expect(anchoredSlide.dataset.readingType).toBe('gospel');
      expect(anchoredSlide.querySelector('.inline-liturgical-date-text')?.textContent).toBe('Meskerem 17, 2019');
      // On Meskerem 17 (multi-profile feast day), BOTH Date pill and Lectionary edition pill live in .lectionary-card-meta-row
      expect(anchoredSlide.querySelector('.lectionary-card-meta-row .inline-liturgical-date-pill')).toBeTruthy();
      expect(anchoredSlide.querySelector('.lectionary-card-meta-row .lectionary-set-pill')).toBeTruthy();

      // 3. Click the date button inside Slides Mode -> opens Date & Time modal; Escape closes modal WITHOUT exiting Slides Mode; Apply updates & stays anchored!
      const dateModalTrigger = anchoredSlide.querySelector('.inline-liturgical-date-btn');
      expect(dateModalTrigger).toBeTruthy();
      dateModalTrigger.click();

      const calModal = document.getElementById('calendar-info-modal');
      expect(calModal?.style.display).toBe('block');

      // ArrowRight & Escape while modal open must not navigate slides or exit Slides Mode
      const idxBeforeKeys = app.getActiveLectionaryReadingsSnapshot().currentSlideIndex;
      document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(app.getActiveLectionaryReadingsSnapshot().currentSlideIndex).toBe(idxBeforeKeys);

      document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(calModal?.style.display).toBe('none');
      expect(app.getDisplayOptions().presentationMode).toBe('slides');

      // Re-open from Gospel slide, change Ethiopian day to 18 (Meskerem 18), click Apply -> updates & stays on Gospel slide
      document.querySelector('.prayer-card[data-reading-type="gospel"] .inline-liturgical-date-btn').click();
      const ethDaySel = document.getElementById('cal-dt-eth-day');
      ethDaySel.value = '18';
      ethDaySel.dispatchEvent(new window.Event('change', { bubbles: true }));
      document.getElementById('cal-dt-apply-btn').click();
      await new Promise(resolve => setTimeout(resolve, 150));

      expect(app.computeEthiopianDate(app.getEffectiveDate()).ethDay).toBe(18);
      const snapAfterModal = app.getActiveLectionaryReadingsSnapshot();
      const slidesAfterModal = document.querySelectorAll('#prayer-display .prayer-card, #prayer-display .section-title.collapsible');
      expect(slidesAfterModal[snapAfterModal.currentSlideIndex].dataset.readingType).toBe('gospel');

      // Exit Slides Mode before testing Pray Tab Daily Readings opening card footer
      app.togglePresentationMode();

      // 4. Pray Tab Daily Readings opening cards also include the inline liturgical date pill and step cleanly
      app.switchPrimaryTab('pray');
      app.setDailyLectionaryPeriod('morning', { render: false });
      app._renderPrayersSync();

      const dailyOpening = document.querySelector('.prayer-card[data-daily-reading-opening="true"]');
      expect(dailyOpening).toBeTruthy();
      const dailyDatePill = dailyOpening.querySelector('.inline-liturgical-date-pill');
      expect(dailyDatePill).toBeTruthy();
      expect(dailyDatePill.querySelector('.inline-liturgical-date-text')?.textContent).toBe('Meskerem 18, 2019');

      dailyDatePill.querySelector('.inline-liturgical-date-step[data-dir="1"]').click();
      await new Promise(resolve => setTimeout(resolve, 150));
      expect(app.computeEthiopianDate(app.getEffectiveDate()).ethDay).toBe(19);
      const dailyOpeningAfter = document.querySelector('.prayer-card[data-daily-reading-opening="true"]');
      expect(dailyOpeningAfter?.querySelector('.inline-liturgical-date-text')?.textContent).toBe('Meskerem 19, 2019');

      app.clearCustomDateTimeOverride({ render: false });
    }, 60000);
  });
});
