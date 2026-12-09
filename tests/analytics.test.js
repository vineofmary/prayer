import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';

const analyticsPath = path.resolve(process.cwd(), 'app/src/main/assets/js/analytics_service.js');
const analyticsPublicPath = path.resolve(process.cwd(), 'public/js/analytics_service.js');

function loadAnalyticsModule() {
  const code = fs.readFileSync(analyticsPath, 'utf8');
  const mod = { exports: {} };
  const fn = new Function('module', 'exports', 'window', 'document', 'navigator', 'localStorage', 'firebase', code);
  fn(mod, mod.exports, window, document, navigator, localStorage, window.firebase);
  return mod.exports;
}

const HUMAN_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';

function createProdEnv(overrides = {}) {
  return {
    location: {
      protocol: 'https:',
      hostname: 'mountofmercy.app',
      pathname: '/',
      search: '',
      hash: '',
      ...(overrides.location || {}),
    },
    navigator: {
      userAgent: HUMAN_UA,
      webdriver: false,
      language: 'en-US',
      standalone: false,
      ...(overrides.navigator || {}),
    },
    window: {
      innerWidth: 390,
      innerHeight: 844,
      matchMedia: () => ({ matches: false }),
      location: {
        protocol: 'https:',
        hostname: 'mountofmercy.app',
        pathname: '/',
        search: '',
        hash: '',
        ...(overrides.location || {}),
      },
      ...(overrides.window || {}),
    },
    referrer: overrides.referrer !== undefined ? overrides.referrer : '',
    storage: overrides.storage !== undefined ? overrides.storage : localStorage,
  };
}

