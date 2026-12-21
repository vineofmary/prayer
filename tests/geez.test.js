import { describe, it, expect, beforeAll } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

describe('Ge\'ez Numerals & Date Conversion', () => {
  let app;

  beforeAll(() => {
    app = loadApp();
  });

  describe('toGeezNumeral', () => {
    it('returns empty string for 0 or negative values', () => {
      expect(app.toGeezNumeral(0)).toBe('');
    });

    it('formats single digits (1 to 9)', () => {
      const digits = ['፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'];
      for (let i = 1; i <= 9; i++) {
        expect(app.toGeezNumeral(i)).toBe(digits[i - 1]);
      }
    });

    it('formats tens (10, 20, ..., 90)', () => {
      const tens = {
        10: '፲',
        20: '፳',
        30: '፴',
        40: '፵',
        50: '፶',
        60: '፷',
        70: '፸',
        80: '፹',
        90: '፺',
      };
      Object.entries(tens).forEach(([num, expected]) => {
        expect(app.toGeezNumeral(Number(num))).toBe(expected);
      });
    });

    it('formats compound numbers (11 to 99)', () => {
      expect(app.toGeezNumeral(11)).toBe('፲፩');
      expect(app.toGeezNumeral(19)).toBe('፲፱');
      expect(app.toGeezNumeral(25)).toBe('፳፭');
      expect(app.toGeezNumeral(99)).toBe('፺፱');
    });

    it('formats hundreds (100, 101, 150, 151)', () => {
      expect(app.toGeezNumeral(100)).toBe('፻');
      expect(app.toGeezNumeral(101)).toBe('፻፩');
      expect(app.toGeezNumeral(118)).toBe('፻፲፰');
      expect(app.toGeezNumeral(150)).toBe('፻፶');
      expect(app.toGeezNumeral(151)).toBe('፻፶፩');
      expect(app.toGeezNumeral(200)).toBe('፪፻');
    });

    it('formats major Ethiopian calendar years accurately', () => {
      // 1980 E.C. (1988 AD Ge'ez Bible edition) -> 19 * 100 + 80 = ፲፱፻፹
      expect(app.toGeezNumeral(1980)).toBe('፲፱፻፹');
      // 2014 E.C. -> 20 * 100 + 14 = ፳፻፲፬
      expect(app.toGeezNumeral(2014)).toBe('፳፻፲፬');
    });
  });

  describe('toGeez', () => {
    it('converts common prayer and chapter numbers accurately', () => {
      expect(app.toGeez(1)).toBe('፩');
      expect(app.toGeez(7)).toBe('፯'); // 7 days of Weddase Maryam
      expect(app.toGeez(12)).toBe('፲፪'); // 12 hours of the day
      expect(app.toGeez(24)).toBe('፳፬'); // 24 Heavenly Priests
      expect(app.toGeez(150)).toBe('፻፶'); // 150 Psalms
    });

    it('returns empty string on non-positive input', () => {
      expect(app.toGeez(0)).toBe('');
      expect(app.toGeez(-5)).toBe('');
    });
  });

  describe('Ethiopian Orthodox Liturgical Seasons & Header Indicator', () => {
    it('resolves every single day across regular (2018), Luke leap (2019), and Yohannes post-leap (2020) years with zero gaps', () => {
      expect(typeof window.getEotcLiturgicalSeasonInfo).toBe('function');
      expect(Array.isArray(window.EOTC_LITURGICAL_SEASONS_GUIDE)).toBe(true);
      expect(window.EOTC_LITURGICAL_SEASONS_GUIDE).toHaveLength(10);

      for (const year of [2018, 2019, 2020]) {
        const isLeap = window.isEthiopianLeapYear(year);
        let daysChecked = 0;
        for (let m = 1; m <= 13; m++) {
          const maxD = m === 13 ? (isLeap ? 6 : 5) : 30;
          for (let d = 1; d <= maxD; d++) {
            const info = window.getEotcLiturgicalSeasonInfo(year, m, d);
            expect(info).toBeTruthy();
            expect(info.seasonId).toBeTruthy();
            expect(info.headerLabel.length).toBeGreaterThan(5);
            expect(info.seasonNameEn).toBeTruthy();
            expect(info.seasonNameGeez).toBeTruthy();
            daysChecked++;
          }
        }
        expect(daysChecked).toBe(isLeap ? 366 : 365);
      }
    });

    it('uses English-first labels with Ge\'ez in parentheses across Advent, Great Lent, Pascha, and major fixed seasons', () => {
      // 2019 E.C. (Year of Luke): Genna is on Tahsas 29 (Thu, Jan 7, 2027)
      expect(window.getEotcLiturgicalSeasonInfo(2019, 1, 1).headerLabel).toBe('New Year (Yohannes) · 1st Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 1, 17).headerLabel).toBe('Season of the Cross (Meskel)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 1, 26).headerLabel).toBe('Season of Flowers (Tsige) · 1st Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 3, 6).headerLabel).toBe('Supplication (Astemhiro) · 1st Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 3, 15).headerLabel).toBe('Fast of the Prophets · 1st Week');

      // 3 Advent Sundays before Genna (Tahsas 29, 2019 -> Sibket = 4/11, Birhan = 4/18, Nolawi = 4/25)
      expect(window.getEotcLiturgicalSeasonInfo(2019, 4, 11).headerLabel).toBe('Advent · Preaching (Sibket)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 4, 18).headerLabel).toBe('Advent · Light (Birhan)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 4, 25).headerLabel).toBe('Advent · Shepherd (Nolawi)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 4, 28).headerLabel).toBe('Advent · Shepherd (Nolawi)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 4, 29).headerLabel).toBe('Season of Nativity (Genna)');

      // Post-leap year 2020 E.C. (Zemene Yohannes): Genna shifts to Tahsas 28
      expect(window.getEotcLiturgicalSeasonInfo(2020, 4, 28).headerLabel).toBe('Season of Nativity (Genna)');

      // Epiphany & Fast of Nineveh in 2019 E.C. (Nineveh starts Yekatit 15)
      expect(window.getEotcLiturgicalSeasonInfo(2019, 5, 11).headerLabel).toBe("Epiphany (Astir'iyo) · 1st Week");
      expect(window.getEotcLiturgicalSeasonInfo(2019, 6, 15).headerLabel).toBe('Fast of Nineveh (Nenewe)');

      // Great Lent 8 Named Weeks + Holy Week in 2019 E.C. (Abiy Tsom Monday = 6/29, Zewerede Sun = 6/28)
      expect(window.getEotcLiturgicalSeasonInfo(2019, 6, 28).headerLabel).toBe('Great Lent · He Who Descended (Zewerede)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 7, 5).headerLabel).toBe('Great Lent · Holiness (Qidist)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 7, 12).headerLabel).toBe('Great Lent · Temple (Mukurab)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 7, 19).headerLabel).toBe('Great Lent · Paralytic (Metsagu)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 7, 26).headerLabel).toBe('Great Lent · Mt. of Olives (Debre Zeit)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 8, 3).headerLabel).toBe('Great Lent · Good Servant (Gebre Her)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 8, 10).headerLabel).toBe('Great Lent · Nicodemus (Niqodimos)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 8, 17).headerLabel).toBe('Great Lent · Palm Sunday (Hosanna)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 8, 22).headerLabel).toBe('Holy Week (Semone Himamat)');

      // Resurrection 50 Days, Ascension, Pentecost, Fast of the Apostles, Kiremt, Filseta, Pagumen
      expect(window.getEotcLiturgicalSeasonInfo(2019, 8, 24).headerLabel).toBe('Resurrection · Bright Week (Tinsae)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 9, 1).headerLabel).toBe('Resurrection · 2nd Week (Thomas)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 10, 3).headerLabel).toBe('Ascension (Erget) · 6th Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 10, 13).headerLabel).toBe('Pentecost (Paraclete)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 10, 14).headerLabel).toBe('Fast of the Apostles · 1st Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 11, 5).headerLabel).toContain('Rainy Season (Kiremt)');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 12, 1).headerLabel).toBe('Assumption Fast (Filseta) · 1st Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 13, 1).headerLabel).toBe('13th Month (Pagumen)');

      // Clean English & phonetic Ge'ez crossfade pairs for header season line
      const sibket = window.getEotcLiturgicalSeasonInfo(2019, 4, 11);
      expect(sibket.headerLabelEn).toBe('Advent · Preaching');
      expect(sibket.headerLabelGeez).toBe('Zemene Sibket');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 4, 18).headerLabelGeez).toBe('Zemene Birhan');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 4, 25).headerLabelGeez).toBe('Zemene Nolawi');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 1, 26).headerLabelEn).toBe('Season of Flowers · 1st Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 1, 26).headerLabelGeez).toBe('Zemene Tsige · 1st Week');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 7, 26).headerLabelEn).toBe('Great Lent · Mt. of Olives');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 7, 26).headerLabelGeez).toBe('Abiy Tsom · Debre Zeit');
      expect(window.getEotcLiturgicalSeasonInfo(2019, 8, 24).headerLabelGeez).toBe('Zemene Tinsae');
    });

    it('renders clickable Church Season chip with smooth English / phonetic Ge\'ez crossfade on desktop and mobile, and opens the Seasons modal', () => {
      // Pin to Sunday Dec 20, 2026 (Tahsas 11, 2019 -> Advent · Preaching / Zemene Sibket)
      app.setCustomDateTimeOverride(new Date(2026, 11, 20, 10, 0, 0), { render: false });
      app.renderLiturgicalCalendarBar();

      const calBar = document.getElementById('liturgical-calendar-bar');
      const mobileSeasonRow = document.getElementById('header-season-mobile-line');
      expect(calBar).not.toBeNull();
      expect(mobileSeasonRow).not.toBeNull();

      // Desktop: season button is the VERY FIRST button inside #liturgical-calendar-bar with "Church Season:" prefix & EN/Ge'ez swap spans
      const desktopChips = Array.from(calBar.querySelectorAll('.calendar-chip-link'));
      expect(desktopChips[0].getAttribute('data-cal-action')).toBe('season');
      expect(desktopChips[0].querySelector('.cal-season-prefix')?.textContent.trim()).toBe('Church Season:');
      expect(desktopChips[0].querySelector('.cal-season-label--primary')?.textContent.trim()).toBe('Advent · Preaching');
      expect(desktopChips[0].querySelector('.cal-season-label--alt')?.textContent.trim()).toBe('Zemene Sibket');

      // Mobile Option 2: dedicated row sits directly before #liturgical-calendar-bar with matching prefix & EN/Ge'ez swap spans
      expect(mobileSeasonRow.hidden).toBe(false);
      expect(mobileSeasonRow.nextElementSibling).toBe(calBar);
      const mobileBtn = mobileSeasonRow.querySelector('.cal-season-mobile-btn');
      expect(mobileBtn).not.toBeNull();
      expect(mobileBtn.querySelector('.cal-season-prefix')?.textContent.trim()).toBe('Church Season:');
      expect(mobileBtn.querySelector('.cal-season-label--primary')?.textContent.trim()).toBe('Advent · Preaching');
      expect(mobileBtn.querySelector('.cal-season-label--alt')?.textContent.trim()).toBe('Zemene Sibket');

      // Clicking mobile season chip opens the Liturgical Seasons modal with current highlight & all 10 seasons
      mobileBtn.click();
      const modalTitle = document.getElementById('calendar-info-title');
      const modalBody = document.getElementById('calendar-info-body');
      expect(modalTitle.textContent).toContain('Liturgical Seasons of the Year');
      expect(modalTitle.textContent).toContain('ዘመናተ ዓመት');
      expect(modalBody.textContent).toContain('Advent · Preaching (Sibket)');
      expect(modalBody.textContent).toContain('Great Lent (Abiy Tsom) & Holy Week');
      expect(modalBody.textContent).toContain('Season of Flowers (Tsige)');
      expect(modalBody.querySelectorAll('.cal-hours-list .cal-hour-card')).toHaveLength(10);

      // Dynamic header height sync sets --header-total-height from measured #app-header height
      const headerEl = document.getElementById('app-header');
      const origRect = headerEl.getBoundingClientRect;
      headerEl.getBoundingClientRect = () => ({ height: 108, width: 390, top: 0, left: 0, right: 390, bottom: 108 });
      expect(app.syncAppHeaderHeight()).toBe(108);
      expect(document.documentElement.style.getPropertyValue('--header-total-height')).toBe('108px');
      headerEl.getBoundingClientRect = origRect;

      app.clearCustomDateTimeOverride({ render: false });
    });
  });
});

