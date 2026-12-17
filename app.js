/* ==========================================================================
   HANGUL STUDIO PRO — Complete app.js
   Features:
   - Full English (EN) ↔ Korean (한) UI Translation (including Main Tabs,
     Sub-Tabs, Topic Titles, All Topics dropdown, Sentence Test & Banners)
   - Two-tier Word Main Category Tabs + Sub-Tabs
   - Kawaii Male Character SVG Illustration Engine
   - Cross-device Account Sync & Lightweight Multi-Account Leaderboard (ntfy.sh)
   - Flashcards, Visual Sheet, Quiz, Speed Match, Typing Test, Hangman, Manage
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
    { id: 'all', icon: '🌟', label: 'All Words', labelKo: '전체 단어' },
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
    activeWordGroup: 'all',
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
    els.btnModeHangman = document.getElementById('btn-mode-hangman');
    els.btnModeManage = document.getElementById('btn-mode-manage');
    els.viewStudy = document.getElementById('view-study');
    els.viewSheet = document.getElementById('view-sheet');
    els.viewQuiz = document.getElementById('view-quiz');
    els.viewMatch = document.getElementById('view-match');
    els.viewTyping = document.getElementById('view-typing');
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
      }));
    } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.uiLang) state.uiLang = saved.uiLang;
      if (saved.theme) state.theme = saved.theme;
      if (saved.mainCategory) state.mainCategory = saved.mainCategory;
      if (saved.activeWordGroup) state.activeWordGroup = saved.activeWordGroup;
      if (saved.activeDeckId) state.activeDeckId = saved.activeDeckId;
      if (saved.masteredMap) state.masteredMap = saved.masteredMap;
      if (saved.profile) state.profile = { ...state.profile, ...saved.profile };
    } catch (_) {}
  }

  function getCategoryDecks(category) {
    const isGrammar = category === 'grammar';
    let list = state.decks.filter((d) => (isGrammar ? d.category === 'grammar' : d.category !== 'grammar'));
    if (!isGrammar && state.activeWordGroup !== 'all') {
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
    if (isGrammar && (mode === 'typing' || mode === 'hangman')) {
      mode = 'study';
    }
    state.mode = mode;
    renderAll();
  }

  function renderWordMainGroupsBar() {
    if (!els.wordMainGroupsBar) return;
    if (state.mainCategory === 'grammar') {
      els.wordMainGroupsBar.classList.add('hidden');
      return;
    }
    els.wordMainGroupsBar.classList.remove('hidden');
    const allWordDecks = state.decks.filter((d) => d.category !== 'grammar');
    els.wordMainGroupsBar.innerHTML = '';

    WORD_MAIN_GROUPS.forEach((grp) => {
      const count =
        grp.id === 'all'
          ? allWordDecks.length
          : allWordDecks.filter((d) => detectWordGroup(d) === grp.id).length;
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
    const isGrammar = state.mainCategory === 'grammar';
    const isSentenceTestActive = state.mode === 'grammar-test';

    if (isGrammar) {
      const testBtn = document.createElement('button');
      testBtn.type = 'button';
      testBtn.className = isSentenceTestActive
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition cursor-pointer';
      testBtn.innerHTML =
        state.uiLang === 'ko'
          ? '<span>✍️</span><span>문장 테스트</span>'
          : '<span>✍️</span><span>Sentence Test</span>';
      testBtn.addEventListener('click', () => setMode('grammar-test'));
      bar.appendChild(testBtn);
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
          <span class="truncate">${escapeHtml(deck.emoji || '📚')} ${escapeHtml(getLocalizedDeckTitle(deck.title))}</span>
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
      btn.innerHTML = `<span>${escapeHtml(deck.emoji || '📚')}</span><span>${escapeHtml(displayTitle)}</span><span class="opacity-75">(${count})</span>`;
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
    if (els.toggleCategoryText) {
      els.toggleCategoryText.textContent =
        state.mainCategory === 'grammar' ? t.switchToWords : t.switchToGrammar;
    }
    if (els.btnModeStudy) els.btnModeStudy.textContent = t.modes.study;
    if (els.btnModeSheet) els.btnModeSheet.textContent = t.modes.sheet;
    if (els.btnModeQuiz) els.btnModeQuiz.textContent = t.modes.quiz;
    if (els.btnModeMatch) els.btnModeMatch.textContent = t.modes.match;
    if (els.btnModeTyping) els.btnModeTyping.textContent = t.modes.typing;
    if (els.btnModeHangman) els.btnModeHangman.textContent = t.modes.hangman;
    if (els.btnModeManage) els.btnModeManage.textContent = t.modes.manage;
    if (els.btnPrevCard) els.btnPrevCard.textContent = t.prev;
    if (els.btnNextCard) els.btnNextCard.textContent = t.next;

    if (els.btnAddTopic) {
      els.btnAddTopic.innerHTML = `<span>+</span><span class="hidden sm:inline">${escapeHtml(t.newTopic)}</span>`;
    }
    if (els.btnOpenQuizWords) {
      els.btnOpenQuizWords.innerHTML = `<span>📝</span><span>${escapeHtml(t.quizWords)}</span>`;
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
    if (els.btnModeHangman) els.btnModeHangman.classList.toggle('hidden', isGrammar);

    // Highlight active mode button
    const modeButtons = {
      study: els.btnModeStudy,
      sheet: els.btnModeSheet,
      quiz: els.btnModeQuiz,
      match: els.btnModeMatch,
      typing: els.btnModeTyping,
      hangman: els.btnModeHangman,
      manage: els.btnModeManage,
    };
    Object.entries(modeButtons).forEach(([k, btn]) => {
      if (!btn) return;
      const active = state.mode === k;
      btn.className = active
        ? 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
      if (isGrammar && (k === 'typing' || k === 'hangman')) {
        btn.classList.add('hidden');
      }
    });

    if (els.headerRankXp) els.headerRankXp.textContent = `${state.profile.xp} XP`;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = `${state.profile.xp} XP`;
    if (els.headerUserName) els.headerUserName.textContent = state.profile.name || 'User';
    if (els.headerUserNameMobile) els.headerUserNameMobile.textContent = state.profile.name || 'User';
  }

  function renderActiveDeck() {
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
    if (els.deckProgressBar) els.deckProgressBar.style.width = `${pct}%`;

    const views = {
      study: els.viewStudy,
      sheet: els.viewSheet,
      quiz: els.viewQuiz,
      match: els.viewMatch,
      typing: els.viewTyping,
      hangman: els.viewHangman,
      manage: els.viewManage,
      'grammar-test': els.viewGrammarTest,
    };
    Object.entries(views).forEach(([k, el]) => {
      if (el) el.classList.toggle('hidden', state.mode !== k);
    });

    if (state.mode === 'study' && total > 0) {
      const idx = Math.max(0, Math.min(state.cardIndex, total - 1));
      const card = cards[idx];
      const imgUrl = getWordIllustrationUrl(card);
      if (els.cardFrontImg) els.cardFrontImg.src = imgUrl;
      if (els.cardBackImg) els.cardBackImg.src = imgUrl;
      if (els.cardFrontText) els.cardFrontText.textContent = card.kr || '';
      if (els.cardBackText) els.cardBackText.textContent = card.en || '';
      if (els.cardBackNote) els.cardBackNote.textContent = card.note || '';
      if (els.cardCounter) els.cardCounter.textContent = `${idx + 1} / ${total}`;
      if (els.flashcardInner) {
        els.flashcardInner.style.transform = state.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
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
      els.btnToggleUiLang.addEventListener('click', () => {
        state.uiLang = state.uiLang === 'ko' ? 'en' : 'ko';
        saveState();
        renderAll();
        showToast(getUiStrings().toastSwitched);
      });
    }

    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.addEventListener('click', () => {
        state.mainCategory = state.mainCategory === 'grammar' ? 'words' : 'grammar';
        if (state.mainCategory === 'grammar' && (state.mode === 'typing' || state.mode === 'hangman')) {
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
          els.topicGroupSelectWrap.classList.toggle('hidden', state.mainCategory === 'grammar');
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
          category: state.mainCategory === 'grammar' ? 'grammar' : 'words',
          group: els.selectTopicWordGroup ? els.selectTopicWordGroup.value : 'daily-life',
          emoji,
          title: name,
          cards: [],
        };
        state.decks.push(newDeck);
        state.activeDeckId = newDeck.id;
        state.cardIndex = 0;
        state.sheetPage = 0;
        if (state.mainCategory !== 'grammar' && state.activeWordGroup !== 'all') {
          state.activeWordGroup = newDeck.group;
        }
        els.topicModal.classList.add('hidden');
        saveState();
        renderAll();
        showToast(state.uiLang === 'ko' ? `"${name}" 주제가 추가되었습니다` : `Added topic "${name}"`);
      });
    }

    if (els.btnToggleDirection) {
      els.btnToggleDirection.addEventListener('click', () => {
        state.direction = state.direction === 'en-kr' ? 'kr-en' : 'en-kr';
        renderHeaderTranslations();
        renderActiveDeck();
      });
    }

    // Mode tab buttons (Flashcards | Visual Sheet | Quiz | Match | Typing | Hangman | Manage)
    if (els.btnModeStudy) els.btnModeStudy.addEventListener('click', () => setMode('study'));
    if (els.btnModeSheet) els.btnModeSheet.addEventListener('click', () => setMode('sheet'));
    if (els.btnModeQuiz) els.btnModeQuiz.addEventListener('click', () => setMode('quiz'));
    if (els.btnModeMatch) els.btnModeMatch.addEventListener('click', () => setMode('match'));
    if (els.btnModeTyping) els.btnModeTyping.addEventListener('click', () => setMode('typing'));
    if (els.btnModeHangman) els.btnModeHangman.addEventListener('click', () => setMode('hangman'));
    if (els.btnModeManage) els.btnModeManage.addEventListener('click', () => setMode('manage'));

    // Quiz Words header button
    if (els.btnOpenQuizWords) {
      els.btnOpenQuizWords.addEventListener('click', () => {
        setMode('quiz');
      });
    }

    // Filter pills (All / Learning / Mastered)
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

    // Shuffle button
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

    // 3D Flashcard flip on click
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
        if (!deck || !Array.isArray(deck.cards) || deck.cards.length === 0) return;
        const card = deck.cards[state.cardIndex];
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
        const max = deck ? Math.max(0, (deck.cards || []).length - 1) : 0;
        state.cardIndex = Math.min(max, state.cardIndex + 1);
        state.isFlipped = false;
        renderActiveDeck();
      });
    }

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
      els.btnToggleTheme.addEventListener('click', () => {
        els.themeDropdownPanel.classList.toggle('hidden');
      });
    }

    if (els.btnOpenRanking && els.rankingModal) {
      els.btnOpenRanking.addEventListener('click', async () => {
        els.rankingModal.classList.remove('hidden');
        await pushDeviceScoreLive();
        await pullLiveScoresFromCloud();
      });
    }

    if (els.btnOpenRankingMobile && els.rankingModal) {
      els.btnOpenRankingMobile.addEventListener('click', async () => {
        els.rankingModal.classList.remove('hidden');
        await pushDeviceScoreLive();
        await pullLiveScoresFromCloud();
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

  async function init() {
    cacheElements();
    loadState();
    bindEvents();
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
