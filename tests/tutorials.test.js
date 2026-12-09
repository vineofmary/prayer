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

  describe('1. Tour catalog & structure', () => {
    it('defines all 6 contextual tours with 3–4 well-formed steps each', () => {
      const expectedIds = [
        'pray',
        'liturgy',
        'learn',
        'targuma',
        'display_settings',
        'prayers_panel',
      ];
      expect(Object.keys(tutorials.TOURS)).toEqual(expectedIds);

      for (const id of expectedIds) {
        const tour = tutorials.TOURS[id];
        expect(tour.id).toBe(id);
        expect(tour.label.length).toBeGreaterThan(2);
        expect(tour.duration).toMatch(/^\d+s$/);
        expect(tour.steps.length).toBeGreaterThanOrEqual(3);
        expect(tour.steps.length).toBeLessThanOrEqual(4);
        for (const step of tour.steps) {
          expect(step.selector.length).toBeGreaterThan(1);
          expect(step.title.length).toBeGreaterThan(3);
          expect(step.body.length).toBeGreaterThan(15);
        }
      }
    });
  });

  describe('2. Spotlight overlay lifecycle, sidebar coordination & keyboard nav', () => {
    it('steps through the Pray tour, auto-opens & restores Left Sidebar, and persists completion on Done', () => {
      const left = document.getElementById('left-sidebar');
      expect(left.classList.contains('collapsed')).toBe(true);

      const started = tutorials.startTour('pray', { switchTabIfNeeded: false });
      expect(started).toBe(true);

      const root = document.getElementById('mom-tour-root');
      expect(root).toBeTruthy();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 1 of 4');
      expect(document.getElementById('mom-tour-back-btn').style.display).toBe('none');
      expect(document.getElementById('mom-tour-next-btn').textContent).toBe('Next');

      // Step 2 spotlights #language-toggles and auto-opens Left Sidebar
      document.getElementById('mom-tour-next-btn').click();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 2 of 4');
      expect(document.getElementById('mom-tour-back-btn').style.display).toBe('inline-flex');
      expect(left.classList.contains('collapsed')).toBe(false);

      // Back returns to step 1 and closes Left Sidebar
      document.getElementById('mom-tour-back-btn').click();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 1 of 4');
      expect(left.classList.contains('collapsed')).toBe(true);

      // Advance to final step (step 4 of 4)
      tutorials.nextStep();
      tutorials.nextStep();
      tutorials.nextStep();
      expect(document.getElementById('mom-tour-badge').textContent).toBe('Pray Tab • 4 of 4');
      expect(document.getElementById('mom-tour-next-btn').textContent).toBe('Done');

      // Clicking Done finishes tour, cleans overlay, restores sidebar state, and records completion
      document.getElementById('mom-tour-next-btn').click();
      expect(document.getElementById('mom-tour-root')).toBeNull();
      expect(tutorials.getState().activeTourId).toBeNull();
      expect(tutorials.isTourCompleted('pray')).toBe(true);
      expect(left.classList.contains('collapsed')).toBe(true);
    });

    it('supports keyboard navigation (ArrowRight, ArrowLeft, Escape) and restores previously open sidebar on Skip', () => {
      // Open Left Sidebar before launching tour to verify exact state restoration
      const left = document.getElementById('left-sidebar');
      app.openLeftSidebar();
      expect(left.classList.contains('collapsed')).toBe(false);

      tutorials.startTour('display_settings', { switchTabIfNeeded: false });
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Display & Languages Panel • 1 of 3'
      );

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Display & Languages Panel • 2 of 3'
      );

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      expect(document.getElementById('mom-tour-badge').textContent).toBe(
        'Display & Languages Panel • 1 of 3'
      );

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(document.getElementById('mom-tour-root')).toBeNull();
      expect(tutorials.isTourCompleted('display_settings')).toBe(true);
      // Left sidebar restored to its open state prior to starting tour
      expect(left.classList.contains('collapsed')).toBe(false);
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
      expect(androidHtml).toContain('id="help-tutorials-launcher"');
      expect(androidHtml).toContain('id="reset-all-tutorials-btn"');
      expect(androidHtml).toContain('js/tutorial_service.js');
      expect(webHtml).toContain('/js/tutorial_service.js');
      expect(swJs).toContain('./js/tutorial_service.js');

      expect(leftTsx).toContain('id="left-sidebar-tour-btn"');
      expect(rightTsx).toContain('id="right-sidebar-tour-btn"');
      expect(modalsTsx).toContain('id="help-tutorials-launcher"');
      expect(modalsTsx).toContain('id="reset-all-tutorials-btn"');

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
  });
});
