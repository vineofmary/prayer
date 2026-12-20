// ============================================================================
// TARGUMA (ተርጉማ) — Live EOTC Sermon & Announcement Captioning Engine (v3)
// ============================================================================
// Architecture:
// 1. Primary Option A (Confident Immutable Clause Pipeline):
//    - 16kHz LINEAR16 PCM WebAudio Stream -> Cloud Run WebSocket (`targuma-stream`)
//    - Google Cloud Speech-to-Text V2 `chirp_3` (`am-ET`, `en-US`, `es-US`) with
//      built-in sanctuary denoiser + adaptive prosodic breath-pause flushing +
//      Amharic/Tigrinya run-on sentence syntactic clause segmentation
//    - Single-shot Vertex AI Gemini 2.5 Flash (`thinkingBudget: 0`) + Cloud Translation V3
//      parallel fallback so every clause arrives ALREADY polished and NEVER mutates on screen
// 2. Automatic Option B Fallback (Tigrinya `ti` & Firewall/Offline-WS Resilience):
//    - Continuous 16kHz PCM Ring Buffer + Natural Clause VAD Endpointer
//    - Streaming Server-Sent Events (`:streamGenerateContent?alt=sse`) + Ordered Sequence Slots
//      committing each completed clause cleanly without flickering partial words
// 3. Multi-Source Live Testing:
//    - Live Sanctuary Microphone, Browser Tab Audio (`getDisplayMedia` for YouTube testing),
//      and Local Audio/Video File 1.0x Replay
// ============================================================================

