import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { loadApp } from './helpers/loadApp.js';

const ANDROID_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36';
const IOS_SAFARI_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID_WEBVIEW_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/128.0.0.0 Mobile Safari/537.36';

describe('Worshipper Onboarding & Retention Nudges (D1 Smart Language & D2 Offline PWA Install)', () => {
  let app;

  beforeAll(() => {
    app = loadApp();
  });

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    app.resetWorshipperNudgesForTests();
    app.dismissPresetToast();
    app.setDisplayedLanguages({
      english: true,
      geez_script: true,
      amharic_script: false,
      amharic_phonetic: false,
      tigrinya_script: false,
      tigrinya_phonetic: false,
      spanish_pr: false,
      spanish: false,
      french: false,
      german: false,
      arabic: false,
    });
    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      configurable: true,
    });
  });

  afterEach(() => {
    app.resetWorshipperNudgesForTests();
    vi.useRealTimers();
    localStorage.clear();
  });

  describe('D1 — Smart Language Auto-Detect Nudge', () => {
    it('detects Puerto Rico Spanish, General Spanish, Amharic, Tigrinya, French, German, and Arabic from browser locales', () => {
      const prLocale = app.detectSuggestedLanguageFromLocale({
        navigator: { languages: ['es-PR', 'en-US'], language: 'es-PR' },
        timeZone: 'America/Puerto_Rico',
      });
      expect(prLocale?.langKey).toBe('spanish_pr');
      expect(prLocale?.matchSource).toBe('locale');

      const generalEs = app.detectSuggestedLanguageFromLocale({
        navigator: { languages: ['es-MX'], language: 'es-MX' },
        timeZone: 'America/Los_Angeles',
      });
      expect(generalEs?.langKey).toBe('spanish');

      const amharic = app.detectSuggestedLanguageFromLocale({
        navigator: { languages: ['am-ET'], language: 'am-ET' },
        timeZone: 'Africa/Addis_Ababa',
      });
      expect(amharic?.langKey).toBe('amharic_script');

      const tigrinya = app.detectSuggestedLanguageFromLocale({
        navigator: { languages: ['ti-ER'], language: 'ti-ER' },
        timeZone: 'Africa/Asmara',
      });
      expect(tigrinya?.langKey).toBe('tigrinya_script');

      expect(
        app.detectSuggestedLanguageFromLocale({
          navigator: { languages: ['fr-FR'] },
          timeZone: 'Europe/Paris',
        })?.langKey
      ).toBe('french');

      expect(
        app.detectSuggestedLanguageFromLocale({
          navigator: { languages: ['de-DE'] },
          timeZone: 'Europe/Berlin',
        })?.langKey
      ).toBe('german');

      expect(
        app.detectSuggestedLanguageFromLocale({
          navigator: { languages: ['ar-EG'] },
          timeZone: 'Africa/Cairo',
        })?.langKey
      ).toBe('arabic');

      expect(
        app.detectSuggestedLanguageFromLocale({
          navigator: { languages: ['en-US'] },
          timeZone: 'America/Los_Angeles',
        })
      ).toBeNull();
    });

    it('falls back cleanly to timezone for English-UI phones in Puerto Rico, Ethiopia, and Eritrea', () => {
      const ethiopiaEnPhone = app.detectSuggestedLanguageFromLocale({
        navigator: { languages: ['en-US'], language: 'en-US' },
        timeZone: 'Africa/Addis_Ababa',
      });
      expect(ethiopiaEnPhone?.langKey).toBe('amharic_script');
      expect(ethiopiaEnPhone?.matchSource).toBe('timezone');

      const prEnPhone = app.detectSuggestedLanguageFromLocale({
        navigator: { languages: ['en-US'], language: 'en-US' },
        timeZone: 'America/Puerto_Rico',
      });
      expect(prEnPhone?.langKey).toBe('spanish_pr');
      expect(prEnPhone?.matchSource).toBe('timezone');

      const eritreaEnPhone = app.detectSuggestedLanguageFromLocale({
        navigator: { languages: ['en-GB'], language: 'en-GB' },
        timeZone: 'Africa/Asmara',
      });
      expect(eritreaEnPhone?.langKey).toBe('tigrinya_script');
      expect(eritreaEnPhone?.matchSource).toBe('timezone');
    });

    it('suppresses nudge when language is already enabled, previously dismissed, or on shared state/langs links', () => {
      const prEnv = {
        navigator: { languages: ['es-PR'], language: 'es-PR' },
        timeZone: 'America/Puerto_Rico',
        location: { search: '', hash: '' },
      };

      expect(app.shouldShowLanguageNudge(prEnv)?.langKey).toBe('spanish_pr');

      // Already covered by Spanish sibling
      expect(
        app.shouldShowLanguageNudge({
          ...prEnv,
          displayedLanguages: { english: true, geez_script: true, spanish: true },
        })
      ).toBeNull();

      // Shared links should respect sender's explicit language configuration
      expect(
        app.shouldShowLanguageNudge({ ...prEnv, location: { search: '?langs=en,gez', hash: '' } })
      ).toBeNull();
      expect(
        app.shouldShowLanguageNudge({ ...prEnv, location: { search: '', hash: '#id=abc123' } })
      ).toBeNull();

      // Already dismissed in localStorage
      localStorage.setItem(app.LANGUAGE_NUDGE_STORAGE_KEY, 'dismissed:spanish_pr');
      expect(app.shouldShowLanguageNudge(prEnv)).toBeNull();
    });

    it('enables the suggested language in 1 tap on accept and persists dismissal permanently on close', () => {
      const suggestion = {
        ...app.LANGUAGE_NUDGE_PROFILES.spanish_pr,
        matchSource: 'locale',
      };
      expect(app.showLanguageNudge(suggestion)).toBe(true);

      const banner = document.getElementById('language-nudge-banner');
      expect(banner).not.toBeNull();
      expect(banner.textContent).toContain('Español (Puerto Rico)');

      const acceptBtn = document.getElementById('language-nudge-accept-btn');
      acceptBtn.click();

      expect(app.getDisplayedLanguages().spanish_pr).toBe(true);
      expect(document.getElementById('language-nudge-banner')).toBeNull();
      expect(localStorage.getItem(app.LANGUAGE_NUDGE_STORAGE_KEY)).toBe('accepted:spanish_pr');

      // Now test explicit dismiss flow
      localStorage.clear();
      app.setDisplayedLanguages({ amharic_script: false });
      const amSuggestion = { ...app.LANGUAGE_NUDGE_PROFILES.amharic_script, matchSource: 'timezone' };
      expect(app.showLanguageNudge(amSuggestion)).toBe(true);
      document.getElementById('language-nudge-close-btn').click();
      expect(document.getElementById('language-nudge-banner')).toBeNull();
      expect(localStorage.getItem(app.LANGUAGE_NUDGE_STORAGE_KEY)).toBe('dismissed:amharic_script');
    });
  });

  describe('D2 — Gentle Offline PWA Install Prompt', () => {
    it('blocks Android WebView, already-installed PWAs, unsupported browsers, and 30-day dismissal cooldown', () => {
      const mockPrompt = { prompt: vi.fn(), userChoice: Promise.resolve({ outcome: 'accepted' }) };

      // Android Play Store WebView host
      expect(
        app.evaluatePwaInstallEligibility({
          location: { hostname: 'appassets.androidplatform.net' },
          navigator: { userAgent: ANDROID_CHROME_UA },
          window: { innerWidth: 400, innerHeight: 800, matchMedia: () => ({ matches: false }) },
          deferredPrompt: mockPrompt,
        })
      ).toEqual({ eligible: false, reason: 'android_webview' });

      // Android WebView UA (; wv)
      expect(
        app.evaluatePwaInstallEligibility({
          location: { hostname: 'mountofmercy.app' },
          navigator: { userAgent: ANDROID_WEBVIEW_UA },
          window: { innerWidth: 400, innerHeight: 800, matchMedia: () => ({ matches: false }) },
          deferredPrompt: mockPrompt,
        })
      ).toEqual({ eligible: false, reason: 'android_webview' });

      // Already installed standalone PWA
      expect(
        app.evaluatePwaInstallEligibility({
          location: { hostname: 'mountofmercy.app' },
          navigator: { userAgent: ANDROID_CHROME_UA },
          window: { innerWidth: 400, innerHeight: 800, matchMedia: (q) => ({ matches: q === '(display-mode: standalone)' }) },
          deferredPrompt: mockPrompt,
        })
      ).toEqual({ eligible: false, reason: 'already_installed' });

      // Desktop browser without native prompt & not iOS -> no dead CTA
      expect(
        app.evaluatePwaInstallEligibility({
          location: { hostname: 'mountofmercy.app' },
          navigator: { userAgent: ANDROID_CHROME_UA },
          window: { innerWidth: 1200, innerHeight: 800, matchMedia: () => ({ matches: false }) },
          deferredPrompt: null,
        })
      ).toEqual({ eligible: false, reason: 'no_install_trigger' });

      // Active 30-day cooldown after dismissal
      const now = Date.now();
      localStorage.setItem(app.PWA_DISMISSED_AT_KEY, String(now - 5 * 24 * 60 * 60 * 1000));
      localStorage.setItem(app.PWA_DISMISS_COUNT_KEY, '1');
      expect(
        app.evaluatePwaInstallEligibility({
          location: { hostname: 'mountofmercy.app' },
          navigator: { userAgent: IOS_SAFARI_UA },
          window: { innerWidth: 390, innerHeight: 844, matchMedia: () => ({ matches: false }) },
          nowMs: now,
          deferredPrompt: null,
        })
      ).toEqual({ eligible: false, reason: 'cooldown_active' });

      // After 31 days -> eligible again (only 1 dismissal so far)
      expect(
        app.evaluatePwaInstallEligibility({
          location: { hostname: 'mountofmercy.app' },
          navigator: { userAgent: IOS_SAFARI_UA },
          window: { innerWidth: 390, innerHeight: 844, matchMedia: () => ({ matches: false }) },
          nowMs: now + 31 * 24 * 60 * 60 * 1000,
          deferredPrompt: null,
        })
      ).toEqual({ eligible: true, mode: 'ios_safari' });

      // Permanently suppressed after 2 dismissals
      localStorage.setItem(app.PWA_DISMISS_COUNT_KEY, '2');
      expect(
        app.evaluatePwaInstallEligibility({
          location: { hostname: 'mountofmercy.app' },
          navigator: { userAgent: IOS_SAFARI_UA },
          window: { innerWidth: 390, innerHeight: 844, matchMedia: () => ({ matches: false }) },
          nowMs: now + 90 * 24 * 60 * 60 * 1000,
          deferredPrompt: null,
        })
      ).toEqual({ eligible: false, reason: 'max_dismissals_reached' });
    });

    it('invokes native beforeinstallprompt on Install click and marks installed on acceptance', async () => {
      const promptSpy = vi.fn().mockResolvedValue(undefined);
      const mockPromptEvent = {
        prompt: promptSpy,
        userChoice: Promise.resolve({ outcome: 'accepted' }),
      };
      app.setDeferredPwaInstallPrompt(mockPromptEvent);

      const shown = app.showPwaInstallPrompt({ eligible: true, mode: 'native_prompt' });
      expect(shown).toBe(true);

      const banner = document.getElementById('pwa-install-banner');
      expect(banner).not.toBeNull();
      expect(banner.textContent).toContain('Add Mount of Mercy to Home Screen');
      expect(banner.querySelector('.worshipper-nudge-subtitle')).toBeNull();

      const cta = document.getElementById('pwa-install-cta-btn');
      expect(cta.textContent).toBe('Install');
      cta.click();

      await Promise.resolve();
      await Promise.resolve();

      expect(promptSpy).toHaveBeenCalledTimes(1);
      expect(localStorage.getItem(app.PWA_INSTALLED_STORAGE_KEY)).toBe('1');
      expect(document.getElementById('pwa-install-banner')).toBeNull();
    });

    it('renders inline Safari instructions for iOS users and respects mutual exclusion with D1 language nudge', () => {
      // Mutual exclusion: if D1 language nudge is visible, D2 does NOT stack on top
      app.showLanguageNudge({ ...app.LANGUAGE_NUDGE_PROFILES.spanish_pr, matchSource: 'locale' });
      expect(app.showPwaInstallPrompt({ eligible: true, mode: 'ios_safari' })).toBe(false);
      app.dismissLanguageNudge(null);

      // Now D2 shows cleanly in iOS Safari mode
      expect(app.showPwaInstallPrompt({ eligible: true, mode: 'ios_safari' })).toBe(true);
      const cta = document.getElementById('pwa-install-cta-btn');
      const steps = document.getElementById('pwa-install-ios-steps');
      expect(cta.textContent).toBe('How to Add');
      expect(steps.classList.contains('hidden')).toBe(true);

      cta.click();
      expect(steps.classList.contains('hidden')).toBe(false);
      expect(steps.textContent).toContain('Add to Home Screen');
      expect(cta.textContent).toBe('Got it');

      cta.click();
      expect(document.getElementById('pwa-install-banner')).toBeNull();
      expect(localStorage.getItem(app.PWA_DISMISS_COUNT_KEY)).toBe('1');
    });

    it('only triggers PWA prompt after 2 minutes of visible foreground dwell (ignoring background time)', () => {
      const mockPromptEvent = {
        prompt: vi.fn().mockResolvedValue(undefined),
        userChoice: Promise.resolve({ outcome: 'dismissed' }),
      };
      app.setDeferredPwaInstallPrompt(mockPromptEvent);

      // Simulate real Android Chrome navigator & viewport (Happy-DOM sets webdriver: true by default)
      const origUA = window.navigator.userAgent;
      const origWebdriver = window.navigator.webdriver;
      Object.defineProperty(window.navigator, 'userAgent', { value: ANDROID_CHROME_UA, configurable: true });
      Object.defineProperty(window.navigator, 'webdriver', { value: false, configurable: true });
      Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true });
      Object.defineProperty(window, 'innerHeight', { value: 844, configurable: true });

      try {
        expect(app.evaluatePwaInstallEligibility()).toEqual({ eligible: true, mode: 'native_prompt' });

        // Hidden tab for 3 minutes -> must NOT fire
        Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
        app.initPwaInstallPrompt(120);
        vi.advanceTimersByTime(180000);
        expect(document.getElementById('pwa-install-banner')).toBeNull();

        // Visible for 115s -> still waiting
        Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
        vi.advanceTimersByTime(115000);
        expect(document.getElementById('pwa-install-banner')).toBeNull();

        // Crosses 120s visible -> appears!
        vi.advanceTimersByTime(5000);
        expect(document.getElementById('pwa-install-banner')).not.toBeNull();
      } finally {
        Object.defineProperty(window.navigator, 'userAgent', { value: origUA, configurable: true });
        Object.defineProperty(window.navigator, 'webdriver', { value: origWebdriver, configurable: true });
      }
    });
  });
});
