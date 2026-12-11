import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadApp } from './helpers/loadApp.js';

const ROOT_DIR = path.resolve(process.cwd());

describe('Interactive Spotlight Coachmark Tutorials (window.momTutorials)', () => {
  let app;
  let tutorials;

  beforeAll(() => {
    app = loadApp();
    tutorials = window.momTutorials;
  });

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    tutorials.resetForTests();
    app.resetWorshipperNudgesForTests();
    app.dismissPresetToast();
    document.body.classList.remove(
      'presentation-mode-slides',
      'slides-mode',
      'learning-mode-active',
      'targuma-mode-active'
    );
    app.collapseSidebar();
    tutorials.init();
  });

  afterEach(() => {
    tutorials.resetForTests();
    app.resetWorshipperNudgesForTests();
    vi.useRealTimers();
    localStorage.clear();
  });

  describe('1. Tour catalog, concise copy & panel step coverage', () => {
    it('defines all 7 tours with concise tips and complete coverage of Settings Panel (12), Prayers Panel (17), and Install Offline (3)', () => {
      const expectedIds = [
        'pray',
        'liturgy',
        'learn',
        'targuma',
        'display_settings',
        'prayers_panel',
        'install_offline',
      ];
      expect(Object.keys(tutorials.TOURS)).toEqual(expectedIds);
      expect(tutorials.TOURS.display_settings.label).toBe('Settings Panel');
      expect(tutorials.TOURS.prayers_panel.label).toBe('Prayers Panel');
      expect(tutorials.TOURS.install_offline.label).toBe('Install for Offline Use');
      expect(tutorials.TOURS.install_offline.steps.map((s) => s.title)).toEqual([
        'Why Install Offline?',
        'Install on Your Device',
        'Staying Up to Date Offline',
      ]);

      expect(tutorials.TOURS.display_settings.steps.map((s) => s.title)).toEqual([
        'Select Languages',
        'Language Order',
        'Customize Fonts',
        'Pick Theme',
        'Customize Names',
        'Advanced Display Options',
        'Bible Translations & Editions',
        'Share Link',
        'Share Link with Scriptures',
        'Share Feedback',
        '? Help & User Guide',
        'Check for Updates',
      ]);

      expect(tutorials.TOURS.prayers_panel.steps.map((s) => s.title)).toEqual([
        'Add Prayers',
        'Daily Readings | ምንባባት ዘለለዕለቱ',
        "Se'atat Readings | ምንባባተ ሰዓታት",
        'Crowning (Matrimony) | ተክሊል',
        'Pre-Liturgy Psalms | መዝሙር ዘዳዊት ዘቅድመ ቅዳሴ',
        'Morning Prayer | ጸሎተ ነግህ',
        'Order of the Liturgy | ሥርዓተ ቅዳሴ',
        'SELECT LECTIONARY',
        'DAY OF ḲIDASÉ',
        'TIME OF ḲIDASÉ',
        'Eucharistic Prayer | አኰቴተ ቍርባን',
        'Customizations',
        'Add Theotokia',
        'Add Psalms of David',
        'Typical Psalm Combinations',
        'St. Athanasius’ Guide',
        'Add Songs of the Prophets',
      ]);

      for (const id of expectedIds) {
        const tour = tutorials.TOURS[id];
        expect(tour.id).toBe(id);
        expect(tour.label.length).toBeGreaterThan(2);
        expect(tour.duration).toMatch(/^\d+s$/);
        expect(tour.steps.length).toBeGreaterThanOrEqual(3);
        for (const step of tour.steps) {
          expect(step.selector.length).toBeGreaterThan(1);
          expect(step.title.length).toBeGreaterThan(3);
          expect(step.body.length).toBeGreaterThan(15);
          // Enforce concise, non-verbose descriptions
          expect(step.body.length).toBeLessThanOrEqual(110);
        }
      }
    });

    it('resolves every Settings Panel, Prayers Panel, and Install Offline step to a real DOM element (revealing nested containers temporarily)', () => {
      // Every Settings Panel & Install Offline target exists in DOM
      for (const step of [
        ...tutorials.TOURS.display_settings.steps,
        ...tutorials.TOURS.install_offline.steps,
      ]) {
        const primarySel = step.selector.split(',')[0].trim();
        expect(document.querySelector(primarySel)).toBeTruthy();
      }

      // Every Prayers Panel target exists in DOM, and #kidase-settings reveals temporarily on steps 8–10 then restores
      const kidaseSettings = document.getElementById('kidase-settings');
      kidaseSettings.style.display = 'none';

      tutorials.startTour('prayers_panel', { switchTabIfNeeded: false });
      for (let i = 0; i < tutorials.TOURS.prayers_panel.steps.length; i++) {
        const step = tutorials.TOURS.prayers_panel.steps[i];
        const primarySel = step.selector.split(',')[0].trim();
        expect(document.querySelector(primarySel)).toBeTruthy();
        if (step.revealContainer === '#kidase-settings') {
          expect(kidaseSettings.style.display).toBe('block');
        }
        if (i < tutorials.TOURS.prayers_panel.steps.length - 1) {
          tutorials.nextStep();
        }
      }
      tutorials.stopTour({ completed: true });
      // Temporarily revealed container is cleanly restored to its original hidden state
      expect(kidaseSettings.style.display).toBe('none');
    });
  });

  describe('2. Spotlight overlay lifecycle, sidebar coordination & keyboard nav', () => {
    it('steps through the 5-step Pray tour (including offline install step when not installed), auto-opens & restores Left Sidebar, and persists completion on Done', () => {
      const left = document.getElementById('left-sidebar');
      expect(left.classList.contains('collapsed')).toBe(true);

      const started = tutorials.startTour('pray', { switchTabIfNeeded: false });
      expect(started).toBe(true);

      const root = document.getElementById('mom-tour-root');
      expect(root).toBeTruthy();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 1 of 5');
      expect(document.getElementById('mom-tour-back-btn').style.display).toBe('none');
      expect(document.getElementById('mom-tour-next-btn').textContent).toBe('Next');

      // Step 2 spotlights #language-toggles and auto-opens Left Sidebar
      document.getElementById('mom-tour-next-btn').click();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 2 of 5');
      expect(document.getElementById('mom-tour-back-btn').style.display).toBe('inline-flex');
      expect(left.classList.contains('collapsed')).toBe(false);

      // Back returns to step 1 and closes Left Sidebar
      document.getElementById('mom-tour-back-btn').click();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 1 of 5');
      expect(left.classList.contains('collapsed')).toBe(true);

      // Advance to final step (step 5 of 5: Install for Offline Use widget)
      tutorials.nextStep();
      tutorials.nextStep();
      tutorials.nextStep();
      tutorials.nextStep();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 5 of 5');
      expect(document.getElementById('mom-tour-title').textContent).toBe('Install for Offline Use');
      expect(document.getElementById('mom-tour-extra').classList.contains('hidden')).toBe(false);
      expect(document.getElementById('mom-tour-spotlight').classList.contains('hidden')).toBe(true);
      expect(document.getElementById('mom-tour-next-btn').textContent).toBe('Done');

      // Clicking Done finishes tour, cleans overlay, restores sidebar state, and records completion
      document.getElementById('mom-tour-next-btn').click();
      expect(document.getElementById('mom-tour-root')).toBeNull();
      expect(tutorials.getState().activeTourId).toBeNull();
      expect(tutorials.isTourCompleted('pray')).toBe(true);
      expect(left.classList.contains('collapsed')).toBe(true);
    });

    it('automatically skips the offline install final step in the Pray tour when app is already installed', () => {
      localStorage.setItem(app.PWA_INSTALLED_STORAGE_KEY, '1');

      const started = tutorials.startTour('pray', { switchTabIfNeeded: false });
      expect(started).toBe(true);
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 1 of 4');

      tutorials.nextStep();
      tutorials.nextStep();
      tutorials.nextStep();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 4 of 4');
      expect(document.getElementById('mom-tour-title').textContent).toBe('Prayers Panel');
      expect(document.getElementById('mom-tour-extra').classList.contains('hidden')).toBe(true);
      expect(document.getElementById('mom-tour-next-btn').textContent).toBe('Done');

      document.getElementById('mom-tour-next-btn').click();
      expect(document.getElementById('mom-tour-root')).toBeNull();
      expect(tutorials.isTourCompleted('pray')).toBe(true);
    });

    it('supports keyboard navigation (ArrowRight, ArrowLeft, Escape) and restores previously open sidebar on Skip', () => {
      // Open Left Sidebar before launching tour to verify exact state restoration
      const left = document.getElementById('left-sidebar');
      app.openLeftSidebar();
      expect(left.classList.contains('collapsed')).toBe(false);

      tutorials.startTour('display_settings', { switchTabIfNeeded: false });
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Settings Panel • 1 of 12'
      );

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Settings Panel • 2 of 12'
      );

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Settings Panel • 1 of 12'
      );

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(document.getElementById('mom-tour-root')).toBeNull();
      expect(tutorials.isTourCompleted('display_settings')).toBe(true);
      // Left sidebar restored to its open state prior to starting tour
      expect(left.classList.contains('collapsed')).toBe(false);
    });

    it('clips sidebar spotlight strictly inside .settings-panel so it never bleeds over the top header bar', () => {
      const rightSidebar = document.getElementById('right-sidebar');
      const rightPanel = rightSidebar.querySelector('.settings-panel');
      const target = document.getElementById('anaphora-selector');
      const anaphoraSettings = document.getElementById('anaphora-settings');
      anaphoraSettings.style.display = 'none';

      // Simulate desktop viewport with right sidebar starting at y = 70 (below header)
      Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });
      Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });

      vi.spyOn(rightSidebar, 'getBoundingClientRect').mockReturnValue({
        top: 70, left: 930, right: 1280, bottom: 800, width: 350, height: 730,
      });
      vi.spyOn(rightPanel, 'getBoundingClientRect').mockReturnValue({
        top: 70, left: 930, right: 1280, bottom: 800, width: 350, height: 730,
      });

      // Simulate target partially clipped near top of right panel (e.g. rect.top = 50, extending above panel top 70)
      vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
        top: 50, left: 950, right: 1250, bottom: 110, width: 300, height: 60,
      });

      tutorials.startTour('liturgy', { switchTabIfNeeded: false });
      tutorials.nextStep(); // Step 2: Anaphora & Liturgy Sections (inside right sidebar)

      expect(anaphoraSettings.style.display).toBe('block');
      const spotlight = document.getElementById('mom-tour-spotlight');
      const popover = document.getElementById('mom-tour-popover');

      // Spotlight top MUST be clipped at or below panelRect.top (70px), NEVER bleeding onto header at y=4px!
      expect(parseInt(spotlight.style.top, 10)).toBeGreaterThanOrEqual(70);
      // On desktop (>= 768px), popover floats cleanly to the LEFT of the right sidebar
      expect(parseInt(popover.style.left, 10)).toBeLessThan(930);

      tutorials.stopTour({ completed: false });
      expect(anaphoraSettings.style.display).toBe('none');
      vi.restoreAllMocks();
    });

    it('refuses to start while Slides Mode is active', () => {
      document.body.classList.add('presentation-mode-slides');
      expect(tutorials.startTour('pray', { switchTabIfNeeded: false })).toBe(false);
      expect(document.getElementById('mom-tour-root')).toBeNull();
    });
  });

  describe('3. Gentle opt-in Pray tab prompt & suppression rules', () => {
    it('shows the Pray tour opt-in pill on a fresh root visit and launches tour on Start', () => {
      const shown = tutorials.showPrayTourPrompt({
        bypassBotCheck: true,
        location: { pathname: '/', search: '', hash: '' },
      });
      expect(shown).toBe(true);

      const banner = document.getElementById('pray-tour-prompt-banner');
      expect(banner).toBeTruthy();
      expect(banner.textContent).toContain('New to Mount of Mercy?');

      document.getElementById('pray-tour-start-btn').click();
      expect(document.getElementById('pray-tour-prompt-banner')).toBeNull();
      expect(tutorials.getState().activeTourId).toBe('pray');
    });

    it('persists dismissal when close button is clicked and never shows again', () => {
      tutorials.showPrayTourPrompt({
        bypassBotCheck: true,
        location: { pathname: '/', search: '', hash: '' },
      });
      document.getElementById('pray-tour-dismiss-btn').click();
      expect(document.getElementById('pray-tour-prompt-banner')).toBeNull();
      expect(tutorials.isPromptDismissed('pray')).toBe(true);

      const secondAttempt = tutorials.showPrayTourPrompt({
        bypassBotCheck: true,
        location: { pathname: '/', search: '', hash: '' },
      });
      expect(secondAttempt).toBe(false);
    });

    it('suppresses Pray prompt on SEO/shared deep links, Slides Mode, or overlapping nudges', () => {
      expect(
        tutorials.showPrayTourPrompt({
          bypassBotCheck: true,
          location: { pathname: '/our-father', search: '', hash: '' },
        })
      ).toBe(false);

      expect(
        tutorials.showPrayTourPrompt({
          bypassBotCheck: true,
          location: { pathname: '/', search: '', hash: '#s=abc123' },
        })
      ).toBe(false);

      expect(
        tutorials.showPrayTourPrompt({
          bypassBotCheck: true,
          location: { pathname: '/', search: '?prayer=nicene-creed', hash: '' },
        })
      ).toBe(false);

      // Suppress when D1 Language Nudge banner is visible
      const langBanner = document.createElement('div');
      langBanner.id = 'language-nudge-banner';
      document.body.appendChild(langBanner);
      expect(
        tutorials.showPrayTourPrompt({
          bypassBotCheck: true,
          location: { pathname: '/', search: '', hash: '' },
        })
      ).toBe(false);
      langBanner.remove();

      // Suppress in Slides Mode
      document.body.classList.add('presentation-mode-slides');
      expect(
        tutorials.showPrayTourPrompt({
          bypassBotCheck: true,
          location: { pathname: '/', search: '', hash: '' },
        })
      ).toBe(false);
    });
  });

  describe('4. Just-in-time first-visit auto-trigger for Liturgy, Learn & Targuma', () => {
    it('auto-triggers once on first visit to liturgy, learn, and targuma, and never repeats once seen', () => {
      expect(tutorials.onTabActivated('pray', { bypassBotCheck: true, delayMs: 0 })).toBe(false);
      expect(tutorials.onTabActivated('search', { bypassBotCheck: true, delayMs: 0 })).toBe(false);

      for (const tab of ['liturgy', 'learn', 'targuma']) {
        expect(tutorials.onTabActivated(tab, { bypassBotCheck: true, delayMs: 0 })).toBe(true);
        expect(tutorials.getState().activeTourId).toBe(tab);

        // Skipping marks the tab tour as seen
        tutorials.stopTour({ completed: false });
        expect(tutorials.isTourCompleted(tab)).toBe(true);

        // Second visit never auto-triggers again
        expect(tutorials.onTabActivated(tab, { bypassBotCheck: true, delayMs: 0 })).toBe(false);
        expect(tutorials.getState().activeTourId).toBeNull();
      }
    });

    it('delays auto-trigger cleanly and respects Slides Mode cancellation before timer fires', () => {
      expect(tutorials.onTabActivated('liturgy', { bypassBotCheck: true, delayMs: 350 })).toBe(true);
      expect(tutorials.getState().activeTourId).toBeNull();

      document.body.classList.add('presentation-mode-slides');
      vi.advanceTimersByTime(400);
      expect(tutorials.getState().activeTourId).toBeNull();
    });
  });

  describe('5. Settings panel buttons & Help modal Guided Tours launcher', () => {
    it('launches panel tours from #left-sidebar-tour-btn and #right-sidebar-tour-btn', () => {
      document.getElementById('left-sidebar-tour-btn').click();
      expect(tutorials.getState().activeTourId).toBe('display_settings');
      tutorials.stopTour({ completed: true });

      document.getElementById('right-sidebar-tour-btn').click();
      expect(tutorials.getState().activeTourId).toBe('prayers_panel');
      tutorials.stopTour({ completed: true });
    });

    it('updates Help modal completion badges, closes Help modal & backdrop on launch, and resets all progress', () => {
      const helpModal = document.getElementById('help-modal');
      const backdrop = document.getElementById('modal-backdrop');
      helpModal.style.display = 'block';
      if (backdrop) backdrop.style.display = 'block';
      document.body.style.overflow = 'hidden';

      const liturgyCard = document.querySelector('[data-tour-launch="liturgy"]');
      expect(liturgyCard).toBeTruthy();
      expect(liturgyCard.querySelector('.tour-launcher-status').textContent).toBe('20s');

      liturgyCard.click();
      expect(tutorials.getState().activeTourId).toBe('liturgy');
      expect(helpModal.style.display).toBe('none');
      if (backdrop) expect(backdrop.style.display).toBe('none');
      expect(document.body.style.overflow).toBe('auto');

      tutorials.stopTour({ completed: true });
      expect(liturgyCard.querySelector('.tour-launcher-status').textContent).toBe('✓ Done');
      expect(liturgyCard.querySelector('.tour-launcher-status').classList.contains('completed')).toBe(true);

      // Clicking Reset All clears localStorage and restores duration badges
      document.getElementById('reset-all-tutorials-btn').click();
      expect(tutorials.isTourCompleted('liturgy')).toBe(false);
      expect(liturgyCard.querySelector('.tour-launcher-status').textContent).toBe('20s');
      expect(liturgyCard.querySelector('.tour-launcher-status').classList.contains('completed')).toBe(false);
    });

    it('dismisses Pray prompt via dismissAllWorshipperNudges()', () => {
      tutorials.showPrayTourPrompt({
        bypassBotCheck: true,
        location: { pathname: '/', search: '', hash: '' },
      });
      expect(document.getElementById('pray-tour-prompt-banner')).toBeTruthy();

      app.dismissAllWorshipperNudges();
      expect(document.getElementById('pray-tour-prompt-banner')).toBeNull();
    });
  });

  describe('6. Android WebView / React Web PWA parity', () => {
    it('includes all tutorial launcher controls in both Android HTML and React components', () => {
      const androidHtml = fs.readFileSync(
        path.join(ROOT_DIR, 'app/src/main/assets/index.html'),
        'utf8'
      );
      const webHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
      const leftTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/LeftSidebar.tsx'), 'utf8');
      const rightTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/RightSidebar.tsx'), 'utf8');
      const modalsTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/components/Modals.tsx'), 'utf8');
      const swJs = fs.readFileSync(
        path.join(ROOT_DIR, 'app/src/main/assets/service-worker.js'),
        'utf8'
      );

      expect(androidHtml).toContain('id="left-sidebar-tour-btn"');
      expect(androidHtml).toContain('id="right-sidebar-tour-btn"');
      expect(androidHtml).toContain('>?</span');
      expect(androidHtml).toContain('Tour Settings');
      expect(androidHtml).toContain('Tour Prayers');
      expect(androidHtml).toContain('Settings Panel');
      expect(androidHtml).toContain('Prayers Panel');
      expect(androidHtml).toContain('id="help-tutorials-launcher"');
      expect(androidHtml).toContain('id="reset-all-tutorials-btn"');
      expect(androidHtml).toContain('js/tutorial_service.js');
      expect(webHtml).toContain('/js/tutorial_service.js');
      expect(swJs).toContain('./js/tutorial_service.js');

      expect(leftTsx).toContain('id="left-sidebar-tour-btn"');
      expect(leftTsx).toContain('Tour Settings');
      expect(rightTsx).toContain('id="right-sidebar-tour-btn"');
      expect(rightTsx).toContain('Tour Prayers');
      expect(modalsTsx).toContain('id="help-tutorials-launcher"');
      expect(modalsTsx).toContain('Settings Panel');
      expect(modalsTsx).toContain('Prayers Panel');
      expect(modalsTsx).toContain('id="reset-all-tutorials-btn"');

      // Verify all custom tour-* anchor IDs match in both Android HTML and React sidebars
      for (const id of [
        'tour-select-languages-heading',
        'tour-customize-fonts-heading',
        'tour-customize-names-heading',
        'tour-advanced-display-heading',
        'tour-bible-translations-heading',
      ]) {
        expect(androidHtml).toContain(`id="${id}"`);
        expect(leftTsx).toContain(`id="${id}"`);
      }
      for (const id of [
        'tour-add-prayers-heading',
        'tour-daily-readings-label',
        'tour-seatat-readings-label',
        'tour-teklil-label',
        'tour-prep-psalms-label',
        'tour-matins-label',
        'tour-order-liturgy-row',
        'tour-select-lectionary-heading',
        'tour-anaphora-label',
        'tour-customizations-heading',
        'tour-theotokia-heading',
        'tour-psalms-heading',
      ]) {
        expect(androidHtml).toContain(`id="${id}"`);
        expect(rightTsx).toContain(`id="${id}"`);
      }

      for (const tourId of Object.keys(tutorials.TOURS)) {
        expect(androidHtml).toContain(`data-tour-launch="${tourId}"`);
        expect(modalsTsx).toContain(`data-tour-launch="${tourId}"`);
      }

      const androidSvc = fs.readFileSync(
        path.join(ROOT_DIR, 'app/src/main/assets/js/tutorial_service.js'),
        'utf8'
      );
      const publicSvc = fs.readFileSync(
        path.join(ROOT_DIR, 'public/js/tutorial_service.js'),
        'utf8'
      );
      expect(androidSvc).toBe(publicSvc);
    });

    it('embeds the 1-minute app overview video lazily in the Help modal without caption, pauses on close/tab switch, and ships cleanly in Cloud Run & SW', () => {
      const androidHtml = fs.readFileSync(
        path.join(ROOT_DIR, 'app/src/main/assets/index.html'),
        'utf8'
      );
      const modalsTsx = fs.readFileSync(
        path.join(ROOT_DIR, 'src/components/Modals.tsx'),
        'utf8'
      );
      const dockerfile = fs.readFileSync(
        path.join(ROOT_DIR, 'deploy/Dockerfile'),
        'utf8'
      );
      const nginxConf = fs.readFileSync(
        path.join(ROOT_DIR, 'deploy/nginx.conf'),
        'utf8'
      );
      const swPublic = fs.readFileSync(
        path.join(ROOT_DIR, 'public/service-worker.js'),
        'utf8'
      );

      expect(androidHtml).toContain('id="help-overview-video-section"');
      expect(androidHtml).toContain('id="help-overview-video"');
      expect(androidHtml).toContain('preload="none"');
      expect(androidHtml).toContain('mount_of_mercy_overview.mp4?v=2');
      expect(androidHtml).toContain('mount_of_mercy_overview_poster.jpg');
      expect(androidHtml).not.toContain('help-overview-video-caption');

      expect(modalsTsx).toContain('id="help-overview-video-section"');
      expect(modalsTsx).toContain('id="help-overview-video"');
      expect(modalsTsx).toContain('preload="none"');
      expect(modalsTsx).toContain('mount_of_mercy_overview.mp4?v=2');
      expect(modalsTsx).toContain('mount_of_mercy_overview_poster.jpg');
      expect(modalsTsx).not.toContain('help-overview-video-caption');

      // Cloud Run Docker build + Nginx + Service Worker streaming safeguards
      expect(dockerfile).toContain('COPY public/media ./public/media');
      expect(nginxConf).toContain('location ^~ /media/');
      expect(nginxConf).not.toContain('add_header Accept-Ranges');
      expect(swPublic).toContain("event.request.headers.has('range')");
      expect(swPublic).toContain("url.pathname.startsWith('/media/')");

      // Verify pause behavior on modal close and Help tab switch
      const videoEl = document.getElementById('help-overview-video');
      expect(videoEl).not.toBeNull();
      const pauseSpy = vi.fn();
      videoEl.pause = pauseSpy;

      const aboutTabBtn = document.querySelector('.help-tab-btn[data-tab="auspices"]');
      expect(aboutTabBtn).not.toBeNull();
      aboutTabBtn.click();
      expect(pauseSpy).toHaveBeenCalledTimes(1);

      const closeBtn = document.getElementById('close-help-modal');
      if (closeBtn) closeBtn.click();
      expect(pauseSpy.mock.calls.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('7. Install for Offline Use tour, platform auto-detection & 1-tap native install', () => {
    it('detects iOS, iPadOS, Android, macOS Safari, and Desktop Chrome accurately', () => {
      expect(
        tutorials.detectInstallPlatform({
          navigator: {
            userAgent:
              'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
            platform: 'iPhone',
            maxTouchPoints: 5,
          },
        })
      ).toBe('ios');

      // Modern iPadOS reports MacIntel with multi-touch
      expect(
        tutorials.detectInstallPlatform({
          navigator: {
            userAgent:
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
            platform: 'MacIntel',
            maxTouchPoints: 5,
          },
        })
      ).toBe('ios');

      expect(
        tutorials.detectInstallPlatform({
          navigator: {
            userAgent:
              'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
            platform: 'Linux armv8l',
            maxTouchPoints: 5,
          },
        })
      ).toBe('android');

      expect(
        tutorials.detectInstallPlatform({
          navigator: {
            userAgent:
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
            platform: 'MacIntel',
            maxTouchPoints: 0,
          },
        })
      ).toBe('desktop_safari');

      expect(
        tutorials.detectInstallPlatform({
          navigator: {
            userAgent:
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
            platform: 'Win32',
            maxTouchPoints: 0,
          },
        })
      ).toBe('desktop_chrome');
    });

    it('detects installed state across standalone PWA, localStorage flag, and Android WebView', () => {
      const emptyStorage = { getItem: () => null };
      const installedStorage = { getItem: (k) => (k === app.PWA_INSTALLED_STORAGE_KEY ? '1' : null) };

      expect(
        tutorials.isAppAlreadyInstalled({
          navigator: { userAgent: 'Mozilla/5.0 Chrome/125.0.0.0 Safari/537.36', standalone: false },
          location: { hostname: 'mountofmercy.app' },
          window: { matchMedia: () => ({ matches: false }) },
          storage: emptyStorage,
        })
      ).toBe(false);

      expect(
        tutorials.isAppAlreadyInstalled({
          navigator: { userAgent: 'Mozilla/5.0 Safari/604.1', standalone: true },
          location: { hostname: 'mountofmercy.app' },
          window: { matchMedia: () => ({ matches: false }) },
          storage: emptyStorage,
        })
      ).toBe(true);

      expect(
        tutorials.isAppAlreadyInstalled({
          navigator: { userAgent: 'Mozilla/5.0 Chrome/125.0.0.0', standalone: false },
          location: { hostname: 'mountofmercy.app' },
          window: { matchMedia: () => ({ matches: true }) },
          storage: emptyStorage,
        })
      ).toBe(true);

      expect(
        tutorials.isAppAlreadyInstalled({
          navigator: { userAgent: 'Mozilla/5.0 Chrome/125.0.0.0', standalone: false },
          location: { hostname: 'mountofmercy.app' },
          window: { matchMedia: () => ({ matches: false }) },
          storage: installedStorage,
        })
      ).toBe(true);

      expect(
        tutorials.isAppAlreadyInstalled({
          navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14; wv)', standalone: false },
          location: { hostname: 'appassets.androidplatform.net' },
          window: { matchMedia: () => ({ matches: false }) },
          storage: emptyStorage,
        })
      ).toBe(true);
    });

    it('runs the 3-step Install for Offline Use tour with platform tab switching, Check for Updates spotlight, and keyboard Enter guard', () => {
      const left = document.getElementById('left-sidebar');
      expect(left.classList.contains('collapsed')).toBe(true);

      const card = document.querySelector('[data-tour-launch="install_offline"]');
      expect(card).toBeTruthy();
      card.click();

      // Step 1: Why Install Offline?
      expect(tutorials.getState().activeTourId).toBe('install_offline');
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Install for Offline Use • 1 of 3'
      );
      expect(document.getElementById('mom-tour-extra').classList.contains('hidden')).toBe(true);

      // Step 2: Install on Your Device (centered widget with platform tabs)
      tutorials.nextStep();
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Install for Offline Use • 2 of 3'
      );
      const extra = document.getElementById('mom-tour-extra');
      expect(extra.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('mom-tour-spotlight').classList.contains('hidden')).toBe(true);

      // Switch to iPhone / iPad tab
      const iosTab = extra.querySelector('[data-install-platform="ios"]');
      expect(iosTab).toBeTruthy();
      iosTab.click();
      expect(extra.textContent).toContain('Safari');
      expect(extra.textContent).toContain('Add to Home Screen');

      // Pressing Enter while focused inside #mom-tour-extra does NOT prematurely skip to Step 3
      const focusedIosTab = extra.querySelector('[data-install-platform="ios"]');
      focusedIosTab.focus();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      expect(tutorials.getState().stepIndex).toBe(1);

      // Switch to Android tab
      extra.querySelector('[data-install-platform="android"]').click();
      expect(extra.textContent).toContain('Chrome');
      expect(extra.textContent).toContain('Install app');

      // Switch to Desktop tab
      extra.querySelector('[data-install-platform="desktop"]').click();
      expect(extra.textContent).toContain('Chrome / Edge');
      expect(extra.textContent).toContain('Add to Dock');

      // Step 3: Staying Up to Date Offline opens Left Sidebar to highlight Check for Updates
      tutorials.nextStep();
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Install for Offline Use • 3 of 3'
      );
      expect(document.getElementById('mom-tour-title').textContent).toBe('Staying Up to Date Offline');
      expect(extra.classList.contains('hidden')).toBe(true);
      expect(left.classList.contains('collapsed')).toBe(false);
      expect(document.getElementById('mom-tour-next-btn').textContent).toBe('Done');

      // Complete tour -> restores sidebar and updates Help modal badge
      document.getElementById('mom-tour-next-btn').click();
      expect(document.getElementById('mom-tour-root')).toBeNull();
      expect(left.classList.contains('collapsed')).toBe(true);
      expect(tutorials.isTourCompleted('install_offline')).toBe(true);
      expect(card.querySelector('.tour-launcher-status').textContent).toBe('✓ Done');
    });

    it('shows Already Installed badge when running installed while still allowing platform tab browsing', () => {
      localStorage.setItem(app.PWA_INSTALLED_STORAGE_KEY, '1');

      tutorials.startTour('install_offline', { switchTabIfNeeded: false });
      tutorials.nextStep(); // Step 2

      const statusEl = document.getElementById('mom-tour-install-status');
      expect(statusEl).toBeTruthy();
      expect(statusEl.textContent).toContain('Already installed');
      expect(document.getElementById('mom-tour-install-btn')).toBeNull();

      // Still allows browsing instructions to help someone else install
      const extra = document.getElementById('mom-tour-extra');
      extra.querySelector('[data-install-platform="ios"]').click();
      expect(extra.textContent).toContain('Add to Home Screen');
    });

    it('renders 1-tap Install App Now button when beforeinstallprompt is captured and persists installed state on accept', async () => {
      const promptSpy = vi.fn().mockResolvedValue(undefined);
      app.setDeferredPwaInstallPrompt({
        prompt: promptSpy,
        userChoice: Promise.resolve({ outcome: 'accepted' }),
      });
      expect(app.hasDeferredPwaInstallPrompt()).toBe(true);

      tutorials.startTour('install_offline', { switchTabIfNeeded: false });
      tutorials.nextStep(); // Step 2

      // Ensure Desktop tab is active (supports native install prompt)
      const extra = document.getElementById('mom-tour-extra');
      extra.querySelector('[data-install-platform="desktop"]').click();

      const installBtn = document.getElementById('mom-tour-install-btn');
      expect(installBtn).toBeTruthy();
      expect(installBtn.textContent).toContain('Install App Now');

      installBtn.click();
      await vi.waitFor(() => {
        expect(promptSpy).toHaveBeenCalledTimes(1);
        expect(localStorage.getItem(app.PWA_INSTALLED_STORAGE_KEY)).toBe('1');
        expect(document.getElementById('mom-tour-install-btn')).toBeNull();
        expect(document.getElementById('mom-tour-install-status')?.textContent).toContain(
          'Installed!'
        );
      });
    });
  });
});