describe('Mount of Mercy Privacy-First Analytics Service (momAnalytics)', () => {
  let momAnalytics;
  let loggedEvents;
  let syncedUserProps;
  let analyticsInitCalls;
  let originalFirebase;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    loggedEvents = [];
    syncedUserProps = [];
    analyticsInitCalls = 0;

    originalFirebase = globalThis.firebase;
    const mockAnalyticsSdk = {
      logEvent: (name, params) => loggedEvents.push({ name, params }),
      setUserProperties: (props) => syncedUserProps.push(props),
    };
    globalThis.firebase = {
      ...originalFirebase,
      analytics: () => {
        analyticsInitCalls += 1;
        return mockAnalyticsSdk;
      },
    };
    window.firebase = globalThis.firebase;

    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      configurable: true,
    });

    momAnalytics = loadAnalyticsModule();
    momAnalytics.resetForTests();
  });

  afterEach(() => {
    if (momAnalytics) momAnalytics.resetForTests();
    globalThis.firebase = originalFirebase;
    window.firebase = originalFirebase;
    vi.useRealTimers();
    localStorage.clear();
  });

  describe('Host Allowlist & Staging / Localhost Filtering', () => {
    it('allows https://mountofmercy.app, www.mountofmercy.app, and Android WebView asset host', () => {
      expect(momAnalytics.evaluateEligibility(createProdEnv()).allowed).toBe(true);
      expect(
        momAnalytics.evaluateEligibility(createProdEnv({ location: { hostname: 'www.mountofmercy.app' } })).allowed
      ).toBe(true);
      expect(
        momAnalytics.evaluateEligibility(
          createProdEnv({ location: { hostname: 'appassets.androidplatform.net', pathname: '/index.html' } })
        ).allowed
      ).toBe(true);
    });

    it('blocks localhost, 127.0.0.1, Firebase preview/staging URLs, and insecure http', () => {
      const blockedCases = [
        { protocol: 'http:', hostname: 'localhost' },
        { protocol: 'http:', hostname: '127.0.0.1' },
        { protocol: 'https:', hostname: 'mount-of-mercy--features-staging-abc123.web.app' },
        { protocol: 'https:', hostname: 'mount-of-mercy.web.app' },
        { protocol: 'https:', hostname: 'mount-of-mercy.firebaseapp.com' },
        { protocol: 'http:', hostname: 'mountofmercy.app' },
        { protocol: 'file:', hostname: '' },
      ];

      for (const loc of blockedCases) {
        const res = momAnalytics.evaluateEligibility(createProdEnv({ location: loc }));
        expect(res.allowed).toBe(false);
        expect(res.reason).toBe('non_production_host');
      }
    });
  });

  describe('Bot, Crawler, AI Scraper & Headless Filtering', () => {
    it('blocks known search crawlers, AI scrapers, link-preview unfurlers, and headless browsers', () => {
      const botUAs = [
        'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1',
        'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0)',
        'Mozilla/5.0 (compatible; PerplexityBot/1.0)',
        'WhatsApp/2.24.10.80 A',
        'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/128.0.0.0 Safari/537.36',
        'python-requests/2.31.0',
        'curl/8.5.0',
        '',
      ];

      for (const ua of botUAs) {
        const res = momAnalytics.evaluateEligibility(createProdEnv({ navigator: { userAgent: ua } }));
        expect(res.allowed).toBe(false);
        expect(res.reason).toBe('bot_or_crawler');
      }
    });

    it('blocks navigator.webdriver === true and 0x0 hidden web viewports, but allows Android WebView', () => {
      expect(
        momAnalytics.evaluateEligibility(createProdEnv({ navigator: { webdriver: true } })).reason
      ).toBe('bot_or_crawler');

      expect(
        momAnalytics.evaluateEligibility(createProdEnv({ window: { innerWidth: 0, innerHeight: 0 } })).reason
      ).toBe('bot_or_crawler');

      expect(
        momAnalytics.evaluateEligibility(
          createProdEnv({
            location: { hostname: 'appassets.androidplatform.net' },
            window: { innerWidth: 0, innerHeight: 0 },
          })
        ).allowed
      ).toBe(true);
    });
  });

  describe('Persistent Device Opt-Out (?notrack=1 / ?notrack=0)', () => {
    it('persists opt-out on ?notrack=1 and clears it on ?notrack=0', () => {
      const first = momAnalytics.evaluateEligibility(createProdEnv({ location: { search: '?notrack=1' } }));
      expect(first.allowed).toBe(false);
      expect(first.reason).toBe('opt_out');
      expect(first.optOutQueryAction).toBe('disabled');
      expect(momAnalytics.isOptedOut()).toBe(true);

      // Subsequent visit without query param stays opted out
      const second = momAnalytics.evaluateEligibility(createProdEnv());
      expect(second.allowed).toBe(false);
      expect(second.reason).toBe('opt_out');
      expect(second.optOutQueryAction).toBeNull();

      // Re-enable via ?notrack=0
      const third = momAnalytics.evaluateEligibility(createProdEnv({ location: { search: '?notrack=0' } }));
      expect(third.allowed).toBe(true);
      expect(third.optOutQueryAction).toBe('enabled');
      expect(momAnalytics.isOptedOut()).toBe(false);
    });

    it('stops active tracking immediately when setOptOut(true) is called', () => {
      momAnalytics.init(() => ({ activeTab: 'pray' }), createProdEnv());
      momAnalytics.activateVerifiedHuman('interaction');
      expect(momAnalytics.getState().verified).toBe(true);

      momAnalytics.setOptOut(true);
      expect(momAnalytics.isOptedOut()).toBe(true);
      expect(momAnalytics.getState().blockedReason).toBe('opt_out');

      const countBefore = loggedEvents.length;
      expect(momAnalytics.trackEvent('tab_switch', { tab_name: 'liturgy' })).toBe(false);
      expect(loggedEvents.length).toBe(countBefore);
    });
  });

  describe('Deferred Human Verification & Queued Event Flushing', () => {
    it('does NOT call firebase.analytics() on init(), and boots + flushes queue on first human interaction', () => {
      const ctxProvider = () => ({
        activeTab: 'liturgy',
        presentationMode: 'scroll',
        displayedLanguages: { geez_script: true, english: true, spanish_pr: true },
        theme: { palette: 'ethiopia', mode: 'dark' },
      });

      const env = createProdEnv({
        location: { pathname: '/our-father', search: '?utm_source=puerto_rico_mission&utm_medium=whatsapp' },
        navigator: { language: 'es-PR' },
        referrer: 'https://www.google.com/search?q=mount+of+mercy',
      });

      const initState = momAnalytics.init(ctxProvider, env);
      expect(initState.armed).toBe(true);
      expect(initState.verified).toBe(false);
      expect(analyticsInitCalls).toBe(0);

      // Queue an event before human interaction
      momAnalytics.trackEvent('tab_switch', { tab_name: 'liturgy', previous_tab: 'pray' });
      expect(loggedEvents.length).toBe(0);
      expect(momAnalytics.getState().queuedCount).toBe(1);

      // Trigger real human interaction
      window.dispatchEvent(new Event('pointerdown'));

      expect(analyticsInitCalls).toBe(1);
      expect(momAnalytics.getState().verified).toBe(true);
      expect(momAnalytics.getState().queuedCount).toBe(0);

      // User properties synced
      expect(syncedUserProps.length).toBe(1);
      expect(syncedUserProps[0]).toEqual({
        app_platform: 'web_browser',
        browser_lang: 'es-pr',
        active_languages: 'en,es_pr,gez',
        app_theme: 'ethiopia_dark',
      });

      // Events emitted in order: verified_human_visit, discovery_entry, flushed tab_switch
      expect(loggedEvents.map((e) => e.name)).toEqual([
        'verified_human_visit',
        'discovery_entry',
        'tab_switch',
      ]);
      expect(loggedEvents[0].params).toMatchObject({
        verify_trigger: 'interaction',
        app_platform: 'web_browser',
        entry_type: 'seo_deep_link',
        deep_link_slug: '/our-father',
        referrer_domain: 'www.google.com',
        utm_source: 'puerto_rico_mission',
        utm_medium: 'whatsapp',
        browser_lang: 'es-pr',
        active_languages: 'en,es_pr,gez',
        language_count: 3,
        app_theme: 'ethiopia_dark',
      });
    });

    it('verifies after 4s of visible foreground dwell, but NEVER while tab is hidden', () => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      momAnalytics.init(() => ({ activeTab: 'pray' }), createProdEnv());

      vi.advanceTimersByTime(10000);
      expect(analyticsInitCalls).toBe(0);
      expect(momAnalytics.getState().verified).toBe(false);

      // Now tab becomes visible
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
      vi.advanceTimersByTime(4500);
      expect(analyticsInitCalls).toBe(1);
      expect(momAnalytics.getState().verified).toBe(true);
      expect(loggedEvents[0].name).toBe('verified_human_visit');
      expect(loggedEvents[0].params.verify_trigger).toBe('visible_dwell');
      // Home direct visits do not emit duplicate discovery_entry
      expect(loggedEvents.some((e) => e.name === 'discovery_entry')).toBe(false);
    });
  });

  describe('Landing Acquisition, Platform Detection & Engagement Milestones', () => {
    it('classifies platform (android_app, pwa_installed, web_browser) and entry_type accurately', () => {
      const androidSnap = momAnalytics.captureLandingSnapshot(
        createProdEnv({
          location: { hostname: 'appassets.androidplatform.net', pathname: '/assets/index.html' },
        })
      );
      expect(androidSnap.app_platform).toBe('android_app');
      expect(androidSnap.entry_type).toBe('direct_home');
      expect(androidSnap.deep_link_slug).toBe('/');

      const pwaSnap = momAnalytics.captureLandingSnapshot(
        createProdEnv({
          window: { matchMedia: (q) => ({ matches: q === '(display-mode: standalone)' }) },
          location: { hash: '#id=abc123' },
        })
      );
      expect(pwaSnap.app_platform).toBe('pwa_installed');
      expect(pwaSnap.entry_type).toBe('short_link');

      const stateShareSnap = momAnalytics.captureLandingSnapshot(
        createProdEnv({ location: { hash: '#s=eyJ0YWciOjF9' } })
      );
      expect(stateShareSnap.entry_type).toBe('shared_state_link');

      const campaignSnap = momAnalytics.captureLandingSnapshot(
        createProdEnv({
          location: { pathname: '/', search: '?utm_source=ethiopia_family&utm_medium=telegram' },
          referrer: 'https://www.mountofmercy.app/our-father',
        })
      );
      expect(campaignSnap.entry_type).toBe('campaign_link');
      expect(campaignSnap.referrer_domain).toBe('direct');
      expect(campaignSnap.utm_source).toBe('ethiopia_family');

      const learnSnap = momAnalytics.captureLandingSnapshot(
        createProdEnv({ location: { pathname: '/learn' } })
      );
      expect(learnSnap.entry_type).toBe('learn_route');
    });

    it('emits foreground prayer_engagement_milestone at 1m and 5m only while page is visible', () => {
      momAnalytics.init(
        () => ({
          activeTab: 'liturgy',
          presentationMode: 'slides',
          displayedLanguages: { geez_script: true, amharic_script: true, english: true },
        }),
        createProdEnv()
      );
      momAnalytics.activateVerifiedHuman('interaction');

      // Advance 60s while visible -> 1m milestone fires
      vi.advanceTimersByTime(60000);
      let milestones = loggedEvents.filter((e) => e.name === 'prayer_engagement_milestone');
      expect(milestones.length).toBe(1);
      expect(milestones[0].params).toMatchObject({
        milestone_seconds: 60,
        milestone_label: '1m',
        active_tab: 'liturgy',
        presentation_mode: 'slides',
        active_languages: 'am,en,gez',
      });

      // Hide tab for 5 minutes -> NO new milestone fires while backgrounded
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      vi.advanceTimersByTime(300000);
      milestones = loggedEvents.filter((e) => e.name === 'prayer_engagement_milestone');
      expect(milestones.length).toBe(1);

      // Return to foreground for 4 minutes -> reaches 300s (5m) milestone
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
      vi.advanceTimersByTime(240000);
      milestones = loggedEvents.filter((e) => e.name === 'prayer_engagement_milestone');
      expect(milestones.length).toBe(2);
      expect(milestones[1].params.milestone_label).toBe('5m');
    });
  });

  describe('Zero-PII Helpers, Debounced Search/Language & Asset Parity', () => {
    it('normalizes section names and language profiles cleanly', () => {
      expect(
        momAnalytics.normalizeSectionName('Before Liturgy | ዘቅድመ ቅዳሴ::→ <i>Matins</i> — Morning Prayer | ጸሎተ ነግህ')
      ).toBe('Matins — Morning Prayer');
      expect(momAnalytics.normalizeSectionName('→ Psalm 50 | መዝሙር ዘዳዊት ፶')).toBe('Psalm Verse/Chapter');
      expect(
        momAnalytics.formatCompactLanguageCodes({
          english: true,
          geez_script: true,
          amharic_script: true,
          tigrinya_script: true,
          spanish_pr: true,
          french: false,
        })
      ).toBe('am,en,es_pr,gez,ti');
    });

    it('records search_used with result buckets only (never raw query text) and debounces language changes', () => {
      const langs = { geez_script: true, english: true, spanish: true };
      momAnalytics.init(() => ({ displayedLanguages: langs }), createProdEnv());
      momAnalytics.activateVerifiedHuman('interaction');

      momAnalytics.trackSearchUsedDebounced(0);
      momAnalytics.trackSearchUsedDebounced(12);
      vi.advanceTimersByTime(1600);

      const searchEvents = loggedEvents.filter((e) => e.name === 'search_used');
      expect(searchEvents.length).toBe(1);
      expect(searchEvents[0].params).toMatchObject({
        has_results: 1,
        match_bucket: '6-20',
      });
      expect(searchEvents[0].params.query).toBeUndefined();

      momAnalytics.trackLanguageProfileDebounced(langs, 'spanish', true);
      vi.advanceTimersByTime(1600);
      const langEvents = loggedEvents.filter((e) => e.name === 'language_profile_changed');
      expect(langEvents.length).toBe(1);
      expect(langEvents[0].params).toMatchObject({
        active_languages: 'en,es,gez',
        language_count: 3,
        changed_language: 'es',
        enabled: 1,
      });
    });

    it('keeps Android & Web analytics_service.js byte-identical and includes privacy disclosure in both HTML & Modals.tsx', () => {
      const androidCode = fs.readFileSync(analyticsPath, 'utf8');
      const publicCode = fs.readFileSync(analyticsPublicPath, 'utf8');
      expect(publicCode).toBe(androidCode);

      const androidHtml = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/index.html'), 'utf8');
      const rootHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
      const modalsTsx = fs.readFileSync(path.resolve(process.cwd(), 'src/components/Modals.tsx'), 'utf8');

      expect(androidHtml.indexOf('js/analytics_service.js')).toBeGreaterThan(-1);
      expect(androidHtml.indexOf('js/analytics_service.js')).toBeLessThan(androidHtml.indexOf('js/script.js'));

      expect(rootHtml.indexOf('/js/analytics_service.js')).toBeGreaterThan(-1);
      expect(rootHtml.indexOf('/js/analytics_service.js')).toBeLessThan(rootHtml.indexOf('/js/script.js'));

      expect(androidHtml).toContain('Anonymous Usage Analytics:');
      expect(androidHtml).toContain('?notrack=1');
      expect(modalsTsx).toContain('Anonymous Usage Analytics:');
      expect(modalsTsx).toContain('?notrack=1');
    });
  });
});
