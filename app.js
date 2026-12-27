(() => {
  'use strict';

  const STORAGE_KEY = 'hangul_studio_pro_state_v1';
  const LANG_POS_KEY = 'hangul_studio_floating_lang_pos_v1';
  const GITHUB_DECKS_URL = 'decks.json';

  const DEFAULT_DECKS = [
    {
      id: 'deck-daily-basics',
      title: 'Daily Basics',
      emoji: '🏠',
      category: 'words',
      group: 'daily-life',
      cards: [
        { id: 'c1', kr: '안녕하세요', en: 'Hello', note: 'annyeonghaseyo', mastered: false },
        { id: 'c2', kr: '감사합니다', en: 'Thank you', note: 'gamsahamnida', mastered: false },
        { id: 'c3', kr: '물', en: 'Water', note: 'mul', mastered: false },
        { id: 'c4', kr: '학교', en: 'School', note: 'hakgyo', mastered: false }
      ]
    },
    {
      id: 'deck-particles',
      title: 'Essential Particles',
      emoji: '📐',
      category: 'grammar',
      group: 'grammar-actions',
      cards: [
        { id: 'g1', kr: '은/는', en: 'Topic marker', note: 'eun / neun', mastered: false },
        { id: 'g2', kr: '이/가', en: 'Subject marker', note: 'i / ga', mastered: false },
        { id: 'g3', kr: '을/를', en: 'Object marker', note: 'eul / reul', mastered: false }
      ]
    },
    {
      id: 'deck-quiz-week1',
      title: 'Week 1',
      emoji: '1️⃣',
      category: 'quiz-words',
      group: 'daily-life',
      cards: [
        { id: 'q1', kr: '관계', en: 'Relationship', note: 'gwangye', mastered: false },
        { id: 'q2', kr: '경험', en: 'Experience', note: 'gyeongheom', mastered: false }
      ]
    }
  ];

  const WORD_GROUPS = [
    { id: 'all', label: 'All Groups', ko: '전체 그룹', emoji: '✨' },
    { id: 'daily-life', label: 'Daily Life & Places', ko: '일상 & 장소', emoji: '🏠' },
    { id: 'grammar-actions', label: 'Core Grammar & Actions', ko: '핵심 문법 & 동사', emoji: '📖' },
    { id: 'food-flavors', label: 'Food & Flavors', ko: '음식 & 맛', emoji: '🍎' },
    { id: 'numbers-math', label: 'Numbers & Math', ko: '숫자 & 수학', emoji: '🔢' }
  ];

  const SB_DATA = {
    subject: [
      { kr: '저', en: 'I / me', rom: 'jeo', particle: '는' },
      { kr: '나', en: 'I / me (casual)', rom: 'na', particle: '는' },
      { kr: '친구', en: 'Friend', rom: 'chingu', particle: '는' },
      { kr: '부모님', en: 'Parents', rom: 'bumonim', particle: '은' },
      { kr: '선생님', en: 'Teacher', rom: 'seonsaengnim', particle: '은' },
      { kr: '우리', en: 'We', rom: 'uri', particle: '는' }
    ],
    when: [
      { kr: '', en: 'Choose when', rom: '' },
      { kr: '어제', en: 'Yesterday', rom: 'eo-je' },
      { kr: '오늘', en: 'Today', rom: 'o-neul' },
      { kr: '내일', en: 'Tomorrow', rom: 'nae-il' },
      { kr: '아침에', en: 'In the morning', rom: 'a-chim-e' },
      { kr: '주말에', en: 'On the weekend', rom: 'ju-mal-e' }
    ],
    whom: [
      { kr: '', en: 'Choose whom', rom: '' },
      { kr: '부모님하고', en: 'With parents', rom: 'bu-mo-nim-ha-go' },
      { kr: '친구하고', en: 'With a friend', rom: 'chin-gu-ha-go' },
      { kr: '혼자', en: 'Alone', rom: 'hon-ja' },
      { kr: '가족하고', en: 'With family', rom: 'ga-jok-ha-go' }
    ],
    where: [
      { kr: '', en: 'Choose where', rom: '' },
      { kr: '집에서', en: 'At home', rom: 'jip-e-seo' },
      { kr: '카페에서', en: 'At a cafe', rom: 'ka-pe-e-seo' },
      { kr: '학교에서', en: 'At school', rom: 'hak-gyo-e-seo' },
      { kr: '식당에서', en: 'At a restaurant', rom: 'sik-dang-e-seo' },
      { kr: '공원에서', en: 'At the park', rom: 'gong-won-e-seo' }
    ],
    object: [
      { kr: '', en: 'Choose an object', rom: '' },
      { kr: '커피', en: 'Coffee', rom: 'keo-pi', particle: '를' },
      { kr: '밥', en: 'Meal / rice', rom: 'bap', particle: '을' },
      { kr: '한국어', en: 'Korean', rom: 'han-gug-eo', particle: '를' },
      { kr: '영화', en: 'Movie', rom: 'yeong-hwa', particle: '를' },
      { kr: '책', en: 'Book', rom: 'chaek', particle: '을' }
    ],
    verb: [
      {
        kr: '마시다',
        en: 'drink',
        rom: 'ma-si-da',
        tenses: {
          present: '마셔요',
          past: '마셨어요',
          future: '마실 거예요',
          'present-ing': '마시고 있어요',
          'past-ing': '마시고 있었어요',
          'future-ing': '마시고 있을 거예요'
        }
      },
      {
        kr: '먹다',
        en: 'eat',
        rom: 'meok-da',
        tenses: {
          present: '먹어요',
          past: '먹었어요',
          future: '먹을 거예요',
          'present-ing': '먹고 있어요',
          'past-ing': '먹고 있었어요',
          'future-ing': '먹고 있을 거예요'
        }
      },
      {
        kr: '공부하다',
        en: 'study',
        rom: 'gong-bu-ha-da',
        tenses: {
          present: '공부해요',
          past: '공부했어요',
          future: '공부할 거예요',
          'present-ing': '공부하고 있어요',
          'past-ing': '공부하고 있었어요',
          'future-ing': '공부하고 있을 거예요'
        }
      },
      {
        kr: '보다',
        en: 'watch / see',
        rom: 'bo-da',
        tenses: {
          present: '봐요',
          past: '봤어요',
          future: '볼 거예요',
          'present-ing': '보고 있어요',
          'past-ing': '보고 있었어요',
          'future-ing': '보고 있을 거예요'
        }
      },
      {
        kr: '만나다',
        en: 'meet',
        rom: 'man-na-da',
        tenses: {
          present: '만나요',
          past: '만났어요',
          future: '만날 거예요',
          'present-ing': '만나고 있어요',
          'past-ing': '만나고 있었어요',
          'future-ing': '만나고 있을 거예요'
        }
      },
      {
        kr: '읽다',
        en: 'read',
        rom: 'ik-da',
        tenses: {
          present: '읽어요',
          past: '읽었어요',
          future: '읽을 거예요',
          'present-ing': '읽고 있어요',
          'past-ing': '읽고 있었어요',
          'future-ing': '읽고 있을 거예요'
        }
      }
    ]
  };

  let state = {
    decks: [],
    mainCategory: 'words', // 'words' | 'grammar' | 'quiz-words' | 'topik' | 'builder' | 'daily'
    activeWordGroup: 'all',
    activeDeckId: null,
    mode: 'study', // 'study' | 'sheet' | 'quiz' | 'match' | 'typing' | 'handwriting' | 'manage'
    filter: 'all',
    direction: 'kr-en',
    cardIndex: 0,
    isFlipped: false,
    sheetPage: 0,
    uiLang: 'en',
    theme: 'light',
    xp: 0,
    userName: 'User',
    topikYears: ['2025', '2024', '2023'],
    activeTopikYear: '2025',
    topikExams: {},
    sbTense: 'past',
    dailySubTab: 'today', // 'today' | 'review' | 'list'
    dailyDate: '',
    dailyWordKeys: [] // array of "deckId::cardId"
  };

  const quizState = {
    filter: 'all',
    direction: 'kr-en',
    questions: [],
    index: 0,
    score: 0,
    answered: false
  };

  const matchState = {
    pairs: [],
    selectedKr: null,
    selectedEn: null,
    matchedIds: new Set(),
    startTime: 0,
    timerId: null
  };

  const typingState = {
    pool: [],
    current: null,
    correct: 0,
    total: 0,
    timeLeft: 60,
    timerId: null,
    started: false
  };

  const hwState = {
    filter: 'all',
    manualIds: new Set(),
    pool: [],
    index: 0,
    correct: 0,
    revealed: false,
    strokes: [],
    currentStroke: null,
    drawing: false,
    penOnly: false
  };

  let topikTimerId = null;
  let topikTimeLeft = 3600;
  let toastTimer = null;

  const els = {};

  function cacheElements() {
    const ids = [
      'toast-banner', 'toast-message', 'sync-status-label',
      'btn-toggle-main-category', 'toggle-category-icon', 'toggle-category-text',
      'btn-open-quiz-words-page', 'btn-open-topik-page', 'btn-open-daily-page', 'btn-open-builder-page',
      'btn-data-menu', 'data-dropdown-panel', 'btn-sync-github', 'btn-export-json', 'input-import-json',
      'btn-toggle-theme', 'theme-toggle-icon', 'theme-toggle-label', 'theme-dropdown-panel',
      'btn-open-ranking', 'btn-open-ranking-mobile', 'header-rank-xp', 'header-rank-xp-mobile',
      'header-user-name', 'header-user-name-mobile',
      'word-main-groups-bar', 'deck-tabs-bar', 'btn-scroll-tabs-left', 'btn-scroll-tabs-right',
      'btn-all-topics-menu', 'all-topics-count-label', 'all-topics-dropdown', 'btn-add-topic',
      'active-deck-banner', 'deck-emoji', 'deck-title', 'deck-stats', 'deck-progress-bar',
      'btn-rename-deck', 'btn-delete-deck-header',
      'btn-mode-study', 'btn-mode-sheet', 'btn-mode-quiz', 'btn-mode-match',
      'btn-mode-typing', 'btn-mode-handwriting', 'btn-mode-hangman', 'btn-mode-manage',
      'view-study', 'view-sheet', 'view-quiz', 'view-match', 'view-typing',
      'view-handwriting', 'view-hangman', 'view-manage', 'view-grammar-test', 'view-builder', 'view-topik', 'view-daily',
      'daily-date-label', 'daily-progress-badge', 'btn-daily-refresh', 'daily-content-container',
      'empty-study-state', 'flashcard-stage', 'flashcard-inner',
      'card-front-lang', 'card-back-lang', 'card-mastered-badge',
      'card-front-img', 'card-back-img', 'card-front-text', 'card-back-text', 'card-back-note',
      'btn-speak-front-slow', 'btn-speak-front-fast', 'btn-speak-back-slow', 'btn-speak-back-fast',
      'btn-prev-card', 'btn-next-card', 'card-counter', 'btn-toggle-mastered',
      'btn-shuffle-cards', 'btn-toggle-direction',
      'sheet-poster-emoji', 'sheet-poster-title', 'btn-sheet-prev-page', 'btn-sheet-next-page',
      'sheet-page-indicator', 'sheet-cards-grid',
      'quiz-count-all', 'quiz-count-mastered', 'select-quiz-direction', 'btn-restart-quiz',
      'quiz-question-container', 'quiz-progress-badge', 'quiz-score-badge', 'quiz-question-text',
      'btn-quiz-speak-slow', 'btn-quiz-speak-fast', 'quiz-options-grid',
      'quiz-feedback-footer', 'quiz-feedback-text', 'btn-quiz-next',
      'quiz-summary-container', 'quiz-final-score-text', 'btn-quiz-play-again',
      'match-pairs-badge', 'match-timer-badge', 'btn-restart-match',
      'match-board-container', 'match-col-kr', 'match-col-en',
      'match-summary-container', 'match-final-time-text', 'btn-match-play-again',
      'typing-timer-badge', 'typing-wpm-badge', 'typing-acc-badge', 'btn-restart-typing',
      'typing-arena-container', 'typing-target-kr', 'typing-target-en',
      'btn-typing-speak-fast', 'btn-toggle-typing-kbd', 'input-typing-box', 'typing-hangul-keyboard',
      'typing-summary-container', 'typing-result-wpm', 'typing-result-words', 'typing-result-acc', 'btn-typing-play-again',
      'hw-count-all', 'hw-count-mastered', 'hw-count-manual', 'btn-hw-open-manual', 'btn-hw-restart',
      'hw-progress-label', 'hw-percent-label', 'hw-progress-bar', 'hw-arena',
      'hw-prompt-en', 'btn-hw-speak', 'hw-canvas', 'hw-canvas-placeholder',
      'btn-hw-undo', 'btn-hw-clear', 'chk-hw-pen-only', 'btn-hw-reveal',
      'hw-answer-box', 'hw-answer-kr', 'hw-answer-note', 'btn-hw-mark-wrong', 'btn-hw-mark-right',
      'hw-summary', 'hw-summary-text', 'btn-hw-play-again',
      'btn-delete-deck', 'input-new-kr', 'input-new-en', 'input-new-note', 'btn-add-card',
      'input-bulk-file', 'input-bulk-list', 'btn-bulk-import', 'manage-cards-list',
      'sb-subject', 'sb-when', 'sb-whom', 'sb-where', 'sb-object', 'sb-verb',
      'sb-tense-group', 'sb-output-kr', 'sb-output-en', 'btn-sb-speak', 'btn-sb-copy', 'btn-sb-reset',
      'topik-active-year-title', 'topik-exam-status', 'input-topik-pdf', 'btn-topik-add-year',
      'btn-topik-set-key', 'btn-topik-start-timer', 'btn-topik-submit-exam',
      'topik-hud-bar', 'topik-timer-badge', 'topik-answered-badge', 'topik-score-badge',
      'topik-loading-box', 'topik-questions-container',
      'topic-modal', 'topic-modal-title', 'input-topic-emoji', 'input-topic-name',
      'topic-group-select-wrap', 'select-topic-word-group', 'btn-cancel-topic-modal', 'btn-save-topic-modal',
      'hw-manual-modal', 'btn-hw-close-manual', 'btn-hw-manual-all', 'btn-hw-manual-none',
      'hw-manual-list', 'btn-hw-apply-manual',
      'ranking-modal', 'live-sync-status-text', 'btn-close-ranking-modal',
      'ranking-leaderboard-list', 'btn-force-live-sync',
      'btn-toggle-ui-lang', 'ui-lang-label'
    ];
    ids.forEach((id) => {
      els[toCamel(id)] = document.getElementById(id);
    });
  }

  function toCamel(str) {
    return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  }

  function showToast(msg) {
    if (!els.toastBanner || !els.toastMessage) return;
    els.toastMessage.textContent = msg;
    els.toastBanner.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastBanner.classList.add('hidden');
    }, 2400);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function saveState() {
    try {
      const toSave = {
        decks: state.decks,
        mainCategory: state.mainCategory,
        activeWordGroup: state.activeWordGroup,
        activeDeckId: state.activeDeckId,
        direction: state.direction,
        uiLang: state.uiLang,
        theme: state.theme,
        xp: state.xp,
        userName: state.userName,
        topikYears: state.topikYears,
        activeTopikYear: state.activeTopikYear,
        dailySubTab: state.dailySubTab,
        dailyDate: state.dailyDate,
        dailyWordKeys: state.dailyWordKeys
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.warn('Could not save state:', e);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = { ...state, ...parsed };
      }
    } catch (e) {
      console.warn('Could not load state:', e);
    }
    if (!Array.isArray(state.decks) || state.decks.length === 0) {
      state.decks = JSON.parse(JSON.stringify(DEFAULT_DECKS));
    }
    if (!Array.isArray(state.topikYears) || state.topikYears.length === 0) {
      state.topikYears = ['2025', '2024', '2023'];
    }
  }

  function normalizeCategory(d) {
    if (!d) return 'words';
    if (d.isGrammar === true) return 'grammar';
    if (d.isQuiz === true || d.isQuizWords === true) return 'quiz-words';
    const raw = String(d.category || d.mainCategory || d.type || d.section || d.kind || '').trim().toLowerCase();
    if (raw === 'grammar' || raw.includes('gram')) return 'grammar';
    if (raw === 'quiz-words' || raw === 'quizwords' || raw === 'quiz_words' || raw === 'quiz' || raw.includes('quiz')) return 'quiz-words';
    return 'words';
  }

  async function syncFromGitHub(silent = false) {
    try {
      const res = await fetch(`${GITHUB_DECKS_URL}?t=${Date.now()}`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const incoming = Array.isArray(data) ? data : (Array.isArray(data.decks) ? data.decks : null);
      if (incoming && incoming.length > 0) {
        state.decks = incoming.map((d, i) => ({
          id: d.id || `deck-${i}-${Date.now()}`,
          title: d.title || d.name || `Topic ${i + 1}`,
          emoji: d.emoji || '📚',
          category: normalizeCategory(d),
          group: d.group || d.wordGroup || 'daily-life',
          cards: Array.isArray(d.cards) ? d.cards.map((c, j) => ({
            id: c.id || `c-${i}-${j}`,
            kr: c.kr || c.korean || '',
            en: c.en || c.english || '',
            note: c.note || c.pronunciation || '',
            mastered: Boolean(c.mastered)
          })) : []
        }));
        ensureActiveDeck();
        saveState();
        renderAll();
        if (els.syncStatusLabel) {
          els.syncStatusLabel.textContent = `Synced with GitHub (${state.decks.length} topics)`;
        }
        if (!silent) showToast(`Synced ${state.decks.length} topics!`);
      }
    } catch (e) {
      if (els.syncStatusLabel) {
        els.syncStatusLabel.textContent = `Local mode (${state.decks.length} topics)`;
      }
      if (!silent) showToast('Using local decks (no remote decks.json found)');
    }
  }

  function applyTheme(theme) {
    state.theme = theme || 'light';
    const html = document.documentElement;
    html.classList.remove('dark', 'theme-khmer-royal', 'theme-khmer-angkor', 'theme-cherry-blossom');
    let icon = '☀️';
    let label = 'Light';
    if (state.theme === 'dark') {
      html.classList.add('dark');
      icon = '🌙';
      label = 'Dark';
    } else if (state.theme === 'khmer-royal') {
      html.classList.add('theme-khmer-royal');
      icon = '🏛️';
      label = 'Royal';
    } else if (state.theme === 'khmer-angkor') {
      html.classList.add('theme-khmer-angkor');
      icon = '🪷';
      label = 'Angkor';
    } else if (state.theme === 'cherry-blossom') {
      html.classList.add('theme-cherry-blossom');
      icon = '🌸';
      label = 'Blossom';
    }
    if (els.themeToggleIcon) els.themeToggleIcon.textContent = icon;
    if (els.themeToggleLabel) els.themeToggleLabel.textContent = label;
    saveState();
  }

  function updateXP(amount) {
    state.xp = (Number(state.xp) || 0) + amount;
    if (els.headerRankXp) els.headerRankXp.textContent = `${state.xp} XP`;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = `${state.xp} XP`;
    saveState();
  }

  function speakKorean(text, rate = 1) {
    if (!text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ko-KR';
      utter.rate = rate;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn('TTS error:', e);
    }
  }

  function makeCardIllustration(text) {
    const first = (text || '한').trim().charAt(0) || '한';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="28" fill="#f7f1e3"/>
      <circle cx="92" cy="28" r="10" fill="#f9a8d4" opacity="0.7"/>
      <circle cx="60" cy="54" r="24" fill="#fde68a"/>
      <circle cx="52" cy="50" r="3" fill="#1e293b"/>
      <circle cx="68" cy="50" r="3" fill="#1e293b"/>
      <path d="M51 62 Q60 70 69 62" stroke="#e11d48" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M32 104 C36 82, 84 82, 88 104 Z" fill="#60a5fa"/>
      <text x="60" y="114" font-size="10" text-anchor="middle" fill="#64748b" font-family="sans-serif">${escapeHtml(first)}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function getVisibleDecks() {
    if (state.mainCategory === 'grammar') {
      return state.decks.filter((d) => normalizeCategory(d) === 'grammar');
    }
    if (state.mainCategory === 'quiz-words') {
      return state.decks.filter((d) => normalizeCategory(d) === 'quiz-words');
    }
    const wordDecks = state.decks.filter((d) => normalizeCategory(d) === 'words');
    if (state.activeWordGroup && state.activeWordGroup !== 'all') {
      return wordDecks.filter((d) => (d.group || 'daily-life') === state.activeWordGroup);
    }
    return wordDecks;
  }

  function getActiveDeck() {
    const visible = getVisibleDecks();
    return visible.find((d) => d.id === state.activeDeckId) || visible[0] || null;
  }

  function ensureActiveDeck() {
    const visible = getVisibleDecks();
    if (!visible.some((d) => d.id === state.activeDeckId)) {
      state.activeDeckId = visible[0] ? visible[0].id : null;
    }
  }

  function getFilteredCards(deck) {
    if (!deck || !Array.isArray(deck.cards)) return [];
    if (state.filter === 'learning') return deck.cards.filter((c) => !c.mastered);
    if (state.filter === 'mastered') return deck.cards.filter((c) => c.mastered);
    return deck.cards;
  }

  function updateHeaderButtons() {
    if (els.headerRankXp) els.headerRankXp.textContent = `${state.xp} XP`;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = `${state.xp} XP`;
    if (els.headerUserName) els.headerUserName.textContent = state.userName || 'User';
    if (els.headerUserNameMobile) els.headerUserNameMobile.textContent = state.userName || 'User';

    // Reset main nav button styles
    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.className = 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold shadow-2xs transition cursor-pointer ';
      const isMainWordsOrGrammar = state.mainCategory === 'words' || state.mainCategory === 'grammar';
      if (isMainWordsOrGrammar) {
        els.btnToggleMainCategory.className += 'bg-indigo-600 hover:bg-indigo-700 text-white';
      } else {
        els.btnToggleMainCategory.className += 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200';
      }
      if (state.mainCategory === 'grammar') {
        if (els.toggleCategoryIcon) els.toggleCategoryIcon.textContent = '📚';
        if (els.toggleCategoryText) els.toggleCategoryText.textContent = state.uiLang === 'ko' ? '단어 모드로 전환' : 'Switch to Words';
      } else {
        if (els.toggleCategoryIcon) els.toggleCategoryIcon.textContent = '📐';
        if (els.toggleCategoryText) els.toggleCategoryText.textContent = state.uiLang === 'ko' ? '문법 모드로 전환' : 'Switch to Grammar';
      }
    }

    if (els.btnOpenQuizWordsPage) {
      const active = state.mainCategory === 'quiz-words';
      els.btnOpenQuizWordsPage.className = `shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-2xs transition cursor-pointer ${
        active ? 'bg-purple-600 text-white' : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200'
      }`;
    }

    if (els.btnOpenTopikPage) {
      const active = state.mainCategory === 'topik';
      els.btnOpenTopikPage.className = `hidden shrink-0 whitespace-nowrap items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-2xs transition cursor-pointer ${
        active ? 'bg-amber-600 text-white' : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
      }`;
    }

    if (els.btnOpenDailyPage) {
      const active = state.mainCategory === 'daily';
      els.btnOpenDailyPage.className = `shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-2xs transition cursor-pointer ${
        active ? 'bg-sky-600 text-white' : 'bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200'
      }`;
    }

    if (els.btnOpenBuilderPage) {
      const active = state.mainCategory === 'builder';
      els.btnOpenBuilderPage.className = `shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-2xs transition cursor-pointer ${
        active ? 'bg-emerald-600 text-white' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
      }`;
    }

    if (els.uiLangLabel) {
      els.uiLangLabel.textContent = state.uiLang === 'ko' ? '한' : 'EN';
    }
  }

  function renderWordMainGroupsBar() {
    if (!els.wordMainGroupsBar) return;
    if (
      state.mainCategory === 'grammar' ||
      state.mainCategory === 'quiz-words' ||
      state.mainCategory === 'topik' ||
      state.mainCategory === 'daily' ||
      state.mainCategory === 'builder'
    ) {
      els.wordMainGroupsBar.classList.add('hidden');
      return;
    }
    els.wordMainGroupsBar.classList.remove('hidden');
    els.wordMainGroupsBar.innerHTML = WORD_GROUPS.map((g) => {
      const active = state.activeWordGroup === g.id;
      const label = state.uiLang === 'ko' ? g.ko : g.label;
      return `<button type="button" data-word-group="${g.id}" class="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
        active
          ? 'bg-slate-900 text-white border-slate-900'
          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
      }">${g.emoji} ${escapeHtml(label)}</button>`;
    }).join('');
  }

  function renderTabsBar() {
    const bar = els.deckTabsBar;
    if (!bar) return;
    const tabsRow = bar.parentElement;
    if (state.mainCategory === 'builder' || state.mainCategory === 'daily') {
      if (tabsRow) tabsRow.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    if (tabsRow) tabsRow.classList.remove('hidden');
    bar.innerHTML = '';

    if (state.mainCategory === 'topik') {
      state.topikYears.forEach((yr) => {
        const active = state.activeTopikYear === yr;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
          active
            ? 'bg-amber-600 text-white border-amber-600'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
        }`;
        btn.textContent = `TOPIK ${yr}`;
        btn.addEventListener('click', () => {
          state.activeTopikYear = yr;
          saveState();
          renderTabsBar();
          renderTopikExam();
        });
        bar.appendChild(btn);
      });
      if (els.allTopicsCountLabel) {
        els.allTopicsCountLabel.textContent = `Years (${state.topikYears.length})`;
      }
      return;
    }

    const decks = getVisibleDecks();
    if (els.allTopicsCountLabel) {
      els.allTopicsCountLabel.textContent = state.uiLang === 'ko'
        ? `전체 주제 (${decks.length})`
        : `All Topics (${decks.length})`;
    }

    if (els.allTopicsDropdown) {
      els.allTopicsDropdown.innerHTML = decks.map((d) => `
        <button type="button" data-pick-deck="${d.id}" class="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer ${
          d.id === state.activeDeckId ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'
        }">
          <span class="truncate">${escapeHtml(d.emoji || '📚')} ${escapeHtml(d.title)}</span>
          <span class="text-[10px] opacity-60">${d.cards.length}</span>
        </button>
      `).join('');
    }

    decks.forEach((d) => {
      const active = d.id === state.activeDeckId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
        active
          ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
      }`;
      btn.textContent = `${d.title} (${d.cards.length})`;
      btn.addEventListener('click', () => {
        state.activeDeckId = d.id;
        state.cardIndex = 0;
        state.isFlipped = false;
        saveState();
        renderTabsBar();
        renderActiveDeck();
      });
      bar.appendChild(btn);
    });
  }

  function renderActiveDeck() {
    if (state.mainCategory === 'daily') {
      if (els.activeDeckBanner) els.activeDeckBanner.classList.add('hidden');
      if (els.viewTopik) els.viewTopik.classList.add('hidden');
      if (els.viewBuilder) els.viewBuilder.classList.add('hidden');
      [els.viewStudy, els.viewSheet, els.viewQuiz, els.viewMatch, els.viewTyping, els.viewHandwriting, els.viewHangman, els.viewManage, els.viewGrammarTest].forEach((el) => {
        if (el) el.classList.add('hidden');
      });
      if (els.viewDaily) els.viewDaily.classList.remove('hidden');
      renderDailyView();
      return;
    }
    if (els.viewDaily) els.viewDaily.classList.add('hidden');

    if (state.mainCategory === 'builder') {
      if (els.activeDeckBanner) els.activeDeckBanner.classList.add('hidden');
      if (els.viewTopik) els.viewTopik.classList.add('hidden');
      [els.viewStudy, els.viewSheet, els.viewQuiz, els.viewMatch, els.viewTyping, els.viewHandwriting, els.viewHangman, els.viewManage, els.viewGrammarTest].forEach((el) => {
        if (el) el.classList.add('hidden');
      });
      if (els.viewBuilder) els.viewBuilder.classList.remove('hidden');
      renderSentenceBuilder();
      return;
    }
    if (els.viewBuilder) els.viewBuilder.classList.add('hidden');

    if (state.mainCategory === 'topik') {
      if (els.activeDeckBanner) els.activeDeckBanner.classList.add('hidden');
      [els.viewStudy, els.viewSheet, els.viewQuiz, els.viewMatch, els.viewTyping, els.viewHandwriting, els.viewHangman, els.viewManage, els.viewGrammarTest].forEach((el) => {
        if (el) el.classList.add('hidden');
      });
      if (els.viewTopik) els.viewTopik.classList.remove('hidden');
      renderTopikExam();
      return;
    }

    if (els.viewTopik) els.viewTopik.classList.add('hidden');
    if (els.activeDeckBanner) els.activeDeckBanner.classList.remove('hidden');

    ensureActiveDeck();
    const deck = getActiveDeck();
    if (!deck) {
      if (els.deckTitle) els.deckTitle.textContent = 'No topics yet';
      if (els.deckStats) els.deckStats.textContent = 'Click + New Topic to start';
      return;
    }

    const total = deck.cards.length;
    const mastered = deck.cards.filter((c) => c.mastered).length;
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

    if (els.deckEmoji) els.deckEmoji.textContent = deck.emoji || '📚';
    if (els.deckTitle) els.deckTitle.textContent = deck.title;
    if (els.deckStats) {
      els.deckStats.textContent = state.uiLang === 'ko'
        ? `${total}개 • ${mastered}개 암기 완료 (${pct}%)`
        : `${total} items • ${mastered} mastered (${pct}%)`;
    }
    if (els.deckProgressBar) els.deckProgressBar.style.width = `${pct}%`;

    // Hide handwriting in grammar mode
    if (els.btnModeHandwriting) {
      if (state.mainCategory === 'grammar') {
        els.btnModeHandwriting.classList.add('hidden');
        if (state.mode === 'handwriting') state.mode = 'study';
      } else {
        els.btnModeHandwriting.classList.remove('hidden');
      }
    }

    // Mode tab styling
    const modeMap = {
      study: els.btnModeStudy,
      sheet: els.btnModeSheet,
      quiz: els.btnModeQuiz,
      match: els.btnModeMatch,
      typing: els.btnModeTyping,
      handwriting: els.btnModeHandwriting,
      manage: els.btnModeManage
    };
    Object.entries(modeMap).forEach(([key, btn]) => {
      if (!btn) return;
      if (key === state.mode) {
        btn.className = 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center';
      } else {
        btn.className = 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
      }
    });

    // Show active view
    const viewMap = {
      study: els.viewStudy,
      sheet: els.viewSheet,
      quiz: els.viewQuiz,
      match: els.viewMatch,
      typing: els.viewTyping,
      handwriting: els.viewHandwriting,
      manage: els.viewManage
    };
    Object.entries(viewMap).forEach(([key, sec]) => {
      if (!sec) return;
      sec.classList.toggle('hidden', key !== state.mode);
    });

    if (state.mode === 'study') renderStudyCard(deck);
    else if (state.mode === 'sheet') renderVisualSheet(deck);
    else if (state.mode === 'quiz') startQuiz(deck);
    else if (state.mode === 'match') startMatch(deck);
    else if (state.mode === 'typing') startTyping(deck);
    else if (state.mode === 'handwriting') startHandwriting(deck);
    else if (state.mode === 'manage') renderManageList(deck);
  }

  function renderStudyCard(deck) {
    const allCount = deck.cards.length;
    const learningCount = deck.cards.filter((c) => !c.mastered).length;
    const masteredCount = deck.cards.filter((c) => c.mastered).length;

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const f = btn.dataset.filter;
      const active = f === state.filter;
      btn.className = `filter-btn px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
        active ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
      }`;
      if (f === 'all') btn.textContent = state.uiLang === 'ko' ? `전체 (${allCount})` : `All (${allCount})`;
      if (f === 'learning') btn.textContent = state.uiLang === 'ko' ? `학습 중 (${learningCount})` : `Learning (${learningCount})`;
      if (f === 'mastered') btn.textContent = state.uiLang === 'ko' ? `암기 완료 (${masteredCount})` : `Mastered (${masteredCount})`;
    });

    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent = state.direction === 'kr-en'
        ? (state.uiLang === 'ko' ? '⇄ 한국어 → 영어' : '⇄ Korean → English')
        : (state.uiLang === 'ko' ? '⇄ 영어 → 한국어' : '⇄ English → Korean');
    }

    const cards = getFilteredCards(deck);
    if (cards.length === 0) {
      if (els.emptyStudyState) els.emptyStudyState.classList.remove('hidden');
      if (els.flashcardStage) els.flashcardStage.classList.add('hidden');
      if (els.cardCounter) els.cardCounter.textContent = '0 / 0';
      return;
    }

    if (els.emptyStudyState) els.emptyStudyState.classList.add('hidden');
    if (els.flashcardStage) els.flashcardStage.classList.remove('hidden');

    if (state.cardIndex >= cards.length) state.cardIndex = 0;
    if (state.cardIndex < 0) state.cardIndex = cards.length - 1;
    const card = cards[state.cardIndex];

    const isKrFront = state.direction === 'kr-en';
    if (els.cardFrontLang) els.cardFrontLang.textContent = isKrFront ? 'KOREAN' : 'ENGLISH';
    if (els.cardBackLang) els.cardBackLang.textContent = isKrFront ? 'ENGLISH MEANING' : 'KOREAN';
    if (els.cardFrontText) els.cardFrontText.textContent = isKrFront ? card.kr : card.en;
    if (els.cardBackText) els.cardBackText.textContent = isKrFront ? card.en : card.kr;
    if (els.cardBackNote) els.cardBackNote.textContent = card.note || '';

    const img = makeCardIllustration(card.kr);
    if (els.cardFrontImg) els.cardFrontImg.src = img;
    if (els.cardBackImg) els.cardBackImg.src = img;

    if (els.cardMasteredBadge) els.cardMasteredBadge.classList.toggle('hidden', !card.mastered);
    if (els.btnToggleMastered) {
      els.btnToggleMastered.textContent = card.mastered ? '↩ Unmark' : '✓ Mark Mastered';
    }
    if (els.cardCounter) els.cardCounter.textContent = `${state.cardIndex + 1} / ${cards.length}`;
    if (els.flashcardInner) {
      els.flashcardInner.style.transform = state.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
      els.flashcardInner.style.transformStyle = 'preserve-3d';
      els.flashcardInner.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
    }
  }

  function renderVisualSheet(deck) {
    const perPage = 12;
    const totalPages = Math.max(1, Math.ceil(deck.cards.length / perPage));
    if (state.sheetPage >= totalPages) state.sheetPage = totalPages - 1;
    if (state.sheetPage < 0) state.sheetPage = 0;

    if (els.sheetPosterEmoji) els.sheetPosterEmoji.textContent = deck.emoji || '📚';
    if (els.sheetPosterTitle) els.sheetPosterTitle.textContent = deck.title;
    if (els.sheetPageIndicator) els.sheetPageIndicator.textContent = `${state.sheetPage + 1} / ${totalPages}`;

    const slice = deck.cards.slice(state.sheetPage * perPage, (state.sheetPage + 1) * perPage);
    if (els.sheetCardsGrid) {
      els.sheetCardsGrid.innerHTML = slice.map((c) => `
        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="font-kr text-base font-black text-slate-900 truncate">${escapeHtml(c.kr)}</p>
            <p class="text-xs font-semibold text-slate-600 truncate">${escapeHtml(c.en)}</p>
            ${c.note ? `<p class="text-[11px] text-rose-500 truncate">${escapeHtml(c.note)}</p>` : ''}
          </div>
          <button type="button" data-sheet-speak="${escapeHtml(c.kr)}" class="shrink-0 w-8 h-8 rounded-lg bg-white border border-slate-200 text-sm cursor-pointer">🔊</button>
        </div>
      `).join('');
    }
  }

  function startQuiz(deck) {
    const allCards = deck.cards || [];
    const masteredCards = allCards.filter((c) => c.mastered);
    if (els.quizCountAll) els.quizCountAll.textContent = allCards.length;
    if (els.quizCountMastered) els.quizCountMastered.textContent = masteredCards.length;

    const pool = quizState.filter === 'mastered' && masteredCards.length >= 2 ? masteredCards : allCards;
    quizState.questions = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
    quizState.index = 0;
    quizState.score = 0;
    quizState.answered = false;

    if (els.quizSummaryContainer) els.quizSummaryContainer.classList.add('hidden');
    if (els.quizQuestionContainer) els.quizQuestionContainer.classList.remove('hidden');
    renderQuizQuestion(deck);
  }

  function renderQuizQuestion(deck) {
    if (quizState.index >= quizState.questions.length) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.add('hidden');
      if (els.quizSummaryContainer) els.quizSummaryContainer.classList.remove('hidden');
      if (els.quizFinalScoreText) {
        els.quizFinalScoreText.textContent = `You scored ${quizState.score} / ${quizState.questions.length}!`;
      }
      return;
    }

    const q = quizState.questions[quizState.index];
    const dir = quizState.direction === 'mixed'
      ? (Math.random() > 0.5 ? 'kr-en' : 'en-kr')
      : quizState.direction;

    if (els.quizProgressBadge) els.quizProgressBadge.textContent = `Question ${quizState.index + 1} / ${quizState.questions.length}`;
    if (els.quizScoreBadge) els.quizScoreBadge.textContent = `Score: ${quizState.score} / ${quizState.index}`;
    if (els.quizQuestionText) els.quizQuestionText.textContent = dir === 'kr-en' ? q.kr : q.en;
    if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.add('hidden');
    quizState.answered = false;

    const distractors = deck.cards
      .filter((c) => c.id !== q.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [q, ...distractors].sort(() => Math.random() - 0.5);

    if (els.quizOptionsGrid) {
      els.quizOptionsGrid.innerHTML = options.map((opt) => `
        <button type="button" data-opt-id="${opt.id}" class="quiz-opt-btn p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-xs sm:text-sm font-bold text-slate-800 transition cursor-pointer text-left">
          ${escapeHtml(dir === 'kr-en' ? opt.en : opt.kr)}
        </button>
      `).join('');

      els.quizOptionsGrid.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (quizState.answered) return;
          quizState.answered = true;
          const ok = btn.dataset.optId === q.id;
          if (ok) {
            quizState.score++;
            updateXP(5);
            btn.className = 'quiz-opt-btn p-3.5 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-xs sm:text-sm font-bold text-emerald-800 text-left';
            if (els.quizFeedbackText) els.quizFeedbackText.textContent = '✓ Correct! (+5 XP)';
          } else {
            btn.className = 'quiz-opt-btn p-3.5 rounded-xl border-2 border-rose-500 bg-rose-50 text-xs sm:text-sm font-bold text-rose-800 text-left';
            if (els.quizFeedbackText) els.quizFeedbackText.textContent = `✗ Answer: ${dir === 'kr-en' ? q.en : q.kr}`;
          }
          if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.remove('hidden');
        });
      });
    }
  }

  function startMatch(deck) {
    clearInterval(matchState.timerId);
    matchState.pairs = [...deck.cards].sort(() => Math.random() - 0.5).slice(0, 6);
    matchState.selectedKr = null;
    matchState.selectedEn = null;
    matchState.matchedIds = new Set();
    matchState.startTime = Date.now();

    if (els.matchSummaryContainer) els.matchSummaryContainer.classList.add('hidden');
    if (els.matchBoardContainer) els.matchBoardContainer.classList.remove('hidden');
    if (els.matchPairsBadge) els.matchPairsBadge.textContent = `Matched: 0 / ${matchState.pairs.length}`;

    const krList = [...matchState.pairs].sort(() => Math.random() - 0.5);
    const enList = [...matchState.pairs].sort(() => Math.random() - 0.5);

    if (els.matchColKr) {
      els.matchColKr.innerHTML = krList.map((c) => `
        <button type="button" data-match-kr="${c.id}" class="match-kr-btn w-full p-3 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 font-kr text-sm font-bold cursor-pointer">${escapeHtml(c.kr)}</button>
      `).join('');
    }
    if (els.matchColEn) {
      els.matchColEn.innerHTML = enList.map((c) => `
        <button type="button" data-match-en="${c.id}" class="match-en-btn w-full p-3 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 text-xs sm:text-sm font-bold cursor-pointer">${escapeHtml(c.en)}</button>
      `).join('');
    }

    matchState.timerId = setInterval(() => {
      const sec = ((Date.now() - matchState.startTime) / 1000).toFixed(1);
      if (els.matchTimerBadge) els.matchTimerBadge.textContent = `⏱️ ${sec}s`;
    }, 100);
  }

  function startTyping(deck) {
    clearInterval(typingState.timerId);
    typingState.pool = [...(deck.cards || [])].sort(() => Math.random() - 0.5);
    typingState.correct = 0;
    typingState.total = 0;
    typingState.timeLeft = 60;
    typingState.started = false;

    if (els.typingSummaryContainer) els.typingSummaryContainer.classList.add('hidden');
    if (els.typingArenaContainer) els.typingArenaContainer.classList.remove('hidden');
    if (els.typingTimerBadge) els.typingTimerBadge.textContent = '⏱️ 60s';
    if (els.typingWpmBadge) els.typingWpmBadge.textContent = '⚡ 0 WPM';
    if (els.typingAccBadge) els.typingAccBadge.textContent = '🎯 100% Acc';
    if (els.inputTypingBox) els.inputTypingBox.value = '';
    nextTypingWord();
  }

  function nextTypingWord() {
    if (typingState.pool.length === 0) return;
    typingState.current = typingState.pool[Math.floor(Math.random() * typingState.pool.length)];
    if (els.typingTargetKr) els.typingTargetKr.textContent = typingState.current.kr;
    if (els.typingTargetEn) els.typingTargetEn.textContent = typingState.current.en;
  }

  // ===== HANDWRITING =====
  function startHandwriting(deck) {
    const allCards = deck.cards || [];
    const masteredCards = allCards.filter((c) => c.mastered);
    if (els.hwCountAll) els.hwCountAll.textContent = allCards.length;
    if (els.hwCountMastered) els.hwCountMastered.textContent = masteredCards.length;
    if (els.hwCountManual) els.hwCountManual.textContent = hwState.manualIds.size;

    document.querySelectorAll('.hw-filter-btn').forEach((btn) => {
      const f = btn.dataset.hwFilter;
      const active = f === hwState.filter;
      btn.className = `hw-filter-btn px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
        active ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
      }`;
    });

    if (els.btnHwOpenManual) {
      els.btnHwOpenManual.classList.toggle('hidden', hwState.filter !== 'manual');
    }

    let pool = allCards;
    if (hwState.filter === 'mastered') pool = masteredCards;
    else if (hwState.filter === 'manual') pool = allCards.filter((c) => hwState.manualIds.has(c.id));

    hwState.pool = [...pool].sort(() => Math.random() - 0.5);
    hwState.index = 0;
    hwState.correct = 0;
    hwState.revealed = false;

    if (els.hwSummary) els.hwSummary.classList.add('hidden');
    if (els.hwArena) els.hwArena.classList.remove('hidden');
    renderHwCard();
    setTimeout(resizeHwCanvas, 30);
  }

  function renderHwCard() {
    const total = hwState.pool.length;
    const pct = total > 0 ? Math.round((hwState.index / total) * 100) : 0;
    if (els.hwProgressLabel) els.hwProgressLabel.textContent = `${Math.min(hwState.index + 1, total)} / ${total}`;
    if (els.hwPercentLabel) els.hwPercentLabel.textContent = `${pct}% done`;
    if (els.hwProgressBar) els.hwProgressBar.style.width = `${pct}%`;

    if (total === 0) {
      if (els.hwPromptEn) els.hwPromptEn.textContent = 'No words in this selection';
      return;
    }

    if (hwState.index >= total) {
      if (els.hwArena) els.hwArena.classList.add('hidden');
      if (els.hwSummary) els.hwSummary.classList.remove('hidden');
      if (els.hwSummaryText) {
        els.hwSummaryText.textContent = `Done! You got ${hwState.correct} / ${total} right.`;
      }
      return;
    }

    const card = hwState.pool[hwState.index];
    if (els.hwPromptEn) els.hwPromptEn.textContent = card.en;
    if (els.hwAnswerKr) els.hwAnswerKr.textContent = card.kr;
    if (els.hwAnswerNote) els.hwAnswerNote.textContent = card.note || '';
    if (els.hwAnswerBox) els.hwAnswerBox.classList.add('hidden');
    hwState.revealed = false;
    clearHwCanvas();
  }

  function resizeHwCanvas() {
    const canvas = els.hwCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    redrawHwCanvas();
  }

  function redrawHwCanvas() {
    const canvas = els.hwCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    const isDark = document.documentElement.classList.contains('dark');
    ctx.strokeStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    hwState.strokes.forEach((stroke) => {
      if (stroke.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    });
    if (els.hwCanvasPlaceholder) {
      els.hwCanvasPlaceholder.classList.toggle('hidden', hwState.strokes.length > 0);
    }
  }

  function clearHwCanvas() {
    hwState.strokes = [];
    redrawHwCanvas();
  }

  function initHwCanvasEvents() {
    const canvas = els.hwCanvas;
    if (!canvas) return;
    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (hwState.penOnly && e.pointerType === 'touch') return;
      hwState.drawing = true;
      canvas.setPointerCapture(e.pointerId);
      const p = getPos(e);
      hwState.currentStroke = [p];
      hwState.strokes.push(hwState.currentStroke);
      redrawHwCanvas();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!hwState.drawing || !hwState.currentStroke) return;
      if (hwState.penOnly && e.pointerType === 'touch') return;
      hwState.currentStroke.push(getPos(e));
      redrawHwCanvas();
    });
    const endStroke = () => {
      hwState.drawing = false;
      hwState.currentStroke = null;
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);
    window.addEventListener('resize', resizeHwCanvas);
  }

  // ===== DAILY STUDY =====
  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function generateDailyWords(forceNew = false) {
    const today = getTodayKey();
    if (!forceNew && state.dailyDate === today && Array.isArray(state.dailyWordKeys) && state.dailyWordKeys.length >= 20) {
      return;
    }
    const wordDecks = state.decks.filter((d) => normalizeCategory(d) === 'words');
    const candidates = [];
    wordDecks.forEach((deck) => {
      (deck.cards || []).forEach((card) => {
        if (!card.mastered) {
          candidates.push(`${deck.id}::${card.id}`);
        }
      });
    });

    if (forceNew || state.dailyDate !== today || !Array.isArray(state.dailyWordKeys)) {
      candidates.sort(() => Math.random() - 0.5);
      state.dailyDate = today;
      state.dailyWordKeys = candidates.slice(0, 20);
      saveState();
      return;
    }

    // Keep valid existing keys and top up to 20 if more unmastered words exist
    const validSet = new Set(candidates);
    const kept = state.dailyWordKeys.filter((k) => validSet.has(k));
    if (kept.length < 20) {
      const remaining = candidates.filter((k) => !kept.includes(k)).sort(() => Math.random() - 0.5);
      state.dailyWordKeys = [...kept, ...remaining.slice(0, 20 - kept.length)];
      saveState();
    } else if (kept.length !== state.dailyWordKeys.length) {
      state.dailyWordKeys = kept.slice(0, 20);
      saveState();
    }
  }

  function getDailyWordItems() {
    generateDailyWords(false);
    const items = [];
    (state.dailyWordKeys || []).forEach((key) => {
      const [deckId, cardId] = String(key).split('::');
      const deck = state.decks.find((d) => d.id === deckId);
      const card = deck ? (deck.cards || []).find((c) => c.id === cardId) : null;
      if (deck && card) {
        items.push({ key, deck, card });
      }
    });
    return items;
  }

  function renderDailyView() {
    const items = getDailyWordItems();
    const masteredItems = items.filter((x) => x.card.mastered);
    const unmasteredItems = items.filter((x) => !x.card.mastered);

    if (els.dailyDateLabel) {
      els.dailyDateLabel.textContent = `${state.dailyDate} • ${items.length} random words from your Words tab`;
    }
    if (els.dailyProgressBadge) {
      els.dailyProgressBadge.textContent = `${masteredItems.length} / ${items.length} mastered`;
    }

    document.querySelectorAll('.daily-subtab-btn').forEach((btn) => {
      const active = btn.dataset.dailyTab === state.dailySubTab;
      btn.className = `daily-subtab-btn shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
        active ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
      }`;
    });

    const container = els.dailyContentContainer;
    if (!container) return;

    const renderRow = (item) => `
      <div class="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <p class="font-kr text-base font-black text-slate-900 truncate">${escapeHtml(item.card.kr)}</p>
            <span class="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-500 truncate">${escapeHtml(item.deck.title)}</span>
          </div>
          <p class="text-xs font-semibold text-slate-600 truncate">${escapeHtml(item.card.en)}</p>
          ${item.card.note ? `<p class="text-[11px] text-rose-500 truncate">${escapeHtml(item.card.note)}</p>` : ''}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-daily-speak="${escapeHtml(item.card.kr)}" class="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-sm cursor-pointer" title="Listen">🔊</button>
          <button type="button" data-daily-toggle="${escapeHtml(item.key)}" class="px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
            item.card.mastered
              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
              : 'bg-slate-900 hover:bg-slate-800 text-white'
          }">${item.card.mastered ? '✓ Mastered' : 'Mark Done'}</button>
        </div>
      </div>
    `;

    if (items.length === 0) {
      container.innerHTML = `
        <div class="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs font-semibold text-slate-500">
          No unmastered words left in your Words tab!
        </div>`;
      return;
    }

    if (state.dailySubTab === 'today') {
      container.innerHTML = unmasteredItems.length > 0
        ? unmasteredItems.map(renderRow).join('')
        : `<div class="bg-white border border-dashed border-emerald-300 rounded-2xl p-8 text-center text-sm font-bold text-emerald-700">🎉 You mastered all ${items.length} words for today!</div>`;
    } else if (state.dailySubTab === 'review') {
      container.innerHTML = masteredItems.length > 0
        ? masteredItems.map(renderRow).join('')
        : `<div class="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs font-semibold text-slate-500">No mastered words to review yet. Mark words done in Words of the Day!</div>`;
    } else {
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <p class="text-xs font-extrabold text-slate-800">Not Yet Mastered (${unmasteredItems.length})</p>
            ${unmasteredItems.length > 0
              ? unmasteredItems.map((item) => `
                  <div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 last:border-0 text-xs">
                    <span class="font-kr font-bold text-slate-900 truncate">${escapeHtml(item.card.kr)}</span>
                    <span class="text-slate-500 truncate">${escapeHtml(item.card.en)}</span>
                  </div>`).join('')
              : `<p class="text-[11px] text-slate-400">All done!</p>`}
          </div>
          <div class="bg-white border border-emerald-200 rounded-2xl p-3.5 space-y-2">
            <p class="text-xs font-extrabold text-emerald-700">Mastered (${masteredItems.length})</p>
            ${masteredItems.length > 0
              ? masteredItems.map((item) => `
                  <div class="flex items-center justify-between gap-2 py-1.5 border-b border-emerald-50 last:border-0 text-xs">
                    <span class="font-kr font-bold text-emerald-900 truncate">${escapeHtml(item.card.kr)}</span>
                    <span class="text-emerald-600 truncate">${escapeHtml(item.card.en)}</span>
                  </div>`).join('')
              : `<p class="text-[11px] text-slate-400">None yet</p>`}
          </div>
        </div>
      `;
    }
  }

  // ===== MANAGE LIST =====
  function renderManageList(deck) {
    if (!els.manageCardsList) return;
    if (!deck || !deck.cards || deck.cards.length === 0) {
      els.manageCardsList.innerHTML = `
        <div class="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs font-semibold text-slate-500">
          No items in this topic yet. Add one above!
        </div>`;
      return;
    }
    els.manageCardsList.innerHTML = deck.cards.map((c, idx) => `
      <div class="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="font-kr text-sm font-black text-slate-900 truncate">${escapeHtml(c.kr)}</p>
          <p class="text-xs font-semibold text-slate-600 truncate">${escapeHtml(c.en)}${c.note ? ` <span class="text-rose-500 font-normal">• ${escapeHtml(c.note)}</span>` : ''}</p>
        </div>
        <button type="button" data-del-card="${idx}" class="shrink-0 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer">Delete</button>
      </div>
    `).join('');
  }

  // ===== SENTENCE BUILDER =====
  function initSentenceBuilder() {
    const fillSelect = (el, list) => {
      if (!el) return;
      el.innerHTML = list.map((item, idx) => {
        const label = item.kr ? `${item.en}: ${item.kr} (${item.rom})` : item.en;
        return `<option value="${idx}">${escapeHtml(label)}</option>`;
      }).join('');
    };

    fillSelect(els.sbSubject, SB_DATA.subject);
    fillSelect(els.sbWhen, SB_DATA.when);
    fillSelect(els.sbWhom, SB_DATA.whom);
    fillSelect(els.sbWhere, SB_DATA.where);
    fillSelect(els.sbObject, SB_DATA.object);
    fillSelect(els.sbVerb, SB_DATA.verb);

    if (els.sbWhen) els.sbWhen.value = '1';
    if (els.sbWhom) els.sbWhom.value = '1';

    [els.sbSubject, els.sbWhen, els.sbWhom, els.sbWhere, els.sbObject, els.sbVerb].forEach((sel) => {
      if (sel) sel.addEventListener('change', renderSentenceBuilder);
    });

    document.querySelectorAll('.sb-tense-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sbTense = btn.dataset.tense || 'past';
        renderSentenceBuilder();
      });
    });

    if (els.btnSbSpeak) {
      els.btnSbSpeak.addEventListener('click', () => {
        const text = els.sbOutputKr?.textContent?.trim();
        if (text) speakKorean(text, 1);
      });
    }
    if (els.btnSbCopy) {
      els.btnSbCopy.addEventListener('click', () => {
        const text = els.sbOutputKr?.textContent?.trim();
        if (!text) return;
        navigator.clipboard?.writeText(text).then(() => showToast('Copied sentence!'));
      });
    }
    if (els.btnSbReset) {
      els.btnSbReset.addEventListener('click', () => {
        if (els.sbSubject) els.sbSubject.value = '0';
        if (els.sbWhen) els.sbWhen.value = '0';
        if (els.sbWhom) els.sbWhom.value = '0';
        if (els.sbWhere) els.sbWhere.value = '0';
        if (els.sbObject) els.sbObject.value = '0';
        if (els.sbVerb) els.sbVerb.value = '0';
        state.sbTense = 'present';
        renderSentenceBuilder();
      });
    }

    renderSentenceBuilder();
  }

  function renderSentenceBuilder() {
    document.querySelectorAll('.sb-tense-btn').forEach((btn) => {
      const active = btn.dataset.tense === state.sbTense;
      btn.className = `sb-tense-btn px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
        active
          ? 'border-violet-600 bg-violet-600 text-white shadow-2xs'
          : 'border-violet-300 bg-white text-violet-900 hover:bg-violet-100'
      }`;
    });

    const subj = SB_DATA.subject[Number(els.sbSubject?.value || 0)] || SB_DATA.subject[0];
    const when = SB_DATA.when[Number(els.sbWhen?.value || 0)] || SB_DATA.when[0];
    const whom = SB_DATA.whom[Number(els.sbWhom?.value || 0)] || SB_DATA.whom[0];
    const where = SB_DATA.where[Number(els.sbWhere?.value || 0)] || SB_DATA.where[0];
    const obj = SB_DATA.object[Number(els.sbObject?.value || 0)] || SB_DATA.object[0];
    const verb = SB_DATA.verb[Number(els.sbVerb?.value || 0)] || SB_DATA.verb[0];

    const partsKr = [];
    const partsEn = [];

    if (subj && subj.kr) {
      partsKr.push(`<span class="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">${escapeHtml(subj.kr + subj.particle)}</span>`);
      partsEn.push(subj.en.split('/')[0].trim());
    }
    if (when && when.kr) {
      partsKr.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">${escapeHtml(when.kr)}</span>`);
      partsEn.push(when.en.toLowerCase());
    }
    if (whom && whom.kr) {
      partsKr.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">${escapeHtml(whom.kr)}</span>`);
      partsEn.push(whom.en.toLowerCase());
    }
    if (where && where.kr) {
      partsKr.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">${escapeHtml(where.kr)}</span>`);
      partsEn.push(where.en.toLowerCase());
    }
    if (obj && obj.kr) {
      partsKr.push(`<span class="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800">${escapeHtml(obj.kr + obj.particle)}</span>`);
      partsEn.push(obj.en.toLowerCase());
    }
    if (verb && verb.tenses) {
      const conj = verb.tenses[state.sbTense] || verb.tenses.present;
      partsKr.push(`<span class="px-1.5 py-0.5 rounded bg-violet-100 text-violet-800">${escapeHtml(conj)}.</span>`);
      partsEn.push(`(${state.sbTense}: ${verb.en})`);
    }

    if (els.sbOutputKr) els.sbOutputKr.innerHTML = partsKr.join(' ');
    if (els.sbOutputEn) els.sbOutputEn.textContent = partsEn.join(' ');
  }

  // ===== TOPIK =====
  function renderTopikExam() {
    const yr = state.activeTopikYear || '2025';
    if (els.topikActiveYearTitle) els.topikActiveYearTitle.textContent = `TOPIK ${yr}`;
    const exam = state.topikExams[yr];
    if (!exam || !exam.questions || exam.questions.length === 0) {
      if (els.topikQuestionsContainer) {
        els.topikQuestionsContainer.innerHTML = `
          <div class="bg-white border border-dashed border-amber-300 rounded-2xl p-10 text-center space-y-2">
            <p class="text-3xl">📄</p>
            <p class="text-sm font-extrabold text-slate-800">No PDF uploaded for TOPIK ${escapeHtml(yr)} yet</p>
            <p class="text-xs text-slate-500">Click <strong>Upload PDF</strong> above to automatically convert your exam PDF into a real interactive test.</p>
          </div>`;
      }
      return;
    }

    if (els.topikQuestionsContainer) {
      els.topikQuestionsContainer.innerHTML = exam.questions.map((q, idx) => `
        <article class="bg-white border border-slate-300 rounded-xl p-4 sm:p-5 space-y-3 shadow-2xs">
          <div class="flex items-start gap-2">
            <span class="font-extrabold text-slate-900 text-sm">${escapeHtml(q.number || idx + 1)}.</span>
            <p class="font-kr text-sm font-semibold text-slate-900 leading-relaxed whitespace-pre-line">${escapeHtml(q.prompt)}</p>
          </div>
          ${q.box ? `<div class="border border-slate-400 rounded-lg p-3 bg-slate-50 font-kr text-xs sm:text-sm leading-relaxed whitespace-pre-line">${escapeHtml(q.box)}</div>` : ''}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            ${(q.options || []).map((opt, oi) => `
              <button type="button" class="text-left px-3 py-2 rounded-lg border border-slate-200 hover:bg-amber-50 font-kr text-xs sm:text-sm cursor-pointer">
                <span class="font-bold mr-1.5">${['①', '②', '③', '④'][oi] || (oi + 1)}</span>${escapeHtml(opt)}
              </button>
            `).join('')}
          </div>
        </article>
      `).join('');
    }
  }

  // ===== FLOATING DRAGGABLE LANGUAGE BUTTON =====
  function initFloatingLangButton() {
    const btn = els.btnToggleUiLang;
    if (!btn) return;

    const saved = (() => {
      try {
        return JSON.parse(localStorage.getItem(LANG_POS_KEY) || 'null');
      } catch {
        return null;
      }
    })();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let x = saved && typeof saved.x === 'number' ? saved.x : vw - 60;
    let y = saved && typeof saved.y === 'number' ? saved.y : vh - 140;

    const clamp = (nx, ny) => ({
      x: Math.max(8, Math.min(window.innerWidth - 56, nx)),
      y: Math.max(70, Math.min(window.innerHeight - 64, ny))
    });

    const applyPos = (nx, ny) => {
      const p = clamp(nx, ny);
      btn.style.left = `${p.x}px`;
      btn.style.top = `${p.y}px`;
      btn.style.right = 'auto';
      btn.style.bottom = 'auto';
      x = p.x;
      y = p.y;
    };

    applyPos(x, y);

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;

    btn.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      origX = x;
      origY = y;
      btn.setPointerCapture(e.pointerId);
    });

    btn.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if (moved) applyPos(origX + dx, origY + dy);
    });

    btn.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (moved) {
        const snapX = x + 24 < window.innerWidth / 2 ? 12 : window.innerWidth - 60;
        applyPos(snapX, y);
        try {
          localStorage.setItem(LANG_POS_KEY, JSON.stringify({ x: snapX, y }));
        } catch {}
      } else {
        state.uiLang = state.uiLang === 'en' ? 'ko' : 'en';
        btn.classList.remove('spinning');
        void btn.offsetWidth;
        btn.classList.add('spinning');
        saveState();
        renderAll();
      }
    });
  }

  function positionFixedDropdown(trigger, panel) {
    if (!trigger || !panel) return;
    const rect = trigger.getBoundingClientRect();
    panel.style.top = `${rect.bottom + 6}px`;
    const left = Math.max(8, Math.min(window.innerWidth - 200, rect.right - 190));
    panel.style.left = `${left}px`;
    panel.style.right = 'auto';
  }

  function bindEvents() {
    // Main nav toggles
    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.addEventListener('click', () => {
        state.mainCategory = state.mainCategory === 'grammar' ? 'words' : 'grammar';
        state.cardIndex = 0;
        state.isFlipped = false;
        ensureActiveDeck();
        saveState();
        renderAll();
      });
    }
    if (els.btnOpenQuizWordsPage) {
      els.btnOpenQuizWordsPage.addEventListener('click', () => {
        state.mainCategory = 'quiz-words';
        state.cardIndex = 0;
        state.isFlipped = false;
        ensureActiveDeck();
        saveState();
        renderAll();
      });
    }
    if (els.btnOpenTopikPage) {
      els.btnOpenTopikPage.addEventListener('click', () => {
        state.mainCategory = 'topik';
        saveState();
        renderAll();
      });
    }
    if (els.btnOpenDailyPage) {
      els.btnOpenDailyPage.addEventListener('click', () => {
        state.mainCategory = 'daily';
        saveState();
        renderAll();
      });
    }
    document.querySelectorAll('.daily-subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dailySubTab = btn.dataset.dailyTab;
        saveState();
        renderDailyView();
      });
    });
    if (els.btnDailyRefresh) {
      els.btnDailyRefresh.addEventListener('click', () => {
        generateDailyWords(true);
        renderDailyView();
        showToast('Picked 20 new random words!');
      });
    }
    if (els.dailyContentContainer) {
      els.dailyContentContainer.addEventListener('click', (e) => {
        const speakBtn = e.target.closest('[data-daily-speak]');
        if (speakBtn) {
          speakKorean(speakBtn.dataset.dailySpeak, 1);
          return;
        }
        const toggleBtn = e.target.closest('[data-daily-toggle]');
        if (toggleBtn) {
          const [deckId, cardId] = String(toggleBtn.dataset.dailyToggle).split('::');
          const deck = state.decks.find((d) => d.id === deckId);
          const card = deck ? (deck.cards || []).find((c) => c.id === cardId) : null;
          if (!card) return;
          card.mastered = !card.mastered;
          if (card.mastered) updateXP(5);
          saveState();
          renderDailyView();
        }
      });
    }
    if (els.btnOpenBuilderPage) {
      els.btnOpenBuilderPage.addEventListener('click', () => {
        state.mainCategory = 'builder';
        saveState();
        renderAll();
      });
    }

    // Data dropdown
    if (els.btnDataMenu && els.dataDropdownPanel) {
      els.btnDataMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        if (els.themeDropdownPanel) els.themeDropdownPanel.classList.add('hidden');
        positionFixedDropdown(els.btnDataMenu, els.dataDropdownPanel);
        els.dataDropdownPanel.classList.toggle('hidden');
      });
    }
    if (els.btnSyncGithub) {
      els.btnSyncGithub.addEventListener('click', () => {
        if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
        syncFromGitHub(false);
      });
    }
    if (els.btnExportJson) {
      els.btnExportJson.addEventListener('click', () => {
        if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
        const blob = new Blob([JSON.stringify({ decks: state.decks }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'decks.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Exported decks.json');
      });
    }
    if (els.inputImportJson) {
      els.inputImportJson.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            const decks = Array.isArray(parsed) ? parsed : parsed.decks;
            if (!Array.isArray(decks)) throw new Error('Invalid format');
            state.decks = decks;
            ensureActiveDeck();
            saveState();
            renderAll();
            showToast(`Imported ${decks.length} topics!`);
          } catch {
            showToast('Invalid JSON file');
          }
          e.target.value = '';
        };
        reader.readAsText(file);
      });
    }

    // Theme dropdown
    if (els.btnToggleTheme && els.themeDropdownPanel) {
      els.btnToggleTheme.addEventListener('click', (e) => {
        e.stopPropagation();
        if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
        positionFixedDropdown(els.btnToggleTheme, els.themeDropdownPanel);
        els.themeDropdownPanel.classList.toggle('hidden');
      });
      els.themeDropdownPanel.querySelectorAll('.theme-option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          applyTheme(btn.dataset.themeChoice);
          els.themeDropdownPanel.classList.add('hidden');
        });
      });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', () => {
      if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
      if (els.themeDropdownPanel) els.themeDropdownPanel.classList.add('hidden');
      if (els.allTopicsDropdown) els.allTopicsDropdown.classList.add('hidden');
    });

    // Word group bar
    if (els.wordMainGroupsBar) {
      els.wordMainGroupsBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-word-group]');
        if (!btn) return;
        state.activeWordGroup = btn.dataset.wordGroup;
        state.cardIndex = 0;
        ensureActiveDeck();
        saveState();
        renderAll();
      });
    }

    // Scroll tabs
    if (els.btnScrollTabsLeft) {
      els.btnScrollTabsLeft.addEventListener('click', () => {
        els.deckTabsBar?.scrollBy({ left: -180, behavior: 'smooth' });
      });
    }
    if (els.btnScrollTabsRight) {
      els.btnScrollTabsRight.addEventListener('click', () => {
        els.deckTabsBar?.scrollBy({ left: 180, behavior: 'smooth' });
      });
    }

    // All topics dropdown
    if (els.btnAllTopicsMenu && els.allTopicsDropdown) {
      els.btnAllTopicsMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        els.allTopicsDropdown.classList.toggle('hidden');
      });
      els.allTopicsDropdown.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pick-deck]');
        if (!btn) return;
        state.activeDeckId = btn.dataset.pickDeck;
        state.cardIndex = 0;
        state.isFlipped = false;
        els.allTopicsDropdown.classList.add('hidden');
        saveState();
        renderAll();
      });
    }

    // Mode tabs
    [
      ['btnModeStudy', 'study'],
      ['btnModeSheet', 'sheet'],
      ['btnModeQuiz', 'quiz'],
      ['btnModeMatch', 'match'],
      ['btnModeTyping', 'typing'],
      ['btnModeHandwriting', 'handwriting'],
      ['btnModeManage', 'manage']
    ].forEach(([id, mode]) => {
      if (els[id]) {
        els[id].addEventListener('click', () => {
          state.mode = mode;
          renderActiveDeck();
        });
      }
    });

    // Flashcard interactions
    if (els.flashcardInner) {
      els.flashcardInner.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        state.isFlipped = !state.isFlipped;
        els.flashcardInner.style.transform = state.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
      });
    }
    if (els.btnPrevCard) {
      els.btnPrevCard.addEventListener('click', () => {
        state.cardIndex--;
        state.isFlipped = false;
        const deck = getActiveDeck();
        if (deck) renderStudyCard(deck);
      });
    }
    if (els.btnNextCard) {
      els.btnNextCard.addEventListener('click', () => {
        state.cardIndex++;
        state.isFlipped = false;
        const deck = getActiveDeck();
        if (deck) renderStudyCard(deck);
      });
    }
    if (els.btnToggleMastered) {
      els.btnToggleMastered.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck) return;
        const cards = getFilteredCards(deck);
        const card = cards[state.cardIndex];
        if (!card) return;
        card.mastered = !card.mastered;
        if (card.mastered) updateXP(5);
        saveState();
        renderActiveDeck();
      });
    }
    if (els.btnShuffleCards) {
      els.btnShuffleCards.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck) return;
        deck.cards.sort(() => Math.random() - 0.5);
        state.cardIndex = 0;
        state.isFlipped = false;
        renderStudyCard(deck);
        showToast('Shuffled!');
      });
    }
    if (els.btnToggleDirection) {
      els.btnToggleDirection.addEventListener('click', () => {
        state.direction = state.direction === 'kr-en' ? 'en-kr' : 'kr-en';
        state.isFlipped = false;
        saveState();
        const deck = getActiveDeck();
        if (deck) renderStudyCard(deck);
      });
    }
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        state.cardIndex = 0;
        state.isFlipped = false;
        const deck = getActiveDeck();
        if (deck) renderStudyCard(deck);
      });
    });

    // Audio buttons
    const speakCurrentCard = (rate) => {
      const deck = getActiveDeck();
      if (!deck) return;
      const card = getFilteredCards(deck)[state.cardIndex];
      if (card) speakKorean(card.kr, rate);
    };
    if (els.btnSpeakFrontFast) els.btnSpeakFrontFast.addEventListener('click', () => speakCurrentCard(1));
    if (els.btnSpeakFrontSlow) els.btnSpeakFrontSlow.addEventListener('click', () => speakCurrentCard(0.65));
    if (els.btnSpeakBackFast) els.btnSpeakBackFast.addEventListener('click', () => speakCurrentCard(1));
    if (els.btnSpeakBackSlow) els.btnSpeakBackSlow.addEventListener('click', () => speakCurrentCard(0.65));

    // Sheet
    if (els.btnSheetPrevPage) {
      els.btnSheetPrevPage.addEventListener('click', () => {
        state.sheetPage--;
        const deck = getActiveDeck();
        if (deck) renderVisualSheet(deck);
      });
    }
    if (els.btnSheetNextPage) {
      els.btnSheetNextPage.addEventListener('click', () => {
        state.sheetPage++;
        const deck = getActiveDeck();
        if (deck) renderVisualSheet(deck);
      });
    }
    if (els.sheetCardsGrid) {
      els.sheetCardsGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sheet-speak]');
        if (btn) speakKorean(btn.dataset.sheetSpeak, 1);
      });
    }

    // Quiz
    if (els.btnRestartQuiz) els.btnRestartQuiz.addEventListener('click', () => { const d = getActiveDeck(); if (d) startQuiz(d); });
    if (els.btnQuizPlayAgain) els.btnQuizPlayAgain.addEventListener('click', () => { const d = getActiveDeck(); if (d) startQuiz(d); });
    if (els.btnQuizNext) els.btnQuizNext.addEventListener('click', () => { quizState.index++; const d = getActiveDeck(); if (d) renderQuizQuestion(d); });
    if (els.selectQuizDirection) {
      els.selectQuizDirection.addEventListener('change', () => {
        quizState.direction = els.selectQuizDirection.value;
        const d = getActiveDeck();
        if (d) startQuiz(d);
      });
    }

    // Match
    if (els.btnRestartMatch) els.btnRestartMatch.addEventListener('click', () => { const d = getActiveDeck(); if (d) startMatch(d); });
    if (els.btnMatchPlayAgain) els.btnMatchPlayAgain.addEventListener('click', () => { const d = getActiveDeck(); if (d) startMatch(d); });

    const checkMatch = () => {
      if (!matchState.selectedKr || !matchState.selectedEn) return;
      if (matchState.selectedKr === matchState.selectedEn) {
        matchState.matchedIds.add(matchState.selectedKr);
        updateXP(5);
        document.querySelectorAll(`[data-match-kr="${matchState.selectedKr}"], [data-match-en="${matchState.selectedEn}"]`).forEach((b) => {
          b.disabled = true;
          b.className = 'w-full p-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-700 text-xs sm:text-sm font-bold opacity-60';
        });
        if (els.matchPairsBadge) {
          els.matchPairsBadge.textContent = `Matched: ${matchState.matchedIds.size} / ${matchState.pairs.length}`;
        }
        if (matchState.matchedIds.size === matchState.pairs.length) {
          clearInterval(matchState.timerId);
          const sec = ((Date.now() - matchState.startTime) / 1000).toFixed(1);
          if (els.matchBoardContainer) els.matchBoardContainer.classList.add('hidden');
          if (els.matchSummaryContainer) els.matchSummaryContainer.classList.remove('hidden');
          if (els.matchFinalTimeText) els.matchFinalTimeText.textContent = `Completed in ${sec}s!`;
        }
      }
      matchState.selectedKr = null;
      matchState.selectedEn = null;
    };

    if (els.matchColKr) {
      els.matchColKr.addEventListener('click', (e) => {
        const b = e.target.closest('[data-match-kr]');
        if (!b || b.disabled) return;
        matchState.selectedKr = b.dataset.matchKr;
        checkMatch();
      });
    }
    if (els.matchColEn) {
      els.matchColEn.addEventListener('click', (e) => {
        const b = e.target.closest('[data-match-en]');
        if (!b || b.disabled) return;
        matchState.selectedEn = b.dataset.matchEn;
        checkMatch();
      });
    }

    // Typing
    if (els.btnRestartTyping) els.btnRestartTyping.addEventListener('click', () => { const d = getActiveDeck(); if (d) startTyping(d); });
    if (els.btnTypingPlayAgain) els.btnTypingPlayAgain.addEventListener('click', () => { const d = getActiveDeck(); if (d) startTyping(d); });
    if (els.btnTypingSpeakFast) els.btnTypingSpeakFast.addEventListener('click', () => { if (typingState.current) speakKorean(typingState.current.kr, 1); });
    if (els.btnToggleTypingKbd) els.btnToggleTypingKbd.addEventListener('click', () => els.typingHangulKeyboard?.classList.toggle('hidden'));
    if (els.inputTypingBox) {
      els.inputTypingBox.addEventListener('input', () => {
        if (!typingState.current) return;
        const val = els.inputTypingBox.value.trim();
        if (val === typingState.current.kr) {
          typingState.correct++;
          updateXP(5);
          els.inputTypingBox.value = '';
          nextTypingWord();
        }
      });
    }

    // Handwriting
    document.querySelectorAll('.hw-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        hwState.filter = btn.dataset.hwFilter;
        const d = getActiveDeck();
        if (d) startHandwriting(d);
      });
    });
    if (els.btnHwRestart) els.btnHwRestart.addEventListener('click', () => { const d = getActiveDeck(); if (d) startHandwriting(d); });
    if (els.btnHwPlayAgain) els.btnHwPlayAgain.addEventListener('click', () => { const d = getActiveDeck(); if (d) startHandwriting(d); });
    if (els.btnHwUndo) els.btnHwUndo.addEventListener('click', () => { hwState.strokes.pop(); redrawHwCanvas(); });
    if (els.btnHwClear) els.btnHwClear.addEventListener('click', clearHwCanvas);
    if (els.chkHwPenOnly) els.chkHwPenOnly.addEventListener('change', () => { hwState.penOnly = els.chkHwPenOnly.checked; });
    if (els.btnHwSpeak) els.btnHwSpeak.addEventListener('click', () => { const c = hwState.pool[hwState.index]; if (c) speakKorean(c.kr, 1); });
    if (els.btnHwReveal) {
      els.btnHwReveal.addEventListener('click', () => {
        hwState.revealed = true;
        if (els.hwAnswerBox) els.hwAnswerBox.classList.remove('hidden');
      });
    }
    if (els.btnHwMarkWrong) {
      els.btnHwMarkWrong.addEventListener('click', () => {
        hwState.index++;
        renderHwCard();
      });
    }
    if (els.btnHwMarkRight) {
      els.btnHwMarkRight.addEventListener('click', () => {
        hwState.correct++;
        updateXP(5);
        hwState.index++;
        renderHwCard();
      });
    }
    if (els.btnHwOpenManual && els.hwManualModal) {
      els.btnHwOpenManual.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck || !els.hwManualList) return;
        els.hwManualList.innerHTML = deck.cards.map((c) => `
          <label class="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs font-semibold">
            <input type="checkbox" value="${c.id}" ${hwState.manualIds.has(c.id) ? 'checked' : ''} class="hw-manual-chk rounded border-slate-300 text-indigo-600" />
            <span class="font-kr font-black text-slate-900">${escapeHtml(c.kr)}</span>
            <span class="text-slate-500">— ${escapeHtml(c.en)}</span>
          </label>
        `).join('');
        els.hwManualModal.classList.remove('hidden');
      });
    }
    if (els.btnHwCloseManual) els.btnHwCloseManual.addEventListener('click', () => els.hwManualModal?.classList.add('hidden'));
    if (els.btnHwManualAll) els.btnHwManualAll.addEventListener('click', () => document.querySelectorAll('.hw-manual-chk').forEach((c) => { c.checked = true; }));
    if (els.btnHwManualNone) els.btnHwManualNone.addEventListener('click', () => document.querySelectorAll('.hw-manual-chk').forEach((c) => { c.checked = false; }));
    if (els.btnHwApplyManual) {
      els.btnHwApplyManual.addEventListener('click', () => {
        hwState.manualIds = new Set([...document.querySelectorAll('.hw-manual-chk:checked')].map((c) => c.value));
        els.hwManualModal?.classList.add('hidden');
        const d = getActiveDeck();
        if (d) startHandwriting(d);
      });
    }

    // Manage: Add card
    if (els.btnAddCard) {
      els.btnAddCard.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck) return;
        const kr = els.inputNewKr?.value.trim();
        const en = els.inputNewEn?.value.trim();
        const note = els.inputNewNote?.value.trim() || '';
        if (!kr || !en) {
          showToast('Enter both Korean and English');
          return;
        }
        deck.cards.push({ id: `c-${Date.now()}`, kr, en, note, mastered: false });
        if (els.inputNewKr) els.inputNewKr.value = '';
        if (els.inputNewEn) els.inputNewEn.value = '';
        if (els.inputNewNote) els.inputNewNote.value = '';
        saveState();
        renderAll();
        showToast('Card added!');
      });
    }

    // Manage: Bulk import
    if (els.inputBulkFile) {
      els.inputBulkFile.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (els.inputBulkList) els.inputBulkList.value = String(reader.result || '');
          e.target.value = '';
        };
        reader.readAsText(file);
      });
    }
    if (els.btnBulkImport) {
      els.btnBulkImport.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck) return;
        const raw = els.inputBulkList?.value || '';
        const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        let added = 0;
        lines.forEach((line, i) => {
          const parts = line.split(/\t|,|\s+-\s+|:/).map((p) => p.trim());
          if (parts.length >= 2 && parts[0] && parts[1]) {
            deck.cards.push({ id: `b-${Date.now()}-${i}`, kr: parts[0], en: parts[1], note: parts[2] || '', mastered: false });
            added++;
          }
        });
        if (els.inputBulkList) els.inputBulkList.value = '';
        saveState();
        renderAll();
        showToast(`Imported ${added} items!`);
      });
    }

    if (els.manageCardsList) {
      els.manageCardsList.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-del-card]');
        if (!btn) return;
        const deck = getActiveDeck();
        if (!deck) return;
        deck.cards.splice(Number(btn.dataset.delCard), 1);
        saveState();
        renderAll();
      });
    }

    // Topic Modal (hide category group in grammar & quiz-words)
    if (els.btnAddTopic && els.topicModal) {
      els.btnAddTopic.addEventListener('click', () => {
        if (els.inputTopicName) els.inputTopicName.value = '';
        if (els.inputTopicEmoji) els.inputTopicEmoji.value = '📚';
        if (els.topicGroupSelectWrap) {
          const hideGroup = state.mainCategory === 'grammar' || state.mainCategory === 'quiz-words';
          els.topicGroupSelectWrap.classList.toggle('hidden', hideGroup);
        }
        els.topicModal.classList.remove('hidden');
      });
    }
    if (els.btnCancelTopicModal) els.btnCancelTopicModal.addEventListener('click', () => els.topicModal?.classList.add('hidden'));
    if (els.btnSaveTopicModal) {
      els.btnSaveTopicModal.addEventListener('click', () => {
        const name = els.inputTopicName?.value.trim();
        if (!name) return;
        const emoji = els.inputTopicEmoji?.value.trim() || '📚';
        const group = els.selectTopicWordGroup?.value || 'daily-life';
        const cat = state.mainCategory === 'grammar'
          ? 'grammar'
          : state.mainCategory === 'quiz-words'
            ? 'quiz-words'
            : 'words';
        const newDeck = { id: `deck-${Date.now()}`, title: name, emoji, category: cat, group, cards: [] };
        state.decks.push(newDeck);
        state.activeDeckId = newDeck.id;
        state.mode = 'manage';
        els.topicModal?.classList.add('hidden');
        saveState();
        renderAll();
        showToast(`Created "${name}"`);
      });
    }

    // Delete topic
    const deleteActiveDeck = () => {
      const deck = getActiveDeck();
      if (!deck) return;
      state.decks = state.decks.filter((d) => d.id !== deck.id);
      ensureActiveDeck();
      saveState();
      renderAll();
      showToast('Topic deleted');
    };
    if (els.btnDeleteDeck) els.btnDeleteDeck.addEventListener('click', deleteActiveDeck);
    if (els.btnDeleteDeckHeader) els.btnDeleteDeckHeader.addEventListener('click', deleteActiveDeck);

    // Leaderboard modal
    const openRanking = () => els.rankingModal?.classList.remove('hidden');
    if (els.btnOpenRanking) els.btnOpenRanking.addEventListener('click', openRanking);
    if (els.btnOpenRankingMobile) els.btnOpenRankingMobile.addEventListener('click', openRanking);
    if (els.btnCloseRankingModal) els.btnCloseRankingModal.addEventListener('click', () => els.rankingModal?.classList.add('hidden'));
  }

  function renderAll() {
    updateHeaderButtons();
    renderWordMainGroupsBar();
    renderTabsBar();
    renderActiveDeck();
  }

  function init() {
    cacheElements();
    loadState();
    applyTheme(state.theme);
    initHwCanvasEvents();
    initSentenceBuilder();
    initFloatingLangButton();
    bindEvents();
    ensureActiveDeck();
    renderAll();
    syncFromGitHub(true);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