(function () {
    'use strict';

    const TARGUMA_STREAM_WS_URL = 'wss://targuma-stream-974361367981.us-central1.run.app/ws';
    const TARGUMA_STREAM_HTTP_URL = 'https://targuma-stream-974361367981.us-central1.run.app/targumaGemini';
    const TARGUMA_FALLBACK_CF_URL = 'https://us-central1-mount-of-mercy.cloudfunctions.net/targumaGemini';

    // Cloud cost & session protection thresholds
    const SILENCE_AUTO_PAUSE_MS = 3 * 60 * 1000;      // Auto-pause after 3 minutes of silence
    const MAX_SESSION_DURATION_MS = 3 * 60 * 60 * 1000; // Support 1-3 hour parish services continuously
    const WS_PROACTIVE_REFRESH_MS = 22 * 60 * 1000;   // Refresh WebSocket cleanly on quiet gap every 22m before Cloud Run cap
    const HIDDEN_TAB_AUTO_PAUSE_MS = 60 * 1000;       // Auto-pause 60s after phone locked / tab hidden in local mic mode

    // Official Dec 2026 Google Cloud / Vertex AI pricing constants for live Est. Cost counter
    const CHIRP3_STT_PRICE_PER_MINUTE = 0.016;        // $0.016/min ($0.96/hr) standard Speech-to-Text V2 Chirp 3
    const NMT_PRICE_PER_MILLION_CHARS = 20.0;         // $20 / 1M chars Cloud Translation V3

    // Parish Zelle Support Details (Displayed on Web/PWA; hidden inside Android Play Store WebView builds)
    const PARISH_ZELLE_EMAIL = 'oakmikael@gmail.com';
    const PARISH_ZELLE_NAME = 'DEBRE MEHERET KIDUS MICHAEL';

    // Audio & VAD thresholds (16kHz mono PCM, 100ms = 1600-sample frames)
    const TARGET_SAMPLE_RATE = 16000;
    const PCM_FRAME_SAMPLES = 1600;                   // 100ms frame = 3200 bytes Int16LE
    const SPEECH_RMS_THRESHOLD = 0.011;               // Active speech energy threshold
    const SPEECH_PAUSE_RMS_THRESHOLD = 0.0075;        // Breath/clause pause threshold
    const MIN_SUSTAINED_SPEECH_MS = 160;              // Reject single-frame coughs/clicks (<160ms)
    const WS_POST_SPEECH_HANGOVER_MS = 1400;          // Trailing quiet frames sent so Chirp 3 flushes clause pauses cleanly
    const WS_PRE_SPEECH_LOOKBEHIND_FRAMES = 4;        // 400ms lookbehind so first consonant after silence is never clipped

    // Option B (SSE VAD Ring Buffer) clause-level endpointing parameters
    const VAD_MIN_CLAUSE_SPEECH_MS = 2000;            // Minimum spoken clause before slicing on a breath pause
    const VAD_BREATH_PAUSE_MS = 280;                  // 280ms breath pause triggers clean clause dispatch
    const VAD_MAX_SLICE_MS = 4600;                    // Max continuous speech before clause soft split
    const VAD_OVERLAP_SAMPLES = Math.floor(TARGET_SAMPLE_RATE * 0.24); // 240ms overlap prevents mid-word cuts
    const MAX_CONCURRENT_SSE_REQUESTS = 4;
    const CLIENT_FETCH_TIMEOUT_MS = 9000;
    const MAX_DRAFT_DISPLAY_WORDS = 22;

    // Expanded model options (Google Gemini 3.x / 4 + Vertex AI Model Garden Anthropic Claude)
    const GEMINI_MODELS = [
        {
            id: 'gemini-3-flash-preview',
            group: 'Google Gemini',
            label: 'Gemini 3 Flash (Default)',
            shortLabel: 'Gemini 3 Flash',
            pricing: { inputPerMillion: 0.50, audioInputPerMillion: 1.00, outputPerMillion: 3.00 }
        },
        {
            id: 'gemini-3.5-flash-lite',
            group: 'Google Gemini',
            label: 'Gemini 3.5 Flash-Lite (Fastest • Low Cost)',
            shortLabel: 'Gemini 3.5 Flash-Lite',
            pricing: { inputPerMillion: 0.30, audioInputPerMillion: 0.30, outputPerMillion: 2.50 }
        },
        {
            id: 'gemini-3.8-flash',
            group: 'Google Gemini',
            label: 'Gemini 3.8 Flash (Enhanced)',
            shortLabel: 'Gemini 3.8 Flash',
            pricing: { inputPerMillion: 0.75, audioInputPerMillion: 0.75, outputPerMillion: 3.75 }
        },
        {
            id: 'gemini-4-hydrogen',
            group: 'Google Gemini',
            label: 'Gemini 4 Hydrogen (Fast Reasoning)',
            shortLabel: 'Gemini 4 Hydrogen',
            pricing: { inputPerMillion: 1.50, audioInputPerMillion: 1.50, outputPerMillion: 7.50 }
        },
        {
            id: 'gemini-4-neon',
            group: 'Google Gemini',
            label: 'Gemini 4 Neon (Frontier Nuance)',
            shortLabel: 'Gemini 4 Neon',
            pricing: { inputPerMillion: 3.00, audioInputPerMillion: 3.00, outputPerMillion: 15.00 }
        },
        {
            id: 'claude-haiku-5-5',
            group: 'Anthropic Claude (Vertex AI)',
            label: 'Claude Haiku 5.5 (Ultra-Fast • Low Cost)',
            shortLabel: 'Claude Haiku 5.5',
            pricing: { inputPerMillion: 0.10, audioInputPerMillion: 1.00, outputPerMillion: 0.50 }
        },
        {
            id: 'claude-sonnet-5-5',
            group: 'Anthropic Claude (Vertex AI)',
            label: 'Claude Sonnet 5.5 (Rich Nuance & Humor)',
            shortLabel: 'Claude Sonnet 5.5',
            pricing: { inputPerMillion: 2.00, audioInputPerMillion: 1.00, outputPerMillion: 10.00 }
        }
    ];

    const TARGUMA_ICONS = [
        {
            id: 'mary_with_son',
            src: 'img/With-her-beloved-Son.png',
            titleEnglish: 'With Her Beloved Son'
        },
        {
            id: 'silus_kidus',
            src: 'img/Silus-Kidus.svg',
            titleEnglish: 'The Holy Trinity'
        },
        {
            id: 'covenant_mercy_psalm',
            src: 'img/Covenant-of-Mercy-with-Psalm.svg',
            titleEnglish: 'Covenant of Mercy'
        },
        {
            id: 'mary_blesses_ephraim',
            src: 'img/Mary-Blesses-Ephraim.svg',
            titleEnglish: 'Our Lady Mary Blesses St. Ephrem'
        },
        {
            id: 'none',
            src: '',
            titleEnglish: 'Hide Icon'
        }
    ];

    const LANGUAGE_META = {
        'am': { label: 'አማርኛ (Amharic)', short: 'አማርኛ', bcp47: 'am-ET', isEthiopic: true, supportsChirp3Ws: true },
        'ti': { label: 'ትግርኛ (Tigrinya)', short: 'ትግርኛ', bcp47: 'ti-ET', isEthiopic: true, supportsChirp3Ws: false },
        'en': { label: 'English', short: 'English', bcp47: 'en-US', isEthiopic: false, supportsChirp3Ws: true },
        'es': { label: 'Español (Spanish)', short: 'Español', bcp47: 'es-US', isEthiopic: false, supportsChirp3Ws: true }
    };

    // Deterministic EOTC Liturgical & Parish Glossary so every clause renders gold italic + bracketed meanings
    const EOTC_LITURGICAL_ENRICHER = [
        {
            sourceRegex: /ቅዳሴ/,
            plainTargetRegex: /\b(Divine Liturgy|the Liturgy|Qidase|Kidase)\b/i,
            phonetic: 'Qidase',
            meaning: 'Divine Liturgy'
        },
        {
            sourceRegex: /ኪዳነ\s*ምሕረት|ኪዳነ\s*ምህረት/,
            plainTargetRegex: /\b(Kidane Mihret)\b/i,
            phonetic: 'Kidane Mihret',
            meaning: 'Covenant of Mercy'
        },
        {
            sourceRegex: /ቁርባን|ርባን/,
            plainTargetRegex: /\b(Holy Communion|Eucharist)\b/i,
            phonetic: 'Qiddus Qurban',
            meaning: 'Holy Communion'
        },
        {
            sourceRegex: /ታቦት/,
            plainTargetRegex: /\b(Ark of the Covenant|Tabot|altar tablet)\b/i,
            phonetic: 'Tabot',
            meaning: 'Ark of the Covenant'
        },
        {
            sourceRegex: /ሱባኤ/,
            plainTargetRegex: /\b(spiritual retreat|retreat|fasting retreat|Subae|Suba'e)\b/i,
            phonetic: "Suba'e",
            meaning: 'Spiritual Retreat'
        },
        {
            sourceRegex: /ንስሐ\s*አባት/,
            plainTargetRegex: /\b(confession father|spiritual father)\b/i,
            phonetic: 'Nisiha Abbat',
            meaning: 'Confession Father'
        },
        {
            sourceRegex: /ንስሐ/,
            plainTargetRegex: /\b(repentance|penance)\b/i,
            phonetic: 'Nisiha',
            meaning: 'Repentance'
        },
        {
            sourceRegex: /ማኅሌት|ማህሌት/,
            plainTargetRegex: /\b(liturgical chanting|night vigil|chanting service|Mahlet)\b/i,
            phonetic: 'Mahlet',
            meaning: 'Liturgical Chanting'
        },
        {
            sourceRegex: /ቃለ\s*ሕይወት\s*ያሰማልን/,
            plainTargetRegex: /\b(May He let us hear the Word of Life|hear the word of life)\b/i,
            phonetic: 'Qale Hiwot Yasemalin',
            meaning: 'May He let us hear the Word of Life'
        },
        {
            sourceRegex: /ሰበካ\s*ጉባኤ/,
            plainTargetRegex: /\b(parish council|church council)\b/i,
            phonetic: 'Sebeka Gubae',
            meaning: 'Parish Council'
        },
        {
            sourceRegex: /ሰንበት\s*ትምህርት\s*ቤት/,
            plainTargetRegex: /\b(Sunday School)\b/i,
            phonetic: 'Senbet Timhirt Bet',
            meaning: 'Sunday School'
        },
        {
            sourceRegex: /ደብረ\s*ምሕረት|ደብረ\s*ምህረት/,
            plainTargetRegex: /\b(Mount of Mercy|Debre Mihret)\b/i,
            phonetic: 'Debre Mihret',
            meaning: 'Mount of Mercy'
        },
        {
            sourceRegex: /ደብረ\s*ሰላም\s*ኢየሱስ/,
            plainTargetRegex: /\b(Debre Selam Iyesus|Debre Selam Jesus)\b/i,
            phonetic: 'Debre Selam Iyesus',
            meaning: 'Oakland Sister Parish'
        },
        {
            sourceRegex: /ተአምረ\s*ማርያም|ታምረ\s*ማርያም/,
            plainTargetRegex: /\b(Miracles? of Mary|Teamire Mariam)\b/i,
            phonetic: 'Teamire Mariam',
            meaning: 'Miracles of Mary'
        },
        {
            sourceRegex: /ውዳሴ\s*ማርያም/,
            plainTargetRegex: /\b(Praise of Mary|Wudase Maryam|Widase Maryam)\b/i,
            phonetic: 'Wudase Maryam',
            meaning: 'Praise of Mary'
        },
        {
            sourceRegex: /ምሕላ|ምህላ/,
            plainTargetRegex: /\b(public supplication|supplication service|Mihla)\b/i,
            phonetic: 'Mihla',
            meaning: 'Supplication'
        },
        {
            sourceRegex: /ሰዓታት/,
            plainTargetRegex: /\b(Book of Hours|Horologion|Se'atat)\b/i,
            phonetic: "Se'atat",
            meaning: 'Book of Hours'
        }
    ];

    const DEFAULT_IDLE_STATUS = '';

    function createEmptySessionUsage() {
        return {
            startedAt: 0,
            endedAt: 0,
            sttSeconds: 0,
            serverReportedSttSeconds: 0,
            localStreamedAudioSeconds: 0,
            promptTokens: 0,
            outputTokens: 0,
            thoughtTokens: 0,
            audioInputTokens: 0,
            nmtChars: 0,
            clauseCount: 0,
            estimatedCostUsd: 0,
            transcriptLog: [] // Anonymized text-only clause log (never audio!) for optional opt-in feedback
        };
    }

    function isAndroidNativeWebView() {
        try {
            if (typeof window !== 'undefined' && window.AndroidTargumaBridge) return true;
            if (typeof document !== 'undefined' && document.body && document.body.classList.contains('android-native-app')) return true;
        } catch (_) {}
        return false;
    }

    // --- State ---
    let state = {
        isActive: false,
        isListening: false,
        sourceLang: 'am',                      // 'am', 'ti', 'en', 'es'
        targetLang: 'en',                      // 'en', 'am', 'ti', 'es'
        geminiModel: 'gemini-3-flash-preview', // Default: Gemini 3 Flash
        displayMode: 'target',                 // 'target' or 'bilingual'
        maxLines: 3,                           // 2, 3, or 4 visible chronological clauses
        fontSizePx: 34,                        // Customizable caption font size (px)
        selectedIconId: 'mary_with_son',       // Icon ID or 'none' to hide icon
        roomMode: 'local',                     // Personal sanctuary mode (Parish Sync UI hidden)
        roomCode: 'oakland',
        audioInputMode: 'microphone',          // 'microphone' | 'tab' | 'file'
        transportMode: 'idle',                 // 'idle' | 'ws_chirp3' | 'sse_vad'
        captions: [],                          // Immutable chronological clause list
        liveDraft: null,                       // Unused in immutable-clause mode (kept null so words never flicker)
        recentContext: [],                     // Last 3 transcribed clauses for homiletic continuity
        controlsMinimized: false,
        lastLatencyMs: 0,
        sessionUsage: createEmptySessionUsage()
    };

    // Audio, WebSocket, VAD & Timer Handles
    let wakeLockSentinel = null;
    let firestoreUnsubscribe = null;
    let mediaStream = null;
    let audioContext = null;
    let sourceAudioNode = null;
    let analyserNode = null;
    let pcmWorkletNode = null;
    let scriptProcessorNode = null;
    let silentSinkGain = null;
    let fileMediaElementSource = null;
    let replayObjectUrl = null;
    let levelMeterRaf = null;

    // WebSocket Chirp 3 handles
    let streamWs = null;
    let streamWsReady = false;
    let streamWsOpenedAt = 0;
    let wsReconnectTimer = null;
    let wsKeepAliveTimer = null;
    let lookbehindPcmFrames = [];
    let sustainedSpeechMs = 0;
    let lastActiveVoiceFrameAt = 0;

    // Option B (SSE VAD Ring Buffer) handles
    let vadSliceSamples = [];
    let vadSliceSampleCount = 0;
    let activeSseRequests = 0;
    let chunkSequenceCounter = 0;

    // Cloud Cost / Idle Protection Timers
    let lastSpeechDetectedAt = 0;
    let sessionStartedAt = 0;
    let idleWatchdogInterval = null;
    let hiddenTabTimer = null;

    let translationCache = new Map();

    // --- Pure DSP & Formatting Helpers ---
    function downsampleFloat32ToInt16Pcm(float32Samples, inputSampleRate, targetSampleRate) {
        if (!float32Samples || float32Samples.length === 0) {
            return new Int16Array(0);
        }
        const inRate = Number(inputSampleRate) || TARGET_SAMPLE_RATE;
        const outRate = Number(targetSampleRate) || TARGET_SAMPLE_RATE;

        if (inRate === outRate) {
            const out = new Int16Array(float32Samples.length);
            for (let i = 0; i < float32Samples.length; i++) {
                const s = Math.max(-1, Math.min(1, float32Samples[i]));
                out[i] = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
            }
            return out;
        }

        const ratio = inRate / outRate;
        const outLength = Math.max(1, Math.floor(float32Samples.length / ratio));
        const result = new Int16Array(outLength);
        let offsetResult = 0;
        let offsetBuffer = 0;

        while (offsetResult < outLength) {
            const nextOffsetBuffer = Math.min(
                float32Samples.length,
                Math.round((offsetResult + 1) * ratio)
            );
            let accum = 0;
            let count = 0;
            for (let i = offsetBuffer; i < nextOffsetBuffer; i++) {
                accum += float32Samples[i];
                count++;
            }
            const avg = count > 0 ? accum / count : (float32Samples[offsetBuffer] || 0);
            const clamped = Math.max(-1, Math.min(1, avg));
            result[offsetResult] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
            offsetResult++;
            offsetBuffer = nextOffsetBuffer;
        }
        return result;
    }

    function computeInt16Rms(int16Samples) {
        if (!int16Samples || int16Samples.length === 0) return 0;
        let sumSq = 0;
        for (let i = 0; i < int16Samples.length; i++) {
            const norm = int16Samples[i] / 32768;
            sumSq += norm * norm;
        }
        return Math.sqrt(sumSq / int16Samples.length);
    }

    function encodePcm16ToWavBytes(int16Samples, sampleRate) {
        const rate = Number(sampleRate) || TARGET_SAMPLE_RATE;
        const numSamples = int16Samples ? int16Samples.length : 0;
        const dataByteLength = numSamples * 2;
        const buffer = new ArrayBuffer(44 + dataByteLength);
        const view = new DataView(buffer);

        function writeAscii(offset, str) {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        }

        writeAscii(0, 'RIFF');
        view.setUint32(4, 36 + dataByteLength, true);
        writeAscii(8, 'WAVE');
        writeAscii(12, 'fmt ');
        view.setUint32(16, 16, true);          // Subchunk1Size (PCM)
        view.setUint16(20, 1, true);           // AudioFormat = 1 (LINEAR16)
        view.setUint16(22, 1, true);           // NumChannels = 1 (Mono)
        view.setUint32(24, rate, true);        // SampleRate
        view.setUint32(28, rate * 2, true);    // ByteRate
        view.setUint16(32, 2, true);           // BlockAlign
        view.setUint16(34, 16, true);          // BitsPerSample
        writeAscii(36, 'data');
        view.setUint32(40, dataByteLength, true);

        for (let i = 0; i < numSamples; i++) {
            view.setInt16(44 + i * 2, int16Samples[i], true);
        }
        return new Uint8Array(buffer);
    }

    function uint8ArrayToBase64(bytes) {
        if (!bytes || bytes.length === 0) return '';
        if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
            return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
        }
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
            const sub = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
            binary += String.fromCharCode.apply(null, sub);
        }
        return btoa(binary);
    }

    function evaluateVadEndpointState(vadState, frameRms, frameDurationMs, customThresholds) {
        const minClauseSpeechMs = (customThresholds && customThresholds.minClauseSpeechMs) || VAD_MIN_CLAUSE_SPEECH_MS;
        const breathPauseMs = (customThresholds && customThresholds.breathPauseMs) || VAD_BREATH_PAUSE_MS;
        const maxSliceMs = (customThresholds && customThresholds.maxSliceMs) || VAD_MAX_SLICE_MS;

        const next = {
            spokenMs: vadState.spokenMs || 0,
            trailingPauseMs: vadState.trailingPauseMs || 0,
            totalMs: (vadState.totalMs || 0) + frameDurationMs,
            sustainedActiveMs: vadState.sustainedActiveMs || 0,
            shouldFlush: false,
            keepOverlap: false
        };

        if (frameRms >= SPEECH_RMS_THRESHOLD) {
            next.sustainedActiveMs += frameDurationMs;
            if (next.sustainedActiveMs >= MIN_SUSTAINED_SPEECH_MS) {
                next.spokenMs += frameDurationMs;
                next.trailingPauseMs = 0;
            }
        } else if (frameRms < SPEECH_PAUSE_RMS_THRESHOLD) {
            next.sustainedActiveMs = 0;
            if (next.spokenMs > 0) {
                next.trailingPauseMs += frameDurationMs;
            } else {
                // Transient click/cough (<160ms) followed by silence: reset immediately
                next.totalMs = 0;
                next.trailingPauseMs = 0;
            }
        } else if (next.spokenMs > 0) {
            next.spokenMs += frameDurationMs * 0.5;
        }

        if (next.spokenMs >= minClauseSpeechMs && next.trailingPauseMs >= breathPauseMs) {
            next.shouldFlush = true;
            next.keepOverlap = false;
        } else if (next.totalMs >= maxSliceMs && next.spokenMs >= MIN_SUSTAINED_SPEECH_MS) {
            next.shouldFlush = true;
            next.keepOverlap = true;
        } else if (next.totalMs >= maxSliceMs && next.spokenMs < MIN_SUSTAINED_SPEECH_MS) {
            // Pure dead air: reset slice without cloud call
            next.totalMs = 0;
            next.spokenMs = 0;
            next.trailingPauseMs = 0;
        }

        return next;
    }

    function windowDraftWords(rawText, maxWords) {
        const limit = maxWords || MAX_DRAFT_DISPLAY_WORDS;
        const words = String(rawText || '').trim().split(/\s+/).filter(Boolean);
        if (words.length <= limit) {
            return words.join(' ');
        }
        return '… ' + words.slice(-limit).join(' ');
    }

    // --- Live Cost Estimation, Zelle Support & Opt-In Feedback Helpers ---
    function getModelSpecById(modelId) {
        const mapped = modelId === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : modelId;
        return GEMINI_MODELS.find(m => m.id === mapped) || GEMINI_MODELS[0];
    }

    function computeSessionEstimatedCostUsd(usageObj, modelId) {
        const u = usageObj || state.sessionUsage || createEmptySessionUsage();
        const spec = getModelSpecById(modelId || state.geminiModel);
        const pricing = spec.pricing || { inputPerMillion: 0.50, audioInputPerMillion: 1.00, outputPerMillion: 3.00 };

        const effectiveSttSec = Math.max(
            Number(u.serverReportedSttSeconds || 0),
            Number(u.sttSeconds || 0),
            Number(u.localStreamedAudioSeconds || 0)
        );
        const audioTokens = Math.max(0, Number(u.audioInputTokens || 0));
        const textPromptTokens = Math.max(0, Number(u.promptTokens || 0) - audioTokens);
        const billedOutputTokens = Math.max(0, Number(u.outputTokens || 0)) + Math.max(0, Number(u.thoughtTokens || 0));
        const nmtChars = Math.max(0, Number(u.nmtChars || 0));

        const sttUsd = (effectiveSttSec / 60) * CHIRP3_STT_PRICE_PER_MINUTE;
        const llmUsd =
            (textPromptTokens / 1000000) * pricing.inputPerMillion +
            (audioTokens / 1000000) * (pricing.audioInputPerMillion || pricing.inputPerMillion) +
            (billedOutputTokens / 1000000) * pricing.outputPerMillion;
        const nmtUsd = (nmtChars / 1000000) * NMT_PRICE_PER_MILLION_CHARS;

        return Number((sttUsd + llmUsd + nmtUsd).toFixed(6));
    }

    function formatCostUsd(usd) {
        const num = Math.max(0, Number(usd || 0));
        return '$' + num.toFixed(2);
    }

    function formatSessionDuration(ms) {
        const totalSec = Math.max(0, Math.floor(Number(ms || 0) / 1000));
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        if (hrs > 0) {
            return hrs + 'h ' + mins + 'm';
        }
        if (mins > 0) {
            return mins + 'm ' + secs + 's';
        }
        return secs + 's';
    }

    function resetSessionUsage() {
        state.sessionUsage = createEmptySessionUsage();
        state.sessionUsage.startedAt = Date.now();
        updateCostIndicatorUI();
    }

    function recordSessionUsageDelta({
        sttSecondsAbsolute,
        localAudioDeltaSec,
        usage,
        nmtChars,
        modelId,
        sourceText,
        translatedText,
        incrementClause = false
    } = {}) {
        if (!state.sessionUsage) {
            state.sessionUsage = createEmptySessionUsage();
        }
        const u = state.sessionUsage;
        if (!u.startedAt) u.startedAt = Date.now();

        if (typeof sttSecondsAbsolute === 'number' && Number.isFinite(sttSecondsAbsolute)) {
            u.serverReportedSttSeconds = Math.max(u.serverReportedSttSeconds || 0, sttSecondsAbsolute);
            u.sttSeconds = Math.max(u.sttSeconds || 0, sttSecondsAbsolute);
        }
        if (typeof localAudioDeltaSec === 'number' && localAudioDeltaSec > 0) {
            u.localStreamedAudioSeconds = Number(((u.localStreamedAudioSeconds || 0) + localAudioDeltaSec).toFixed(3));
        }
        if (usage && typeof usage === 'object') {
            u.promptTokens += Math.max(0, Number(usage.promptTokenCount || usage.input_tokens || 0));
            u.outputTokens += Math.max(0, Number(usage.candidatesTokenCount || usage.output_tokens || 0));
            u.thoughtTokens += Math.max(0, Number(usage.thoughtsTokenCount || 0));
            u.audioInputTokens += Math.max(0, Number(usage.audioInputTokenCount || 0));
        }
        if (typeof nmtChars === 'number' && nmtChars > 0) {
            u.nmtChars += nmtChars;
        }
        if (incrementClause) {
            u.clauseCount += 1;
            const cleanSrc = String(sourceText || '').trim();
            const cleanTgt = String(translatedText || '').trim();
            if ((cleanSrc || cleanTgt) && u.transcriptLog.length < 2000) {
                u.transcriptLog.push({
                    src: cleanSrc,
                    tgt: cleanTgt,
                    model: modelId || state.geminiModel,
                    ts: Date.now()
                });
            }
        }
        u.estimatedCostUsd = computeSessionEstimatedCostUsd(u, modelId || state.geminiModel);
        updateCostIndicatorUI();
    }

    function updateCostIndicatorUI() {
        const u = state.sessionUsage || createEmptySessionUsage();
        const formatted = formatCostUsd(u.estimatedCostUsd);
        const costTextEl = document.getElementById('targuma-cost-text');
        if (costTextEl) {
            costTextEl.textContent = 'Est. Cost: ' + formatted;
        }
        const modalLiveCost = document.getElementById('targuma-cost-modal-live-val');
        if (modalLiveCost) {
            const spec = getModelSpecById(state.geminiModel);
            const activeSec = Math.max(u.serverReportedSttSeconds || 0, u.localStreamedAudioSeconds || 0);
            const count = u.clauseCount || 0;
            const clauseLabel = count === 1 ? '1 clause' : (count + ' clauses');
            modalLiveCost.textContent =
                formatted + ' (' + spec.shortLabel + ' • ' + clauseLabel + ' • ' + formatSessionDuration(activeSec * 1000) + ' audio)';
        }
    }

    async function copyParishZelleEmail(triggerBtn) {
        let copied = false;
        try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                await navigator.clipboard.writeText(PARISH_ZELLE_EMAIL);
                copied = true;
            }
        } catch (_) {}
        if (!copied) {
            try {
                const ta = document.createElement('textarea');
                ta.value = PARISH_ZELLE_EMAIL;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                copied = document.execCommand('copy');
                document.body.removeChild(ta);
            } catch (_) {}
        }
        if (triggerBtn) {
            const orig = triggerBtn.dataset.origLabel || triggerBtn.textContent;
            triggerBtn.dataset.origLabel = orig;
            triggerBtn.textContent = copied ? 'Copied!' : PARISH_ZELLE_EMAIL;
            setTimeout(() => {
                triggerBtn.textContent = orig;
            }, 2000);
        }
        return copied;
    }

    /**
     * Opt-in anonymized text-only feedback submission to Firestore (`targuma_feedback`).
     * Never records or uploads any audio — only source/target caption text + optional user notes.
     */
    async function submitTargumaFeedbackReport({ note = '' } = {}) {
        const u = state.sessionUsage || createEmptySessionUsage();
        const spec = getModelSpecById(state.geminiModel);
        const durationMs = u.startedAt ? Math.max(0, (u.endedAt || Date.now()) - u.startedAt) : 0;
        const payload = {
            submittedAt: Date.now(),
            model: spec.id,
            sourceLang: state.sourceLang,
            targetLang: state.targetLang,
            durationSec: Math.round(durationMs / 1000),
            clauseCount: u.clauseCount || 0,
            estimatedCostUsd: Number((u.estimatedCostUsd || 0).toFixed(4)),
            note: String(note || '').trim().slice(0, 1000),
            // Strictly text-only captions (capped at 400 clauses, zero audio or PII)
            clauses: (u.transcriptLog || []).slice(-400).map(c => ({
                src: String(c.src || '').slice(0, 350),
                tgt: String(c.tgt || '').slice(0, 450)
            }))
        };

        if (typeof firebase === 'undefined' || !firebase.firestore) {
            return { ok: false, reason: 'offline', payload };
        }
        try {
            await firebase.firestore().collection('targuma_feedback').add(payload);
            return { ok: true, payload };
        } catch (err) {
            return { ok: false, reason: err?.message || 'firestore_error', payload };
        }
    }

    // --- Load / Save Preferences ---
    function loadTargumaSettings() {
        try {
            const raw = localStorage.getItem('mountOfMercy_targumaSettings');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed.sourceLang && LANGUAGE_META[parsed.sourceLang]) state.sourceLang = parsed.sourceLang;
                if (parsed.targetLang && LANGUAGE_META[parsed.targetLang]) state.targetLang = parsed.targetLang;
                const migratedModel = parsed.geminiModel === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : parsed.geminiModel;
                if (migratedModel && GEMINI_MODELS.some(m => m.id === migratedModel)) {
                    state.geminiModel = migratedModel;
                } else {
                    state.geminiModel = 'gemini-3-flash-preview';
                }
                if (parsed.displayMode === 'target' || parsed.displayMode === 'bilingual') state.displayMode = parsed.displayMode;
                if ([2, 3, 4].includes(Number(parsed.maxLines))) state.maxLines = Number(parsed.maxLines);
                if (parsed.fontSizePx >= 18 && parsed.fontSizePx <= 72) state.fontSizePx = Number(parsed.fontSizePx);
                const mappedIconId = parsed.selectedIconId === 'covenant_mercy' ? 'covenant_mercy_psalm' : parsed.selectedIconId;
                if (mappedIconId && TARGUMA_ICONS.some(i => i.id === mappedIconId)) {
                    state.selectedIconId = mappedIconId;
                } else {
                    state.selectedIconId = 'mary_with_son';
                }
            } else {
                state.fontSizePx = (typeof window !== 'undefined' && window.innerWidth < 768) ? 24 : 36;
            }
        } catch (e) {
            console.warn('Could not load Targuma settings:', e);
        }
        state.roomMode = 'local';
        trimCaptionsToMaxLines();
    }

    function saveTargumaSettings() {
        try {
            const payload = JSON.stringify({
                sourceLang: state.sourceLang,
                targetLang: state.targetLang,
                geminiModel: state.geminiModel,
                displayMode: state.displayMode,
                maxLines: state.maxLines,
                fontSizePx: state.fontSizePx,
                selectedIconId: state.selectedIconId
            });
            localStorage.setItem('mountOfMercy_targumaSettings', payload);
        } catch (e) {
            console.warn('Could not save Targuma settings:', e);
        }
    }

    function trimCaptionsToMaxLines() {
        const keepLimit = Math.max(6, (state.maxLines || 3) + 3);
        if (!Array.isArray(state.captions)) {
            state.captions = [];
            return;
        }
        if (state.captions.length > keepLimit) {
            state.captions = state.captions.slice(-keepLimit);
        }
    }

    function clearAllCaptions() {
        state.captions = [];
        state.liveDraft = null;
        state.recentContext = [];
        chunkSequenceCounter = 0;
    }

    // --- Wake Lock Management (Web + Android Native Bridge) ---
    async function requestWakeLock() {
        try {
            if (window.AndroidTargumaBridge && typeof window.AndroidTargumaBridge.setKeepScreenOn === 'function') {
                window.AndroidTargumaBridge.setKeepScreenOn(true);
            }
            if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
                wakeLockSentinel = await navigator.wakeLock.request('screen');
            }
        } catch (err) {
            console.debug('WakeLock note:', err.message);
        }
    }

    async function releaseWakeLock() {
        try {
            if (window.AndroidTargumaBridge && typeof window.AndroidTargumaBridge.setKeepScreenOn === 'function') {
                window.AndroidTargumaBridge.setKeepScreenOn(false);
            }
            if (wakeLockSentinel) {
                await wakeLockSentinel.release();
                wakeLockSentinel = null;
            }
        } catch (err) {
            console.debug('WakeLock release note:', err.message);
        }
    }

    // --- Profanity Safeguard (All Targuma Languages: en, es, am, ti) ---
    // Client fail-safe matching server-side safeguard: preserves scriptural/theological terms
    // while masking residual vulgar profanity, modern expletives, or slurs with first letter + asterisks.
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

    const LATIN_PROFANITY_TEST_RE = new RegExp('(?:^|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])' + LATIN_PROFANITY_CORE + '(?=$|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])', 'i');
    const LATIN_PROFANITY_REPLACE_RE = new RegExp('(^|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])(' + LATIN_PROFANITY_CORE + ')(?=$|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])', 'gi');
    const ETHIOPIC_PROFANITY_TEST_RE = new RegExp('(?:^|[^\\u1200-\\u137F])' + ETHIOPIC_PROFANITY_CORE + '(?=$|[^\\u1200-\\u137F])');
    const ETHIOPIC_PROFANITY_REPLACE_RE = new RegExp('(^|[^\\u1200-\\u137F])(' + ETHIOPIC_PROFANITY_CORE + ')(?=$|[^\\u1200-\\u137F])', 'g');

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

    // --- Target-Language Sanitization & Style B + Rubric Formatting ---
    function sanitizeTargetLanguageText(rawText, targetLang) {
        let cleaned = String(rawText || '').trim();
        if (!cleaned) return '';

        // Decode basic HTML entities that Cloud Translate V3 may emit
        cleaned = cleaned
            .replace(/&#39;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&');

        // Strip any leaked Ethiopic characters when target is English or Spanish
        if (!LANGUAGE_META[targetLang]?.isEthiopic) {
            cleaned = cleaned.replace(/[\u1200-\u137F]+/g, '').replace(/\s{2,}/g, ' ').trim();
        }
        return maskProfanity(cleaned);
    }

    function formatGeminiTranslationToHtml(rawTranslatedText, targetLang, sourceText = '') {
        let sanitized = sanitizeTargetLanguageText(rawTranslatedText, targetLang);
        if (!sanitized) return '';

        if (targetLang === 'en' && !sanitized.includes('[')) {
            for (const rule of EOTC_LITURGICAL_ENRICHER) {
                if ((sourceText && rule.sourceRegex.test(sourceText)) || rule.plainTargetRegex.test(sanitized)) {
                    if (rule.plainTargetRegex.test(sanitized)) {
                        sanitized = sanitized.replace(rule.plainTargetRegex, '*' + rule.phonetic + '* [' + rule.meaning + ']');
                    }
                }
            }
        }

        let html = escapeHtml(sanitized);

        // Convert *Phonetic* [Meaning] into gold Style B span
        html = html.replace(/\*([^*]+)\*\s*\[([^\]]+)\]/g, (_, phonetic, meaning) => {
            return '<span class="targuma-geez-term"><i>' + phonetic.trim() + '</i> <span class="targuma-geez-gloss">[' + meaning.trim() + ']</span></span>';
        });

        // Convert remaining *italic* terms into gold italic span
        html = html.replace(/\*([^*]+)\*/g, '<span class="targuma-geez-term"><i>$1</i></span>');

        // Apply EOTC Sacred Rubrication (Red)
        html = highlightSacredTermsInCaption(html);
        return html;
    }

    function highlightSacredTermsInCaption(htmlText) {
        if (typeof displayOptions !== 'undefined' && displayOptions.showRubrication === false) {
            return htmlText;
        }
        return htmlText.replace(
            /\b(Lord and Savior Jesus Christ|Our Lord Jesus Christ|Jesus Christ|Iyesus Kristos|Jesucristo|Christ Jesus|Jesus|Jesús|Christ|Cristo|Medhane Alem|Savior of the World|Our Savior|Redeemer|Holy Trinity|Santísima Trinidad|Father,?\s+Son,?\s+and\s+Holy Spirit|Holy Spirit|Espíritu Santo|Our Lady Saint Mary|Our Lady|Nuestra Señora|Saint Mary|St\.\s*Mary|Santa María|Blessed Virgin Mary|Virgin Mary|Virgen María|Mother of God|Madre de Dios|Theotokos|Weladite Amlak|Kidane Mihret|Covenant of Mercy|Archangel Saint Michael|Saint Michael|St\.\s*Michael|San Miguel|His Grace Abune|Almighty God|Heavenly Father|Lord God|Egziabher|God|Dios|Lord|Señor|እግዚአብሔር|ኢየሱስ ክርስቶስ|መድኃኔዓለም|መንፈስ ቅዱስ|ቅድስት ሥላሴ|ቅድስት ድንግል ማርያም|ወላዲተ አምላክ|ኪዳነ ምሕረት|እመቤታችን|ቅዱስ ሚካኤል|ብፁዕ አቡነ)\b/g,
            '<span class="rubric-red">$1</span>'
        );
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // --- Immutable Clause Commit & Ordered Sequence Slotting ---
    // Note: Word-by-word drafts and post-display text mutations are intentionally disabled
    // so once a clause appears on screen, it stays rock-solid for readers.
    function updateLiveDraftCaption(segmentId, sourceText, rawTranslatedText) {
        lastSpeechDetectedAt = Date.now();
        if (sourceText || rawTranslatedText) {
            evaluateMiracleLiveMatch(sourceText, rawTranslatedText);
        }
    }

    function commitFinalizedCaption(segmentId, sourceText, rawTranslatedText, options = {}) {
        const cleanTarget = sanitizeTargetLanguageText(rawTranslatedText, state.targetLang);
        const cleanSource = maskProfanity(String(sourceText || '').trim());
        state.liveDraft = null;

        if (!cleanTarget) {
            return;
        }

        // Immutability guarantee: if this segmentId is already on screen, NEVER overwrite its wording!
        if (segmentId && state.captions.some(c => c.id === segmentId)) {
            return;
        }

        // Deduplicate against immediately preceding finalized clause
        if (state.captions.length > 0) {
            const latest = state.captions[state.captions.length - 1];
            if (latest.rawTarget === cleanTarget || (cleanSource && latest.sourceText === cleanSource)) {
                return;
            }
        }

        let seq;
        if (typeof options.seq === 'number') {
            seq = options.seq;
            chunkSequenceCounter = Math.max(chunkSequenceCounter, Math.ceil(seq));
        } else {
            seq = ++chunkSequenceCounter;
        }

        // Split extra-long clauses (>24 target words) cleanly into two balanced sequential clauses
        const targetWords = cleanTarget.split(/\s+/);
        if (targetWords.length > 24) {
            const mid = Math.ceil(targetWords.length / 2);
            const baseId = segmentId || ('cap_' + Date.now());
            insertOrderedCaptionBySeq(seq - 0.01, baseId + '_a', cleanSource, targetWords.slice(0, mid).join(' '), true);
            insertOrderedCaptionBySeq(seq, baseId + '_b', '', targetWords.slice(mid).join(' '), true);
            return;
        }

        const resolvedId = segmentId || ('cap_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
        insertOrderedCaptionBySeq(seq, resolvedId, cleanSource, cleanTarget, Boolean(options.polished));
    }

    function insertOrderedCaptionBySeq(seq, segmentId, cleanSource, cleanTarget, polished = true) {
        const translatedHtml = formatGeminiTranslationToHtml(cleanTarget, state.targetLang, cleanSource);
        if (!translatedHtml) return;

        const newItem = {
            id: segmentId,
            seq: seq,
            sourceText: cleanSource,
            rawTarget: cleanTarget,
            translatedHtml: translatedHtml,
            polished: Boolean(polished),
            sourceLang: state.sourceLang,
            targetLang: state.targetLang,
            timestamp: Date.now()
        };

        // Insert in chronological `seq` order rather than dropping out-of-order completions
        let inserted = false;
        for (let i = state.captions.length - 1; i >= 0; i--) {
            const existingSeq = typeof state.captions[i].seq === 'number' ? state.captions[i].seq : -Infinity;
            if (seq >= existingSeq) {
                state.captions.splice(i + 1, 0, newItem);
                inserted = true;
                break;
            }
        }
        if (!inserted) {
            state.captions.unshift(newItem);
        }

        trimCaptionsToMaxLines();

        if (cleanSource) {
            state.recentContext.push(cleanSource);
            if (state.recentContext.length > 3) {
                state.recentContext = state.recentContext.slice(-3);
            }
        }

        lastSpeechDetectedAt = Date.now();
        renderCaptionsStage(true);
        evaluateMiracleLiveMatch(cleanSource, cleanTarget);

        if (state.roomMode === 'broadcast') {
            publishToFirestoreRoom();
        }
    }

    // Kept as a no-op for displayed clauses to uphold strict on-screen immutability
    function polishExistingCaption() {
        return;
    }

    function handleStreamingServerEvent(evt) {
        if (!evt || typeof evt !== 'object') return;

        if (evt.type === 'ready') {
            streamWsReady = true;
            streamWsOpenedAt = Date.now();
            state.transportMode = 'ws_chirp3';
            refreshStreamingStatusPill();
            return;
        }

        if (evt.type === 'usage_tick' || evt.type === 'pong') {
            if (typeof evt.sttSeconds === 'number') {
                recordSessionUsageDelta({ sttSecondsAbsolute: evt.sttSeconds, modelId: state.geminiModel });
            }
            return;
        }

        if (evt.type === 'fallback_required') {
            streamWsReady = false;
            state.transportMode = 'sse_vad';
            closeStreamWebSocket(false);
            refreshStreamingStatusPill();
            return;
        }

        if (evt.type === 'draft') {
            // Word-by-word drafts are intentionally not displayed on screen
            updateLiveDraftCaption(evt.segmentId, evt.sourceText, evt.translatedText);
            return;
        }

        if (evt.type === 'commit') {
            if (evt.nmtMs) {
                state.lastLatencyMs = Number(evt.nmtMs);
            }
            recordSessionUsageDelta({
                sttSecondsAbsolute: typeof evt.sttSeconds === 'number' ? evt.sttSeconds : undefined,
                usage: evt.usage || null,
                nmtChars: Number(evt.nmtChars || 0),
                modelId: evt.model || state.geminiModel,
                sourceText: evt.sourceText,
                translatedText: evt.translatedText,
                incrementClause: true
            });
            commitFinalizedCaption(evt.segmentId, evt.sourceText, evt.translatedText, {
                seq: typeof evt.seq === 'number' ? evt.seq : undefined,
                polished: Boolean(evt.polished)
            });
        }
    }

    // --- Option A: Chirp 3 Immutable-Clause WebSocket Client ---
    function canUseChirp3WebSocket() {
        if (isMiracleLiveDetectActive && !state.isActive) {
            // Miracle modal uses multilingual auto-detect Gemini 3 Flash SSE so Ge'ez, Amharic, Tigrinya, and English all work seamlessly
            return false;
        }
        return Boolean(
            typeof WebSocket !== 'undefined' &&
            LANGUAGE_META[state.sourceLang] &&
            LANGUAGE_META[state.sourceLang].supportsChirp3Ws
        );
    }

    function connectStreamWebSocket() {
        closeStreamWebSocket(false);
        if (!state.isListening || !canUseChirp3WebSocket()) {
            state.transportMode = 'sse_vad';
            return;
        }

        try {
            const ws = new WebSocket(TARGUMA_STREAM_WS_URL);
            ws.binaryType = 'arraybuffer';
            streamWs = ws;

            ws.onopen = () => {
                if (ws !== streamWs || !state.isListening) {
                    try { ws.close(); } catch (_) {}
                    return;
                }
                streamWsOpenedAt = Date.now();
                const startMsg = JSON.stringify({
                    type: 'start',
                    sourceLang: state.sourceLang,
                    targetLang: state.targetLang,
                    sampleRate: TARGET_SAMPLE_RATE,
                    model: state.geminiModel || 'gemini-3-flash-preview',
                    enablePolish: true
                });
                ws.send(startMsg);

                wsKeepAliveTimer = setInterval(() => {
                    if (ws === streamWs && ws.readyState === WebSocket.OPEN) {
                        try {
                            const pingMsg = JSON.stringify({ type: 'ping', ts: Date.now() });
                            ws.send(pingMsg);
                        } catch (_) {}
                    }
                }, 20000);
            };

            ws.onmessage = (ev) => {
                if (ws !== streamWs || typeof ev.data !== 'string') return;
                try {
                    const parsed = JSON.parse(ev.data);
                    handleStreamingServerEvent(parsed);
                } catch (_) {}
            };

            ws.onerror = () => {
                if (ws !== streamWs) return;
                streamWsReady = false;
                state.transportMode = 'sse_vad';
                refreshStreamingStatusPill();
            };

            ws.onclose = () => {
                if (ws !== streamWs) return;
                streamWs = null;
                streamWsReady = false;
                if (wsKeepAliveTimer) {
                    clearInterval(wsKeepAliveTimer);
                    wsKeepAliveTimer = null;
                }
                if (state.isListening) {
                    state.transportMode = 'sse_vad';
                    refreshStreamingStatusPill();
                    if (canUseChirp3WebSocket()) {
                        wsReconnectTimer = setTimeout(() => {
                            if (state.isListening && canUseChirp3WebSocket()) {
                                connectStreamWebSocket();
                            }
                        }, 4000);
                    }
                }
            };
        } catch (err) {
            streamWs = null;
            streamWsReady = false;
            state.transportMode = 'sse_vad';
        }
    }

    function closeStreamWebSocket(sendStop = true) {
        if (wsReconnectTimer) {
            clearTimeout(wsReconnectTimer);
            wsReconnectTimer = null;
        }
        if (wsKeepAliveTimer) {
            clearInterval(wsKeepAliveTimer);
            wsKeepAliveTimer = null;
        }
        if (streamWs) {
            const old = streamWs;
            streamWs = null;
            streamWsReady = false;
            try {
                if (sendStop && old.readyState === WebSocket.OPEN) {
                    const stopMsg = JSON.stringify({ type: 'stop' });
                    old.send(stopMsg);
                }
                old.close();
            } catch (_) {}
        }
    }

    function sendWsConfigUpdate() {
        if (streamWs && streamWs.readyState === WebSocket.OPEN && streamWsReady) {
            if (!canUseChirp3WebSocket()) {
                closeStreamWebSocket(true);
                state.transportMode = 'sse_vad';
                refreshStreamingStatusPill();
                return;
            }
            try {
                const cfgMsg = JSON.stringify({
                    type: 'config',
                    sourceLang: state.sourceLang,
                    targetLang: state.targetLang,
                    model: state.geminiModel || 'gemini-3-flash-preview',
                    enablePolish: true
                });
                streamWs.send(cfgMsg);
            } catch (_) {}
        } else if (state.isListening && canUseChirp3WebSocket()) {
            connectStreamWebSocket();
        }
    }

    // --- Option B: Pause-Aware Clause VAD WAV Slice -> Gemini Streaming SSE ---
    async function streamWavSliceOverSse(wavBytes) {
        if (!wavBytes || wavBytes.length < 1600 || !state.isListening) return;
        if (activeSseRequests >= MAX_CONCURRENT_SSE_REQUESTS) return;

        const mySeq = ++chunkSequenceCounter;
        const mySegId = 'sse_seg_' + mySeq + '_' + Date.now().toString(36);
        const isMiracleOnlySession = isMiracleLiveDetectActive && !state.isActive;
        activeSseRequests++;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), CLIENT_FETCH_TIMEOUT_MS);

        try {
            const base64Audio = uint8ArrayToBase64(wavBytes);
            if (!base64Audio || !state.isListening) return;

            const primarySourceLang = isMiracleOnlySession ? 'auto' : state.sourceLang;
            const primaryTargetLang = isMiracleOnlySession ? 'en' : state.targetLang;
            const payload = JSON.stringify({
                stream: true,
                model: state.geminiModel || 'gemini-3-flash-preview',
                sourceLang: primarySourceLang,
                targetLang: primaryTargetLang,
                audioBase64: base64Audio,
                mimeType: 'audio/wav',
                recentContext: isMiracleOnlySession ? [] : state.recentContext
            });

            let resp = null;
            try {
                resp = await fetch(TARGUMA_STREAM_HTTP_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                    body: payload,
                    signal: controller.signal
                });
            } catch (_) {
                const fallbackPayload = isMiracleOnlySession
                    ? JSON.stringify({
                        stream: true,
                        model: state.geminiModel || 'gemini-3-flash-preview',
                        sourceLang: (state.sourceLang && state.sourceLang !== 'en') ? state.sourceLang : 'am',
                        targetLang: 'en',
                        audioBase64: base64Audio,
                        mimeType: 'audio/wav',
                        recentContext: []
                    })
                    : payload;
                resp = await fetch(TARGUMA_FALLBACK_CF_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                    body: fallbackPayload,
                    signal: controller.signal
                });
            }

            if (!resp || !resp.ok) return;

            const handleClauseCompletion = (srcText, tgtText, latencyMs, usageMeta, modelUsed) => {
                if (latencyMs) state.lastLatencyMs = latencyMs;
                if (isMiracleOnlySession) {
                    lastSpeechDetectedAt = Date.now();
                    evaluateMiracleLiveMatch(srcText, tgtText);
                } else {
                    recordSessionUsageDelta({
                        usage: usageMeta || null,
                        modelId: modelUsed || state.geminiModel,
                        sourceText: srcText,
                        translatedText: tgtText,
                        incrementClause: true
                    });
                    commitFinalizedCaption(mySegId, srcText, tgtText, {
                        seq: mySeq,
                        polished: true
                    });
                }
            };

            const contentType = String(resp.headers.get('content-type') || '');
            if (contentType.includes('text/event-stream') && resp.body && typeof resp.body.getReader === 'function') {
                const reader = resp.body.getReader();
                const decoder = new TextDecoder();
                let buf = '';

                while (true) {
                    const step = await reader.read();
                    if (step.done) break;
                    buf += decoder.decode(step.value, { stream: true });
                    const lines = buf.split('\n');
                    buf = lines.pop() || '';

                    for (const line of lines) {
                        const trimmed = line.trim();
                        if (!trimmed.startsWith('data:')) continue;
                        const raw = trimmed.slice(5).trim();
                        if (!raw) continue;
                        try {
                            const evt = JSON.parse(raw);
                            if (evt.type === 'done' && !evt.isSilence && (evt.translatedText || evt.sourceText)) {
                                handleClauseCompletion(evt.sourceText, evt.translatedText, evt.latencyMs, evt.usage, evt.model);
                            }
                        } catch (_) {}
                    }
                }
            } else {
                const data = await resp.json();
                if (data && !data.isSilence && (data.translatedText || data.sourceText)) {
                    handleClauseCompletion(data.sourceText, data.translatedText, data.latencyMs, data.usage, data.model);
                }
            }
        } catch (err) {
            if (err && err.name !== 'AbortError') {
                console.debug('SSE clause notice:', err.message || err);
            }
        } finally {
            clearTimeout(timeoutId);
            activeSseRequests = Math.max(0, activeSseRequests - 1);
        }
    }

    // --- Process Each 100ms 16kHz Int16 PCM Frame ---
    let vadTracker = { spokenMs: 0, trailingPauseMs: 0, totalMs: 0, sustainedActiveMs: 0 };

    function handlePcm16Frame(int16Frame) {
        if (!state.isListening || !int16Frame || int16Frame.length === 0) return;

        const frameDurationMs = (int16Frame.length / TARGET_SAMPLE_RATE) * 1000;
        const rms = computeInt16Rms(int16Frame);
        const now = Date.now();

        if (rms >= SPEECH_RMS_THRESHOLD) {
            sustainedSpeechMs += frameDurationMs;
            if (sustainedSpeechMs >= MIN_SUSTAINED_SPEECH_MS) {
                lastSpeechDetectedAt = now;
                lastActiveVoiceFrameAt = now;
            }
        } else {
            sustainedSpeechMs = 0;
        }

        // Route 1: Real-Time Chirp 3 Immutable-Clause WebSocket
        if (streamWs && streamWs.readyState === WebSocket.OPEN && streamWsReady && canUseChirp3WebSocket()) {
            const inVoiceOrHangover =
                sustainedSpeechMs >= MIN_SUSTAINED_SPEECH_MS ||
                (lastActiveVoiceFrameAt > 0 && (now - lastActiveVoiceFrameAt) <= WS_POST_SPEECH_HANGOVER_MS);

            if (inVoiceOrHangover) {
                let sentFramesCount = 0;
                if (lookbehindPcmFrames.length > 0) {
                    for (const prev of lookbehindPcmFrames) {
                        try {
                            streamWs.send(prev.buffer.slice(prev.byteOffset, prev.byteOffset + prev.byteLength));
                            sentFramesCount++;
                        } catch (_) {}
                    }
                    lookbehindPcmFrames = [];
                }
                try {
                    streamWs.send(int16Frame.buffer.slice(int16Frame.byteOffset, int16Frame.byteOffset + int16Frame.byteLength));
                    sentFramesCount++;
                } catch (_) {}
                if (sentFramesCount > 0) {
                    recordSessionUsageDelta({ localAudioDeltaSec: (sentFramesCount * frameDurationMs) / 1000 });
                }
            } else {
                lookbehindPcmFrames.push(int16Frame);
                if (lookbehindPcmFrames.length > WS_PRE_SPEECH_LOOKBEHIND_FRAMES) {
                    lookbehindPcmFrames.shift();
                }
                // Proactive seamless WebSocket rollover during a quiet gap every ~22 minutes
                // so Cloud Run connection timeouts NEVER degrade 1-2+ hour services into Option B!
                if (
                    streamWsOpenedAt > 0 &&
                    (now - streamWsOpenedAt) >= WS_PROACTIVE_REFRESH_MS &&
                    lastActiveVoiceFrameAt > 0 &&
                    (now - lastActiveVoiceFrameAt) >= 1600
                ) {
                    streamWsOpenedAt = now;
                    connectStreamWebSocket();
                }
            }
            return;
        }

        // Route 2: Smart Clause-Aware VAD Ring Buffer -> Gemini Streaming SSE
        vadSliceSamples.push(int16Frame);
        vadSliceSampleCount += int16Frame.length;
        const vadThresholds = (isMiracleLiveDetectActive && !state.isActive)
            ? { minClauseSpeechMs: 1350, breathPauseMs: 240, maxSliceMs: 3400 }
            : null;
        vadTracker = evaluateVadEndpointState(vadTracker, rms, frameDurationMs, vadThresholds);

        if (vadTracker.totalMs === 0 && !vadTracker.shouldFlush) {
            while (vadSliceSamples.length > WS_PRE_SPEECH_LOOKBEHIND_FRAMES) {
                const dropped = vadSliceSamples.shift();
                vadSliceSampleCount -= dropped.length;
            }
            return;
        }

        if (vadTracker.shouldFlush && vadSliceSampleCount > 0) {
            const combined = new Int16Array(vadSliceSampleCount);
            let offset = 0;
            for (const chunk of vadSliceSamples) {
                combined.set(chunk, offset);
                offset += chunk.length;
            }

            if (vadTracker.keepOverlap && combined.length > VAD_OVERLAP_SAMPLES) {
                const overlapTail = combined.slice(combined.length - VAD_OVERLAP_SAMPLES);
                vadSliceSamples = [overlapTail];
                vadSliceSampleCount = overlapTail.length;
            } else {
                vadSliceSamples = [];
                vadSliceSampleCount = 0;
            }

            vadTracker = { spokenMs: 0, trailingPauseMs: 0, totalMs: 0, sustainedActiveMs: 0 };
            const wavBytes = encodePcm16ToWavBytes(combined, TARGET_SAMPLE_RATE);
            streamWavSliceOverSse(wavBytes);
        }
    }

    // --- Fast Text Retranslation when User Swaps Target Language ---
    async function translateTargumaPhrase(rawText, sourceLang, targetLang) {
        const cleanText = String(rawText || '').trim();
        if (!cleanText) return '';
        if (sourceLang === targetLang) {
            return formatGeminiTranslationToHtml(cleanText, targetLang, cleanText);
        }

        const activeModel = state.geminiModel || 'gemini-3-flash-preview';
        const cacheKey = activeModel + ':' + sourceLang + ':' + targetLang + ':' + cleanText;
        if (translationCache.has(cacheKey)) {
            return translationCache.get(cacheKey);
        }

        try {
            const bodyStr = JSON.stringify({
                mode: 'nmt',
                model: activeModel,
                sourceLang,
                targetLang,
                text: cleanText
            });

            let resp = null;
            try {
                resp = await fetch(TARGUMA_STREAM_HTTP_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                    body: bodyStr
                });
            } catch (_) {
                resp = await fetch(TARGUMA_FALLBACK_CF_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                    body: bodyStr
                });
            }

            if (resp && resp.ok) {
                const data = await resp.json();
                if (data && data.translatedText) {
                    const finalHtml = formatGeminiTranslationToHtml(data.translatedText, targetLang, cleanText);
                    if (translationCache.size > 300) {
                        const firstKey = translationCache.keys().next().value;
                        translationCache.delete(firstKey);
                    }
                    translationCache.set(cacheKey, finalHtml);
                    return finalHtml;
                }
            }
        } catch (err) {
            console.debug('Retranslate notice:', err);
        }
        return '';
    }

    // --- Unified 16kHz PCM Audio Pipeline (Mic, Browser Tab YouTube Audio, or Local File Replay) ---
    async function attachWebAudioPipeline(inputSourceMode) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;

        if (!audioContext || audioContext.state === 'closed') {
            try {
                audioContext = new AudioCtx({ sampleRate: TARGET_SAMPLE_RATE });
            } catch (_) {
                audioContext = new AudioCtx();
            }
        }
        if (audioContext.state === 'suspended') {
            try { await audioContext.resume(); } catch (_) {}
        }

        if (inputSourceMode === 'file') {
            const audioEl = document.getElementById('targuma-replay-audio');
            if (!audioEl || !audioEl.src) {
                updateStatusBanner('Choose an audio or video clip in Settings below to start replay.', 'idle');
                return false;
            }
            if (!fileMediaElementSource) {
                fileMediaElementSource = audioContext.createMediaElementSource(audioEl);
            }
            sourceAudioNode = fileMediaElementSource;
            try { sourceAudioNode.connect(audioContext.destination); } catch (_) {}
            try { await audioEl.play(); } catch (_) {}
        } else if (inputSourceMode === 'tab') {
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getDisplayMedia !== 'function') {
                updateStatusBanner('Browser Tab Audio capture requires a desktop browser (Chrome/Edge). Use File Replay on mobile.', 'error');
                return false;
            }
            mediaStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });
            const audioTracks = mediaStream.getAudioTracks();
            if (!audioTracks || audioTracks.length === 0) {
                mediaStream.getTracks().forEach(t => t.stop());
                mediaStream = null;
                updateStatusBanner('No tab audio shared. Select a browser tab and enable "Also share tab audio".', 'error');
                return false;
            }
            audioTracks[0].addEventListener('ended', () => {
                if (state.isListening) stopLocalListening(true);
            });
            const audioOnlyStream = new MediaStream(audioTracks);
            sourceAudioNode = audioContext.createMediaStreamSource(audioOnlyStream);
        } else {
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
                return false;
            }
            mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    sampleRate: TARGET_SAMPLE_RATE,
                    echoCancellation: true,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });
            sourceAudioNode = audioContext.createMediaStreamSource(mediaStream);
        }

        analyserNode = audioContext.createAnalyser();
        analyserNode.fftSize = 512;
        sourceAudioNode.connect(analyserNode);

        const meterBytes = new Uint8Array(analyserNode.frequencyBinCount);
        const updateMeter = () => {
            if (!state.isListening || !analyserNode) return;
            analyserNode.getByteTimeDomainData(meterBytes);
            let sumSq = 0;
            for (let i = 0; i < meterBytes.length; i++) {
                const norm = (meterBytes[i] - 128) / 128;
                sumSq += norm * norm;
            }
            updateMicLevelIndicator(Math.sqrt(sumSq / meterBytes.length));
            levelMeterRaf = requestAnimationFrame(updateMeter);
        };
        levelMeterRaf = requestAnimationFrame(updateMeter);

        const actualRate = audioContext.sampleRate || TARGET_SAMPLE_RATE;
        let pendingInt16 = new Int16Array(0);

        function pushFloat32Samples(floatChunk) {
            const downsampled = downsampleFloat32ToInt16Pcm(floatChunk, actualRate, TARGET_SAMPLE_RATE);
            if (downsampled.length === 0) return;

            const merged = new Int16Array(pendingInt16.length + downsampled.length);
            merged.set(pendingInt16, 0);
            merged.set(downsampled, pendingInt16.length);

            let offset = 0;
            while (offset + PCM_FRAME_SAMPLES <= merged.length) {
                handlePcm16Frame(merged.slice(offset, offset + PCM_FRAME_SAMPLES));
                offset += PCM_FRAME_SAMPLES;
            }
            pendingInt16 = merged.slice(offset);
        }

        silentSinkGain = audioContext.createGain();
        silentSinkGain.gain.value = 0;
        silentSinkGain.connect(audioContext.destination);

        let workletAttached = false;
        if (audioContext.audioWorklet && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            try {
                const workletCode = [
                    'class TargumaPcmProcessor extends AudioWorkletProcessor {',
                    '  process(inputs) {',
                    '    const ch = inputs && inputs[0] && inputs[0][0];',
                    '    if (ch && ch.length > 0) {',
                    '      this.port.postMessage(ch.slice(0));',
                    '    }',
                    '    return true;',
                    '  }',
                    '}',
                    'registerProcessor("targuma-pcm-processor", TargumaPcmProcessor);'
                ].join('\n');
                const blobUrl = URL.createObjectURL(new Blob([workletCode], { type: 'application/javascript' }));
                await audioContext.audioWorklet.addModule(blobUrl);
                URL.revokeObjectURL(blobUrl);

                pcmWorkletNode = new AudioWorkletNode(audioContext, 'targuma-pcm-processor');
                pcmWorkletNode.port.onmessage = (ev) => {
                    if (ev.data) pushFloat32Samples(ev.data);
                };
                sourceAudioNode.connect(pcmWorkletNode);
                pcmWorkletNode.connect(silentSinkGain);
                workletAttached = true;
            } catch (_) {
                workletAttached = false;
            }
        }

        if (!workletAttached && typeof audioContext.createScriptProcessor === 'function') {
            scriptProcessorNode = audioContext.createScriptProcessor(2048, 1, 1);
            scriptProcessorNode.onaudioprocess = (ev) => {
                if (!state.isListening) return;
                const ch = ev.inputBuffer.getChannelData(0);
                if (ch && ch.length > 0) {
                    pushFloat32Samples(new Float32Array(ch));
                }
            };
            sourceAudioNode.connect(scriptProcessorNode);
            scriptProcessorNode.connect(silentSinkGain);
        }

        return true;
    }

    async function startMultimodalAudioStream(overrideInputMode) {
        stopMultimodalAudioStream(false);
        lookbehindPcmFrames = [];
        vadSliceSamples = [];
        vadSliceSampleCount = 0;
        vadTracker = { spokenMs: 0, trailingPauseMs: 0, totalMs: 0, sustainedActiveMs: 0 };
        sustainedSpeechMs = 0;
        lastActiveVoiceFrameAt = 0;

        if (canUseChirp3WebSocket()) {
            connectStreamWebSocket();
        } else {
            state.transportMode = 'sse_vad';
        }

        const effectiveMode = overrideInputMode || state.audioInputMode || 'microphone';
        try {
            const ok = await attachWebAudioPipeline(effectiveMode);
            if (!ok) {
                closeStreamWebSocket(true);
                return false;
            }
            return true;
        } catch (err) {
            console.warn('Audio capture start error:', err);
            closeStreamWebSocket(true);
            return false;
        }
    }

    function stopMultimodalAudioStream(pauseReplayFile = true) {
        closeStreamWebSocket(true);

        if (levelMeterRaf) {
            cancelAnimationFrame(levelMeterRaf);
            levelMeterRaf = null;
        }
        if (pcmWorkletNode) {
            try {
                pcmWorkletNode.port.onmessage = null;
                pcmWorkletNode.disconnect();
            } catch (_) {}
            pcmWorkletNode = null;
        }
        if (scriptProcessorNode) {
            try {
                scriptProcessorNode.onaudioprocess = null;
                scriptProcessorNode.disconnect();
            } catch (_) {}
            scriptProcessorNode = null;
        }
        if (silentSinkGain) {
            try { silentSinkGain.disconnect(); } catch (_) {}
            silentSinkGain = null;
        }
        if (analyserNode) {
            try { analyserNode.disconnect(); } catch (_) {}
            analyserNode = null;
        }
        if (sourceAudioNode && sourceAudioNode !== fileMediaElementSource) {
            try { sourceAudioNode.disconnect(); } catch (_) {}
            sourceAudioNode = null;
        }
        if (mediaStream) {
            try {
                mediaStream.getTracks().forEach(track => track.stop());
            } catch (_) {}
            mediaStream = null;
        }
        if (pauseReplayFile && state.audioInputMode === 'file') {
            const audioEl = document.getElementById('targuma-replay-audio');
            if (audioEl && !audioEl.paused) {
                try { audioEl.pause(); } catch (_) {}
            }
        }
        if (audioContext && state.audioInputMode !== 'file') {
            try { audioContext.close(); } catch (_) {}
            audioContext = null;
            fileMediaElementSource = null;
        }
        state.transportMode = 'idle';
        updateMicLevelIndicator(0);
    }

    function updateMicLevelIndicator(rms) {
        const boost = Math.min(1.65, 1 + rms * 4.2);
        const scaleStr = state.isListening ? ('scale(' + boost.toFixed(2) + ')') : 'scale(1)';
        const dot = document.getElementById('targuma-live-dot');
        if (dot && state.isListening) {
            dot.style.transform = scaleStr;
        }
        const miracleDot = document.getElementById('miracle-live-mic-dot');
        if (miracleDot) {
            miracleDot.style.transform = scaleStr;
        }
    }

    function refreshStreamingStatusPill() {
        if (!state.isListening) return;
        const srcLabel = LANGUAGE_META[state.sourceLang]?.short || state.sourceLang;
        const tgtLabel = LANGUAGE_META[state.targetLang]?.short || state.targetLang;
        const sourcePrefix =
            state.audioInputMode === 'tab' ? 'Listening to Tab Audio' :
            state.audioInputMode === 'file' ? 'Replaying Audio' : 'Listening';
        updateStatusBanner(sourcePrefix + ' • ' + srcLabel + ' → ' + tgtLabel, 'listening');
    }

    // --- Smart Idle & Forgotten-Listener Guardrail ---
    function startIdleProtectionWatchdog() {
        stopIdleProtectionWatchdog();
        lastSpeechDetectedAt = Date.now();
        sessionStartedAt = Date.now();

        idleWatchdogInterval = setInterval(() => {
            if (!state.isListening) return;
            const now = Date.now();

            const silenceLimit = state.roomMode === 'broadcast' ? 5 * 60 * 1000 : SILENCE_AUTO_PAUSE_MS;
            if (now - lastSpeechDetectedAt >= silenceLimit) {
                const mins = Math.round(silenceLimit / 60000);
                stopLocalListening(false);
                updateStatusBanner(
                    'Listening paused automatically after ' + mins + ' minutes of silence. Tap "Start Listening" to resume.',
                    'idle'
                );
                return;
            }

            if (now - sessionStartedAt >= MAX_SESSION_DURATION_MS) {
                const maxHrs = Math.round(MAX_SESSION_DURATION_MS / (60 * 60 * 1000));
                stopLocalListening(false, false, true);
                updateStatusBanner(
                    'Session paused after ' + maxHrs + ' hours of continuous listening. Tap "Start Listening" to continue.',
                    'idle'
                );
            }
        }, 10000);
    }

    function stopIdleProtectionWatchdog() {
        if (idleWatchdogInterval) {
            clearInterval(idleWatchdogInterval);
            idleWatchdogInterval = null;
        }
        if (hiddenTabTimer) {
            clearTimeout(hiddenTabTimer);
            hiddenTabTimer = null;
        }
    }

    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
            if (!state.isListening || state.roomMode === 'broadcast' || state.audioInputMode !== 'microphone') return;
            if (document.visibilityState === 'hidden') {
                clearTimeout(hiddenTabTimer);
                hiddenTabTimer = setTimeout(() => {
                    if (document.visibilityState === 'hidden' && state.isListening && state.roomMode !== 'broadcast' && state.audioInputMode === 'microphone') {
                        stopLocalListening(false);
                        updateStatusBanner(
                            'Listening paused while app was in the background. Tap "Start Listening" to resume.',
                            'idle'
                        );
                    }
                }, HIDDEN_TAB_AUTO_PAUSE_MS);
            } else {
                clearTimeout(hiddenTabTimer);
                hiddenTabTimer = null;
            }
        });
    }

    if (typeof window !== 'undefined') {
        window.onAndroidAudioPermissionResult = function (granted) {
            if (granted && (state.isActive || isMiracleLiveDetectActive)) {
                startLocalListening();
            } else if (!granted) {
                updateStatusBanner('Microphone permission was denied. Please enable Microphone access in Settings.', 'error');
                if (isMiracleLiveDetectActive) {
                    stopMiracleLiveIdentification('Microphone permission was denied. Please allow Microphone access in Settings.');
                }
            }
        };
    }

    // --- Start / Stop Listening ---
    async function startLocalListening() {
        const isMiracleOnlySession = isMiracleLiveDetectActive && !state.isActive;
        const effectiveInputMode = isMiracleOnlySession ? 'microphone' : (state.audioInputMode || 'microphone');

        if (effectiveInputMode === 'microphone' && window.AndroidTargumaBridge && typeof window.AndroidTargumaBridge.hasAudioPermission === 'function') {
            if (!window.AndroidTargumaBridge.hasAudioPermission()) {
                updateStatusBanner('Requesting microphone permission...', 'listening');
                if (isMiracleLiveDetectActive) {
                    renderMiracleVoiceStatusUI('listening_initial', {
                        customHeader: 'Requesting microphone permission...'
                    });
                }
                window.AndroidTargumaBridge.requestAudioPermission();
                return;
            }
        }

        stopLocalListening(false, true, false);

        state.isListening = true;
        state.lastLatencyMs = 0;
        if (!isMiracleOnlySession) {
            resetSessionUsage();
            closeSessionSummaryModal();
        }
        requestWakeLock();
        updateTargumaControlsUI();
        renderCaptionsStage(false);
        refreshStreamingStatusPill();

        const audioStreamStarted = await startMultimodalAudioStream(effectiveInputMode);
        if (!audioStreamStarted) {
            state.isListening = false;
            updateTargumaControlsUI();
            renderCaptionsStage(false);
            if (effectiveInputMode === 'microphone') {
                updateStatusBanner('Could not access microphone. Please grant microphone permission and try again.', 'error');
            }
            if (isMiracleLiveDetectActive) {
                stopMiracleLiveIdentification('Could not access microphone. Please allow microphone access in your browser or device settings and try again.');
            }
            return;
        }

        startIdleProtectionWatchdog();
        if (window.momAnalytics) {
            window.momAnalytics.trackEvent('targuma_session_start', {
                source_lang: state.sourceLang || 'am',
                target_lang: state.targetLang || 'en',
                model_id: state.geminiModel || 'gemini-3-flash-preview',
                input_mode: effectiveInputMode,
                is_miracle_detect: Boolean(isMiracleOnlySession)
            });
        }
    }

    function stopLocalListening(updateBanner = true, keepMiracleFlag = false, showSummaryIfMeaningful = false) {
        const wasListening = state.isListening;
        const isMiracleOnlySession = isMiracleLiveDetectActive && !state.isActive;
        state.isListening = false;
        state.liveDraft = null;
        stopIdleProtectionWatchdog();
        stopMultimodalAudioStream(true);
        releaseWakeLock();
        updateTargumaControlsUI();
        renderCaptionsStage(false);
        if (updateBanner) {
            updateStatusBanner(DEFAULT_IDLE_STATUS, 'idle');
        }
        if (!keepMiracleFlag && isMiracleLiveDetectActive && !state.isActive) {
            isMiracleLiveDetectActive = false;
            syncMiracleVoiceDetectButtonUI(false);
            renderMiracleVoiceStatusUI('hidden');
        }
        if (showSummaryIfMeaningful && wasListening && !isMiracleOnlySession && state.isActive) {
            const u = state.sessionUsage || createEmptySessionUsage();
            u.endedAt = Date.now();
            const elapsedMs = u.startedAt ? Math.max(0, u.endedAt - u.startedAt) : 0;
            if (elapsedMs >= 10000 || (u.clauseCount || 0) >= 1) {
                openSessionSummaryModal();
            }
        }
    }

    // --- Optional URL-triggered Firestore Viewer Support (UI hidden per user preference) ---
    function getFirestoreRoomRef(roomCode) {
        if (typeof firebase === 'undefined' || !firebase.firestore) return null;
        const cleanCode = String(roomCode || 'oakland').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'oakland';
        return firebase.firestore().collection('targuma_sessions').doc(cleanCode);
    }

    async function publishToFirestoreRoom() {
        if (state.roomMode !== 'broadcast') return;
        const docRef = getFirestoreRoomRef(state.roomCode);
        if (!docRef) return;

        const visibleCaptions = state.captions.slice(-(state.maxLines || 3)).map(c => ({
            id: c.id,
            sourceText: c.sourceText,
            rawTarget: c.rawTarget,
            translatedHtml: c.translatedHtml,
            polished: Boolean(c.polished),
            sourceLang: c.sourceLang,
            targetLang: c.targetLang,
            timestamp: c.timestamp
        }));

        const payload = {
            roomCode: state.roomCode,
            sourceLang: state.sourceLang,
            targetLang: state.targetLang,
            selectedIconId: state.selectedIconId,
            maxLines: state.maxLines,
            captions: visibleCaptions,
            liveDraft: null,
            updatedAt: Date.now()
        };

        try {
            await docRef.set(payload, { merge: true });
        } catch (err) {
            console.debug('Firestore sync note:', err.message);
        }
    }

    function connectAsParishViewer(roomCode) {
        disconnectFirestoreRoom();
        stopLocalListening(false);

        state.roomCode = String(roomCode || state.roomCode || 'oakland').trim().toLowerCase();
        state.roomMode = 'viewer';
        requestWakeLock();
        updateTargumaControlsUI();

        const docRef = getFirestoreRoomRef(state.roomCode);
        if (!docRef) {
            updateStatusBanner('Live stream unavailable offline.', 'error');
            return;
        }

        updateStatusBanner('Connected • Waiting for live captions...', 'viewer');

        firestoreUnsubscribe = docRef.onSnapshot((docSnap) => {
            if (!docSnap.exists) return;
            const data = docSnap.data() || {};
            if (Array.isArray(data.captions)) {
                state.captions = data.captions.slice(-(state.maxLines || 3));
            } else if (Array.isArray(data.slots)) {
                state.captions = data.slots.filter(Boolean).slice(-(state.maxLines || 3));
            }
            if (data.selectedIconId && TARGUMA_ICONS.some(i => i.id === data.selectedIconId)) {
                state.selectedIconId = data.selectedIconId;
                updateStageIcon();
            }
            updateStatusBanner('Live Sanctuary Captions', 'listening');
            renderCaptionsStage(true);
        }, (err) => {
            console.warn('Firestore viewer subscription error:', err);
        });
    }

    function disconnectFirestoreRoom() {
        if (firestoreUnsubscribe) {
            firestoreUnsubscribe();
            firestoreUnsubscribe = null;
        }
    }

    // --- UI Construction & Rendering ---
    function supportsTabAudioCapture() {
        const isAndroidWebView = Boolean(window.AndroidTargumaBridge);
        return Boolean(!isAndroidWebView && typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === 'function');
    }

    function buildGroupedModelOptionsHtml() {
        const groups = [];
        const byGroup = new Map();
        for (const m of GEMINI_MODELS) {
            const gName = m.group || 'Models';
            if (!byGroup.has(gName)) {
                byGroup.set(gName, []);
                groups.push(gName);
            }
            byGroup.get(gName).push(m);
        }
        return groups.map(gName => {
            const opts = byGroup.get(gName)
                .map(m => '<option value="' + escapeHtml(m.id) + '">' + escapeHtml(m.label) + '</option>')
                .join('');
            return '<optgroup label="' + escapeHtml(gName) + '">' + opts + '</optgroup>';
        }).join('');
    }

    function syncZellePlatformVisibility(rootEl) {
        const scope = rootEl || document;
        const hideZelle = isAndroidNativeWebView();
        scope.querySelectorAll('.targuma-web-only-zelle, .web-only-zelle').forEach(el => {
            el.classList.toggle('hidden', hideZelle);
        });
    }

    function openCostSupportModal() {
        const modal = document.getElementById('targuma-cost-modal');
        if (!modal) return;
        updateCostIndicatorUI();
        syncZellePlatformVisibility(modal);
        modal.style.display = 'block';
    }

    function closeCostSupportModal() {
        const modal = document.getElementById('targuma-cost-modal');
        if (modal) modal.style.display = 'none';
    }

    function openSessionSummaryModal() {
        const modal = document.getElementById('targuma-session-summary-modal');
        if (!modal) return;
        const u = state.sessionUsage || createEmptySessionUsage();
        const spec = getModelSpecById(state.geminiModel);
        const wallDurationMs = u.startedAt ? Math.max(0, (u.endedAt || Date.now()) - u.startedAt) : 0;
        const activeSttSec = Math.max(u.serverReportedSttSeconds || 0, u.localStreamedAudioSeconds || 0);
        const durationMs = Math.max(wallDurationMs, activeSttSec * 1000);

        const costVal = modal.querySelector('#targuma-summary-cost-val');
        const metaVal = modal.querySelector('#targuma-summary-meta-val');
        const feedbackPane = modal.querySelector('#targuma-summary-feedback-pane');
        const feedbackToggle = modal.querySelector('#targuma-summary-feedback-toggle');
        const feedbackStatus = modal.querySelector('#targuma-summary-feedback-status');
        const feedbackNote = modal.querySelector('#targuma-summary-feedback-note');
        const feedbackSubmit = modal.querySelector('#targuma-summary-feedback-submit');

        if (costVal) costVal.textContent = formatCostUsd(u.estimatedCostUsd);
        if (metaVal) {
            const count = u.clauseCount || 0;
            const clauseLabel = count === 1 ? '1 clause' : (count + ' clauses');
            metaVal.textContent =
                formatSessionDuration(durationMs) + ' • ' + clauseLabel + ' • ' + spec.shortLabel;
        }
        if (feedbackPane) feedbackPane.classList.add('hidden');
        if (feedbackToggle) feedbackToggle.classList.remove('hidden');
        if (feedbackStatus) {
            feedbackStatus.textContent = '';
            feedbackStatus.classList.add('hidden');
        }
        if (feedbackNote) feedbackNote.value = '';
        if (feedbackSubmit) {
            feedbackSubmit.disabled = false;
            feedbackSubmit.textContent = 'Share Anonymized Transcript';
        }

        syncZellePlatformVisibility(modal);
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    }

    function closeSessionSummaryModal() {
        const modal = document.getElementById('targuma-session-summary-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    }

    function ensureTargumaDOM() {
        let container = document.getElementById('targuma-view');
        if (container) return container;

        const mainContentEl = document.querySelector('.main-content');
        if (!mainContentEl) return null;

        container = document.createElement('section');
        container.id = 'targuma-view';
        container.className = 'targuma-view hidden';
        container.setAttribute('aria-live', 'polite');

        const currentIcon = TARGUMA_ICONS.find(i => i.id === state.selectedIconId) || TARGUMA_ICONS[0];
        const isIconHidden = state.selectedIconId === 'none';
        const modelOptionsHtml = buildGroupedModelOptionsHtml();
        const iconOptionsHtml = TARGUMA_ICONS.map(icon => '<option value="' + icon.id + '">' + icon.titleEnglish + '</option>').join('');
        const tabAudioOptionHtml = supportsTabAudioCapture()
            ? '<option value="tab">Browser Tab Audio</option>'
            : '';
        const zelleHiddenClass = isAndroidNativeWebView() ? ' hidden' : '';

        container.innerHTML = `
            <!-- Top Sanctuary Control Bar (Clean & Focused) -->
            <div class="targuma-toolbar" id="targuma-toolbar">
                <div class="targuma-toolbar-row targuma-toolbar-primary">
                    <div class="targuma-brand-group">
                        <div class="targuma-brand-badge" title="Targuma Live Sermon & Announcement Interpreter">
                            <span class="targuma-live-dot" id="targuma-live-dot"></span>
                            <span class="targuma-title-text">Targuma: Live Translations</span>
                        </div>
                        <button type="button" id="targuma-info-btn" class="targuma-info-btn" title="About Targuma" aria-label="About Targuma">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                            </svg>
                        </button>
                    </div>

                    <div class="targuma-lang-switcher">
                        <label class="targuma-sr-only" for="targuma-source-lang">Spoken Input Language</label>
                        <select id="targuma-source-lang" class="targuma-select" title="Spoken Language (Input)">
                            <option value="am">አማርኛ (Amharic)</option>
                            <option value="ti">ትግርኛ (Tigrinya)</option>
                            <option value="en">English</option>
                            <option value="es">Español (Spanish)</option>
                        </select>

                        <button type="button" id="targuma-swap-langs-btn" class="targuma-icon-btn" title="Swap Input & Output Languages (⇄)" aria-label="Swap Input and Output Languages">
                            ⇄
                        </button>

                        <label class="targuma-sr-only" for="targuma-target-lang">Caption Output Language</label>
                        <select id="targuma-target-lang" class="targuma-select" title="Caption Language (Output)">
                            <option value="en">English</option>
                            <option value="am">አማርኛ (Amharic)</option>
                            <option value="ti">ትግርኛ (Tigrinya)</option>
                            <option value="es">Español (Spanish)</option>
                        </select>
                    </div>

                    <div class="targuma-caption-size-control">
                        <label for="targuma-font-slider">Caption Size: <span id="targuma-font-size-val">${state.fontSizePx}px</span></label>
                        <div class="targuma-slider-wrap">
                            <button type="button" id="targuma-font-dec" class="targuma-mini-btn" aria-label="Decrease Caption Font Size">A-</button>
                            <input type="range" id="targuma-font-slider" min="18" max="64" value="${state.fontSizePx}" />
                            <button type="button" id="targuma-font-inc" class="targuma-mini-btn" aria-label="Increase Caption Font Size">A+</button>
                        </div>
                    </div>

                    <div class="targuma-action-group">
                        <div class="targuma-cost-pill" id="targuma-cost-pill" title="Estimated live AI & speech translation cost for this session">
                            <span class="targuma-cost-text" id="targuma-cost-text">Est. Cost: $0.00</span>
                            <button type="button" id="targuma-cost-info-btn" class="targuma-cost-info-btn" title="About Targuma Cost & Supporting Our Parish" aria-label="About Targuma Cost & Supporting Our Parish">$</button>
                        </div>

                        <button type="button" id="targuma-mic-btn" class="targuma-mic-btn">
                            <svg class="targuma-mic-svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/>
                            </svg>
                            <span id="targuma-mic-btn-label">Start Listening</span>
                        </button>

                        <button type="button" id="targuma-settings-toggle-btn" class="targuma-icon-btn" title="Customize Display, Icon, Model & Audio Source" aria-label="Targuma Settings">
                            ⚙
                        </button>

                        <button type="button" id="targuma-tv-zen-btn" class="targuma-icon-btn" title="Hide Controls" aria-label="Hide Controls">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
                            </svg>
                        </button>

                        <button type="button" id="targuma-exit-btn" class="targuma-icon-btn targuma-exit-btn" title="Exit Targuma Mode" aria-label="Exit Targuma Mode">
                            ✕
                        </button>
                    </div>
                </div>

                <!-- Collapsible Display & Audio Settings Drawer -->
                <div class="targuma-toolbar-drawer hidden" id="targuma-toolbar-drawer">
                    <div class="targuma-drawer-grid">
                        <div class="targuma-setting-item">
                            <label for="targuma-display-mode-select">Caption Style</label>
                            <select id="targuma-display-mode-select" class="targuma-select">
                                <option value="target">Target Language Only</option>
                                <option value="bilingual">Bilingual Stacked</option>
                            </select>
                        </div>

                        <div class="targuma-setting-item">
                            <label for="targuma-lines-select">Visible Lines</label>
                            <select id="targuma-lines-select" class="targuma-select">
                                <option value="2">2 Lines</option>
                                <option value="3">3 Lines</option>
                                <option value="4">4 Lines</option>
                            </select>
                        </div>

                        <div class="targuma-setting-item">
                            <label for="targuma-icon-select">Icon</label>
                            <select id="targuma-icon-select" class="targuma-select">
                                ${iconOptionsHtml}
                            </select>
                        </div>

                        <div class="targuma-setting-item">
                            <label for="targuma-audio-source-select">Audio Input Source</label>
                            <select id="targuma-audio-source-select" class="targuma-select" title="Select Device Microphone, Browser Tab Audio, or Audio / Video File">
                                <option value="microphone">Device Microphone</option>
                                ${tabAudioOptionHtml}
                                <option value="file">Audio / Video File</option>
                            </select>
                        </div>

                        <div class="targuma-setting-item">
                            <label for="targuma-model-select">Model</label>
                            <div class="targuma-model-stage-controls">
                                <select id="targuma-model-select" class="targuma-select targuma-model-select" title="Select AI Translation Model">
                                    ${modelOptionsHtml}
                                </select>
                                <button type="button" id="targuma-clear-captions-btn" class="targuma-mini-btn" title="Clear Screen Captions">Clear</button>
                            </div>
                        </div>
                    </div>

                    <!-- Local Audio / Video File Replay Bar (Visible when Audio Input Source = File Replay) -->
                    <div class="targuma-file-replay-bar hidden" id="targuma-file-replay-bar">
                        <label class="targuma-mini-btn targuma-file-upload-label" for="targuma-replay-file-input">
                            Choose Sermon / Miracle Clip
                        </label>
                        <input type="file" id="targuma-replay-file-input" accept="audio/*,video/*" class="targuma-sr-only" />
                        <span class="targuma-file-replay-name" id="targuma-file-replay-name">No clip selected</span>
                        <audio id="targuma-replay-audio" controls preload="metadata" class="targuma-replay-audio"></audio>
                    </div>
                </div>
            </div>

            <button type="button" id="targuma-restore-toolbar-btn" class="targuma-restore-toolbar-btn hidden" title="Show Controls">
                Show Controls
            </button>

            <div class="targuma-sanctuary-stage ${isIconHidden ? 'icon-hidden' : ''}" id="targuma-sanctuary-stage">
                <div class="targuma-icon-frame ${isIconHidden ? 'hidden' : ''}" id="targuma-icon-frame">
                    <img id="targuma-stage-icon" src="${currentIcon.src || 'img/With-her-beloved-Son.png'}" alt="${escapeHtml(currentIcon.titleEnglish)}" class="targuma-stage-icon" title="Click to cycle Orthodox icon" />
                </div>

                <div class="targuma-stage-main" id="targuma-stage-main">
                    <div class="targuma-status-pill hidden" id="targuma-status-pill"></div>

                    <div class="targuma-captions-viewport" id="targuma-captions-viewport" style="--targuma-font-size: ${state.fontSizePx}px;">
                        <div class="targuma-captions-list" id="targuma-captions-list">
                        </div>
                    </div>
                </div>
            </div>

            <!-- About Targuma Modal -->
            <div id="targuma-info-modal" class="modal">
                <div class="modal-content targuma-info-modal-content">
                    <span class="close-button" id="close-targuma-info-modal">&times;</span>
                    <h3>Targuma: Live Translated Captions</h3>
                    <p>
                        Targuma bridges the language barrier in our parishes by providing live captions and translations during sermons, readings, and announcements.
                    </p>
                    <p>
                        <strong>How to Use:</strong> Choose the spoken language and your desired caption language, then tap <strong>Start Listening</strong>. Open <strong>Settings (⚙)</strong> to switch between Google Gemini and Anthropic Claude models, adjust visible lines, or test with an audio/video file.
                    </p>
                    <p>
                        <strong>Historical Context:</strong> In the ancient Second Temple period and synagogue tradition, when Hebrew Scriptures were read aloud, an appointed priest or translator would translate the text live on the spot into the congregation's spoken lingua franca (Aramaic)—a practice known as a <em>Targum</em> (translation/interpretation), from which this feature takes its name.
                    </p>
                </div>
            </div>

            <!-- Cost & Parish Support Modal ($ button next to Est. Cost) -->
            <div id="targuma-cost-modal" class="modal">
                <div class="modal-content targuma-info-modal-content targuma-cost-modal-content">
                    <span class="close-button" id="close-targuma-cost-modal">&times;</span>
                    <h3>Free Parish Ministry &amp; Live Cost Estimate</h3>
                    <p>
                        <strong>Targuma is 100% free</strong> for all faithful and parishes, offered as a ministry of <strong>Oakland Debre Meheret St. Michael EOTC</strong>. The live counter estimates real-time cloud speech recognition and AI translation usage (~$1.00–$1.50/hr depending on model).
                    </p>
                    <div class="targuma-cost-breakdown-box">
                        <span>Current Session:</span>
                        <strong id="targuma-cost-modal-live-val">$0.00</strong>
                    </div>
                    <div class="targuma-zelle-card targuma-web-only-zelle${zelleHiddenClass}">
                        <div class="targuma-zelle-heading">Support This Free Service via Zelle (Optional)</div>
                        <p class="targuma-zelle-desc">
                            To help our parish cover cloud AI costs, open <strong>Zelle</strong> in your banking app (<a href="https://www.zellepay.com/get-started" target="_blank" rel="noopener noreferrer">how Zelle works</a>) and send any offering to:
                        </p>
                        <div class="targuma-zelle-row">
                            <code class="targuma-zelle-email">${PARISH_ZELLE_EMAIL}</code>
                            <button type="button" class="targuma-mini-btn targuma-copy-zelle-btn" data-copy-zelle="1">Copy Email</button>
                        </div>
                        <div class="targuma-zelle-verified">
                            Verify registered name: <strong>${PARISH_ZELLE_NAME}</strong>
                        </div>
                        <p class="targuma-zelle-footnote">
                            Zelle transfers are non-reversible and do not issue automated receipts; include your name/email in the memo or contact the parish treasurer for a 501(c)(3) tax receipt.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Super Minimal, Discreet Post-Session Summary Card (Safe for Church TVs & Livestreams) -->
            <div id="targuma-session-summary-modal" class="targuma-summary-overlay hidden" role="dialog" aria-label="Targuma Session Summary">
                <div class="targuma-summary-card">
                    <button type="button" id="close-targuma-summary-modal" class="targuma-summary-close-btn" title="Close" aria-label="Close session summary">&times;</button>
                    <div class="targuma-summary-header">
                        <span class="targuma-summary-title">Session Complete</span>
                        <span class="targuma-summary-cost-badge" id="targuma-summary-cost-val">$0.00</span>
                    </div>
                    <div class="targuma-summary-meta" id="targuma-summary-meta-val">0s • 0 clauses</div>

                    <div class="targuma-summary-zelle targuma-web-only-zelle${zelleHiddenClass}">
                        <span class="targuma-summary-zelle-text">
                            Optional support via Zelle: <strong>${PARISH_ZELLE_EMAIL}</strong> (${PARISH_ZELLE_NAME})
                        </span>
                        <button type="button" class="targuma-mini-btn targuma-copy-zelle-btn" data-copy-zelle="1">Copy</button>
                    </div>

                    <div class="targuma-summary-feedback-wrap">
                        <button type="button" id="targuma-summary-feedback-toggle" class="targuma-summary-link-btn">
                            Help improve Targuma (optional, text-only)
                        </button>
                        <div id="targuma-summary-feedback-pane" class="targuma-summary-feedback-pane hidden">
                            <p class="targuma-summary-privacy-note">
                                Opt-in only: shares anonymized caption text &amp; your note with our parish team. <strong>Zero voice audio is ever recorded or sent.</strong>
                            </p>
                            <textarea id="targuma-summary-feedback-note" class="targuma-summary-textarea" rows="2" placeholder="Optional note (e.g., clergy title, Ge'ez phrase, or word that needs improvement)..."></textarea>
                            <div class="targuma-summary-feedback-actions">
                                <button type="button" id="targuma-summary-feedback-submit" class="targuma-mini-btn targuma-summary-submit-btn">Share Anonymized Transcript</button>
                            </div>
                        </div>
                        <div id="targuma-summary-feedback-status" class="targuma-summary-feedback-status hidden"></div>
                    </div>
                </div>
            </div>
        `;

        const prayerDisplayEl = document.getElementById('prayer-display');
        if (prayerDisplayEl && prayerDisplayEl.parentNode) {
            prayerDisplayEl.parentNode.insertBefore(container, prayerDisplayEl);
        } else {
            mainContentEl.appendChild(container);
        }

        bindTargumaUIEvents(container);
        syncTargumaInputsFromState();
        updateCostIndicatorUI();
        renderCaptionsStage(false);
        return container;
    }

    function bindTargumaUIEvents(container) {
        const sourceSelect = container.querySelector('#targuma-source-lang');
        const targetSelect = container.querySelector('#targuma-target-lang');
        const swapBtn = container.querySelector('#targuma-swap-langs-btn');
        const modelSelect = container.querySelector('#targuma-model-select');
        const micBtn = container.querySelector('#targuma-mic-btn');
        const settingsToggleBtn = container.querySelector('#targuma-settings-toggle-btn');
        const drawer = container.querySelector('#targuma-toolbar-drawer');
        const tvZenBtn = container.querySelector('#targuma-tv-zen-btn');
        const restoreToolbarBtn = container.querySelector('#targuma-restore-toolbar-btn');
        const exitBtn = container.querySelector('#targuma-exit-btn');
        const infoBtn = container.querySelector('#targuma-info-btn');
        const infoModal = container.querySelector('#targuma-info-modal');
        const closeInfoModalBtn = container.querySelector('#close-targuma-info-modal');
        const costInfoBtn = container.querySelector('#targuma-cost-info-btn');
        const costModal = container.querySelector('#targuma-cost-modal');
        const closeCostModalBtn = container.querySelector('#close-targuma-cost-modal');
        const summaryModal = container.querySelector('#targuma-session-summary-modal');
        const closeSummaryBtn = container.querySelector('#close-targuma-summary-modal');
        const summaryFeedbackToggle = container.querySelector('#targuma-summary-feedback-toggle');
        const summaryFeedbackPane = container.querySelector('#targuma-summary-feedback-pane');
        const summaryFeedbackNote = container.querySelector('#targuma-summary-feedback-note');
        const summaryFeedbackSubmit = container.querySelector('#targuma-summary-feedback-submit');
        const summaryFeedbackStatus = container.querySelector('#targuma-summary-feedback-status');

        const displayModeSelect = container.querySelector('#targuma-display-mode-select');
        const linesSelect = container.querySelector('#targuma-lines-select');
        const fontSlider = container.querySelector('#targuma-font-slider');
        const fontDec = container.querySelector('#targuma-font-dec');
        const fontInc = container.querySelector('#targuma-font-inc');
        const iconSelect = container.querySelector('#targuma-icon-select');
        const audioSourceSelect = container.querySelector('#targuma-audio-source-select');
        const fileReplayBar = container.querySelector('#targuma-file-replay-bar');
        const fileInput = container.querySelector('#targuma-replay-file-input');
        const fileNameSpan = container.querySelector('#targuma-file-replay-name');
        const replayAudio = container.querySelector('#targuma-replay-audio');
        const clearBtn = container.querySelector('#targuma-clear-captions-btn');
        const stageIcon = container.querySelector('#targuma-stage-icon');

        sourceSelect.addEventListener('change', () => {
            state.sourceLang = sourceSelect.value;
            if (state.sourceLang === state.targetLang) {
                state.targetLang = state.sourceLang === 'en' ? 'am' : 'en';
                targetSelect.value = state.targetLang;
            }
            saveTargumaSettings();
            if (state.isListening) {
                sendWsConfigUpdate();
                refreshStreamingStatusPill();
            }
        });

        targetSelect.addEventListener('change', () => {
            state.targetLang = targetSelect.value;
            if (state.targetLang === state.sourceLang) {
                state.sourceLang = state.targetLang === 'en' ? 'am' : 'en';
                sourceSelect.value = state.sourceLang;
            }
            saveTargumaSettings();
            if (state.isListening) {
                sendWsConfigUpdate();
                refreshStreamingStatusPill();
            }
            retranslateExistingCaptions();
        });

        swapBtn.addEventListener('click', () => {
            const prevSource = state.sourceLang;
            state.sourceLang = state.targetLang;
            state.targetLang = prevSource;
            syncTargumaInputsFromState();
            saveTargumaSettings();
            if (state.isListening) {
                sendWsConfigUpdate();
                refreshStreamingStatusPill();
            }
            retranslateExistingCaptions();
        });

        if (modelSelect) {
            modelSelect.addEventListener('change', () => {
                state.geminiModel = modelSelect.value;
                saveTargumaSettings();
                updateCostIndicatorUI();
                if (state.isListening) {
                    sendWsConfigUpdate();
                }
            });
        }

        if (audioSourceSelect) {
            audioSourceSelect.addEventListener('change', () => {
                const wasListening = state.isListening;
                if (wasListening) stopLocalListening(false, false, false);
                state.audioInputMode = audioSourceSelect.value || 'microphone';
                if (fileReplayBar) {
                    fileReplayBar.classList.toggle('hidden', state.audioInputMode !== 'file');
                }
                updateTargumaControlsUI();
                updateStatusBanner('', 'idle');
            });
        }

        if (fileInput && replayAudio) {
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) return;
                if (replayObjectUrl) {
                    try { URL.revokeObjectURL(replayObjectUrl); } catch (_) {}
                }
                replayObjectUrl = URL.createObjectURL(file);
                replayAudio.src = replayObjectUrl;
                if (fileNameSpan) fileNameSpan.textContent = file.name;
                updateStatusBanner('Loaded "' + file.name + '" — Tap "Start File Replay" to stream live captions.', 'idle');
            });

            replayAudio.addEventListener('ended', () => {
                if (state.isListening && state.audioInputMode === 'file') {
                    stopLocalListening(false, false, true);
                    updateStatusBanner('Finished replaying audio clip.', 'idle');
                }
            });
        }

        micBtn.addEventListener('click', () => {
            if (state.roomMode === 'viewer') {
                state.roomMode = 'local';
                disconnectFirestoreRoom();
            }
            if (state.isListening) {
                stopLocalListening(true, false, true);
            } else {
                startLocalListening();
            }
        });

        settingsToggleBtn.addEventListener('click', () => {
            drawer.classList.toggle('hidden');
            settingsToggleBtn.classList.toggle('active', !drawer.classList.contains('hidden'));
        });

        tvZenBtn.addEventListener('click', () => {
            setToolbarMinimized(true);
        });

        restoreToolbarBtn.addEventListener('click', () => {
            setToolbarMinimized(false);
        });

        exitBtn.addEventListener('click', () => {
            closeSessionSummaryModal();
            closeCostSupportModal();
            toggleTargumaMode(false, { restoreSlides: true });
        });

        if (infoBtn && infoModal) {
            infoBtn.addEventListener('click', () => {
                infoModal.style.display = 'block';
            });
        }
        if (closeInfoModalBtn && infoModal) {
            closeInfoModalBtn.addEventListener('click', () => {
                infoModal.style.display = 'none';
            });
        }
        if (infoModal) {
            infoModal.addEventListener('click', (ev) => {
                if (ev.target === infoModal) {
                    infoModal.style.display = 'none';
                }
            });
        }

        if (costInfoBtn) {
            costInfoBtn.addEventListener('click', () => openCostSupportModal());
        }
        if (closeCostModalBtn) {
            closeCostModalBtn.addEventListener('click', () => closeCostSupportModal());
        }
        if (costModal) {
            costModal.addEventListener('click', (ev) => {
                if (ev.target === costModal) closeCostSupportModal();
            });
        }

        if (closeSummaryBtn) {
            closeSummaryBtn.addEventListener('click', () => closeSessionSummaryModal());
        }
        if (summaryModal) {
            summaryModal.addEventListener('click', (ev) => {
                if (ev.target === summaryModal) closeSessionSummaryModal();
            });
        }

        container.querySelectorAll('[data-copy-zelle="1"]').forEach(btn => {
            btn.addEventListener('click', () => copyParishZelleEmail(btn));
        });

        if (summaryFeedbackToggle && summaryFeedbackPane) {
            summaryFeedbackToggle.addEventListener('click', () => {
                summaryFeedbackPane.classList.remove('hidden');
                summaryFeedbackToggle.classList.add('hidden');
            });
        }

        if (summaryFeedbackSubmit) {
            summaryFeedbackSubmit.addEventListener('click', async () => {
                summaryFeedbackSubmit.disabled = true;
                summaryFeedbackSubmit.textContent = 'Sending...';
                const res = await submitTargumaFeedbackReport({
                    note: summaryFeedbackNote ? summaryFeedbackNote.value : ''
                });
                if (summaryFeedbackStatus) {
                    summaryFeedbackStatus.classList.remove('hidden');
                    summaryFeedbackStatus.textContent = res.ok
                        ? 'Thank you! Anonymized text transcript shared to help improve Targuma.'
                        : 'Could not reach server right now. Thank you for offering to help!';
                }
                if (res.ok && summaryFeedbackPane) {
                    summaryFeedbackPane.classList.add('hidden');
                } else {
                    summaryFeedbackSubmit.disabled = false;
                    summaryFeedbackSubmit.textContent = 'Share Anonymized Transcript';
                }
            });
        }

        document.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
                closeSessionSummaryModal();
                closeCostSupportModal();
            }
        });

        stageIcon.addEventListener('click', () => {
            const visibleIcons = TARGUMA_ICONS.filter(i => i.id !== 'none');
            const idx = visibleIcons.findIndex(i => i.id === state.selectedIconId);
            const nextIcon = visibleIcons[(idx + 1) % visibleIcons.length];
            state.selectedIconId = nextIcon.id;
            iconSelect.value = state.selectedIconId;
            updateStageIcon();
            saveTargumaSettings();
        });

        displayModeSelect.addEventListener('change', () => {
            state.displayMode = displayModeSelect.value;
            saveTargumaSettings();
            renderCaptionsStage(false);
        });

        linesSelect.addEventListener('change', () => {
            state.maxLines = Number(linesSelect.value) || 3;
            trimCaptionsToMaxLines();
            saveTargumaSettings();
            renderCaptionsStage(false);
        });

        function applyFontSize(newSize) {
            state.fontSizePx = Math.max(18, Math.min(64, Number(newSize) || 34));
            fontSlider.value = state.fontSizePx;
            const valSpan = container.querySelector('#targuma-font-size-val');
            if (valSpan) valSpan.textContent = state.fontSizePx + 'px';
            const viewport = container.querySelector('#targuma-captions-viewport');
            if (viewport) viewport.style.setProperty('--targuma-font-size', state.fontSizePx + 'px');
            saveTargumaSettings();
        }

        fontSlider.addEventListener('input', () => applyFontSize(fontSlider.value));
        fontDec.addEventListener('click', () => applyFontSize(state.fontSizePx - 2));
        fontInc.addEventListener('click', () => applyFontSize(state.fontSizePx + 2));

        iconSelect.addEventListener('change', () => {
            state.selectedIconId = iconSelect.value;
            updateStageIcon();
            saveTargumaSettings();
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                clearAllCaptions();
                renderCaptionsStage(false);
            });
        }
    }

    async function retranslateExistingCaptions() {
        const items = state.captions.slice();
        await Promise.all(items.map(async (item) => {
            if (item && item.sourceText) {
                const newHtml = await translateTargumaPhrase(item.sourceText, state.sourceLang, state.targetLang);
                if (newHtml) {
                    item.targetLang = state.targetLang;
                    item.translatedHtml = newHtml;
                }
            }
        }));
        renderCaptionsStage(false);
    }

    function setToolbarMinimized(minimized) {
        state.controlsMinimized = minimized;
        const toolbar = document.getElementById('targuma-toolbar');
        const restoreBtn = document.getElementById('targuma-restore-toolbar-btn');
        const statusPill = document.getElementById('targuma-status-pill');
        if (toolbar) toolbar.classList.toggle('hidden', minimized);
        if (restoreBtn) restoreBtn.classList.toggle('hidden', !minimized);
        if (statusPill) {
            const hasText = Boolean(statusPill.textContent && statusPill.textContent.trim());
            statusPill.classList.toggle('hidden', minimized || !hasText);
        }
    }

    function updateStageIcon() {
        const isHidden = state.selectedIconId === 'none';
        const iconObj = TARGUMA_ICONS.find(i => i.id === state.selectedIconId) || TARGUMA_ICONS[0];
        const stageEl = document.getElementById('targuma-sanctuary-stage');
        const frameEl = document.getElementById('targuma-icon-frame');
        const imgEl = document.getElementById('targuma-stage-icon');

        if (stageEl) stageEl.classList.toggle('icon-hidden', isHidden);
        if (frameEl) frameEl.classList.toggle('hidden', isHidden);
        if (imgEl && !isHidden && iconObj.src) {
            imgEl.src = iconObj.src;
            imgEl.alt = iconObj.titleEnglish;
        }
    }

    function syncTargumaInputsFromState() {
        const container = document.getElementById('targuma-view');
        if (!container) return;

        const sourceSelect = container.querySelector('#targuma-source-lang');
        const targetSelect = container.querySelector('#targuma-target-lang');
        const modelSelect = container.querySelector('#targuma-model-select');
        const displayModeSelect = container.querySelector('#targuma-display-mode-select');
        const linesSelect = container.querySelector('#targuma-lines-select');
        const fontSlider = container.querySelector('#targuma-font-slider');
        const fontVal = container.querySelector('#targuma-font-size-val');
        const iconSelect = container.querySelector('#targuma-icon-select');
        const audioSourceSelect = container.querySelector('#targuma-audio-source-select');
        const fileReplayBar = container.querySelector('#targuma-file-replay-bar');

        if (sourceSelect) sourceSelect.value = state.sourceLang;
        if (targetSelect) targetSelect.value = state.targetLang;
        if (modelSelect) modelSelect.value = state.geminiModel;
        if (displayModeSelect) displayModeSelect.value = state.displayMode;
        if (linesSelect) linesSelect.value = String(state.maxLines);
        if (fontSlider) fontSlider.value = String(state.fontSizePx);
        if (fontVal) fontVal.textContent = state.fontSizePx + 'px';
        if (iconSelect) iconSelect.value = state.selectedIconId;
        if (audioSourceSelect) audioSourceSelect.value = state.audioInputMode;
        if (fileReplayBar) fileReplayBar.classList.toggle('hidden', state.audioInputMode !== 'file');
        updateStageIcon();
    }

    function updateTargumaControlsUI() {
        const micBtn = document.getElementById('targuma-mic-btn');
        const micLabel = document.getElementById('targuma-mic-btn-label');
        const liveDot = document.getElementById('targuma-live-dot');
        const headerBtn = document.getElementById('targuma-mode-toggle-header');

        if (micBtn && micLabel) {
            micBtn.classList.toggle('listening', state.isListening);
            if (state.isListening) {
                micLabel.textContent = 'Pause Listening';
            } else if (state.audioInputMode === 'tab') {
                micLabel.textContent = 'Capture Tab Audio';
            } else if (state.audioInputMode === 'file') {
                micLabel.textContent = 'Start File Replay';
            } else {
                micLabel.textContent = 'Start Listening';
            }
        }
        if (liveDot) {
            liveDot.classList.toggle('active', state.isListening || state.roomMode === 'viewer');
        }
        if (headerBtn) {
            headerBtn.classList.toggle('targuma-header-active', state.isActive);
        }
    }

    function updateStatusBanner(message, statusType) {
        const pill = document.getElementById('targuma-status-pill');
        if (!pill) return;
        const text = String(message || '').trim();
        pill.textContent = text;
        pill.dataset.status = statusType || 'idle';
        pill.classList.toggle('hidden', !text || state.controlsMinimized);
    }

    // --- Render Balanced Sanctuary Clause Stage (2–4 Immutable Clauses + Subtle Listening Dots) ---
    function renderCaptionsStage(animateGlide = false) {
        const listEl = document.getElementById('targuma-captions-list');
        const viewportEl = document.getElementById('targuma-captions-viewport');
        if (!listEl) return;

        if (viewportEl) {
            viewportEl.classList.toggle('bilingual-mode', state.displayMode === 'bilingual');
            viewportEl.dataset.lines = String(state.maxLines);
        }

        const isStreamingActive = state.isListening || state.roomMode === 'viewer';

        if (state.captions.length === 0) {
            listEl.innerHTML = `
                <div class="targuma-empty-placeholder">
                    <p class="targuma-placeholder-primary">
                        “Listen, my daughter, and see, and incline your ear” — Psalm 44:10
                        <span class="ethiopic-label targuma-placeholder-sub">ስምዒ ወለትየ ወርእዪ ወአጽምዒ እዝነኪ — መዝ ፵፬፡፲</span>
                    </p>
                </div>
                ${isStreamingActive ? `
                <div class="targuma-upcoming-ellipsis" aria-hidden="true" title="Listening for next clause">
                    <span class="targuma-ellipsis-dot"></span>
                    <span class="targuma-ellipsis-dot"></span>
                    <span class="targuma-ellipsis-dot"></span>
                </div>` : ''}
            `;
            return;
        }

        const prevRects = new Map();
        if (animateGlide) {
            listEl.querySelectorAll('.targuma-caption-line[data-cap-id]').forEach(el => {
                prevRects.set(el.dataset.capId, el.getBoundingClientRect().top);
            });
        }

        const visibleCommitted = state.captions.slice(-(state.maxLines || 3));

        let html = '';
        visibleCommitted.forEach((cap, idx) => {
            const isNewestVisible = idx === visibleCommitted.length - 1;
            const lineClass = isNewestVisible ? 'targuma-line-latest' : 'targuma-line-previous';
            html += '<div class="targuma-caption-line ' + lineClass + '" data-cap-id="' + escapeHtml(cap.id) + '">';
            if (state.displayMode === 'bilingual' && cap.sourceText) {
                html += '<div class="targuma-line-source">' + escapeHtml(cap.sourceText) + '</div>';
            }
            html += '<div class="targuma-line-target">' + cap.translatedHtml + '</div>';
            html += '</div>';
        });

        if (isStreamingActive) {
            html += `
                <div class="targuma-upcoming-ellipsis" aria-hidden="true" title="Listening for next clause">
                    <span class="targuma-ellipsis-dot"></span>
                    <span class="targuma-ellipsis-dot"></span>
                    <span class="targuma-ellipsis-dot"></span>
                </div>
            `;
        }

        listEl.innerHTML = html;

        if (animateGlide) {
            listEl.querySelectorAll('.targuma-caption-line[data-cap-id]').forEach(el => {
                const capId = el.dataset.capId;
                const newTop = el.getBoundingClientRect().top;
                if (prevRects.has(capId)) {
                    const deltaY = prevRects.get(capId) - newTop;
                    if (Math.abs(deltaY) > 1) {
                        el.style.transition = 'none';
                        el.style.transform = 'translateY(' + deltaY + 'px)';
                        requestAnimationFrame(() => {
                            requestAnimationFrame(() => {
                                el.style.transition = 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.48s ease';
                                el.style.transform = 'translateY(0)';
                            });
                        });
                    }
                } else {
                    el.style.transition = 'none';
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(8px)';
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            el.style.transition = 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.48s ease';
                            el.style.opacity = '1';
                            el.style.transform = 'translateY(0)';
                        });
                    });
                }
            });
        }
    }

    // --- Toggle Targuma Mode On / Off ---
    function toggleTargumaMode(forceState, options = {}) {
        loadTargumaSettings();
        const container = ensureTargumaDOM();
        if (!container) return;

        const nextActive = typeof forceState === 'boolean' ? forceState : !state.isActive;
        if (nextActive && isMiracleLiveDetectActive) {
            stopMiracleLiveIdentification();
        }
        state.isActive = nextActive;

        const prayerDisplayEl = document.getElementById('prayer-display');

        if (state.isActive && typeof window.toggleLearningMode === 'function') {
            window.toggleLearningMode(false);
        }

        const isCurrentlySlides = document.body.classList.contains('presentation-mode-slides') ||
            (typeof displayOptions !== 'undefined' && displayOptions.presentationMode === 'slides');

        if (state.isActive && isCurrentlySlides) {
            if (!window._momReturnToSlidesFromTarguma) {
                window._momReturnToSlidesFromTarguma = { active: true };
            }
            if (typeof window.togglePresentationMode === 'function') {
                window.togglePresentationMode();
            }
        }

        if (state.isActive && typeof collapseSidebar === 'function') {
            collapseSidebar();
        }

        document.body.classList.toggle('targuma-mode-active', state.isActive);
        container.classList.toggle('hidden', !state.isActive);
        if (prayerDisplayEl) {
            const learnActive = Boolean(
                (window.learningService && window.learningService.isLearningMode) ||
                document.body.classList.contains('learning-mode-active')
            );
            prayerDisplayEl.classList.toggle('hidden', state.isActive || learnActive);
        }

        document.querySelectorAll('.primary-nav-tab, .header-nav-tab, .bottom-nav-item').forEach(btn => {
            const navTarget = btn.getAttribute('data-nav-tab');
            if (!navTarget) return;
            if (state.isActive) {
                btn.classList.toggle('active', navTarget === 'targuma');
            } else if (!document.body.classList.contains('learning-mode-active')) {
                const fallbackTab = (typeof activePrimaryTab !== 'undefined' && (activePrimaryTab === 'pray' || activePrimaryTab === 'liturgy')) ? activePrimaryTab : 'pray';
                btn.classList.toggle('active', navTarget === fallbackTab);
            }
        });
        const floatingEl = document.getElementById('prayer-floating-controls');
        if (floatingEl) {
            floatingEl.style.display = (state.isActive || document.body.classList.contains('learning-mode-active')) ? 'none' : 'flex';
        }

        if (!state.isActive) {
            stopLocalListening(false);
            disconnectFirestoreRoom();
            setToolbarMinimized(false);
            const savedSlidesTarget = window._momReturnToSlidesFromTarguma;
            window._momReturnToSlidesFromTarguma = null;
            if (
                options && options.restoreSlides &&
                savedSlidesTarget && savedSlidesTarget.active &&
                !document.body.classList.contains('learning-mode-active') &&
                typeof window.togglePresentationMode === 'function' &&
                !document.body.classList.contains('presentation-mode-slides')
            ) {
                window.togglePresentationMode(savedSlidesTarget.target || undefined);
            }
        } else {
            window.scrollTo(0, 0);
            syncTargumaInputsFromState();
            renderCaptionsStage(false);
            requestWakeLock();
        }

        updateTargumaControlsUI();
    }

    // --- Live Miracle of Mary Identification (via Targuma AI) ---
    let isMiracleLiveDetectActive = false;
    let accumulatedMiracleSource = '';
    let accumulatedMiracleEnglish = '';

    function getMiracleVoiceStatusContainer() {
        if (typeof document === 'undefined') return null;
        return document.getElementById('miracle-voice-status') || document.getElementById('miracle-live-match-banner');
    }

    function syncMiracleVoiceDetectButtonUI(isListening) {
        if (typeof document === 'undefined') return;
        const btn = document.getElementById('miracle-voice-detect-btn');
        if (!btn) return;
        const labelEl = document.getElementById('miracle-voice-detect-label');
        const iconEl = Array.from(btn.children || []).find(ch => ch !== labelEl && ch.tagName === 'SPAN');

        if (isListening) {
            btn.classList.add('listening');
            btn.setAttribute('aria-pressed', 'true');
            if (iconEl) {
                iconEl.innerHTML = '<span id="miracle-live-mic-dot" class="miracle-live-mic-dot"></span>';
            }
            if (labelEl) {
                labelEl.textContent = 'Stop Listening';
            } else if (iconEl) {
                iconEl.textContent = 'Stop Listening';
            }
        } else {
            btn.classList.remove('listening');
            btn.setAttribute('aria-pressed', 'false');
            if (iconEl) {
                iconEl.textContent = '🎙️';
            }
            if (labelEl) {
                labelEl.textContent = 'Identify by Voice';
            }
        }
    }

    function renderMiracleVoiceStatusUI(mode, payload = {}) {
        const container = getMiracleVoiceStatusContainer();
        if (!container) return;

        if (mode === 'hidden') {
            container.classList.add('hidden');
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }

        container.classList.remove('hidden');
        container.style.display = 'block';

        if (mode === 'error') {
            container.innerHTML =
                '<div class="miracle-voice-status-error" role="alert">' +
                escapeHtml(payload.message || 'Could not access microphone.') +
                '</div>';
            return;
        }

        if (mode === 'listening_initial') {
            const headerText = payload.customHeader || "Listening to reader (Ge'ez, Amharic, Tigrinya, or English)…";
            container.innerHTML =
                '<div class="miracle-live-banner-header">' +
                '<span class="miracle-live-status-pulse" aria-hidden="true"></span>' +
                '<span>' + escapeHtml(headerText) + '</span>' +
                '</div>' +
                '<div class="miracle-live-banner-subtext">Hold your device near the reader — story matches appear automatically as the narrative begins.</div>';
            return;
        }

        const snippetRaw = String(payload.snippet || '').trim();
        const snippetDisplay = snippetRaw.length > 96 ? ('…' + snippetRaw.slice(-94)) : snippetRaw;

        if (mode === 'preamble') {
            container.innerHTML =
                '<div class="miracle-live-banner-header">' +
                '<span class="miracle-live-status-pulse" aria-hidden="true"></span>' +
                '<span>Heard opening introduction — waiting for the specific Miracle story…</span>' +
                '</div>' +
                (snippetDisplay
                    ? '<div class="miracle-live-heard-line">Heard: “' + escapeHtml(snippetDisplay) + '”</div>'
                    : '');
            return;
        }

        if (mode === 'matched' && Array.isArray(payload.matches) && payload.matches.length > 0) {
            const chipsHtml = payload.matches.map((entry, idx) => {
                const m = entry.miracle || entry;
                const mId = String(m.id || '');
                const badgeHtml = idx === 0
                    ? '<span class="miracle-live-chip-rank">Best Match</span>'
                    : '';
                return (
                    '<button type="button" class="miracle-live-match-chip' + (idx === 0 ? ' is-top-match' : '') + '" data-miracle-id="' + escapeHtml(mId) + '">' +
                    '<span class="miracle-live-chip-main">' +
                    badgeHtml +
                    '<span class="miracle-live-chip-title">' + escapeHtml(m.title || ('Miracle #' + mId)) + '</span>' +
                    '</span>' +
                    '<span class="miracle-live-chip-id">ID: ' + escapeHtml(mId) + '</span>' +
                    '</button>'
                );
            }).join('');

            container.innerHTML =
                '<div class="miracle-live-banner-toprow">' +
                '<div class="miracle-live-banner-header">' +
                '<span class="miracle-live-status-pulse" aria-hidden="true"></span>' +
                '<span>Live Story Matches — tap to select:</span>' +
                '</div>' +
                '<button type="button" id="miracle-voice-reset-btn" class="miracle-voice-reset-btn" title="Clear heard words to match a different story">Reset</button>' +
                '</div>' +
                '<div class="miracle-live-banner-chips">' + chipsHtml + '</div>' +
                (snippetDisplay
                    ? '<div class="miracle-live-heard-line">Heard: “' + escapeHtml(snippetDisplay) + '”</div>'
                    : '');

            container.querySelectorAll('.miracle-live-match-chip').forEach(chip => {
                chip.addEventListener('click', () => {
                    const targetId = chip.getAttribute('data-miracle-id');
                    if (targetId && typeof window.selectMiracleById === 'function') {
                        window.selectMiracleById(targetId);
                        return;
                    }
                    const searchInput = document.getElementById('miracle-search-input');
                    if (searchInput) {
                        const mostReadToggle = document.getElementById('miracle-most-read-toggle');
                        if (mostReadToggle && mostReadToggle.checked) {
                            mostReadToggle.checked = false;
                        }
                        const titleSpan = chip.querySelector('.miracle-live-chip-title');
                        searchInput.value = titleSpan ? titleSpan.textContent : '';
                        searchInput.dispatchEvent(new Event('input'));
                    }
                });
            });

            const resetBtn = container.querySelector('#miracle-voice-reset-btn');
            if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                    resetMiracleLiveTranscript();
                });
            }
        }
    }

    function resetMiracleLiveTranscript() {
        accumulatedMiracleSource = '';
        accumulatedMiracleEnglish = '';
        if (isMiracleLiveDetectActive) {
            renderMiracleVoiceStatusUI('listening_initial');
        }
    }

    function evaluateMiracleLiveMatch(sourceText, targetText) {
        const miracleModal = typeof document !== 'undefined' ? document.getElementById('miracle-modal') : null;
        const isModalVisible = miracleModal && miracleModal.style.display === 'block';
        if (!isMiracleLiveDetectActive && !isModalVisible) return null;

        const cleanSrc = String(sourceText || '').trim();
        const cleanEng = sanitizeTargetLanguageText(targetText || '', 'en');
        if (!cleanSrc && !cleanEng) return null;

        if (cleanSrc) {
            accumulatedMiracleSource = (accumulatedMiracleSource + ' ' + cleanSrc).trim().slice(-650);
        }
        if (cleanEng) {
            accumulatedMiracleEnglish = (accumulatedMiracleEnglish + ' ' + cleanEng).trim().slice(-650);
        }

        const heardSnippet = cleanEng || cleanSrc;

        if (typeof window !== 'undefined' && typeof window.rankMiraclesByLiveTranscript === 'function') {
            const ranked = window.rankMiraclesByLiveTranscript(accumulatedMiracleSource, accumulatedMiracleEnglish, 4);
            if (ranked && ranked.status === 'matched' && ranked.matches.length > 0) {
                renderMiracleVoiceStatusUI('matched', {
                    matches: ranked.matches,
                    snippet: heardSnippet
                });
            } else {
                renderMiracleVoiceStatusUI('preamble', {
                    snippet: heardSnippet
                });
            }
            return ranked;
        }

        if (typeof window !== 'undefined' && typeof window.matchMiraclesByText === 'function') {
            const combined = (accumulatedMiracleSource + ' ' + accumulatedMiracleEnglish).trim();
            const fallbackMatches = window.matchMiraclesByText(combined, false);
            if (fallbackMatches && fallbackMatches.length > 0) {
                renderMiracleVoiceStatusUI('matched', {
                    matches: fallbackMatches.slice(0, 3).map(m => ({ miracle: m, score: 1 })),
                    snippet: heardSnippet
                });
            } else {
                renderMiracleVoiceStatusUI('preamble', { snippet: heardSnippet });
            }
        }
        return null;
    }

    function stopMiracleLiveIdentification(errorMessage = '') {
        const wasActive = isMiracleLiveDetectActive;
        isMiracleLiveDetectActive = false;
        accumulatedMiracleSource = '';
        accumulatedMiracleEnglish = '';
        syncMiracleVoiceDetectButtonUI(false);

        if (errorMessage) {
            renderMiracleVoiceStatusUI('error', { message: errorMessage });
        } else {
            renderMiracleVoiceStatusUI('hidden');
        }

        if (wasActive && !state.isActive && state.isListening) {
            stopLocalListening(false, true);
        }
    }

    function toggleMiracleLiveIdentification() {
        if (isMiracleLiveDetectActive) {
            stopMiracleLiveIdentification();
            return false;
        }

        isMiracleLiveDetectActive = true;
        accumulatedMiracleSource = '';
        accumulatedMiracleEnglish = '';
        syncMiracleVoiceDetectButtonUI(true);
        renderMiracleVoiceStatusUI('listening_initial');

        if (!state.isListening) {
            startLocalListening();
        }
        return true;
    }

    function initTargumaButton() {
        loadTargumaSettings();
        syncZellePlatformVisibility(document);
        document.querySelectorAll('[data-copy-zelle="1"]').forEach(btn => {
            if (!btn.dataset.zelleBound) {
                btn.dataset.zelleBound = 'true';
                btn.addEventListener('click', () => copyParishZelleEmail(btn));
            }
        });
        const headerBtn = document.getElementById('targuma-mode-toggle-header');
        if (headerBtn && !headerBtn.dataset.targumaBound && !headerBtn.classList.contains('primary-nav-tab') && !headerBtn.classList.contains('header-nav-tab')) {
            headerBtn.dataset.targumaBound = 'true';
            headerBtn.addEventListener('click', () => {
                toggleTargumaMode();
            });
        }

        try {
            const params = new URLSearchParams(window.location.search);
            const roomParam = params.get('targuma');
            if (roomParam) {
                toggleTargumaMode(true);
                if (roomParam !== '1' && roomParam !== 'true') {
                    connectAsParishViewer(roomParam);
                }
            }
        } catch (e) {}
    }

    const TargumaServiceAPI = {
        get isTargumaMode() { return state.isActive; },
        get isMiracleLiveDetectActive() { return isMiracleLiveDetectActive; },
        get state() { return state; },
        GEMINI_MODELS,
        PARISH_ZELLE_EMAIL,
        PARISH_ZELLE_NAME,
        MAX_SESSION_DURATION_MS,
        exitTargumaMode: () => toggleTargumaMode(false),
        toggleTargumaMode,
        toggleMiracleLiveIdentification,
        stopMiracleLiveIdentification,
        resetMiracleLiveTranscript,
        evaluateMiracleLiveMatch,
        initTargumaFeature: initTargumaButton,
        clearAllCaptions,
        // Exported streaming, DSP, cost, Zelle & feedback helpers for unit/replay testing
        isAndroidNativeWebView,
        syncZellePlatformVisibility,
        computeSessionEstimatedCostUsd,
        formatCostUsd,
        recordSessionUsageDelta,
        resetSessionUsage,
        updateCostIndicatorUI,
        openCostSupportModal,
        closeCostSupportModal,
        openSessionSummaryModal,
        closeSessionSummaryModal,
        copyParishZelleEmail,
        submitTargumaFeedbackReport,
        downsampleFloat32ToInt16Pcm,
        computeInt16Rms,
        encodePcm16ToWavBytes,
        evaluateVadEndpointState,
        windowDraftWords,
        containsProfanity,
        maskProfanity,
        sanitizeTargetLanguageText,
        formatGeminiTranslationToHtml,
        handleStreamingServerEvent,
        commitFinalizedCaption,
        insertOrderedCaptionBySeq,
        polishExistingCaption,
        updateLiveDraftCaption
    };

    if (typeof globalThis !== 'undefined') {
        globalThis.targumaService = TargumaServiceAPI;
    }

    if (typeof window !== 'undefined') {
        window.toggleTargumaMode = toggleTargumaMode;
        window.initTargumaFeature = initTargumaButton;
        window.targumaService = TargumaServiceAPI;
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = TargumaServiceAPI;
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            setTimeout(initTargumaButton, 0);
        } else {
            document.addEventListener('DOMContentLoaded', initTargumaButton);
        }
    }
})();
