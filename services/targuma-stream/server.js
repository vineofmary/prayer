'use strict';

const http = require('node:http');

let _wsMod = null;
let _speechPkg = null;
let _translatePkg = null;
let _googleAuthPkg = null;

function getWsModule() {
  if (!_wsMod) _wsMod = require('ws');
  return _wsMod;
}

function getSpeechPkg() {
  if (!_speechPkg) _speechPkg = require('@google-cloud/speech');
  return _speechPkg;
}

function getTranslatePkg() {
  if (!_translatePkg) _translatePkg = require('@google-cloud/translate');
  return _translatePkg;
}

function getGoogleAuthPkg() {
  if (!_googleAuthPkg) _googleAuthPkg = require('google-auth-library');
  return _googleAuthPkg;
}

const PORT = Number(process.env.PORT || 8080);
const PROJECT_ID =
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCP_PROJECT ||
  process.env.GCLOUD_PROJECT ||
  'mount-of-mercy';

const SPEECH_LOCATION = 'us';
const SPEECH_RECOGNIZER = `projects/${PROJECT_ID}/locations/${SPEECH_LOCATION}/recognizers/_`;
const STREAM_SOFT_ROTATE_MS = 210 * 1000;   // Rotate cleanly on final boundary after 3m30s
const STREAM_HARD_ROTATE_MS = 270 * 1000;   // Rotate safely before Speech V2's 305s hard cap
const STREAM_IDLE_CLOSE_MS = 10000;         // Close gRPC STT stream during extended silence to save Speech V2 cost
const SILENCE_CONTEXT_RESET_MS = 12000;     // Reset rolling RMS & clause context after 12s silence/chanting gap
const MAX_GRPC_AUDIO_BYTES = 16384;         // Well below Speech V2's 25.6 KB per-message cap
const MIN_UTTERANCE_RMS = 0.0032;           // Suppress accidental noise hallucinations on near-zero PCM

// Prosodic Breath-Pause Clause Endpointing (keep Chirp 3 alive through micro-pauses; flush only on real pauses)
const CLAUSE_MIN_SPEECH_MS = 1800;          // Minimum spoken duration before flushing on a real clause pause
const CLAUSE_BREATH_PAUSE_MS = 380;         // 380ms true inter-clause pause (avoids chopping rapid preaching mid-word)
const RELATIVE_PAUSE_RATIO = 0.25;          // Adaptive dip threshold relative to rolling speech RMS
const GEMINI_CLAUSE_DEADLINE_MS = 2600;     // Generous per-clause deadline (safe since clauses dispatch in parallel!)
const FRONTIER_CLAUSE_DEADLINE_MS = 4200;   // Higher deadline for Gemini 4 Neon / Claude Sonnet 5.5
const MAX_PARALLEL_TRANSLATIONS = 5;        // Max in-flight parallel clause LLM calls per WebSocket

// Official Dec 2026 Google Cloud & Vertex AI list pricing for live Est. Cost indicator
const CHIRP3_STT_PRICE_PER_MINUTE = 0.016;  // $0.016/min ($0.96/hr) standard Speech-to-Text V2 Chirp 3
const NMT_PRICE_PER_MILLION_CHARS = 20.0;   // $20 / 1M characters Cloud Translation V3

const CHIRP3_LANG_MAP = {
  am: 'am-ET',
  en: 'en-US',
  es: 'es-US'
};

const NMT_LANG_MAP = {
  am: 'am',
  ti: 'ti',
  en: 'en',
  es: 'es'
};

const LANG_NAMES = {
  auto: "Ge'ez (ግእዝ), Amharic (አማርኛ), Tigrinya (ትግርኛ), or English",
  am: 'Amharic (አማርኛ)',
  ti: 'Tigrinya (ትግርኛ)',
  en: 'English',
  es: 'Spanish (Español)'
};

// Focused Chirp 3 Speech Adaptation hints (rare EOTC clergy titles, Bay Area parishes & Ge'ez phrases)
const CHIRP3_EOTC_PHRASE_HINTS = {
  am: [
    // Clerical honorifics & titles
    'ሊቀ ሥዩማን', 'መጋቤ ሃይማኖት', 'መልአከ ሰላም', 'መልአከ ገነት', 'መልአከ ጽዮን',
    'መልአከ ምሕረት', 'መልአከ ብርሃን', 'ሊቀ ካህናት', 'ሊቀ ጠበብት', 'ሊቀ ሊቃውንት',
    'ንቡረ እድ', 'ቆሞስ', 'ቀሲስ', 'መምህር', 'መሪጌታ', 'አለቃ', 'ሊቀ ዲያቆናት',
    'ብፁዕ አቡነ', 'ቅዱስ ፓትርያርክ', 'አቡነ ቴዎፍሎስ', 'አባ ተስፋ ማርያም', 'ቀሲስ ነብዩ',
    // Bay Area & EOTC parish names
    'ደብረ ምሕረት ቅዱስ ሚካኤል', 'ደብረ ሰላም ኢየሱስ', 'ኪዳነ ምሕረት', 'ደብረ ገነት',
    'መድኃኔዓለም', 'ቅድስት ማርያም', 'ቅዱስ ገብርኤል', 'ቅዱስ ጊዮርጊስ', 'ቅድስት ሥላሴ',
    'አቡነ ተክለ ሃይማኖት', 'ኦክላንድ', 'አዲስ አበባ',
    // Core liturgical & Ge'ez expressions frequently woven into Amharic sermons
    'ቅዳሴ', 'ቅዱስ ቁርባን', 'ታቦት', 'ሱባኤ', 'ንስሐ', 'ማኅሌት', 'ምሕላ', 'ሰዓታት', 'ኪዳን',
    'ቃለ ሕይወት ያሰማልን', 'ሰበካ ጉባኤ', 'ሰንበት ትምህርት ቤት', 'ተአምረ ማርያም', 'ውዳሴ ማርያም',
    'ስብሐት ለእግዚአብሔር', 'በስመ አብ ወወልድ ወመንፈስ ቅዱስ', 'እግዚኦ መሐረነ ክርስቶስ',
    'ኪርያላይሶን', 'አሜን ለይኩን', 'ወለዓለመ ዓለም', 'ቅዱስ ቅዱስ ቅዱስ', 'ሃሌ ሉያ',
    'ብር', 'መስቀል', 'ጥምቀት', 'ትንሣኤ', 'ጾም'
  ]
};

const ALLOWED_MODELS = {
  'gemini-3-flash-preview': {
    provider: 'gemini',
    location: 'global',
    supportsAudio: true,
    supportsTemperature: true,
    maxOutputTokens: 360,
    timeoutMs: GEMINI_CLAUSE_DEADLINE_MS,
    thinkingConfig: { thinkingBudget: 0 },
    pricing: { inputPerMillion: 0.50, audioInputPerMillion: 1.00, outputPerMillion: 3.00 },
    fallbackChain: [
      { modelId: 'gemini-3.5-flash-lite', location: 'global', thinkingConfig: { thinkingLevel: 'MINIMAL' }, supportsTemperature: true, maxOutputTokens: 360 },
      { modelId: 'gemini-3.8-flash', location: 'global', thinkingConfig: { thinkingLevel: 'LOW' }, supportsTemperature: true, maxOutputTokens: 1024 }
    ]
  },
  'gemini-3.5-flash-lite': {
    provider: 'gemini',
    location: 'global',
    supportsAudio: true,
    supportsTemperature: true,
    maxOutputTokens: 360,
    timeoutMs: GEMINI_CLAUSE_DEADLINE_MS,
    thinkingConfig: { thinkingLevel: 'MINIMAL' },
    pricing: { inputPerMillion: 0.30, audioInputPerMillion: 0.30, outputPerMillion: 2.50 },
    fallbackChain: [
      { modelId: 'gemini-3-flash-preview', location: 'global', thinkingConfig: { thinkingBudget: 0 }, supportsTemperature: true, maxOutputTokens: 360 }
    ]
  },
  'gemini-3.8-flash': {
    provider: 'gemini',
    location: 'global',
    supportsAudio: true,
    supportsTemperature: true,
    maxOutputTokens: 1024,
    timeoutMs: 3200,
    thinkingConfig: { thinkingLevel: 'LOW' },
    pricing: { inputPerMillion: 0.75, audioInputPerMillion: 0.75, outputPerMillion: 3.75 },
    fallbackChain: [
      { modelId: 'gemini-3-flash-preview', location: 'global', thinkingConfig: { thinkingBudget: 0 }, supportsTemperature: true, maxOutputTokens: 360 },
      { modelId: 'gemini-3.5-flash-lite', location: 'global', thinkingConfig: { thinkingLevel: 'MINIMAL' }, supportsTemperature: true, maxOutputTokens: 360 }
    ]
  },
  'gemini-4-hydrogen': {
    provider: 'gemini',
    location: 'global',
    supportsAudio: true,
    supportsTemperature: false, // Gemini 4 rejects temperature/topP/topK and thinkingBudget
    maxOutputTokens: 1536,      // Shared cap for thinking + output tokens on Gemini 4
    timeoutMs: 3600,
    thinkingConfig: { thinkingLevel: 'LOW' },
    pricing: { inputPerMillion: 1.50, audioInputPerMillion: 1.50, outputPerMillion: 7.50 },
    fallbackChain: [
      { modelId: 'gemini-3.8-flash', location: 'global', thinkingConfig: { thinkingLevel: 'LOW' }, supportsTemperature: true, maxOutputTokens: 1024 },
      { modelId: 'gemini-3-flash-preview', location: 'global', thinkingConfig: { thinkingBudget: 0 }, supportsTemperature: true, maxOutputTokens: 360 }
    ]
  },
  'gemini-4-neon': {
    provider: 'gemini',
    location: 'global',
    supportsAudio: true,
    supportsTemperature: false, // Gemini 4 rejects temperature/topP/topK and thinkingBudget
    maxOutputTokens: 1536,
    timeoutMs: FRONTIER_CLAUSE_DEADLINE_MS,
    thinkingConfig: { thinkingLevel: 'LOW' },
    pricing: { inputPerMillion: 3.00, audioInputPerMillion: 3.00, outputPerMillion: 15.00 },
    fallbackChain: [
      { modelId: 'gemini-4-hydrogen', location: 'global', thinkingConfig: { thinkingLevel: 'LOW' }, supportsTemperature: false, maxOutputTokens: 1536 },
      { modelId: 'gemini-3-flash-preview', location: 'global', thinkingConfig: { thinkingBudget: 0 }, supportsTemperature: true, maxOutputTokens: 360 }
    ]
  },
  'claude-haiku-5-5': {
    provider: 'anthropic_vertex',
    location: 'global',
    supportsAudio: false,
    supportsTemperature: true,
    maxOutputTokens: 360,
    timeoutMs: GEMINI_CLAUSE_DEADLINE_MS,
    pricing: { inputPerMillion: 0.10, audioInputPerMillion: 1.00, outputPerMillion: 0.50 },
    fallbackChain: [
      { modelId: 'gemini-3-flash-preview', location: 'global', thinkingConfig: { thinkingBudget: 0 }, supportsTemperature: true, maxOutputTokens: 360 }
    ]
  },
  'claude-sonnet-5-5': {
    provider: 'anthropic_vertex',
    location: 'global',
    supportsAudio: false,
    supportsTemperature: false, // Sonnet 5.5 omits temperature/top_p/top_k and uses between_tools adaptive thinking
    anthropicThinking: { type: 'between_tools' },
    maxOutputTokens: 1024,
    timeoutMs: FRONTIER_CLAUSE_DEADLINE_MS,
    pricing: { inputPerMillion: 2.00, audioInputPerMillion: 1.00, outputPerMillion: 10.00 },
    fallbackChain: [
      { modelId: 'claude-haiku-5-5', provider: 'anthropic_vertex', location: 'global', supportsTemperature: true, maxOutputTokens: 360 },
      { modelId: 'gemini-3-flash-preview', location: 'global', thinkingConfig: { thinkingBudget: 0 }, supportsTemperature: true, maxOutputTokens: 360 }
    ]
  },
  // Backwards-compatible alias for legacy saved localStorage preference (Gemini 2.5 Flash retired Dec 2026)
  'gemini-2.5-flash': {
    aliasOf: 'gemini-3.5-flash-lite',
    provider: 'gemini',
    location: 'global',
    supportsAudio: true,
    supportsTemperature: true,
    maxOutputTokens: 360,
    timeoutMs: GEMINI_CLAUSE_DEADLINE_MS,
    thinkingConfig: { thinkingLevel: 'MINIMAL' },
    pricing: { inputPerMillion: 0.30, audioInputPerMillion: 0.30, outputPerMillion: 2.50 },
    fallbackChain: [
      { modelId: 'gemini-3-flash-preview', location: 'global', thinkingConfig: { thinkingBudget: 0 }, supportsTemperature: true, maxOutputTokens: 360 }
    ]
  }
};

