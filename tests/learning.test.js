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
      expect(classes[1].allowedTabs).toEqual(['blitz', 'jeopardy', 'matcher']);

      expect(classes[2].id).toBe('st_john');
      expect(classes[2].name).toBe("St. John's Kids");
      expect(classes[2].ageRange).toContain('10–12');
      expect(classes[2].boardSize).toBe(5);
      expect(classes[2].allowedTabs).toEqual(['blitz', 'jeopardy', 'matcher']);

      expect(classes[3].id).toBe('st_michael');
      expect(classes[3].name).toBe("St. Michael's Kids");
      expect(classes[3].ageRange).toContain('13+');
      expect(classes[3].boardSize).toBe(5);
      expect(classes[3].allowedTabs).toEqual(['blitz', 'jeopardy', 'matcher', 'interlinear']);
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

    it('Generate New Board button visibly rotates categories and serves fresh non-repeating clues across clicks', () => {
      // Every curated category must have at least 3 clues per point tier (100..500)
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

      const board1 = learning.getState().jeopardyBoard.map(col => ({
        categoryId: col.categoryId,
        clueIds: col.clues.map(c => c.id)
      }));
      const board1ClueIds = new Set(board1.flatMap(c => c.clueIds));
      const board1CatIds = board1.map(c => c.categoryId);

      // Re-render and click the real "Generate New Board" button
      const jeopardyTabBtn = learningView.querySelector('[data-tab="jeopardy"]');
      if (jeopardyTabBtn) jeopardyTabBtn.click();

      const newBoardBtn = learningView.querySelector('#jeopardy-new-board-btn');
      expect(newBoardBtn).not.toBeNull();
      newBoardBtn.click();

      const board2 = learning.getState().jeopardyBoard.map(col => ({
        categoryId: col.categoryId,
        clueIds: col.clues.map(c => c.id)
      }));
      const board2ClueIds = board2.flatMap(c => c.clueIds);
      const board2CatIds = board2.map(c => c.categoryId);

      // Categories should rotate (bringing in unseen categories while keeping active_lectionary first)
      expect(board2CatIds[0]).toBe('active_lectionary');
      expect(board2CatIds).not.toEqual(board1CatIds);

      // Every clue on the new board should be fresh compared to the previous board
      const overlapCount = board2ClueIds.filter(id => board1ClueIds.has(id)).length;
      expect(overlapCount).toBe(0);

      // Button shows immediate confirmation feedback
      const refreshedBtn = document.querySelector('#jeopardy-new-board-btn');
      expect(refreshedBtn.textContent).toBe('✓ New Board!');
    });
  });

  describe('Refined Learning Games UI, Mascot, Themes, Scoreboard, and Tab Filtering', () => {
    it('shows Games sub-view with Back to Home button, compact class dropdown, and 3 game tabs (Jeopardy, Trivia, Matchy)', () => {
      learning.openLearnSubView('games', 'jeopardy');
      const learningView = document.getElementById('learning-view');
      expect(learningView).not.toBeNull();
      expect(learningView.classList.contains('hidden')).toBe(false);

      // Back to Home pill is present in Games sub-view
      const backBtn = learningView.querySelector('#learning-back-home-btn');
      expect(backBtn).not.toBeNull();
      expect(backBtn.textContent).toContain('Home');

      // No "Learning Games" title or Ge'ez badge
      expect(learningView.querySelector('.learning-title')).toBeNull();
      expect(learningView.querySelector('.learning-brand-badge')).toBeNull();

      // Simplified header: no mascot icon, exit X button, or FX toggle button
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

      // Games sub-view shows Jeopardy, Trivia, Matchy (Ge'ez is now its own dedicated Home tile)
      const tabBtns = Array.from(learningView.querySelectorAll('.learning-tab-btn'));
      const labels = tabBtns.map(btn => btn.querySelector('.tab-label').textContent);
      expect(labels).toEqual(['Jeopardy', 'Trivia', 'Matchy']);

      // Switch to Trivia tab to verify button copy updates: "Reveal Clue" and "Next →"
      const blitzTabBtn = learningView.querySelector('.learning-tab-btn[data-tab="blitz"]');
      if (blitzTabBtn) blitzTabBtn.click();
      const revealBtn = learningView.querySelector('#blitz-reveal-phonetic-btn');
      expect(revealBtn).not.toBeNull();
      expect(revealBtn.textContent).toBe('Reveal Clue');
      const nextBtn = learningView.querySelector('#blitz-next-card-btn');
      expect(nextBtn).not.toBeNull();
      expect(nextBtn.textContent).toBe('Next →');
    });

    it('filters available game tabs based on selected Sunday school class via dropdown', () => {
      const learningView = document.getElementById('learning-view');

      // Select St. Kirkos' Kids (Under 7): only Trivia and Matchy should be visible
      let classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_kirkos';
      classSelect.dispatchEvent(new Event('change'));
      let tabBtns = Array.from(learningView.querySelectorAll('.learning-tab-btn'));
      let tabIds = tabBtns.map(btn => btn.getAttribute('data-tab'));
      expect(tabIds).toEqual(['blitz', 'matcher']);

      // Select St. Arsema's Kids (7–9): Jeopardy, Trivia, Matchy
      classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_arsema';
      classSelect.dispatchEvent(new Event('change'));
      tabBtns = Array.from(learningView.querySelectorAll('.learning-tab-btn'));
      tabIds = tabBtns.map(btn => btn.getAttribute('data-tab'));
      expect(tabIds).toEqual(['jeopardy', 'blitz', 'matcher']);

      // Select St. John's Kids (10–12): Jeopardy, Trivia, Matchy
      classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_john';
      classSelect.dispatchEvent(new Event('change'));
      tabBtns = Array.from(learningView.querySelectorAll('.learning-tab-btn'));
      tabIds = tabBtns.map(btn => btn.getAttribute('data-tab'));
      expect(tabIds).toEqual(['jeopardy', 'blitz', 'matcher']);

      // Return to St. Michael's Kids (13+): Jeopardy, Trivia, Matchy
      classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_michael';
      classSelect.dispatchEvent(new Event('change'));
      tabBtns = Array.from(learningView.querySelectorAll('.learning-tab-btn'));
      tabIds = tabBtns.map(btn => btn.getAttribute('data-tab'));
      expect(tabIds).toEqual(['jeopardy', 'blitz', 'matcher']);
    });

    it('renders team scoreboard below stage body with default 2 teams and "Your Turn" badge', () => {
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

    it('places Vocabulary Pack controls below matching cards and removes Moves counter in Match It', () => {
      const learningView = document.getElementById('learning-view');
      const matcherTabBtn = learningView.querySelector('[data-tab="matcher"]');
      matcherTabBtn.click();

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

      const triviaTabBtn = learningView.querySelector('[data-tab="blitz"]');
      triviaTabBtn.click();
      expect(learningView.querySelector('.blitz-pack-tag')).toBeNull();
      expect(learningView.querySelector('.jeopardy-board-info')).toBeNull();
    });

    it('renders mobile-safe Jeopardy clue modal with top-bar close button, backdrop dismiss, and responsive CSS rules', () => {
      const learningView = document.getElementById('learning-view');

      // Switch to Ages 13+ (st_michael -> 5 columns) and Jeopardy tab
      const classSelect = learningView.querySelector('#learning-class-select');
      expect(classSelect).not.toBeNull();
      classSelect.value = 'st_michael';
      classSelect.dispatchEvent(new Event('change'));

      const jeopardyTabBtn = learningView.querySelector('[data-tab="jeopardy"]');
      expect(jeopardyTabBtn).not.toBeNull();
      jeopardyTabBtn.click();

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

  describe('Home Hub Launchpad, Prayer Presets & Sub-View Navigation', () => {
    it('opens to the Home Hub by default with Pray (5 tiles) and Learn (3 tiles) sections backed by real manuscript artwork', () => {
      learning.openHomeHub();
      const learningView = document.getElementById('learning-view');
      expect(learning.isLearningMode).toBe(true);
      expect(learning.getState().viewMode).toBe('home');
      expect(learningView.getAttribute('data-view-mode')).toBe('home');
      expect(learningView.getAttribute('data-game-theme')).toBe('default');

      const praySection = learningView.querySelector('#home-hub-pray-section');
      const learnSection = learningView.querySelector('#home-hub-learn-section');
      expect(praySection).not.toBeNull();
      expect(learnSection).not.toBeNull();

      const prayTiles = Array.from(praySection.querySelectorAll('[data-hub-tile]'));
      expect(prayTiles.map(el => el.getAttribute('data-hub-tile'))).toEqual([
        'daily_prayer',
        'sunday_liturgy',
        'praise_of_mary',
        'yaredawi_psalter',
        'daily_scriptures'
      ]);

      const learnTiles = Array.from(learnSection.querySelectorAll('[data-hub-tile]'));
      expect(learnTiles.map(el => el.getAttribute('data-hub-tile'))).toEqual([
        'games',
        'geez',
        'liturgy_guide'
      ]);

      // Every tile icon path in HOME_HUB_SECTIONS must exist on disk in public/ and app/src/main/assets/
      for (const sec of learning.HOME_HUB_SECTIONS) {
        for (const tile of sec.tiles) {
          expect(tile.iconSrc).toBeTruthy();
          expect(fs.existsSync(path.resolve(process.cwd(), 'public', tile.iconSrc))).toBe(true);
          expect(fs.existsSync(path.resolve(process.cwd(), 'app/src/main/assets', tile.iconSrc))).toBe(true);
        }
      }

      // /home URL routing detection & URL state lt='home'
      expect(learning.isHomeUrlRoute({ pathname: '/home', hash: '', search: '' })).toBe(true);
      expect(learning.isHomeUrlRoute({ pathname: '/', hash: '#home', search: '' })).toBe(true);
      expect(learning.isHomeUrlRoute({ pathname: '/', hash: '', search: '?tab=home' })).toBe(true);
      expect(learning.isHomeUrlRoute({ pathname: '/learn', hash: '', search: '' })).toBe(false);
      expect(app.buildUrlStateObject().lt).toBe('home');
    });

    it('computes Today\'s vs This Sunday\'s Liturgy dynamically and maps all 7 days of the Yaredawi Psalter', () => {
      // Friday Dec 11, 2026 -> upcoming Sunday is Dec 13, 2026
      const friday = new Date(2026, 11, 11, 10, 30, 0);
      const friSun = app.getUpcomingSundayDate(friday);
      expect(friSun.isToday).toBe(false);
      expect(friSun.date.getDay()).toBe(0);
      expect(friSun.date.getDate()).toBe(13);

      const friMeta = app.getHomePresetMetadata(friday);
      expect(friMeta.sunday_liturgy.title).toBe("Pray This Sunday's Liturgy");
      expect(friMeta.sunday_liturgy.subtitle).toContain('Sun, Dec 13');
      expect(friMeta.yaredawi_psalter.subtitle).toContain('Friday');
      expect(friMeta.yaredawi_psalter.subtitle).toContain('Psalms 111–130');

      // Sunday Dec 13, 2026 -> Today's Liturgy
      const sunday = new Date(2026, 11, 13, 8, 30, 0);
      const sunInfo = app.getUpcomingSundayDate(sunday);
      expect(sunInfo.isToday).toBe(true);
      const sunMeta = app.getHomePresetMetadata(sunday);
      expect(sunMeta.sunday_liturgy.title).toBe("Pray Today's Liturgy");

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
        // Dec 13, 2026 is Sunday (dow 0)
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

    it('launches each of the 5 Pray presets cleanly with target prayers pre-selected and expanded', () => {
      const mondayDate = new Date(2026, 11, 14, 9, 0, 0); // Monday, Dec 14, 2026

      // 1. Pray Daily Prayer
      learning.openHomeHub();
      expect(app.applyHomePreset('daily_prayer', { baseDate: mondayDate })).toBe(true);
      let snap = app.getActiveLectionaryReadingsSnapshot();
      expect(learning.isLearningMode).toBe(false);
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(true);
      expect(snap.selectedWidaseMaryamDay).toBe('None');
      expect(snap.selectedPsalms).toEqual([]);
      expect(snap.showDailyLectionary).toBe(false);
      expect(snap.collapsedSections['Daily Prayer | ዘዘወትር ጸሎት']).toBe(false);

      // 2. Pray This Sunday's Liturgy (from Monday -> targets Sunday Dec 20)
      learning.openHomeHub();
      expect(app.applyHomePreset('sunday_liturgy', { baseDate: mondayDate })).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('liturgy');
      expect(snap.isKidaseModeActive).toBe(true);
      expect(snap.customDateTimeOverride).toBeTruthy();
      expect(new Date(snap.customDateTimeOverride).getDay()).toBe(0);
      expect(snap.collapsedSections['Before Liturgy | ዘቅድመ ቅዳሴ']).toBe(true);
      expect(snap.collapsedSections['<i>Ḳidasé</i> — Liturgy | ቅዳሴ']).toBe(false);

      // 3. Pray the Praise of Mary (Monday -> clears date override & selects Monday Wudase)
      learning.openHomeHub();
      expect(app.applyHomePreset('praise_of_mary', { baseDate: mondayDate })).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.customDateTimeOverride).toBeNull();
      expect(snap.showDailyPrayer).toBe(false);
      expect(snap.selectedWidaseMaryamDay).toBe('Monday');
      expect(snap.showYewediswaMelaekt).toBe(true);
      expect(snap.collapsedSections['<i>Theotokia</i> — The Praises of the Mother of God']).toBe(false);

      // 4. Pray Today's Psalms (Monday Yaredawi Psalter -> Psalms 1–30)
      learning.openHomeHub();
      expect(app.applyHomePreset('yaredawi_psalter', { baseDate: mondayDate })).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(false);
      expect(snap.selectedPsalms).toHaveLength(30);
      expect(snap.selectedPsalms[0]).toBe(1);
      expect(snap.selectedPsalms[29]).toBe(30);
      expect(snap.collapsedSections['Psalms & Songs of the Prophets']).toBe(false);

      // 5. Read Today's Scriptures
      learning.openHomeHub();
      expect(app.applyHomePreset('daily_scriptures', { baseDate: mondayDate })).toBe(true);
      snap = app.getActiveLectionaryReadingsSnapshot();
      expect(snap.activePrimaryTab).toBe('pray');
      expect(snap.showDailyPrayer).toBe(false);
      expect(snap.showDailyLectionary).toBe(true);
      expect(snap.collapsedSections['Daily Scripture Readings']).toBe(false);
    });

    it('opens Games, Ge\'ez (even for Under-7 class), and Liturgy Guide from Home tiles and returns via Back to Home or Home tab re-click', () => {
      const learningView = document.getElementById('learning-view');

      // Click Games tile from Home Hub
      learning.openHomeHub();
      learningView.querySelector('[data-hub-tile="games"]').click();
      expect(learning.getState().viewMode).toBe('games');
      expect(learningView.querySelector('#learning-class-select')).not.toBeNull();
      expect(learningView.querySelector('#learning-back-home-btn')).not.toBeNull();

      // Switch class to Under 7 (st_kirkos), return Home via Back button
      const classSelect = learningView.querySelector('#learning-class-select');
      classSelect.value = 'st_kirkos';
      classSelect.dispatchEvent(new Event('change'));
      learningView.querySelector('#learning-back-home-btn').click();
      expect(learning.getState().viewMode).toBe('home');
      expect(learningView.querySelector('#home-hub-container')).not.toBeNull();

      // Click Ge'ez tile — opens Ge'ez Interlinear directly even when st_kirkos was previously selected
      learningView.querySelector('[data-hub-tile="geez"]').click();
      expect(learning.getState().viewMode).toBe('geez');
      expect(learningView.querySelector('.interlinear-workspace')).not.toBeNull();

      // Re-clicking the Home tab via switchPrimaryTab('learn') returns cleanly to Home Hub
      app.switchPrimaryTab('learn');
      expect(learning.isLearningMode).toBe(true);
      expect(learning.getState().viewMode).toBe('home');

      // Click Liturgy Guide & Glossary tile -> calls window.openLiturgyGuideModal('map')
      let guideTabOpened = null;
      const origOpenGuide = window.openLiturgyGuideModal;
      window.openLiturgyGuideModal = (tab) => { guideTabOpened = tab; };
      learningView.querySelector('[data-hub-tile="liturgy_guide"]').click();
      expect(guideTabOpened).toBe('map');
      window.openLiturgyGuideModal = origOpenGuide;

      // Restore default class & exit cleanly
      learning.getState().selectedClassId = 'st_michael';
      learning.toggleLearningMode(false);
    });
  });
});

