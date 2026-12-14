// ============================================================================
// GE'EZ LEXICON, INTERLINEAR ANNOTATIONS & SUNDAY SCHOOL CURRICULUM DATA
// ============================================================================
// Provides:
// 1. Sunday School Class / Age Tiers:
//    - Hitsanat (ሕፃናት • Under 7)
//    - St. Arsema's Class (ቅድስት አርሴማ • Ages 7–9)
//    - St. John's Class (ቅዱስ ዮሐንስ • Ages 10–12)
// 2. BibleHub-style Ge'ez Interlinear Stanzas with morphological prefix/root/suffix
//    breakdowns, Amharic/Tigrinya cognates, and live corpus concordance support.
// 3. Liturgical Phrase Matcher level packs, Qidase Scramble sequencing packs,
//    and Jeopardy category & clue banks.
// ============================================================================

(function () {
    'use strict';

    const SUNDAY_SCHOOL_CLASSES = [
        {
            id: 'st_kirkos',
            name: "St. Kirkos' Kids",
            ageRange: 'Under 7',
            patronSaint: 'St. Kirkos (Cyriacus)',
            boardSize: 3,
            matcherPairs: 4,
            allowedTabs: ['blitz', 'matcher'],
            description: 'Foundational Ge\'ez words, sacred icons, and joyful liturgical responses for young children.'
        },
        {
            id: 'st_arsema',
            name: "St. Arsema's Kids",
            ageRange: 'Ages 7–9',
            patronSaint: 'St. Arsema the Martyr',
            boardSize: 4,
            matcherPairs: 6,
            allowedTabs: ['blitz', 'jeopardy', 'prophecies', 'matcher'],
            description: 'Core congregation responses, Divine Liturgy milestones, prophecies, and daily prayer vocabulary.'
        },
        {
            id: 'st_john',
            name: "St. John's Kids",
            ageRange: 'Ages 10–12',
            patronSaint: 'St. John the Evangelist',
            boardSize: 5,
            matcherPairs: 8,
            allowedTabs: ['blitz', 'jeopardy', 'prophecies', 'matcher'],
            description: 'Liturgical responses, Jeopardy, Messianic Prophecies, and vocabulary matching.'
        },
        {
            id: 'st_michael',
            name: "St. Michael's Kids",
            ageRange: 'Ages 13+',
            patronSaint: 'St. Michael the Archangel',
            boardSize: 5,
            matcherPairs: 8,
            allowedTabs: ['blitz', 'jeopardy', 'prophecies', 'matcher', 'interlinear'],
            description: 'Full access to Trivia, Jeopardy, Prophecies, Matchy, plus the word-by-word Ge\'ez Reader and concordance.'
        }
    ];

    // Ge'ez Morphological Prefixes & Suffixes for automatic word decomposition
    const GEEZ_PREFIX_RULES = [
        { prefix: 'ወበ', phonetic: 'webe-', meaning: 'and in / and by', grammar: 'Conj ወ + Prep በ' },
        { prefix: 'ወለ', phonetic: 'wele-', meaning: 'and to / and for', grammar: 'Conj ወ + Prep ለ' },
        { prefix: 'ወእም', phonetic: 'we\'im-', meaning: 'and from', grammar: 'Conj ወ + Prep እም' },
        { prefix: 'በእንተ', phonetic: 'be\'inte-', meaning: 'for the sake of / concerning', grammar: 'Compound Preposition' },
        { prefix: 'እስመ', phonetic: '\'isme-', meaning: 'for / because', grammar: 'Causal Conjunction' },
        { prefix: 'እምነ', phonetic: '\'imne-', meaning: 'from', grammar: 'Preposition' },
        { prefix: 'እም', phonetic: '\'im-', meaning: 'from / out of', grammar: 'Preposition' },
        { prefix: 'ዲበ', phonetic: 'dībe-', meaning: 'upon / over', grammar: 'Preposition' },
        { prefix: 'ምስለ', phonetic: 'msle-', meaning: 'with', grammar: 'Preposition' },
        { prefix: 'ቅድመ', phonetic: 'ḳdme-', meaning: 'before / in front of', grammar: 'Preposition' },
        { prefix: 'ኀበ', phonetic: 'habe-', meaning: 'unto / toward', grammar: 'Preposition' },
        { prefix: 'ከመ', phonetic: 'keme-', meaning: 'like / as / so that', grammar: 'Preposition / Conj' },
        { prefix: 'ዘበ', phonetic: 'zebe-', meaning: 'who is in', grammar: 'Rel ዘ + Prep በ' },
        { prefix: 'ወ', phonetic: 'we-', meaning: 'and', grammar: 'Conjunction' },
        { prefix: 'በ', phonetic: 'be-', meaning: 'in / by / with', grammar: 'Preposition' },
        { prefix: 'ለ', phonetic: 'le-', meaning: 'to / for', grammar: 'Preposition' },
        { prefix: 'ዘ', phonetic: 'ze-', meaning: 'who / which / of', grammar: 'Relative / Genitive Particle' }
    ];

    const GEEZ_SUFFIX_RULES = [
        { suffix: 'ክሙ', phonetic: '-kmu', meaning: 'your (plural)', grammar: '2nd Pers. Masc. Pl. Suffix' },
        { suffix: 'ሆሙ', phonetic: '-homu', meaning: 'their', grammar: '3rd Pers. Masc. Pl. Suffix' },
        { suffix: 'ነ', phonetic: '-ne', meaning: 'our / us', grammar: '1st Pers. Pl. Suffix' },
        { suffix: 'ከ', phonetic: '-ke', meaning: 'your (masc. sg.)', grammar: '2nd Pers. Masc. Sg. Suffix' },
        { suffix: 'ኪ', phonetic: '-kī', meaning: 'your (fem. sg.)', grammar: '2nd Pers. Fem. Sg. Suffix' },
        { suffix: 'የ', phonetic: '-ye', meaning: 'my', grammar: '1st Pers. Sg. Suffix' },
        { suffix: 'ሁ', phonetic: '-hu', meaning: 'his / its', grammar: '3rd Pers. Masc. Sg. Suffix' },
        { suffix: 'ሃ', phonetic: '-ha', meaning: 'her / its', grammar: '3rd Pers. Fem. Sg. Suffix' }
    ];

    // Core Ge'ez Root & Word Dictionary (used by Interlinear Explorer, Concordance & Games)
    const GEEZ_WORD_DICTIONARY = {
        'በስመ': {
            geez: 'በስመ',
            phonetic: 'besme',
            meaning: 'In the name of',
            root: 'ስም (sm)',
            pos: 'Prep + Noun (Construct)',
            breakdown: 'በ (in) + ስመ (name of)',
            cognates: 'Amharic: ስም (səm) • Tigrinya: ስም (səm) • Hebrew: שֵׁם (shem)',
            note: 'In Ge\'ez, the vowel -e at the end of ስመ puts the noun into the "construct state" ("name of...").'
        },
        'አብ': {
            geez: 'አብ',
            phonetic: '\'ab',
            meaning: 'the Father',
            root: 'አብ (\'ab)',
            pos: 'Noun (Masc. Sg.)',
            breakdown: 'አብ (Father)',
            cognates: 'Amharic: አባት (abbat) • Tigrinya: ኣቦ (abbo) • Aramaic: אַבָּא (Abba)',
            note: 'Designates God the Father, the unbegotten source of the Holy Trinity.'
        },
        'ወወልድ': {
            geez: 'ወወልድ',
            phonetic: 'weweld',
            meaning: 'and the Son',
            root: 'ወለደ (welede - to beget)',
            pos: 'Conj + Noun',
            breakdown: 'ወ (and) + ወልድ (Son)',
            cognates: 'Amharic: ወንድ / ልጅ • Tigrinya: ወዲ (wedi)',
            note: 'From the triliteral root ወ-ለ-ደ ("to beget / give birth"); refers to God the Son, eternally begotten of the Father.'
        },
        'ወመንፈስ': {
            geez: 'ወመንፈስ',
            phonetic: 'wemenfes',
            meaning: 'and the Spirit',
            root: 'ነፍሰ (nefse - to breathe)',
            pos: 'Conj + Noun',
            breakdown: 'ወ (and) + መንፈስ (Spirit / Breath)',
            cognates: 'Amharic: መንፈስ (menfes) • Tigrinya: መንፈስ (menfes)',
            note: 'Formed with the instrumental/nominal prefix መ- on the root ነ-ፍ-ሰ (breath/soul/wind).'
        },
        'ቅዱስ': {
            geez: 'ቅዱስ',
            phonetic: 'ḳdus',
            meaning: 'Holy',
            root: 'ቀደሰ (ḳedese - to sanctify)',
            pos: 'Adjective / Title',
            breakdown: 'ቅዱስ (Holy / Set apart)',
            cognates: 'Amharic: ቅዱስ (qəddus) • Tigrinya: ቅዱስ (qəddus) • Hebrew: קָדוֹשׁ (qadosh)',
            note: 'Chanted three times in the Trisagion and Keddase to honor the three Persons of the Holy Trinity.'
        },
        'አሐዱ': {
            geez: 'አሐዱ',
            phonetic: '\'aḥadu',
            meaning: 'One',
            root: 'አሐደ (\'aḥade - to unite)',
            pos: 'Numeral / Adjective',
            breakdown: 'አሐዱ (One / United)',
            cognates: 'Amharic: አንድ (and) • Tigrinya: ሓደ (ḥade) • Hebrew: אֶחָד (echad)',
            note: 'Confesses the unity of essence (Tewahedo / ህልውና) of the Father, Son, and Holy Spirit.'
        },
        'አምላክ': {
            geez: 'አምላክ',
            phonetic: '\'amlak',
            meaning: 'God / Sovereign Lord',
            root: 'መለከ (meleke - to rule/reign)',
            pos: 'Noun',
            breakdown: 'አምላክ (God / Ruler)',
            cognates: 'Amharic: አምላክ (amlak) • Tigrinya: ኣምላኽ (amlakh)',
            note: 'Proclaims that although the Persons are three, Their divine rule and Godhead is One.'
        },
        'አሜን': {
            geez: 'አሜን',
            phonetic: '\'amén',
            meaning: 'Amen / Truly / So be it',
            root: 'አምነ (\'amne - to believe/be true)',
            pos: 'Liturgical Seal',
            breakdown: 'አሜን (Verily / Let it be so)',
            cognates: 'Amharic: አሜን • Hebrew: אָמֵן (amen)',
            note: 'The congregation\'s seal of faith affirming every prayer offered in the Church.'
        },
        'አአትብ': {
            geez: 'አአትብ',
            phonetic: 'a\'atb',
            meaning: 'I seal / I sign with the Cross',
            root: 'ዐተበ (\'atebe - to sign with the Cross)',
            pos: 'Verb (1st Pers. Sg. Imperfect)',
            breakdown: 'አ- (I) + አትብ (seal with the Cross)',
            cognates: 'Amharic: አማትባለሁ (amatballehu) • Tigrinya: የማዕትብ (yema\'təb)',
            note: 'Spoken while tracing the Sign of the Cross from forehead to chest, and from left shoulder to right shoulder.'
        },
        'ገጽየ': {
            geez: 'ገጽየ',
            phonetic: 'getsye',
            meaning: 'my face',
            root: 'ገጽ (gets - face/countenance)',
            pos: 'Noun + Possessive Suffix',
            breakdown: 'ገጽ (face) + -የ (my)',
            cognates: 'Amharic: ገጽ (gäts - page/face) • Tigrinya: ገጽ (gäts - face)',
            note: 'In Ge\'ez, adding -የ (-ye) to any noun means "my" (e.g., አምላኪየ = my God, ገጽየ = my face).'
        },
        'ወኵለንታየ': {
            geez: 'ወኵለንታየ',
            phonetic: 'wekwlentaye',
            meaning: 'and my whole body / all of myself',
            root: 'ኵሉ (kwlu - all/whole)',
            pos: 'Conj + Noun + Suffix',
            breakdown: 'ወ (and) + ኵለንታ (entirety/whole self) + -የ (my)',
            cognates: 'Amharic: ሁለንተናዬ (hulentenaye) • Tigrinya: ኩለንትናይ',
            note: 'Shows that Orthodox worship sanctifies both soul and physical body.'
        },
        'በትእምርተ': {
            geez: 'በትእምርተ',
            phonetic: 'bet\'imrte',
            meaning: 'with the sign of',
            root: 'አመረ (\'amere - to show/signify)',
            pos: 'Prep + Noun (Construct)',
            breakdown: 'በ (with/by) + ትእምርተ (the sign/symbol of)',
            cognates: 'Amharic: ትእምርት (tə\'əmrət - sign/miracle) • ተአምር (miracle)',
            note: 'Shares the same root as ተአምር (Te\'amr — Miracle), because the Cross is the supreme sign of Christ\'s victory.'
        },
        'መስቀል': {
            geez: 'መስቀል',
            phonetic: 'mesḳel',
            meaning: 'the Cross',
            root: 'ሰቀለ (seḳele - to crucify / hang up)',
            pos: 'Noun',
            breakdown: 'መ- (instrument/place) + ስቀል (crucifixion)',
            cognates: 'Amharic: መስቀል (mesqel) • Tigrinya: መስቀል (mesqel)',
            note: 'The wood of peace and weapon of victory over Satan.'
        },
        'ነአኵተከ': {
            geez: 'ነአኵተከ',
            phonetic: 'ne\'akwteke',
            meaning: 'We thank You',
            root: 'አኰተ (\'akwete - to give thanks)',
            pos: 'Verb (1st Pl.) + Obj Suffix',
            breakdown: 'ነ- (we) + አኵት (thank) + -ከ (You)',
            cognates: 'Related to አኰቴተ ቍርባን (Akotetä Qurban — Eucharist / Thanksgiving)',
            note: 'Opening word of the Daily Prayer of Thanksgiving offered at every liturgical service.'
        },
        'እግዚኦ': {
            geez: 'እግዚኦ',
            phonetic: '\'igzī\'o',
            meaning: 'O Lord',
            root: 'እግዚእ (\'igzī\' - Lord/Master)',
            pos: 'Noun (Vocative)',
            breakdown: 'እግዚእ (Lord) + -ኦ (O! vocative ending)',
            cognates: 'Amharic: እግዚኦ (əgzi\'o) • Tigrinya: እግዚኦ',
            note: 'In Ge\'ez, the suffix -ኦ (-o) is the vocative of direct prayerful address ("O Lord!").'
        },
        'ወንሴብሐከ': {
            geez: 'ወንሴብሐከ',
            phonetic: 'wensébḥake',
            meaning: 'and we glorify You',
            root: 'ሰብሐ (sebḥa - to praise/glorify)',
            pos: 'Conj + Verb + Obj Suffix',
            breakdown: 'ወ (and) + ንሴብሕ (we glorify) + -ከ (You)',
            cognates: 'Noun form: ስብሐት (Səbḥat — Glory) • Amharic: ምስጋና',
            note: 'From the root ሰ-ብ-ሐ, which gives us "ስብሐት ለአብ..." (Glory to the Father...).'
        },
        'ንባርከከ': {
            geez: 'ንባርከከ',
            phonetic: 'nbarkeke',
            meaning: 'We bless You',
            root: 'ባረከ (bareke - to bless)',
            pos: 'Verb (1st Pl.) + Obj Suffix',
            breakdown: 'ን- (we) + ባርክ (bless) + -ከ (You)',
            cognates: 'Amharic: ባረከ (bareke) / በረከት (bereket - blessing) • Hebrew: בָּרַךְ (barakh)',
            note: 'Used both when the faithful bless God\'s name and when the priest blesses the people (ቡራኬ).'
        },
        'ወንትአመነከ': {
            geez: 'ወንትአመነከ',
            phonetic: 'went\'ameneke',
            meaning: 'and we trust in You',
            root: 'አምነ (\'amne - to believe/trust)',
            pos: 'Conj + Verb + Obj Suffix',
            breakdown: 'ወ (and) + ንትአመን (we trust/confide) + -ከ (in You)',
            cognates: 'Amharic: እንታመንብሃለን • Noun: እምነት (faith)',
            note: 'Shares the same root as አሜን (Amen) and ሃይማኖት (Haymanot - Faith).'
        },
        'ንስእለከ': {
            geez: 'ንስእለከ',
            phonetic: 'ns\'ileke',
            meaning: 'We ask / beseech You',
            root: 'ሰአለ (se\'ale - to ask/pray)',
            pos: 'Verb (1st Pl.) + Obj Suffix',
            breakdown: 'ን- (we) + ስእል (ask/entreat) + -ከ (You)',
            cognates: 'Noun: ስእለት (sə\'let - vow/petition)',
            note: 'Expresses humble petition before God.'
        },
        'ወናስተበቍአከ': {
            geez: 'ወናስተበቍአከ',
            phonetic: 'wenastebeḳw\'ake',
            meaning: 'and we beg / supplicate You',
            root: 'በቍዐ (beḳw\'a - to avail/implore)',
            pos: 'Conj + Causative-Reflexive Verb + Suffix',
            breakdown: 'ወ (and) + ናስተበቍዕ (we earnestly implore) + -ከ (You)',
            cognates: 'Used throughout the Litanies (ተስፋ / ምሕላ) of the Qidase.',
            note: 'One of the most frequent liturgical verbs of earnest supplication in the Anaphora.'
        },
        'አቡነ': {
            geez: 'አቡነ',
            phonetic: '\'abune',
            meaning: 'Our Father',
            root: 'አብ (\'ab - Father)',
            pos: 'Noun + 1st Pl. Suffix',
            breakdown: 'አቡ- (Father) + -ነ (our)',
            cognates: 'Amharic: አባታችን (abbatachin) • Tigrinya: ኣቦና (abbona)',
            note: 'First word of the Lord\'s Prayer taught by Jesus Christ in Matthew 6:9, and title of bishops/monks.'
        },
        'ዘበሰማያት': {
            geez: 'ዘበሰማያት',
            phonetic: 'zebesemayat',
            meaning: 'Who art in the heavens',
            root: 'ሰማይ (semay - heaven)',
            pos: 'Rel + Prep + Noun (Plural)',
            breakdown: 'ዘ (Who) + በ (in) + ሰማያት (heavens, pl.)',
            cognates: 'Amharic: በሰማያት የምትኖር • Tigrinya: ኣብ ሰማያት እትነብር',
            note: 'Notice how Ge\'ez combines three English words ("Who [is] in heavens") into one rhythmic word!'
        },
        'ይትቀደስ': {
            geez: 'ይትቀደስ',
            phonetic: 'ytḳedes',
            meaning: 'hallowed be / may it be sanctified',
            root: 'ቀደሰ (ḳedese - to be holy)',
            pos: 'Verb (Jussive Passive)',
            breakdown: 'ይት- (let it be) + ቀደስ (sanctified)',
            cognates: 'Amharic: ይቀደስ (yəqqäddäs) • Tigrinya: ይቀደስ',
            note: 'Jussive form praying that God\'s holy name be glorified in our lives.'
        },
        'ስምከ': {
            geez: 'ስምከ',
            phonetic: 'smke',
            meaning: 'Your name',
            root: 'ስም (sm - name)',
            pos: 'Noun + 2nd Masc. Sg. Suffix',
            breakdown: 'ስም (name) + -ከ (Your)',
            cognates: 'Amharic: ስምህ (səməh) • Tigrinya: ስምካ (səmka)',
            note: 'Compare በስመ (in the name of), ስምየ (my name), and ስምከ (Your name).'
        },
        'ትምጻእ': {
            geez: 'ትምጻእ',
            phonetic: 'tmtsa\'i',
            meaning: 'may it come',
            root: 'መጽአ (mets\'a - to come)',
            pos: 'Verb (3rd Fem. Sg. Jussive)',
            breakdown: 'ት- (let her/it) + ምጻእ (come)',
            cognates: 'Amharic: ትምጣ (təmṭa) • Tigrinya: ትምጻእ (təmṣa\')',
            note: 'Feminine verb agreeing with መንግሥትከ (Your Kingdom).'
        },
        'መንግሥትከ': {
            geez: 'መንግሥትከ',
            phonetic: 'mengstke',
            meaning: 'Your Kingdom',
            root: 'ነግሠ (negse - to reign as king)',
            pos: 'Noun + 2nd Masc. Sg. Suffix',
            breakdown: 'መንግሥት (Kingdom) + -ከ (Your)',
            cognates: 'Amharic: መንግሥትህ (mengəstəh) • Related to ንጉሥ (Nəgus - King)',
            note: 'Derived from ነግሠ (to reign); prays for Christ\'s reign in our hearts and the world to come.'
        },
        'ወይኩን': {
            geez: 'ወይኩን',
            phonetic: 'weykun',
            meaning: 'and may it be done',
            root: 'ኮነ (kone - to be/become)',
            pos: 'Conj + Verb (Jussive)',
            breakdown: 'ወ (and) + ይኩን (let it be)',
            cognates: 'Amharic: ይሁን (yəhun) • Tigrinya: ይኹን (yəkhun)',
            note: 'From ኮነ (to be/become); echoed by theVirgin Mary at the Annunciation ("ይኩነኒ በከመ ትቤለኒ").'
        },
        'ፈቃድከ': {
            geez: 'ፈቃድከ',
            phonetic: 'feḳadke',
            meaning: 'Your will',
            root: 'ፈቀደ (feḳede - to will/desire)',
            pos: 'Noun + 2nd Masc. Sg. Suffix',
            breakdown: 'ፈቃድ (will/desire) + -ከ (Your)',
            cognates: 'Amharic: ፈቃድህ (fäqadəh) • Tigrinya: ፍቓድካ (fəqadka)',
            note: 'Aligns our human will with the loving will of the Father.'
        },
        'በከመ': {
            geez: 'በከመ',
            phonetic: 'bekeme',
            meaning: 'as / just as',
            root: 'ከመ (keme - like/as)',
            pos: 'Compound Preposition',
            breakdown: 'በ (in) + ከመ (the manner of / as)',
            cognates: 'Amharic: እንደ (ənde) • Tigrinya: ከምቲ (kemti)',
            note: 'Links heaven and earth in the Lord\'s Prayer.'
        },
        'በሰማይ': {
            geez: 'በሰማይ',
            phonetic: 'besemay',
            meaning: 'in heaven',
            root: 'ሰማይ (semay - heaven)',
            pos: 'Prep + Noun',
            breakdown: 'በ (in) + ሰማይ (heaven)',
            cognates: 'Amharic: በሰማይ (bäsemay) • Tigrinya: ኣብ ሰማይ',
            note: 'Where the angels unceasingly fulfill God\'s will.'
        },
        'ከማሁ': {
            geez: 'ከማሁ',
            phonetic: 'kemahu',
            meaning: 'so also / likewise',
            root: 'ከመ (keme - like)',
            pos: 'Adverb',
            breakdown: 'ከመ (like) + -ሁ (it/so)',
            cognates: 'Amharic: እንዲሁም (əndihum) • Tigrinya: ከምኡ\'ውን',
            note: 'Also chanted by the Deacon before the Misbak: "ሕዝብ ከማሁ" (The people repeat likewise).'
        },
        'በምድር': {
            geez: 'በምድር',
            phonetic: 'bemdr',
            meaning: 'on earth',
            root: 'ምድር (mdr - earth/land)',
            pos: 'Prep + Noun',
            breakdown: 'በ (on/in) + ምድር (earth)',
            cognates: 'Amharic: በምድር (bämədər) • Tigrinya: ኣብ ምድሪ',
            note: 'Pairs with ሰማይ (heaven) to encompass all creation ("ሰማይ ወምድር").'
        },
        'እግዚአብሔር': {
            geez: 'እግዚአብሔር',
            phonetic: '\'igzī\'abḥér',
            meaning: 'God / Lord of the Universe',
            root: 'እግዚእ (Lord) + ብሔር (world/land)',
            pos: 'Compound Divine Name',
            breakdown: 'እግዚአ (Lord of) + ብሔር (the universe/creation)',
            cognates: 'Amharic: እግዚአብሔር • Tigrinya: እግዚኣብሔር',
            note: 'Literally "Master/Lord of the Universe"—a uniquely rich Ethiopic theological name for God.'
        },
        'ኃያል': {
            geez: 'ኃያል',
            phonetic: 'hayal',
            meaning: 'Mighty',
            root: 'ኀይለ (hayle - to be strong)',
            pos: 'Adjective',
            breakdown: 'ኃያል (Mighty / All-Powerful)',
            cognates: 'Amharic: ኃያል (hayyal) / ኃይል (power) • Tigrinya: ኃያል',
            note: 'Second title in the Trisagion ("ቅዱስ እግዚአብሔር ቅዱስ ኃያል — Holy God, Holy Mighty").'
        },
        'ሕያው': {
            geez: 'ሕያው',
            phonetic: 'ḥyaw',
            meaning: 'Living / Immortal',
            root: 'ሐይወ (ḥaywe - to live)',
            pos: 'Adjective',
            breakdown: 'ሕያው (Ever-Living)',
            cognates: 'Amharic: ሕያው (ḥəyyaw) / ሕይወት (life) • Hebrew: חַי (chai)',
            note: 'Third title in the Trisagion ("ቅዱስ ሕያው ዘኢይመውት — Holy Living, Immortal").'
        },
        'ዘኢይመውት': {
            geez: 'ዘኢይመውት',
            phonetic: 'ze\'īymewt',
            meaning: 'Who does not die / Immortal',
            root: 'ሞተ (mote - to die)',
            pos: 'Rel + Neg + Verb',
            breakdown: 'ዘ (Who) + ኢ- (not) + ይመውት (dies)',
            cognates: 'Amharic: የማይሞት (yemaymot) • Tigrinya: ዘይመውት',
            note: 'In Ge\'ez, the prefix ኢ- (\'ī-) negates any verb ("ኢይመውት" = He does not die).'
        },
        'ተሣሃለነ': {
            geez: 'ተሣሃለነ',
            phonetic: 'tesahalene',
            meaning: 'have mercy upon us',
            root: 'ሣህል (sahl - mercy/clemency)',
            pos: 'Verb (Imperative) + 1st Pl. Suffix',
            breakdown: 'ተሣሃል (have mercy) + -ነ (upon us)',
            cognates: 'Amharic: ይቅር በለን (yəqər bälen)',
            note: 'Chanted by the congregation in the Trisagion and throughout the Divine Liturgy ("እግዚኦ ተሣሃለነ").'
        },
        'ተንሥኡ': {
            geez: 'ተንሥኡ',
            phonetic: 'tens\'u',
            meaning: 'Stand up / Rise',
            root: 'ተንሥአ (tens\'a - to rise/resurrect)',
            pos: 'Verb (2nd Masc. Pl. Imperative)',
            breakdown: 'ተንሥኡ (Stand up, you pl.!)',
            cognates: 'Amharic: ተነሡ (tänäsu) • Noun: ትንሣኤ (Tənsa\'é - Resurrection)',
            note: 'Deacon\'s command ("ተንሥኡ ለጸሎት" — Stand up for prayer), sharing the root of ትንሣኤ (Resurrection)!'
        },
        'ለጸሎት': {
            geez: 'ለጸሎት',
            phonetic: 'letselot',
            meaning: 'for prayer',
            root: 'ጸለየ (tseleye - to pray)',
            pos: 'Prep + Noun',
            breakdown: 'ለ (for/to) + ጸሎት (prayer)',
            cognates: 'Amharic: ለጸሎት (läṣälot) • Tigrinya: ንጸሎት',
            note: 'Calls the faithful to attentive posture in body and spirit.'
        },
        'ሰላም': {
            geez: 'ሰላም',
            phonetic: 'selam',
            meaning: 'Peace',
            root: 'ሰለመ (selme - to be at peace/whole)',
            pos: 'Noun',
            breakdown: 'ሰላም (Peace)',
            cognates: 'Amharic: ሰላም (sälam) • Hebrew: שָׁלוֹם (shalom) • Arabic: سلام (salām)',
            note: 'Whenever the Priest turns and blesses the people with the Cross, he proclaims "ሰላም ለኵልክሙ" (Peace be unto you all).'
        },
        'ለኵልክሙ': {
            geez: 'ለኵልክሙ',
            phonetic: 'lekwlkmu',
            meaning: 'be unto you all',
            root: 'ኵሉ (kwlu - all)',
            pos: 'Prep + Noun + 2nd Pl. Suffix',
            breakdown: 'ለ (unto) + ኵል- (all of) + -ክሙ (you, pl.)',
            cognates: 'Amharic: ለሁላችሁ (lähullachəhu) • Tigrinya: ንኹልኹም',
            note: 'The suffix -ክሙ (-kmu) always means "you (plural)".'
        },
        'ምስለ': {
            geez: 'ምስለ',
            phonetic: 'msle',
            meaning: 'And with',
            root: 'ምስለ (msle - with)',
            pos: 'Preposition',
            breakdown: 'ምስለ (with / together with)',
            cognates: 'Amharic: ከ... ጋር • Noun: ምሳሌ (likeness)',
            note: 'First word of the congregation\'s response to the priest: "ምስለ መንፈስከ" (And with your spirit).'
        },
        'መንፈስከ': {
            geez: 'መንፈስከ',
            phonetic: 'menfeske',
            meaning: 'your spirit',
            root: 'ነፍሰ (nefse - spirit/breath)',
            pos: 'Noun + 2nd Masc. Sg. Suffix',
            breakdown: 'መንፈስ (spirit) + -ከ (your)',
            cognates: 'Amharic: ከመንፈስህ ጋር • Tigrinya: ምስ መንፈስካ',
            note: 'Acknowledges the grace of the Holy Spirit dwelling in the ordained priest.'
        },
        'ስብሐት': {
            geez: 'ስብሐት',
            phonetic: 'sbḥat',
            meaning: 'Glory / Praise',
            root: 'ሰብሐ (sebḥa - to glorify)',
            pos: 'Noun',
            breakdown: 'ስብሐት (Glory)',
            cognates: 'Amharic: ምስጋና / ክብር • Related to ምስባክ (Misbak)',
            note: 'Chanted in the minor doxology: "ስብሐት ለአብ ወወልድ ወመንፈስ ቅዱስ" (Glory to the Father, Son, and Holy Spirit).'
        },
        'ማርያም': {
            geez: 'ማርያም',
            phonetic: 'maryam',
            meaning: 'Mary (Our Lady)',
            root: 'ማርያም (Maryam)',
            pos: 'Proper Noun',
            breakdown: 'ማርያም (Beloved / Exalted Lady)',
            cognates: 'Hebrew: מִרְיָם (Miryam) • Amharic/Tigrinya: ማርያም',
            note: 'Honored in the EOTC as ወላዲተ አምላክ (Weladite Amlak — Mother/Bearer of God, Theotokos).'
        },
        'ድንግል': {
            geez: 'ድንግል',
            phonetic: 'dngl',
            meaning: 'Virgin',
            root: 'ድንግል (dngl)',
            pos: 'Noun / Title',
            breakdown: 'ድንግል (Perpetual Virgin)',
            cognates: 'Amharic: ድንግል (dəngəl) • Tigrinya: ድንግል',
            note: 'St. Mary is confessed as ድንግል በክልኤ (Virgin in both body and mind/spirit).'
        },
        'ወላዲተ': {
            geez: 'ወላዲተ',
            phonetic: 'weladīte',
            meaning: 'Bearer / Mother of',
            root: 'ወለደ (welede - to give birth)',
            pos: 'Fem. Active Participle (Construct)',
            breakdown: 'ወላዲት (she who gave birth) + -ተ (construct: "Mother of...")',
            cognates: 'Amharic: ወላዲተ አምላክ (Mother of God) • Related to ወልድ (Son)',
            note: 'Direct Ge\'ez equivalent of the Council of Ephesus title Theotokos (ወላዲተ አምላክ — Bearer of God).'
        },
        'ካህን': {
            geez: 'ካህን',
            phonetic: 'kahn',
            meaning: 'Priest',
            root: 'ተከህነ (tekehne - to serve as priest)',
            pos: 'Noun',
            breakdown: 'ካህን (Liturgical Priest)',
            cognates: 'Amharic: ካህን • Hebrew: כֹּהֵן (kohen)',
            note: 'Indicates the celebrant priest in the rubrics of the Divine Liturgy.'
        },
        'ዲያቆን': {
            geez: 'ዲያቆን',
            phonetic: 'dīyaḳon',
            meaning: 'Deacon',
            root: 'Greek: διάκονος (diakonos)',
            pos: 'Noun (Loanword)',
            breakdown: 'ዲያቆን (Servant / Liturgical Herald)',
            cognates: 'Native Ge\'ez synonym: ላእክ (La\'ik - minister/messenger)',
            note: 'The deacon leads the assembly\'s prayers and bridges the altar (መቅደስ) and congregation (ሕዝብ).'
        },
        'ሕዝብ': {
            geez: 'ሕዝብ',
            phonetic: 'ḥzb',
            meaning: 'The People / Congregation',
            root: 'ሕዝብ (ḥzb)',
            pos: 'Collective Noun',
            breakdown: 'ሕዝብ (The Laity / Assembly)',
            cognates: 'Amharic: ሕዝብ (ḥəzb) • Tigrinya: ህዝቢ (həzbi)',
            note: 'In the EOTC liturgy, the congregation (ሕዝብ) is an active concelebrant chanting responses alongside the clergy.'
        }
    };

    // Curated Interlinear Passages (BibleHub-style word-by-word stacks)
    const INTERLINEAR_PASSAGES = [
        {
            id: 'trinitarian_invocation',
            title: 'Trinitarian Invocation | በስመ አብ',
            category: 'Daily Prayer & Liturgy Opening',
            geezFull: 'በስመ አብ ወወልድ ወመንፈስ ቅዱስ አሐዱ አምላክ አሜን',
            phoneticFull: 'besme \'ab weweld wemenfes ḳdus \'aḥadu \'amlak \'amén',
            englishFull: 'In the Name of the Father, and of the Son, and of the Holy Spirit, One God, Amen.',
            pedagogicalNote: 'This invocation opens every Orthodox prayer and liturgy. Notice how Ge\'ez attaches prepositions (በ- = "in") and conjunctions (ወ- = "and") directly to the front of words!',
            words: [
                { geez: 'በስመ', phonetic: 'be-sme', english: 'In the name of', grammar: 'Prep በ + Noun ስም' },
                { geez: 'አብ', phonetic: '\'ab', english: 'the Father', grammar: 'Noun (Masc. Sg.)' },
                { geez: 'ወወልድ', phonetic: 'we-weld', english: 'and the Son', grammar: 'Conj ወ + Noun ወልድ' },
                { geez: 'ወመንፈስ', phonetic: 'we-menfes', english: 'and the Spirit', grammar: 'Conj ወ + Noun መንፈስ' },
                { geez: 'ቅዱስ', phonetic: 'ḳdus', english: 'Holy', grammar: 'Adjective' },
                { geez: 'አሐዱ', phonetic: '\'aḥadu', english: 'One', grammar: 'Numeral' },
                { geez: 'አምላክ', phonetic: '\'amlak', english: 'God', grammar: 'Noun' },
                { geez: 'አሜን', phonetic: '\'amén', english: 'Amen', grammar: 'Affirmation' }
            ]
        },
        {
            id: 'sign_of_the_cross',
            title: 'Sign of the Cross | አአትብ ገጽየ',
            category: 'Daily Prayer',
            geezFull: 'አአትብ ገጽየ ወኵለንታየ በትእምርተ መስቀል',
            phoneticFull: 'a\'atb getsye wekwlentaye bet\'imrte mesḳel',
            englishFull: 'I seal my face and all of myself with the sign of the Cross.',
            pedagogicalNote: 'Notice the possessive suffix -የ (-ye = "my") at the end of ገጽየ (my face) and ወኵለንታየ (and all of myself).',
            words: [
                { geez: 'አአትብ', phonetic: 'a\'atb', english: 'I seal / sign', grammar: '1st Sg. Verb (ዐተበ)' },
                { geez: 'ገጽየ', phonetic: 'gets-ye', english: 'my face', grammar: 'Noun ገጽ + -የ (my)' },
                { geez: 'ወኵለንታየ', phonetic: 'we-kwlenta-ye', english: 'and my whole self', grammar: 'Conj ወ + Noun + -የ' },
                { geez: 'በትእምርተ', phonetic: 'be-t\'imrte', english: 'with the sign of', grammar: 'Prep በ + Construct Noun' },
                { geez: 'መስቀል', phonetic: 'mesḳel', english: 'the Cross', grammar: 'Noun (Root: ሰቀለ)' }
            ]
        },
        {
            id: 'thanksgiving_opening',
            title: 'Prayer of Thanksgiving | ነአኵተከ እግዚኦ',
            category: 'Daily Prayer & Kidan',
            geezFull: 'ነአኵተከ እግዚኦ ወንሴብሐከ ንባርከከ እግዚኦ ወንትአመነከ ንስእለከ እግዚኦ ወናስተበቍአከ',
            phoneticFull: 'ne\'akwteke \'igzī\'o wensébḥake nbarkeke \'igzī\'o went\'ameneke ns\'ileke \'igzī\'o wenastebeḳw\'ake',
            englishFull: 'We thank You, O Lord, and we glorify You; we bless You, O Lord, and we trust You; we ask You, O Lord, and we beg You.',
            pedagogicalNote: 'Every verb in this prayer begins with ነ-/ን- ("we") and ends with -ከ ("You"), creating a poetic rhythm of communal worship!',
            words: [
                { geez: 'ነአኵተከ', phonetic: 'ne-\'akwte-ke', english: 'We thank You', grammar: 'ነ- (we) + Verb + -ከ (You)' },
                { geez: 'እግዚኦ', phonetic: '\'igzī\'o', english: 'O Lord', grammar: 'Vocative Noun' },
                { geez: 'ወንሴብሐከ', phonetic: 'we-nsébḥa-ke', english: 'and we glorify You', grammar: 'ወ + ን- (we) + Verb + -ከ' },
                { geez: 'ንባርከከ', phonetic: 'n-barke-ke', english: 'We bless You', grammar: 'ን- (we) + Verb + -ከ (You)' },
                { geez: 'እግዚኦ', phonetic: '\'igzī\'o', english: 'O Lord', grammar: 'Vocative Noun' },
                { geez: 'ወንትአመነከ', phonetic: 'we-nt\'amene-ke', english: 'and we trust You', grammar: 'ወ + ንት- + Verb + -ከ' },
                { geez: 'ንስእለከ', phonetic: 'n-s\'ile-ke', english: 'We ask You', grammar: 'ን- (we) + Verb + -ከ (You)' },
                { geez: 'እግዚኦ', phonetic: '\'igzī\'o', english: 'O Lord', grammar: 'Vocative Noun' },
                { geez: 'ወናስተበቍአከ', phonetic: 'we-nastebeḳw\'a-ke', english: 'and we beg You', grammar: 'ወ + ናስተ- + Verb + -ከ' }
            ]
        },
        {
            id: 'lords_prayer_opening',
            title: 'The Lord\'s Prayer (Part 1) | አቡነ ዘበሰማያት',
            category: 'Daily Prayer & Liturgy',
            geezFull: 'አቡነ ዘበሰማያት ይትቀደስ ስምከ ትምጻእ መንግሥትከ ወይኩን ፈቃድከ በከመ በሰማይ ከማሁ በምድር',
            phoneticFull: '\'abune zebesemayat ytḳedes smke tmtsa\'i mengstke weykun feḳadke bekeme besemay kemahu bemdr',
            englishFull: 'Our Father Who art in heaven, hallowed be Your name; Your kingdom come; Your will be done on earth as it is in heaven.',
            pedagogicalNote: 'Notice the three parallel possessions ending in -ከ (-ke = "Your"): ስምከ (Your name), መንግሥትከ (Your kingdom), and ፈቃድከ (Your will).',
            words: [
                { geez: 'አቡነ', phonetic: '\'abu-ne', english: 'Our Father', grammar: 'Noun አብ + -ነ (our)' },
                { geez: 'ዘበሰማያት', phonetic: 'ze-be-semayat', english: 'Who art in heaven', grammar: 'ዘ (Who) + በ (in) + Pl. Noun' },
                { geez: 'ይትቀደስ', phonetic: 'yt-ḳedes', english: 'hallowed be', grammar: 'Jussive Passive Verb' },
                { geez: 'ስምከ', phonetic: 'sm-ke', english: 'Your name', grammar: 'Noun ስም + -ከ (Your)' },
                { geez: 'ትምጻእ', phonetic: 't-mtsa\'i', english: 'may it come', grammar: 'Jussive Verb (መጽአ)' },
                { geez: 'መንግሥትከ', phonetic: 'mengst-ke', english: 'Your kingdom', grammar: 'Noun + -ከ (Your)' },
                { geez: 'ወይኩን', phonetic: 'we-ykun', english: 'and let be done', grammar: 'Conj ወ + Jussive (ኮነ)' },
                { geez: 'ፈቃድከ', phonetic: 'feḳad-ke', english: 'Your will', grammar: 'Noun ፈቃድ + -ከ (Your)' },
                { geez: 'በከመ', phonetic: 'be-keme', english: 'as it is', grammar: 'Prep በ + ከመ (as)' },
                { geez: 'በሰማይ', phonetic: 'be-semay', english: 'in heaven', grammar: 'Prep በ + Noun ሰማይ' },
                { geez: 'ከማሁ', phonetic: 'kema-hu', english: 'so also', grammar: 'Adverb' },
                { geez: 'በምድር', phonetic: 'be-mdr', english: 'on earth', grammar: 'Prep በ + Noun ምድር' }
            ]
        },
        {
            id: 'trisagion_kidan',
            title: 'The Trisagion (Kidan) | ቅዱስ እግዚአብሔር',
            category: 'Prayer of the Covenant',
            geezFull: 'ቅዱስ እግዚአብሔር ቅዱስ ኃያል ቅዱስ ሕያው ዘኢይመውት ዘተወልደ እማርያም እምቅድስት ድንግል ተሣሃለነ እግዚኦ',
            phoneticFull: 'ḳdus \'igzī\'abḥér ḳdus hayal ḳdus ḥyaw ze\'īymewt zetewelde \'imaryam \'imḳdst dngl tesahalene \'igzī\'o',
            englishFull: 'Holy God, Holy Mighty, Holy Living, Immortal, Who was born from Mary the Holy Virgin, have mercy upon us, O Lord.',
            pedagogicalNote: 'Chanted during the Prayer of the Covenant (ኪዳን) and Daily Prayer. Learn how ዘ- ("Who") and እም- ("from") explain the Incarnation!',
            words: [
                { geez: 'ቅዱስ', phonetic: 'ḳdus', english: 'Holy', grammar: 'Adjective' },
                { geez: 'እግዚአብሔር', phonetic: '\'igzī\'abḥér', english: 'God', grammar: 'Compound Divine Name' },
                { geez: 'ቅዱስ', phonetic: 'ḳdus', english: 'Holy', grammar: 'Adjective' },
                { geez: 'ኃያል', phonetic: 'hayal', english: 'Mighty', grammar: 'Adjective (ኀይለ)' },
                { geez: 'ቅዱስ', phonetic: 'ḳdus', english: 'Holy', grammar: 'Adjective' },
                { geez: 'ሕያው', phonetic: 'ḥyaw', english: 'Living', grammar: 'Adjective (ሐይወ)' },
                { geez: 'ዘኢይመውት', phonetic: 'ze-\'ī-ymewt', english: 'Who dies not', grammar: 'ዘ (Who) + ኢ (not) + Verb' },
                { geez: 'ዘተወልደ', phonetic: 'ze-tewelde', english: 'Who was born', grammar: 'ዘ (Who) + Passive Verb' },
                { geez: 'እማርያም', phonetic: '\'i-maryam', english: 'from Mary', grammar: 'Prep እም (from) + ማርያም' },
                { geez: 'እምቅድስት', phonetic: '\'im-ḳdst', english: 'from the Holy', grammar: 'Prep እም + Fem. Adj' },
                { geez: 'ድንግል', phonetic: 'dngl', english: 'Virgin', grammar: 'Noun' },
                { geez: 'ተሣሃለነ', phonetic: 'tesahale-ne', english: 'have mercy on us', grammar: 'Imperative + -ነ (us)' },
                { geez: 'እግዚኦ', phonetic: '\'igzī\'o', english: 'O Lord', grammar: 'Vocative Noun' }
            ]
        },
        {
            id: 'qidase_core_dialogue',
            title: 'Qidase Opening Dialogue | ተንሥኡ ለጸሎት',
            category: 'Divine Liturgy (Kidasé)',
            geezFull: 'ተንሥኡ ለጸሎት እግዚኦ ተሣሃለነ ሰላም ለኵልክሙ ምስለ መንፈስከ',
            phoneticFull: 'tens\'u letselot \'igzī\'o tesahalene selam lekwlkmu msle menfeske',
            englishFull: 'Stand up for prayer. Lord have mercy upon us. Peace be unto you all. And with your spirit.',
            pedagogicalNote: 'This four-part exchange between Deacon, People, and Priest is repeated throughout the Divine Liturgy!',
            words: [
                { geez: 'ተንሥኡ', phonetic: 'tens\'u', english: 'Stand up (Deacon)', grammar: '2nd Pl. Imperative' },
                { geez: 'ለጸሎት', phonetic: 'le-tselot', english: 'for prayer', grammar: 'Prep ለ + Noun ጸሎት' },
                { geez: 'እግዚኦ', phonetic: '\'igzī\'o', english: 'O Lord (People)', grammar: 'Vocative Noun' },
                { geez: 'ተሣሃለነ', phonetic: 'tesahale-ne', english: 'have mercy on us', grammar: 'Imperative + -ነ (us)' },
                { geez: 'ሰላም', phonetic: 'selam', english: 'Peace (Priest)', grammar: 'Noun' },
                { geez: 'ለኵልክሙ', phonetic: 'le-kwl-kmu', english: 'unto you all', grammar: 'ለ + ኵል + -ክሙ (you pl.)' },
                { geez: 'ምስለ', phonetic: 'msle', english: 'And with (People)', grammar: 'Preposition' },
                { geez: 'መንፈስከ', phonetic: 'menfes-ke', english: 'your spirit', grammar: 'Noun + -ከ (your)' }
            ]
        }
    ];

    // ========================================================================
    // GAME 1: LITURGICAL PHRASE & VOCABULARY MATCHER PACKS
    // ========================================================================
    const MATCHER_PACKS = [
        {
            id: 'hitsanat_foundations',
            title: 'Sacred Words & Symbols',
            recommendedClass: 'hitsanat',
            description: 'Essential Ge\'ez words every young child hears in church.',
            pairs: [
                { id: 'm1', geez: 'አብ', phonetic: '\'ab', english: 'Father', note: 'God the Father, first Person of the Holy Trinity.' },
                { id: 'm2', geez: 'ወልድ', phonetic: 'weld', english: 'Son', note: 'Jesus Christ, the eternal Son of God.' },
                { id: 'm3', geez: 'መንፈስ ቅዱስ', phonetic: 'menfes ḳdus', english: 'Holy Spirit', note: 'The Comforter (Paraclete), third Person of the Holy Trinity.' },
                { id: 'm4', geez: 'መስቀል', phonetic: 'mesḳel', english: 'The Cross', note: 'We trace the Sign of the Cross to bless ourselves.' },
                { id: 'm5', geez: 'ማርያም', phonetic: 'maryam', english: 'St. Mary', note: 'Our Lady the Virgin Mary, Mother of God (ወላዲተ አምላክ).' },
                { id: 'm6', geez: 'ሰላም', phonetic: 'selam', english: 'Peace', note: 'The Priest blesses the church with the Cross saying "Peace be unto you all."' },
                { id: 'm7', geez: 'አሜን', phonetic: '\'amén', english: 'Truly / So be it', note: 'Our faithful affirmation at the end of prayers.' },
                { id: 'm8', geez: 'ሃሌ ሉያ', phonetic: 'halé luya', english: 'Praise the Lord', note: 'Chanted with joy before the Psalms and Gospel.' }
            ]
        },
        {
            id: 'arsema_responses',
            title: 'Congregation Responses (ሕዝብ)',
            recommendedClass: 'st_arsema',
            description: 'Master the key responses chanted by the assembly during the Divine Liturgy.',
            pairs: [
                { id: 'r1', geez: 'ተንሥኡ ለጸሎት', phonetic: 'tens\'u letselot', english: 'Stand up for prayer', note: 'Chanted by the Deacon calling the people to stand reverently.' },
                { id: 'r2', geez: 'እግዚኦ ተሣሃለነ', phonetic: '\'igzī\'o tesahalene', english: 'Lord have mercy upon us', note: 'The people\'s immediate response whenever the Deacon says "Stand up for prayer."' },
                { id: 'r3', geez: 'ሰላም ለኵልክሙ', phonetic: 'selam lekwlkmu', english: 'Peace be unto you all', note: 'Chanted by the Priest while making the sign of the Cross over the people.' },
                { id: 'r4', geez: 'ምስለ መንፈስከ', phonetic: 'msle menfeske', english: 'And with your spirit', note: 'The people\'s response to the Priest\'s greeting of peace.' },
                { id: 'r5', geez: 'አሐዱ አብ ቅዱስ', phonetic: '\'aḥadu \'ab ḳdus', english: 'One is the Holy Father', note: 'Opening of the great Trinitarian acclamation of the Qidase.' },
                { id: 'r6', geez: 'አሐዱ ወልድ ቅዱስ', phonetic: '\'aḥadu weld ḳdus', english: 'One is the Holy Son', note: 'Second part of the Trinitarian acclamation.' },
                { id: 'r7', geez: 'ስብሐት ለአብ', phonetic: 'sbḥat le\'ab', english: 'Glory to the Father', note: 'Chanted at the conclusion of Psalms and hymns.' },
                { id: 'r8', geez: 'ኪርያላይሶን', phonetic: 'kīryalayson', english: 'Lord have mercy (Greek)', note: 'Ancient liturgical cry for God\'s mercy.' }
            ]
        },
        {
            id: 'st_john_daily_prayer',
            title: 'Daily Prayer & The Lord\'s Prayer',
            recommendedClass: 'st_john',
            description: 'Ge\'ez verbs, nouns, and suffixes from Daily Prayer and the Lord\'s Prayer.',
            pairs: [
                { id: 'j1', geez: 'አአትብ ገጽየ', phonetic: 'a\'atb getsye', english: 'I seal my face', note: 'Opens Daily Prayer with the Sign of the Cross.' },
                { id: 'j2', geez: 'ነአኵተከ እግዚኦ', phonetic: 'ne\'akwteke \'igzī\'o', english: 'We thank You, O Lord', note: 'Opening of the Prayer of Thanksgiving.' },
                { id: 'j3', geez: 'አቡነ ዘበሰማያት', phonetic: '\'abune zebesemayat', english: 'Our Father Who art in heaven', note: 'Opening of the Lord\'s Prayer (Matthew 6:9).' },
                { id: 'j4', geez: 'ይትቀደስ ስምከ', phonetic: 'ytḳedes smke', english: 'Hallowed be Your name', note: 'First petition of the Lord\'s Prayer.' },
                { id: 'j5', geez: 'ትምጻእ መንግሥትከ', phonetic: 'tmtsa\'i mengstke', english: 'Your kingdom come', note: 'Second petition of the Lord\'s Prayer.' },
                { id: 'j6', geez: 'ወይኩን ፈቃድከ', phonetic: 'weykun feḳadke', english: 'And Your will be done', note: 'Third petition of the Lord\'s Prayer.' },
                { id: 'j7', geez: 'ወላዲተ አምላክ', phonetic: 'weladīte \'amlak', english: 'Mother / Bearer of God', note: 'Theological title of St. Mary (Theotokos).' },
                { id: 'j8', geez: 'ቅዱስ ሕያው ዘኢይመውት', phonetic: 'ḳdus ḥyaw ze\'īymewt', english: 'Holy Living, Immortal', note: 'From the Trisagion hymn in the Prayer of the Covenant.' }
            ]
        },
        {
            id: 'st_john_loanwords',
            title: 'Ancient Loanwords in Ge\'ez',
            recommendedClass: 'st_john',
            description: 'Greek, Hebrew, Syriac, and Aramaic words preserved in Ethiopian liturgy.',
            pairs: [
                { id: 'l1', geez: 'ወንጌል', phonetic: 'wengél (from Greek εὐαγγέλιον)', english: 'Good News / Gospel', note: 'Native Ge\'ez equivalent is ብሥራት (Bisrat).' },
                { id: 'l2', geez: 'ጳራቅሊጦስ', phonetic: 'paraḳlīṭos (from Greek Παράκλητος)', english: 'Comforter / Advocate', note: 'Native Ge\'ez equivalent is ናዛዚ (Nazazi).' },
                { id: 'l3', geez: 'ታቦት', phonetic: 'tabot (from Hebrew תֵּיבָה)', english: 'Ark of the Covenant', note: 'Consecrated altar chest in the Holy of Holies (መቅደስ).' },
                { id: 'l4', geez: 'ኦሪት', phonetic: '\'orīt (from Aramaic אוֹרָיְתָא)', english: 'The Torah / Law (Octateuch)', note: 'Native Ge\'ez equivalent is ሕግ (Higg).' },
                { id: 'l5', geez: 'ጵርስፎራ', phonetic: 'prsfora (from Greek προσφορά)', english: 'Eucharistic Offering', note: 'Chanted by the Deacon before the Anaphora; native Ge\'ez is ቍርባን.' },
                { id: 'l6', geez: 'አውሎግዮስ', phonetic: '\'awlogyos (from Greek εὐλόγιος)', english: 'Blessed', note: 'Spoken quietly by the Priest; native Ge\'ez is ቡሩክ (Buruk).' },
                { id: 'l7', geez: 'አማኑኤል', phonetic: '\'amanu\'él (from Hebrew עִמָּנוּאֵל)', english: 'God with us', note: 'In Ge\'ez: እግዚአብሔር ምስሌነ (Igzi\'abher misléne).' },
                { id: 'l8', geez: 'ቀሲስ', phonetic: 'ḳesīs (from Syriac ܩܫܝܫܐ)', english: 'Elder / Priest', note: 'Native Ge\'ez equivalent is ካህን (Kahn).' }
            ]
        }
    ];

    // ========================================================================
    // GAME 2: QIDASE SCRAMBLE (CHRONOLOGICAL LITURGICAL SEQUENCING)
    // ========================================================================
    const QIDASE_SCRAMBLE_PACKS = [
        {
            id: 'lectionary_progression',
            title: 'Order of the Scripture Readings (ሥርዓተ ምንባባት)',
            recommendedClass: 'st_john',
            description: 'Arrange the five Scripture readings of the Divine Liturgy in the exact order they are read and chanted.',
            pedagogicalSummary: 'The readings ascend step-by-step toward Christ Himself: we begin with St. Paul\'s letters to the churches, widen to the Universal Epistles and Acts of the Apostles, chant King David\'s prophetic Psalm (Misbak), and finally stand with lighted tapers as Christ speaks directly to us in the Holy Gospel!',
            steps: [
                {
                    order: 1,
                    title: 'Pauline Epistle',
                    ethiopic: 'መልእክተ ጳውሎስ',
                    phonetic: 'Mel\'ikte Pawlos',
                    why: 'Read first from the letters of St. Paul, teaching the theology of grace and building up the local church.'
                },
                {
                    order: 2,
                    title: 'Universal (Catholic) Epistle',
                    ethiopic: 'መልእክተ ካልእ',
                    phonetic: 'Mel\'ikte Kal\'i',
                    why: 'Read second from St. Peter, St. John, St. James, or St. Jude, addressing the universal Church.'
                },
                {
                    order: 3,
                    title: 'Acts of the Apostles',
                    ethiopic: 'ግብረ ሐዋርያት',
                    phonetic: 'Gibre Hawaryat',
                    why: 'Read third by the Assistant Priest, showing how the Apostles lived out the Gospel through the Holy Spirit.'
                },
                {
                    order: 4,
                    title: 'Liturgy Psalm Chant (Misbak)',
                    ethiopic: 'ምስባክ ዘቅዳሴ',
                    phonetic: 'Misbak ze-Qidase',
                    why: 'Chanted fourth by the Deacon and repeated by the people, bridging the Old Testament prophecies of David to the Gospel.'
                },
                {
                    order: 5,
                    title: 'The Holy Gospel',
                    ethiopic: 'ወንጌል ቅዱስ',
                    phonetic: 'Wengél Qiddus',
                    why: 'Proclaimed fifth as the climax of the Liturgy of the Word, where Christ Himself speaks to His flock.'
                }
            ]
        },
        {
            id: 'anaphora_dialogue',
            title: 'The Eucharistic Dialogue (አኰቴተ ቍርባን)',
            recommendedClass: 'st_john',
            description: 'Put the ancient Anaphora dialogue between the Priest and People into chronological order.',
            pedagogicalSummary: 'Preserved since the Apostolic era (Hippolytus / Anaphora of the Apostles), this dialogue prepares our hearts to ascend to heaven before singing the angelic "Holy, Holy, Holy" (Qiddus).',
            steps: [
                {
                    order: 1,
                    title: 'Priest: "The Lord be with you all" • People: "And with your spirit"',
                    ethiopic: 'እግዚአብሔር ምስለ ኵልክሙ ፨ ምስለ መንፈስከ',
                    phonetic: '\'Igzī\'abḥér msle kwlkmu / Msle menfeske',
                    why: 'The Priest invokes God\'s presence upon the whole assembly before beginning the Eucharistic offering.'
                },
                {
                    order: 2,
                    title: 'Priest: "Give thanks unto our God" • People: "It is right, it is just"',
                    ethiopic: 'አእኵትዎ ለአምላክነ ፨ ርቱዕ ይደሉ',
                    phonetic: '\'A\'ikwtwo le\'amlakne / Rtu\'i ydelu',
                    why: 'The Priest invites the congregation\'s consent to offer the Eucharist (Thanksgiving), and the people affirm it is right and worthy.'
                },
                {
                    order: 3,
                    title: 'Priest: "Lift up your hearts" • People: "We have lifted them up unto the Lord our God"',
                    ethiopic: 'አንሥኡ አልባቢክሙ ፨ ብነ ኀበ እግዚአብሔር አምላክነ',
                    phonetic: '\'Ans\'u \'albabīkmu / Bne habe \'igzī\'abḥér \'amlakne',
                    why: 'Calls us to lay aside all earthly distractions so our minds and hearts stand in the heavenly sanctuary.'
                },
                {
                    order: 4,
                    title: 'The Sanctus: "Holy, Holy, Holy, Lord God of Sabaoth"',
                    ethiopic: 'ቅዱስ ቅዱስ ቅዱስ እግዚአብሔር ጸባዖት',
                    phonetic: 'Ḳdus, ḳdus, ḳdus \'Igzī\'abḥér Tseba\'ot',
                    why: 'Having lifted our hearts to heaven, the earthly congregation joins the Seraphim and Cherubim in their eternal hymn.'
                },
                {
                    order: 5,
                    title: 'Words of Institution & Epiclesis (Consecration of the Bread & Cup)',
                    ethiopic: 'ዝንቱ ውእቱ ሥጋየ ... ወዝንቱ ጽዋዕ ደምየ',
                    phonetic: 'Zntu w\'itu sgaye ... wezntu tswa\'i demye',
                    why: 'The Priest commemorates Christ\'s Last Supper and prays for the Holy Spirit to descend upon the offering.'
                }
            ]
        },
        {
            id: 'major_liturgy_pillars',
            title: 'Five Pillars of the Divine Liturgy',
            recommendedClass: 'st_arsema',
            description: 'Order the five major stages of Sunday morning worship from start to finish.',
            pedagogicalSummary: 'Understanding the big picture of the Qidase helps us always know where we are in the service and what we are preparing for.',
            steps: [
                {
                    order: 1,
                    title: 'Prayer of the Covenant (Kidan)',
                    ethiopic: 'ጸሎተ ኪዳን',
                    phonetic: 'Tselote Kidan',
                    why: 'Chanted before the Liturgy begins, praising the Holy Trinity with "Holy God, Holy Mighty, Holy Living, Immortal."'
                },
                {
                    order: 2,
                    title: 'Preparation of the Altar & Vessels (Ser\'ate Qidase)',
                    ethiopic: 'ሥርዓተ ቅዳሴ (ዝግጅት)',
                    phonetic: 'Ser\'ate Qidase',
                    why: 'The clergy vest, bless the altar vessels, and process around the offering bread (ሕብስት) and chalice (ጽዋዕ).'
                },
                {
                    order: 3,
                    title: 'Liturgy of the Word (Epistles, Misbak & Gospel)',
                    ethiopic: 'ምንባባት ወወንጌል',
                    phonetic: 'Minbabat we-Wengél',
                    why: 'Our minds are illuminated by the Scriptures and the Nicene Creed before approaching the altar.'
                },
                {
                    order: 4,
                    title: 'The Anaphora (Eucharistic Prayer & Consecration)',
                    ethiopic: 'አኰቴተ ቍርባን (ፍሬ ቅዳሴ)',
                    phonetic: 'Akotetä Qurban',
                    why: 'The central prayer of thanksgiving where the bread and wine become the Body and Blood of Christ.'
                },
                {
                    order: 5,
                    title: 'Holy Communion & Dismissal Blessing (Buraké)',
                    ethiopic: 'ቅዱስ ቍርባን ወቡራኬ',
                    phonetic: 'Qiddus Qurban we-Buraké',
                    why: 'The prepared faithful receive Holy Communion, give thanks ("Pilot of the Soul"), and depart in peace.'
                }
            ]
        },
        {
            id: 'lords_prayer_sequence',
            title: 'The Lord\'s Prayer in Ge\'ez (አቡነ ዘበሰማያት)',
            recommendedClass: 'hitsanat',
            description: 'Place the phrases of the Lord\'s Prayer in their proper order.',
            pedagogicalSummary: 'Jesus taught His disciples the Lord\'s Prayer in Matthew 6:9–13. Every phrase in Ge\'ez directly mirrors the English prayer we know by heart!',
            steps: [
                {
                    order: 1,
                    title: 'Our Father Who art in heaven',
                    ethiopic: 'አቡነ ዘበሰማያት',
                    phonetic: '\'abune zebesemayat',
                    why: 'We begin by calling upon God as our loving Father in heaven.'
                },
                {
                    order: 2,
                    title: 'Hallowed be Your name',
                    ethiopic: 'ይትቀደስ ስምከ',
                    phonetic: 'ytḳedes smke',
                    why: 'We pray that God\'s holy name be honored in all the world.'
                },
                {
                    order: 3,
                    title: 'Your kingdom come',
                    ethiopic: 'ትምጻእ መንግሥትከ',
                    phonetic: 'tmtsa\'i mengstke',
                    why: 'We ask for God\'s reign of peace and righteousness.'
                },
                {
                    order: 4,
                    title: 'Your will be done on earth as it is in heaven',
                    ethiopic: 'ወይኩን ፈቃድከ በከመ በሰማይ ከማሁ በምድር',
                    phonetic: 'weykun feḳadke bekeme besemay kemahu bemdr',
                    why: 'We pray to obey God on earth just as the angels obey Him in heaven.'
                },
                {
                    order: 5,
                    title: 'Give us today our daily bread',
                    ethiopic: 'ሲሳየነ ዘለለ ዕለትነ ሀበነ ዮም',
                    phonetic: 'sīsayene zelele \'iletne habene yom',
                    why: 'We depend on God daily for both physical food and the Bread of Life.'
                }
            ]
        }
    ];

    // ========================================================================
    // GAME 3: PROCEDURAL JEOPARDY CATEGORIES & CLUE GENERATORS
    // ========================================================================
    const JEOPARDY_CATEGORIES_META = [
        { id: 'geez_vocab', title: 'Ge\'ez Roots & Words', ethiopic: 'ቃላተ ግእዝ', description: 'Sacred Ge\'ez words, prefixes, suffixes, and meanings.' },
        { id: 'qidase_responses', title: 'Deacon & People', ethiopic: 'ተዋሥኦ ቅዳሴ', description: 'Call-and-response chants between the Priest, Deacon, and Congregation.' },
        { id: 'daily_prayers', title: 'Daily Prayers', ethiopic: 'ዘዘወትር ጸሎት', description: 'Lines and meanings from Daily Prayer, Our Father, and the Creed.' },
        { id: 'liturgy_order', title: 'Order of the Qidase', ethiopic: 'ሥርዓተ ቅዳሴ', description: 'Why and when key moments happen in the Divine Liturgy.' },
        { id: 'loanwords', title: 'Ancient Loanwords', ethiopic: 'ጥንታውያን ቃላት', description: 'Greek, Hebrew, Aramaic, and Syriac words in Ge\'ez.' },
        { id: 'sacred_icons', title: 'Icons & Manuscripts', ethiopic: 'ቅዱሳት ሥዕላት', description: 'Ethiopian manuscript illuminations, saints, and biblical scenes.' },
        { id: 'psalms_athanasius', title: 'Psalms & Numerals', ethiopic: 'መዝሙራት ወኍልቍ', description: 'St. Athanasius\' Psalm guide and Ethiopic numerals (፩ ፪ ፫).' },
        { id: 'active_lectionary', title: 'Today\'s Selected Readings', ethiopic: 'ምንባባተ ዕለቱ', description: 'Dynamically generated from the Bible & Liturgy readings currently selected in the app!' }
    ];

    // Static + Template Clue Bank (supplemented dynamically at runtime by live app datasets)
    const CURATED_JEOPARDY_CLUES = {
        geez_vocab: [
            {
                id: 'gv_100_1', points: 100, minTier: 'hitsanat',
                prompt: 'In the opening prayer "በስመ አብ ወወልድ ወመንፈስ ቅዱስ", what do the Ge\'ez words "አብ" (\'ab) and "ወልድ" (weld) mean in English?',
                answer: 'Father and Son',
                options: ['Father and Son', 'Heaven and Earth', 'Light and Life', 'Mercy and Peace'],
                insight: 'አብ (\'ab) means Father, and ወልድ (weld, from ወለደ) means Son.'
            },
            {
                id: 'gv_100_2', points: 100, minTier: 'hitsanat',
                prompt: 'When we trace the Sign of the Cross, we pray "በትእምርተ መስቀል" (bet\'imrte mesḳel). What does "መስቀል" (mesḳel) mean?',
                answer: 'The Cross',
                options: ['The Cross', 'The Altar', 'The Gospel', 'The Crown'],
                insight: 'መስቀል (mesḳel) comes from the root ሰቀለ (to hang up / crucify) and means the Holy Cross.'
            },
            {
                id: 'gv_100_3', points: 100, minTier: 'hitsanat',
                prompt: 'In the Liturgical blessing "ሰላም ለኵልክሙ" (Selam lekwlkmu), what does the Ge\'ez word "ሰላም" (selam) mean?',
                answer: 'Peace',
                options: ['Peace', 'Strength', 'Glory', 'Wisdom'],
                insight: 'ሰላም (selam) means peace — a cognate of Hebrew shalom and Amharic/Tigrinya selam.'
            },
            {
                id: 'gv_200_1', points: 200, minTier: 'hitsanat',
                prompt: 'What does the Ge\'ez title "ወላዲተ አምላክ" (Weladīte \'Amlak), given to the Virgin Mary, mean in English?',
                answer: 'Mother / Bearer of God (Theotokos)',
                options: ['Mother / Bearer of God (Theotokos)', 'Gate of Light', 'Covenant of Mercy', 'Ark of Zion'],
                insight: 'ወላዲተ (Bearer/Mother of) + አምላክ (God) translates the Greek title Theotokos.'
            },
            {
                id: 'gv_200_2', points: 200, minTier: 'st_arsema',
                prompt: 'In the Lord\'s Prayer, three words end with the suffix "-ከ" (-ke): ስምከ (smke), መንግሥትከ (mengstke), and ፈቃድከ (feḳadke). What does the suffix "-ከ" mean?',
                answer: 'Your (singular)',
                options: ['Your (singular)', 'Our', 'My', 'Their'],
                insight: 'In Ge\'ez, -ከ (-ke) means "Your" (ስምከ = Your name, መንግሥትከ = Your kingdom, ፈቃድከ = Your will).'
            },
            {
                id: 'gv_200_3', points: 200, minTier: 'st_arsema',
                prompt: 'We pray "ስብሐት ለአብ ወወልድ ወመንፈስ ቅዱስ" many times each day. What does "ስብሐት" (sbḥat) mean?',
                answer: 'Glory / Praise',
                options: ['Glory / Praise', 'Fasting / Prayer', 'Truth / Faith', 'Covenant / Oath'],
                insight: 'ስብሐት (sbḥat) comes from the root ሰብሐ (to praise/glorify) and means glory or praise.'
            },
            {
                id: 'gv_300_1', points: 300, minTier: 'st_arsema',
                prompt: 'In "አቡነ" (\'abune = Our Father) and "አምላክነ" (\'amlakne = Our God), what does the suffix "-ነ" (-ne) mean at the end of a Ge\'ez noun?',
                answer: 'Our / Us',
                options: ['Our / Us', 'My', 'His', 'In Heaven'],
                insight: 'Adding -ነ (-ne) to a noun means "our" (አቡነ = our Father) and on a verb means "us" (ተሣሃለነ = have mercy on us).'
            },
            {
                id: 'gv_300_2', points: 300, minTier: 'st_arsema',
                prompt: 'In "አአትብ ገጽየ" (I seal my face) and "አምላኪየ" (my God), what does the Ge\'ez suffix "-የ" (-ye) signify?',
                answer: 'My (1st person singular possessive)',
                options: ['My (1st person singular possessive)', 'Your (plural)', 'His / Its', 'Their'],
                insight: 'In Ge\'ez, -የ (-ye) attaches to a noun to mean "my" (ገጽየ = my face, ነፍስየ = my soul).'
            },
            {
                id: 'gv_300_3', points: 300, minTier: 'st_arsema',
                prompt: 'When we greet Our Lady Mary with "ሰላም ለኪ" (Selam lekī), why does the word end with "-ኪ" (-kī) instead of "-ከ" (-ke)?',
                answer: '"-ኪ" (-kī) means "to you" when addressing a woman (feminine singular)',
                options: [
                    '"-ኪ" (-kī) means "to you" when addressing a woman (feminine singular)',
                    '"-ኪ" (-kī) means "to all of us"',
                    '"-ኪ" (-kī) puts the word into past tense',
                    '"-ኪ" (-kī) makes the noun plural'
                ],
                insight: 'Ge\'ez distinguishes masculine "you" (ለከ / leke, used for God) from feminine "you" (ለኪ / lekī, used for St. Mary).'
            },
            {
                id: 'gv_400_1', points: 400, minTier: 'st_john',
                prompt: 'In the Trisagion ("ቅዱስ ሕያው ዘኢይመውት" / ḳdus ḥyaw ze\'īymewt), how does Ge\'ez express "Who does NOT die"? Identify the relative prefix and negative prefix in "ዘኢይመውት".',
                answer: 'ዘ- (ze- = Who) + ኢ- (\'ī- = not)',
                options: ['ዘ- (ze- = Who) + ኢ- (\'ī- = not)', 'ወ- (we- = and) + በ- (be- = in)', 'ለ- (le- = to) + እም- (\'im- = from)', 'ከመ- (keme- = as) + ሁ (-hu = his)'],
                insight: 'ዘ- means "Who/which" and ኢ- negates any Ge\'ez verb: ዘ + ኢ + ይመውት = "Who does not die (Immortal)."'
            },
            {
                id: 'gv_400_2', points: 400, minTier: 'st_john',
                prompt: 'In "ነአኵተከ እግዚኦ" (We thank You, O Lord), why does "እግዚእ" (Lord) change to "እግዚኦ" (\'igzī\'o) with an "-ኦ" ending?',
                answer: '"-ኦ" (-o) is the Ge\'ez vocative ending used when directly calling out ("O Lord!")',
                options: [
                    '"-ኦ" (-o) is the Ge\'ez vocative ending used when directly calling out ("O Lord!")',
                    '"-ኦ" (-o) makes a noun plural ("Lords")',
                    '"-ኦ" (-o) means "without"',
                    '"-ኦ" (-o) indicates a question'
                ],
                insight: 'Adding -ኦ (-o) turns እግዚእ (Lord) into direct prayerful address: እግዚኦ ("O Lord!").'
            },
            {
                id: 'gv_400_3', points: 400, minTier: 'st_john',
                prompt: 'Why is "በስመ አብ" (In the name of the Father) written with "ስመ" (sme) instead of the dictionary form "ስም" (sm)?',
                answer: 'The "-e" vowel marks the Ge\'ez construct state ("name OF...")',
                options: [
                    'The "-e" vowel marks the Ge\'ez construct state ("name OF...")',
                    'It makes the word feminine',
                    'It is a spelling mistake from older manuscripts',
                    'It changes the noun into an imperative verb'
                ],
                insight: 'In Ge\'ez, putting a noun in the construct state (-e) links it directly to the following noun: ስመ አብ = "name of the Father."'
            },
            {
                id: 'gv_500_1', points: 500, minTier: 'st_john',
                prompt: 'Break down the compound divine name "እግዚአብሔር" (\'Igzī\'abḥér) into its two Ge\'ez roots and state its literal meaning.',
                answer: 'እግዚእ (Lord/Master) + ብሔር (Universe/Land) = "Lord of the Universe"',
                options: [
                    'እግዚእ (Lord/Master) + ብሔር (Universe/Land) = "Lord of the Universe"',
                    'አብ (Father) + ኄር (Good) = "Good Father"',
                    'ቅዱስ (Holy) + ኃያል (Mighty) = "All-Mighty Holy One"',
                    'ንጉሥ (King) + ሰማይ (Heaven) = "King of Heaven"'
                ],
                insight: 'እግዚአብሔር combines እግዚአ (construct state of እግዚእ, Lord of) and ብሔር (land/world/universe).'
            },
            {
                id: 'gv_500_2', points: 500, minTier: 'st_john',
                prompt: 'What does the theological term "ተዋሕዶ" (Tewaḥdo — from the Ge\'ez root አሐደ / to unite) confess about Jesus Christ?',
                answer: 'The perfect, inseparable union of His Divinity and Humanity without confusion or division',
                options: [
                    'The perfect, inseparable union of His Divinity and Humanity without confusion or division',
                    'The custom of fasting on Wednesdays and Fridays',
                    'The order of chanting the seven canonical hours',
                    'The translation of Scripture into Ge\'ez'
                ],
                insight: 'ተዋሕዶ (Tewaḥdo = "being made One") expresses the Oriental Orthodox Christology of St. Cyril of Alexandria.'
            },
            {
                id: 'gv_500_3', points: 500, minTier: 'st_john',
                prompt: 'In "አቡነ ዘበሰማያት" (Our Father Who art in Heaven), break down the three parts of the single Ge\'ez word "ዘበሰማያት" (zebesemayat).',
                answer: 'ዘ- (Who) + በ- (in) + ሰማያት (the heavens, plural of ሰማይ)',
                options: [
                    'ዘ- (Who) + በ- (in) + ሰማያት (the heavens, plural of ሰማይ)',
                    'ወ- (and) + ለ- (for) + ሰማይ (sky)',
                    'እም- (from) + ኀበ- (unto) + ሰማያት (angels)',
                    'ከመ- (like) + በ- (by) + ሰማይ (light)'
                ],
                insight: 'Ge\'ez stacks prefixes seamlessly: ዘ (Who) + በ (in) + ሰማያት (heavens) = "Who art in the heavens."'
            }
        ],
        qidase_responses: [
            {
                id: 'qr_100_1', points: 100, minTier: 'hitsanat',
                prompt: 'When the Deacon chants "ተንሥኡ ለጸሎት" (Stand up for prayer), what does the congregation (ሕዝብ) immediately chant back?',
                answer: 'እግዚኦ ተሣሃለነ (Lord have mercy upon us)',
                options: [
                    'እግዚኦ ተሣሃለነ (Lord have mercy upon us)',
                    'ምስለ መንፈስከ (And with your spirit)',
                    'ቅዱስ ቅዱስ ቅዱስ (Holy, Holy, Holy)',
                    'ርቱዕ ይደሉ (It is right, it is just)'
                ],
                insight: 'Whenever the Deacon calls us to stand for prayer, we first ask for God\'s mercy: "እግዚኦ ተሣሃለነ" (\'igzī\'o tesahalene).'
            },
            {
                id: 'qr_100_2', points: 100, minTier: 'hitsanat',
                prompt: 'When the Deacon chants "ጸልዩ በእንተ..." (Pray for...) during the Litanies, what short Greek-origin mercy chant do the people often answer?',
                answer: 'ኪርያላይሶን (Kyrie eleison — Lord have mercy)',
                options: [
                    'ኪርያላይሶን (Kyrie eleison — Lord have mercy)',
                    'ምስለ መንፈስከ (And with your spirit)',
                    'በሰላም ንሑር (Let us go in peace)',
                    'ርቱዕ ይደሉ (It is right, it is just)'
                ],
                insight: 'During the great Litanies (መስተብቍዕ), the congregation responds "አሜን ኪርያላይሶን እግዚኦ ተሣሃለነ."'
            },
            {
                id: 'qr_100_3', points: 100, minTier: 'hitsanat',
                prompt: 'When the Priest or Deacon finishes a prayer with "ለዓለመ ዓለም" (Unto the age of ages), what single word does the whole congregation chant to seal the prayer?',
                answer: 'አሜን (Amen — So be it / Truly)',
                options: [
                    'አሜን (Amen — So be it / Truly)',
                    'ሰላም (Peace)',
                    'ቅዱስ (Holy)',
                    'ተንሥኡ (Stand up)'
                ],
                insight: 'St. Paul writes in 1 Corinthians 14:16 that the congregation gives its assent by saying "Amen" to the thanksgiving.'
            },
            {
                id: 'qr_200_1', points: 200, minTier: 'hitsanat',
                prompt: 'When the Priest turns to bless the congregation and says "ሰላም ለኵልክሙ" (Peace be unto you all), what do the people respond?',
                answer: 'ምስለ መንፈስከ (And with your spirit)',
                options: [
                    'ምስለ መንፈስከ (And with your spirit)',
                    'እግዚኦ ተሣሃለነ (Lord have mercy upon us)',
                    'አሜን ሃሌ ሉያ (Amen Alleluia)',
                    'ብነ ኀበ እግዚአብሔር (We have lifted them up)'
                ],
                insight: '"ምስለ መንፈስከ" (msle menfeske) honors the Holy Spirit working through the priest\'s blessing.'
            },
            {
                id: 'qr_200_2', points: 200, minTier: 'st_arsema',
                prompt: 'When the Priest prays "እግዚአብሔር ምስለ ኵልክሙ" (The Lord be with you all), how do the people reply?',
                answer: 'ምስለ መንፈስከ (And with your spirit)',
                options: [
                    'ምስለ መንፈስከ (And with your spirit)',
                    'ቅዱስ ቅዱስ ቅዱስ (Holy, Holy, Holy)',
                    'እግዚኦ መሐረነ ክርስቶስ (O Lord Christ, have mercy)',
                    'ንሰግድ ለከ (We bow down to You)'
                ],
                insight: 'In the opening dialogue of the Anaphora, "The Lord be with you all" is answered with "And with your spirit."'
            },
            {
                id: 'qr_200_3', points: 200, minTier: 'st_arsema',
                prompt: 'When the Priest chants "ቅዱስ" (Holy) to begin the Trisagion in the Liturgy, what hymn does the congregation continue?',
                answer: 'ቅዱስ እግዚአብሔር፣ ቅዱስ ኃያል፣ ቅዱስ ሕያው ዘኢይመውት... (Holy God, Holy Mighty, Holy Immortal...)',
                options: [
                    'ቅዱስ እግዚአብሔር፣ ቅዱስ ኃያል፣ ቅዱስ ሕያው ዘኢይመውት... (Holy God, Holy Mighty, Holy Immortal...)',
                    'አቡነ ዘበሰማያት (Our Father in Heaven)',
                    'ነአምን በአሐዱ አምላክ (We believe in one God)',
                    'ተዓብዮ ነፍስየ ለእግዚአብሔር (My soul magnifies the Lord)'
                ],
                insight: 'The Trisagion (ቅዱስ እግዚአብሔር) proclaims Christ\'s Nativity, Baptism, Crucifixion, Resurrection, and Ascension.'
            },
            {
                id: 'qr_300_1', points: 300, minTier: 'st_arsema',
                prompt: 'Before the Anaphora begins, the Priest says "አንሥኡ አልባቢክሙ" (\'Ans\'u \'albabīkmu). What is he asking the congregation to do?',
                answer: 'Lift up your hearts',
                options: [
                    'Lift up your hearts',
                    'Bow your heads before the Lord',
                    'Open the gates of the church',
                    'Light the candles for the Gospel'
                ],
                insight: 'አልባብ (\'albab) is the plural of ልብ (heart/mind). We respond: "ብነ ኀበ እግዚአብሔር አምላክነ" (We have lifted them up unto the Lord our God).'
            },
            {
                id: 'qr_300_2', points: 300, minTier: 'st_arsema',
                prompt: 'When the Deacon proclaims "ንስግድ" (Nsgd — Let us bow down) or "ስግዱ ለእግዚአብሔር በፍርሃት" (Worship the Lord with fear), what do the people respond as they bow?',
                answer: 'ቅድሜከ እግዚኦ ንሰግድ ወንሴብሐከ (Before You, O Lord, we worship and glorify You)',
                options: [
                    'ቅድሜከ እግዚኦ ንሰግድ ወንሴብሐከ (Before You, O Lord, we worship and glorify You)',
                    'ብነ ኀበ እግዚአብሔር (We have lifted them up to God)',
                    'ርቱዕ ይደሉ (It is right, it is just)',
                    'ሰላም ለኪ ማርያም (Peace to you, Mary)'
                ],
                insight: 'Reverent prostration (ስግደት) unites our bodies and hearts in worship before the living God.'
            },
            {
                id: 'qr_300_3', points: 300, minTier: 'st_arsema',
                prompt: 'When the Priest calls out "በከመ ምሕረትከ አምላክነ" (According to Your mercy, O our God), how do the congregation finish that petition?',
                answer: 'ወአኮ በከመ አበሳነ (And NOT according to our sins!)',
                options: [
                    'ወአኮ በከመ አበሳነ (And NOT according to our sins!)',
                    'ምስለ መንፈስከ (And with your spirit)',
                    'እስመ ለዓለም ምሕረቱ (For His mercy endures forever)',
                    'አሐዱ አብ ቅዱስ (One is the Holy Father)'
                ],
                insight: 'We cry out three times asking God to judge us by His boundless mercy rather than our transgressions.'
            },
            {
                id: 'qr_400_1', points: 400, minTier: 'st_john',
                prompt: 'Complete the great Trinitarian response of the Qidase: "አሐዱ አብ ቅዱስ፣ አሐዱ ወልድ ቅዱስ፣ _______________"',
                answer: 'አሐዱ ውእቱ መንፈስ ቅዱስ (One is the Holy Spirit)',
                options: [
                    'አሐዱ ውእቱ መንፈስ ቅዱስ (One is the Holy Spirit)',
                    'ስብሐት ለአብ ወወልድ (Glory to the Father and the Son)',
                    'ቅዱስ እግዚአብሔር ጸባዖት (Holy Lord God of Sabaoth)',
                    'ለዓለመ ዓለም አሜን (Unto the age of ages, Amen)'
                ],
                insight: 'The clergy and people proclaim the holiness and unity of each Person of the Trinity before the readings and before Communion.'
            },
            {
                id: 'qr_400_2', points: 400, minTier: 'st_john',
                prompt: 'When the Priest proclaims Christ\'s Passion and Resurrection during the Anaphora ("ንዜኑ ሞተከ..."), what great acclamation do the people chant back?',
                answer: 'ንዜኑ ሞተከ እግዚኦ ወትንሣኤከ ቅድስተ... (We proclaim Your death, Lord, and Your holy Resurrection...)',
                options: [
                    'ንዜኑ ሞተከ እግዚኦ ወትንሣኤከ ቅድስተ... (We proclaim Your death, Lord, and Your holy Resurrection...)',
                    'እግዚኦ መሐረነ ክርስቶስ (O Lord Christ have mercy)',
                    'ሰላም ለኵልክሙ (Peace be unto you all)',
                    'ተንሥኡ ለጸሎት (Stand up for prayer)'
                ],
                insight: 'Grounded in 1 Corinthians 11:26, the assembly proclaims Christ\'s death, Resurrection, Ascension, and Second Coming.'
            },
            {
                id: 'qr_400_3', points: 400, minTier: 'st_john',
                prompt: 'When the Deacon cries "ተአምኁ በበይናቲክሙ በአምኃ ቅድሳት" (Greet one another with a holy salutation), what do the faithful do?',
                answer: 'Exchange the Sign/Kiss of Peace (bowing peacefully to those beside them) before the Anaphora',
                options: [
                    'Exchange the Sign/Kiss of Peace (bowing peacefully to those beside them) before the Anaphora',
                    'Sit down for the sermon',
                    'Line up immediately for Holy Communion',
                    'Read the Old Testament lesson aloud'
                ],
                insight: 'Following Matthew 5:23–24, we reconcile in peace with our brothers and sisters before offering the Eucharistic sacrifice.'
            },
            {
                id: 'qr_500_1', points: 500, minTier: 'st_john',
                prompt: 'When the Priest chants "አእኵትዎ ለአምላክነ" (Give thanks unto our God), the people respond "ርቱዕ ይደሉ" (Rtu\'i ydelu). What does "ርቱዕ ይደሉ" mean?',
                answer: 'It is right, it is just (fitting/worthy)',
                options: [
                    'It is right, it is just (fitting/worthy)',
                    'According to Your mercy, O Lord',
                    'Remember us in Your Kingdom',
                    'We believe in One God'
                ],
                insight: 'ርቱዕ (right/straight — the Ge\'ez root of "Orthodox": ርቱዐ ሃይማኖት!) + ይደሉ (it is worthy/just).'
            },
            {
                id: 'qr_500_2', points: 500, minTier: 'st_john',
                prompt: 'Right before Holy Communion, the Priest elevates the Holy Bread and proclaims "ቅድሳት ለቅዱሳን" (Ḳdsat leḳdusan). What does this mean?',
                answer: 'Holy things for the holy!',
                options: [
                    'Holy things for the holy!',
                    'Let us attend in wisdom!',
                    'The doors, the doors in wisdom!',
                    'Blessed is He who comes in the name of the Lord!'
                ],
                insight: 'The congregation humbly responds "አሐዱ አብ ቅዱስ..." confessing that God alone is holy by nature, and He makes us holy by grace.'
            },
            {
                id: 'qr_500_3', points: 500, minTier: 'st_john',
                prompt: 'After the Priest declares "ነአምን ከመ ዝንቱ ውእቱ በአማን" (We believe that this is truly His Body and Blood), what do the people affirm?',
                answer: 'አሜን አሜን አሜን ነአምን ወንትአመን... (Amen, Amen, Amen! We believe and we confess; we glorify You, O our Lord and our God)',
                options: [
                    'አሜን አሜን አሜን ነአምን ወንትአመን... (Amen, Amen, Amen! We believe and we confess; we glorify You, O our Lord and our God)',
                    'ብነ ኀበ እግዚአብሔር (We have lifted our hearts to God)',
                    'ምስለ መንፈስከ (And with your spirit)',
                    'በሰላም ንሑር (Let us depart in peace)'
                ],
                insight: 'The triple Amen confirms the Church\'s unwavering faith in the Real Presence of Christ\'s Body and Blood.'
            }
        ],
        daily_prayers: [
            {
                id: 'dp_100_1', points: 100, minTier: 'hitsanat',
                prompt: 'Which daily prayer begins with the words "አአትብ ገጽየ ወኵለንታየ በትእምርተ መስቀል"?',
                answer: 'The Sign of the Cross (Daily Prayer opening)',
                options: [
                    'The Sign of the Cross (Daily Prayer opening)',
                    'The Nicene Creed (ጸሎተ ሃይማኖት)',
                    'The Praise of Mary (ውዳሴ ማርያም)',
                    'Sunset Prayer (ጸሎተ ሠርክ)'
                ],
                insight: '"I seal my face and all of myself with the sign of the Cross."'
            },
            {
                id: 'dp_100_2', points: 100, minTier: 'hitsanat',
                prompt: 'In "The Greeting of St. Gabriel" (በሰላመ ቅዱስ ገብርኤል), which Archangel brought the joyful greeting "Rejoice, O full of grace" to the Virgin Mary?',
                answer: 'Archangel St. Gabriel (ቅዱስ ገብርኤል)',
                options: [
                    'Archangel St. Gabriel (ቅዱስ ገብርኤል)',
                    'Archangel St. Michael (ቅዱስ ሚካኤል)',
                    'Archangel St. Raphael (ቅዱስ ሩፋኤል)',
                    'Archangel St. Uriel (ቅዱስ ዑራኤል)'
                ],
                insight: 'Based on Luke 1:28, we pray "በሰላመ ቅዱስ ገብርኤል መልአክ፣ ኦ እግዝእትየ ማርያም ሰላም ለኪ."'
            },
            {
                id: 'dp_100_3', points: 100, minTier: 'hitsanat',
                prompt: 'Which prayer did Jesus Christ Himself teach His disciples when they asked Him, "Lord, teach us to pray"?',
                answer: 'The Lord\'s Prayer — Our Father (አቡነ ዘበሰማያት)',
                options: [
                    'The Lord\'s Prayer — Our Father (አቡነ ዘበሰማያት)',
                    'The Nicene Creed (ጸሎተ ሃይማኖት)',
                    'The Gate of Light (አንቀጸ ብርሃን)',
                    'The Prayer of Manasseh'
                ],
                insight: 'Recorded in Matthew 6:9–13 and Luke 11:2–4, "አቡነ ዘበሰማያት" anchors every Orthodox prayer service.'
            },
            {
                id: 'dp_200_1', points: 200, minTier: 'st_arsema',
                prompt: 'In Daily Prayer, before whom do we renounce Satan ("እክሕደከ ፀርየ ሰይጣን") as our mother and witness?',
                answer: 'This Holy Church, whose witness is Mary of Zion (ማርያም ጽዮን)',
                options: [
                    'This Holy Church, whose witness is Mary of Zion (ማርያም ጽዮን)',
                    'The Four Evangelists Matthew, Mark, Luke, and John',
                    'King David and King Solomon',
                    'The Nine Saints of Ethiopia'
                ],
                insight: '"በቅድመ ዛቲ እምየ ቅድስት ቤተ ክርስቲያን እንተ ይእቲ ስምዕየ ማርያም ጽዮን" — In front of my mother, this holy Church, who is my witness, Mary of Zion.'
            },
            {
                id: 'dp_200_2', points: 200, minTier: 'st_arsema',
                prompt: 'Which prayer in Daily Prayer begins with "ነአኵተከ እግዚኦ ወንሴብሐከ" (We thank You, O Lord, and we glorify You)?',
                answer: 'The Prayer of Thanksgiving (ጸሎተ አኰቴት)',
                options: [
                    'The Prayer of Thanksgiving (ጸሎተ አኰቴት)',
                    'The Nicene Creed (ጸሎተ ሃይማኖት)',
                    'The Seraphic Hymn (ቅዱስ ቅዱስ ቅዱስ)',
                    'The Magnificat (ተዓብዮ ነፍስየ)'
                ],
                insight: 'Before asking God for anything, Orthodox prayer begins with gratitude for His mercy and protection.'
            },
            {
                id: 'dp_200_3', points: 200, minTier: 'st_arsema',
                prompt: 'Whose song of praise from Luke 1:46–55 begins "My soul magnifies the Lord, and my spirit has rejoiced in God my Savior" ("ተዓብዮ ነፍስየ ለእግዚአብሔር")?',
                answer: 'Our Lady the Virgin Mary (when visiting St. Elizabeth)',
                options: [
                    'Our Lady the Virgin Mary (when visiting St. Elizabeth)',
                    'Hannah, mother of Prophet Samuel',
                    'King David in the wilderness',
                    'St. Simeon the Elder in the Temple'
                ],
                insight: 'The Magnificat is prayed daily after the Praise of Mary as the song of the Mother of God.'
            },
            {
                id: 'dp_300_1', points: 300, minTier: 'st_arsema',
                prompt: 'Which 4th-century Syrian saint is traditionally credited with composing the 7-day "Praise of Mary" (ውዳሴ ማርያም / Weddase Maryam)?',
                answer: 'St. Ephrem the Syrian (ቅዱስ ኤፍሬም ሶርያዊ)',
                options: [
                    'St. Ephrem the Syrian (ቅዱስ ኤፍሬም ሶርያዊ)',
                    'St. Yared the Melodist (ቅዱስ ያሬድ)',
                    'St. Athanasius of Alexandria (ቅዱስ አትናቴዎስ)',
                    'Abba Giyorgis of Gascha (አባ ጊዮርጊስ ዘጋሥጫ)'
                ],
                insight: 'Known as the "Harp of the Holy Spirit," St. Ephrem composed the daily praises of the Theotokos.'
            },
            {
                id: 'dp_300_2', points: 300, minTier: 'st_arsema',
                prompt: 'What is the English meaning of "አንቀጸ ብርሃን" (Anqetse Birhan), the poetic hymn to Our Lady Mary traditionally prayed right after Wudase Maryam?',
                answer: 'The Gate of Light',
                options: [
                    'The Gate of Light',
                    'The Mountain of Mercy',
                    'The Crown of Glory',
                    'The River of Life'
                ],
                insight: 'Inspired by Ezekiel 44:1–2 (the closed eastern gate through which only the Lord entered), St. Yared calls Mary "The Gate of Light."'
            },
            {
                id: 'dp_300_3', points: 300, minTier: 'st_arsema',
                prompt: 'Which Ethiopian saint composed "ይዌድስዋ መላእክት ለማርያም" (The Angels Praise Mary), prayed after Wudase Maryam and Anqetse Birhan?',
                answer: 'Abba Giyorgis of Gascha (አባ ጊዮርጊስ ዘጋሥጫ / ኢትዮጵያዊ)',
                options: [
                    'Abba Giyorgis of Gascha (አባ ጊዮርጊስ ዘጋሥጫ / ኢትዮጵያዊ)',
                    'St. Frumentius (Abba Selama)',
                    'St. Tekle Haymanot',
                    'St. Moses the Black'
                ],
                insight: 'The opening Ge\'ez rubric explicitly names him: "ይዌድስዋ መላእክት ለማርያም ዘደረሰ አባ ጊዮርጊስ ኢትዮጵያዊ."'
            },
            {
                id: 'dp_400_1', points: 400, minTier: 'st_john',
                prompt: 'In the Nicene Creed (ጸሎተ ሃይማኖት), how do we confess the Son\'s relationship to the Father in Ge\'ez: "ብርሃን ዘእምብርሃን፣ አምላክ ዘእምአምላክ ዘበአማን"?',
                answer: 'Light from Light, True God from True God',
                options: [
                    'Light from Light, True God from True God',
                    'Creator of heaven and earth, visible and invisible',
                    'Who for us men and for our salvation came down',
                    'And we look for the resurrection of the dead'
                ],
                insight: 'ብርሃን (Light) + ዘእምብርሃን (which is from Light), confessing that Christ is consubstantial with the Father.'
            },
            {
                id: 'dp_400_2', points: 400, minTier: 'st_john',
                prompt: 'At which two Ecumenical Councils (in 325 AD and 381 AD) was the Nicene Creed ("ጸሎተ ሃይማኖት") formulated?',
                answer: 'Nicaea (325 AD) and Constantinople (381 AD)',
                options: [
                    'Nicaea (325 AD) and Constantinople (381 AD)',
                    'Jerusalem (50 AD) and Antioch (268 AD)',
                    'Alexandria (400 AD) and Aksum (520 AD)',
                    'Rome (180 AD) and Carthage (397 AD)'
                ],
                insight: 'The 318 Fathers at Nicaea defended Christ\'s full Divinity, and the 150 Fathers at Constantinople completed the confession of the Holy Spirit.'
            },
            {
                id: 'dp_400_3', points: 400, minTier: 'st_john',
                prompt: 'In the Seraphic Hymn of Daily Prayer ("ቅዱስ ቅዱስ ቅዱስ እግዚአብሔር ጸባዖት"), which Old Testament prophet heard the six-winged Seraphim chanting this around God\'s throne?',
                answer: 'Prophet Isaiah (Isaiah 6:3)',
                options: [
                    'Prophet Isaiah (Isaiah 6:3)',
                    'Prophet Jonah',
                    'Prophet Jeremiah',
                    'Prophet Amos'
                ],
                insight: 'In Isaiah 6:3, the Seraphim cry "Holy, Holy, Holy is the Lord of Sabaoth; heaven and earth are full of the holiness of Your glory."'
            },
            {
                id: 'dp_500_1', points: 500, minTier: 'st_john',
                prompt: 'In the Lord\'s Prayer, what does "ኢትአብአነ እግዚኦ ውስተ መንሱት" (\'īt\'ab\'ane \'igzī\'o wste mensut) ask of God?',
                answer: 'Lead us not, O Lord, into temptation',
                options: [
                    'Lead us not, O Lord, into temptation',
                    'Forgive us our trespasses and sins',
                    'Give us today our daily bread',
                    'Deliver us from the evil one'
                ],
                insight: 'መንሱት (mensut) means temptation/trial, and ኢትአብአነ means "do not let us enter."'
            },
            {
                id: 'dp_500_2', points: 500, minTier: 'st_john',
                prompt: 'In "I Worship the Father..." (እሰግድ ለአብ ወወልድ ወመንፈስ ቅዱስ), what phrase summarizes how we bow to the Trinity without separating the Three Persons?',
                answer: '"I worship One while being Three, and Three while being One" (እንዘ አሐዱ ሠለስቱ ወእንዘ ሠለስቱ አሐዱ)',
                options: [
                    '"I worship One while being Three, and Three while being One" (እንዘ አሐዱ ሠለስቱ ወእንዘ ሠለስቱ አሐዱ)',
                    '"I worship the Father first, then the angels"',
                    '"I worship in the morning and rest at night"',
                    '"I worship in silence without words"'
                ],
                insight: 'This concise Ge\'ez confession guards against both tritheism (three gods) and modalism (blurring the Persons).'
            },
            {
                id: 'dp_500_3', points: 500, minTier: 'st_john',
                prompt: 'In Wudase Maryam, what Old Testament miracle on Mount Sinai — a bush burning with fire yet not consumed — prefigures the Virgin Mary bearing the fire of Divinity?',
                answer: 'The Burning Bush seen by Prophet Moses (Exodus 3:2)',
                options: [
                    'The Burning Bush seen by Prophet Moses (Exodus 3:2)',
                    'The Parting of the Red Sea',
                    'The Bronze Serpent in the wilderness',
                    'The Tower of Babel'
                ],
                insight: 'Just as the bush held uncreated fire without burning up, St. Mary carried the incarnate God in her womb unharmed.'
            }
        ],
        liturgy_order: [
            {
                id: 'lo_100_1', points: 100, minTier: 'hitsanat',
                prompt: 'During the Divine Liturgy, for which Scripture reading do all the people stand while holding lighted candles/tapers as Christ\'s own words are proclaimed?',
                answer: 'The Holy Gospel (ወንጌል ቅዱስ)',
                options: [
                    'The Holy Gospel (ወንጌል ቅዱስ)',
                    'The Pauline Epistle (መልእክተ ጳውሎስ)',
                    'The Universal Epistle (መልእክተ ካልእ)',
                    'The Acts of the Apostles (ግብረ ሐዋርያት)'
                ],
                insight: 'Candles are lit during the Gospel to show that Christ is the Light of the World.'
            },
            {
                id: 'lo_100_2', points: 100, minTier: 'hitsanat',
                prompt: 'What is the special small building beside an Ethiopian Orthodox church where the Eucharistic Bread (ኅብስተ ቍርባን) is freshly baked before the Liturgy?',
                answer: 'Bethlehem (ቤተ ልሔም — "House of Bread")',
                options: [
                    'Bethlehem (ቤተ ልሔም — "House of Bread")',
                    'Nazareth (ናዝሬት)',
                    'Galilee (ገሊላ)',
                    'Bethany (ቢታንያ)'
                ],
                insight: 'Named after the birthplace of Christ ("House of Bread"), the Eucharist is baked prayerfully in the church\'s Bethlehem.'
            },
            {
                id: 'lo_100_3', points: 100, minTier: 'hitsanat',
                prompt: 'In which part of the Ethiopian Orthodox church does the Tabot (Ark) rest and where do the Priest and Deacons consecrate the Eucharist?',
                answer: 'The Holy of Holies / Sanctuary (መቅደስ / Mekdes)',
                options: [
                    'The Holy of Holies / Sanctuary (መቅደስ / Mekdes)',
                    'The outer courtyard only',
                    'The bell tower (ደወል)',
                    'The library room'
                ],
                insight: 'Traditional EOTC churches mirror Solomon\'s Temple with three concentric zones: Qene Mahlet, Qiddist, and Mekdes.'
            },
            {
                id: 'lo_200_1', points: 200, minTier: 'st_arsema',
                prompt: 'How many New Testament Epistles + Acts readings precede the Misbak Psalm and Gospel in every EOTC Divine Liturgy?',
                answer: 'Three readings (Pauline Epistle, Universal Epistle, and Acts of the Apostles)',
                options: [
                    'Three readings (Pauline Epistle, Universal Epistle, and Acts of the Apostles)',
                    'One reading (only the Pauline Epistle)',
                    'Two readings (Old Testament and Epistle)',
                    'Five readings'
                ],
                insight: 'Every Qidase includes the Pauline Epistle, Universal Epistle, and Acts before the Misbak and Gospel.'
            },
            {
                id: 'lo_200_2', points: 200, minTier: 'st_arsema',
                prompt: 'During the Divine Liturgy, who reads the Pauline Epistle and the Universal Epistle to the congregation?',
                answer: 'The Deacons (Chief Deacon reads Pauline; Assistant Deacon reads Universal)',
                options: [
                    'The Deacons (Chief Deacon reads Pauline; Assistant Deacon reads Universal)',
                    'Only the Bishop',
                    'The Choir members together',
                    'Only the Chief Priest'
                ],
                insight: 'In EOTC liturgical order, the Deacons proclaim the two Epistles, the Assistant Priest reads Acts, and the Chief Priest proclaims the Gospel.'
            },
            {
                id: 'lo_200_3', points: 200, minTier: 'st_arsema',
                prompt: 'Why does the Priest wash his hands ("ሕፅበተ እድ") right before the Anaphora while praying Psalm 25:6 ("I will wash my hands in innocence")?',
                answer: 'To symbolize spiritual purity before offering the Holy Sacrifice and remind everyone to approach with a pure heart',
                options: [
                    'To symbolize spiritual purity before offering the Holy Sacrifice and remind everyone to approach with a pure heart',
                    'Because the Liturgy has already ended',
                    'To prepare water for Baptism',
                    'To bless the church bells'
                ],
                insight: 'During the Washing of Hands (Order of the Liturgy 4-48), the Deacon also warns the congregation to stand in reverence.'
            },
            {
                id: 'lo_300_1', points: 300, minTier: 'st_arsema',
                prompt: 'What is the "Misbak" (ምስባክ) in the Divine Liturgy?',
                answer: 'A prophetic Psalm chant (2–3 verses) sung between Acts and the Holy Gospel',
                options: [
                    'A prophetic Psalm chant (2–3 verses) sung between Acts and the Holy Gospel',
                    'The closing blessing given by the Priest at dismissal',
                    'The Eucharistic bread prepared in the Bethlehem house',
                    'The curtain of the sanctuary'
                ],
                insight: 'The Deacon chants the Misbak line-by-line from the Psalms of David, and the congregation repeats each line.'
            },
            {
                id: 'lo_300_2', points: 300, minTier: 'st_arsema',
                prompt: 'Which prayer service ("ጸሎተ ኪዳን") is prayed before the Liturgy of the Word, honoring the covenant Christ gave His Apostles after the Resurrection?',
                answer: 'The Prayer of the Covenant (Kidan)',
                options: [
                    'The Prayer of the Covenant (Kidan)',
                    'The Prayer of Penitence',
                    'The Melk\'a Kwirban',
                    'The Blessing of Water'
                ],
                insight: 'The Prayer of the Covenant (Kidan) has three appointed times: Midnight, Morning, and Evening.'
            },
            {
                id: 'lo_300_3', points: 300, minTier: 'st_arsema',
                prompt: 'After the Holy Gospel and the Litanies, which universal summary of Christian faith do the congregation recite together before the Anaphora?',
                answer: 'The Nicene Creed (ጸሎተ ሃይማኖት)',
                options: [
                    'The Nicene Creed (ጸሎተ ሃይማኖት)',
                    'The Song of Solomon',
                    'The Genealogy of Matthew',
                    'The Ten Commandments only'
                ],
                insight: 'We confess the Nicene Creed together to affirm unity in the Orthodox faith before entering the Eucharistic Mystery.'
            },
            {
                id: 'lo_400_1', points: 400, minTier: 'st_john',
                prompt: 'Which Anaphora (ፍሬ ቅዳሴ) is the foundational first Eucharistic prayer in the EOTC Liturgy book (መጽሐፈ ቅዳሴ)?',
                answer: 'The Anaphora of the Apostles (ቅዳሴ ሐዋርያት)',
                options: [
                    'The Anaphora of the Apostles (ቅዳሴ ሐዋርያት)',
                    'The Anaphora of St. Cyril (ቅዳሴ ቄርሎስ)',
                    'The Anaphora of St. Gregory (ቅዳሴ ጎርጎርዮስ)',
                    'The Anaphora of St. James of Serugh (ቅዳሴ ያዕቆብ ዘሥሩግ)'
                ],
                insight: 'The EOTC preserves 14 official Anaphoras, beginning with the Anaphora of the Apostles (ዘሐዋርያት).'
            },
            {
                id: 'lo_400_2', points: 400, minTier: 'st_john',
                prompt: 'How many official Anaphoras (ፍሬ ቅዳሴያት) are preserved in the canonical Ethiopian Orthodox Missal (መጽሐፈ ቅዳሴ)?',
                answer: '14 official Anaphoras',
                options: ['14 official Anaphoras', '3 official Anaphoras', '7 official Anaphoras', '24 official Anaphoras'],
                insight: 'No other ancient Christian tradition preserves as many active Eucharistic Anaphoras — 14 rich prayers for feasts and fasts!'
            },
            {
                id: 'lo_400_3', points: 400, minTier: 'st_john',
                prompt: 'What happens during the Epiclesis (invocation of the Holy Spirit) at the heart of every Anaphora?',
                answer: 'The Priest invokes the Holy Spirit to descend upon the bread and wine and change them into the true Body and Blood of Christ',
                options: [
                    'The Priest invokes the Holy Spirit to descend upon the bread and wine and change them into the true Body and Blood of Christ',
                    'The Deacons extinguish all candles in the church',
                    'The Catechumens read the Pauline Epistle',
                    'The Choir distributes blessed bread (ጸበል)'
                ],
                insight: 'As the Priest prays "Send Your Holy Spirit upon this bread and cup," the church enters the sacred mystery of consecration.'
            },
            {
                id: 'lo_500_1', points: 500, minTier: 'st_john',
                prompt: 'Who composed the Anaphora of Our Lady Mary (ቅዳሴ ማርያም — "አኰቴተ ቍርባን ዘእግዝእትነ ማርያም") through the Holy Spirit?',
                answer: 'Abba Heryacos (Cyriacus), Bishop of the Province of Behnesa',
                options: [
                    'Abba Heryacos (Cyriacus), Bishop of the Province of Behnesa',
                    'St. Dioscorus of Alexandria',
                    'St. John Chrysostom',
                    'St. Basil the Great'
                ],
                insight: 'The opening stanza of Qidase Maryam explicitly names "አባ ሕርያቆስ ኤጲስቆጶስ ዘሀገረ ብህንሳ" (Abba Heryacos, Bishop of Behnesa).'
            },
            {
                id: 'lo_500_2', points: 500, minTier: 'st_john',
                prompt: 'What is the "Melk\'a Kwirban" (መልክአ ቍርባን), chanted right before Holy Communion in the EOTC Qidase?',
                answer: 'A poetic hymn of adoration and repentance addressed directly to Christ present in the Holy Eucharist',
                options: [
                    'A poetic hymn of adoration and repentance addressed directly to Christ present in the Holy Eucharist',
                    'The vesting prayer for the Subdeacon',
                    'The list of fasting days in the Ethiopian calendar',
                    'The opening psalm of Matins'
                ],
                insight: 'Melk\'a Kwirban prepares the faithful\'s hearts with awe, humility, and "O Lord, have compassion on us, Christ" before receiving Communion.'
            },
            {
                id: 'lo_500_3', points: 500, minTier: 'st_john',
                prompt: 'Why is the Ethiopian Orthodox Liturgy divided into "Ser\'ate Qidase" (Order of the Liturgy) and "Fire Qidase" (Fruit/Anaphora of the Liturgy)?',
                answer: 'Ser\'ate Qidase is the shared preparatory & Scripture half, while Fire Qidase changes according to the feast day (one of the 14 Anaphoras)',
                options: [
                    'Ser\'ate Qidase is the shared preparatory & Scripture half, while Fire Qidase changes according to the feast day (one of the 14 Anaphoras)',
                    'Ser\'ate Qidase is only for Saturdays and Fire Qidase is only for Sundays',
                    'Ser\'ate Qidase is in Amharic and Fire Qidase is in Greek',
                    'Ser\'ate Qidase is prayed after Communion'
                ],
                insight: 'Like a tree and its fruit, the invariant Order (ሥርዓተ ቅዳሴ) leads into the chosen Anaphora (ፍሬ ቅዳሴ) for the day.'
            }
        ],
        loanwords: [
            {
                id: 'lw_100_1', points: 100, minTier: 'hitsanat',
                prompt: 'The word "ሃሌ ሉያ" (Halé Luya) comes into Ge\'ez from Hebrew. What does it mean in English?',
                answer: 'Praise the Lord (ስብሐት ለእግዚአብሔር)',
                options: [
                    'Praise the Lord (ስብሐት ለእግዚአብሔር)',
                    'Lord have mercy (እግዚኦ ተሣሃለነ)',
                    'Peace be with you (ሰላም ለኵልክሙ)',
                    'God is with us (እግዚአብሔር ምስሌነ)'
                ],
                insight: 'In native Ge\'ez, "ሃሌ ሉያ" is translated as "ስብሐት ለእግዚአብሔር" (Glory/Praise to the Lord).'
            },
            {
                id: 'lw_100_2', points: 100, minTier: 'hitsanat',
                prompt: 'The sacred Hebrew name "አማኑኤል" (Emmanuel), proclaimed at Christmas and in the Liturgy, means what in English?',
                answer: 'God with us (እግዚአብሔር ምስሌነ)',
                options: [
                    'God with us (እግዚአብሔር ምስሌነ)',
                    'King of Peace',
                    'Messenger of Light',
                    'Shepherd of Israel'
                ],
                insight: 'Prophesied in Isaiah 7:14 and Matthew 1:23, Emmanuel means "God is with us" (እግዚአብሔር ምስሌነ).'
            },
            {
                id: 'lw_100_3', points: 100, minTier: 'hitsanat',
                prompt: 'What does the Hebrew palm-branch acclamation "ሆሣዕና" (Hosanna), sung on Palm Sunday and in the Sanctus, literally mean?',
                answer: 'Save us, we pray! (አድኅን ናሁ)',
                options: [
                    'Save us, we pray! (አድኅን ናሁ)',
                    'Peace on earth',
                    'Holy, Holy, Holy',
                    'Give us daily bread'
                ],
                insight: 'From Psalm 117:25 LXX (118:25 KJV), "Hosanna in the highest" means "Save now, O Lord!"'
            },
            {
                id: 'lw_200_1', points: 200, minTier: 'st_arsema',
                prompt: 'From which ancient language does the liturgical chant "ኪርያላይሶን" (Kyrie eleison — Lord have mercy) originate?',
                answer: 'Greek (Κύριε ἐλέησον)',
                options: ['Greek (Κύριε ἐλέησον)', 'Latin', 'Syriac', 'Sabaean'],
                insight: 'ኪርያላይሶን comes from Greek Κύριε ἐλέησον, corresponding to Ge\'ez "እግዚኦ ተሣሃለነ".'
            },
            {
                id: 'lw_200_2', points: 200, minTier: 'st_arsema',
                prompt: 'The Ge\'ez word "ክርስቶስ" (Krstos — Christ) comes from Greek "Χριστός". What does it mean (and what is its Hebrew twin "Messiah")?',
                answer: 'The Anointed One (መሲሕ / ቅቡዕ)',
                options: [
                    'The Anointed One (መሲሕ / ቅቡዕ)',
                    'The Firstborn',
                    'The Judge of All',
                    'The Good Shepherd'
                ],
                insight: 'Christ (Greek) and Messiah (Hebrew) both mean "Anointed One" — in native Ge\'ez, ቅቡዕ (ḳbu\'i).'
            },
            {
                id: 'lw_200_3', points: 200, minTier: 'st_arsema',
                prompt: 'From which ancient language does the title "ዲያቆን" (Dīyaḳon — Deacon, meaning "servant/minister") enter Ge\'ez?',
                answer: 'Greek (διάκονος — diakonos)',
                options: ['Greek (διάκονος — diakonos)', 'Hebrew', 'Latin', 'Coptic'],
                insight: 'Greek διάκονος (servant/helper) became Ge\'ez ዲያቆን — corresponding to native Ge\'ez ላእክ (minister/servant).'
            },
            {
                id: 'lw_300_1', points: 300, minTier: 'st_arsema',
                prompt: 'The Ge\'ez word "ወንጌል" (Wengél) comes from the Greek "εὐαγγέλιον" (evangelion). What is its native Ge\'ez equivalent meaning "Good News"?',
                answer: 'ብሥራት (Bsrat — Good News / Annunciation)',
                options: ['ብሥራት (Bsrat — Good News / Annunciation)', 'ሕግ (Ḥgg — Law)', 'መባዕ (Meba\' — Offering)', 'ናዛዚ (Nazazī — Comforter)'],
                insight: 'ብሥራት (Bsrat) is the native Ge\'ez word for Good News / Gospel.'
            },
            {
                id: 'lw_300_2', points: 300, minTier: 'st_arsema',
                prompt: 'In "ቅዱስ ቅዱስ ቅዱስ እግዚአብሔር ጸባዖት", what does the Hebrew loanword "ጸባዖት" (Tseba\'ot / Sabaoth) mean?',
                answer: 'Of Hosts / Heavenly Armies (እግዚአ ኃያላን)',
                options: [
                    'Of Hosts / Heavenly Armies (እግዚአ ኃያላን)',
                    'Of Light and Fire',
                    'Of Eternal Mercy',
                    'Of the Seven Heavens'
                ],
                insight: 'Hebrew Tsəva\'ot ("armies/hosts") names God as Commander of all the angelic hosts of heaven.'
            },
            {
                id: 'lw_300_3', points: 300, minTier: 'st_arsema',
                prompt: 'The Ge\'ez word "ቍርባን" (Kwirban / Qurban — Eucharist/Offering) comes from Hebrew/Aramaic "Korban". What does it literally mean?',
                answer: 'An offering / gift brought near to God (መሥዋዕት / መባዕ)',
                options: [
                    'An offering / gift brought near to God (መሥዋዕት / መባዕ)',
                    'A golden crown',
                    'A sacred candle',
                    'A pilgrimage journey'
                ],
                insight: 'From the Semitic root q-r-b ("to draw near"), Qurban is the sacred offering that draws humanity near to God.'
            },
            {
                id: 'lw_400_1', points: 400, minTier: 'st_john',
                prompt: 'In the Divine Liturgy, the Holy Spirit is called "ጳራቅሊጦስ" (Paraḳlīṭos, from Greek Παράκλητος). What is the native Ge\'ez word for the Comforter/Consoler?',
                answer: 'ናዛዚ (Nazazī)',
                options: ['ናዛዚ (Nazazī)', 'መድኃኒት (Medhanīt)', 'ሊቀ ካህናት (Līḳe Kahnat)', 'ጸባዖት (Tseba\'ot)'],
                insight: 'In Ge\'ez, ናዛዚ (Nazazī, from ነዘዘ - to comfort/console) translates Paraclete.'
            },
            {
                id: 'lw_400_2', points: 400, minTier: 'st_john',
                prompt: 'The Greek loanword "ኤጲስቆጶስ" (Epīskoṗos — Bishop) literally means "overseer / guardian". What native Ge\'ez title shares this pastoral meaning?',
                answer: 'መጋቢ / ጠባቂ (Steward / Guardian)',
                options: [
                    'መጋቢ / ጠባቂ (Steward / Guardian)',
                    'መዘምር (Chanter)',
                    'ጸሐፊ (Scribe)',
                    'ነቢይ (Prophet)'
                ],
                insight: 'Greek ἐπίσκοπος (epi = over + skopos = watcher) entered Ge\'ez directly from the early Church of Alexandria.'
            },
            {
                id: 'lw_400_3', points: 400, minTier: 'st_john',
                prompt: 'The Greek liturgical word "Anaphora" (ἀναφορά) literally means "lifting up / offering up". What is its Ge\'ez name in the Missal?',
                answer: 'አኰቴተ ቍርባን (Offering of Thanksgiving) / ፍሬ ቅዳሴ',
                options: [
                    'አኰቴተ ቍርባን (Offering of Thanksgiving) / ፍሬ ቅዳሴ',
                    'መጽሐፈ ሰዓታት (Book of the Hours)',
                    'ውዳሴ ማርያም (Praise of Mary)',
                    'መዝሙረ ዳዊት (Psalter of David)'
                ],
                insight: 'Every Anaphora in the Ge\'ez Missal begins with "አኰቴተ ቍርባን" — the Eucharistic lifting-up of thanksgiving.'
            },
            {
                id: 'lw_500_1', points: 500, minTier: 'st_john',
                prompt: 'During the quiet prayers of the Qidase, the Priest says "አውሎግዮስ ጌርዮስ" (\'Awlogyos Géryos). What do these two Greek loanwords mean in Ge\'ez and English?',
                answer: 'ቡሩክ እግዚእ — Blessed Lord (εὐλόγιος κύριος)',
                options: [
                    'ቡሩክ እግዚእ — Blessed Lord (εὐλόγιος κύριος)',
                    'ቅዱስ አምላክ — Holy God (ἅγιος θεός)',
                    'ንጉሠ ነገሥት — King of Kings',
                    'አኰቴተ ቍርባን — Lifting up of the Offering'
                ],
                insight: 'አውሎግዮስ = εὐλόγιος (ቡሩክ / Blessed) and ጌርዮስ = κύριος (እግዚእ / Lord).'
            },
            {
                id: 'lw_500_2', points: 500, minTier: 'st_john',
                prompt: 'In Apostles-54 we pray "ወፈውሰነ በዝንቱ ጵርስፎራ" (Heal us by this Prosfora). What Greek loanword is "ጵርስፎራ" (Prsfora)?',
                answer: 'προσφορά (Prosphora — Eucharistic Oblation / Offering)',
                options: [
                    'προσφορά (Prosphora — Eucharistic Oblation / Offering)',
                    'προφήτης (Prophet)',
                    'πρεσβύτερος (Elder / Priest)',
                    'παράδεισος (Paradise)'
                ],
                insight: 'Greek προσφορά (offering/oblation) survives verbatim in the Ge\'ez Liturgy as ጵርስፎራ (Prsfora)!'
            },
            {
                id: 'lw_500_3', points: 500, minTier: 'st_john',
                prompt: 'In the Creed and Liturgy, the Aramaic/Syriac word "አባ" (\'Abba) is preserved alongside Ge\'ez "አብ". How is "አባ" still used in the EOTC today?',
                answer: 'As an affectionate, reverent title for monks, priests, and bishops (e.g., Abba Giyorgis, Abune Mathias)',
                options: [
                    'As an affectionate, reverent title for monks, priests, and bishops (e.g., Abba Giyorgis, Abune Mathias)',
                    'As the name of the church bell',
                    'As the Ge\'ez word for the Sunday Gospel',
                    'As the name of the fasting season'
                ],
                insight: 'Just as Christ prayed "Abba, Father" (Mark 14:36), Ethiopian Christianity honors spiritual fathers as "Abba" and "Abune" (Our Father).'
            }
        ],
        sacred_icons: [
            {
                id: 'si_100_1', points: 100, minTier: 'hitsanat',
                prompt: 'What do we call the intricate interwoven vine-and-lace border design ("ሐረግ" / Ḥārag) that frames sacred icons and pages in Ethiopian manuscripts?',
                answer: 'Hareg (ሐረግ — meaning "Vine")',
                options: ['Hareg (ሐረግ — meaning "Vine")', 'Kabba (ካባ)', 'Tsentsel (ጸናጽል)', 'Meqamia (መቋሚያ)'],
                insight: 'ሐረግ (Hareg) means "vine," reminding us of Christ\'s words in John 15:5: "I am the vine, you are the branches."'
            },
            {
                id: 'si_100_2', points: 100, minTier: 'hitsanat',
                prompt: 'In Ethiopian Orthodox icons of St. Michael the Archangel (ቅዱስ ሚካኤል), what two items is he often shown holding as leader of the heavenly hosts?',
                answer: 'A fiery sword (of justice/protection) and scales of mercy or a cross',
                options: [
                    'A fiery sword (of justice/protection) and scales of mercy or a cross',
                    'A fishing net and an oar',
                    'A shepherd\'s flute and a basket of loaves',
                    'A carpenter\'s hammer and saw'
                ],
                insight: 'St. Michael is the Chief of the Angels (ሊቀ መላእክት) who defends the faithful and intercedes for mercy.'
            },
            {
                id: 'si_100_3', points: 100, minTier: 'hitsanat',
                prompt: 'In traditional Ethiopian Orthodox icons of St. Mary "With Her Beloved Son" (ምስለ ፍቁር ወልዳ), who is Our Lady holding in her arms?',
                answer: 'The Christ Child (Jesus Christ), flanked by Archangels Michael and Gabriel',
                options: [
                    'The Christ Child (Jesus Christ), flanked by Archangels Michael and Gabriel',
                    'St. John the Baptist alone',
                    'King Solomon holding a scroll',
                    'The twelve Apostles in a boat'
                ],
                insight: 'In EOTC iconography, St. Mary always points to and holds her Beloved Son, flanked by Archangels Michael and Gabriel.'
            },
            {
                id: 'si_200_1', points: 200, minTier: 'st_arsema',
                prompt: 'In Ethiopian Orthodox iconography of the "Covenant of Mercy" (ኪዳነ ምሕረት / Kidane Mihret), what promise is Jesus Christ giving to His Mother St. Mary?',
                answer: 'That whoever calls upon her name, commemorates her, or builds a church in her name will receive mercy',
                options: [
                    'That whoever calls upon her name, commemorates her, or builds a church in her name will receive mercy',
                    'That the Ark of the Covenant will travel to Aksum',
                    'That St. Yared will compose the three modes of chant',
                    'That the Jordan River will part in two'
                ],
                insight: 'Celebrated on Yekatit 16, Kidane Mihret (Covenant of Mercy) is a central pillar of Ethiopian Orthodox devotion.'
            },
            {
                id: 'si_200_2', points: 200, minTier: 'st_arsema',
                prompt: 'In classic Ethiopian Orthodox icons, why are saints and angels always painted facing straight forward with large, luminous eyes (while wicked figures are painted in side profile)?',
                answer: 'Full-face eyes invite spiritual communion and show the saints\' inner light watching over us in prayer',
                options: [
                    'Full-face eyes invite spiritual communion and show the saints\' inner light watching over us in prayer',
                    'Because medieval artists forgot how to draw side profiles',
                    'Only to save yellow and red ink on parchment',
                    'Because church law forbade painting hats or crowns'
                ],
                insight: 'Ethiopian iconographic theology intentionally paints holy figures full-face so we meet their prayerful gaze directly.'
            },
            {
                id: 'si_200_3', points: 200, minTier: 'st_arsema',
                prompt: 'In icons of St. George of Lydda (ቅዱስ ጊዮርጊስ), what creature is he shown spearing from his white horse to rescue Birutawit?',
                answer: 'A dragon (symbolizing Satan and evil defeated by the Cross)',
                options: [
                    'A dragon (symbolizing Satan and evil defeated by the Cross)',
                    'A giant eagle',
                    'A sea whale',
                    'A lion in the desert'
                ],
                insight: 'St. George, the "Star of the Martyrs," represents the triumph of Christian faith over every demonic power.'
            },
            {
                id: 'si_300_1', points: 300, minTier: 'st_arsema',
                prompt: 'In the icon "Covenant of Mercy with Psalm 44," which Old Testament King and Psalmist is depicted playing the harp (በገና) beside St. Mary, quoting "Listen, my daughter, and see..."?',
                answer: 'King David (ንጉሥ ዳዊት)',
                options: ['King David (ንጉሥ ዳዊት)', 'Prophet Moses (ነቢይ ሙሴ)', 'Prophet Elijah (ነቢይ ኤልያስ)', 'King Ezana'],
                insight: 'King David, ancestor of the Virgin Mary, prophesies of her in Psalm 44:10–11 LXX (45:10–11 KJV): "ስምዒ ወለትየ ወርእዪ ወአጽምዒ እዝነኪ."'
            },
            {
                id: 'si_300_2', points: 300, minTier: 'st_arsema',
                prompt: 'Which three liturgical instruments are famously depicted in icons of St. Yared (ቅዱስ ያሬድ) chanting before Emperor Gebre Mesqel?',
                answer: 'Tsenatsil (sistrum), Kebero (drum), and Meqamia (prayer staff)',
                options: [
                    'Tsenatsil (sistrum), Kebero (drum), and Meqamia (prayer staff)',
                    'Violin, trumpet, and organ',
                    'Flute, cymbal, and bell only',
                    'Harp, lute, and tambourine'
                ],
                insight: 'St. Yared\'s liturgical instruments accompany Zema chant in the Qene Mahlet to this very day.'
            },
            {
                id: 'si_300_3', points: 300, minTier: 'st_arsema',
                prompt: 'What sacred material ("ብራና" / Branna) were ancient Ethiopian illuminated prayer books and Gospel manuscripts traditionally written on?',
                answer: 'Hand-prepared parchment made from animal skin (goatskin or calfskin)',
                options: [
                    'Hand-prepared parchment made from animal skin (goatskin or calfskin)',
                    'Bamboo wood panels',
                    'Clay tablets baked in kilns',
                    'Cotton paper imported from Europe'
                ],
                insight: 'Ethiopian scribes (ቁም ጸሐፊያን) prepared durable branna parchment and natural mineral/plant inks that have lasted centuries!'
            },
            {
                id: 'si_400_1', points: 400, minTier: 'st_john',
                prompt: 'In the Ethiopian icon of the Holy Trinity ("ሥላሴ ዘአብ ወወልድ ወመንፈስ ቅዱስ"), how is the mystery of the Trinity\'s Three-ness and Unity summarized in Ge\'ez/Amharic theology?',
                answer: 'Three in Person, Body, and Name (በገጽ በአካል በስም); One in Essence, Existence, and Divinity (በባሕርይ በህልውና በመለኮት)',
                options: [
                    'Three in Person, Body, and Name (በገጽ በአካል በስም); One in Essence, Existence, and Divinity (በባሕርይ በህልውና በመለኮት)',
                    'One Person appearing in three different historical ages',
                    'Three separate gods sharing one temple',
                    'Created one after another in time'
                ],
                insight: 'From the Silus Kidus caption: "ሦስትነታቸው በገጽ በአካል በስም ነው፤ አንድነታቸው በባሕርይ በህልውና በመለኮት ነው።"'
            },
            {
                id: 'si_400_2', points: 400, minTier: 'st_john',
                prompt: 'In Ethiopian illuminated manuscripts, why are the names of God, Jesus Christ, and St. Mary often written in bright red ink ("ቀይ ቀለም" / Rubrication)?',
                answer: 'To give visible honor to sacred names, speaker cues, and Christ\'s redeeming Blood',
                options: [
                    'To give visible honor to sacred names, speaker cues, and Christ\'s redeeming Blood',
                    'Because black ink was more expensive than red ink',
                    'To mark verses that should be skipped',
                    'Only to show page numbers'
                ],
                insight: 'Mount of Mercy continues this living Ethiopian manuscript tradition with its Rubrication setting!'
            },
            {
                id: 'si_400_3', points: 400, minTier: 'st_john',
                prompt: 'In the icon of the Holy Family\'s Flight into Egypt (ስደተ ማርያም), who accompanies St. Mary, the Christ Child, and St. Joseph on their three-year exile?',
                answer: 'Salome (ሰሎሜ) — often guided by Archangel Uriel or Gabriel',
                options: [
                    'Salome (ሰሎሜ) — often guided by Archangel Uriel or Gabriel',
                    'St. Peter and St. Paul',
                    'King Herod\'s soldiers',
                    'Prophet Daniel'
                ],
                insight: 'Commemorated during the Season of Flowers (ዘመነ ጽጌ, Meskerem 26 – Hidar 5), the Holy Family\'s exile is deeply beloved in the EOTC.'
            },
            {
                id: 'si_500_1', points: 500, minTier: 'st_john',
                prompt: 'In the 18th-century Gondarine manuscript icon of St. Ephrem on Thursday, what humble profession is the Syrian saint next to St. Ephrem practicing?',
                answer: 'A potter making clay vessels ("The Syrian Potter\'s Poems")',
                options: [
                    'A potter making clay vessels ("The Syrian Potter\'s Poems")',
                    'A fisherman mending nets on the Sea of Galilee',
                    'A blacksmith forging iron crosses',
                    'A shepherd tending sheep in Bethlehem'
                ],
                insight: 'From PEMM Story ID 14: St. Ephrem meets a humble Syrian potter who composes hymns to Our Lady while shaping clay!'
            },
            {
                id: 'si_500_2', points: 500, minTier: 'st_john',
                prompt: 'In the Gondarine icon of the Holy Trinity (ሥላሴ), why are the three identical venerable figures each shown holding a globe (orb of the world) in one hand?',
                answer: 'To show that Father, Son, and Holy Spirit are co-equal and co-eternal Creators who jointly sustain the entire universe',
                options: [
                    'To show that Father, Son, and Holy Spirit are co-equal and co-eternal Creators who jointly sustain the entire universe',
                    'To represent the three Wise Men bringing gifts',
                    'To show the sun, moon, and stars separately',
                    'To symbolize three earthly kingdoms'
                ],
                insight: 'This unique Ethiopian iconographic motif visually teaches Nicene co-equality of the Three Divine Persons.'
            },
            {
                id: 'si_500_3', points: 500, minTier: 'st_john',
                prompt: 'Which famous 6th-century illuminated Gospel books preserved in Tigray, Ethiopia are among the oldest surviving illustrated Christian manuscripts in the world?',
                answer: 'The Abba Garima Gospels (ወንጌለ አባ ገሪማ)',
                options: [
                    'The Abba Garima Gospels (ወንጌለ አባ ገሪማ)',
                    'The Book of Kells',
                    'The Codex Sinaiticus',
                    'The Lindisfarne Gospels'
                ],
                insight: 'Radiocarbon-dated to roughly 390–650 AD, the Abba Garima Gospels showcase Ethiopia\'s ancient Christian manuscript heritage.'
            }
        ],
        psalms_athanasius: [
            {
                id: 'pa_100_1', points: 100, minTier: 'hitsanat',
                prompt: 'What number do the Ethiopic numerals "፩", "፪", and "፫" represent?',
                answer: '1, 2, and 3',
                options: ['1, 2, and 3', '10, 20, and 30', '5, 6, and 7', '100, 200, and 300'],
                insight: '፩ = 1, ፪ = 2, ፫ = 3, ፬ = 4, ፭ = 5, ፮ = 6, ፯ = 7, ፰ = 8, ፱ = 9, ፲ = 10.'
            },
            {
                id: 'pa_100_2', points: 100, minTier: 'hitsanat',
                prompt: 'Which beloved Psalm begins "The Lord is my Shepherd; I shall not want" ("እግዚአብሔር ይርዕየኒ ወአልቦ ዘየኃጥአኒ")?',
                answer: 'Psalm 22 LXX (Psalm 23 KJV)',
                options: ['Psalm 22 LXX (Psalm 23 KJV)', 'Psalm 1', 'Psalm 150', 'Psalm 117'],
                insight: 'In the Ge\'ez/LXX Psalter, the Shepherd Psalm is Psalm 22 (መዝሙር ፳፪), corresponding to Psalm 23 in KJV/NKJV.'
            },
            {
                id: 'pa_100_3', points: 100, minTier: 'hitsanat',
                prompt: 'What numbers do the Ethiopic numerals "፯" and "፲" represent?',
                answer: '7 and 10',
                options: ['7 and 10', '4 and 8', '12 and 20', '50 and 100'],
                insight: '፯ = 7 (days of creation & canonical hours of prayer) and ፲ = 10 (Ten Commandments).'
            },
            {
                id: 'pa_200_1', points: 200, minTier: 'st_arsema',
                prompt: 'According to St. Athanasius\' Guide to the Psalms, which famous Psalm of repentance did King David pray when he repented before God ("Have mercy upon me, O God, according to Your lovingkindness")?',
                answer: 'Psalm 50 LXX (Psalm 51 KJV)',
                options: ['Psalm 50 LXX (Psalm 51 KJV)', 'Psalm 1', 'Psalm 150', 'Psalm 100'],
                insight: 'Psalm 50 (LXX/Ge\'ez) — "ተሣሃለኒ እግዚኦ በከመ ዓቢይ ምሕረትከ" — is prayed daily in Morning Prayer!'
            },
            {
                id: 'pa_200_2', points: 200, minTier: 'st_arsema',
                prompt: 'Which Psalm of protection ("He who dwells in the shelter of the Most High...") does the Church pray at bedtime and in times of fear?',
                answer: 'Psalm 90 LXX (Psalm 91 KJV)',
                options: ['Psalm 90 LXX (Psalm 91 KJV)', 'Psalm 15', 'Psalm 136', 'Psalm 1'],
                insight: 'Psalm 90 LXX ("ዘየኃድር በረድኤተ ልዑል") promises that God commands His angels to guard us in all our ways.'
            },
            {
                id: 'pa_200_3', points: 200, minTier: 'st_arsema',
                prompt: 'What number does the Ethiopic numeral "፲፪" represent (the number of the Holy Apostles)?',
                answer: '12 (፲ = 10 + ፪ = 2)',
                options: ['12 (፲ = 10 + ፪ = 2)', '21', '102', '22'],
                insight: 'Ethiopic numerals combine tens and ones side-by-side: ፲ (10) + ፪ (2) = ፲፪ (12).'
            },
            {
                id: 'pa_300_1', points: 300, minTier: 'st_arsema',
                prompt: 'What number does the Ethiopic numeral "፻" represent, and how many Psalms are in the Psalter of David ("መዝሙረ ዳዊት")?',
                answer: '፻ = 100 (and ፻፶ = 150 Psalms, plus Psalm 151 in the Ge\'ez/LXX canon!)',
                options: [
                    '፻ = 100 (and ፻፶ = 150 Psalms, plus Psalm 151 in the Ge\'ez/LXX canon!)',
                    '፻ = 50 (and 75 Psalms)',
                    '፻ = 10 (and 66 Psalms)',
                    '፻ = 1,000'
                ],
                insight: 'In Ge\'ez numerals, ፲ = 10, ፶ = 50, and ፻ = 100. The Ge\'ez Psalter includes Psalm 151 ("አነ ንኡስ እምአኃውየ").'
            },
            {
                id: 'pa_300_2', points: 300, minTier: 'st_arsema',
                prompt: 'Which joyful Psalm repeats the refrain "For His mercy endures forever" ("እስመ ለዓለም ምሕረቱ") in every single verse?',
                answer: 'Psalm 135 LXX (Psalm 136 KJV)',
                options: ['Psalm 135 LXX (Psalm 136 KJV)', 'Psalm 22 LXX', 'Psalm 50 LXX', 'Psalm 117 LXX'],
                insight: 'Psalm 135 LXX recounts God\'s creation and deliverance of Israel with the rhythmic refrain "እስመ ለዓለም ምሕረቱ."'
            },
            {
                id: 'pa_300_3', points: 300, minTier: 'st_arsema',
                prompt: 'What number does the Ethiopic numeral "፵" represent (the number of days Moses, Elijah, and Christ fasted)?',
                answer: '40',
                options: ['40', '4', '14', '400'],
                insight: 'The Ethiopic tens are: ፲=10, ፳=20, ፴=30, ፵=40, ፶=50, ፷=60, ፸=70, ፹=80, ፺=90.'
            },
            {
                id: 'pa_400_1', points: 400, minTier: 'st_john',
                prompt: 'For most Psalms between Psalm 10 and Psalm 146, how does the Septuagint / Ge\'ez (LXX) chapter number compare to the Masoretic / English (KJV/NKJV) chapter number?',
                answer: 'The Ge\'ez / Septuagint (LXX) number is 1 less than the English (KJV/NKJV) number (e.g., Psalm 22 LXX = Psalm 23 KJV)',
                options: [
                    'The Ge\'ez / Septuagint (LXX) number is 1 less than the English (KJV/NKJV) number (e.g., Psalm 22 LXX = Psalm 23 KJV)',
                    'The Ge\'ez number is 10 higher than the English number',
                    'They are always identical in every chapter',
                    'The Ge\'ez Psalter is numbered in reverse order'
                ],
                insight: 'Because the Septuagint and Ge\'ez Bible combine Psalms 9 and 10 into a single Psalm, LXX numbering is 1 behind MT from Psalm 10 to 146!'
            },
            {
                id: 'pa_400_2', points: 400, minTier: 'st_john',
                prompt: 'In the traditional Ethiopian Psalter ("መዝሙረ ዳዊት"), what biblical hymns immediately follow Psalm 151 before Wudase Maryam?',
                answer: 'The 15 Songs of the Prophets (መኃልየ ነቢያት) and the Song of Songs',
                options: [
                    'The 15 Songs of the Prophets (መኃልየ ነቢያት) and the Song of Songs',
                    'The Epistles of St. Paul',
                    'The Book of Genesis',
                    'The Book of Revelation'
                ],
                insight: 'The Dawit (Psalter) includes the 151 Psalms, the 15 biblical canticles (Moses, Hannah, Isaiah, Jonah, Three Holy Youth, Mary, Zechariah, Simeon), Song of Songs, Wudase Maryam, and Anqetse Birhan.'
            },
            {
                id: 'pa_400_3', points: 400, minTier: 'st_john',
                prompt: 'To whom did St. Athanasius of Alexandria write his famous 4th-century letter explaining which Psalm to pray for every emotion and trial of the soul?',
                answer: 'Marcellinus ("Letter to Marcellinus on the Interpretation of the Psalms")',
                options: [
                    'Marcellinus ("Letter to Marcellinus on the Interpretation of the Psalms")',
                    'Emperor Constantine',
                    'St. Anthony the Great',
                    'King Ezana of Aksum'
                ],
                insight: 'St. Athanasius taught that while other Bible books speak TO us, the Psalms become our own words spoken back TO God!'
            },
            {
                id: 'pa_500_1', points: 500, minTier: 'st_john',
                prompt: 'In Psalm 118:164 LXX (119:164 KJV) — the verse on the footer of Mount of Mercy ("ስብዐ ለዕለትየ እሴብሐከ") — how many times a day does the Psalmist praise God, inspiring the 7 canonical hours of prayer?',
                answer: 'Seven times a day ("ስብዐ ለዕለትየ")',
                options: [
                    'Seven times a day ("ስብዐ ለዕለትየ")',
                    'Three times a week',
                    'Once every month',
                    'Twelve times a year'
                ],
                insight: '"ስብዐ ለዕለትየ እሴብሐከ" — "Seven times a day I praise You" (Psalm 118:164 LXX).'
            },
            {
                id: 'pa_500_2', points: 500, minTier: 'st_john',
                prompt: 'What is the subject of Psalm 151 — preserved in the Ge\'ez and Septuagint Psalter ("አነ ንኡስ እምአኃውየ" — "I was small among my brothers")?',
                answer: 'Young David tending his father\'s sheep, being anointed by Samuel, and defeating Goliath',
                options: [
                    'Young David tending his father\'s sheep, being anointed by Samuel, and defeating Goliath',
                    'King Solomon dedicating the Temple in Jerusalem',
                    'Prophet Daniel in the lions\' den',
                    'The return of Israel from Babylon'
                ],
                insight: 'Found in the Dead Sea Scrolls, the Septuagint, and the Ge\'ez Bible, Psalm 151 celebrates God choosing the humble shepherd David.'
            },
            {
                id: 'pa_500_3', points: 500, minTier: 'st_john',
                prompt: 'Which Psalm does St. Athanasius prescribe in Section 14 of his Letter to Marcellinus "if you are being persecuted by your own people, and have many who rise up against you"?',
                answer: 'Psalm 3 (David\'s psalm when fleeing Absalom)',
                options: [
                    'Psalm 3 (David\'s psalm when fleeing Absalom)',
                    'Psalm 100',
                    'Psalm 150',
                    'Psalm 116'
                ],
                insight: 'Psalm 3 ("Lord, how they have increased who trouble me... But You, O Lord, are a shield for me") was composed when David fled Absalom.'
            }
        ]
    };

    // Extended liturgical Ge'ez vocabulary covering Daily Prayer, Nicene Creed, Magnificat & Monday Praise of Mary
    const GEEZ_EXTENDED_GLOSSES = {
        // Liturgical roles & particles
        'ኵሎሙ': ['All (everyone)', 'ኵሉ (kwlu - all)', 'Pronoun (3rd Masc. Pl.)', 'ኵል (all) + -ሆሙ (them)'],
        'መሪሕ': ['Leader', 'መርሐ (merḥa - to lead/guide)', 'Noun', 'መሪሕ (Liturgical Leader)'],
        'አንባቢ': ['Reader', 'ነበበ (nebebe - to read/speak)', 'Noun (Active Participle)', 'አንባቢ (Lector / Reader)'],
        'ኦ': ['O! (vocative)', 'ኦ (\'o)', 'Vocative Particle', 'ኦ (O!)'],
        'እንዘ': ['while / as', 'እንዘ (\'inze)', 'Circumstantial Conjunction', 'እንዘ (while / being)'],
        'ወእንዘ': ['and while / and being', 'እንዘ (\'inze)', 'Conj + Particle', 'ወ (and) + እንዘ (while)'],
        'እስመ': ['for / because', 'እስመ (\'isme)', 'Causal Conjunction', 'እስመ (for / because)'],
        'ከመ': ['that / so that / like', 'ከመ (keme)', 'Conjunction / Preposition', 'ከመ (that / as)'],
        'ከመዝ': ['thus / like this', 'ከመ (keme)', 'Demonstrative Adverb', 'ከመ (as) + -ዝ (this)'],
        'በእንተ': ['for the sake of / concerning', 'እንተ (\'inte)', 'Compound Preposition', 'በ (in) + እንተ (account of)'],
        'ወበእንተ': ['and for the sake of / therefore', 'እንተ (\'inte)', 'Conj + Preposition', 'ወ (and) + በእንተ (for the sake of)'],
        'በእንቲአነ': ['for our sake / on our behalf', 'እንተ (\'inte)', 'Prep + 1st Pl. Suffix', 'በእንቲአ- (for the sake of) + -ነ (us)'],
        'በእንቲኣነ': ['for our sake / on our behalf', 'እንተ (\'inte)', 'Prep + 1st Pl. Suffix', 'በእንቲኣ- (for the sake of) + -ነ (us)'],
        'ዘበእንቲአነ': ['Who for our sake', 'እንተ (\'inte)', 'Rel + Prep + Suffix', 'ዘ (Who) + በእንቲአነ (for our sake)'],
        'ቅድመ': ['before / in front of', 'ቀደመ (ḳedeme - to precede)', 'Preposition', 'ቅድመ (in the presence of)'],
        'በቅድመ': ['in front of / before', 'ቀደመ (ḳedeme)', 'Compound Preposition', 'በ (in) + ቅድመ (front of)'],
        'እምቅድመ': ['before (in time)', 'ቀደመ (ḳedeme)', 'Compound Preposition', 'እም (from) + ቅድመ (before)'],
        'ውስተ': ['into / in', 'ውስተ (wste)', 'Preposition', 'ውስተ (into / within)'],
        'ኀበ': ['unto / toward / where', 'ኀበ (habe)', 'Preposition', 'ኀበ (unto / to)'],
        'በኀቤኪ': ['in you / with you (fem.)', 'ኀበ (habe)', 'Prep + 2nd Fem. Suffix', 'በ (in) + ኀቤ- (with) + -ኪ (you)'],
        'በህየ': ['there / in that place', 'ህየ (hye)', 'Adverb', 'በ (in) + ህየ (there)'],
        'ላዕለ': ['upon / above / over', 'ልዕለ (l\'ile - to be high)', 'Preposition', 'ላዕለ (above / over)'],
        'ላዕሌሃ': ['upon her', 'ልዕለ (l\'ile)', 'Prep + 3rd Fem. Suffix', 'ላዕሌ- (upon) + -ሃ (her)'],
        'ላዕሌነ': ['upon us / among us', 'ልዕለ (l\'ile)', 'Prep + 1st Pl. Suffix', 'ላዕሌ- (upon) + -ነ (us)'],
        'እስከ': ['until / unto / even to', 'እስከ (\'iske)', 'Preposition', 'እስከ (until / up to)'],
        'አመ': ['when / on the day of', 'አመ (\'ame)', 'Temporal Conjunction', 'አመ (when / at the time of)'],
        'ሶበ': ['when / whenever', 'ሶበ (sobe)', 'Temporal Conjunction', 'ሶበ (when)'],
        'አላ': ['but / rather', 'አላ (\'ala)', 'Adversative Conjunction', 'አላ (but rather)'],
        'አኮ': ['not / is not', 'አኮ (\'ako)', 'Negative Particle', 'አኮ (not)'],
        'ወአኮ': ['and not', 'አኮ (\'ako)', 'Conj + Negative Particle', 'ወ (and) + አኮ (not)'],
        'አልቦ': ['there is not / none', 'አልቦ (\'albo)', 'Negative Existential', 'አል- (not) + ቦ (in it)'],
        'ወአልቦ': ['and there is no', 'አልቦ (\'albo)', 'Conj + Negative Existential', 'ወ (and) + አልቦ (there is no)'],
        'ዘእንበለ': ['without / apart from', 'እንበለ (\'inbele)', 'Compound Preposition', 'ዘእንበለ (without)'],
        'ወዘእንበሌሁሰ': ['and without Him', 'እንበለ (\'inbele)', 'Conj + Prep + Suffix', 'ወ + ዘእንበሌሁ (without Him) + -ሰ (indeed)'],
        'ወኢምንትኒ': ['not even one thing / nothing', 'ምንት (mnt - what/thing)', 'Conj + Neg + Pronoun', 'ወኢ- (and not) + ምንትኒ (anything)'],

        // Pronouns & Demonstratives
        'አንተ': ['You (masc. sg.)', 'አንተ (\'ante)', 'Independent Pronoun', 'አንተ (You)'],
        'አንቲ': ['You (fem. sg.)', 'አንቲ (\'antī)', 'Independent Pronoun', 'አንቲ (You, fem.)'],
        'አንትሙሰ': ['as for you (pl.)', 'አንትሙ (\'antmu)', 'Pronoun + Enclitic', 'አንትሙ (you pl.) + -ሰ (as for)'],
        'ውእቱ': ['He / it is', 'ውእቱ (w\'itu)', 'Pronoun / Copula (3rd Masc. Sg.)', 'ውእቱ (He / is)'],
        'ይእቲ': ['she / it is', 'ይእቲ (y\'itī)', 'Pronoun / Copula (3rd Fem. Sg.)', 'ይእቲ (she / is)'],
        'ንሕነሰ': ['but we / as for us', 'ንሕነ (nḥne - we)', 'Pronoun + Enclitic', 'ንሕነ (we) + -ሰ (but/indeed)'],
        'ንሕነኒ': ['we also', 'ንሕነ (nḥne - we)', 'Pronoun + Enclitic', 'ንሕነ (we) + -ኒ (also)'],
        'ዛቲ': ['this (fem.)', 'ዛቲ (zatī)', 'Demonstrative Pronoun', 'ዛቲ (this, fem.)'],
        'ዝንቱ': ['this (masc.)', 'ዝንቱ (zntu)', 'Demonstrative Pronoun', 'ዝንቱ (this, masc.)'],
        'ዘንተ': ['this (accusative)', 'ዝንቱ (zntu)', 'Demonstrative (Acc.)', 'ዘንተ (this)'],
        'እنت': ['who / which (fem.)', 'እንተ (\'inte)', 'Relative Pronoun (Fem.)', 'እንተ (who / which)'],
        'እንተ': ['who / which (fem.)', 'እንተ (\'inte)', 'Relative Pronoun (Fem.)', 'እንተ (who / which)'],
        'እለ': ['who / those who (pl.)', 'እለ (\'ile)', 'Relative Pronoun (Pl.)', 'እለ (those who)'],
        'ወእለ': ['and those who', 'እለ (\'ile)', 'Conj + Relative Pronoun', 'ወ (and) + እለ (those who)'],
        'ለእለ': ['to those who', 'እለ (\'ile)', 'Prep + Relative Pronoun', 'ለ (to) + እለ (those who)'],
        'ለከ': ['to You / unto You', 'ለ (le)', 'Prep + 2nd Masc. Suffix', 'ለ (to) + -ከ (You)'],
        'ወለከ': ['and to You', 'ለ (le)', 'Conj + Prep + Suffix', 'ወ (and) + ለከ (to You)'],
        'ዘለከ': ['to Whom (unto You)', 'ለ (le)', 'Rel + Prep + Suffix', 'ዘ (Who) + ለከ (to You)'],
        'ለኪ': ['to you (fem.)', 'ለ (le)', 'Prep + 2nd Fem. Suffix', 'ለ (to) + -ኪ (you, fem.)'],
        'ብኪ': ['in you (fem.)', 'በ (be)', 'Prep + 2nd Fem. Suffix', 'ብ- (in) + -ኪ (you, fem.)'],
        'እምኔኪ': ['from you (fem.)', 'እም (\'im)', 'Prep + 2nd Fem. Suffix', 'እምኔ- (from) + -ኪ (you, fem.)'],
        'ለነ': ['to us / for us', 'ለ (le)', 'Prep + 1st Pl. Suffix', 'ለ (to/for) + -ነ (us)'],
        'ሊተ': ['for me / to me', 'ለ (le)', 'Prep + 1st Sg. Suffix', 'ሊ- (for) + -ተ (me)'],
        'ሎቱ': ['to Him / unto Him', 'ለ (le)', 'Prep + 3rd Masc. Suffix', 'ሎ- (to) + -ቱ (Him)'],
        'ቦቱ': ['in Him / by Him', 'በ (be)', 'Prep + 3rd Masc. Suffix', 'ቦ- (in) + -ቱ (Him)'],
        'ዘቦቱ': ['by Whom / in Whom', 'በ (be)', 'Rel + Prep + Suffix', 'ዘ (Who) + ቦቱ (by Him)'],
        'ምስሌኪ': ['with you (fem.)', 'ምስለ (msle)', 'Prep + 2nd Fem. Suffix', 'ምስሌ- (with) + -ኪ (you, fem.)'],
        'ምስሌሁ': ['with Him', 'ምስለ (msle)', 'Prep + 3rd Masc. Suffix', 'ምስሌ- (with) + -ሁ (Him)'],
        'ዚአከ': ['Yours', 'ዚአ- (zī\'a - of)', 'Possessive Pronoun', 'ዚአ- (belonging to) + -ከ (You)'],

        // Core Nouns & Adjectives in Daily Prayer & Doxologies
        'ዓለም': ['world / age / forever', 'ዓለም (\'alem)', 'Noun', 'ዓለም (world / eternity)'],
        'ዓለመ': ['the age of / the world', 'ዓለም (\'alem)', 'Noun (Construct / Acc.)', 'ዓለመ (age of / world)'],
        'ለዓለም': ['forever / unto the age', 'ዓለም (\'alem)', 'Prep + Noun', 'ለ (unto) + ዓለም (the age / forever)'],
        'ለዓለመ': ['unto the age of', 'ዓለም (\'alem)', 'Prep + Construct Noun', 'ለ (unto) + ዓለመ (the age of)'],
        'ወለዓለመ': ['and unto the age of', 'ዓለም (\'alem)', 'Conj + Prep + Construct Noun', 'ወ (and) + ለ (unto) + ዓለመ (the age of)'],
        'ቅድስት': ['Holy (fem.)', 'ቀደሰ (ḳedese - to be holy)', 'Adjective (Fem. Sg.)', 'ቅድስት (Holy)'],
        'በቅድስት': ['In the Holy', 'ቀደሰ (ḳedese)', 'Prep + Fem. Adjective', 'በ (in) + ቅድስት (Holy)'],
        'እምቅድስት': ['from the Holy', 'ቀደሰ (ḳedese)', 'Prep + Fem. Adjective', 'እም (from) + ቅድስት (Holy)'],
        'ቅዱሳት': ['Holy (plural)', 'ቀደሰ (ḳedese)', 'Adjective (Pl.)', 'ቅዱሳት (Holy, pl.)'],
        'ቅድሳተ': ['the holiness of', 'ቀደሰ (ḳedese)', 'Noun (Construct)', 'ቅድሳተ (holiness of)'],
        'ሥላሴ': ['Trinity', 'ሠለሰ (selese - to be three)', 'Proper Collective Noun', 'ሥላሴ (The Holy Trinity)'],
        'ሠለስቱ': ['Three', 'ሠለሰ (selese)', 'Numeral', 'ሠለስቱ (Three)'],
        'ይሤለሱ': ['They are three / distinguished as three', 'ሠለሰ (selese)', 'Verb (3rd Masc. Pl.)', 'ይሤለሱ (They are three)'],
        'ወይትዋሐዱ': ['and They are united as One', 'አሐደ (\'aḥade - to unite)', 'Conj + Reflexive Verb', 'ወ (and) + ይትዋሐዱ (are united)'],
        'አካላት': ['Persons / hypostases', 'አካል (\'akal - person/body)', 'Noun (Plural)', 'አካላት (Persons)'],
        'በአካላት': ['in Persons', 'አካል (\'akal)', 'Prep + Plural Noun', 'በ (in) + አካላት (Persons)'],
        'መለኮት': ['Godhead / Divinity', 'መለከ (meleke - to rule)', 'Noun', 'መለኮት (Divinity / Godhead)'],
        'በመለኮት': ['in the Godhead / Divinity', 'መለከ (meleke)', 'Prep + Noun', 'በ (in) + መለኮት (Divinity)'],
        'በመለኮቱ': ['in His Divinity', 'መለከ (meleke)', 'Prep + Noun + Suffix', 'በ (in) + መለኮቱ (His Divinity)'],
        'አአምን': ['I believe', 'አምነ (\'amne - to believe)', 'Verb (1st Sg. Imperfect)', 'አ- (I) + አምን (believe)'],
        'ነአምን': ['We believe', 'አምነ (\'amne - to believe)', 'Verb (1st Pl. Imperfect)', 'ነ- (we) + አምን (believe)'],
        'ወነአምን': ['And we believe', 'አምነ (\'amne)', 'Conj + Verb (1st Pl.)', 'ወ (and) + ነአምን (we believe)'],
        'አመነ': ['we believed', 'አምነ (\'amne)', 'Verb (1st Pl. Perfect)', 'አመነ (we believed)'],
        'ዘየአምን': ['whoever believes', 'አምነ (\'amne)', 'Rel + Verb (3rd Sg.)', 'ዘ (who) + የአምን (believes)'],
        'ወእትመሐፀን': ['and I take refuge', 'መሐፀነ (meḥatsene - to take refuge)', 'Conj + Verb (1st Sg.)', 'ወ (and) + እትመሐፀን (I take refuge)'],
        'ተማሐፀነ': ['we take refuge', 'መሐፀነ (meḥatsene)', 'Verb (1st Pl.)', 'ተማሐፀነ (we take refuge)'],
        'እክሕደከ': ['I renounce you', 'ክሕደ (kḥde - to deny/renounce)', 'Verb (1st Sg.) + Suffix', 'እክሕድ (I renounce) + -ከ (you)'],
        'ክሕዱ': ['they denied', 'ክሕደ (kḥde)', 'Verb (3rd Pl. Perfect)', 'ክሕዱ (they denied)'],
        'ፀር': ['enemy / adversary', 'ፀረረ (tserere - to oppose)', 'Noun', 'ፀር (enemy)'],
        'ፀርየ': ['my enemy', 'ፀረረ (tserere)', 'Noun + 1st Sg. Suffix', 'ፀር (enemy) + -የ (my)'],
        'ጸላዒ': ['the enemy / adversary', 'ጸልአ (tsel\'a - to hate)', 'Noun (Participle)', 'ጸላዒ (hater / enemy)'],
        'ለጸላዒ': ['of the enemy', 'ጸልአ (tsel\'a)', 'Prep + Noun', 'ለ (of/to) + ጸላዒ (the enemy)'],
        'ሰይጣን': ['Satan', 'ሰይጣን (seyṭan)', 'Proper Noun', 'ሰይጣን (Adversary / Satan)'],
        'እም': ['Mother', 'እም (\'im - mother)', 'Noun', 'እም (Mother)'],
        'እመ': ['Mother of', 'እም (\'im - mother)', 'Noun (Construct)', 'እመ (Mother of)'],
        'እምየ': ['my mother', 'እም (\'im - mother)', 'Noun + 1st Sg. Suffix', 'እም (mother) + -የ (my)'],
        'እምነ': ['our Mother', 'እም (\'im - mother)', 'Noun + 1st Pl. Suffix', 'እም (Mother) + -ነ (our)'],
        'እምኪ': ['your mother', 'እም (\'im - mother)', 'Noun + 2nd Fem. Suffix', 'እም (mother) + -ኪ (your)'],
        'ቤተ': ['House of (Church)', 'ቤት (bét - house)', 'Noun (Construct)', 'ቤተ (House of)'],
        'ክርስቲያን': ['Christian / Church (with ቤተ)', 'ክርስቶስ (Krstos)', 'Noun', 'ቤተ ክርስቲያን (Church)'],
        'ስምዕ': ['witness / testimony', 'ሰምዐ (sem\'a - to hear/witness)', 'Noun', 'ስምዕ (witness)'],
        'ስምዕየ': ['my witness', 'ሰምዐ (sem\'a)', 'Noun + 1st Sg. Suffix', 'ስምዕ (witness) + -የ (my)'],
        'ጽዮን': ['Zion', 'ጽዮን (Tsyon)', 'Proper Noun', 'ጽዮን (Mount Zion / Mary of Zion)'],

        // Thanksgiving & Adoration (Daily Stanza 2)
        'ንገኒ': ['We submit / humble ourselves', 'ገንየ (genye - to bow/submit)', 'Verb (1st Pl.)', 'ን- (we) + ገኒ (submit)'],
        'ወንትቀነይ': ['and we serve', 'ተቀንየ (teḳenye - to serve)', 'Conj + Verb (1st Pl.)', 'ወ (and) + ንትቀነይ (we serve)'],
        'ይትቀነይ': ['will serve / give service', 'ተቀንየ (teḳenye)', 'Verb (3rd Masc. Sg.)', 'ይትቀነይ (serves)'],
        'ንሰግድ': ['We bow / worship', 'ሰገደ (segede - to bow/worship)', 'Verb (1st Pl.)', 'ን- (we) + ሰግድ (bow/worship)'],
        'ንስግድ': ['We worship / let us bow', 'ሰገደ (segede)', 'Verb (1st Pl. Jussive)', 'ንስግድ (we worship)'],
        'እሰግድ': ['I bow / I worship', 'ሰገደ (segede)', 'Verb (1st Sg.)', 'እ- (I) + ሰግድ (bow/worship)'],
        'ይሰግድ': ['will bow / bows', 'ሰገደ (segede)', 'Verb (3rd Masc. Sg.)', 'ይሰግድ (bows)'],
        'ስግደተ': ['prostration / bow', 'ሰገደ (segede)', 'Noun (Acc.)', 'ስግደተ (prostration)'],
        'አሐተ': ['one (fem. acc.)', 'አሐዱ (\'aḥadu - one)', 'Numeral (Fem. Acc.)', 'አሐተ (one)'],
        'አሐቲ': ['one (fem.)', 'አሐዱ (\'aḥadu - one)', 'Numeral (Fem.)', 'አሐቲ (one, fem.)'],
        'በአሐቲ': ['in one (fem.)', 'አሐዱ (\'aḥadu)', 'Prep + Numeral', 'በ (in) + አሐቲ (one)'],
        'ኵሉ': ['all / every', 'ኵሉ (kwlu)', 'Quantifier', 'ኵሉ (all / every)'],
        'ኲሉ': ['all / every', 'ኵሉ (kwlu)', 'Quantifier', 'ኲሉ (all / every)'],
        'ኩሉ': ['all / every', 'ኵሉ (kwlu)', 'Quantifier', 'ኩሉ (all / every)'],
        'ወኵሉ': ['and all / and every', 'ኵሉ (kwlu)', 'Conj + Quantifier', 'ወ (and) + ኵሉ (all)'],
        'ወኵሎ': ['and all (acc.)', 'ኵሉ (kwlu)', 'Conj + Quantifier', 'ወ (and) + ኵሎ (all)'],
        'ለኩሉ': ['of all / for all', 'ኵሉ (kwlu)', 'Prep + Quantifier', 'ለ (of/for) + ኩሉ (all)'],
        'በኲሉ': ['in all / at all', 'ኵሉ (kwlu)', 'Prep + Quantifier', 'በ (in) + ኲሉ (all)'],
        'ወበኲሉ': ['and in every / and at all', 'ኵሉ (kwlu)', 'Conj + Prep + Quantifier', 'ወ + በ + ኲሉ (and in all)'],
        'እምኵሉ': ['from all', 'ኵሉ (kwlu)', 'Prep + Quantifier', 'እም (from) + ኵሉ (all)'],
        'ወለኵላ': ['and of all (fem.)', 'ኵሉ (kwlu)', 'Conj + Prep + Quantifier', 'ወ + ለ + ኵላ (and for all)'],
        'ብርክ': ['knee', 'ብርክ (brk - knee)', 'Noun', 'ብርክ (knee)'],
        'ልሳን': ['tongue / language', 'ልሳን (lsan - tongue)', 'Noun', 'ልሳን (tongue)'],
        'አምላከ': ['God of', 'መለከ (meleke)', 'Noun (Construct)', 'አምላከ (God of)'],
        'አማልከት': ['gods', 'መለከ (meleke)', 'Noun (Plural)', 'አማልከት (gods)'],
        'እግዚእ': ['Lord / Master', 'እግዚእ (\'igzī\')', 'Noun', 'እግዚእ (Lord)'],
        'እግዚእነ': ['our Lord', 'እግዚእ (\'igzī\')', 'Noun + 1st Pl. Suffix', 'እግዚእ (Lord) + -ነ (our)'],
        'ለእግዚእነ': ['of our Lord / to our Lord', 'እግዚእ (\'igzī\')', 'Prep + Noun + Suffix', 'ለ (of/to) + እግዚእነ (our Lord)'],
        'ወእግዚአ': ['and Lord of', 'እግዚእ (\'igzī\')', 'Conj + Construct Noun', 'ወ (and) + እግዚአ (Lord of)'],
        'አጋእዝት': ['lords / masters', 'እግዚእ (\'igzī\')', 'Noun (Plural)', 'አጋእዝት (lords)'],
        'ንጉሥ': ['King', 'ነግሠ (negse - to reign)', 'Noun', 'ንጉሥ (King)'],
        'ወንጉሠ': ['and King of', 'ነግሠ (negse)', 'Conj + Construct Noun', 'ወ (and) + ንጉሠ (King of)'],
        'ነገሥት': ['kings', 'ነግሠ (negse)', 'Noun (Plural)', 'ነገሥት (kings)'],
        'ሥጋ': ['flesh / body', 'ሥጋ (sga - flesh)', 'Noun', 'ሥጋ (flesh / body)'],
        'በሥጋ': ['in the flesh', 'ሥጋ (sga)', 'Prep + Noun', 'በ (in) + ሥጋ (the flesh)'],
        'ዘሥጋ': ['of flesh', 'ሥጋ (sga)', 'Rel + Noun', 'ዘ (of) + ሥጋ (flesh)'],
        'በሥጋኪ': ['in your flesh / body', 'ሥጋ (sga)', 'Prep + Noun + Suffix', 'በ (in) + ሥጋኪ (your body)'],
        'ሥጋሁ': ['His Flesh', 'ሥጋ (sga)', 'Noun + 3rd Masc. Suffix', 'ሥጋ (Flesh) + -ሁ (His)'],
        'ነፍስ': ['soul / spirit', 'ነፍሰ (nefse)', 'Noun', 'ነፍስ (soul)'],
        'ዘነፍስ': ['of soul / spirit', 'ነፍሰ (nefse)', 'Rel + Noun', 'ዘ (of) + ነፍስ (soul)'],
        'ነፍስየ': ['my soul', 'ነፍሰ (nefse)', 'Noun + 1st Sg. Suffix', 'ነፍስ (soul) + -የ (my)'],
        'ነፍስነ': ['our souls', 'ነፍሰ (nefse)', 'Noun + 1st Pl. Suffix', 'ነፍስ (soul) + -ነ (our)'],
        'ነፍስተ': ['souls of', 'ነፍሰ (nefse)', 'Noun (Construct Pl.)', 'ነፍስተ (souls of)'],
        'ወንጼውዓከ': ['And we call upon You', 'ጸውዐ (tsew\'a - to call)', 'Conj + Verb + Suffix', 'ወ (and) + ንጼውዕ (we call) + -ከ (You)'],
        'መሀረነ': ['He taught us', 'መሀረ (mehare - to teach)', 'Verb (3rd Sg.) + Suffix', 'መሀረ (taught) + -ነ (us)'],
        'ወልድ': ['Son', 'ወለደ (welede - to beget)', 'Noun', 'ወልድ (Son)'],
        'ለወልድ': ['to the Son', 'ወለደ (welede)', 'Prep + Noun', 'ለ (to) + ወልድ (the Son)'],
        'ወልደ': ['Son of', 'ወለደ (welede)', 'Noun (Construct)', 'ወልደ (Son of)'],
        'ወልዶ': ['His Son (acc.)', 'ወለደ (welede)', 'Noun + 3rd Masc. Suffix', 'ወልድ (Son) + -ኦ (His)'],
        'ወልድከ': ['Your Son', 'ወለደ (welede)', 'Noun + 2nd Masc. Suffix', 'ወልድ (Son) + -ከ (Your)'],
        'ወልድኪ': ['your Son (fem.)', 'ወለደ (welede)', 'Noun + 2nd Fem. Suffix', 'ወልድ (Son) + -ኪ (your)'],
        'ይብል': ['He says / saying', 'ብህለ (bhle - to say)', 'Verb (3rd Masc. Sg.)', 'ይብል (He says)'],
        'ወይብሉ': ['and they say', 'ብህለ (bhle)', 'Conj + Verb (3rd Pl.)', 'ወ (and) + ይብሉ (they say)'],
        'በሉ': ['say! (imperative pl.)', 'ብህለ (bhle)', 'Verb (2nd Pl. Imperative)', 'በሉ (say!)'],
        'ዘይቤሎሙ': ['as He spoke to them', 'ብህለ (bhle)', 'Rel + Verb + Suffix', 'ዘ (which) + ይቤሎሙ (He spoke to them)'],
        'ንብለኪ': ['we say to you (fem.)', 'ብህለ (bhle)', 'Verb (1st Pl.) + Suffix', 'ንብል (we say) + -ኪ (to you)'],
        'ትጼልዩ': ['you pray (pl.)', 'ጸለየ (tseleye - to pray)', 'Verb (2nd Masc. Pl.)', 'ትጼልዩ (you pray)'],

        // The Lord's Prayer (Daily Stanza 3)
        'ሲሳይ': ['sustenance / daily bread', 'ሰሰየ (seseye - to nourish)', 'Noun', 'ሲሳይ (daily bread / food)'],
        'ሲሳየነ': ['our daily bread / sustenance', 'ሰሰየ (seseye)', 'Noun + 1st Pl. Suffix', 'ሲሳይ (bread) + -ነ (our)'],
        'ዘለለ': ['of each / daily (with ዕለትነ)', 'ለለ (lele - each)', 'Rel + Distributive', 'ዘ (of) + ለለ (each)'],
        'ዕለት': ['day', 'ዕለት (\'ilet - day)', 'Noun', 'ዕለት (day)'],
        'ዕለትነ': ['our day (daily)', 'ዕለት (\'ilet)', 'Noun + 1st Pl. Suffix', 'ዕለት (day) + -ነ (our)'],
        'በዕለተ': ['on the day of', 'ዕለት (\'ilet)', 'Prep + Construct Noun', 'በ (on) + ዕለተ (day of)'],
        'ዕለታት': ['days', 'ዕለት (\'ilet)', 'Noun (Plural)', 'ዕለታት (days)'],
        'ሀበነ': ['give us', 'ወሀበ (wehabe - to give)', 'Verb (Imperative) + Suffix', 'ሀብ (give) + -ነ (us)'],
        'ነሀብ': ['let us give', 'ወሀበ (wehabe)', 'Verb (1st Pl. Jussive)', 'ነሀብ (let us give)'],
        'ተውህበ': ['was given', 'ወሀበ (wehabe)', 'Verb (3rd Sg. Passive)', 'ተውህበ (was given)'],
        'ወወሀብከነ': ['and You gave us', 'ወሀበ (wehabe)', 'Conj + Verb + Suffix', 'ወ + ወሀብከ (You gave) + -ነ (us)'],
        'ወለዘወሀበነ': ['And to Him who gave us', 'ወሀበ (wehabe)', 'Conj + Prep + Rel + Verb + Suffix', 'ወለዘ (and to Him who) + ወሀበነ (gave us)'],
        'ዮም': ['today / this day', 'ዮም (yom - today)', 'Adverb', 'ዮም (today)'],
        'ኅድግ': ['forgive', 'ኅደገ (hdege - to forgive/leave)', 'Verb (Imperative)', 'ኅድግ (forgive)'],
        'ንኅድግ': ['we forgive', 'ኅደገ (hdege)', 'Verb (1st Pl.)', 'ን- (we) + ኅድግ (forgive)'],
        'አበሳ': ['trespass / fault', 'አበሰ (\'abese - to trespass)', 'Noun', 'አበሳ (trespass)'],
        'አበሳነ': ['our trespasses / sins', 'አበሰ (\'abese)', 'Noun + 1st Pl. Suffix', 'አበሳ (trespasses) + -ነ (our)'],
        'ለዘአበሰ': ['those who trespass', 'አበሰ (\'abese)', 'Prep + Rel + Verb', 'ለዘ (to him who) + አበሰ (trespassed)'],
        'ወጌጋየነ': ['and our transgressions', 'ጌገየ (gégeye - to err)', 'Conj + Noun + Suffix', 'ወ (and) + ጌጋይ (error) + -ነ (our)'],
        'ኢታብአነ': ['lead us not', 'ቦአ (bo\'a - to enter)', 'Neg + Causative Verb + Suffix', 'ኢ- (not) + ታብእ (bring in) + -ነ (us)'],
        'መንሱት': ['temptation / trial', 'ነሰወ (nesewe - to test)', 'Noun', 'መንሱት (temptation)'],
        'አድኅነነ': ['deliver us / save us', 'ድኅነ (dhne - to be saved)', 'Causative Imperative + Suffix', 'አድኅን (save) + -ነ (us)'],
        'ወአድኀነነ': ['and He saved us', 'ድኅነ (dhne)', 'Conj + Verb + Suffix', 'ወ (and) + አድኀነ (He saved) + -ነ (us)'],
        'ወአድኃንከነ': ['and You saved us', 'ድኅነ (dhne)', 'Conj + Verb + Suffix', 'ወ + አድኃንከ (You saved) + -ነ (us)'],
        'አድኀንኮ': ['You saved him', 'ድኅነ (dhne)', 'Verb (2nd Sg.) + Obj Suffix', 'አድኀንከ (You saved) + -ኦ (him)'],
        'ድኅነ': ['we were saved / is saved', 'ድኅነ (dhne)', 'Verb (Perfect)', 'ድኅነ (saved)'],
        'ወባልሐነ': ['and rescue us', 'ባልሐ (balḥa - to rescue)', 'Conj + Imperative + Suffix', 'ወ (and) + ባልሕ (rescue) + -ነ (us)'],
        'እኩይ': ['evil / the evil one', 'አከየ (\'akeye - to be evil)', 'Noun / Adjective', 'እኩይ (evil)'],
        'መንግሥት': ['Kingdom', 'ነግሠ (negse - to reign)', 'Noun', 'መንግሥት (Kingdom)'],
        'ለመንግሥቱ': ['to His Kingdom / reign', 'ነግሠ (negse)', 'Prep + Noun + Suffix', 'ለ (to) + መንግሥቱ (His Kingdom)'],
        'ኀይል': ['power / strength', 'ኀይለ (hayle - to be strong)', 'Noun', 'ኀይል (power)'],
        'ኃይል': ['power / strength', 'ኀይለ (hayle)', 'Noun', 'ኃይል (power)'],
        'ኀይለ': ['strength / power (acc.)', 'ኀይለ (hayle)', 'Noun (Construct / Acc.)', 'ኀይለ (strength / power)'],
        'በኃይለ': ['by the power of', 'ኀይለ (hayle)', 'Prep + Construct Noun', 'በ (by) + ኃይለ (power of)'],
        'ኃይልነ': ['our power', 'ኀይለ (hayle)', 'Noun + 1st Pl. Suffix', 'ኃይል (power) + -ነ (our)'],
        'ወስብሐት': ['and the glory', 'ሰብሐ (sebḥa - to glorify)', 'Conj + Noun', 'ወ (and) + ስብሐት (glory)'],
        'ስብሐተ': ['glory (acc. / construct)', 'ሰብሐ (sebḥa)', 'Noun (Construct / Acc.)', 'ስብሐተ (glory of)'],
        'ስብሐቲከ': ['Your glory', 'ሰብሐ (sebḥa)', 'Noun + 2nd Masc. Suffix', 'ስብሐት (glory) + -ከ (Your)'],
        'ስብሐቲሁ': ['His glory', 'ሰብሐ (sebḥa)', 'Noun + 3rd Masc. Suffix', 'ስብሐት (glory) + -ሁ (His)'],

        // Hail Mary (Salutation of Gabriel - Daily Stanza 4)
        'በሰላመ': ['With the greeting / peace of', 'ሰለመ (selme)', 'Prep + Construct Noun', 'በ (with) + ሰላመ (peace/greeting of)'],
        'ገብርኤል': ['Gabriel', 'ገብርኤል (Gebr\'él)', 'Proper Noun', 'ገብርኤል (Man/Might of God)'],
        'መልአክ': ['Angel', 'ለአከ (le\'ake - to send)', 'Noun', 'መልአክ (Angel / Messenger)'],
        'መላእክት': ['angels', 'ለአከ (le\'ake)', 'Noun (Plural)', 'መላእክት (angels)'],
        'መላእክቲከ': ['Your angels', 'ለአከ (le\'ake)', 'Noun (Pl.) + Suffix', 'መላእክት (angels) + -ከ (Your)'],
        'እግዝእት': ['Lady / Mistress', 'እግዚእ (\'igzī\')', 'Noun (Fem.)', 'እግዝእት (Lady)'],
        'እግዝእትየ': ['my Lady', 'እግዚእ (\'igzī\')', 'Noun + 1st Sg. Suffix', 'እግዝእት (Lady) + -የ (my)'],
        'እግዝእትነ': ['our Lady', 'እግዚእ (\'igzī\')', 'Noun + 1st Pl. Suffix', 'እግዝእት (Lady) + -ነ (our)'],
        'ለእግዝእትነ': ['to our Lady', 'እግዚእ (\'igzī\')', 'Prep + Noun + Suffix', 'ለ (to) + እግዝእትነ (our Lady)'],
        'ኅሊና': ['thought / mind / conscience', 'ኀለየ (haleye - to think)', 'Noun', 'ኅሊና (thought / mind)'],
        'ሕሊና': ['thought / imagination', 'ኀለየ (haleye)', 'Noun', 'ሕሊና (thought / mind)'],
        'በኅሊናኪ': ['in your thought / mind', 'ኀለየ (haleye)', 'Prep + Noun + Suffix', 'በ (in) + ኅሊናኪ (your mind)'],
        'ጸባኦት': ['of Hosts / Sabaoth', 'ጸባኦት (Tseba\'ot)', 'Divine Title (Loanword)', 'ጸባኦት (Lord of Hosts / Armies)'],
        'ቡርክት': ['Blessed (fem.)', 'ባረከ (bareke - to bless)', 'Passive Participle (Fem.)', 'ቡርክት (Blessed, fem.)'],
        'ቡሩክ': ['Blessed (masc.)', 'ባረከ (bareke)', 'Passive Participle (Masc.)', 'ቡሩክ (Blessed, masc.)'],
        'ወቡሩክ': ['and blessed', 'ባረከ (bareke)', 'Conj + Participle', 'ወ (and) + ቡሩክ (blessed)'],
        'አንስት': ['women', 'አንስት (\'anst)', 'Collective Noun (Fem. Pl.)', 'አንስት (women)'],
        'እምአንስት': ['among women', 'አንስት (\'anst)', 'Prep + Noun', 'እም (from/among) + አንስት (women)'],
        'ፍሬ': ['fruit', 'ፈረየ (fereye - to bear fruit)', 'Noun', 'ፍሬ (fruit)'],
        'ከርሥ': ['womb', 'ከርሥ (kers - womb/belly)', 'Noun', 'ከርሥ (womb)'],
        'ከርሥኪ': ['your womb', 'ከርሥ (kers)', 'Noun + 2nd Fem. Suffix', 'ከርሥ (womb) + -ኪ (your)'],
        'ተፈሥሒ': ['Rejoice! (fem. sg.)', 'ተፈሥሐ (tefesḥa - to rejoice)', 'Verb (2nd Fem. Sg. Imperative)', 'ተፈሥሒ (Rejoice!)'],
        'ተፈሣሕ': ['Rejoice! (masc. sg.)', 'ተፈሥሐ (tefesḥa)', 'Verb (2nd Masc. Sg. Imperative)', 'ተፈሣሕ (Rejoice!)'],
        'ተፈሥሐ': ['rejoiced', 'ተፈሥሐ (tefesḥa)', 'Verb (3rd Masc. Sg. Perfect)', 'ተፈሥሐ (rejoiced)'],
        'ትትፌሣሕ': ['let her/it rejoice', 'ተፈሥሐ (tefesḥa)', 'Verb (3rd Fem. Sg. Jussive)', 'ትትፌሣሕ (rejoices)'],
        'ፍሥሕት': ['joyful one (fem.)', 'ተፈሥሐ (tefesḥa)', 'Adjective (Fem.)', 'ፍሥሕት (joyful one)'],
        'ምልእተ': ['filled with / full of (fem.)', 'መልአ (mel\'a - to fill)', 'Adjective (Fem. Construct)', 'ምልእተ (full of)'],
        'ምሉእ': ['full / filled', 'መልአ (mel\'a)', 'Passive Participle', 'ምሉእ (filled)'],
        'ጸጋ': ['grace', 'ጸገወ (tsegewe - to grant grace)', 'Noun', 'ጸጋ (grace / gift)'],
        'ሰአሊ': ['Ask / pray (fem. sg.)', 'ሰአለ (se\'ale - to ask)', 'Verb (2nd Fem. Sg. Imperative)', 'ሰአሊ (Pray / intercede!)'],
        'ወጸልዪ': ['and pray (fem. sg.)', 'ጸለየ (tseleye - to pray)', 'Conj + Imperative (Fem.)', 'ወ (and) + ጸልዪ (pray!)'],
        'ምሕረት': ['mercy', 'ምሕረ (mḥre - to have mercy)', 'Noun', 'ምሕረት (mercy / compassion)'],
        'ምሕረቱ': ['His mercy', 'ምሕረ (mḥre)', 'Noun + 3rd Masc. Suffix', 'ምሕረት (mercy) + -ሁ (His)'],
        'በምሕረቱ': ['with His mercy', 'ምሕረ (mḥre)', 'Prep + Noun + Suffix', 'በ (with) + ምሕረቱ (His mercy)'],
        'ፍቁር': ['beloved', 'አፍቀረ (\'afḳere - to love)', 'Adjective / Participle', 'ፍቁር (beloved)'],
        'ኢየሱስ': ['Jesus', 'ኢየሱስ (\'Īyesus)', 'Proper Noun', 'ኢየሱስ (Jesus — Savior)'],
        'ክርስቶስ': ['Christ (The Anointed One)', 'Greek Χριστός', 'Loanword (Greek)', 'Native Ge\'ez: መሲሕ (Mesīḥ)'],
        'ይሥረይ': ['may He forgive', 'ሠረየ (sereye - to forgive)', 'Verb (3rd Masc. Sg. Jussive)', 'ይሥረይ (may He forgive)'],
        'ኃጢአት': ['sin / sins', 'ኃጥአ (haṭ\'a - to sin)', 'Noun', 'ኃጢአት (sin)'],
        'ኃጢአተነ': ['our sins', 'ኃጥአ (haṭ\'a)', 'Noun + 1st Pl. Suffix', 'ኃጢአት (sins) + -ነ (our)'],
        'ኃጣውኢነ': ['our sins (plural)', 'ኃጥአ (haṭ\'a)', 'Noun (Pl.) + 1st Pl. Suffix', 'ኃጣውእ (sins) + -ነ (our)'],

        // Nicene Creed (Daily Stanza 5)
        'አኃዜ': ['Holder / Ruler of (Almighty)', 'አኀዘ (\'ahaze - to hold)', 'Active Participle (Construct)', 'አኃዜ ኵሉ (Almighty / Ruler of all)'],
        'ገባሬ': ['Maker / Creator of', 'ገብረ (gebre - to make)', 'Active Participle (Construct)', 'ገባሬ (Creator of)'],
        'ሰማያት': ['heavens', 'ሰማይ (semay)', 'Noun (Plural)', 'ሰማያት (heavens)'],
        'በሰማያት': ['in the heavens', 'ሰማይ (semay)', 'Prep + Plural Noun', 'በ (in) + ሰማያት (the heavens)'],
        'እምሰማያት': ['from the heavens', 'ሰማይ (semay)', 'Prep + Plural Noun', 'እም (from) + ሰማያት (the heavens)'],
        'ዘበሰማይኒ': ['whether in heaven', 'ሰማይ (semay)', 'Rel + Prep + Noun + Particle', 'ዘበሰማይኒ (that is in heaven)'],
        'ምድር': ['earth', 'ምድር (mdr)', 'Noun', 'ምድር (earth)'],
        'ምድረ': ['the earth (acc.)', 'ምድር (mdr)', 'Noun (Acc.)', 'ምድረ (the earth)'],
        'ወምድር': ['and earth', 'ምድር (mdr)', 'Conj + Noun', 'ወ (and) + ምድር (earth)'],
        'እምድር': ['from the earth', 'ምድር (mdr)', 'Prep + Noun', 'እም (from) + ምድር (earth)'],
        'ወዘበምድርኒ': ['or on earth', 'ምድር (mdr)', 'Conj + Rel + Prep + Noun', 'ወዘበምድርኒ (and that is on earth)'],
        'ዘያስተርኢ': ['what is visible', 'ርእየ (r\'iye - to see)', 'Rel + Verb', 'ዘ (that which) + ያስተርኢ (is seen)'],
        'ወዘኢያስተርኢ': ['and what is invisible', 'ርእየ (r\'iye)', 'Conj + Rel + Neg + Verb', 'ወዘኢ- (and what is not) + ያስተርኢ (seen)'],
        'ዋሕድ': ['Only-Begotten / Unique', 'አሐደ (\'aḥade)', 'Adjective', 'ዋሕድ (Only-Begotten)'],
        'ዋህድ': ['Only-Begotten / Unique', 'አሐደ (\'aḥade)', 'Adjective', 'ዋህድ (Only-Begotten)'],
        'ዋህደ': ['Only-Begotten (acc.)', 'አሐደ (\'aḥade)', 'Adjective (Acc.)', 'ዋህደ (Only-Begotten)'],
        'ዘህልው': ['Who was existing / present', 'ሀለወ (halewe - to be/exist)', 'Rel + Verbal Adj', 'ዘ (Who) + ህልው (existing)'],
        'ይትፈጠር': ['was created', 'ፈጠረ (feṭere - to create)', 'Verb (Passive Imperfect)', 'ይትፈጠር (is/was created)'],
        'ፍጥረት': ['creation / creature', 'ፈጠረ (feṭere)', 'Noun', 'ፍጥረት (creation)'],
        'ብርሃን': ['Light', 'በርሀ (berha - to shine)', 'Noun', 'ብርሃን (Light)'],
        'ዘእምብርሃን': ['from Light', 'በርሀ (berha)', 'Rel + Prep + Noun', 'ዘእም (which is from) + ብርሃን (Light)'],
        'ዘእምአምላክ': ['from God', 'መለከ (meleke)', 'Rel + Prep + Noun', 'ዘእም (Who is from) + አምላክ (God)'],
        'ዘበአማን': ['True / in truth', 'አምነ (\'amne)', 'Rel + Prep + Noun', 'ዘበአማን (Who is in truth / True)'],
        'ተወልደ': ['was born / begotten', 'ወለደ (welede - to beget)', 'Verb (3rd Masc. Sg. Passive)', 'ተወልደ (was born)'],
        'ዘተወልደ': ['Who was begotten / born', 'ወለደ (welede)', 'Rel + Passive Verb', 'ዘ (Who) + ተወልደ (was born)'],
        'ዘተገብረ': ['made / created', 'ገብረ (gebre - to make)', 'Rel + Passive Verb', 'ዘ (who) + ተገብረ (was made)'],
        'ዘዕሩይ': ['Who is equal / co-equal', 'ዐረየ (\'areye - to be equal)', 'Rel + Adjective', 'ዘ (Who is) + ዕሩይ (co-equal / consubstantial)'],
        'ኮነ': ['became / was made', 'ኮነ (kone - to be/become)', 'Verb (3rd Masc. Sg. Perfect)', 'ኮነ (became / was)'],
        'ዘኮነ': ['what was made / Who became', 'ኮነ (kone)', 'Rel + Verb', 'ዘ (which) + ኮነ (was made)'],
        'ሰብእ': ['man / mankind / humanity', 'ሰብእ (seb\'i)', 'Collective Noun', 'ሰብእ (man / humanity)'],
        'ለሰብእ': ['for man / for mankind', 'ሰብእ (seb\'i)', 'Prep + Noun', 'ለ (for) + ሰብእ (mankind)'],
        'ተሰብአ': ['became man', 'ሰብእ (seb\'i)', 'Verb (3rd Masc. Sg.)', 'ተሰብአ (became man)'],
        'ዘተሰብአ': ['Who became man', 'ሰብእ (seb\'i)', 'Rel + Verb', 'ዘ (Who) + ተሰብአ (became man)'],
        'መድኃኒት': ['salvation', 'ድኅነ (dhne - to be saved)', 'Noun', 'መድኃኒት (salvation)'],
        'መድኃኒተ': ['salvation of', 'ድኅነ (dhne)', 'Noun (Construct)', 'መድኃኒተ (salvation of)'],
        'መድኃኒትነ': ['our salvation', 'ድኅነ (dhne)', 'Noun + 1st Pl. Suffix', 'መድኃኒት (salvation) + -ነ (our)'],
        'መድኀኒ': ['Savior', 'ድኅነ (dhne)', 'Noun (Active Participle)', 'መድኀኒ (Savior)'],
        'መድኃኒነ': ['our Savior', 'ድኅነ (dhne)', 'Noun + 1st Pl. Suffix', 'መድኃኒ (Savior) + -ነ (our)'],
        'ወመድኀኒየ': ['and my Savior', 'ድኅነ (dhne)', 'Conj + Noun + Suffix', 'ወ (and) + መድኀኒየ (my Savior)'],
        'ወረደ': ['came down / descended', 'ወረደ (werede - to descend)', 'Verb (3rd Masc. Sg. Perfect)', 'ወረደ (descended)'],
        'ወተሠገወ': ['and was incarnate', 'ተሠገወ (tesegewe - to take flesh)', 'Conj + Verb', 'ወ (and) + ተሠገወ (was incarnate)'],
        'እመንፈስ': ['from the Spirit', 'ነፍሰ (nefse)', 'Prep + Noun', 'እም (from) + መንፈስ (Spirit)'],
        'ወእማርያም': ['and from Mary', 'ማርያም (Maryam)', 'Conj + Prep + Noun', 'ወ + እም (from) + ማርያም (Mary)'],
        'ብእሲ': ['man / person', 'ብእሲ (b\'isī - man)', 'Noun', 'ብእሲ (man)'],
        'ብእሴ': ['a man (acc.)', 'ብእሲ (b\'isī)', 'Noun (Acc.)', 'ብእሴ (man)'],
        'ወተሰቅለ': ['and was crucified', 'ሰቀለ (seḳele - to crucify)', 'Conj + Passive Verb', 'ወ (and) + ተሰቅለ (was crucified)'],
        'በመዋዕለ': ['in the days of', 'ውዕለ (w\'ile - day)', 'Prep + Construct Pl. Noun', 'በ (in) + መዋዕለ (days of)'],
        'ጲላጦስ': ['Pilate', 'ጲላጦስ (P̣īlaṭos)', 'Proper Noun', 'ጲላጦስ (Pontius Pilate)'],
        'ጰንጤናዊ': ['Pontius', 'ጰንጤናዊ (P̣enṭénawī)', 'Proper Adjective', 'ጰንጤናዊ (Pontius)'],
        'ሐመ': ['suffered', 'ሐመ (ḥame - to suffer)', 'Verb (3rd Masc. Sg. Perfect)', 'ሐመ (He suffered)'],
        'ወሞተ': ['and died', 'ሞተ (mote - to die)', 'Conj + Verb', 'ወ (and) + ሞተ (He died)'],
        'ሞት': ['death', 'ሞተ (mote)', 'Noun', 'ሞት (death)'],
        'ወተቀብረ': ['and was buried', 'ቀበረ (ḳebere - to bury)', 'Conj + Passive Verb', 'ወ (and) + ተቀብረ (was buried)'],
        'ወተንሥአ': ['and rose again', 'ተንሥአ (tens\'a - to rise)', 'Conj + Verb', 'ወ (and) + ተንሥአ (He rose)'],
        'እሙታን': ['from the dead', 'ሞተ (mote)', 'Prep + Plural Noun', 'እም (from) + ሙታን (the dead)'],
        'ሙታን': ['the dead', 'ሞተ (mote)', 'Noun (Plural)', 'ሙታን (the dead)'],
        'ወሙታነ': ['and the dead (acc.)', 'ሞተ (mote)', 'Conj + Noun (Acc.)', 'ወ (and) + ሙታነ (the dead)'],
        'ሣልስት': ['third (fem.)', 'ሠለሰ (selese - three)', 'Ordinal Numeral', 'ሣልስት (third)'],
        'ጽሑፍ': ['written', 'ጸሐፈ (tseḥafe - to write)', 'Passive Participle', 'ጽሑፍ (written)'],
        'መጻሕፍት': ['Scriptures / books', 'ጸሐፈ (tseḥafe)', 'Noun (Plural)', 'መጻሕፍት (books / Scriptures)'],
        'መጽሐፈ': ['book / bill of', 'ጸሐፈ (tseḥafe)', 'Noun (Construct)', 'መጽሐፈ (book / record of)'],
        'ዐርገ': ['He ascended', 'ዐርገ (\'arge - to ascend)', 'Verb (3rd Masc. Sg. Perfect)', 'ዐርገ (He ascended)'],
        'ወነበረ': ['and sat', 'ነበረ (nebere - to sit/dwell)', 'Conj + Verb', 'ወ (and) + ነበረ (sat)'],
        'ይነብሩ': ['they dwell / sit', 'ነበረ (nebere)', 'Verb (3rd Pl.)', 'ይነብሩ (they dwell)'],
        'በየማነ': ['at the right hand of', 'የማን (yeman - right hand)', 'Prep + Construct Noun', 'በ (at) + የማነ (right hand of)'],
        'አቡሁ': ['His Father', 'አብ (\'ab - Father)', 'Noun + 3rd Masc. Suffix', 'አቡ- (Father) + -ሁ (His)'],
        'ለአቡሁ': ['of His Father', 'አብ (\'ab)', 'Prep + Noun + Suffix', 'ለ (of/to) + አቡሁ (His Father)'],
        'አቡከ': ['Your Father', 'አብ (\'ab)', 'Noun + 2nd Masc. Suffix', 'አቡ- (Father) + -ከ (Your)'],
        'አቡኪ': ['your father (fem.)', 'አብ (\'ab)', 'Noun + 2nd Fem. Suffix', 'አቡ- (father) + -ኪ (your)'],
        'ዳግመ': ['again / a second time', 'ደገመ (degeme - to repeat)', 'Adverb', 'ዳግመ (again / second time)'],
        'ዳግም': ['second', 'ደገመ (degeme)', 'Adjective', 'ዳግም (second)'],
        'ዳግማይ': ['Second', 'ደገመ (degeme)', 'Ordinal Adjective', 'ዳግማይ (Second)'],
        'ይመጽእ': ['He will come / comes', 'መጽአ (mets\'a - to come)', 'Verb (3rd Masc. Sg.)', 'ይመጽእ (He comes)'],
        'ዘይመጽእ': ['to come / which is to come', 'መጽአ (mets\'a)', 'Rel + Verb', 'ዘ (which) + ይመጽእ (comes)'],
        'ዘመጽአ': ['Who came', 'መጽአ (mets\'a)', 'Rel + Verb (Perfect)', 'ዘ (Who) + መጽአ (came)'],
        'መጻእከ': ['You came', 'መጽአ (mets\'a)', 'Verb (2nd Masc. Sg. Perfect)', 'መጻእከ (You came)'],
        'ምጽአቱ': ['His coming', 'መጽአ (mets\'a)', 'Noun + 3rd Masc. Suffix', 'ምጽአት (coming) + -ሁ (His)'],
        'በምጽአትከ': ['at Your coming', 'መጽአ (mets\'a)', 'Prep + Noun + Suffix', 'በ (at) + ምጽአትከ (Your coming)'],
        'ይኰንን': ['to judge', 'ኰነነ (kwenene - to judge)', 'Verb (3rd Masc. Sg.)', 'ይኰንን (He judges)'],
        'ሕያዋነ': ['the living (acc.)', 'ሐይወ (ḥaywe - to live)', 'Noun (Pl. Acc.)', 'ሕያዋነ (the living)'],
        'ምኅለቅት': ['end / limit', 'ኀልቀ (halḳe - to end)', 'Noun', 'ምኅለቅት (end)'],
        'ምኅየዊ': ['Life-Giver / life-giving', 'ሐይወ (ḥaywe - to live)', 'Participle', 'ምኅየዊ (Life-Giving)'],
        'ማኅየዊ': ['Life-Giver / life-giving', 'ሐይወ (ḥaywe)', 'Participle', 'ማኅየዊ (Life-Giving)'],
        'ዘሠረፀ': ['Who proceeds', 'ሠረፀ (seretse - to proceed/spring forth)', 'Rel + Verb', 'ዘ (Who) + ሠረፀ (proceeded)'],
        'ወንሰብሖ': ['and we glorify Him', 'ሰብሐ (sebḥa)', 'Conj + Verb + Obj Suffix', 'ወ + ንሰብሕ (we glorify) + -ኦ (Him)'],
        'ዘነበበ': ['Who spoke', 'ነበበ (nebebe - to speak)', 'Rel + Verb', 'ዘ (Who) + ነበበ (spoke)'],
        'ነቢይ': ['prophet', 'ነበየ (nebeye - to prophesy)', 'Noun', 'ነቢይ (prophet)'],
        'በነቢያት': ['by the prophets', 'ነበየ (nebeye)', 'Prep + Plural Noun', 'በ (by) + ነቢያት (the prophets)'],
        'ለነቢያት': ['of the prophets', 'ነበየ (nebeye)', 'Prep + Plural Noun', 'ለ (of/for) + ነቢያት (the prophets)'],
        'ጉባኤ': ['assembly / universal council', 'ገብአ (geb\'a - to gather)', 'Noun', 'ጉባኤ (catholic/universal assembly)'],
        'ዘሐዋርያት': ['apostolic / of the Apostles', 'ሐዋርያ (ḥawarya - apostle)', 'Rel + Plural Noun', 'ዘ (of) + ሐዋርያት (the Apostles)'],
        'ጥምቀት': ['baptism', 'ጠመቀ (ṭemeḳe - to baptize)', 'Noun', 'ጥምቀት (baptism)'],
        'ለሥርየተ': ['for the remission / forgiveness of', 'ሠረየ (sereye - to forgive)', 'Prep + Construct Noun', 'ለ (for) + ሥርየተ (remission of)'],
        'ወንሴፎ': ['and we look for / await in hope', 'ተሰፈወ (tesefewe - to hope)', 'Conj + Verb (1st Pl.)', 'ወ (and) + ንሴፎ (we hope for)'],
        'ትንሣኤ': ['resurrection', 'ተንሥአ (tens\'a - to rise)', 'Noun', 'ትንሣኤ (resurrection)'],
        'ወሕይወተ': ['and the life', 'ሐይወ (ḥaywe - to live)', 'Conj + Noun', 'ወ (and) + ሕይወተ (life)'],

        // Daily Prayer Stanzas 6, 7, 8, 9 & Magnificat (Stanza 10)
        'ፍጹም': ['perfect / completely', 'ፈጸመ (fetseme - to complete)', 'Adjective', 'ፍጹም (perfect)'],
        'ፍጹመ': ['perfect (acc.)', 'ፈጸመ (fetseme)', 'Adjective (Acc.)', 'ፍጹመ (perfect)'],
        'ኄር': ['Good / gracious', 'ኄር (hér - good)', 'Adjective', 'ኄር (Good)'],
        'ሰማያዊ': ['heavenly', 'ሰማይ (semay - heaven)', 'Adjective', 'ሰማያዊ (heavenly)'],
        '፫ተ': ['three (3x)', 'ሠለሰ (selese)', 'Numeral', '፫ተ (three)'],
        'ጊዜ': ['time / times', 'ጊዜ (gīzé - time)', 'Noun', 'ጊዜ (time / times)'],
        'ዘተቀደሰ': ['which was sanctified', 'ቀደሰ (ḳedese)', 'Rel + Passive Verb', 'ዘ (which) + ተቀደሰ (was sanctified)'],
        'በደሙ': ['with His Blood', 'ደም (dem - blood)', 'Prep + Noun + Suffix', 'በ (with) + ደሙ (His blood)'],
        'ወደሞ': ['and His Blood (acc.)', 'ደም (dem)', 'Conj + Noun + Suffix', 'ወ (and) + ደሞ (His blood)'],
        'ክቡር': ['precious / glorious / honored', 'ከብረ (kebre - to be honored)', 'Adjective', 'ክቡር (precious / glorious)'],
        'ክቡረ': ['precious (acc.)', 'ከብረ (kebre)', 'Adjective (Acc.)', 'ክቡረ (precious)'],
        'ጽንዕነ': ['our strength / firmness', 'ጸንዐ (tsen\'a - to be strong)', 'Noun + 1st Pl. Suffix', 'ጽንዕ (strength) + -ነ (our)'],
        'ቤዛነ': ['our ransom / redemption', 'ቤዘወ (bézewe - to redeem)', 'Noun + 1st Pl. Suffix', 'ቤዛ (redemption) + -ነ (our)'],
        'አይሁድ': ['the Jews', 'ይሁዳ (Yhuda)', 'Collective Noun', 'አይሁድ (the Jews)'],
        'መስቀሉ': ['His Cross', 'ሰቀለ (seḳele)', 'Noun + 3rd Masc. Suffix', 'መስቀል (Cross) + -ሁ (His)'],
        'ለመስቀለ': ['to the Cross of', 'ሰቀለ (seḳele)', 'Prep + Construct Noun', 'ለ (to) + መስቀለ (Cross of)'],
        'ወለመስቀሉ': ['and to His Cross', 'ሰቀለ (seḳele)', 'Conj + Prep + Noun + Suffix', 'ወ + ለ + መስቀሉ (and to His Cross)'],
        'ለመንፈስ': ['to the Spirit', 'ነፍሰ (nefse)', 'Prep + Noun', 'ለ (to) + መንፈስ (the Spirit)'],
        'በመንፈስ': ['in the Spirit', 'ነፍሰ (nefse)', 'Prep + Noun', 'በ (in) + መንፈስ (the Spirit)'],
        'በመንፈሰ': ['by the spirit of', 'ነፍሰ (nefse)', 'Prep + Construct Noun', 'በ (by) + መንፈሰ (spirit of)'],
        'መንፈስ': ['Spirit', 'ነፍሰ (nefse)', 'Noun', 'መንፈስ (Spirit)'],
        'መንፈስየ': ['my spirit', 'ነፍሰ (nefse)', 'Noun + 1st Sg. Suffix', 'መንፈስ (spirit) + -የ (my)'],
        'ይደልዎሙ': ['It is due / fitting for Them', 'ደለወ (delewe - to be worthy)', 'Verb + 3rd Pl. Suffix', 'ይደሉ (is worthy) + -ሆሙ (for Them)'],
        'ይደልዋ': ['It is due / fitting for her', 'ደለወ (delewe)', 'Verb + 3rd Fem. Suffix', 'ይደሉ (is worthy) + -ሃ (for her)'],
        'ይደልዎ': ['It is due / fitting for it/Him', 'ደለወ (delewe)', 'Verb + 3rd Masc. Suffix', 'ይደሉ (is worthy) + -ኦ (for it/Him)'],
        'ይዘከረነ': ['may He remember us', 'ዘከረ (zekere - to remember)', 'Verb + 1st Pl. Suffix', 'ይዘከር (may He remember) + -ነ (us)'],
        'ወተዘከረ': ['and He remembered', 'ዘከረ (zekere)', 'Conj + Verb (Perfect)', 'ወ (and) + ተዘከረ (remembered)'],
        'ኢያስተኀፍረነ': ['may He not put us to shame', 'ኀፍረ (hafre - to be ashamed)', 'Neg + Causative Verb + Suffix', 'ኢ- (not) + ያስተኀፍር (put to shame) + -ነ (us)'],
        'ለሰብሖተ': ['for the glorification of', 'ሰብሐ (sebḥa)', 'Prep + Construct Infinitive', 'ለ (for) + ሰብሖተ (glorifying of)'],
        'ስሙ': ['His Name', 'ስም (sm - name)', 'Noun + 3rd Masc. Suffix', 'ስም (name) + -ሁ (His)'],
        'ያንቅሀነ': ['may He awaken us', 'ነቅሀ (neḳha - to awake)', 'Causative Verb + Suffix', 'ያንቅህ (may He awaken) + -ነ (us)'],
        'ወበአምልኮቱ': ['and in His worship', 'መለከ (meleke)', 'Conj + Prep + Noun + Suffix', 'ወ + በ + አምልኮቱ (and in His worship)'],
        'ያጽንአነ': ['may He strengthen us', 'ጸንዐ (tsen\'a)', 'Causative Verb + Suffix', 'ያጽንእ (may He strengthen) + -ነ (us)'],
        'አዕርጊ': ['lift up / offer up (fem.)', 'ዐርገ (\'arge - to ascend)', 'Causative Imperative (Fem.)', 'አዕርጊ (lift up!)'],
        'ጸሎተ': ['Prayer of', 'ጸለየ (tseleye)', 'Noun (Construct)', 'ጸሎተ (Prayer of)'],
        'ጸሎተነ': ['our prayer', 'ጸለየ (tseleye)', 'Noun + 1st Pl. Suffix', 'ጸሎት (prayer) + -ነ (our)'],
        'ወአስተሥርዪ': ['and obtain forgiveness (fem.)', 'ሠረየ (sereye)', 'Conj + Causative Imperative', 'ወ + አስተሥርዪ (cause to be forgiven)'],
        'መንበሩ': ['His throne', 'ነበረ (nebere - to sit)', 'Noun + 3rd Masc. Suffix', 'መንበር (throne) + -ሁ (His)'],
        'እመናብርቲሆሙ': ['from their thrones', 'ነበረ (nebere)', 'Prep + Pl. Noun + Suffix', 'እም (from) + መናብርት (thrones) + -ሆሙ (their)'],
        'ለዘአብልዐነ': ['To Him who fed us', 'በልዐ (bel\'a - to eat)', 'Prep + Rel + Verb + Suffix', 'ለዘ (to Him who) + አብልዐነ (fed us)'],
        'ኅብስተ': ['bread', 'ኅብስት (hbst - bread)', 'Noun (Acc.)', 'ኅብስተ (bread)'],
        'ወለዘአስተየነ': ['And to Him who gave us to drink', 'ሰትየ (setye - to drink)', 'Conj + Prep + Rel + Verb + Suffix', 'ወለዘ (and to Him who) + አስተየነ (gave us to drink)'],
        'ጽዋዓ': ['cup / chalice', 'ጽዋዕ (tswa\'i - cup)', 'Noun (Acc.)', 'ጽዋዓ (cup)'],
        'ወለዘሠርዐ': ['And to Him who ordained / prepared', 'ሠርዐ (ser\'a - to ordain)', 'Conj + Prep + Rel + Verb', 'ወለዘ (and to Him who) + ሠርዐ (ordained)'],
        'ወአራዘነ': ['and our clothing', 'አራዝ (\'araz - clothing)', 'Conj + Noun + Suffix', 'ወ (and) + አራዝ (clothing) + -ነ (our)'],
        'ወለዘተዐገሠ': ['And to Him who was patient with', 'ተዐገሠ (te\'agese - to be patient)', 'Conj + Prep + Rel + Verb', 'ወለዘ + ተዐገሠ (was patient with)'],
        'ወለዘአብጽሐነ': ['And to Him who brought us', 'በጽሐ (betsḥa - to arrive/reach)', 'Conj + Prep + Rel + Verb + Suffix', 'ወለዘ + አብጽሐነ (brought us)'],
        'ሰዓት': ['hour', 'ሰዓት (se\'at - hour)', 'Noun', 'ሰዓት (hour)'],
        'ስዓት': ['hour', 'ሰዓት (se\'at - hour)', 'Noun', 'ስዓት (hour)'],
        'ወአኰቴተ': ['and thanksgiving', 'አኰተ (\'akwete - to thank)', 'Conj + Noun', 'ወ (and) + አኰቴተ (thanksgiving)'],
        'ልዑል': ['Most High', 'ልዕለ (l\'ile - to be high)', 'Adjective', 'ልዑል (Most High / Exalted)'],
        'ልዑለ': ['exalted (acc.)', 'ልዕለ (l\'ile)', 'Adjective (Acc.)', 'ልዑለ (exalted)'],
        'ወለወላዲቱ': ['and to His Mother (Bearer)', 'ወለደ (welede)', 'Conj + Prep + Noun + Suffix', 'ወ + ለ + ወላዲቱ (His Mother)'],
        'ይትአኰት': ['may it be thanked / praised', 'አኰተ (\'akwete)', 'Verb (Passive Jussive)', 'ይትአኰት (let it be thanked)'],
        'ወይሰባሕ': ['and may it be glorified', 'ሰብሐ (sebḥa)', 'Conj + Passive Jussive', 'ወ (and) + ይሰባሕ (be glorified)'],
        'ወትረ': ['always / continually', 'ወትረ (wetre)', 'Adverb', 'ወትረ (always)'],
        'ናስተበቍዐኪ': ['we beseech you (fem.)', 'በቍዐ (beḳw\'a)', 'Verb (1st Pl.) + 2nd Fem. Suffix', 'ናስተበቍዕ (we beseech) + -ኪ (you)'],
        'እምአርዌ': ['From the beast', 'አርዌ (\'arwé - beast)', 'Prep + Noun', 'እም (from) + አርዌ (beast)'],
        'ነዓዊ': ['ravenous / hunting', 'ነዐወ (ne\'awe - to hunt)', 'Active Participle', 'ነዓዊ (predatory / ravenous)'],
        'ሐና': ['Anne (St. Hannah)', 'ሐና (Ḥana)', 'Proper Noun', 'ሐና (St. Anne, mother of Mary)'],
        'ወኢያቄም': ['and Joachim', 'ኢያቄም (\'Īyaḳém)', 'Conj + Proper Noun', 'ወ (and) + ኢያቄም (St. Joachim)'],
        'ማኅበረነ': ['our congregation / community', 'ኀበረ (habere - to unite)', 'Noun + 1st Pl. Suffix', 'ማኅበር (congregation) + -ነ (our)'],
        'ባርኪ': ['bless! (fem. sg.)', 'ባረከ (bareke - to bless)', 'Verb (2nd Fem. Sg. Imperative)', 'ባርኪ (bless!)'],
        'ባርክኒ': ['bless me! (fem. sg.)', 'ባረከ (bareke)', 'Imperative (Fem.) + 1st Sg. Suffix', 'ባርኪ (bless) + -ኒ (me)'],
        'ባረኪዮ': ['you blessed him', 'ባረከ (bareke)', 'Verb (2nd Fem. Sg.) + Obj Suffix', 'ባረኪ (you blessed) + -ዮ (him)'],
        'ባረክናከ': ['we blessed You', 'ባረከ (bareke)', 'Verb (1st Pl.) + 2nd Masc. Suffix', 'ባረክና (we blessed) + -ከ (You)'],
        'ሉቃ': ['Luke', 'ሉቃስ (Luḳas)', 'Proper Noun (Abbrev.)', 'ሉቃስ (Gospel of St. Luke)'],
        '፩': ['1 (One)', 'አሐዱ (\'aḥadu)', 'Ethiopic Numeral', '፩ (1)'],
        '፵፮': ['46 (Forty-six)', 'አርብዓ ወስድስቱ', 'Ethiopic Numeral', '፵ (40) + ፮ (6)'],
        '፶፭': ['55 (Fifty-five)', 'ኃምሳ ወኃምስቱ', 'Ethiopic Numeral', '፶ (50) + ፭ (5)'],
        'ታዐብዮ': ['magnifies Him', 'ዐብየ (\'abye - to be great)', 'Causative Verb + Obj Suffix', 'ታዐቢ (she magnifies) + -ዮ (Him)'],
        'ወትትሐሠይ': ['and rejoices', 'ተሐሠየ (teḥaseye - to rejoice)', 'Conj + Verb (3rd Fem. Sg.)', 'ወ (and) + ትትሐሠይ (rejoices)'],
        'ወተሐሠይ': ['and be glad!', 'ተሐሠየ (teḥaseye)', 'Conj + Imperative', 'ወ (and) + ተሐሠይ (be glad!)'],
        'ርእየ': ['He regarded / saw', 'ርእየ (r\'iye - to see)', 'Verb (3rd Masc. Sg. Perfect)', 'ርእየ (He saw / looked upon)'],
        'ወርኢነ': ['and we saw', 'ርእየ (r\'iye)', 'Conj + Verb (1st Pl. Perfect)', 'ወ (and) + ርኢነ (we saw)'],
        'ሕማማ': ['her lowly state / affliction', 'ሐመ (ḥame)', 'Noun + 3rd Fem. Suffix', 'ሕማም (lowliness/suffering) + -ሃ (her)'],
        'ለሕማምኪ': ['your pain / sorrow', 'ሐመ (ḥame)', 'Prep + Noun + 2nd Fem. Suffix', 'ለ + ሕማምኪ (your pain)'],
        'ለአመቱ': ['of His maidservant / handmaid', 'አመት (\'amet - handmaid)', 'Prep + Noun + Suffix', 'ለ (of) + አመቱ (His handmaid)'],
        'ወናሁ': ['And behold', 'ናሁ (nahu - behold)', 'Conj + Interjection', 'ወ (and) + ናሁ (behold)'],
        'እምይእዜሰ': ['henceforth / from now on', 'ይእዜ (y\'izé - now)', 'Prep + Adverb + Enclitic', 'እም (from) + ይእዜ (now) + -ሰ'],
        'ያስተበጽዑኒ': ['will call me blessed', 'ብፁዕ (btsu\'i - blessed)', 'Verb (3rd Pl.) + 1st Sg. Suffix', 'ያስተበጽዑ (they call blessed) + -ኒ (me)'],
        'ትውልድ': ['generation / generations', 'ወለደ (welede)', 'Noun', 'ትውልድ (generation)'],
        'ለትውልደ': ['from generation (unto generation)', 'ወለደ (welede)', 'Prep + Construct Noun', 'ለ (unto) + ትውልደ (generation of)'],
        'ገብረ': ['He has done / made', 'ገብረ (gebre - to do/make)', 'Verb (3rd Masc. Sg. Perfect)', 'ገብረ (He did / made)'],
        'ወገብረ': ['And He has done / shown', 'ገብረ (gebre)', 'Conj + Verb (Perfect)', 'ወ (and) + ገብረ (He did)'],
        'ግብሩ': ['His work / deed', 'ገብረ (gebre)', 'Noun + 3rd Masc. Suffix', 'ግብር (work) + -ሁ (His)'],
        'ዐቢያተ': ['great things', 'ዐብየ (\'abye - to be great)', 'Adjective (Pl. Acc.)', 'ዐቢያተ (great things)'],
        'ወሣህሉኒ': ['And His mercy', 'ሣህል (sahl - mercy)', 'Conj + Noun + Suffix', 'ወ + ሣህሉ (His mercy) + -ኒ'],
        'ሣህሎ': ['His mercy (acc.)', 'ሣህል (sahl)', 'Noun + 3rd Masc. Suffix', 'ሣህል (mercy) + -ኦ (His)'],
        'ይፈርህዎ': ['they fear Him', 'ፈርሀ (ferha - to fear/revere)', 'Verb (3rd Pl.) + Obj Suffix', 'ይፈርሁ (they fear) + -ዎ (Him)'],
        'በመዝራዕቱ': ['with His arm', 'መዝራዕት (mezra\'it - arm)', 'Prep + Noun + Suffix', 'በ (with) + መዝራዕቱ (His arm)'],
        'መዝራዕቶ': ['His arm (acc.)', 'መዝራዕት (mezra\'it)', 'Noun + 3rd Masc. Suffix', 'መዝራዕት (arm) + -ኦ (His)'],
        'ወዘረዎሙ': ['and He scattered them', 'ዘረወ (zerewe - to scatter)', 'Conj + Verb + Obj Suffix', 'ወ + ዘረወ (scattered) + -ሆሙ (them)'],
        'ያዐብዩ': ['they exalt / are proud in', 'ዐብየ (\'abye)', 'Causative Verb (3rd Pl.)', 'ያዐብዩ (they magnify/exalt)'],
        'ልብ': ['heart', 'ልብ (lb - heart)', 'Noun', 'ልብ (heart)'],
        'ልቡ': ['His heart', 'ልብ (lb)', 'Noun + 3rd Masc. Suffix', 'ልብ (heart) + -ሁ (His)'],
        'ልቦሙ': ['their hearts', 'ልብ (lb)', 'Noun + 3rd Pl. Suffix', 'ልብ (heart) + -ሆሙ (their)'],
        'ወነሠቶሙ': ['And He put down / overthrew them', 'ነሠተ (nesete - to pull down)', 'Conj + Verb + Obj Suffix', 'ወ + ነሠተ (brought down) + -ሆሙ (them)'],
        'ወነሠተ': ['and demolished / overthrew', 'ነሠተ (nesete)', 'Conj + Verb (Perfect)', 'ወ (and) + ነሠተ (demolished)'],
        'ለኀያላን': ['the mighty', 'ኀይለ (hayle)', 'Prep + Plural Noun', 'ለ (obj.) + ኀያላን (the mighty)'],
        'ወአዕበዮሙ': ['and exalted them', 'ዐብየ (\'abye)', 'Conj + Causative Verb + Suffix', 'ወ + አዕበየ (exalted) + -ሆሙ (them)'],
        'ለትሑታን': ['the lowly / humble', 'ትሕተ (tḥte - to be humble)', 'Prep + Plural Noun', 'ለ (obj.) + ትሑታን (the humble)'],
        'ወአጽገቦሙ': ['And He filled / satisfied them', 'ጸግበ (tsegbe - to be full)', 'Conj + Causative Verb + Suffix', 'ወ + አጽገበ (filled) + -ሆሙ (them)'],
        'በረከቶ': ['His good things / blessing', 'ባረከ (bareke)', 'Noun + 3rd Masc. Suffix', 'በረከት (blessing) + -ኦ (His)'],
        'ለርኁባን': ['the hungry', 'ርኅበ (rhbe - to hunger)', 'Prep + Plural Noun', 'ለ (obj.) + ርኁባን (the hungry)'],
        'ወፈነዎሙ': ['and He sent them away', 'ፈነወ (fenewe - to send)', 'Conj + Verb + Obj Suffix', 'ወ + ፈነወ (sent) + -ሆሙ (them)'],
        'ፈነወ': ['He sent', 'ፈነወ (fenewe)', 'Verb (3rd Masc. Sg. Perfect)', 'ፈነወ (He sent)'],
        'ዕራቆሙ': ['empty', 'ዕራቅ (\'iraḳ - empty/naked)', 'Adverbial Noun + 3rd Pl. Suffix', 'ዕራቅ (empty) + -ሆሙ (them)'],
        'ለብዑላን': ['the rich', 'ብዕለ (b\'ile - to be rich)', 'Prep + Plural Noun', 'ለ (obj.) + ብዑላን (the rich)'],
        'ወተወክፎ': ['He helped / received him', 'ተወክፈ (tewekfe - to receive)', 'Conj + Verb + Obj Suffix', 'ወ + ተወክፈ (received) + -ኦ (him)'],
        'ለእስራኤል': ['Israel', 'እስራኤል (\'Isra\'él)', 'Prep + Proper Noun', 'ለ (obj.) + እስራኤል (Israel)'],
        'ቍልዔሁ': ['His servant / child', 'ቍልዔ (ḳwl\'é - servant/youth)', 'Noun + 3rd Masc. Suffix', 'ቍልዔ (servant) + -ሁ (His)'],
        'ለአበዊነ': ['to our fathers', 'አብ (\'ab - father)', 'Prep + Pl. Noun + Suffix', 'ለ (to) + አበው (fathers) + -ነ (our)'],
        'ለአብርሃም': ['to Abraham', 'አብርሃም (\'Abrham)', 'Prep + Proper Noun', 'ለ (to) + አብርሃም (Abraham)'],
        'ወለዘርኡ': ['and to his seed / descendants', 'ዘርእ (zer\'i - seed)', 'Conj + Prep + Noun + Suffix', 'ወ + ለ + ዘርኡ (his seed)'],

        // Intro & Monday Praise of Mary (Weddase Maryam - Stanzas 1 to 9)
        'ውዳሴ': ['Praise', 'ወደሰ (wedese - to praise)', 'Noun', 'ውዳሴ (Praise)'],
        'ውዳሴሃ': ['Her Praise (Praise of her)', 'ወደሰ (wedese)', 'Noun + 3rd Fem. Suffix', 'ውዳሴ (Praise) + -ሃ (her)'],
        'ዘ፯ቱ': ['of the seven (7)', 'ሰብዐቱ (seb\'atu - seven)', 'Rel + Numeral', 'ዘ (of) + ፯ቱ (the seven)'],
        'ዘደረሰ': ['which composed', 'ደረሰ (derese - to compose)', 'Rel + Verb (Perfect)', 'ዘ (which) + ደረሰ (composed)'],
        'ኤፍሬም': ['Ephrem (St. Ephraim)', 'ኤፍሬም (\'Éfrém)', 'Proper Noun', 'ቅዱስ ኤፍሬም (St. Ephrem)'],
        'ሶርያዊ': ['the Syrian', 'ሶርያ (Sorya - Syria)', 'Gentilic Adjective', 'ሶርያዊ (the Syrian)'],
        'ፍትሕኒ': ['loose me / set me free', 'ፈትሐ (fetḥa - to untie/judge)', 'Imperative (Fem.) + 1st Sg. Suffix', 'ፍትሒ (loose) + -ኒ (me)'],
        'እማዕሠረ': ['from the bonds of', 'አሠረ (\'asere - to bind)', 'Prep + Construct Noun', 'እም (from) + ማዕሠረ (bonds of)'],
        'ወወለተ': ['and daughter of', 'ወለደ (welede)', 'Conj + Construct Noun (Fem.)', 'ወ (and) + ወለተ (daughter of)'],
        'ወቀድስኒ': ['and sanctify me', 'ቀደሰ (ḳedese)', 'Conj + Imperative + Suffix', 'ወ (and) + ቀድስኒ (sanctify me)'],
        'ወአንጽሕኒ': ['and cleanse me', 'ነጽሐ (netsḥa - to be pure)', 'Conj + Causative Imperative + Suffix', 'ወ (and) + አንጽሕኒ (cleanse me)'],
        'ዘይትነበብ': ['which is read', 'ነበበ (nebebe - to read)', 'Rel + Passive Verb', 'ዘ (which) + ይትነበብ (is read)'],
        'ሰኑይ': ['Monday', 'ሰኑይ (senuy - Monday)', 'Noun', 'ዕለተ ሰኑይ (Monday)'],
        'ፈቀደ': ['desired / willed', 'ፈቀደ (feḳede - to desire/will)', 'Verb (3rd Masc. Sg. Perfect)', 'ፈቀደ (He desired)'],
        'ያግእዞ': ['to set him free', 'አግዐዘ (\'ag\'aze - to liberate)', 'Causative Subjunctive + Suffix', 'ያግእዝ (to set free) + -ኦ (him)'],
        'ወአግዓዛ': ['and He set her free', 'አግዐዘ (\'ag\'aze)', 'Conj + Verb + 3rd Fem. Suffix', 'ወ + አግዓዘ (set free) + -ሃ (her)'],
        'አግዓዝያነ': ['free (plural)', 'አግዐዘ (\'ag\'aze)', 'Adjective (Pl. Acc.)', 'አግዓዝያነ (free ones)'],
        'አግዓዚተ': ['free (fem.)', 'አግዐዘ (\'ag\'aze)', 'Adjective (Fem. Acc.)', 'አግዓዚተ (free woman)'],
        'አዳም': ['Adam', 'አዳም (\'Adam)', 'Proper Noun', 'አዳም (Adam, the first man)'],
        'ለአዳም': ['Adam (acc. / to Adam)', 'አዳም (\'Adam)', 'Prep + Proper Noun', 'ለ (obj./to) + አዳም (Adam)'],
        'ኅዙነ': ['sad / grieving', 'ኀዘነ (hazene - to be sad)', 'Adjective (Acc.)', 'ኅዙነ (sorrowful)'],
        'ወትኩዘ': ['and sorrowful / distressed of', 'ተከዘ (tekeze - to grieve)', 'Conj + Construct Adjective', 'ወ (and) + ትኩዘ (heavy-hearted)'],
        'ወያግብኦ': ['and to bring him back / restore him', 'ገብአ (geb\'a - to return)', 'Conj + Causative Verb + Suffix', 'ወ + ያግብኦ (bring him back)'],
        'ያግብኦ': ['to restore / bring him back', 'ገብአ (geb\'a)', 'Causative Subjunctive + Suffix', 'ያግብእ (bring back) + -ኦ (him)'],
        'ወትገብእ': ['and you shall return', 'ገብአ (geb\'a)', 'Conj + Verb (2nd Masc. Sg.)', 'ወ (and) + ትገብእ (you shall return)'],
        'ዘትካት': ['former / ancient / of old', 'ትካት (tkat - antiquity)', 'Rel + Noun', 'ዘ (of) + ትካት (former time)'],
        'ሠረቀ': ['He shone forth / dawned', 'ሠረቀ (sereḳe - to rise/shine)', 'Verb (3rd Masc. Sg. Perfect)', 'ሠረቀ (shone forth)'],
        'እምድንግል': ['from the Virgin', 'ድንግል (dngl)', 'Prep + Noun', 'እም (from) + ድንግል (the Virgin)'],
        'ዘርአ': ['seed of', 'ዘርእ (zer\'i - seed)', 'Noun (Construct)', 'ዘርአ (seed of)'],
        'ለሔዋን': ['Upon Eve / to Eve', 'ሔዋን (Ḥéwan - Eve)', 'Prep + Proper Noun', 'ለ (to/upon) + ሔዋን (Eve)'],
        'ወለሔዋን': ['and of Eve', 'ሔዋን (Ḥéwan)', 'Conj + Prep + Proper Noun', 'ወ + ለ + ሔዋን (and Eve)'],
        'አስሐታ': ['deceived her / led her astray', 'ስሕተ (sḥte - to err)', 'Causative Verb + 3rd Fem. Suffix', 'አስሐተ (deceived) + -ሃ (her)'],
        'እም스ህተት': ['from error', 'ስሕተ (sḥte)', 'Prep + Noun', 'እም (from) + ስሕተት (error)'],
        'እምስሕተት': ['from error', 'ስሕተ (sḥte)', 'Prep + Noun', 'እም (from) + ስሕተት (error)'],
        'ከይሲ': ['the serpent', 'ከይሲ (keysī - serpent)', 'Noun', 'ከይሲ (serpent)'],
        'ፈትሐ': ['passed judgment', 'ፈትሐ (fetḥa - to judge)', 'Verb (3rd Masc. Sg. Perfect)', 'ፈትሐ (judged)'],
        'ፍትሐ': ['the sentence / judgment of', 'ፈትሐ (fetḥa)', 'Noun (Construct)', 'ፍትሐ (judgment of)'],
        'ብዙኅ': ['greatly / much', 'በዝኀ (bezha - to abound)', 'Adjective / Adverb', 'ብዙኅ (much / greatly)'],
        'አበዝኆ': ['I will multiply it', 'በዝኀ (bezha)', 'Causative Verb (1st Sg.) + Suffix', 'አበዝኅ (I multiply) + -ኦ (it)'],
        'ብዝኅት': ['abundant / abounded', 'በዝኀ (bezha)', 'Adjective (Fem.)', 'ብዝኅት (abundant)'],
        'ትበዝኅ': ['abounds / abounded much more', 'በዝኀ (bezha)', 'Verb (3rd Fem. Sg.)', 'ትበዝኅ (abounds)'],
        'ወለፃዕርኪ': ['and your suffering / travail', 'ፃዕር (tsa\'ir - pain/travail)', 'Conj + Prep + Noun + Suffix', 'ወ + ለ + ፃዕርኪ (your pain)'],
        'እምጻዕረ': ['from the pain / pang of', 'ፃዕር (tsa\'ir)', 'Prep + Construct Noun', 'እም (from) + ጻዕረ (pain of)'],
        'ሠምረ': ['delighted / was pleased', 'ሠምረ (semre - to be pleased)', 'Verb (3rd Masc. Sg. Perfect)', 'ሠምረ (was pleased)'],
        'ሥምረቱ': ['His goodwill / good pleasure', 'ሠምረ (semre)', 'Noun + 3rd Masc. Suffix', 'ሥምረት (goodwill) + -ሁ (His)'],
        'ፍቅረ': ['the love of', 'አፍቀረ (\'afḳere - to love)', 'Noun (Construct)', 'ፍቅረ (love of)'],
        'አፍቀሮ': ['He loved it (the world)', 'አፍቀረ (\'afḳere)', 'Verb (3rd Sg.) + Obj Suffix', 'አፍቀረ (He loved) + -ኦ (it)'],
        'ቃል': ['the Word (Logos)', 'ቃል (ḳal - Word)', 'Noun', 'ቃል (The Divine Word / Logos)'],
        'ወኀደረ': ['and dwelt / tabernacled', 'ኀደረ (hadere - to dwell)', 'Conj + Verb (Perfect)', 'ወ (and) + ኀደረ (dwelt)'],
        'ይሣሃለነ': ['to have mercy on us', 'ሣህል (sahl - mercy)', 'Verb (Subjunctive) + Suffix', 'ይሣሃል (have mercy) + -ነ (on us)'],
        'ኢሳይያስ': ['Isaiah', 'ኢሳይያስ (\'Īsayyas)', 'Proper Noun', 'ነቢይ ኢሳይያስ (Prophet Isaiah)'],
        'ትንቢት': ['prophecy', 'ነበየ (nebeye)', 'Noun', 'ትንቢት (prophecy)'],
        'ምሥጢሮ': ['the mystery of Him', 'ምሥጢር (msṭīr - mystery)', 'Noun + 3rd Masc. Suffix', 'ምሥጢር (mystery) + -ኦ (of Him)'],
        'ለዐማኑኤል': ['of Emmanuel', 'ዐማኑኤል (\'Amanu\'él)', 'Prep + Proper Noun', 'ለ (of) + ዐማኑኤል (Emmanuel — God with us)'],
        'ጸርሐ': ['he cried out', 'ጸርሐ (tserḥa - to cry out)', 'Verb (3rd Masc. Sg. Perfect)', 'ጸርሐ (cried out)'],
        'ይጸርሑ': ['they cry out', 'ጸርሐ (tserḥa)', 'Verb (3rd Masc. Pl.)', 'ይጸርሑ (they cry out)'],
        'ሕፃን': ['a Child / Infant', 'ሕፃን (ḥtsan - child)', 'Noun', 'ሕፃን (Child)'],
        'ዘመደ': ['O race / family of', 'ዘመድ (zemed - kin/race)', 'Noun (Construct)', 'ዘመደ (race/offspring of)'],
        'ዕጓለ': ['children / offspring of (with እመሕያው)', 'ዕጓል (\'igwal - offspring)', 'Noun (Construct)', 'ዕጓለ እመሕያው (mankind / children of Eve)'],
        'እመሕያው': ['mother of the living (Eve)', 'እም (mother) + ሕያው (living)', 'Compound Title', 'ዕጓለ እመሕያው (children of the mother of the living)'],
        'ወመጠወ': ['and He gave / handed over', 'መጠወ (meṭewe - to give)', 'Conj + Verb (Perfect)', 'ወ (and) + መጠወ (He gave)'],
        'ይህየው': ['may live', 'ሐይወ (ḥaywe - to live)', 'Verb (3rd Masc. Sg. Subjunctive)', 'ይህየው (may live)'],
        'ዘሀሎ': ['He Who is / was', 'ሀለወ (halewe - to be)', 'Rel + Verb', 'ዘ (Who) + ሀሎ (is/was)'],
        'ሀለወት': ['was / existed (fem.)', 'ሀለወ (halewe)', 'Verb (3rd Fem. Sg. Perfect)', 'ሀለወት (existed)'],
        'ወይሄሉ': ['and Who ever lives / remains', 'ሀለወ (halewe)', 'Conj + Verb (Imperfect)', 'ወ (and) + ይሄሉ (abides forever)'],
        'ወካዕበ': ['and again', 'ካዕበ (ka\'ibe - again)', 'Conj + Adverb', 'ወ (and) + ካዕበ (again)'],
        'ውላጤ': ['alteration / change', 'ወለጠ (weleṭe - to change)', 'Noun', 'ውላጤ (change / alteration)'],
        'ኢተበዐደ': ['was not divided / alienated', 'በዐደ (be\'ade - to separate)', 'Neg + Passive Verb', 'ኢ- (not) + ተበዐደ (divided)'],
        'ወኢተፈልጠ': ['and was not separated', 'ፈለጠ (feleṭe - to separate)', 'Conj + Neg + Passive Verb', 'ወኢ- (and not) + ተፈልጠ (separated)'],
        'ራእይ': ['Form / Person (prosōpon)', 'ርእየ (r\'iye)', 'Noun', 'ራእይ (Form / aspect)'],
        'ህላዌ': ['Being / Essence (hypostasis)', 'ሀለወ (halewe)', 'Noun', 'ህላዌ (Essence / Being)'],
        'ልሔም': ['Bethlehem (with ቤተ)', 'ቤተ ልሔም (Béte Lḥém)', 'Proper Noun', 'ቤተ ልሔም (Bethlehem — House of Bread)'],
        'ሀገሮሙ': ['their city', 'ሀገር (hager - city)', 'Noun + 3rd Pl. Suffix', 'ሀገር (city) + -ሆሙ (their)'],
        'በሀገረ': ['in the city of', 'ሀገር (hager)', 'Prep + Construct Noun', 'በ (in) + ሀገረ (city of)'],
        'ቀዳሚ': ['the first', 'ቀደመ (ḳedeme)', 'Adjective', 'ቀዳሚ (first / primal)'],
        'ገነት': ['Paradise / Garden', 'ገነት (genet - garden)', 'Noun', 'ገነት (Paradise)'],
        'ይስዐር': ['to abolish / annul', 'ሰዐረ (se\'are - to abolish)', 'Verb (Subjunctive)', 'ይስዐር (to abolish)'],
        'ሰዐረ': ['He abolished', 'ሰዐረ (se\'are)', 'Verb (3rd Masc. Sg. Perfect)', 'ሰዐረ (He abolished)'],
        'መሬት': ['dust / earth', 'መሬት (merét - dust/soil)', 'Noun', 'መሬት (dust)'],
        'ይሴብሕዎ': ['they praise Him', 'ሰብሐ (sebḥa)', 'Verb (3rd Pl.) + Obj Suffix', 'ይሴብሑ (they praise) + -ዎ (Him)'],
        'ምክሮ': ['his plot / counsel', 'መከረ (mekere - to plot/counsel)', 'Noun + 3rd Masc. Suffix', 'ምክር (counsel/plot) + -ኦ (his)'],
        'ወሠጠጠ': ['And He tore up', 'ሠጠጠ (seṭeṭe - to tear/rend)', 'Conj + Verb (Perfect)', 'ወ (and) + ሠጠጠ (tore up)'],
        'ዕዳሆሙ': ['their debt', 'ዕዳ (\'ida - debt)', 'Noun + 3rd Pl. Suffix', 'ዕዳ (debt) + -ሆሙ (their)'],
        'ወረሰዮሙ': ['and He made them', 'ረሰየ (reseye - to make/render)', 'Conj + Verb + Obj Suffix', 'ወ + ረሰየ (made) + -ሆሙ (them)'],
        'ወረሰይካ': ['and You made her', 'ረሰየ (reseye)', 'Conj + Verb (2nd Sg.) + Suffix', 'ወ + ረሰይከ (You made) + -ሃ (her)'],
        'ዳዊት': ['David (King David)', 'ዳዊት (Dawīt)', 'Proper Noun', 'ንጉሥ ዳዊት (King David)'],
        'ዘያበርህ': ['Who enlightens / shines upon', 'በርሀ (berha - to shine)', 'Rel + Causative Verb', 'ዘ (Who) + ያበርህ (enlightens)'],
        'ልደት': ['sonship / birth', 'ወለደ (welede)', 'Noun', 'መንፈስ ልደት (spirit of sonship / adoption)']
    };

    Object.keys(GEEZ_EXTENDED_GLOSSES).forEach(wordKey => {
        if (!GEEZ_WORD_DICTIONARY[wordKey]) {
            const [meaning, root, pos, breakdown] = GEEZ_EXTENDED_GLOSSES[wordKey];
            GEEZ_WORD_DICTIONARY[wordKey] = {
                geez: wordKey,
                phonetic: wordKey,
                meaning,
                root,
                pos,
                breakdown: breakdown || wordKey,
                cognates: 'Root: ' + root,
                note: 'Used in Daily Prayer and the Praises of Our Lady Mary (ውዳሴ ማርያም).'
            };
        }
    });

    function getWordPhonetic(word, fallback) {
        if (typeof window !== 'undefined' && window.__mountOfMercy && typeof window.__mountOfMercy.transliterateGeezToPhonetic === 'function') {
            return window.__mountOfMercy.transliterateGeezToPhonetic(word);
        }
        if (typeof window !== 'undefined' && typeof window.transliterateGeezToPhonetic === 'function') {
            return window.transliterateGeezToPhonetic(word);
        }
        return fallback || word;
    }

    // Helper: Decompose any Ge'ez word into prefix + stem + suffix using morphological rules
    function analyzeGeezWord(rawWord) {
        if (!rawWord) return null;
        const clean = rawWord.replace(/[፡።፣፤፥፦፧፨"“”'’()[\]]/g, '').trim();
        if (!clean) return null;

        // 1. Direct hit in curated dictionary
        if (GEEZ_WORD_DICTIONARY[clean]) {
            const entry = GEEZ_WORD_DICTIONARY[clean];
            return {
                ...entry,
                phonetic: entry.phonetic === clean ? getWordPhonetic(clean, entry.phonetic) : entry.phonetic,
                isCurated: true
            };
        }

        // 2. Check global LOANWORD_MAPPING if available
        if (typeof window !== 'undefined' && window.LOANWORD_MAPPING && window.LOANWORD_MAPPING[clean]) {
            const lw = window.LOANWORD_MAPPING[clean];
            return {
                geez: clean,
                phonetic: lw.phonetic,
                meaning: lw.meaning,
                root: `${lw.lang} ${lw.original}`,
                pos: `Loanword (${lw.lang})`,
                breakdown: `Native Ge'ez: ${lw.geez}`,
                cognates: `Origin: ${lw.lang} ${lw.original}`,
                note: `Ancient ${lw.lang} liturgical loanword preserved in Ge'ez texts.`,
                isCurated: true
            };
        }

        // 3. Morphological prefix/suffix stripping to find known stem
        let detectedPrefix = null;
        let detectedSuffix = null;
        let stem = clean;

        for (const pRule of GEEZ_PREFIX_RULES) {
            if (stem.startsWith(pRule.prefix) && stem.length >= pRule.prefix.length + 2) {
                const candidate = stem.slice(pRule.prefix.length);
                if (GEEZ_WORD_DICTIONARY[candidate]) {
                    const base = GEEZ_WORD_DICTIONARY[candidate];
                    return {
                        geez: clean,
                        phonetic: getWordPhonetic(clean, `${pRule.phonetic}${base.phonetic}`),
                        meaning: `${pRule.meaning} ${base.meaning}`,
                        root: base.root,
                        pos: `${pRule.grammar} + ${base.pos}`,
                        breakdown: `${pRule.prefix}- (${pRule.meaning}) + ${candidate} (${base.meaning})`,
                        cognates: base.cognates,
                        note: base.note,
                        isCurated: true
                    };
                }
                if (typeof window !== 'undefined' && window.LOANWORD_MAPPING && window.LOANWORD_MAPPING[candidate]) {
                    const lw = window.LOANWORD_MAPPING[candidate];
                    return {
                        geez: clean,
                        phonetic: getWordPhonetic(clean, `${pRule.phonetic}${lw.phonetic}`),
                        meaning: `${pRule.meaning} ${lw.meaning}`,
                        root: `${lw.lang} ${lw.original}`,
                        pos: `${pRule.grammar} + Loanword (${lw.lang})`,
                        breakdown: `${pRule.prefix}- (${pRule.meaning}) + ${candidate} (${lw.meaning})`,
                        cognates: `Origin: ${lw.lang} ${lw.original}`,
                        note: `Ancient ${lw.lang} liturgical loanword with prefix '${pRule.prefix}-'. Native Ge'ez: ${lw.geez}`,
                        isCurated: true
                    };
                }
                detectedPrefix = pRule;
                stem = candidate;
                break;
            }
        }

        for (const sRule of GEEZ_SUFFIX_RULES) {
            if (stem.endsWith(sRule.suffix) && stem.length >= sRule.suffix.length + 2) {
                const candidate = stem.slice(0, -sRule.suffix.length);
                detectedSuffix = sRule;
                if (GEEZ_WORD_DICTIONARY[candidate]) {
                    const base = GEEZ_WORD_DICTIONARY[candidate];
                    const prefixMeaning = detectedPrefix ? `${detectedPrefix.meaning} ` : '';
                    const prefixBreakdown = detectedPrefix ? `${detectedPrefix.prefix}- (${detectedPrefix.meaning}) + ` : '';
                    return {
                        geez: clean,
                        phonetic: getWordPhonetic(clean, base.phonetic),
                        meaning: `${prefixMeaning}${sRule.meaning} ${base.meaning}`,
                        root: base.root,
                        pos: `${base.pos} + ${sRule.grammar}`,
                        breakdown: `${prefixBreakdown}${candidate} (${base.meaning}) + -${sRule.suffix} (${sRule.meaning})`,
                        cognates: base.cognates,
                        note: base.note,
                        isCurated: true
                    };
                }
                if (typeof window !== 'undefined' && window.LOANWORD_MAPPING && window.LOANWORD_MAPPING[candidate]) {
                    const lw = window.LOANWORD_MAPPING[candidate];
                    const prefixMeaning = detectedPrefix ? `${detectedPrefix.meaning} ` : '';
                    const prefixBreakdown = detectedPrefix ? `${detectedPrefix.prefix}- (${detectedPrefix.meaning}) + ` : '';
                    return {
                        geez: clean,
                        phonetic: getWordPhonetic(clean, lw.phonetic),
                        meaning: `${prefixMeaning}${sRule.meaning} ${lw.meaning}`,
                        root: `${lw.lang} ${lw.original}`,
                        pos: `Loanword (${lw.lang}) + ${sRule.grammar}`,
                        breakdown: `${prefixBreakdown}${candidate} (${lw.meaning}) + -${sRule.suffix} (${sRule.meaning})`,
                        cognates: `Origin: ${lw.lang} ${lw.original}`,
                        note: `Ancient ${lw.lang} liturgical loanword with suffix '-${sRule.suffix}'. Native Ge'ez: ${lw.geez}`,
                        isCurated: true
                    };
                }
                stem = candidate;
                break;
            }
        }

        // 4. Fallback algorithmic breakdown
        const phonetic = getWordPhonetic(clean, clean);

        const parts = [];
        if (detectedPrefix) parts.push(`${detectedPrefix.prefix}- (${detectedPrefix.meaning})`);
        parts.push(stem);
        if (detectedSuffix) parts.push(`-${detectedSuffix.suffix} (${detectedSuffix.meaning})`);

        return {
            geez: clean,
            phonetic,
            meaning: detectedPrefix || detectedSuffix
                ? `${detectedPrefix ? detectedPrefix.meaning + ' ' : ''}${stem}${detectedSuffix ? ' (' + detectedSuffix.meaning + ')' : ''}`
                : 'Liturgical Ge\'ez term',
            root: stem,
            pos: detectedPrefix || detectedSuffix ? 'Inflected Ge\'ez Form' : 'Ge\'ez Word',
            breakdown: parts.join(' + '),
            cognates: 'Tap concordance below to see full sentences containing this word across the prayers.',
            note: 'Examine the surrounding English and Amharic stanzas in the concordance to see how this root is used in context.',
            isCurated: false
        };
    }

    // Live Corpus Concordance Search across prayers.js and kidase.js
    function findWordConcordance(geezWord, maxResults = 5) {
        if (!geezWord) return [];
        const clean = geezWord.replace(/[፡።፣፤፥፦፧፨"“”'’()[\]]/g, '').trim();
        if (!clean) return [];

        const matches = [];
        const prayerPool = (typeof prayers !== 'undefined' && Array.isArray(prayers)) ? prayers : [];

        for (let i = 0; i < prayerPool.length && matches.length < maxResults; i++) {
            const p = prayerPool[i];
            if (p && p.geez_script && p.geez_script.includes(clean) && p.english) {
                matches.push({
                    source: p.reference || p.chapter || 'Daily Prayer',
                    geez: p.geez_script,
                    phonetic: p.geez_phonetic || '',
                    english: p.english
                });
            }
        }

        if (matches.length < maxResults && typeof kidaseData !== 'undefined' && kidaseData && Array.isArray(kidaseData.order)) {
            for (let i = 0; i < kidaseData.order.length && matches.length < maxResults; i++) {
                const k = kidaseData.order[i];
                if (k && k.geez_script && k.geez_script.includes(clean) && k.english) {
                    matches.push({
                        source: `Order of the Liturgy (Stanza ${k.stanza || i + 1})`,
                        geez: k.geez_script,
                        phonetic: k.geez_phonetic || '',
                        english: k.english
                    });
                }
            }
        }

        return matches;
    }

    // ========================================================================
    // MESSIANIC PROPHECIES GAME BANK (INSPIRED BY ST. IRENAEUS & THE FATHERS)
    // ========================================================================
    const PROPHECY_SEASONS = [
        {
            id: 'incarnation_nativity',
            label: 'Incarnation & Nativity',
            shortLabel: 'Nativity',
            liturgicalNote: 'Fast of the Prophets (Tsome Nebiyat) & Feast of Nativity (Lidet)'
        },
        {
            id: 'passion_cross',
            label: 'Passion & the Cross',
            shortLabel: 'Passion',
            liturgicalNote: 'Great Lent (Abiy Tsom) & Holy Week (Himamat)'
        },
        {
            id: 'resurrection_ascension',
            label: 'Resurrection & Ascension',
            shortLabel: 'Resurrection',
            liturgicalNote: 'Season of the Resurrection (Zemene Tinsae) & Ascension (Irget)'
        },
        {
            id: 'pentecost_church',
            label: 'Pentecost, Church & Glory',
            shortLabel: 'Pentecost & Church',
            liturgicalNote: 'Pentecost (Paraklitos), Fast of the Apostles & Liturgical Year'
        },
        {
            id: 'all',
            label: 'All Mysteries',
            shortLabel: 'All',
            liturgicalNote: 'Full Canon of Old Testament Messianic Prophecies'
        }
    ];

    const MESSIANIC_PROPHECIES = [
        // --- A. INCARNATION & NATIVITY (22 Prophecies) ---
        {
            id: 'prop_isa_7_14',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Virgin Birth & Emmanuel',
            quote: '“Behold, the virgin shall conceive and bear a Son, and shall call His name Emmanuel.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet Jeremiah', 'Prophet Micah', 'Prophet Ezekiel'],
            reference: 'Isaiah 7:14',
            hint: 'Spoken to King Ahaz in Jerusalem as a miraculous sign from the Lord Himself.',
            ntFulfillment: 'Matthew 1:22–23; Luke 1:31–35 — Fulfilled at the Annunciation and the Virgin Birth of Jesus Christ.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §53–54',
            patristicNote: 'St. Irenaeus emphasizes that “Emmanuel” (“God with us”) proves the Child born of the Virgin is truly God incarnate — the Word who fashioned creation taking flesh from St. Mary.'
        },
        {
            id: 'prop_mic_5_2',
            season: 'incarnation_nativity',
            mysteryLabel: 'Birthplace of the Eternal Ruler',
            quote: '“But you, Bethlehem Ephrathah, though you are little among the thousands of Judah, yet out of you shall come forth to Me the One to be Ruler in Israel, whose goings forth are from of old, from everlasting.”',
            prophet: 'Prophet Micah',
            distractors: ['Prophet Isaiah', 'Prophet Hosea', 'Prophet Zechariah'],
            reference: 'Micah 5:2',
            hint: 'Spoken by a Minor Prophet from Moresheth who named the exact town of the Messiah’s birth.',
            ntFulfillment: 'Matthew 2:1–6 — Quoted by the chief priests and scribes to King Herod when the Magi sought the newborn King.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §63',
            patristicNote: 'St. Irenaeus points to Christ’s two births in this single verse: His temporal birth in Bethlehem of Judah, and His eternal generation from the Father “from the days of eternity.”'
        },
        {
            id: 'prop_isa_9_6',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Newborn Child & Mighty God',
            quote: '“For unto us a Child is born, unto us a Son is given; and the government will be upon His shoulder. And His name will be called Wonderful, Counselor, Mighty God, Everlasting Father, Prince of Peace.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet David', 'Prophet Daniel', 'Prophet Jeremiah'],
            reference: 'Isaiah 9:6 (LXX: “Angel of Great Counsel”)',
            hint: 'Follows the promise of a great Light dawning upon “Galilee of the Gentiles.”',
            ntFulfillment: 'Luke 2:11–14; Matthew 4:15–16 — Angels announce the newborn Savior and Peace on earth; Christ begins preaching in Galilee.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §56',
            patristicNote: 'Citing the Septuagint title “Angel (Messenger) of Great Counsel” and “Mighty God,” St. Irenaeus teaches that the Father’s eternal counsel of salvation is revealed personally in the incarnate Son.'
        },
        {
            id: 'prop_bar_3_35',
            season: 'incarnation_nativity',
            mysteryLabel: 'God Conversing Upon Earth',
            quote: '“This is our God, and no other can be compared to Him... Afterward He appeared upon earth and conversed with men.”',
            prophet: 'Prophet Baruch',
            distractors: ['Prophet Ezekiel', 'Prophet Daniel', 'Prophet Habakkuk'],
            reference: 'Baruch 3:35–37',
            hint: 'From a Deuterocanonical book cherished in the Ethiopian Orthodox canon, written by the scribe and disciple of Jeremiah.',
            ntFulfillment: 'John 1:14 — “And the Word became flesh and dwelt among us, and we beheld His glory.”',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §97',
            patristicNote: 'St. Irenaeus quotes this passage (from Jeremiah’s scroll tradition) near the climax of his treatise to proclaim that the incomparable God Himself visibly walked and spoke among humanity.'
        },
        {
            id: 'prop_gen_3_15',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Seed of the Woman',
            quote: '“And I will put enmity between you and the woman, and between your seed and her Seed; He shall bruise your head, and you shall bruise His heel.”',
            prophet: 'Prophet Moses',
            distractors: ['Prophet Isaiah', 'Prophet David', 'Prophet Joel'],
            reference: 'Genesis 3:15 (The Protoevangelium)',
            hint: 'Known as the “First Gospel,” recorded in the very first book of the Torah immediately after the Fall.',
            ntFulfillment: 'Galatians 4:4; Hebrews 2:14 — Born of a woman in the fullness of time, Christ destroys the devil’s power over death.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Against Heresies 3.23.7 & Demonstration §33',
            patristicNote: 'St. Irenaeus unfolds his famous teaching of Recapitulation here: just as death entered through a virgin (Eve) and a tree, life entered through the obedient Virgin Mary and her Seed who trampled the serpent.'
        },
        {
            id: 'prop_gen_49_10',
            season: 'incarnation_nativity',
            mysteryLabel: 'Expectation of the Nations',
            quote: '“The scepter shall not depart from Judah, nor a lawgiver from between his feet, until Shiloh comes; and to Him shall be the obedience of the people.”',
            prophet: 'Patriarch Jacob',
            distractors: ['Prophet David', 'Prophet Jeremiah', 'Prophet Malachi'],
            reference: 'Genesis 49:10 (LXX: “Expectation of the Nations”)',
            hint: 'Spoken on his deathbed in Egypt while blessing his twelve sons (recorded by Moses in Genesis).',
            ntFulfillment: 'Matthew 1:2–16; Revelation 5:5 — Jesus Christ, the Lion of the Tribe of Judah, is born just as Judea’s royal scepter passed to Herod, a non-Judean.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §57',
            patristicNote: 'St. Irenaeus highlights the Septuagint wording “He is the expectation of the nations,” proving that the Messiah of Judah came to gather all Gentiles into one Kingdom.'
        },
        {
            id: 'prop_num_24_17',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Star Out of Jacob',
            quote: '“I see Him, but not now; I behold Him, but not near; a Star shall come out of Jacob; a Scepter shall rise out of Israel.”',
            prophet: 'Prophet Moses',
            distractors: ['Prophet Isaiah', 'Prophet Daniel', 'Prophet Micah'],
            reference: 'Numbers 24:17 (Oracle of Balaam)',
            hint: 'Recorded in the fourth book of the Torah when an oracle hired to curse Israel turned into a messianic blessing.',
            ntFulfillment: 'Matthew 2:2; Revelation 22:16 — The Magi from the East follow His Star to Bethlehem; Christ calls Himself “the Bright and Morning Star.”',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §58',
            patristicNote: 'St. Irenaeus links this “Star out of Jacob” directly to the miraculous star seen by the Magi, showing that the heavens themselves bore witness to the birth of the King.'
        },
        {
            id: 'prop_isa_11_1',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Rod from the Stem of Jesse',
            quote: '“There shall come forth a Rod from the stem of Jesse, and a Branch shall grow out of his roots. The Spirit of the Lord shall rest upon Him, the Spirit of wisdom and understanding.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet Jeremiah', 'Prophet Zechariah', 'Prophet David'],
            reference: 'Isaiah 11:1–2',
            hint: 'Foretells a shoot springing from King David’s father, anointed by the sevenfold Spirit of God.',
            ntFulfillment: 'Matthew 3:16; Luke 3:23–32; Romans 15:12 — The Holy Spirit descends upon Jesus, Son of David and Jesse, at the Jordan.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §59',
            patristicNote: 'St. Irenaeus reads the “Rod” as the Virgin Mary from Jesse’s line and the “Flower/Branch” as Christ, upon whom the Holy Spirit rests without measure.'
        },
        {
            id: 'prop_psa_109_3',
            season: 'incarnation_nativity',
            mysteryLabel: 'Begotten Before the Morning Star',
            quote: '“With You is dominion in the day of Your power, in the splendors of the saints; from the womb before the morning star I have begotten You.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Daniel', 'Prophet Habakkuk'],
            reference: 'Psalm 109 (110):3 LXX',
            hint: 'Chanted in the Ethiopian Orthodox Nativity liturgy and Widasé Maryam to proclaim Christ’s eternal birth from the Father.',
            ntFulfillment: 'John 1:1–2; Hebrews 1:5–8 — Christ is the eternally begotten Son of God before all ages.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §43',
            patristicNote: 'St. Irenaeus and St. Athanasius cite this Septuagint psalm to affirm that the Son born of Mary in time already existed eternally with the Father before creation.'
        },
        {
            id: 'prop_psa_71_10',
            season: 'incarnation_nativity',
            mysteryLabel: 'Kings Offering Gifts from Sheba',
            quote: '“The kings of Tarshish and of the isles will bring presents; the kings of Sheba and Seba will offer gifts. Yes, all kings shall fall down before Him; all nations shall serve Him.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Micah', 'Prophet Malachi'],
            reference: 'Psalm 71 (72):10–11',
            hint: 'A royal psalm for Solomon chanted on the Feast of Nativity (Genna) for the adoration of the Magi.',
            ntFulfillment: 'Matthew 2:11 — The Magi bow down, worship the Child, and present gifts of gold, frankincense, and myrrh.',
            fatherName: 'St. Yared & St. Ephrem',
            fatherWork: 'Digua (Nativity Hymns) & Hymns on the Nativity',
            patristicNote: 'In the Ethiopian liturgical tradition, this psalm celebrates the homage of the Magi — gold for Christ the King, frankincense for God, and myrrh for His saving burial.'
        },
        {
            id: 'prop_hos_11_1',
            season: 'incarnation_nativity',
            mysteryLabel: 'Out of Egypt I Called My Son',
            quote: '“When Israel was a child, I loved him, and out of Egypt I called My Son.”',
            prophet: 'Prophet Hosea',
            distractors: ['Prophet Amos', 'Prophet Micah', 'Prophet Jeremiah'],
            reference: 'Hosea 11:1',
            hint: 'Spoken by a Minor Prophet to the northern kingdom, recalling the Exodus in a way fulfilled anew by the Holy Family.',
            ntFulfillment: 'Matthew 2:14–15 — Joseph takes the Child Jesus and St. Mary into Egypt to escape Herod, then returns to the land of Israel.',
            fatherName: 'St. John Chrysostom',
            fatherWork: 'Homilies on Matthew, Homily 8',
            patristicNote: 'St. Chrysostom explains that Israel was a type of Christ; just as Israel was brought out of Egypt as God’s firstborn, Christ sanctified Egypt and fulfilled Israel’s story in Himself.'
        },
        {
            id: 'prop_jer_31_15',
            season: 'incarnation_nativity',
            mysteryLabel: 'Rachel Weeping for Her Children',
            quote: '“A voice was heard in Ramah, lamentation and bitter weeping, Rachel weeping for her children, refusing to be comforted for her children, because they are no more.”',
            prophet: 'Prophet Jeremiah',
            distractors: ['Prophet Isaiah', 'Prophet Ezekiel', 'Prophet Hosea'],
            reference: 'Jeremiah 31:15',
            hint: 'Written by the “Weeping Prophet,” whose lament near Bethlehem’s road foreshadowed a grief soon after the Nativity.',
            ntFulfillment: 'Matthew 2:16–18 — King Herod’s massacre of the Holy Innocents in Bethlehem and its surrounding districts.',
            fatherName: 'St. Justin Martyr',
            fatherWork: 'Dialogue with Trypho §78',
            patristicNote: 'St. Justin cites this lament near Rachel’s tomb by Bethlehem as prophetic testimony to the innocent infants who became the first martyrs for the newborn Christ.'
        },
        {
            id: 'prop_ezk_44_2',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Closed Eastern Gate',
            quote: '“This gate shall be shut; it shall not be opened, and no man shall enter by it, because the Lord God of Israel has entered by it; therefore it shall be shut.”',
            prophet: 'Prophet Ezekiel',
            distractors: ['Prophet Daniel', 'Prophet Zechariah', 'Prophet Isaiah'],
            reference: 'Ezekiel 44:1–2',
            hint: 'A vision of the heavenly Temple seen in Babylonian exile — deeply beloved in Ethiopian Orthodox Marian hymns.',
            ntFulfillment: 'Luke 1:34–35 — The perpetual virginity of St. Mary the Theotokos (Mother of God).',
            fatherName: 'St. Ephrem the Syrian',
            fatherWork: 'Widasé Maryam (Praise of Mary — Sunday & Wednesday)',
            patristicNote: 'In the Ethiopian Orthodox Praise of Mary, this Closed Eastern Gate is explicitly revered as the Virgin Mary, through whom the Lord God entered the world without breaking the seal of her virginity.'
        },
        {
            id: 'prop_hab_3_2',
            season: 'incarnation_nativity',
            mysteryLabel: 'Known Between Two Living Creatures',
            quote: '“O Lord, I have heard Your report and was afraid; in the midst of two living creatures You shall be known... God shall come from Teman, and the Holy One from the shady, densely wooded mountain.”',
            prophet: 'Prophet Habakkuk',
            distractors: ['Prophet Joel', 'Prophet Amos', 'Prophet Malachi'],
            reference: 'Habakkuk 3:2–3 LXX',
            hint: 'Included in the Songs of the Prophets (Mahaliye Nebiyat) prayed in our app, marveling at God appearing between two living beings.',
            ntFulfillment: 'Luke 2:7 — Christ revealed in humility in the manger of Bethlehem and manifested in the Incarnation.',
            fatherName: 'St. Cyril of Alexandria',
            fatherWork: 'Commentary on Habakkuk',
            patristicNote: 'The Fathers interpret “between two living creatures” as both the Cherubim over the Mercy Seat (and the two Testaments) and the humble manger where God appeared in the flesh.'
        },
        {
            id: 'prop_isa_1_3',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Ox and the Donkey at the Manger',
            quote: '“The ox knows its owner and the donkey its master’s crib; but Israel does not know, My people do not consider.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet Jeremiah', 'Prophet Hosea', 'Prophet Micah'],
            reference: 'Isaiah 1:3',
            hint: 'Spoken in the very first chapter of the largest prophetic book, inspiring the classic Orthodox Nativity icon of the cave.',
            ntFulfillment: 'Luke 2:7; John 1:11 — He came to His own, and His own did not receive Him, yet He was laid in a feeding trough.',
            fatherName: 'St. Ephrem the Syrian',
            fatherWork: 'Hymns on the Nativity',
            patristicNote: 'St. Ephrem marvels that the silent animals recognized their Creator in Bethlehem’s manger, calling every believer to recognize Christ’s humility in the crib and on the holy altar.'
        },
        {
            id: 'prop_dan_2_34',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Stone Cut Without Hands',
            quote: '“You watched while a Stone was cut out without hands, which struck the image... and the Stone that struck the image became a great mountain and filled the whole earth.”',
            prophet: 'Prophet Daniel',
            distractors: ['Prophet Ezekiel', 'Prophet Zechariah', 'Prophet Isaiah'],
            reference: 'Daniel 2:34, 45',
            hint: 'Spoken in Babylon while interpreting King Nebuchadnezzar’s dream of a kingdom that shall never be destroyed.',
            ntFulfillment: 'Luke 1:35; 1 Peter 2:4–7 — Christ conceived without human seed (“cut without hands”) establishes an everlasting Kingdom.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Against Heresies 3.21.7',
            patristicNote: 'St. Irenaeus explains that the “Stone cut out without hands” foretells the Virgin Birth — Christ entering creation directly by the Holy Spirit without the work of a human father.'
        },
        {
            id: 'prop_psa_131_11',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Fruit of David’s Body',
            quote: '“The Lord has sworn in truth to David; He will not turn from it: ‘I will set upon your throne the fruit of your body.’”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Micah', 'Prophet Jeremiah'],
            reference: 'Psalm 131 (132):11',
            hint: 'One of the Psalms of Ascent celebrating God’s unbreakable oath to the royal house of Zion.',
            ntFulfillment: 'Luke 1:32–33; Acts 2:30 — Archangel Gabriel announces that the Lord God will give Jesus “the throne of His father David.”',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §64',
            patristicNote: 'St. Irenaeus cites this oath to demonstrate that Christ truly took flesh from David’s lineage through the Virgin Mary, securing an eternal kingdom.'
        },
        {
            id: 'prop_isa_40_3',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Voice Crying in the Wilderness',
            quote: '“The voice of one crying in the wilderness: ‘Prepare the way of the Lord; make straight in the desert a highway for our God.’”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet Malachi', 'Prophet Jeremiah', 'Prophet Joel'],
            reference: 'Isaiah 40:3',
            hint: 'Announces the desert forerunner who would make ready the path before the coming of the Lord Himself.',
            ntFulfillment: 'Matthew 3:3; Mark 1:3; John 1:23 — St. John the Baptist preparing the way for Jesus Christ.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Against Heresies 3.10.5',
            patristicNote: 'St. Irenaeus observes that because John prepared the highway for “our God,” the One who came walking down that road — Jesus of Nazareth — is Himself the Lord God of Israel.'
        },
        {
            id: 'prop_mal_3_1',
            season: 'incarnation_nativity',
            mysteryLabel: 'The Lord Coming Suddenly to His Temple',
            quote: '“Behold, I send My messenger, and he will prepare the way before Me. And the Lord, whom you seek, will suddenly come to His temple.”',
            prophet: 'Prophet Malachi',
            distractors: ['Prophet Zechariah', 'Prophet Isaiah', 'Prophet Habakkuk'],
            reference: 'Malachi 3:1',
            hint: 'From the final book of the Twelve Minor Prophets, foretelling both the forerunner and the Lord’s arrival at the Temple.',
            ntFulfillment: 'Luke 2:22–32; Matthew 11:10 — The Presentation of the 40-day-old Christ in the Temple (Simeon’s Song) and John the Baptist’s ministry.',
            fatherName: 'St. Cyril of Alexandria',
            fatherWork: 'Commentary on the Gospel of Luke',
            patristicNote: 'St. Cyril marvels that the Infant carried in St. Mary’s arms into the Jerusalem Temple is the very Lord of the Temple whom this prophet promised would suddenly appear.'
        },
        {
            id: 'prop_psa_84_10',
            season: 'incarnation_nativity',
            mysteryLabel: 'Truth Springing Out of the Earth',
            quote: '“Mercy and truth have met together; righteousness and peace have kissed. Truth shall spring out of the earth, and righteousness shall look down from heaven.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Baruch', 'Prophet Hosea'],
            reference: 'Psalm 84 (85):10–11',
            hint: 'Prayed in the EOTC Nativity (Lidet) Psalm collection as a poetic vision of heaven and earth embracing.',
            ntFulfillment: 'Luke 2:14; John 14:6 — Christ (“the Truth”) springs forth from the earth in Mary’s womb while heavenly peace shines down.',
            fatherName: 'St. Athanasius of Alexandria',
            fatherWork: 'Exposition on the Psalms',
            patristicNote: 'The Fathers read “Truth sprang out of the earth” as Christ’s humanity born of the Virgin Mary, and “Righteousness looked down from heaven” as His divinity reconciling heaven and earth.'
        },
        {
            id: 'prop_isa_60_1',
            season: 'incarnation_nativity',
            mysteryLabel: 'Arise, Shine — Gold and Incense from Sheba',
            quote: '“Arise, shine; for your light has come! And the glory of the Lord is risen upon you... All those from Sheba shall come; they shall bring gold and incense, and they shall proclaim the praises of the Lord.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet David', 'Prophet Micah', 'Prophet Ezekiel'],
            reference: 'Isaiah 60:1–3, 6',
            hint: 'Proclaims divine Light rising over Zion and travelers from Sheba bearing gold and frankincense.',
            ntFulfillment: 'Matthew 2:1–11; John 8:12 — The Magi bring gold and frankincense to Christ, the Light of the World.',
            fatherName: 'St. Ephrem & EOTC Nativity Liturgy',
            fatherWork: 'Feast of Lidet Readings',
            patristicNote: 'Read during the Feast of the Nativity (Lidet), uniting the ancient prophetic bond of Sheba and the nations streaming toward the dawn of the Sun of Righteousness.'
        },
        {
            id: 'prop_psa_44_6',
            season: 'incarnation_nativity',
            mysteryLabel: 'Your Throne, O God, Is Forever',
            quote: '“You are fairer than the sons of men; grace is poured upon Your lips... Your throne, O God, is forever and ever; a scepter of righteousness is the scepter of Your kingdom.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Daniel', 'Prophet Zechariah'],
            reference: 'Psalm 44 (45):2, 6–7',
            hint: 'A royal wedding psalm included in the EOTC Nativity (Lidet) Psalms that addresses the Anointed King directly as “O God.”',
            ntFulfillment: 'Hebrews 1:8–9 — Explicitly quoted by St. Paul to prove the divine kingship of God the Son above all angels.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §47',
            patristicNote: 'St. Irenaeus cites this psalm to prove that the Father addresses the Son as “God” and anoints Him with the oil of gladness — the Holy Spirit — as the true Christ (“Anointed One”).'
        },

        // --- B. PASSION & THE CROSS (10 Prophecies) ---
        {
            id: 'prop_isa_53_5',
            season: 'passion_cross',
            mysteryLabel: 'The Suffering Servant & Silent Lamb',
            quote: '“He was wounded for our transgressions, He was bruised for our iniquities... He was led as a lamb to the slaughter, and as a sheep before its shearers is silent, so He opened not His mouth.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet Jeremiah', 'Prophet David', 'Prophet Zechariah'],
            reference: 'Isaiah 53:5, 7',
            hint: 'The very passage the Ethiopian official was reading in his chariot when St. Philip explained the Gospel to him!',
            ntFulfillment: 'Acts 8:32–35; 1 Peter 2:22–25 — Christ’s silent, willing sacrifice on Golgotha for the healing of the world.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §67–70',
            patristicNote: 'St. Irenaeus quotes this Fourth Servant Song at length as the centerpiece of Christ’s redemptive Passion, proving He suffered willingly so that “by His stripes we are healed.”'
        },
        {
            id: 'prop_psa_21_16',
            season: 'passion_cross',
            mysteryLabel: 'Pierced Hands and Feet & Casting Lots',
            quote: '“They pierced My hands and My feet; I can count all My bones. They look and stare at Me. They divide My garments among them, and for My clothing they cast lots.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Zechariah', 'Prophet Jeremiah'],
            reference: 'Psalm 21 (22):16–18',
            hint: 'Opens with the very words Christ cried from the Cross: “My God, My God, why have You forsaken Me?”',
            ntFulfillment: 'Matthew 27:35, 46; John 19:23–24 — Roman soldiers nail Christ’s hands and feet and cast lots for His seamless tunic.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §79',
            patristicNote: 'St. Irenaeus notes that King David never had his hands and feet pierced nor his clothing gambled over — David spoke purely in the Person of the Crucified Christ.'
        },
        {
            id: 'prop_zec_9_9',
            season: 'passion_cross',
            mysteryLabel: 'The Humble King Riding on a Colt',
            quote: '“Rejoice greatly, O daughter of Zion! Shout, O daughter of Jerusalem! Behold, your King is coming to you; He is just and having salvation, lowly and riding on a donkey, a colt, the foal of a donkey.”',
            prophet: 'Prophet Zechariah',
            distractors: ['Prophet Isaiah', 'Prophet Micah', 'Prophet Malachi'],
            reference: 'Zechariah 9:9',
            hint: 'Spoken by a post-exilic Minor Prophet and proclaimed every Palm Sunday (Hosaena).',
            ntFulfillment: 'Matthew 21:4–9; John 12:14–15 — Christ’s triumphal entry into Jerusalem to shouts of “Hosanna!”',
            fatherName: 'St. John Chrysostom',
            fatherWork: 'Homilies on Matthew, Homily 66',
            patristicNote: 'St. Chrysostom contrasts earthly rulers who ride warhorses with armies against the King of Peace who enters on a humble colt to conquer sin by meekness.'
        },
        {
            id: 'prop_zec_11_12',
            season: 'passion_cross',
            mysteryLabel: 'Thirty Pieces of Silver',
            quote: '“So they weighed out for my wages thirty pieces of silver. And the Lord said to me, ‘Throw it to the potter’—that princely price they set on me.”',
            prophet: 'Prophet Zechariah',
            distractors: ['Prophet Jeremiah', 'Prophet Amos', 'Prophet Hosea'],
            reference: 'Zechariah 11:12–13',
            hint: 'Foretold the exact slave-price paid for the Good Shepherd and the potter’s field bought with it.',
            ntFulfillment: 'Matthew 26:15; 27:3–10 — Judas betrays Jesus for thirty pieces of silver, later cast into the temple to purchase the potter’s field.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §81',
            patristicNote: 'St. Irenaeus points to this exact price and the potter’s field as undeniable prophetic witness to the betrayal of the Shepherd of Israel.'
        },
        {
            id: 'prop_zec_12_10',
            season: 'passion_cross',
            mysteryLabel: 'They Will Look on Me Whom They Pierced',
            quote: '“And I will pour on the house of David and on the inhabitants of Jerusalem the Spirit of grace and supplication; then they will look on Me whom they pierced.”',
            prophet: 'Prophet Zechariah',
            distractors: ['Prophet Isaiah', 'Prophet Ezekiel', 'Prophet Daniel'],
            reference: 'Zechariah 12:10',
            hint: 'Remarkably speaks in the first person as the Lord Himself being pierced.',
            ntFulfillment: 'John 19:34–37; Revelation 1:7 — The soldier pierces Christ’s side with a spear, and blood and water flow forth.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Against Heresies 4.33.11',
            patristicNote: 'St. Irenaeus connects “they shall look on Him whom they pierced” both to the mystery of Golgotha and to the glorious return of the Crucified Lord.'
        },
        {
            id: 'prop_psa_68_21',
            season: 'passion_cross',
            mysteryLabel: 'Gall and Vinegar for Thirst',
            quote: '“They also gave me gall for my food, and for my thirst they gave me vinegar to drink.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Jeremiah', 'Prophet Isaiah', 'Prophet Amos'],
            reference: 'Psalm 68 (69):21',
            hint: 'A psalm of righteous suffering echoed during the final hours of Good Friday (Siqlet).',
            ntFulfillment: 'Matthew 27:34, 48; John 19:28–30 — On the Cross, Jesus says “I thirst” and is offered sour wine on a sponge.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §82',
            patristicNote: 'St. Irenaeus includes this psalm among the exact details proving that Christ’s Passion was foreknown and announced centuries before Calvary.'
        },
        {
            id: 'prop_isa_50_6',
            season: 'passion_cross',
            mysteryLabel: 'Giving His Back to Those Who Struck Him',
            quote: '“I gave My back to those who struck Me, and My cheeks to those who plucked out the beard; I did not hide My face from shame and spitting.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet David', 'Prophet Jeremiah', 'Prophet Micah'],
            reference: 'Isaiah 50:6',
            hint: 'From the Third Servant Song, chanted in the Holy Week (Himamat) lectionary.',
            ntFulfillment: 'Matthew 26:67; 27:26–30 — Jesus is scourged, struck on the face, and spat upon during His trial.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §68',
            patristicNote: 'St. Irenaeus emphasizes the verb “I gave”: Christ was not overpowered by mortals, but voluntarily surrendered His body to heal our pride.'
        },
        {
            id: 'prop_amo_8_9',
            season: 'passion_cross',
            mysteryLabel: 'The Sun Going Down at Noon',
            quote: '“‘And it shall come to pass in that day,’ says the Lord God, ‘That I will make the sun go down at noon, and I will darken the earth in broad daylight.’”',
            prophet: 'Prophet Amos',
            distractors: ['Prophet Joel', 'Prophet Habakkuk', 'Prophet Hosea'],
            reference: 'Amos 8:9',
            hint: 'Spoken by a shepherd-prophet from Tekoa foretelling midday darkness over the land.',
            ntFulfillment: 'Matthew 27:45; Luke 23:44–45 — From the sixth hour (noon) to the ninth hour (3 PM), darkness covered the whole earth during the Crucifixion.',
            fatherName: 'St. Athanasius of Alexandria',
            fatherWork: 'On the Incarnation §37',
            patristicNote: 'St. Athanasius points to the midday eclipse on Golgotha as creation’s own witness that its Creator was suffering in the flesh.'
        },
        {
            id: 'prop_psa_40_9',
            season: 'passion_cross',
            mysteryLabel: 'The Friend Who Ate My Bread',
            quote: '“Even my own familiar friend in whom I trusted, who ate my bread, has lifted up his heel against me.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Jeremiah', 'Prophet Zechariah', 'Prophet Isaiah'],
            reference: 'Psalm 40 (41):9',
            hint: 'Quoted directly by Jesus Himself at the Last Supper to reveal His betrayer.',
            ntFulfillment: 'John 13:18, 26 — Christ dips the morsel and hands it to Judas Iscariot at the Mystical Supper.',
            fatherName: 'St. John Chrysostom',
            fatherWork: 'Homilies on John, Homily 71',
            patristicNote: 'St. Chrysostom explains that Christ cited this psalm beforehand so the Apostles would know He entered His Passion knowingly and willingly, not taken by surprise.'
        },
        {
            id: 'prop_deu_28_66',
            season: 'passion_cross',
            mysteryLabel: 'Your Life Hanging Before Your Eyes',
            quote: '“And you shall see your Life hanging before your eyes night and day... nor shall you break one of its bones.”',
            prophet: 'Prophet Moses',
            distractors: ['Prophet Isaiah', 'Prophet David', 'Prophet Ezekiel'],
            reference: 'Deuteronomy 28:66 & Exodus 12:46',
            hint: 'Paired by the Early Church Fathers from the Torah’s Passover Lamb law and Moses’ final discourse.',
            ntFulfillment: 'John 19:33, 36 — Unlike the two thieves, none of Jesus’s bones were broken, fulfilling the true Passover Lamb.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §79',
            patristicNote: 'St. Irenaeus reads “Your Life hanging before your eyes” directly as Christ suspended upon the Wood of the Cross as the Life of the world.'
        },

        // --- C. RESURRECTION & ASCENSION (8 Prophecies) ---
        {
            id: 'prop_psa_15_10',
            season: 'resurrection_ascension',
            mysteryLabel: 'Not Left in Hades Nor Seeing Corruption',
            quote: '“For You will not leave my soul in Sheol (Hades), nor will You allow Your Holy One to see corruption.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Hosea', 'Prophet Jonah'],
            reference: 'Psalm 15 (16):10',
            hint: 'Preached by St. Peter on Pentecost morning to prove the Messiah’s body would not decay in the tomb.',
            ntFulfillment: 'Acts 2:25–32; 13:35 — Since King David’s tomb remained in Jerusalem, he prophesied the incorruptible Resurrection of Christ.',
            fatherName: 'St. Athanasius of Alexandria',
            fatherWork: 'On the Incarnation §26–32',
            patristicNote: 'St. Athanasius explains that Christ remained in the tomb three days — long enough to confirm His true death, yet without seeing corruption — shattering death from within.'
        },
        {
            id: 'prop_jon_1_17',
            season: 'resurrection_ascension',
            mysteryLabel: 'Three Days and Three Nights',
            quote: '“Now the Lord had prepared a great fish to swallow Jonah. And Jonah was in the belly of the fish three days and three nights.”',
            prophet: 'Prophet Jonah',
            distractors: ['Prophet Hosea', 'Prophet Amos', 'Prophet Joel'],
            reference: 'Jonah 1:17',
            hint: 'Jesus explicitly called this Minor Prophet’s ordeal the supreme “sign” of His Burial and Resurrection.',
            ntFulfillment: 'Matthew 12:39–40 — “So will the Son of Man be three days and three nights in the heart of the earth.”',
            fatherName: 'St. Cyril of Jerusalem',
            fatherWork: 'Catechetical Lectures 14.17',
            patristicNote: 'St. Cyril draws the vivid parallel between the prophet emerging alive from the sea monster and Christ rising victorious from the depths of Hades on the third day.'
        },
        {
            id: 'prop_hos_6_2',
            season: 'resurrection_ascension',
            mysteryLabel: 'Raised Up on the Third Day',
            quote: '“After two days He will revive us; on the third day He will raise us up, that we may live in His sight.”',
            prophet: 'Prophet Hosea',
            distractors: ['Prophet Micah', 'Prophet Joel', 'Prophet Isaiah'],
            reference: 'Hosea 6:2',
            hint: 'Explicitly names “the third day” as the day of resurrection and renewed life before God.',
            ntFulfillment: '1 Corinthians 15:4; Luke 24:46 — “He rose again the third day according to the Scriptures.”',
            fatherName: 'St. Cyril of Alexandria',
            fatherWork: 'Commentary on Hosea',
            patristicNote: 'The Fathers cite this passage to explain St. Paul’s teaching that Christ rose “on the third day according to the Scriptures,” raising all humanity with Himself.'
        },
        {
            id: 'prop_psa_117_22',
            season: 'resurrection_ascension',
            mysteryLabel: 'The Rejected Stone Made Cornerstone',
            quote: '“The stone which the builders rejected has become the chief cornerstone... This is the day the Lord has made; we will rejoice and be glad in it.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Daniel', 'Prophet Zechariah'],
            reference: 'Psalm 117 (118):22–24',
            hint: 'The joyous Paschal (Tinsae) anthem chanted throughout the night of Easter across the Ethiopian Orthodox Church.',
            ntFulfillment: 'Matthew 21:42; Acts 4:11; 1 Peter 2:7 — Christ rejected on the Cross is vindicated in the Resurrection as the Cornerstone of the Church.',
            fatherName: 'St. Athanasius of Alexandria',
            fatherWork: 'Festal Letters',
            patristicNote: 'St. Athanasius celebrates “This is the day the Lord has made” as the eternal Eighth Day of Christ’s Resurrection, turning sorrow into endless Paschal joy.'
        },
        {
            id: 'prop_psa_23_7',
            season: 'resurrection_ascension',
            mysteryLabel: 'Lift Up Your Gates, O Ye Princes',
            quote: '“Lift up your heads, O you gates! And be lifted up, you everlasting doors! And the King of glory shall come in. Who is this King of glory? The Lord strong and mighty!”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Ezekiel', 'Prophet Habakkuk'],
            reference: 'Psalm 23 (24):7–10',
            hint: 'A dramatic dialogue of angels greeting the triumphant Lord — chanted on both Easter (harrowing of Hades) and Ascension.',
            ntFulfillment: 'Acts 1:9–11; Ephesians 4:8–10 — Christ ascends in glory through the heavenly gates to the right hand of the Father.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §84',
            patristicNote: 'St. Irenaeus pictures the heavenly powers marveling at the ascended Christ in His glorified human flesh and calling to the upper heavens: “Lift up your gates, for the King of glory is entering!”'
        },
        {
            id: 'prop_psa_67_18',
            season: 'resurrection_ascension',
            mysteryLabel: 'Leading Captivity Captive',
            quote: '“You have ascended on high, You have led captivity captive; You have received gifts among men.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Daniel', 'Prophet Isaiah', 'Prophet Joel'],
            reference: 'Psalm 67 (68):18',
            hint: 'Quoted by St. Paul in Ephesians to connect Christ’s Ascension directly to His spiritual gifts to the Church.',
            ntFulfillment: 'Ephesians 4:8; Acts 1:9 — Having descended first into the lower parts of the earth, Christ ascends far above all heavens.',
            fatherName: 'St. John Chrysostom',
            fatherWork: 'Homilies on Ephesians, Homily 11',
            patristicNote: 'St. Chrysostom explains that Christ “led captivity captive” by capturing death, sin, and the devil — the very tyrants that once held humanity in bondage.'
        },
        {
            id: 'prop_psa_46_5',
            season: 'resurrection_ascension',
            mysteryLabel: 'God Has Gone Up With a Shout',
            quote: '“God has gone up with a shout, the Lord with the sound of a trumpet.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Habakkuk', 'Prophet Isaiah', 'Prophet Zechariah'],
            reference: 'Psalm 46 (47):5',
            hint: 'A short, jubilant psalm sung every year on the Feast of the Ascension (Irget).',
            ntFulfillment: 'Luke 24:51; Acts 1:9–11 — Christ blesses His disciples and is carried up into heaven in glory.',
            fatherName: 'St. Athanasius of Alexandria',
            fatherWork: 'Exposition on the Psalms',
            patristicNote: 'St. Athanasius teaches that this psalm celebrates the Word incarnate ascending bodily into heaven with angelic jubilation, lifting human nature to the throne of God.'
        },
        {
            id: 'prop_psa_109_1',
            season: 'resurrection_ascension',
            mysteryLabel: 'Sit at My Right Hand',
            quote: '“The Lord said to my Lord, ‘Sit at My right hand, till I make Your enemies Your footstool.’”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Daniel', 'Prophet Malachi'],
            reference: 'Psalm 109 (110):1',
            hint: 'The single most frequently quoted Old Testament verse in the entire New Testament!',
            ntFulfillment: 'Matthew 22:44; Acts 2:34–35; Hebrews 1:13 — Proves Christ’s divine Lordship and royal enthronement after His Ascension.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §48 & §85',
            patristicNote: 'St. Irenaeus invokes this verse both to show the Father speaking to the divine Son and to confirm Christ’s royal session at the Father’s right hand after the Ascension.'
        },

        // --- D. PENTECOST, CHURCH & SECOND COMING (8 Prophecies) ---
        {
            id: 'prop_joe_2_28',
            season: 'pentecost_church',
            mysteryLabel: 'Outpouring of the Holy Spirit',
            quote: '“And it shall come to pass afterward that I will pour out My Spirit on all flesh; your sons and your daughters shall prophesy, your old men shall dream dreams, your young men shall see visions.”',
            prophet: 'Prophet Joel',
            distractors: ['Prophet Amos', 'Prophet Ezekiel', 'Prophet Isaiah'],
            reference: 'Joel 2:28–29',
            hint: 'A Minor Prophet whose promise was proclaimed aloud by St. Peter on the morning of Pentecost (Paraklitos).',
            ntFulfillment: 'Acts 2:16–21 — The descent of the Holy Spirit as tongues of fire upon the Apostles in the Upper Room.',
            fatherName: 'St. Cyril of Jerusalem',
            fatherWork: 'Catechetical Lectures 17.19',
            patristicNote: 'St. Cyril celebrates this prophecy as the birth of the Church, where the Holy Spirit is poured not only on kings and prophets, but generously upon all the baptized.'
        },
        {
            id: 'prop_jer_31_31',
            season: 'pentecost_church',
            mysteryLabel: 'The New Covenant Written on Hearts',
            quote: '“‘Behold, the days are coming,’ says the Lord, ‘when I will make a New Covenant with the house of Israel... I will put My law in their minds, and write it on their hearts.’”',
            prophet: 'Prophet Jeremiah',
            distractors: ['Prophet Isaiah', 'Prophet Ezekiel', 'Prophet Malachi'],
            reference: 'Jeremiah 31:31–33',
            hint: 'The only Old Testament prophet to use the exact phrase “New Covenant.”',
            ntFulfillment: 'Luke 22:20; Hebrews 8:8–13 — Sealed by Christ in the Eucharistic chalice (“This cup is the New Covenant in My blood”).',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §90',
            patristicNote: 'St. Irenaeus contrasts the stone tablets of Sinai with this New Covenant of liberty and grace inscribed directly upon human hearts by the Spirit of Christ.'
        },
        {
            id: 'prop_mal_1_11',
            season: 'pentecost_church',
            mysteryLabel: 'Incense and a Pure Offering Everywhere',
            quote: '“For from the rising of the sun, even to its going down, My name shall be great among the Gentiles; in every place incense shall be offered to My name, and a pure offering.”',
            prophet: 'Prophet Malachi',
            distractors: ['Prophet Zechariah', 'Prophet Isaiah', 'Prophet Habakkuk'],
            reference: 'Malachi 1:11',
            hint: 'Foretells a universal “pure offering” with incense offered to God across all nations from east to west.',
            ntFulfillment: '1 Corinthians 11:23–26; Revelation 8:3–4 — The Holy Eucharist (Qidase) and liturgical incense offered across the whole world.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Against Heresies 4.17.5',
            patristicNote: 'St. Irenaeus explicitly identifies this “pure offering” among the nations as the Holy Eucharist — the Body and Blood of Christ offered on Christian altars worldwide.'
        },
        {
            id: 'prop_dan_7_13',
            season: 'pentecost_church',
            mysteryLabel: 'The Son of Man Coming on the Clouds',
            quote: '“I was watching in the night visions, and behold, One like the Son of Man, coming with the clouds of heaven! He came to the Ancient of Days... And to Him was given dominion and glory and a kingdom.”',
            prophet: 'Prophet Daniel',
            distractors: ['Prophet Ezekiel', 'Prophet Isaiah', 'Prophet Zechariah'],
            reference: 'Daniel 7:13–14',
            hint: 'Revealed Christ’s favorite title for Himself (“Son of Man”) and His glorious return in power.',
            ntFulfillment: 'Matthew 24:30; 26:64; Revelation 1:7 — Christ cites this vision before the High Priest to affirm His divinity and Second Coming.',
            fatherName: 'St. Justin Martyr',
            fatherWork: 'Dialogue with Trypho §31',
            patristicNote: 'St. Justin uses this vision to distinguish Christ’s First Coming in humility from His Second Coming in glory on the clouds of heaven to judge the living and the dead.'
        },
        {
            id: 'prop_isa_2_2',
            season: 'pentecost_church',
            mysteryLabel: 'The Word Going Forth from Jerusalem',
            quote: '“Now it shall come to pass in the latter days that the mountain of the Lord’s house shall be established on the top of the mountains... For out of Zion shall go forth the law, and the word of the Lord from Jerusalem.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet Jeremiah', 'Prophet Daniel', 'Prophet Joel'],
            reference: 'Isaiah 2:2–3',
            hint: 'Pictures all nations streaming to the Mountain of the Lord as the Gospel radiates outward from Jerusalem.',
            ntFulfillment: 'Luke 24:47; Acts 1:8 — Repentance and forgiveness of sins are preached to all nations, beginning from Jerusalem.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §86',
            patristicNote: 'St. Irenaeus cites this verse to show how the twelve Apostles carried the new Law of the Gospel from Jerusalem to the ends of the earth.'
        },
        {
            id: 'prop_isa_35_5',
            season: 'pentecost_church',
            mysteryLabel: 'The Blind See and the Lame Leap',
            quote: '“Then the eyes of the blind shall be opened, and the ears of the deaf shall be unstopped. Then the lame shall leap like a deer, and the tongue of the dumb sing.”',
            prophet: 'Prophet Isaiah',
            distractors: ['Prophet Ezekiel', 'Prophet Hosea', 'Prophet Micah'],
            reference: 'Isaiah 35:5–6',
            hint: 'Quoted by Jesus Himself when John the Baptist’s disciples asked if He was “the Coming One.”',
            ntFulfillment: 'Matthew 11:4–5; Mark 7:37 — Christ’s healing miracles over the blind, deaf, lame, and mute confirm His messianic kingdom.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Demonstration of the Apostolic Preaching §67',
            patristicNote: 'St. Irenaeus explains that Christ’s bodily healings fulfilled this word literally while also manifesting His divine power to heal souls darkened by sin.'
        },
        {
            id: 'prop_psa_67_31',
            season: 'pentecost_church',
            mysteryLabel: 'Ethiopia Stretching Out Her Hands to God',
            quote: '“Envoys will come out of Egypt; Ethiopia will quickly stretch out her hands to God.”',
            prophet: 'Prophet David',
            distractors: ['Prophet Isaiah', 'Prophet Jeremiah', 'Prophet Habakkuk'],
            reference: 'Psalm 67 (68):31',
            hint: 'One of the most treasured prophecies in Ethiopian Orthodox heritage, foretelling the nations turning swiftly to God.',
            ntFulfillment: 'Acts 8:26–39 — The baptism of the Ethiopian official by St. Philip the Deacon, carrying the Apostolic Faith early to Ethiopia.',
            fatherName: 'St. Irenaeus of Lyons',
            fatherWork: 'Against Heresies 3.12.8',
            patristicNote: 'St. Irenaeus praises the Ethiopian official baptized by Philip as a first fruit of the Gentiles who immediately believed and became a herald of Christ to his own land.'
        },
        {
            id: 'prop_ezk_36_25',
            season: 'pentecost_church',
            mysteryLabel: 'Clean Water and a New Heart',
            quote: '“Then I will sprinkle clean water on you, and you shall be clean... I will give you a new heart and put a new spirit within you... I will put My Spirit within you.”',
            prophet: 'Prophet Ezekiel',
            distractors: ['Prophet Jeremiah', 'Prophet Joel', 'Prophet Malachi'],
            reference: 'Ezekiel 36:25–27',
            hint: 'Foretells cleansing through water paired with the indwelling gift of the Holy Spirit.',
            ntFulfillment: 'John 3:5; Titus 3:5 — “Unless one is born of water and the Spirit, he cannot enter the kingdom of God.”',
            fatherName: 'St. Cyril of Jerusalem',
            fatherWork: 'Catechetical Lectures 3.16',
            patristicNote: 'The Church Fathers cite this promise in baptismal catechesis as the prophecy of new birth through the waters of Holy Baptism and the seal of the Holy Spirit (Myron).'
        }
    ];

    const GeezLexiconService = {
        SUNDAY_SCHOOL_CLASSES,
        GEEZ_PREFIX_RULES,
        GEEZ_SUFFIX_RULES,
        GEEZ_WORD_DICTIONARY,
        INTERLINEAR_PASSAGES,
        MATCHER_PACKS,
        QIDASE_SCRAMBLE_PACKS,
        JEOPARDY_CATEGORIES_META,
        CURATED_JEOPARDY_CLUES,
        PROPHECY_SEASONS,
        MESSIANIC_PROPHECIES,
        analyzeGeezWord,
        findWordConcordance
    };

    if (typeof window !== 'undefined') {
        window.GeezLexiconService = GeezLexiconService;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = GeezLexiconService;
    }
})();
