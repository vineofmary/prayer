// ============================================================================
// LEARNING & GAMES MODULE (ትምህርት ወተዋሥኦ) — Ge'ez Interlinear & Sunday School Games
// ============================================================================
// Features:
// 1. Sunday School Class / Age Selector:
//    - Hitsanat (ሕፃናት • Under 7)
//    - St. Arsema's Class (ቅድስት አርሴማ • Ages 7–9)
//    - St. John's Class (ቅዱስ ዮሐንስ ወንጌላዊ • Ages 10–12)
// 2. BibleHub-Style Ge'ez Interlinear Explorer:
//    - Word-by-word stacked cards (Ge'ez Script + Phonetic + English + Grammar/Root)
//    - Tap any word to open the Ge'ez Lexicon & Live Corpus Concordance Drawer
//    - Custom Stanza Explorer (inspect any prayer or Misbak from the app)
// 3. Individual & Class Games:
//    - Liturgical Phrase Matcher (with Phonetics toggle & Liturgical Context Notes)
//    - Qidase Scramble (Chronological ordering with theological "Why" explanations)
// 4. Classroom TV Mode (16:9 Big-Screen Optimized):
//    - Procedural Liturgical Jeopardy (with 30-day anti-repeat memory, Pick Categories
//      modal, "Include Today's Selected Readings" live lectionary generator, and 4-choice hint toggle)
//    - Liturgical Response Blitz (Drop-in continuous challenge for classroom play)
// ============================================================================