function resolveModelConfig(requestedId) {
  const raw = ALLOWED_MODELS[requestedId] ? requestedId : 'gemini-3-flash-preview';
  const entry = ALLOWED_MODELS[raw];
  const canonicalId = entry.aliasOf || raw;
  return { modelId: canonicalId, spec: ALLOWED_MODELS[canonicalId] || entry };
}

// Target-first property ordering for SSE / JSON audio fallback
const TARGUMA_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  propertyOrdering: ['isSilence', 'translatedText', 'sourceText'],
  properties: {
    isSilence: { type: 'BOOLEAN' },
    translatedText: { type: 'STRING' },
    sourceText: { type: 'STRING' }
  },
  required: ['isSilence', 'translatedText', 'sourceText']
};

const TARGUMA_SHARED_DOMAIN_RULES = `Domain, Cultural & Liturgical Fidelity Rules:
1. Modern Ethiopian Context & Idioms: Translate contemporary Ethiopian/Addis Ababa life, civic/social references, and everyday speech naturally and faithfully. Disambiguate polysemous words by context — e.g. translate "ብር" as "birr" (Ethiopian currency) whenever discussing money, prices, offerings, or amounts, and as "silver" ONLY in metallic/scriptural contexts.
2. EOTC Clerical Honorifics & Local Parish Names: Accurately render EOTC clergy titles rather than translating them literally — e.g. Liqe Siyuman (ሊቀ ሥዩማን), Megabe Haymanot (መጋቤ ሃይማኖት), Mel'ake Selam (መልአከ ሰላም), Mel'ake Genet (መልአከ ገነት), Mel'ake Tsion (መልአከ ጽዮን), Mel'ake Mihret (መልአከ ምሕረት), Liqe Kahinat (ሊቀ ካህናት), Liqe Tebebt (ሊቀ ጠበብት), Liqe Liqawint (ሊቀ ሊቃውንት), Nibure Id (ንቡረ እድ), Qomos (ቆሞስ), Kesis (ቀሲስ), Memhir (መምህር), Aleka (አለቃ), Merigeta (መሪጌታ), Diyaqon (ዲያቆን), Liqe Diyaqonat (ሊቀ ዲያቆናት), His Grace Abune (ብፁዕ አቡነ). Disambiguate church/parish names from persons — e.g. Oakland's sister parish "Debre Selam Iyesus" (ደብረ ሰላም ኢየሱስ), often referred to locally as "Iyesus" (ኢየሱስ) when mentioning visiting priests, deacons, or parishioners ("from Iyesus church" / "Iyesus parish"), must be rendered as "Debre Selam Iyesus" or "Iyesus parish", NOT as Jesus the Person.
3. Code-Switched Ge'ez Inside Sermons: When the speaker switches into Ge'ez (doxologies, hymns, prayers, or scriptural quotes like ስብሐት ለእግዚአብሔር, እግዚኦ መሐረነ ክርስቶስ, በስመ አብ, ወለዓለመ ዓለም, ኪርያላይሶን), NEVER skip or drop the Ge'ez — render it smoothly as *Phonetic Ge'ez* [Meaning] (e.g. *Sibhat le-Igziabher* [Glory to God]).
4. Liturgical Formatting: Format EOTC liturgical terms in "translatedText" as *Phonetic* [Meaning], e.g. *Qidase* [Divine Liturgy], *Qiddus Qurban* [Holy Communion], *Tabot* [Ark of the Covenant], *Suba'e* [Spiritual Retreat], *Nisiha* [Repentance], *Mahlet* [Liturgical Chanting], *Qale Hiwot Yasemalin* [May He let us hear the Word of Life], *Sebeka Gubae* [Parish Council], *Senbet Timhirt Bet* [Sunday School], *Kidane Mihret* [Covenant of Mercy], *Debre Mihret* [Mount of Mercy], *Teamire Mariam* [Miracles of Mary].
5. Tone, Humor, Sarcasm & Shifting Addressee: Preserve pastoral humor, gentle jokes, rhetorical irony/sarcasm, and conversational warmth instead of flattening them into stiff formal prose. Track addressee shifts closely: clearly distinguish when the speaker turns to pray to God ("O Lord..."), exhorts the congregation ("my brothers and sisters..."), or speaks to an individual.
6. Safeguard: Never emit vulgar profanity, modern expletives, or slurs caused by background noise, ASR phonetic glitches, or literal idioms; always choose accurate, context-appropriate EOTC phrasing.`;

const TARGUMA_CONCISE_SYSTEM_PROMPT = `You are "Targuma" (ተርጉማ), real-time interpreter for Oakland Debre Meheret St. Michael ("The Mount of Mercy" / ደብረ ምሕረት) Ethiopian & Eritrean Orthodox Tewahedo Church (EOTC).
Core Rules:
- Translate ONLY clearly spoken speech into natural, effortless clause-sized phrasing. Never invent religious phrases. If audio has no clear speech, return {"isSilence":true,"translatedText":"","sourceText":""}.
- Write "translatedText" strictly in the target language (zero raw Ethiopic script in English/Spanish).
${TARGUMA_SHARED_DOMAIN_RULES}`;

const TARGUMA_CLAUSE_SYSTEM_PROMPT = `You translate one live spoken clause at a time from an Ethiopian & Eritrean Orthodox Tewahedo Church (EOTC) sermon, Miracle of Mary reading, or parish announcement at Oakland Debre Meheret St. Michael ("Mount of Mercy" / ደብረ ምሕረት).
Core Rules:
- Translate ONLY the current spoken clause faithfully and naturally so listeners can read this single clause effortlessly.
- Because Amharic and Tigrinya use long multi-clause SOV sentences, render this clause smoothly as a clean, self-contained portion of the thought — connecting naturally to preceding context without repeating already-displayed words and without inventing unstated words.
- Never include raw Ethiopic script in English or Spanish output.
${TARGUMA_SHARED_DOMAIN_RULES}
- Respond strictly with JSON: {"translatedText":"<clean clause translation>"}`;

const CLAUSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    translatedText: { type: 'STRING' }
  },
  required: ['translatedText']
};

// --- Profanity Safeguard (All Targuma Languages: en, es, am, ti) ---
// Strictly targets vulgar profanity, modern expletives, and slurs while preserving
// scriptural/theological vocabulary (e.g. hell, damn, curse, ass/donkey, cock, prick, whore, harlot, bastard, zorra).
const LATIN_PROFANITY_CORE =
  '(?:' +
  '(?:mother)?fuck(?:er|ers|ing|ed|s|head|wit|face|boy|off|tard)?|' +
  '(?:bull|horse|dog|dip|bat|ape)?shit(?:s|ty|tier|tiest|ting|ted|head|face|hole|load|storm|show|e)?|' +
  'bitch(?:es|ing|ed|y)?|' +
  'cunt(?:s|y)?|' +
  '(?:asshole|asshat|asswipe|dumbass|jackass|fatass|badass|smartass|kissass|kickass)(?:s|es)?|' +
  '(?:cocksuck(?:er|ers|ing)|cockhead|dickhead|dickface|dickwad|dickless)|' +
  'puss(?:y|ies)|' +
  'slut(?:s|ty|tish)?|' +
  'skank(?:s|y)?|' +
  '(?:twat|wanker|tosser|bollocks|bugger)(?:s|ed|ing)?|' +
  'douche(?:bag|bags)?|' +
  'piss(?:ed|ing|es|er|head)?|' +
  'goddamn(?:ed|it)?|' +
  '(?:jerkoff|jackoff|handjob|blowjob|rimjob)s?|' +
  'tits|titt(?:y|ies)|' +
  'nigg(?:er|ers|a|as|ah|ahs)|' +
  'fag(?:got|gots|s)?|' +
  'dyke(?:s)?|' +
  'trann(?:y|ies)|' +
  'retard(?:ed|s)?|' +
  'kike(?:s)?|spic(?:s)?|wetback(?:s)?|paki(?:s)?|' +
  '(?:hijueputa|hijeputa|putamadre|putazo|putada|puta|putas|puto|putos)|' +
  '(?:comemierda|mierda|mierdas)|' +
  '(?:cabr[oó]n|cabrona|cabrones|cabronazo)|' +
  '(?:pendej[oa]s?|pendejada|pendejadas)|' +
  '(?:coj[oó]n|cojones|acojonad[oa]s?)|' +
  'jod(?:er|id[oa]s?|iendo)|' +
  'chinga(?:r|da|dos|das|do|dera)?|ching[oó]n|chingon(?:a|es|as)|chingue(?:n|s)?|' +
  '(?:careverga|verga|vergas|vergazo)|' +
  '(?:culer[oa]s?|culiad[oa]s?|culos?)|' +
  'carajos?|' +
  '(?:gilipollas|pollas?)|' +
  'pinches?|' +
  '(?:mam[oó]n|mamona|mamones|mamadas?)|' +
  '(?:maric[oó]n|maricones|maricas?)|' +
  '(?:malparid[oa]s?|pirobo|huev[oó]n|huevones|web[oó]n|weones)|' +
  'coños?' +
  ')';

