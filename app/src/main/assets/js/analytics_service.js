/*
 * Mount of Mercy — Privacy-First, Bot-Filtered Firebase Analytics (GA4) Service
 *
 * Design goals:
 * 1. Zero bot/crawler/staging/localhost inflation:
 *    - Strictly allowlists production hosts (mountofmercy.app, www.mountofmercy.app,
 *      appassets.androidplatform.net for Android WebView).
 *    - Excludes known bots, search crawlers, AI scrapers, link-preview unfurlers,
 *      headless browsers, and navigator.webdriver sessions.
 *    - Supports persistent device opt-out via ?notrack=1 (clear with ?notrack=0).
 *    - Defers firebase.analytics() initialization until a real human signal occurs
 *      (first pointer/touch/key/wheel interaction OR 4s of visible foreground dwell),
 *      preventing stealth 0-2s scrapers from inflating GA4 "Active Users".
 * 2. High-signal, privacy-respecting liturgical telemetry:
 *    - Zero PII (never records custom names, emails, raw search queries, or audio).
 *    - Captures landing acquisition (Web vs PWA vs Android, referrer domain, UTM
 *      parish/mission tags, #id= / #s= shared links, SEO deep links, browser locale).
 *    - Tracks meaningful SPA engagement: tab switches, expanded prayer/liturgy
 *      sections, Slides Mode, language & theme selections, shares, Targuma/Learn
 *      usage, and visible foreground prayer duration milestones (1m/5m/15m/30m/60m).
 */
