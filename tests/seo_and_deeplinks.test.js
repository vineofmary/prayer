import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadApp } from './helpers/loadApp.js';
import { generateSeoAndAiArtifacts } from '../scripts/generate_seo_and_ai_artifacts.js';

describe('SEO Deep-Linking, Direct Prayer Navigation & AI/Agent Corpus Generation', () => {
  let app;

  beforeAll(() => {
    app = loadApp();
    for (const file of ['prayers.js', 'songs.js', 'kidase.js', 'teklil.js']) {
      const filePath = path.resolve(process.cwd(), 'app/src/main/assets/js', file);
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

  describe('Semantic URL & Alias Resolution', () => {
    it('resolves canonical prayer/liturgy slugs and liturgical aliases', () => {
      expect(app.resolveDeepLinkSlug('our-father')?.cardId).toBe('Daily-3');
      expect(app.resolveDeepLinkSlug('lords-prayer')?.slug).toBe('our-father');
      expect(app.resolveDeepLinkSlug('abune-zebe-semayat')?.slug).toBe('our-father');
      expect(app.resolveDeepLinkSlug('tselote-haymanot')?.slug).toBe('nicene-creed');
      expect(app.resolveDeepLinkSlug('wudase-maryam-wednesday')?.slug).toBe('praise-of-mary-wednesday');
      expect(app.resolveDeepLinkSlug('kidan')?.slug).toBe('prayer-of-the-covenant');
      expect(app.resolveDeepLinkSlug('qidase-hawaryat')?.slug).toBe('anaphora-of-the-apostles');
      expect(app.resolveDeepLinkSlug('qidase-egzi')?.slug).toBe('anaphora-of-our-lord');
      expect(app.resolveDeepLinkSlug('qidase-selestu-mit')?.slug).toBe('anaphora-of-the-300');
      expect(app.resolveDeepLinkSlug('anaphora-of-the-300')?.cardId).toBe('The300-11');
      expect(app.resolveDeepLinkSlug('qidase-atnatewos')?.slug).toBe('anaphora-of-st-athanasius');
      expect(app.resolveDeepLinkSlug('qidase-athanasius')?.slug).toBe('anaphora-of-st-athanasius');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-athanasius')?.cardId).toBe('St.Athanasius-1');
      expect(app.resolveDeepLinkSlug('qidase-basliyos')?.slug).toBe('anaphora-of-st-basil');
      expect(app.resolveDeepLinkSlug('qidase-basil')?.slug).toBe('anaphora-of-st-basil');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-basil')?.cardId).toBe('St.Basil-1');
      expect(app.resolveDeepLinkSlug('qidase-gorgoryos')?.slug).toBe('anaphora-of-st-gregory-of-nyssa');
      expect(app.resolveDeepLinkSlug('qidase-gregory')?.slug).toBe('anaphora-of-st-gregory-of-nyssa');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-gregory-of-nyssa')?.cardId).toBe('St.Gregory-1');
      expect(app.resolveDeepLinkSlug('qidase-epifanyos')?.slug).toBe('anaphora-of-st-epiphanius');
      expect(app.resolveDeepLinkSlug('qidase-epiphanius')?.slug).toBe('anaphora-of-st-epiphanius');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-epiphanius')?.cardId).toBe('St.Epiphanius-1');
      expect(app.resolveDeepLinkSlug('qidase-chrysostom')?.slug).toBe('anaphora-of-st-john-chrysostom');
      expect(app.resolveDeepLinkSlug('qidase-yohannes-afewerq')?.slug).toBe('anaphora-of-st-john-chrysostom');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-john-chrysostom')?.cardId).toBe('Chrysostom-1');
      expect(app.resolveDeepLinkSlug('qidase-cyril')?.slug).toBe('anaphora-of-st-cyril');
      expect(app.resolveDeepLinkSlug('qidase-qerlos')?.slug).toBe('anaphora-of-st-cyril');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-cyril')?.cardId).toBe('St.Cyril-1');
      expect(app.resolveDeepLinkSlug('qidase-jacob')?.slug).toBe('anaphora-of-st-jacob-of-serug');
      expect(app.resolveDeepLinkSlug('qidase-yaiqob')?.slug).toBe('anaphora-of-st-jacob-of-serug');
      expect(app.resolveDeepLinkSlug('jacob-of-serug')?.slug).toBe('anaphora-of-st-jacob-of-serug');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-jacob-of-serug')?.cardId).toBe('St.Jacob-1');
      expect(app.resolveDeepLinkSlug('qidase-dioscorus')?.slug).toBe('anaphora-of-st-dioscorus');
      expect(app.resolveDeepLinkSlug('qidase-diyosqoros')?.slug).toBe('anaphora-of-st-dioscorus');
      expect(app.resolveDeepLinkSlug('dioscorus-anaphora')?.slug).toBe('anaphora-of-st-dioscorus');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-dioscorus')?.cardId).toBe('Dioscorus-1');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-gregory-ii')?.slug).toBe('anaphora-of-st-gregory-of-neocaesarea');
      expect(app.resolveDeepLinkSlug('qidase-gregory2')?.slug).toBe('anaphora-of-st-gregory-of-neocaesarea');
      expect(app.resolveDeepLinkSlug('qidase-gorgoryos-kale')?.slug).toBe('anaphora-of-st-gregory-of-neocaesarea');
      expect(app.resolveDeepLinkSlug('gregory-ii-anaphora')?.slug).toBe('anaphora-of-st-gregory-of-neocaesarea');
      expect(app.resolveDeepLinkSlug('anaphora-of-st-gregory-of-neocaesarea')?.cardId).toBe('Gregory2-1');
      expect(app.resolveDeepLinkSlug('/nicene-creed.html')?.slug).toBe('nicene-creed');
    });

    it('parses language query aliases cleanly into displayedLanguages keys', () => {
      expect(app.parseLanguageQueryParam('en,gez,am,gez-phonetic')).toEqual([
        'english',
        'geez_script',
        'amharic_script',
        'geez_phonetic'
      ]);
      expect(app.parseLanguageQueryParam('ti,es,fr,ar')).toEqual([
        'tigrinya_script',
        'spanish',
        'french',
        'arabic'
      ]);
      expect(app.parseLanguageQueryParam('')).toBeNull();
    });

    it('parses deep links from pathname, query params, psalm param, card param, and meta tag', () => {
      const fromPath = app.parseDeepLinkFromLocation({ pathname: '/nicene-creed', search: '' }, document);
      expect(fromPath?.source).toBe('path');
      expect(fromPath?.slug).toBe('nicene-creed');
      expect(fromPath?.cardId).toBe('Daily-5');

      const fromSubpath = app.parseDeepLinkFromLocation({ pathname: '/prayer/our-father', search: '?lang=en,gez,am' }, document);
      expect(fromSubpath?.slug).toBe('our-father');
      expect(fromSubpath?.languages).toEqual(['english', 'geez_script', 'amharic_script']);

      const fromQuery = app.parseDeepLinkFromLocation({ pathname: '/', search: '?liturgy=trisagion' }, document);
      expect(fromQuery?.source).toBe('query');
      expect(fromQuery?.slug).toBe('trisagion');

      const fromPsalm = app.parseDeepLinkFromLocation({ pathname: '/', search: '?psalm=90' }, document);
      expect(fromPsalm?.psalmNum).toBe(90);
      expect(fromPsalm?.cardId).toBe('Psalms-90:1');

      const fromCard = app.parseDeepLinkFromLocation({ pathname: '/', search: '?card=3-31&tab=liturgy' }, document);
      expect(fromCard?.source).toBe('query-card');
      expect(fromCard?.cardId).toBe('3-31');
      expect(fromCard?.explicitTab).toBe('liturgy');

      // Should not hijack root or /learn
      expect(app.parseDeepLinkFromLocation({ pathname: '/', search: '' }, document)).toBeNull();
      expect(app.parseDeepLinkFromLocation({ pathname: '/learn', search: '' }, document)).toBeNull();

      // Declarative pre-rendered meta tag
      const meta = document.createElement('meta');
      meta.setAttribute('name', 'mom-deep-link');
      meta.setAttribute('content', 'hail-mary');
      document.head.appendChild(meta);
      try {
        const fromMeta = app.parseDeepLinkFromLocation({ pathname: '/', search: '' }, document);
        expect(fromMeta?.source).toBe('meta');
        expect(fromMeta?.slug).toBe('hail-mary');
      } finally {
        meta.remove();
      }
    });
  });

  describe('Direct DOM Section Expansion, Highlighting & Canonical Share URLs', () => {
    it('expands Daily Prayer and targets Our Father (Daily-3) cleanly on /our-father deep link', async () => {
      localStorage.clear();
      await app.loadSettings();

      const target = app.parseDeepLinkFromLocation({ pathname: '/our-father', search: '?lang=en,gez,am' }, document);
      app.setPreserveCleanDeepLinkUrl(true);
      app.applyDeepLinkStateBeforeRender(target);
      app._renderPrayersSync();

      const didNavigate = app.applyDeepLinkNavigation(target);
      app.setPreserveCleanDeepLinkUrl(false);

      expect(didNavigate).toBe(true);
      const prayerDisplay = document.getElementById('prayer-display');
      const card = prayerDisplay.querySelector('.prayer-card[data-card-id="Daily-3"]');
      expect(card).toBeTruthy();
      expect(card.style.display).not.toBe('none');
      expect(card.textContent).toContain('Our Father in Heaven');

      // First card preview class must be cleared once Daily Prayer auto-expands
      const firstDaily = prayerDisplay.querySelector('.prayer-card[data-daily-preview-role="first"]');
      expect(firstDaily.classList.contains('daily-prayer-preview-first-card')).toBe(false);

      // Consolidated single Share button (no duplicate chain-link icon) copies both prayer text and direct link
      expect(card.querySelector('.copy-link-btn')).toBeNull();
      const shareBtn = card.querySelector('.share-btn');
      expect(shareBtn).toBeTruthy();
      expect(shareBtn.title).toBe('Copy prayer & direct link');

      // Languages override applied cleanly to both state and sidebar checkboxes
      const langs = app.getDisplayedLanguages();
      expect(langs.english).toBe(true);
      expect(langs.geez_script).toBe(true);
      expect(langs.amharic_script).toBe(true);
      expect(langs.tigrinya_script).toBe(false);
      const amCheckbox = document.querySelector('#language-toggles input[value="amharic_script"]');
      const tiCheckbox = document.querySelector('#language-toggles input[value="tigrinya_script"]');
      expect(amCheckbox?.checked).toBe(true);
      expect(tiCheckbox?.checked).toBe(false);

      // Dynamic SEO title updated
      expect(document.title).toContain("The Lord's Prayer");

      // Simulating a subsequent async Firestore onSnapshot re-render keeps Daily Prayer expanded
      app._renderPrayersSync();
      const cardAfterRerender = prayerDisplay.querySelector('.prayer-card[data-card-id="Daily-3"]');
      expect(cardAfterRerender).toBeTruthy();
      expect(cardAfterRerender.style.display).not.toBe('none');
    });

    it('switches to Pray tab Wednesday Wudase Maryam and expands Wednesday section on /praise-of-mary-wednesday', async () => {
      const target = app.parseDeepLinkFromLocation({ pathname: '/praise-of-mary-wednesday', search: '' }, document);
      app.applyDeepLinkStateBeforeRender(target);
      app._renderPrayersSync();
      const ok = app.applyDeepLinkNavigation(target);

      expect(ok).toBe(true);
      const snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.selectedWidaseMaryamDay).toBe('Wednesday');

      const wedCard = document.querySelector('#prayer-display .prayer-card[data-card-id="Wed-1"]');
      expect(wedCard).toBeTruthy();
      expect(wedCard.style.display).not.toBe('none');
    });

    it('expands BOTH outer parent group (Qidase) and nested child (Anaphora of the Apostles) on /anaphora-of-the-apostles', async () => {
      const target = app.parseDeepLinkFromLocation({ pathname: '/anaphora-of-the-apostles', search: '' }, document);
      app.applyDeepLinkStateBeforeRender(target);
      app._renderPrayersSync();
      const ok = app.applyDeepLinkNavigation(target);

      expect(ok).toBe(true);
      const snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('liturgy');
      expect(snap.isKidaseModeActive).toBe(true);
      expect(snap.selectedAnaphora).toBe('apostles');

      const prayerDisplay = document.getElementById('prayer-display');
      const card = prayerDisplay.querySelector('.prayer-card[data-card-id="Apostles-1"]');
      expect(card).toBeTruthy();
      expect(card.style.display).not.toBe('none');

      const { immediateHeader, parentGroupHeader } = app.getOwningSectionHeadersForElement(card);
      expect(parentGroupHeader).toBeTruthy();
      expect(parentGroupHeader.classList.contains('collapsed')).toBe(false);
      expect(immediateHeader).toBeTruthy();
      expect(immediateHeader.classList.contains('collapsed')).toBe(false);
      expect(immediateHeader.style.display).not.toBe('none');
    }, 30000);

    it('generates canonical https://mountofmercy.app/ URLs and consolidated Share text with prayer contents + direct link', () => {
      app.switchPrimaryTab('pray');
      expect(app.getCanonicalPrayerUrlForCard({ chapter: 'Daily', stanza: '3' }, 'Daily-3')).toBe(
        'https://mountofmercy.app/our-father'
      );
      expect(app.getCanonicalPrayerUrlForCard({ chapter: 'Daily', stanza: '5' }, 'Daily-5')).toBe(
        'https://mountofmercy.app/nicene-creed'
      );
      expect(app.getCanonicalPrayerUrlForCard({ chapter: 'Psalms', verseNum: '1' }, 'Psalms-50:1')).toBe(
        'https://mountofmercy.app/?psalm=50'
      );
      const customUrl = app.getCanonicalPrayerUrlForCard({ chapter: 'Daily', stanza: '2' }, 'Daily-2');
      expect(customUrl).toContain('https://mountofmercy.app/?card=Daily-2');

      // Consolidated Share text includes visible multilingual prayer contents + direct canonical link
      const ourFather = window.prayers.find(p => p.chapter === 'Daily' && p.stanza === '3');
      app.setDisplayedLanguages({ english: true, geez_script: true, amharic_script: false, tigrinya_script: false });
      const defaultShareText = app.buildPrayerShareText(ourFather, 'Daily-3');
      expect(defaultShareText).toContain('Our Father in Heaven');
      expect(defaultShareText).toContain('አቡነ ዘበሰማያት');
      expect(defaultShareText).toContain('🔗 https://mountofmercy.app/our-father');
      expect(defaultShareText).not.toContain('?lang=');

      // When custom languages are enabled, the shared direct link preserves those languages
      app.setDisplayedLanguages({ english: true, geez_script: true, amharic_script: true, tigrinya_script: false });
      const customLangShareText = app.buildPrayerShareText(ourFather, 'Daily-3');
      expect(customLangShareText).toContain('አባታችን ሆይ');
      expect(customLangShareText).toContain('🔗 https://mountofmercy.app/our-father?lang=en,gez,am');

      // Consolidated Psalm share text includes verse + direct Psalm link
      const psalmShareText = app.buildPsalmShareText(
        { verseNum: 1, mtChapter: 51, mtVerseNum: 1, nkjv: 'Have mercy upon me, O God', geez_psalms: 'ተሣሃለኒ እግዚኦ' },
        50
      );
      expect(psalmShareText).toContain('Have mercy upon me, O God');
      expect(psalmShareText).toContain('🔗 https://mountofmercy.app/?psalm=50&lang=en,gez,am');
    });

    it('never matches unhydrated SSR pre-render cards inside .ssr-prayer-shell', () => {
      const prayerDisplay = document.getElementById('prayer-display');
      prayerDisplay.innerHTML = '<div class="ssr-prayer-shell"><article class="prayer-card" data-card-id="Daily-3">SSR</article></div>';
      const target = app.parseDeepLinkFromLocation({ pathname: '/our-father', search: '' }, document);
      expect(app.findDeepLinkTargetCard(target)).toBeNull();
    });

    it('renders and stays on Focused Standalone Prayer View until user clicks Open in Full Prayer/Liturgy View', async () => {
      const target = app.parseDeepLinkFromLocation({ pathname: '/our-father', search: '?lang=en,gez,am' }, document);
      app.setFocusedDeepLinkTarget(target);
      app.applyDeepLinkStateBeforeRender(target);
      app._renderPrayersSync();

      const prayerDisplay = document.getElementById('prayer-display');
      expect(document.body.classList.contains('focused-deeplink-view')).toBe(true);
      expect(prayerDisplay.querySelector('.focused-prayer-banner')).toBeTruthy();
      expect(prayerDisplay.querySelector('.focused-prayer-kicker')).toBeNull();
      expect(prayerDisplay.querySelector('.focused-prayer-description')).toBeNull();
      expect(prayerDisplay.querySelector('.focused-prayer-footer-heading')).toBeNull();
      expect(prayerDisplay.querySelector('.focused-prayer-footer-note')).toBeNull();
      expect(prayerDisplay.querySelector('.focused-prayer-related-heading')?.textContent).toBe('Explore More Orthodox Prayers');
      const pillTexts = Array.from(prayerDisplay.querySelectorAll('.focused-prayer-links a')).map(a => a.textContent);
      expect(pillTexts).toContain('I seal my face... (በስመ አብ)');
      expect(pillTexts).toContain('The Greeting of St. Gabriel... (በሰላመ ቅዱስ ገብርኤል)');
      expect(pillTexts).toContain('Nicene Creed — Prayer of Faith (ጸሎተ ሃይማኖት)');
      expect(pillTexts).toContain('Holy, Holy, Holy — Seraphic Hymn (ቅዱስ ቅዱስ ቅዱስ)');
      for (const [slug, entry] of Object.entries(app.DEEP_LINK_CATALOG)) {
        expect(entry.pillLabel, `Missing Ge'ez script in pillLabel for ${slug}`).toMatch(/[\u1200-\u137F]/);
      }
      expect(prayerDisplay.querySelector('#enter-full-app-btn')?.textContent).toContain('Open in Full Prayer View');
      // Only Our Father (Daily-3) cards are shown — NO Holy Trinity icon or unrelated Daily Prayer cards!
      const focusedCards = Array.from(prayerDisplay.querySelectorAll('.prayer-card'));
      expect(focusedCards.length).toBeGreaterThanOrEqual(2);
      expect(focusedCards.every(c => c.dataset.cardId === 'Daily-3')).toBe(true);
      expect(prayerDisplay.querySelector('.holy-trinity-icon')).toBeNull();
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="Daily-5"]')).toBeNull();

      // Simulating an async Firestore onSnapshot re-render keeps the user on Focused View
      app._renderPrayersSync();
      expect(prayerDisplay.querySelector('.focused-prayer-banner')).toBeTruthy();
      expect(prayerDisplay.querySelector('.holy-trinity-icon')).toBeNull();

      // Clicking "Open in Full Prayer View" exits Focused View, expands Daily Prayer, and jumps to Daily-3
      await app.enterFullAppFromDeepLink(target);
      expect(app.getFocusedDeepLinkTarget()).toBeNull();
      expect(document.body.classList.contains('focused-deeplink-view')).toBe(false);
      expect(prayerDisplay.querySelector('.focused-prayer-banner')).toBeNull();
      expect(prayerDisplay.querySelector('.holy-trinity-icon')).toBeTruthy();
      const ourFatherInFull = prayerDisplay.querySelector('.prayer-card[data-card-id="Daily-3"]');
      expect(ourFatherInFull).toBeTruthy();
      expect(ourFatherInFull.style.display).not.toBe('none');
      // Other Daily Prayer cards (e.g. Nicene Creed Daily-5) are now present in full context
      expect(prayerDisplay.querySelector('.prayer-card[data-card-id="Daily-5"]')).toBeTruthy();
    }, 15000);

    it('provides non-empty focused prayer specs for every entry in DEEP_LINK_CATALOG and exits cleanly on tab switch', () => {
      for (const slug of Object.keys(app.DEEP_LINK_CATALOG)) {
        const target = app.parseDeepLinkFromLocation({ pathname: `/${slug}`, search: '' }, document);
        const spec = app.getFocusedPrayerItemsForTarget(target);
        expect(spec, `Missing focused spec for ${slug}`).toBeTruthy();
        expect(spec.items.length > 0 || spec.isPsalm, `Empty focused items for ${slug}`).toBe(true);
        expect(spec.ctaLabel).toMatch(/Open in Full (Prayer|Liturgy) View/);
      }

      // Switching tabs cleanly exits Focused View
      const litTarget = app.parseDeepLinkFromLocation({ pathname: '/anaphora-of-the-apostles', search: '' }, document);
      app.setFocusedDeepLinkTarget(litTarget);
      app.applyDeepLinkStateBeforeRender(litTarget);
      app._renderPrayersSync();
      expect(document.querySelector('#enter-full-app-btn')?.textContent).toContain('Open in Full Liturgy View');

      app.switchPrimaryTab('pray');
      expect(app.getFocusedDeepLinkTarget()).toBeNull();
      expect(document.body.classList.contains('focused-deeplink-view')).toBe(false);
    }, 15000);
  });

  describe('Build-Time Pre-Rendered App Shell & AI/Agent Corpus Generator', () => {
    let tmpDir;
    let genResult;

    beforeAll(() => {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mom-seo-test-'));
      genResult = generateSeoAndAiArtifacts({
        outDir: tmpDir,
        baseUrl: 'https://mountofmercy.app',
        skipAssetCopy: true
      });
    });

    afterAll(() => {
      if (tmpDir && fs.existsSync(tmpDir)) {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });

    it('generates pre-rendered interactive HTML shells for every slug in DEEP_LINK_CATALOG', () => {
      const expectedSlugs = Object.keys(app.DEEP_LINK_CATALOG);
      expect(genResult.entryCount).toBe(expectedSlugs.length);

      for (const slug of expectedSlugs) {
        const htmlPath = path.join(tmpDir, `${slug}.html`);
        expect(fs.existsSync(htmlPath), `Missing pre-rendered HTML for ${slug}`).toBe(true);
        const html = fs.readFileSync(htmlPath, 'utf8');
        expect(html).toContain(`<meta name="mom-deep-link" content="${slug}">`);
        expect(html).toContain(`<link rel="canonical" href="https://mountofmercy.app/${slug}">`);
        expect(html).toContain('<div id="splash-screen" class="hidden">');
        expect(html).toContain('<div id="app-container">');
        expect(html).toContain(`data-ssr-slug="${slug}"`);
        expect(html).toContain('class="focused-prayer-banner"');
        expect(html).toContain('class="enter-full-app-btn"');

        // Validate embedded JSON-LD is strict valid JSON with BreadcrumbList + CreativeWork
        const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
        expect(ldMatch, `Missing JSON-LD in ${slug}.html`).toBeTruthy();
        const parsed = JSON.parse(ldMatch[1]);
        const types = parsed['@graph'].map(n => n['@type']);
        expect(types).toContain('CreativeWork');
        expect(types).toContain('BreadcrumbList');
      }

      // Spot-check actual multilingual content in raw pre-rendered HTML (zero JS needed)
      const ourFatherHtml = fs.readFileSync(path.join(tmpDir, 'our-father.html'), 'utf8');
      expect(ourFatherHtml).toContain('Our Father in Heaven');
      expect(ourFatherHtml).toContain('አቡነ ዘበሰማያት');
      expect(ourFatherHtml).toContain('አባታችን ሆይ');
      expect(ourFatherHtml).toContain('lang="gez"');
      expect(ourFatherHtml).toContain('lang="am"');
    });

    it('generates valid robots.txt, sitemap.xml, llms.txt, llms-full.txt, Markdown mirrors, and JSON API', () => {
      const robots = fs.readFileSync(path.join(tmpDir, 'robots.txt'), 'utf8');
      expect(robots).toContain('User-agent: Googlebot');
      expect(robots).toContain('User-agent: OAI-SearchBot');
      expect(robots).toContain('User-agent: GPTBot');
      expect(robots).toContain('User-agent: Claude-SearchBot');
      expect(robots).toContain('User-agent: ClaudeBot');
      expect(robots).toContain('User-agent: PerplexityBot');
      expect(robots).toContain('User-agent: Google-Extended');
      expect(robots).toContain('Sitemap: https://mountofmercy.app/sitemap.xml');

      const sitemap = fs.readFileSync(path.join(tmpDir, 'sitemap.xml'), 'utf8');
      expect(sitemap).toContain('<loc>https://mountofmercy.app/</loc>');
      expect(sitemap).toContain('<loc>https://mountofmercy.app/learn</loc>');
      expect(sitemap).toContain('<loc>https://mountofmercy.app/learn/prophecies</loc>');
      expect(sitemap).toContain('<loc>https://mountofmercy.app/learn/alphabet</loc>');
      expect(sitemap).toContain('<loc>https://mountofmercy.app/our-father</loc>');
      expect(sitemap).toContain('<loc>https://mountofmercy.app/nicene-creed</loc>');
      expect(sitemap).toContain('<loc>https://mountofmercy.app/anaphora-of-the-apostles</loc>');

      // Dedicated pre-rendered /learn/prophecies page with <base href="/"> for nested asset resolution + rich share preview
      const propheciesHtml = fs.readFileSync(path.join(tmpDir, 'learn/prophecies.html'), 'utf8');
      expect(propheciesHtml).toContain('<base href="/">');
      expect(propheciesHtml).toContain('<link rel="canonical" href="https://mountofmercy.app/learn/prophecies">');
      expect(propheciesHtml).toContain('Messianic Prophecies Game');
      expect(propheciesHtml).toContain('<div id="splash-screen" class="hidden">');
      expect(propheciesHtml).toContain('<div id="app-container">');

      // Dedicated pre-rendered /learn/alphabet page for Nebab Bet Classroom Fidel poster
      const alphabetHtml = fs.readFileSync(path.join(tmpDir, 'learn/alphabet.html'), 'utf8');
      expect(alphabetHtml).toContain('<base href="/">');
      expect(alphabetHtml).toContain('<link rel="canonical" href="https://mountofmercy.app/learn/alphabet">');
      expect(alphabetHtml).toContain('Alphabet (Fidel) Classroom');
      expect(alphabetHtml).toContain('ንባብ ቤት');
      expect(alphabetHtml).toContain('<div id="splash-screen" class="hidden">');
      expect(alphabetHtml).toContain('<div id="app-container">');

      // Homepage also includes <base href="/"> and synchronous mom-js-ready guard so JS browsers never flash the crawler directory
      const indexHtml = fs.readFileSync(path.join(tmpDir, 'index.html'), 'utf8');
      expect(indexHtml).toContain('<base href="/">');
      expect(indexHtml).toContain("document.documentElement.classList.add('mom-js-ready')");
      expect(indexHtml).toContain('data-ssr-slug="home"');

      // CSS hides the home SSR directory when mom-js-ready is present (leaving prayer deep links and no-JS crawlers intact)
      const css = fs.readFileSync(path.resolve(process.cwd(), 'public/css/style.css'), 'utf8');
      expect(css).toContain('html.mom-js-ready .ssr-prayer-shell[data-ssr-slug="home"]');

      const llmsTxt = fs.readFileSync(path.join(tmpDir, 'llms.txt'), 'utf8');
      expect(llmsTxt).toContain('# The Mount of Mercy');
      expect(llmsTxt).toContain('https://mountofmercy.app/our-father');
      expect(llmsTxt).toContain('https://mountofmercy.app/ai/prayers/nicene-creed.md');
      expect(llmsTxt).toContain('https://mountofmercy.app/api/v1/catalog.json');
      expect(llmsTxt).toContain('Holy Synod');

      const llmsFull = fs.readFileSync(path.join(tmpDir, 'llms-full.txt'), 'utf8');
      expect(llmsFull).toContain('አቡነ ዘበሰማያት');
      expect(llmsFull).toContain('We believe in one God');
      expect(llmsFull).toContain("What is the Ge'ez Rite");

      const catalog = JSON.parse(fs.readFileSync(path.join(tmpDir, 'api/v1/catalog.json'), 'utf8'));
      expect(catalog.totalEntries).toBe(Object.keys(app.DEEP_LINK_CATALOG).length);
      expect(catalog.entries.every(e => e.interactiveAppUrl.startsWith('https://mountofmercy.app/'))).toBe(true);
      expect(catalog.entries.every(e => e.stanzaCount > 0)).toBe(true);

      const creedJson = JSON.parse(fs.readFileSync(path.join(tmpDir, 'api/v1/prayers/nicene-creed.json'), 'utf8'));
      expect(creedJson.stanzaCount).toBeGreaterThanOrEqual(8);
      expect(creedJson.languages).toContain('en');
      expect(creedJson.languages).toContain('gez');
      expect(creedJson.languages).toContain('am');
      expect(creedJson.interactiveAppUrl).toBe('https://mountofmercy.app/nicene-creed');

      const creedMd = fs.readFileSync(path.join(tmpDir, 'ai/prayers/nicene-creed.md'), 'utf8');
      expect(creedMd).toContain('We believe in one God');
      expect(creedMd).toContain('https://mountofmercy.app/nicene-creed');
    });

    it('preserves strict byte-parity between Android assets and public/ web mirrors', () => {
      for (const rel of ['js/script.js', 'css/style.css', 'service-worker.js']) {
        const a = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets', rel));
        const p = fs.readFileSync(path.resolve(process.cwd(), 'public', rel));
        expect(a.equals(p), `Parity mismatch for ${rel}`).toBe(true);
      }
    });

    it('replaces unhydrated .ssr-prayer-shell synchronously on Frame 1 when renderPrayers() starts', async () => {
      const prayerDisplay = document.getElementById('prayer-display');
      prayerDisplay.innerHTML = '<div class="ssr-prayer-shell" data-ssr-slug="home"><h2>Directory</h2></div>';
      expect(prayerDisplay.querySelector('.ssr-prayer-shell')).not.toBeNull();

      // Call renderPrayers() and assert synchronously (before awaiting) that the SSR shell is already replaced!
      const renderPromise = app.renderPrayers();
      expect(prayerDisplay.querySelector('.ssr-prayer-shell')).toBeNull();
      expect(prayerDisplay.querySelectorAll('.prayer-card').length).toBeGreaterThan(0);
      await renderPromise;
    });
  });
});