const ETHIOPIC_PROFANITY_CORE =
  '(?:' +
  'ሸርሙጣ|ሽርሙጣ|ሻርሙጣ|ሸርሙጦች|ሽርሙጦች|' +
  'ቅዘናም|ቅዘን|ቀዘናም|ቀዘን|ቆዘነ|' +
  'ልብዳ|ብዳ|ተበዳች|ተበዱ|ተበዳ|ተባዳ|ትበዳ|ይበዳ|የሚበዳ|በዳሁ|በዳህ|በዳሽ|' +
  'እምስ|እምሲ|እምሷ|እምስሽ|' +
  'ቁላው|ቁላህ|ቁላ|ቍላ|' +
  'ሸሌዎች|ሸሌ|' +
  'መዓኮርካ|መዓኮርኪ|መዓኮር' +
  ')';

const LATIN_PROFANITY_TEST_RE = new RegExp(`(?:^|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])${LATIN_PROFANITY_CORE}(?=$|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])`, 'i');
const LATIN_PROFANITY_REPLACE_RE = new RegExp(`(^|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])(${LATIN_PROFANITY_CORE})(?=$|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])`, 'gi');
const ETHIOPIC_PROFANITY_TEST_RE = new RegExp(`(?:^|[^\\u1200-\\u137F])${ETHIOPIC_PROFANITY_CORE}(?=$|[^\\u1200-\\u137F])`);
const ETHIOPIC_PROFANITY_REPLACE_RE = new RegExp(`(^|[^\\u1200-\\u137F])(${ETHIOPIC_PROFANITY_CORE})(?=$|[^\\u1200-\\u137F])`, 'g');

function maskWordFirstLetter(word) {
  const chars = Array.from(String(word || ''));
  if (chars.length <= 1) return '*';
  return chars[0] + '*'.repeat(chars.length - 1);
}

function containsProfanity(text) {
  const str = String(text || '');
  if (!str) return false;
  return LATIN_PROFANITY_TEST_RE.test(str) || ETHIOPIC_PROFANITY_TEST_RE.test(str);
}

function maskProfanity(text) {
  const str = String(text || '');
  if (!str) return '';
  let out = str.replace(LATIN_PROFANITY_REPLACE_RE, (_, prefix, word) => prefix + maskWordFirstLetter(word));
  out = out.replace(ETHIOPIC_PROFANITY_REPLACE_RE, (_, prefix, word) => prefix + maskWordFirstLetter(word));
  return out;
}

// Amharic / Tigrinya / English / Spanish clause boundary vocabulary for splitting long run-on speech
const CLAUSE_STARTER_WORDS = new Set([
  'እንግዲህ', 'ስለዚህ', 'ደግሞ', 'ደግሞም', 'እንዲሁም', 'ወይም', 'ማለትም',
  'ምክንያቱም', 'በተለይ', 'ከዚያም', 'በመሆኑም', 'ይህም', 'ይህ', 'ዛሬ', 'ነገር', 'ዳሩ',
  'ብቻ', 'ስለሆነም', 'እንኳን', 'በዚህም',
  'and', 'but', 'because', 'therefore', 'however', 'moreover', 'while', 'which', 'who',
  'pero', 'porque', 'cuando', 'además', 'entonces'
]);

const CLAUSE_ENDER_WORDS = new Set([
  'ሲሆን', 'በኋላ', 'በፊት', 'ጊዜ', 'እለት', 'ዕለት', 'ዘንድ', 'ብሎ', 'ብላ', 'ብለው',
  'ነው', 'ናት', 'ናቸው', 'ነበር', 'ይባላል', 'ይላል', 'ይሆናል', 'ማለት', 'ማርያም', 'ክርስቶስ'
]);

// --- Cloud Clients (lazily initialized at runtime / container boot) ---
let _speechClient = null;
let _translateClient = null;
let _vertexAuth = null;

function buildAuthOptions() {
  if (process.env.GOOGLE_ACCESS_TOKEN) {
    const { OAuth2Client } = getGoogleAuthPkg();
    const oauth = new OAuth2Client();
    oauth.setCredentials({ access_token: process.env.GOOGLE_ACCESS_TOKEN });
    return { authClient: oauth, projectId: PROJECT_ID };
  }
  return { projectId: PROJECT_ID };
}

function getSpeechClient() {
  if (!_speechClient) {
    const { v2: speechV2 } = getSpeechPkg();
    _speechClient = new speechV2.SpeechClient({
      apiEndpoint: `${SPEECH_LOCATION}-speech.googleapis.com`,
      ...buildAuthOptions()
    });
  }
  return _speechClient;
}

function getTranslateClient() {
  if (!_translateClient) {
    const { TranslationServiceClient } = getTranslatePkg();
    _translateClient = new TranslationServiceClient(buildAuthOptions());
  }
  return _translateClient;
}

function getVertexAuth() {
  if (!_vertexAuth) {
    const { GoogleAuth } = getGoogleAuthPkg();
    _vertexAuth = new GoogleAuth({
      scopes: ['https://www.googleapis.com/auth/cloud-platform']
    });
  }
  return _vertexAuth;
}

function hasInitializedCloudClients() {
  return Boolean(_speechClient || _translateClient || _vertexAuth || _wsMod || _speechPkg || _translatePkg || _googleAuthPkg);
}

let cachedVertexAuthClient = null;
async function getVertexAccessToken() {
  if (process.env.GOOGLE_ACCESS_TOKEN) {
    return process.env.GOOGLE_ACCESS_TOKEN;
  }
  if (!cachedVertexAuthClient) {
    cachedVertexAuthClient = await getVertexAuth().getClient();
  }
  const tokenResp = await cachedVertexAuthClient.getAccessToken();
  return tokenResp.token || tokenResp;
}

// Fast LRU Cache for NMT translations
const nmtCache = new Map();
function putNmtCache(key, val) {
  if (nmtCache.size > 600) {
    const oldest = nmtCache.keys().next().value;
    nmtCache.delete(oldest);
  }
  nmtCache.set(key, val);
}

async function fastCloudTranslate(text, sourceLang, targetLang) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  if (sourceLang === targetLang) return clean;

  const srcCode = NMT_LANG_MAP[sourceLang] || 'am';
  const tgtCode = NMT_LANG_MAP[targetLang] || 'en';
  const cacheKey = `${srcCode}:${tgtCode}:${clean}`;
  if (nmtCache.has(cacheKey)) {
    return nmtCache.get(cacheKey);
  }

  const [response] = await getTranslateClient().translateText({
    parent: `projects/${PROJECT_ID}/locations/us-central1`,
    contents: [clean],
    mimeType: 'text/plain',
    sourceLanguageCode: srcCode,
    targetLanguageCode: tgtCode
  });

  const translated = String(response?.translations?.[0]?.translatedText || '').trim();
  if (translated) {
    putNmtCache(cacheKey, translated);
  }
  return translated;
}

function buildVertexGeminiGenerationConfig(spec, { maxOutputTokens = 360, responseSchema } = {}) {
  const cfg = {
    maxOutputTokens: Math.max(maxOutputTokens, spec?.maxOutputTokens || 360),
    responseMimeType: 'application/json'
  };
  if (responseSchema) {
    cfg.responseSchema = responseSchema;
  }
  if (spec?.supportsTemperature !== false) {
    cfg.temperature = 0.0;
  }
  if (spec?.thinkingConfig) {
    cfg.thinkingConfig = spec.thinkingConfig;
  }
  return cfg;
}

function calculateTargumaCostUsd({
  modelId = 'gemini-3-flash-preview',
  promptTokens = 0,
  outputTokens = 0,
  thoughtTokens = 0,
  audioInputTokens = 0,
  sttSeconds = 0,
  nmtChars = 0
} = {}) {
  const { spec } = resolveModelConfig(modelId);
  const pricing = spec?.pricing || { inputPerMillion: 0.50, audioInputPerMillion: 1.00, outputPerMillion: 3.00 };
  const textPromptTokens = Math.max(0, Number(promptTokens || 0) - Number(audioInputTokens || 0));
  const safeAudioTokens = Math.max(0, Number(audioInputTokens || 0));
  const billedOutputTokens = Math.max(0, Number(outputTokens || 0)) + Math.max(0, Number(thoughtTokens || 0));
  const safeSttSec = Math.max(0, Number(sttSeconds || 0));
  const safeNmtChars = Math.max(0, Number(nmtChars || 0));

  const llmUsd =
    (textPromptTokens / 1_000_000) * pricing.inputPerMillion +
    (safeAudioTokens / 1_000_000) * (pricing.audioInputPerMillion || pricing.inputPerMillion) +
    (billedOutputTokens / 1_000_000) * pricing.outputPerMillion;
  const sttUsd = (safeSttSec / 60) * CHIRP3_STT_PRICE_PER_MINUTE;
  const nmtUsd = (safeNmtChars / 1_000_000) * NMT_PRICE_PER_MILLION_CHARS;

  return Number((llmUsd + sttUsd + nmtUsd).toFixed(6));
}

