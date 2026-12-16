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
      const exhortationHeader = headers.find((h) => h.textContent.includes('Exhortation'));
      const teklilCard1 = prayerDisplay.querySelector('.prayer-card[data-card-id="Teklil-1"]');
      const teklilExhortCard = prayerDisplay.querySelector('.prayer-card[data-card-id="Teklil-76"]');

      expect(teklilHeader).toBeTruthy();
      expect(exhortationHeader).toBeTruthy();
      expect(teklilCard1).toBeTruthy();
      expect(teklilExhortCard).toBeTruthy();

      // Standalone Teklil MUST be collapsible (never .non-collapsible) and a parent group
      expect(teklilHeader.classList.contains('collapsible')).toBe(true);
      expect(teklilHeader.classList.contains('non-collapsible')).toBe(false);
      expect(teklilHeader.dataset.isParentGroup).toBe('true');
      expect(exhortationHeader.classList.contains('collapsible')).toBe(true);

      // Default collapsed state hides main Teklil cards AND nested Exhortation header + cards
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(teklilCard1.style.display).toBe('none');
      expect(exhortationHeader.style.display).toBe('none');
      expect(teklilExhortCard.style.display).toBe('none');

      // Clicking Teklil header expands Crowning cards and reveals collapsible Exhortation sub-header
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(false);
      expect(teklilCard1.style.display).toBe('');
      expect(exhortationHeader.style.display).toBe('');
      // Exhortation starts collapsed until explicitly clicked
      expect(exhortationHeader.classList.contains('collapsed')).toBe(true);
      expect(teklilExhortCard.style.display).toBe('none');

      // Clicking Exhortation expands its cards
      exhortationHeader.click();
      expect(exhortationHeader.classList.contains('collapsed')).toBe(false);
      expect(teklilExhortCard.style.display).toBe('');

      // Clicking Teklil header again cleanly re-collapses ALL Teklil cards AND Exhortation
      teklilHeader.click();
      expect(teklilHeader.classList.contains('collapsed')).toBe(true);
      expect(teklilCard1.style.display).toBe('none');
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