(function (global) {
    'use strict';

    const OPT_OUT_STORAGE_KEY = 'mom_analytics_optout';
    const ALLOWED_PROD_HOSTS = new Set([
        'mountofmercy.app',
        'www.mountofmercy.app',
        'appassets.androidplatform.net'
    ]);
    const HUMAN_DWELL_MS = 4000;
    const ENGAGEMENT_MILESTONES_SEC = [60, 300, 900, 1800, 3600];
    const MAX_QUEUED_EVENTS = 12;

    const BOT_USER_AGENT_REGEX = new RegExp(
        [
            'bot', 'crawl', 'spider', 'slurp', 'mediapartners',
            'facebookexternalhit', 'facebot', 'whatsapp', 'telegrambot',
            'twitterbot', 'linkedinbot', 'discordbot', 'slackbot',
            'applebot', 'bingpreview', 'google-inspectiontool', 'googleother',
            'headlesschrome', 'phantomjs', 'puppeteer', 'playwright', 'selenium',
            'lighthouse', 'pagespeed', 'gtmetrix', 'pingdom', 'uptimerobot', 'statuscake',
            'curl', 'wget', 'python-requests', 'axios', 'node-fetch', 'go-http-client',
            'gptbot', 'chatgpt-user', 'oai-searchbot', 'claudebot', 'claude-web',
            'anthropic-ai', 'perplexitybot', 'meta-externalagent', 'bytespider',
            'ccbot', 'ahrefsbot', 'semrushbot', 'mj12bot', 'dotbot', 'petalbot',
            'yandex', 'baiduspider', 'sogou', 'duckduckbot', 'ia_archiver'
        ].join('|'),
        'i'
    );

    const LANG_CODE_MAP = {
        geez_script: 'gez',
        geez_phonetic: 'gez_ph',
        amharic_script: 'am',
        amharic_phonetic: 'am_ph',
        tigrinya_script: 'ti',
        tigrinya_phonetic: 'ti_ph',
        english: 'en',
        spanish: 'es',
        spanish_pr: 'es_pr',
        french: 'fr',
        german: 'de',
        arabic: 'ar',
        greek: 'el',
        hebrew: 'he',
        coptic: 'cop',
        malayalam: 'ml'
    };

    function sanitizeString(val, maxLen = 100) {
        if (val === null || val === undefined) return '';
        const str = String(val).replace(/[\r\n\t]+/g, ' ').trim();
        return str.length > maxLen ? str.slice(0, maxLen) : str;
    }

    function sanitizeEventName(name) {
        return sanitizeString(name, 40)
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, '_')
            .replace(/^_+/, '')
            .slice(0, 40);
    }

    function sanitizeParams(params) {
        if (!params || typeof params !== 'object') return {};
        const clean = {};
        Object.keys(params).forEach((rawKey) => {
            const key = sanitizeEventName(rawKey);
            if (!key) return;
            const val = params[rawKey];
            if (val === undefined || val === null || val === '') return;
            if (typeof val === 'number') {
                if (Number.isFinite(val)) clean[key] = val;
            } else if (typeof val === 'boolean') {
                clean[key] = val ? 1 : 0;
            } else {
                const str = sanitizeString(val, 100);
                if (str) clean[key] = str;
            }
        });
        return clean;
    }

    function formatCompactLanguageCodes(displayedLanguages) {
        if (!displayedLanguages || typeof displayedLanguages !== 'object') return '';
        const codes = Object.keys(displayedLanguages)
            .filter((k) => Boolean(displayedLanguages[k]))
            .map((k) => LANG_CODE_MAP[k] || k.slice(0, 6))
            .sort();
        const unique = Array.from(new Set(codes));
        return unique.join(',').slice(0, 36);
    }

    function normalizeSectionName(rawTitle) {
        if (!rawTitle) return 'unknown';
        // If composite parent::child key, keep the leaf section name for crisp reporting
        const leaf = String(rawTitle).includes('::')
            ? String(rawTitle).split('::').pop()
            : String(rawTitle);
        const withoutHtml = leaf.replace(/<[^>]*>/g, '');
        const withoutArrows = withoutHtml.replace(/^[→\s]+/, '');
        const primaryEnglish = withoutArrows.split('|')[0].trim();
        // Collapse specific Psalm/Song verse numbers into clean buckets so GA4 cardinality stays bounded
        if (/^Psalm\s+\d+/i.test(primaryEnglish)) return 'Psalm Verse/Chapter';
        return sanitizeString(primaryEnglish || withoutArrows, 80) || 'unknown';
    }

    function getMatchCountBucket(count) {
        const n = Number(count) || 0;
        if (n <= 0) return '0';
        if (n <= 5) return '1-5';
        if (n <= 20) return '6-20';
        return '21+';
    }

    function applyOptOutQueryFlag(searchStr, storage) {
        try {
            const params = new URLSearchParams(searchStr || '');
            if (!params.has('notrack')) return null;
            const raw = (params.get('notrack') || '').trim().toLowerCase();
            if (raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on') {
                if (storage && typeof storage.setItem === 'function') {
                    storage.setItem(OPT_OUT_STORAGE_KEY, '1');
                }
                return true;
            }
            if (raw === '0' || raw === 'false' || raw === 'no' || raw === 'off') {
                if (storage && typeof storage.removeItem === 'function') {
                    storage.removeItem(OPT_OUT_STORAGE_KEY);
                }
                return false;
            }
        } catch (_) {
            // ignore malformed search strings or restricted storage
        }
        return null;
    }

    function isOptedOutInStorage(storage) {
        try {
            return Boolean(storage && typeof storage.getItem === 'function' && storage.getItem(OPT_OUT_STORAGE_KEY) === '1');
        } catch (_) {
            return false;
        }
    }

    function isLikelyAutomatedClient(env) {
        const nav = (env && env.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
        const win = (env && env.window) || (typeof window !== 'undefined' ? window : null);
        const host = String(
            (env && env.hostname) ||
            (win && win.location && win.location.hostname) ||
            ''
        ).toLowerCase();

        if (!nav) return true;
        if (nav.webdriver === true) return true;

        const ua = String(nav.userAgent || '').trim();
        if (!ua) return true;
        if (BOT_USER_AGENT_REGEX.test(ua)) return true;

        const isAndroidAssetHost = host === 'appassets.androidplatform.net';
        if (
            win &&
            !isAndroidAssetHost &&
            typeof win.innerWidth === 'number' &&
            typeof win.innerHeight === 'number' &&
            win.innerWidth === 0 &&
            win.innerHeight === 0
        ) {
            return true;
        }

        return false;
    }

    function evaluateEligibility(env) {
        const win = (env && env.window) || (typeof window !== 'undefined' ? window : null);
        const storage = (env && env.storage !== undefined)
            ? env.storage
            : (typeof localStorage !== 'undefined' ? localStorage : null);
        const loc = (env && env.location) || (win && win.location) || {};
        const protocol = String(loc.protocol || '').toLowerCase();
        const hostname = String(loc.hostname || '').toLowerCase();
        const search = String(loc.search || '');

        const flagResult = applyOptOutQueryFlag(search, storage);
        const optOutQueryAction = flagResult === true ? 'disabled' : (flagResult === false ? 'enabled' : null);
        if (isOptedOutInStorage(storage)) {
            return { allowed: false, reason: 'opt_out', optOutQueryAction };
        }

        if (protocol !== 'https:' || !ALLOWED_PROD_HOSTS.has(hostname)) {
            return { allowed: false, reason: 'non_production_host', optOutQueryAction };
        }

        if (isLikelyAutomatedClient({ navigator: (env && env.navigator) || (typeof navigator !== 'undefined' ? navigator : null), window: win, hostname })) {
            return { allowed: false, reason: 'bot_or_crawler', optOutQueryAction };
        }

        return { allowed: true, reason: 'eligible', optOutQueryAction };
    }

    function detectAppPlatform(env) {
        const win = (env && env.window) || (typeof window !== 'undefined' ? window : null);
        const nav = (env && env.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
        const loc = (env && env.location) || (win && win.location) || {};
        const hostname = String(loc.hostname || '').toLowerCase();
        const ua = String((nav && nav.userAgent) || '');

        if (hostname === 'appassets.androidplatform.net' || (win && win.AndroidTargumaBridge) || /;\s*wv\)/i.test(ua)) {
            return 'android_app';
        }

        try {
            const isStandalone =
                (nav && nav.standalone === true) ||
                (win && typeof win.matchMedia === 'function' && win.matchMedia('(display-mode: standalone)').matches);
            if (isStandalone) return 'pwa_installed';
        } catch (_) {
            // ignore matchMedia errors
        }

        return 'web_browser';
    }

    function parseReferrerDomain(referrerStr, ownHost) {
        const ref = String(referrerStr || '').trim();
        if (!ref) return 'direct';
        try {
            const refHost = new URL(ref).hostname.toLowerCase();
            if (!refHost) return 'direct';
            const normOwn = String(ownHost || '').toLowerCase().replace(/^www\./, '');
            const normRef = refHost.replace(/^www\./, '');
            if (normOwn && normRef === normOwn) return 'direct';
            return sanitizeString(refHost, 80) || 'direct';
        } catch (_) {
            return 'direct';
        }
    }

    function captureLandingSnapshot(env) {
        const win = (env && env.window) || (typeof window !== 'undefined' ? window : null);
        const doc = (env && env.document) || (typeof document !== 'undefined' ? document : null);
        const nav = (env && env.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
        const loc = (env && env.location) || (win && win.location) || {};

        const rawPath = String(loc.pathname || '/');
        const cleanedPath = rawPath
            .replace(/^\/assets\/index\.html$/i, '/')
            .replace(/\/index\.html$/i, '/')
            .replace(/\.html$/i, '')
            .replace(/\/+$/, '') || '/';
        const search = String(loc.search || '');
        const hash = String(loc.hash || '');
        const params = new URLSearchParams(search);

        const utmSource = sanitizeString(params.get('utm_source'), 60);
        const utmMedium = sanitizeString(params.get('utm_medium'), 60);
        const utmCampaign = sanitizeString(params.get('utm_campaign'), 60);

        let entryType = 'direct_home';
        if (hash.startsWith('#id=')) {
            entryType = 'short_link';
        } else if (hash.startsWith('#s=')) {
            entryType = 'shared_state_link';
        } else if (/^\/learn(\/|$)/i.test(cleanedPath) || /^#\/?learn(\?|$)/i.test(hash)) {
            entryType = 'learn_route';
        } else if (cleanedPath !== '/' || params.has('prayer') || params.has('psalm') || params.has('card')) {
            entryType = 'seo_deep_link';
        } else if (utmSource) {
            entryType = 'campaign_link';
        }

        const referrerStr = (env && env.referrer !== undefined)
            ? env.referrer
            : (doc ? doc.referrer : '');

        const browserLang = sanitizeString((nav && nav.language) || '', 20).toLowerCase() || 'unknown';

        return {
            app_platform: detectAppPlatform({ window: win, navigator: nav, location: loc }),
            entry_type: entryType,
            deep_link_slug: sanitizeString(cleanedPath, 60) || '/',
            referrer_domain: parseReferrerDomain(referrerStr, loc.hostname),
            utm_source: utmSource || undefined,
            utm_medium: utmMedium || undefined,
            utm_campaign: utmCampaign || undefined,
            browser_lang: browserLang
        };
    }

    // Capture the original landing URL & referrer synchronously before initApp() mutates hashes
    const initialLandingSnapshot = (typeof window !== 'undefined')
        ? captureLandingSnapshot({ window, document, navigator })
        : null;

    // Runtime state
    const state = {
        initialized: false,
        armed: false,
        verified: false,
        blockedReason: null,
        optOutQueryAction: null,
        analyticsInstance: null,
        contextProvider: null,
        landing: initialLandingSnapshot,
        pendingQueue: [],
        firedMilestones: new Set(),
        visibleDwellMs: 0,
        lastVisibleTickAt: null,
        dwellIntervalId: null,
        engagementVisibleSec: 0,
        engagementIntervalId: null,
        interactionHandlersBound: false,
        langDebounceTimer: null,
        searchDebounceTimer: null,
        lastSyncedUserPropsKey: ''
    };

    function getCurrentContext() {
        try {
            if (typeof state.contextProvider === 'function') {
                return state.contextProvider() || {};
            }
        } catch (_) {
            // ignore provider errors
        }
        return {};
    }

    function syncUserProperties(ctxOverride) {
        if (!state.analyticsInstance || typeof state.analyticsInstance.setUserProperties !== 'function') return;
        const ctx = ctxOverride || getCurrentContext();
        const landing = state.landing || captureLandingSnapshot();
        const compactLangs = formatCompactLanguageCodes(ctx.displayedLanguages);
        const themeStr = ctx.theme && ctx.theme.palette
            ? sanitizeString(`${ctx.theme.palette}_${ctx.theme.mode || 'light'}`, 36)
            : '';

        const props = {
            app_platform: sanitizeString(landing.app_platform, 36),
            browser_lang: sanitizeString(landing.browser_lang, 36)
        };
        if (compactLangs) props.active_languages = compactLangs;
        if (themeStr) props.app_theme = themeStr;

        const key = JSON.stringify(props);
        if (key === state.lastSyncedUserPropsKey) return;
        state.lastSyncedUserPropsKey = key;

        try {
            state.analyticsInstance.setUserProperties(props);
        } catch (_) {
            // ignore SDK errors
        }
    }

    function sendToAnalytics(eventName, params) {
        if (!state.analyticsInstance || typeof state.analyticsInstance.logEvent !== 'function') return false;
        const cleanName = sanitizeEventName(eventName);
        if (!cleanName) return false;
        const cleanParams = sanitizeParams(params);
        try {
            state.analyticsInstance.logEvent(cleanName, cleanParams);
            return true;
        } catch (_) {
            return false;
        }
    }

    function startForegroundEngagementTracker() {
        if (state.engagementIntervalId || typeof setInterval !== 'function') return;
        state.engagementIntervalId = setInterval(() => {
            if (typeof document !== 'undefined' && document.visibilityState && document.visibilityState !== 'visible') {
                return;
            }
            state.engagementVisibleSec += 15;
            for (const milestoneSec of ENGAGEMENT_MILESTONES_SEC) {
                if (state.engagementVisibleSec >= milestoneSec && !state.firedMilestones.has(milestoneSec)) {
                    state.firedMilestones.add(milestoneSec);
                    const ctx = getCurrentContext();
                    const landing = state.landing || {};
                    const label = `${Math.round(milestoneSec / 60)}m`;
                    sendToAnalytics('prayer_engagement_milestone', {
                        milestone_seconds: milestoneSec,
                        milestone_label: label,
                        active_tab: ctx.activeTab || 'pray',
                        presentation_mode: ctx.presentationMode || 'scroll',
                        app_platform: landing.app_platform || 'web_browser',
                        active_languages: formatCompactLanguageCodes(ctx.displayedLanguages)
                    });
                }
            }
        }, 15000);
        if (state.engagementIntervalId && typeof state.engagementIntervalId.unref === 'function') {
            state.engagementIntervalId.unref();
        }
    }

    function teardownVerificationListeners() {
        if (state.dwellIntervalId) {
            clearInterval(state.dwellIntervalId);
            state.dwellIntervalId = null;
        }
        if (state.interactionHandlersBound && typeof window !== 'undefined') {
            ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((evt) => {
                window.removeEventListener(evt, handleFirstHumanInteraction, true);
            });
            state.interactionHandlersBound = false;
        }
    }

    function activateVerifiedHuman(trigger) {
        if (state.verified || state.blockedReason) return false;
        teardownVerificationListeners();

        // Re-check opt-out right before booting SDK in case setOptOut(true) was called dynamically
        if (isOptedOutInStorage(typeof localStorage !== 'undefined' ? localStorage : null)) {
            state.blockedReason = 'opt_out';
            state.pendingQueue = [];
            return false;
        }

        let analyticsObj = null;
        try {
            if (typeof firebase !== 'undefined' && typeof firebase.analytics === 'function') {
                analyticsObj = firebase.analytics();
            }
        } catch (e) {
            console.warn('Firebase Analytics initialization skipped or blocked:', e);
            state.blockedReason = 'sdk_blocked';
            state.pendingQueue = [];
            return false;
        }

        if (!analyticsObj) {
            state.blockedReason = 'sdk_unavailable';
            state.pendingQueue = [];
            return false;
        }

        state.verified = true;
        state.analyticsInstance = analyticsObj;

        const ctx = getCurrentContext();
        const landing = state.landing || captureLandingSnapshot();
        const compactLangs = formatCompactLanguageCodes(ctx.displayedLanguages);
        const langCount = compactLangs ? compactLangs.split(',').length : 0;
        const themeStr = ctx.theme && ctx.theme.palette
            ? `${ctx.theme.palette}_${ctx.theme.mode || 'light'}`
            : undefined;

        syncUserProperties(ctx);

        sendToAnalytics('verified_human_visit', {
            verify_trigger: trigger || 'interaction',
            app_platform: landing.app_platform,
            entry_type: landing.entry_type,
            deep_link_slug: landing.deep_link_slug,
            referrer_domain: landing.referrer_domain,
            utm_source: landing.utm_source,
            utm_medium: landing.utm_medium,
            utm_campaign: landing.utm_campaign,
            browser_lang: landing.browser_lang,
            active_languages: compactLangs,
            language_count: langCount,
            app_theme: themeStr
        });

        if (landing.entry_type && landing.entry_type !== 'direct_home') {
            sendToAnalytics('discovery_entry', {
                entry_type: landing.entry_type,
                deep_link_slug: landing.deep_link_slug,
                referrer_domain: landing.referrer_domain,
                utm_source: landing.utm_source,
                utm_medium: landing.utm_medium,
                utm_campaign: landing.utm_campaign,
                app_platform: landing.app_platform
            });
        }

        // Flush any events triggered during the initial human interaction
        const queued = state.pendingQueue.slice();
        state.pendingQueue = [];
        queued.forEach(({ name, params }) => sendToAnalytics(name, params));

        startForegroundEngagementTracker();
        return true;
    }

    function handleFirstHumanInteraction() {
        activateVerifiedHuman('interaction');
    }

    function init(contextProvider, envOverride) {
        if (typeof contextProvider === 'function') {
            state.contextProvider = contextProvider;
        }
        if (state.initialized) return getState();
        state.initialized = true;

        if (envOverride) {
            state.landing = captureLandingSnapshot(envOverride);
        } else if (!state.landing && typeof window !== 'undefined') {
            state.landing = captureLandingSnapshot({ window, document, navigator });
        }

        const eligibility = evaluateEligibility(envOverride);
        state.optOutQueryAction = eligibility.optOutQueryAction || null;

        if (!envOverride && eligibility.optOutQueryAction && typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
            try {
                const url = new URL(window.location.href);
                if (url.searchParams.has('notrack')) {
                    url.searchParams.delete('notrack');
                    const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
                    window.history.replaceState(null, '', cleanUrl);
                }
            } catch (_) {
                // ignore history errors in sandboxed frames
            }
        }

        if (!eligibility.allowed) {
            state.blockedReason = eligibility.reason;
            state.pendingQueue = [];
            return getState();
        }

        state.armed = true;
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((evt) => {
                window.addEventListener(evt, handleFirstHumanInteraction, { capture: true, passive: true });
            });
            state.interactionHandlersBound = true;
        }

        // Foreground-visible dwell timer: counts only while page is actually visible on screen
        state.visibleDwellMs = 0;
        state.lastVisibleTickAt = Date.now();
        if (typeof setInterval === 'function') {
            state.dwellIntervalId = setInterval(() => {
                if (state.verified || state.blockedReason) {
                    teardownVerificationListeners();
                    return;
                }
                const now = Date.now();
                const isVisible = typeof document === 'undefined' || !document.visibilityState || document.visibilityState === 'visible';
                if (isVisible) {
                    const delta = Math.min(1000, Math.max(0, now - (state.lastVisibleTickAt || now)));
                    state.visibleDwellMs += delta;
                    if (state.visibleDwellMs >= HUMAN_DWELL_MS) {
                        activateVerifiedHuman('visible_dwell');
                    }
                }
                state.lastVisibleTickAt = now;
            }, 500);
            if (state.dwellIntervalId && typeof state.dwellIntervalId.unref === 'function') {
                state.dwellIntervalId.unref();
            }
        }

        return getState();
    }

    function trackEvent(eventName, params = {}) {
        if (state.blockedReason) return false;
        const landing = state.landing || {};
        const merged = {
            app_platform: landing.app_platform,
            ...params
        };

        if (state.verified && state.analyticsInstance) {
            return sendToAnalytics(eventName, merged);
        }

        if (state.armed && state.pendingQueue.length < MAX_QUEUED_EVENTS) {
            state.pendingQueue.push({ name: eventName, params: merged });
        }
        return false;
    }

    function trackLanguageProfileDebounced(displayedLanguages, changedLang, enabled) {
        if (state.blockedReason) return;
        clearTimeout(state.langDebounceTimer);
        state.langDebounceTimer = setTimeout(() => {
            const compact = formatCompactLanguageCodes(displayedLanguages);
            const count = compact ? compact.split(',').length : 0;
            syncUserProperties();
            trackEvent('language_profile_changed', {
                active_languages: compact,
                language_count: count,
                changed_language: LANG_CODE_MAP[changedLang] || sanitizeString(changedLang, 20),
                enabled: Boolean(enabled)
            });
        }, 1500);
    }

    function trackSearchUsedDebounced(matchCount) {
        if (state.blockedReason) return;
        clearTimeout(state.searchDebounceTimer);
        state.searchDebounceTimer = setTimeout(() => {
            const n = Number(matchCount) || 0;
            trackEvent('search_used', {
                has_results: n > 0,
                match_bucket: getMatchCountBucket(n)
            });
        }, 1500);
    }

    function setOptOut(shouldOptOut) {
        const storage = typeof localStorage !== 'undefined' ? localStorage : null;
        try {
            if (shouldOptOut) {
                if (storage) storage.setItem(OPT_OUT_STORAGE_KEY, '1');
                state.blockedReason = 'opt_out';
                state.verified = false;
                state.analyticsInstance = null;
                state.pendingQueue = [];
                teardownVerificationListeners();
                if (state.engagementIntervalId) {
                    clearInterval(state.engagementIntervalId);
                    state.engagementIntervalId = null;
                }
            } else {
                if (storage) storage.removeItem(OPT_OUT_STORAGE_KEY);
                if (state.blockedReason === 'opt_out') {
                    state.blockedReason = null;
                }
            }
        } catch (_) {
            // ignore storage errors
        }
    }

    function isOptedOut() {
        return isOptedOutInStorage(typeof localStorage !== 'undefined' ? localStorage : null);
    }

    function getState() {
        return {
            initialized: state.initialized,
            armed: state.armed,
            verified: state.verified,
            blockedReason: state.blockedReason,
            optOutQueryAction: state.optOutQueryAction,
            landing: state.landing ? { ...state.landing } : null,
            queuedCount: state.pendingQueue.length,
            firedMilestones: Array.from(state.firedMilestones)
        };
    }

    function resetForTests() {
        teardownVerificationListeners();
        if (state.engagementIntervalId) {
            clearInterval(state.engagementIntervalId);
            state.engagementIntervalId = null;
        }
        clearTimeout(state.langDebounceTimer);
        clearTimeout(state.searchDebounceTimer);
        state.initialized = false;
        state.armed = false;
        state.verified = false;
        state.blockedReason = null;
        state.optOutQueryAction = null;
        state.analyticsInstance = null;
        state.contextProvider = null;
        state.landing = null;
        state.pendingQueue = [];
        state.firedMilestones = new Set();
        state.visibleDwellMs = 0;
        state.lastVisibleTickAt = null;
        state.engagementVisibleSec = 0;
        state.lastSyncedUserPropsKey = '';
    }

    const api = {
        OPT_OUT_STORAGE_KEY,
        ALLOWED_PROD_HOSTS: Array.from(ALLOWED_PROD_HOSTS),
        HUMAN_DWELL_MS,
        ENGAGEMENT_MILESTONES_SEC,
        init,
        trackEvent,
        trackLanguageProfileDebounced,
        trackSearchUsedDebounced,
        syncUserProperties,
        activateVerifiedHuman,
        evaluateEligibility,
        isLikelyAutomatedClient,
        captureLandingSnapshot,
        detectAppPlatform,
        parseReferrerDomain,
        normalizeSectionName,
        formatCompactLanguageCodes,
        getMatchCountBucket,
        setOptOut,
        isOptedOut,
        getState,
        resetForTests
    };

    if (typeof window !== 'undefined') {
        window.momAnalytics = api;
    }
    if (typeof global !== 'undefined') {
        global.momAnalytics = api;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