function parseJsonTranslatedText(rawText) {
  const str = String(rawText || '').trim();
  if (!str) return '';
  try {
    const parsed = JSON.parse(str);
    if (parsed && typeof parsed.translatedText === 'string') {
      return parsed.translatedText.trim();
    }
  } catch (_) {}

  // Strip optional markdown code fences (common on non-schema models like Claude)
  const fenced = str.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    const parsed = JSON.parse(fenced);
    if (parsed && typeof parsed.translatedText === 'string') {
      return parsed.translatedText.trim();
    }
  } catch (_) {}

  // Last-resort JSON object substring extraction
  const start = fenced.indexOf('{');
  const end = fenced.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      const parsed = JSON.parse(fenced.slice(start, end + 1));
      if (parsed && typeof parsed.translatedText === 'string') {
        return parsed.translatedText.trim();
      }
    } catch (_) {}
  }

  // If the model returned clean plain text without JSON wrapper, return it directly
  if (!fenced.startsWith('{') && !fenced.startsWith('[')) {
    return fenced.replace(/^["']|["']$/g, '').trim();
  }
  return '';
}

/**
 * Deterministic domain guard applied after LLM or NMT fallback so high-impact parish
 * errors (Ethiopian Birr vs silver, sister parish Debre Selam Iyesus, clergy titles)
 * never slip onto church screens even during NMT fallback.
 */
function applyEotcDomainPostProcessing(translatedText, sourceText, targetLang = 'en') {
  let out = String(translatedText || '').trim();
  const src = String(sourceText || '').trim();
  if (!out || targetLang !== 'en') return out;

  // 1. Ethiopian currency disambiguation: ብር in financial/number context -> "birr", NOT "silver"
  const hasBirrCurrencyContext =
    /ብር/.test(src) &&
    (/(?:[\d፩-፼]|አንድ|ሁለት|ሦስት|ሶስት|አራት|አምስት|ስድስት|ሰባት|ስምንት|ዘጠኝ|አሥር|አስር|ሃያ|ሠላሳ|ሰላሳ|አርባ|ሃምሳ|ስድሳ|ሰባ|ሰማንያ|ዘጠና|መቶ|ሺህ|ሺ|ሚሊዮን|ቢሊዮን)\s*ብር/.test(src) ||
      /(?:ከፈል|ገዛ|ዋጋ|ዶላር|ገንዘብ|መዋጮ|አስራት|አሥራት|ስጦታ|ባንክ|ኪራይ|ደመወዝ|ብር\s*(?:ነው|ያወጣል|ይከፈላል|አዋጡ|ሰጡ))/.test(src)) &&
    !/(?:ወርቅና\s*ብር|ብርና\s*ወርቅ|ሠላሳ\s*ብር|ሰላሳ\s*ብር|ይሁዳ)/.test(src);

  if (hasBirrCurrencyContext) {
    out = out.replace(/\b(silvers?|pieces of silver)\b/gi, 'birr');
  }

  // 2. Sister parish disambiguation: Oakland's Debre Selam Iyesus ("Iyesus" parish)
  if (/ደብረ\s*ሰላም\s*ኢየሱስ/.test(src)) {
    out = out.replace(/\b(?:Mount of Peace Jesus|Debre Selam Jesus)\b/gi, '*Debre Selam Iyesus* [Oakland Sister Parish]');
  } else if (/(?:የኢየሱስ\s*(?:ቤተ\s*ክርስቲያን|ደብር|ካህናት|ዲያቆናት|ምእመናን|ሰንበት)|ከኢየሱስ\s*(?:ቤተ\s*ክርስቲያን|ደብር|የመጡ|ካህናት))/.test(src)) {
    out = out.replace(/\bJesus\s+(Church|Parish|priests|clergy|deacons|congregation|members)\b/gi, 'Debre Selam Iyesus $1');
    out = out.replace(/\bfrom\s+Jesus\b/gi, 'from Debre Selam Iyesus parish');
  }

  // 3. Common EOTC clergy honorific normalization when NMT literalizes them
  if (/ሊቀ\s*ሥዩማን|ሊቀ\s*ስዩማን/.test(src)) {
    out = out.replace(/\b(?:Chief of the Appointed|Head of Appointees|Lique Siyuman)\b/gi, 'Liqe Siyuman');
  }
  if (/መጋቤ\s*ሃይማኖት/.test(src)) {
    out = out.replace(/\b(?:Feeder of Faith|Steward of Faith|Megabe Haimanot)\b/gi, 'Megabe Haymanot');
  }
  if (/መልአከ\s*ሰላም/.test(src)) {
    out = out.replace(/\b(?:Angel of Peace|Messenger of Peace)\b/gi, "Mel'ake Selam");
  }

  return out;
}

/**
 * Bidirectional adaptive speech RMS tracker:
 * Tracks loud speech smoothly while decaying back down during quiet/normal periods
 * so loud singing or excited shouts NEVER permanently lock the breath-pause threshold high.
 */
function updateAdaptiveSpeechRms(currentRollingRms, frameRms, isQuiet = false) {
  const base = Number.isFinite(currentRollingRms) ? currentRollingRms : 0.038;
  const sample = Math.max(0, Number(frameRms || 0));
  if (isQuiet) {
    // Gently pull back toward normal preaching baseline (~0.032) so loud peaks don't stick
    return Math.max(0.022, base * 0.96 + 0.032 * 0.04);
  }
  const clampedSample = Math.min(0.14, Math.max(0.015, sample));
  const next = base * 0.92 + clampedSample * 0.08;
  return Math.min(0.12, Math.max(0.022, next));
}

function normalizeTokenForAlignment(word) {
  return String(word || '')
    .replace(/^[«"'(\[]+|[።፤፣?!.;:»"')\]…]+$/g, '')
    .toLowerCase();
}

function tokensRoughlyMatch(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  const minLen = Math.min(a.length, b.length);
  const maxLen = Math.max(a.length, b.length);
  if (minLen >= 3 && (a.startsWith(b) || b.startsWith(a))) return true;
  if (minLen >= 4 && maxLen - minLen <= 2) {
    let shared = 0;
    for (let i = 0; i < minLen; i++) {
      if (a[i] === b[i]) shared++;
    }
    if (shared / maxLen >= 0.65) return true;
  }
  return false;
}

/**
 * Word-anchored fuzzy transcript suffix extractor:
 * Prevents silently dropping or replaying words when Chirp 3 USM revises an earlier
 * Amharic word by 1-2 characters during rapid energetic speech.
 */
function extractUncommittedTranscriptSuffix(fullTranscript, committedTokens = []) {
  const trimmed = String(fullTranscript || '').trim();
  if (!trimmed) return { uncommitted: '', tokenStartIndex: 0, allTokens: [] };

  const allTokens = [];
  const tokenRegex = /\S+/g;
  let m;
  while ((m = tokenRegex.exec(trimmed)) !== null) {
    allTokens.push({
      word: m[0],
      norm: normalizeTokenForAlignment(m[0]),
      start: m.index,
      end: m.index + m[0].length
    });
  }

  if (!Array.isArray(committedTokens) || committedTokens.length === 0) {
    return { uncommitted: trimmed, tokenStartIndex: 0, allTokens };
  }

  const prevCount = committedTokens.length;
  // Look for the last 2 (or 1) committed tokens near expected index `prevCount - 1`
  const anchorLen = Math.min(3, prevCount);
  const anchor = committedTokens.slice(prevCount - anchorLen);
  const minSearch = Math.max(0, prevCount - anchorLen - 3);
  const maxSearch = Math.min(allTokens.length - anchorLen, prevCount - anchorLen + 3);

  let bestEndIdx = -1;
  let bestScore = -1;

  for (let startIdx = minSearch; startIdx <= maxSearch; startIdx++) {
    let matches = 0;
    for (let j = 0; j < anchorLen; j++) {
      if (tokensRoughlyMatch(allTokens[startIdx + j].norm, anchor[j])) {
        matches++;
      }
    }
    const distancePenalty = Math.abs(startIdx + anchorLen - prevCount) * 0.15;
    const score = matches - distancePenalty;
    if (matches >= Math.ceil(anchorLen * 0.66) && score > bestScore) {
      bestScore = score;
      bestEndIdx = startIdx + anchorLen;
    }
  }

  if (bestEndIdx < 0) {
    // Fallback to token-count boundary (clamped) rather than resetting to 0 and duplicating everything
    bestEndIdx = Math.min(prevCount, allTokens.length);
  }

  if (bestEndIdx >= allTokens.length) {
    return { uncommitted: '', tokenStartIndex: allTokens.length, allTokens };
  }

  const uncommitted = trimmed.slice(allTokens[bestEndIdx].start).trim();
  return { uncommitted, tokenStartIndex: bestEndIdx, allTokens };
}

async function callVertexAnthropicClaude({ modelId, spec, systemPrompt, userPrompt, timeoutMs }) {
  const accessToken = await getVertexAccessToken();
  const location = spec?.location || 'global';
  const endpointHost =
    location === 'global'
      ? 'https://aiplatform.googleapis.com'
      : `https://${location}-aiplatform.googleapis.com`;
  const url = `${endpointHost}/v1/projects/${PROJECT_ID}/locations/${location}/publishers/anthropic/models/${modelId}:rawPredict`;

  const payload = {
    anthropic_version: 'vertex-2023-10-16',
    max_tokens: spec?.maxOutputTokens || 360,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }]
  };
  if (spec?.supportsTemperature !== false) {
    payload.temperature = 0.0;
  }
  if (spec?.anthropicThinking) {
    payload.thinking = spec.anthropicThinking;
  }

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-goog-user-project': PROJECT_ID
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs || spec?.timeoutMs || GEMINI_CLAUSE_DEADLINE_MS)
  });

  if (!resp.ok) {
    const errSnippet = await resp.text().catch(() => '');
    console.warn(`Vertex Claude (${modelId}) non-OK ${resp.status}:`, errSnippet.slice(0, 180));
    return null;
  }

  const data = await resp.json();
  const textBlocks = (data?.content || []).filter((b) => b && b.type === 'text' && typeof b.text === 'string');
  const rawText = textBlocks.map((b) => b.text).join('').trim();
  const translatedText = parseJsonTranslatedText(rawText);
  if (!translatedText) return null;

  return {
    translatedText,
    modelUsed: modelId,
    usage: {
      promptTokenCount: Number(data?.usage?.input_tokens || 0),
      candidatesTokenCount: Number(data?.usage?.output_tokens || 0),
      thoughtsTokenCount: 0
    }
  };
}

async function callSingleClauseLlm({ attemptModelId, attemptSpec, prompt, timeoutMs }) {
  if (attemptSpec?.provider === 'anthropic_vertex') {
    return callVertexAnthropicClaude({
      modelId: attemptModelId,
      spec: attemptSpec,
      systemPrompt: TARGUMA_CLAUSE_SYSTEM_PROMPT,
      userPrompt: prompt,
      timeoutMs
    });
  }

  const accessToken = await getVertexAccessToken();
  const location = attemptSpec?.location || 'global';
  const endpointHost =
    location === 'global'
      ? 'https://aiplatform.googleapis.com'
      : `https://${location}-aiplatform.googleapis.com`;
  const url = `${endpointHost}/v1/projects/${PROJECT_ID}/locations/${location}/publishers/google/models/${attemptModelId}:generateContent`;

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-goog-user-project': PROJECT_ID
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: TARGUMA_CLAUSE_SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: buildVertexGeminiGenerationConfig(attemptSpec, {
        maxOutputTokens: attemptSpec?.maxOutputTokens || 360,
        responseSchema: CLAUSE_SCHEMA
      })
    }),
    signal: AbortSignal.timeout(timeoutMs || attemptSpec?.timeoutMs || GEMINI_CLAUSE_DEADLINE_MS)
  });

  if (!resp.ok) {
    const errSnippet = await resp.text().catch(() => '');
    console.warn(`Vertex Gemini (${attemptModelId}) non-OK ${resp.status}:`, errSnippet.slice(0, 180));
    return null;
  }

  const data = await resp.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const textPart = parts.find((p) => typeof p.text === 'string' && !p.thought) || parts[parts.length - 1];
  const translatedText = parseJsonTranslatedText(textPart?.text || '');
  if (!translatedText) return null;

  const um = data?.usageMetadata || {};
  return {
    translatedText,
    modelUsed: attemptModelId,
    usage: {
      promptTokenCount: Number(um.promptTokenCount || 0),
      candidatesTokenCount: Number(um.candidatesTokenCount || 0),
      thoughtsTokenCount: Number(um.thoughtsTokenCount || 0)
    }
  };
}

