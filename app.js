/* ==========================================================================
   HANGUL STUDIO PRO — Complete app.js
   Features:
   - Full English (EN) ↔ Korean (한) UI Translation (including Main Tabs,
     Sub-Tabs, Topic Titles, All Topics dropdown, Sentence Test & Banners)
   - Two-tier Word Main Category Tabs + Sub-Tabs
   - Kawaii Male Character SVG Illustration Engine
   - Cross-device Account Sync & Lightweight Multi-Account Leaderboard (ntfy.sh)
   - Flashcards, Visual Sheet, Quiz, Speed Match, Typing Test, Hangman, Manage
   - TOPIK PDF-to-Real-Test Engine (with official exam paper layout & Set Key)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'hangul_studio_pro_state_v1';
  const GITHUB_RAW_URLS = [
    'https://raw.githubusercontent.com/lykaing/hangul-studio/main/decks.json',
    'decks.json',
  ];
  const LIVE_ROOM_ID = 'hellok2l-korean-flashcard-live-v6';
  const NTFY_TOPIC_URL = `https://ntfy.sh/${LIVE_ROOM_ID}`;
  const LIVE_ROOM_POLL_URLS = [
    `https://ntfy.sh/${LIVE_ROOM_ID}/json?poll=1&since=12h`,
    `https://ntfy.sh/${LIVE_ROOM_ID}/json?poll=1&since=all`,
  ];

  const WORD_MAIN_GROUPS = [
    { id: 'daily-life', icon: '🏠', label: 'Daily Life & Places', labelKo: '일상생활 & 장소' },
    { id: 'grammar-actions', icon: '📖', label: 'Core Grammar & Actions', labelKo: '핵심 문법 & 동사' },
    { id: 'food-flavors', icon: '🍎', label: 'Food & Flavors', labelKo: '음식 & 맛' },
    { id: 'numbers-math', icon: '🔢', label: 'Numbers & Math', labelKo: '숫자 & 수학' },
  ];

  const TOPIC_TITLE_KO_MAP = [
    { re: /^weather\b/i, ko: '날씨' },
    { re: /^taste\b/i, ko: '맛' },
    { re: /^colou?r\b/i, ko: '색깔' },
    { re: /^time\b/i, ko: '시간' },
    { re: /^adverbs?\s+of\s+frequency/i, ko: '빈도 부사' },
    { re: /^adjective/i, ko: '형용사' },
    { re: /^place/i, ko: '장소' },
    { re: /^mathematics|math/i, ko: '수학' },
    { re: /^verbs?\b/i, ko: '동사' },
    { re: /^food\b/i, ko: '음식' },
    { re: /^number/i, ko: '숫자' },
    { re: /^body\b/i, ko: '신체' },
    { re: /^preposition/i, ko: '전치사' },
    { re: /^feeling/i, ko: '감정' },
    { re: /^fruit/i, ko: '과일' },
    { re: /^daily\s+essentials/i, ko: '일상 필수' },
    { re: /^essential\s+particles/i, ko: '필수 조사' },
    { re: /^tenses?\b/i, ko: '시제' },
    { re: /^grammar\s+patterns/i, ko: '문법 패턴' },
    { re: /^intermediate\s+grammar/i, ko: '중급 문법' },
  ];

  const UI_STRINGS = {
    en: {
      langLabel: 'EN',
      toastSwitched: 'Switched interface to English',
      switchToGrammar: 'Switch to Grammar',
      switchToWords: 'Switch to Words',
      quizWords: 'Quiz Words',
      topik: 'TOPIK',
      data: 'Data',
      newTopic: 'New Topic',
      sentenceTest: 'Sentence Test',
      allTopics: 'All Topics',
      modes: {
        study: 'Flashcards',
        sheet: 'Visual Sheet',
        quiz: 'Quiz',
        match: 'Match',
        typing: 'Typing',
        handwriting: 'Handwriting',
        hangman: 'Hangman',
        manage: 'Manage',
      },
      filters: {
        all: 'All',
        learning: 'Learning',
        mastered: 'Mastered',
      },
      prev: '← Prev',
      next: 'Next →',
      markMastered: '✓ Mark Mastered',
      unmarkMastered: '✓ Mastered',
      shuffle: '🔀 Shuffle',
      dirKrEn: '⇄ Korean → English',
      dirEnKr: '⇄ English → Korean',
      revealHint: 'Tap card or press <kbd class="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600">Space</kbd> to reveal',
      flipBackHint: 'Tap card to flip back',
    },
    ko: {
      langLabel: '한',
      toastSwitched: '인터페이스가 한국어로 변경되었습니다',
      switchToGrammar: '문법 모드로 전환',
      switchToWords: '단어 모드로 전환',
      quizWords: '퀴즈 단어',
      topik: 'TOPIK',
      data: '데이터',
      newTopic: '새 주제',
      sentenceTest: '문장 테스트',
      allTopics: '전체 주제',
      modes: {
        study: '플래시카드',
        sheet: '비주얼 시트',
        quiz: '퀴즈',
        match: '짝 맞추기',
        typing: '타자 연습',
        handwriting: '손글씨',
        hangman: '행맨',
        manage: '관리',
      },
      filters: {
        all: '전체',
        learning: '학습 중',
        mastered: '암기 완료',
      },
      prev: '← 이전',
      next: '다음 →',
      markMastered: '✓ 암기 완료',
      unmarkMastered: '✓ 완료됨',
      shuffle: '🔀 섞기',
      dirKrEn: '⇄ 한국어 → 영어',
      dirEnKr: '⇄ 영어 → 한국어',
      revealHint: '카드를 누르거나 <kbd class="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600">Space</kbd> 키를 눌러 확인하세요',
      flipBackHint: '카드를 누르면 앞면으로 돌아갑니다',
    },
  };

  const state = {
    uiLang: 'en',
    theme: 'light',
    mainCategory: 'words',
    activeWordGroup: 'daily-life',
    activeDeckId: null,
    mode: 'study',
    decks: [],
    masteredMap: {},
    filter: 'all',
    direction: 'kr-en',
    cardIndex: 0,
    isFlipped: false,
    sheetPage: 0,
    profile: {
      email: '',
      name: 'User',
      passwordHash: '',
      xp: 0,
      todayXp: 0,
      todayKey: new Date().toISOString().slice(0, 10),
      streak: 1,
    },
    liveScores: {},
    authMode: 'login',
    topikYears: ['2025', '2024', '2023'],
    activeTopikYear: '2025',
    topikExams: {},
  };

  const els = {};

  function getUiStrings() {
    return UI_STRINGS[state.uiLang === 'ko' ? 'ko' : 'en'];
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLocalizedDeckTitle(title) {
    const raw = String(title || '').trim();
    if (state.uiLang !== 'ko') return raw;
    const weekMatch = raw.match(/^week\s*(\d+)$/i);
    if (weekMatch) return `${weekMatch[1]}주차`;
    for (const item of TOPIC_TITLE_KO_MAP) {
      if (item.re.test(raw)) return item.ko;
    }
    return raw;
  }

  function detectWordGroup(deck) {
    if (deck.group && WORD_MAIN_GROUPS.some((g) => g.id === deck.group)) {
      return deck.group;
    }
    const t = String(deck.title || '').toLowerCase();
    if (/verb|adjective|adverb|preposition|grammar|particle|tense/.test(t)) {
      return 'grammar-actions';
    }
    if (/food|fruit|taste|drink/.test(t)) {
      return 'food-flavors';
    }
    if (/math|number|color|colour/.test(t)) {
      return 'numbers-math';
    }
    return 'daily-life';
  }

  function getAccountCloudTopic(email) {
    const clean = String(email || '').trim().toLowerCase();
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = (hash * 31 + clean.charCodeAt(i)) | 0;
    }
    return `hellok2l-hangul-acct-${Math.abs(hash)}`;
  }

  function getWordIllustrationUrl(card) {
    if (card && card.img && /^https?:\/\//i.test(card.img)) {
      return card.img;
    }
    const en = String((card && card.en) || '').toLowerCase();
    const bg = '#f7f1e3';
    const skin = '#ffd7b5';
    const hair = '#3d2c2e';
    let shirt = '#5b8fb9';
    let prop = '';

    if (/busy|hurry|work|late/.test(en)) {
      shirt = '#4f46e5';
      prop = `<rect x="64" y="54" width="22" height="16" rx="3" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><circle cx="78" cy="24" r="9" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>`;
    } else if (/tired|sleep|rest/.test(en)) {
      shirt = '#64748b';
      prop = `<text x="68" y="30" font-size="14" font-weight="bold" fill="#6366f1">Z</text><text x="78" y="20" font-size="11" font-weight="bold" fill="#818cf8">z</text>`;
    } else if (/hungry|food|eat|full|taste|fruit/.test(en)) {
      shirt = '#ea580c';
      prop = `<circle cx="74" cy="64" r="10" fill="#fff" stroke="#ea580c" stroke-width="2"/><circle cx="74" cy="64" r="5" fill="#fb923c"/>`;
    } else if (/thirsty|water|drink/.test(en)) {
      shirt = '#0ea5e9';
      prop = `<rect x="68" y="54" width="12" height="18" rx="2" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>`;
    } else if (/happy|good|refresh|glad|smile/.test(en)) {
      shirt = '#10b981';
      prop = `<circle cx="76" cy="26" r="7" fill="#fde047"/>`;
    } else if (/weather|sun|rain|snow|cloud/.test(en)) {
      shirt = '#0284c7';
      prop = `<circle cx="74" cy="28" r="10" fill="#fbbf24"/>`;
    } else if (/time|clock|always|often|usually/.test(en)) {
      shirt = '#6366f1';
      prop = `<circle cx="74" cy="28" r="10" fill="#fff" stroke="#4f46e5" stroke-width="2"/><line x1="74" y1="28" x2="74" y2="22" stroke="#4f46e5" stroke-width="2"/><line x1="74" y1="28" x2="79" y2="28" stroke="#4f46e5" stroke-width="2"/>`;
    } else if (/math|number|plus|minus/.test(en)) {
      shirt = '#7c3aed';
      prop = `<text x="66" y="32" font-size="16" font-weight="bold" fill="#7c3aed">123</text>`;
    } else {
      prop = `<circle cx="76" cy="26" r="6" fill="#f9a8d4" opacity="0.8"/>`;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="18" fill="${bg}"/>
      <ellipse cx="46" cy="84" rx="22" ry="6" fill="#e2d6be"/>
      <path d="M26 84 C26 62, 66 62, 66 84 Z" fill="${shirt}"/>
      <circle cx="46" cy="44" r="18" fill="${skin}"/>
      <path d="M28 42 C28 24, 64 24, 64 42 C60 32, 32 32, 28 42 Z" fill="${hair}"/>
      <path d="M28 38 C34 20, 58 20, 64 38 C56 30, 38 30, 28 38 Z" fill="${hair}"/>
      <circle cx="40" cy="44" r="2.3" fill="#1e293b"/>
      <circle cx="52" cy="44" r="2.3" fill="#1e293b"/>
      <circle cx="35" cy="49" r="3" fill="#fca5a5" opacity="0.55"/>
      <circle cx="57" cy="49" r="3" fill="#fca5a5" opacity="0.55"/>
      <path d="M41 51 Q46 55 51 51" fill="none" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/>
      ${prop}
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function showToast(msg) {
    if (!els.toastBanner || !els.toastMessage) return;
    els.toastMessage.textContent = msg;
    els.toastBanner.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toastBanner.classList.add('hidden');
    }, 2400);
  }

  function cacheElements() {
    els.toastBanner = document.getElementById('toast-banner');
    els.toastMessage = document.getElementById('toast-message');
    els.syncStatusLabel = document.getElementById('sync-status-label');
    els.btnToggleMainCategory = document.getElementById('btn-toggle-main-category');
    els.toggleCategoryText = document.getElementById('toggle-category-text');
    els.toggleCategoryIcon = document.getElementById('toggle-category-icon');
    els.btnOpenQuizWords = document.getElementById('btn-open-quiz-words-page');
    els.btnOpenTopik = document.getElementById('btn-open-topik-page');
    els.btnOpenBuilder = document.getElementById('btn-open-builder-page');
    els.viewTopik = document.getElementById('view-topik');
    els.viewBuilder = document.getElementById('view-builder');
    els.activeDeckBanner = document.getElementById('active-deck-banner');
    els.btnToggleUiLang = document.getElementById('btn-toggle-ui-lang');
    els.uiLangLabel = document.getElementById('ui-lang-label');
    els.btnToggleTheme = document.getElementById('btn-toggle-theme');
    els.themeDropdownPanel = document.getElementById('theme-dropdown-panel');
    els.themeToggleIcon = document.getElementById('theme-toggle-icon');
    els.themeToggleLabel = document.getElementById('theme-toggle-label');
    els.wordMainGroupsBar = document.getElementById('word-main-groups-bar');
    els.btnScrollTabsLeft = document.getElementById('btn-scroll-tabs-left');
    els.btnScrollTabsRight = document.getElementById('btn-scroll-tabs-right');
    els.deckTabsBar = document.getElementById('deck-tabs-bar');
    els.btnAllTopicsMenu = document.getElementById('btn-all-topics-menu');
    els.allTopicsCountLabel = document.getElementById('all-topics-count-label');
    els.allTopicsDropdown = document.getElementById('all-topics-dropdown');
    els.btnAddTopic = document.getElementById('btn-add-topic');
    els.topicModal = document.getElementById('topic-modal');
    els.topicModalTitle = document.getElementById('topic-modal-title');
    els.inputTopicEmoji = document.getElementById('input-topic-emoji');
    els.inputTopicName = document.getElementById('input-topic-name');
    els.topicGroupSelectWrap = document.getElementById('topic-group-select-wrap');
    els.selectTopicWordGroup = document.getElementById('select-topic-word-group');
    els.btnCancelTopicModal = document.getElementById('btn-cancel-topic-modal');
    els.btnSaveTopicModal = document.getElementById('btn-save-topic-modal');
    els.btnDataMenu = document.getElementById('btn-data-menu');
    els.btnShuffleCards = document.getElementById('btn-shuffle-cards');
    els.btnToggleDirection = document.getElementById('btn-toggle-direction');
    els.deckEmoji = document.getElementById('deck-emoji');
    els.deckTitle = document.getElementById('deck-title');
    els.deckStats = document.getElementById('deck-stats');
    els.deckProgressBar = document.getElementById('deck-progress-bar');
    els.btnModeStudy = document.getElementById('btn-mode-study');
    els.btnModeSheet = document.getElementById('btn-mode-sheet');
    els.btnModeQuiz = document.getElementById('btn-mode-quiz');
    els.btnModeMatch = document.getElementById('btn-mode-match');
    els.btnModeTyping = document.getElementById('btn-mode-typing');
    els.btnModeHandwriting = document.getElementById('btn-mode-handwriting');
    els.btnModeHangman = document.getElementById('btn-mode-hangman');
    els.btnModeManage = document.getElementById('btn-mode-manage');
    els.viewStudy = document.getElementById('view-study');
    els.viewSheet = document.getElementById('view-sheet');
    els.viewQuiz = document.getElementById('view-quiz');
    els.viewMatch = document.getElementById('view-match');
    els.viewTyping = document.getElementById('view-typing');
    els.viewHandwriting = document.getElementById('view-handwriting');
    els.viewHangman = document.getElementById('view-hangman');
    els.viewManage = document.getElementById('view-manage');
    els.viewGrammarTest = document.getElementById('view-grammar-test');
    els.flashcardInner = document.getElementById('flashcard-inner');
    els.cardFrontImg = document.getElementById('card-front-img');
    els.cardBackImg = document.getElementById('card-back-img');
    els.cardFrontText = document.getElementById('card-front-text');
    els.cardBackText = document.getElementById('card-back-text');
    els.cardBackNote = document.getElementById('card-back-note');
    els.cardCounter = document.getElementById('card-counter');
    els.btnPrevCard = document.getElementById('btn-prev-card');
    els.btnNextCard = document.getElementById('btn-next-card');
    els.btnToggleMastered = document.getElementById('btn-toggle-mastered');
    els.sheetPosterTitle = document.getElementById('sheet-poster-title');
    els.sheetPosterEmoji = document.getElementById('sheet-poster-emoji');
    els.sheetCardsGrid = document.getElementById('sheet-cards-grid');
    els.sheetPageIndicator = document.getElementById('sheet-page-indicator');
    els.btnSheetPrevPage = document.getElementById('btn-sheet-prev-page');
    els.btnSheetNextPage = document.getElementById('btn-sheet-next-page');
    els.btnOpenRanking = document.getElementById('btn-open-ranking');
    els.btnOpenRankingMobile = document.getElementById('btn-open-ranking-mobile');
    els.rankingModal = document.getElementById('ranking-modal');
    els.btnCloseRankingModal = document.getElementById('btn-close-ranking-modal');
    els.btnForceLiveSync = document.getElementById('btn-force-live-sync');
    els.liveSyncStatusText = document.getElementById('live-sync-status-text');
    els.rankingLeaderboardList = document.getElementById('ranking-leaderboard-list');
    els.headerRankXp = document.getElementById('header-rank-xp');
    els.headerRankXpMobile = document.getElementById('header-rank-xp-mobile');
    els.headerUserName = document.getElementById('header-user-name');
    els.headerUserNameMobile = document.getElementById('header-user-name-mobile');
    els.btnToggleAuthPassword = document.getElementById('btn-toggle-auth-password');
    els.inputAuthPassword = document.getElementById('input-auth-password');
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        uiLang: state.uiLang,
        theme: state.theme,
        mainCategory: state.mainCategory,
        activeWordGroup: state.activeWordGroup,
        activeDeckId: state.activeDeckId,
        masteredMap: state.masteredMap,
        profile: state.profile,
        topikYears: state.topikYears,
        activeTopikYear: state.activeTopikYear,
      }));
    } catch (_) {}
  }

  function applyTheme(themeName) {
    const html = document.documentElement;
    html.classList.remove('dark', 'theme-khmer-royal', 'theme-khmer-angkor', 'theme-cherry-blossom');
    state.theme = themeName || 'light';
    if (state.theme === 'dark') html.classList.add('dark');
    else if (state.theme === 'khmer-royal') html.classList.add('theme-khmer-royal');
    else if (state.theme === 'khmer-angkor') html.classList.add('theme-khmer-angkor');
    else if (state.theme === 'cherry-blossom') html.classList.add('theme-cherry-blossom');

    const meta = {
      light: ['☀️', 'Light'],
      dark: ['🌙', 'Dark'],
      'khmer-royal': ['🏛️', 'Khmer'],
      'khmer-angkor': ['🪷', 'Angkor'],
      'cherry-blossom': ['🌸', 'Blossom'],
    }[state.theme] || ['☀️', 'Light'];
    if (els.themeToggleIcon) els.themeToggleIcon.textContent = meta[0];
    if (els.themeToggleLabel) els.themeToggleLabel.textContent = meta[1];
  }

  function getFilteredCards(deck) {
    const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    if (state.filter === 'mastered') {
      return cards.filter((c) => state.masteredMap[c.id || c.kr]);
    }
    if (state.filter === 'learning') {
      return cards.filter((c) => !state.masteredMap[c.id || c.kr]);
    }
    return cards;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.uiLang) state.uiLang = saved.uiLang;
      if (saved.theme) state.theme = saved.theme;
      if (saved.mainCategory) state.mainCategory = saved.mainCategory;
      if (saved.activeWordGroup && saved.activeWordGroup !== 'all') {
        state.activeWordGroup = saved.activeWordGroup;
      } else {
        state.activeWordGroup = 'daily-life';
      }
      if (saved.activeDeckId) state.activeDeckId = saved.activeDeckId;
      if (saved.masteredMap) state.masteredMap = saved.masteredMap;
      if (saved.profile) state.profile = { ...state.profile, ...saved.profile };
      if (Array.isArray(saved.topikYears) && saved.topikYears.length > 0) {
        state.topikYears = saved.topikYears;
      }
      if (saved.activeTopikYear) state.activeTopikYear = saved.activeTopikYear;
    } catch (_) {}
  }

  function isGrammarDeckItem(d) {
    const title = String(d.title || '');
    const isQuiz = d.category === 'quiz-words' || /^week\s*\d+/i.test(title);
    if (isQuiz) return false;
    return (
      d.category === 'grammar' ||
      /essential\s+particles|tenses?\b|grammar\s+patterns|upper[\s-]*intermediate|intermediate\s+grammar|advanced\s+grammar|mastery|literary|academic|classical|legal|idiom/i.test(
        title
      )
    );
  }

  function getCategoryDecks(category) {
    const isQuizWordsDeck = (d) =>
      d.category === 'quiz-words' || /^week\s*\d+/i.test(String(d.title || ''));
    const isGrammarDeck = (d) => isGrammarDeckItem(d);

    if (category === 'quiz-words') {
      return state.decks.filter((d) => isQuizWordsDeck(d));
    }
    if (category === 'grammar') {
      return state.decks.filter((d) => isGrammarDeck(d));
    }
    let list = state.decks.filter((d) => !isQuizWordsDeck(d) && !isGrammarDeck(d));
    if (state.activeWordGroup && state.activeWordGroup !== 'all') {
      list = list.filter((d) => detectWordGroup(d) === state.activeWordGroup);
    }
    return list;
  }

  function getActiveDeck() {
    const list = getCategoryDecks(state.mainCategory);
    let found = list.find((d) => d.id === state.activeDeckId);
    if (!found && list.length > 0) {
      found = list[0];
      state.activeDeckId = found.id;
    }
    return found || null;
  }

  function setMode(mode) {
    const isGrammar = state.mainCategory === 'grammar';
    if (mode === 'hangman' || (isGrammar && (mode === 'typing' || mode === 'handwriting'))) {
      mode = 'study';
    }
    state.mode = mode;
    renderAll();
  }

  function renderWordMainGroupsBar() {
    if (!els.wordMainGroupsBar) return;
    if (
      state.mainCategory === 'grammar' ||
      state.mainCategory === 'quiz-words' ||
      state.mainCategory === 'topik'
    ) {
      els.wordMainGroupsBar.classList.add('hidden');
      return;
    }
    els.wordMainGroupsBar.classList.remove('hidden');
    const allWordDecks = state.decks.filter((d) => {
      const t = String(d.title || '');
      const isQuiz = d.category === 'quiz-words' || /^week\s*\d+/i.test(t);
      const isGram = isGrammarDeckItem(d);
      return !isQuiz && !isGram;
    });
    els.wordMainGroupsBar.innerHTML = '';

    WORD_MAIN_GROUPS.forEach((grp) => {
      const count = allWordDecks.filter((d) => detectWordGroup(d) === grp.id).length;
      const isSelected = state.activeWordGroup === grp.id;
      const displayLabel = state.uiLang === 'ko' && grp.labelKo ? grp.labelKo : grp.label;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer';
      btn.innerHTML = `<span>${grp.icon}</span><span>${escapeHtml(displayLabel)}</span><span class="opacity-70">(${count})</span>`;
      btn.addEventListener('click', () => {
        state.activeWordGroup = grp.id;
        const first = getCategoryDecks('words')[0];
        if (first) state.activeDeckId = first.id;
        state.cardIndex = 0;
        state.sheetPage = 0;
        saveState();
        renderAll();
      });
      els.wordMainGroupsBar.appendChild(btn);
    });
  }

  function renderTabsBar() {
    const bar = els.deckTabsBar;
    if (!bar) return;
    bar.innerHTML = '';

    if (state.mainCategory === 'topik') {
      const allTopicsWrap = document.getElementById('all-topics-menu-container');
      if (allTopicsWrap) allTopicsWrap.classList.add('hidden');
      if (els.btnAddTopic) els.btnAddTopic.classList.add('hidden');

      state.topikYears.forEach((yr) => {
        const isSelected = yr === state.activeTopikYear;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isSelected
          ? 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold shadow-2xs transition cursor-pointer'
          : 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer';
        const qCount = (state.topikExams[yr]?.questions || []).length;
        btn.innerHTML = `<span>TOPIK ${escapeHtml(yr)}</span>${qCount ? `<span class="opacity-75">(${qCount})</span>` : ''}`;
        btn.addEventListener('click', () => {
          state.activeTopikYear = yr;
          saveState();
          renderAll();
        });
        bar.appendChild(btn);
      });
      return;
    }

    const allTopicsWrap = document.getElementById('all-topics-menu-container');
    if (allTopicsWrap) allTopicsWrap.classList.remove('hidden');
    if (els.btnAddTopic) els.btnAddTopic.classList.remove('hidden');

    const isSentenceTestActive = state.mode === 'grammar-test';
    if (isSentenceTestActive) {
      state.mode = 'study';
    }

    const catDecks = getCategoryDecks(state.mainCategory);
    if (els.allTopicsCountLabel) {
      els.allTopicsCountLabel.textContent =
        state.uiLang === 'ko'
          ? `전체 주제 (${catDecks.length})`
          : `All Topics (${catDecks.length})`;
    }

    if (els.allTopicsDropdown) {
      els.allTopicsDropdown.innerHTML = '';
      catDecks.forEach((deck) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer';
        item.innerHTML = `
          <span class="truncate">${escapeHtml(getLocalizedDeckTitle(deck.title))}</span>
          <span class="text-[11px] opacity-70 shrink-0">${(deck.cards || []).length}</span>
        `;
        item.addEventListener('click', () => {
          state.activeDeckId = deck.id;
          state.cardIndex = 0;
          state.sheetPage = 0;
          els.allTopicsDropdown.classList.add('hidden');
          saveState();
          renderAll();
        });
        els.allTopicsDropdown.appendChild(item);
      });
    }

    catDecks.forEach((deck) => {
      const isSelected = deck.id === state.activeDeckId && !isSentenceTestActive;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.deckId = deck.id;
      btn.className = isSelected
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer';
      const count = Array.isArray(deck.cards) ? deck.cards.length : 0;
      const displayTitle = getLocalizedDeckTitle(deck.title);
      btn.innerHTML = `<span>${escapeHtml(displayTitle)}</span><span class="opacity-75">(${count})</span>`;
      btn.addEventListener('click', () => {
        state.activeDeckId = deck.id;
        state.cardIndex = 0;
        state.sheetPage = 0;
        if (state.mode === 'grammar-test') state.mode = 'study';
        saveState();
        renderAll();
      });
      bar.appendChild(btn);
    });
  }

  function renderHeaderTranslations() {
    const t = getUiStrings();
    if (els.uiLangLabel) els.uiLangLabel.textContent = t.langLabel;
    if (els.btnToggleMainCategory) {
      const isMainActive = state.mainCategory !== 'quiz-words' && state.mainCategory !== 'topik';
      els.btnToggleMainCategory.className = isMainActive
        ? 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 border border-slate-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
    }
    if (els.toggleCategoryText) {
      els.toggleCategoryText.textContent =
        state.mainCategory === 'grammar' ? t.switchToWords : t.switchToGrammar;
    }
    if (els.btnModeStudy) els.btnModeStudy.textContent = t.modes.study;
    if (els.btnModeSheet) els.btnModeSheet.textContent = t.modes.sheet;
    if (els.btnModeQuiz) els.btnModeQuiz.textContent = t.modes.quiz;
    if (els.btnModeMatch) els.btnModeMatch.textContent = t.modes.match;
    if (els.btnModeTyping) els.btnModeTyping.textContent = t.modes.typing;
    if (els.btnModeHandwriting) els.btnModeHandwriting.textContent = t.modes.handwriting;
    if (els.btnModeHangman) els.btnModeHangman.textContent = t.modes.hangman;
    if (els.btnModeManage) els.btnModeManage.textContent = t.modes.manage;
    if (els.btnPrevCard) els.btnPrevCard.textContent = t.prev;
    if (els.btnNextCard) els.btnNextCard.textContent = t.next;

    if (els.btnAddTopic) {
      els.btnAddTopic.innerHTML = `<span>+</span><span class="hidden sm:inline">${escapeHtml(t.newTopic)}</span>`;
    }
    if (els.btnOpenQuizWords) {
      els.btnOpenQuizWords.innerHTML = `<span>📝</span><span>${escapeHtml(t.quizWords)}</span>`;
      els.btnOpenQuizWords.className =
        state.mainCategory === 'quiz-words'
          ? 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 active:scale-[0.99] text-white border border-purple-700 text-xs font-bold shadow-2xs transition cursor-pointer'
          : 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-50 hover:bg-purple-100 active:scale-[0.99] text-purple-800 border border-purple-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
    }
    if (els.btnOpenTopik) {
      els.btnOpenTopik.innerHTML = `<span>🎯</span><span>${escapeHtml(t.topik)}</span>`;
      els.btnOpenTopik.className =
        state.mainCategory === 'topik'
          ? 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 active:scale-[0.99] text-white border border-amber-700 text-xs font-bold shadow-2xs transition cursor-pointer'
          : 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 active:scale-[0.99] text-amber-800 border border-amber-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
    }
    if (els.btnOpenBuilder) {
      els.btnOpenBuilder.className =
        state.mainCategory === 'builder'
          ? 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white border border-emerald-700 text-xs font-bold shadow-2xs transition cursor-pointer'
          : 'shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 active:scale-[0.99] text-emerald-800 border border-emerald-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
    }
    if (els.btnDataMenu) {
      els.btnDataMenu.innerHTML = `<span>💾</span><span class="hidden sm:inline">${escapeHtml(t.data)}</span><span class="text-[10px] opacity-60">▾</span>`;
    }
    if (els.btnShuffleCards) {
      els.btnShuffleCards.textContent = t.shuffle;
    }
    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent = state.direction === 'en-kr' ? t.dirEnKr : t.dirKrEn;
    }
    if (els.btnToggleMastered) {
      const deck = getActiveDeck();
      const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
      const curCard = cards[state.cardIndex];
      const isMastered = curCard && state.masteredMap[curCard.id || curCard.kr];
      els.btnToggleMastered.textContent = isMastered ? t.unmarkMastered : t.markMastered;
    }

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const f = btn.dataset.filter;
      const deck = getActiveDeck();
      const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
      const masteredCount = cards.filter((c) => state.masteredMap[c.id || c.kr]).length;
      const learningCount = Math.max(0, cards.length - masteredCount);
      const countVal = f === 'mastered' ? masteredCount : f === 'learning' ? learningCount : cards.length;
      if (t.filters[f]) {
        btn.innerHTML = `${escapeHtml(t.filters[f])} (<span>${countVal}</span>)`;
      }
    });

    const isGrammar = state.mainCategory === 'grammar';
    if (els.btnModeTyping) els.btnModeTyping.classList.toggle('hidden', isGrammar);
    if (els.btnModeHandwriting) els.btnModeHandwriting.classList.toggle('hidden', isGrammar);
    if (els.btnModeHangman) els.btnModeHangman.classList.add('hidden');

    const modeButtons = {
      study: els.btnModeStudy,
      sheet: els.btnModeSheet,
      quiz: els.btnModeQuiz,
      match: els.btnModeMatch,
      typing: els.btnModeTyping,
      handwriting: els.btnModeHandwriting,
      hangman: els.btnModeHangman,
      manage: els.btnModeManage,
    };
    Object.entries(modeButtons).forEach(([k, btn]) => {
      if (!btn) return;
      const active = state.mode === k;
      btn.className = active
        ? 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
      if (k === 'hangman' || (isGrammar && (k === 'typing' || k === 'handwriting'))) {
        btn.classList.add('hidden');
      }
    });

    if (els.headerRankXp) els.headerRankXp.textContent = `${state.profile.xp} XP`;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = `${state.profile.xp} XP`;
    if (els.headerUserName) els.headerUserName.textContent = state.profile.name || 'User';
    if (els.headerUserNameMobile) els.headerUserNameMobile.textContent = state.profile.name || 'User';
  }

  function renderActiveDeck() {
    if (state.mainCategory === 'builder') {
      if (els.activeDeckBanner) els.activeDeckBanner.classList.add('hidden');
      if (els.wordMainGroupsBar) els.wordMainGroupsBar.classList.add('hidden');
      [els.viewStudy, els.viewSheet, els.viewQuiz, els.viewMatch, els.viewTyping, els.viewHandwriting, els.viewHangman, els.viewManage, els.viewGrammarTest, els.viewTopik].forEach((el) => {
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
    if (els.activeDeckBanner) els.activeDeckBanner.classList.remove('hidden');
    if (els.viewTopik) els.viewTopik.classList.add('hidden');

    const deck = getActiveDeck();
    if (!deck) return;
    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    const total = cards.length;
    const masteredCount = cards.filter((c) => state.masteredMap[c.id || c.kr]).length;
    const pct = total > 0 ? Math.round((masteredCount / total) * 100) : 0;

    if (els.deckEmoji) els.deckEmoji.textContent = deck.emoji || '📚';
    if (els.deckTitle) els.deckTitle.textContent = getLocalizedDeckTitle(deck.title);
    if (els.deckStats) {
      els.deckStats.textContent =
        state.uiLang === 'ko'
          ? `${total}개 • ${masteredCount}개 암기 완료 (${pct}%)`
          : `${total} items • ${masteredCount} mastered (${pct}%)`;
    }
    if (els.deckProgressBar) {
      els.deckProgressBar.style.width = `${pct}%`;
    }

    const viewMap = {
      study: els.viewStudy,
      sheet: els.viewSheet,
      quiz: els.viewQuiz,
      match: els.viewMatch,
      typing: els.viewTyping,
      handwriting: els.viewHandwriting,
      hangman: els.viewHangman,
      manage: els.viewManage,
      'grammar-test': els.viewGrammarTest,
    };
    Object.entries(viewMap).forEach(([key, el]) => {
      if (el) el.classList.toggle('hidden', state.mode !== key);
    });

    if (state.mode === 'study') {
      const filtered = getFilteredCards(deck);
      const stage = document.getElementById('flashcard-stage');
      const empty = document.getElementById('empty-study-state');
      if (filtered.length === 0) {
        if (stage) stage.classList.add('hidden');
        if (empty) empty.classList.remove('hidden');
        if (els.cardCounter) els.cardCounter.textContent = '0 / 0';
      } else {
        if (stage) stage.classList.remove('hidden');
        if (empty) empty.classList.add('hidden');
        state.cardIndex = Math.max(0, Math.min(state.cardIndex, filtered.length - 1));
        const card = filtered[state.cardIndex];
        const imgUrl = getWordIllustrationUrl(card);
        const isEnToKr = state.direction === 'en-kr';
        const frontLang = document.getElementById('card-front-lang');
        const backLang = document.getElementById('card-back-lang');
        const mastBadge = document.getElementById('card-mastered-badge');
        const isMastered = !!state.masteredMap[card.id || card.kr];

        if (els.cardFrontImg) els.cardFrontImg.src = imgUrl;
        if (els.cardBackImg) els.cardBackImg.src = imgUrl;
        if (els.cardFrontText) els.cardFrontText.textContent = isEnToKr ? (card.en || '') : (card.kr || '');
        if (els.cardBackText) els.cardBackText.textContent = isEnToKr ? (card.kr || '') : (card.en || '');
        if (els.cardBackNote) els.cardBackNote.textContent = card.note || '';
        if (frontLang) frontLang.textContent = isEnToKr ? 'ENGLISH' : 'KOREAN';
        if (backLang) backLang.textContent = isEnToKr ? 'KOREAN' : 'ENGLISH MEANING';
        if (mastBadge) mastBadge.classList.toggle('hidden', !isMastered);
        if (els.cardCounter) els.cardCounter.textContent = `${state.cardIndex + 1} / ${filtered.length}`;
        if (els.flashcardInner) {
          els.flashcardInner.style.transform = state.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
        }
      }
    }

    if (state.mode === 'sheet') {
      const perPage = 10;
      const pages = Math.max(1, Math.ceil(total / perPage));
      state.sheetPage = Math.max(0, Math.min(state.sheetPage, pages - 1));
      const slice = cards.slice(state.sheetPage * perPage, (state.sheetPage + 1) * perPage);
      if (els.sheetPosterTitle) els.sheetPosterTitle.textContent = getLocalizedDeckTitle(deck.title);
      if (els.sheetPosterEmoji) els.sheetPosterEmoji.textContent = deck.emoji || '📚';
      if (els.sheetPageIndicator) els.sheetPageIndicator.textContent = `${state.sheetPage + 1} / ${pages}`;
      if (els.sheetCardsGrid) {
        const accents = ['border-l-emerald-400', 'border-l-rose-400', 'border-l-sky-400', 'border-l-amber-400', 'border-l-indigo-400'];
        els.sheetCardsGrid.innerHTML = slice
          .map((card, i) => `
            <div class="flex items-center gap-3.5 p-3 rounded-2xl bg-white border border-slate-200 border-l-4 ${accents[i % accents.length]} shadow-2xs">
              <img src="${getWordIllustrationUrl(card)}" alt="${escapeHtml(card.en || '')}" class="w-16 h-16 rounded-xl object-contain bg-[#f7f1e3] shrink-0" />
              <div class="min-w-0 flex-1">
                <p class="font-kr text-lg font-extrabold text-slate-900 truncate">${escapeHtml(card.kr || '')}</p>
                <p class="text-xs font-semibold text-slate-600 truncate">${escapeHtml(card.en || '')}</p>
                <p class="text-[11px] font-medium text-rose-500 truncate">${escapeHtml(card.note || '')}</p>
              </div>
            </div>
          `)
          .join('');
      }
    }
  }

  function renderAll() {
    renderHeaderTranslations();
    renderWordMainGroupsBar();
    renderTabsBar();
    renderActiveDeck();
  }

  async function pullLiveScoresFromCloud() {
    const found = {};
    for (const url of LIVE_ROOM_POLL_URLS) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        const text = await res.text();
        text.split('\n').forEach((line) => {
          if (!line.trim()) return;
          try {
            const envelope = JSON.parse(line);
            if (!envelope.message) return;
            const payload = JSON.parse(envelope.message);
            if (payload && payload.deviceId) {
              const prev = found[payload.deviceId];
              if (!prev || (payload.ts || 0) >= (prev.ts || 0)) {
                found[payload.deviceId] = payload;
              }
            }
          } catch (_) {}
        });
        if (Object.keys(found).length > 0) break;
      } catch (_) {}
    }
    state.liveScores = found;
    if (els.liveSyncStatusText) {
      const count = Math.max(1, Object.keys(found).length);
      els.liveSyncStatusText.textContent = `Live connected • ${count} account${count === 1 ? '' : 's'} synced`;
    }
  }

  async function pushDeviceScoreLive() {
    const payload = {
      deviceId: state.profile.email || state.profile.name || 'guest',
      name: state.profile.name || 'User',
      xp: state.profile.xp || 0,
      todayXp: state.profile.todayXp || 0,
      ts: Date.now(),
    };
    try {
      await fetch(NTFY_TOPIC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
      });
    } catch (_) {}

    if (state.profile.email) {
      try {
        await fetch(`https://ntfy.sh/${getAccountCloudTopic(state.profile.email)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({ ...payload, masteredMap: state.masteredMap }),
        });
      } catch (_) {}
    }
  }

  async function loadDecks() {
    for (const url of GITHUB_RAW_URLS) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json();
        const decks = Array.isArray(data) ? data : data.decks;
        if (Array.isArray(decks) && decks.length > 0) {
          state.decks = decks;
          if (els.syncStatusLabel) {
            els.syncStatusLabel.textContent = `Synced with GitHub (${decks.length} topics)`;
          }
          return;
        }
      } catch (_) {}
    }
    state.decks = [
      {
        id: 'default-daily',
        category: 'words',
        group: 'daily-life',
        emoji: '🌤️',
        title: 'Weather (날씨)',
        cards: [
          { id: 'w1', kr: '봄', en: 'Spring', note: 'bom' },
          { id: 'w2', kr: '여름', en: 'Summer', note: 'yeoreum' },
          { id: 'w3', kr: '바쁘다', en: 'To be busy', note: 'bappeuda' },
          { id: 'w4', kr: '피곤하다', en: 'To be tired', note: 'pigonhada' },
        ],
      },
    ];
  }

  function bindEvents() {
    if (els.btnToggleUiLang) {
      const btn = els.btnToggleUiLang;
      const posKey = 'hangul_lang_btn_pos_v1';
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;

      const applyPos = (left, top) => {
        const w = btn.offsetWidth || 48;
        const h = btn.offsetHeight || 48;
        const clampedX = Math.max(8, Math.min(window.innerWidth - w - 8, left));
        const clampedY = Math.max(64, Math.min(window.innerHeight - h - 16, top));
        btn.style.left = `${clampedX}px`;
        btn.style.top = `${clampedY}px`;
        btn.style.right = 'auto';
        btn.style.bottom = 'auto';
      };

      try {
        const savedPos = JSON.parse(localStorage.getItem(posKey) || 'null');
        if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
          applyPos(savedPos.left, savedPos.top);
        } else {
          applyPos(window.innerWidth - 60, Math.round(window.innerHeight * 0.44));
        }
      } catch (_) {
        applyPos(window.innerWidth - 60, Math.round(window.innerHeight * 0.44));
      }

      const onDown = (clientX, clientY) => {
        dragging = true;
        moved = false;
        const rect = btn.getBoundingClientRect();
        startX = clientX;
        startY = clientY;
        origLeft = rect.left;
        origTop = rect.top;
        btn.classList.remove('snapping');
      };

      const onMove = (clientX, clientY) => {
        if (!dragging) return;
        const dx = clientX - startX;
        const dy = clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
        applyPos(origLeft + dx, origTop + dy);
      };

      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        const rect = btn.getBoundingClientRect();
        const snapLeft = rect.left + rect.width / 2 < window.innerWidth / 2
          ? 10
          : window.innerWidth - rect.width - 10;
        btn.classList.add('snapping');
        applyPos(snapLeft, rect.top);
        try {
          localStorage.setItem(posKey, JSON.stringify({ left: snapLeft, top: rect.top }));
        } catch (_) {}
      };

      btn.addEventListener('pointerdown', (e) => {
        btn.setPointerCapture?.(e.pointerId);
        onDown(e.clientX, e.clientY);
      });
      btn.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
      btn.addEventListener('pointerup', onUp);
      btn.addEventListener('pointercancel', onUp);

      btn.addEventListener('click', () => {
        if (moved) {
          moved = false;
          return;
        }
        btn.classList.remove('spinning');
        void btn.offsetWidth;
        btn.classList.add('spinning');
        setTimeout(() => btn.classList.remove('spinning'), 480);

        state.uiLang = state.uiLang === 'ko' ? 'en' : 'ko';
        saveState();
        renderAll();
        showToast(getUiStrings().toastSwitched);
      });

      window.addEventListener('resize', () => {
        const rect = btn.getBoundingClientRect();
        applyPos(rect.left, rect.top);
      });
    }

    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.addEventListener('click', () => {
        state.mainCategory = state.mainCategory === 'grammar' ? 'words' : 'grammar';
        if (state.mainCategory === 'grammar' && (state.mode === 'typing' || state.mode === 'handwriting' || state.mode === 'hangman')) {
          state.mode = 'study';
        }
        state.cardIndex = 0;
        saveState();
        renderAll();
      });
    }

    if (els.btnScrollTabsLeft && els.deckTabsBar) {
      els.btnScrollTabsLeft.addEventListener('click', () => {
        els.deckTabsBar.scrollBy({ left: -240, behavior: 'smooth' });
      });
    }

    if (els.btnScrollTabsRight && els.deckTabsBar) {
      els.btnScrollTabsRight.addEventListener('click', () => {
        els.deckTabsBar.scrollBy({ left: 240, behavior: 'smooth' });
      });
    }

    if (els.btnAddTopic && els.topicModal) {
      els.btnAddTopic.addEventListener('click', () => {
        if (els.topicModalTitle) {
          els.topicModalTitle.textContent = state.uiLang === 'ko' ? '새 주제 만들기' : 'New Topic';
        }
        if (els.inputTopicEmoji) els.inputTopicEmoji.value = '📚';
        if (els.inputTopicName) els.inputTopicName.value = '';
        if (els.topicGroupSelectWrap) {
          els.topicGroupSelectWrap.classList.toggle(
            'hidden',
            state.mainCategory === 'grammar' || state.mainCategory === 'quiz-words'
          );
        }
        els.topicModal.classList.remove('hidden');
        if (els.inputTopicName) els.inputTopicName.focus();
      });
    }

    if (els.btnCancelTopicModal && els.topicModal) {
      els.btnCancelTopicModal.addEventListener('click', () => {
        els.topicModal.classList.add('hidden');
      });
    }

    if (els.btnSaveTopicModal && els.topicModal) {
      els.btnSaveTopicModal.addEventListener('click', () => {
        const name = (els.inputTopicName && els.inputTopicName.value || '').trim();
        const emoji = (els.inputTopicEmoji && els.inputTopicEmoji.value || '📚').trim() || '📚';
        if (!name) {
          showToast(state.uiLang === 'ko' ? '주제 이름을 입력하세요' : 'Please enter a topic name');
          return;
        }
        const newDeck = {
          id: `custom-${Date.now()}`,
          category: state.mainCategory === 'grammar' ? 'grammar' : state.mainCategory === 'quiz-words' ? 'quiz-words' : 'words',
          group: els.selectTopicWordGroup ? els.selectTopicWordGroup.value : 'daily-life',
          emoji,
          title: name,
          cards: [],
        };
        state.decks.push(newDeck);
        state.activeDeckId = newDeck.id;
        state.cardIndex = 0;
        state.sheetPage = 0;
        els.topicModal.classList.add('hidden');
        saveState();
        renderAll();
        showToast(state.uiLang === 'ko' ? '새 주제가 추가되었습니다!' : 'Topic created!');
      });
    }

    if (els.btnOpenQuizWords) {
      els.btnOpenQuizWords.addEventListener('click', () => {
        state.mainCategory = 'quiz-words';
        state.mode = 'study';
        state.cardIndex = 0;
        state.sheetPage = 0;
        const first = getCategoryDecks('quiz-words')[0];
        if (first) state.activeDeckId = first.id;
        saveState();
        renderAll();
      });
    }

    if (els.btnOpenTopik) {
      els.btnOpenTopik.addEventListener('click', () => {
        state.mainCategory = 'topik';
        saveState();
        renderAll();
      });
    }

    if (els.btnOpenBuilder) {
      els.btnOpenBuilder.addEventListener('click', () => {
        state.mainCategory = 'builder';
        saveState();
        renderAll();
      });
    }

    if (els.btnModeStudy) els.btnModeStudy.addEventListener('click', () => setMode('study'));
    if (els.btnModeSheet) els.btnModeSheet.addEventListener('click', () => setMode('sheet'));
    if (els.btnModeQuiz) els.btnModeQuiz.addEventListener('click', () => setMode('quiz'));
    if (els.btnModeMatch) els.btnModeMatch.addEventListener('click', () => setMode('match'));
    if (els.btnModeTyping) els.btnModeTyping.addEventListener('click', () => setMode('typing'));
    if (els.btnModeHandwriting) els.btnModeHandwriting.addEventListener('click', () => setMode('handwriting'));
    if (els.btnModeHangman) els.btnModeHangman.addEventListener('click', () => setMode('hangman'));
    if (els.btnModeManage) els.btnModeManage.addEventListener('click', () => setMode('manage'));

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter || 'all';
        state.cardIndex = 0;
        state.isFlipped = false;
        document.querySelectorAll('.filter-btn').forEach((b) => {
          const isActive = b.dataset.filter === state.filter;
          b.className = isActive
            ? 'filter-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer'
            : 'filter-btn px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
        });
        renderAll();
      });
    });

    if (els.btnShuffleCards) {
      els.btnShuffleCards.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck || !Array.isArray(deck.cards) || deck.cards.length < 2) return;
        for (let i = deck.cards.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [deck.cards[i], deck.cards[j]] = [deck.cards[j], deck.cards[i]];
        }
        state.cardIndex = 0;
        state.isFlipped = false;
        renderAll();
        showToast(state.uiLang === 'ko' ? '카드를 섞었습니다!' : 'Cards shuffled!');
      });
    }

    if (els.btnToggleDirection) {
      els.btnToggleDirection.addEventListener('click', () => {
        state.direction = state.direction === 'en-kr' ? 'kr-en' : 'en-kr';
        state.isFlipped = false;
        saveState();
        renderAll();
      });
    }

    if (els.flashcardInner) {
      els.flashcardInner.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        state.isFlipped = !state.isFlipped;
        els.flashcardInner.style.transform = state.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
      });
    }

    if (els.btnToggleMastered) {
      els.btnToggleMastered.addEventListener('click', () => {
        const deck = getActiveDeck();
        const filtered = getFilteredCards(deck);
        if (filtered.length === 0) return;
        const card = filtered[state.cardIndex];
        if (!card) return;
        const key = card.id || card.kr;
        if (state.masteredMap[key]) {
          delete state.masteredMap[key];
        } else {
          state.masteredMap[key] = true;
          state.profile.xp = (state.profile.xp || 0) + 5;
          state.profile.todayXp = (state.profile.todayXp || 0) + 5;
        }
        saveState();
        renderAll();
        pushDeviceScoreLive();
      });
    }

    if (els.btnPrevCard) {
      els.btnPrevCard.addEventListener('click', () => {
        state.cardIndex = Math.max(0, state.cardIndex - 1);
        state.isFlipped = false;
        renderActiveDeck();
      });
    }

    if (els.btnNextCard) {
      els.btnNextCard.addEventListener('click', () => {
        const deck = getActiveDeck();
        const filtered = getFilteredCards(deck);
        const max = Math.max(0, filtered.length - 1);
        state.cardIndex = Math.min(max, state.cardIndex + 1);
        state.isFlipped = false;
        renderActiveDeck();
      });
    }

    const speakCurrentCard = (rate) => {
      const deck = getActiveDeck();
      const filtered = getFilteredCards(deck);
      const cur = filtered[state.cardIndex];
      if (cur && cur.kr) speakText(cur.kr, rate);
    };
    ['btn-speak-front-slow', 'btn-speak-back-slow'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', (e) => { e.stopPropagation(); speakCurrentCard(0.7); });
    });
    ['btn-speak-front-fast', 'btn-speak-back-fast'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', (e) => { e.stopPropagation(); speakCurrentCard(1.0); });
    });

    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (state.mode !== 'study') return;
      if (e.code === 'Space') {
        e.preventDefault();
        state.isFlipped = !state.isFlipped;
        if (els.flashcardInner) {
          els.flashcardInner.style.transform = state.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
        }
      } else if (e.code === 'ArrowLeft') {
        els.btnPrevCard?.click();
      } else if (e.code === 'ArrowRight') {
        els.btnNextCard?.click();
      }
    });

    document.querySelectorAll('.theme-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.themeChoice);
        saveState();
        if (els.themeDropdownPanel) els.themeDropdownPanel.classList.add('hidden');
      });
    });

    const dataPanel = document.getElementById('data-dropdown-panel');
    const positionFixedDropdown = (triggerBtn, panelEl) => {
      if (!triggerBtn || !panelEl) return;
      const rect = triggerBtn.getBoundingClientRect();
      const panelW = panelEl.offsetWidth || 192;
      const left = Math.max(8, Math.min(window.innerWidth - panelW - 8, rect.right - panelW));
      panelEl.style.top = `${rect.bottom + 8}px`;
      panelEl.style.left = `${left}px`;
      panelEl.style.right = 'auto';
    };

    if (els.btnDataMenu && dataPanel) {
      els.btnDataMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        if (els.themeDropdownPanel) els.themeDropdownPanel.classList.add('hidden');
        const willOpen = dataPanel.classList.contains('hidden');
        dataPanel.classList.toggle('hidden');
        if (willOpen) positionFixedDropdown(els.btnDataMenu, dataPanel);
      });
    }
    const btnSyncGh = document.getElementById('btn-sync-github');
    if (btnSyncGh) {
      btnSyncGh.addEventListener('click', async () => {
        if (dataPanel) dataPanel.classList.add('hidden');
        await loadDecks();
        renderAll();
        showToast('Synced from GitHub!');
      });
    }
    const btnExportJson = document.getElementById('btn-export-json');
    if (btnExportJson) {
      btnExportJson.addEventListener('click', () => {
        if (dataPanel) dataPanel.classList.add('hidden');
        const blob = new Blob([JSON.stringify({ decks: state.decks }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'decks.json';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast('Exported decks.json!');
      });
    }
    const inputImportJson = document.getElementById('input-import-json');
    if (inputImportJson) {
      inputImportJson.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const imported = Array.isArray(parsed) ? parsed : parsed.decks;
          if (Array.isArray(imported) && imported.length > 0) {
            state.decks = imported;
            state.activeDeckId = imported[0].id;
            saveState();
            renderAll();
            showToast(`Imported ${imported.length} topics!`);
          }
        } catch (_) {
          showToast('Invalid JSON file');
        }
        e.target.value = '';
        if (dataPanel) dataPanel.classList.add('hidden');
      });
    }

    const btnRenameDeck = document.getElementById('btn-rename-deck');
    if (btnRenameDeck) {
      btnRenameDeck.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck) return;
        const newName = window.prompt('Rename topic:', deck.title || '');
        if (newName && newName.trim()) {
          deck.title = newName.trim();
          saveState();
          renderAll();
        }
      });
    }
    const deleteCurrentDeck = () => {
      const deck = getActiveDeck();
      if (!deck) return;
      if (!window.confirm(`Delete topic "${deck.title}"?`)) return;
      state.decks = state.decks.filter((d) => d.id !== deck.id);
      state.activeDeckId = state.decks[0]?.id || null;
      saveState();
      renderAll();
      showToast('Topic deleted');
    };
    const btnDelDeckHdr = document.getElementById('btn-delete-deck-header');
    const btnDelDeckManage = document.getElementById('btn-delete-deck');
    if (btnDelDeckHdr) btnDelDeckHdr.addEventListener('click', deleteCurrentDeck);
    if (btnDelDeckManage) btnDelDeckManage.addEventListener('click', deleteCurrentDeck);

    document.addEventListener('click', (e) => {
      if (dataPanel && !e.target.closest('#data-menu-container')) dataPanel.classList.add('hidden');
      if (els.themeDropdownPanel && !e.target.closest('#theme-menu-container')) els.themeDropdownPanel.classList.add('hidden');
      if (els.allTopicsDropdown && !e.target.closest('#all-topics-menu-container')) els.allTopicsDropdown.classList.add('hidden');
    });

    if (els.btnSheetPrevPage) {
      els.btnSheetPrevPage.addEventListener('click', () => {
        state.sheetPage = Math.max(0, state.sheetPage - 1);
        renderActiveDeck();
      });
    }

    if (els.btnSheetNextPage) {
      els.btnSheetNextPage.addEventListener('click', () => {
        state.sheetPage += 1;
        renderActiveDeck();
      });
    }

    if (els.btnAllTopicsMenu && els.allTopicsDropdown) {
      els.btnAllTopicsMenu.addEventListener('click', () => {
        els.allTopicsDropdown.classList.toggle('hidden');
      });
    }

    if (els.btnToggleTheme && els.themeDropdownPanel) {
      els.btnToggleTheme.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dataPanel) dataPanel.classList.add('hidden');
        const willOpen = els.themeDropdownPanel.classList.contains('hidden');
        els.themeDropdownPanel.classList.toggle('hidden');
        if (willOpen) positionFixedDropdown(els.btnToggleTheme, els.themeDropdownPanel);
      });
    }

    if (els.btnOpenRanking && els.rankingModal) {
      els.btnOpenRanking.addEventListener('click', async () => {
        els.rankingModal.classList.remove('hidden');
        await pushDeviceScoreLive();
        await pullLiveScoresFromCloud();
        renderRankingLeaderboard();
      });
    }

    if (els.btnOpenRankingMobile && els.rankingModal) {
      els.btnOpenRankingMobile.addEventListener('click', async () => {
        els.rankingModal.classList.remove('hidden');
        await pushDeviceScoreLive();
        await pullLiveScoresFromCloud();
        renderRankingLeaderboard();
      });
    }

    if (els.btnCloseRankingModal && els.rankingModal) {
      els.btnCloseRankingModal.addEventListener('click', () => {
        els.rankingModal.classList.add('hidden');
      });
    }

    if (els.btnForceLiveSync) {
      els.btnForceLiveSync.addEventListener('click', async () => {
        await pushDeviceScoreLive();
        await pullLiveScoresFromCloud();
        renderRankingLeaderboard();
        showToast('Synced leaderboard & account!');
      });
    }

    if (els.btnToggleAuthPassword && els.inputAuthPassword) {
      els.btnToggleAuthPassword.addEventListener('click', () => {
        const isPw = els.inputAuthPassword.type === 'password';
        els.inputAuthPassword.type = isPw ? 'text' : 'password';
        els.btnToggleAuthPassword.textContent = isPw ? '🙈' : '👁️';
      });
    }
  }

  /* ------------------------------------------------------------------------
     QUIZ, MATCH, TYPING, HANGMAN, MANAGE & LEADERBOARD RENDERERS
     ------------------------------------------------------------------------ */
  const quizState = { questions: [], index: 0, score: 0, answered: false, filter: 'all', dir: 'kr-en' };
  const matchState = { pairs: [], selectedKr: null, selectedEn: null, matchedCount: 0, startTs: 0, timer: null };
  const typingState = { queue: [], index: 0, correct: 0, total: 0, timeLeft: 60, timer: null };
  const hwState = {
    filter: 'all',
    manualIds: new Set(),
    queue: [],
    index: 0,
    correct: 0,
    strokes: [],
    drawing: false,
    penOnly: false,
  };
  const hangmanState = { card: null, target: '', guessed: new Set(), lives: 6, streak: 0, lang: 'kr' };

  function speakText(text, rate = 1.0) {
    if (!text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = rate;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startQuiz() {
    const deck = getActiveDeck();
    let cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    if (cards.length === 0) {
      cards = state.decks.flatMap((d) => (Array.isArray(d.cards) ? d.cards : []));
    }
    const masteredCount = cards.filter((c) => state.masteredMap[c.id || c.kr]).length;
    const countAll = document.getElementById('quiz-count-all');
    const countMast = document.getElementById('quiz-count-mastered');
    if (countAll) countAll.textContent = String(cards.length);
    if (countMast) countMast.textContent = String(masteredCount);

    const pool = quizState.filter === 'mastered'
      ? cards.filter((c) => state.masteredMap[c.id || c.kr])
      : cards;
    quizState.questions = shuffleArray(pool).slice(0, 10);
    quizState.index = 0;
    quizState.score = 0;
    quizState.answered = false;

    const qWrap = document.getElementById('quiz-question-container');
    const sumWrap = document.getElementById('quiz-summary-container');
    if (qWrap) qWrap.classList.remove('hidden');
    if (sumWrap) sumWrap.classList.add('hidden');
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const qText = document.getElementById('quiz-question-text');
    const optGrid = document.getElementById('quiz-options-grid');
    const prog = document.getElementById('quiz-progress-badge');
    const score = document.getElementById('quiz-score-badge');
    const fb = document.getElementById('quiz-feedback-footer');
    const qWrap = document.getElementById('quiz-question-container');
    const sumWrap = document.getElementById('quiz-summary-container');
    const deck = getActiveDeck();
    const allCards = deck && Array.isArray(deck.cards) ? deck.cards : [];

    if (fb) fb.classList.add('hidden');
    quizState.answered = false;

    if (quizState.questions.length === 0) {
      if (qText) qText.textContent = 'No cards available';
      if (optGrid) optGrid.innerHTML = '';
      if (prog) prog.textContent = 'Question 0 / 0';
      if (score) score.textContent = 'Score: 0 / 0';
      return;
    }

    if (quizState.index >= quizState.questions.length) {
      if (qWrap) qWrap.classList.add('hidden');
      if (sumWrap) sumWrap.classList.remove('hidden');
      const finalTxt = document.getElementById('quiz-final-score-text');
      if (finalTxt) finalTxt.textContent = `You scored ${quizState.score} out of ${quizState.questions.length}!`;
      return;
    }

    const cur = quizState.questions[quizState.index];
    const dir = quizState.dir === 'mixed' ? (Math.random() < 0.5 ? 'kr-en' : 'en-kr') : quizState.dir;
    const isKrToEn = dir === 'kr-en';
    if (qText) qText.textContent = isKrToEn ? (cur.kr || '') : (cur.en || '');
    if (prog) prog.textContent = `Question ${quizState.index + 1} / ${quizState.questions.length}`;
    if (score) score.textContent = `Score: ${quizState.score} / ${quizState.index}`;

    const distractors = shuffleArray(allCards.filter((c) => (c.id || c.kr) !== (cur.id || cur.kr))).slice(0, 3);
    const options = shuffleArray([cur, ...distractors]);

    if (optGrid) {
      optGrid.innerHTML = options
        .map((opt) => {
          const label = isKrToEn ? (opt.en || '') : (opt.kr || '');
          const isRight = (opt.id || opt.kr) === (cur.id || cur.kr);
          return `<button type="button" data-correct="${isRight ? '1' : '0'}" class="quiz-opt-btn p-3.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-left text-sm font-bold text-slate-800 transition cursor-pointer">${escapeHtml(label)}</button>`;
        })
        .join('');

      optGrid.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (quizState.answered) return;
          quizState.answered = true;
          const ok = btn.dataset.correct === '1';
          if (ok) {
            quizState.score += 1;
            state.profile.xp = (state.profile.xp || 0) + 5;
            state.profile.todayXp = (state.profile.todayXp || 0) + 5;
            saveState();
            renderHeaderTranslations();
            pushDeviceScoreLive();
            btn.className = 'quiz-opt-btn p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-left text-sm font-bold text-emerald-800';
          } else {
            btn.className = 'quiz-opt-btn p-3.5 rounded-xl bg-rose-50 border-2 border-rose-500 text-left text-sm font-bold text-rose-800';
            optGrid.querySelectorAll('[data-correct="1"]').forEach((r) => {
              r.className = 'quiz-opt-btn p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-left text-sm font-bold text-emerald-800';
            });
          }
          if (score) score.textContent = `Score: ${quizState.score} / ${quizState.index + 1}`;
          const fbTxt = document.getElementById('quiz-feedback-text');
          if (fbTxt) {
            fbTxt.textContent = ok ? '✓ Correct! (+5 XP)' : `✕ Answer: ${isKrToEn ? cur.en : cur.kr}`;
            fbTxt.className = ok ? 'text-xs sm:text-sm font-bold text-emerald-700' : 'text-xs sm:text-sm font-bold text-rose-700';
          }
          if (fb) fb.classList.remove('hidden');
        });
      });
    }
  }

  function startMatch() {
    clearInterval(matchState.timer);
    matchState.timer = null;
    const deck = getActiveDeck();
    const cards = deck && Array.isArray(deck.cards) ? shuffleArray(deck.cards).slice(0, 6) : [];
    matchState.pairs = cards;
    matchState.selectedKr = null;
    matchState.selectedEn = null;
    matchState.matchedCount = 0;
    matchState.startTs = 0;

    const board = document.getElementById('match-board-container');
    const sum = document.getElementById('match-summary-container');
    const colKr = document.getElementById('match-col-kr');
    const colEn = document.getElementById('match-col-en');
    const pairsBadge = document.getElementById('match-pairs-badge');
    const timerBadge = document.getElementById('match-timer-badge');
    if (board) board.classList.remove('hidden');
    if (sum) sum.classList.add('hidden');
    if (pairsBadge) pairsBadge.textContent = `Matched: 0 / ${cards.length}`;
    if (timerBadge) timerBadge.textContent = '⏱️ 0.0s';

    const ensureMatchTimerStarted = () => {
      if (matchState.timer || matchState.startTs) return;
      matchState.startTs = Date.now();
      matchState.timer = setInterval(() => {
        if (timerBadge) timerBadge.textContent = `⏱️ ${((Date.now() - matchState.startTs) / 1000).toFixed(1)}s`;
      }, 100);
    };

    const checkPair = () => {
      if (!matchState.selectedKr || !matchState.selectedEn) return;
      const krBtn = matchState.selectedKr;
      const enBtn = matchState.selectedEn;
      if (krBtn.dataset.key === enBtn.dataset.key) {
        krBtn.disabled = enBtn.disabled = true;
        krBtn.className = enBtn.className = 'w-full p-3 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-xs sm:text-sm font-bold text-emerald-700 opacity-70';
        matchState.matchedCount += 1;
        if (pairsBadge) pairsBadge.textContent = `Matched: ${matchState.matchedCount} / ${cards.length}`;
        if (matchState.matchedCount === cards.length) {
          clearInterval(matchState.timer);
          matchState.timer = null;
          const secs = ((Date.now() - matchState.startTs) / 1000).toFixed(1);
          if (board) board.classList.add('hidden');
          if (sum) sum.classList.remove('hidden');
          const ft = document.getElementById('match-final-time-text');
          if (ft) ft.textContent = `Completed in ${secs} seconds! (+15 XP)`;
          state.profile.xp = (state.profile.xp || 0) + 15;
          state.profile.todayXp = (state.profile.todayXp || 0) + 15;
          saveState();
          renderHeaderTranslations();
          pushDeviceScoreLive();
        }
      } else {
        krBtn.classList.remove('ring-2', 'ring-indigo-500');
        enBtn.classList.remove('ring-2', 'ring-indigo-500');
      }
      matchState.selectedKr = null;
      matchState.selectedEn = null;
    };

    if (colKr) {
      colKr.innerHTML = shuffleArray(cards)
        .map((c) => `<button type="button" data-key="${escapeHtml(c.id || c.kr)}" class="match-kr-btn font-kr w-full p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-sm font-bold text-slate-900 cursor-pointer">${escapeHtml(c.kr || '')}</button>`)
        .join('');
      colKr.querySelectorAll('.match-kr-btn').forEach((b) => {
        b.addEventListener('click', () => {
          ensureMatchTimerStarted();
          colKr.querySelectorAll('.match-kr-btn').forEach((x) => x.classList.remove('ring-2', 'ring-indigo-500'));
          b.classList.add('ring-2', 'ring-indigo-500');
          matchState.selectedKr = b;
          checkPair();
        });
      });
    }
    if (colEn) {
      colEn.innerHTML = shuffleArray(cards)
        .map((c) => `<button type="button" data-key="${escapeHtml(c.id || c.kr)}" class="match-en-btn w-full p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">${escapeHtml(c.en || '')}</button>`)
        .join('');
      colEn.querySelectorAll('.match-en-btn').forEach((b) => {
        b.addEventListener('click', () => {
          ensureMatchTimerStarted();
          colEn.querySelectorAll('.match-en-btn').forEach((x) => x.classList.remove('ring-2', 'ring-indigo-500'));
          b.classList.add('ring-2', 'ring-indigo-500');
          matchState.selectedEn = b;
          checkPair();
        });
      });
    }
  }

  function ensureTypingTimerStarted() {
    if (typingState.timer || typingState.timeLeft <= 0) return;
    const tBadge = document.getElementById('typing-timer-badge');
    typingState.timer = setInterval(() => {
      typingState.timeLeft -= 1;
      if (tBadge) tBadge.textContent = `⏱️ ${typingState.timeLeft}s`;
      if (typingState.timeLeft <= 0) {
        clearInterval(typingState.timer);
        typingState.timer = null;
        const arena = document.getElementById('typing-arena-container');
        const sum = document.getElementById('typing-summary-container');
        if (arena) arena.classList.add('hidden');
        if (sum) sum.classList.remove('hidden');
        const rw = document.getElementById('typing-result-wpm');
        const rwords = document.getElementById('typing-result-words');
        const racc = document.getElementById('typing-result-acc');
        const acc = typingState.total > 0 ? Math.round((typingState.correct / typingState.total) * 100) : 100;
        if (rw) rw.textContent = `${typingState.correct} WPM`;
        if (rwords) rwords.textContent = String(typingState.correct);
        if (racc) racc.textContent = `${acc}%`;
      }
    }, 1000);
  }

  function startTyping() {
    clearInterval(typingState.timer);
    typingState.timer = null;
    const deck = getActiveDeck();
    typingState.queue = deck && Array.isArray(deck.cards) ? shuffleArray(deck.cards) : [];
    typingState.index = 0;
    typingState.correct = 0;
    typingState.total = 0;
    typingState.timeLeft = 60;

    const arena = document.getElementById('typing-arena-container');
    const sum = document.getElementById('typing-summary-container');
    const tBadge = document.getElementById('typing-timer-badge');
    const wBadge = document.getElementById('typing-wpm-badge');
    const aBadge = document.getElementById('typing-acc-badge');
    const tInput = document.getElementById('input-typing-box');
    if (arena) arena.classList.remove('hidden');
    if (sum) sum.classList.add('hidden');
    if (tBadge) tBadge.textContent = '⏱️ 60s';
    if (wBadge) wBadge.textContent = '⚡ 0 WPM';
    if (aBadge) aBadge.textContent = '🎯 100% Acc';
    if (tInput) {
      tInput.value = '';
      tInput.focus();
    }
    renderTypingWord();
  }

  function renderTypingWord() {
    const krEl = document.getElementById('typing-target-kr');
    const enEl = document.getElementById('typing-target-en');
    if (typingState.queue.length === 0) {
      if (krEl) krEl.textContent = 'No cards';
      if (enEl) enEl.textContent = '';
      return;
    }
    const cur = typingState.queue[typingState.index % typingState.queue.length];
    if (krEl) krEl.textContent = cur.kr || '';
    if (enEl) enEl.textContent = cur.en || '';
  }

  function startHangman() {
    // Hangman mode is hidden in UI; keep function defined to avoid ReferenceError.
  }

  function renderManageList() {
    const list = document.getElementById('manage-cards-list');
    if (!list) return;
    const deck = getActiveDeck();
    const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    if (cards.length === 0) {
      list.innerHTML = `<div class="bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center text-xs text-slate-500">No items in this topic yet. Add one above!</div>`;
      return;
    }
    list.innerHTML = cards
      .map((c, idx) => `
        <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div class="min-w-0 flex-1">
            <p class="font-kr text-sm font-extrabold text-slate-900 truncate">${escapeHtml(c.kr || '')}</p>
            <p class="text-xs text-slate-600 truncate">${escapeHtml(c.en || '')}${c.note ? ` • <span class="text-rose-500">${escapeHtml(c.note)}</span>` : ''}</p>
          </div>
          <button type="button" data-del-idx="${idx}" class="manage-del-btn shrink-0 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">Delete</button>
        </div>
      `)
      .join('');
    list.querySelectorAll('.manage-del-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.delIdx);
        if (!deck || !Array.isArray(deck.cards)) return;
        deck.cards.splice(i, 1);
        saveState();
        renderAll();
        showToast('Card deleted');
      });
    });
  }

  function renderRankingLeaderboard() {
    const list = document.getElementById('ranking-leaderboard-list');
    if (!list) return;
    const entries = Object.values(state.liveScores || {});
    if (entries.length === 0) {
      entries.push({
        name: state.profile.name || 'User',
        xp: state.profile.xp || 0,
        todayXp: state.profile.todayXp || 0,
      });
    }
    entries.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    list.innerHTML = entries
      .slice(0, 20)
      .map((u, i) => `
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-6 text-center text-xs font-extrabold text-slate-500">${i + 1}</span>
            <span class="text-xs font-bold text-slate-900 truncate">${escapeHtml(u.name || 'User')}</span>
          </div>
          <span class="text-xs font-extrabold text-indigo-700 shrink-0">${Number(u.xp || 0)} XP</span>
        </div>
      `)
      .join('');
  }

  function resizeHwCanvas() {
    const canvas = document.getElementById('hw-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
    redrawHwCanvas();
  }

  function redrawHwCanvas() {
    const canvas = document.getElementById('hw-canvas');
    const placeholder = document.getElementById('hw-canvas-placeholder');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    const isDark = document.documentElement.classList.contains('dark');
    ctx.strokeStyle = isDark ? '#f8fafc' : '#0f172a';
    ctx.lineWidth = 4;
    hwState.strokes.forEach((stroke) => {
      if (stroke.length < 1) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      if (stroke.length === 1) {
        ctx.lineTo(stroke[0].x + 0.1, stroke[0].y + 0.1);
      } else {
        for (let i = 1; i < stroke.length; i++) {
          ctx.lineTo(stroke[i].x, stroke[i].y);
        }
      }
      ctx.stroke();
    });
    if (placeholder) placeholder.classList.toggle('hidden', hwState.strokes.length > 0);
  }

  function updateHwCounts() {
    const deck = getActiveDeck();
    const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    const masteredCount = cards.filter((c) => state.masteredMap[c.id || c.kr]).length;
    const manualCount = cards.filter((c) => hwState.manualIds.has(c.id || c.kr)).length;
    const ca = document.getElementById('hw-count-all');
    const cm = document.getElementById('hw-count-mastered');
    const cman = document.getElementById('hw-count-manual');
    if (ca) ca.textContent = String(cards.length);
    if (cm) cm.textContent = String(masteredCount);
    if (cman) cman.textContent = String(manualCount);
    const btnOpen = document.getElementById('btn-hw-open-manual');
    if (btnOpen) btnOpen.classList.toggle('hidden', hwState.filter !== 'manual');

    document.querySelectorAll('.hw-filter-btn').forEach((b) => {
      const active = b.dataset.hwFilter === hwState.filter;
      b.className = active
        ? 'hw-filter-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer'
        : 'hw-filter-btn px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
    });
  }

  function startHandwriting() {
    const deck = getActiveDeck();
    const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    updateHwCounts();
    let pool = cards;
    if (hwState.filter === 'mastered') {
      pool = cards.filter((c) => state.masteredMap[c.id || c.kr]);
    } else if (hwState.filter === 'manual') {
      pool = cards.filter((c) => hwState.manualIds.has(c.id || c.kr));
    }
    hwState.queue = shuffleArray(pool);
    hwState.index = 0;
    hwState.correct = 0;
    hwState.strokes = [];

    const arena = document.getElementById('hw-arena');
    const summary = document.getElementById('hw-summary');
    if (arena) arena.classList.remove('hidden');
    if (summary) summary.classList.add('hidden');
    renderHandwritingCard();
    setTimeout(resizeHwCanvas, 30);
  }

  function renderHandwritingCard() {
    const total = hwState.queue.length;
    const progLabel = document.getElementById('hw-progress-label');
    const pctLabel = document.getElementById('hw-percent-label');
    const progBar = document.getElementById('hw-progress-bar');
    const promptEl = document.getElementById('hw-prompt-en');
    const ansBox = document.getElementById('hw-answer-box');
    const revealBtn = document.getElementById('btn-hw-reveal');
    const arena = document.getElementById('hw-arena');
    const summary = document.getElementById('hw-summary');
    const sumText = document.getElementById('hw-summary-text');

    if (total === 0) {
      if (promptEl) {
        promptEl.textContent = hwState.filter === 'manual' ? 'Tap "Select Words" to pick words' : 'No words in this filter';
      }
      if (progLabel) progLabel.textContent = '0 / 0';
      if (pctLabel) pctLabel.textContent = '0% done';
      if (progBar) progBar.style.width = '0%';
      if (ansBox) ansBox.classList.add('hidden');
      if (revealBtn) revealBtn.classList.add('hidden');
      hwState.strokes = [];
      redrawHwCanvas();
      return;
    }

    if (hwState.index >= total) {
      if (arena) arena.classList.add('hidden');
      if (summary) summary.classList.remove('hidden');
      if (progLabel) progLabel.textContent = `${total} / ${total}`;
      if (pctLabel) pctLabel.textContent = '100% done';
      if (progBar) progBar.style.width = '100%';
      if (sumText) sumText.textContent = `Done! You got ${hwState.correct} / ${total} right.`;
      return;
    }

    const cur = hwState.queue[hwState.index];
    const pct = Math.round((hwState.index / total) * 100);
    if (progLabel) progLabel.textContent = `${hwState.index + 1} / ${total}`;
    if (pctLabel) pctLabel.textContent = `${pct}% done`;
    if (progBar) progBar.style.width = `${pct}%`;
    if (promptEl) promptEl.textContent = cur.en || '—';
    if (ansBox) ansBox.classList.add('hidden');
    if (revealBtn) revealBtn.classList.remove('hidden');
    hwState.strokes = [];
    redrawHwCanvas();
  }

  function openHwManualModal() {
    const modal = document.getElementById('hw-manual-modal');
    const list = document.getElementById('hw-manual-list');
    const deck = getActiveDeck();
    const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    if (!modal || !list) return;
    list.innerHTML = cards
      .map((c) => {
        const key = c.id || c.kr;
        const checked = hwState.manualIds.has(key) ? 'checked' : '';
        return `<label class="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 cursor-pointer">
          <input type="checkbox" data-hw-id="${escapeHtml(key)}" ${checked} class="hw-manual-chk rounded border-slate-300 text-indigo-600" />
          <span class="font-kr text-sm font-extrabold text-slate-900">${escapeHtml(c.kr || '')}</span>
          <span class="text-xs text-slate-500 truncate ml-auto">${escapeHtml(c.en || '')}</span>
        </label>`;
      })
      .join('');
    modal.classList.remove('hidden');
  }

  const _origRenderActiveDeck = renderActiveDeck;
  renderActiveDeck = function () {
    if (state.mode !== 'match' && matchState.timer) {
      clearInterval(matchState.timer);
      matchState.timer = null;
    }
    if (state.mode !== 'typing' && typingState.timer) {
      clearInterval(typingState.timer);
      typingState.timer = null;
    }
    _origRenderActiveDeck();
    if (state.mode === 'quiz') startQuiz();
    else if (state.mode === 'match') startMatch();
    else if (state.mode === 'typing') startTyping();
    else if (state.mode === 'handwriting') startHandwriting();
    else if (state.mode === 'hangman') startHangman();
    else if (state.mode === 'manage') renderManageList();
  };

  function bindExtraViewEvents() {
    const qNext = document.getElementById('btn-quiz-next');
    if (qNext) qNext.addEventListener('click', () => { quizState.index += 1; renderQuizQuestion(); });
    const qRestart = document.getElementById('btn-restart-quiz');
    if (qRestart) qRestart.addEventListener('click', startQuiz);
    const qAgain = document.getElementById('btn-quiz-play-again');
    if (qAgain) qAgain.addEventListener('click', startQuiz);
    const qDir = document.getElementById('select-quiz-direction');
    if (qDir) qDir.addEventListener('change', () => { quizState.dir = qDir.value; startQuiz(); });
    const qSlow = document.getElementById('btn-quiz-speak-slow');
    if (qSlow) qSlow.addEventListener('click', () => { const c = quizState.questions[quizState.index]; if (c) speakText(c.kr, 0.7); });
    const qFast = document.getElementById('btn-quiz-speak-fast');
    if (qFast) qFast.addEventListener('click', () => { const c = quizState.questions[quizState.index]; if (c) speakText(c.kr, 1.0); });
    document.querySelectorAll('.quiz-filter-btn').forEach((b) => {
      b.addEventListener('click', () => { quizState.filter = b.dataset.quizFilter || 'all'; startQuiz(); });
    });

    const mRestart = document.getElementById('btn-restart-match');
    if (mRestart) mRestart.addEventListener('click', startMatch);
    const mAgain = document.getElementById('btn-match-play-again');
    if (mAgain) mAgain.addEventListener('click', startMatch);

    const tRestart = document.getElementById('btn-restart-typing');
    if (tRestart) tRestart.addEventListener('click', startTyping);
    const tAgain = document.getElementById('btn-typing-play-again');
    if (tAgain) tAgain.addEventListener('click', startTyping);
    const tSpeak = document.getElementById('btn-typing-speak-fast');
    if (tSpeak) {
      tSpeak.addEventListener('click', () => {
        if (typingState.queue.length === 0) return;
        const cur = typingState.queue[typingState.index % typingState.queue.length];
        if (cur && cur.kr) speakText(cur.kr, 0.9);
      });
    }
    const tKbdBtn = document.getElementById('btn-toggle-typing-kbd');
    const tKbdWrap = document.getElementById('typing-hangul-keyboard');
    if (tKbdBtn && tKbdWrap) {
      tKbdBtn.addEventListener('click', () => {
        tKbdWrap.classList.toggle('hidden');
      });
    }

    // Auto English QWERTY -> Korean Hangul (2-bulsik) converter
    const EN_TO_KO_KEY = {
      q: 'ㅂ', Q: 'ㅃ', w: 'ㅈ', W: 'ㅉ', e: 'ㄷ', E: 'ㄸ', r: 'ㄱ', R: 'ㄲ', t: 'ㅅ', T: 'ㅆ',
      y: 'ㅛ', Y: 'ㅛ', u: 'ㅕ', U: 'ㅕ', i: 'ㅑ', I: 'ㅑ', o: 'ㅐ', O: 'ㅒ', p: 'ㅔ', P: 'ㅖ',
      a: 'ㅁ', A: 'ㅁ', s: 'ㄴ', S: 'ㄴ', d: 'ㅇ', D: 'ㅇ', f: 'ㄹ', F: 'ㄹ', g: 'ㅎ', G: 'ㅎ',
      h: 'ㅗ', H: 'ㅗ', j: 'ㅓ', J: 'ㅓ', k: 'ㅏ', K: 'ㅏ', l: 'ㅣ', L: 'ㅣ',
      z: 'ㅋ', Z: 'ㅋ', x: 'ㅌ', X: 'ㅌ', c: 'ㅊ', C: 'ㅊ', v: 'ㅍ', V: 'ㅍ',
      b: 'ㅠ', B: 'ㅠ', n: 'ㅜ', N: 'ㅜ', m: 'ㅡ', M: 'ㅡ',
    };
    const KO_CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
    const KO_JUNG = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
    const KO_JONG = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
    const COMB_JUNG = { 'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ' };
    const COMB_JONG = { 'ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ' };

    const enToHangul = (raw) => {
      const jamos = [];
      for (const ch of raw) {
        if (EN_TO_KO_KEY[ch]) jamos.push(EN_TO_KO_KEY[ch]);
        else jamos.push(ch);
      }
      let out = '';
      let i = 0;
      const isCons = (c) => KO_CHO.includes(c);
      const isVowel = (c) => KO_JUNG.includes(c);
      while (i < jamos.length) {
        const c = jamos[i];
        if (isCons(c) && i + 1 < jamos.length && isVowel(jamos[i + 1])) {
          const cho = KO_CHO.indexOf(c);
          let v = jamos[i + 1];
          let step = 2;
          if (i + 2 < jamos.length && isVowel(jamos[i + 2]) && COMB_JUNG[v + jamos[i + 2]]) {
            v = COMB_JUNG[v + jamos[i + 2]];
            step = 3;
          }
          const jung = KO_JUNG.indexOf(v);
          let jong = 0;
          if (i + step < jamos.length && isCons(jamos[i + step])) {
            const c1 = jamos[i + step];
            if (i + step + 1 < jamos.length && isCons(jamos[i + step + 1]) && COMB_JONG[c1 + jamos[i + step + 1]]) {
              if (!(i + step + 2 < jamos.length && isVowel(jamos[i + step + 2]))) {
                jong = KO_JONG.indexOf(COMB_JONG[c1 + jamos[i + step + 1]]);
                step += 2;
              } else {
                jong = KO_JONG.indexOf(c1);
                step += 1;
              }
            } else if (!(i + step + 1 < jamos.length && isVowel(jamos[i + step + 1]))) {
              const idx = KO_JONG.indexOf(c1);
              if (idx > 0) {
                jong = idx;
                step += 1;
              }
            }
          }
          out += String.fromCharCode(0xAC00 + (cho * 21 + jung) * 28 + jong);
          i += step;
        } else {
          out += c;
          i += 1;
        }
      }
      return out;
    };

    const tInput = document.getElementById('input-typing-box');
    if (tInput) {
      const checkTypingValue = () => {
        ensureTypingTimerStarted();
        if (typingState.queue.length === 0) return;
        const cur = typingState.queue[typingState.index % typingState.queue.length];
        if (!cur) return;
        const target = String(cur.kr || '').trim();
        const typed = String(tInput.value || '').trim();
        if (typed === target) {
          typingState.correct += 1;
          typingState.total += 1;
          typingState.index += 1;
          tInput.value = '';
          const wBadge = document.getElementById('typing-wpm-badge');
          const aBadge = document.getElementById('typing-acc-badge');
          if (wBadge) wBadge.textContent = `⚡ ${typingState.correct} WPM`;
          if (aBadge) aBadge.textContent = `🎯 ${Math.round((typingState.correct / typingState.total) * 100)}% Acc`;
          renderTypingWord();
        }
      };

      tInput.addEventListener('input', (e) => {
        if (!e.isComposing && /[a-zA-Z]/.test(tInput.value)) {
          tInput.value = enToHangul(tInput.value);
        }
        checkTypingValue();
      });
      tInput.addEventListener('compositionend', checkTypingValue);
      tInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          typingState.total += 1;
          typingState.index += 1;
          tInput.value = '';
          renderTypingWord();
        }
      });
    }

    const hRestart = document.getElementById('btn-restart-hangman');
    if (hRestart) hRestart.addEventListener('click', startHangman);

    // Handwriting events
    document.querySelectorAll('.hw-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        hwState.filter = btn.dataset.hwFilter || 'all';
        if (hwState.filter === 'manual' && hwState.manualIds.size === 0) {
          updateHwCounts();
          openHwManualModal();
          return;
        }
        startHandwriting();
      });
    });
    const hwOpenManual = document.getElementById('btn-hw-open-manual');
    const hwCloseManual = document.getElementById('btn-hw-close-manual');
    const hwManualModal = document.getElementById('hw-manual-modal');
    const hwManualAll = document.getElementById('btn-hw-manual-all');
    const hwManualNone = document.getElementById('btn-hw-manual-none');
    const hwApplyManual = document.getElementById('btn-hw-apply-manual');
    if (hwOpenManual) hwOpenManual.addEventListener('click', openHwManualModal);
    if (hwCloseManual && hwManualModal) hwCloseManual.addEventListener('click', () => hwManualModal.classList.add('hidden'));
    if (hwManualAll) {
      hwManualAll.addEventListener('click', () => {
        document.querySelectorAll('.hw-manual-chk').forEach((chk) => { chk.checked = true; });
      });
    }
    if (hwManualNone) {
      hwManualNone.addEventListener('click', () => {
        document.querySelectorAll('.hw-manual-chk').forEach((chk) => { chk.checked = false; });
      });
    }
    if (hwApplyManual && hwManualModal) {
      hwApplyManual.addEventListener('click', () => {
        hwState.manualIds = new Set();
        document.querySelectorAll('.hw-manual-chk:checked').forEach((chk) => {
          hwState.manualIds.add(chk.dataset.hwId);
        });
        hwManualModal.classList.add('hidden');
        hwState.filter = 'manual';
        startHandwriting();
      });
    }

    const hwCanvas = document.getElementById('hw-canvas');
    if (hwCanvas) {
      const getPos = (e) => {
        const rect = hwCanvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };
      hwCanvas.addEventListener('pointerdown', (e) => {
        if (hwState.penOnly && e.pointerType !== 'pen') return;
        e.preventDefault();
        hwCanvas.setPointerCapture?.(e.pointerId);
        hwState.drawing = true;
        hwState.strokes.push([getPos(e)]);
        redrawHwCanvas();
      });
      hwCanvas.addEventListener('pointermove', (e) => {
        if (!hwState.drawing) return;
        if (hwState.penOnly && e.pointerType !== 'pen') return;
        e.preventDefault();
        const curStroke = hwState.strokes[hwState.strokes.length - 1];
        if (curStroke) {
          curStroke.push(getPos(e));
          redrawHwCanvas();
        }
      });
      const stopDraw = () => { hwState.drawing = false; };
      hwCanvas.addEventListener('pointerup', stopDraw);
      hwCanvas.addEventListener('pointercancel', stopDraw);
      window.addEventListener('resize', () => {
        if (state.mode === 'handwriting') resizeHwCanvas();
      });
    }

    const hwPenChk = document.getElementById('chk-hw-pen-only');
    if (hwPenChk) hwPenChk.addEventListener('change', () => { hwState.penOnly = hwPenChk.checked; });
    const hwUndo = document.getElementById('btn-hw-undo');
    if (hwUndo) hwUndo.addEventListener('click', () => { hwState.strokes.pop(); redrawHwCanvas(); });
    const hwClear = document.getElementById('btn-hw-clear');
    if (hwClear) hwClear.addEventListener('click', () => { hwState.strokes = []; redrawHwCanvas(); });
    const hwRestart = document.getElementById('btn-hw-restart');
    if (hwRestart) hwRestart.addEventListener('click', startHandwriting);
    const hwAgain = document.getElementById('btn-hw-play-again');
    if (hwAgain) hwAgain.addEventListener('click', startHandwriting);
    const hwSpeak = document.getElementById('btn-hw-speak');
    if (hwSpeak) {
      hwSpeak.addEventListener('click', () => {
        const cur = hwState.queue[hwState.index];
        if (cur && cur.kr) speakText(cur.kr, 0.85);
      });
    }
    const hwReveal = document.getElementById('btn-hw-reveal');
    if (hwReveal) {
      hwReveal.addEventListener('click', () => {
        const cur = hwState.queue[hwState.index];
        if (!cur) return;
        const ansBox = document.getElementById('hw-answer-box');
        const krEl = document.getElementById('hw-answer-kr');
        const noteEl = document.getElementById('hw-answer-note');
        if (krEl) krEl.textContent = cur.kr || '';
        if (noteEl) noteEl.textContent = cur.note || '';
        if (ansBox) ansBox.classList.remove('hidden');
        hwReveal.classList.add('hidden');
      });
    }
    const hwRight = document.getElementById('btn-hw-mark-right');
    if (hwRight) {
      hwRight.addEventListener('click', () => {
        hwState.correct += 1;
        state.profile.xp = (state.profile.xp || 0) + 5;
        state.profile.todayXp = (state.profile.todayXp || 0) + 5;
        saveState();
        renderHeaderTranslations();
        pushDeviceScoreLive();
        hwState.index += 1;
        renderHandwritingCard();
      });
    }
    const hwWrong = document.getElementById('btn-hw-mark-wrong');
    if (hwWrong) {
      hwWrong.addEventListener('click', () => {
        hwState.index += 1;
        renderHandwritingCard();
      });
    }

    const addCardBtn = document.getElementById('btn-add-card');
    if (addCardBtn) {
      addCardBtn.addEventListener('click', () => {
        const deck = getActiveDeck();
        if (!deck) return;
        const kr = (document.getElementById('input-new-kr')?.value || '').trim();
        const en = (document.getElementById('input-new-en')?.value || '').trim();
        const note = (document.getElementById('input-new-note')?.value || '').trim();
        if (!kr || !en) {
          showToast('Enter Korean and English');
          return;
        }
        deck.cards = deck.cards || [];
        deck.cards.push({ id: `c-${Date.now()}`, kr, en, note });
        document.getElementById('input-new-kr').value = '';
        document.getElementById('input-new-en').value = '';
        document.getElementById('input-new-note').value = '';
        saveState();
        renderAll();
        showToast('Added card!');
      });
    }

    const bulkImportBtn = document.getElementById('btn-bulk-import');
    const bulkTextarea = document.getElementById('input-bulk-list');
    const bulkFileInput = document.getElementById('input-bulk-file');

    const importBulkText = (rawText) => {
      const deck = getActiveDeck();
      if (!deck) return 0;
      deck.cards = deck.cards || [];
      let added = 0;
      String(rawText || '')
        .split(/\r?\n/)
        .forEach((line) => {
          const clean = line.trim();
          if (!clean) return;
          const parts = clean.split(/\t|,|\s+-\s+|:/).map((p) => p.trim());
          const kr = parts[0] || '';
          const en = parts[1] || '';
          const note = parts.slice(2).join(' ').trim();
          if (kr && en) {
            deck.cards.push({ id: `c-${Date.now()}-${added}`, kr, en, note });
            added += 1;
          }
        });
      if (added > 0) {
        saveState();
        renderAll();
        showToast(`Imported ${added} items!`);
      } else {
        showToast('No valid lines found (use: Korean, English)');
      }
      return added;
    };

    if (bulkImportBtn && bulkTextarea) {
      bulkImportBtn.addEventListener('click', () => {
        if (importBulkText(bulkTextarea.value) > 0) {
          bulkTextarea.value = '';
        }
      });
    }

    if (bulkFileInput) {
      bulkFileInput.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          importBulkText(text);
        } catch (_) {
          showToast('Could not read file');
        }
        e.target.value = '';
      });
    }
  }

  function renderTopikExam() {
    const yr = state.activeTopikYear || '2025';
    const exam = state.topikExams[yr] || null;
    const titleEl = document.getElementById('topik-active-year-title');
    const statusEl = document.getElementById('topik-exam-status');
    const hudBar = document.getElementById('topik-hud-bar');
    const startBtn = document.getElementById('btn-topik-start-timer');
    const keyBtn = document.getElementById('btn-topik-set-key');
    const submitBtn = document.getElementById('btn-topik-submit-exam');
    const qContainer = document.getElementById('topik-questions-container');
    const answeredBadge = document.getElementById('topik-answered-badge');
    const scoreBadge = document.getElementById('topik-score-badge');

    if (titleEl) titleEl.textContent = `TOPIK ${yr}`;
    if (!exam || !Array.isArray(exam.questions) || exam.questions.length === 0) {
      if (statusEl) statusEl.textContent = 'Upload a TOPIK PDF exam paper to turn it into an interactive real test.';
      if (hudBar) hudBar.classList.add('hidden');
      if (startBtn) startBtn.classList.add('hidden');
      if (keyBtn) keyBtn.classList.add('hidden');
      if (submitBtn) submitBtn.classList.add('hidden');
      if (qContainer) {
        qContainer.innerHTML = `<div class="bg-white border border-dashed border-amber-300 rounded-2xl p-10 text-center space-y-2">
          <p class="text-3xl">📄</p>
          <p class="text-sm font-bold text-slate-800">No PDF uploaded for TOPIK ${escapeHtml(yr)} yet</p>
          <p class="text-xs text-slate-500">Click <strong>Upload PDF</strong> above to automatically convert your exam PDF into a real interactive test.</p>
        </div>`;
      }
      return;
    }

    const questions = exam.questions;
    const answers = exam.answers || {};
    const answeredCount = Object.keys(answers).length;
    if (statusEl) statusEl.textContent = `Loaded: ${exam.fileName} • ${questions.length} questions`;
    if (hudBar) hudBar.classList.remove('hidden');
    if (startBtn) startBtn.classList.remove('hidden');
    if (keyBtn) keyBtn.classList.remove('hidden');
    if (submitBtn) submitBtn.classList.remove('hidden');
    if (answeredBadge) answeredBadge.textContent = `Answered: ${answeredCount} / ${questions.length}`;

    if (scoreBadge) {
      if (exam.graded) {
        let correct = 0;
        let hasKey = false;
        questions.forEach((q, idx) => {
          if (q.correctIndex !== null && q.correctIndex !== undefined) {
            hasKey = true;
            if (answers[idx] !== undefined && Number(answers[idx]) === Number(q.correctIndex)) {
              correct += 1;
            }
          }
        });
        scoreBadge.textContent = hasKey
          ? `Score: ${correct} / ${questions.length}`
          : `Answered: ${answeredCount} / ${questions.length} (No answer key)`;
        scoreBadge.classList.remove('hidden');
      } else {
        scoreBadge.classList.add('hidden');
      }
    }

    if (qContainer) {
      qContainer.innerHTML = questions
        .map((q, idx) => {
          const sectionHeader = q.section
            ? `<div class="mb-2 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-kr font-bold text-slate-700 whitespace-pre-line">${escapeHtml(q.section)}</div>`
            : '';
          const exampleBox = q.example
            ? `<div class="mb-2 px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm font-kr text-slate-800 whitespace-pre-line"><span class="inline-block px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold text-[10px] mr-1.5">&lt;보기&gt;</span>${escapeHtml(q.example)}</div>`
            : '';
          const passageBox = q.passage
            ? `<div class="mb-3 px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-kr text-slate-800 leading-relaxed whitespace-pre-line">${escapeHtml(q.passage)}</div>`
            : '';
          const picked = answers[idx];
          const qNum = q.num != null ? q.num : idx + 1;
          const optsHtml = (q.options || [])
            .map((opt, oi) => {
              const isPicked = picked === oi;
              const hasCorrectKey = q.correctIndex !== null && q.correctIndex !== undefined;
              let cls = 'w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-kr font-medium transition cursor-pointer ';
              if (exam.graded && hasCorrectKey) {
                if (oi === q.correctIndex) cls += 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold';
                else if (isPicked) cls += 'bg-rose-50 border-rose-500 text-rose-800 font-bold';
                else cls += 'bg-slate-50 border-slate-200 text-slate-600';
              } else if (isPicked) {
                cls += 'bg-amber-50 border-amber-500 text-amber-900 font-bold ring-1 ring-amber-400';
              } else {
                cls += 'bg-slate-50 hover:bg-amber-50/50 border-slate-200 text-slate-800';
              }
              const circled = ['①', '②', '③', '④', '⑤'][oi] || `${oi + 1}.`;
              return `<button type="button" data-q="${idx}" data-o="${oi}" class="topik-opt-btn ${cls}">${circled} ${escapeHtml(opt)}</button>`;
            })
            .join('');
          return `<div class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
            ${sectionHeader}
            ${exampleBox}
            ${passageBox}
            <div class="flex items-start gap-2.5">
              <span class="font-kr text-base font-extrabold text-slate-900 shrink-0 pt-2">${escapeHtml(qNum)}.</span>
              <div class="flex-1 border border-slate-400/80 rounded-sm px-4 py-3 bg-white font-kr text-sm sm:text-base font-semibold text-slate-900 whitespace-pre-line">${escapeHtml(q.prompt)}</div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-6 pt-1">${optsHtml}</div>
          </div>`;
        })
        .join('');

      qContainer.querySelectorAll('.topik-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (exam.graded) return;
          const qi = Number(btn.dataset.q);
          const oi = Number(btn.dataset.o);
          exam.answers = exam.answers || {};
          exam.answers[qi] = oi;
          renderTopikExam();
        });
      });
    }
  }

  function parseTopikPdfText(fullText) {
    // 1. Cut off the final score/grade summary table ("결과 보기") if present
    const mainBody = fullText.split(/결과\s*보기/)[0] || fullText;

    // 2. Remove web-print headers, footers, timers, URLs, and page numbers
    const cleanedRaw = mainBody
      .replace(/\r/g, '\n')
      .replace(/남\s*은\s*시\s*간\s*:\s*[\d\s시시간분초]*최\s*상\s*단\s*으\s*로\s*▲?\s*최\s*[히하]/g, '\n')
      .replace(/최\s*상\s*단\s*으\s*로\s*▲?\s*최\s*[히하]/g, '\n')
      .replace(/https?:\/\/\S+/gi, '\n')
      .replace(/\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}\s*(AM|PM)?/gi, '\n')
      .replace(/(\(\s*[23]\s*점\s*\))\s*(\d{1,2})\s*\./g, '$1\n$2.')
      .replace(/(\s)(\d{1,2})\s*\.\s*(?=[가-힣(])/g, '\n$2. ');

    const noiseLinePatterns = [
      /^TOPIK\s*기출\s*문제$/i,
      /^TOPIK\s+I+\s+읽기/i,
      /남\s*은\s*시\s*간/i,
      /최\s*상\s*단\s*으\s*로/i,
      /^(최히|최하)$/,
      /^\d{1,2}\s*\/\s*\d{1,2}$/,
    ];

    const cleanedLines = cleanedRaw
      .split('\n')
      .map((l) => l.replace(/[ \t]+/g, ' ').trim())
      .filter((l) => l && !noiseLinePatterns.some((re) => re.test(l)));

    const collapseSpaces = (s) => s.replace(/([가-힣])\s+(?=[가-힣])/g, '$1').replace(/\s+\./g, '.').trim();
    const extractOptions = (text) => {
      if (/[①②③④]/.test(text)) {
        const idx = text.search(/[①②③④]/);
        const prompt = text.slice(0, idx).replace(/\s+/g, ' ').trim();
        const optsPart = text.slice(idx);
        const opts = optsPart
          .split(/[①②③④]/)
          .map((s) => s.replace(/\s+/g, ' ').trim())
          .filter(Boolean)
          .slice(0, 4);
        if (opts.length >= 2) return { prompt, options: opts };
      }

      const numMatch = text.match(/^([\s\S]*?)\s+1[\s.)]+([^2]+?)\s+2[\s.)]+([^3]+?)\s+3[\s.)]+([^4]+?)\s+4[\s.)]+(.+)$/);
      if (numMatch) {
        return {
          prompt: numMatch[1].replace(/\s+/g, ' ').trim(),
          options: [numMatch[2], numMatch[3], numMatch[4], numMatch[5]].map((s) => collapseSpaces(s.replace(/\s+/g, ' '))),
        };
      }

      // Non-greedy match from start so we stop at the FIRST 1..2..3..4 set (e.g. Q33)
      const trailingMatch = text.match(/^([\s\S]+?)\s+1\s+([\s\S]+?)\s+2\s+([\s\S]+?)\s+3\s+([\s\S]+?)\s+4(?:\s|$|\()/);
      if (trailingMatch) {
        const beforeOne = trailingMatch[1].replace(/\s+/g, ' ').trim();
        if (/^[^1-4]+\.\s*$/.test(beforeOne) && !/\(\s*\)/.test(beforeOne)) {
          return {
            prompt: '다음 글을 읽고 알맞은 것을 고르십시오.',
            options: [beforeOne, trailingMatch[2], trailingMatch[3], trailingMatch[4]].map((s) =>
              collapseSpaces(s.replace(/\s+/g, ' '))
            ),
          };
        }
        const splitIdx = Math.max(beforeOne.lastIndexOf('.'), beforeOne.lastIndexOf('?'), beforeOne.lastIndexOf(')'));
        const prompt = splitIdx >= 0 ? beforeOne.slice(0, splitIdx + 1).trim() : beforeOne;
        const opt1 = splitIdx >= 0 ? beforeOne.slice(splitIdx + 1).trim() : '';
        if (opt1) {
          return {
            prompt,
            options: [opt1, trailingMatch[2], trailingMatch[3], trailingMatch[4]].map((s) =>
              collapseSpaces(s.replace(/\s+/g, ' '))
            ),
          };
        }
      }

      return null;
    };

    const questions = [];
    let pendingSection = '';
    let pendingExample = '';
    let pendingPassage = '';
    let currentQ = null;
    let mode = 'none';

    const flushCurrentQuestion = () => {
      if (!currentQ) return;
      const bodyText = currentQ.lines.join('\n').trim();
      const parsed = extractOptions(bodyText);
      if (parsed && (parsed.prompt || currentQ.passage)) {
        questions.push({
          num: currentQ.num,
          section: currentQ.section,
          example: currentQ.example,
          passage: currentQ.passage,
          prompt: parsed.prompt || '다음을 읽고 알맞은 것을 고르십시오.',
          options: parsed.options.length === 4 ? parsed.options : [...parsed.options, ...Array(4 - parsed.options.length).fill('—')],
          correctIndex: null,
        });
      } else if (bodyText) {
        questions.push({
          num: currentQ.num,
          section: currentQ.section,
          example: currentQ.example,
          passage: currentQ.passage,
          prompt: bodyText.replace(/\s+/g, ' ').trim(),
          options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
          correctIndex: null,
        });
      }
      currentQ = null;
    };

    for (const line of cleanedLines) {
      if (/^※\s*\[/.test(line)) {
        flushCurrentQuestion();
        pendingSection = line;
        pendingExample = '';
        pendingPassage = '';
        mode = 'section';
        continue;
      }
      if (/^<\s*보\s*기\s*>/.test(line)) {
        flushCurrentQuestion();
        pendingExample = line.replace(/^<\s*보\s*기\s*>\s*/, '').trim();
        mode = 'example';
        continue;
      }

      const qStart = line.match(/^(\d{1,2})\s*\.\s*(.*)$/);
      if (qStart && Number(qStart[1]) >= 1 && Number(qStart[1]) <= 100) {
        flushCurrentQuestion();
        currentQ = {
          num: Number(qStart[1]),
          section: pendingSection,
          example: pendingExample,
          passage: pendingPassage,
          lines: qStart[2] ? [qStart[2]] : [],
        };
        pendingSection = '';
        pendingExample = '';
        pendingPassage = '';
        mode = 'question';
        continue;
      }

      if (mode === 'question' && currentQ) {
        currentQ.lines.push(line);
      } else if (mode === 'example') {
        pendingExample = pendingExample ? `${pendingExample}\n${line}` : line;
      } else if (mode === 'section') {
        pendingPassage = pendingPassage ? `${pendingPassage}\n${line}` : line;
      } else {
        pendingPassage = pendingPassage ? `${pendingPassage}\n${line}` : line;
      }
    }
    flushCurrentQuestion();

    return questions;
  }

  let topikTimerHandle = null;
  function bindTopikEvents() {
    const inputPdf = document.getElementById('input-topik-pdf');
    const loadingBox = document.getElementById('topik-loading-box');
    const btnAddYear = document.getElementById('btn-topik-add-year');
    const btnStartTimer = document.getElementById('btn-topik-start-timer');
    const btnSetKey = document.getElementById('btn-topik-set-key');
    const btnSubmit = document.getElementById('btn-topik-submit-exam');

    if (btnAddYear) {
      btnAddYear.addEventListener('click', () => {
        const yr = window.prompt('Enter TOPIK year or round (e.g. 2026 or 91st):', '2026');
        const clean = (yr || '').trim();
        if (!clean) return;
        if (!state.topikYears.includes(clean)) state.topikYears.unshift(clean);
        state.activeTopikYear = clean;
        saveState();
        renderAll();
      });
    }

    if (inputPdf) {
      inputPdf.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (loadingBox) loadingBox.classList.remove('hidden');
        try {
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            const buf = await file.arrayBuffer();
            const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
            let text = '';
            for (let p = 1; p <= pdf.numPages; p++) {
              const page = await pdf.getPage(p);
              const content = await page.getTextContent();
              let lastY = null;
              let pageText = '';
              content.items.forEach((it) => {
                const y = it.transform ? Math.round(it.transform[5]) : null;
                if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
                  pageText += '\n';
                } else if (pageText && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
                  pageText += ' ';
                }
                pageText += it.str;
                lastY = y;
              });
              text += pageText + '\n';
            }
            const questions = parseTopikPdfText(text);
            state.topikExams[state.activeTopikYear] = {
              fileName: file.name,
              questions,
              answers: {},
              graded: false,
            };
            showToast(`Converted PDF into ${questions.length} test questions!`);
          } else {
            showToast('PDF reader library still loading. Please try again.');
          }
        } catch (err) {
          showToast('Could not read PDF file.');
        } finally {
          if (loadingBox) loadingBox.classList.add('hidden');
          e.target.value = '';
          renderTopikExam();
          renderTabsBar();
        }
      });
    }

    if (btnStartTimer) {
      btnStartTimer.addEventListener('click', () => {
        clearInterval(topikTimerHandle);
        let secs = 60 * 60;
        const badge = document.getElementById('topik-timer-badge');
        topikTimerHandle = setInterval(() => {
          secs -= 1;
          if (secs <= 0) {
            clearInterval(topikTimerHandle);
            if (badge) badge.textContent = '⏱️ 00:00';
            return;
          }
          const m = String(Math.floor(secs / 60)).padStart(2, '0');
          const s = String(secs % 60).padStart(2, '0');
          if (badge) badge.textContent = `⏱️ ${m}:${s}`;
        }, 1000);
        showToast('TOPIK timer started (60:00)!');
      });
    }

    if (btnSetKey) {
      btnSetKey.addEventListener('click', () => {
        const exam = state.topikExams[state.activeTopikYear];
        if (!exam || !Array.isArray(exam.questions) || exam.questions.length === 0) return;
        const raw = window.prompt(
          `Paste the answer key for ${exam.questions.length} questions (e.g. 2 1 4 3... or ②①④③...):`
        );
        if (!raw) return;
        const circledMap = { '①': 1, '②': 2, '③': 3, '④': 4, '⑤': 5 };
        const normalized = raw.replace(/[①②③④⑤]/g, (m) => ` ${circledMap[m]} `);
        const nums = (normalized.match(/[1-5]/g) || []).map((n) => Number(n) - 1);
        if (nums.length === 0) {
          showToast('No valid answer numbers (1–4) found.');
          return;
        }
        let applied = 0;
        exam.questions.forEach((q, idx) => {
          if (idx < nums.length) {
            q.correctIndex = nums[idx];
            applied += 1;
          }
        });
        renderTopikExam();
        showToast(`Answer key saved for ${applied} questions!`);
      });
    }

    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => {
        const exam = state.topikExams[state.activeTopikYear];
        if (!exam) return;
        clearInterval(topikTimerHandle);
        exam.graded = true;
        renderTopikExam();
        showToast('Exam graded!');
      });
    }
  }

  /* ------------------------------------------------------------------------
     KOREAN SENTENCE BUILDER (S - W - O - V + 6 Verb Tenses)
     ------------------------------------------------------------------------ */
  const SB_DATA = {
    subjects: [
      { id: 'jeo', kr: '저', p: '는', en: 'I', label: 'I / me: 저 (jeo)' },
      { id: 'na', kr: '나', p: '는', en: 'I (casual)', label: 'I (casual): 나 (na)' },
      { id: 'chingu', kr: '친구', p: '는', en: 'My friend', label: 'Friend: 친구 (chin-gu)' },
      { id: 'eomma', kr: '엄마', p: '는', en: 'Mom', label: 'Mom: 엄마 (eom-ma)' },
      { id: 'uri', kr: '우리', p: '는', en: 'We', label: 'We: 우리 (u-ri)' },
      { id: 'seonsaengnim', kr: '선생님', p: '은', en: 'The teacher', label: 'Teacher: 선생님 (seon-saeng-nim)' },
    ],
    whens: [
      { id: '', kr: '', en: '', label: 'Choose when' },
      { id: 'eoje', kr: '어제', en: 'yesterday', label: 'Yesterday: 어제 (eo-je)' },
      { id: 'oneul', kr: '오늘', en: 'today', label: 'Today: 오늘 (o-neul)' },
      { id: 'naeil', kr: '내일', en: 'tomorrow', label: 'Tomorrow: 내일 (nae-il)' },
      { id: 'achim', kr: '아침에', en: 'in the morning', label: 'Morning: 아침 (a-chim)' },
      { id: 'jeonyeok', kr: '저녁에', en: 'in the evening', label: 'Evening: 저녁 (jeo-nyeok)' },
      { id: 'jumal', kr: '주말에', en: 'on the weekend', label: 'Weekend: 주말 (ju-mal)' },
    ],
    whoms: [
      { id: '', kr: '', en: '', label: 'Choose whom' },
      { id: 'bumonim', kr: '부모님하고', en: 'with parents', label: 'Parents: 부모님 (bu-mo-nim)' },
      { id: 'chingu', kr: '친구하고', en: 'with a friend', label: 'Friend: 친구 (chin-gu)' },
      { id: 'gajok', kr: '가족하고', en: 'with family', label: 'Family: 가족 (ga-jok)' },
      { id: 'dongsaeng', kr: '동생하고', en: 'with younger sibling', label: 'Sibling: 동생 (dong-saeng)' },
      { id: 'honja', kr: '혼자', en: 'alone', label: 'Alone: 혼자 (hon-ja)' },
    ],
    wheres: [
      { id: '', kr: '', en: '', label: 'Choose where' },
      { id: 'cafe', kr: '카페에서', en: 'at a cafe', label: 'Cafe: 카페 (ka-pe)' },
      { id: 'jip', kr: '집에서', en: 'at home', label: 'Home: 집 (jip)' },
      { id: 'hakgyo', kr: '학교에서', en: 'at school', label: 'School: 학교 (hak-gyo)' },
      { id: 'sikdang', kr: '식당에서', en: 'at a restaurant', label: 'Restaurant: 식당 (sik-dang)' },
      { id: 'gongwon', kr: '공원에서', en: 'at the park', label: 'Park: 공원 (gong-won)' },
      { id: 'doseogwan', kr: '도서관에서', en: 'at the library', label: 'Library: 도서관 (do-seo-gwan)' },
    ],
    objects: [
      { id: '', kr: '', p: '', en: '', label: 'Choose an object' },
      { id: 'keopi', kr: '커피', p: '를', en: 'coffee', label: 'Coffee: 커피 (keo-pi)' },
      { id: 'bap', kr: '밥', p: '을', en: 'a meal / rice', label: 'Meal: 밥 (bap)' },
      { id: 'chaek', kr: '책', p: '을', en: 'a book', label: 'Book: 책 (chaek)' },
      { id: 'yeonghwa', kr: '영화', p: '를', en: 'a movie', label: 'Movie: 영화 (yeong-hwa)' },
      { id: 'hangugeo', kr: '한국어', p: '를', en: 'Korean', label: 'Korean: 한국어 (han-gug-eo)' },
      { id: 'eumak', kr: '음악', p: '을', en: 'music', label: 'Music: 음악 (eu-mak)' },
      { id: 'mul', kr: '물', p: '을', en: 'water', label: 'Water: 물 (mul)' },
    ],
    verbs: [
      { id: '', label: 'Choose a verb', forms: {} },
      {
        id: 'masida', label: 'Drink: 마시다 (ma-si-da)', en: 'drink',
        forms: { present: '마셔요', past: '마셨어요', future: '마실 거예요', 'present-ing': '마시고 있어요', 'past-ing': '마시고 있었어요', 'future-ing': '마시고 있을 거예요' },
      },
      {
        id: 'meokda', label: 'Eat: 먹다 (meok-da)', en: 'eat',
        forms: { present: '먹어요', past: '먹었어요', future: '먹을 거예요', 'present-ing': '먹고 있어요', 'past-ing': '먹고 있었어요', 'future-ing': '먹고 있을 거예요' },
      },
      {
        id: 'ikda', label: 'Read: 읽다 (ik-da)', en: 'read',
        forms: { present: '읽어요', past: '읽었어요', future: '읽을 거예요', 'present-ing': '읽고 있어요', 'past-ing': '읽고 있었어요', 'future-ing': '읽고 있을 거예요' },
      },
      {
        id: 'boda', label: 'Watch / See: 보다 (bo-da)', en: 'watch',
        forms: { present: '봐요', past: '봤어요', future: '볼 거예요', 'present-ing': '보고 있어요', 'past-ing': '보고 있었어요', 'future-ing': '보고 있을 거예요' },
      },
      {
        id: 'gongbuhada', label: 'Study: 공부하다 (gong-bu-ha-da)', en: 'study',
        forms: { present: '공부해요', past: '공부했어요', future: '공부할 거예요', 'present-ing': '공부하고 있어요', 'past-ing': '공부하고 있었어요', 'future-ing': '공부하고 있을 거예요' },
      },
      {
        id: 'deutda', label: 'Listen: 듣다 (deut-da)', en: 'listen to',
        forms: { present: '들어요', past: '들었어요', future: '들을 거예요', 'present-ing': '듣고 있어요', 'past-ing': '듣고 있었어요', 'future-ing': '듣고 있을 거예요' },
      },
    ],
  };

  let sbTense = 'past';
  let sbInited = false;

  function populateSelect(id, items, defaultVal) {
    const sel = document.getElementById(id);
    if (!sel) return;
    sel.innerHTML = items.map((it) => `<option value="${escapeHtml(it.id)}">${escapeHtml(it.label)}</option>`).join('');
    if (defaultVal !== undefined) sel.value = defaultVal;
  }

  function renderSentenceBuilder() {
    if (!sbInited) {
      sbInited = true;
      populateSelect('sb-subject', SB_DATA.subjects, 'jeo');
      populateSelect('sb-when', SB_DATA.whens, 'eoje');
      populateSelect('sb-whom', SB_DATA.whoms, 'bumonim');
      populateSelect('sb-where', SB_DATA.wheres, '');
      populateSelect('sb-object', SB_DATA.objects, '');
      populateSelect('sb-verb', SB_DATA.verbs, '');

      ['sb-subject', 'sb-when', 'sb-whom', 'sb-where', 'sb-object', 'sb-verb'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', renderSentenceBuilder);
      });

      document.querySelectorAll('.sb-tense-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          sbTense = btn.dataset.tense || 'past';
          document.querySelectorAll('.sb-tense-btn').forEach((b) => {
            const active = b.dataset.tense === sbTense;
            b.className = active
              ? 'sb-tense-btn px-3.5 py-1.5 rounded-full text-xs font-bold border border-violet-600 bg-violet-600 text-white shadow-2xs transition cursor-pointer'
              : 'sb-tense-btn px-3.5 py-1.5 rounded-full text-xs font-bold border border-violet-300 bg-white text-violet-900 hover:bg-violet-100 transition cursor-pointer';
          });
          renderSentenceBuilder();
        });
      });

      const btnSpeak = document.getElementById('btn-sb-speak');
      if (btnSpeak) {
        btnSpeak.addEventListener('click', () => {
          const out = document.getElementById('sb-output-kr');
          const txt = (out?.textContent || '').trim();
          if (txt) speakText(txt, 0.9);
        });
      }

      const btnCopy = document.getElementById('btn-sb-copy');
      if (btnCopy) {
        btnCopy.addEventListener('click', () => {
          const out = document.getElementById('sb-output-kr');
          const txt = (out?.textContent || '').trim();
          if (!txt) return;
          const ta = document.createElement('textarea');
          ta.value = txt;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          showToast('Sentence copied!');
        });
      }

      const btnReset = document.getElementById('btn-sb-reset');
      if (btnReset) {
        btnReset.addEventListener('click', () => {
          document.getElementById('sb-subject').value = 'jeo';
          document.getElementById('sb-when').value = '';
          document.getElementById('sb-whom').value = '';
          document.getElementById('sb-where').value = '';
          document.getElementById('sb-object').value = '';
          document.getElementById('sb-verb').value = '';
          renderSentenceBuilder();
        });
      }
    }

    const subj = SB_DATA.subjects.find((x) => x.id === document.getElementById('sb-subject')?.value);
    const when = SB_DATA.whens.find((x) => x.id === document.getElementById('sb-when')?.value);
    const whom = SB_DATA.whoms.find((x) => x.id === document.getElementById('sb-whom')?.value);
    const where = SB_DATA.wheres.find((x) => x.id === document.getElementById('sb-where')?.value);
    const obj = SB_DATA.objects.find((x) => x.id === document.getElementById('sb-object')?.value);
    const verb = SB_DATA.verbs.find((x) => x.id === document.getElementById('sb-verb')?.value);

    const parts = [];
    if (subj && subj.kr) parts.push(`<span class="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-900">${escapeHtml(subj.kr + subj.p)}</span>`);
    if (when && when.kr) parts.push(`<span class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-900">${escapeHtml(when.kr)}</span>`);
    if (whom && whom.kr) parts.push(`<span class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-900">${escapeHtml(whom.kr)}</span>`);
    if (where && where.kr) parts.push(`<span class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-900">${escapeHtml(where.kr)}</span>`);
    if (obj && obj.kr) parts.push(`<span class="px-2 py-0.5 rounded-lg bg-orange-100 text-orange-900">${escapeHtml(obj.kr + obj.p)}</span>`);
    const verbForm = verb && verb.forms ? verb.forms[sbTense] : '';
    if (verbForm) parts.push(`<span class="px-2 py-0.5 rounded-lg bg-violet-100 text-violet-900">${escapeHtml(verbForm)}.</span>`);

    const outKr = document.getElementById('sb-output-kr');
    if (outKr) outKr.innerHTML = parts.join(' ');

    const enParts = [];
    if (subj && subj.en) enParts.push(subj.en);
    if (verb && verb.en) {
      const tensePrefix = {
        present: '', past: '(past) ', future: 'will ', 'present-ing': 'am ', 'past-ing': 'was ', 'future-ing': 'will be ',
      }[sbTense] || '';
      enParts.push(`${tensePrefix}${verb.en}`);
    }
    if (obj && obj.en) enParts.push(obj.en);
    if (whom && whom.en) enParts.push(whom.en);
    if (where && where.en) enParts.push(where.en);
    if (when && when.en) enParts.push(when.en);

    const outEn = document.getElementById('sb-output-en');
    if (outEn) {
      if (!obj?.kr && !verb?.id) {
        outEn.textContent = 'Choose an object and a verb to finish your sentence.';
      } else {
        outEn.textContent = enParts.join(' ') + '.';
      }
    }
  }

  async function init() {
    cacheElements();
    loadState();
    applyTheme(state.theme);
    bindEvents();
    bindExtraViewEvents();
    bindTopikEvents();
    await loadDecks();
    renderAll();
    pullLiveScoresFromCloud();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