(function () {
    'use strict';

    const STORAGE_KEY_SETTINGS = 'mom_learning_settings_v1';
    const STORAGE_KEY_JEOPARDY_HISTORY = 'mom_jeopardy_played_clues_v1';
    const MAX_HISTORY_IDS = 240;

    const DEFAULT_TEAMS = [
        { name: 'Team #1', score: 0 },
        { name: 'Team #2', score: 0 },
        { name: 'Team #3', score: 0 },
        { name: 'Team #4', score: 0 }
    ];

    const LEARN_SCHOOL_SUBSECTIONS = [
        {
            id: 'school_books',
            title: 'Scriptures / Patristics',
            ethiopic: 'መጽሐፍ ቤት',
            tiles: [
                {
                    id: 'jeopardy',
                    actionType: 'subview',
                    viewMode: 'games',
                    gameTab: 'jeopardy',
                    defaultTitle: 'Jeopardy',
                    defaultSubtitle: '5 Church Schools',
                    stamp: 'Game',
                    tooltip: 'Classroom Jeopardy spanning all five traditional Ethiopian Orthodox Church schools.',
                    iconSrc: 'img/tiles/jeopardy.jpg',
                    iconW: 302,
                    iconH: 320,
                    iconAlt: 'Illuminated manuscript of Christ teaching His disciples on the Mount of Olives',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'prophecy',
                    actionType: 'subview',
                    viewMode: 'games',
                    gameTab: 'prophecies',
                    defaultTitle: 'Prophecy',
                    defaultSubtitle: 'Messianic Prophecies',
                    stamp: 'Game',
                    tooltip: 'Guess which prophet foretold each Messianic prophecy with Church Fathers\' commentary.',
                    iconSrc: 'img/tiles/prophecy.jpg',
                    iconW: 280,
                    iconH: 320,
                    iconAlt: 'Illuminated manuscript of the Prophet Isaiah holding the scroll of Isaiah 7:14',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                }
            ]
        },
        {
            id: 'school_poetry',
            title: 'Poetry',
            ethiopic: 'ቅኔ ቤት',
            tiles: [
                {
                    id: 'grammar',
                    actionType: 'subview',
                    viewMode: 'geez',
                    defaultTitle: 'Grammar',
                    defaultSubtitle: "Ge'ez Interlinear",
                    tooltip: 'Word-by-word Ge\'ez interlinear breakdown with roots, prefixes, and liturgy concordance.',
                    iconSrc: 'img/tiles/grammar.jpg',
                    iconW: 320,
                    iconH: 225,
                    iconAlt: 'Illuminated manuscript of St. Yared meditating beneath the tree while learning perseverance',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'qine',
                    actionType: 'modal',
                    modal: 'qene_guide',
                    defaultTitle: 'Qine',
                    defaultSubtitle: 'Wax & Gold Poetry',
                    tooltip: 'Guide to Wax & Gold (Sem-enna Worq), Qene modes, forms, and annotated poems.',
                    iconSrc: 'img/tiles/qine.jpg',
                    iconW: 320,
                    iconH: 298,
                    iconAlt: '15th-century Gunda Gunde illuminated Ge\'ez manuscript arch',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                }
            ]
        },
        {
            id: 'school_chant',
            title: 'Chant',
            ethiopic: 'ዜማ ቤት',
            tiles: [
                {
                    id: 'notations',
                    actionType: 'modal',
                    modal: 'liturgy_guide',
                    modalTab: 'zaima',
                    defaultTitle: 'Notations',
                    defaultSubtitle: 'St. Yared Zaima',
                    betaBadge: true,
                    tooltip: 'Reference guide to St. Yared’s Zaima musical notation marks.',
                    iconSrc: 'img/tiles/notations.jpg',
                    iconW: 308,
                    iconH: 320,
                    iconAlt: 'Illuminated manuscript of St. Yared chanting with sistrum and meqwamiya before King Gebre Mesqel',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                }
            ]
        },
        {
            id: 'school_liturgy',
            title: 'Liturgy',
            ethiopic: 'ቅዳሴ ቤት',
            tiles: [
                {
                    id: 'basics',
                    actionType: 'modal',
                    modal: 'liturgy_guide',
                    modalTab: 'lexicon',
                    defaultTitle: 'Basics',
                    defaultSubtitle: '100 Essential Words',
                    tooltip: '100 essential Ge\'ez liturgical words and phrases with English meanings.',
                    iconSrc: 'img/tiles/basics.jpg',
                    iconW: 312,
                    iconH: 320,
                    iconAlt: 'Icon of Christ teaching the multitude',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'map',
                    actionType: 'modal',
                    modal: 'liturgy_guide',
                    modalTab: 'map',
                    defaultTitle: 'Map',
                    defaultSubtitle: '11-Station Liturgy',
                    tooltip: 'Visual 11-station walkthrough of the Ethiopian Orthodox Divine Liturgy.',
                    iconSrc: 'img/tiles/map.jpg?v=2',
                    iconW: 320,
                    iconH: 279,
                    iconAlt: 'Illuminated manuscript of the faithful journeying to the Church of Our Lady Mary',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'etiquette',
                    actionType: 'modal',
                    modal: 'liturgy_guide',
                    modalTab: 'sanctuary',
                    defaultTitle: 'Etiquette',
                    defaultSubtitle: 'Sanctuary & Posture',
                    tooltip: 'Sanctuary posture, liturgical customs, and Holy Communion preparation guide.',
                    iconSrc: 'img/tiles/etiquette.jpg?v=2',
                    iconW: 320,
                    iconH: 312,
                    iconAlt: 'Illuminated manuscript of a crowned church elder instructing a disciple from Scripture',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'matchy',
                    actionType: 'subview',
                    viewMode: 'games',
                    gameTab: 'matcher',
                    defaultTitle: 'Matchy',
                    defaultSubtitle: 'Liturgical Matcher',
                    stamp: 'Game',
                    tooltip: 'Match Ge\'ez liturgical phrases and responses with their English meanings.',
                    iconSrc: 'img/tiles/matchy.jpg',
                    iconW: 320,
                    iconH: 186,
                    iconAlt: 'Illuminated manuscript of Our Lady Mary teaching the faithful',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                }
            ]
        },
        {
            id: 'school_reading',
            title: 'Reading',
            ethiopic: 'ንባብ ቤት',
            tiles: [
                {
                    id: 'alphabet',
                    actionType: 'subview',
                    viewMode: 'alphabet',
                    defaultTitle: 'Alphabet',
                    defaultSubtitle: 'Fidel & First Prayers',
                    betaBadge: true,
                    tooltip: 'Classroom Ge\'ez Fidel poster, Abugida, Ethiopic numbers, and first prayers for kids.',
                    iconSrc: 'img/tiles/alphabet.jpg',
                    iconW: 247,
                    iconH: 320,
                    iconAlt: 'Illuminated manuscript of St. John the Dwarf reading Scripture beneath a tree',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'trivia',
                    actionType: 'subview',
                    viewMode: 'games',
                    gameTab: 'blitz',
                    defaultTitle: 'Trivia',
                    defaultSubtitle: "Ge'ez Words Trivia",
                    stamp: 'Game',
                    tooltip: 'Quick multiple-choice Ge\'ez liturgical vocabulary trivia for classes and groups.',
                    iconSrc: 'img/tiles/oakland-church.webp',
                    iconW: 306,
                    iconH: 178,
                    iconAlt: 'Ge\'ez Trivia game emblem',
                    iconFit: 'contain',
                    iconStyle: 'clean'
                }
            ]
        }
    ];

    const HOME_HUB_SECTIONS = [
        {
            id: 'pray',
            title: 'Prayers',
            ethiopic: 'ጸሎታት',
            layout: 'shelf-two-row',
            hasInfoModal: true,
            infoModalType: 'pray',
            tiles: [
                {
                    id: 'current_liturgy',
                    actionType: 'preset',
                    presetId: 'current_liturgy',
                    defaultTitle: 'Liturgy',
                    altTitle: 'Ḳidasé',
                    defaultSubtitle: 'Divine Liturgy',
                    rowSlot: 1,
                    tooltip: 'Full Divine Liturgy (Ḳidasé) with today’s appointed lectionary readings and Anaphora.',
                    iconSrc: 'img/tiles/mystery-of-communion.jpg',
                    iconW: 320,
                    iconH: 207,
                    iconAlt: 'Icon of the Mystery of Holy Communion',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'daily_prayer',
                    actionType: 'preset',
                    presetId: 'daily_prayer',
                    defaultTitle: 'Daily',
                    altTitle: 'Zezewetr',
                    defaultSubtitle: 'Zezewetir Tselot',
                    rowSlot: 1,
                    tooltip: 'Daily prayers (Zezewetir Tselot) — Our Father, Hail Mary, and Nicene Creed.',
                    iconSrc: 'img/tiles/silus-kidus.webp',
                    iconW: 265,
                    iconH: 320,
                    iconAlt: 'Icon of the Holy Trinity (Silus Kidus)',
                    iconFit: 'contain',
                    iconStyle: 'clean'
                },
                {
                    id: 'praise_of_mary',
                    actionType: 'preset',
                    presetId: 'praise_of_mary',
                    defaultTitle: 'Theotokia',
                    altTitle: 'Widasé Maryam',
                    defaultSubtitle: 'Widasé Maryam',
                    rowSlot: 1,
                    tooltip: 'Today’s Praise of Mary (Widasé Maryam) and the Angels Praise Mary.',
                    iconSrc: 'img/tiles/theotokia.webp',
                    iconW: 320,
                    iconH: 314,
                    iconAlt: 'Icon of the Virgin Mary with her beloved Son',
                    iconFit: 'contain',
                    iconStyle: 'clean'
                },
                {
                    id: 'yaredawi_psalter',
                    actionType: 'psalm_picker',
                    pickerMode: 'psalms',
                    presetId: 'yaredawi_psalter',
                    defaultTitle: 'Psalms',
                    altTitle: 'Mezmure Dawit',
                    defaultSubtitle: 'Yaredawi Psalter',
                    rowSlot: 2,
                    tooltip: 'Pick traditional Psalm combinations or build your own Psalms of David set.',
                    iconSrc: 'img/tiles/king-david.jpg?v=2',
                    iconW: 267,
                    iconH: 320,
                    iconAlt: 'Illuminated manuscript of King David playing the begena harp',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'prayer_night',
                    actionType: 'psalm_picker',
                    pickerMode: 'prayer_night',
                    presetId: 'prayer_night',
                    defaultTitle: 'Prayer Night',
                    altTitle: 'Tselote Serk',
                    defaultSubtitle: 'Saturday • Oakland DMKM',
                    rowSlot: 2,
                    tooltip: 'Prayers for our weekly English service at Oakland St. Michael Ethiopian Orthodox Church.',
                    iconSrc: 'img/tiles/st-michael.jpg',
                    iconW: 296,
                    iconH: 320,
                    iconAlt: 'Icon of Archangel St. Michael watching over the faithful',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'servants',
                    actionType: 'servants',
                    defaultTitle: 'Servants',
                    defaultSubtitle: 'Prayers for Servants',
                    rowSlot: 2,
                    tooltip: 'Prayers for Sunday School and church servants before teaching or ministry.',
                    iconSrc: 'img/tiles/servants.jpg?v=3',
                    iconW: 320,
                    iconH: 294,
                    iconAlt: 'Illuminated manuscript of Jesus Christ washing the feet of His disciples',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'customize',
                    actionType: 'customize_modal',
                    presetId: 'customize',
                    defaultTitle: 'Customize',
                    defaultSubtitle: 'Prayers & Languages',
                    rowSlot: 1,
                    tooltip: 'Pick your exact prayers, readings, and parallel languages in one place.',
                    iconSrc: 'img/tiles/good-shepherd.jpg',
                    iconW: 189,
                    iconH: 320,
                    iconAlt: 'Icon of Christ the Good Shepherd',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                }
            ]
        },
        {
            id: 'readings',
            title: 'Readings',
            ethiopic: 'ምንባባት',
            layout: 'shelf-one-row',
            hasInfoModal: true,
            infoModalType: 'read',
            tiles: [
                {
                    id: 'liturgy_readings',
                    actionType: 'preset',
                    presetId: 'liturgy_readings',
                    defaultTitle: 'Liturgy',
                    altTitle: 'ZeḲidasé',
                    defaultSubtitle: 'Official Lectionary',
                    tooltip: 'Today’s Matins and Divine Liturgy Bible readings from the official EOTC lectionary.',
                    iconSrc: 'img/tiles/jesus-the-teacher.jpg',
                    iconW: 187,
                    iconH: 320,
                    iconAlt: 'Icon of Jesus Christ the Teacher holding the Gospel',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'vespers_readings',
                    actionType: 'preset',
                    presetId: 'vespers_readings',
                    defaultTitle: 'Vespers',
                    altTitle: 'ZeSerk',
                    defaultSubtitle: 'Evening Lectionary',
                    tooltip: 'Evening Vespers Psalm (Misbak) and Gospel readings from the official EOTC lectionary.',
                    iconSrc: 'img/tiles/vespers-readings.jpg?v=3',
                    iconW: 272,
                    iconH: 320,
                    iconAlt: 'Traditional Ethiopian Orthodox icon of the Crucifixion of our Lord Jesus Christ',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'daily_scriptures',
                    actionType: 'preset',
                    presetId: 'daily_scriptures',
                    defaultTitle: 'Daily Bible',
                    defaultSubtitle: 'Morning / Evening',
                    tooltip: 'Morning & evening Bible reading plan from the 1938 EOTC Prayer Book.',
                    iconSrc: 'img/tiles/daily-bible.jpg',
                    iconW: 320,
                    iconH: 313,
                    iconAlt: 'Illuminated manuscript of the Child Jesus reading Scripture in the Temple',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'night_hours',
                    actionType: 'preset',
                    presetId: 'night_hours',
                    defaultTitle: 'Night Hours',
                    altTitle: 'ZeSe’atat',
                    defaultSubtitle: "Se'atat Readings",
                    tooltip: 'Weekly rotating scripture readings for Night Hours (Se\'atat), not the chanted hymns.',
                    iconSrc: 'img/tiles/night-hours.jpg?v=2',
                    iconW: 320,
                    iconH: 292,
                    iconAlt: 'Illuminated manuscript of saints in night prayer with uplifted hands',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                },
                {
                    id: 'miracles_of_mary',
                    actionType: 'preset',
                    presetId: 'miracles_of_mary',
                    defaultTitle: 'Miracles',
                    altTitle: 'ZeTe’amirat',
                    defaultSubtitle: "Te'amire Maryam",
                    betaBadge: true,
                    tooltip: 'Read stories from the Miracles of Mary (Te\'amire Maryam) with English translations.',
                    iconSrc: 'img/tiles/miracles.jpg',
                    iconW: 315,
                    iconH: 320,
                    iconAlt: '17th-century Ethiopian icon of Our Lady Mary and Christ under the Covenant of Mercy',
                    iconFit: 'contain',
                    iconStyle: 'icon-framed'
                }
            ]
        },
        {
            id: 'learn',
            title: 'Learn',
            ethiopic: 'ትምህርት',
            collapsible: true,
            defaultCollapsed: true,
            hasInfoModal: true,
            infoModalType: 'learn',
            subsections: LEARN_SCHOOL_SUBSECTIONS,
            tiles: LEARN_SCHOOL_SUBSECTIONS.flatMap(sub => sub.tiles)
        }
    ];

    const DEFAULT_FIVE_SCHOOL_CATEGORIES = [
        'school_reading',
        'school_liturgy',
        'school_chant',
        'school_poetry',
        'school_books'
    ];

    const state = {
        isActive: false,
        viewMode: 'home', // 'home' | 'games' | 'geez' | 'alphabet'
        learnSectionExpanded: false,
        activeTab: 'jeopardy', // 'jeopardy' | 'blitz' | 'prophecies' | 'matcher' | 'interlinear'
        selectedClassId: 'st_michael', // 'st_kirkos' | 'st_arsema' | 'st_john' | 'st_michael'
        tvProjectionMode: false,
        hdmiConnected: false,
        teamCount: 2,
        gameTheme: 'creation_sky', // 'creation_sky' (Heavenly) | 'default' | 'st_john_meadow' | 'oakland_plushy'
        celebrationEffects: true,
        pendingFx: null, // 'correct' | 'wrong' | null

        // Interlinear state
        selectedPassageId: 'trinitarian_invocation',
        customPrayerIndex: 0,
        useCustomPrayerStanza: false,
        showInterlinearPhonetics: true,
        showInterlinearGrammar: true,
        inspectedWordObj: null,

        // Alphabet (Nebab Bet / Fidel) classroom state
        alphabetMode: 'hahu', // 'hahu' | 'abugida' | 'numbers' | 'prayers'
        alphabetIncludeAmharic: false,
        alphabetRowFocus: false,
        alphabetRowIdx: 0,
        alphabetColIdx: 0,
        alphabetAbugidaShuffled: false,
        alphabetShuffledList: [],
        alphabetShuffledIdx: 0,
        alphabetSelectedNumeralIdx: 0,
        alphabetPrayerSubMode: 'words', // 'words' | 'our_father' | 'gabriel'
        alphabetPrayerIdx: 0,

        // Phrase Matcher state
        selectedMatcherPackId: 'st_john_daily_prayer',
        showMatcherPhonetics: true,
        matcherCards: [],
        selectedLeftId: null,
        selectedRightId: null,
        matchedPairIds: [],
        matcherMistakes: 0,
        matcherMoves: 0,
        lastMatchedNote: '',

        // Qidase Scramble state
        selectedScramblePackId: 'lectionary_progression',
        scrambleItems: [],
        selectedScrambleIndex: null,
        scrambleChecked: false,
        scrambleIsCorrect: false,

        // Classroom Teams state
        teams: JSON.parse(JSON.stringify(DEFAULT_TEAMS)),
        activeTeamIndex: 0,

        // Jeopardy state (5 Traditional EOTC Church Schools by default)
        selectedCategoryIds: [...DEFAULT_FIVE_SCHOOL_CATEGORIES],
        userCustomizedCategories: false,
        prioritizeSelectedReadings: true,
        jeopardyBoard: [], // Array of { categoryId, title, ethiopic, clues: [...] }
        jeopardyBoardVersion: 0,
        lectionaryVariantOffset: 0,
        boardJustRefreshed: false,
        activeClue: null, // { colIdx, rowIdx, categoryTitle, clue, showOptions, revealedAnswer, pickedOption }
        showCategoryPickerModal: false,
        playedClueIds: [],

        // Liturgical Response Blitz state
        blitzQueue: [],
        blitzCurrentIndex: 0,
        blitzClueLevel: 1, // 1: Ge'ez + Choices, 2: Phonetic revealed
        blitzStreak: 0,
        blitzTotalSolved: 0,
        blitzAnsweredCurrent: false,
        blitzSelectedAnswer: null,

        // Messianic Prophecies ("Who Prophesied This?") game state
        prophecySeasonFilter: null, // null = auto-detect from active Ethiopian liturgical calendar
        prophecyUserSelectedSeason: false,
        prophecyQueue: [],
        prophecyCurrentIndex: 0,
        prophecyShowHint: false,
        prophecyAnsweredCurrent: false,
        prophecySelectedAnswer: null,
        prophecyStreak: 0,
        prophecyTotalSolved: 0
    };

    function getLexicon() {
        if (typeof window !== 'undefined' && window.GeezLexiconService) {
            return window.GeezLexiconService;
        }
        return null;
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function shuffleArray(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = copy[i];
            copy[i] = copy[j];
            copy[j] = temp;
        }
        return copy;
    }

    function loadLearningSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed.selectedClassId) state.selectedClassId = parsed.selectedClassId;
                if (parsed.activeTab) state.activeTab = parsed.activeTab;
                if (typeof parsed.showInterlinearPhonetics === 'boolean') state.showInterlinearPhonetics = parsed.showInterlinearPhonetics;
                if (typeof parsed.showInterlinearGrammar === 'boolean') state.showInterlinearGrammar = parsed.showInterlinearGrammar;
                if (typeof parsed.showMatcherPhonetics === 'boolean') state.showMatcherPhonetics = parsed.showMatcherPhonetics;
                if (typeof parsed.teamCount === 'number' && parsed.teamCount >= 1 && parsed.teamCount <= 4) {
                    state.teamCount = parsed.teamCount;
                }
                if (typeof parsed.gameTheme === 'string') {
                    state.gameTheme = parsed.gameTheme;
                }
                state.celebrationEffects = true;
                if (Array.isArray(parsed.teams) && parsed.teams.length >= 4) state.teams = parsed.teams;
                if (typeof parsed.userCustomizedCategories === 'boolean') {
                    state.userCustomizedCategories = parsed.userCustomizedCategories;
                }
                if (state.userCustomizedCategories && Array.isArray(parsed.selectedCategoryIds) && parsed.selectedCategoryIds.length >= 1) {
                    state.selectedCategoryIds = parsed.selectedCategoryIds;
                } else {
                    state.selectedCategoryIds = [...DEFAULT_FIVE_SCHOOL_CATEGORIES];
                }
            }
            const rawHistory = localStorage.getItem(STORAGE_KEY_JEOPARDY_HISTORY);
            if (rawHistory) {
                const hist = JSON.parse(rawHistory);
                if (Array.isArray(hist)) state.playedClueIds = hist;
            }
        } catch (e) {}
    }

    function saveLearningSettings() {
        try {
            localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify({
                selectedClassId: state.selectedClassId,
                activeTab: state.activeTab,
                showInterlinearPhonetics: state.showInterlinearPhonetics,
                showInterlinearGrammar: state.showInterlinearGrammar,
                showMatcherPhonetics: state.showMatcherPhonetics,
                teamCount: state.teamCount,
                gameTheme: state.gameTheme,
                celebrationEffects: state.celebrationEffects,
                teams: state.teams,
                selectedCategoryIds: state.selectedCategoryIds,
                userCustomizedCategories: state.userCustomizedCategories
            }));
        } catch (e) {}
    }

    function isExternalDisplayConnected() {
        try {
            if (state.hdmiConnected) return true;
            if (typeof window !== 'undefined' && window.screen && window.screen.isExtended === true) {
                return true;
            }
        } catch (e) {}
        return false;
    }

    function recordPlayedClueId(clueId) {
        if (!clueId) return;
        state.playedClueIds = [clueId, ...state.playedClueIds.filter(id => id !== clueId)].slice(0, MAX_HISTORY_IDS);
        try {
            localStorage.setItem(STORAGE_KEY_JEOPARDY_HISTORY, JSON.stringify(state.playedClueIds));
        } catch (e) {}
    }

    function getCurrentClassMeta() {
        const lex = getLexicon();
        if (!lex) return { id: 'st_michael', name: "St. Michael's Kids", ageRange: 'Ages 13+', boardSize: 5, matcherPairs: 8, allowedTabs: ['blitz', 'jeopardy', 'matcher', 'interlinear'] };
        return lex.SUNDAY_SCHOOL_CLASSES.find(c => c.id === state.selectedClassId) || lex.SUNDAY_SCHOOL_CLASSES[3];
    }

    // ========================================================================
    // DYNAMIC CLUE GENERATOR FROM SELECTED LITURGICAL READINGS IN THE APP
    // ========================================================================
    function generateSelectedReadingsClues(variantOffset = 0) {
        const variant = ((Number(variantOffset) || 0) % 3 + 3) % 3;
        const clues = [];
        const appBridge = (typeof window !== 'undefined' && window.__mountOfMercy) ? window.__mountOfMercy : null;
        const snapshot = (appBridge && typeof appBridge.getActiveLectionaryReadingsSnapshot === 'function')
            ? appBridge.getActiveLectionaryReadingsSnapshot()
            : null;

        const refs = (snapshot && snapshot.kidaseLectionaryRefs) ? snapshot.kidaseLectionaryRefs : {
            pauline: 'Romans 9:17-30',
            universal: 'Jude 1:6-14',
            acts: 'Acts 10:3-9',
            psalm: 'Psalms 33:16-17',
            gospel: 'Luke 18:1-9',
            morningPsalm: 'Psalms 34:7-8',
            morningGospel: 'Matthew 24:30-36'
        };

        // 1. 100 pts: Holy Gospel Book, Evangelist & Liturgical Practice
        const gospelRef = refs.gospel || 'Luke 18:1-9';
        const gospelBookMatch = gospelRef.match(/^(Matthew|Mark|Luke|John)/i);
        const gospelEvangelist = gospelBookMatch ? gospelBookMatch[1] : 'Luke';
        const allEvangelists = ['Matthew', 'Mark', 'Luke', 'John'];
        const evangelistSymbols = {
            Matthew: 'Human / Angelic Face (Christ\'s Incarnation)',
            Mark: 'Winged Lion (Christ\'s Royal Resurrection)',
            Luke: 'Winged Ox (Christ\'s Priestly Sacrifice)',
            John: 'Soaring Eagle (Christ\'s Lofty Divinity)'
        };
        if (variant === 0) {
            clues.push({
                id: 'dyn_gospel_' + gospelRef.replace(/\s+/g, '_'),
                points: 100,
                minTier: 'hitsanat',
                prompt: 'In today\'s selected Divine Liturgy readings (' + gospelRef + '), from which of the Four Evangelists is the Holy Gospel proclaimed?',
                answer: 'St. ' + gospelEvangelist + ' (' + gospelRef + ')',
                options: allEvangelists.map(ev => 'St. ' + ev + ' (' + gospelRef + ')'),
                insight: 'Today\'s appointed Liturgy Gospel reading in the app is ' + gospelRef + ', proclaimed from the Gospel according to St. ' + gospelEvangelist + '.'
            });
        } else if (variant === 1) {
            const symAnswer = evangelistSymbols[gospelEvangelist] || evangelistSymbols.Luke;
            clues.push({
                id: 'dyn_gospel_v1_' + gospelRef.replace(/\s+/g, '_'),
                points: 100,
                minTier: 'hitsanat',
                prompt: 'Today\'s Liturgy Gospel is ' + gospelRef + ' (St. ' + gospelEvangelist + '). Which of the Four Living Creatures is the traditional iconographic symbol of St. ' + gospelEvangelist + '?',
                answer: symAnswer,
                options: Object.values(evangelistSymbols),
                insight: 'The Four Evangelists are represented by the Four Living Creatures of Ezekiel 1 and Revelation 4: Matthew (Human), Mark (Lion), Luke (Ox), and John (Eagle).'
            });
        } else {
            clues.push({
                id: 'dyn_gospel_v2_' + gospelRef.replace(/\s+/g, '_'),
                points: 100,
                minTier: 'hitsanat',
                prompt: 'Who proclaims today\'s Holy Gospel (' + gospelRef + ') during the Qidase, and what do the faithful hold or do while listening?',
                answer: 'The Chief Priest proclaims it while all stand reverently with lighted candles/tapers',
                options: [
                    'The Chief Priest proclaims it while all stand reverently with lighted candles/tapers',
                    'The Subdeacon reads it silently while everyone sits',
                    'It is read only at the very end after dismissal',
                    'Only the choir sings it from behind a closed door'
                ],
                insight: 'Because the Gospel (' + gospelRef + ') contains the living words of Christ, the Chief Priest proclaims it with candles and incense.'
            });
        }

        // 2. 200 pts: Pauline Epistle identification & liturgical role
        const paulineRef = refs.pauline || 'Romans 9:17-30';
        const paulineBook = paulineRef.replace(/\s+\d+:.*$/, '').trim();
        const paulineDistractors = ['Romans', '1 Corinthians', 'Ephesians', 'Hebrews', 'Galatians', 'Philippians']
            .filter(b => b.toLowerCase() !== paulineBook.toLowerCase())
            .slice(0, 3);
        if (variant === 0) {
            clues.push({
                id: 'dyn_pauline_' + paulineRef.replace(/\s+/g, '_'),
                points: 200,
                minTier: 'hitsanat',
                prompt: 'Today\'s selected Pauline Epistle reading is "' + paulineRef + '". To which church or recipient did St. Paul write this epistle, and when is it read in the Qidase?',
                answer: paulineBook + ' — Read as the 1st Scripture reading of the Divine Liturgy',
                options: shuffleArray([
                    paulineBook + ' — Read as the 1st Scripture reading of the Divine Liturgy',
                    ...paulineDistractors.map(d => d + ' — Read after the Gospel')
                ]),
                insight: 'St. Paul\'s Epistle (' + paulineRef + ') is always the first of the five lectionary readings in the Qidase.'
            });
        } else if (variant === 1) {
            clues.push({
                id: 'dyn_pauline_v1_' + paulineRef.replace(/\s+/g, '_'),
                points: 200,
                minTier: 'hitsanat',
                prompt: 'Who reads today\'s Pauline Epistle (' + paulineRef + ') in the Divine Liturgy, and what is its Ge\'ez liturgical title?',
                answer: 'The Chief Deacon — titled መልእክተ ጳውሎስ (Mel\'ikte Pawlos)',
                options: [
                    'The Chief Deacon — titled መልእክተ ጳውሎስ (Mel\'ikte Pawlos)',
                    'The Assistant Priest — titled ግብረ ሐዋርያት (Gbre Ḥawaryat)',
                    'The Bishop only — titled ጸሎተ ኪዳን (Tselote Kīdan)',
                    'The Choir Leader — titled ውዳሴ ማርያም (Wdase Maryam)'
                ],
                insight: 'In the EOTC Qidase, the Chief Deacon proclaims the Pauline Epistle (' + paulineRef + ') as the very first New Testament reading.'
            });
        } else {
            clues.push({
                id: 'dyn_pauline_v2_' + paulineRef.replace(/\s+/g, '_'),
                points: 200,
                minTier: 'hitsanat',
                prompt: 'Immediately after today\'s Pauline Epistle (' + paulineRef + '), which of the five Liturgy Scripture readings comes 2nd?',
                answer: 'The Universal / Catholic Epistle (' + (refs.universal || 'Universal Epistle') + ')',
                options: [
                    'The Universal / Catholic Epistle (' + (refs.universal || 'Universal Epistle') + ')',
                    'The Holy Gospel (' + gospelRef + ')',
                    'The Dismissal Blessing',
                    'The Prayer of Penitence'
                ],
                insight: 'The fixed 5-step Liturgy of the Word order is: (1) Pauline → (2) Universal Epistle → (3) Acts → (4) Misbak Psalm → (5) Holy Gospel.'
            });
        }

        // 3. 300 pts: Universal Epistle Author & Order
        const universalRef = refs.universal || 'Jude 1:6-14';
        const univBook = universalRef.replace(/\s+\d+:.*$/, '').trim();
        let univAuthor = 'Jude';
        if (appBridge && typeof appBridge.getUniversalEpistleAuthor === 'function') {
            const authorObj = appBridge.getUniversalEpistleAuthor(universalRef);
            if (authorObj && authorObj.english) univAuthor = authorObj.english;
        } else if (/Jude/i.test(univBook)) {
            univAuthor = 'Jude';
        } else if (/Peter/i.test(univBook)) {
            univAuthor = 'Peter';
        } else if (/John/i.test(univBook)) {
            univAuthor = 'John';
        } else if (/James/i.test(univBook)) {
            univAuthor = 'James';
        }
        const actsLabel = refs.acts || 'Acts';
        if (variant === 0) {
            const univAnswer = 'Apostle ' + univAuthor + ' (' + universalRef + ') — followed by Acts (' + actsLabel + ')';
            clues.push({
                id: 'dyn_universal_' + universalRef.replace(/\s+/g, '_'),
                points: 300,
                minTier: 'st_arsema',
                prompt: 'Today\'s selected Universal (Catholic) Epistle is ' + universalRef + '. Which Apostle authored this epistle, and what comes immediately after it in the Liturgy?',
                answer: univAnswer,
                options: [
                    univAnswer,
                    'St. Paul — followed by the Prayer of the Covenant',
                    'St. Luke — followed by the Dismissal Blessing',
                    'King David — followed by the Nicene Creed'
                ],
                insight: 'The Universal Epistle (' + universalRef + ') is the 2nd reading of the Qidase and is followed immediately by Acts of the Apostles (' + actsLabel + ').'
            });
        } else if (variant === 1) {
            clues.push({
                id: 'dyn_universal_v1_' + universalRef.replace(/\s+/g, '_'),
                points: 300,
                minTier: 'st_arsema',
                prompt: 'Why are books like today\'s reading "' + universalRef + '" (by St. ' + univAuthor + ') called "Universal" (Catholic) Epistles in the Liturgy?',
                answer: 'Because they were addressed to the universal Church everywhere, not just one single city',
                options: [
                    'Because they were addressed to the universal Church everywhere, not just one single city',
                    'Because they were written in Old Testament times before Christ',
                    'Because they are read only once a year on Easter',
                    'Because they contain only Psalms and hymns'
                ],
                insight: 'The seven Universal Epistles (James, 1–2 Peter, 1–3 John, and Jude) address believers across the entire Church.'
            });
        } else {
            clues.push({
                id: 'dyn_universal_v2_' + universalRef.replace(/\s+/g, '_'),
                points: 300,
                minTier: 'st_arsema',
                prompt: 'Who proclaims today\'s Universal Epistle (' + universalRef + ') in the EOTC Qidase, and which reading comes immediately BEFORE it?',
                answer: 'The Assistant Deacon — preceded by the Pauline Epistle (' + paulineRef + ')',
                options: [
                    'The Assistant Deacon — preceded by the Pauline Epistle (' + paulineRef + ')',
                    'The Chief Priest — preceded by the Holy Gospel',
                    'The Congregation — preceded by the Nicene Creed',
                    'The Assistant Priest — preceded by the Misbak Psalm'
                ],
                insight: 'After the Chief Deacon finishes ' + paulineRef + ', the Assistant Deacon proclaims the Universal Epistle (' + universalRef + ').'
            });
        }

        // 4. 400 pts: Liturgy Psalm (Misbak) & LXX/MT Numbering
        const psalmRef = refs.psalm || 'Psalms 33:16-17';
        const psMatch = psalmRef.match(/Psalms?\s+(\d+):(\d+)(?:-(\d+))?/i);
        let lxxInfo = 'Chanted by the Deacon and repeated by the congregation before the Gospel';
        if (psMatch && appBridge && typeof appBridge.convertMtToLxx === 'function') {
            const mtCh = parseInt(psMatch[1], 10);
            const mtV = parseInt(psMatch[2], 10);
            const conv = appBridge.convertMtToLxx(mtCh, mtV);
            const lxxCh = (conv && typeof conv === 'object') ? conv.lxxChapter : conv;
            const geezNum = typeof appBridge.toGeezNumeral === 'function' ? appBridge.toGeezNumeral(lxxCh) : lxxCh;
            lxxInfo = 'Psalm ' + lxxCh + ' in Septuagint/Ge\'ez (መዝሙር ' + geezNum + ')';
        }

        let typicalIncipit = '';
        if (psMatch && typeof TYPICAL_PSALMS !== 'undefined' && Array.isArray(TYPICAL_PSALMS)) {
            const mtCh = parseInt(psMatch[1], 10);
            const mtStart = parseInt(psMatch[2], 10);
            const preferredId = snapshot && snapshot.selectedTypicalPsalmIds && snapshot.selectedTypicalPsalmIds.psalm;
            const foundTyp = (preferredId && TYPICAL_PSALMS.find(p => p.id === preferredId && p.mc === mtCh && p.ms === mtStart))
                || TYPICAL_PSALMS.find(p => p.mc === mtCh && p.ms === mtStart);
            if (foundTyp && foundTyp.g) {
                typicalIncipit = ' ("' + foundTyp.g.slice(0, 45) + '...")';
            }
        }

        if (variant === 0) {
            const misbakAnswer = lxxInfo + ' — Chanted between Acts (' + actsLabel + ') and the Gospel (' + gospelRef + ')';
            clues.push({
                id: 'dyn_misbak_' + psalmRef.replace(/\s+/g, '_'),
                points: 400,
                minTier: 'st_john',
                prompt: 'Today\'s selected Liturgy Psalm (ምስባክ / Misbak) is ' + psalmRef + ' (NKJV)' + typicalIncipit + '. What is its Septuagint / Ge\'ez Psalm chapter number and liturgical role?',
                answer: misbakAnswer,
                options: [
                    misbakAnswer,
                    'Psalm 150 — Chanted only after Holy Communion',
                    'Psalm 1 — Read silently by the Deacon before vesting',
                    'Psalm 119 — Chanted only on Good Friday'
                ],
                insight: 'Today\'s Misbak is ' + psalmRef + ' (' + lxxInfo + '), chanted responsorially between the Deacon and People right before the Gospel.'
            });
        } else if (variant === 1) {
            clues.push({
                id: 'dyn_misbak_v1_' + psalmRef.replace(/\s+/g, '_'),
                points: 400,
                minTier: 'st_john',
                prompt: 'How is today\'s Misbak (' + psalmRef + ' / ' + lxxInfo + ') chanted during the Divine Liturgy?',
                answer: 'The Deacon chants each verse and the congregation repeats it right before the Holy Gospel (' + gospelRef + ')',
                options: [
                    'The Deacon chants each verse and the congregation repeats it right before the Holy Gospel (' + gospelRef + ')',
                    'The Priest whispers it silently behind the sanctuary veil',
                    'It is read before the Pauline Epistle while everyone sits',
                    'It is sung only after the final dismissal blessing'
                ],
                insight: 'The Misbak bridges Old Testament prophecy (King David\'s Psalms) directly into the New Testament Gospel (' + gospelRef + ').'
            });
        } else {
            const morningPsRef = refs.morningPsalm || psalmRef;
            clues.push({
                id: 'dyn_misbak_v2_' + psalmRef.replace(/\s+/g, '_'),
                points: 400,
                minTier: 'st_john',
                prompt: 'Today\'s Qidase Misbak is ' + psalmRef + ' (' + lxxInfo + '). What does the Ge\'ez word "ምስባክ" (Misbak) literally mean in liturgical worship?',
                answer: 'Proclamation / Preaching Psalm — announcing the theme of the coming Gospel (' + gospelRef + ')',
                options: [
                    'Proclamation / Preaching Psalm — announcing the theme of the coming Gospel (' + gospelRef + ')',
                    'The wooden lectern used in the sanctuary',
                    'The final incense prayer after Communion',
                    'The fasting rule for Wednesdays and Fridays'
                ],
                insight: 'From the Ge\'ez root ሰበከ (to preach/proclaim), the Misbak (today ' + psalmRef + ', Morning: ' + morningPsRef + ') proclaims the Gospel\'s message in advance.'
            });
        }

        // 5. 500 pts: Selected Anaphora & Acts Reading synthesis
        const anaphoraName = snapshot && snapshot.selectedAnaphora === 'mary'
            ? 'The Anaphora of Our Lady Mary (ቅዳሴ ማርያም)'
            : (snapshot && snapshot.selectedAnaphora === 'lord'
                ? 'The Anaphora of Our Lord Jesus Christ (ቅዳሴ እግዚእ)'
                : (snapshot && snapshot.selectedAnaphora === 'the300'
                    ? 'The Anaphora of the 300 (ቅዳሴ ሠለስቱ ምእት)'
                    : (snapshot && snapshot.selectedAnaphora === 'athanasius'
                        ? 'The Anaphora of St. Athanasius (ቅዳሴ አትናቴዎስ)'
                        : (snapshot && snapshot.selectedAnaphora === 'basil'
                            ? 'The Anaphora of St. Basil (ቅዳሴ ባስልዮስ)'
                            : (snapshot && snapshot.selectedAnaphora === 'gregory'
                                ? 'The Anaphora of St. Gregory of Nyssa (ቅዳሴ ጎርጎርዮስ ዘኑሲስ)'
                                : (snapshot && snapshot.selectedAnaphora === 'epiphanius'
                                    ? 'The Anaphora of St. Epiphanius (ቅዳሴ ኤጲፋንዮስ)'
                                    : (snapshot && snapshot.selectedAnaphora === 'chrysostom'
                                        ? 'The Anaphora of St. John Chrysostom (ቅዳሴ ዮሐንስ አፈ ወርቅ)'
                                        : (snapshot && snapshot.selectedAnaphora === 'cyril'
                                            ? 'The Anaphora of St. Cyril (ቅዳሴ ቄርሎስ)'
                                            : (snapshot && snapshot.selectedAnaphora === 'jacob'
                                                ? 'The Anaphora of St. Jacob of Serug (ቅዳሴ ያዕቆብ ዘሥሩግ)'
                                                : 'The Anaphora of the Apostles (ቅዳሴ ሐዋርያት)')))))))));
        const actsRef = refs.acts || 'Acts 10:3-9';
        if (variant === 0) {
            const synthAnswer = 'Read by the Assistant Priest (' + actsRef + ') • Selected Anaphora: ' + anaphoraName;
            clues.push({
                id: 'dyn_synthesis_' + actsRef.replace(/\s+/g, '_') + '_' + (snapshot ? snapshot.selectedAnaphora : 'apostles'),
                points: 500,
                minTier: 'st_john',
                prompt: 'In the app\'s current Liturgy configuration, the 3rd reading is ' + actsRef + ' (ግብረ ሐዋርያት). Who reads Acts of the Apostles in the Qidase, and which Anaphora (ፍሬ ቅዳሴ) is currently selected?',
                answer: synthAnswer,
                options: [
                    synthAnswer,
                    'Read by the Subdeacon • Selected Anaphora: Anaphora of St. Mark',
                    'Chanted by the Choir • Selected Anaphora: Prayer of Manasseh',
                    'Read by the Lay Reader • Selected Anaphora: Book of the Hours'
                ],
                insight: 'In the EOTC Qidase, the Assistant Priest reads Acts of the Apostles (' + actsRef + '), whereas the Deacons read the Pauline and Universal Epistles.'
            });
        } else if (variant === 1) {
            clues.push({
                id: 'dyn_synthesis_v1_' + actsRef.replace(/\s+/g, '_') + '_' + (snapshot ? snapshot.selectedAnaphora : 'apostles'),
                points: 500,
                minTier: 'st_john',
                prompt: 'Which Evangelist authored the Book of Acts (today\'s 3rd reading: ' + actsRef + '), and what is the Ge\'ez title of this book?',
                answer: 'St. Luke the Evangelist — titled ግብረ ሐዋርያት (Gbre Ḥawaryat)',
                options: [
                    'St. Luke the Evangelist — titled ግብረ ሐዋርያት (Gbre Ḥawaryat)',
                    'St. Matthew — titled ወንጌል ቅዱስ (Wengél Ḳdus)',
                    'St. John — titled ራእየ ዮሐንስ (Ra\'ye Yoḥanns)',
                    'St. Mark — titled መዝሙረ ዳዊት (Mezmure Dawīt)'
                ],
                insight: 'St. Luke wrote both his Gospel and Acts of the Apostles (ግብረ ሐዋርያት), chronicling the early Church empowered by the Holy Spirit.'
            });
        } else {
            const anaphoraAuthor = snapshot && snapshot.selectedAnaphora === 'mary'
                ? 'Abba Heryacos, Bishop of Behnesa (for ' + anaphoraName + ')'
                : (snapshot && snapshot.selectedAnaphora === 'lord'
                    ? 'Our Lord Jesus Christ in the Book of the Covenant / Metshafe Kidan (for ' + anaphoraName + ')'
                    : (snapshot && snapshot.selectedAnaphora === 'the300'
                        ? 'The 318 Orthodox Fathers of the Council of Nicaea (for ' + anaphoraName + ')'
                        : (snapshot && snapshot.selectedAnaphora === 'athanasius'
                            ? 'St. Athanasius the Apostolic, Patriarch of Alexandria (for ' + anaphoraName + ')'
                            : (snapshot && snapshot.selectedAnaphora === 'basil'
                                ? 'St. Basil the Great, Archbishop of Caesarea (for ' + anaphoraName + ')'
                                : (snapshot && snapshot.selectedAnaphora === 'gregory'
                                    ? 'St. Gregory, Bishop of Nyssa (for ' + anaphoraName + ')'
                                    : (snapshot && snapshot.selectedAnaphora === 'epiphanius'
                                        ? 'St. Epiphanius, Bishop of Salamis in Cyprus (for ' + anaphoraName + ')'
                                        : (snapshot && snapshot.selectedAnaphora === 'chrysostom'
                                            ? 'St. John Chrysostom, Archbishop of Constantinople (for ' + anaphoraName + ')'
                                            : (snapshot && snapshot.selectedAnaphora === 'cyril'
                                                ? 'St. Cyril, Patriarch of Alexandria (for ' + anaphoraName + ')'
                                                : (snapshot && snapshot.selectedAnaphora === 'jacob'
                                                    ? 'St. Jacob (James) of Serug (for ' + anaphoraName + ')'
                                                    : 'The Holy Apostles (for ' + anaphoraName + ')')))))))));
            clues.push({
                id: 'dyn_synthesis_v2_' + actsRef.replace(/\s+/g, '_') + '_' + (snapshot ? snapshot.selectedAnaphora : 'apostles'),
                points: 500,
                minTier: 'st_john',
                prompt: 'Today\'s selected Anaphora in the app is ' + anaphoraName + '. Who is its author/tradition, and where does the Anaphora begin in the Divine Liturgy?',
                answer: anaphoraAuthor + ' — begins after the Nicene Creed & Kiss of Peace',
                options: [
                    anaphoraAuthor + ' — begins after the Nicene Creed & Kiss of Peace',
                    'King Solomon — begins before the Pauline Epistle (' + paulineRef + ')',
                    'Prophet Isaiah — read instead of Acts (' + actsRef + ')',
                    'St. Ephrem — prayed only in the Evening'
                ],
                insight: 'After the Readings (' + paulineRef + ', ' + universalRef + ', ' + actsRef + ', ' + psalmRef + ', ' + gospelRef + '), Creed, and Kiss of Peace, the church enters ' + anaphoraName + '.'
            });
        }

        return clues;
    }

    // ========================================================================
    // PROCEDURAL SUPPLEMENTAL CLUE GENERATORS (FROM LIVE LEXICON & DATASETS)
    // ========================================================================
    function buildProceduralCategoryClues(catId, lex) {
        const extra = [];
        const appBridge = (typeof window !== 'undefined' && window.__mountOfMercy) ? window.__mountOfMercy : null;

        if (catId === 'geez_vocab' && lex && Array.isArray(lex.MATCHER_PACKS)) {
            const allPairs = [];
            lex.MATCHER_PACKS.forEach(pack => {
                (pack.pairs || []).forEach(pair => {
                    if (pair && pair.geez && pair.english && pair.english.length <= 55) {
                        allPairs.push(pair);
                    }
                });
            });
            const uniqueByGeez = [];
            const seenG = new Set();
            allPairs.forEach(p => {
                if (!seenG.has(p.geez)) {
                    seenG.add(p.geez);
                    uniqueByGeez.push(p);
                }
            });
            uniqueByGeez.forEach((pair, idx) => {
                const wrongPool = shuffleArray(
                    uniqueByGeez.filter(o => o.english !== pair.english).map(o => o.english)
                );
                if (wrongPool.length < 3) return;
                const pts = [100, 200, 300][idx % 3];
                extra.push({
                    id: 'proc_vocab_' + pair.id,
                    points: pts,
                    minTier: pts === 100 ? 'hitsanat' : 'st_arsema',
                    prompt: 'What is the English meaning of the liturgical Ge\'ez expression "' + pair.geez + '" (' + (pair.phonetic || pair.geez) + ')?',
                    answer: pair.english,
                    options: shuffleArray([pair.english, wrongPool[0], wrongPool[1], wrongPool[2]]),
                    insight: pair.note || ('"' + pair.geez + '" (' + (pair.phonetic || '') + ') means "' + pair.english + '".')
                });
            });
        }

        if (catId === 'loanwords' && typeof window !== 'undefined' && window.LOANWORD_MAPPING) {
            const entries = Object.entries(window.LOANWORD_MAPPING).filter(([, v]) =>
                v && v.lang && v.meaning && v.geez && v.original && v.meaning.length <= 55
            );
            const seenMeanings = new Set();
            const distinctEntries = entries.filter(([, v]) => {
                const key = v.meaning.toLowerCase();
                if (seenMeanings.has(key)) return false;
                seenMeanings.add(key);
                return true;
            });
            distinctEntries.forEach(([word, data], idx) => {
                const wrongMeanings = shuffleArray(
                    distinctEntries.filter(([w, d]) => w !== word && d.meaning !== data.meaning).map(([, d]) => d.meaning)
                );
                if (wrongMeanings.length < 3) return;
                const pts = [200, 300, 400, 500][idx % 4];
                extra.push({
                    id: 'proc_lw_' + word,
                    points: pts,
                    minTier: pts <= 200 ? 'st_arsema' : 'st_john',
                    prompt: 'The Ge\'ez liturgical loanword "' + word + '" (' + (data.phonetic || word) + ') entered from ' + data.lang + ' (' + data.original + '). What does it mean?',
                    answer: data.meaning,
                    options: shuffleArray([data.meaning, wrongMeanings[0], wrongMeanings[1], wrongMeanings[2]]),
                    insight: 'Origin: ' + data.lang + ' ' + data.original + ' • Native Ge\'ez equivalent: ' + data.geez + '.'
                });
            });
        }

        if (catId === 'psalms_athanasius') {
            // Dynamic Ethiopic numeral clues (authentic biblical/liturgical numbers)
            if (appBridge && typeof appBridge.toGeezNumeral === 'function') {
                const iconicNums = [
                    { n: 7, label: 'the 7 Canonical Hours of Prayer', pts: 100 },
                    { n: 12, label: 'the 12 Holy Apostles', pts: 100 },
                    { n: 14, label: 'the 14 EOTC Anaphoras', pts: 200 },
                    { n: 24, label: 'the 24 Heavenly Priests (Revelation 4:4)', pts: 200 },
                    { n: 40, label: 'the 40 days of fasting in the wilderness', pts: 300 },
                    { n: 50, label: 'the 50 days of Pascha to Pentecost', pts: 300 },
                    { n: 72, label: 'the 72 Disciples sent out by Christ', pts: 400 },
                    { n: 81, label: 'the 81 books of the EOTC Biblical Canon', pts: 400 },
                    { n: 151, label: 'the 151 Psalms in the Ge\'ez Psalter', pts: 500 },
                    { n: 318, label: 'the 318 Orthodox Fathers at the Council of Nicaea', pts: 500 }
                ];
                iconicNums.forEach(item => {
                    const gNum = appBridge.toGeezNumeral(item.n);
                    const distractors = shuffleArray(
                        iconicNums.filter(o => o.n !== item.n).map(o => String(o.n))
                    ).slice(0, 3);
                    extra.push({
                        id: 'proc_num_' + item.n,
                        points: item.pts,
                        minTier: item.pts <= 200 ? 'hitsanat' : 'st_arsema',
                        prompt: 'What Arabic number does the Ethiopic numeral "' + gNum + '" represent (remembered in the Church as ' + item.label + ')?',
                        answer: String(item.n),
                        options: shuffleArray([String(item.n), ...distractors]),
                        insight: 'Ethiopic numeral ' + gNum + ' equals ' + item.n + ' (' + item.label + ').'
                    });
                });
            }

            // Dynamic LXX <-> KJV Psalm conversion clues
            if (appBridge && typeof appBridge.convertMtToLxx === 'function') {
                const famousPsalms = [
                    { mt: 23, title: '"The Lord is my Shepherd"', pts: 200 },
                    { mt: 27, title: '"The Lord is my light and my salvation"', pts: 300 },
                    { mt: 34, title: '"I will bless the Lord at all times"', pts: 300 },
                    { mt: 51, title: '"Have mercy upon me, O God" (Repentance)', pts: 200 },
                    { mt: 91, title: '"He who dwells in the secret place of the Most High"', pts: 300 },
                    { mt: 103, title: '"Bless the Lord, O my soul"', pts: 400 },
                    { mt: 118, title: '"This is the day the Lord has made"', pts: 400 },
                    { mt: 121, title: '"I will lift up my eyes to the hills"', pts: 400 },
                    { mt: 136, title: '"For His mercy endures forever"', pts: 500 }
                ];
                famousPsalms.forEach(ps => {
                    const conv = appBridge.convertMtToLxx(ps.mt, 1);
                    const lxxCh = (conv && typeof conv === 'object') ? conv.lxxChapter : conv;
                    if (!lxxCh) return;
                    const gNum = (appBridge && typeof appBridge.toGeezNumeral === 'function') ? appBridge.toGeezNumeral(lxxCh) : String(lxxCh);
                    const ans = 'Psalm ' + lxxCh + ' (መዝሙር ' + gNum + ')';
                    const wrongNums = [lxxCh + 1, lxxCh + 2, Math.max(1, lxxCh - 2)];
                    extra.push({
                        id: 'proc_lxx_' + ps.mt,
                        points: ps.pts,
                        minTier: 'st_arsema',
                        prompt: 'In English Bibles (KJV/NKJV), ' + ps.title + ' is Psalm ' + ps.mt + '. What is its chapter number in the Ge\'ez / Septuagint (LXX) Psalter?',
                        answer: ans,
                        options: shuffleArray([
                            ans,
                            'Psalm ' + wrongNums[0],
                            'Psalm ' + wrongNums[1],
                            'Psalm ' + wrongNums[2]
                        ]),
                        insight: 'Between Psalms 10 and 146, the Ge\'ez/LXX number is 1 less than KJV/NKJV: Psalm ' + ps.mt + ' KJV = Psalm ' + lxxCh + ' LXX (መዝሙር ' + gNum + ').'
                    });
                });
            }

            // Dynamic St. Athanasius Psalm Prescription clues
            if (typeof ST_ATHANASIUS_PSALMS_GUIDE !== 'undefined' && Array.isArray(ST_ATHANASIUS_PSALMS_GUIDE)) {
                const singlePsalmEntries = ST_ATHANASIUS_PSALMS_GUIDE.filter(e =>
                    e && e.id && e.title && Array.isArray(e.psalms) && e.psalms.length === 1 && e.prescription
                ).slice(0, 12);
                singlePsalmEntries.forEach((entry, idx) => {
                    const targetPs = entry.psalms[0];
                    const wrongPs = shuffleArray([1, 8, 19, 22, 33, 45, 62, 83, 102, 117, 135, 149].filter(n => n !== targetPs)).slice(0, 3);
                    const ans = 'Psalm ' + targetPs + ' (LXX)';
                    const pts = [300, 400, 500][idx % 3];
                    extra.push({
                        id: 'proc_ath_' + entry.id,
                        points: pts,
                        minTier: 'st_john',
                        prompt: 'According to St. Athanasius\' Letter to Marcellinus, which Psalm (LXX) should you pray for: "' + entry.title + '"?',
                        answer: ans,
                        options: shuffleArray([ans, 'Psalm ' + wrongPs[0] + ' (LXX)', 'Psalm ' + wrongPs[1] + ' (LXX)', 'Psalm ' + wrongPs[2] + ' (LXX)']),
                        insight: entry.prescription
                    });
                });
            }
        }

        if (catId === 'school_reading') {
            if (lex && lex.CURATED_JEOPARDY_CLUES) {
                if (Array.isArray(lex.CURATED_JEOPARDY_CLUES.daily_prayers)) {
                    extra.push(...lex.CURATED_JEOPARDY_CLUES.daily_prayers);
                }
                if (Array.isArray(lex.CURATED_JEOPARDY_CLUES.psalms_athanasius)) {
                    extra.push(...lex.CURATED_JEOPARDY_CLUES.psalms_athanasius);
                }
            }
            extra.push(...buildProceduralCategoryClues('psalms_athanasius', lex));
        }

        if (catId === 'school_liturgy') {
            if (lex && lex.CURATED_JEOPARDY_CLUES) {
                if (Array.isArray(lex.CURATED_JEOPARDY_CLUES.qidase_responses)) {
                    extra.push(...lex.CURATED_JEOPARDY_CLUES.qidase_responses);
                }
                if (Array.isArray(lex.CURATED_JEOPARDY_CLUES.liturgy_order)) {
                    extra.push(...lex.CURATED_JEOPARDY_CLUES.liturgy_order);
                }
            }
        }

        if (catId === 'school_chant') {
            const guideData = (typeof window !== 'undefined' && window.LITURGY_GUIDE_DATA) ? window.LITURGY_GUIDE_DATA : null;
            if (guideData && Array.isArray(guideData.ZAIMA_QIRTS_TABLE)) {
                const qirts = guideData.ZAIMA_QIRTS_TABLE.filter(q => q && q.name && q.role);
                qirts.forEach((q, idx) => {
                    const wrongNames = shuffleArray(qirts.filter(o => o.name !== q.name).map(o => `${o.name} (${o.geez})`)).slice(0, 3);
                    if (wrongNames.length < 3) return;
                    const ans = `${q.name} (${q.geez})`;
                    const pts = [200, 300, 400, 500][idx % 4];
                    extra.push({
                        id: 'proc_zaima_' + q.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                        points: pts,
                        minTier: 'st_john',
                        prompt: 'In St. Yared\'s Zaima vocal notation, which sign (' + q.glyph + ') indicates: "' + q.role + '"?',
                        answer: ans,
                        options: shuffleArray([ans, ...wrongNames]),
                        insight: `${q.name} (${q.geez} • ${q.glyph}) directs the chanter: ${q.role}`
                    });
                });
            }
        }

        if (catId === 'school_poetry') {
            if (lex && lex.CURATED_JEOPARDY_CLUES) {
                if (Array.isArray(lex.CURATED_JEOPARDY_CLUES.geez_vocab)) {
                    extra.push(...lex.CURATED_JEOPARDY_CLUES.geez_vocab);
                }
                if (Array.isArray(lex.CURATED_JEOPARDY_CLUES.loanwords)) {
                    extra.push(...lex.CURATED_JEOPARDY_CLUES.loanwords);
                }
            }
            extra.push(...buildProceduralCategoryClues('loanwords', lex));
        }

        if (catId === 'school_books') {
            if (lex && Array.isArray(lex.MESSIANIC_PROPHECIES)) {
                lex.MESSIANIC_PROPHECIES.slice(0, 24).forEach((prop, idx) => {
                    const pts = [100, 200, 300, 400, 500][idx % 5];
                    extra.push({
                        id: 'proc_book_prop_' + prop.id,
                        points: pts,
                        minTier: pts <= 200 ? 'st_arsema' : 'st_john',
                        prompt: 'Which Old Testament prophet foretold: ' + prop.quote,
                        answer: prop.prophet,
                        options: shuffleArray([prop.prophet, ...(prop.distractors || []).slice(0, 3)]),
                        insight: `${prop.reference} — ${prop.ntFulfillment}`
                    });
                });
            }
        }

        return extra;
    }

    // ========================================================================
    // PROCEDURAL JEOPARDY BOARD BUILDER (WITH ANTI-REPEAT MEMORY & ROTATION)
    // ========================================================================
    function buildProceduralJeopardyBoard(options = {}) {
        const lex = getLexicon();
        if (!lex) return [];

        const rotateCategories = Boolean(options && options.rotateCategories);
        const classMeta = getCurrentClassMeta();
        const gridCount = classMeta.boardSize || 5; // 3, 4, or 5 categories & rows
        const pointTiers = [100, 200, 300, 400, 500].slice(0, gridCount);

        const prevBoard = Array.isArray(state.jeopardyBoard) ? state.jeopardyBoard : [];
        const prevCatIds = prevBoard.map(col => col.categoryId);
        const prevClueIds = new Set();
        prevBoard.forEach(col => {
            (col.clues || []).forEach(c => {
                if (c && c.id) prevClueIds.add(c.id);
            });
        });

        if (rotateCategories) {
            state.jeopardyBoardVersion = (state.jeopardyBoardVersion || 0) + 1;
            state.lectionaryVariantOffset = ((state.lectionaryVariantOffset || 0) + 1) % 3;
            state.boardJustRefreshed = true;
        }

        const allMetaIds = lex.JEOPARDY_CATEGORIES_META.map(m => m.id);
        let chosenCatIds = [];

        if (!state.userCustomizedCategories) {
            // Default board always reflects the 5 Traditional EOTC Church Schools
            // (Reading, Liturgy, Chant, Poetry, Books — scaled to 3 or 4 columns for younger classes)
            chosenCatIds = DEFAULT_FIVE_SCHOOL_CATEGORIES.slice(0, gridCount);
            state.selectedCategoryIds = [...DEFAULT_FIVE_SCHOOL_CATEGORIES];
        } else if (rotateCategories) {
            const nonLectionaryAll = allMetaIds.filter(id => id !== 'active_lectionary');
            const candidatePool = state.selectedCategoryIds.filter(id => id !== 'active_lectionary' && allMetaIds.includes(id));

            if (state.prioritizeSelectedReadings && state.selectedCategoryIds.includes('active_lectionary')) {
                chosenCatIds.push('active_lectionary');
            }

            const slotsRemaining = Math.max(0, gridCount - chosenCatIds.length);
            const unseenFirst = shuffleArray(candidatePool.filter(id => !prevCatIds.includes(id)));
            const seenNext = shuffleArray(candidatePool.filter(id => prevCatIds.includes(id)));
            let rotated = [...unseenFirst, ...seenNext];

            if (rotated.length > 1 && rotated.slice(0, slotsRemaining).every((id, i) => id === prevCatIds[i + (chosenCatIds.length > 0 ? 1 : 0)])) {
                rotated = [...rotated.slice(1), rotated[0]];
            }

            for (const cid of rotated) {
                if (!chosenCatIds.includes(cid)) chosenCatIds.push(cid);
                if (chosenCatIds.length >= gridCount) break;
            }
            if (chosenCatIds.length < gridCount) {
                for (const cid of shuffleArray(nonLectionaryAll)) {
                    if (!chosenCatIds.includes(cid)) chosenCatIds.push(cid);
                    if (chosenCatIds.length >= gridCount) break;
                }
            }
            chosenCatIds = chosenCatIds.slice(0, gridCount);
        } else {
            chosenCatIds = [...state.selectedCategoryIds];
            if (state.prioritizeSelectedReadings && !chosenCatIds.includes('active_lectionary') && !chosenCatIds.includes('school_books')) {
                chosenCatIds.unshift('active_lectionary');
            }
            if (chosenCatIds.length < gridCount) {
                for (const meta of lex.JEOPARDY_CATEGORIES_META) {
                    if (!chosenCatIds.includes(meta.id)) {
                        chosenCatIds.push(meta.id);
                    }
                    if (chosenCatIds.length >= gridCount) break;
                }
            }
            chosenCatIds = chosenCatIds.slice(0, gridCount);
        }

        const playedSet = new Set(state.playedClueIds);
        const dynamicLectionaryClues = generateSelectedReadingsClues(state.lectionaryVariantOffset || 0);
        const usedClueIdsOnNewBoard = new Set();

        const ddCatIdx = Math.floor(Math.random() * chosenCatIds.length);
        const ddRowIdx = Math.floor(Math.random() * pointTiers.length);

        const board = chosenCatIds.map((catId, catIdx) => {
            const meta = lex.JEOPARDY_CATEGORIES_META.find(m => m.id === catId) || {
                id: catId,
                title: 'Liturgical Knowledge',
                ethiopic: 'ትምህርተ ቤተ ክርስቲያን'
            };

            const curatedPool = catId === 'active_lectionary'
                ? dynamicLectionaryClues
                : (lex.CURATED_JEOPARDY_CLUES[catId] || []);
            const proceduralPool = catId === 'active_lectionary'
                ? []
                : buildProceduralCategoryClues(catId, lex);
            const liveLectionarySupplement = (catId === 'school_books' && state.prioritizeSelectedReadings)
                ? dynamicLectionaryClues
                : [];
            const sourcePool = [...curatedPool, ...liveLectionarySupplement, ...proceduralPool];

            const cluesForCategory = pointTiers.map((pts, rowIdx) => {
                // On the Books column when Today's Selected Readings is enabled, weave in 1 fresh live reading clue (at 200 or 300 pts)
                const shouldFavorLiveReading = (catId === 'school_books' && state.prioritizeSelectedReadings && pts === 200);
                let candidates = shouldFavorLiveReading
                    ? liveLectionarySupplement.filter(c => c.points === pts && !usedClueIdsOnNewBoard.has(c.id))
                    : [];
                if (candidates.length === 0) {
                    candidates = sourcePool.filter(c => c.points === pts && !usedClueIdsOnNewBoard.has(c.id));
                }
                if (candidates.length === 0) {
                    candidates = sourcePool.filter(c => !usedClueIdsOnNewBoard.has(c.id));
                }
                if (candidates.length === 0) {
                    candidates = sourcePool;
                }

                // 4-tier anti-repeat priority:
                // 1) Never played AND not on the immediately preceding board
                // 2) Not on the immediately preceding board (even if seen in an older week)
                // 3) Never played
                // 4) Any remaining candidate
                const freshUnseen = candidates.filter(c => !playedSet.has(c.id) && !prevClueIds.has(c.id));
                const notOnPrev = candidates.filter(c => !prevClueIds.has(c.id));
                const unplayed = candidates.filter(c => !playedSet.has(c.id));
                const pickPool = freshUnseen.length > 0
                    ? freshUnseen
                    : (notOnPrev.length > 0 ? notOnPrev : (unplayed.length > 0 ? unplayed : candidates));

                const chosen = pickPool[Math.floor(Math.random() * pickPool.length)] || sourcePool[rowIdx % sourcePool.length];
                if (chosen && chosen.id) {
                    usedClueIdsOnNewBoard.add(chosen.id);
                }

                return {
                    ...chosen,
                    points: pts,
                    isDailyDouble: (catIdx === ddCatIdx && rowIdx === ddRowIdx && pts >= 200),
                    answered: false,
                    options: shuffleArray(chosen.options || [chosen.answer])
                };
            });

            return {
                categoryId: meta.id,
                title: meta.title,
                ethiopic: meta.ethiopic,
                clues: cluesForCategory
            };
        });

        state.jeopardyBoard = board;
        state.activeClue = null;
        return board;
    }

    // ========================================================================
    // PHRASE MATCHER INITIALIZATION
    // ========================================================================
    function initMatcherRound(packId) {
        const lex = getLexicon();
        if (!lex) return;

        const targetPackId = packId || state.selectedMatcherPackId;
        const pack = lex.MATCHER_PACKS.find(p => p.id === targetPackId) || lex.MATCHER_PACKS[0];
        state.selectedMatcherPackId = pack.id;

        const classMeta = getCurrentClassMeta();
        const maxPairs = Math.min(pack.pairs.length, classMeta.matcherPairs || 6);
        const chosenPairs = shuffleArray(pack.pairs).slice(0, maxPairs);

        state.matcherCards = {
            left: shuffleArray(chosenPairs.map(p => ({ id: p.id, geez: p.geez, note: p.note }))),
            right: shuffleArray(chosenPairs.map(p => ({
                id: p.id,
                phonetic: p.phonetic,
                english: p.english,
                note: p.note
            })))
        };
        state.selectedLeftId = null;
        state.selectedRightId = null;
        state.matchedPairIds = [];
        state.matcherMistakes = 0;
        state.matcherMoves = 0;
        state.lastMatchedNote = 'Select a Ge\'ez word on the left and match it with its English meaning on the right.';
    }

    // ========================================================================
    // QIDASE SCRAMBLE INITIALIZATION
    // ========================================================================
    function initScrambleRound(packId) {
        const lex = getLexicon();
        if (!lex) return;

        const targetPackId = packId || state.selectedScramblePackId;
        const pack = lex.QIDASE_SCRAMBLE_PACKS.find(p => p.id === targetPackId) || lex.QIDASE_SCRAMBLE_PACKS[0];
        state.selectedScramblePackId = pack.id;

        let shuffled = shuffleArray(pack.steps);
        if (shuffled.every((s, idx) => s.order === idx + 1) && shuffled.length > 1) {
            shuffled = [shuffled[1], shuffled[0], ...shuffled.slice(2)];
        }

        state.scrambleItems = shuffled;
        state.selectedScrambleIndex = null;
        state.scrambleChecked = false;
        state.scrambleIsCorrect = false;
    }

    // ========================================================================
    // LITURGICAL RESPONSE BLITZ INITIALIZATION
    // ========================================================================
    function initBlitzQueue() {
        const lex = getLexicon();
        if (!lex) return;

        const allItems = [];
        lex.MATCHER_PACKS.forEach(pack => {
            pack.pairs.forEach(pair => {
                allItems.push({
                    id: 'blitz_' + pack.id + '_' + pair.id,
                    geez: pair.geez,
                    phonetic: pair.phonetic,
                    english: pair.english,
                    note: pair.note,
                    packTitle: pack.title
                });
            });
        });

        const shuffled = shuffleArray(allItems);
        state.blitzQueue = shuffled.map(item => {
            const distractors = shuffleArray(
                allItems.filter(other => other.english !== item.english).map(o => o.english)
            ).slice(0, 3);
            return {
                ...item,
                options: shuffleArray([item.english, ...distractors])
            };
        });
        state.blitzCurrentIndex = 0;
        state.blitzClueLevel = 1;
        state.blitzAnsweredCurrent = false;
        state.blitzSelectedAnswer = null;
    }

    // ========================================================================
    // MESSIANIC PROPHECIES SEASON DETECTION & DECK INITIALIZATION
    // ========================================================================
    function detectActiveProphecySeason(dateOverride) {
        try {
            const bridge = (typeof window !== 'undefined' && window.__mountOfMercy) ? window.__mountOfMercy : null;
            let effDate = dateOverride instanceof Date ? dateOverride : new Date();
            if (!dateOverride && bridge && typeof bridge.getActiveLectionaryReadingsSnapshot === 'function') {
                const snap = bridge.getActiveLectionaryReadingsSnapshot();
                if (snap && snap.customDateTimeOverride) {
                    const parsed = new Date(snap.customDateTimeOverride);
                    if (!isNaN(parsed.getTime())) effDate = parsed;
                }
            }

            const fastStatus = (bridge && typeof bridge.getActiveFastingStatusForDate === 'function')
                ? bridge.getActiveFastingStatusForDate(effDate)
                : null;
            const eth = (bridge && typeof bridge.computeEthiopianDate === 'function')
                ? bridge.computeEthiopianDate(effDate)
                : null;

            const fastIds = new Set();
            if (fastStatus) {
                if (fastStatus.specialFastId) fastIds.add(fastStatus.specialFastId);
                if (fastStatus.primaryFast && fastStatus.primaryFast.id) fastIds.add(fastStatus.primaryFast.id);
                if (Array.isArray(fastStatus.fastFeastIds)) {
                    fastStatus.fastFeastIds.forEach(id => fastIds.add(id));
                }
                if (Array.isArray(fastStatus.activeFasts)) {
                    fastStatus.activeFasts.forEach(f => { if (f && f.id) fastIds.add(f.id); });
                }
            }

            // 1. Fast of the Prophets (Hidar 15 – Tahsas 28), Nativity (Tahsas 29), and Epiphany/Astereyo (through Tir 12)
            const isNativityWindow = fastIds.has('tsome_nebiyat') ||
                fastIds.has('tsome_gahad') ||
                (fastStatus && fastStatus.fastFreeReason && /Nativity|Theophany|ልደት|ጥምቀት/i.test(fastStatus.fastFreeReason)) ||
                (eth && ((eth.ethMonth === 3 && eth.ethDay >= 15) || eth.ethMonth === 4 || (eth.ethMonth === 5 && eth.ethDay <= 12)));
            if (isNativityWindow) {
                const seasonLabel = fastIds.has('tsome_nebiyat')
                    ? 'Fast of the Prophets (Tsome Nebiyat)'
                    : 'Season of the Nativity & Theophany';
                return { seasonId: 'incarnation_nativity', liturgicalLabel: seasonLabel };
            }

            // 2. Great Lent (Abiy Tsom), Holy Week (Himamat), and Fast of Nineveh
            if (fastIds.has('semone_himamat') || fastIds.has('abiy_tsom') || fastIds.has('tsome_nenewe')) {
                const seasonLabel = fastIds.has('semone_himamat')
                    ? 'Holy Week (Semone Himamat)'
                    : (fastIds.has('abiy_tsom') ? 'Great Lent (Abiy Tsom)' : 'Fast of Nineveh');
                return { seasonId: 'passion_cross', liturgicalLabel: seasonLabel };
            }

            // 3. Season of the Resurrection (50 Days of Pascha through Ascension & Pentecost)
            if (fastStatus && fastStatus.isFastFreeSeason && fastStatus.fastFreeReason && /Resurrection|ትንሣኤ|ኀምሳ/i.test(fastStatus.fastFreeReason)) {
                return { seasonId: 'resurrection_ascension', liturgicalLabel: 'Season of the Resurrection (Zemene Tinsae)' };
            }

            // 4. Fast of the Apostles / Assumption
            if (fastIds.has('tsome_hawariyat') || fastIds.has('tsome_filseta')) {
                const seasonLabel = fastIds.has('tsome_hawariyat')
                    ? 'Fast of the Apostles (Tsome Hawariyat)'
                    : 'Fast of the Assumption (Filseta)';
                return { seasonId: 'pentecost_church', liturgicalLabel: seasonLabel };
            }

            // Gregorian fallback if calendar bridge wasn't loaded (Nov 24 – Jan 20 -> Advent/Nativity)
            if (!eth) {
                const m = effDate.getMonth() + 1;
                const d = effDate.getDate();
                if ((m === 11 && d >= 24) || m === 12 || (m === 1 && d <= 20)) {
                    return { seasonId: 'incarnation_nativity', liturgicalLabel: 'Fast of the Prophets (Tsome Nebiyat)' };
                }
            }
        } catch (e) {}

        return { seasonId: 'all', liturgicalLabel: 'Full Liturgical Year' };
    }

    function initProphecyQueue(seasonId) {
        const lex = getLexicon();
        if (!lex || !Array.isArray(lex.MESSIANIC_PROPHECIES)) return;

        const targetSeason = seasonId || state.prophecySeasonFilter || detectActiveProphecySeason().seasonId || 'all';
        state.prophecySeasonFilter = targetSeason;

        const pool = targetSeason === 'all'
            ? lex.MESSIANIC_PROPHECIES
            : lex.MESSIANIC_PROPHECIES.filter(p => p.season === targetSeason);

        const activePool = pool.length > 0 ? pool : lex.MESSIANIC_PROPHECIES;
        const shuffled = shuffleArray(activePool);

        state.prophecyQueue = shuffled.map(item => {
            const distractors = Array.isArray(item.distractors) ? item.distractors.slice(0, 3) : [];
            return {
                ...item,
                options: shuffleArray([item.prophet, ...distractors])
            };
        });
        state.prophecyCurrentIndex = 0;
        state.prophecyShowHint = false;
        state.prophecyAnsweredCurrent = false;
        state.prophecySelectedAnswer = null;
    }

    function setProphecySeason(seasonId) {
        state.prophecyUserSelectedSeason = true;
        initProphecyQueue(seasonId);
        renderLearningView();
    }

    // ========================================================================
    // DOM CREATION & RENDERING
    // ========================================================================
    function ensureLearningDOM() {
        let container = document.getElementById('learning-view');
        if (container) return container;

        const mainContentEl = document.querySelector('.main-content');
        if (!mainContentEl) return null;

        container = document.createElement('section');
        container.id = 'learning-view';
        container.className = 'learning-view hidden';
        container.setAttribute('aria-label', 'Learn Ge\'ez and Liturgical Games');

        const prayerDisplayEl = document.getElementById('prayer-display');
        if (prayerDisplayEl && prayerDisplayEl.parentNode) {
            prayerDisplayEl.parentNode.insertBefore(container, prayerDisplayEl);
        } else {
            mainContentEl.appendChild(container);
        }

        return container;
    }

    function triggerCelebrationFX(type) {
        if (!state.celebrationEffects) return;
        const container = document.getElementById('learning-view');
        if (!container) return;

        if (type === 'correct') {
            let fxLayer = container.querySelector('.learning-fx-layer');
            if (!fxLayer) {
                fxLayer = document.createElement('div');
                fxLayer.className = 'learning-fx-layer';
                fxLayer.setAttribute('aria-hidden', 'true');
                container.appendChild(fxLayer);
            }
            fxLayer.innerHTML = '';
            const colors = ['#f66d52', '#f5b841', '#14b8d4', '#4cd964', '#a779e9', '#ff9f1c'];
            const emojis = ['✨', '🎉', '⭐', '🎊', '🕊️', '🔥'];
            for (let i = 0; i < 26; i++) {
                const p = document.createElement('span');
                const isEmoji = i % 4 === 0;
                p.className = isEmoji ? 'fx-particle fx-emoji' : 'fx-particle fx-confetti';
                if (isEmoji) {
                    p.textContent = emojis[i % emojis.length];
                } else {
                    p.style.backgroundColor = colors[i % colors.length];
                }
                const angle = (Math.PI * 2 * i) / 26 + (Math.random() * 0.35 - 0.175);
                const dist = 70 + Math.random() * 160;
                const tx = Math.cos(angle) * dist;
                const ty = Math.sin(angle) * dist - 45;
                const rot = Math.round(Math.random() * 520 - 260);
                p.style.setProperty('--fx-tx', tx.toFixed(1) + 'px');
                p.style.setProperty('--fx-ty', ty.toFixed(1) + 'px');
                p.style.setProperty('--fx-rot', rot + 'deg');
                p.style.left = (42 + Math.random() * 16) + '%';
                p.style.top = (36 + Math.random() * 16) + '%';
                fxLayer.appendChild(p);
                if (typeof p.animate === 'function') {
                    p.animate([
                        { opacity: 1, transform: 'translate(0px, 0px) scale(0.5) rotate(0deg)' },
                        { opacity: 1, transform: 'translate(' + (tx * 0.75).toFixed(1) + 'px, ' + (ty * 0.75).toFixed(1) + 'px) scale(1.1) rotate(' + Math.round(rot * 0.7) + 'deg)', offset: 0.75 },
                        { opacity: 0, transform: 'translate(' + tx.toFixed(1) + 'px, ' + (ty + 35).toFixed(1) + 'px) scale(0.9) rotate(' + rot + 'deg)' }
                    ], { duration: 950, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });
                }
            }
            const stageEl = container.querySelector('.blitz-stage-card, .prophecy-stage-card, .jeopardy-clue-modal-card, .matcher-board-columns');
            if (stageEl) {
                stageEl.classList.remove('fx-correct-pop', 'fx-wrong-shake');
                void stageEl.offsetWidth;
                stageEl.classList.add('fx-correct-pop');
            }
            setTimeout(() => {
                if (fxLayer && fxLayer.parentNode) fxLayer.innerHTML = '';
            }, 1200);
        } else if (type === 'wrong') {
            const stageEl = container.querySelector('.blitz-stage-card, .prophecy-stage-card, .jeopardy-clue-modal-card, .matcher-board-columns');
            if (stageEl) {
                stageEl.classList.remove('fx-correct-pop', 'fx-wrong-shake');
                void stageEl.offsetWidth;
                stageEl.classList.add('fx-wrong-shake');
            }
        }
    }

    function ensureChurchSchoolsInfoModal() {
        if (typeof document === 'undefined') return null;
        let modal = document.getElementById('eotc-schools-info-modal');
        if (modal) return modal;

        const lex = getLexicon();
        const schools = (lex && Array.isArray(lex.EOTC_CHURCH_SCHOOLS)) ? lex.EOTC_CHURCH_SCHOOLS : [];
        const cardsHtml = schools.map(s => `
            <div class="eotc-school-info-card">
                <div class="eotc-school-info-head">
                    <span class="eotc-school-stage-num">${s.stageNumber}</span>
                    <div class="eotc-school-info-titles">
                        <strong>${escapeHtml(s.title)}</strong>
                        <span class="eotc-school-info-full">(${escapeHtml(s.fullEnglish)})</span>
                    </div>
                    <span class="eotc-school-info-geez ethiopic-label">${escapeHtml(s.geez)}</span>
                </div>
                <p class="eotc-school-info-summary">${escapeHtml(s.summary)}</p>
            </div>
        `).join('');

        modal = document.createElement('div');
        modal.id = 'eotc-schools-info-modal';
        modal.className = 'home-hub-overlay-modal eotc-schools-info-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'eotc-schools-modal-title');
        modal.innerHTML = `
            <div class="home-hub-modal-card home-hub-modal-card--wide">
                <div class="home-hub-modal-header">
                    <h3 id="eotc-schools-modal-title" class="home-hub-modal-title">
                        The Five Traditional Church Schools
                        <span class="ethiopic-label">አምስቱ ጉባኤያት ዘቤተ ክርስቲያን</span>
                    </h3>
                    <button type="button" id="close-eotc-schools-modal" class="home-hub-modal-close" aria-label="Close Traditional Church Schools Guide">&times;</button>
                </div>
                <div class="home-hub-modal-body">
                    <p class="eotc-schools-intro">
                        For over 1,500 years, the Ethiopian Orthodox Tewahedo Church preserved sacred literacy, liturgy, music, poetry, and biblical scholarship through five traditional houses of learning. Below they appear in classical order from primary reading (<em>Nebab Bet</em>) to advanced commentary (<em>Metsehaf Bet</em>); on the Home tab they are arranged from advanced study down to foundational reading.
                    </p>
                    <div class="eotc-schools-list">
                        ${cardsHtml}
                    </div>
                    <p class="eotc-schools-citation">
                        <strong>Reference:</strong> Haile Gebriel Dagne, “The Ethiopian Orthodox Church School System,” in <em>The Church of Ethiopia: A Panorama of History and Spiritual Life</em> (ed. Prof. Sergew Hable Sellassie &amp; Prof. Tadesse Tamerat, Addis Ababa, Dec. 1970).
                    </p>
                </div>
                <div class="home-hub-modal-footer">
                    <button type="button" id="done-eotc-schools-modal" class="home-hub-modal-cta-btn">Close</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const closeFn = () => closeChurchSchoolsInfoModal();
        modal.querySelector('#close-eotc-schools-modal')?.addEventListener('click', closeFn);
        modal.querySelector('#done-eotc-schools-modal')?.addEventListener('click', closeFn);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeFn();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
                closeFn();
            }
        });
        return modal;
    }

    function openChurchSchoolsInfoModal() {
        const modal = ensureChurchSchoolsInfoModal();
        if (modal) modal.style.display = 'flex';
    }

    function closeChurchSchoolsInfoModal() {
        if (typeof document === 'undefined') return;
        const modal = document.getElementById('eotc-schools-info-modal');
        if (modal) modal.style.display = 'none';
    }

    const BRIEF_SECTION_INFO = {
        pray: {
            title: 'Prayers',
            ethiopic: 'ጸሎታት',
            intro: 'One-tap prayer presets that open directly into your parallel prayer book — ready for personal devotion, parish worship, or group prayer nights.',
            bullets: [
                { label: 'Daily, Theotokia & Psalms', text: 'Core daily prayers (Zezewetir), the day\'s Praise of Mary (Widasé Maryam), and traditional Psalm combinations.' },
                { label: 'Liturgy & Prayer Night', text: 'Full Divine Liturgy (Ḳidasé) for today\'s calendar date, or Oakland DMKM\'s weekly English Prayer Night sequence.' },
                { label: 'Customize & Servants', text: 'Assemble your own prayer list and languages, or open Prayers for Servants before teaching and ministry.' }
            ]
        },
        read: {
            title: 'Readings',
            ethiopic: 'ምንባባት',
            intro: 'Jump straight to Scripture passages and Miracles without loading the full prayer order.',
            bullets: [
                { label: 'Liturgy & Vespers', text: 'Official EOTC Gitsawe lectionary readings for today\'s Matins, Divine Liturgy, and Evening Vespers — with inline date and reading-set controls.' },
                { label: 'Daily Bible & Night Hours', text: 'The morning/evening annual Bible reading plan from the 1938 EOTC Prayer Book, plus weekly rotating Night Hours (Se\'atat) scriptures.' },
                { label: 'Miracles', text: 'Stories from the Miracles of Mary (Te\'amire Maryam) with parallel English translations and voice search.' }
            ]
        }
    };

    function openHomeSectionInfoModal(sectionType) {
        if (typeof document === 'undefined') return;
        const spec = BRIEF_SECTION_INFO[sectionType];
        if (!spec) return;

        let modal = document.getElementById('home-section-info-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'home-section-info-modal';
            modal.className = 'home-hub-overlay-modal home-section-info-modal';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-labelledby', 'home-section-info-title');
            modal.innerHTML = `
                <div class="home-hub-modal-card">
                    <div class="home-hub-modal-header">
                        <h3 id="home-section-info-title" class="home-hub-modal-title"></h3>
                        <button type="button" id="close-home-section-info-modal" class="home-hub-modal-close" aria-label="Close Section Guide">&times;</button>
                    </div>
                    <div class="home-hub-modal-body" id="home-section-info-body"></div>
                    <div class="home-hub-modal-footer">
                        <button type="button" id="done-home-section-info-modal" class="home-hub-modal-cta-btn">Close</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            const closeFn = () => { modal.style.display = 'none'; };
            modal.querySelector('#close-home-section-info-modal')?.addEventListener('click', closeFn);
            modal.querySelector('#done-home-section-info-modal')?.addEventListener('click', closeFn);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeFn();
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
                    closeFn();
                }
            });
        }

        const titleEl = modal.querySelector('#home-section-info-title');
        const bodyEl = modal.querySelector('#home-section-info-body');
        if (titleEl) {
            titleEl.innerHTML = `${escapeHtml(spec.title)} <span class="ethiopic-label">${escapeHtml(spec.ethiopic)}</span>`;
        }
        if (bodyEl) {
            bodyEl.innerHTML = `
                <p class="eotc-schools-intro">${escapeHtml(spec.intro)}</p>
                <div class="home-section-info-bullets">
                    ${spec.bullets.map(b => `
                        <div class="home-section-info-bullet">
                            <strong>${escapeHtml(b.label)}:</strong> ${escapeHtml(b.text)}
                        </div>
                    `).join('')}
                </div>
            `;
        }
        modal.dataset.sectionType = sectionType;
        modal.style.display = 'flex';
    }

    function ensureQeneGuideModal() {
        if (typeof document === 'undefined') return null;
        let modal = document.getElementById('qene-guide-modal');
        if (modal) return modal;

        const lex = getLexicon();
        const data = lex && lex.QENE_GUIDE_DATA ? lex.QENE_GUIDE_DATA : null;
        if (!data) return null;

        modal = document.createElement('div');
        modal.id = 'qene-guide-modal';
        modal.className = 'home-hub-overlay-modal qene-guide-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'qene-guide-modal-title');

        const conceptsHtml = (data.coreConcepts || []).map(c => `
            <div class="qene-card">
                <div class="qene-card-head">
                    <strong>${escapeHtml(c.term)}</strong>
                    <span class="qene-card-geez ethiopic-label">${escapeHtml(c.geez)}</span>
                </div>
                <p class="qene-card-body">${escapeHtml(c.summary)}</p>
            </div>
        `).join('');

        const modesHtml = (data.modes || []).map(m => `
            <div class="qene-mode-pill">
                <span class="qene-mode-geez ethiopic-label">${escapeHtml(m.geez)}</span>
                <strong>${escapeHtml(m.name)}</strong>
                <span class="qene-mode-mood">${escapeHtml(m.mood)}</span>
            </div>
        `).join('');

        const typesHtml = (data.types || []).map(t => `
            <div class="qene-card">
                <div class="qene-card-head">
                    <strong>${escapeHtml(t.name)}</strong>
                    <span class="qene-card-geez ethiopic-label">${escapeHtml(t.geez)}</span>
                </div>
                <div class="qene-card-meta">${escapeHtml(t.bets)} &bull; ${escapeHtml(t.modes)} mode</div>
                <p class="qene-card-body">${escapeHtml(t.note)}</p>
            </div>
        `).join('');

        const examplesHtml = (data.examples || []).map(ex => `
            <article class="qene-example-card">
                <div class="qene-example-head">
                    <h4 class="qene-example-title">${escapeHtml(ex.title)}</h4>
                    <div class="qene-example-meta">${escapeHtml(ex.composer)} &bull; ${escapeHtml(ex.type)}</div>
                </div>
                <div class="qene-example-geez ethiopic-label">
                    ${(ex.geezLines || []).map(line => `<div>${escapeHtml(line)}</div>`).join('')}
                </div>
                <div class="qene-example-layer">
                    <span class="qene-layer-tag qene-layer-tag--wax">Wax (Plain)</span>
                    <p>${escapeHtml(ex.plainWax)}</p>
                </div>
                <div class="qene-example-layer">
                    <span class="qene-layer-tag qene-layer-tag--gold">Gold (Theology)</span>
                    <p>${escapeHtml(ex.goldReflection)}</p>
                </div>
                <div class="qene-example-scriptures">${escapeHtml(ex.scriptures)}</div>
            </article>
        `).join('');

        modal.innerHTML = `
            <div class="home-hub-modal-card home-hub-modal-card--wide">
                <div class="home-hub-modal-header">
                    <h3 id="qene-guide-modal-title" class="home-hub-modal-title">
                        ${escapeHtml(data.title)}
                        <span class="ethiopic-label">${escapeHtml(data.geezTitle)}</span>
                    </h3>
                    <button type="button" id="close-qene-guide-modal" class="home-hub-modal-close" aria-label="Close Qine Guide">&times;</button>
                </div>
                <div class="qene-subtabs-bar" role="tablist" aria-label="Qine guide sections">
                    <button type="button" class="qene-subtab-btn active" data-qene-tab="overview" role="tab" aria-selected="true">Wax &amp; Gold</button>
                    <button type="button" class="qene-subtab-btn" data-qene-tab="types" role="tab" aria-selected="false">Types (${(data.types || []).length})</button>
                    <button type="button" class="qene-subtab-btn" data-qene-tab="examples" role="tab" aria-selected="false">Selected Qǝne (${(data.examples || []).length})</button>
                </div>
                <div class="home-hub-modal-body">
                    <div class="qene-tab-panel" data-qene-panel="overview">
                        <p class="eotc-schools-intro">${escapeHtml(data.intro)}</p>
                        <h4 class="qene-section-heading">The Three Musical Modes <span class="ethiopic-label">ስልት</span></h4>
                        <div class="qene-modes-grid">${modesHtml}</div>
                        <h4 class="qene-section-heading">Core Concepts of Qǝne</h4>
                        <div class="qene-cards-grid">${conceptsHtml}</div>
                    </div>
                    <div class="qene-tab-panel" data-qene-panel="types" style="display:none;">
                        <p class="eotc-schools-intro">There are 7 primary full-verse (<em>mulu bet</em>) Qǝne forms and additional derived forms totaling 22 subtypes—distinguished by line count (<em>bets</em>), musical mode (<em>sǝlt</em>), and liturgical placement.</p>
                        <div class="qene-cards-grid">${typesHtml}</div>
                    </div>
                    <div class="qene-tab-panel" data-qene-panel="examples" style="display:none;">
                        <div class="qene-examples-list">${examplesHtml}</div>
                    </div>
                    <p class="eotc-schools-citation">
                        <strong>Source &amp; Open-Source Attribution:</strong> ${escapeHtml(data.attribution)}
                    </p>
                </div>
                <div class="home-hub-modal-footer">
                    <button type="button" id="done-qene-guide-modal" class="home-hub-modal-cta-btn">Close</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const closeFn = () => closeQeneGuideModal();
        modal.querySelector('#close-qene-guide-modal')?.addEventListener('click', closeFn);
        modal.querySelector('#done-qene-guide-modal')?.addEventListener('click', closeFn);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeFn();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
                closeFn();
            }
        });

        modal.querySelectorAll('.qene-subtab-btn').forEach(tabBtn => {
            tabBtn.addEventListener('click', () => {
                const target = tabBtn.getAttribute('data-qene-tab');
                modal.querySelectorAll('.qene-subtab-btn').forEach(b => {
                    const active = b.getAttribute('data-qene-tab') === target;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', active ? 'true' : 'false');
                });
                modal.querySelectorAll('.qene-tab-panel').forEach(panel => {
                    panel.style.display = panel.getAttribute('data-qene-panel') === target ? 'block' : 'none';
                });
            });
        });

        return modal;
    }

    function openQeneGuideModal() {
        const modal = ensureQeneGuideModal();
        if (modal) modal.style.display = 'flex';
    }

    function closeQeneGuideModal() {
        if (typeof document === 'undefined') return;
        const modal = document.getElementById('qene-guide-modal');
        if (modal) modal.style.display = 'none';
    }

    function renderHomeHubTileButton(tile, dynamicMeta) {
        const live = (tile.presetId && dynamicMeta && dynamicMeta[tile.presetId]) ? dynamicMeta[tile.presetId] : null;
        const titleText = (live && live.title) || tile.defaultTitle;
        const tooltipText = tile.tooltip || '';
        const fitClass = tile.iconFit === 'contain' ? 'home-hub-tile-img--contain' : 'home-hub-tile-img--cover';
        const styleClass = tile.iconStyle === 'clean'
            ? 'home-hub-tile-img--clean'
            : (tile.iconStyle === 'icon-framed' ? 'home-hub-tile-img--icon-framed' : 'home-hub-tile-img--framed');
        const dimAttrs = (tile.iconW && tile.iconH) ? ` width="${tile.iconW}" height="${tile.iconH}"` : '';
        const tooltipAttr = tooltipText
            ? ` data-tooltip="${escapeHtml(tooltipText)}" aria-description="${escapeHtml(tooltipText)}"`
            : '';
        const tooltipEl = tooltipText
            ? `<span class="home-hub-tile-tooltip" role="tooltip">${escapeHtml(tooltipText)}</span>`
            : '';

        const badges = [];
        if (tile.stamp) {
            badges.push(`<span class="home-hub-tile-stamp home-hub-tile-stamp--game">${escapeHtml(tile.stamp)}</span>`);
        }
        if (tile.betaBadge) {
            badges.push(`<span class="home-hub-tile-stamp home-hub-tile-stamp--beta" title="This feature is actively being refined">BETA</span>`);
        }
        const badgesHtml = badges.length > 0 ? `<span class="home-hub-tile-badges">${badges.join('')}</span>` : '';
        const altTitleText = (tile.altTitle && String(tile.altTitle).trim()) ? String(tile.altTitle).trim() : '';
        const titleMarkup = altTitleText
            ? `<span class="home-hub-tile-title-swap" data-alt-title="${escapeHtml(altTitleText)}">
                    <span class="home-hub-tile-title home-hub-tile-title--primary">${escapeHtml(titleText)}</span>
                    <span class="home-hub-tile-title-alt" aria-hidden="true">${escapeHtml(altTitleText)}</span>
               </span>`
            : `<span class="home-hub-tile-title">${escapeHtml(titleText)}</span>`;

        return `
            <button type="button" class="home-hub-tile" data-hub-tile="${escapeHtml(tile.id)}" data-hub-action="${escapeHtml(tile.actionType)}"${tooltipAttr}>
                ${tooltipEl}
                <span class="home-hub-tile-art">
                    <img src="${escapeHtml(tile.iconSrc)}" alt="${escapeHtml(tile.iconAlt || titleText)}" class="home-hub-tile-img ${fitClass} ${styleClass}"${dimAttrs} loading="eager" decoding="async" />
                </span>
                <span class="home-hub-tile-copy">
                    <span class="home-hub-tile-title-row">
                        ${titleMarkup}
                        ${badgesHtml}
                    </span>
                </span>
            </button>
        `;
    }

    function renderHomeHubShelfHtml(shelfId, tiles, layoutMode, dynamicMeta) {
        let innerHtml = '';
        if (layoutMode === 'shelf-two-row') {
            const row1Tiles = tiles.filter(t => t.rowSlot !== 2);
            const row2Tiles = tiles.filter(t => t.rowSlot === 2);
            innerHtml = `
                <div class="home-hub-shelf-two-row-grid">
                    <div class="home-hub-shelf-row">${row1Tiles.map(t => renderHomeHubTileButton(t, dynamicMeta)).join('')}</div>
                    <div class="home-hub-shelf-row">${row2Tiles.map(t => renderHomeHubTileButton(t, dynamicMeta)).join('')}</div>
                </div>
            `;
        } else {
            innerHtml = `
                <div class="home-hub-shelf-row home-hub-shelf-row--single">
                    ${tiles.map(t => renderHomeHubTileButton(t, dynamicMeta)).join('')}
                </div>
            `;
        }

        const scrollerMod = layoutMode === 'shelf-two-row' ? 'home-hub-shelf-scroller--two-row' : 'home-hub-shelf-scroller--one-row';
        return `
            <div class="home-hub-shelf-wrap" data-shelf-id="${escapeHtml(shelfId)}">
                <button type="button" class="home-hub-shelf-arrow home-hub-shelf-arrow--left" data-shelf-dir="-1" aria-label="Scroll left" tabindex="-1">&#8249;</button>
                <div class="home-hub-shelf-scroller ${scrollerMod}" data-shelf-scroller="${escapeHtml(shelfId)}">
                    ${innerHtml}
                </div>
                <button type="button" class="home-hub-shelf-arrow home-hub-shelf-arrow--right" data-shelf-dir="1" aria-label="Scroll right" tabindex="-1">&#8250;</button>
            </div>
        `;
    }

    function renderHomeHubHTML() {
        const appBridge = (typeof window !== 'undefined' && window.__mountOfMercy) ? window.__mountOfMercy : null;
        const dynamicMeta = (appBridge && typeof appBridge.getHomePresetMetadata === 'function')
            ? appBridge.getHomePresetMetadata()
            : {};

        const sectionsHtml = HOME_HUB_SECTIONS.map(section => {
            let infoBtnHtml = '';
            if (section.hasInfoModal) {
                if (section.infoModalType === 'learn') {
                    infoBtnHtml = `<button type="button" id="learn-schools-info-btn" class="home-hub-section-info-btn" data-section-info="learn" title="About the Five Traditional EOTC Church Schools" aria-label="About the Five Traditional EOTC Church Schools">?</button>`;
                } else if (section.infoModalType === 'pray') {
                    infoBtnHtml = `<button type="button" id="pray-section-info-btn" class="home-hub-section-info-btn" data-section-info="pray" title="About Prayers presets" aria-label="About Prayers presets">?</button>`;
                } else if (section.infoModalType === 'read') {
                    infoBtnHtml = `<button type="button" id="read-section-info-btn" class="home-hub-section-info-btn" data-section-info="read" title="About Readings and miracles" aria-label="About Readings and miracles">?</button>`;
                }
            }

            let bodyHtml = '';
            if (Array.isArray(section.subsections) && section.subsections.length > 0) {
                bodyHtml = section.subsections.map(sub => `
                    <div class="home-hub-subsection" id="home-hub-sub-${escapeHtml(sub.id)}" data-school-subsection="${escapeHtml(sub.id)}">
                        <div class="home-hub-subsection-header">
                            <h3 class="home-hub-subsection-title">${escapeHtml(sub.title)}</h3>
                            <span class="home-hub-subsection-ethiopic ethiopic-label">${escapeHtml(sub.ethiopic)}</span>
                        </div>
                        ${renderHomeHubShelfHtml(sub.id, sub.tiles, 'shelf-one-row', dynamicMeta)}
                    </div>
                `).join('');
            } else {
                bodyHtml = renderHomeHubShelfHtml(section.id, section.tiles, section.layout || 'shelf-one-row', dynamicMeta);
            }

            const isCollapsible = Boolean(section.collapsible);
            const isExpanded = !isCollapsible || Boolean(state.learnSectionExpanded);
            const sectionClasses = [
                'home-hub-section',
                isCollapsible ? 'home-hub-section--collapsible' : '',
                (isCollapsible && !isExpanded) ? 'is-collapsed' : ''
            ].filter(Boolean).join(' ');
            const headerClasses = [
                'home-hub-section-header',
                isCollapsible ? 'home-hub-section-header--collapsible' : ''
            ].filter(Boolean).join(' ');
            const bodyId = `home-hub-${escapeHtml(section.id)}-body`;
            const toggleBtnHtml = isCollapsible
                ? `<button type="button" id="home-hub-${escapeHtml(section.id)}-toggle-btn" class="home-hub-section-toggle-btn" data-section-toggle="${escapeHtml(section.id)}" aria-expanded="${isExpanded ? 'true' : 'false'}" aria-controls="${bodyId}">
                        <span class="home-hub-section-toggle-label">${isExpanded ? 'Hide' : 'Expand'}</span>
                        <svg class="home-hub-section-toggle-chevron" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                   </button>`
                : '';

            return `
                <section id="home-hub-${escapeHtml(section.id)}-section" class="${sectionClasses}" aria-labelledby="home-hub-heading-${escapeHtml(section.id)}">
                    <div class="${headerClasses}"${isCollapsible ? ` data-collapsible-header="${escapeHtml(section.id)}"` : ''}>
                        <h2 id="home-hub-heading-${escapeHtml(section.id)}" class="home-hub-section-title">${escapeHtml(section.title)}</h2>
                        <span class="home-hub-section-ethiopic ethiopic-label">${escapeHtml(section.ethiopic)}</span>
                        ${infoBtnHtml}
                        ${toggleBtnHtml}
                    </div>
                    <div id="${bodyId}" class="home-hub-section-body"${isCollapsible && !isExpanded ? ' aria-hidden="true"' : ''}>
                        ${bodyHtml}
                    </div>
                </section>
            `;
        }).join('');

        return `
            <div class="home-hub-container" id="home-hub-container">
                ${sectionsHtml}
            </div>
        `;
    }

    function setLearnSectionExpanded(expanded) {
        const nextExpanded = Boolean(expanded);
        state.learnSectionExpanded = nextExpanded;
        if (typeof document === 'undefined') return nextExpanded;
        const sectionEl = document.getElementById('home-hub-learn-section');
        if (!sectionEl) return nextExpanded;
        sectionEl.classList.toggle('is-collapsed', !nextExpanded);
        const bodyEl = document.getElementById('home-hub-learn-body');
        if (bodyEl) {
            if (nextExpanded) {
                bodyEl.removeAttribute('aria-hidden');
            } else {
                bodyEl.setAttribute('aria-hidden', 'true');
            }
        }
        const toggleBtn = document.getElementById('home-hub-learn-toggle-btn');
        if (toggleBtn) {
            toggleBtn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
            const labelEl = toggleBtn.querySelector('.home-hub-section-toggle-label');
            if (labelEl) labelEl.textContent = nextExpanded ? 'Hide' : 'Expand';
        }
        if (nextExpanded) {
            const refreshShelves = () => {
                sectionEl.querySelectorAll('.home-hub-shelf-wrap').forEach(updateShelfScrollState);
            };
            refreshShelves();
            if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
                window.requestAnimationFrame(refreshShelves);
            }
        } else {
            hideHomeHubFloatingTooltip();
        }
        return nextExpanded;
    }

    function toggleLearnSection() {
        return setLearnSectionExpanded(!state.learnSectionExpanded);
    }

    function updateShelfScrollState(wrap) {
        if (!wrap) return;
        const scroller = wrap.querySelector('.home-hub-shelf-scroller');
        if (!scroller) return;
        const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
        const scrollable = maxScroll > 6;
        wrap.classList.toggle('is-scrollable', scrollable);
        wrap.classList.toggle('can-scroll-left', scrollable && scroller.scrollLeft > 4);
        wrap.classList.toggle('can-scroll-right', scrollable && scroller.scrollLeft < maxScroll - 4);
    }

    function ensureHomeHubFloatingTooltip() {
        if (typeof document === 'undefined' || !document.body) return null;
        let tip = document.getElementById('home-hub-floating-tooltip');
        if (!tip) {
            tip = document.createElement('div');
            tip.id = 'home-hub-floating-tooltip';
            tip.className = 'home-hub-floating-tooltip';
            tip.setAttribute('role', 'tooltip');
            tip.setAttribute('aria-hidden', 'true');
            document.body.appendChild(tip);
        }
        return tip;
    }

    function hideHomeHubFloatingTooltip() {
        if (typeof document === 'undefined') return;
        const tip = document.getElementById('home-hub-floating-tooltip');
        if (tip) {
            tip.classList.remove('is-visible');
            tip.setAttribute('aria-hidden', 'true');
        }
    }

    function canShowHoverTooltip() {
        if (typeof window === 'undefined') return false;
        if (typeof window.matchMedia !== 'function') return true;
        const coarseTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
        return !coarseTouch;
    }

    function showHomeHubFloatingTooltip(tileBtn, text) {
        if (!tileBtn || !text || !canShowHoverTooltip()) return;
        const tip = ensureHomeHubFloatingTooltip();
        if (!tip) return;

        tip.textContent = text;
        tip.dataset.placement = 'top';
        tip.classList.remove('is-visible');
        tip.style.left = '0px';
        tip.style.top = '-9999px';
        tip.style.display = 'block';

        const iconTarget = tileBtn.querySelector('.home-hub-tile-icon-wrap') || tileBtn;
        const iconRect = iconTarget.getBoundingClientRect();
        const tileRect = tileBtn.getBoundingClientRect();
        const tipRect = tip.getBoundingClientRect();
        const tipW = tipRect.width || 220;
        const tipH = tipRect.height || 44;
        const vw = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1280;
        const vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 900;
        const pad = 12;

        const centerX = iconRect.left + (iconRect.width / 2);
        let left = Math.round(centerX - (tipW / 2));
        left = Math.max(pad, Math.min(vw - tipW - pad, left));

        const headerEl = document.getElementById('app-header');
        const headerBottom = (headerEl && !headerEl.classList.contains('header-hidden'))
            ? Math.max(0, headerEl.getBoundingClientRect().bottom)
            : 0;

        let top = Math.round(iconRect.top - tipH - 10);
        let placement = 'top';
        if (top < headerBottom + 6 && (tileRect.bottom + tipH + 10) <= vh - 8) {
            top = Math.round(tileRect.bottom + 8);
            placement = 'bottom';
        } else if (top < 6) {
            top = 6;
        }

        const arrowX = Math.max(14, Math.min(tipW - 14, Math.round(centerX - left)));
        tip.dataset.placement = placement;
        tip.style.left = `${left}px`;
        tip.style.top = `${top}px`;
        tip.style.setProperty('--tip-arrow-x', `${arrowX}px`);
        tip.setAttribute('aria-hidden', 'false');
        tip.classList.add('is-visible');
    }

    function bindHomeHubEvents(container) {
        if (!container) return;
        hideHomeHubFloatingTooltip();

        // Mark tile images as loaded cleanly so placeholders never flash a red dot
        container.querySelectorAll('.home-hub-tile-img').forEach(img => {
            if (img.complete && img.naturalWidth > 0) {
                img.classList.add('is-loaded');
            } else {
                const markReady = () => img.classList.add('is-loaded');
                img.addEventListener('load', markReady, { once: true });
                img.addEventListener('error', markReady, { once: true });
            }
        });

        // Section (?) info buttons (Prayers, Readings, Learn)
        container.querySelectorAll('.home-hub-section-info-btn').forEach(infoBtn => {
            infoBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                hideHomeHubFloatingTooltip();
                const kind = infoBtn.getAttribute('data-section-info');
                if (kind === 'learn') {
                    openChurchSchoolsInfoModal();
                } else if (kind === 'pray' || kind === 'read') {
                    openHomeSectionInfoModal(kind);
                }
            });
        });

        // Collapsible Learn section toggle (button & header bar)
        container.querySelectorAll('[data-collapsible-header="learn"]').forEach(headerEl => {
            headerEl.addEventListener('click', (e) => {
                if (e.target && e.target.closest && e.target.closest('.home-hub-section-info-btn')) return;
                e.preventDefault();
                toggleLearnSection();
            });
        });

        // Horizontal shelf arrow navigation & overflow state
        const shelfWraps = Array.from(container.querySelectorAll('.home-hub-shelf-wrap'));
        shelfWraps.forEach(wrap => {
            const scroller = wrap.querySelector('.home-hub-shelf-scroller');
            if (!scroller) return;
            updateShelfScrollState(wrap);
            scroller.addEventListener('scroll', () => {
                hideHomeHubFloatingTooltip();
                updateShelfScrollState(wrap);
            }, { passive: true });
            wrap.querySelectorAll('.home-hub-shelf-arrow').forEach(arrow => {
                arrow.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    hideHomeHubFloatingTooltip();
                    const dir = Number(arrow.getAttribute('data-shelf-dir') || 1);
                    const delta = Math.max(200, Math.round(scroller.clientWidth * 0.72));
                    if (typeof scroller.scrollBy === 'function') {
                        scroller.scrollBy({ left: dir * delta, behavior: 'smooth' });
                    } else {
                        scroller.scrollLeft += dir * delta;
                    }
                });
            });
        });
        if (typeof window !== 'undefined') {
            if (typeof window.requestAnimationFrame === 'function') {
                window.requestAnimationFrame(() => shelfWraps.forEach(updateShelfScrollState));
            }
            if (!window._momShelfResizeBound) {
                window._momShelfResizeBound = true;
                window.addEventListener('resize', () => {
                    hideHomeHubFloatingTooltip();
                    document.querySelectorAll('.home-hub-shelf-wrap').forEach(updateShelfScrollState);
                });
                window.addEventListener('scroll', () => {
                    hideHomeHubFloatingTooltip();
                }, { passive: true });
            }
        }

        const allTiles = HOME_HUB_SECTIONS.flatMap(sec => sec.tiles);
        container.querySelectorAll('[data-hub-tile]').forEach(btn => {
            const tooltipText = btn.querySelector('.home-hub-tile-tooltip')?.textContent?.trim() || '';
            if (tooltipText) {
                btn.addEventListener('mouseenter', () => showHomeHubFloatingTooltip(btn, tooltipText));
                btn.addEventListener('mouseleave', () => hideHomeHubFloatingTooltip());
                btn.addEventListener('focusin', () => showHomeHubFloatingTooltip(btn, tooltipText));
                btn.addEventListener('focusout', () => hideHomeHubFloatingTooltip());
            }
            btn.addEventListener('click', () => {
                hideHomeHubFloatingTooltip();
                const tileId = btn.getAttribute('data-hub-tile');
                const tile = allTiles.find(t => t.id === tileId);
                if (!tile) return;
                const appBridge = (typeof window !== 'undefined' && window.__mountOfMercy) ? window.__mountOfMercy : null;

                if (tile.actionType === 'preset' && tile.presetId) {
                    if (appBridge && typeof appBridge.applyHomePreset === 'function') {
                        appBridge.applyHomePreset(tile.presetId);
                    }
                    return;
                }

                if (tile.actionType === 'psalm_picker') {
                    if (appBridge && typeof appBridge.openHomePsalmPickerModal === 'function') {
                        appBridge.openHomePsalmPickerModal({ mode: tile.pickerMode || 'psalms' });
                    }
                    if (window.momAnalytics) {
                        window.momAnalytics.trackEvent('home_hub_action', { tile_id: tile.id });
                    }
                    return;
                }

                if (tile.actionType === 'customize_modal') {
                    if (appBridge && typeof appBridge.openHomeCustomizeModal === 'function') {
                        appBridge.openHomeCustomizeModal();
                    }
                    if (window.momAnalytics) {
                        window.momAnalytics.trackEvent('home_hub_action', { tile_id: 'customize' });
                    }
                    return;
                }

                if (tile.actionType === 'servants') {
                    if (appBridge && typeof appBridge.openServantsCorner === 'function') {
                        appBridge.openServantsCorner({ returnTab: 'learn' });
                    }
                    if (window.momAnalytics) {
                        window.momAnalytics.trackEvent('home_hub_action', { tile_id: 'servants' });
                    }
                    return;
                }

                if (tile.actionType === 'subview') {
                    openLearnSubView(tile.viewMode || 'games', tile.gameTab);
                    return;
                }

                if (tile.actionType === 'modal' && tile.modal === 'qene_guide') {
                    openQeneGuideModal();
                    if (window.momAnalytics) {
                        window.momAnalytics.trackEvent('home_hub_action', { tile_id: 'qine', modal: 'qene_guide' });
                    }
                    return;
                }

                if (tile.actionType === 'modal' && tile.modal === 'liturgy_guide') {
                    const targetTab = tile.modalTab || 'map';
                    if (typeof window !== 'undefined' && typeof window.openLiturgyGuideModal === 'function') {
                        window.openLiturgyGuideModal(targetTab, { standalone: true });
                    } else if (typeof window !== 'undefined' && window.LITURGY_GUIDE_DATA && typeof window.LITURGY_GUIDE_DATA.openLiturgyGuideModal === 'function') {
                        window.LITURGY_GUIDE_DATA.openLiturgyGuideModal(targetTab, { standalone: true });
                    }
                    if (window.momAnalytics) {
                        window.momAnalytics.trackEvent('home_hub_action', { tile_id: tile.id, modal_tab: targetTab });
                    }
                }
            });
        });
    }

    // ========================================================================
    // CLASSROOM ALPHABET (ንባብ ቤት — FIDEL, ABUGIDA, NUMBERS & FIRST PRAYERS)
    // ========================================================================
    function getActiveFidelRows(lex) {
        const allRows = (lex && Array.isArray(lex.FIDEL_REGULAR_ROWS)) ? lex.FIDEL_REGULAR_ROWS : [];
        if (state.alphabetIncludeAmharic) return allRows;
        return allRows.filter(r => !r.isAmharicExt);
    }

    function buildAbugidaShuffledDeck(lex) {
        const rows = getActiveFidelRows(lex);
        const orders = (lex && Array.isArray(lex.FIDEL_VOWEL_ORDERS)) ? lex.FIDEL_VOWEL_ORDERS : [];
        const flat = [];
        rows.forEach(row => {
            row.chars.forEach((ch, cIdx) => {
                flat.push({
                    char: ch,
                    sound: row.sounds[cIdx] || '',
                    family: row.family,
                    orderNum: cIdx + 1,
                    orderMeta: orders[cIdx] || { geez: '', name: '' }
                });
            });
        });
        state.alphabetShuffledList = shuffleArray(flat);
        state.alphabetShuffledIdx = 0;
    }

    function renderAlphabetTab() {
        const lex = getLexicon();
        if (!lex) return '';

        const orders = Array.isArray(lex.FIDEL_VOWEL_ORDERS) ? lex.FIDEL_VOWEL_ORDERS : [];
        const mode = state.alphabetMode || 'hahu';

        const modeTabsHtml = [
            { id: 'hahu', label: 'ሀ ሁ ሂ Ha-Hu' },
            { id: 'abugida', label: 'አ ቡ ጊ ዳ Abugida' },
            { id: 'numbers', label: '፩ ፪ ፫ Numbers' },
            { id: 'prayers', label: '🙏 First Prayers' }
        ].map(m => `
            <button type="button" class="fidel-mode-btn ${mode === m.id ? 'active' : ''}" data-fidel-mode="${m.id}" aria-pressed="${mode === m.id ? 'true' : 'false'}">
                ${escapeHtml(m.label)}
            </button>
        `).join('');

        let stageHtml = '';

        if (mode === 'hahu') {
            const rows = getActiveFidelRows(lex);
            const safeRowIdx = Math.max(0, Math.min(rows.length - 1, state.alphabetRowIdx || 0));
            const safeColIdx = Math.max(0, Math.min(6, state.alphabetColIdx || 0));
            state.alphabetRowIdx = safeRowIdx;
            state.alphabetColIdx = safeColIdx;

            const activeRow = rows[safeRowIdx] || rows[0];
            const activeChar = activeRow ? activeRow.chars[safeColIdx] : 'ሀ';
            const activeSound = activeRow ? activeRow.sounds[safeColIdx] : 'ha';
            const activeOrder = orders[safeColIdx] || { order: 1, geez: 'ግእዝ', name: 'Ge\'ez' };

            const headerColsHtml = orders.map((o, idx) => `
                <div class="fidel-col-header ${idx === safeColIdx ? 'active-col' : ''}">
                    <span class="fidel-col-order-geez ethiopic-label">${escapeHtml(o.geez)}</span>
                    <span class="fidel-col-order-num">${o.order}</span>
                </div>
            `).join('');

            const rowsToRender = state.alphabetRowFocus && activeRow
                ? [{ row: activeRow, rIdx: safeRowIdx }]
                : rows.map((row, rIdx) => ({ row, rIdx }));

            const posterRowsHtml = rowsToRender.map(({ row, rIdx }) => {
                const isRowActive = rIdx === safeRowIdx;
                const cellsHtml = row.chars.map((ch, cIdx) => {
                    const isPointed = isRowActive && cIdx === safeColIdx;
                    return `
                        <button type="button" class="fidel-cell-btn ${isPointed ? 'pointed' : ''} ${state.alphabetRowFocus ? 'fidel-cell-btn--giant' : ''}" data-fidel-row="${rIdx}" data-fidel-col="${cIdx}" aria-pressed="${isPointed ? 'true' : 'false'}">
                            <span class="fidel-cell-char ethiopic-label">${escapeHtml(ch)}</span>
                            <span class="fidel-cell-sound">${escapeHtml(row.sounds[cIdx] || '')}</span>
                        </button>
                    `;
                }).join('');
                return `
                    <div class="fidel-poster-row ${isRowActive ? 'active-row' : ''} ${state.alphabetRowFocus ? 'fidel-poster-row--focus' : ''}" data-fidel-row-wrap="${rIdx}">
                        ${cellsHtml}
                    </div>
                `;
            }).join('');

            stageHtml = `
                <div class="fidel-spotlight-bar">
                    <div class="fidel-spotlight-glyph ethiopic-label" id="fidel-spotlight-glyph">${escapeHtml(activeChar)}</div>
                    <div class="fidel-spotlight-info">
                        <div class="fidel-spotlight-sound" id="fidel-spotlight-sound">${escapeHtml(activeSound)}</div>
                        <div class="fidel-spotlight-meta">
                            <span>${escapeHtml(activeRow ? activeRow.family : '')} Family</span>
                            <span>•</span>
                            <span>Order ${activeOrder.order}: ${escapeHtml(activeOrder.name)} (<span class="ethiopic-label">${escapeHtml(activeOrder.geez)}</span>)</span>
                            <span>•</span>
                            <span>Row ${safeRowIdx + 1} of ${rows.length}</span>
                        </div>
                        <div class="fidel-pointer-controls">
                            <button type="button" id="fidel-prev-btn" class="learning-action-btn">◀ Prev</button>
                            <button type="button" id="fidel-next-btn" class="learning-primary-btn">Next ▶</button>
                            <button type="button" id="fidel-row-focus-btn" class="learning-action-btn ${state.alphabetRowFocus ? 'active' : ''}">
                                ${state.alphabetRowFocus ? 'Show Full Poster' : 'Zoom Row (TV)'}
                            </button>
                            <label class="learning-checkbox-label fidel-ext-toggle">
                                <input type="checkbox" id="fidel-amharic-ext-toggle" ${state.alphabetIncludeAmharic ? 'checked' : ''} />
                                <span>Include 7 Amharic Letters (ሸ–ጨ)</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="fidel-poster-card ${state.alphabetRowFocus ? 'fidel-poster-card--focus' : ''}">
                    <div class="fidel-poster-header-row">${headerColsHtml}</div>
                    <div class="fidel-poster-grid">${posterRowsHtml}</div>
                </div>
            `;
        } else if (mode === 'abugida') {
            const abugidaData = lex.FIDEL_ABUGIDA_ROWS || { steppedGroups: [], consonantRows: [] };
            if (state.alphabetAbugidaShuffled) {
                if (!Array.isArray(state.alphabetShuffledList) || state.alphabetShuffledList.length === 0) {
                    buildAbugidaShuffledDeck(lex);
                }
                const deck = state.alphabetShuffledList;
                const sIdx = Math.max(0, Math.min(deck.length - 1, state.alphabetShuffledIdx || 0));
                state.alphabetShuffledIdx = sIdx;
                const currentItem = deck[sIdx] || { char: 'አ', sound: 'a', family: 'Alf', orderNum: 1, orderMeta: { geez: 'ግእዝ', name: 'Ge\'ez' } };
                const visibleBatch = deck.slice(Math.floor(sIdx / 21) * 21, Math.floor(sIdx / 21) * 21 + 21);
                const batchOffset = Math.floor(sIdx / 21) * 21;

                stageHtml = `
                    <div class="fidel-spotlight-bar">
                        <div class="fidel-spotlight-glyph ethiopic-label">${escapeHtml(currentItem.char)}</div>
                        <div class="fidel-spotlight-info">
                            <div class="fidel-spotlight-sound">${escapeHtml(currentItem.sound)}</div>
                            <div class="fidel-spotlight-meta">
                                <span>Qutir (ቍጥር) Jumbled Recognition Drill</span>
                                <span>•</span>
                                <span>Order ${currentItem.orderNum} (<span class="ethiopic-label">${escapeHtml(currentItem.orderMeta.geez)}</span>)</span>
                                <span>•</span>
                                <span>Card ${sIdx + 1} / ${deck.length}</span>
                            </div>
                            <div class="fidel-pointer-controls">
                                <button type="button" id="fidel-abugida-prev-btn" class="learning-action-btn">◀ Prev</button>
                                <button type="button" id="fidel-abugida-next-btn" class="learning-primary-btn">Next ▶</button>
                                <button type="button" id="fidel-abugida-reshuffle-btn" class="learning-action-btn">Shuffle New Order</button>
                                <button type="button" id="fidel-abugida-table-toggle-btn" class="learning-action-btn">Classic Abugida Chart</button>
                            </div>
                        </div>
                    </div>

                    <div class="fidel-poster-card">
                        <div class="fidel-abugida-shuffle-grid">
                            ${visibleBatch.map((item, i) => {
                                const globalIdx = batchOffset + i;
                                const isPointed = globalIdx === sIdx;
                                return `
                                    <button type="button" class="fidel-cell-btn ${isPointed ? 'pointed' : ''}" data-fidel-shuffle-idx="${globalIdx}">
                                        <span class="fidel-cell-char ethiopic-label">${escapeHtml(item.char)}</span>
                                        <span class="fidel-cell-sound">${escapeHtml(item.sound)}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            } else {
                const stepped = abugidaData.steppedGroups || [];
                const abugidaRows = abugidaData.consonantRows || [];
                const safeRowIdx = Math.max(0, Math.min(abugidaRows.length - 1, state.alphabetRowIdx || 0));
                const safeColIdx = Math.max(0, Math.min(6, state.alphabetColIdx || 0));
                state.alphabetRowIdx = safeRowIdx;
                state.alphabetColIdx = safeColIdx;
                const activeRow = abugidaRows[safeRowIdx] || abugidaRows[0];
                const activeChar = activeRow ? activeRow.chars[safeColIdx] : 'አ';
                const activeSound = activeRow ? activeRow.sounds[safeColIdx] : 'a';
                const activeOrder = orders[safeColIdx] || { order: 1, geez: 'ግእዝ', name: 'Ge\'ez' };

                const steppedBannerHtml = stepped.map((grp, gIdx) => `
                    <div class="fidel-abugida-stepped-row">
                        <span class="fidel-stepped-badge">${gIdx + 1}</span>
                        <div class="fidel-stepped-chars">
                            ${grp.chars.map((ch, cIdx) => `
                                <span class="fidel-stepped-chip">
                                    <span class="fidel-stepped-glyph ethiopic-label">${escapeHtml(ch)}</span>
                                    <span class="fidel-stepped-sound">${escapeHtml(grp.sounds[cIdx] || '')}</span>
                                </span>
                            `).join('')}
                        </div>
                    </div>
                `).join('');

                const rowsHtml = abugidaRows.map((row, rIdx) => `
                    <div class="fidel-poster-row ${rIdx === safeRowIdx ? 'active-row' : ''}">
                        ${row.chars.map((ch, cIdx) => {
                            const isPointed = rIdx === safeRowIdx && cIdx === safeColIdx;
                            return `
                                <button type="button" class="fidel-cell-btn ${isPointed ? 'pointed' : ''}" data-fidel-row="${rIdx}" data-fidel-col="${cIdx}">
                                    <span class="fidel-cell-char ethiopic-label">${escapeHtml(ch)}</span>
                                    <span class="fidel-cell-sound">${escapeHtml(row.sounds[cIdx] || '')}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                `).join('');

                stageHtml = `
                    <div class="fidel-spotlight-bar">
                        <div class="fidel-spotlight-glyph ethiopic-label">${escapeHtml(activeChar)}</div>
                        <div class="fidel-spotlight-info">
                            <div class="fidel-spotlight-sound">${escapeHtml(activeSound)}</div>
                            <div class="fidel-spotlight-meta">
                                <span>Traditional Abugida (አ ቡ ጊ ዳ) Sequence</span>
                                <span>•</span>
                                <span>Order ${activeOrder.order}: ${escapeHtml(activeOrder.name)} (<span class="ethiopic-label">${escapeHtml(activeOrder.geez)}</span>)</span>
                            </div>
                            <div class="fidel-pointer-controls">
                                <button type="button" id="fidel-prev-btn" class="learning-action-btn">◀ Prev</button>
                                <button type="button" id="fidel-next-btn" class="learning-primary-btn">Next ▶</button>
                                <button type="button" id="fidel-abugida-shuffle-btn" class="learning-action-btn">Shuffle Letters (ቍጥር Drill)</button>
                            </div>
                        </div>
                    </div>

                    <div class="fidel-abugida-intro-card">
                        <div class="fidel-abugida-intro-title">Classic Stepped Abugida Verification (<span class="ethiopic-label">አ ቡ ጊ ዳ ሄ ው ዞ</span>)</div>
                        <div class="fidel-abugida-stepped-list">${steppedBannerHtml}</div>
                    </div>

                    <div class="fidel-poster-card">
                        <div class="fidel-poster-grid">${rowsHtml}</div>
                    </div>
                `;
            }
        } else if (mode === 'numbers') {
            const nums = Array.isArray(lex.FIDEL_NUMERALS) ? lex.FIDEL_NUMERALS : [];
            const nIdx = Math.max(0, Math.min(nums.length - 1, state.alphabetSelectedNumeralIdx || 0));
            state.alphabetSelectedNumeralIdx = nIdx;
            const activeNum = nums[nIdx] || nums[0];

            stageHtml = `
                <div class="fidel-spotlight-bar">
                    <div class="fidel-spotlight-glyph ethiopic-label">${escapeHtml(activeNum ? activeNum.geez : '፩')}</div>
                    <div class="fidel-spotlight-info">
                        <div class="fidel-spotlight-sound">${activeNum ? activeNum.value : 1} — ${escapeHtml(activeNum ? activeNum.english : 'One')}</div>
                        <div class="fidel-spotlight-meta">
                            <span class="ethiopic-label">${escapeHtml(activeNum ? activeNum.nameGeez : 'አሐዱ')}</span>
                            <span>•</span>
                            <span>${escapeHtml(activeNum ? activeNum.phonetic : 'Aḥadu')}</span>
                        </div>
                        <div class="fidel-pointer-controls">
                            <button type="button" id="fidel-num-prev-btn" class="learning-action-btn">◀ Prev</button>
                            <button type="button" id="fidel-num-next-btn" class="learning-primary-btn">Next ▶</button>
                        </div>
                    </div>
                </div>

                <div class="fidel-poster-card">
                    <div class="fidel-numerals-grid">
                        ${nums.map((num, idx) => `
                            <button type="button" class="fidel-numeral-btn ${idx === nIdx ? 'pointed' : ''}" data-fidel-num-idx="${idx}">
                                <span class="fidel-num-geez ethiopic-label">${escapeHtml(num.geez)}</span>
                                <span class="fidel-num-val">${num.value}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        } else {
            const fp = lex.FIDEL_FIRST_PRAYERS || { sacredWords: [], ourFather: [], salutationGabriel: [] };
            const sub = state.alphabetPrayerSubMode || 'words';
            const subPillsHtml = [
                { id: 'words', label: 'Simple Sacred Words' },
                { id: 'our_father', label: 'Our Father (አቡነ ዘበሰማያት)' },
                { id: 'gabriel', label: 'Salutation of St. Gabriel' }
            ].map(sp => `
                <button type="button" class="fidel-sub-pill ${sub === sp.id ? 'active' : ''}" data-fidel-prayer-sub="${sp.id}">
                    ${escapeHtml(sp.label)}
                </button>
            `).join('');

            if (sub === 'words') {
                const words = fp.sacredWords || [];
                const wIdx = Math.max(0, Math.min(words.length - 1, state.alphabetPrayerIdx || 0));
                state.alphabetPrayerIdx = wIdx;
                const activeWord = words[wIdx] || words[0];

                stageHtml = `
                    <div class="fidel-prayer-subbar">${subPillsHtml}</div>
                    <div class="fidel-word-stage-card">
                        <div class="fidel-word-tiles-row">
                            ${(activeWord ? activeWord.syllables : []).map(ch =>
                                ch === ' '
                                    ? '<span class="fidel-word-space"></span>'
                                    : `<span class="fidel-word-letter-tile ethiopic-label">${escapeHtml(ch)}</span>`
                            ).join('')}
                        </div>
                        <div class="fidel-word-phonetic">${escapeHtml(activeWord ? activeWord.phonetic : '')}</div>
                        <div class="fidel-word-english">${escapeHtml(activeWord ? activeWord.english : '')}</div>
                        <div class="fidel-pointer-controls" style="justify-content:center;">
                            <button type="button" id="fidel-prayer-prev-btn" class="learning-action-btn">◀ Prev Word</button>
                            <button type="button" id="fidel-prayer-next-btn" class="learning-primary-btn">Next Word ▶</button>
                        </div>
                    </div>
                    <div class="fidel-words-chips-grid">
                        ${words.map((w, idx) => `
                            <button type="button" class="fidel-word-chip ${idx === wIdx ? 'pointed' : ''}" data-fidel-prayer-idx="${idx}">
                                <span class="ethiopic-label">${escapeHtml(w.word)}</span>
                                <span class="fidel-word-chip-eng">${escapeHtml(w.english)}</span>
                            </button>
                        `).join('')}
                    </div>
                `;
            } else {
                const lines = sub === 'gabriel' ? (fp.salutationGabriel || []) : (fp.ourFather || []);
                const lIdx = Math.max(0, Math.min(lines.length - 1, state.alphabetPrayerIdx || 0));
                state.alphabetPrayerIdx = lIdx;
                const activeLine = lines[lIdx] || lines[0];

                stageHtml = `
                    <div class="fidel-prayer-subbar">${subPillsHtml}</div>
                    <div class="fidel-word-stage-card">
                        <div class="fidel-prayer-line-counter">Line ${lIdx + 1} of ${lines.length}</div>
                        <div class="fidel-prayer-line-geez ethiopic-label">${escapeHtml(activeLine ? activeLine.geez : '')}</div>
                        <div class="fidel-prayer-line-phonetic">${escapeHtml(activeLine ? activeLine.phonetic : '')}</div>
                        <div class="fidel-prayer-line-english">${escapeHtml(activeLine ? activeLine.english : '')}</div>
                        <div class="fidel-pointer-controls" style="justify-content:center;">
                            <button type="button" id="fidel-prayer-prev-btn" class="learning-action-btn">◀ Prev Line</button>
                            <button type="button" id="fidel-prayer-next-btn" class="learning-primary-btn">Next Line ▶</button>
                        </div>
                    </div>
                    <div class="fidel-prayer-lines-list">
                        ${lines.map((ln, idx) => `
                            <button type="button" class="fidel-prayer-list-row ${idx === lIdx ? 'pointed' : ''}" data-fidel-prayer-idx="${idx}">
                                <span class="fidel-prayer-list-num">${idx + 1}</span>
                                <span class="fidel-prayer-list-geez ethiopic-label">${escapeHtml(ln.geez)}</span>
                            </button>
                        `).join('')}
                    </div>
                `;
            }
        }

        return `
            <div class="fidel-classroom-workspace">
                <div class="fidel-mode-bar" role="group" aria-label="Nebab Bet Classroom Modes">
                    ${modeTabsHtml}
                </div>
                ${stageHtml}
            </div>
        `;
    }

    function renderLearningView() {
        const container = ensureLearningDOM();
        if (!container) return;

        const lex = getLexicon();
        if (!lex) return;

        const currentViewMode = state.viewMode || 'home';
        container.setAttribute('data-view-mode', currentViewMode);

        // 1. HOME HUB VIEW (Default when clicking the Home tab)
        if (currentViewMode === 'home') {
            container.classList.remove('tv-projection-active');
            container.setAttribute('data-game-theme', 'default');
            container.innerHTML = renderHomeHubHTML();
            bindHomeHubEvents(container);
            return;
        }

        // 2. DEDICATED GE'EZ INTERLINEAR EXPLORER SUB-VIEW
        if (currentViewMode === 'geez') {
            container.classList.remove('tv-projection-active');
            container.setAttribute('data-game-theme', 'default');
            container.innerHTML = `
                <div class="learning-header-bar learning-subview-header">
                    <div class="learning-header-top">
                        <button type="button" id="learning-back-home-btn" class="learning-back-home-btn" aria-label="Back to Home">
                            ← Home
                        </button>
                        <h2 class="learning-subview-title">Grammar <span class="ethiopic-label">ቅኔ ቤት</span></h2>
                    </div>
                </div>
                <div class="learning-stage-body" id="learning-stage-body">
                    ${renderInterlinearTab()}
                </div>
            `;
            bindLearningEvents(container);
            return;
        }

        // 3. DEDICATED ALPHABET (ንባብ ቤት — FIDEL CLASSROOM) SUB-VIEW
        if (currentViewMode === 'alphabet') {
            container.classList.remove('tv-projection-active');
            container.setAttribute('data-game-theme', 'default');
            container.innerHTML = `
                <div class="learning-header-bar learning-subview-header">
                    <div class="learning-header-top">
                        <button type="button" id="learning-back-home-btn" class="learning-back-home-btn" aria-label="Back to Home">
                            ← Home
                        </button>
                        <h2 class="learning-subview-title">Alphabet <span class="ethiopic-label">ንባብ ቤት</span></h2>
                    </div>
                </div>
                <div class="learning-stage-body" id="learning-stage-body">
                    ${renderAlphabetTab()}
                </div>
            `;
            bindLearningEvents(container);
            return;
        }

        // 4. STANDALONE ACTIVITY SUB-VIEW (Jeopardy, Prophecy, Matchy, or Trivia — no cross-tab bar!)
        const classMeta = getCurrentClassMeta();
        container.classList.toggle('tv-projection-active', state.tvProjectionMode);
        container.setAttribute('data-game-theme', state.gameTheme || 'default');

        const validGameTabs = ['jeopardy', 'blitz', 'prophecies', 'matcher'];
        if (!validGameTabs.includes(state.activeTab)) {
            state.activeTab = 'jeopardy';
        }

        const standaloneTitles = {
            jeopardy: { title: 'Jeopardy', geez: 'መጽሐፍ ቤት' },
            prophecies: { title: 'Prophecy', geez: 'መጽሐፍ ቤት' },
            matcher: { title: 'Matchy', geez: 'ቅዳሴ ቤት' },
            blitz: { title: 'Trivia', geez: 'ንባብ ቤት' }
        };
        const activeActivityMeta = standaloneTitles[state.activeTab] || standaloneTitles.jeopardy;

        const classOptionsHtml = lex.SUNDAY_SCHOOL_CLASSES.map(cls => {
            const selAttr = state.selectedClassId === cls.id ? 'selected' : '';
            return '<option value="' + escapeHtml(cls.id) + '" ' + selAttr + '>' +
                escapeHtml(cls.ageRange) + '</option>';
        }).join('');

        const gameThemeOptionsHtml = [
            { id: 'creation_sky', label: 'Vibe: Heavenly' },
            { id: 'default', label: 'Vibe: App Theme' },
            { id: 'st_john_meadow', label: 'Vibe: Matcha' },
            { id: 'oakland_plushy', label: 'Vibe: Plushy' }
        ].map(th => {
            const selAttr = (state.gameTheme || 'creation_sky') === th.id ? 'selected' : '';
            return '<option value="' + escapeHtml(th.id) + '" ' + selAttr + '>' + escapeHtml(th.label) + '</option>';
        }).join('');

        const scoreboardBarHtml = (state.activeTab === 'jeopardy' || state.activeTab === 'blitz' || state.activeTab === 'prophecies' || state.tvProjectionMode)
            ? renderTeamScoreboardHTML()
            : '';

        const stageBodyHtml = renderActiveTabContent(classMeta);
        const showTvBtn = isExternalDisplayConnected();
        const tvBtnHtml = showTvBtn
            ? `<button type="button" id="learning-tv-toggle-btn" class="learning-action-btn ${state.tvProjectionMode ? 'active' : ''}" title="Classroom TV Display" aria-label="Classroom TV Display">
                   <svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"/></svg>
               </button>`
            : '';

        const classDropdownHtml = state.activeTab !== 'prophecies'
            ? `<div class="learning-class-selector" role="group" aria-label="Select Age Range">
                    <select id="learning-class-select" class="learning-select learning-class-select" aria-label="Select Age Range">
                        ${classOptionsHtml}
                    </select>
                </div>`
            : '';

        container.innerHTML = `
            <div class="learning-header-bar learning-subview-header" data-standalone-activity="${escapeHtml(state.activeTab)}">
                <div class="learning-header-top">
                    <div class="learning-header-left-group">
                        <button type="button" id="learning-back-home-btn" class="learning-back-home-btn" aria-label="Back to Home">
                            ← Home
                        </button>
                        <h2 class="learning-subview-title">${escapeHtml(activeActivityMeta.title)} <span class="ethiopic-label">${escapeHtml(activeActivityMeta.geez)}</span></h2>
                        ${classDropdownHtml}
                    </div>

                    <div class="learning-header-actions">
                        <select id="learning-vibe-select" class="learning-select learning-vibe-select" aria-label="Game Mode Vibe Theme" title="Choose Game Mode Visual Vibe">
                            ${gameThemeOptionsHtml}
                        </select>
                        ${tvBtnHtml}
                    </div>
                </div>
            </div>

            <div class="learning-stage-body" id="learning-stage-body">
                ${stageBodyHtml}
            </div>

            ${scoreboardBarHtml}
        `;

        bindLearningEvents(container);

        if (state.pendingFx) {
            const fxToRun = state.pendingFx;
            state.pendingFx = null;
            triggerCelebrationFX(fxToRun);
        }
    }

    function renderTeamScoreboardHTML() {
        const visibleTeams = state.teams.slice(0, state.teamCount);
        const teamsListHtml = visibleTeams.map((team, idx) => {
            const activeTurnCls = state.activeTeamIndex === idx ? 'active-turn' : '';
            const turnBadge = state.activeTeamIndex === idx ? '<span class="team-turn-badge">Your Turn</span>' : '';
            return '<div class="scoreboard-team-card ' + activeTurnCls + '" data-team-idx="' + idx + '">' +
                '<div class="team-card-header">' +
                    '<input type="text" class="team-name-input" data-team-name-idx="' + idx + '" value="' + escapeHtml(team.name) + '" aria-label="Team ' + (idx + 1) + ' Name" />' +
                    turnBadge +
                '</div>' +
                '<div class="team-score-row">' +
                    '<button type="button" class="team-score-adj" data-team-adj-idx="' + idx + '" data-delta="-100" title="Subtract 100 pts">−100</button>' +
                    '<span class="team-score-value">' + team.score + '</span>' +
                    '<button type="button" class="team-score-adj" data-team-adj-idx="' + idx + '" data-delta="100" title="Add 100 pts">+100</button>' +
                '</div>' +
            '</div>';
        }).join('');

        return `
            <div class="learning-scoreboard-bar" aria-label="Classroom Team Scoreboard">
                <div class="scoreboard-teams-list">
                    ${teamsListHtml}
                </div>
                <div class="scoreboard-controls">
                    <div class="scoreboard-team-count-wrapper">
                        <label for="scoreboard-team-count">Teams:</label>
                        <select id="scoreboard-team-count" class="learning-select">
                            <option value="1" ${state.teamCount === 1 ? 'selected' : ''}>1</option>
                            <option value="2" ${state.teamCount === 2 ? 'selected' : ''}>2</option>
                            <option value="3" ${state.teamCount === 3 ? 'selected' : ''}>3</option>
                            <option value="4" ${state.teamCount === 4 ? 'selected' : ''}>4</option>
                        </select>
                    </div>
                    <button type="button" id="scoreboard-next-turn-btn" class="learning-mini-btn">Next Turn →</button>
                    <button type="button" id="scoreboard-reset-scores-btn" class="learning-mini-btn">Reset</button>
                </div>
            </div>
        `;
    }

    function renderActiveTabContent(classMeta) {
        switch (state.activeTab) {
            case 'interlinear':
                return renderInterlinearTab();
            case 'matcher':
                return renderMatcherTab(classMeta);
            case 'scramble':
                return renderScrambleTab();
            case 'jeopardy':
                return renderJeopardyTab(classMeta);
            case 'blitz':
                return renderBlitzTab(classMeta);
            case 'prophecies':
                return renderPropheciesTab(classMeta);
            default:
                return renderInterlinearTab();
        }
    }

    // ========================================================================
    // TAB 1: BIBLEHUB-STYLE GE'EZ INTERLINEAR EXPLORER
    // ========================================================================
    function renderInterlinearTab() {
        const lex = getLexicon();
        const passages = lex.INTERLINEAR_PASSAGES;

        const activePassage = passages.find(p => p.id === state.selectedPassageId) || passages[0];
        let wordsToRender = activePassage.words;
        let headerTitle = activePassage.title;
        let fullEnglish = activePassage.englishFull;
        let pedagogicalNote = activePassage.pedagogicalNote;

        const prayerList = (typeof prayers !== 'undefined' && Array.isArray(prayers))
            ? prayers.filter(p => p && p.geez_script && p.english).slice(0, 78)
            : [];

        if (state.useCustomPrayerStanza && prayerList.length > 0) {
            const pObj = prayerList[state.customPrayerIndex] || prayerList[0];
            headerTitle = (pObj.reference || 'Liturgical Prayer') + ' (Stanza ' + (pObj.stanza || 1) + ')';
            fullEnglish = pObj.english;
            pedagogicalNote = 'Dynamic Interlinear Mode: Tap any Ge\'ez word above to decompose its prefix, root, suffix, and see where else it appears in the Liturgy!';
            const rawTokens = pObj.geez_script
                .split(/\s+/)
                .filter(tok => tok && tok.replace(/[፡።፣፤፥፦፧፨"“”'’()[\]:-]/g, '').trim().length > 0);
            wordsToRender = rawTokens.map(tok => {
                const analyzed = lex.analyzeGeezWord(tok);
                return {
                    geez: tok,
                    phonetic: analyzed ? analyzed.phonetic : tok,
                    english: analyzed ? analyzed.meaning : '',
                    grammar: analyzed ? analyzed.breakdown : 'Ge\'ez Word'
                };
            });
        }

        const inspected = state.inspectedWordObj;
        const concordanceList = inspected ? lex.findWordConcordance(inspected.geez, 6) : [];

        const curatedOptionsHtml = passages.map(p => {
            const selAttr = (!state.useCustomPrayerStanza && state.selectedPassageId === p.id) ? 'selected' : '';
            return '<option value="' + escapeHtml(p.id) + '" ' + selAttr + '>' +
                escapeHtml(p.title) + '</option>';
        }).join('');

        let customOptionsGroupHtml = '';
        if (prayerList.length > 0) {
            const customOpts = prayerList.map((p, idx) => {
                const selAttr = (state.useCustomPrayerStanza && state.customPrayerIndex === idx) ? 'selected' : '';
                return '<option value="custom_' + idx + '" ' + selAttr + '>' +
                    escapeHtml(p.reference || p.chapter) + ' — ' + escapeHtml(p.geez_script.slice(0, 22)) + '…</option>';
            }).join('');
            customOptionsGroupHtml = '<optgroup label="Browse App Prayer Stanzas">' + customOpts + '</optgroup>';
        }

        const wordStacksHtml = wordsToRender.map((w, idx) => {
            const cleanW = w.geez.replace(/[፡።፣፤፥፦፧፨]/g, '').trim();
            const isSelected = inspected && inspected.geez === cleanW;
            const phonSpan = state.showInterlinearPhonetics ? '<span class="iw-phonetic">' + escapeHtml(w.phonetic) + '</span>' : '';
            const gramSpan = state.showInterlinearGrammar ? '<span class="iw-grammar">' + escapeHtml(w.grammar) + '</span>' : '';
            return '<button type="button" role="listitem" class="interlinear-word-stack ' + (isSelected ? 'selected' : '') + '" ' +
                'data-interlinear-word="' + escapeHtml(w.geez) + '" data-interlinear-idx="' + idx + '">' +
                phonSpan +
                '<span class="iw-geez ethiopic-label">' + escapeHtml(w.geez) + '</span>' +
                '<span class="iw-english">' + escapeHtml(w.english) + '</span>' +
                gramSpan +
                '</button>';
        }).join('');

        let concordanceSectionHtml = '<p class="concordance-empty">Tap another word above to search across Daily Prayer and the Divine Liturgy.</p>';
        if (concordanceList.length > 0) {
            const itemsHtml = concordanceList.map(c =>
                '<div class="concordance-item">' +
                    '<div class="concordance-source">' + escapeHtml(c.source) + '</div>' +
                    '<div class="concordance-geez ethiopic-label">' + escapeHtml(c.geez) + '</div>' +
                    '<div class="concordance-eng">' + escapeHtml(c.english) + '</div>' +
                '</div>'
            ).join('');
            concordanceSectionHtml = '<div class="concordance-list">' + itemsHtml + '</div>';
        }

        let inspectorHtml = '';
        if (inspected) {
            inspectorHtml = `
                <div class="interlinear-inspector-card" id="interlinear-inspector-card">
                    <div class="inspector-main-col">
                        <div class="inspector-word-header">
                            <div class="inspector-word-title-group">
                                <span class="inspector-geez ethiopic-label">${escapeHtml(inspected.geez)}</span>
                                <span class="inspector-phonetic">/${escapeHtml(inspected.phonetic)}/</span>
                                <span class="inspector-pos-badge">${escapeHtml(inspected.pos)}</span>
                            </div>
                            <button type="button" id="inspector-close-btn" class="inspector-close-btn" title="Close Root &amp; Concordance Drawer" aria-label="Close Inspector">✕</button>
                        </div>
                        <div class="inspector-meaning-row">
                            <strong>English Meaning:</strong> <span>${escapeHtml(inspected.meaning)}</span>
                        </div>
                        <div class="inspector-meta-grid">
                            <div class="inspector-meta-box">
                                <span class="meta-box-label">Root (ሥርወ ቃል)</span>
                                <span class="meta-box-val ethiopic-label">${escapeHtml(inspected.root)}</span>
                            </div>
                            <div class="inspector-meta-box">
                                <span class="meta-box-label">Morphological Breakdown</span>
                                <span class="meta-box-val ethiopic-label">${escapeHtml(inspected.breakdown)}</span>
                            </div>
                            <div class="inspector-meta-box">
                                <span class="meta-box-label">Amharic / Tigrinya / Semitic Cognates</span>
                                <span class="meta-box-val">${escapeHtml(inspected.cognates)}</span>
                            </div>
                        </div>
                        <p class="inspector-spiritual-note">${escapeHtml(inspected.note)}</p>
                    </div>

                    <div class="inspector-concordance-col">
                        <h4>Where Else Do We Pray "<span class="ethiopic-label">${escapeHtml(inspected.geez)}</span>"?</h4>
                        ${concordanceSectionHtml}
                    </div>
                </div>
            `;
        }

        return `
            <div class="interlinear-workspace">
                <div class="interlinear-toolbar">
                    <div class="interlinear-selector-group">
                        <label for="interlinear-passage-select"><strong>Select Prayer:</strong></label>
                        <div class="interlinear-select-nav-row">
                            <button type="button" id="interlinear-prev-btn" class="learning-nav-arrow-btn" aria-label="Previous prayer" title="Previous Prayer">&#8592;</button>
                            <select id="interlinear-passage-select" class="learning-select">
                                <optgroup label="Curated Word-by-Word Passages">
                                    ${curatedOptionsHtml}
                                </optgroup>
                                ${customOptionsGroupHtml}
                            </select>
                            <button type="button" id="interlinear-next-btn" class="learning-nav-arrow-btn" aria-label="Next prayer" title="Next Prayer">&#8594;</button>
                        </div>
                    </div>

                    <div class="interlinear-toggles-group">
                        <label class="learning-checkbox-label">
                            <input type="checkbox" id="interlinear-phonetics-toggle" ${state.showInterlinearPhonetics ? 'checked' : ''} />
                            <span>Show Phonetics</span>
                        </label>
                        <label class="learning-checkbox-label">
                            <input type="checkbox" id="interlinear-grammar-toggle" ${state.showInterlinearGrammar ? 'checked' : ''} />
                            <span>Show Grammar</span>
                        </label>
                    </div>
                </div>

                <div class="interlinear-stanza-card">
                    <div class="interlinear-stanza-header">
                        <h3>${escapeHtml(headerTitle)}</h3>
                        <span class="interlinear-hint-pill">Tap any word for Root &amp; Concordance</span>
                    </div>

                    <div class="interlinear-words-grid" role="list">
                        ${wordStacksHtml}
                    </div>

                    <div class="interlinear-full-translation">
                        <span class="full-trans-label">Full Literary Translation:</span>
                        <p class="full-trans-text">${escapeHtml(fullEnglish)}</p>
                    </div>
                </div>

                ${inspectorHtml}

                <div class="interlinear-pedagogical-banner">
                    <strong>Note:</strong> ${escapeHtml(pedagogicalNote)}
                </div>
            </div>
        `;
    }

    // ========================================================================
    // TAB 2: LITURGICAL PHRASE & VOCABULARY MATCHER
    // ========================================================================
    function renderMatcherTab(classMeta) {
        const lex = getLexicon();
        if (!state.matcherCards || !state.matcherCards.left || state.matcherCards.left.length === 0) {
            initMatcherRound();
        }

        const totalPairs = state.matcherCards.left.length;
        const solvedCount = state.matchedPairIds.length;
        const isAllSolved = totalPairs > 0 && solvedCount === totalPairs;

        const packOptionsHtml = lex.MATCHER_PACKS.map(pack => {
            const selAttr = state.selectedMatcherPackId === pack.id ? 'selected' : '';
            return '<option value="' + escapeHtml(pack.id) + '" ' + selAttr + '>' +
                escapeHtml(pack.title) + ' (' + pack.pairs.length + ' terms)</option>';
        }).join('');

        const leftCardsHtml = state.matcherCards.left.map(card => {
            const isMatched = state.matchedPairIds.includes(card.id);
            const isSelected = state.selectedLeftId === card.id;
            const cls = 'matcher-card matcher-card-left' + (isMatched ? ' matched' : '') + (isSelected ? ' selected' : '');
            const checkSpan = isMatched ? '<span class="matcher-check">✓</span>' : '';
            return '<button type="button" class="' + cls + '" data-matcher-left="' + escapeHtml(card.id) + '" ' + (isMatched ? 'disabled' : '') + '>' +
                '<span class="matcher-geez-text ethiopic-label">' + escapeHtml(card.geez) + '</span>' +
                checkSpan + '</button>';
        }).join('');

        const rightCardsHtml = state.matcherCards.right.map(card => {
            const isMatched = state.matchedPairIds.includes(card.id);
            const isSelected = state.selectedRightId === card.id;
            const cls = 'matcher-card matcher-card-right' + (isMatched ? ' matched' : '') + (isSelected ? ' selected' : '');
            const phonSpan = state.showMatcherPhonetics ? '<span class="matcher-phon-text">' + escapeHtml(card.phonetic) + '</span>' : '';
            const checkSpan = isMatched ? '<span class="matcher-check">✓</span>' : '';
            return '<button type="button" class="' + cls + '" data-matcher-right="' + escapeHtml(card.id) + '" ' + (isMatched ? 'disabled' : '') + '>' +
                '<span class="matcher-eng-text">' + escapeHtml(card.english) + '</span>' +
                phonSpan + checkSpan + '</button>';
        }).join('');

        const bannerContentHtml = isAllSolved
            ? '<strong>🎉 Blessed Work (' + escapeHtml(classMeta.ageRange) + ')!</strong> You matched all ' + totalPairs + ' liturgical terms! Tap "Shuffle New Round" to keep practicing!'
            : '<strong>Instructions:</strong> ' + escapeHtml(state.lastMatchedNote);

        return `
            <div class="matcher-workspace">
                <div class="matcher-context-banner ${isAllSolved ? 'completed' : ''}">
                    ${bannerContentHtml}
                </div>

                <div class="matcher-board-columns">
                    <div class="matcher-column">
                        <h3 class="matcher-col-title ethiopic-label">ግእዝ (Ge'ez)</h3>
                        <div class="matcher-cards-stack">
                            ${leftCardsHtml}
                        </div>
                    </div>

                    <div class="matcher-column">
                        <h3 class="matcher-col-title">English</h3>
                        <div class="matcher-cards-stack">
                            ${rightCardsHtml}
                        </div>
                    </div>
                </div>

                <div class="game-top-controls matcher-bottom-controls">
                    <div class="game-pack-selector">
                        <label for="matcher-pack-select"><strong>Vocab Pack:</strong></label>
                        <select id="matcher-pack-select" class="learning-select">
                            ${packOptionsHtml}
                        </select>
                    </div>

                    <div class="game-stats-pills">
                        <label class="learning-checkbox-label">
                            <input type="checkbox" id="matcher-phonetics-toggle" ${state.showMatcherPhonetics ? 'checked' : ''} />
                            <span>Show Phonetic Hints</span>
                        </label>
                        <span class="stat-pill">Matched: <strong>${solvedCount}/${totalPairs}</strong></span>
                        <button type="button" id="matcher-new-round-btn" class="learning-action-btn">Shuffle New Round</button>
                    </div>
                </div>
            </div>
        `;
    }

    // ========================================================================
    // TAB 3: QIDASE SCRAMBLE (ORDER OF THE LITURGY SEQUENCING)
    // ========================================================================
    function renderScrambleTab() {
        const lex = getLexicon();
        if (!state.scrambleItems || state.scrambleItems.length === 0) {
            initScrambleRound();
        }
        const pack = lex.QIDASE_SCRAMBLE_PACKS.find(p => p.id === state.selectedScramblePackId) || lex.QIDASE_SCRAMBLE_PACKS[0];

        const packOptionsHtml = lex.QIDASE_SCRAMBLE_PACKS.map(p => {
            const selAttr = state.selectedScramblePackId === p.id ? 'selected' : '';
            return '<option value="' + escapeHtml(p.id) + '" ' + selAttr + '>' + escapeHtml(p.title) + '</option>';
        }).join('');

        let feedbackBannerHtml = '';
        if (state.scrambleChecked) {
            const msg = state.scrambleIsCorrect
                ? '<strong>✨ Correct Chronological Order!</strong> ' + escapeHtml(pack.pedagogicalSummary)
                : '<strong>Keep Adjusting:</strong> Steps highlighted in gold are in their rightful place; swap the remaining steps and tap "Check Order" again!';
            feedbackBannerHtml = '<div class="scramble-feedback-banner ' + (state.scrambleIsCorrect ? 'correct' : 'needs-work') + '">' + msg + '</div>';
        }

        const stepsHtml = state.scrambleItems.map((step, idx) => {
            const isSelected = state.selectedScrambleIndex === idx;
            const isPositionCorrect = state.scrambleChecked && step.order === idx + 1;
            const isPositionWrong = state.scrambleChecked && step.order !== idx + 1;
            const cls = 'scramble-step-card' +
                (isSelected ? ' selected' : '') +
                (isPositionCorrect ? ' correct-pos' : '') +
                (isPositionWrong ? ' wrong-pos' : '');
            const whyDiv = (state.scrambleChecked && isPositionCorrect)
                ? '<div class="scramble-step-why"><strong>Why at Step ' + step.order + ':</strong> ' + escapeHtml(step.why) + '</div>'
                : '';
            return '<div class="' + cls + '" data-scramble-idx="' + idx + '">' +
                '<div class="scramble-step-num">' + (idx + 1) + '</div>' +
                '<div class="scramble-step-body">' +
                    '<div class="scramble-step-title">' + escapeHtml(step.title) + '</div>' +
                    '<div class="scramble-step-geez">' +
                        '<span class="ethiopic-label">' + escapeHtml(step.ethiopic) + '</span> ' +
                        '<span class="scramble-step-phonetic">(' + escapeHtml(step.phonetic) + ')</span>' +
                    '</div>' +
                    whyDiv +
                '</div>' +
                '<div class="scramble-step-arrows">' +
                    '<button type="button" class="scramble-arrow-btn" data-scramble-move="' + idx + '" data-dir="-1" ' + (idx === 0 ? 'disabled' : '') + ' title="Move Up">▲</button>' +
                    '<button type="button" class="scramble-arrow-btn" data-scramble-move="' + idx + '" data-dir="1" ' + (idx === state.scrambleItems.length - 1 ? 'disabled' : '') + ' title="Move Down">▼</button>' +
                '</div>' +
            '</div>';
        }).join('');

        return `
            <div class="scramble-workspace">
                <div class="game-top-controls">
                    <div class="game-pack-selector">
                        <label for="scramble-pack-select"><strong>Liturgical Sequence Challenge:</strong></label>
                        <select id="scramble-pack-select" class="learning-select">
                            ${packOptionsHtml}
                        </select>
                    </div>

                    <div class="game-stats-pills">
                        <button type="button" id="scramble-check-btn" class="learning-primary-btn">Check Order</button>
                        <button type="button" id="scramble-reset-btn" class="learning-action-btn">Reshuffle</button>
                    </div>
                </div>

                <p class="scramble-instructions">
                    ${escapeHtml(pack.description)} <em>(Tap any two steps to swap their positions, or use the ▲ / ▼ arrows.)</em>
                </p>

                ${feedbackBannerHtml}

                <div class="scramble-steps-list">
                    ${stepsHtml}
                </div>
            </div>
        `;
    }

    // ========================================================================
    // TAB 4: CLASSROOM PROCEDURAL JEOPARDY (WITH SELECTED READINGS & PICKER)
    // ========================================================================
    function renderJeopardyTab(classMeta) {
        const lex = getLexicon();
        if (!state.jeopardyBoard || state.jeopardyBoard.length === 0) {
            buildProceduralJeopardyBoard();
        }

        const board = state.jeopardyBoard;
        const numCols = board.length;
        const numRows = board[0] ? board[0].clues.length : 0;

        let pickerModalHtml = '';
        if (state.showCategoryPickerModal) {
            const catOptsHtml = lex.JEOPARDY_CATEGORIES_META.map(cat => {
                const checked = state.selectedCategoryIds.includes(cat.id);
                return '<label class="cat-picker-option ' + (checked ? 'checked' : '') + '">' +
                    '<input type="checkbox" class="jeopardy-cat-checkbox" value="' + escapeHtml(cat.id) + '" ' + (checked ? 'checked' : '') + ' />' +
                    '<div>' +
                        '<div class="cat-opt-title">' + escapeHtml(cat.title) + ' <span class="ethiopic-label">(' + escapeHtml(cat.ethiopic) + ')</span></div>' +
                        '<div class="cat-opt-desc">' + escapeHtml(cat.description) + '</div>' +
                    '</div>' +
                '</label>';
            }).join('');

            pickerModalHtml = `
                <div class="jeopardy-category-picker-card">
                    <div class="cat-picker-header">
                        <h4>Select Categories for ${escapeHtml(classMeta.name)} (${classMeta.boardSize} columns)</h4>
                        <button type="button" id="jeopardy-apply-categories-btn" class="learning-primary-btn">Apply &amp; Build Board</button>
                    </div>
                    <div class="cat-picker-grid">
                        ${catOptsHtml}
                    </div>
                </div>
            `;
        }

        const activeClueModalHtml = state.activeClue ? renderJeopardyActiveClueModal() : '';

        const catHeadersHtml = board.map(col =>
            '<div class="jeopardy-cat-header">' +
                '<span class="j-cat-ethiopic ethiopic-label">' + escapeHtml(col.ethiopic) + '</span>' +
                '<span class="j-cat-title">' + escapeHtml(col.title) + '</span>' +
            '</div>'
        ).join('');

        const gridCellsHtml = Array.from({ length: numRows }).map((_, rowIdx) =>
            board.map((col, colIdx) => {
                const clue = col.clues[rowIdx];
                if (!clue) return '<div class="jeopardy-cell empty"></div>';
                const cls = 'jeopardy-cell' + (clue.answered ? ' answered' : '');
                return '<button type="button" class="' + cls + '" data-jeopardy-col="' + colIdx + '" data-jeopardy-row="' + rowIdx + '" ' + (clue.answered ? 'disabled' : '') + '>' +
                    '<span class="jeopardy-cell-points">' + (clue.answered ? '✓' : clue.points) + '</span>' +
                '</button>';
            }).join('')
        ).join('');

        const refreshClass = state.boardJustRefreshed ? ' jeopardy-board-refresh' : '';
        state.boardJustRefreshed = false;

        return `
            <div class="jeopardy-workspace">
                <div class="game-top-controls">
                    <div class="game-stats-pills">
                        <label class="learning-checkbox-label" title="Include a category generated from the Scripture & Liturgy readings currently selected in the app">
                            <input type="checkbox" id="jeopardy-tailor-readings-toggle" ${state.prioritizeSelectedReadings ? 'checked' : ''} />
                            <span>Include Today's Selected Readings</span>
                        </label>
                        <button type="button" id="jeopardy-pick-categories-btn" class="learning-action-btn">
                            Pick Categories (${state.selectedCategoryIds.length})
                        </button>
                        <button type="button" id="jeopardy-new-board-btn" class="learning-primary-btn">
                            Generate New Board
                        </button>
                    </div>
                </div>

                ${pickerModalHtml}
                ${activeClueModalHtml}

                <div class="jeopardy-board-grid cols-${numCols}${refreshClass}" data-board-version="${state.jeopardyBoardVersion || 0}">
                    ${catHeadersHtml}
                    ${gridCellsHtml}
                </div>
            </div>
        `;
    }

    function renderJeopardyActiveClueModal() {
        const active = state.activeClue;
        if (!active || !active.clue) return '';
        const clue = active.clue;
        const activeTeam = state.teams[state.activeTeamIndex] || state.teams[0];
        const pointValue = clue.isDailyDouble ? clue.points * 2 : clue.points;

        let optionsGridHtml = '';
        if (active.showOptions) {
            const optButtons = (clue.options || []).map(opt => {
                const isCorrectOpt = active.revealedAnswer && opt === clue.answer;
                const isPickedOpt = active.pickedOption === opt;
                const cls = 'j-clue-option-btn' +
                    (isCorrectOpt ? ' correct-opt' : '') +
                    ((isPickedOpt && !isCorrectOpt && active.revealedAnswer) ? ' wrong-opt' : '');
                return '<button type="button" class="' + cls + '" data-jeopardy-opt="' + escapeHtml(opt) + '">' +
                    escapeHtml(opt) + '</button>';
            }).join('');
            optionsGridHtml = '<div class="j-clue-options-grid">' + optButtons + '</div>';
        }

        let answerBoxHtml = '';
        if (active.revealedAnswer) {
            answerBoxHtml = '<div class="j-clue-answer-box">' +
                '<div class="j-answer-headline"><strong>Answer:</strong> ' + escapeHtml(clue.answer) + '</div>' +
                '<div class="j-answer-insight">' + escapeHtml(clue.insight || '') + '</div>' +
            '</div>';
        }

        const showOptsBtnHtml = (!active.showOptions && !active.revealedAnswer)
            ? '<button type="button" id="j-clue-show-options-btn" class="learning-action-btn">Show 4 Multiple-Choice Options</button>'
            : '';

        const revealOrAwardHtml = !active.revealedAnswer
            ? '<button type="button" id="j-clue-reveal-btn" class="learning-primary-btn">Reveal Answer</button>'
            : '<div class="j-award-buttons">' +
                '<button type="button" id="j-clue-award-correct-btn" class="learning-primary-btn" data-pts="' + pointValue + '">✓ Award +' + pointValue + ' to ' + escapeHtml(activeTeam.name) + '</button>' +
                '<button type="button" id="j-clue-no-award-btn" class="learning-action-btn">Close (No Points)</button>' +
              '</div>';

        return `
            <div class="jeopardy-clue-modal-backdrop" id="jeopardy-clue-modal">
                <div class="jeopardy-clue-modal-card">
                    <div class="j-clue-top-bar">
                        <span class="j-clue-category">${escapeHtml(active.categoryTitle)} • <strong>${pointValue} Points</strong></span>
                        ${clue.isDailyDouble ? '<span class="j-daily-double-badge">✨ ዕጥፍ ጸጋ • DOUBLE GRACE CLUE (2× Points)!</span>' : ''}
                        <span class="j-clue-turn">Answering: <strong>${escapeHtml(activeTeam.name)}</strong></span>
                        <button type="button" id="j-clue-close-x-btn" class="j-clue-close-x-btn" title="Close Clue" aria-label="Close Clue">✕</button>
                    </div>

                    <div class="j-clue-prompt-text">
                        ${escapeHtml(clue.prompt)}
                    </div>

                    ${optionsGridHtml}
                    ${answerBoxHtml}

                    <div class="j-clue-footer-actions">
                        ${showOptsBtnHtml}
                        ${revealOrAwardHtml}
                    </div>
                </div>
            </div>
        `;
    }

    // ========================================================================
    // TAB 5: LITURGICAL RESPONSE BLITZ (CONTINUOUS CLASS CHALLENGE)
    // ========================================================================
    function renderBlitzTab(classMeta) {
        if (!state.blitzQueue || state.blitzQueue.length === 0) {
            initBlitzQueue();
        }
        const item = state.blitzQueue[state.blitzCurrentIndex % state.blitzQueue.length];

        const phoneticClueHtml = state.blitzClueLevel >= 2
            ? '<div class="blitz-phonetic-clue">Phonetic: <strong>' + escapeHtml(item.phonetic) + '</strong></div>'
            : '<button type="button" id="blitz-reveal-phonetic-btn" class="learning-action-btn">Reveal Clue</button>';

        const optionsHtml = item.options.map(opt => {
            const isCorrect = opt === item.english;
            const isSelected = state.blitzSelectedAnswer === opt;
            let btnClass = 'blitz-option-btn';
            if (state.blitzAnsweredCurrent) {
                if (isCorrect) btnClass += ' correct';
                else if (isSelected) btnClass += ' wrong';
            }
            return '<button type="button" class="' + btnClass + '" data-blitz-opt="' + escapeHtml(opt) + '" ' +
                (state.blitzAnsweredCurrent ? 'disabled' : '') + '>' + escapeHtml(opt) + '</button>';
        }).join('');

        const noteHtml = state.blitzAnsweredCurrent
            ? '<div class="blitz-context-note"><strong>Liturgical Context:</strong> ' + escapeHtml(item.note) + '</div>'
            : '';

        return `
            <div class="blitz-workspace">
                <div class="game-top-controls">
                    <div class="game-stats-pills">
                        <span class="stat-pill">Class Streak: <strong>🔥 ${state.blitzStreak}</strong></span>
                        <span class="stat-pill">Solved: <strong>${state.blitzTotalSolved}</strong></span>
                        <button type="button" id="blitz-next-card-btn" class="learning-primary-btn">Next →</button>
                    </div>
                </div>

                <div class="blitz-stage-card">
                    <div class="blitz-geez-display ethiopic-label">${escapeHtml(item.geez)}</div>

                    ${phoneticClueHtml}

                    <div class="blitz-options-grid">
                        ${optionsHtml}
                    </div>

                    ${noteHtml}
                </div>
            </div>
        `;
    }

    // ========================================================================
    // TAB 6: MESSIANIC PROPHECIES ("WHO PROPHESIED THIS?") — SEASONAL PATRISTIC GAME
    // ========================================================================
    function renderPropheciesTab(classMeta) {
        const lex = getLexicon();
        const seasons = (lex && Array.isArray(lex.PROPHECY_SEASONS)) ? lex.PROPHECY_SEASONS : [];
        const allProphecies = (lex && Array.isArray(lex.MESSIANIC_PROPHECIES)) ? lex.MESSIANIC_PROPHECIES : [];
        const detected = detectActiveProphecySeason();

        if (!state.prophecyQueue || state.prophecyQueue.length === 0) {
            initProphecyQueue(state.prophecyUserSelectedSeason ? state.prophecySeasonFilter : detected.seasonId);
        } else if (!state.prophecyUserSelectedSeason && state.prophecySeasonFilter !== detected.seasonId) {
            initProphecyQueue(detected.seasonId);
        }

        const totalCards = state.prophecyQueue.length;
        if (totalCards === 0) {
            return '<div class="prophecy-workspace"><p>No prophecies loaded.</p></div>';
        }

        const cardIdx = state.prophecyCurrentIndex % totalCards;
        const item = state.prophecyQueue[cardIdx];
        const activeSeasonMeta = seasons.find(s => s.id === state.prophecySeasonFilter) || seasons[seasons.length - 1] || null;

        const seasonPillsHtml = seasons.map(season => {
            const count = season.id === 'all'
                ? allProphecies.length
                : allProphecies.filter(p => p.season === season.id).length;
            const isActive = state.prophecySeasonFilter === season.id;
            const isCurrentLiturgical = season.id !== 'all' && season.id === detected.seasonId;
            const nowBadgeHtml = isCurrentLiturgical
                ? '<span class="prophecy-now-badge" title="Matches current EOTC liturgical season">Now</span>'
                : '';
            return '<button type="button" class="prophecy-season-pill ' + (isActive ? 'active' : '') + '" ' +
                'data-prophecy-season="' + escapeHtml(season.id) + '" ' +
                'aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
                '<span class="prophecy-season-label">' + escapeHtml(season.label) + '</span>' +
                '<span class="prophecy-season-count">' + count + '</span>' +
                nowBadgeHtml +
            '</button>';
        }).join('');

        const activeLiturgicalBannerText = (state.prophecySeasonFilter === detected.seasonId && detected.seasonId !== 'all')
            ? detected.liturgicalLabel
            : (activeSeasonMeta ? activeSeasonMeta.liturgicalNote : 'Old Testament Messianic Prophecies');

        const isCorrectPick = state.prophecyAnsweredCurrent && state.prophecySelectedAnswer === item.prophet;
        const verdictBadgeHtml = state.prophecyAnsweredCurrent
            ? (isCorrectPick
                ? '<span class="prophecy-verdict-badge correct">✓ Correct! +100</span>'
                : '<span class="prophecy-verdict-badge revealed">Prophet Revealed</span>')
            : '';

        let hintSectionHtml = '';
        if (!state.prophecyAnsweredCurrent && item.hint) {
            hintSectionHtml = state.prophecyShowHint
                ? '<div class="prophecy-hint-box"><strong>Hint:</strong> ' + escapeHtml(item.hint) + '</div>'
                : '<button type="button" id="prophecy-hint-btn" class="learning-action-btn prophecy-hint-btn">Show Hint</button>';
        }

        const optionsHtml = item.options.map(opt => {
            const isCorrect = opt === item.prophet;
            const isSelected = state.prophecySelectedAnswer === opt;
            let btnClass = 'blitz-option-btn prophecy-option-btn';
            let statusIcon = '';
            if (state.prophecyAnsweredCurrent) {
                if (isCorrect) {
                    btnClass += ' correct';
                    statusIcon = '<span class="prophecy-opt-mark" aria-hidden="true">✓</span>';
                } else if (isSelected) {
                    btnClass += ' wrong';
                    statusIcon = '<span class="prophecy-opt-mark" aria-hidden="true">✗</span>';
                }
            }
            return '<button type="button" class="' + btnClass + '" data-prophecy-opt="' + escapeHtml(opt) + '" ' +
                (state.prophecyAnsweredCurrent ? 'disabled' : '') + '>' +
                '<span class="prophecy-opt-label">' + escapeHtml(opt) + '</span>' +
                statusIcon +
            '</button>';
        }).join('');

        const revealPanelHtml = state.prophecyAnsweredCurrent
            ? `
                <div class="prophecy-reveal-panel">
                    <div class="prophecy-citation-banner">
                        <span class="prophecy-ref-pill">${escapeHtml(item.reference)}</span>
                        <span class="prophecy-mystery-title">${escapeHtml(item.mysteryLabel)}</span>
                    </div>
                    <div class="prophecy-fulfillment-box">
                        <div class="prophecy-box-label">New Testament Fulfillment</div>
                        <p class="prophecy-box-text">${escapeHtml(item.ntFulfillment)}</p>
                    </div>
                    <div class="prophecy-patristic-box">
                        <div class="prophecy-box-label">
                            Witness of the Church Fathers — <strong>${escapeHtml(item.fatherName)}</strong>${item.fatherWork ? ' <span class="prophecy-father-work">(' + escapeHtml(item.fatherWork) + ')</span>' : ''}
                        </div>
                        <p class="prophecy-box-text">${escapeHtml(item.patristicNote)}</p>
                    </div>
                    <div class="prophecy-next-row">
                        <button type="button" id="prophecy-next-inline-btn" class="learning-primary-btn">Next Prophecy →</button>
                    </div>
                </div>
            `
            : '';

        return `
            <div class="prophecy-workspace">
                <div class="prophecy-season-bar" role="group" aria-label="Filter Prophecies by Liturgical Season">
                    ${seasonPillsHtml}
                </div>

                <div class="game-top-controls prophecy-top-controls">
                    <div class="prophecy-liturgical-banner" title="Liturgical season context">
                        <span class="prophecy-liturgical-star" aria-hidden="true">✦</span>
                        <span>${escapeHtml(activeLiturgicalBannerText)}</span>
                    </div>
                    <div class="game-stats-pills">
                        <span class="stat-pill">Card <strong>${cardIdx + 1} / ${totalCards}</strong></span>
                        <span class="stat-pill">Streak: <strong>🔥 ${state.prophecyStreak}</strong></span>
                        <button type="button" id="prophecy-shuffle-btn" class="learning-action-btn" title="Shuffle prophecies in this season">Shuffle</button>
                        <button type="button" id="prophecy-next-btn" class="learning-primary-btn">Next →</button>
                    </div>
                </div>

                <div class="prophecy-stage-card">
                    <div class="prophecy-eyebrow-row">
                        <span class="prophecy-eyebrow">Who prophesied this?</span>
                        ${verdictBadgeHtml}
                    </div>

                    <blockquote class="prophecy-quote-block">
                        ${escapeHtml(item.quote)}
                    </blockquote>

                    ${hintSectionHtml}

                    <div class="prophecy-options-grid">
                        ${optionsHtml}
                    </div>

                    ${revealPanelHtml}
                </div>
            </div>
        `;
    }

    // ========================================================================
    // EVENT BINDING & INTERACTION LOGIC
    // ========================================================================
    function applyClassSelection(newClassId) {
        state.selectedClassId = newClassId;
        if (newClassId === 'st_kirkos') {
            state.selectedMatcherPackId = 'hitsanat_foundations';
            state.selectedScramblePackId = 'lords_prayer_sequence';
        } else if (newClassId === 'st_arsema') {
            state.selectedMatcherPackId = 'arsema_responses';
            state.selectedScramblePackId = 'major_liturgy_pillars';
        } else {
            state.selectedMatcherPackId = 'st_john_daily_prayer';
            state.selectedScramblePackId = 'lectionary_progression';
        }
        initMatcherRound(state.selectedMatcherPackId);
        initScrambleRound(state.selectedScramblePackId);
        buildProceduralJeopardyBoard();
        saveLearningSettings();
        renderLearningView();
        if (window.momAnalytics) {
            window.momAnalytics.trackEvent('learn_activity_used', {
                class_tier: state.selectedClassId,
                activity_tab: state.activeTab || 'jeopardy',
                action: 'select_class'
            });
        }
    }

    function bindLearningEvents(container) {
        const lex = getLexicon();

        const backHomeBtn = container.querySelector('#learning-back-home-btn');
        if (backHomeBtn) {
            backHomeBtn.addEventListener('click', () => {
                openHomeHub();
            });
        }

        const classSelect = container.querySelector('#learning-class-select');
        if (classSelect) {
            classSelect.value = state.selectedClassId;
            classSelect.addEventListener('change', () => {
                applyClassSelection(classSelect.value);
            });
        }

        container.querySelectorAll('[data-class-id]').forEach(btn => {
            btn.addEventListener('click', () => {
                applyClassSelection(btn.getAttribute('data-class-id'));
            });
        });

        const vibeSelect = container.querySelector('#learning-vibe-select');
        if (vibeSelect) {
            vibeSelect.value = state.gameTheme || 'default';
            vibeSelect.addEventListener('change', () => {
                state.gameTheme = vibeSelect.value || 'default';
                saveLearningSettings();
                renderLearningView();
            });
        }

        const fxBtn = container.querySelector('#learning-fx-toggle-btn');
        if (fxBtn) {
            fxBtn.addEventListener('click', () => {
                state.celebrationEffects = !state.celebrationEffects;
                saveLearningSettings();
                renderLearningView();
                if (state.celebrationEffects) {
                    triggerCelebrationFX('correct');
                }
            });
        }

        const mascotBtn = container.querySelector('#learning-plushy-mascot-btn');
        if (mascotBtn) {
            mascotBtn.addEventListener('click', () => {
                const img = mascotBtn.querySelector('.learning-plushy-icon');
                if (img) {
                    img.classList.remove('plushy-squish-anim');
                    void img.offsetWidth;
                    img.classList.add('plushy-squish-anim');
                }
            });
        }

        const tvBtn = container.querySelector('#learning-tv-toggle-btn');
        if (tvBtn) {
            tvBtn.addEventListener('click', () => {
                state.tvProjectionMode = !state.tvProjectionMode;
                renderLearningView();
            });
        }

        const exitBtn = container.querySelector('#learning-exit-btn');
        if (exitBtn) {
            exitBtn.addEventListener('click', () => {
                toggleLearningMode(false);
            });
        }

        container.querySelectorAll('[data-tab]').forEach(tabBtn => {
            tabBtn.addEventListener('click', () => {
                state.activeTab = tabBtn.getAttribute('data-tab');
                saveLearningSettings();
                syncLearnUrlState(true);
                renderLearningView();
                if (typeof window.syncStateToUrl === 'function') {
                    window.syncStateToUrl();
                }
                if (window.momAnalytics) {
                    window.momAnalytics.trackEvent('learn_activity_used', {
                        class_tier: state.selectedClassId,
                        activity_tab: state.activeTab || 'jeopardy',
                        action: 'switch_activity'
                    });
                }
            });
        });

        const teamCountSelect = container.querySelector('#scoreboard-team-count');
        if (teamCountSelect) {
            teamCountSelect.value = String(state.teamCount);
            teamCountSelect.addEventListener('change', () => {
                const count = parseInt(teamCountSelect.value, 10);
                if (count >= 1 && count <= 4) {
                    state.teamCount = count;
                    if (state.activeTeamIndex >= state.teamCount) {
                        state.activeTeamIndex = 0;
                    }
                    saveLearningSettings();
                    renderLearningView();
                }
            });
        }

        container.querySelectorAll('[data-team-name-idx]').forEach(input => {
            input.addEventListener('change', () => {
                const idx = parseInt(input.getAttribute('data-team-name-idx'), 10);
                if (state.teams[idx]) {
                    state.teams[idx].name = input.value.trim() || ('Team ' + (idx + 1));
                    saveLearningSettings();
                }
            });
        });

        container.querySelectorAll('[data-team-adj-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-team-adj-idx'), 10);
                const delta = parseInt(btn.getAttribute('data-delta'), 10);
                if (state.teams[idx]) {
                    state.teams[idx].score += delta;
                    saveLearningSettings();
                    renderLearningView();
                }
            });
        });

        const nextTurnBtn = container.querySelector('#scoreboard-next-turn-btn');
        if (nextTurnBtn) {
            nextTurnBtn.addEventListener('click', () => {
                state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teamCount;
                renderLearningView();
            });
        }

        const resetScoresBtn = container.querySelector('#scoreboard-reset-scores-btn');
        if (resetScoresBtn) {
            resetScoresBtn.addEventListener('click', () => {
                state.teams.forEach(t => { t.score = 0; });
                state.activeTeamIndex = 0;
                saveLearningSettings();
                renderLearningView();
            });
        }

        const inspectorCloseBtn = container.querySelector('#inspector-close-btn');
        if (inspectorCloseBtn) {
            inspectorCloseBtn.addEventListener('click', () => {
                state.inspectedWordObj = null;
                renderLearningView();
            });
        }

        const passageSelect = container.querySelector('#interlinear-passage-select');
        const stepInterlinearPassage = (delta) => {
            if (!passageSelect) return;
            const options = Array.from(passageSelect.options).map(o => o.value).filter(Boolean);
            if (options.length === 0) return;
            const currentVal = state.useCustomPrayerStanza
                ? ('custom_' + state.customPrayerIndex)
                : state.selectedPassageId;
            let idx = options.indexOf(currentVal);
            if (idx < 0) idx = 0;
            const nextIdx = (idx + delta + options.length) % options.length;
            const nextVal = options[nextIdx];
            if (nextVal.startsWith('custom_')) {
                state.useCustomPrayerStanza = true;
                state.customPrayerIndex = parseInt(nextVal.replace('custom_', ''), 10) || 0;
            } else {
                state.useCustomPrayerStanza = false;
                state.selectedPassageId = nextVal;
            }
            state.inspectedWordObj = null;
            renderLearningView();
        };

        if (passageSelect) {
            passageSelect.addEventListener('change', () => {
                const val = passageSelect.value;
                if (val.startsWith('custom_')) {
                    state.useCustomPrayerStanza = true;
                    state.customPrayerIndex = parseInt(val.replace('custom_', ''), 10) || 0;
                } else {
                    state.useCustomPrayerStanza = false;
                    state.selectedPassageId = val;
                }
                state.inspectedWordObj = null;
                renderLearningView();
            });
        }

        const prevPassageBtn = container.querySelector('#interlinear-prev-btn');
        if (prevPassageBtn) {
            prevPassageBtn.addEventListener('click', () => stepInterlinearPassage(-1));
        }

        const nextPassageBtn = container.querySelector('#interlinear-next-btn');
        if (nextPassageBtn) {
            nextPassageBtn.addEventListener('click', () => stepInterlinearPassage(1));
        }

        const interPhonToggle = container.querySelector('#interlinear-phonetics-toggle');
        if (interPhonToggle) {
            interPhonToggle.addEventListener('change', () => {
                state.showInterlinearPhonetics = interPhonToggle.checked;
                saveLearningSettings();
                renderLearningView();
            });
        }

        const interGramToggle = container.querySelector('#interlinear-grammar-toggle');
        if (interGramToggle) {
            interGramToggle.addEventListener('change', () => {
                state.showInterlinearGrammar = interGramToggle.checked;
                saveLearningSettings();
                renderLearningView();
            });
        }

        container.querySelectorAll('[data-interlinear-word]').forEach(wordBtn => {
            wordBtn.addEventListener('click', () => {
                const rawWord = wordBtn.getAttribute('data-interlinear-word');
                if (lex) {
                    state.inspectedWordObj = lex.analyzeGeezWord(rawWord);
                    renderLearningView();
                }
            });
        });

        const matcherPackSelect = container.querySelector('#matcher-pack-select');
        if (matcherPackSelect) {
            matcherPackSelect.addEventListener('change', () => {
                initMatcherRound(matcherPackSelect.value);
                renderLearningView();
            });
        }

        const matcherPhonToggle = container.querySelector('#matcher-phonetics-toggle');
        if (matcherPhonToggle) {
            matcherPhonToggle.addEventListener('change', () => {
                state.showMatcherPhonetics = matcherPhonToggle.checked;
                saveLearningSettings();
                renderLearningView();
            });
        }

        const matcherNewRoundBtn = container.querySelector('#matcher-new-round-btn');
        if (matcherNewRoundBtn) {
            matcherNewRoundBtn.addEventListener('click', () => {
                initMatcherRound(state.selectedMatcherPackId);
                renderLearningView();
            });
        }

        container.querySelectorAll('[data-matcher-left]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.selectedLeftId = btn.getAttribute('data-matcher-left');
                evaluateMatcherSelection();
                renderLearningView();
            });
        });

        container.querySelectorAll('[data-matcher-right]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.selectedRightId = btn.getAttribute('data-matcher-right');
                evaluateMatcherSelection();
                renderLearningView();
            });
        }

        );

        const scramblePackSelect = container.querySelector('#scramble-pack-select');
        if (scramblePackSelect) {
            scramblePackSelect.addEventListener('change', () => {
                initScrambleRound(scramblePackSelect.value);
                renderLearningView();
            });
        }

        const scrambleCheckBtn = container.querySelector('#scramble-check-btn');
        if (scrambleCheckBtn) {
            scrambleCheckBtn.addEventListener('click', () => {
                state.scrambleChecked = true;
                state.scrambleIsCorrect = state.scrambleItems.every((item, idx) => item.order === idx + 1);
                renderLearningView();
            });
        }

        const scrambleResetBtn = container.querySelector('#scramble-reset-btn');
        if (scrambleResetBtn) {
            scrambleResetBtn.addEventListener('click', () => {
                initScrambleRound(state.selectedScramblePackId);
                renderLearningView();
            });
        }

        container.querySelectorAll('[data-scramble-move]').forEach(arrowBtn => {
            arrowBtn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const idx = parseInt(arrowBtn.getAttribute('data-scramble-move'), 10);
                const dir = parseInt(arrowBtn.getAttribute('data-dir'), 10);
                const targetIdx = idx + dir;
                if (targetIdx >= 0 && targetIdx < state.scrambleItems.length) {
                    const temp = state.scrambleItems[idx];
                    state.scrambleItems[idx] = state.scrambleItems[targetIdx];
                    state.scrambleItems[targetIdx] = temp;
                    state.selectedScrambleIndex = null;
                    state.scrambleChecked = false;
                    renderLearningView();
                }
            });
        });

        container.querySelectorAll('[data-scramble-idx]').forEach(cardEl => {
            cardEl.addEventListener('click', () => {
                const idx = parseInt(cardEl.getAttribute('data-scramble-idx'), 10);
                if (state.selectedScrambleIndex === null) {
                    state.selectedScrambleIndex = idx;
                } else if (state.selectedScrambleIndex === idx) {
                    state.selectedScrambleIndex = null;
                } else {
                    const prevIdx = state.selectedScrambleIndex;
                    const temp = state.scrambleItems[prevIdx];
                    state.scrambleItems[prevIdx] = state.scrambleItems[idx];
                    state.scrambleItems[idx] = temp;
                    state.selectedScrambleIndex = null;
                    state.scrambleChecked = false;
                }
                renderLearningView();
            });
        });

        const tailorToggle = container.querySelector('#jeopardy-tailor-readings-toggle');
        if (tailorToggle) {
            tailorToggle.addEventListener('change', () => {
                state.prioritizeSelectedReadings = tailorToggle.checked;
                if (state.userCustomizedCategories) {
                    if (state.prioritizeSelectedReadings && !state.selectedCategoryIds.includes('active_lectionary')) {
                        state.selectedCategoryIds = ['active_lectionary', ...state.selectedCategoryIds];
                    } else if (!state.prioritizeSelectedReadings) {
                        state.selectedCategoryIds = state.selectedCategoryIds.filter(id => id !== 'active_lectionary');
                    }
                }
                buildProceduralJeopardyBoard();
                saveLearningSettings();
                renderLearningView();
            });
        }

        const pickCatBtn = container.querySelector('#jeopardy-pick-categories-btn');
        if (pickCatBtn) {
            pickCatBtn.addEventListener('click', () => {
                state.showCategoryPickerModal = !state.showCategoryPickerModal;
                renderLearningView();
            });
        }

        const applyCatBtn = container.querySelector('#jeopardy-apply-categories-btn');
        if (applyCatBtn) {
            applyCatBtn.addEventListener('click', () => {
                const checkedBoxes = Array.from(container.querySelectorAll('.jeopardy-cat-checkbox:checked'));
                const chosen = checkedBoxes.map(cb => cb.value);
                if (chosen.length >= 1) {
                    const isExactFiveSchools = chosen.length === DEFAULT_FIVE_SCHOOL_CATEGORIES.length &&
                        DEFAULT_FIVE_SCHOOL_CATEGORIES.every(id => chosen.includes(id));
                    state.selectedCategoryIds = isExactFiveSchools ? [...DEFAULT_FIVE_SCHOOL_CATEGORIES] : chosen;
                    state.userCustomizedCategories = !isExactFiveSchools;
                    if (!isExactFiveSchools) {
                        state.prioritizeSelectedReadings = chosen.includes('active_lectionary');
                    }
                }
                state.showCategoryPickerModal = false;
                buildProceduralJeopardyBoard();
                saveLearningSettings();
                renderLearningView();
            });
        }

        const newBoardBtn = container.querySelector('#jeopardy-new-board-btn');
        if (newBoardBtn) {
            newBoardBtn.addEventListener('click', () => {
                buildProceduralJeopardyBoard({ rotateCategories: true });
                saveLearningSettings();
                renderLearningView();
                const refreshedBtn = document.querySelector('#jeopardy-new-board-btn');
                if (refreshedBtn) {
                    refreshedBtn.textContent = '✓ New Board!';
                    setTimeout(() => {
                        const btnNow = document.querySelector('#jeopardy-new-board-btn');
                        if (btnNow && btnNow.textContent === '✓ New Board!') {
                            btnNow.textContent = 'Generate New Board';
                        }
                    }, 1300);
                }
            });
        }

        container.querySelectorAll('[data-jeopardy-col]').forEach(cellBtn => {
            cellBtn.addEventListener('click', () => {
                const colIdx = parseInt(cellBtn.getAttribute('data-jeopardy-col'), 10);
                const rowIdx = parseInt(cellBtn.getAttribute('data-jeopardy-row'), 10);
                const col = state.jeopardyBoard[colIdx];
                if (col && col.clues[rowIdx]) {
                    const clue = col.clues[rowIdx];
                    state.activeClue = {
                        colIdx,
                        rowIdx,
                        categoryTitle: col.title,
                        clue,
                        showOptions: state.selectedClassId === 'st_kirkos',
                        revealedAnswer: false,
                        pickedOption: null
                    };
                    recordPlayedClueId(clue.id);
                    renderLearningView();
                }
            });
        });

        const showOptsBtn = container.querySelector('#j-clue-show-options-btn');
        if (showOptsBtn && state.activeClue) {
            showOptsBtn.addEventListener('click', () => {
                state.activeClue.showOptions = true;
                renderLearningView();
            });
        }

        container.querySelectorAll('[data-jeopardy-opt]').forEach(optBtn => {
            optBtn.addEventListener('click', () => {
                if (!state.activeClue) return;
                const picked = optBtn.getAttribute('data-jeopardy-opt');
                state.activeClue.pickedOption = picked;
                state.activeClue.revealedAnswer = true;
                state.pendingFx = (picked === state.activeClue.clue.answer) ? 'correct' : 'wrong';
                renderLearningView();
            });
        });

        const revealBtn = container.querySelector('#j-clue-reveal-btn');
        if (revealBtn && state.activeClue) {
            revealBtn.addEventListener('click', () => {
                state.activeClue.revealedAnswer = true;
                renderLearningView();
            });
        }

        const awardBtn = container.querySelector('#j-clue-award-correct-btn');
        if (awardBtn && state.activeClue) {
            awardBtn.addEventListener('click', () => {
                const pts = parseInt(awardBtn.getAttribute('data-pts'), 10) || 100;
                const team = state.teams[state.activeTeamIndex];
                if (team) team.score += pts;
                state.activeClue.clue.answered = true;
                state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teamCount;
                state.activeClue = null;
                state.pendingFx = 'correct';
                saveLearningSettings();
                renderLearningView();
            });
        }

        const noAwardBtn = container.querySelector('#j-clue-no-award-btn');
        if (noAwardBtn && state.activeClue) {
            noAwardBtn.addEventListener('click', () => {
                state.activeClue.clue.answered = true;
                state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teamCount;
                state.activeClue = null;
                renderLearningView();
            });
        }

        const closeClueXBtn = container.querySelector('#j-clue-close-x-btn');
        if (closeClueXBtn && state.activeClue) {
            closeClueXBtn.addEventListener('click', () => {
                if (state.activeClue.revealedAnswer) {
                    state.activeClue.clue.answered = true;
                    state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teamCount;
                }
                state.activeClue = null;
                renderLearningView();
            });
        }

        const clueModalBackdrop = container.querySelector('#jeopardy-clue-modal');
        if (clueModalBackdrop && state.activeClue) {
            clueModalBackdrop.addEventListener('click', (ev) => {
                if (ev.target === clueModalBackdrop) {
                    if (state.activeClue.revealedAnswer) {
                        state.activeClue.clue.answered = true;
                        state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teamCount;
                    }
                    state.activeClue = null;
                    renderLearningView();
                }
            });
        }

        const blitzPhonBtn = container.querySelector('#blitz-reveal-phonetic-btn');
        if (blitzPhonBtn) {
            blitzPhonBtn.addEventListener('click', () => {
                state.blitzClueLevel = 2;
                renderLearningView();
            });
        }

        container.querySelectorAll('[data-blitz-opt]').forEach(optBtn => {
            optBtn.addEventListener('click', () => {
                const picked = optBtn.getAttribute('data-blitz-opt');
                const currentItem = state.blitzQueue[state.blitzCurrentIndex % state.blitzQueue.length];
                state.blitzSelectedAnswer = picked;
                state.blitzAnsweredCurrent = true;
                if (currentItem && picked === currentItem.english) {
                    state.blitzStreak += 1;
                    state.blitzTotalSolved += 1;
                    const activeTeam = state.teams[state.activeTeamIndex];
                    if (activeTeam) activeTeam.score += 100;
                    state.pendingFx = 'correct';
                } else {
                    state.blitzStreak = 0;
                    state.pendingFx = 'wrong';
                }
                saveLearningSettings();
                renderLearningView();
            });
        });

        const blitzNextBtn = container.querySelector('#blitz-next-card-btn');
        if (blitzNextBtn) {
            blitzNextBtn.addEventListener('click', () => {
                state.blitzCurrentIndex = (state.blitzCurrentIndex + 1) % state.blitzQueue.length;
                state.blitzClueLevel = 1;
                state.blitzAnsweredCurrent = false;
                state.blitzSelectedAnswer = null;
                state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teamCount;
                renderLearningView();
            });
        }

        // Messianic Prophecies event bindings
        container.querySelectorAll('[data-prophecy-season]').forEach(seasonBtn => {
            seasonBtn.addEventListener('click', () => {
                const seasonId = seasonBtn.getAttribute('data-prophecy-season');
                if (!seasonId) return;
                setProphecySeason(seasonId);
                if (window.momAnalytics) {
                    window.momAnalytics.trackEvent('learn_activity_used', {
                        class_tier: state.selectedClassId,
                        activity_tab: 'prophecies',
                        action: 'select_season_' + seasonId
                    });
                }
            });
        });

        const prophecyHintBtn = container.querySelector('#prophecy-hint-btn');
        if (prophecyHintBtn) {
            prophecyHintBtn.addEventListener('click', () => {
                state.prophecyShowHint = true;
                renderLearningView();
            });
        }

        container.querySelectorAll('[data-prophecy-opt]').forEach(optBtn => {
            optBtn.addEventListener('click', () => {
                if (!state.prophecyQueue || state.prophecyQueue.length === 0 || state.prophecyAnsweredCurrent) return;
                const picked = optBtn.getAttribute('data-prophecy-opt');
                const currentItem = state.prophecyQueue[state.prophecyCurrentIndex % state.prophecyQueue.length];
                state.prophecySelectedAnswer = picked;
                state.prophecyAnsweredCurrent = true;
                if (currentItem && picked === currentItem.prophet) {
                    state.prophecyStreak += 1;
                    state.prophecyTotalSolved += 1;
                    const activeTeam = state.teams[state.activeTeamIndex];
                    if (activeTeam) activeTeam.score += 100;
                    state.pendingFx = 'correct';
                } else {
                    state.prophecyStreak = 0;
                    state.pendingFx = 'wrong';
                }
                saveLearningSettings();
                renderLearningView();
            });
        });

        const advanceProphecyCard = () => {
            if (!state.prophecyQueue || state.prophecyQueue.length === 0) {
                initProphecyQueue(state.prophecySeasonFilter);
            } else if (state.prophecyCurrentIndex + 1 >= state.prophecyQueue.length) {
                // Completed full non-repeating deck -> re-shuffle for a fresh round
                const lastId = state.prophecyQueue[state.prophecyCurrentIndex] ? state.prophecyQueue[state.prophecyCurrentIndex].id : null;
                initProphecyQueue(state.prophecySeasonFilter);
                // Avoid showing the exact same prophecy back-to-back across deck boundary
                if (lastId && state.prophecyQueue.length > 1 && state.prophecyQueue[0].id === lastId) {
                    const swap = state.prophecyQueue[0];
                    state.prophecyQueue[0] = state.prophecyQueue[1];
                    state.prophecyQueue[1] = swap;
                }
            } else {
                state.prophecyCurrentIndex += 1;
                state.prophecyShowHint = false;
                state.prophecyAnsweredCurrent = false;
                state.prophecySelectedAnswer = null;
            }
            state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teamCount;
            renderLearningView();
        };

        const prophecyNextBtn = container.querySelector('#prophecy-next-btn');
        if (prophecyNextBtn) {
            prophecyNextBtn.addEventListener('click', advanceProphecyCard);
        }
        const prophecyNextInlineBtn = container.querySelector('#prophecy-next-inline-btn');
        if (prophecyNextInlineBtn) {
            prophecyNextInlineBtn.addEventListener('click', advanceProphecyCard);
        }

        const prophecyShuffleBtn = container.querySelector('#prophecy-shuffle-btn');
        if (prophecyShuffleBtn) {
            prophecyShuffleBtn.addEventListener('click', () => {
                initProphecyQueue(state.prophecySeasonFilter);
                renderLearningView();
            });
        }

        // Classroom Alphabet (Nebab Bet / Fidel) interactive bindings
        container.querySelectorAll('[data-fidel-mode]').forEach(btn => {
            btn.addEventListener('click', () => {
                const nextMode = btn.getAttribute('data-fidel-mode');
                if (!nextMode) return;
                state.alphabetMode = nextMode;
                state.alphabetRowIdx = 0;
                state.alphabetColIdx = 0;
                if (nextMode === 'abugida' && state.alphabetAbugidaShuffled && state.alphabetShuffledList.length === 0) {
                    buildAbugidaShuffledDeck(lex);
                }
                renderLearningView();
            });
        });

        const getAlphabetRowsCount = () => {
            if (state.alphabetMode === 'abugida') {
                return (lex && lex.FIDEL_ABUGIDA_ROWS && Array.isArray(lex.FIDEL_ABUGIDA_ROWS.consonantRows))
                    ? lex.FIDEL_ABUGIDA_ROWS.consonantRows.length
                    : 26;
            }
            return getActiveFidelRows(lex).length || 26;
        };

        const stepFidelCell = (delta) => {
            const totalRows = getAlphabetRowsCount();
            const totalCells = totalRows * 7;
            const flatIdx = ((state.alphabetRowIdx || 0) * 7 + (state.alphabetColIdx || 0) + delta + totalCells) % totalCells;
            state.alphabetRowIdx = Math.floor(flatIdx / 7);
            state.alphabetColIdx = flatIdx % 7;
            renderLearningView();
        };

        container.querySelectorAll('[data-fidel-row][data-fidel-col]').forEach(cellBtn => {
            cellBtn.addEventListener('click', () => {
                state.alphabetRowIdx = parseInt(cellBtn.getAttribute('data-fidel-row'), 10) || 0;
                state.alphabetColIdx = parseInt(cellBtn.getAttribute('data-fidel-col'), 10) || 0;
                renderLearningView();
            });
        });

        const fidelPrevBtn = container.querySelector('#fidel-prev-btn');
        if (fidelPrevBtn) {
            fidelPrevBtn.addEventListener('click', () => stepFidelCell(-1));
        }
        const fidelNextBtn = container.querySelector('#fidel-next-btn');
        if (fidelNextBtn) {
            fidelNextBtn.addEventListener('click', () => stepFidelCell(1));
        }

        const fidelRowFocusBtn = container.querySelector('#fidel-row-focus-btn');
        if (fidelRowFocusBtn) {
            fidelRowFocusBtn.addEventListener('click', () => {
                state.alphabetRowFocus = !state.alphabetRowFocus;
                renderLearningView();
            });
        }

        const fidelAmhExtToggle = container.querySelector('#fidel-amharic-ext-toggle');
        if (fidelAmhExtToggle) {
            fidelAmhExtToggle.addEventListener('change', () => {
                state.alphabetIncludeAmharic = fidelAmhExtToggle.checked;
                state.alphabetRowIdx = 0;
                state.alphabetColIdx = 0;
                state.alphabetShuffledList = [];
                renderLearningView();
            });
        }

        const abugidaShuffleBtn = container.querySelector('#fidel-abugida-shuffle-btn');
        if (abugidaShuffleBtn) {
            abugidaShuffleBtn.addEventListener('click', () => {
                state.alphabetAbugidaShuffled = true;
                buildAbugidaShuffledDeck(lex);
                renderLearningView();
            });
        }
        const abugidaReshuffleBtn = container.querySelector('#fidel-abugida-reshuffle-btn');
        if (abugidaReshuffleBtn) {
            abugidaReshuffleBtn.addEventListener('click', () => {
                buildAbugidaShuffledDeck(lex);
                renderLearningView();
            });
        }
        const abugidaTableBtn = container.querySelector('#fidel-abugida-table-toggle-btn');
        if (abugidaTableBtn) {
            abugidaTableBtn.addEventListener('click', () => {
                state.alphabetAbugidaShuffled = false;
                state.alphabetRowIdx = 0;
                state.alphabetColIdx = 0;
                renderLearningView();
            });
        }
        const abugidaPrevBtn = container.querySelector('#fidel-abugida-prev-btn');
        if (abugidaPrevBtn) {
            abugidaPrevBtn.addEventListener('click', () => {
                const len = state.alphabetShuffledList.length || 1;
                state.alphabetShuffledIdx = (state.alphabetShuffledIdx - 1 + len) % len;
                renderLearningView();
            });
        }
        const abugidaNextBtn = container.querySelector('#fidel-abugida-next-btn');
        if (abugidaNextBtn) {
            abugidaNextBtn.addEventListener('click', () => {
                const len = state.alphabetShuffledList.length || 1;
                state.alphabetShuffledIdx = (state.alphabetShuffledIdx + 1) % len;
                renderLearningView();
            });
        }
        container.querySelectorAll('[data-fidel-shuffle-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.alphabetShuffledIdx = parseInt(btn.getAttribute('data-fidel-shuffle-idx'), 10) || 0;
                renderLearningView();
            });
        });

        // Ethiopic Numerals bindings
        const numsLen = (lex && Array.isArray(lex.FIDEL_NUMERALS)) ? lex.FIDEL_NUMERALS.length : 1;
        const numPrevBtn = container.querySelector('#fidel-num-prev-btn');
        if (numPrevBtn) {
            numPrevBtn.addEventListener('click', () => {
                state.alphabetSelectedNumeralIdx = (state.alphabetSelectedNumeralIdx - 1 + numsLen) % numsLen;
                renderLearningView();
            });
        }
        const numNextBtn = container.querySelector('#fidel-num-next-btn');
        if (numNextBtn) {
            numNextBtn.addEventListener('click', () => {
                state.alphabetSelectedNumeralIdx = (state.alphabetSelectedNumeralIdx + 1) % numsLen;
                renderLearningView();
            });
        }
        container.querySelectorAll('[data-fidel-num-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.alphabetSelectedNumeralIdx = parseInt(btn.getAttribute('data-fidel-num-idx'), 10) || 0;
                renderLearningView();
            });
        });

        // First Prayers & Sacred Words bindings
        container.querySelectorAll('[data-fidel-prayer-sub]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.alphabetPrayerSubMode = btn.getAttribute('data-fidel-prayer-sub') || 'words';
                state.alphabetPrayerIdx = 0;
                renderLearningView();
            });
        });
        const getPrayerItemsCount = () => {
            const fp = (lex && lex.FIDEL_FIRST_PRAYERS) || {};
            if (state.alphabetPrayerSubMode === 'our_father') return (fp.ourFather || []).length || 1;
            if (state.alphabetPrayerSubMode === 'gabriel') return (fp.salutationGabriel || []).length || 1;
            return (fp.sacredWords || []).length || 1;
        };
        const prayerPrevBtn = container.querySelector('#fidel-prayer-prev-btn');
        if (prayerPrevBtn) {
            prayerPrevBtn.addEventListener('click', () => {
                const len = getPrayerItemsCount();
                state.alphabetPrayerIdx = (state.alphabetPrayerIdx - 1 + len) % len;
                renderLearningView();
            });
        }
        const prayerNextBtn = container.querySelector('#fidel-prayer-next-btn');
        if (prayerNextBtn) {
            prayerNextBtn.addEventListener('click', () => {
                const len = getPrayerItemsCount();
                state.alphabetPrayerIdx = (state.alphabetPrayerIdx + 1) % len;
                renderLearningView();
            });
        }
        container.querySelectorAll('[data-fidel-prayer-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.alphabetPrayerIdx = parseInt(btn.getAttribute('data-fidel-prayer-idx'), 10) || 0;
                renderLearningView();
            });
        });
    }

    function evaluateMatcherSelection() {
        if (!state.selectedLeftId || !state.selectedRightId) return;
        state.matcherMoves += 1;
        if (state.selectedLeftId === state.selectedRightId) {
            const matchedId = state.selectedLeftId;
            if (!state.matchedPairIds.includes(matchedId)) {
                state.matchedPairIds.push(matchedId);
            }
            const cardObj = state.matcherCards.left.find(c => c.id === matchedId);
            if (cardObj && cardObj.note) {
                state.lastMatchedNote = cardObj.note;
            }
            state.pendingFx = 'correct';
        } else {
            state.matcherMistakes += 1;
            state.lastMatchedNote = 'Not quite a match — look closely at the Ge\'ez root or phonetic hint and try again!';
            state.pendingFx = 'wrong';
        }
        state.selectedLeftId = null;
        state.selectedRightId = null;
    }

    // ========================================================================
    // MODE TOGGLE, URL ROUTING & HEADER INTEGRATION
    // ========================================================================
    function isHomeUrlRoute(loc) {
        try {
            const targetLoc = loc || (typeof window !== 'undefined' ? window.location : null);
            if (!targetLoc) return false;
            const pathname = String(targetLoc.pathname || '').toLowerCase();
            if (/^\/home(\/|$)/.test(pathname)) return true;
            const hash = String(targetLoc.hash || '').toLowerCase();
            if (hash === '#home' || hash === '#/home' || hash.startsWith('#home?') || hash.startsWith('#/home?')) return true;
            const search = String(targetLoc.search || '');
            if (search) {
                const params = new URLSearchParams(search);
                const tabParam = (params.get('tab') || params.get('mode') || '').toLowerCase();
                if (tabParam === 'home') return true;
            }
        } catch (e) {}
        return false;
    }

    function normalizeLearnTabSlug(rawSlug) {
        const s = String(rawSlug || '').trim().toLowerCase();
        if (!s) return undefined;
        if (s === 'prophecies' || s === 'prophecy') return 'prophecies';
        if (s === 'jeopardy') return 'jeopardy';
        if (s === 'blitz' || s === 'trivia') return 'blitz';
        if (s === 'matcher' || s === 'matchy') return 'matcher';
        if (s === 'interlinear' || s === 'geez' || s === 'grammar') return 'interlinear';
        if (s === 'alphabet' || s === 'fidel' || s === 'hahu') return 'alphabet';
        return undefined;
    }

    function isLearnUrlRoute(loc) {
        try {
            const targetLoc = loc || (typeof window !== 'undefined' ? window.location : null);
            if (!targetLoc) return false;
            const pathname = String(targetLoc.pathname || '').toLowerCase();
            if (/^\/learn(\/|$)/.test(pathname)) return true;
            const hash = String(targetLoc.hash || '').toLowerCase();
            if (/^#\/?learn(\/|\?|$)/.test(hash)) return true;
            const search = String(targetLoc.search || '');
            if (search) {
                const params = new URLSearchParams(search);
                const tabParam = (params.get('tab') || params.get('mode') || '').toLowerCase();
                if (tabParam === 'learn' || Boolean(normalizeLearnTabSlug(tabParam))) return true;
            }
        } catch (e) {}
        return false;
    }

    function getLearnTabFromUrl(loc) {
        try {
            const targetLoc = loc || (typeof window !== 'undefined' ? window.location : null);
            if (!targetLoc) return undefined;
            const pathname = String(targetLoc.pathname || '').toLowerCase();
            const pathMatch = pathname.match(/^\/learn\/([^\/?#]+)/);
            if (pathMatch && pathMatch[1]) {
                const normalizedPathTab = normalizeLearnTabSlug(pathMatch[1]);
                if (normalizedPathTab) return normalizedPathTab;
            }
            const hash = String(targetLoc.hash || '').toLowerCase();
            const hashMatch = hash.match(/^#\/?learn\/([^\/?#]+)/);
            if (hashMatch && hashMatch[1]) {
                const normalizedHashTab = normalizeLearnTabSlug(hashMatch[1]);
                if (normalizedHashTab) return normalizedHashTab;
            }
            const search = String(targetLoc.search || '');
            if (search) {
                const params = new URLSearchParams(search);
                const tabParam = (params.get('tab') || params.get('mode') || '').toLowerCase();
                const normalizedQueryTab = normalizeLearnTabSlug(tabParam);
                if (normalizedQueryTab) return normalizedQueryTab;
            }
        } catch (e) {}
        return undefined;
    }

    function getCanonicalLearnPath() {
        if (state.viewMode === 'home') return '/home';
        if (state.viewMode === 'geez') return '/learn/geez';
        if (state.viewMode === 'alphabet') return '/learn/alphabet';
        if (state.activeTab === 'prophecies') return '/learn/prophecies';
        if (state.activeTab === 'blitz') return '/learn/trivia';
        if (state.activeTab === 'matcher') return '/learn/matchy';
        return '/learn';
    }

    function syncLearnUrlState(isEntering) {
        try {
            if (typeof window === 'undefined' || !window.location || typeof history === 'undefined' || typeof history.replaceState !== 'function') {
                return;
            }
            const isWebOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
            const isAndroidWebView = window.location.hostname === 'appassets.androidplatform.net';
            if (!isWebOrigin || isAndroidWebView) {
                return;
            }
            const currentPath = window.location.pathname || '/';
            const currentSearch = window.location.search || '';
            const rawHash = window.location.hash || '';
            const cleanHash = /^#\/?(learn|home)(\/|\?|$)/i.test(rawHash) ? '' : rawHash;
            if (isEntering) {
                const targetPath = getCanonicalLearnPath();
                const learnHash = /^#s=/i.test(cleanHash) ? '' : cleanHash;
                const desiredUrl = targetPath + currentSearch + learnHash;
                const currentUrl = currentPath + currentSearch + rawHash;
                if (currentUrl !== desiredUrl) {
                    history.replaceState(null, null, desiredUrl);
                }
            } else {
                if (/^\/(learn|home)(\/|$)/i.test(currentPath) || /^#\/?(learn|home)(\/|\?|$)/i.test(rawHash)) {
                    history.replaceState(null, null, '/' + currentSearch + cleanHash);
                }
            }
        } catch (e) {}
    }

    function dismissSplashForDirectRoute() {
        try {
            const splashScreen = document.getElementById('splash-screen');
            const appContainer = document.getElementById('app-container');
            if (splashScreen) splashScreen.classList.add('hidden');
            if (appContainer) appContainer.classList.remove('hidden');
            if (typeof sessionStorage !== 'undefined') {
                sessionStorage.setItem('splashShown', 'true');
            }
        } catch (e) {}
    }

    function openHomeHub(options = {}) {
        if (!options || !options.preserveSplash) {
            dismissSplashForDirectRoute();
        }
        state.viewMode = 'home';
        if (!state.isActive) {
            toggleLearningMode(true, { keepViewMode: true });
        } else {
            syncLearnUrlState(true);
            renderLearningView();
            if (typeof window !== 'undefined' && typeof window.syncStateToUrl === 'function') {
                window.syncStateToUrl();
            }
            if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
                window.scrollTo(0, 0);
            }
        }
    }

    function openLearnSubView(mode, preferredTab) {
        const targetMode = mode === 'geez' ? 'geez' : (mode === 'alphabet' ? 'alphabet' : 'games');
        loadLearningSettings();
        state.viewMode = targetMode;
        if (targetMode === 'geez') {
            state.activeTab = 'interlinear';
        } else if (targetMode === 'alphabet') {
            state.activeTab = 'alphabet';
        } else {
            const validGameTabs = ['jeopardy', 'blitz', 'prophecies', 'matcher'];
            if (preferredTab && validGameTabs.includes(preferredTab)) {
                state.activeTab = preferredTab;
                if ((preferredTab === 'jeopardy' || preferredTab === 'prophecies') && state.selectedClassId === 'st_kirkos') {
                    state.selectedClassId = 'st_michael';
                }
            } else if (!validGameTabs.includes(state.activeTab)) {
                state.activeTab = 'jeopardy';
            }
        }
        saveLearningSettings();

        if (!state.isActive) {
            toggleLearningMode(true, { keepViewMode: true });
        } else {
            if (!state.matcherCards || !state.matcherCards.left || state.matcherCards.left.length === 0) {
                initMatcherRound();
            }
            if (!state.jeopardyBoard || state.jeopardyBoard.length === 0) {
                buildProceduralJeopardyBoard();
            }
            if (!state.blitzQueue || state.blitzQueue.length === 0) {
                initBlitzQueue();
            }
            if (!state.prophecyQueue || state.prophecyQueue.length === 0) {
                initProphecyQueue();
            }
            syncLearnUrlState(true);
            renderLearningView();
            if (typeof window !== 'undefined' && typeof window.syncStateToUrl === 'function') {
                window.syncStateToUrl();
            }
            if (window.momAnalytics) {
                window.momAnalytics.trackEvent('learn_activity_used', {
                    class_tier: state.selectedClassId,
                    activity_tab: targetMode === 'geez' ? 'interlinear' : (targetMode === 'alphabet' ? 'alphabet' : (state.activeTab || 'jeopardy')),
                    action: 'open_subview'
                });
            }
            if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
                window.scrollTo(0, 0);
            }
        }
    }

    function openLearnFromUrlRoute(preferredSubTab) {
        dismissSplashForDirectRoute();
        const effectiveSubTab = preferredSubTab || getLearnTabFromUrl();

        if (effectiveSubTab === 'home') {
            openHomeHub();
            return;
        }
        if (effectiveSubTab === 'interlinear' || effectiveSubTab === 'geez') {
            openLearnSubView('geez');
            return;
        }
        if (effectiveSubTab === 'alphabet' || effectiveSubTab === 'fidel') {
            openLearnSubView('alphabet');
            return;
        }

        loadLearningSettings();
        const validGameTabs = ['jeopardy', 'blitz', 'prophecies', 'matcher'];
        state.viewMode = 'games';
        state.activeTab = (effectiveSubTab && validGameTabs.includes(effectiveSubTab)) ? effectiveSubTab : 'jeopardy';
        if ((state.activeTab === 'jeopardy' || state.activeTab === 'prophecies') && state.selectedClassId === 'st_kirkos') {
            state.selectedClassId = 'st_michael';
        }
        saveLearningSettings();
        state.jeopardyBoard = [];
        toggleLearningMode(true, { keepViewMode: true });
    }

    function toggleLearningMode(forceState, options = {}) {
        loadLearningSettings();
        const container = ensureLearningDOM();
        if (!container) return;

        const nextActive = typeof forceState === 'boolean' ? forceState : !state.isActive;
        state.isActive = nextActive;
        hideHomeHubFloatingTooltip();

        if (state.isActive) {
            if (!options.keepViewMode) {
                state.viewMode = 'home';
            }
            if (typeof window !== 'undefined' && window.__mountOfMercy && typeof window.__mountOfMercy.dismissPresetToast === 'function') {
                window.__mountOfMercy.dismissPresetToast();
            }
            if (typeof window.toggleTargumaMode === 'function') {
                window.toggleTargumaMode(false);
            }
            if (typeof collapseSidebar === 'function') {
                collapseSidebar();
            }
            syncLearnUrlState(true);
        } else {
            syncLearnUrlState(false);
        }

        const prayerDisplayEl = document.getElementById('prayer-display');
        const headerBtn = document.getElementById('learning-mode-toggle-header');

        document.body.classList.toggle('learning-mode-active', state.isActive);
        container.classList.toggle('hidden', !state.isActive);

        if (prayerDisplayEl) {
            const targumaActive = document.body.classList.contains('targuma-mode-active');
            prayerDisplayEl.classList.toggle('hidden', state.isActive || targumaActive);
        }

        if (headerBtn) {
            headerBtn.classList.toggle('learning-header-active', state.isActive);
        }

        document.querySelectorAll('.primary-nav-tab, .header-nav-tab, .bottom-nav-item').forEach(btn => {
            const navTarget = btn.getAttribute('data-nav-tab');
            if (!navTarget) return;
            if (state.isActive) {
                const isLearn = navTarget === 'learn';
                btn.classList.toggle('active', isLearn);
                btn.setAttribute('aria-selected', isLearn ? 'true' : 'false');
            } else if (!document.body.classList.contains('targuma-mode-active')) {
                const fallbackTab = (typeof activePrimaryTab !== 'undefined' && (activePrimaryTab === 'pray' || activePrimaryTab === 'liturgy')) ? activePrimaryTab : 'pray';
                const isFallback = navTarget === fallbackTab;
                btn.classList.toggle('active', isFallback);
                btn.setAttribute('aria-selected', isFallback ? 'true' : 'false');
            }
        });
        const floatingEl = document.getElementById('prayer-floating-controls');
        if (floatingEl) {
            floatingEl.style.display = (state.isActive || document.body.classList.contains('targuma-mode-active')) ? 'none' : 'flex';
        }

        if (state.isActive) {
            if (!state.matcherCards || !state.matcherCards.left || state.matcherCards.left.length === 0) {
                initMatcherRound();
            }
            if (!state.scrambleItems || state.scrambleItems.length === 0) {
                initScrambleRound();
            }
            if (!state.jeopardyBoard || state.jeopardyBoard.length === 0) {
                buildProceduralJeopardyBoard();
            }
            if (!state.blitzQueue || state.blitzQueue.length === 0) {
                initBlitzQueue();
            }
            if (!state.prophecyQueue || state.prophecyQueue.length === 0) {
                initProphecyQueue();
            }
            renderLearningView();
            const mascotImg = container.querySelector('.learning-plushy-icon');
            if (mascotImg) {
                mascotImg.classList.add('plushy-squish-anim');
            }
            if (window.momAnalytics) {
                window.momAnalytics.trackEvent('learn_activity_used', {
                    class_tier: state.selectedClassId,
                    activity_tab: state.viewMode === 'home' ? 'home' : (state.viewMode === 'geez' ? 'interlinear' : (state.viewMode === 'alphabet' ? 'alphabet' : (state.activeTab || 'jeopardy'))),
                    action: 'open'
                });
            }
            window.scrollTo(0, 0);
        }

        if (typeof window !== 'undefined' && typeof window.syncStateToUrl === 'function') {
            window.syncStateToUrl();
        }
    }

    function initLearningFeature() {
        loadLearningSettings();
        const headerBtn = document.getElementById('learning-mode-toggle-header');
        if (headerBtn && !headerBtn.dataset.learningBound && !headerBtn.classList.contains('primary-nav-tab') && !headerBtn.classList.contains('header-nav-tab')) {
            headerBtn.dataset.learningBound = 'true';
            headerBtn.addEventListener('click', () => {
                openHomeHub();
            });
        }
        if (typeof window !== 'undefined' && !window._momLearnRouteListenersBound) {
            window._momLearnRouteListenersBound = true;
            const handleRouteChange = () => {
                if (isHomeUrlRoute()) {
                    openHomeHub();
                } else if (isLearnUrlRoute()) {
                    openLearnFromUrlRoute(getLearnTabFromUrl());
                }
            };
            window.addEventListener('popstate', handleRouteChange);
            window.addEventListener('hashchange', handleRouteChange);
        }
        // Classroom keyboard arrow-stick pointer navigation when Alphabet view is open
        if (typeof document !== 'undefined' && !document._momFidelKeyBound) {
            document._momFidelKeyBound = true;
            document.addEventListener('keydown', (e) => {
                if (!state.isActive || state.viewMode !== 'alphabet') return;
                const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
                if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
                const lex = getLexicon();
                if (!lex) return;
                if (state.alphabetMode === 'hahu' || (state.alphabetMode === 'abugida' && !state.alphabetAbugidaShuffled)) {
                    const totalRows = state.alphabetMode === 'abugida'
                        ? ((lex.FIDEL_ABUGIDA_ROWS && lex.FIDEL_ABUGIDA_ROWS.consonantRows) ? lex.FIDEL_ABUGIDA_ROWS.consonantRows.length : 26)
                        : (getActiveFidelRows(lex).length || 26);
                    if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        const total = totalRows * 7;
                        const flat = ((state.alphabetRowIdx * 7 + state.alphabetColIdx) + 1) % total;
                        state.alphabetRowIdx = Math.floor(flat / 7);
                        state.alphabetColIdx = flat % 7;
                        renderLearningView();
                    } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const total = totalRows * 7;
                        const flat = ((state.alphabetRowIdx * 7 + state.alphabetColIdx) - 1 + total) % total;
                        state.alphabetRowIdx = Math.floor(flat / 7);
                        state.alphabetColIdx = flat % 7;
                        renderLearningView();
                    } else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        state.alphabetRowIdx = (state.alphabetRowIdx + 1) % totalRows;
                        renderLearningView();
                    } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        state.alphabetRowIdx = (state.alphabetRowIdx - 1 + totalRows) % totalRows;
                        renderLearningView();
                    }
                }
            });
        }
        if (isHomeUrlRoute()) {
            openHomeHub();
        } else if (isLearnUrlRoute()) {
            openLearnFromUrlRoute(getLearnTabFromUrl());
        }
    }

    function renderHomeHubIfActive() {
        if (state.isActive && state.viewMode === 'home') {
            renderLearningView();
        }
    }

    const LearningServiceAPI = {
        HOME_HUB_SECTIONS,
        LEARN_SCHOOL_SUBSECTIONS,
        DEFAULT_FIVE_SCHOOL_CATEGORIES,
        get isLearningMode() { return state.isActive; },
        exitLearningMode: () => toggleLearningMode(false),
        toggleLearningMode,
        openHomeHub,
        openLearnSubView,
        setLearnSectionExpanded,
        toggleLearnSection,
        openChurchSchoolsInfoModal,
        closeChurchSchoolsInfoModal,
        openHomeSectionInfoModal,
        openQeneGuideModal,
        closeQeneGuideModal,
        renderHomeHubIfActive,
        isHomeUrlRoute,
        isLearnUrlRoute,
        getLearnTabFromUrl,
        getCanonicalLearnPath,
        openLearnFromUrlRoute,
        syncLearnUrlState,
        initLearningFeature,
        buildProceduralJeopardyBoard,
        generateSelectedReadingsClues,
        initMatcherRound,
        initScrambleRound,
        detectActiveProphecySeason,
        initProphecyQueue,
        setProphecySeason,
        getState: () => state
    };

    if (typeof window !== 'undefined') {
        window.toggleLearningMode = toggleLearningMode;
        window.initLearningFeature = initLearningFeature;
        window.learningService = LearningServiceAPI;
        window.MountOfMercyLearning = LearningServiceAPI;
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = LearningServiceAPI;
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initLearningFeature);
        } else {
            initLearningFeature();
        }
    }
})();