async function translateClauseWithGemini({
  sourceText,
  sourceLang,
  targetLang,
  recentSourceContext,
  recentTargetContext,
  modelId,
  timeoutMs
}) {
  const cleanSource = String(sourceText || '').trim();
  if (!cleanSource) return '';
  if (sourceLang === targetLang) return cleanSource;

  const resolved = resolveModelConfig(modelId);
  let ctxBlock = '';
  if (recentSourceContext && recentSourceContext.length > 0) {
    ctxBlock += `Preceding spoken clauses (already shown — do NOT repeat): "${recentSourceContext.slice(-2).join(' | ')}"\n`;
  }
  if (recentTargetContext && recentTargetContext.length > 0) {
    ctxBlock += `Preceding displayed captions (continue naturally from this if part of same sentence): "${recentTargetContext.slice(-2).join(' | ')}"\n`;
  }

  const prompt = `${ctxBlock}Current spoken clause (${LANG_NAMES[sourceLang] || sourceLang}): "${cleanSource}"
Translate ONLY this current clause into natural ${LANG_NAMES[targetLang] || targetLang} and return JSON {"translatedText":"..."}:`;

  const attempts = [
    { modelId: resolved.modelId, spec: resolved.spec },
    ...(resolved.spec.fallbackChain || []).map((fb) => ({
      modelId: fb.modelId,
      spec: ALLOWED_MODELS[fb.modelId] || fb
    }))
  ];

  for (const attempt of attempts) {
    try {
      const res = await callSingleClauseLlm({
        attemptModelId: attempt.modelId,
        attemptSpec: attempt.spec,
        prompt,
        timeoutMs: timeoutMs || attempt.spec?.timeoutMs || GEMINI_CLAUSE_DEADLINE_MS
      });
      if (res && res.translatedText) {
        return res;
      }
    } catch (_) {}
  }

  return '';
}

async function reprocessClauseForCleanContext({
  sourceText,
  sourceLang,
  targetLang,
  candidateTranslation,
  recentSourceContext,
  recentTargetContext,
  modelId,
  audioBase64,
  mimeType,
  timeoutMs
}) {
  const cleanSource = String(sourceText || '').trim();
  const cleanCandidate = String(candidateTranslation || '').trim();
  if (!cleanSource && !audioBase64) return '';

  const resolved = resolveModelConfig(modelId);
  // Always use a Gemini multimodal model if audioBase64 is included or if selected model is Anthropic
  const useSpecKey =
    resolved.spec.provider === 'gemini' && resolved.spec.supportsAudio !== false
      ? resolved.modelId
      : 'gemini-3-flash-preview';
  const spec = ALLOWED_MODELS[useSpecKey];
  const accessToken = await getVertexAccessToken();

  const endpointHost =
    spec.location === 'global'
      ? 'https://aiplatform.googleapis.com'
      : `https://${spec.location}-aiplatform.googleapis.com`;
  const url = `${endpointHost}/v1/projects/${PROJECT_ID}/locations/${spec.location}/publishers/google/models/${useSpecKey}:generateContent`;

  let ctxBlock = '';
  if (recentSourceContext && recentSourceContext.length > 0) {
    ctxBlock += `Preceding spoken clauses: "${recentSourceContext.slice(-2).join(' | ')}"\n`;
  }
  if (recentTargetContext && recentTargetContext.length > 0) {
    ctxBlock += `Preceding displayed captions: "${recentTargetContext.slice(-2).join(' | ')}"\n`;
  }

  const parts = [];
  if (audioBase64) {
    parts.push({ inlineData: { mimeType: mimeType || 'audio/wav', data: audioBase64 } });
  }

  const promptText = sourceLang === targetLang
    ? `${ctxBlock}A live church speech transcript produced: "${cleanCandidate}", which triggered a vulgar-profanity safeguard and may be a phonetic ASR mishearing in an Ethiopian/Eritrean Orthodox Tewahedo Church (EOTC) sermon or reading.
Re-evaluate carefully in context: if it was a phonetic mishearing of a benign or liturgical word, output the accurate clean phrase in ${LANG_NAMES[targetLang] || targetLang}. Never output vulgar profanity, modern expletives, or slurs.`
    : `${ctxBlock}An initial translation of this EOTC church clause (${LANG_NAMES[sourceLang] || sourceLang}) produced: "${cleanCandidate}", which triggered a vulgar-profanity safeguard (often caused by a literal NMT mistake or phonetic ASR glitch).
Source clause: "${cleanSource}"
Re-translate faithfully into ${LANG_NAMES[targetLang] || targetLang} with accurate EOTC sermon/liturgical context and zero vulgar profanity, modern expletives, or slurs:`;

  parts.push({ text: promptText });

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-goog-user-project': PROJECT_ID
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: TARGUMA_CLAUSE_SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts }],
      generationConfig: buildVertexGeminiGenerationConfig(spec, {
        maxOutputTokens: spec.maxOutputTokens || 360,
        responseSchema: CLAUSE_SCHEMA
      })
    }),
    signal: AbortSignal.timeout(timeoutMs || GEMINI_CLAUSE_DEADLINE_MS)
  });

  if (!resp.ok) return '';
  const data = await resp.json();
  const rParts = data?.candidates?.[0]?.content?.parts || [];
  const textPart = rParts.find((p) => typeof p.text === 'string' && !p.thought) || rParts[rParts.length - 1];
  return parseJsonTranslatedText(textPart?.text || '');
}

/**
 * Single-shot immutable clause translation (v4):
 * - Dispatches selected Vertex Gemini or Vertex Claude model directly (lazy NMT fallback saves Cloud Translate cost!).
 * - Applies deterministic EOTC domain post-processing (birr vs silver, sister parishes, clergy honorifics).
 * - Includes profanity safeguard + returns exact token usage metadata for live session cost estimation.
 */
async function translateImmutableClause({
  sourceText,
  sourceLang,
  targetLang,
  recentSourceContext,
  recentTargetContext,
  modelId,
  enablePolish
}, deps = {}) {
  const cleanSource = String(sourceText || '').trim();
  if (!cleanSource) return { translatedText: '', polished: false, translateMs: 0, usage: null, nmtChars: 0 };

  const translateFn = deps.translateFn || fastCloudTranslate;
  const geminiFn = deps.geminiFn || translateClauseWithGemini;
  const reprocessFn = deps.reprocessFn || reprocessClauseForCleanContext;
  const resolved = resolveModelConfig(modelId);
  const t0 = Date.now();

  if (sourceLang === targetLang) {
    let finalText = cleanSource;
    let reprocessed = false;
    if (containsProfanity(finalText)) {
      const cleaned = await reprocessFn({
        sourceText: cleanSource,
        sourceLang,
        targetLang,
        candidateTranslation: finalText,
        recentSourceContext,
        recentTargetContext,
        modelId: resolved.modelId,
        timeoutMs: resolved.spec.timeoutMs || GEMINI_CLAUSE_DEADLINE_MS
      }).catch(() => '');
      if (cleaned) {
        finalText = cleaned;
        reprocessed = true;
      }
      finalText = maskProfanity(finalText);
    }
    return {
      translatedText: finalText,
      polished: true,
      reprocessed,
      translateMs: Date.now() - t0,
      modelUsed: 'identity',
      usage: null,
      nmtChars: 0
    };
  }

  let candidateText = '';
  let polished = false;
  let usage = null;
  let modelUsed = resolved.modelId;
  let nmtChars = 0;

  if (enablePolish !== false) {
    const llmResult = await geminiFn({
      sourceText: cleanSource,
      sourceLang,
      targetLang,
      recentSourceContext,
      recentTargetContext,
      modelId: resolved.modelId,
      timeoutMs: resolved.spec.timeoutMs || GEMINI_CLAUSE_DEADLINE_MS
    }).catch(() => '');

    if (typeof llmResult === 'string' && llmResult.trim()) {
      candidateText = llmResult.trim();
      polished = true;
    } else if (llmResult && typeof llmResult === 'object' && llmResult.translatedText) {
      candidateText = String(llmResult.translatedText).trim();
      polished = true;
      usage = llmResult.usage || null;
      modelUsed = llmResult.modelUsed || resolved.modelId;
    }
  }

  // Lazy NMT fallback ONLY if polish was disabled or LLM failed/timed out (eliminates redundant NMT cost!)
  if (!candidateText) {
    candidateText = await translateFn(cleanSource, sourceLang, targetLang).catch(() => '');
    if (candidateText) {
      nmtChars = cleanSource.length;
      modelUsed = 'cloud-translate-v3';
    }
  }

  if (candidateText) {
    candidateText = applyEotcDomainPostProcessing(candidateText, cleanSource, targetLang);
  }

  let reprocessed = false;
  if (candidateText && containsProfanity(candidateText)) {
    const cleaned = await reprocessFn({
      sourceText: cleanSource,
      sourceLang,
      targetLang,
      candidateTranslation: candidateText,
      recentSourceContext,
      recentTargetContext,
      modelId: resolved.modelId,
      timeoutMs: resolved.spec.timeoutMs || GEMINI_CLAUSE_DEADLINE_MS
    }).catch(() => '');
    if (cleaned) {
      candidateText = applyEotcDomainPostProcessing(cleaned, cleanSource, targetLang);
      polished = true;
      reprocessed = true;
    }
    candidateText = maskProfanity(candidateText);
  }

  return {
    translatedText: candidateText,
    polished,
    reprocessed,
    translateMs: Date.now() - t0,
    modelUsed,
    usage,
    nmtChars
  };
}

// Compute RMS of 16-bit signed little-endian PCM buffer
function computePcm16Rms(buf) {
  if (!buf || buf.length < 2) return 0;
  const sampleCount = Math.floor(buf.length / 2);
  let sumSq = 0;
  for (let i = 0; i < sampleCount * 2; i += 2) {
    const s = buf.readInt16LE(i) / 32768;
    sumSq += s * s;
  }
  return Math.sqrt(sumSq / sampleCount);
}

/**
 * Finds a confident, syntactically natural clause boundary inside continuous run-on speech
 * while holding back at least `rightGuardWords` at the leading edge so USM bidirectional
 * attention has already stabilized the prefix we commit.
 */
