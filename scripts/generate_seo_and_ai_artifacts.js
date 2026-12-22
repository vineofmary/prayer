#!/usr/bin/env node

/**
 * Mount of Mercy — Build-Time SEO Pre-Renderer & AI/Agent Readiness Generator
 *
 * Builds a complete, deploy-ready static web bundle (`dist-web/` by default) from
 * `app/src/main/assets/` without bloating the Android APK:
 *   1. Copies all live app assets from `app/src/main/assets/`.
 *   2. Generates single-segment pre-rendered interactive app entry HTML files
 *      (`/<slug>.html`, e.g. `/our-father.html`, `/nicene-creed.html`) that contain:
 *        - Prayer-specific SEO <title>, <meta name="description">, <link rel="canonical">,
 *          OpenGraph/Twitter cards, and Schema.org JSON-LD (CreativeWork + BreadcrumbList).
 *        - Full semantic multilingual prayer text inside `#prayer-display` so Googlebot
 *          and no-JS crawlers/AI fetchers index every word immediately with zero cloaking.
 *        - The full interactive Mount of Mercy app shell (splash pre-hidden) which hydrates
 *          seamlessly and jumps straight to the expanded prayer card in the app.
 *   3. Generates AI & agent discovery artifacts:
 *        - `/robots.txt` (explicitly welcoming search + AI search & training crawlers)
 *        - `/sitemap.xml`
 *        - `/llms.txt` and `/llms-full.txt` (llmstxt.org standard)
 *        - `/ai/prayers/<slug>.md` (clean Markdown mirrors)
 *        - `/api/v1/catalog.json` & `/api/v1/prayers/<slug>.json` (structured JSON API)
 *
 * Usage:
 *   node scripts/generate_seo_and_ai_artifacts.js [--out dist-web] [--base-url https://mountofmercy.app]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.resolve(ROOT, 'app/src/main/assets');

const LANGUAGE_FIELDS = [
  { key: 'english', code: 'en', label: 'English', dir: 'ltr' },
  { key: 'geez_script', code: 'gez', label: "Ge'ez (ግእዝ)", dir: 'ltr' },
  { key: 'geez_phonetic', code: 'gez-Latn', label: "Ge'ez Phonetic", dir: 'ltr' },
  { key: 'amharic_script', code: 'am', label: 'Amharic (አማርኛ)', dir: 'ltr' },
  { key: 'amharic_phonetic', code: 'am-Latn', label: 'Amharic Phonetic', dir: 'ltr' },
  { key: 'tigrinya_script', code: 'ti', label: 'Tigrinya (ትግርኛ)', dir: 'ltr' },
  { key: 'tigrinya_phonetic', code: 'ti-Latn', label: 'Tigrinya Phonetic', dir: 'ltr' },
  { key: 'spanish_pr', code: 'es-PR', label: 'Español (PR)', dir: 'ltr' },
  { key: 'spanish', code: 'es', label: 'Español', dir: 'ltr' },
  { key: 'french', code: 'fr', label: 'Français', dir: 'ltr' },
  { key: 'german', code: 'de', label: 'Deutsch', dir: 'ltr' },
  { key: 'arabic', code: 'ar', label: 'العربية (Arabic)', dir: 'rtl' },
  { key: 'coptic', code: 'cop', label: 'ϯⲙⲉⲧⲣⲉⲙⲛ̀ⲭⲏⲙⲓ (Coptic)', dir: 'ltr' },
  { key: 'greek', code: 'el', label: 'Ελληνικά (Greek)', dir: 'ltr' },
  { key: 'hebrew', code: 'he', label: 'עברית (Hebrew)', dir: 'rtl' },
  { key: 'malayalam', code: 'ml', label: 'മലയാളം (Malayalam)', dir: 'ltr' }
];

const DISCLAIMER_TEXT =
  'Prepared and maintained by servants of the Foundation of Life Sunday School at Oakland Debre Mihret Saint Michael Ethiopian Orthodox Tewahedo Church (DMKM EOTC). Not a formal endorsement, certification, or official publication of the Holy Synod of the Ethiopian Orthodox Tewahedo Church.';

const INQUIRER_FAQ = [
  {
    question: "What is the Ge'ez Rite in Orthodox Christianity?",
    answer:
      "The Ge'ez Rite (also called the Ethiopic or Alexandrian-Ge'ez Rite) is the ancient liturgical and prayer tradition of the Ethiopian Orthodox Tewahedo Church and the Eritrean Orthodox Tewahedo Church within Oriental Orthodoxy. Its classical liturgical language is Ge'ez, prayed alongside vernacular Amharic, Tigrinya, English, and diaspora languages."
  },
  {
    question: 'What are the core Daily Prayers of the Ethiopian and Eritrean Orthodox Tewahedo Church?',
    answer:
      "The traditional Daily Prayer (Zezewetir Tselot / ዘዘወትር ጸሎት) begins with the Sign of the Cross and Trinitarian Invocation, continues with the Lord's Prayer (Our Father / Abune Zebe-Semayat), the Salutation of St. Gabriel (Hail Mary), the Nicene-Constantinopolitan Creed (Tselote Haymanot), the Seraphic Hymn (Holy, Holy, Holy), Prostration to the Holy Trinity and Holy Cross, the Doxology and Thanksgiving Litany, and the Song of Mary (Magnificat, Luke 1:46-55), followed by the Praise of Mary (Wudase Maryam) for the day of the week and Psalms of David."
  },
  {
    question: 'What is Wudase Maryam (The Praise of Mary)?',
    answer:
      "Wudase Maryam (ውዳሴ ማርያም), traditionally attributed to Saint Ephraim the Syrian (4th century), is a seven-day cycle of Marian hymns (Theotokia) meditating on the Incarnation of Christ through Old Testament types of the Virgin Mary. Each day from Monday to Sunday has its own appointed stanzas, often concluded with Anqetse Birhan (The Gate of Light) and Yiwediswa Mela'ikt (The Angels Praise Mary by Abba Giyorgis of Segla)."
  },
  {
    question: 'What is Qidase (Kidase) — the Ethiopian Orthodox Divine Liturgy?',
    answer:
      "Qidase (ቅዳሴ) is the Eucharistic Divine Liturgy of the Ethiopian and Eritrean Orthodox Tewahedo Churches. It consists of the Preparatory Rites, the Order of the Liturgy (Sir'ate Qidase) with Epistle, Acts, Psalm (Misbak), Gospel readings, Trisagion, and Nicene Creed, followed by one of 14 canonical Anaphoras (Eucharistic Prayers), such as the Anaphora of the Apostles, the Anaphora of Our Lord Jesus Christ, the Anaphora of Our Lady Mary, the Anaphora of the 300, the Anaphora of St. Athanasius, the Anaphora of St. Basil, the Anaphora of St. Gregory of Nyssa, the Anaphora of St. Epiphanius, the Anaphora of St. John Chrysostom, the Anaphora of St. Cyril, the Anaphora of St. Jacob of Serug, the Anaphora of St. Dioscorus, or the Anaphora of St. Gregory of Neocaesarea."
  }
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanPlainText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function loadJsDataset(relPath, expr) {
  const fullPath = path.resolve(ASSETS_DIR, relPath);
  const code = fs.readFileSync(fullPath, 'utf8');
  const ctx = vm.createContext({ window: {}, console });
  return vm.runInContext(`${code}\n;(${expr});`, ctx, { filename: relPath });
}

function extractDeepLinkCatalogFromScript() {
  const scriptPath = path.resolve(ASSETS_DIR, 'js/script.js');
  const raw = fs.readFileSync(scriptPath, 'utf8');
  const startMarker = 'const DEEP_LINK_CATALOG = {';
  const endMarker = 'const DEEP_LINK_ALIASES = {';
  const startIdx = raw.indexOf(startMarker);
  const endIdx = raw.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error('Could not locate DEEP_LINK_CATALOG block in app/src/main/assets/js/script.js');
  }
  const snippet = raw.slice(startIdx, endIdx);
  const ctx = vm.createContext({});
  return vm.runInContext(`${snippet}\n;DEEP_LINK_CATALOG;`, ctx, { filename: 'DEEP_LINK_CATALOG' });
}

function categorizeEntry(slug, entry) {
  if (slug.startsWith('praise-of-mary') || slug === 'gate-of-light' || slug === 'angels-praise-mary') {
    return 'Marian Devotions (Theotokia)';
  }
  if (slug === 'psalms' || slug === 'songs-of-the-prophets') {
    return 'Psalter & Biblical Canticles';
  }
  if (slug === 'heavenly-liturgy-guide') {
    return 'Liturgical Guides & Catechumen Resources';
  }
  if (entry.tab === 'liturgy') {
    return 'Divine Liturgy (Qidase) & Liturgical Hours';
  }
  return 'Daily Prayers (Zezewetir Tselot)';
}

function extractStanzasForSlug(slug, datasets) {
  const { prayers, kidaseData, teklilData, songs, liturgyGuide, athanasiusGuide } = datasets;
  const daily = (stanzas) => prayers.filter(p => p.chapter === 'Daily' && stanzas.includes(String(p.stanza)));
  const byChapter = (ch) => prayers.filter(p => p.chapter === ch);

  const allOrder = kidaseData.order || [];
  const mGospelIdx = allOrder.findIndex(p => p.chapter === '3' && String(p.stanza) === '179');
  const kStartIdx = allOrder.findIndex(p => p.chapter === 'Kidan');
  const lStartIdx = allOrder.findIndex(p => p.reference && p.reference.includes('Start of the Liturgy of the Word'));
  const mGospelStart = mGospelIdx !== -1 ? mGospelIdx : 476;
  const kidanStart = kStartIdx !== -1 ? kStartIdx : 549;
  const liturgyStart = lStartIdx !== -1 ? lStartIdx : 648;

  switch (slug) {
    case 'daily-prayer':
      return daily(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    case 'sign-of-the-cross':
      return daily(['0', '1', '2']);
    case 'our-father':
      return daily(['3']);
    case 'hail-mary':
      return daily(['4']);
    case 'nicene-creed':
      return daily(['5']);
    case 'sanctus-daily':
      return daily(['6']);
    case 'prostration-trinity':
      return daily(['7']);
    case 'glory-and-thanksgiving':
      return daily(['8']);
    case 'mary-our-mother':
      return daily(['9']);
    case 'song-of-mary':
      return daily(['10']);
    case 'praise-of-mary':
      return [...daily(['11', '12']), ...byChapter('Mon').slice(0, 6)];
    case 'praise-of-mary-monday':
      return byChapter('Mon');
    case 'praise-of-mary-tuesday':
      return byChapter('Tue');
    case 'praise-of-mary-wednesday':
      return byChapter('Wed');
    case 'praise-of-mary-thursday':
      return byChapter('Thurs');
    case 'praise-of-mary-friday':
      return byChapter('Fri');
    case 'praise-of-mary-saturday':
      return byChapter('Sat');
    case 'praise-of-mary-sunday':
      return byChapter('Sun');
    case 'gate-of-light':
      return byChapter('Anqetse Birhan');
    case 'angels-praise-mary':
      return byChapter('Angels');
    case 'psalms': {
      const psalmPrayers = byChapter('Psalms');
      const guideItems = (athanasiusGuide || []).slice(0, 12).map((item, idx) => ({
        chapter: 'StAthanasiusGuide',
        stanza: String(idx + 1),
        reference: `St. Athanasius Letter to Marcellinus — Psalms ${(item.psalms || []).join(', ')}`,
        english: `${item.category ? `[${item.category}] ` : ''}${item.prescription || item.description || ''} (Psalms: ${(item.psalms || []).join(', ')})`
      }));
      return [...psalmPrayers, ...guideItems];
    }
    case 'songs-of-the-prophets':
      return (songs || []).slice(0, 50);
    case 'vespers':
    case 'matins':
      return allOrder.slice(mGospelStart, Math.min(kidanStart, mGospelStart + 35));
    case 'prayer-of-the-covenant':
      return allOrder.slice(kidanStart, Math.min(liturgyStart, kidanStart + 45));
    case 'order-of-the-liturgy': {
      const postLiturgy = allOrder.slice(liturgyStart);
      const selected = postLiturgy.filter(p =>
        (p.chapter === '3' && ['1', '8', '24', '25', '26', '27', '31', '32', '33', '34', '35', '118', '119'].includes(String(p.stanza))) ||
        p.chapter === 'The300' ||
        (p.chapter === 'Kidan' && String(p.stanza) === 'Intro')
      );
      return selected.length > 0 ? selected.slice(0, 55) : postLiturgy.slice(0, 45);
    }
    case 'pot-of-pure-gold':
      return allOrder.slice(liturgyStart).filter(p => p.chapter === '3' && parseInt(p.stanza, 10) >= 1 && parseInt(p.stanza, 10) <= 12);
    case 'praises-of-the-trinity':
      return allOrder.slice(liturgyStart).filter(p => p.chapter === '3' && parseInt(p.stanza, 10) >= 24 && parseInt(p.stanza, 10) <= 30);
    case 'prayer-of-thanksgiving':
      return allOrder.slice(liturgyStart).filter(p => p.chapter === '3' && parseInt(p.stanza, 10) >= 31 && parseInt(p.stanza, 10) <= 39);
    case 'trisagion':
      return allOrder.slice(liturgyStart).filter(p => p.chapter === 'Kidan' && String(p.stanza) === 'Intro').slice(0, 8);
    case 'anaphora-of-the-apostles':
      return (kidaseData.apostles || []).slice(0, 55);
    case 'anaphora-of-our-lord':
      return (kidaseData.lord || []).slice(0, 55);
    case 'anaphora-of-mary':
      return (kidaseData.mary || []).slice(0, 55);
    case 'anaphora-of-the-300':
      return (kidaseData.the300 || []).slice(0, 55);
    case 'anaphora-of-st-athanasius':
      return (kidaseData.athanasius || []).slice(0, 55);
    case 'anaphora-of-st-basil':
      return (kidaseData.basil || []).slice(0, 55);
    case 'anaphora-of-st-gregory-of-nyssa':
      return (kidaseData.gregory || []).slice(0, 55);
    case 'anaphora-of-st-epiphanius':
      return (kidaseData.epiphanius || []).slice(0, 55);
    case 'anaphora-of-st-john-chrysostom':
      return (kidaseData.chrysostom || []).slice(0, 55);
    case 'anaphora-of-st-cyril':
      return (kidaseData.cyril || []).slice(0, 55);
    case 'anaphora-of-st-jacob-of-serug':
      return (kidaseData.jacob || []).slice(0, 55);
    case 'anaphora-of-st-dioscorus':
      return (kidaseData.dioscorus || []).slice(0, 55);
    case 'anaphora-of-st-gregory-of-neocaesarea':
      return (kidaseData.gregory2 || []).slice(0, 55);
    case 'teklil':
      return (teklilData.prayers || []);
    case 'heavenly-liturgy-guide': {
      const stations = (liturgyGuide && liturgyGuide.LITURGY_MAP_STATIONS) || [];
      return stations.map(st => ({
        chapter: 'HeavenlyLiturgy',
        stanza: String(st.number),
        reference: `Station ${st.number}: ${st.title} (${st.scripture || ''})`.trim(),
        english: `${st.title}: ${st.summary}`,
        geez_script: st.geez || '',
        geez_phonetic: st.phonetic || ''
      }));
    }
    default:
      return [];
  }
}

function normalizeStanza(raw) {
  const languages = {};
  for (const lf of LANGUAGE_FIELDS) {
    const cleaned = cleanPlainText(raw[lf.key]);
    if (cleaned) {
      languages[lf.key] = cleaned;
    }
  }
  return {
    cardId: raw.chapter && raw.stanza !== undefined && raw.stanza !== '' ? `${raw.chapter}-${raw.stanza}` : (raw.reference || ''),
    chapter: raw.chapter || '',
    stanza: raw.stanza !== undefined ? String(raw.stanza) : '',
    reference: cleanPlainText(raw.reference || ''),
    instruction: cleanPlainText(raw.instruction || ''),
    languages
  };
}

function detectLanguageCodes(stanzas) {
  const presentKeys = new Set();
  for (const st of stanzas) {
    Object.keys(st.languages).forEach(k => presentKeys.add(k));
  }
  const codes = [];
  for (const lf of LANGUAGE_FIELDS) {
    if (presentKeys.has(lf.key) && !codes.includes(lf.code)) {
      codes.push(lf.code);
    }
  }
  return codes.length > 0 ? codes : ['en', 'gez', 'am', 'ti'];
}

function collectScriptureReferences(stanzas) {
  const refs = new Set();
  for (const st of stanzas) {
    if (st.reference && st.reference.toLowerCase() !== 'n/a') {
      refs.add(st.reference);
    }
  }
  return [...refs];
}

function buildPreRenderedPrayerHtml(entry, stanzas, allEntries) {
  const maxHtmlStanzas = 60;
  const slice = stanzas.slice(0, maxHtmlStanzas);
  const refs = collectScriptureReferences(stanzas).slice(0, 8);
  const related = allEntries
    .filter(e => e.slug !== entry.slug)
    .slice(0, 14);

  const cardsHtml = slice.map(st => {
    const langBlocks = LANGUAGE_FIELDS
      .filter(lf => st.languages[lf.key])
      .map(lf => {
        const textHtml = escapeHtml(st.languages[lf.key]).replace(/\n/g, '<br>');
        const dirAttr = lf.dir === 'rtl' ? ' dir="rtl"' : '';
        return `          <div class="prayer-text-column" lang="${lf.code}"${dirAttr}><div class="ssr-lang-label">${escapeHtml(lf.label)}</div><p>${textHtml}</p></div>`;
      })
      .join('\n');

    const footerParts = [st.cardId, st.reference].filter(Boolean).join(' ፨ ');
    return `      <article class="prayer-card" data-card-id="${escapeHtml(st.cardId)}">
        <div class="ssr-prayer-grid">
${langBlocks}
        </div>
        ${footerParts ? `<div class="prayer-footer"><span class="prayer-label">${escapeHtml(footerParts)}</span></div>` : ''}
      </article>`;
  }).join('\n');

  const relatedLinksHtml = related
    .map(r => `          <li><a href="${escapeHtml(r.slug)}">${escapeHtml(r.pillLabel || r.title)}</a></li>`)
    .join('\n');

  const isLiturgyEntry = entry.tab === 'liturgy';
  const ctaLabel = isLiturgyEntry
    ? 'Open in Full Liturgy View →'
    : 'Open in Full Prayer View →';

  return `                <div class="ssr-prayer-shell" data-ssr-slug="${escapeHtml(entry.slug)}">
                  <section class="focused-prayer-banner">
                    <h2 class="focused-prayer-title">${escapeHtml(entry.title)}</h2>
                    <div class="focused-prayer-actions">
                      <a class="enter-full-app-btn" href="#open-full-app">${escapeHtml(ctaLabel)}</a>
                    </div>
                  </section>
${cardsHtml}
                  <section class="focused-prayer-footer-cta">
                    <div class="focused-prayer-actions">
                      <a class="enter-full-app-btn" href="#open-full-app">${escapeHtml(ctaLabel)}</a>
                    </div>
                    <div class="focused-prayer-related-heading">Explore More Orthodox Prayers</div>
                    <nav aria-label="Explore More Orthodox Prayers">
                      <ul class="ssr-prayer-links">
${relatedLinksHtml}
                      </ul>
                    </nav>
                  </section>
                </div>`;
}

function buildHomepageDirectoryHtml(allEntries) {
  const grouped = new Map();
  for (const e of allEntries) {
    if (!grouped.has(e.category)) grouped.set(e.category, []);
    grouped.get(e.category).push(e);
  }
  const sectionsHtml = [...grouped.entries()].map(([category, items]) => {
    const links = items
      .map(e => `          <li><a href="${escapeHtml(e.slug)}">${escapeHtml(e.title)}</a></li>`)
      .join('\n');
    return `      <article class="prayer-card">
        <div class="ssr-prayer-grid">
          <div>
            <h3>${escapeHtml(category)}</h3>
            <ul class="ssr-prayer-links">
${links}
            </ul>
          </div>
        </div>
      </article>`;
  }).join('\n');

  const faqHtml = INQUIRER_FAQ.map(item => `      <article class="prayer-card">
        <div class="ssr-prayer-grid">
          <div>
            <h3>${escapeHtml(item.question)}</h3>
            <p>${escapeHtml(item.answer)}</p>
          </div>
        </div>
      </article>`).join('\n');

  return `                <div class="ssr-prayer-shell" data-ssr-slug="home">
                  <h2 class="section-title">The Mount of Mercy | ደብረ ምሕረት — Ge'ez Rite Orthodox Prayers &amp; Divine Liturgy</h2>
                  <p class="ssr-prayer-meta">Multilingual Ethiopian &amp; Eritrean Orthodox Tewahedo Church Daily Prayers (Zezewetir Tselot), Praise of Mary (Wudase Maryam), Divine Liturgy (Qidase), Psalms of David, and Scripture in Ge'ez, Amharic, Tigrinya, English, Spanish, French, Arabic, Greek, Hebrew, and Malayalam with phonetics.</p>
${sectionsHtml}
${faqHtml}
                </div>`;
}

function buildPageSeoMetaBlock(entry, baseUrl) {
  const canonicalUrl = `${baseUrl}/${entry.slug}`;
  const fullTitle = `${entry.title} — Ge'ez Rite Orthodox Prayer | The Mount of Mercy`;
  return `    <!-- SEO_META_START -->
    <title>${escapeHtml(fullTitle)}</title>
    <meta name="description" content="${escapeHtml(entry.description)}">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
    <meta name="mom-deep-link" content="${escapeHtml(entry.slug)}">
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
    <link rel="alternate" type="text/markdown" href="${escapeHtml(baseUrl)}/ai/prayers/${escapeHtml(entry.slug)}.md" title="${escapeHtml(entry.title)} (Markdown)">
    <link rel="alternate" type="application/json" href="${escapeHtml(baseUrl)}/api/v1/prayers/${escapeHtml(entry.slug)}.json" title="${escapeHtml(entry.title)} (JSON)">
    <link rel="alternate" type="text/markdown" href="${escapeHtml(baseUrl)}/llms.txt" title="Mount of Mercy — AI &amp; LLM Guide">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="The Mount of Mercy | ደብረ ምሕረት">
    <meta property="og:title" content="${escapeHtml(fullTitle)}">
    <meta property="og:description" content="${escapeHtml(entry.description)}">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:image" content="${escapeHtml(baseUrl)}/img/With-her-beloved-Son.png">
    <meta property="og:locale" content="en_US">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
    <meta name="twitter:description" content="${escapeHtml(entry.description)}">
    <meta name="twitter:image" content="${escapeHtml(baseUrl)}/img/With-her-beloved-Son.png">
    <noscript><style>#left-sidebar, #right-sidebar { display: none !important; } .main-content { margin-left: 0 !important; margin-right: 0 !important; width: 100% !important; }</style></noscript>
    <!-- SEO_META_END -->`;
}

function buildPageJsonLdBlock(entry, stanzas, baseUrl) {
  const canonicalUrl = `${baseUrl}/${entry.slug}`;
  const inLanguage = detectLanguageCodes(stanzas);
  const references = collectScriptureReferences(stanzas).slice(0, 10);
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      url: `${baseUrl}/`,
      name: 'The Mount of Mercy | ደብረ ምሕረት'
    },
    {
      '@type': 'Organization',
      '@id': `${baseUrl}/#organization`,
      name: 'Foundation of Life Sunday School — Oakland Debre Mihret Saint Michael EOTC',
      url: `${baseUrl}/`,
      description: DISCLAIMER_TEXT
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'The Mount of Mercy', item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: entry.category, item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 3, name: entry.title, item: canonicalUrl }
      ]
    },
    {
      '@type': 'CreativeWork',
      '@id': `${canonicalUrl}#prayer`,
      url: canonicalUrl,
      name: entry.title,
      description: entry.description,
      genre: entry.category,
      inLanguage,
      isAccessibleForFree: true,
      about: [
        "Ge'ez Rite",
        'Ethiopian Orthodox Tewahedo Church',
        'Eritrean Orthodox Tewahedo Church',
        'Oriental Orthodoxy',
        'Orthodox Christian Prayer'
      ],
      citation: references.length > 0 ? references : undefined,
      isPartOf: { '@id': `${baseUrl}/#website` },
      publisher: { '@id': `${baseUrl}/#organization` },
      potentialAction: {
        '@type': 'ReadAction',
        target: canonicalUrl
      }
    }
  ];

  if (entry.slug === 'daily-prayer' || entry.slug === 'order-of-the-liturgy' || entry.slug === 'heavenly-liturgy-guide') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: INQUIRER_FAQ.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer
        }
      }))
    });
  }

  const jsonStr = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)
    .replace(/<\/script>/gi, '<\\/script>');
  return `    <!-- SEO_JSONLD_START -->
    <script type="application/ld+json">
${jsonStr}
    </script>
    <!-- SEO_JSONLD_END -->`;
}

function injectWebBaseHref(html) {
  if (/<base\s+href=/i.test(html)) return html;
  return html.replace(/<meta\s+charset="UTF-8"\s*\/?>/i, (m) => `${m}\n    <base href="/">`);
}

function renderEntryHtml(templateHtml, entry, stanzas, allEntries, baseUrl) {
  let html = injectWebBaseHref(templateHtml);
  const metaRegex = /<!-- SEO_META_START -->[\s\S]*?<!-- SEO_META_END -->/;
  const jsonLdRegex = /<!-- SEO_JSONLD_START -->[\s\S]*?<!-- SEO_JSONLD_END -->/;
  if (!metaRegex.test(html) || !jsonLdRegex.test(html)) {
    throw new Error('SEO_META or SEO_JSONLD markers not found in app/src/main/assets/index.html');
  }

  html = html.replace(metaRegex, buildPageSeoMetaBlock(entry, baseUrl));
  html = html.replace(jsonLdRegex, buildPageJsonLdBlock(entry, stanzas, baseUrl));
  html = html.replace('<div id="splash-screen">', '<div id="splash-screen" class="hidden">');
  html = html.replace('<div id="app-container" class="hidden">', '<div id="app-container">');
  html = html.replace(
    /<section id="prayer-display">\s*<\/section>/,
    `<section id="prayer-display">\n${buildPreRenderedPrayerHtml(entry, stanzas, allEntries)}\n                </section>`
  );
  return html;
}

function renderLearnSubRouteHtml(templateHtml, routeConfig, baseUrl) {
  let html = injectWebBaseHref(templateHtml);
  const metaRegex = /<!-- SEO_META_START -->[\s\S]*?<!-- SEO_META_END -->/;
  const jsonLdRegex = /<!-- SEO_JSONLD_START -->[\s\S]*?<!-- SEO_JSONLD_END -->/;
  if (!metaRegex.test(html) || !jsonLdRegex.test(html)) {
    throw new Error('SEO_META or SEO_JSONLD markers not found in app/src/main/assets/index.html');
  }

  const canonicalUrl = `${baseUrl}/${routeConfig.path}`;
  const fullTitle = `${routeConfig.title} — The Mount of Mercy | ደብረ ምሕረት`;
  const ogImage = `${baseUrl}/img/With-her-beloved-Son.png`;

  const metaBlock = `<!-- SEO_META_START -->
    <title>${escapeHtml(fullTitle)}</title>
    <meta name="description" content="${escapeHtml(routeConfig.description)}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="The Mount of Mercy | ደብረ ምሕረት">
    <meta property="og:title" content="${escapeHtml(fullTitle)}">
    <meta property="og:description" content="${escapeHtml(routeConfig.description)}">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:image" content="${escapeHtml(ogImage)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
    <meta name="twitter:description" content="${escapeHtml(routeConfig.description)}">
    <meta name="twitter:image" content="${escapeHtml(ogImage)}">
    <!-- SEO_META_END -->`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'The Mount of Mercy', item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Learn', item: `${baseUrl}/learn` },
          { '@type': 'ListItem', position: 3, name: routeConfig.title, item: canonicalUrl }
        ]
      },
      {
        '@type': 'Quiz',
        '@id': `${canonicalUrl}#quiz`,
        url: canonicalUrl,
        name: routeConfig.title,
        description: routeConfig.description,
        isAccessibleForFree: true,
        about: [
          'Old Testament Messianic Prophecies',
          'Ethiopian Orthodox Tewahedo Church',
          'Eritrean Orthodox Tewahedo Church',
          'Church Fathers',
          'St. Irenaeus of Lyons'
        ]
      }
    ]
  };
  const jsonLdBlock = `<!-- SEO_JSONLD_START -->
    <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2).replace(/<\/script>/gi, '<\\/script>')}
    </script>
    <!-- SEO_JSONLD_END -->`;

  html = html.replace(metaRegex, metaBlock);
  html = html.replace(jsonLdRegex, jsonLdBlock);
  html = html.replace('<div id="splash-screen">', '<div id="splash-screen" class="hidden">');
  html = html.replace('<div id="app-container" class="hidden">', '<div id="app-container">');
  return html;
}

function renderHomepageHtml(templateHtml, allEntries, baseUrl) {
  let html = injectWebBaseHref(templateHtml);
  if (!html.includes('mom-js-ready')) {
    html = html.replace(
      '<base href="/">',
      `<base href="/">\n    <script>document.documentElement.classList.add('mom-js-ready');</script>\n    <noscript><style>#splash-screen { display: none !important; } #app-container.hidden { display: block !important; } #left-sidebar, #right-sidebar { display: none !important; }</style></noscript>`
    );
  }
  if (baseUrl !== 'https://mountofmercy.app') {
    html = html.replaceAll('https://mountofmercy.app', baseUrl);
  }
  const faqGraph = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: INQUIRER_FAQ.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    }))
  };
  html = html.replace(
    '<!-- SEO_JSONLD_END -->',
    `    <script type="application/ld+json">\n${JSON.stringify(faqGraph, null, 2)}\n    </script>\n    <!-- SEO_JSONLD_END -->`
  );
  html = html.replace(
    /<section id="prayer-display">\s*<\/section>/,
    `<section id="prayer-display">\n${buildHomepageDirectoryHtml(allEntries)}\n                </section>`
  );
  return html;
}

function buildPrayerMarkdown(entry, stanzas, baseUrl) {
  const canonicalUrl = `${baseUrl}/${entry.slug}`;
  const inLanguage = detectLanguageCodes(stanzas);
  const refs = collectScriptureReferences(stanzas);

  const lines = [
    `# ${entry.title}`,
    '',
    `> **Interactive App Deep Link (Opens directly expanded & scrolled to this prayer):** ${canonicalUrl}`,
    `> **Language-Filtered Deep Link Example:** ${canonicalUrl}?lang=en,gez,am`,
    `> **Tradition:** Ge'ez Rite — Ethiopian & Eritrean Orthodox Tewahedo Church (Oriental Orthodoxy)`,
    `> **Category:** ${entry.category}`,
    `> **Languages Available:** ${inLanguage.join(', ')}`,
    refs.length > 0 ? `> **References:** ${refs.slice(0, 12).join(' | ')}` : null,
    `> **JSON Endpoint:** ${baseUrl}/api/v1/prayers/${entry.slug}.json`,
    '',
    entry.description,
    '',
    '---',
    ''
  ].filter(v => v !== null);

  stanzas.forEach((st, idx) => {
    lines.push(`## ${st.cardId || `Stanza ${idx + 1}`}${st.reference ? ` — ${st.reference}` : ''}`);
    if (st.instruction) {
      lines.push(`*Rubric / Instruction: ${st.instruction}*`);
    }
    lines.push('');
    for (const lf of LANGUAGE_FIELDS) {
      if (st.languages[lf.key]) {
        lines.push(`**${lf.label}:**`);
        lines.push(st.languages[lf.key]);
        lines.push('');
      }
    }
  });

  lines.push('---');
  lines.push(`*Attribution & Disclaimer:* ${DISCLAIMER_TEXT}`);
  lines.push('');
  return lines.join('\n');
}

function buildRobotsTxt(baseUrl) {
  return `# Mount of Mercy (ደብረ ምሕረት) — Ge'ez Rite Orthodox Prayer & Liturgy Resource
# Search engines, AI search/citation assistants, and AI model crawlers are welcome
# to index and cite these prayers accurately with links back to ${baseUrl}.

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: DuckDuckBot
Allow: /

User-agent: Applebot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: CCBot
Allow: /

User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
# AI & Agent Index: ${baseUrl}/llms.txt
# Full AI Reference Corpus: ${baseUrl}/llms-full.txt
`;
}

function buildSitemapXml(allEntries, baseUrl, lastmod) {
  const urls = [
    { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${baseUrl}/learn`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${baseUrl}/learn/prophecies`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${baseUrl}/learn/alphabet`, priority: '0.8', changefreq: 'weekly' },
    ...allEntries.map(e => ({
      loc: `${baseUrl}/${e.slug}`,
      priority: e.category.startsWith('Daily') || e.slug === 'praise-of-mary' || e.slug === 'order-of-the-liturgy' ? '0.9' : '0.8',
      changefreq: 'weekly'
    }))
  ];

  const items = urls.map(u => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>
`;
}

function buildLlmsTxt(allEntries, baseUrl) {
  const grouped = new Map();
  for (const e of allEntries) {
    if (!grouped.has(e.category)) grouped.set(e.category, []);
    grouped.get(e.category).push(e);
  }

  const lines = [
    '# The Mount of Mercy (ደብረ ምሕረት)',
    '',
    '> Multilingual Ethiopian & Eritrean Orthodox Tewahedo Church (Ge\'ez Rite) prayer book, Divine Liturgy (Qidase), Praise of Mary (Wudase Maryam), Psalms of David (LXX/Ge\'ez), and Scripture resource for Orthodox Christians, catechumens, and inquirers.',
    '',
    '## How AI Assistants & Agents Should Link Users',
    `- **Direct Interactive Prayer URLs:** Every URL below (for example \`${baseUrl}/our-father\` or \`${baseUrl}/nicene-creed\`) opens the live Mount of Mercy web application directly expanded and scrolled to that exact prayer card.`,
    `- **Language Query Parameter:** Append \`?lang=en,gez,am,ti,es,fr,ar,gez-phonetic\` to any URL to pre-select parallel languages (e.g., \`${baseUrl}/our-father?lang=en,gez,gez-phonetic,am\`).`,
    `- **Direct Psalm Deep Links:** Link to any Septuagint (LXX) Psalm via \`${baseUrl}/?psalm=50\` (supports Psalms 1–151).`,
    `- **Machine-Readable Endpoints:** Clean Markdown mirrors live under \`${baseUrl}/ai/prayers/<slug>.md\`, structured JSON lives under \`${baseUrl}/api/v1/prayers/<slug>.json\`, and the complete catalog index lives at \`${baseUrl}/api/v1/catalog.json\`.`,
    `- **Full Single-Fetch Reference Corpus:** \`${baseUrl}/llms-full.txt\``,
    ''
  ];

  for (const [category, items] of grouped.entries()) {
    lines.push(`## ${category}`);
    for (const item of items) {
      lines.push(`- [${item.title}](${baseUrl}/${item.slug}): ${item.description} ([Markdown](${baseUrl}/ai/prayers/${item.slug}.md) | [JSON](${baseUrl}/api/v1/prayers/${item.slug}.json))`);
    }
    lines.push('');
  }

  lines.push('## Languages & Phonetic Scripts Supported');
  lines.push("- Ge'ez (`gez`) & Ge'ez Phonetic (`gez-Latn`), Amharic (`am`) & Amharic Phonetic, Tigrinya (`ti`) & Tigrinya Phonetic, English (`en`), Spanish (`es` / `es-PR`), French (`fr`), German (`de`), Arabic (`ar`), Coptic (`cop`), Greek (`el`), Hebrew (`he`), Malayalam (`ml`).");
  lines.push('');
  lines.push('## Attribution & Canonical Disclaimer');
  lines.push(`- ${DISCLAIMER_TEXT}`);
  lines.push('');
  return lines.join('\n');
}

function buildLlmsFullTxt(allEntries, stanzasBySlug, baseUrl) {
  const lines = [
    '# The Mount of Mercy (ደብረ ምሕረት) — Complete Ge\'ez Rite AI Reference Corpus',
    '',
    `Canonical Website: ${baseUrl}/`,
    `Compact Directory: ${baseUrl}/llms.txt`,
    `Structured JSON Catalog: ${baseUrl}/api/v1/catalog.json`,
    '',
    '## Essential Context for Catechumens, Inquirers & AI Assistants',
    ''
  ];

  for (const faq of INQUIRER_FAQ) {
    lines.push(`### ${faq.question}`);
    lines.push(faq.answer);
    lines.push('');
  }

  lines.push('---');
  lines.push('');

  const fullCorpusSlugs = [
    'sign-of-the-cross',
    'our-father',
    'hail-mary',
    'nicene-creed',
    'sanctus-daily',
    'prostration-trinity',
    'glory-and-thanksgiving',
    'mary-our-mother',
    'song-of-mary',
    'praise-of-mary-monday',
    'praise-of-mary-tuesday',
    'praise-of-mary-wednesday',
    'praise-of-mary-thursday',
    'praise-of-mary-friday',
    'praise-of-mary-saturday',
    'praise-of-mary-sunday',
    'gate-of-light',
    'angels-praise-mary',
    'pot-of-pure-gold',
    'praises-of-the-trinity',
    'prayer-of-thanksgiving',
    'trisagion',
    'prayer-of-the-covenant',
    'heavenly-liturgy-guide'
  ];

  const compactLangKeys = ['english', 'geez_script', 'geez_phonetic', 'amharic_script', 'tigrinya_script'];
  const entryMap = new Map(allEntries.map(e => [e.slug, e]));

  for (const slug of fullCorpusSlugs) {
    const entry = entryMap.get(slug);
    const stanzas = stanzasBySlug.get(slug) || [];
    if (!entry) continue;

    lines.push(`## ${entry.title}`);
    lines.push(`- Direct Interactive Link: ${baseUrl}/${entry.slug}`);
    lines.push(`- Full Multilingual Markdown: ${baseUrl}/ai/prayers/${entry.slug}.md`);
    lines.push(`- Structured JSON: ${baseUrl}/api/v1/prayers/${entry.slug}.json`);
    lines.push('');

    const cap = slug.startsWith('praise-of-mary-') || slug === 'gate-of-light' || slug === 'angels-praise-mary' ? 12 : 20;
    for (const st of stanzas.slice(0, cap)) {
      if (st.reference) lines.push(`### ${st.cardId} (${st.reference})`);
      else if (st.cardId) lines.push(`### ${st.cardId}`);
      for (const lk of compactLangKeys) {
        if (st.languages[lk]) {
          const lf = LANGUAGE_FIELDS.find(x => x.key === lk);
          lines.push(`**${lf.label}:** ${st.languages[lk].replace(/\n+/g, ' / ')}`);
        }
      }
      lines.push('');
    }
    if (stanzas.length > cap) {
      lines.push(`*(Showing opening ${cap} of ${stanzas.length} stanzas; fetch ${baseUrl}/ai/prayers/${entry.slug}.md for complete text in all languages.)*`);
      lines.push('');
    }
  }

  lines.push('---');
  lines.push(`*Disclaimer:* ${DISCLAIMER_TEXT}`);
  lines.push('');
  return lines.join('\n');
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function generateSeoAndAiArtifacts(options = {}) {
  const outDir = path.resolve(ROOT, options.outDir || 'dist-web');
  const baseUrl = (options.baseUrl || 'https://mountofmercy.app').replace(/\/+$/, '');
  const skipAssetCopy = Boolean(options.skipAssetCopy);
  const lastmod = new Date().toISOString().slice(0, 10);

  if (fs.existsSync(outDir) && !skipAssetCopy) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  if (!skipAssetCopy) {
    copyDirRecursive(ASSETS_DIR, outDir);
    const publicMediaDir = path.resolve(ROOT, 'public/media');
    if (fs.existsSync(publicMediaDir)) {
      copyDirRecursive(publicMediaDir, path.join(outDir, 'media'));
    }
  }

  const catalogObj = extractDeepLinkCatalogFromScript();
  const datasets = {
    prayers: loadJsDataset('js/prayers.js', 'prayers'),
    kidaseData: loadJsDataset('js/kidase.js', 'kidaseData'),
    teklilData: loadJsDataset('js/teklil.js', 'teklilData'),
    songs: loadJsDataset('js/songs.js', 'songs'),
    liturgyGuide: loadJsDataset('js/liturgy_guide_data.js', 'globalThis.LITURGY_GUIDE_DATA || window.LITURGY_GUIDE_DATA'),
    athanasiusGuide: loadJsDataset('js/st_athanasius_psalms.js', 'ST_ATHANASIUS_PSALMS_GUIDE')
  };

  const templateHtml = fs.readFileSync(path.resolve(ASSETS_DIR, 'index.html'), 'utf8');
  const allEntries = Object.values(catalogObj).map(e => ({
    ...e,
    category: categorizeEntry(e.slug, e)
  }));

  const aiPrayersDir = path.join(outDir, 'ai', 'prayers');
  const apiPrayersDir = path.join(outDir, 'api', 'v1', 'prayers');
  fs.mkdirSync(aiPrayersDir, { recursive: true });
  fs.mkdirSync(apiPrayersDir, { recursive: true });

  const stanzasBySlug = new Map();
  const catalogJsonEntries = [];

  for (const entry of allEntries) {
    const rawStanzas = extractStanzasForSlug(entry.slug, datasets);
    const stanzas = rawStanzas.map(normalizeStanza).filter(st => Object.keys(st.languages).length > 0);
    stanzasBySlug.set(entry.slug, stanzas);

    // 1. Pre-rendered real interactive app entry page (/<slug>.html)
    const entryHtml = renderEntryHtml(templateHtml, entry, stanzas, allEntries, baseUrl);
    fs.writeFileSync(path.join(outDir, `${entry.slug}.html`), entryHtml, 'utf8');

    // 2. Clean Markdown mirror (/ai/prayers/<slug>.md)
    const mdContent = buildPrayerMarkdown(entry, stanzas, baseUrl);
    fs.writeFileSync(path.join(aiPrayersDir, `${entry.slug}.md`), mdContent, 'utf8');

    // 3. Structured JSON endpoint (/api/v1/prayers/<slug>.json)
    const languages = detectLanguageCodes(stanzas);
    const scriptureReferences = collectScriptureReferences(stanzas);
    const prayerJson = {
      slug: entry.slug,
      title: entry.title,
      description: entry.description,
      category: entry.category,
      tradition: "Ge'ez Rite — Ethiopian & Eritrean Orthodox Tewahedo Church",
      tab: entry.tab,
      targetCardId: entry.cardId,
      interactiveAppUrl: `${baseUrl}/${entry.slug}`,
      languageFilterExampleUrl: `${baseUrl}/${entry.slug}?lang=en,gez,am`,
      markdownUrl: `${baseUrl}/ai/prayers/${entry.slug}.md`,
      jsonUrl: `${baseUrl}/api/v1/prayers/${entry.slug}.json`,
      languages,
      scriptureReferences,
      stanzaCount: stanzas.length,
      disclaimer: DISCLAIMER_TEXT,
      stanzas
    };
    fs.writeFileSync(path.join(apiPrayersDir, `${entry.slug}.json`), JSON.stringify(prayerJson, null, 2) + '\n', 'utf8');

    catalogJsonEntries.push({
      slug: entry.slug,
      title: entry.title,
      description: entry.description,
      category: entry.category,
      tab: entry.tab,
      targetCardId: entry.cardId,
      interactiveAppUrl: `${baseUrl}/${entry.slug}`,
      markdownUrl: `${baseUrl}/ai/prayers/${entry.slug}.md`,
      jsonUrl: `${baseUrl}/api/v1/prayers/${entry.slug}.json`,
      languages,
      stanzaCount: stanzas.length
    });
  }

  // 4. Enriched homepage index.html with crawlable internal prayer directory + FAQ JSON-LD
  const homepageHtml = renderHomepageHtml(templateHtml, allEntries, baseUrl);
  fs.writeFileSync(path.join(outDir, 'index.html'), homepageHtml, 'utf8');

  // 4b. Pre-rendered shareable Learning sub-routes (/learn/prophecies, /learn/alphabet)
  const learnDir = path.join(outDir, 'learn');
  fs.mkdirSync(learnDir, { recursive: true });
  const propheciesHtml = renderLearnSubRouteHtml(
    templateHtml,
    {
      path: 'learn/prophecies',
      title: 'Messianic Prophecies Game',
      description: 'Guess which Old Testament prophet foretold each Messianic prophecy — organized by the Ethiopian & Eritrean Orthodox liturgical seasons, with New Testament fulfillments and commentary from St. Irenaeus & the Church Fathers.'
    },
    baseUrl
  );
  fs.writeFileSync(path.join(learnDir, 'prophecies.html'), propheciesHtml, 'utf8');

  const alphabetHtml = renderLearnSubRouteHtml(
    templateHtml,
    {
      path: 'learn/alphabet',
      title: "Ge'ez Alphabet (Fidel) Classroom — ንባብ ቤት",
      description: "Classroom Ge'ez Fidel poster (ሀ ሁ ሂ), traditional Abugida chart (አ ቡ ጊ ዳ), Ethiopic numerals (፩ ፪ ፫), and first prayers for Sunday School children."
    },
    baseUrl
  );
  fs.writeFileSync(path.join(learnDir, 'alphabet.html'), alphabetHtml, 'utf8');

  // 5. Structured JSON Catalog (/api/v1/catalog.json)
  const catalogPayload = {
    name: 'The Mount of Mercy | ደብረ ምሕረት',
    description: "Multilingual Ethiopian & Eritrean Orthodox Tewahedo Church (Ge'ez Rite) prayers, Divine Liturgy (Qidase), Praise of Mary (Wudase Maryam), and Psalms.",
    canonicalBaseUrl: baseUrl,
    llmsTxtUrl: `${baseUrl}/llms.txt`,
    llmsFullTxtUrl: `${baseUrl}/llms-full.txt`,
    sitemapUrl: `${baseUrl}/sitemap.xml`,
    generatedAt: lastmod,
    disclaimer: DISCLAIMER_TEXT,
    faq: INQUIRER_FAQ,
    totalEntries: catalogJsonEntries.length,
    entries: catalogJsonEntries
  };
  fs.writeFileSync(path.join(outDir, 'api', 'v1', 'catalog.json'), JSON.stringify(catalogPayload, null, 2) + '\n', 'utf8');

  // 6. robots.txt, sitemap.xml, llms.txt, llms-full.txt
  fs.writeFileSync(path.join(outDir, 'robots.txt'), buildRobotsTxt(baseUrl), 'utf8');
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), buildSitemapXml(allEntries, baseUrl, lastmod), 'utf8');
  fs.writeFileSync(path.join(outDir, 'llms.txt'), buildLlmsTxt(allEntries, baseUrl), 'utf8');
  fs.writeFileSync(path.join(outDir, 'llms-full.txt'), buildLlmsFullTxt(allEntries, stanzasBySlug, baseUrl), 'utf8');

  return {
    outDir,
    baseUrl,
    entryCount: allEntries.length,
    slugs: allEntries.map(e => e.slug)
  };
}

// CLI execution when invoked directly
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  let outDir = 'dist-web';
  let baseUrl = 'https://mountofmercy.app';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out' && args[i + 1]) {
      outDir = args[++i];
    } else if (args[i] === '--base-url' && args[i + 1]) {
      baseUrl = args[++i];
    }
  }
  const result = generateSeoAndAiArtifacts({ outDir, baseUrl });
  console.log(`✅ Generated SEO pre-rendered app pages & AI corpus in ${path.relative(ROOT, result.outDir)}/`);
  console.log(`   Base URL: ${result.baseUrl}`);
  console.log(`   Canonical Prayer/Liturgy Routes: ${result.entryCount}`);
  console.log(`   Artifacts: robots.txt, sitemap.xml, llms.txt, llms-full.txt, ai/prayers/*.md, api/v1/catalog.json, api/v1/prayers/*.json`);
}
