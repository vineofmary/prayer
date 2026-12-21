import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadApp } from './helpers/loadApp.js';

describe('Learning & Games Module, Interlinear Ge\'ez, and Header/Sidebar Reorganization', () => {
  let app;
  let lexicon;
  let learning;

  beforeAll(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    if (typeof globalThis.prayers === 'undefined') {
      globalThis.prayers = [];
      window.prayers = globalThis.prayers;
    }
    app = loadApp();

    const lexiconPath = path.resolve(process.cwd(), 'app/src/main/assets/js/geez_lexicon.js');
    const lexiconCode = fs.readFileSync(lexiconPath, 'utf8');
    new Function('window', 'document', lexiconCode)(window, document);
    lexicon = window.GeezLexiconService;

    const learningPath = path.resolve(process.cwd(), 'app/src/main/assets/js/learning_service.js');
    const learningCode = fs.readFileSync(learningPath, 'utf8');
    new Function('window', 'document', learningCode)(window, document);
    learning = window.MountOfMercyLearning;
  });

  describe('Top Bar & Left Settings Panel Reorganization', () => {
    it('places the text-only Home tab button (#learning-mode-toggle-header) in the top header actions and hamburger icon on #prayers-panel-toggle', () => {
      const headerBtn = document.querySelector('.header-actions #learning-mode-toggle-header');
      expect(headerBtn).not.toBeNull();
      expect(headerBtn.textContent.trim()).toBe('Home');
      expect(headerBtn.querySelector('svg')).toBeNull();

      const rightMenuBtn = document.getElementById('prayers-panel-toggle');
      expect(rightMenuBtn).not.toBeNull();
      const menuPath = rightMenuBtn.querySelector('svg path');
      expect(menuPath).not.toBeNull();
      expect(menuPath.getAttribute('d')).toContain('M3 18h18v-2H3v2z');
    });

    it('moves the Toggle Light/Dark Mode button (#theme-toggle) out of the top header and into Pick Theme in #left-sidebar', () => {
      const headerThemeBtn = document.querySelector('.header-actions #theme-toggle');
      expect(headerThemeBtn).toBeNull();

      const sidebarThemeBtn = document.querySelector('#left-sidebar .setting-group #theme-toggle');
      expect(sidebarThemeBtn).not.toBeNull();
      expect(sidebarThemeBtn.parentElement.querySelector('#palette-selector')).not.toBeNull();
    });

    it('moves the Help button (#help-button) out of the top header and under Share Feedback (#feedback-button) in #left-sidebar', () => {
      const headerHelpBtn = document.querySelector('.header-actions #help-button');
      expect(headerHelpBtn).toBeNull();

      const sidebarHelpBtn = document.querySelector('#left-sidebar .feedback-section #help-button');
      const feedbackBtn = document.querySelector('#left-sidebar .feedback-section #feedback-button');
      expect(sidebarHelpBtn).not.toBeNull();
      expect(feedbackBtn).not.toBeNull();
    });
  });

  describe('Sunday School Classes & Age Tiers', () => {
    it('defines St. Kirkos\' Kids (Under 7), St. Arsema\'s Kids (7-9), St. John\'s Kids (10-12), and St. Michael\'s Kids (13+)', () => {
      expect(lexicon).toBeDefined();
      const classes = lexicon.SUNDAY_SCHOOL_CLASSES;
      expect(classes).toHaveLength(4);

      expect(classes[0].id).toBe('st_kirkos');
      expect(classes[0].name).toBe("St. Kirkos' Kids");
      expect(classes[0].ageRange).toContain('Under 7');
      expect(classes[0].boardSize).toBe(3);
      expect(classes[0].allowedTabs).toEqual(['blitz', 'matcher']);

      expect(classes[1].id).toBe('st_arsema');
      expect(classes[1].name).toBe("St. Arsema's Kids");
      expect(classes[1].ageRange).toContain('7–9');
      expect(classes[1].boardSize).toBe(4);
      expect(classes[1].allowedTabs).toEqual(['blitz', 'jeopardy', 'prophecies', 'matcher']);

      expect(classes[2].id).toBe('st_john');
      expect(classes[2].name).toBe("St. John's Kids");
      expect(classes[2].ageRange).toContain('10–12');
      expect(classes[2].boardSize).toBe(5);
      expect(classes[2].allowedTabs).toEqual(['blitz', 'jeopardy', 'prophecies', 'matcher']);

      expect(classes[3].id).toBe('st_michael');
      expect(classes[3].name).toBe("St. Michael's Kids");
      expect(classes[3].ageRange).toContain('13+');
      expect(classes[3].boardSize).toBe(5);
      expect(classes[3].allowedTabs).toEqual(['blitz', 'jeopardy', 'prophecies', 'matcher', 'interlinear']);
    });

    it('excludes any unwanted labels, Morphology in pack title, or speaker/audio buttons', () => {
      const lexiconRaw = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/geez_lexicon.js'), 'utf8');
      const learningRaw = fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/js/learning_service.js'), 'utf8');
      const combined = lexiconRaw + '\n' + learningRaw;

      expect(combined).not.toContain('HDMI Arrival Warm-Up');
      expect(combined).not.toContain('Little Lambs');
      expect(combined).not.toContain('Young Deacons');
      expect(combined).not.toContain('Daily Prayer & Morphology');
      expect(lexicon.MATCHER_PACKS.map(p => p.title)).toContain("Daily Prayer & The Lord's Prayer");
      expect(combined).not.toContain('🔊');
      expect(combined).not.toContain('Hear Pronunciation');
    });
  });

  describe('BibleHub-Style Ge\'ez Interlinear Morphological Analyzer', () => {
    it('resolves curated liturgical words with root, prefix/suffix breakdown, and cognates', () => {
      const besme = lexicon.analyzeGeezWord('በስመ');
      expect(besme.geez).toBe('በስመ');
      expect(besme.meaning).toContain('In the name of');
      expect(besme.breakdown).toContain('በ');

      const abune = lexicon.analyzeGeezWord('አቡነ');
      expect(abune.meaning).toContain('Our Father');
      expect(abune.breakdown).toContain('-ነ');
    });

    it('dynamically decomposes compound Ge\'ez prefixes and suffixes', () => {
      const dynamicWord = lexicon.analyzeGeezWord('ወበሰላምነ');
      expect(dynamicWord).not.toBeNull();
      expect(dynamicWord.breakdown).toContain('ወበ-');
      expect(dynamicWord.breakdown).toContain('ሰላም');
      expect(dynamicWord.breakdown).toContain('-ነ');
    });

    it('resolves loanwords and prefixed loanwords using LOANWORD_MAPPING', () => {
      const kristos = lexicon.analyzeGeezWord('ክርስቶስ');
      expect(kristos).not.toBeNull();
      expect(kristos.pos).toContain('Loanword (Greek)');
      expect(kristos.meaning).toContain('Anointed One');

      const beKristos = lexicon.analyzeGeezWord('በክርስቶስ');
      expect(beKristos).not.toBeNull();
      expect(beKristos.breakdown).toContain('በ-');
      expect(beKristos.breakdown).toContain('ክርስቶስ');
      expect(beKristos.meaning).toContain('in / by / with');

      const leMaryam = lexicon.analyzeGeezWord('ለማርያም');
      expect(leMaryam).not.toBeNull();
      expect(leMaryam.breakdown).toContain('ለ-');
      expect(leMaryam.breakdown).toContain('ማርያም');
    });
  });

  describe('Procedural Classroom Jeopardy & Tailoring to Selected Liturgical Readings', () => {
    it('generates 100-500pt clues dynamically from the app\'s active liturgical readings', () => {
      const dynamicClues = learning.generateSelectedReadingsClues();
      expect(dynamicClues).toHaveLength(5);
      expect(dynamicClues.map(c => c.points)).toEqual([100, 200, 300, 400, 500]);

      const snapshot = app.getActiveLectionaryReadingsSnapshot();
      const gospelRef = snapshot.kidaseLectionaryRefs.gospel;
      const paulineRef = snapshot.kidaseLectionaryRefs.pauline;
      expect(dynamicClues[0].prompt).toContain(gospelRef);
      expect(dynamicClues[1].prompt).toContain(paulineRef);
    });

    it('builds procedural boards according to class tier specifications', () => {
      const state = learning.getState();

      state.selectedClassId = 'st_michael';
      const michaelBoard = learning.buildProceduralJeopardyBoard();
      expect(michaelBoard).toHaveLength(5);
      expect(michaelBoard[0].clues).toHaveLength(5);

      state.selectedClassId = 'st_john';
      const johnBoard = learning.buildProceduralJeopardyBoard();
      expect(johnBoard).toHaveLength(5);
      expect(johnBoard[0].clues).toHaveLength(5);

      state.selectedClassId = 'st_arsema';
      const arsemaBoard = learning.buildProceduralJeopardyBoard();
      expect(arsemaBoard).toHaveLength(4);
      expect(arsemaBoard[0].clues).toHaveLength(4);

      state.selectedClassId = 'st_kirkos';
      const kirkosBoard = learning.buildProceduralJeopardyBoard();
      expect(kirkosBoard).toHaveLength(3);
      expect(kirkosBoard[0].clues).toHaveLength(3);

      state.selectedClassId = 'st_michael';
    });

    it('defaults Ages 13+ Jeopardy to the 5 Traditional EOTC Church Schools and Generate New Board serves fresh non-repeating clues across clicks', () => {
      // Every curated category (including all 5 Church School categories) must have at least 3 clues per point tier (100..500)
      for (const [catId, clues] of Object.entries(lexicon.CURATED_JEOPARDY_CLUES)) {
        for (const pts of [100, 200, 300, 400, 500]) {
          const tierCount = clues.filter(c => c.points === pts).length;
          expect(tierCount, `${catId} @ ${pts}pts`).toBeGreaterThanOrEqual(3);
        }
      }

      learning.openLearnSubView('games', 'jeopardy');
      const learningView = document.getElementById('learning-view');
      const state = learning.getState();
      state.selectedClassId = 'st_michael';
      state.activeTab = 'jeopardy';
      state.userCustomizedCategories = false;
      state.prioritizeSelectedReadings = true;
      learning.buildProceduralJeopardyBoard();
      learning.openLearnSubView('games', 'jeopardy');

      const board1 = learning.getState().jeopardyBoard.map(col => ({
        categoryId: col.categoryId,
        title: col.title,
        ethiopic: col.ethiopic,
        clueIds: col.clues.map(c => c.id)
      }));
      const board1ClueIds = new Set(board1.flatMap(c => c.clueIds));
      const board1CatIds = board1.map(c => c.categoryId);

      // Default 5 columns map 1-to-1 to the 5 Traditional EOTC Church Schools
      expect(board1CatIds).toEqual([
        'school_reading',
        'school_liturgy',
        'school_chant',
        'school_poetry',
        'school_books'
      ]);
      expect(board1.map(c => c.title)).toEqual(['Reading', 'Liturgy', 'Chant', 'Poetry', 'Scriptures / Patristics']);
      expect(board1.map(c => c.ethiopic)).toEqual(['ንባብ ቤት', 'ቅዳሴ ቤት', 'ዜማ ቤት', 'ቅኔ ቤት', 'መጽሐፍ ቤት']);

      const newBoardBtn = learningView.querySelector('#jeopardy-new-board-btn');
      expect(newBoardBtn).not.toBeNull();
      newBoardBtn.click();

      const board2 = learning.getState().jeopardyBoard.map(col => ({
        categoryId: col.categoryId,
        clueIds: col.clues.map(c => c.id)
      }));
      const board2ClueIds = board2.flatMap(c => c.clueIds);
      const board2CatIds = board2.map(c => c.categoryId);

      // Keeps the 5 Traditional EOTC Church Schools structure intact while serving 100% fresh clues
      expect(board2CatIds).toEqual(board1CatIds);
      const overlapCount = board2ClueIds.filter(id => board1ClueIds.has(id)).length;
      expect(overlapCount).toBe(0);

      // Button shows immediate confirmation feedback
      const refreshedBtn = document.querySelector('#jeopardy-new-board-btn');
      expect(refreshedBtn.textContent).toBe('✓ New Board!');
    });
  });

  describe('Refined Standalone Learning Activities UI, Themes, Scoreboard, and Class Scaling', () => {
    it('shows standalone Jeopardy and Trivia views with Back to Home button, compact class dropdown, and NO distracting cross-game tab bar', () => {
      learning.openLearnSubView('games', 'jeopardy');
      const learningView = document.getElementById('learning-view');
      expect(learningView).not.toBeNull();
      expect(learningView.classList.contains('hidden')).toBe(false);

      // Back to Home pill & standalone title present; cross-game tab switcher bar removed
      const backBtn = learningView.querySelector('#learning-back-home-btn');
      expect(backBtn).not.toBeNull();
      expect(backBtn.textContent).toContain('Home');
      expect(learningView.querySelector('.learning-subview-title').textContent).toContain('Jeopardy');
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      expect(learningView.querySelectorAll('.learning-tab-btn')).toHaveLength(0);

      // No "Learning Games" title or mascot/exit/FX clutter
      expect(learningView.querySelector('.learning-title')).toBeNull();
      expect(learningView.querySelector('.learning-brand-badge')).toBeNull();
      expect(learningView.querySelector('#learning-plushy-mascot-btn')).toBeNull();
      expect(learningView.querySelector('#learning-exit-btn')).toBeNull();
      expect(learningView.querySelector('#learning-fx-toggle-btn')).toBeNull();

      // Compact age-range-only class dropdown (no patron saint names)
      const classSelect = learningView.querySelector('#learning-class-select');
      expect(classSelect).not.toBeNull();
      const options = Array.from(classSelect.querySelectorAll('option'));
      expect(options).toHaveLength(4);
      expect(options[0].textContent).toBe('Under 7');
      expect(options[1].textContent).toBe('Ages 7–9');
      expect(options[2].textContent).toBe('Ages 10–12');
      expect(options[3].textContent).toBe('Ages 13+');

      // Vibe dropdown without emojis and with updated names
      const vibeSelect = learningView.querySelector('#learning-vibe-select');
      expect(vibeSelect).not.toBeNull();
      const vibeOptions = Array.from(vibeSelect.querySelectorAll('option')).map(o => o.textContent);
      expect(vibeOptions).toEqual(['Vibe: Heavenly', 'Vibe: App Theme', 'Vibe: Matcha', 'Vibe: Plushy']);

      // Classroom TV Display button hidden unless external display / HDMI is connected
      expect(learningView.querySelector('#learning-tv-toggle-btn')).toBeNull();

      const state = learning.getState();
      expect(state.viewMode).toBe('games');
      expect(state.selectedClassId).toBe('st_michael');
      expect(state.activeTab).toBe('jeopardy');

      // Open standalone Trivia view -> verify button copy updates: "Reveal Clue" and "Next →"
      learning.openLearnSubView('games', 'blitz');
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      expect(learningView.querySelector('.learning-subview-title').textContent).toContain('Trivia');
      const revealBtn = learningView.querySelector('#blitz-reveal-phonetic-btn');
      expect(revealBtn).not.toBeNull();
      expect(revealBtn.textContent).toBe('Reveal Clue');
      const nextBtn = learningView.querySelector('#blitz-next-card-btn');
      expect(nextBtn).not.toBeNull();
      expect(nextBtn.textContent).toBe('Next →');
    });

    it('adapts Jeopardy board size cleanly across Sunday school age tiers without kicking out of the standalone activity', () => {
      learning.openLearnSubView('games', 'jeopardy');
      const learningView = document.getElementById('learning-view');

      // Under 7 (st_kirkos) -> 3x3 board, remains in Jeopardy
      let classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_kirkos';
      classSelect.dispatchEvent(new Event('change'));
      expect(learning.getState().activeTab).toBe('jeopardy');
      expect(learningView.querySelector('.jeopardy-board-grid.cols-3')).not.toBeNull();

      // Ages 7-9 (st_arsema) -> 4x4 board
      classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_arsema';
      classSelect.dispatchEvent(new Event('change'));
      expect(learningView.querySelector('.jeopardy-board-grid.cols-4')).not.toBeNull();

      // Ages 10-12 (st_john) -> 5x5 board
      classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_john';
      classSelect.dispatchEvent(new Event('change'));
      expect(learningView.querySelector('.jeopardy-board-grid.cols-5')).not.toBeNull();

      // Return to Ages 13+ (st_michael) -> 5x5 board
      classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_michael';
      classSelect.dispatchEvent(new Event('change'));
      expect(learningView.querySelector('.jeopardy-board-grid.cols-5')).not.toBeNull();
    });

    it('renders team scoreboard below stage body with default 2 teams and "Your Turn" badge', () => {
      learning.openLearnSubView('games', 'jeopardy');
      const learningView = document.getElementById('learning-view');
      const stageBody = learningView.querySelector('#learning-stage-body');
      const scoreboard = learningView.querySelector('.learning-scoreboard-bar');
      expect(scoreboard).not.toBeNull();

      // Verify scoreboard is placed AFTER #learning-stage-body
      expect(stageBody.nextElementSibling).toBe(scoreboard);

      // Verify "Your Turn" pill text
      const turnBadge = scoreboard.querySelector('.team-turn-badge');
      expect(turnBadge).not.toBeNull();
      expect(turnBadge.textContent).toBe('Your Turn');

      // Default team count is 2
      const teamInputs = Array.from(scoreboard.querySelectorAll('.team-name-input'));
      expect(teamInputs.length).toBe(2);
      expect(teamInputs[0].value).toBe('Team #1');
      expect(teamInputs[1].value).toBe('Team #2');

      const countSelect = scoreboard.querySelector('#scoreboard-team-count');
      expect(countSelect).not.toBeNull();
      expect(countSelect.value).toBe('2');

      // Change team count to 4
      countSelect.value = '4';
      countSelect.dispatchEvent(new Event('change'));
      const updatedInputs = Array.from(document.querySelectorAll('.learning-scoreboard-bar .team-name-input'));
      expect(updatedInputs.length).toBe(4);
    });

    it('places Vocabulary Pack controls below matching cards and removes Moves counter in standalone Matchy', () => {
      learning.openLearnSubView('games', 'matcher');
      const learningView = document.getElementById('learning-view');
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      expect(learningView.querySelector('.learning-subview-title').textContent).toContain('Matchy');

      const boardCols = learningView.querySelector('.matcher-board-columns');
      const bottomControls = learningView.querySelector('.matcher-bottom-controls');
      expect(boardCols).not.toBeNull();
      expect(bottomControls).not.toBeNull();
      expect(boardCols.nextElementSibling).toBe(bottomControls);
      expect(learningView.textContent).not.toContain('Moves:');
    });

    it('renders Ge\'ez Reader directly via its dedicated sub-view in BibleHub inline order (phonetic top, Ge\'ez second) with Note at bottom', () => {
      learning.openLearnSubView('geez');
      const learningView = document.getElementById('learning-view');
      expect(learning.getState().viewMode).toBe('geez');
      expect(learningView.querySelector('#learning-back-home-btn')).not.toBeNull();

      // Drawer should initially not be in DOM
      expect(document.getElementById('interlinear-inspector-card')).toBeNull();

      // Verify word stack order: phonetic first, Ge'ez second, English third
      const wordBtn = learningView.querySelector('[data-interlinear-word]');
      expect(wordBtn).not.toBeNull();
      const childrenClasses = Array.from(wordBtn.children).map(el => el.className);
      expect(childrenClasses[0]).toContain('iw-phonetic');
      expect(childrenClasses[1]).toContain('iw-geez');
      expect(childrenClasses[2]).toContain('iw-english');

      // Verify Note banner is at the bottom of .interlinear-workspace
      const workspace = learningView.querySelector('.interlinear-workspace');
      expect(workspace.lastElementChild.classList.contains('interlinear-pedagogical-banner')).toBe(true);

      // Click the first word stack
      wordBtn.click();

      // Drawer should now be visible
      const inspectorCard = document.getElementById('interlinear-inspector-card');
      expect(inspectorCard).not.toBeNull();
      const closeBtn = document.getElementById('inspector-close-btn');
      expect(closeBtn).not.toBeNull();

      // Click close button
      closeBtn.click();
      expect(document.getElementById('interlinear-inspector-card')).toBeNull();
    });

    it('supports configurable Game Mode vibes and celebratory answer animations', () => {
      learning.openLearnSubView('games', 'jeopardy');
      const learningView = document.getElementById('learning-view');
      const vibeSelect = learningView.querySelector('#learning-vibe-select');
      expect(vibeSelect).not.toBeNull();
      vibeSelect.value = 'st_john_meadow';
      vibeSelect.dispatchEvent(new Event('change'));
      expect(learningView.getAttribute('data-game-theme')).toBe('st_john_meadow');

      learning.openLearnSubView('games', 'blitz');
      expect(learningView.querySelector('.blitz-pack-tag')).toBeNull();
      expect(learningView.querySelector('.jeopardy-board-info')).toBeNull();
    });

    it('renders mobile-safe Jeopardy clue modal with top-bar close button, backdrop dismiss, and responsive CSS rules', () => {
      learning.openLearnSubView('games', 'jeopardy');
      const learningView = document.getElementById('learning-view');

      // Switch to Ages 13+ (st_michael -> 5 columns)
      const classSelect = learningView.querySelector('#learning-class-select');
      expect(classSelect).not.toBeNull();
      classSelect.value = 'st_michael';
      classSelect.dispatchEvent(new Event('change'));

      const boardGrid = learningView.querySelector('.jeopardy-board-grid.cols-5');
      expect(boardGrid).not.toBeNull();

      // Open a clue modal
      const firstCell = learningView.querySelector('[data-jeopardy-col="0"][data-jeopardy-row="0"]');
      expect(firstCell).not.toBeNull();
      firstCell.click();

      let modal = learningView.querySelector('#jeopardy-clue-modal');
      expect(modal).not.toBeNull();

      // Verify top-bar close button exists
      const closeXBtn = modal.querySelector('#j-clue-close-x-btn');
      expect(closeXBtn).not.toBeNull();

      // Expand 4 multiple-choice options and select an option
      const showOptsBtn = modal.querySelector('#j-clue-show-options-btn');
      expect(showOptsBtn).not.toBeNull();
      showOptsBtn.click();

      modal = learningView.querySelector('#jeopardy-clue-modal');
      const optBtns = modal.querySelectorAll('[data-jeopardy-opt]');
      expect(optBtns.length).toBe(4);
      optBtns[0].click();

      // Verify both top bar and Close (No Points) button are present after answer reveal
      modal = learningView.querySelector('#jeopardy-clue-modal');
      expect(modal.querySelector('.j-clue-top-bar')).not.toBeNull();
      expect(modal.querySelector('.j-clue-answer-box')).not.toBeNull();
      const noAwardBtn = modal.querySelector('#j-clue-no-award-btn');
      expect(noAwardBtn).not.toBeNull();
      expect(noAwardBtn.textContent).toContain('Close (No Points)');

      // Verify clicking Close (No Points) dismisses the modal
      noAwardBtn.click();
      expect(learningView.querySelector('#jeopardy-clue-modal')).toBeNull();

      // Verify CSS contains minmax(0, 1fr) for 5-column mobile board and viewport-bounded modal card
      const cssContent = fs.readFileSync(path.resolve(__dirname, '../app/src/main/assets/css/style.css'), 'utf8');
      expect(cssContent).toContain('repeat(5, minmax(0, 1fr))');
      expect(cssContent).toContain('max-height: calc(100dvh - 1.5rem)');
      expect(cssContent).toContain('@media (max-width: 600px)');
    });

    it('keeps service worker and Bible loader memory-safe on iOS Safari startup', () => {
      const swAssets = fs.readFileSync(path.resolve(__dirname, '../app/src/main/assets/service-worker.js'), 'utf8');
      const swPublic = fs.readFileSync(path.resolve(__dirname, '../public/service-worker.js'), 'utf8');
      expect(swAssets).toBe(swPublic);
      // Service worker install pre-cache must not eagerly download multi-MB full Bibles
      expect(swAssets).not.toContain('KJV_King_James_English_Bible.json');
      expect(swAssets).not.toContain('አም54_Haile_Selassie_Amharic_Bible_1962AD_1954EC.json');
      expect(swAssets).not.toContain('RGV_Reina_Valera_Gomez_Bible_2010AD.json');

      const scriptAssets = fs.readFileSync(path.resolve(__dirname, '../app/src/main/assets/js/script.js'), 'utf8');
      const scriptPublic = fs.readFileSync(path.resolve(__dirname, '../public/js/script.js'), 'utf8');
      expect(scriptAssets).toBe(scriptPublic);
      // Must not force window.location.reload() on serviceWorker controllerchange during startup
      expect(scriptAssets).not.toContain("navigator.serviceWorker.addEventListener('controllerchange'");
    });

    it('routes /learn directly to the Learn tab with Jeopardy opened immediately', () => {
      expect(learning.isLearnUrlRoute({ pathname: '/learn', hash: '', search: '' })).toBe(true);
      expect(learning.isLearnUrlRoute({ pathname: '/learn/', hash: '', search: '' })).toBe(true);
      expect(learning.isLearnUrlRoute({ pathname: '/', hash: '#learn', search: '' })).toBe(true);
      expect(learning.isLearnUrlRoute({ pathname: '/', hash: '', search: '?tab=learn' })).toBe(true);
      expect(learning.isLearnUrlRoute({ pathname: '/', hash: '', search: '' })).toBe(false);

      // Even if a user previously saved a non-Jeopardy tab or Under-7 class, /learn opens Jeopardy immediately
      learning.toggleLearningMode(false);
      localStorage.setItem('mom_learning_settings_v1', JSON.stringify({
        selectedClassId: 'st_kirkos',
        activeTab: 'matcher'
      }));

      learning.openLearnFromUrlRoute();

      const state = learning.getState();
      expect(learning.isLearningMode).toBe(true);
      expect(state.activeTab).toBe('jeopardy');
      expect(state.selectedClassId).toBe('st_michael');

      const learningView = document.getElementById('learning-view');
      expect(learningView.classList.contains('hidden')).toBe(false);
      expect(learningView.querySelector('.jeopardy-board-grid')).not.toBeNull();

      const learnHeaderBtn = document.querySelector('[data-nav-tab="learn"]');
      expect(learnHeaderBtn.classList.contains('active')).toBe(true);

      // Verify dynamic URL state includes lm (Learning Mode) and lt (active sub-tab)
      const urlState = app.buildUrlStateObject();
      expect(urlState.lm).toBe(true);
      expect(urlState.lt).toBe('jeopardy');

      // Exiting learning mode sets lm to false in URL state
      learning.toggleLearningMode(false);
      expect(app.buildUrlStateObject().lm).toBe(false);
    });

    it('keeps liturgy prayers and Hareg ornaments hidden below Learn view across applyTheme() and sidebar toggles', () => {
      learning.toggleLearningMode(true);
      const prayerDisplay = document.getElementById('prayer-display');
      expect(document.body.classList.contains('learning-mode-active')).toBe(true);
      expect(prayerDisplay.classList.contains('hidden')).toBe(true);

      // Calling applyTheme() or collapsing sidebars while on Learn tab must NOT wipe learning-mode-active or reveal prayers
      app.applyTheme();
      expect(document.body.classList.contains('learning-mode-active')).toBe(true);
      expect(prayerDisplay.classList.contains('hidden')).toBe(true);

      app.collapseSidebar();
      expect(document.body.classList.contains('learning-mode-active')).toBe(true);
      expect(prayerDisplay.classList.contains('hidden')).toBe(true);

      // Background preset toast must NOT appear over Home Hub / Games / Ge'ez overlays
      app.showPresetToast('Preset for Prayer: Daily Prayer', 5000);
      const toastEl = document.getElementById('preset-toast-popup');
      expect(toastEl ? toastEl.classList.contains('show') : false).toBe(false);

      // Verify exiting Learn Mode cleanly restores prayer display visibility
      learning.toggleLearningMode(false);
      expect(document.body.classList.contains('learning-mode-active')).toBe(false);
      expect(prayerDisplay.classList.contains('hidden')).toBe(false);
    });
  });

  describe('Home Hub Launchpad, Prayer Presets, Readings & Heavenly Liturgy Guide', () => {
    it('opens to the borderless 3-section Home Hub (Pray 6, Read 5, Learn 5 Traditional Schools / 10 tiles) with verified assets & info button', () => {
      learning.openHomeHub();
      const learningView = document.getElementById('learning-view');
      expect(learning.isLearningMode).toBe(true);
      expect(learning.getState().viewMode).toBe('home');
      expect(learningView.getAttribute('data-view-mode')).toBe('home');
      expect(learningView.getAttribute('data-game-theme')).toBe('default');

      const praySection = learningView.querySelector('#home-hub-pray-section');
      const readingsSection = learningView.querySelector('#home-hub-readings-section');
      const learnSection = learningView.querySelector('#home-hub-learn-section');
      expect(praySection).not.toBeNull();
      expect(readingsSection).not.toBeNull();
      expect(learnSection).not.toBeNull();

      // Prayers section displays Prayers | ጸሎታት and Readings section displays Readings | ምንባባት
      expect(praySection.querySelector('.home-hub-section-title').textContent.trim()).toBe('Prayers');
      expect(praySection.querySelector('.home-hub-section-ethiopic').textContent.trim()).toBe('ጸሎታት');
      expect(readingsSection.querySelector('.home-hub-section-title').textContent.trim()).toBe('Readings');
      expect(readingsSection.querySelector('.home-hub-section-ethiopic').textContent.trim()).toBe('ምንባባት');

      // Pray section uses a 2-row horizontal shelf ranked top-left -> top-right -> bottom-left -> bottom-right -> top-row overflow
      const prayRows = Array.from(praySection.querySelectorAll('.home-hub-shelf-two-row-grid .home-hub-shelf-row'));
      expect(prayRows).toHaveLength(2);
      expect(Array.from(prayRows[0].querySelectorAll('[data-hub-tile]')).map(el => el.getAttribute('data-hub-tile'))).toEqual([
        'current_liturgy',
        'daily_prayer',
        'praise_of_mary',
        'customize'
      ]);
      expect(Array.from(prayRows[1].querySelectorAll('[data-hub-tile]')).map(el => el.getAttribute('data-hub-tile'))).toEqual([
        'yaredawi_psalter',
        'prayer_night',
        'servants'
      ]);

      const prayTiles = Array.from(praySection.querySelectorAll('[data-hub-tile]'));
      expect(prayTiles.map(el => el.querySelector('.home-hub-tile-title').textContent)).toEqual([
        'Liturgy',
        'Daily',
        'Theotokia',
        'Customize',
        'Psalms',
        'Prayer Night',
        'Servants'
      ]);
      // All Home Hub tiles render cleanly without subtitles (details appear after clicking)
      expect(learningView.querySelectorAll('.home-hub-tile-subtitle')).toHaveLength(0);

      // Readings section uses a 1-row horizontal shelf; Miracles renamed from Miracles of Mary with BETA stamp
      expect(readingsSection.querySelector('.home-hub-shelf-scroller--one-row')).not.toBeNull();
      const readingsTiles = Array.from(readingsSection.querySelectorAll('[data-hub-tile]'));
      expect(readingsTiles.map(el => el.getAttribute('data-hub-tile'))).toEqual([
        'liturgy_readings',
        'vespers_readings',
        'daily_scriptures',
        'night_hours',
        'miracles_of_mary'
      ]);
      expect(readingsTiles.map(el => el.querySelector('.home-hub-tile-title').textContent)).toEqual([
        'Liturgy',
        'Vespers',
        'Daily Bible',
        'Night Hours',
        'Miracles'
      ]);

      // Learn section organized into the 5 Traditional EOTC Church Schools in flipped high-to-low order, each 1-row scrollable
      const schoolSubsections = Array.from(learnSection.querySelectorAll('.home-hub-subsection'));
      expect(schoolSubsections.map(el => el.querySelector('.home-hub-subsection-title').textContent.trim())).toEqual([
        'Scriptures / Patristics',
        'Poetry',
        'Chant',
        'Liturgy',
        'Reading'
      ]);
      expect(schoolSubsections.map(el => el.querySelector('.home-hub-subsection-ethiopic').textContent.trim())).toEqual([
        'መጽሐፍ ቤት',
        'ቅኔ ቤት',
        'ዜማ ቤት',
        'ቅዳሴ ቤት',
        'ንባብ ቤት'
      ]);
      schoolSubsections.forEach(subEl => {
        expect(subEl.querySelector('.home-hub-shelf-scroller--one-row')).not.toBeNull();
      });

      // Verify exact tiles per school subsection (including Qine tile in Poetry)
      const tileIdsInSub = (idx) => Array.from(schoolSubsections[idx].querySelectorAll('[data-hub-tile]')).map(el => el.getAttribute('data-hub-tile'));
      expect(tileIdsInSub(0)).toEqual(['jeopardy', 'prophecy']);
      expect(tileIdsInSub(1)).toEqual(['grammar', 'qine']);
      expect(tileIdsInSub(2)).toEqual(['notations']);
      expect(tileIdsInSub(3)).toEqual(['basics', 'map', 'etiquette', 'matchy']);
      expect(tileIdsInSub(4)).toEqual(['alphabet', 'trivia']);
      expect(learnSection.querySelector('[data-hub-tile="games"]')).toBeNull();

      // BETA stamp removed from Learn header and placed ONLY on Alphabet, Notations, and Miracles
      expect(praySection.querySelector('.home-hub-section-beta-pill')).toBeNull();
      expect(readingsSection.querySelector('.home-hub-section-beta-pill')).toBeNull();
      expect(learnSection.querySelector('.home-hub-section-beta-pill')).toBeNull();
      const betaStampedTiles = Array.from(learningView.querySelectorAll('[data-hub-tile]'))
        .filter(btn => btn.querySelector('.home-hub-tile-stamp--beta'))
        .map(btn => btn.getAttribute('data-hub-tile'));
      expect(betaStampedTiles).toEqual(['miracles_of_mary', 'notations', 'alphabet']);

      // Cute "Game" stamp placed ONLY on the 4 game tiles
      const gameStampedTiles = Array.from(learningView.querySelectorAll('[data-hub-tile]'))
        .filter(btn => btn.querySelector('.home-hub-tile-stamp--game'))
        .map(btn => btn.getAttribute('data-hub-tile'));
      expect(gameStampedTiles).toEqual(['jeopardy', 'prophecy', 'matchy', 'trivia']);

      // Homepage section headers do NOT display (?) question mark icons (keeps headers clean and unambiguous)
      expect(praySection.querySelector('#pray-section-info-btn')).toBeNull();
      expect(readingsSection.querySelector('#read-section-info-btn')).toBeNull();
      expect(learnSection.querySelector('#learn-schools-info-btn')).toBeNull();
      expect(learningView.querySelectorAll('.home-hub-section-info-btn').length).toBe(0);

      // Underlying section/schools info modal APIs remain intact if invoked programmatically
      learning.openHomeSectionInfoModal('pray');
      let briefModal = document.getElementById('home-section-info-modal');
      expect(briefModal).not.toBeNull();
      expect(briefModal.style.display).toBe('flex');
      expect(briefModal.textContent).toContain('Prayers');
      expect(briefModal.textContent).toContain('ጸሎታት');
      expect(briefModal.textContent).toContain('Servants');
      briefModal.querySelector('#done-home-section-info-modal').click();
      expect(briefModal.style.display).toBe('none');

      learning.openHomeSectionInfoModal('read');
      expect(briefModal.style.display).toBe('flex');
      expect(briefModal.textContent).toContain('Readings');
      expect(briefModal.textContent).toContain('ምንባባት');
      briefModal.querySelector('#done-home-section-info-modal').click();
      expect(briefModal.style.display).toBe('none');

      learning.openChurchSchoolsInfoModal();
      const schoolsModal = document.getElementById('eotc-schools-info-modal');
      expect(schoolsModal).not.toBeNull();
      expect(schoolsModal.style.display).toBe('flex');
      expect(schoolsModal.textContent).toContain('Nebab Bet');
      expect(schoolsModal.textContent).toContain('Metsehaf Bet');
      expect(schoolsModal.textContent).toContain('Haile Gebriel Dagne');
      learning.closeChurchSchoolsInfoModal();
      expect(schoolsModal.style.display).toBe('none');

      // Every tile icon path in HOME_HUB_SECTIONS uses fast optimized img/tiles/* thumbnails, exists byte-identically on disk, has width/height, and is pre-cached in service-worker.js
      const swContent = fs.readFileSync(path.resolve(process.cwd(), 'public/service-worker.js'), 'utf8');
      for (const sec of learning.HOME_HUB_SECTIONS) {
        for (const tile of sec.tiles) {
          expect(tile.iconSrc).toMatch(/^img\/tiles\//);
          const cleanIconPath = tile.iconSrc.split('?')[0];
          const pubFile = path.resolve(process.cwd(), 'public', cleanIconPath);
          const andFile = path.resolve(process.cwd(), 'app/src/main/assets', cleanIconPath);
          expect(fs.existsSync(pubFile)).toBe(true);
          expect(fs.existsSync(andFile)).toBe(true);
          expect(fs.readFileSync(pubFile).equals(fs.readFileSync(andFile))).toBe(true);
          expect(swContent).toContain(`./${cleanIconPath}`);
          const imgEl = learningView.querySelector(`[data-hub-tile="${tile.id}"] img`);
          expect(imgEl).not.toBeNull();
          expect(Number(imgEl.getAttribute('width'))).toBeGreaterThan(0);
          expect(Number(imgEl.getAttribute('height'))).toBeGreaterThan(0);
        }
      }

      // Verify all 20 painted manuscript icons keep uniform #b22713 border and transparent background (no red-dot collapse while loading)
      const expectedFramedIcons = [
        ['yaredawi_psalter', 'img/tiles/king-david.jpg?v=2'],
        ['current_liturgy', 'img/tiles/mystery-of-communion.jpg'],
        ['prayer_night', 'img/tiles/st-michael.jpg'],
        ['servants', 'img/tiles/servants.jpg?v=3'],
        ['customize', 'img/tiles/good-shepherd.jpg'],
        ['liturgy_readings', 'img/tiles/jesus-the-teacher.jpg'],
        ['vespers_readings', 'img/tiles/vespers-readings.jpg?v=3'],
        ['daily_scriptures', 'img/tiles/daily-bible.jpg'],
        ['night_hours', 'img/tiles/night-hours.jpg?v=2'],
        ['miracles_of_mary', 'img/tiles/miracles.jpg'],
        ['jeopardy', 'img/tiles/jeopardy.jpg'],
        ['prophecy', 'img/tiles/prophecy.jpg'],
        ['grammar', 'img/tiles/grammar.jpg'],
        ['qine', 'img/tiles/qine.jpg'],
        ['notations', 'img/tiles/notations.jpg'],
        ['basics', 'img/tiles/basics.jpg'],
        ['map', 'img/tiles/map.jpg?v=2'],
        ['etiquette', 'img/tiles/etiquette.jpg?v=2'],
        ['matchy', 'img/tiles/matchy.jpg'],
        ['alphabet', 'img/tiles/alphabet.jpg']
      ];
      expect(learningView.querySelector('[data-hub-tile="daily_prayer"] img').getAttribute('src')).toBe('img/tiles/silus-kidus.webp');
      expect(learningView.querySelector('[data-hub-tile="praise_of_mary"] img').getAttribute('src')).toBe('img/tiles/theotokia.webp');
      expect(learningView.querySelector('[data-hub-tile="trivia"] img').getAttribute('src')).toBe('img/tiles/oakland-church.webp');
      for (const [tileId, expectedSrc] of expectedFramedIcons) {
        const imgEl = learningView.querySelector(`[data-hub-tile="${tileId}"] img`);
        expect(imgEl.getAttribute('src')).toBe(expectedSrc);
        expect(imgEl.classList.contains('home-hub-tile-img--icon-framed')).toBe(true);
      }

      // Hovering any tile renders the floating tooltip portal directly on document.body (never clipped by horizontal shelves or section headers)
      const qineBtn = learningView.querySelector('[data-hub-tile="qine"]');
      qineBtn.dispatchEvent(new Event('mouseenter'));
      const floatingTip = document.getElementById('home-hub-floating-tooltip');
      expect(floatingTip).not.toBeNull();
      expect(floatingTip.parentElement).toBe(document.body);
      expect(floatingTip.classList.contains('is-visible')).toBe(true);
      expect(floatingTip.textContent).toContain('Wax & Gold');
      qineBtn.dispatchEvent(new Event('mouseleave'));
      expect(floatingTip.classList.contains('is-visible')).toBe(false);

      // Verify borderless icon-first tile CSS styling, centered Learn subsection titles, inline nowrap badge row, portal tooltip CSS, enlarged Slides footer actions, and larger mobile calendar font
      const cssContent = fs.readFileSync(path.resolve(process.cwd(), 'public/css/style.css'), 'utf8');
      expect(cssContent).toContain('.home-hub-tile {\n');
      expect(cssContent).toContain('border: none;\n    background: transparent;');
      expect(cssContent).toContain('.home-hub-tile-img--icon-framed {\n');
      expect(cssContent).toContain('border: 3.5px solid #b22713;');
      expect(cssContent).toContain('background-color: transparent;');
      expect(cssContent).toContain('.home-hub-floating-tooltip {\n');
      expect(cssContent).toContain('z-index: 99999;');
      expect(cssContent).toMatch(/\.home-hub-tile-title-row\s*\{[^}]*flex-wrap:\s*nowrap;/);
      expect(cssContent).toMatch(/\.home-hub-subsection-header\s*\{[^}]*justify-content:\s*center;/);
      expect(cssContent).toMatch(/\.home-hub-tile-title\s*\{[^}]*font-size:\s*1\.15rem;/);
      expect(cssContent).toMatch(/\.home-hub-tile-title-row \.home-hub-tile-title\s*\{[^}]*font-size:\s*1\.02rem;/);
      expect(cssContent).toMatch(/body\.presentation-mode-slides \.prayer-actions\s*\{[^}]*gap:\s*0\.55rem;/);
      expect(cssContent).toMatch(/\.liturgical-calendar-bar\s*\{[^}]*font-size:\s*0\.75rem;/);
      // Homepage section info button CSS is removed, and all 4 narrow-screen mobile header lines are centered with clean top breathing room
      expect(cssContent).not.toContain('.home-hub-section-info-btn');
      expect(cssContent).toMatch(/\.header-title-block\s*\{[^}]*align-items:\s*center;[^}]*text-align:\s*center;/);
      expect(cssContent).toContain('.liturgical-calendar-bar::before');
      expect(cssContent).toContain('.liturgical-calendar-bar::after');
      expect(cssContent).toContain('.cal-date-prefix');
      expect(cssContent).toContain('.cal-feast-prefix');
      expect(cssContent).toContain('.cal-season-swap > .cal-season-label--primary');
      expect(cssContent).toContain('.cal-season-swap > .cal-season-label--alt');
      expect(cssContent).toContain('var(--header-total-height');
      expect(cssContent).toContain('@keyframes homeHubTitlePrimaryFade');
      expect(cssContent).toContain('@keyframes homeHubTitleAltFade');

      // Learn section starts collapsed by default with a clear Expand/Hide pill toggle button
      expect(learnSection.classList.contains('home-hub-section--collapsible')).toBe(true);
      expect(learnSection.classList.contains('is-collapsed')).toBe(true);
      const learnToggleBtn = learnSection.querySelector('#home-hub-learn-toggle-btn');
      const learnBody = learnSection.querySelector('#home-hub-learn-body');
      expect(learnToggleBtn).not.toBeNull();
      expect(learnToggleBtn.getAttribute('aria-expanded')).toBe('false');
      expect(learnToggleBtn.textContent).toContain('Expand');
      expect(learnBody?.getAttribute('aria-hidden')).toBe('true');

      // Clicking Expand expands Learn; clicking again collapses it
      learnToggleBtn.click();
      expect(learnSection.classList.contains('is-collapsed')).toBe(false);
      expect(learnToggleBtn.getAttribute('aria-expanded')).toBe('true');
      expect(learnToggleBtn.textContent).toContain('Hide');
      expect(learnBody?.hasAttribute('aria-hidden')).toBe(false);
      learnToggleBtn.click();
      expect(learnSection.classList.contains('is-collapsed')).toBe(true);
      expect(learnToggleBtn.getAttribute('aria-expanded')).toBe('false');

      // Verify exact phonetic Ge'ez auto-toggling altTitle configuration on Prayers & Readings tiles (and none on others)
      const altTitlesByTileId = {};
      learningView.querySelectorAll('[data-hub-tile]').forEach(btn => {
        const id = btn.getAttribute('data-hub-tile');
        const altEl = btn.querySelector('.home-hub-tile-title-alt');
        if (altEl) altTitlesByTileId[id] = altEl.textContent.trim();
      });
      expect(altTitlesByTileId).toEqual({
        current_liturgy: 'Ḳidasé',
        daily_prayer: 'Zezewetr',
        praise_of_mary: 'Widasé Maryam',
        yaredawi_psalter: 'Mezmure Dawit',
        prayer_night: 'Tselote Serk',
        liturgy_readings: 'ZeḲidasé',
        vespers_readings: 'ZeSerk',
        night_hours: 'ZeSe’atat',
        miracles_of_mary: 'ZeTe’amirat'
      });

      // Prayer Night modal title displays "Prayer Night • ጸሎተ ሠርክ" (not ጸሎተ ሌሊት)
      const prayerNightTile = praySection.querySelector('[data-hub-tile="prayer_night"]');
      prayerNightTile.click();
      const pnTitle = document.getElementById('home-psalm-picker-title');
      expect(pnTitle?.textContent).toContain('Prayer Night');
      expect(pnTitle?.textContent).toContain('ጸሎተ ሠርክ');
      expect(pnTitle?.textContent).not.toContain('ጸሎተ ሌሊት');
      document.getElementById('home-psalm-picker-close')?.click();

      // Evening wording used instead of Sunset in Home preset metadata (after 5 PM)
      const eveningFri = new Date(2026, 11, 11, 18, 30, 0);
      expect(app.getHomePresetMetadata(eveningFri).daily_scriptures.subtitle).toContain('Evening');
      expect(app.getHomePresetMetadata(eveningFri).daily_scriptures.subtitle).not.toContain('Sunset');

      // /home URL routing detection & URL state lt='home'
      expect(learning.isHomeUrlRoute({ pathname: '/home', hash: '', search: '' })).toBe(true);
      expect(learning.isHomeUrlRoute({ pathname: '/', hash: '#home', search: '' })).toBe(true);
      expect(learning.isHomeUrlRoute({ pathname: '/', hash: '', search: '?tab=home' })).toBe(true);
      expect(learning.isHomeUrlRoute({ pathname: '/learn', hash: '', search: '' })).toBe(false);
      expect(app.buildUrlStateObject().lt).toBe('home');
    });

    it('uses active effective date for Liturgy & Read metadata without changing the header date and maps all 7 Yaredawi days', () => {
      // Friday Dec 11, 2026 -> Liturgy shows Fri, Dec 11 (NOT jumping ahead to Sunday)
      const friday = new Date(2026, 11, 11, 10, 30, 0);
      const friMeta = app.getHomePresetMetadata(friday);
      expect(friMeta.current_liturgy.title).toBe('Liturgy');
      expect(friMeta.current_liturgy.subtitle).toContain('Fri, Dec 11');
      expect(friMeta.liturgy_readings.title).toBe('Liturgy');
      expect(friMeta.liturgy_readings.subtitle).toContain('Official Lectionary');
      expect(friMeta.vespers_readings.title).toBe('Vespers');
      expect(friMeta.vespers_readings.subtitle).toContain('Evening Lectionary');
      expect(friMeta.miracles_of_mary.title).toBe('Miracles');
      expect(friMeta.daily_scriptures.title).toBe('Daily Bible');
      expect(friMeta.daily_scriptures.subtitle).toContain('Morning');
      expect(friMeta.night_hours.title).toBe('Night Hours');
      expect(friMeta.night_hours.subtitle).toContain("Se'atat");
      expect(friMeta.yaredawi_psalter.subtitle).toContain('Friday');
      expect(friMeta.yaredawi_psalter.subtitle).toContain('Psalms 111–130');

      // Verify all 7 days of Yaredawi Psalter schedule
      const expectedByDow = [
        { day: 'Sunday', psLen: 0, propLen: 15 },
        { day: 'Monday', psLen: 30, propLen: 0, first: 1, last: 30 },
        { day: 'Tuesday', psLen: 30, propLen: 0, first: 31, last: 60 },
        { day: 'Wednesday', psLen: 20, propLen: 0, first: 61, last: 80 },
        { day: 'Thursday', psLen: 30, propLen: 0, first: 81, last: 110 },
        { day: 'Friday', psLen: 20, propLen: 0, first: 111, last: 130 },
        { day: 'Saturday', psLen: 20, propLen: 1, first: 131, last: 150 }
      ];
      for (let dow = 0; dow < 7; dow++) {
        const d = new Date(2026, 11, 13 + dow, 9, 0, 0);
        const sched = app.getYaredawiPsalterScheduleForDate(d);
        expect(sched.dayName).toBe(expectedByDow[dow].day);
        expect(sched.psalms.length).toBe(expectedByDow[dow].psLen);
        expect(sched.prophetSongs.length).toBe(expectedByDow[dow].propLen);
        if (expectedByDow[dow].first) {
          expect(sched.psalms[0]).toBe(expectedByDow[dow].first);
          expect(sched.psalms[sched.psalms.length - 1]).toBe(expectedByDow[dow].last);
        }
      }
    });

    it('launches Pray, Read (Liturgy with Matins + collapsed + date/set banner + clean footers, Vespers, Daily Bible, Night Hours, Miracles of Mary), and Customize flows cleanly', async () => {
      const mondayDate = new Date(2026, 11, 14, 9, 0, 0); // Monday, Dec 14, 2026
      app.setCustomDateTimeOverride(mondayDate, { render: false });

      // 1. Daily
      learning.openHomeHub();
      expect(app.applyHomePreset('daily_prayer')).toBe(true);
      let snap = app.getActiveLectionaryReadingsSnapshot();
      expect(learning.isLearningMode).toBe(false);
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(true);
      expect(snap.selectedWidaseMaryamDay).toBe('None');
      expect(snap.collapsedSections['Daily Prayer | ዘዘወትር ጸሎት']).toBe(false);

      // 2. Liturgy (preserves current effective date — does NOT jump to Sunday!)
      learning.openHomeHub();
      expect(app.applyHomePreset('current_liturgy')).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('liturgy');
      expect(snap.isKidaseModeActive).toBe(true);
      expect(snap.showLiturgyReadingsOnly).toBe(false);
      expect(new Date(snap.customDateTimeOverride).getDay()).toBe(1); // Still Monday!
      expect(snap.collapsedSections['Before Liturgy | ዘቅድመ ቅዳሴ']).toBe(true);
      expect(snap.collapsedSections['<i>Ḳidasé</i> — Liturgy | ቅዳሴ']).toBe(false);

      // 3. Theotokia
      learning.openHomeHub();
      expect(app.applyHomePreset('praise_of_mary')).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(false);
      expect(snap.selectedWidaseMaryamDay).toBe('Monday');
      expect(snap.showYewediswaMelaekt).toBe(true);
      expect(snap.collapsedSections['<i>Theotokia</i> — The Praises of the Mother of God']).toBe(false);

      // 4. Psalms tile -> opens Psalm Picker modal -> custom Psalms launch
      learning.openHomeHub();
      const learningView = document.getElementById('learning-view');
      learningView.querySelector('[data-hub-tile="yaredawi_psalter"]').click();
      let pickerModal = document.getElementById('home-psalm-picker-modal');
      expect(pickerModal).not.toBeNull();
      expect(pickerModal.style.display).toBe('flex');
      pickerModal.querySelector('#home-psalm-custom-input').value = '50, 90, 112';
      pickerModal.querySelector('#home-psalm-start-btn').click();
      expect(pickerModal.style.display).toBe('none');
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(false);
      expect(snap.selectedPsalms).toEqual([50, 90, 112]);

      // 5. Prayer Night tile -> opens Psalm Picker with Oakland DMKM banner -> launches Daily + Sat Theotokia + Angels + chosen Psalms
      learning.openHomeHub();
      learningView.querySelector('[data-hub-tile="prayer_night"]').click();
      pickerModal = document.getElementById('home-psalm-picker-modal');
      expect(pickerModal.style.display).toBe('flex');
      expect(pickerModal.textContent).toContain('Oakland DMKM Prayer Night');
      pickerModal.querySelector('#home-psalm-custom-input').value = '118, 135';
      pickerModal.querySelector('#home-psalm-start-btn').click();
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(true);
      expect(snap.selectedWidaseMaryamDay).toBe('Saturday');
      expect(snap.showYewediswaMelaekt).toBe(true);
      expect(snap.selectedPsalms).toEqual([118, 135]);

      // 6. Customize tile -> opens Customize Prayer & Languages modal -> updates languages + selected prayers
      learning.openHomeHub();
      learningView.querySelector('[data-hub-tile="customize"]').click();
      const customModal = document.getElementById('home-customize-modal');
      expect(customModal).not.toBeNull();
      expect(customModal.style.display).toBe('flex');
      customModal.querySelector('#hc-daily-bible').checked = true;
      customModal.querySelector('#hc-night-hours').checked = true;
      customModal.querySelector('#home-customize-start-btn').click();
      expect(customModal.style.display).toBe('none');
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(true);
      expect(snap.showDailyLectionary).toBe(true);
      expect(snap.showSeatatReadings).toBe(true);

      // 7. Read -> Liturgy (Matins + Liturgy Readings Only, ALL collapsed by default, banner date picker, clean card footers)
      learning.openHomeHub();
      expect(app.applyHomePreset('liturgy_readings')).toBe(true);
      app._renderPrayersSync();
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('liturgy');
      expect(snap.showLiturgyReadingsOnly).toBe(true);
      const readingsBanner = document.getElementById('liturgy-readings-only-banner');
      expect(readingsBanner).not.toBeNull();
      expect(readingsBanner.textContent).toContain('Divine Liturgy Readings');
      expect(readingsBanner.querySelector('.inline-liturgical-date-pill')).not.toBeNull();
      expect(readingsBanner.querySelector('#open-full-liturgy-from-readings-btn')).not.toBeNull();

      const sectionEls = Array.from(document.querySelectorAll('#prayer-display .section-title'));
      const renderedHeadings = sectionEls.map(el => el.textContent);
      expect(renderedHeadings.some(h => h.includes('Matins Psalm (Misbak)'))).toBe(true);
      expect(renderedHeadings.some(h => h.includes('Matins Gospel'))).toBe(true);
      expect(renderedHeadings.some(h => h.includes('Pauline Epistle'))).toBe(true);
      expect(renderedHeadings.some(h => h.includes('Universal Epistle'))).toBe(true);
      expect(renderedHeadings.some(h => h.includes('Acts of the Apostles'))).toBe(true);
      expect(renderedHeadings.some(h => h.includes('Liturgy Psalm (Misbak)'))).toBe(true);
      expect(renderedHeadings.some(h => h.includes('Holy Gospel'))).toBe(true);
      expect(renderedHeadings.some(h => h.includes('Order of the Liturgy'))).toBe(false);

      // Every reading section starts collapsed by default
      sectionEls.forEach(el => {
        expect(el.classList.contains('collapsed')).toBe(true);
      });

      // Every prayer card footer uses clean English labels (NO "LiturgyReadings-pauline-1" hyphenated slugs!)
      const cardFooters = Array.from(document.querySelectorAll('#prayer-display .prayer-label')).map(el => el.textContent.trim());
      expect(cardFooters.length).toBeGreaterThan(0);
      cardFooters.forEach(lbl => {
        expect(lbl).not.toMatch(/LiturgyReadings|VespersReadings|-[0-9]+$/);
      });
      expect(cardFooters).toContain('Pauline Epistle');
      expect(cardFooters).toContain('Holy Gospel');
      expect(cardFooters).toContain('Matins Psalm (Misbak)');

      // Switching back to Liturgy tab exits Readings-Only mode automatically
      app.switchPrimaryTab('liturgy');
      app._renderPrayersSync();
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.showLiturgyReadingsOnly).toBe(false);
      expect(document.getElementById('liturgy-readings-only-banner')).toBeNull();

      // 8. Read -> Vespers (Vespers Psalm & Gospel, collapsed by default, banner controls, clean footers)
      learning.openHomeHub();
      expect(app.applyHomePreset('vespers_readings')).toBe(true);
      app._renderPrayersSync();
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('liturgy');
      expect(snap.showVespersReadingsOnly).toBe(true);
      const vespersBanner = document.getElementById('vespers-readings-only-banner');
      expect(vespersBanner).not.toBeNull();
      expect(vespersBanner.textContent).toContain('Vespers Readings');
      expect(vespersBanner.querySelector('.inline-liturgical-date-pill')).not.toBeNull();
      const vespersSections = Array.from(document.querySelectorAll('#prayer-display .section-title'));
      expect(vespersSections.map(el => el.textContent).some(h => h.includes('Vespers Psalm (Misbak)'))).toBe(true);
      expect(vespersSections.map(el => el.textContent).some(h => h.includes('Vespers Gospel'))).toBe(true);
      vespersSections.forEach(el => expect(el.classList.contains('collapsed')).toBe(true));
      const vespersFooters = Array.from(document.querySelectorAll('#prayer-display .prayer-label')).map(el => el.textContent.trim());
      expect(vespersFooters).toContain('Vespers Psalm (Misbak)');
      expect(vespersFooters).toContain('Vespers Gospel');
      vespersFooters.forEach(lbl => expect(lbl).not.toMatch(/VespersReadings/));

      // 9. Read -> Daily Bible
      learning.openHomeHub();
      expect(app.applyHomePreset('daily_scriptures')).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyLectionary).toBe(true);
      expect(snap.collapsedSections['Daily Scripture Readings']).toBe(false);

      // 10. Read -> Night Hours (Se'atat)
      learning.openHomeHub();
      expect(app.applyHomePreset('night_hours')).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showSeatatReadings).toBe(true);
      expect(snap.selectedSeatatLectionaryDay).toBe('Monday');
      expect(snap.collapsedSections["<i>Se'atat</i> Readings | ምንባባተ ሰዓታት"]).toBe(false);

      // 11. Read -> Miracles of Mary (standalone Miracles reading view with Choose Story picker button)
      learning.openHomeHub();
      expect(app.applyHomePreset('miracles_of_mary')).toBe(true);
      app._renderPrayersSync();
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showMiraclesReadingOnly).toBe(true);
      const miraclesBanner = document.getElementById('miracles-readings-only-banner');
      expect(miraclesBanner).not.toBeNull();
      expect(miraclesBanner.textContent).toContain('Miracles of Mary');
      expect(miraclesBanner.querySelector('#open-miracles-picker-from-readings-btn')).not.toBeNull();
      app.switchPrimaryTab('pray');
      expect(app.getActiveLectionaryReadingsSnapshot().showMiraclesReadingOnly).toBe(false);

      app.clearCustomDateTimeOverride({ render: false });
    });

    it('opens standalone Jeopardy, Prophecy, Matchy, Trivia, Grammar, Alphabet, and tabless single-topic Liturgy Guide modals directly from the 5-School Learn tiles', () => {
      const learningView = document.getElementById('learning-view');

      // 1. Standalone Jeopardy tile -> no cross-game tab bar
      learning.openHomeHub();
      learningView.querySelector('[data-hub-tile="jeopardy"]').click();
      expect(learning.getState().viewMode).toBe('games');
      expect(learning.getState().activeTab).toBe('jeopardy');
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      expect(learningView.querySelector('#learning-back-home-btn')).not.toBeNull();

      // Switch class to Under 7 (st_kirkos), return Home via Back button
      const classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_kirkos';
      classSelect.dispatchEvent(new Event('change'));
      learningView.querySelector('#learning-back-home-btn').click();
      expect(learning.getState().viewMode).toBe('home');
      expect(learningView.querySelector('#home-hub-container')).not.toBeNull();

      // 2. Standalone Prophecy tile -> opens Prophecies directly with no tab bar
      learningView.querySelector('[data-hub-tile="prophecy"]').click();
      expect(learning.getState().viewMode).toBe('games');
      expect(learning.getState().activeTab).toBe('prophecies');
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      expect(learningView.querySelector('.prophecy-workspace')).not.toBeNull();
      learningView.querySelector('#learning-back-home-btn').click();

      // 3. Standalone Matchy tile -> opens Matcher directly with no tab bar
      learningView.querySelector('[data-hub-tile="matchy"]').click();
      expect(learning.getState().activeTab).toBe('matcher');
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      learningView.querySelector('#learning-back-home-btn').click();

      // 4. Standalone Trivia tile -> opens Blitz directly with no tab bar
      learningView.querySelector('[data-hub-tile="trivia"]').click();
      expect(learning.getState().activeTab).toBe('blitz');
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      learningView.querySelector('#learning-back-home-btn').click();

      // 5. Grammar tile -> opens Ge'ez Interlinear directly even when st_kirkos was previously selected
      learningView.querySelector('[data-hub-tile="grammar"]').click();
      expect(learning.getState().viewMode).toBe('geez');
      expect(learningView.querySelector('.learning-subview-title').textContent).toContain('Grammar');
      expect(learningView.querySelector('.interlinear-workspace')).not.toBeNull();

      // Re-clicking the Home tab via switchPrimaryTab('learn') returns cleanly to Home Hub
      app.switchPrimaryTab('learn');
      expect(learning.isLearningMode).toBe(true);
      expect(learning.getState().viewMode).toBe('home');

      // 6. Map, Notations, Basics, Etiquette tiles -> open standalone Liturgy Guide modal with { standalone: true } hiding .lg-tabs-bar
      const openedCalls = [];
      const origOpenGuide = window.openLiturgyGuideModal;
      window.openLiturgyGuideModal = (tab, opts) => { openedCalls.push({ tab, opts }); };
      learningView.querySelector('[data-hub-tile="map"]').click();
      learningView.querySelector('[data-hub-tile="notations"]').click();
      learningView.querySelector('[data-hub-tile="basics"]').click();
      learningView.querySelector('[data-hub-tile="etiquette"]').click();
      expect(openedCalls).toEqual([
        { tab: 'map', opts: { standalone: true } },
        { tab: 'zaima', opts: { standalone: true } },
        { tab: 'lexicon', opts: { standalone: true } },
        { tab: 'sanctuary', opts: { standalone: true } }
      ]);
      window.openLiturgyGuideModal = origOpenGuide;

      // Restore default class & exit cleanly
      learning.getState().selectedClassId = 'st_michael';
      learning.toggleLearningMode(false);
    });

    it('renders the Classroom Alphabet (Nebab Bet / ንባብ ቤት) tool across Ha-Hu, Abugida & Qutir shuffle, Ethiopic Numbers, and First Prayers + /learn/alphabet routing', () => {
      const learningView = document.getElementById('learning-view');
      learning.openHomeHub();
      learningView.querySelector('[data-hub-tile="alphabet"]').click();

      expect(learning.getState().viewMode).toBe('alphabet');
      expect(learning.getCanonicalLearnPath()).toBe('/learn/alphabet');
      expect(learningView.querySelector('.learning-subview-title').textContent).toContain('Alphabet');
      expect(learningView.querySelector('.learning-subview-title').textContent).toContain('ንባብ ቤት');

      // 1. Default Ha-Hu Poster shows 26 classic Ge'ez rows x 7 orders = 182 cells
      expect(learningView.querySelectorAll('.fidel-poster-row')).toHaveLength(26);
      expect(learningView.querySelector('#fidel-spotlight-glyph').textContent).toBe('ሀ');

      // Next pointer moves from ሀ -> ሁ
      learningView.querySelector('#fidel-next-btn').click();
      expect(learningView.querySelector('#fidel-spotlight-glyph').textContent).toBe('ሁ');

      // Toggling 7 Amharic extensions expands poster to 33 rows (231 chars)
      const amhToggle = learningView.querySelector('#fidel-amharic-ext-toggle');
      amhToggle.checked = true;
      amhToggle.dispatchEvent(new Event('change'));
      expect(learningView.querySelectorAll('.fidel-poster-row')).toHaveLength(33);

      // Zoom Row (TV) focuses down to 1 giant row
      learningView.querySelector('#fidel-row-focus-btn').click();
      expect(learningView.querySelectorAll('.fidel-poster-row')).toHaveLength(1);
      learningView.querySelector('#fidel-row-focus-btn').click();

      // 2. Abugida & Qutir Shuffle Drill
      learningView.querySelector('[data-fidel-mode="abugida"]').click();
      expect(learningView.textContent).toContain('አ ቡ ጊ ዳ ሄ ው ዞ');
      learningView.querySelector('#fidel-abugida-shuffle-btn').click();
      expect(learningView.querySelector('.fidel-abugida-shuffle-grid')).not.toBeNull();

      // 3. Ethiopic Numbers
      learningView.querySelector('[data-fidel-mode="numbers"]').click();
      expect(learningView.querySelectorAll('.fidel-numeral-btn').length).toBeGreaterThanOrEqual(28);
      expect(learningView.querySelector('.fidel-spotlight-glyph').textContent).toBe('፩');
      learningView.querySelector('#fidel-num-next-btn').click();
      expect(learningView.querySelector('.fidel-spotlight-glyph').textContent).toBe('፪');

      // 4. First Prayers & Simple Sacred Words
      learningView.querySelector('[data-fidel-mode="prayers"]').click();
      expect(learningView.querySelectorAll('.fidel-word-letter-tile').length).toBeGreaterThan(0);
      learningView.querySelector('[data-fidel-prayer-sub="our_father"]').click();
      expect(learningView.textContent).toContain('አቡነ ዘበሰማያት');
      learningView.querySelector('[data-fidel-prayer-sub="gabriel"]').click();
      expect(learningView.textContent).toContain('በሰላመ ቅዱስ ገብርኤል');

      // Direct URL route helper recognizes /learn/alphabet & /learn/fidel
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/alphabet', search: '', hash: '' })).toBe('alphabet');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/fidel', search: '', hash: '' })).toBe('alphabet');
      learning.openLearnFromUrlRoute('alphabet');
      expect(learning.getState().viewMode).toBe('alphabet');
      learning.toggleLearningMode(false);
    });

    it('preserves word-for-word priest-approved Heavenly Liturgy Map & Sanctuary Etiquette text and hides modal tabs in standalone mode', () => {
      const pubPath = path.resolve(process.cwd(), 'public/js/liturgy_guide_data.js');
      const andPath = path.resolve(process.cwd(), 'app/src/main/assets/js/liturgy_guide_data.js');
      const pubSrc = fs.readFileSync(pubPath, 'utf8');
      const andSrc = fs.readFileSync(andPath, 'utf8');
      expect(pubSrc).toBe(andSrc);

      const loadGuideFn = new Function('window', 'document', pubSrc);
      loadGuideFn(window, document);
      const guideData = window.LITURGY_GUIDE_DATA;
      expect(guideData).toBeTruthy();
      expect(guideData.LITURGY_MAP_STATIONS).toHaveLength(11);
      expect(guideData.LITURGY_MAP_STATIONS[0].summary).toBe(
        'Before the sun rises, we chant ancient hymns, read passages from the Holy Bible, and pray to prepare for communion with GOD. Then, Liturgy begins with the cry of a ringing bell.'
      );
      expect(guideData.LITURGY_MAP_STATIONS[1].summary).toBe(
        'Priest invokes the TRINITY, followed by the congregation’s chants that end with a praise to MARY: “You are the pot of pure gold in which is hidden the manna, the bread which came down from heaven and gives life to all the world” (Jn. 6:30-33).'
      );
      expect(guideData.LITURGY_MAP_STATIONS[2].summary).toBe(
        'We chant the LORD’s Prayer: “OUR FATHER...” (Matt. 6:9-13). Then we chant the prayer of OUR LADY, VIRGIN MARY: “With the salutation of Saint Gabriel the Angel...”'
      );
      expect(guideData.LITURGY_MAP_STATIONS[3].summary).toBe(
        'The clergy and congregation exchange chants where we praise the HOLY TRINITY, chant Psalm 117, and are called to “arise” attentively. Then we beg “LORD have mercy on us” and give verbal salutations of peace.'
      );
      expect(guideData.LITURGY_MAP_STATIONS[4].summary).toBe(
        'We pray the: Prayer of Thanksgiving; Prayer of Oblation for all things offered to GOD; Prayers of Absolution for our release from guilt; Litanies (petitions) for the sake of the whole world.'
      );
      expect(guideData.LITURGY_MAP_STATIONS[5].summary).toBe(
        'Clergy read passages from the Holy Bible (Pauline Epistle, Universal Epistle, and Acts). Congregation responds to each reading with hymns of praise and intercession to GOD.'
      );
      expect(guideData.LITURGY_MAP_STATIONS[6].summary).toBe(
        'The congregation prays to JESUS CHRIST: “Holy GOD, Holy Mighty, Holy Living, Immortal Who was born from the Holy VIRGIN MARY, have mercy upon us, LORD...”'
      );
      expect(guideData.LITURGY_MAP_STATIONS[7].summary).toBe(
        'Clergy chant the Psalm and read the Gospel. All venerate the Gospel book with a kiss then pray the Creed: “We believe in one GOD...”. Congregants greet one another with a holy kiss (Rom. 16:16).'
      );
      expect(guideData.LITURGY_MAP_STATIONS[8].summary).toBe(
        'After we lift up our hearts to the LORD OUR GOD, we exchange chants focused on CHRIST’s institution of the LORD’s Supper (Matt. 26:26-30). Then we invoke the HOLY SPIRIT to descend upon us.'
      );
      expect(guideData.LITURGY_MAP_STATIONS[9].summary).toBe(
        'After prayers of repentance by the priest, the clergy and congregation solemnly chant 41 times: “O LORD CHRIST, have compassion upon us.”'
      );
      expect(guideData.LITURGY_MAP_STATIONS[10].summary).toBe(
        'The climax of Liturgy: Orthodox Christians partake of the BODY AND BLOOD OF CHRIST in order to unite with Him (John 6:56).'
      );

      // Verify Page 1 Sanctuary & Posture word-for-word items + Eucharist banner & approval footer
      const allEtiquetteDescs = guideData.SANCTUARY_AND_POSTURE.flatMap(sec => sec.items.map(i => i.desc));
      expect(allEtiquetteDescs).toContain('We take off our shoes before stepping into the Holy Church (Ex. 3:5)');
      expect(allEtiquetteDescs).toContain('We wear white garments as a sign of light and eternal life (Mt. 5:14; Rev. 3:4-5, 4:4)');
      expect(allEtiquetteDescs).toContain('MARY is the golden censer and incense; JESUS is the coal of fire and incense (Rev. 8:3-5)');
      expect(allEtiquetteDescs).toContain('All baptized and received Christians of the Oriental Orthodox Church who have examined themselves through prayer, repentance and fasting are invited to partake of the Holy Communion (1 Cor. 11:27-32; 2 Cor. 13:5).');

      // Standalone modal hides the 4-tab bar and sets specific topic header
      guideData.openLiturgyGuideModal('sanctuary', { standalone: true });
      const modalEl = document.getElementById('liturgy-guide-modal');
      expect(modalEl.querySelector('.lg-tabs-bar').style.display).toBe('none');
      expect(modalEl.querySelector('#liturgy-guide-modal-title').textContent).toBe('Sanctuary & Posture Etiquette');
      const modalPanel = document.getElementById('lg-tab-panel');
      expect(modalPanel.textContent).toContain('IN THE NAME OF THE FATHER AND OF THE SON AND OF THE HOLY SPIRIT, ONE GOD. AMEN!');
      expect(modalPanel.textContent).toContain('Approved by Liqe Syuman Kesis Nebiyou Elias of Oakland Debre Meheret Kidus Michael Ethiopian Orthodox Tewahedo Church.');
      expect(modalPanel.textContent).toContain('1st edition published February 7th, 2025.');

      // Non-standalone modal preserves the 4-tab bar
      guideData.openLiturgyGuideModal('map');
      expect(modalEl.querySelector('.lg-tabs-bar').style.display).toBe('');
      guideData.closeLiturgyGuideModal();
    });
  });

  describe('Messianic Prophecies Game ("Who Prophesied This?") & Liturgical Season Auto-Detection', () => {
    it('exports a rich, non-repeating bank of 48 Messianic prophecies with Church Father commentary and valid distractors', () => {
      expect(Array.isArray(lexicon.PROPHECY_SEASONS)).toBe(true);
      expect(lexicon.PROPHECY_SEASONS.map(s => s.id)).toEqual([
        'incarnation_nativity',
        'passion_cross',
        'resurrection_ascension',
        'pentecost_church',
        'all'
      ]);

      const bank = lexicon.MESSIANIC_PROPHECIES;
      expect(Array.isArray(bank)).toBe(true);
      expect(bank.length).toBeGreaterThanOrEqual(48);

      const validSeasonIds = new Set(lexicon.PROPHECY_SEASONS.map(s => s.id).filter(id => id !== 'all'));
      const seenIds = new Set();

      bank.forEach(entry => {
        expect(seenIds.has(entry.id)).toBe(false);
        seenIds.add(entry.id);
        expect(validSeasonIds.has(entry.season)).toBe(true);
        expect(entry.quote.length).toBeGreaterThan(20);
        expect(entry.prophet.length).toBeGreaterThan(3);
        expect(entry.reference.length).toBeGreaterThan(3);
        expect(entry.ntFulfillment.length).toBeGreaterThan(15);
        expect(entry.fatherName.length).toBeGreaterThan(3);
        expect(entry.patristicNote.length).toBeGreaterThan(20);
        expect(Array.isArray(entry.distractors)).toBe(true);
        expect(entry.distractors).toHaveLength(3);
        expect(entry.distractors).not.toContain(entry.prophet);
        expect(new Set(entry.distractors).size).toBe(3);
      });

      const nativityCount = bank.filter(p => p.season === 'incarnation_nativity').length;
      expect(nativityCount).toBeGreaterThanOrEqual(20);
      expect(bank.some(p => /Irenaeus/i.test(p.fatherName) && /Apostolic Preaching/i.test(p.fatherWork || ''))).toBe(true);
    });

    it('auto-detects the active EOTC liturgical season for Prophecies filtering', () => {
      // Dec 14, 2026 (Tahsas 5) -> Fast of the Prophets (Tsome Nebiyat) -> incarnation_nativity
      const decFast = learning.detectActiveProphecySeason(new Date(2026, 11, 14, 12, 0, 0));
      expect(decFast.seasonId).toBe('incarnation_nativity');
      expect(decFast.liturgicalLabel).toContain('Fast of the Prophets');

      // Jan 7, 2026 (Tahsas 29, Feast of Nativity) -> incarnation_nativity
      const nativityFeast = learning.detectActiveProphecySeason(new Date(2026, 0, 7, 12, 0, 0));
      expect(nativityFeast.seasonId).toBe('incarnation_nativity');

      // March 15, 2026 (Great Lent / Abiy Tsom) -> passion_cross
      const greatLent = learning.detectActiveProphecySeason(new Date(2026, 2, 15, 12, 0, 0));
      expect(greatLent.seasonId).toBe('passion_cross');

      // April 19, 2026 (Season of the Resurrection / Zemene Tinsae) -> resurrection_ascension
      const paschaSeason = learning.detectActiveProphecySeason(new Date(2026, 3, 19, 12, 0, 0));
      expect(paschaSeason.seasonId).toBe('resurrection_ascension');
    });

    it('renders standalone Prophecies game UI, reveals hints & Patristic commentary, awards team points, and filters by season', () => {
      // Pin calendar date to Fast of the Prophets (Dec 14, 2026)
      app.setCustomDateTimeOverride('2026-12-14T14:00', { render: false });
      const st = learning.getState();
      st.selectedClassId = 'st_michael';
      st.prophecyUserSelectedSeason = false;
      st.prophecyQueue = [];
      st.teams[0].score = 0;
      st.activeTeamIndex = 0;

      learning.openLearnSubView('games', 'prophecies');
      const learningView = document.getElementById('learning-view');

      // Standalone Prophecy view renders with NO cross-game tab bar and Team Scoreboard present
      expect(learningView.querySelector('[data-standalone-activity="prophecies"]')).not.toBeNull();
      expect(learningView.querySelector('.learning-tabs-nav')).toBeNull();
      expect(learningView.querySelector('.learning-scoreboard-bar')).not.toBeNull();

      // Auto-selected season is Incarnation & Nativity with "Now" badge
      const activeSeasonBtn = learningView.querySelector('.prophecy-season-pill.active');
      expect(activeSeasonBtn).not.toBeNull();
      expect(activeSeasonBtn.getAttribute('data-prophecy-season')).toBe('incarnation_nativity');
      expect(activeSeasonBtn.querySelector('.prophecy-now-badge')).not.toBeNull();

      // Quote and 4 multiple choice options are displayed
      const firstCard = learning.getState().prophecyQueue[0];
      expect(learningView.querySelector('.prophecy-quote-block').textContent).toContain(firstCard.quote.slice(1, 20));
      const optionBtns = Array.from(learningView.querySelectorAll('[data-prophecy-opt]'));
      expect(optionBtns).toHaveLength(4);
      expect(learningView.querySelector('.prophecy-reveal-panel')).toBeNull();

      // Click Show Hint
      const hintBtn = learningView.querySelector('#prophecy-hint-btn');
      expect(hintBtn).not.toBeNull();
      hintBtn.click();
      expect(learningView.querySelector('.prophecy-hint-box').textContent).toContain(firstCard.hint);

      // Pick the correct prophet -> +100 pts, green highlight, OT citation, NT fulfillment & Church Father witness revealed
      const correctBtn = Array.from(learningView.querySelectorAll('[data-prophecy-opt]'))
        .find(btn => btn.getAttribute('data-prophecy-opt') === firstCard.prophet);
      expect(correctBtn).not.toBeNull();
      correctBtn.click();

      expect(learning.getState().teams[0].score).toBe(100);
      expect(learning.getState().prophecyStreak).toBeGreaterThanOrEqual(1);
      const revealPanel = learningView.querySelector('.prophecy-reveal-panel');
      expect(revealPanel).not.toBeNull();
      expect(revealPanel.textContent).toContain(firstCard.reference);
      expect(revealPanel.textContent).toContain(firstCard.ntFulfillment);
      expect(revealPanel.textContent).toContain(firstCard.fatherName);
      expect(revealPanel.textContent).toContain(firstCard.patristicNote);

      // Advance via inline Next Prophecy button -> moves to distinct next card and rotates team turn
      learningView.querySelector('#prophecy-next-inline-btn').click();
      expect(learning.getState().prophecyCurrentIndex).toBe(1);
      expect(learning.getState().prophecyAnsweredCurrent).toBe(false);
      expect(learning.getState().prophecyQueue[1].id).not.toBe(firstCard.id);

      // Switch season filter to All Mysteries -> loads full 48+ card deck
      const allSeasonBtn = learningView.querySelector('[data-prophecy-season="all"]');
      expect(allSeasonBtn).not.toBeNull();
      allSeasonBtn.click();
      expect(learning.getState().prophecySeasonFilter).toBe('all');
      expect(learning.getState().prophecyQueue.length).toBeGreaterThanOrEqual(48);

      // Direct URL route helper recognizes /learn/prophecies, /learn/prophecy, /learn/alphabet, and other clean /learn/<subtab> paths
      expect(learning.isLearnUrlRoute({ pathname: '/learn/prophecies', search: '', hash: '' })).toBe(true);
      expect(learning.isLearnUrlRoute({ pathname: '/learn/prophecies/', search: '', hash: '' })).toBe(true);
      expect(learning.isLearnUrlRoute({ pathname: '/', search: '', hash: '#/learn/prophecies' })).toBe(true);
      expect(learning.isLearnUrlRoute({ pathname: '/', search: '?tab=prophecies', hash: '' })).toBe(true);

      expect(learning.getLearnTabFromUrl({ pathname: '/learn/prophecies', search: '', hash: '' })).toBe('prophecies');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/prophecy', search: '', hash: '' })).toBe('prophecies');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/prophecies/', search: '', hash: '' })).toBe('prophecies');
      expect(learning.getLearnTabFromUrl({ pathname: '/', search: '', hash: '#/learn/prophecies' })).toBe('prophecies');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/trivia', search: '', hash: '' })).toBe('blitz');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/matchy', search: '', hash: '' })).toBe('matcher');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/geez', search: '', hash: '' })).toBe('interlinear');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn/alphabet', search: '', hash: '' })).toBe('alphabet');
      expect(learning.getLearnTabFromUrl({ pathname: '/learn', search: '', hash: '' })).toBeUndefined();

      // Opening from /learn/prophecies sets canonical path to /learn/prophecies and keeps activeTab='prophecies'
      learning.openLearnFromUrlRoute(learning.getLearnTabFromUrl({ pathname: '/learn/prophecies', search: '', hash: '' }));
      expect(learning.getState().viewMode).toBe('games');
      expect(learning.getState().activeTab).toBe('prophecies');
      expect(learning.getCanonicalLearnPath()).toBe('/learn/prophecies');

      app.clearCustomDateTimeOverride({ render: false });
      learning.toggleLearningMode(false);
    });

    it('renders <=15-word desktop hover tooltips across all 23 Home Hub tiles, unifies red tile borders to #b22713, and defaults base URL (/) to Home Hub', () => {
      learning.openHomeHub();
      const hub = document.getElementById('home-hub-container');
      expect(hub).not.toBeNull();

      // Every tile (7 Pray + 5 Read + 11 Learn = 23) has a concise tooltip (<= 15 words) rendered in .home-hub-tile-tooltip
      const allTiles = learning.HOME_HUB_SECTIONS.flatMap(sec => sec.tiles);
      expect(allTiles.length).toBe(23);
      allTiles.forEach(tile => {
        expect(typeof tile.tooltip).toBe('string');
        const wordCount = tile.tooltip.trim().split(/\s+/).length;
        expect(wordCount).toBeGreaterThanOrEqual(5);
        expect(wordCount).toBeLessThanOrEqual(15);
        const btn = hub.querySelector(`[data-hub-tile="${tile.id}"]`);
        expect(btn).not.toBeNull();
        expect(btn.querySelector('.home-hub-tile-tooltip')?.textContent).toBe(tile.tooltip);
      });

      // Specific clarity checks requested by Amman
      expect(hub.querySelector('[data-hub-tile="daily_scriptures"] .home-hub-tile-tooltip').textContent).toContain('1938');
      expect(hub.querySelector('[data-hub-tile="night_hours"] .home-hub-tile-tooltip').textContent).toMatch(/not the chanted hymns/i);
      expect(hub.querySelector('[data-hub-tile="prayer_night"] .home-hub-tile-tooltip').textContent).toContain('Oakland St. Michael');
      expect(hub.querySelector('[data-hub-tile="liturgy_readings"] .home-hub-tile-tooltip').textContent).toMatch(/official EOTC lectionary/i);
      expect(hub.querySelector('[data-hub-tile="servants"] .home-hub-tile-tooltip').textContent).toMatch(/servants/i);
      expect(hub.querySelector('[data-hub-tile="qine"] .home-hub-tile-tooltip').textContent).toMatch(/Wax & Gold/i);

      // Etiquette & new Read tiles use uniform #b22713 icon-framed border, and SVGs match #b22713
      const etiquetteImg = hub.querySelector('[data-hub-tile="etiquette"] img');
      expect(etiquetteImg.classList.contains('home-hub-tile-img--icon-framed')).toBe(true);
      const silusSvg = fs.readFileSync(path.resolve(process.cwd(), 'public/img/Silus-Kidus.svg'), 'utf8');
      const ephraimSvg = fs.readFileSync(path.resolve(process.cwd(), 'public/img/Mary-Blesses-Ephraim.svg'), 'utf8');
      const fidelSvg = fs.readFileSync(path.resolve(process.cwd(), 'public/img/fidel-alphabet-icon.svg'), 'utf8');
      expect(silusSvg).toContain('#b22713');
      expect(silusSvg).not.toContain('#d35b3b');
      expect(ephraimSvg).toContain('#b22713');
      expect(ephraimSvg).not.toContain('#863635');
      expect(fidelSvg).toContain('#b22713');

      // Base URL (/, /index.html, /home) defaults to Home Hub; deep links, #s= state, and /learn/* stay on their targets
      expect(app.shouldDefaultToHomeHub({ pathname: '/', search: '', hash: '' }, document)).toBe(true);
      expect(app.shouldDefaultToHomeHub({ pathname: '/index.html', search: '', hash: '' }, document)).toBe(true);
      expect(app.shouldDefaultToHomeHub({ pathname: '/home', search: '', hash: '' }, document)).toBe(true);
      expect(app.shouldDefaultToHomeHub({ pathname: '/our-father', search: '', hash: '' }, document)).toBe(false);
      expect(app.shouldDefaultToHomeHub({ pathname: '/learn/prophecies', search: '', hash: '' }, document)).toBe(false);
      expect(app.shouldDefaultToHomeHub({ pathname: '/learn/alphabet', search: '', hash: '' }, document)).toBe(false);
      expect(app.shouldDefaultToHomeHub({ pathname: '/', search: '', hash: '#s=abc123' }, document)).toBe(false);
      expect(app.shouldDefaultToHomeHub({ pathname: '/', search: '?tab=pray', hash: '' }, document)).toBe(false);
      expect(app.shouldDefaultToHomeHub({ pathname: '/', search: '?psalm=50', hash: '' }, document)).toBe(false);

      learning.toggleLearningMode(false);
    });
  });

  describe('Qine Guide Modal (Voicing the Mystery) & Expanded Poetry Bank', () => {
    it('enriches Poetry Jeopardy bank with Voicing the Mystery clues and opens the Qine Guide modal with full Bridwell Press 2026 attribution', () => {
      expect(lexicon.CURATED_JEOPARDY_CLUES.school_poetry.length).toBeGreaterThanOrEqual(30);
      expect(lexicon.QENE_GUIDE_DATA).toBeTruthy();
      expect(lexicon.QENE_GUIDE_DATA.modes).toHaveLength(3);
      expect(lexicon.QENE_GUIDE_DATA.types).toHaveLength(10);
      expect(lexicon.QENE_GUIDE_DATA.examples).toHaveLength(5);
      expect(lexicon.QENE_GUIDE_DATA.attribution).toContain('Calum A. Samuelson');
      expect(lexicon.QENE_GUIDE_DATA.attribution).toContain('Ralph Lee');
      expect(lexicon.QENE_GUIDE_DATA.attribution).toContain('Bridwell Press');
      expect(lexicon.QENE_GUIDE_DATA.attribution).toContain('2026');

      learning.openHomeHub();
      const qineTile = document.querySelector('#learning-view [data-hub-tile="qine"]');
      expect(qineTile).not.toBeNull();
      qineTile.click();

      const modal = document.getElementById('qene-guide-modal');
      expect(modal).not.toBeNull();
      expect(modal.style.display).toBe('flex');
      expect(modal.textContent).toContain('Voicing the Mystery');
      expect(modal.textContent).toContain('Bridwell Press');

      // Tab 1 (Wax & Gold) visible initially; switching to Types and Selected Qene toggles panels cleanly
      const overviewPanel = modal.querySelector('[data-qene-panel="overview"]');
      const typesPanel = modal.querySelector('[data-qene-panel="types"]');
      const examplesPanel = modal.querySelector('[data-qene-panel="examples"]');
      expect(overviewPanel.style.display).not.toBe('none');
      expect(typesPanel.style.display).toBe('none');

      modal.querySelector('[data-qene-tab="types"]').click();
      expect(typesPanel.style.display).toBe('block');
      expect(typesPanel.textContent).toContain('Guba');
      expect(overviewPanel.style.display).toBe('none');

      modal.querySelector('[data-qene-tab="examples"]').click();
      expect(examplesPanel.style.display).toBe('block');
      expect(examplesPanel.querySelectorAll('.qene-example-card')).toHaveLength(5);
      expect(examplesPanel.textContent).toContain('Wax (Plain)');
      expect(examplesPanel.textContent).toContain('Gold (Theology)');

      learning.closeQeneGuideModal();
      expect(modal.style.display).toBe('none');
      learning.toggleLearningMode(false);
    });
  });
});


