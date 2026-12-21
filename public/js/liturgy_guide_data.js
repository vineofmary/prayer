/**
 * Mount of Mercy — Heavenly Liturgy Guide, 11-Station Map, St. Yared Zaima Glossary & 100-Word Lexicon
 * (`መዝገበ ቅዳሴ ወመርሐ ሥርዓተ ቅዳሴ`)
 *
 * Synthesized from:
 *  1. "Heavenly Liturgy: Experience Overview of the Ge'ez Rite" — Bay Area Bible Society,
 *     approved by Liqe Syuman Kesis Nebiyou Elias of Oakland Debre Meheret Kidus Michael EOTC (2025).
 *  2. "Treasure of the Divine Liturgy — መዝገበ ቅዳሴ (Mäzgäbä Ḳidasé)" — Bay Area Bible Society /
 *     Oakland Debre Meheret Kidus Michael EOTC (Debre Abay Monastery certified tradition, 2025),
 *     citing Tensae Publishing House ("መጽሐፈ ቅዳሴ") and Wolf Leslau ("Comparative Dictionary of Ge'ez").
 *  3. Daniel Yacob — W3C Internationalization "What is Zaima?" & "Zaima Annotation" specifications.
 *  4. Kay Kaufman Shelemay, Peter Jeffery, and Ingrid Monson — "Oral and Written Transmission in
 *     Ethiopian Christian Chant", Early Music History 12 (Cambridge University Press, 1993), pp. 55–117.
 */