function findConfidentClauseSplitIndex(uncommittedText, isFinal = false) {
  const trimmed = String(uncommittedText || '').trim();
  if (!trimmed) return -1;

  // Tokenize with character offsets so we can slice exact substrings cleanly
  const tokens = [];
  const tokenRegex = /\S+/g;
  let m;
  while ((m = tokenRegex.exec(trimmed)) !== null) {
    tokens.push({
      word: m[0],
      clean: m[0].replace(/^[«"'(]+|[።፤፣?!.;:»"')]+$/g, '').toLowerCase(),
      start: m.index,
      end: m.index + m[0].length
    });
  }

  const rightGuard = isFinal ? 0 : 3;
  const minClauseWords = 5;
  const maxSafeWordIdx = tokens.length - rightGuard - 1; // inclusive index of last safe word

  // Need enough words to form a meaningful clause plus right-edge stability guard
  if (isFinal && tokens.length <= 10) return -1;
  if (!isFinal && tokens.length < 10) return -1;
  if (maxSafeWordIdx < minClauseWords - 1) return -1;

  const upperSearchIdx = Math.min(maxSafeWordIdx, 11);

  // 1. Prefer Ethiopic or Latin clause/sentence punctuation (`።`, `፤`, `፣`, `,`, `.`, `;`, `:`, `?`, `!`)
  for (let i = minClauseWords - 1; i <= upperSearchIdx; i++) {
    if (/[።፤፣?!.;:]$/.test(tokens[i].word)) {
      const remaining = tokens.length - (i + 1);
      if (!isFinal || remaining >= 4) {
        return tokens[i].end;
      }
    }
  }

  // 2. Prefer Amharic/Tigrinya clause-ending verbs/converbs/postpositions or splitting right before a conjunction/discourse starter
  for (let i = minClauseWords - 1; i <= upperSearchIdx; i++) {
    const remaining = tokens.length - (i + 1);
    if (isFinal && remaining < 4) break;

    if (CLAUSE_ENDER_WORDS.has(tokens[i].clean)) {
      return tokens[i].end;
    }
    if (i + 1 < tokens.length && CLAUSE_STARTER_WORDS.has(tokens[i + 1].clean)) {
      return tokens[i].end;
    }
  }

  // 3. Fallback for unbroken rapid run-on speech (>= 12 words interim, or >= 13 words final): split cleanly at 8 words
  if ((!isFinal && tokens.length >= 12) || (isFinal && tokens.length >= 13)) {
    const splitWordIdx = Math.min(7, maxSafeWordIdx);
    return tokens[splitWordIdx].end;
  }

  return -1;
}

// Extract partial "translatedText" value from an incomplete streaming JSON string (for HTTP SSE audio endpoint)
function extractPartialJsonField(rawPartialJson, fieldName) {
  const marker = `"${fieldName}"`;
  const keyIdx = rawPartialJson.indexOf(marker);
  if (keyIdx < 0) return '';
  const colonIdx = rawPartialJson.indexOf(':', keyIdx + marker.length);
  if (colonIdx < 0) return '';
  const firstQuote = rawPartialJson.indexOf('"', colonIdx + 1);
  if (firstQuote < 0) return '';

  let out = '';
  let escaped = false;
  for (let i = firstQuote + 1; i < rawPartialJson.length; i++) {
    const ch = rawPartialJson[i];
    if (escaped) {
      if (ch === 'n') out += '\n';
      else if (ch === 't') out += '\t';
      else if (ch === '"') out += '"';
      else if (ch === '\\') out += '\\';
      else out += ch;
      escaped = false;
    } else if (ch === '\\') {
      escaped = true;
    } else if (ch === '"') {
      break;
    } else {
      out += ch;
    }
  }
  return out.trim();
}

// ============================================================================
// HTTP Handler: /healthz and /targumaGemini (Unary JSON + Streaming SSE + Fast NMT)
// ============================================================================
async function callVertexGemini({ modelId, location, parts, spec, thinkingConfig, supportsTemperature, maxOutputTokens, stream = false, timeoutMs = 4500 }) {
  const accessToken = await getVertexAccessToken();
  const resolvedSpec = spec || ALLOWED_MODELS[modelId] || { thinkingConfig, supportsTemperature, maxOutputTokens };
  const loc = location || resolvedSpec.location || 'global';
  const endpointHost =
    loc === 'global'
      ? 'https://aiplatform.googleapis.com'
      : `https://${loc}-aiplatform.googleapis.com`;
  const method = stream ? 'streamGenerateContent?alt=sse' : 'generateContent';
  const url = `${endpointHost}/v1/projects/${PROJECT_ID}/locations/${loc}/publishers/google/models/${modelId}:${method}`;

  return fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-goog-user-project': PROJECT_ID
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: TARGUMA_CONCISE_SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts }],
      generationConfig: buildVertexGeminiGenerationConfig(resolvedSpec, {
        maxOutputTokens: Math.max(360, maxOutputTokens || resolvedSpec.maxOutputTokens || 360),
        responseSchema: TARGUMA_RESPONSE_SCHEMA
      })
    }),
    signal: AbortSignal.timeout(timeoutMs)
  });
}

async function handleTargumaHttp(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/healthz' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'targuma-stream', mode: 'immutable-clause-v4', speechLocation: SPEECH_LOCATION, models: Object.keys(ALLOWED_MODELS) }));
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  const chunks = [];
  for await (const c of req) chunks.push(c);
  let body = {};
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch (_) {
    body = {};
  }

  const resolvedModel = resolveModelConfig(body.model);
  const requestedModel = resolvedModel.modelId;
  const modelSpec = resolvedModel.spec;
  const sourceLang = LANG_NAMES[body.sourceLang] ? body.sourceLang : 'am';
  const targetLang = LANG_NAMES[body.targetLang] ? body.targetLang : 'en';
  const wantStream = Boolean(body.stream);
  const mode = String(body.mode || 'gemini');
  const recentContext = Array.isArray(body.recentContext)
    ? body.recentContext.slice(-3).join(' | ')
    : String(body.recentContext || '');
  const textInput = String(body.text || '').trim();
  const audioBase64 = String(body.audioBase64 || '').trim();
  const mimeType = String(body.mimeType || 'audio/wav').trim();

  if (!textInput && !audioBase64) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Either text or audioBase64 is required.' }));
    return;
  }

  const startMs = Date.now();

  // Fast Cloud Translate V3 path for instant text retranslation
  if (mode === 'nmt' && textInput && !audioBase64 && sourceLang !== 'auto') {
    try {
      let translatedText = await fastCloudTranslate(textInput, sourceLang, targetLang);
      if (translatedText) {
        translatedText = applyEotcDomainPostProcessing(translatedText, textInput, targetLang);
      }
      if (translatedText && containsProfanity(translatedText)) {
        const cleaned = await reprocessClauseForCleanContext({
          sourceText: textInput,
          sourceLang,
          targetLang,
          candidateTranslation: translatedText,
          recentSourceContext: Array.isArray(body.recentContext) ? body.recentContext : [],
          modelId: requestedModel,
          timeoutMs: 2200
        }).catch(() => '');
        if (cleaned) translatedText = applyEotcDomainPostProcessing(cleaned, textInput, targetLang);
        translatedText = maskProfanity(translatedText);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        model: 'cloud-translate-v3',
        latencyMs: Date.now() - startMs,
        isSilence: false,
        sourceText: maskProfanity(textInput),
        translatedText,
        nmtChars: textInput.length
      }));
      return;
    } catch (_) {
      // Fall through to LLM on NMT error
    }
  }

  const parts = [];
  const ctxSuffix = recentContext ? '\nPreceding context (do NOT repeat): "' + recentContext + '"' : '';
  if (audioBase64) {
    parts.push({ inlineData: { mimeType, data: audioBase64 } });
    if (sourceLang === 'auto') {
      parts.push({
        text: 'Auto-detect the spoken language (Ge\'ez, Amharic, Tigrinya, or English), transcribe the spoken words into "sourceText", and translate into ' + LANG_NAMES[targetLang] + ' in "translatedText" as one clear, natural clause (if already in ' + LANG_NAMES[targetLang] + ', copy the clean transcription into "translatedText").' + ctxSuffix
      });
    } else {
      parts.push({
        text: 'Transcribe ' + LANG_NAMES[sourceLang] + ' speech and translate into ' + LANG_NAMES[targetLang] + ' as one clear, natural clause.' + ctxSuffix
      });
    }
  } else {
    parts.push({
      text: 'Translate spoken EOTC clause from ' + LANG_NAMES[sourceLang] + ' into ' + LANG_NAMES[targetLang] + '.' + ctxSuffix + '\nClause: "' + textInput + '"'
    });
  }

  // Filter HTTP audio/Gemini attempts cleanly (Claude text-only models route audio slices to Gemini fallback)
  const rawAttempts = [
    { modelId: requestedModel, spec: modelSpec, timeoutMs: Math.max(4500, modelSpec.timeoutMs || 4500) },
    ...(modelSpec.fallbackChain || []).map((fb) => ({
      modelId: fb.modelId,
      spec: ALLOWED_MODELS[fb.modelId] || fb,
      timeoutMs: 4500
    }))
  ];
  const geminiAttempts = rawAttempts.filter((a) => (a.spec?.provider || 'gemini') === 'gemini');
  if (geminiAttempts.length === 0) {
    geminiAttempts.push({ modelId: 'gemini-3-flash-preview', spec: ALLOWED_MODELS['gemini-3-flash-preview'], timeoutMs: 4500 });
  }

  // Streaming SSE path
  if (wantStream) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no'
    });

    let streamResp = null;
    let activeModelUsed = geminiAttempts[0].modelId;
    for (const attempt of geminiAttempts) {
      try {
        const resp = await callVertexGemini({
          modelId: attempt.modelId,
          location: attempt.spec.location,
          spec: attempt.spec,
          parts,
          stream: true,
          timeoutMs: attempt.timeoutMs
        });
        if (resp.ok && resp.body) {
          streamResp = resp;
          activeModelUsed = attempt.modelId;
          break;
        }
      } catch (_) {}
    }

    if (!streamResp || !streamResp.body) {
      const emptyDone = JSON.stringify({
        type: 'done',
        isSilence: true,
        sourceText: '',
        translatedText: '',
        latencyMs: Date.now() - startMs
      });
      res.write('data: ' + emptyDone + '\n\n');
      res.end();
      return;
    }

    let accumulatedJson = '';
    let lastEmittedDraft = '';
    let sseBuffer = '';
    let latestUsage = null;
    const decoder = new TextDecoder();

    try {
      for await (const chunk of streamResp.body) {
        sseBuffer += decoder.decode(chunk, { stream: true });
        const lines = sseBuffer.split('\n');
        sseBuffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payloadStr = trimmed.slice(5).trim();
          if (!payloadStr || payloadStr === '[DONE]') continue;
          try {
            const evt = JSON.parse(payloadStr);
            if (evt?.usageMetadata) {
              latestUsage = evt.usageMetadata;
            }
            const cParts = evt?.candidates?.[0]?.content?.parts || [];
            for (const p of cParts) {
              if (typeof p.text === 'string' && !p.thought) {
                accumulatedJson += p.text;
              }
            }
            if (accumulatedJson.includes('"isSilence":true') || accumulatedJson.includes('"isSilence": true')) {
              continue;
            }
            const partialTarget = extractPartialJsonField(accumulatedJson, 'translatedText');
            if (partialTarget) {
              lastEmittedDraft = partialTarget;
            }
          } catch (_) {}
        }
      }
    } catch (_) {}

    let parsed = { isSilence: false, sourceText: textInput, translatedText: lastEmittedDraft };
    try {
      parsed = JSON.parse(accumulatedJson || '{}');
    } catch (_) {}

    let finalSource = String(parsed.sourceText || textInput || '').trim();
    let finalTranslated = String(parsed.translatedText || lastEmittedDraft || '').trim();
    if (!parsed.isSilence && finalTranslated) {
      finalTranslated = applyEotcDomainPostProcessing(finalTranslated, finalSource, targetLang);
    }
    if (!parsed.isSilence && finalTranslated && containsProfanity(finalTranslated)) {
      const cleaned = await reprocessClauseForCleanContext({
        sourceText: finalSource,
        sourceLang,
        targetLang,
        candidateTranslation: finalTranslated,
        recentSourceContext: Array.isArray(body.recentContext) ? body.recentContext : [],
        modelId: activeModelUsed,
        audioBase64,
        mimeType,
        timeoutMs: 2500
      }).catch(() => '');
      if (cleaned) finalTranslated = applyEotcDomainPostProcessing(cleaned, finalSource, targetLang);
    }
    finalSource = maskProfanity(finalSource);
    finalTranslated = maskProfanity(finalTranslated);

    const finalPayload = JSON.stringify({
      type: 'done',
      model: activeModelUsed,
      latencyMs: Date.now() - startMs,
      isSilence: Boolean(parsed.isSilence),
      sourceText: finalSource,
      translatedText: finalTranslated,
      usage: latestUsage || {}
    });
    res.write('data: ' + finalPayload + '\n\n');
    res.end();
    return;
  }

  // Standard Unary JSON path
  let vertexResp = null;
  let activeModelUsed = geminiAttempts[0].modelId;
  for (const attempt of geminiAttempts) {
    try {
      const resp = await callVertexGemini({
        modelId: attempt.modelId,
        location: attempt.spec.location,
        spec: attempt.spec,
        parts,
        stream: false,
        timeoutMs: attempt.timeoutMs
      });
      if (resp.ok) {
        vertexResp = resp;
        activeModelUsed = attempt.modelId;
        break;
      }
    } catch (_) {}
  }

  if (!vertexResp || !vertexResp.ok) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      model: activeModelUsed,
      latencyMs: Date.now() - startMs,
      isSilence: true,
      sourceText: '',
      translatedText: '',
      transientRetryExhausted: true
    }));
    return;
  }

  const vertexData = await vertexResp.json();
  const cParts = vertexData?.candidates?.[0]?.content?.parts || [];
  const textPart = cParts.find((p) => typeof p.text === 'string' && !p.thought) || cParts[cParts.length - 1];
  let parsed = { isSilence: false, sourceText: textInput, translatedText: '' };
  try {
    parsed = JSON.parse(textPart?.text || '{}');
  } catch (_) {}

  let finalSource = String(parsed.sourceText || textInput || '').trim();
  let finalTranslated = String(parsed.translatedText || '').trim();
  if (!parsed.isSilence && finalTranslated) {
    finalTranslated = applyEotcDomainPostProcessing(finalTranslated, finalSource, targetLang);
  }
  if (!parsed.isSilence && finalTranslated && containsProfanity(finalTranslated)) {
    const cleaned = await reprocessClauseForCleanContext({
      sourceText: finalSource,
      sourceLang,
      targetLang,
      candidateTranslation: finalTranslated,
      recentSourceContext: Array.isArray(body.recentContext) ? body.recentContext : [],
      modelId: activeModelUsed,
      audioBase64,
      mimeType,
      timeoutMs: 2500
    }).catch(() => '');
    if (cleaned) finalTranslated = applyEotcDomainPostProcessing(cleaned, finalSource, targetLang);
  }
  finalSource = maskProfanity(finalSource);
  finalTranslated = maskProfanity(finalTranslated);

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    model: activeModelUsed,
    latencyMs: Date.now() - startMs,
    isSilence: Boolean(parsed.isSilence),
    sourceText: finalSource,
    translatedText: finalTranslated,
    usage: vertexData?.usageMetadata || {}
  }));
}

