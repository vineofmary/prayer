/*
 * Mount of Mercy — Interactive Spotlight Coachmark Tutorial Engine
 *
 * Industry best-practice onboarding for worship & liturgy:
 * - Never blocks first-time visitors on load (gentle opt-in 20s tour pill on Pray;
 *   never fires on SEO/shared deep links, Slides Mode, or bots).
 * - Just-in-time 3–4 step Spotlight Coachmarks on first visit to specialized tabs
 *   (Liturgy, Learn, Targuma), 1-tap skippable and remembered per tab in localStorage.
 * - Re-playable anytime from compact "Tour" buttons at the top of both Left & Right
 *   Settings panels and a full Guided Tours grid inside the (?) Help modal.
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'mom_tutorials_v1';

    const TOURS = {
        pray: {
            id: 'pray',
            label: 'Pray Tab',
            duration: '20s',
            summary: 'Daily prayers, languages & Slides Mode',
            requiredTab: 'pray',
            steps: [
                {
                    selector: '#prayer-display .section-title, #prayer-display',
                    title: 'Daily Prayers',
                    body: 'Tap any section heading to expand or collapse it.',
                    sidebar: 'close'
                },
                {
                    selector: '#tour-select-languages-heading, #language-toggles',
                    title: 'Parallel Languages',
                    body: 'Toggle multiple scripts and phonetic guides side by side.',
                    sidebar: 'left'
                },
                {
                    selector: '#presentation-mode-toggle-header',
                    title: 'Slides Mode',
                    body: 'Switch to full-screen, swipeable cards for worship or projection.',
                    sidebar: 'close'
                },
                {
                    selector: '#prayers-panel-toggle',
                    title: 'Prayers Panel',
                    body: 'Open here to add Theotokia, Psalms, or Liturgy sections.',
                    sidebar: 'close'
                }
            ]
        },
        liturgy: {
            id: 'liturgy',
            label: 'Divine Liturgy',
            duration: '20s',
            summary: 'Lectionary calendar, Anaphoras, Slides & sharing',
            requiredTab: 'liturgy',
            steps: [
                {
                    selector: '#liturgical-calendar-bar',
                    title: 'EOTC Calendar & Lectionary',
                    body: 'Today\'s date and readings load automatically. Tap the clock to preview any date.',
                    sidebar: 'close'
                },
                {
                    selector: '#anaphora-selector, #tour-anaphora-label, #show-anaphora-toggle',
                    title: 'Anaphora & Liturgy Sections',
                    body: 'Choose the Anaphora and customize which Liturgy sections appear.',
                    sidebar: 'right',
                    revealContainer: '#anaphora-settings'
                },
                {
                    selector: '#presentation-mode-toggle-header',
                    title: 'Sanctuary Slides',
                    body: 'Use Slides Mode during Qidase for large text and quick reading options.',
                    sidebar: 'close'
                },
                {
                    selector: '#share-link-button',
                    title: 'Share Liturgy',
                    body: 'Copy a short link to share today\'s setup with your parish or family.',
                    sidebar: 'left'
                }
            ]
        },
        learn: {
            id: 'learn',
            label: 'Learn & Sunday School',
            duration: '15s',
            summary: 'Class tiers, Jeopardy & Ge\'ez study',
            requiredTab: 'learn',
            steps: [
                {
                    selector: '#learning-class-select',
                    title: 'Class Tier',
                    body: 'Pick a Sunday School class to tailor board size and difficulty.',
                    sidebar: 'close'
                },
                {
                    selector: '.learning-tabs-nav',
                    title: 'Games & Ge\'ez Study',
                    body: 'Play Jeopardy, Blitz, and Matchy, or study Ge\'ez words in Chanty.',
                    sidebar: 'close'
                },
                {
                    selector: '#learning-vibe-select',
                    title: 'Themes & Scoreboard',
                    body: 'Switch classroom themes and track team scores below.',
                    sidebar: 'close'
                }
            ]
        },
        targuma: {
            id: 'targuma',
            label: 'Targuma Live Captions',
            duration: '15s',
            summary: 'Live sermon translation & TV mode',
            requiredTab: 'targuma',
            steps: [
                {
                    selector: '#targuma-source-lang',
                    title: 'Caption Languages',
                    body: 'Pick the spoken language and the live translation to display.',
                    sidebar: 'close'
                },
                {
                    selector: '#targuma-mic-btn',
                    title: 'Live Sanctuary Captions',
                    body: 'Tap Start Listening for live EOTC captions (audio is never stored).',
                    sidebar: 'close'
                },
                {
                    selector: '#targuma-settings-toggle-btn',
                    title: 'Display & TV Mode',
                    body: 'Adjust text size, icon, AI model, or hide controls for TV projection.',
                    sidebar: 'close'
                }
            ]
        },
        display_settings: {
            id: 'display_settings',
            label: 'Settings Panel',
            duration: '45s',
            summary: 'Languages, fonts, themes & sharing',
            requiredTab: null,
            steps: [
                {
                    selector: '#tour-select-languages-heading, #language-toggles',
                    title: 'Select Languages',
                    body: 'Pick which scripts and phonetic guides appear side by side.',
                    sidebar: 'left'
                },
                {
                    selector: '#language-order-list, #layout-toggle-header',
                    title: 'Language Order',
                    body: 'Drag to reorder languages, toggle labels, or switch row/column layout.',
                    sidebar: 'left'
                },
                {
                    selector: '#tour-customize-fonts-heading, #font-preview',
                    title: 'Customize Fonts',
                    body: 'Adjust font sizes, styles, and bold text with a live preview.',
                    sidebar: 'left'
                },
                {
                    selector: '#palette-selector',
                    title: 'Pick Theme',
                    body: 'Choose a color palette, light/dark mode, and holy-name styling.',
                    sidebar: 'left'
                },
                {
                    selector: '#tour-customize-names-heading, #servant-name-input',
                    title: 'Customize Names',
                    body: 'Enter personal, clergy, or parish names to insert into intercessory prayers.',
                    sidebar: 'left'
                },
                {
                    selector: '#tour-advanced-display-heading, #display-options-toggles',
                    title: 'Advanced Display Options',
                    body: 'Fine-tune ornaments, speaker labels, card borders, and Slides Mode options.',
                    sidebar: 'left'
                },
                {
                    selector: '#tour-bible-translations-heading, .bible-translations-container',
                    title: 'Bible Translations & Editions',
                    body: 'Choose your preferred English, Amharic, and Ge\'ez Bible editions.',
                    sidebar: 'left'
                },
                {
                    selector: '#share-link-button',
                    title: 'Share Link',
                    body: 'Copy a short link to share your current prayers and settings.',
                    sidebar: 'left'
                },
                {
                    selector: '#share-scriptures-button',
                    title: 'Share Link with Scriptures',
                    body: 'Copy your link together with today\'s full Scripture reading references.',
                    sidebar: 'left'
                },
                {
                    selector: '#feedback-button',
                    title: 'Share Feedback',
                    body: 'Report typos, suggest prayers, or send feedback to the team.',
                    sidebar: 'left'
                },
                {
                    selector: '#help-button',
                    title: '? Help & User Guide',
                    body: 'Open instructions, shortcuts, About info, and replay any tour.',
                    sidebar: 'left'
                },
                {
                    selector: '#hard-refresh-button',
                    title: 'Check for Updates',
                    body: 'Refresh cached files to load the newest version of the app.',
                    sidebar: 'left'
                }
            ]
        },
        prayers_panel: {
            id: 'prayers_panel',
            label: 'Prayers Panel',
            duration: '60s',
            summary: 'Prayers, lectionary, Psalms & songs',
            requiredTab: null,
            steps: [
                {
                    selector: '#tour-add-prayers-heading, #kidase-gated-section',
                    title: 'Add Prayers',
                    body: 'Toggle daily prayers, liturgy services, and readings to include.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-daily-readings-label, #show-daily-lectionary-toggle',
                    title: 'Daily Readings | ምንባባት ዘለለዕለቱ',
                    body: 'Show today\'s morning and evening lectionary Scripture readings.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-seatat-readings-label, #show-seatat-readings-toggle',
                    title: 'Se\'atat Readings | ምንባባተ ሰዓታት',
                    body: 'Include Horologium (Book of Hours) readings by day of the week.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-teklil-label, #show-teklil',
                    title: 'Crowning (Matrimony) | ተክሊል',
                    body: 'Add the wedding service and enter the couple\'s baptismal names.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-prep-psalms-label, #show-prep-psalms-toggle',
                    title: 'Pre-Liturgy Psalms | መዝሙር ዘዳዊት ዘቅድመ ቅዳሴ',
                    body: 'Add the six preparatory Psalms recited before the Divine Liturgy.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-matins-label, #show-matins',
                    title: 'Morning Prayer | ጸሎተ ነግህ',
                    body: 'Include Matins prayers along with the morning Psalm and Gospel.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-order-liturgy-row, #kidase-mode-toggle',
                    title: 'Order of the Liturgy | ሥርዓተ ቅዳሴ',
                    body: 'Enable the full Divine Liturgy order and its Scripture readings.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-select-lectionary-heading, #kidase-settings',
                    title: 'SELECT LECTIONARY',
                    body: 'View or customize the Epistles, Acts, Psalm, and Gospel for Qidase.',
                    sidebar: 'right',
                    revealContainer: '#kidase-settings'
                },
                {
                    selector: '#kidase-day-selector',
                    title: 'DAY OF ḲIDASÉ',
                    body: 'Switch liturgical variations for Sunday/Feasts, Saturday, or Weekdays.',
                    sidebar: 'right',
                    revealContainer: '#kidase-settings'
                },
                {
                    selector: '#covenant-prayer-selector',
                    title: 'TIME OF ḲIDASÉ',
                    body: 'Match the Covenant Prayer (Kidan) to dawn, midnight, or sunset.',
                    sidebar: 'right',
                    revealContainer: '#kidase-settings'
                },
                {
                    selector: '#tour-anaphora-label, #show-anaphora-toggle',
                    title: 'Eucharistic Prayer | አኰቴተ ቍርባን',
                    body: 'Choose an Anaphora, Melk\'a, and optional Miracle of Mary.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-customizations-heading, #open-liturgy-guide-btn',
                    title: 'Customizations',
                    body: 'Toggle chant phonetics, quiet prayers, Holy 50 Days, or the Liturgy Guide.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-theotokia-heading, #theotokia-title-btn',
                    title: 'Add Theotokia',
                    body: 'Add Wudase Maryam by day, Gate of Light, Angels Praise Mary, or Supplications.',
                    sidebar: 'right'
                },
                {
                    selector: '#tour-psalms-heading, #psalms-title-btn',
                    title: 'Add Psalms of David',
                    body: 'Select individual Psalms or set a custom praying sequence.',
                    sidebar: 'right'
                },
                {
                    selector: '#psalm-combinations-btn',
                    title: 'Typical Psalm Combinations',
                    body: 'Load traditional Psalm groupings for common occasions in one tap.',
                    sidebar: 'right'
                },
                {
                    selector: '#athanasius-guide-btn',
                    title: 'St. Athanasius’ Guide',
                    body: 'Browse St. Athanasius\' recommendations on which Psalms to pray for any need.',
                    sidebar: 'right'
                },
                {
                    selector: '#prophets-title-btn',
                    title: 'Add Songs of the Prophets',
                    body: 'Include the 15 biblical canticles prayed alongside the Psalter.',
                    sidebar: 'right'
                }
            ]
        }
    };

    const state = {
        activeTourId: null,
        stepIndex: 0,
        prevSidebarState: null,
        prayPromptTimer: null,
        autoTabTimer: null,
        settleTimers: [],
        tempRevealed: [],
        suppressAutoTab: false,
        listenersBound: false,
        repositionRaf: null
    };

    function clearSettleTimers() {
        if (!Array.isArray(state.settleTimers)) {
            state.settleTimers = [];
            return;
        }
        state.settleTimers.forEach((id) => clearTimeout(id));
        state.settleTimers.length = 0;
    }

    function restoreTempRevealed(keepSelector = null) {
        if (!Array.isArray(state.tempRevealed) || state.tempRevealed.length === 0) return;
        const keepEl = (keepSelector && typeof document !== 'undefined')
            ? document.querySelector(keepSelector)
            : null;
        const remaining = [];
        for (const entry of state.tempRevealed) {
            if (keepEl && entry.el === keepEl) {
                remaining.push(entry);
            } else if (entry.el) {
                entry.el.style.display = entry.prevDisplay;
            }
        }
        state.tempRevealed = remaining;
    }

    function applyTempReveal(selector) {
        restoreTempRevealed(selector);
        if (!selector || typeof document === 'undefined') return;
        const el = document.querySelector(selector);
        if (!el) return;
        if (state.tempRevealed.some((entry) => entry.el === el)) return;
        const computed = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
            ? window.getComputedStyle(el)
            : null;
        const isHidden = (el.style.display === 'none') || (computed && computed.display === 'none');
        if (isHidden) {
            state.tempRevealed.push({ el, prevDisplay: el.style.display });
            el.style.display = 'block';
        }
    }

    function readProgress(storageOverride) {
        const storage = storageOverride !== undefined
            ? storageOverride
            : (typeof localStorage !== 'undefined' ? localStorage : null);
        const fallback = { completed: {}, dismissedPrompts: {} };
        if (!storage || typeof storage.getItem !== 'function') return fallback;
        try {
            const raw = storage.getItem(STORAGE_KEY);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return {
                completed: (parsed && typeof parsed.completed === 'object' && parsed.completed) || {},
                dismissedPrompts: (parsed && typeof parsed.dismissedPrompts === 'object' && parsed.dismissedPrompts) || {}
            };
        } catch (_) {
            return fallback;
        }
    }

    function writeProgress(progress, storageOverride) {
        const storage = storageOverride !== undefined
            ? storageOverride
            : (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!storage || typeof storage.setItem !== 'function') return;
        try {
            storage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (_) {
            // ignore quota/private-browsing errors
        }
    }

    function markTourCompleted(tourId, storageOverride) {
        if (!tourId) return;
        const progress = readProgress(storageOverride);
        progress.completed[tourId] = Date.now();
        writeProgress(progress, storageOverride);
        refreshHelpModalBadges();
    }

    function isTourCompleted(tourId, storageOverride) {
        const progress = readProgress(storageOverride);
        return Boolean(progress.completed && progress.completed[tourId]);
    }

    function markPromptDismissed(promptId, storageOverride) {
        const progress = readProgress(storageOverride);
        progress.dismissedPrompts[promptId] = Date.now();
        writeProgress(progress, storageOverride);
    }

    function isPromptDismissed(promptId, storageOverride) {
        const progress = readProgress(storageOverride);
        return Boolean(progress.dismissedPrompts && progress.dismissedPrompts[promptId]);
    }

    function resetAllProgress(storageOverride) {
        const storage = storageOverride !== undefined
            ? storageOverride
            : (typeof localStorage !== 'undefined' ? localStorage : null);
        try {
            if (storage && typeof storage.removeItem === 'function') {
                storage.removeItem(STORAGE_KEY);
            }
        } catch (_) { /* ignore */ }
        refreshHelpModalBadges();
    }

    function trackTutorialEvent(tourId, action, stepIndex, totalSteps) {
        if (typeof window !== 'undefined' && window.momAnalytics && typeof window.momAnalytics.trackEvent === 'function') {
            window.momAnalytics.trackEvent('tutorial_action', {
                tour_id: tourId,
                action,
                step_index: typeof stepIndex === 'number' ? stepIndex + 1 : undefined,
                total_steps: totalSteps
            });
        }
    }

    function isSlidesModeActive() {
        return typeof document !== 'undefined' &&
            document.body &&
            (document.body.classList.contains('presentation-mode-slides') || document.body.classList.contains('slides-mode'));
    }

    function isAutomatedVisitor() {
        if (typeof window !== 'undefined' && window.momAnalytics && typeof window.momAnalytics.isLikelyAutomatedClient === 'function') {
            return window.momAnalytics.isLikelyAutomatedClient();
        }
        return false;
    }

    function hasDeepLinkOrSharedState(locOverride) {
        const loc = locOverride || (typeof window !== 'undefined' ? window.location : {});
        const path = String(loc.pathname || '/').replace(/\/index\.html$/i, '/').replace(/\/+$/, '') || '/';
        const search = String(loc.search || '');
        const hash = String(loc.hash || '');
        if (hash.startsWith('#s=') || hash.startsWith('#id=')) return true;
        if (/[?&](prayer|psalm|card|langs)=/.test(search)) return true;
        if (path !== '/' && path !== '/assets') return true;
        return false;
    }

    function captureSidebarState() {
        const left = typeof document !== 'undefined' ? document.getElementById('left-sidebar') : null;
        const right = typeof document !== 'undefined' ? document.getElementById('right-sidebar') : null;
        return {
            leftOpen: Boolean(left && !left.classList.contains('collapsed')),
            rightOpen: Boolean(right && !right.classList.contains('collapsed'))
        };
    }

    function applyStepSidebar(directive) {
        const core = typeof window !== 'undefined' ? window.__mountOfMercy : null;
        if (core) {
            if (directive === 'left' && typeof core.openLeftSidebar === 'function') {
                core.openLeftSidebar();
                return core;
            }
            if (directive === 'right' && typeof core.openRightSidebar === 'function') {
                core.openRightSidebar();
                return core;
            }
            if (directive === 'close' && typeof core.collapseSidebar === 'function') {
                core.collapseSidebar();
                return core;
            }
        }

        const leftToggle = typeof document !== 'undefined' ? document.getElementById('sidebar-toggle') : null;
        const rightToggle = typeof document !== 'undefined' ? document.getElementById('prayers-panel-toggle') : null;
        const leftEl = typeof document !== 'undefined' ? document.getElementById('left-sidebar') : null;
        const rightEl = typeof document !== 'undefined' ? document.getElementById('right-sidebar') : null;

        if (directive === 'left') {
            if (rightEl && !rightEl.classList.contains('collapsed') && rightToggle) {
                rightToggle.click();
            }
            if (leftEl && leftEl.classList.contains('collapsed') && leftToggle) {
                leftToggle.click();
            }
        } else if (directive === 'right') {
            if (leftEl && !leftEl.classList.contains('collapsed') && leftToggle) {
                leftToggle.click();
            }
            if (rightEl && rightEl.classList.contains('collapsed') && rightToggle) {
                rightToggle.click();
            }
        } else if (directive === 'close') {
            if (leftEl && !leftEl.classList.contains('collapsed') && leftToggle) {
                leftToggle.click();
            }
            if (rightEl && !rightEl.classList.contains('collapsed') && rightToggle) {
                rightToggle.click();
            }
        }
        return core;
    }

    function restoreSidebarState() {
        if (!state.prevSidebarState) return;
        const prev = state.prevSidebarState;
        state.prevSidebarState = null;

        const core = typeof window !== 'undefined' ? window.__mountOfMercy : null;
        if (core && typeof core.collapseSidebar === 'function') {
            if (prev.leftOpen && typeof core.openLeftSidebar === 'function') {
                core.openLeftSidebar();
                return;
            }
            if (prev.rightOpen && typeof core.openRightSidebar === 'function') {
                core.openRightSidebar();
                return;
            }
            core.collapseSidebar();
            return;
        }

        const leftToggle = typeof document !== 'undefined' ? document.getElementById('sidebar-toggle') : null;
        const rightToggle = typeof document !== 'undefined' ? document.getElementById('prayers-panel-toggle') : null;
        const leftEl = typeof document !== 'undefined' ? document.getElementById('left-sidebar') : null;
        const rightEl = typeof document !== 'undefined' ? document.getElementById('right-sidebar') : null;

        const isLeftOpen = Boolean(leftEl && !leftEl.classList.contains('collapsed'));
        const isRightOpen = Boolean(rightEl && !rightEl.classList.contains('collapsed'));

        if (isLeftOpen !== prev.leftOpen && leftToggle) {
            leftToggle.click();
        }
        if (isRightOpen !== prev.rightOpen && rightToggle) {
            rightToggle.click();
        }
    }

    function isElementVisible(el) {
        if (!el || typeof window === 'undefined' || typeof window.getComputedStyle !== 'function') {
            return Boolean(el);
        }
        let node = el;
        while (node && node.nodeType === 1) {
            const style = window.getComputedStyle(node);
            if (style && (style.display === 'none' || style.visibility === 'hidden')) {
                return false;
            }
            node = node.parentElement;
        }
        return true;
    }

    function resolveTargetElement(selector) {
        if (!selector || typeof document === 'undefined') return null;
        const candidates = selector.split(',').map((s) => s.trim()).filter(Boolean);
        for (const sel of candidates) {
            try {
                const el = document.querySelector(sel);
                if (!el) continue;
                if (!isElementVisible(el)) continue;
                return el;
            } catch (_) {
                // ignore invalid selector
            }
        }
        return null;
    }

    function scrollTargetIntoContainer(target) {
        if (!target) return;
        const scrollPanel = typeof target.closest === 'function' ? target.closest('.settings-panel') : null;
        if (scrollPanel && typeof scrollPanel.getBoundingClientRect === 'function' && typeof target.getBoundingClientRect === 'function') {
            const panelRect = scrollPanel.getBoundingClientRect();
            const targetRect = target.getBoundingClientRect();
            if (panelRect.height > 0) {
                const targetOffsetInPanel = (targetRect.top - panelRect.top) + scrollPanel.scrollTop;
                const desiredTopPad = Math.min(96, Math.max(20, Math.round(panelRect.height * 0.16)));
                const maxScroll = Math.max(0, (scrollPanel.scrollHeight || 0) - (scrollPanel.clientHeight || 0));
                const desiredScrollTop = Math.max(0, Math.min(maxScroll, targetOffsetInPanel - desiredTopPad));
                scrollPanel.scrollTop = desiredScrollTop;
                return;
            }
        }
        if (typeof target.scrollIntoView === 'function') {
            try {
                target.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' });
            } catch (_) {
                // ignore scroll errors in minimal DOMs
            }
        }
    }

    function ensureOverlayDOM() {
        if (typeof document === 'undefined' || !document.body) return null;
        let root = document.getElementById('mom-tour-root');
        if (root) return root;

        root = document.createElement('div');
        root.id = 'mom-tour-root';
        root.className = 'mom-tour-root';
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-modal', 'true');
        root.setAttribute('aria-label', 'Guided Tour');

        root.innerHTML = `
            <div id="mom-tour-backdrop" class="mom-tour-backdrop"></div>
            <div id="mom-tour-spotlight" class="mom-tour-spotlight hidden" aria-hidden="true"></div>
            <div id="mom-tour-popover" class="mom-tour-popover">
                <div class="mom-tour-popover-header">
                    <span id="mom-tour-badge" class="mom-tour-badge"></span>
                    <button type="button" id="mom-tour-close-btn" class="mom-tour-close" aria-label="Close tutorial">&times;</button>
                </div>
                <h3 id="mom-tour-title" class="mom-tour-title"></h3>
                <p id="mom-tour-body" class="mom-tour-body"></p>
                <div class="mom-tour-footer">
                    <button type="button" id="mom-tour-skip-btn" class="mom-tour-link-btn">Skip</button>
                    <div class="mom-tour-nav-btns">
                        <button type="button" id="mom-tour-back-btn" class="mom-tour-secondary-btn">Back</button>
                        <button type="button" id="mom-tour-next-btn" class="mom-tour-primary-btn">Next</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(root);

        root.querySelector('#mom-tour-backdrop').addEventListener('click', () => stopTour({ completed: false }));
        root.querySelector('#mom-tour-close-btn').addEventListener('click', () => stopTour({ completed: false }));
        root.querySelector('#mom-tour-skip-btn').addEventListener('click', () => stopTour({ completed: false }));
        root.querySelector('#mom-tour-back-btn').addEventListener('click', () => prevStep());
        root.querySelector('#mom-tour-next-btn').addEventListener('click', () => nextStep());

        return root;
    }

    function positionSpotlightAndPopover() {
        if (!state.activeTourId || typeof document === 'undefined') return;
        const tour = TOURS[state.activeTourId];
        if (!tour) return;
        const step = tour.steps[state.stepIndex];
        if (!step) return;

        const root = document.getElementById('mom-tour-root');
        const spotlight = document.getElementById('mom-tour-spotlight');
        const popover = document.getElementById('mom-tour-popover');
        if (!spotlight || !popover) return;

        const vw = window.innerWidth || 390;
        const vh = window.innerHeight || 844;
        const margin = 12;
        const target = resolveTargetElement(step.selector);

        if (target && typeof target.getBoundingClientRect === 'function') {
            const rect = target.getBoundingClientRect();
            const hasArea = rect.width > 0 && rect.height > 0;
            if (hasArea) {
                const pad = 6;
                let clipTop = 4;
                let clipBottom = vh - 4;
                let clipLeft = 4;
                let clipRight = vw - 4;

                const scrollPanel = typeof target.closest === 'function' ? target.closest('.settings-panel') : null;
                const sidebarEl = typeof target.closest === 'function' ? target.closest('.sidebar') : null;
                if (scrollPanel && typeof scrollPanel.getBoundingClientRect === 'function') {
                    const pr = scrollPanel.getBoundingClientRect();
                    if (pr.width > 0 && pr.height > 0) {
                        clipTop = Math.max(clipTop, pr.top + 2);
                        clipBottom = Math.min(clipBottom, pr.bottom - 2);
                        clipLeft = Math.max(clipLeft, pr.left + 2);
                        clipRight = Math.min(clipRight, pr.right - 2);
                    }
                }

                // Intersect target rect cleanly with visible clip region so spotlight never bleeds onto header/bottom-nav
                const visTop = Math.max(clipTop, rect.top - pad);
                const visLeft = Math.max(clipLeft, rect.left - pad);
                const visRight = Math.min(clipRight, rect.right + pad);
                const visBottom = Math.min(clipBottom, rect.bottom + pad);

                const isInVisibleBounds = (visRight - visLeft) >= 16 && (visBottom - visTop) >= 16;
                if (isInVisibleBounds) {
                    const sTop = visTop;
                    const sLeft = visLeft;
                    const sWidth = Math.max(24, visRight - visLeft);
                    const sHeight = Math.min(Math.max(24, visBottom - visTop), Math.round((clipBottom - clipTop) * 0.58));

                    if (root) root.classList.add('has-spotlight');
                    spotlight.classList.remove('hidden');
                    spotlight.style.top = `${Math.round(sTop)}px`;
                    spotlight.style.left = `${Math.round(sLeft)}px`;
                    spotlight.style.width = `${Math.round(sWidth)}px`;
                    spotlight.style.height = `${Math.round(sHeight)}px`;

                    const popRect = popover.getBoundingClientRect();
                    const popH = popRect.height || 160;
                    const popW = Math.min(vw - margin * 2, popRect.width || 320);

                    let popTop;
                    let popLeft;

                    // On desktop/tablet (>= 768px), float the tip cleanly BESIDE open sidebars so controls stay visible
                    if (sidebarEl && vw >= 768 && typeof sidebarEl.getBoundingClientRect === 'function') {
                        const sbRect = sidebarEl.getBoundingClientRect();
                        if (sidebarEl.id === 'left-sidebar' && (sbRect.right + 16 + popW + margin <= vw)) {
                            popLeft = sbRect.right + 16;
                            popTop = Math.max(clipTop, Math.min(vh - popH - margin, sTop));
                        } else if (sidebarEl.id === 'right-sidebar' && (sbRect.left - 16 - popW >= margin)) {
                            popLeft = sbRect.left - popW - 16;
                            popTop = Math.max(clipTop, Math.min(vh - popH - margin, sTop));
                        }
                    }

                    // Fallback / mobile: place below target if space allows, otherwise above, otherwise centered
                    if (popTop === undefined || popLeft === undefined) {
                        popTop = sTop + sHeight + 14;
                        if (popTop + popH + margin > vh) {
                            const aboveTop = sTop - popH - 14;
                            popTop = aboveTop >= margin ? aboveTop : Math.max(margin, Math.round((vh - popH) / 2));
                        }
                        popLeft = sLeft + (sWidth / 2) - (popW / 2);
                        popLeft = Math.max(margin, Math.min(vw - popW - margin, popLeft));
                    }

                    popover.style.top = `${Math.round(popTop)}px`;
                    popover.style.left = `${Math.round(popLeft)}px`;
                    popover.style.transform = 'none';
                    return;
                }
            }
        }

        // Centered fallback when target has 0px box or isn't mounted
        if (root) root.classList.remove('has-spotlight');
        spotlight.classList.add('hidden');
        popover.style.top = '50%';
        popover.style.left = '50%';
        popover.style.transform = 'translate(-50%, -50%)';
    }

    function scheduleReposition() {
        if (!state.activeTourId) return;
        if (typeof requestAnimationFrame === 'function') {
            cancelAnimationFrame(state.repositionRaf);
            state.repositionRaf = requestAnimationFrame(positionSpotlightAndPopover);
        } else {
            positionSpotlightAndPopover();
        }
    }

    function handleTourKeydown(e) {
        if (!state.activeTourId) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            stopTour({ completed: false });
        } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
            e.preventDefault();
            nextStep();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            prevStep();
        }
    }

    function bindGlobalTourListeners() {
        if (state.listenersBound || typeof window === 'undefined') return;
        state.listenersBound = true;
        window.addEventListener('resize', scheduleReposition, { passive: true });
        window.addEventListener('scroll', scheduleReposition, { passive: true, capture: true });
        window.addEventListener('keydown', handleTourKeydown);
    }

    function unbindGlobalTourListeners() {
        if (!state.listenersBound || typeof window === 'undefined') return;
        state.listenersBound = false;
        window.removeEventListener('resize', scheduleReposition);
        window.removeEventListener('scroll', scheduleReposition, true);
        window.removeEventListener('keydown', handleTourKeydown);
    }

    function renderCurrentStep() {
        const tour = TOURS[state.activeTourId];
        if (!tour) return;
        const step = tour.steps[state.stepIndex];
        if (!step) return;

        clearSettleTimers();

        const root = ensureOverlayDOM();
        if (!root) return;

        if (step.sidebar) {
            applyStepSidebar(step.sidebar);
        }

        applyTempReveal(step.revealContainer || null);

        const badge = root.querySelector('#mom-tour-badge');
        const title = root.querySelector('#mom-tour-title');
        const body = root.querySelector('#mom-tour-body');
        const backBtn = root.querySelector('#mom-tour-back-btn');
        const nextBtn = root.querySelector('#mom-tour-next-btn');

        const isLast = state.stepIndex >= tour.steps.length - 1;
        if (badge) badge.textContent = `${tour.label} • ${state.stepIndex + 1} of ${tour.steps.length}`;
        if (title) title.textContent = step.title;
        if (body) body.textContent = step.body;
        if (backBtn) backBtn.style.display = state.stepIndex === 0 ? 'none' : 'inline-flex';
        if (nextBtn) nextBtn.textContent = isLast ? 'Done' : 'Next';

        const alignAndPosition = () => {
            if (!state.activeTourId) return;
            const currentTour = TOURS[state.activeTourId];
            if (!currentTour || currentTour.steps[state.stepIndex] !== step) return;
            const target = resolveTargetElement(step.selector);
            if (target) {
                scrollTargetIntoContainer(target);
            }
            positionSpotlightAndPopover();
        };

        alignAndPosition();

        // Re-align after sidebar CSS width/transform transitions settle (140ms & 340ms)
        [140, 340].forEach((ms) => {
            const tid = setTimeout(alignAndPosition, ms);
            if (tid && typeof tid.unref === 'function') tid.unref();
            state.settleTimers.push(tid);
        });
    }

    function dismissPrayTourPrompt(recordDismissal = false) {
        clearTimeout(state.prayPromptTimer);
        state.prayPromptTimer = null;
        if (recordDismissal) {
            markPromptDismissed('pray');
            trackTutorialEvent('pray', 'prompt_dismissed', 0, TOURS.pray.steps.length);
        }
        if (typeof document !== 'undefined') {
            const el = document.getElementById('pray-tour-prompt-banner');
            if (el) el.remove();
        }
    }

    function startTour(tourId, { switchTabIfNeeded = true } = {}) {
        const tour = TOURS[tourId];
        if (!tour) return false;
        if (isSlidesModeActive()) return false;

        dismissPrayTourPrompt(false);
        clearTimeout(state.autoTabTimer);
        state.autoTabTimer = null;

        // Close Help modal (and backdrop/overflow lock) if launched from Help
        const helpModal = typeof document !== 'undefined' ? document.getElementById('help-modal') : null;
        if (helpModal && helpModal.style.display === 'block') {
            if (typeof window !== 'undefined' && window.__mountOfMercy && typeof window.__mountOfMercy.closeModal === 'function') {
                window.__mountOfMercy.closeModal();
            } else {
                helpModal.style.display = 'none';
                const backdrop = document.getElementById('modal-backdrop');
                if (backdrop) backdrop.style.display = 'none';
                if (document.body) document.body.style.overflow = 'auto';
            }
        }

        // Switch primary tab if needed (e.g., launching Liturgy/Learn/Targuma tour from Help modal)
        if (switchTabIfNeeded && tour.requiredTab && typeof window !== 'undefined' && window.__mountOfMercy && typeof window.__mountOfMercy.switchPrimaryTab === 'function') {
            const isLearn = Boolean(window.learningService && window.learningService.isLearningMode);
            const isTarguma = Boolean(window.targumaService && window.targumaService.isTargumaMode);
            const currentSnap = typeof window.__mountOfMercy.getActiveLectionaryReadingsSnapshot === 'function'
                ? window.__mountOfMercy.getActiveLectionaryReadingsSnapshot()
                : { activePrimaryTab: 'pray' };
            const currentTab = isLearn ? 'learn' : (isTarguma ? 'targuma' : (currentSnap.activePrimaryTab || 'pray'));
            if (currentTab !== tour.requiredTab) {
                state.suppressAutoTab = true;
                try {
                    window.__mountOfMercy.switchPrimaryTab(tour.requiredTab);
                } finally {
                    state.suppressAutoTab = false;
                }
            }
        }

        if (!state.activeTourId) {
            state.prevSidebarState = captureSidebarState();
        }
        state.activeTourId = tourId;
        state.stepIndex = 0;

        ensureOverlayDOM();
        bindGlobalTourListeners();
        renderCurrentStep();
        trackTutorialEvent(tourId, 'started', 0, tour.steps.length);
        return true;
    }

    function nextStep() {
        const tour = TOURS[state.activeTourId];
        if (!tour) return;
        if (state.stepIndex >= tour.steps.length - 1) {
            stopTour({ completed: true });
            return;
        }
        state.stepIndex += 1;
        renderCurrentStep();
    }

    function prevStep() {
        if (!state.activeTourId || state.stepIndex <= 0) return;
        state.stepIndex -= 1;
        renderCurrentStep();
    }

    function stopTour({ completed = false } = {}) {
        const tourId = state.activeTourId;
        const tour = tourId ? TOURS[tourId] : null;
        const stepIdx = state.stepIndex;

        clearSettleTimers();
        restoreTempRevealed(null);

        state.activeTourId = null;
        state.stepIndex = 0;
        unbindGlobalTourListeners();

        if (typeof document !== 'undefined') {
            const root = document.getElementById('mom-tour-root');
            if (root) root.remove();
        }

        restoreSidebarState();

        if (tourId) {
            // Mark as seen either way so auto-trigger never nags again
            markTourCompleted(tourId);
            trackTutorialEvent(tourId, completed ? 'completed' : 'skipped', stepIdx, tour ? tour.steps.length : 0);
        }
    }

    function showPrayTourPrompt(envOverride) {
        if (typeof document === 'undefined' || !document.body) return false;
        if (state.activeTourId || isSlidesModeActive()) return false;
        if (document.body.classList.contains('learning-mode-active') || document.body.classList.contains('targuma-mode-active')) return false;
        if (isTourCompleted('pray') || isPromptDismissed('pray')) return false;
        if (hasDeepLinkOrSharedState(envOverride && envOverride.location)) return false;
        if (!(envOverride && envOverride.bypassBotCheck) && isAutomatedVisitor()) return false;

        // Never stack on top of Language Nudge, PWA Prompt, or Preset Toast
        if (document.getElementById('language-nudge-banner') || document.getElementById('pwa-install-banner')) {
            return false;
        }
        const presetToast = document.getElementById('preset-toast-popup');
        if (presetToast && presetToast.classList.contains('show')) {
            return false;
        }

        const existing = document.getElementById('pray-tour-prompt-banner');
        if (existing) existing.remove();

        const banner = document.createElement('div');
        banner.id = 'pray-tour-prompt-banner';
        banner.className = 'worshipper-nudge-banner';
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-label', 'Mount of Mercy guided tour invitation');

        banner.innerHTML = `
            <div class="worshipper-nudge-row">
                <div class="worshipper-nudge-copy">
                    <div class="worshipper-nudge-title">New to Mount of Mercy?</div>
                    <div class="worshipper-nudge-subtitle">Take a quick 20s tour of languages, Slides &amp; prayers</div>
                </div>
                <div class="worshipper-nudge-actions">
                    <button type="button" id="pray-tour-start-btn" class="worshipper-nudge-cta">Start Tour</button>
                    <button type="button" id="pray-tour-dismiss-btn" class="worshipper-nudge-close" aria-label="Dismiss tour invitation">&times;</button>
                </div>
            </div>
        `;

        document.body.appendChild(banner);
        banner.querySelector('#pray-tour-start-btn').addEventListener('click', () => {
            dismissPrayTourPrompt(false);
            startTour('pray', { switchTabIfNeeded: false });
        });
        banner.querySelector('#pray-tour-dismiss-btn').addEventListener('click', () => {
            dismissPrayTourPrompt(true);
        });

        banner.classList.add('show');
        trackTutorialEvent('pray', 'prompt_shown', 0, TOURS.pray.steps.length);
        return true;
    }

    function schedulePrayTourPrompt(delayMs = 7000) {
        clearTimeout(state.prayPromptTimer);
        if (isTourCompleted('pray') || isPromptDismissed('pray')) return;
        if (hasDeepLinkOrSharedState()) return;
        state.prayPromptTimer = setTimeout(() => {
            showPrayTourPrompt();
        }, delayMs);
        if (state.prayPromptTimer && typeof state.prayPromptTimer.unref === 'function') {
            state.prayPromptTimer.unref();
        }
    }

    function onTabActivated(tabName, options = {}) {
        const autoTours = ['liturgy', 'learn', 'targuma'];
        clearTimeout(state.autoTabTimer);
        state.autoTabTimer = null;

        if (state.suppressAutoTab) return false;
        if (!autoTours.includes(tabName)) return false;
        if (state.activeTourId || isSlidesModeActive()) return false;
        if (isTourCompleted(tabName)) return false;
        if (!options.bypassBotCheck && isAutomatedVisitor()) return false;

        dismissPrayTourPrompt(false);

        const delay = typeof options.delayMs === 'number' ? options.delayMs : 350;
        if (delay <= 0) {
            return startTour(tabName, { switchTabIfNeeded: false });
        }

        state.autoTabTimer = setTimeout(() => {
            if (!state.activeTourId && !isTourCompleted(tabName) && !isSlidesModeActive()) {
                startTour(tabName, { switchTabIfNeeded: false });
            }
        }, delay);
        if (state.autoTabTimer && typeof state.autoTabTimer.unref === 'function') {
            state.autoTabTimer.unref();
        }
        return true;
    }

    function refreshHelpModalBadges() {
        if (typeof document === 'undefined') return;
        document.querySelectorAll('[data-tour-launch]').forEach((btn) => {
            const tid = btn.getAttribute('data-tour-launch');
            const badge = btn.querySelector('.tour-launcher-status');
            if (badge) {
                const done = isTourCompleted(tid);
                badge.textContent = done ? '✓ Done' : (TOURS[tid] ? TOURS[tid].duration : 'Tour');
                badge.classList.toggle('completed', done);
            }
        });
    }

    function bindStaticButtons() {
        if (typeof document === 'undefined') return;
        const leftBtn = document.getElementById('left-sidebar-tour-btn');
        if (leftBtn && !leftBtn.dataset.tourBound) {
            leftBtn.dataset.tourBound = 'true';
            leftBtn.addEventListener('click', () => startTour('display_settings', { switchTabIfNeeded: false }));
        }

        const rightBtn = document.getElementById('right-sidebar-tour-btn');
        if (rightBtn && !rightBtn.dataset.tourBound) {
            rightBtn.dataset.tourBound = 'true';
            rightBtn.addEventListener('click', () => startTour('prayers_panel', { switchTabIfNeeded: false }));
        }

        document.querySelectorAll('[data-tour-launch]').forEach((btn) => {
            if (btn.dataset.tourBound) return;
            btn.dataset.tourBound = 'true';
            btn.addEventListener('click', () => {
                const tid = btn.getAttribute('data-tour-launch');
                if (tid) startTour(tid, { switchTabIfNeeded: true });
            });
        });

        const resetBtn = document.getElementById('reset-all-tutorials-btn');
        if (resetBtn && !resetBtn.dataset.tourBound) {
            resetBtn.dataset.tourBound = 'true';
            resetBtn.addEventListener('click', () => {
                resetAllProgress();
                const notify = typeof window !== 'undefined' && (
                    (window.__mountOfMercy && window.__mountOfMercy.showCopyNotification) ||
                    window.showCopyNotification
                );
                if (typeof notify === 'function') {
                    notify('All guided tours reset!', 2500);
                }
            });
        }

        refreshHelpModalBadges();
    }

    function init() {
        bindStaticButtons();
    }

    function getState() {
        return {
            activeTourId: state.activeTourId,
            stepIndex: state.stepIndex,
            progress: readProgress()
        };
    }

    function resetForTests() {
        clearTimeout(state.prayPromptTimer);
        clearTimeout(state.autoTabTimer);
        clearSettleTimers();
        restoreTempRevealed(null);
        state.prayPromptTimer = null;
        state.autoTabTimer = null;
        state.suppressAutoTab = false;
        state.activeTourId = null;
        state.stepIndex = 0;
        state.prevSidebarState = null;
        unbindGlobalTourListeners();
        if (typeof document !== 'undefined') {
            const root = document.getElementById('mom-tour-root');
            if (root) root.remove();
            const promptEl = document.getElementById('pray-tour-prompt-banner');
            if (promptEl) promptEl.remove();
        }
    }

    const api = {
        STORAGE_KEY,
        TOURS,
        init,
        bindStaticButtons,
        startTour,
        nextStep,
        prevStep,
        stopTour,
        positionSpotlightAndPopover,
        showPrayTourPrompt,
        dismissPrayTourPrompt,
        schedulePrayTourPrompt,
        onTabActivated,
        isTourCompleted,
        markTourCompleted,
        isPromptDismissed,
        markPromptDismissed,
        resetAllProgress,
        refreshHelpModalBadges,
        getState,
        resetForTests
    };

    if (typeof window !== 'undefined') {
        window.momTutorials = api;
    }
    if (typeof global !== 'undefined') {
        global.momTutorials = api;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);