(function (root) {
    'use strict';

    const LITURGY_MAP_STATIONS = [
        {
            number: 1,
            title: 'Pre-Liturgy Services',
            geez: 'ማሕሌት ወጸሎተ ኪዳን',
            phonetic: 'Maḥlét we-Tselote Kīdan',
            summary: 'Before the sun rises, we chant ancient hymns, read passages from the Holy Bible, and pray to prepare for communion with GOD. Then, Liturgy begins with the cry of a ringing bell.',
            scripture: 'Psalm 119:62, 147–148',
            cardCandidates: ['Kidan-Intro', '2-1', '3-1'],
            geezMatch: 'ጸሎተ ኪዳን'
        },
        {
            number: 2,
            title: 'Pot of Pure Gold',
            geez: 'አንቲ ውእቱ መሶበ ወርቅ ንጹሕ',
            phonetic: "Antī w'itu Mesobe Werḳ Nitsuḥ",
            summary: 'Priest invokes the TRINITY, followed by the congregation’s chants that end with a praise to MARY: “You are the pot of pure gold in which is hidden the manna, the bread which came down from heaven and gives life to all the world” (Jn. 6:30-33).',
            scripture: 'John 6:30–33; Exodus 16:33; Hebrews 9:4',
            cardCandidates: ['3-8', '3-1'],
            geezMatch: 'መሶበ ወርቅ ንጹሕ'
        },
        {
            number: 3,
            title: "LORD's Prayer",
            geez: 'አቡነ ዘበሰማያት',
            phonetic: 'Abune Zebe-Semayat',
            summary: 'We chant the LORD’s Prayer: “OUR FATHER...” (Matt. 6:9-13). Then we chant the prayer of OUR LADY, VIRGIN MARY: “With the salutation of Saint Gabriel the Angel...”',
            scripture: 'Matthew 6:9–13; Luke 1:28–42',
            cardCandidates: ['Apostles-60', '3-24', '3-25'],
            geezMatch: 'አቡነ ዘበሰማያት'
        },
        {
            number: 4,
            title: 'Praises of the TRINITY',
            geez: 'አሐዱ',
            phonetic: 'Aḥadu Ab Ḳidus',
            summary: 'The clergy and congregation exchange chants where we praise the HOLY TRINITY, chant Psalm 117, and are called to “arise” attentively. Then we beg “LORD have mercy on us” and give verbal salutations of peace.',
            scripture: 'Psalm 117:1–2; 2 Timothy 4:22',
            cardCandidates: ['3-26', '3-27'],
            geezMatch: 'አሐዱ አብ ቅዱስ',
            hasZaima: true
        },
        {
            number: 5,
            title: 'Prayers & Petitions',
            geez: 'ጸሎታት ወመስተብቍዕ',
            phonetic: "Tselotat we-Mestebḳw'i",
            summary: 'We pray the: Prayer of Thanksgiving; Prayer of Oblation for all things offered to GOD; Prayers of Absolution for our release from guilt; Litanies (petitions) for the sake of the whole world.',
            scripture: '1 Timothy 2:1–4',
            cardCandidates: ['3-31', '3-82'],
            geezMatch: 'ጸሎተ አኰቴት ዘቅዱስ ባስልዮስ'
        },
        {
            number: 6,
            title: 'Epistles & Acts',
            geez: 'መልእክታት ወግብረ ሐዋርያት',
            phonetic: "Mel'iktat we-Gibre Ḥawaryat",
            summary: 'Clergy read passages from the Holy Bible (Pauline Epistle, Universal Epistle, and Acts). Congregation responds to each reading with hymns of praise and intercession to GOD.',
            scripture: '1 Timothy 4:13; Revelation 8:3–5',
            cardCandidates: ['3-119', '3-125', '3-140'],
            readingType: 'pauline',
            geezMatch: 'አንቲ ውእቱ ማዕጠንት ዘወርቅ',
            hasZaima: true
        },
        {
            number: 7,
            title: 'Thrice Holy (Trisagion)',
            geez: 'ቅዱስ',
            phonetic: "Ḳidus Igzī'abḥér",
            summary: 'The congregation prays to JESUS CHRIST: “Holy GOD, Holy Mighty, Holy Living, Immortal Who was born from the Holy VIRGIN MARY, have mercy upon us, LORD...”',
            scripture: 'Isaiah 6:3; Revelation 4:8',
            cardCandidates: ['Chrysostom-64', '3-180'],
            geezMatch: 'ቅዱስ እግዚአብሔር ቅዱስ ኃያል'
        },
        {
            number: 8,
            title: 'Psalm, Gospel, Creed',
            geez: 'ምስባክ ወወንጌል ወጸሎተ ሃይማኖት',
            phonetic: 'Misbak, Wengél we-Tselote Haymanot',
            summary: 'Clergy chant the Psalm and read the Gospel. All venerate the Gospel book with a kiss then pray the Creed: “We believe in one GOD...”. Congregants greet one another with a holy kiss (Rom. 16:16).',
            scripture: 'Romans 16:16; Acts 15:6–21',
            cardCandidates: ['The300-1', '4-1', '4-33'],
            readingType: 'psalm',
            geezMatch: 'ጸሎተ ሐይማኖት'
        },
        {
            number: 9,
            title: 'Institution & Invocation (Anaphora)',
            geez: 'ጸሎተ ሥርዓት ወምሕልላ (አኰቴተ ቍርባን)',
            phonetic: 'Akwetéte Ḳwrban',
            summary: 'After we lift up our hearts to the LORD OUR GOD, we exchange chants focused on CHRIST’s institution of the LORD’s Supper (Matt. 26:26-30). Then we invoke the HOLY SPIRIT to descend upon us.',
            scripture: 'Matthew 26:26–30; 1 Corinthians 11:23–26',
            cardCandidates: ['Apostles-1', 'Lord-1', 'St.Mary-1', 'The300-11', 'St.Athanasius-1', 'St.Basil-1', 'St.Gregory-1', 'St.Epiphanius-1', 'Chrysostom-1', 'St.Cyril-1', 'St.Jacob-1', 'Dioscorus-1', 'Gregory2-1', 'Apostles-26'],
            geezMatch: 'አኰቴተ ቍርባን'
        },
        {
            number: 10,
            title: 'Prayers of Penitence',
            geez: 'ጸሎተ ንስሐ',
            phonetic: 'Tselote Nisiḥa',
            summary: 'After prayers of repentance by the priest, the clergy and congregation solemnly chant 41 times: “O LORD CHRIST, have compassion upon us.”',
            scripture: 'Matthew 9:36; Luke 18:13',
            cardCandidates: ['Apostles-93', 'Apostles-82', 'St.Mary-118', 'St.Jacob-80', 'Lord-79', 'The300-140', 'St.Athanasius-165', 'St.Basil-132', 'St.Gregory-95', 'St.Epiphanius-105', 'Chrysostom-100', 'St.Cyril-107', 'Dioscorus-77', 'Gregory2-63'],
            geezMatch: 'እግዚኦ መሐረነ ክርስቶስ'
        },
        {
            number: 11,
            title: 'Holy Communion & Thanksgiving',
            geez: 'ቅዱስ ቁርባን',
            phonetic: 'Ḳidus Ḳwrban',
            summary: 'The climax of Liturgy: Orthodox Christians partake of the BODY AND BLOOD OF CHRIST in order to unite with Him (John 6:56).',
            scripture: 'John 6:53–56; Psalm 116:13',
            cardCandidates: ['Apostles-125', 'Apostles-119', 'Apostles-140'],
            geezMatch: 'ጽዋዐ ሕይወት'
        }
    ];

    const ESSENTIAL_PRAYERS = [
        {
            geez: 'እግዚኦ መሐረነ ክርስቶስ።',
            phonetic: "Igzī'o meḥarene Kristos.",
            english: 'O Lord, have compassion on us, Christ.',
            refs: 'Matthew 9:36, 15:32; Mark 1:41, 6:34, 8:2; Luke 7:13'
        },
        {
            geez: 'በእንተ ማርያም መሐረነ ክርስቶስ።',
            phonetic: "Be'inte Maryam meḥarene Kristos.",
            english: 'For the sake of Mary, have compassion on us, Christ.',
            refs: 'John 2:1–3, 19:26–27'
        },
        {
            geez: 'እግዚኦ ተሣሃለነ።',
            phonetic: "Igzī'o tesahalene.",
            english: 'O Lord, have mercy on us.',
            refs: 'Psalm 123:3, 16:10 (Acts 2:27); Isaiah 33:2; Matthew 9:27, 20:30–31; Luke 17:13'
        },
        {
            geez: 'ምስለ መንፈስከ።',
            phonetic: 'Misle menfeske.',
            english: '[And] with Your Spirit.',
            refs: '2 Timothy 4:22'
        },
        {
            geez: 'ኪያከ ንሴብሕ እግዚኦ። ኪያከ ንዌድስ እግዚኦ።',
            phonetic: "Kīyake nisébḥ Igzī'o; Kīyake niwédis Igzī'o.",
            english: 'O Lord, we glorify You. O Lord, we praise You.',
            refs: '1 Chronicles 29:13; Psalm 21:13, 63:3–4, 86:12; 1 Corinthians 6:20'
        },
        {
            geez: 'ቅዱስ እግዚአብሔር ቅዱስ ኃያል ቅዱስ ሕያው ዘኢይመውት።',
            phonetic: "Ḳidus Igzī'abḥér, Ḳidus Hayal, Ḳidus Ḥiyaw Ze'īymewut.",
            english: 'Holy God, Holy Mighty, Holy Immortal.',
            refs: 'Isaiah 6:3'
        }
    ];

    // All 100 Essential Words from "Treasure of the Divine Liturgy — መዝገበ ቅዳሴ" (p. 1)
    const ESSENTIAL_100_WORDS = [
        ['AB', 'አብ', '[God the] Father'],
        ['ABUHU', 'አቡሁ', '[God] the Father (His Father)'],
        ['ABUNE', 'አቡነ', 'Our Father'],
        ['ADHANKENE', 'አድኀንከነ', 'You did save us (masculine)'],
        ['ADHNENE', 'አድኅነነ', 'Save us'],
        ['AḤADU', 'አሐዱ', 'One (masculine)'],
        ['AḤATĪ', 'አሐቲ', 'One (feminine)'],
        ['AHAWĪNE', 'አኀዊነ', 'Our brothers'],
        ['ALBABĪNE', 'አልባቢነ', 'Our hearts'],
        ['ALEM', 'ዓለም', 'Eternity, age; world'],
        ['AMÉN', 'አሜን', "Amen (meaning 'so be it')"],
        ['AMLAK', 'አምላክ', 'God'],
        ['AMLAKNE', 'አምላክነ', 'Our God'],
        ['ANTE', 'አንተ', 'You (masculine, formal)'],
        ['BARK', 'ባርክ', 'Bless (verb, masculine)'],
        ['BE-INTE', 'በእንተ', 'For the sake of...'],
        ['BEREKET', 'በረከት', 'Blessing'],
        ["BE-RIT'IT", 'በርትዕት', 'In the Orthodox [faith]'],
        ['BE-SELAM', 'በሰላም', 'In peace'],
        ['BÉTE', 'ቤተ', 'House of...'],
        ["BTSU'I", 'ብፁዕ', 'Blessed (as in a bishop)'],
        ['BURKT', 'ቡርክት', 'Blessed (feminine)'],
        ['BURUK', 'ቡሩክ', 'Blessed (masculine)'],
        ['DAGME', 'ዳግመ', 'Again, for a second time'],
        ['DĪYAḲON', 'ዲያቆን', 'Deacon'],
        ['DNGL', 'ድንግል', 'Virgin'],
        ['FEḲADKE', 'ፈቃድከ', 'Your Will (masculine)'],
        ['GEBARÉ', 'ገባሬ', 'Maker, creator'],
        ['HABE', 'ኀበ', 'Towards'],
        ['HABENE', 'ሀበነ', 'Give us'],
        ['HALÉ LUYA', 'ሃሌ ሉያ', "Hallelujah (meaning 'praise the Lord')"],
        ["HAṬAW'ĪNE", 'ኃጣውኢነ', 'Our sins'],
        ["HAṬĪ'AT", 'ኃጢአት', 'Sins'],
        ['ḤAWARYAT', 'ሐዋርያት', 'Apostles'],
        ['HAYAL', 'ኃያል', 'Mighty, powerful'],
        ['HAYL', 'ኀይል', 'Power'],
        ['HAYMANOT', 'ሃይማኖት', 'Faith; Belief; Religion'],
        ['HĪRUTKE', 'ኂሩትከ', 'Your goodness (masculine)'],
        ['ḤYAW', 'ሕያው', 'Living'],
        ['ḤYWETE', 'ሕይወተ', 'Life of...'],
        ['ḤZB', 'ሕዝብ', 'People'],
        ["IGZĪ'ABḤÉR", 'እግዚአብሔር', 'Lord of the World; God'],
        ["IGZĪ'INE", 'እግዚእነ', 'Our Lord'],
        ["IGZĪ'O", 'እግዚኦ', 'O Lord'],
        ['IKUY', 'እኩይ', 'Evil'],
        ['IME', 'እመ', 'Mother of...'],
        ['IMUTAN', 'እሙታን', '...from the dead'],
        ['IṬAN', 'ዕጣን', 'Incense'],
        ["ĪTAB'ANE", 'ኢታብአነ', 'Lead us not...'],
        ['ĪYESUS', 'ኢየሱስ', 'Jesus'],
        ['KAHN', 'ካህን', 'Priest'],
        ['KAHN NFḲ', 'ካህን ንፍቅ', 'Assistant Priest'],
        ['ḲAL', 'ቃል', 'Word'],
        ['ḲALE', 'ቃለ', 'The Word of...'],
        ['ḲIDASÉ', 'ቅዳሴ', 'Divine Liturgy; sanctifying'],
        ['ḲIDIST', 'ቅድስት', 'Holy (feminine); female saint'],
        ['ḲIDUS', 'ቅዱስ', 'Holy (masculine); male saint'],
        ['ḲIDUSAN', 'ቅዱሳን', 'Saints'],
        ['KERSKĪ', 'ከርሥኪ', 'Your womb (feminine)'],
        ['KĪRYALAYSON', 'ኪርያላይሶን', "Kyrie Eleison ('have mercy on us')"],
        ['KĪYAKE', 'ኪያከ', 'You (masculine, with emphasis)'],
        ['KRISTĪYAN', 'ክርስቲያን', 'Christian'],
        ['KRISTOS', 'ክርስቶስ', 'Christ'],
        ['KWLNE', 'ኵልነ', '...of us all'],
        ['ḲWRBANE', 'ቍርባነ', 'The offering of...; our offering'],
        ["LA'ILÉNE", 'ላዕሌነ', 'Upon us; towards us'],
        ['LEYKUN', 'ለይኩን', 'So be it; Amen'],
        ['MARYAM', 'ማርያም', 'Mary'],
        ['MEDHANĪNE', 'መድኃኒነ', 'Our Savior'],
        ['MENFES', 'መንፈስ', 'Spirit; Soul'],
        ['MENGSTKE', 'መንግሥትከ', 'Your Kingdom (masculine)'],
        ["MESWA'ITE", 'መሥዋዕተ', 'Sacrifice of...'],
        ["METSA'IKE", 'መጻእከ', 'You did come (masculine)'],
        ['MIDIR', 'ምድር', 'Earth; dirt, ground'],
        ['MIḤRET', 'ምሕረት', 'Mercy'],
        ["NASTEBEḲW'I", 'ናስተበቍዕ', 'We beseech; we supplicate'],
        ["NE'AMN", 'ነአምን', 'We believe'],
        ['NIFÉNU', 'ንፌኑ', 'We offer [up] (plural)'],
        ['NISÉBḤ', 'ንሴብሕ', 'We glorify...'],
        ['NISÉBḤAKE', 'ንሴብሐከ', 'We glorify You (masculine)'],
        ['NITSUḤ', 'ንጹሕ', 'Pure'],
        ['NIWÉDS', 'ንዌድስ', 'We praise...'],
        ['P̣AP̣ASAT', 'ጳጳሳት', 'Bishops'],
        ["RIT'IT", 'ርትዕት', 'Orthodoxy; upright, straight (feminine)'],
        ["RTU'I", 'ርቱዕ', 'Right, meet, proper, just'],
        ['SIBḤAT', 'ስብሐት', 'Glory'],
        ["SE'ALĪ", 'ሰአሊ', 'Ask; beseech, intercede'],
        ["SE'AT", 'ሰዓት', 'Hour; time'],
        ["SEB'I", 'ሰብእ', 'Man; Mankind, humankind'],
        ['SELAM', 'ሰላም', 'Peace; Salutation'],
        ['SEMAYAT', 'ሰማያት', 'Heavens; skies'],
        ['SENAYE', 'ሠናየ', 'Good (masculine)'],
        ['SIMKE', 'ስምከ', 'Your name (masculine)'],
        ["TENS'U", 'ተንሥኡ', 'Arise (plural)'],
        ['TESAHALENE', 'ተሣሃለነ', 'Have mercy on us'],
        ['TEWEKEF', 'ተወከፍ', 'Accept'],
        ['TEWHBO', 'ተውህቦ', '...was given...'],
        ['TEZEKER', 'ተዘከር', 'Remember'],
        ['TSEGA', 'ጸጋ', 'Grace'],
        ['TSELOTE', 'ጸሎተ', 'Prayer of...'],
        ['TSELOTENE', 'ጸሎተነ', 'Our prayer'],
        ['TSELYU', 'ጸልዩ', 'All you pray (plural)'],
        ['WAḤID', 'ዋሕድ', 'Only-begotten; Only'],
        ["WE'ALBO", 'ወአልቦ', 'And nothing...; and never...; and neither...'],
        ['WELD', 'ወልድ', '[God the] Son'],
        ['WENGÉL', 'ወንጌል', 'Gospel'],
        ["Y'ITĪ", 'ይእቲ', 'This (feminine)'],
        ['ZE-KONE', 'ዘኮነ', 'Who became...; whomsoever is...'],
        ['ZE-TEWELDE', 'ዘተወልደ', 'Begotten; born']
    ];

    const ZAIMA_QIRTS_TABLE = [
        { glyph: '᎔', code: 'U+1394', name: 'Difat', geez: 'ድፋት', role: 'Voice drops / bends downward into a lower pitch contour.' },
        { glyph: '᎗', code: 'U+1397', name: 'Hīdet', geez: 'ሂደት', role: 'Smooth horizontal glide connecting rapid consecutive syllables in one breath.' },
        { glyph: '᎕', code: 'U+1395', name: 'Qinat', geez: 'ቅናት', role: 'Upward melodic inflection rising at the syllable.' },
        { glyph: '᎐', code: 'U+1390', name: 'Yizet', geez: 'ይዘት', role: 'Staccato hold / sustained stop on a single letter ("hold your voice on one letter").' },
        { glyph: '᎙', code: 'U+1399', name: 'Qwirt', geez: 'ቍርት', role: 'Decisive cut-off / abrupt vocal termination of a note.' },
        { glyph: '᎖', code: 'U+1396', name: 'Chiret', geez: 'ጭረት', role: 'Marks the exact syllable on which an extended descending/ornamented melisma begins.' },
        { glyph: '᎓', code: 'U+1393', name: 'Rikrik', geez: 'ርክርክ', role: 'Vibrato / undulating step-wise vocal slide across micro-intervals.' },
        { glyph: '᎒', code: 'U+1392', name: 'Deret', geez: 'ደረት', role: 'Chest-resonant low-register projection.' },
        { glyph: '᎑', code: 'U+1391', name: 'Deret (Arc)', geez: 'ደረት', role: 'Broad curved chest-voice inflection (frequently stacked in chords).' },
        { glyph: 'ርስ', code: 'Syllabic', name: 'Dirs', geez: 'ድርስ', role: 'Phrase-ending cadential resolution formula (equivalent to Miliket G261).' },
        { glyph: 'ር', code: 'Syllabic', name: 'Anbir', geez: 'አንብር', role: 'Final returning-tone cadence ("place/settle the voice" on the modal final).' },
        { glyph: '᎘', code: 'U+1398', name: 'Deret-Hīdet', geez: 'ደረት፡ሂደት', role: 'Fused composite stack of Deret above Hīdet (chest-tone attack into smooth glide).' }
    ];

    const ZAIMA_CONCEPTS = [
        {
            term: 'Three Modes — ስልት (Səlt)',
            geez: 'ግእዝ ፨ ዕዝል ፨ ዓራራይ',
            detail: 'St. Yared († A.D. 505–571) organized all sacred chant into three modes symbolizing the Holy Trinity: (1) Ge’ez (ግእዝ, "First", Father) — rendered in black on Row 1 immediately above the base text, strong and plain for ordinary days, built on a chain-of-thirds pitch set; (2) Izzel / Izil (ዕዝል, Son) — rendered in crimson rubric red on Row 2, solemn, lower-register pentatonic chant for fasts, vigils, funerals, and solemn Sundays; (3) Araray (ዓራራይ, Holy Spirit) — rendered in black on Row 3 (highest level), jubilant, soaring high-register chant for major feasts.'
        },
        {
            term: 'Miliket & Sereyu — ምልክት ወሥረዩ',
            geez: '፭፻፶፰+ ምልክቶች',
            detail: 'Alongside the atomic Qirts curves, over 558 syllabic abbreviations (287 in Ge’ez, 129 in Izzel, 142 in Araray) index canonical melodic phrases from the Dəggwa (ድጓ). Each Miliket derives from a specific exemplar hymn phrase called its Sereyu (ሥረዩ, marked "ረዩ" in manuscripts) — encoding an entire multi-note melodic contour in 1 to 3 Ethiopic characters.'
        },
        {
            term: 'Beit ("House"), Medgam & Miret — ቤት ፨ መድጋም ፨ ምረጥ',
            geez: '፩ ፨ ን ፨ ፴',
            detail: 'Marginal signs govern macro-structure: Beit (ቤት, e.g., ፩ on Aḥadu or ን on Nisgid) identifies the melodic family ("house" of 114 incipit families) and Hallelujah formula (አንቀጸ ሃሌታ); Medgam (መድጋም) signals repetition with prayer staff (መቋሚያ), sistrum (ጸናጽል), and drum (ከበሮ); Miret (ምረጥ) indicates alternate melodic rows above the base.'
        },
        {
            term: 'Living Monastic Schools — ዘደብረ ዓባይ ወቤተ ልሔም',
            geez: 'ደብረ ዓባይ ፨ ቤተ ልሔም ፨ ቆማ ፨ አጫበር',
            detail: 'Preserved after the 16th-century revival under Azzaj Gera and Azzaj Ragu’el, Zaima is transmitted orally and in parchment manuscripts across classical schools: Bethlehem (South Gondar, Dəggwa), Debre Abay (Tigray, authoritative for Mäzgäbä Ḳidasé liturgical chant), Qoma, and Achaber.'
        }
    ];

    const SANCTUARY_AND_POSTURE = [
        {
            category: 'Entering & Sacred Attire',
            items: [
                { title: 'Where you stand is holy ground', geez: 'ምድር ቅድስት', ref: 'Ex. 3:5', desc: 'We take off our shoes before stepping into the Holy Church (Ex. 3:5)' },
                { title: 'Clothed in white garments', geez: 'ነጠላ (ልብሰ ብርሃን)', ref: 'Mt. 5:14; Rev. 3:4-5, 4:4', desc: 'We wear white garments as a sign of light and eternal life (Mt. 5:14; Rev. 3:4-5, 4:4)' },
                { title: 'Under the shadow', geez: 'ድባብ / ጃንጥላ', ref: 'Num. 9:15-23', desc: 'Umbrellas remind us of GOD’s protective presence, like a cloud sheltering us (Num. 9:15-23)' }
            ]
        },
        {
            category: 'Postures of Liturgical Prayer',
            items: [
                { title: 'Arise for prayer', geez: 'ተንሥኡ ለጸሎት', ref: 'Neh. 9:2-5', desc: 'We stand with attentiveness (as we are able) in sacrifice and respect to GOD (Neh. 9:2-5)' },
                { title: 'Raise up your hands', geez: 'አንሥኡ እደዊክሙ', ref: 'Ps. 141:2', desc: 'We let the lifting up of our hands to heaven be as a sacrifice to the LORD (Ps. 141:2)' },
                { title: 'Worship the LORD with fear', geez: 'ስግዱ ለእግዚአብሔር በፍርሃት', ref: 'Gen. 17:3, 18:2, 24:26,52', desc: 'We bow and prostrate in humility and submission to GOD (Gen. 17:3, 18:2, 24:26,52)' }
            ]
        },
        {
            category: 'Altar, Ark & Sanctuary',
            items: [
                { title: 'We have an altar', geez: 'መንበር', ref: 'Ex. 20:24; Heb. 13:10', desc: 'Like Moses, we use an altar to sacrifice our offerings to GOD (Ex. 20:24; Heb. 13:10)' },
                { title: 'Ark of GOD', geez: 'ታቦት', ref: '2 Sam. 6:1-5', desc: 'Like King David, we have processions of the tablets of the Ark of the Covenant (2 Sam. 6:1-5)' },
                { title: 'Holy of holies', geez: 'ቅዱሰ ቅዱሳን', ref: '1 Kin. 8:1-9', desc: 'Like King Solomon, we place the Ark in the inner sanctuary of the temple (1 Kin. 8:1-9)' }
            ]
        },
        {
            category: 'Incense, Holy Water, Bells & Communion',
            items: [
                { title: 'Sweet incense', geez: 'ማዕጠንት ዘወርቅ', ref: 'Rev. 8:3-5', desc: 'MARY is the golden censer and incense; JESUS is the coal of fire and incense (Rev. 8:3-5)' },
                { title: 'Holy water', geez: 'ማየ ጸሎት', ref: 'Ez. 36:25', desc: 'During Liturgy the HOLY SPIRIT descends enabling water to sanctify and bless us (Ez. 36:25)' },
                { title: 'The voice of one crying', geez: 'ቃጭል', ref: 'Jn. 1:23, 19:25', desc: 'Bells symbolize both prophetic preaching and lamentation at the cross (Jn. 1:23, 19:25)' },
                { title: 'Holy Communion', geez: 'ቅዱስ ቁርባን', ref: '1 Cor. 11:27-32; 2 Cor. 13:5', desc: 'All baptized and received Christians of the Oriental Orthodox Church who have examined themselves through prayer, repentance and fasting are invited to partake of the Holy Communion (1 Cor. 11:27-32; 2 Cor. 13:5).' }
            ]
        }
    ];

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    /**
     * Jumps directly to one of the 11 Liturgy Map stations in either Scroll Mode or Slides Mode,
     * automatically activating the Liturgy view if the user is currently on Daily Prayers.
     */
    function jumpToLiturgyStation(stationNumber) {
        const station = LITURGY_MAP_STATIONS.find(s => s.number === Number(stationNumber));
        if (!station || typeof document === 'undefined') return false;

        // Close modal first so viewport scroll/slide transition is visible
        closeLiturgyGuideModal();

        // If launched from the Home Hub or Learning overlay, exit overlay first so prayer display is visible
        if (typeof window !== 'undefined' && window.learningService && window.learningService.isLearningMode && typeof window.learningService.exitLearningMode === 'function') {
            window.learningService.exitLearningMode();
        }

        const attemptJump = () => {
            let targetCard = null;

            // 1. Try explicit cardId candidates (respecting active Anaphora for Station 9)
            for (const cid of (station.cardCandidates || [])) {
                const el = document.querySelector(`.prayer-card[data-card-id="${cid}"]`);
                if (el) {
                    targetCard = el;
                    break;
                }
            }

            // 2. Try readingType attribute (e.g., Pauline Epistle or Misbak Psalm)
            if (!targetCard && station.readingType) {
                targetCard = document.querySelector(`.prayer-card[data-reading-type="${station.readingType}"]`);
            }

            // 3. Fallback: search Ge'ez text across rendered cards
            if (!targetCard && station.geezMatch) {
                const cards = document.querySelectorAll('.prayer-card');
                for (const c of cards) {
                    if ((c.textContent || '').includes(station.geezMatch)) {
                        targetCard = c;
                        break;
                    }
                }
            }

            if (!targetCard) return false;

            // If in Slides Mode, navigate the slide deck directly to this card!
            const isSlidesMode = document.body.classList.contains('presentation-mode') ||
                document.body.classList.contains('view-mode-slides');
            if (isSlidesMode) {
                const allSlideCards = Array.from(document.querySelectorAll('#prayer-display .prayer-card'));
                const targetIdx = allSlideCards.indexOf(targetCard);
                if (targetIdx !== -1) {
                    // Dispatch ArrowLeft/ArrowRight or click slide nav until synced, or use liturgyTracker / showSlide
                    const currentActiveIdx = allSlideCards.findIndex(c => c.classList.contains('active-slide'));
                    if (currentActiveIdx !== -1 && currentActiveIdx !== targetIdx) {
                        const delta = targetIdx - currentActiveIdx;
                        const stepKey = delta > 0 ? 'ArrowRight' : 'ArrowLeft';
                        const steps = Math.min(Math.abs(delta), 600);
                        for (let i = 0; i < steps; i++) {
                            document.dispatchEvent(new KeyboardEvent('keydown', { key: stepKey, bubbles: true }));
                        }
                    }
                    return true;
                }
            }

            // Scroll Mode: uncollapse all ancestor sections cleanly and smooth-scroll to card
            if (typeof window !== 'undefined' && window.__mountOfMercy && typeof window.__mountOfMercy.expandSectionAncestorsForElement === 'function') {
                window.__mountOfMercy.expandSectionAncestorsForElement(targetCard);
            } else {
                let prev = targetCard.previousElementSibling;
                while (prev) {
                    if (prev.classList && (prev.classList.contains('section-title') && prev.classList.contains('collapsible'))) {
                        if (prev.classList.contains('collapsed')) {
                            prev.click();
                        }
                        break;
                    }
                    prev = prev.previousElementSibling;
                }
            }
            targetCard.style.display = '';
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            targetCard.classList.add('liturgy-station-highlight');
            setTimeout(() => targetCard.classList.remove('liturgy-station-highlight'), 2400);
            return true;
        };

        const bridgeSnap = (typeof window !== 'undefined' && window.__mountOfMercy && typeof window.__mountOfMercy.getActiveLectionaryReadingsSnapshot === 'function')
            ? window.__mountOfMercy.getActiveLectionaryReadingsSnapshot()
            : null;
        if (!(bridgeSnap && bridgeSnap.showLiturgyReadingsOnly) && attemptJump()) return true;

        // If Kidase cards weren't rendered yet (or in Readings-Only mode), switch to the Liturgy tab and retry!
        const liturgyTabBtn = document.getElementById('liturgy-tab-header') || document.getElementById('bottom-nav-liturgy');
        if (liturgyTabBtn && (!liturgyTabBtn.classList.contains('active') || (bridgeSnap && bridgeSnap.showLiturgyReadingsOnly))) {
            liturgyTabBtn.click();
            setTimeout(() => { attemptJump(); }, 280);
            return true;
        }
        const kidaseToggle = document.getElementById('kidase-mode-toggle');
        if (kidaseToggle && !kidaseToggle.checked) {
            kidaseToggle.click();
            setTimeout(() => { attemptJump(); }, 280);
            return true;
        }
        return false;
    }

    function renderMapTabHtml() {
        const cardsHtml = LITURGY_MAP_STATIONS.map(st => `
            <div class="lg-station-card">
                <div class="lg-station-header">
                    <span class="lg-station-badge">${st.number}</span>
                    <div class="lg-station-titles">
                        <div class="lg-station-geez ethiopic-label">${escapeHtml(st.geez)}</div>
                        <h4 class="lg-station-title">${escapeHtml(st.title)} <span class="lg-station-phonetic">(${escapeHtml(st.phonetic)})</span></h4>
                    </div>
                    <button type="button" class="lg-jump-btn" data-station-jump="${st.number}" title="Jump to Station ${st.number} in Kidase">
                        Jump →
                    </button>
                </div>
                <p class="lg-station-summary">${escapeHtml(st.summary)}</p>
                <div class="lg-station-meta">
                    <span class="lg-scripture-pill">📖 ${escapeHtml(st.scripture)}</span>
                    ${st.hasZaima ? '<span class="lg-zaima-pill">🎼 St. Yared Zaima Notation Available</span>' : ''}
                </div>
            </div>
        `).join('');

        return `
            <div class="lg-intro-banner">
                <div class="lg-intro-quote">
                    “Enter into the Church and wash away your sins. For here is a hospital for sinners and not a court of law.”
                    <span class="lg-quote-author">— Saint John Chrysostom</span>
                </div>
                <div class="lg-things-to-know">
                    <span>⏰ Most Sunday liturgical services <strong>start by 6AM</strong></span>
                    <span>🗣️ We chant in the ancient <strong>Ge’ez language</strong></span>
                    <span>🙏 <strong>NO</strong> food, beverages, or bleeding inside the Church</span>
                </div>
            </div>
            <div class="lg-stations-grid">${cardsHtml}</div>
            <div class="lg-attribution-footer">
                Have questions about the Divine Liturgy? Ask an Orthodox Priest at your local Church or at
                <a href="https://www.babsorthodox.com/questions" target="_blank" rel="noopener noreferrer">www.babsorthodox.com/questions</a>
            </div>
        `;
    }

    function renderZaimaTabHtml() {
        const isScribe = (typeof document !== 'undefined') && document.body.classList.contains('scribe-mode-active');
        const isZaimaOn = isScribe && !!(document.getElementById('show-zaima-notation-toggle')?.checked);
        const sampleWordHtml = (root.ZAIMA_NOTATION_DATA && root.ZAIMA_NOTATION_DATA.decorateGeezHtmlWithZaima)
            ? root.ZAIMA_NOTATION_DATA.decorateGeezHtmlWithZaima(
                'ካህን፤ አሐዱ አብ ቅዱስ አሐዱ ወልድ ቅዱስ አሐዱ ውእቱ መንፈስ ቅዱስ።',
                '3-26'
            )
            : 'ካህን፤ አሐዱ አብ ቅዱስ አሐዱ ወልድ ቅዱስ አሐዱ ውእቱ መንፈስ ቅዱስ።';

        const qirtsRows = ZAIMA_QIRTS_TABLE.map(q => `
            <tr>
                <td class="lg-qirts-glyph ethiopic-label">${escapeHtml(q.glyph)}</td>
                <td><strong>${escapeHtml(q.name)}</strong><br><span class="ethiopic-label lg-muted">${escapeHtml(q.geez)}</span></td>
                <td><code class="lg-code">${escapeHtml(q.code)}</code></td>
                <td>${escapeHtml(q.role)}</td>
            </tr>
        `).join('');

        const conceptsHtml = ZAIMA_CONCEPTS.map(c => `
            <div class="lg-concept-card">
                <div class="lg-concept-head">
                    <h4>${escapeHtml(c.term)}</h4>
                    <span class="ethiopic-label lg-concept-geez">${escapeHtml(c.geez)}</span>
                </div>
                <p>${escapeHtml(c.detail)}</p>
            </div>
        `).join('');

        const toggleActionBtnHtml = isScribe
            ? `<button type="button" id="lg-toggle-zaima-btn" class="lg-primary-action-btn">
                    ${isZaimaOn ? '✓ Zaima Notation Enabled' : 'Enable Zaima Notation in Kidase (Beta)'}
               </button>`
            : '';

        return `
            <div class="lg-zaima-hero">
                <div class="lg-zaima-hero-top">
                    <div>
                        <h4 style="margin:0 0 0.25rem 0;">Live Multi-Row Interlinear Preview (Debre Abay Tradition)</h4>
                        <p style="margin:0; font-size:0.84rem; opacity:0.85;">
                            Hover or tap any interlinear symbol (<span class="ethiopic-label">ምልክት / ቅርጽ</span>) to inspect its chanting mode and vocal articulation.
                            <strong style="color:#b91c1c;">Red</strong> marks <em>Izzel</em> (ዕዝል) mode or holy names; <strong>Black</strong> marks <em>Ge’ez</em> (Row 1) and <em>Araray</em> (Row 3).
                        </p>
                    </div>
                    <div class="lg-zaima-actions">
                        ${toggleActionBtnHtml}
                        <button type="button" class="lg-jump-btn" data-station-jump="4">View on Aḥadu (3:26) →</button>
                    </div>
                </div>
                <div class="lg-zaima-live-specimen lang-ethiopic-script ethiopic-label">
                    ${sampleWordHtml}
                </div>
            </div>

            <div class="lg-concepts-grid">${conceptsHtml}</div>

            <h4 class="lg-section-heading">The Conventional Vocal Inflection Signs — የፊደል ቅርጽ (YeFidel Qirts)</h4>
            <div class="lg-table-scroll">
                <table class="lg-qirts-table">
                    <thead>
                        <tr>
                            <th>Sign</th>
                            <th>Name</th>
                            <th>Unicode</th>
                            <th>Vocal Inflection &amp; Articulation</th>
                        </tr>
                    </thead>
                    <tbody>${qirtsRows}</tbody>
                </table>
            </div>
        `;
    }

    function renderLexiconTabHtml() {
        const prayersHtml = ESSENTIAL_PRAYERS.map(p => `
            <div class="lg-prayer-response-card">
                <div class="lg-pr-geez ethiopic-label">${escapeHtml(p.geez)}</div>
                <div class="lg-pr-phonetic">${escapeHtml(p.phonetic)}</div>
                <div class="lg-pr-eng">${escapeHtml(p.english)}</div>
                <div class="lg-pr-ref">📖 ${escapeHtml(p.refs)}</div>
            </div>
        `).join('');

        const wordRowsHtml = ESSENTIAL_100_WORDS.map(([phon, geez, eng]) => `
            <tr class="lg-lex-row" data-search="${escapeHtml((phon + ' ' + geez + ' ' + eng).toLowerCase())}">
                <td class="lg-lex-phon">${escapeHtml(phon)}</td>
                <td class="lg-lex-geez ethiopic-label">${escapeHtml(geez)}</td>
                <td class="lg-lex-eng">${escapeHtml(eng)}</td>
            </tr>
        `).join('');

        return `
            <h4 class="lg-section-heading" style="margin-top:0;">Essential Congregational Responses &amp; Biblical Roots</h4>
            <div class="lg-responses-grid">${prayersHtml}</div>

            <div class="lg-lexicon-header-bar">
                <h4 class="lg-section-heading" style="margin:0;">100 Essential Words from the Divine Liturgy (መዝገበ ቃላት)</h4>
                <input type="search" id="lg-lexicon-search" class="lg-search-input" placeholder="Filter Ge'ez, phonetic, or English (e.g. ቅዱስ, mercy, kahn)..." aria-label="Filter 100 Essential Words" />
            </div>
            <div class="lg-table-scroll lg-lexicon-scroll">
                <table class="lg-qirts-table lg-lexicon-table">
                    <thead>
                        <tr>
                            <th>Ge’ez (Phonetic)</th>
                            <th>ግእዝ</th>
                            <th>English Meaning</th>
                        </tr>
                    </thead>
                    <tbody id="lg-lexicon-tbody">${wordRowsHtml}</tbody>
                </table>
            </div>
        `;
    }

    function renderSanctuaryTabHtml() {
        return `
            <div class="lg-intro-banner lg-eucharist-banner">
                <div class="lg-invocation-line">IN THE NAME OF THE FATHER AND OF THE SON AND OF THE HOLY SPIRIT, ONE GOD. AMEN!</div>
                <div class="lg-intro-quote">
                    JESUS took bread, blessed and broke it, and gave it to the disciples and said, “Take, eat; this is My body.” Then He took the cup, and gave thanks, and gave it to them, saying, “Drink from it, all of you. For this is My blood of the new covenant, which is shed for many for the remission of sins.”
                    <span class="lg-quote-author">(MATTHEW 26:26-28)</span>
                </div>
            </div>
        ` + SANCTUARY_AND_POSTURE.map(sec => `
            <h4 class="lg-section-heading">${escapeHtml(sec.category)}</h4>
            <div class="lg-concepts-grid">
                ${sec.items.map(item => `
                    <div class="lg-concept-card">
                        <div class="lg-concept-head">
                            <h4>${escapeHtml(item.title)}</h4>
                            <span class="ethiopic-label lg-concept-geez">${escapeHtml(item.geez)}</span>
                        </div>
                        <p>${escapeHtml(item.desc)}</p>
                        <div class="lg-station-meta"><span class="lg-scripture-pill">📖 ${escapeHtml(item.ref)}</span></div>
                    </div>
                `).join('')}
            </div>
        `).join('') + `
            <div class="lg-intro-banner" style="margin-top: 1rem;">
                <div class="lg-intro-quote">
                    “Enter into the Church and wash away your sins. For here is a hospital for sinners and not a court of law.”
                    <span class="lg-quote-author">— Saint John Chrysostom</span>
                </div>
            </div>
            <div class="lg-attribution-footer">
                Prepared by Bay Area Bible Society, an Orthodox Outreach Organization.
                Approved by Liqe Syuman Kesis Nebiyou Elias of Oakland Debre Meheret Kidus Michael Ethiopian Orthodox Tewahedo Church.
                1st edition published February 7th, 2025. Bible verses according to the NKJV.
                <a href="https://www.babsorthodox.com/liturgy" target="_blank" rel="noopener noreferrer">www.babsorthodox.com/liturgy</a>
            </div>
        `;
    }

    let modalEl = null;

    function ensureLiturgyGuideModal() {
        if (typeof document === 'undefined') return null;
        if (modalEl && document.body.contains(modalEl)) return modalEl;

        modalEl = document.createElement('div');
        modalEl.id = 'liturgy-guide-modal';
        modalEl.className = 'modal liturgy-guide-modal';
        modalEl.setAttribute('role', 'dialog');
        modalEl.setAttribute('aria-modal', 'true');
        modalEl.setAttribute('aria-labelledby', 'liturgy-guide-modal-title');

        modalEl.innerHTML = `
            <div class="modal-content liturgy-guide-modal-content">
                <div class="lg-modal-top">
                    <div>
                        <div class="lg-modal-eyebrow ethiopic-label">መዝገበ ቅዳሴ ወመርሐ ሥርዓተ ቅዳሴ</div>
                        <h2 id="liturgy-guide-modal-title" class="lg-modal-title">Heavenly Liturgy Map, St. Yared Zaima &amp; Guide</h2>
                    </div>
                    <button type="button" class="lg-close-btn" id="close-liturgy-guide-modal" aria-label="Close Liturgy Guide">&times;</button>
                </div>

                <div class="lg-tabs-bar" role="tablist" aria-label="Liturgy Guide Sections">
                    <button type="button" class="lg-tab-btn active" role="tab" aria-selected="true" data-lg-tab="map">🗺️ Map (11 Stations)</button>
                    <button type="button" class="lg-tab-btn" role="tab" aria-selected="false" data-lg-tab="zaima">🎼 Notations (Zaima)</button>
                    <button type="button" class="lg-tab-btn" role="tab" aria-selected="false" data-lg-tab="lexicon">📜 Basics (100 Words)</button>
                    <button type="button" class="lg-tab-btn" role="tab" aria-selected="false" data-lg-tab="sanctuary">⛪ Etiquette</button>
                </div>

                <div class="lg-tab-panel" id="lg-tab-panel"></div>
            </div>
        `;

        document.body.appendChild(modalEl);

        const switchTab = (tabId) => {
            modalEl.querySelectorAll('.lg-tab-btn').forEach(btn => {
                const active = btn.dataset.lgTab === tabId;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            const panel = modalEl.querySelector('#lg-tab-panel');
            if (!panel) return;
            if (tabId === 'zaima') panel.innerHTML = renderZaimaTabHtml();
            else if (tabId === 'lexicon') panel.innerHTML = renderLexiconTabHtml();
            else if (tabId === 'sanctuary') panel.innerHTML = renderSanctuaryTabHtml();
            else panel.innerHTML = renderMapTabHtml();

            panel.scrollTop = 0;

            // Wire dynamic controls inside panel
            panel.querySelectorAll('[data-station-jump]').forEach(btn => {
                btn.addEventListener('click', () => {
                    jumpToLiturgyStation(Number(btn.dataset.stationJump));
                });
            });

            const toggleZaimaBtn = panel.querySelector('#lg-toggle-zaima-btn');
            if (toggleZaimaBtn) {
                toggleZaimaBtn.addEventListener('click', () => {
                    const checkbox = document.getElementById('show-zaima-notation-toggle');
                    if (checkbox) {
                        checkbox.checked = !checkbox.checked;
                        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
                        toggleZaimaBtn.textContent = checkbox.checked
                            ? '✓ Zaima Notation Enabled'
                            : 'Enable Zaima Notation in Kidase (Beta)';
                    }
                });
            }

            const lexSearch = panel.querySelector('#lg-lexicon-search');
            if (lexSearch) {
                lexSearch.addEventListener('input', () => {
                    const q = lexSearch.value.trim().toLowerCase();
                    panel.querySelectorAll('.lg-lex-row').forEach(row => {
                        const hay = row.dataset.search || '';
                        row.style.display = (!q || hay.includes(q)) ? '' : 'none';
                    });
                });
            }
        };

        modalEl._switchTab = switchTab;

        modalEl.querySelectorAll('.lg-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.lgTab));
        });

        modalEl.querySelector('#close-liturgy-guide-modal')?.addEventListener('click', closeLiturgyGuideModal);
        modalEl.addEventListener('click', (e) => {
            if (e.target === modalEl) closeLiturgyGuideModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalEl && modalEl.style.display === 'flex') {
                closeLiturgyGuideModal();
            }
        });

        return modalEl;
    }

    const STANDALONE_TAB_HEADERS = {
        map: {
            eyebrow: 'መርሐ ሥርዓተ ቅዳሴ',
            title: 'Heavenly Liturgy Map (11 Stations)'
        },
        zaima: {
            eyebrow: 'ዜማ ወምልክተ ያሬድ',
            title: 'St. Yared Zaima Notations'
        },
        lexicon: {
            eyebrow: 'መዝገበ ቅዳሴ',
            title: '100 Essential Liturgical Words'
        },
        sanctuary: {
            eyebrow: 'ሥርዓተ ቤተ ክርስቲያን',
            title: 'Sanctuary & Posture Etiquette'
        }
    };

    function openLiturgyGuideModal(initialTab = 'map', options = {}) {
        const modal = ensureLiturgyGuideModal();
        if (!modal) return;
        const tabKey = STANDALONE_TAB_HEADERS[initialTab] ? initialTab : 'map';
        const isStandalone = Boolean(options && options.standalone);
        const tabsBar = modal.querySelector('.lg-tabs-bar');
        const eyebrowEl = modal.querySelector('.lg-modal-eyebrow');
        const titleEl = modal.querySelector('#liturgy-guide-modal-title');

        modal.dataset.standalone = isStandalone ? 'true' : 'false';
        modal.classList.toggle('lg-modal-standalone', isStandalone);
        if (tabsBar) {
            tabsBar.style.display = isStandalone ? 'none' : '';
        }
        if (isStandalone) {
            const hdr = STANDALONE_TAB_HEADERS[tabKey];
            if (eyebrowEl) eyebrowEl.textContent = hdr.eyebrow;
            if (titleEl) titleEl.textContent = hdr.title;
        } else {
            if (eyebrowEl) eyebrowEl.textContent = 'መዝገበ ቅዳሴ ወመርሐ ሥርዓተ ቅዳሴ';
            if (titleEl) titleEl.textContent = 'Heavenly Liturgy Map, St. Yared Zaima & Guide';
        }

        modal._switchTab(tabKey);
        modal.style.display = 'flex';
    }

    function closeLiturgyGuideModal() {
        if (modalEl) {
            modalEl.style.display = 'none';
        }
    }

    const GUIDE_API = {
        LITURGY_MAP_STATIONS,
        ESSENTIAL_PRAYERS,
        ESSENTIAL_100_WORDS,
        ZAIMA_QIRTS_TABLE,
        ZAIMA_CONCEPTS,
        SANCTUARY_AND_POSTURE,
        openLiturgyGuideModal,
        closeLiturgyGuideModal,
        jumpToLiturgyStation
    };

    if (root) {
        root.LITURGY_GUIDE_DATA = GUIDE_API;
        root.openLiturgyGuideModal = openLiturgyGuideModal;
        root.closeLiturgyGuideModal = closeLiturgyGuideModal;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = GUIDE_API;
    }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