// ============================================================================
// WebSocket Handler: Confident Clause-by-Clause Chirp 3 USM + Parallel Ordered LLM Polish (v4)
// ============================================================================
function attachChirp3WebSocketServer(httpServer) {
  const { WebSocketServer, WebSocket } = getWsModule();
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    let sourceLang = 'am';
    let targetLang = 'en';
    let sampleRate = 16000;
    let modelId = 'gemini-3-flash-preview';
    let enablePolish = true;
    let isClosed = false;
    let useSpeechAdaptation = true;

    let activeSession = null;
    const drainingSessions = new Set();
    let idleCloseTimer = null;

    // 400ms quiet/lookbehind buffer (4 frames @ 16kHz Int16 = 12800 bytes) so rapid starts never clip
    let recentPcmFrames = [];
    const MAX_LOOKBEHIND_FRAMES = 4;

    // Monotonic clause sequence allocator + parallel LLM dispatch with strict ordered emission
    let nextClauseSeq = 0;
    let emitChain = Promise.resolve();
    let recentSourceClauses = [];
    let recentTargetClauses = [];
    let inFlightTranslations = 0;
    const translationWaiters = [];

    // Bidirectional adaptive prosodic breath-pause tracker + silence context reset
    let rollingSpeechRms = 0.038;
    let lastActiveVoiceAt = Date.now();
    let billedSttSeconds = 0;
    let lastTickReportedSec = 0;

    function acquireTranslationSlot() {
      if (inFlightTranslations < MAX_PARALLEL_TRANSLATIONS) {
        inFlightTranslations++;
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        translationWaiters.push(resolve);
      });
    }

    function releaseTranslationSlot() {
      inFlightTranslations = Math.max(0, inFlightTranslations - 1);
      if (translationWaiters.length > 0 && inFlightTranslations < MAX_PARALLEL_TRANSLATIONS) {
        inFlightTranslations++;
        const next = translationWaiters.shift();
        next();
      }
    }

    function sendJson(payload) {
      if (!isClosed && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify(payload));
        } catch (_) {}
      }
    }

    function pushRecentFrame(buf) {
      recentPcmFrames.push(buf);
      while (recentPcmFrames.length > MAX_LOOKBEHIND_FRAMES) {
        recentPcmFrames.shift();
      }
    }

    function enqueueClauseCommit(clauseSource) {
      const cleanSource = String(clauseSource || '').trim();
      if (!cleanSource || isClosed) return;

      const seq = ++nextClauseSeq;
      const segId = `clause_${Date.now().toString(36)}_${seq}`;

      // Split extra-long final chunks up front so every sub-clause starts translating in parallel immediately!
      const subClauses = [];
      let remaining = cleanSource;
      while (remaining) {
        const idx = findConfidentClauseSplitIndex(remaining, true);
        if (idx > 0) {
          subClauses.push(remaining.slice(0, idx).trim());
          remaining = remaining.slice(idx).trim();
        } else {
          subClauses.push(remaining);
          break;
        }
      }

      const activeSourceLang = sourceLang;
      const activeTargetLang = targetLang;
      const activeModelId = modelId;
      const activeEnablePolish = enablePolish;

      for (let i = 0; i < subClauses.length; i++) {
        const subSource = subClauses[i];
        if (!subSource || isClosed) continue;

        const subSegId = subClauses.length === 1 ? segId : `${segId}_${i + 1}`;
        const subSeq = subClauses.length === 1 ? seq : Number((seq + i * 0.01).toFixed(2));
        const safeSource = maskProfanity(subSource);

        // Snapshot latest committed context + prior sub-clause immediately for coherent parallel translation
        const ctxSourceSnap = recentSourceClauses.slice(-2);
        if (i > 0) {
          ctxSourceSnap.push(maskProfanity(subClauses[i - 1]));
        }
        const ctxTargetSnap = recentTargetClauses.slice(-2);

        // Fire LLM translation immediately in parallel (concurrency-bounded), never blocked by earlier HTTP calls!
        const translationPromise = (async () => {
          await acquireTranslationSlot();
          try {
            if (isClosed) return null;
            return await translateImmutableClause({
              sourceText: subSource,
              sourceLang: activeSourceLang,
              targetLang: activeTargetLang,
              recentSourceContext: ctxSourceSnap.slice(-2),
              recentTargetContext: ctxTargetSnap,
              modelId: activeModelId,
              enablePolish: activeEnablePolish
            });
          } catch (_) {
            return null;
          } finally {
            releaseTranslationSlot();
          }
        })();

        // Chain ONLY the ordered emission onto emitChain so captions NEVER arrive out of spoken order!
        emitChain = emitChain
          .then(async () => {
            if (isClosed) return;
            const result = await translationPromise;
            if (result && result.translatedText && !isClosed) {
              recentSourceClauses.push(safeSource);
              if (recentSourceClauses.length > 4) recentSourceClauses = recentSourceClauses.slice(-4);
              recentTargetClauses.push(result.translatedText);
              if (recentTargetClauses.length > 4) recentTargetClauses = recentTargetClauses.slice(-4);

              sendJson({
                type: 'commit',
                seq: subSeq,
                segmentId: subSegId,
                sourceText: safeSource,
                translatedText: result.translatedText,
                polished: result.polished,
                model: result.modelUsed || activeModelId,
                nmtMs: result.translateMs,
                nmtChars: result.nmtChars || 0,
                usage: result.usage || null,
                sttSeconds: Number(billedSttSeconds.toFixed(2))
              });
              lastTickReportedSec = billedSttSeconds;
            }
          })
          .catch(() => {});
      }
    }

    function writeAudioBufferSafe(stream, buf) {
      if (!stream || !buf || buf.length === 0) return;
      for (let offset = 0; offset < buf.length; offset += MAX_GRPC_AUDIO_BYTES) {
        const slice = buf.subarray(offset, Math.min(offset + MAX_GRPC_AUDIO_BYTES, buf.length));
        try {
          stream.write({ audio: slice });
        } catch (_) {}
      }
    }

    /**
     * Gracefully half-closes an active Chirp 3 stream at a real clause pause or soft rotation
     * so it emits its authoritative `isFinal` transcript while a fresh stream captures the next clause.
     */
    function flushSessionGracefully(session) {
      if (!session || session.flushed) return;
      session.flushed = true;
      if (activeSession === session) {
        activeSession = null;
      }
      drainingSessions.add(session);
      try {
        session.stream.end();
      } catch (_) {
        drainingSessions.delete(session);
      }
      // Safety cleanup if gRPC never closes
      setTimeout(() => {
        if (drainingSessions.has(session)) {
          drainingSessions.delete(session);
          try {
            session.stream.destroy();
          } catch (_) {}
        }
      }, 6000);
    }

    function forceCloseAllSessions() {
      if (idleCloseTimer) {
        clearTimeout(idleCloseTimer);
        idleCloseTimer = null;
      }
      if (activeSession) {
        const s = activeSession;
        activeSession = null;
        s.aborted = true;
        try {
          s.stream.removeAllListeners('error');
          s.stream.on('error', () => {});
          s.stream.end();
        } catch (_) {}
      }
      for (const s of drainingSessions) {
        s.aborted = true;
        try {
          s.stream.removeAllListeners('error');
          s.stream.on('error', () => {});
          s.stream.end();
        } catch (_) {}
      }
      drainingSessions.clear();
    }

    function refreshIdleTimer() {
      if (idleCloseTimer) clearTimeout(idleCloseTimer);
      idleCloseTimer = setTimeout(() => {
        if (activeSession) {
          flushSessionGracefully(activeSession);
        }
      }, STREAM_IDLE_CLOSE_MS);
    }

    function openChirp3Session(seedWithLookbehind = false) {
      const bcp47 = CHIRP3_LANG_MAP[sourceLang];
      if (!bcp47) {
        sendJson({
          type: 'fallback_required',
          reason: `Locale ${sourceLang} uses Gemini SSE clause pipeline`
        });
        return null;
      }

      const stream = getSpeechClient()._streamingRecognize({
        otherArgs: {
          headers: {
            'x-goog-request-params': `recognizer=${encodeURIComponent(SPEECH_RECOGNIZER)}`,
            'x-goog-user-project': PROJECT_ID
          }
        }
      });

      const session = {
        stream,
        openedAt: Date.now(),
        committedTokens: [],
        maxRms: 0,
        spokenMs: 0,
        breathLowMs: 0,
        flushed: false,
        aborted: false,
        usedAdaptation: false
      };

      activeSession = session;

      stream.on('data', (response) => {
        if (session.aborted || isClosed) return;

        for (const res of response.results || []) {
          const fullTranscript = String(res.alternatives?.[0]?.transcript || '').trim();
          if (!fullTranscript) continue;

          // Zero-hallucination guard: ignore stray ASR output if microphone energy was near digital zero
          if (session.maxRms < MIN_UTTERANCE_RMS) continue;

          // Word-anchored fuzzy suffix extraction (immune to 1-2 char USM interim revisions!)
          let { uncommitted } = extractUncommittedTranscriptSuffix(fullTranscript, session.committedTokens);
          if (!uncommitted) continue;

          if (!res.isFinal) {
            // Split confident syntactic prefix clauses smoothly during fast unbroken speech
            while (uncommitted) {
              const splitIdx = findConfidentClauseSplitIndex(uncommitted, false);
              if (splitIdx <= 0) break;

              const prefixToCommit = uncommitted.slice(0, splitIdx).trim();
              uncommitted = uncommitted.slice(splitIdx).trim();

              if (prefixToCommit) {
                const prefixNorms = prefixToCommit
                  .split(/\s+/)
                  .map(normalizeTokenForAlignment)
                  .filter(Boolean);
                session.committedTokens.push(...prefixNorms);
                enqueueClauseCommit(prefixToCommit);
              }
            }
          } else {
            // Utterance or breath-segmented clause finalized by Chirp 3 USM
            session.committedTokens = [];
            session.spokenMs = 0;
            session.breathLowMs = 0;

            if (uncommitted) {
              enqueueClauseCommit(uncommitted);
            }

            if (activeSession === session && Date.now() - session.openedAt >= STREAM_SOFT_ROTATE_MS && !isClosed) {
              flushSessionGracefully(session);
            }
          }
        }
      });

      stream.on('error', (err) => {
        drainingSessions.delete(session);
        if (session.aborted || isClosed) return;
        console.warn('Chirp 3 session notice:', err.message);
        if (activeSession === session) {
          activeSession = null;
        }
        // If Speech V2 rejects adaptation phrases with INVALID_ARGUMENT (code 3), retry cleanly without adaptation!
        if (err.code === 3 && session.usedAdaptation && useSpeechAdaptation) {
          console.warn('Disabling Chirp 3 inline phrase adaptation for this connection and retrying cleanly.');
          useSpeechAdaptation = false;
          openChirp3Session(true);
          return;
        }
        if (err.code === 3) {
          sendJson({ type: 'fallback_required', reason: err.message });
        }
      });

      stream.on('end', () => {
        drainingSessions.delete(session);
        if (activeSession === session) {
          activeSession = null;
        }
      });

      const recognitionConfig = {
        explicitDecodingConfig: {
          encoding: getSpeechPkg().protos.google.cloud.speech.v2.ExplicitDecodingConfig.AudioEncoding.LINEAR16,
          sampleRateHertz: sampleRate,
          audioChannelCount: 1
        },
        languageCodes: [bcp47],
        model: 'chirp_3',
        features: {
          enableAutomaticPunctuation: true
        },
        denoiserConfig: {
          denoiseAudio: true,
          snrThreshold: 1.5
        }
      };

      const phraseHints = useSpeechAdaptation ? CHIRP3_EOTC_PHRASE_HINTS[sourceLang] : null;
      if (Array.isArray(phraseHints) && phraseHints.length > 0) {
        recognitionConfig.adaptation = {
          phraseSets: [
            {
              inlinePhraseSet: {
                phrases: phraseHints.map((value) => ({ value }))
              }
            }
          ]
        };
        session.usedAdaptation = true;
      }

      stream.write({
        recognizer: SPEECH_RECOGNIZER,
        streamingConfig: {
          config: recognitionConfig,
          streamingFeatures: {
            interimResults: true,
            enableVoiceActivityEvents: true
          }
        }
      });

      if (seedWithLookbehind && recentPcmFrames.length > 0) {
        for (const frame of recentPcmFrames) {
          writeAudioBufferSafe(stream, frame);
        }
      }

      refreshIdleTimer();
      return session;
    }

    ws.on('message', (data, isBinary) => {
      if (isClosed) return;

      if (!isBinary) {
        let msg = {};
        try {
          msg = JSON.parse(data.toString('utf8'));
        } catch (_) {
          return;
        }

        if (msg.type === 'ping') {
          sendJson({ type: 'pong', ts: msg.ts || Date.now(), sttSeconds: Number(billedSttSeconds.toFixed(2)) });
          return;
        }

        if (msg.type === 'start') {
          sourceLang = LANG_NAMES[msg.sourceLang] ? msg.sourceLang : 'am';
          targetLang = LANG_NAMES[msg.targetLang] ? msg.targetLang : 'en';
          sampleRate = Number(msg.sampleRate) || 16000;
          modelId = resolveModelConfig(msg.model).modelId;
          enablePolish = msg.enablePolish !== false;
          rollingSpeechRms = 0.038;
          lastActiveVoiceAt = Date.now();
          billedSttSeconds = 0;
          lastTickReportedSec = 0;
          recentSourceClauses = [];
          recentTargetClauses = [];

          const bcp47 = CHIRP3_LANG_MAP[sourceLang];
          if (!bcp47) {
            sendJson({ type: 'fallback_required', reason: 'Source language uses Gemini SSE clause pipeline' });
            return;
          }
          forceCloseAllSessions();
          openChirp3Session(false);
          sendJson({ type: 'ready', engine: 'chirp_3_immutable_clause_v4', bcp47, model: modelId });
          return;
        }

        if (msg.type === 'config') {
          const prevSource = sourceLang;
          if (msg.sourceLang && LANG_NAMES[msg.sourceLang]) sourceLang = msg.sourceLang;
          if (msg.targetLang && LANG_NAMES[msg.targetLang]) targetLang = msg.targetLang;
          if (msg.model && ALLOWED_MODELS[msg.model]) modelId = resolveModelConfig(msg.model).modelId;
          if (typeof msg.enablePolish === 'boolean') enablePolish = msg.enablePolish;
          if (sourceLang !== prevSource) {
            recentSourceClauses = [];
            recentTargetClauses = [];
            forceCloseAllSessions();
            openChirp3Session(false);
          }
          return;
        }

        if (msg.type === 'flush') {
          if (activeSession) {
            flushSessionGracefully(activeSession);
          }
          return;
        }

        if (msg.type === 'stop') {
          if (activeSession && activeSession.spokenMs > 0) {
            flushSessionGracefully(activeSession);
          } else {
            forceCloseAllSessions();
          }
          return;
        }
        return;
      }

      // Binary 16kHz Int16LE PCM frame (typically 100ms = 3200 bytes)
      const pcmBuf = Buffer.isBuffer(data) ? data : Buffer.from(data);
      if (pcmBuf.length === 0) return;

      const now = Date.now();
      const frameDurationMs = (pcmBuf.length / 2 / sampleRate) * 1000;
      const rms = computePcm16Rms(pcmBuf);
      pushRecentFrame(pcmBuf);

      // Reset stale context & drifted RMS after extended silence/chanting gaps (>12s) for multi-hour stability
      if (rms < MIN_UTTERANCE_RMS) {
        rollingSpeechRms = updateAdaptiveSpeechRms(rollingSpeechRms, rms, true);
        if (now - lastActiveVoiceAt >= SILENCE_CONTEXT_RESET_MS && (recentSourceClauses.length > 0 || recentTargetClauses.length > 0)) {
          recentSourceClauses = [];
          recentTargetClauses = [];
          rollingSpeechRms = 0.038;
        }
      }

      const adaptivePauseThreshold = Math.max(0.0085, rollingSpeechRms * RELATIVE_PAUSE_RATIO);

      // Wake up from idle when voice starts
      if (!activeSession) {
        if (rms < MIN_UTTERANCE_RMS) return;
        openChirp3Session(true);
        if (!activeSession) return;
      } else if (now - activeSession.openedAt >= STREAM_HARD_ROTATE_MS) {
        flushSessionGracefully(activeSession);
        openChirp3Session(true);
      }

      if (rms > activeSession.maxRms) {
        activeSession.maxRms = rms;
      }

      writeAudioBufferSafe(activeSession.stream, pcmBuf);
      billedSttSeconds += frameDurationMs / 1000;
      if (billedSttSeconds - lastTickReportedSec >= 8) {
        lastTickReportedSec = billedSttSeconds;
        sendJson({ type: 'usage_tick', sttSeconds: Number(billedSttSeconds.toFixed(2)) });
      }
      refreshIdleTimer();

      if (rms >= adaptivePauseThreshold) {
        lastActiveVoiceAt = now;
        rollingSpeechRms = updateAdaptiveSpeechRms(rollingSpeechRms, rms, false);
        activeSession.spokenMs += frameDurationMs;
        activeSession.breathLowMs = 0;
      } else if (activeSession.spokenMs > 0) {
        rollingSpeechRms = updateAdaptiveSpeechRms(rollingSpeechRms, rms, true);
        activeSession.breathLowMs += frameDurationMs;
      }

      // Prosodic Clause-Pause Endpoint:
      // Flush Chirp 3 ONLY on a clear >= 380ms inter-clause pause after >= 1.8s speech (never mid-syllable);
      // rapid continuous preaching stays on the same warm stream and splits syntactically in text space!
      if (
        activeSession.spokenMs >= CLAUSE_MIN_SPEECH_MS &&
        activeSession.breathLowMs >= CLAUSE_BREATH_PAUSE_MS
      ) {
        flushSessionGracefully(activeSession);
        openChirp3Session(true);
      }
    });

    ws.on('close', () => {
      isClosed = true;
      forceCloseAllSessions();
    });

    ws.on('error', () => {
      isClosed = true;
      forceCloseAllSessions();
    });
  });
}

// Export pure helpers for unit testing while starting server when run directly
if (require.main === module) {
  // Fail fast at Cloud Run container startup if any runtime dependency or GCP client cannot initialize
  getWsModule();
  getSpeechClient();
  getTranslateClient();
  getVertexAuth();

  const server = http.createServer((req, res) => {
    handleTargumaHttp(req, res).catch((err) => {
      console.error('HTTP handler error:', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal Server Error' }));
      }
    });
  });

  attachChirp3WebSocketServer(server);

  server.listen(PORT, () => {
    console.log(`Targuma Immutable-Clause Server v4 listening on port ${PORT} (project=${PROJECT_ID}, speech=${SPEECH_LOCATION})`);
  });
}

module.exports = {
  ALLOWED_MODELS,
  CHIRP3_EOTC_PHRASE_HINTS,
  TARGUMA_CLAUSE_SYSTEM_PROMPT,
  resolveModelConfig,
  buildVertexGeminiGenerationConfig,
  calculateTargumaCostUsd,
  parseJsonTranslatedText,
  applyEotcDomainPostProcessing,
  updateAdaptiveSpeechRms,
  extractUncommittedTranscriptSuffix,
  findConfidentClauseSplitIndex,
  computePcm16Rms,
  containsProfanity,
  maskProfanity,
  translateImmutableClause,
  hasInitializedCloudClients
};
