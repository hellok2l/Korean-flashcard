(function () {
  'use strict';

  const STORAGE_KEY = 'hangul_studio_pro_state_v5';
  const LIVE_LEADERBOARD_ROOM = 'hellok2l-korean-flashcard-live-v5';
  const NTFY_TOPIC_URL = `https://ntfy.sh/${LIVE_LEADERBOARD_ROOM}`;
  const NTFY_POLL_URL = `https://ntfy.sh/${LIVE_LEADERBOARD_ROOM}/json?poll=1&since=all`;
  const NTFY_STREAM_URL = `https://ntfy.sh/${LIVE_LEADERBOARD_ROOM}/sse?since=10m`;
  const SHARED_STORE_API = 'https://jsonblob.com/api/jsonBlob';
  const SHARED_STORE_STORAGE_KEY = 'hangul_studio_shared_blob_id_v5';
  const SHARED_STORE_SEED_ID = '019a5d7c-8e4b-7f2a-9c1d-3e5f7a9b1c4e';
  const DEVICE_REGISTRATION_KEY = 'hangul_studio_registered_device_v5';
  const LIVE_BROADCAST_CHANNEL = 'hangul_studio_live_scores_v5';
  const GITHUB_RAW_URLS = [
    'https://raw.githubusercontent.com/hellok2l/Korean-Flashcard/main/deck.json',
    'https://raw.githubusercontent.com/hellok2l/Korean-Flashcard/main/decks.json',
    './deck.json',
    './decks.json'
  ];

  // =========================================================================
  // 1. DEVICE DETECTION & PERMANENT UNIQUE DEVICE ID (1 DEVICE = 1 USER)
  // =========================================================================
  function detectCurrentDeviceInfo() {
    const ua = navigator.userAgent || '';
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const maxTouch = navigator.maxTouchPoints || 0;

    if (/iPhone/i.test(ua)) {
      return { deviceType: 'mobile', deviceLabel: 'iPhone', deviceIcon: '📱' };
    }
    if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && maxTouch > 1)) {
      return { deviceType: 'tablet', deviceLabel: 'iPad', deviceIcon: '📲' };
    }
    if (/Android/i.test(ua)) {
      if (/Mobile/i.test(ua)) {
        return { deviceType: 'mobile', deviceLabel: 'Android Phone', deviceIcon: '📱' };
      }
      return { deviceType: 'tablet', deviceLabel: 'Android Tablet', deviceIcon: '📲' };
    }
    if (/Windows/i.test(ua) || /Win/i.test(platform)) {
      return { deviceType: 'desktop', deviceLabel: 'Laptop / PC', deviceIcon: '💻' };
    }
    if (/Macintosh|Mac OS/i.test(ua) || /Mac/i.test(platform)) {
      return { deviceType: 'desktop', deviceLabel: 'MacBook / Mac', deviceIcon: '💻' };
    }
    if (/Linux/i.test(ua)) {
      return { deviceType: 'desktop', deviceLabel: 'Linux PC', deviceIcon: '💻' };
    }
    return { deviceType: 'desktop', deviceLabel: 'Computer', deviceIcon: '💻' };
  }

  const DEVICE_INFO = detectCurrentDeviceInfo();

  function readRegistrationCookie() {
    try {
      const match = document.cookie
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith(`${DEVICE_REGISTRATION_KEY}=`));
      if (!match) return null;
      const raw = decodeURIComponent(match.slice(DEVICE_REGISTRATION_KEY.length + 1));
      const parsed = JSON.parse(raw);
      return parsed && parsed.name ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function writeRegistrationCookie(regObj) {
    try {
      const encoded = encodeURIComponent(JSON.stringify(regObj));
      document.cookie = `${DEVICE_REGISTRATION_KEY}=${encoded}; path=/; max-age=315360000; SameSite=Lax`;
    } catch (_) {
      // Ignore cookie errors in restricted contexts
    }
  }

  function readSavedDeviceRegistration() {
    try {
      const raw = localStorage.getItem(DEVICE_REGISTRATION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.name === 'string' && parsed.name.trim()) {
          return {
            deviceId: parsed.deviceId || '',
            name: parsed.name.trim().slice(0, 24),
            registeredAt: parsed.registeredAt || Date.now()
          };
        }
      }
    } catch (_) {
      // Fallback to cookie
    }
    return readRegistrationCookie();
  }

  function saveDeviceRegistration(deviceId, name) {
    const cleanName = String(name || '').trim().slice(0, 24);
    if (!cleanName) return null;
    const regObj = {
      deviceId,
      name: cleanName,
      registeredAt: Date.now()
    };
    try {
      localStorage.setItem(DEVICE_REGISTRATION_KEY, JSON.stringify(regObj));
    } catch (_) {
      // Ignore storage errors
    }
    writeRegistrationCookie(regObj);
    return regObj;
  }

  function computeDeterministicDeviceId() {
    const savedReg = readSavedDeviceRegistration();
    if (savedReg && savedReg.deviceId) {
      return savedReg.deviceId;
    }

    const storageKey = 'hangul_studio_stable_device_id_v5';
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return saved;
    } catch (_) {
      // Ignore storage read errors
    }

    let randomPart = '';
    try {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        randomPart = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      } else if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        const arr = new Uint32Array(2);
        crypto.getRandomValues(arr);
        randomPart = `${arr[0].toString(16)}${arr[1].toString(16)}`;
      }
    } catch (_) {
      randomPart = '';
    }
    if (!randomPart) {
      randomPart = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    }

    const id = `dev-${DEVICE_INFO.deviceType}-${randomPart}`;
    try {
      localStorage.setItem(storageKey, id);
    } catch (_) {
      // Ignore storage write errors
    }
    return id;
  }

  const CURRENT_DEVICE_ID = computeDeterministicDeviceId();

  // =========================================================================
  // 2. APPLICATION STATE & DOM REFERENCES
  // =========================================================================
  const RANK_TIERS = [
    { minXp: 0, title: 'Lv.1 입문자 (Beginner)', icon: '🌱' },
    { minXp: 100, title: 'Lv.2 초급자 (Elementary)', icon: '📘' },
    { minXp: 300, title: 'Lv.3 중급자 (Intermediate)', icon: '🔥' },
    { minXp: 700, title: 'Lv.4 고급자 (Advanced)', icon: '⚡' },
    { minXp: 1500, title: 'Lv.5 마스터 (Korean Master)', icon: '👑' }
  ];

  const state = {
    theme: 'light',
    mainCategory: 'main-words',
    lastNonQuizCategory: 'main-words',
    decks: [],
    activeDeckId: null,
    mode: 'study',
    filter: 'all',
    direction: 'kr-en',
    currentIndex: 0,
    isFlipped: false,
    modalMode: 'add',
    userProfile: {
      deviceId: CURRENT_DEVICE_ID,
      name: '',
      isRegistered: false,
      totalXp: 0,
      todayXp: 0,
      todayDate: '',
      streakDays: 1,
      lastActiveDate: ''
    },
    leaderboardEntries: [],
    quiz: {
      questions: [],
      index: 0,
      score: 0,
      answered: false,
      direction: 'kr-en',
      filter: 'all'
    },
    match: {
      pairs: [],
      krOrder: [],
      enOrder: [],
      selectedKrId: null,
      selectedEnId: null,
      matchedIds: [],
      startedAt: null,
      elapsedSec: 0,
      timerInterval: null,
      bestTimes: {}
    },
    typing: {
      queue: [],
      currentWord: null,
      timeLeft: 60,
      started: false,
      finished: false,
      timerInterval: null,
      wordsCompleted: 0,
      totalCharsTyped: 0,
      correctCharsTyped: 0,
      bestWpm: {}
    },
    sentencePractice: {
      activePrompt: null,
      checkedCount: 0,
      correctCount: 0,
      isSessionActive: false
    }
  };

  const els = {};

  function cacheElements() {
    const ids = [
      'sync-status-label',
      'btn-toggle-main-category',
      'toggle-category-icon',
      'toggle-category-text',
      'btn-open-quiz-words-page',
      'data-menu-container',
      'btn-data-menu',
      'data-dropdown-panel',
      'btn-sync-github',
      'btn-export-json',
      'input-import-json',
      'btn-toggle-theme',
      'theme-toggle-icon',
      'btn-open-ranking',
      'btn-open-ranking-mobile',
      'header-rank-icon',
      'header-rank-xp',
      'header-user-name',
      'header-rank-icon-mobile',
      'header-rank-xp-mobile',
      'header-user-name-mobile',
      'toast-banner',
      'toast-message',
      'app-loading-overlay',
      'loading-overlay-title',
      'loading-overlay-sub',
      'btn-scroll-tabs-left',
      'deck-tabs-bar',
      'btn-scroll-tabs-right',
      'all-topics-menu-container',
      'btn-all-topics-menu',
      'all-topics-count-label',
      'all-topics-dropdown',
      'btn-add-topic',
      'active-deck-banner',
      'deck-emoji',
      'deck-title',
      'btn-rename-deck',
      'btn-delete-deck-header',
      'deck-stats',
      'deck-progress-bar',
      'btn-mode-study',
      'btn-mode-quiz',
      'btn-mode-match',
      'btn-mode-typing',
      'btn-mode-manage',
      'view-study',
      'count-all',
      'count-learning',
      'count-mastered',
      'btn-shuffle-cards',
      'btn-toggle-direction',
      'flashcard-stage',
      'flashcard-inner',
      'card-front-lang',
      'card-mastered-badge',
      'btn-speak-front-slow',
      'btn-speak-front-fast',
      'card-front-text',
      'card-front-sub',
      'card-back-lang',
      'btn-speak-back-slow',
      'btn-speak-back-fast',
      'card-back-text',
      'card-back-note',
      'empty-study-state',
      'btn-prev-card',
      'card-counter',
      'btn-next-card',
      'btn-toggle-mastered',
      'view-quiz',
      'quiz-count-all',
      'quiz-count-mastered',
      'quiz-progress-badge',
      'quiz-score-badge',
      'select-quiz-direction',
      'btn-restart-quiz',
      'quiz-question-container',
      'quiz-prompt-label',
      'quiz-question-text',
      'quiz-audio-controls',
      'btn-quiz-speak-slow',
      'btn-quiz-speak-fast',
      'quiz-options-grid',
      'quiz-feedback-footer',
      'quiz-feedback-text',
      'btn-quiz-next',
      'quiz-summary-container',
      'quiz-final-score-text',
      'btn-quiz-play-again',
      'view-match',
      'match-timer-badge',
      'match-pairs-badge',
      'match-best-badge',
      'btn-restart-match',
      'match-board-container',
      'match-col-kr',
      'match-col-en',
      'match-summary-container',
      'match-final-time-text',
      'btn-match-play-again',
      'view-typing',
      'typing-timer-badge',
      'typing-wpm-badge',
      'typing-acc-badge',
      'typing-best-badge',
      'btn-restart-typing',
      'typing-arena-container',
      'typing-queue-strip',
      'typing-target-kr',
      'typing-target-en',
      'btn-typing-speak-fast',
      'input-typing-box',
      'btn-toggle-typing-kbd',
      'typing-hangul-keyboard',
      'typing-summary-container',
      'typing-result-wpm',
      'typing-result-words',
      'typing-result-acc',
      'typing-result-record-msg',
      'btn-typing-play-again',
      'view-manage',
      'form-add-card',
      'btn-export-word-list',
      'btn-toggle-bulk-add',
      'input-new-kr',
      'input-new-en',
      'input-new-note',
      'btn-delete-deck',
      'btn-submit-bulk-list',
      'bulk-add-panel',
      'btn-close-bulk-add',
      'textarea-bulk-list',
      'manage-cards-list',
      'view-grammar-test',
      'practice-config-card',
      'btn-generate-sentence',
      'select-grammar-practice',
      'select-word-source-deck',
      'prompt-grammar-badge',
      'prompt-vocab-pills',
      'grammar-test-score',
      'grammar-english-prompt',
      'grammar-pattern-hint',
      'btn-toggle-grammar-kbd',
      'btn-clear-korean-input',
      'input-korean-answer',
      'grammar-hangul-keyboard',
      'btn-check-korean-answer',
      'btn-speak-model-slow',
      'btn-speak-model-fast',
      'btn-finish-grammar-practice',
      'btn-next-grammar-prompt',
      'grammar-feedback-box',
      'feedback-status-badge',
      'feedback-grammar-rule',
      'feedback-diagnostics-list',
      'feedback-model-korean',
      'feedback-model-breakdown',
      'topic-modal',
      'topic-modal-title',
      'input-topic-emoji',
      'input-topic-name',
      'btn-cancel-topic-modal',
      'btn-save-topic-modal',
      'ranking-modal',
      'ranking-date-subtitle',
      'btn-close-ranking-modal',
      'detected-device-icon',
      'detected-device-label',
      'live-sync-status-text',
      'btn-force-live-sync',
      'rank-card-badge',
      'rank-card-tier',
      'rank-card-xp-label',
      'rank-card-position',
      'rank-next-label',
      'rank-next-xp',
      'rank-progress-bar',
      'input-user-nickname',
      'btn-save-nickname',
      'daily-leader-crown',
      'ranking-leaderboard-list',
      'welcome-device-modal',
      'welcome-device-badge',
      'input-welcome-user-name',
      'btn-save-welcome-user-name'
    ];

    ids.forEach((id) => {
      const camel = id.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      els[camel] = document.getElementById(id);
    });
  }

  // =========================================================================
  // 3. UTILITIES: DATE, TOAST, LOADING OVERLAY, TTS SPEECH, THEME & XP
  // =========================================================================
  function getTodayDateString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(message) {
    if (!els.toastBanner || !els.toastMessage) return;
    els.toastMessage.textContent = message;
    els.toastBanner.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastBanner.classList.add('hidden');
    }, 2800);
  }

  function showLoadingOverlay(title = 'Loading Hangul Studio...', subtitle = 'Syncing your topics & progress') {
    const overlay = els.appLoadingOverlay || document.getElementById('app-loading-overlay');
    const titleEl = els.loadingOverlayTitle || document.getElementById('loading-overlay-title');
    const subEl = els.loadingOverlaySub || document.getElementById('loading-overlay-sub');
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle;
    if (overlay) overlay.classList.remove('hidden');
  }

  function hideLoadingOverlay() {
    const overlay = els.appLoadingOverlay || document.getElementById('app-loading-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function speakKorean(text, rate = 1.0) {
    const clean = String(text || '').trim();
    if (!clean) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = 'ko-KR';
        utter.rate = rate;
        const voices = window.speechSynthesis.getVoices();
        const krVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes('ko'));
        if (krVoice) utter.voice = krVoice;
        window.speechSynthesis.speak(utter);
      }
    } catch (_) {
      // Ignore speech synthesis errors on restricted devices
    }
  }

  function applyTheme(themeName) {
    state.theme = themeName === 'dark' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    if (els.themeToggleIcon) {
      els.themeToggleIcon.textContent = state.theme === 'dark' ? '☀️' : '🌙';
    }
  }

  function getRankTierForXp(totalXp) {
    const xp = Number(totalXp) || 0;
    let current = RANK_TIERS[0];
    let next = RANK_TIERS[1] || null;
    for (let i = 0; i < RANK_TIERS.length; i++) {
      if (xp >= RANK_TIERS[i].minXp) {
        current = RANK_TIERS[i];
        next = RANK_TIERS[i + 1] || null;
      }
    }
    return { current, next };
  }

  function ensureDailyXpReset() {
    const today = getTodayDateString();
    if (state.userProfile.todayDate !== today) {
      if (state.userProfile.lastActiveDate && state.userProfile.lastActiveDate !== today) {
        const prev = new Date(state.userProfile.lastActiveDate);
        const curr = new Date(today);
        const diffDays = Math.round((curr - prev) / 86400000);
        if (diffDays === 1) {
          state.userProfile.streakDays = (state.userProfile.streakDays || 1) + 1;
        } else if (diffDays > 1) {
          state.userProfile.streakDays = 1;
        }
      }
      state.userProfile.todayDate = today;
      state.userProfile.todayXp = 0;
    }
    state.userProfile.lastActiveDate = today;
  }

  function renderHeaderRankBadge() {
    ensureDailyXpReset();
    const { current } = getRankTierForXp(state.userProfile.totalXp);
    const displayName = state.userProfile.name || 'User';
    const xpLabel = `${state.userProfile.todayXp || 0} XP`;

    if (els.headerRankIcon) els.headerRankIcon.textContent = current.icon;
    if (els.headerRankXp) els.headerRankXp.textContent = xpLabel;
    if (els.headerUserName) els.headerUserName.textContent = displayName;

    if (els.headerRankIconMobile) els.headerRankIconMobile.textContent = current.icon;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = xpLabel;
    if (els.headerUserNameMobile) els.headerUserNameMobile.textContent = displayName;
  }

  function awardXp(points, reasonLabel) {
    const pts = Number(points) || 0;
    if (pts <= 0) return;
    ensureDailyXpReset();
    state.userProfile.totalXp = (state.userProfile.totalXp || 0) + pts;
    state.userProfile.todayXp = (state.userProfile.todayXp || 0) + pts;
    saveState();
    renderHeaderRankBadge();
    pushDeviceScoreLive();
    if (reasonLabel) {
      showToast(`+${pts} XP • ${reasonLabel}`);
    }
  }

  // =========================================================================
  // 4. BUILT-IN DEFAULT DECKS & QUIZ WORDS DEDICATED TAB MANAGEMENT
  // =========================================================================
  function buildDefaultDecks() {
    const wordDecks = [
      {
        id: 'deck-adjectives',
        category: 'main-words',
        title: 'Adjectives',
        emoji: '✨',
        cards: [
          { id: 'adj-1', kr: '크다', en: 'Big / Large', note: 'keuda', mastered: false },
          { id: 'adj-2', kr: '작다', en: 'Small / Little', note: 'jakda', mastered: false },
          { id: 'adj-3', kr: '많다', en: 'Many / Much', note: 'manta', mastered: false },
          { id: 'adj-4', kr: '적다', en: 'Few / Little', note: 'jeokda', mastered: false },
          { id: 'adj-5', kr: '좋다', en: 'Good', note: 'jota', mastered: false },
          { id: 'adj-6', kr: '나쁘다', en: 'Bad', note: 'nappeuda', mastered: false },
          { id: 'adj-7', kr: '예쁘다', en: 'Pretty', note: 'yeppeuda', mastered: false },
          { id: 'adj-8', kr: '바쁘다', en: 'Busy', note: 'bappeuda', mastered: false },
          { id: 'adj-9', kr: '재미있다', en: 'Fun / Interesting', note: 'jaemiitda', mastered: false },
          { id: 'adj-10', kr: '어렵다', en: 'Difficult', note: 'eoryeopda', mastered: false },
          { id: 'adj-11', kr: '쉽다', en: 'Easy', note: 'swipda', mastered: false },
          { id: 'adj-12', kr: '맛있다', en: 'Delicious', note: 'masitda', mastered: false }
        ]
      },
      {
        id: 'deck-places',
        category: 'main-words',
        title: 'Places',
        emoji: '📍',
        cards: [
          { id: 'pl-1', kr: '학교', en: 'School', note: 'hakgyo', mastered: false },
          { id: 'pl-2', kr: '집', en: 'Home / House', note: 'jip', mastered: false },
          { id: 'pl-3', kr: '도서관', en: 'Library', note: 'doseogwan', mastered: false },
          { id: 'pl-4', kr: '카페', en: 'Cafe', note: 'kape', mastered: false },
          { id: 'pl-5', kr: '식당', en: 'Restaurant', note: 'sikdang', mastered: false },
          { id: 'pl-6', kr: '병원', en: 'Hospital', note: 'byeongwon', mastered: false },
          { id: 'pl-7', kr: '은행', en: 'Bank', note: 'eunhaeng', mastered: false },
          { id: 'pl-8', kr: '공원', en: 'Park', note: 'gongwon', mastered: false }
        ]
      },
      {
        id: 'deck-verbs',
        category: 'main-words',
        title: 'Action Verbs',
        emoji: '🏃',
        cards: [
          { id: 'vb-1', kr: '가다', en: 'To go', note: 'gada', mastered: false },
          { id: 'vb-2', kr: '오다', en: 'To come', note: 'oda', mastered: false },
          { id: 'vb-3', kr: '먹다', en: 'To eat', note: 'meokda', mastered: false },
          { id: 'vb-4', kr: '마시다', en: 'To drink', note: 'masida', mastered: false },
          { id: 'vb-5', kr: '공부하다', en: 'To study', note: 'gongbuhada', mastered: false },
          { id: 'vb-6', kr: '읽다', en: 'To read', note: 'ikda', mastered: false },
          { id: 'vb-7', kr: '쓰다', en: 'To write / use', note: 'sseuda', mastered: false },
          { id: 'vb-8', kr: '만나다', en: 'To meet', note: 'mannada', mastered: false }
        ]
      }
    ];

    const grammarDecks =
      window.KoreanGrammarEngine && typeof window.KoreanGrammarEngine.getDefaultGrammarDecks === 'function'
        ? window.KoreanGrammarEngine.getDefaultGrammarDecks()
        : [
            {
              id: 'deck-grammar-particles',
              category: 'main-grammar',
              title: 'Essential Particles',
              emoji: '📐',
              cards: [
                {
                  id: 'gp-1',
                  kr: '은 / 는',
                  en: 'Topic marker (as for / regarding)',
                  note: '저는 학생이에요. (I am a student.)',
                  mastered: false
                },
                {
                  id: 'gp-2',
                  kr: '이 / 가',
                  en: 'Subject marker',
                  note: '날씨가 좋아요. (The weather is nice.)',
                  mastered: false
                },
                {
                  id: 'gp-3',
                  kr: '을 / 를',
                  en: 'Object marker',
                  note: '한국어를 공부해요. (I study Korean.)',
                  mastered: false
                },
                {
                  id: 'gp-4',
                  kr: '에 / 에서',
                  en: 'Time/Destination (에) vs Action location (에서)',
                  note: '도서관에서 공부해요. (I study at the library.)',
                  mastered: false
                }
              ]
            },
            {
              id: 'deck-grammar-tenses',
              category: 'main-grammar',
              title: 'Tenses & Endings',
              emoji: '⏳',
              cards: [
                {
                  id: 'gt-1',
                  kr: '-아/어요',
                  en: 'Polite present tense',
                  note: '오늘 날씨가 따뜻해요. (Today the weather is warm.)',
                  mastered: false
                },
                {
                  id: 'gt-2',
                  kr: '-았/었어요',
                  en: 'Polite past tense',
                  note: '어제 영화를 봤어요. (I watched a movie yesterday.)',
                  mastered: false
                },
                {
                  id: 'gt-3',
                  kr: '-(으)ㄹ 거예요',
                  en: 'Future tense (will / going to)',
                  note: '내일 친구를 만날 거예요. (I will meet a friend tomorrow.)',
                  mastered: false
                }
              ]
            }
          ];

    const quizWordsDecks = [
      {
        id: 'deck-quiz-words-w1',
        category: 'main-quiz-words',
        title: 'Week 1',
        emoji: '📝',
        cards: [
          { id: 'qw-1', kr: '약속', en: 'Promise / Appointment', note: 'yaksok', mastered: false },
          { id: 'qw-2', kr: '준비하다', en: 'To prepare', note: 'junbihada', mastered: false },
          { id: 'qw-3', kr: '결정하다', en: 'To decide', note: 'gyeoljeonghada', mastered: false },
          { id: 'qw-4', kr: '경험', en: 'Experience', note: 'gyeongheom', mastered: false }
        ]
      }
    ];

    return [...wordDecks, ...grammarDecks, ...quizWordsDecks];
  }

  function isQuizWordsDeckTitleOrId(deck) {
    if (!deck) return false;
    const id = String(deck.id || '').toLowerCase();
    const title = String(deck.title || '').trim();
    return (
      id === 'deck-quiz-words' ||
      id.startsWith('deck-quiz-words') ||
      /^quiz\s*words$/i.test(title) ||
      /\(quiz\s*words\)/i.test(title)
    );
  }

  function ensureQuizWordsTabExists() {
    if (!Array.isArray(state.decks)) state.decks = [];

    state.decks.forEach((d) => {
      if (isQuizWordsDeckTitleOrId(d)) {
        d.category = 'main-quiz-words';
        if (/^quiz\s*words$/i.test(d.title.trim()) || /^week\s*1\s*\(quiz\s*words\)$/i.test(d.title.trim())) {
          d.title = 'Week 1';
        } else {
          d.title = d.title.replace(/\s*\(quiz\s*words\)/gi, '').trim() || 'Week 1';
        }
        if (!d.emoji) d.emoji = '📝';
      }
    });

    const hasQuizDeck = state.decks.some((d) => d.category === 'main-quiz-words');
    if (!hasQuizDeck) {
      state.decks.push({
        id: 'deck-quiz-words-w1',
        category: 'main-quiz-words',
        title: 'Week 1',
        emoji: '📝',
        cards: []
      });
    }
  }

  function getCategoryDecks(cat = state.mainCategory) {
    return state.decks.filter((d) => (d.category || 'main-words') === cat);
  }

  function getActiveDeck() {
    const catDecks = getCategoryDecks(state.mainCategory);
    let found = catDecks.find((d) => d.id === state.activeDeckId);
    if (!found && catDecks.length > 0) {
      found = catDecks[0];
      state.activeDeckId = found.id;
    }
    return found || null;
  }

  function getFilteredCards(deck) {
    if (!deck || !Array.isArray(deck.cards)) return [];
    if (state.filter === 'learning') return deck.cards.filter((c) => !c.mastered);
    if (state.filter === 'mastered') return deck.cards.filter((c) => Boolean(c.mastered));
    return deck.cards;
  }

  // =========================================================================
  // 5. LOCAL STORAGE LOAD & SAVE
  // =========================================================================
  function loadState() {
    let loaded = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('hangul_studio_pro_state_v4');
      if (raw) loaded = JSON.parse(raw);
    } catch (_) {
      loaded = null;
    }

    if (loaded && typeof loaded === 'object') {
      state.theme = loaded.theme === 'dark' ? 'dark' : 'light';
      state.mainCategory = loaded.mainCategory || 'main-words';
      state.lastNonQuizCategory = loaded.lastNonQuizCategory || 'main-words';
      state.decks = Array.isArray(loaded.decks) && loaded.decks.length > 0 ? loaded.decks : buildDefaultDecks();
      state.activeDeckId = loaded.activeDeckId || null;
      state.mode = loaded.mode || 'study';
      state.filter = loaded.filter || 'all';
      state.direction = loaded.direction === 'en-kr' ? 'en-kr' : 'kr-en';
      if (loaded.quizFilter === 'mastered' || loaded.quizFilter === 'all') {
        state.quiz.filter = loaded.quizFilter;
      }
      if (loaded.userProfile && typeof loaded.userProfile === 'object') {
        state.userProfile = {
          ...state.userProfile,
          ...loaded.userProfile,
          deviceId: CURRENT_DEVICE_ID
        };
      }
      if (Array.isArray(loaded.leaderboardEntries)) {
        state.leaderboardEntries = loaded.leaderboardEntries;
      }
      if (loaded.matchBestTimes && typeof loaded.matchBestTimes === 'object') {
        state.match.bestTimes = loaded.matchBestTimes;
      }
      if (loaded.typingBestWpm && typeof loaded.typingBestWpm === 'object') {
        state.typing.bestWpm = loaded.typingBestWpm;
      }
    } else {
      state.decks = buildDefaultDecks();
    }

    // Apply saved device registration (persists permanently across reloads/logins)
    const savedReg = readSavedDeviceRegistration();
    if (savedReg && savedReg.name) {
      state.userProfile.name = savedReg.name;
      state.userProfile.isRegistered = true;
    } else if (state.userProfile.name && state.userProfile.isRegistered) {
      saveDeviceRegistration(CURRENT_DEVICE_ID, state.userProfile.name);
    }

    ensureQuizWordsTabExists();
    ensureDailyXpReset();

    const activeDeck = getActiveDeck();
    if (activeDeck) {
      state.activeDeckId = activeDeck.id;
    }
  }

  function saveState() {
    try {
      const payload = {
        theme: state.theme,
        mainCategory: state.mainCategory,
        lastNonQuizCategory: state.lastNonQuizCategory,
        decks: state.decks,
        activeDeckId: state.activeDeckId,
        mode: state.mode,
        filter: state.filter,
        direction: state.direction,
        quizFilter: state.quiz.filter,
        userProfile: state.userProfile,
        leaderboardEntries: state.leaderboardEntries,
        matchBestTimes: state.match.bestTimes,
        typingBestWpm: state.typing.bestWpm
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore quota errors
    }
  }

  // =========================================================================
  // 6. CROSS-DEVICE REAL-TIME LEADERBOARD (1 DEVICE = 1 USER)
  // =========================================================================
  let liveBroadcast = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      liveBroadcast = new BroadcastChannel(LIVE_BROADCAST_CHANNEL);
      liveBroadcast.onmessage = (ev) => {
        if (ev && ev.data && ev.data.type === 'SCORE_UPDATE' && ev.data.entry) {
          ingestIncomingScoreEntry(ev.data.entry);
          if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
            renderRankingModalContent();
          }
        }
      };
    }
  } catch (_) {
    liveBroadcast = null;
  }

  function buildCurrentDevicePayload() {
    ensureDailyXpReset();
    const { current } = getRankTierForXp(state.userProfile.totalXp);
    return {
      deviceId: CURRENT_DEVICE_ID,
      name: (state.userProfile.name || 'User').trim().slice(0, 24),
      deviceType: DEVICE_INFO.deviceType,
      deviceLabel: DEVICE_INFO.deviceLabel,
      deviceIcon: DEVICE_INFO.deviceIcon,
      todayXp: Number(state.userProfile.todayXp) || 0,
      totalXp: Number(state.userProfile.totalXp) || 0,
      todayDate: state.userProfile.todayDate || getTodayDateString(),
      streakDays: Number(state.userProfile.streakDays) || 1,
      tierTitle: current.title,
      tierIcon: current.icon,
      updatedAt: Date.now()
    };
  }

  function consolidateAllDeviceEntries(rawEntries) {
    const today = getTodayDateString();
    const byDeviceId = new Map();

    if (state.userProfile.isRegistered && state.userProfile.name) {
      const selfEntry = buildCurrentDevicePayload();
      byDeviceId.set(selfEntry.deviceId, selfEntry);
    }

    (Array.isArray(rawEntries) ? rawEntries : []).forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const devId = String(item.deviceId || '').trim();
      const name = String(item.name || '').trim().slice(0, 24);
      if (!devId || !name || name.toLowerCase() === 'user') return;

      if (devId === CURRENT_DEVICE_ID && state.userProfile.isRegistered) {
        return;
      }

      const normalized = {
        deviceId: devId,
        name,
        deviceType: item.deviceType || 'desktop',
        deviceLabel: item.deviceLabel || 'Device',
        deviceIcon: item.deviceIcon || '💻',
        todayXp: item.todayDate === today ? Number(item.todayXp) || 0 : 0,
        totalXp: Number(item.totalXp) || 0,
        todayDate: today,
        streakDays: Number(item.streakDays) || 1,
        tierTitle: item.tierTitle || getRankTierForXp(item.totalXp || 0).current.title,
        tierIcon: item.tierIcon || getRankTierForXp(item.totalXp || 0).current.icon,
        updatedAt: Number(item.updatedAt) || 0
      };

      const existing = byDeviceId.get(devId);
      if (!existing || normalized.updatedAt >= existing.updatedAt) {
        byDeviceId.set(devId, normalized);
      }
    });

    const list = Array.from(byDeviceId.values());
    list.sort((a, b) => {
      if (b.todayXp !== a.todayXp) return b.todayXp - a.todayXp;
      if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
      return b.updatedAt - a.updatedAt;
    });
    return list;
  }

  function ingestIncomingScoreEntry(entry) {
    if (!entry || !entry.deviceId || !entry.name) return;
    state.leaderboardEntries = consolidateAllDeviceEntries([...state.leaderboardEntries, entry]);
    saveState();
  }

  function parseScoreFromRawMessage(rawText) {
    const str = String(rawText || '').trim();
    if (!str) return null;
    try {
      if (str.startsWith('SCORE:')) {
        return JSON.parse(str.slice(6));
      }
      if (str.startsWith('{') && str.endsWith('}')) {
        const obj = JSON.parse(str);
        if (obj && obj.deviceId && obj.name) return obj;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function getStoredBlobId() {
    try {
      return localStorage.getItem(SHARED_STORE_STORAGE_KEY) || SHARED_STORE_SEED_ID;
    } catch (_) {
      return SHARED_STORE_SEED_ID;
    }
  }

  function setStoredBlobId(id) {
    if (!id) return;
    try {
      localStorage.setItem(SHARED_STORE_STORAGE_KEY, id);
    } catch (_) {
      // Ignore storage errors
    }
  }

  async function pushDeviceScoreLive() {
    if (!state.userProfile.isRegistered || !state.userProfile.name) return;
    const payload = buildCurrentDevicePayload();
    state.leaderboardEntries = consolidateAllDeviceEntries([...state.leaderboardEntries, payload]);
    saveState();

    if (liveBroadcast) {
      try {
        liveBroadcast.postMessage({ type: 'SCORE_UPDATE', entry: payload });
      } catch (_) {
        // Ignore broadcast errors
      }
    }

    try {
      await fetch(NTFY_TOPIC_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Cache': 'yes'
        },
        body: 'SCORE:' + JSON.stringify(payload)
      });
    } catch (_) {
      // Continue to JSONBlob sync
    }

    try {
      const blobId = getStoredBlobId();
      const getRes = await fetch(`${SHARED_STORE_API}/${blobId}`, {
        headers: { Accept: 'application/json' }
      });
      if (getRes.ok) {
        const remoteDoc = await getRes.json();
        const merged = consolidateAllDeviceEntries([...(remoteDoc.entries || []), payload]);
        await fetch(`${SHARED_STORE_API}/${blobId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ entries: merged, updatedAt: Date.now() })
        });
      } else if (getRes.status === 404) {
        const createRes = await fetch(SHARED_STORE_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ entries: state.leaderboardEntries, updatedAt: Date.now() })
        });
        if (createRes.ok) {
          const loc = createRes.headers.get('Location') || '';
          const newId = loc.split('/').pop();
          if (newId) setStoredBlobId(newId);
        }
      }
    } catch (_) {
      // Ignore network errors when offline
    }
  }

  async function pullLiveScoresFromCloud(showFeedback = false) {
    let fetchedAny = false;
    const collected = [...state.leaderboardEntries];

    try {
      const res = await fetch(NTFY_POLL_URL, { cache: 'no-store' });
      if (res.ok) {
        fetchedAny = true;
        const text = await res.text();
        text.split('\n').forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed) return;
          try {
            const envelope = JSON.parse(trimmed);
            const entry = parseScoreFromRawMessage(envelope.message || trimmed);
            if (entry) collected.push(entry);
          } catch (_) {
            // Skip malformed lines
          }
        });
      }
    } catch (_) {
      // Ignore ntfy poll errors
    }

    try {
      const blobId = getStoredBlobId();
      const res = await fetch(`${SHARED_STORE_API}/${blobId}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (res.ok) {
        fetchedAny = true;
        const doc = await res.json();
        if (doc && Array.isArray(doc.entries)) {
          collected.push(...doc.entries);
        }
      }
    } catch (_) {
      // Ignore JSONBlob fetch errors
    }

    state.leaderboardEntries = consolidateAllDeviceEntries(collected);
    saveState();

    if (els.liveSyncStatusText) {
      const count = state.leaderboardEntries.length;
      els.liveSyncStatusText.textContent = fetchedAny
        ? `Connected • ${count} device(s) synced`
        : `Offline mode • ${count} local device(s)`;
    }

    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModalContent();
    }

    if (showFeedback) {
      showToast(
        fetchedAny
          ? `Synced ${state.leaderboardEntries.length} device(s)`
          : 'Using local leaderboard scores'
      );
    }
  }

  let liveStreamSource = null;
  function startLiveScoreStream() {
    if (typeof EventSource === 'undefined' || liveStreamSource) return;
    try {
      liveStreamSource = new EventSource(NTFY_STREAM_URL);
      liveStreamSource.onmessage = (ev) => {
        if (!ev || !ev.data) return;
        try {
          const envelope = JSON.parse(ev.data);
          const entry = parseScoreFromRawMessage(envelope.message || ev.data);
          if (entry) {
            ingestIncomingScoreEntry(entry);
            if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
              renderRankingModalContent();
            }
          }
        } catch (_) {
          // Ignore keepalive pings
        }
      };
    } catch (_) {
      liveStreamSource = null;
    }
  }

  // =========================================================================
  // 7. NEW DEVICE ONBOARDING & RANKING MODAL
  // =========================================================================
  function openWelcomeDeviceModalIfNeeded() {
    if (state.userProfile.isRegistered && state.userProfile.name) return;
    if (!els.welcomeDeviceModal) return;
    if (els.welcomeDeviceBadge) {
      els.welcomeDeviceBadge.textContent = `${DEVICE_INFO.deviceIcon} ${DEVICE_INFO.deviceLabel}`;
    }
    els.welcomeDeviceModal.classList.remove('hidden');
    setTimeout(() => {
      if (els.inputWelcomeUserName) els.inputWelcomeUserName.focus();
    }, 60);
  }

  function submitWelcomeDeviceName() {
    const rawName = els.inputWelcomeUserName ? els.inputWelcomeUserName.value : '';
    const cleanName = String(rawName || '').trim().slice(0, 24);
    if (!cleanName) {
      showToast('Please enter your name first');
      if (els.inputWelcomeUserName) els.inputWelcomeUserName.focus();
      return;
    }
    state.userProfile.name = cleanName;
    state.userProfile.isRegistered = true;
    saveDeviceRegistration(CURRENT_DEVICE_ID, cleanName);
    saveState();
    renderHeaderRankBadge();
    if (els.welcomeDeviceModal) {
      els.welcomeDeviceModal.classList.add('hidden');
    }
    pushDeviceScoreLive();
    showToast(`Welcome, ${cleanName}! Device registered.`);
  }

  function openRankingModal() {
    if (!els.rankingModal) return;
    if (els.detectedDeviceIcon) els.detectedDeviceIcon.textContent = DEVICE_INFO.deviceIcon;
    if (els.detectedDeviceLabel) {
      els.detectedDeviceLabel.textContent = `Detected Device: ${DEVICE_INFO.deviceLabel}`;
    }
    if (els.rankingDateSubtitle) {
      els.rankingDateSubtitle.textContent = `1 Device = 1 User • ${getTodayDateString()} • Real-time sync`;
    }
    if (els.inputUserNickname) {
      els.inputUserNickname.value = state.userProfile.name || '';
    }
    els.rankingModal.classList.remove('hidden');
    renderRankingModalContent();
    pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
  }

  function closeRankingModal() {
    if (els.rankingModal) {
      els.rankingModal.classList.add('hidden');
    }
  }

  function renderRankingModalContent() {
    ensureDailyXpReset();
    const entries = consolidateAllDeviceEntries(state.leaderboardEntries);
    state.leaderboardEntries = entries;

    const myIndex = entries.findIndex((e) => e.deviceId === CURRENT_DEVICE_ID);
    const myRankPos = myIndex >= 0 ? myIndex + 1 : 1;
    const { current, next } = getRankTierForXp(state.userProfile.totalXp);

    if (els.rankCardBadge) els.rankCardBadge.textContent = current.icon;
    if (els.rankCardTier) els.rankCardTier.textContent = current.title;
    if (els.rankCardXpLabel) {
      els.rankCardXpLabel.textContent = `Today: ${state.userProfile.todayXp || 0} XP • Total: ${state.userProfile.totalXp || 0} XP`;
    }
    if (els.rankCardPosition) els.rankCardPosition.textContent = `#${myRankPos} Today`;

    if (next) {
      const span = next.minXp - current.minXp;
      const progress = Math.min(100, Math.max(0, Math.round(((state.userProfile.totalXp - current.minXp) / span) * 100)));
      if (els.rankNextLabel) els.rankNextLabel.textContent = `Next rank: ${next.title.replace(/^Lv\.\d+\s*/, '')}`;
      if (els.rankNextXp) els.rankNextXp.textContent = `${state.userProfile.totalXp} / ${next.minXp} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = `${progress}%`;
    } else {
      if (els.rankNextLabel) els.rankNextLabel.textContent = 'Max Rank Reached!';
      if (els.rankNextXp) els.rankNextXp.textContent = `${state.userProfile.totalXp} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = '100%';
    }

    if (els.dailyLeaderCrown) {
      if (entries.length > 0 && entries[0].todayXp > 0) {
        els.dailyLeaderCrown.textContent = `👑 Leader: ${entries[0].name} (${entries[0].todayXp} XP)`;
      } else {
        els.dailyLeaderCrown.textContent = '';
      }
    }

    if (!els.rankingLeaderboardList) return;
    if (entries.length === 0) {
      els.rankingLeaderboardList.innerHTML = `
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
          No devices synced yet. Earn XP or tap Sync Now!
        </div>
      `;
      return;
    }

    els.rankingLeaderboardList.innerHTML = entries
      .map((entry, idx) => {
        const isMe = entry.deviceId === CURRENT_DEVICE_ID;
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
        return `
          <div class="flex items-center justify-between gap-3 p-3 rounded-xl border ${
            isMe ? 'bg-indigo-50/70 border-indigo-300' : 'bg-slate-50/70 border-slate-200'
          }">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-6 text-center text-sm font-extrabold text-slate-700 shrink-0">${medal}</span>
              <span class="text-xl shrink-0">${escapeHtml(entry.tierIcon || '🌱')}</span>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="text-xs sm:text-sm font-bold text-slate-900 truncate">${escapeHtml(entry.name)}</span>
                  <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                    <span>${escapeHtml(entry.deviceIcon || '💻')}</span>
                    <span>${escapeHtml(entry.deviceLabel || 'Device')}</span>
                  </span>
                  ${
                    isMe
                      ? '<span class="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider">THIS DEVICE</span>'
                      : ''
                  }
                </div>
                <p class="text-[11px] text-slate-500 truncate mt-0.5">
                  ${escapeHtml(entry.tierTitle || 'Lv.1 입문자 (Beginner)')} • All-time ${entry.totalXp || 0} XP • 🔥 ${entry.streakDays || 1}d
                </p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <p class="text-xs sm:text-sm font-extrabold text-indigo-700">${entry.todayXp || 0} XP</p>
              <p class="text-[9px] font-bold uppercase tracking-wider text-slate-400">TODAY</p>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function handleSaveNickname() {
    const raw = els.inputUserNickname ? els.inputUserNickname.value : '';
    const clean = String(raw || '').trim().slice(0, 24);
    if (!clean) {
      showToast('Please enter a valid name');
      return;
    }
    state.userProfile.name = clean;
    state.userProfile.isRegistered = true;
    saveDeviceRegistration(CURRENT_DEVICE_ID, clean);
    saveState();
    renderHeaderRankBadge();
    pushDeviceScoreLive();
    renderRankingModalContent();
    showToast(`Saved device user: ${clean}`);
  }

  // =========================================================================
  // 8. CATEGORY SWITCHING (WORDS / GRAMMAR / QUIZ WORDS) & TOPIC TABS
  // =========================================================================
  function updateHeaderCategoryButtons() {
    const isGrammar = state.mainCategory === 'main-grammar';
    const isQuizWords = state.mainCategory === 'main-quiz-words';

    if (els.btnToggleMainCategory) {
      if (isQuizWords) {
        els.btnToggleMainCategory.className =
          'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 border border-slate-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
      } else {
        els.btnToggleMainCategory.className =
          'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white text-xs font-semibold shadow-2xs transition cursor-pointer';
      }
    }

    if (els.toggleCategoryIcon && els.toggleCategoryText) {
      if (isQuizWords) {
        const targetIsGrammar = state.lastNonQuizCategory === 'main-grammar';
        els.toggleCategoryIcon.textContent = targetIsGrammar ? '📐' : '📚';
        els.toggleCategoryText.textContent = targetIsGrammar ? 'Back to Grammar' : 'Back to Words';
      } else if (isGrammar) {
        els.toggleCategoryIcon.textContent = '📚';
        els.toggleCategoryText.textContent = 'Switch to Words';
      } else {
        els.toggleCategoryIcon.textContent = '📐';
        els.toggleCategoryText.textContent = 'Switch to Grammar';
      }
    }

    if (els.btnOpenQuizWordsPage) {
      if (isQuizWords) {
        els.btnOpenQuizWordsPage.className =
          'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-700 hover:bg-purple-800 active:scale-[0.99] text-white border border-purple-700 text-xs font-semibold shadow-2xs transition cursor-pointer';
      } else {
        els.btnOpenQuizWordsPage.className =
          'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-50 hover:bg-purple-100 active:scale-[0.99] text-purple-800 border border-purple-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
      }
    }
  }

  function switchMainCategory(targetCategory) {
    if (targetCategory !== 'main-quiz-words') {
      state.lastNonQuizCategory = targetCategory;
    }
    state.mainCategory = targetCategory;

    if (targetCategory === 'main-grammar') {
      if (state.mode === 'typing') state.mode = 'study';
    } else if (state.mode === 'grammar-test') {
      state.mode = 'study';
    }

    if (targetCategory === 'main-quiz-words') {
      ensureQuizWordsTabExists();
    }

    const catDecks = getCategoryDecks(targetCategory);
    if (catDecks.length > 0 && !catDecks.some((d) => d.id === state.activeDeckId)) {
      state.activeDeckId = catDecks[0].id;
    }

    state.currentIndex = 0;
    state.isFlipped = false;
    saveState();
    renderAll();
  }

  function renderDeckTabs() {
    if (!els.deckTabsBar) return;
    const catDecks = getCategoryDecks(state.mainCategory);
    const activeDeck = getActiveDeck();
    const isGrammar = state.mainCategory === 'main-grammar';
    const isSentenceTestActive = isGrammar && state.mode === 'grammar-test';

    let html = '';

    if (isGrammar) {
      html += `
        <button
          id="btn-open-sentence-test"
          type="button"
          class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
            isSentenceTestActive
              ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
              : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
          }"
        >
          <span>✍️</span>
          <span>Sentence Test</span>
        </button>
      `;
    }

    catDecks.forEach((deck) => {
      const isSelected = !isSentenceTestActive && activeDeck && deck.id === activeDeck.id;
      const count = Array.isArray(deck.cards) ? deck.cards.length : 0;
      html += `
        <button
          type="button"
          data-deck-id="${escapeHtml(deck.id)}"
          class="deck-tab-btn shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
            isSelected
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
          }"
        >
          <span>${escapeHtml(deck.emoji || '📚')}</span>
          <span class="truncate max-w-[140px]">${escapeHtml(deck.title)}</span>
          <span class="text-[10px] opacity-80">(${count})</span>
        </button>
      `;
    });

    els.deckTabsBar.innerHTML = html;

    const btnSentence = document.getElementById('btn-open-sentence-test');
    if (btnSentence) {
      btnSentence.addEventListener('click', () => {
        setMode('grammar-test');
      });
    }

    els.deckTabsBar.querySelectorAll('.deck-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const deckId = btn.getAttribute('data-deck-id');
        state.activeDeckId = deckId;
        state.currentIndex = 0;
        state.isFlipped = false;
        if (state.mode === 'grammar-test') {
          state.mode = 'study';
        }
        saveState();
        renderAll();
      });
    });

    if (els.allTopicsCountLabel) {
      els.allTopicsCountLabel.textContent = `All (${catDecks.length})`;
    }
    if (els.allTopicsDropdown) {
      els.allTopicsDropdown.innerHTML = catDecks
        .map((deck) => {
          const isSelected = !isSentenceTestActive && activeDeck && deck.id === activeDeck.id;
          return `
            <button
              type="button"
              data-dropdown-deck-id="${escapeHtml(deck.id)}"
              class="w-full px-3.5 py-2 text-left text-xs font-semibold flex items-center justify-between gap-2 transition cursor-pointer ${
                isSelected ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
              }"
            >
              <span class="flex items-center gap-2 truncate">
                <span>${escapeHtml(deck.emoji || '📚')}</span>
                <span class="truncate">${escapeHtml(deck.title)}</span>
              </span>
              <span class="text-[10px] text-slate-400 shrink-0">${deck.cards.length}</span>
            </button>
          `;
        })
        .join('');

      els.allTopicsDropdown.querySelectorAll('[data-dropdown-deck-id]').forEach((itemBtn) => {
        itemBtn.addEventListener('click', () => {
          state.activeDeckId = itemBtn.getAttribute('data-dropdown-deck-id');
          state.currentIndex = 0;
          state.isFlipped = false;
          if (state.mode === 'grammar-test') {
            state.mode = 'study';
          }
          if (els.allTopicsDropdown) els.allTopicsDropdown.classList.add('hidden');
          saveState();
          renderAll();
        });
      });
    }
  }

  // =========================================================================
  // 9. ACTIVE DECK BANNER & MODE SWITCHING
  // =========================================================================
  function renderActiveDeckBanner() {
    const deck = getActiveDeck();
    const isSentenceTest = state.mainCategory === 'main-grammar' && state.mode === 'grammar-test';

    if (els.activeDeckBanner) {
      els.activeDeckBanner.classList.toggle('hidden', isSentenceTest || !deck);
    }
    if (!deck) return;

    const total = deck.cards.length;
    const mastered = deck.cards.filter((c) => c.mastered).length;
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

    if (els.deckEmoji) els.deckEmoji.textContent = deck.emoji || '한';
    if (els.deckTitle) els.deckTitle.textContent = deck.title;
    if (els.deckStats) els.deckStats.textContent = `${total} items • ${mastered} mastered (${pct}%)`;
    if (els.deckProgressBar) els.deckProgressBar.style.width = `${pct}%`;
    if (els.quizCountAll) els.quizCountAll.textContent = total;
    if (els.quizCountMastered) els.quizCountMastered.textContent = mastered;
  }

  function setMode(newMode) {
    if (state.mainCategory === 'main-grammar' && newMode === 'typing') {
      newMode = 'study';
    }
    state.mode = newMode;
    saveState();
    renderDeckTabs();
    renderActiveDeckBanner();
    renderModeViews();
  }

  function renderModeViews() {
    const isGrammar = state.mainCategory === 'main-grammar';
    if (isGrammar && state.mode === 'typing') {
      state.mode = 'study';
    }

    const modeMap = [
      { key: 'study', btn: els.btnModeStudy, view: els.viewStudy },
      { key: 'quiz', btn: els.btnModeQuiz, view: els.viewQuiz },
      { key: 'match', btn: els.btnModeMatch, view: els.viewMatch },
      { key: 'typing', btn: els.btnModeTyping, view: els.viewTyping },
      { key: 'manage', btn: els.btnModeManage, view: els.viewManage }
    ];

    modeMap.forEach(({ key, btn, view }) => {
      const isHiddenTab = isGrammar && key === 'typing';
      const isActive = !isHiddenTab && state.mode === key;

      if (btn) {
        btn.className = `shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer text-center ${
          isActive ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
        }`;
        btn.classList.toggle('hidden', isHiddenTab);
      }
      if (view) {
        view.classList.toggle('hidden', !isActive);
      }
    });

    if (els.viewGrammarTest) {
      els.viewGrammarTest.classList.toggle('hidden', !(isGrammar && state.mode === 'grammar-test'));
    }

    if (state.mode === 'study') renderStudyView();
    else if (state.mode === 'quiz') startQuizMode();
    else if (state.mode === 'match') startMatchMode();
    else if (state.mode === 'typing') startTypingMode();
    else if (state.mode === 'manage') renderManageView();
    else if (state.mode === 'grammar-test') initGrammarSentenceTestView();
  }

  // =========================================================================
  // 10. VIEW 1: FLASHCARD STUDY MODE
  // =========================================================================
  function renderStudyView() {
    const deck = getActiveDeck();
    if (!deck) return;

    const allCount = deck.cards.length;
    const masteredCount = deck.cards.filter((c) => c.mastered).length;
    const learningCount = allCount - masteredCount;

    if (els.countAll) els.countAll.textContent = allCount;
    if (els.countLearning) els.countLearning.textContent = learningCount;
    if (els.countMastered) els.countMastered.textContent = masteredCount;

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const active = btn.getAttribute('data-filter') === state.filter;
      btn.className = `filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold transition cursor-pointer text-center ${
        active ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
      }`;
    });

    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent =
        state.direction === 'kr-en' ? '⇄ Korean → English' : '⇄ English → Korean';
    }

    const filtered = getFilteredCards(deck);
    if (filtered.length === 0) {
      if (els.flashcardStage) els.flashcardStage.classList.add('hidden');
      if (els.emptyStudyState) els.emptyStudyState.classList.remove('hidden');
      if (els.cardCounter) els.cardCounter.textContent = '0 / 0';
      return;
    }

    if (els.flashcardStage) els.flashcardStage.classList.remove('hidden');
    if (els.emptyStudyState) els.emptyStudyState.classList.add('hidden');

    if (state.currentIndex >= filtered.length) state.currentIndex = 0;
    if (state.currentIndex < 0) state.currentIndex = filtered.length - 1;

    const card = filtered[state.currentIndex];
    const isKrFront = state.direction === 'kr-en';

    if (els.cardFrontLang) els.cardFrontLang.textContent = isKrFront ? 'KOREAN' : 'ENGLISH';
    if (els.cardBackLang) els.cardBackLang.textContent = isKrFront ? 'ENGLISH MEANING' : 'KOREAN';
    if (els.cardFrontText) els.cardFrontText.textContent = isKrFront ? card.kr : card.en;
    if (els.cardFrontSub) els.cardFrontSub.textContent = isKrFront ? '' : card.note || '';
    if (els.cardBackText) els.cardBackText.textContent = isKrFront ? card.en : card.kr;

    if (els.cardBackNote) {
      if (card.note) {
        els.cardBackNote.textContent = card.note;
        els.cardBackNote.classList.remove('hidden');
      } else {
        els.cardBackNote.classList.add('hidden');
      }
    }

    if (els.cardMasteredBadge) {
      els.cardMasteredBadge.classList.toggle('hidden', !card.mastered);
    }

    if (els.flashcardInner) {
      els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
    }

    if (els.cardCounter) {
      els.cardCounter.textContent = `${state.currentIndex + 1} / ${filtered.length}`;
    }

    if (els.btnToggleMastered) {
      if (card.mastered) {
        els.btnToggleMastered.textContent = '↺ Unmark Mastered';
        els.btnToggleMastered.className =
          'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition cursor-pointer text-center';
      } else {
        els.btnToggleMastered.textContent = '✓ Mark Mastered';
        els.btnToggleMastered.className =
          'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-xs font-semibold transition cursor-pointer text-center';
      }
    }
  }

  function flipCard() {
    state.isFlipped = !state.isFlipped;
    if (els.flashcardInner) {
      els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
    }
  }

  function stepCard(delta) {
    const deck = getActiveDeck();
    const filtered = getFilteredCards(deck);
    if (filtered.length === 0) return;
    state.currentIndex = (state.currentIndex + delta + filtered.length) % filtered.length;
    state.isFlipped = false;
    renderStudyView();
  }

  function toggleCurrentCardMastered() {
    const deck = getActiveDeck();
    const filtered = getFilteredCards(deck);
    if (filtered.length === 0) return;
    const card = filtered[state.currentIndex];
    const wasMastered = Boolean(card.mastered);
    card.mastered = !wasMastered;
    saveState();
    renderActiveDeckBanner();
    renderStudyView();
    if (!wasMastered) {
      awardXp(15, 'Card Mastered!');
    }
  }

  function shuffleActiveDeck() {
    const deck = getActiveDeck();
    if (!deck || deck.cards.length < 2) return;
    for (let i = deck.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck.cards[i], deck.cards[j]] = [deck.cards[j], deck.cards[i]];
    }
    state.currentIndex = 0;
    state.isFlipped = false;
    saveState();
    renderStudyView();
    showToast('Cards shuffled');
  }

  // =========================================================================
  // 11. VIEW 2: MULTIPLE-CHOICE QUIZ MODE (ALL & MASTERED SUB-TABS)
  // =========================================================================
  function updateQuizFilterTabsUI(deck) {
    const activeDeck = deck || getActiveDeck();
    const allCount = activeDeck && Array.isArray(activeDeck.cards) ? activeDeck.cards.length : 0;
    const masteredCount =
      activeDeck && Array.isArray(activeDeck.cards) ? activeDeck.cards.filter((c) => Boolean(c.mastered)).length : 0;

    const elAll = els.quizCountAll || document.getElementById('quiz-count-all');
    const elMastered = els.quizCountMastered || document.getElementById('quiz-count-mastered');
    if (elAll) elAll.textContent = allCount;
    if (elMastered) elMastered.textContent = masteredCount;

    document.querySelectorAll('.quiz-filter-btn').forEach((btn) => {
      const active = btn.getAttribute('data-quiz-filter') === state.quiz.filter;
      btn.className = `quiz-filter-btn px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
        active ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
      }`;
    });
  }

  function startQuizMode() {
    const deck = getActiveDeck();
    updateQuizFilterTabsUI(deck);

    if (!deck || deck.cards.length < 2) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.remove('hidden');
      if (els.quizSummaryContainer) els.quizSummaryContainer.classList.add('hidden');
      if (els.quizProgressBadge) els.quizProgressBadge.textContent = 'Question 0 / 0';
      if (els.quizScoreBadge) els.quizScoreBadge.textContent = 'Score: 0 / 0';
      if (els.quizPromptLabel) els.quizPromptLabel.textContent = 'NOT ENOUGH ITEMS';
      if (els.quizQuestionText) els.quizQuestionText.textContent = 'Add at least 2 items to start a quiz.';
      if (els.quizAudioControls) els.quizAudioControls.classList.add('hidden');
      if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.add('hidden');
      if (els.quizOptionsGrid) els.quizOptionsGrid.innerHTML = '';
      return;
    }

    const isMasteredOnly = state.quiz.filter === 'mastered';
    const sourceCards = isMasteredOnly
      ? deck.cards.filter((c) => Boolean(c.mastered))
      : deck.cards;

    if (sourceCards.length === 0) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.remove('hidden');
      if (els.quizSummaryContainer) els.quizSummaryContainer.classList.add('hidden');
      if (els.quizProgressBadge) els.quizProgressBadge.textContent = 'Question 0 / 0';
      if (els.quizScoreBadge) els.quizScoreBadge.textContent = 'Score: 0 / 0';
      if (els.quizPromptLabel) els.quizPromptLabel.textContent = 'NO MASTERED CARDS YET';
      if (els.quizQuestionText) {
        els.quizQuestionText.textContent = 'Mark cards as Mastered in Flashcards first, or switch to All.';
      }
      if (els.quizAudioControls) els.quizAudioControls.classList.add('hidden');
      if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.add('hidden');
      if (els.quizOptionsGrid) els.quizOptionsGrid.innerHTML = '';
      return;
    }

    const dir = els.selectQuizDirection ? els.selectQuizDirection.value : 'kr-en';
    state.quiz.direction = dir;
    const pool = [...sourceCards].sort(() => Math.random() - 0.5).slice(0, 10);

    state.quiz.questions = pool.map((card) => {
      const qDir = dir === 'mixed' ? (Math.random() < 0.5 ? 'kr-en' : 'en-kr') : dir;
      const preferredDistractors = sourceCards.filter((c) => c.id !== card.id).sort(() => Math.random() - 0.5);
      const fallbackDistractors = deck.cards
        .filter((c) => c.id !== card.id && !preferredDistractors.some((p) => p.id === c.id))
        .sort(() => Math.random() - 0.5);
      const distractors = [...preferredDistractors, ...fallbackDistractors].slice(0, 3);
      const options = [card, ...distractors].sort(() => Math.random() - 0.5);
      return { card, qDir, options };
    });

    state.quiz.index = 0;
    state.quiz.score = 0;
    state.quiz.answered = false;

    if (els.quizQuestionContainer) els.quizQuestionContainer.classList.remove('hidden');
    if (els.quizSummaryContainer) els.quizSummaryContainer.classList.add('hidden');
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const qObj = state.quiz.questions[state.quiz.index];
    if (!qObj) return;

    state.quiz.answered = false;
    const total = state.quiz.questions.length;
    const isKrPrompt = qObj.qDir === 'kr-en';

    if (els.quizProgressBadge) els.quizProgressBadge.textContent = `Question ${state.quiz.index + 1} / ${total}`;
    if (els.quizScoreBadge) els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${state.quiz.index}`;
    if (els.quizPromptLabel) {
      els.quizPromptLabel.textContent = isKrPrompt ? 'SELECT THE MATCHING MEANING' : 'SELECT THE KOREAN WORD';
    }
    if (els.quizQuestionText) {
      els.quizQuestionText.textContent = isKrPrompt ? qObj.card.kr : qObj.card.en;
    }
    if (els.quizAudioControls) {
      els.quizAudioControls.classList.toggle('hidden', !isKrPrompt);
    }
    if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.add('hidden');

    if (!els.quizOptionsGrid) return;
    els.quizOptionsGrid.innerHTML = qObj.options
      .map((opt) => {
        const label = isKrPrompt ? opt.en : opt.kr;
        return `
          <button
            type="button"
            data-option-id="${escapeHtml(opt.id)}"
            class="quiz-opt-btn p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-left text-sm sm:text-base font-bold text-slate-800 transition cursor-pointer font-kr"
          >
            ${escapeHtml(label)}
          </button>
        `;
      })
      .join('');

    els.quizOptionsGrid.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleQuizOptionClick(btn.getAttribute('data-option-id')));
    });
  }

  function handleQuizOptionClick(selectedId) {
    if (state.quiz.answered) return;
    state.quiz.answered = true;
    const qObj = state.quiz.questions[state.quiz.index];
    const isCorrect = selectedId === qObj.card.id;

    if (isCorrect) {
      state.quiz.score += 1;
      awardXp(10, 'Quiz Correct!');
    }

    if (els.quizScoreBadge) {
      els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${state.quiz.index + 1}`;
    }

    els.quizOptionsGrid.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
      const optId = btn.getAttribute('data-option-id');
      btn.disabled = true;
      if (optId === qObj.card.id) {
        btn.className =
          'quiz-opt-btn p-4 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-left text-sm sm:text-base font-bold text-emerald-900 font-kr';
      } else if (optId === selectedId) {
        btn.className =
          'quiz-opt-btn p-4 rounded-xl bg-rose-50 border-2 border-rose-500 text-left text-sm sm:text-base font-bold text-rose-900 font-kr';
      }
    });

    if (els.quizFeedbackFooter && els.quizFeedbackText) {
      els.quizFeedbackFooter.classList.remove('hidden');
      els.quizFeedbackText.textContent = isCorrect
        ? '✓ Correct!'
        : `✕ Answer: ${qObj.card.kr} — ${qObj.card.en}`;
      els.quizFeedbackText.className = `text-xs sm:text-sm font-bold ${
        isCorrect ? 'text-emerald-700' : 'text-rose-600'
      }`;
    }
  }

  function nextQuizQuestion() {
    if (state.quiz.index + 1 >= state.quiz.questions.length) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.add('hidden');
      if (els.quizSummaryContainer) els.quizSummaryContainer.classList.remove('hidden');
      if (els.quizFinalScoreText) {
        els.quizFinalScoreText.textContent = `You scored ${state.quiz.score} out of ${state.quiz.questions.length}!`;
      }
      return;
    }
    state.quiz.index += 1;
    renderQuizQuestion();
  }

  // =========================================================================
  // 12. VIEW 2.5: SPEED MATCH GAME MODE
  // =========================================================================
  function stopMatchTimer() {
    if (state.match.timerInterval) {
      clearInterval(state.match.timerInterval);
      state.match.timerInterval = null;
    }
  }

  function startMatchMode() {
    stopMatchTimer();
    const deck = getActiveDeck();
    if (!deck || deck.cards.length < 2) {
      if (els.matchColKr) els.matchColKr.innerHTML = '';
      if (els.matchColEn) els.matchColEn.innerHTML = '';
      return;
    }

    const pairs = [...deck.cards].sort(() => Math.random() - 0.5).slice(0, 6);
    state.match.pairs = pairs;
    state.match.krOrder = [...pairs].sort(() => Math.random() - 0.5);
    state.match.enOrder = [...pairs].sort(() => Math.random() - 0.5);
    state.match.selectedKrId = null;
    state.match.selectedEnId = null;
    state.match.matchedIds = [];
    state.match.startedAt = null;
    state.match.elapsedSec = 0;

    if (els.matchBoardContainer) els.matchBoardContainer.classList.remove('hidden');
    if (els.matchSummaryContainer) els.matchSummaryContainer.classList.add('hidden');
    if (els.matchTimerBadge) els.matchTimerBadge.textContent = '⏱️ 0.0s';
    if (els.matchPairsBadge) els.matchPairsBadge.textContent = `Matched: 0 / ${pairs.length}`;

    const best = state.match.bestTimes[deck.id];
    if (els.matchBestBadge) {
      if (best) {
        els.matchBestBadge.textContent = `🏆 Best: ${best.toFixed(1)}s`;
        els.matchBestBadge.classList.remove('hidden');
      } else {
        els.matchBestBadge.classList.add('hidden');
      }
    }

    renderMatchBoard();
  }

  function renderMatchBoard() {
    if (!els.matchColKr || !els.matchColEn) return;

    els.matchColKr.innerHTML = state.match.krOrder
      .map((card) => {
        const isMatched = state.match.matchedIds.includes(card.id);
        const isSelected = state.match.selectedKrId === card.id;
        return `
          <button
            type="button"
            data-match-kr="${escapeHtml(card.id)}"
            ${isMatched ? 'disabled' : ''}
            class="w-full p-3.5 rounded-xl text-sm sm:text-base font-bold font-kr border transition cursor-pointer ${
              isMatched
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 opacity-50 cursor-default'
                : isSelected
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 text-slate-900'
            }"
          >
            ${escapeHtml(card.kr)}
          </button>
        `;
      })
      .join('');

    els.matchColEn.innerHTML = state.match.enOrder
      .map((card) => {
        const isMatched = state.match.matchedIds.includes(card.id);
        const isSelected = state.match.selectedEnId === card.id;
        return `
          <button
            type="button"
            data-match-en="${escapeHtml(card.id)}"
            ${isMatched ? 'disabled' : ''}
            class="w-full p-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              isMatched
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 opacity-50 cursor-default'
                : isSelected
                ? 'bg-purple-600 border-purple-600 text-white shadow-xs'
                : 'bg-slate-50 hover:bg-purple-50 border-slate-200 text-slate-800'
            }"
          >
            ${escapeHtml(card.en)}
          </button>
        `;
      })
      .join('');

    els.matchColKr.querySelectorAll('[data-match-kr]').forEach((btn) => {
      btn.addEventListener('click', () => handleMatchTap('kr', btn.getAttribute('data-match-kr')));
    });
    els.matchColEn.querySelectorAll('[data-match-en]').forEach((btn) => {
      btn.addEventListener('click', () => handleMatchTap('en', btn.getAttribute('data-match-en')));
    });
  }

  function handleMatchTap(side, cardId) {
    if (state.match.matchedIds.includes(cardId)) return;

    if (!state.match.startedAt) {
      state.match.startedAt = performance.now();
      state.match.timerInterval = setInterval(() => {
        state.match.elapsedSec = (performance.now() - state.match.startedAt) / 1000;
        if (els.matchTimerBadge) {
          els.matchTimerBadge.textContent = `⏱️ ${state.match.elapsedSec.toFixed(1)}s`;
        }
      }, 100);
    }

    if (side === 'kr') {
      state.match.selectedKrId = state.match.selectedKrId === cardId ? null : cardId;
    } else {
      state.match.selectedEnId = state.match.selectedEnId === cardId ? null : cardId;
    }

    if (state.match.selectedKrId && state.match.selectedEnId) {
      if (state.match.selectedKrId === state.match.selectedEnId) {
        state.match.matchedIds.push(cardId);
      }
      state.match.selectedKrId = null;
      state.match.selectedEnId = null;
    }

    if (els.matchPairsBadge) {
      els.matchPairsBadge.textContent = `Matched: ${state.match.matchedIds.length} / ${state.match.pairs.length}`;
    }

    renderMatchBoard();

    if (state.match.matchedIds.length === state.match.pairs.length) {
      stopMatchTimer();
      const deck = getActiveDeck();
      const finalSec = state.match.elapsedSec;
      if (deck) {
        const prevBest = state.match.bestTimes[deck.id];
        if (!prevBest || finalSec < prevBest) {
          state.match.bestTimes[deck.id] = finalSec;
          saveState();
        }
      }
      awardXp(25, 'Speed Match Cleared!');
      if (els.matchBoardContainer) els.matchBoardContainer.classList.add('hidden');
      if (els.matchSummaryContainer) els.matchSummaryContainer.classList.remove('hidden');
      if (els.matchFinalTimeText) {
        els.matchFinalTimeText.textContent = `Completed in ${finalSec.toFixed(1)} seconds!`;
      }
    }
  }

  // =========================================================================
  // 13. VIEW 2.75: 1-MINUTE KOREAN TYPING TEST
  // =========================================================================
  function stopTypingTimer() {
    if (state.typing.timerInterval) {
      clearInterval(state.typing.timerInterval);
      state.typing.timerInterval = null;
    }
  }

  function startTypingMode() {
    stopTypingTimer();
    const deck = getActiveDeck();
    if (!deck || deck.cards.length === 0) return;

    const shuffled = [...deck.cards].sort(() => Math.random() - 0.5);
    state.typing.queue = shuffled;
    state.typing.currentWord = shuffled[0];
    state.typing.timeLeft = 60;
    state.typing.started = false;
    state.typing.finished = false;
    state.typing.wordsCompleted = 0;
    state.typing.totalCharsTyped = 0;
    state.typing.correctCharsTyped = 0;

    if (els.typingArenaContainer) els.typingArenaContainer.classList.remove('hidden');
      if (els.inputTypingBox) {
        els.inputTypingBox.value = '';
        els.inputTypingBox.disabled = false;
      }

      if (els.typingHangulKeyboard) {
        els.typingHangulKeyboard.classList.remove('hidden');
      }

      renderTypingArena();
    }

  function renderTypingArena() {
    const word = state.typing.currentWord;
    if (!word) return;

    if (els.typingTargetKr) els.typingTargetKr.textContent = word.kr;
    if (els.typingTargetEn) els.typingTargetEn.textContent = word.en;

    if (els.typingQueueStrip) {
      els.typingQueueStrip.innerHTML = state.typing.queue
        .slice(0, 8)
        .map((w, idx) => {
          return `
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold font-kr ${
              idx === 0
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }">
              ${escapeHtml(w.kr)}
            </span>
          `;
        })
        .join('');
    }
  }

  function handleTypingInputChange() {
    if (state.typing.finished || !state.typing.currentWord) return;
    const typed = els.inputTypingBox ? els.inputTypingBox.value : '';

    if (!state.typing.started && typed.length > 0) {
      state.typing.started = true;
      state.typing.timerInterval = setInterval(() => {
        state.typing.timeLeft -= 1;
        if (els.typingTimerBadge) els.typingTimerBadge.textContent = `⏱️ ${state.typing.timeLeft}s`;
        const elapsedMin = Math.max((60 - state.typing.timeLeft) / 60, 1 / 60);
        const wpm = Math.round(state.typing.wordsCompleted / elapsedMin);
        if (els.typingWpmBadge) els.typingWpmBadge.textContent = `⚡ ${wpm} WPM`;

        if (state.typing.timeLeft <= 0) {
          finishTypingTest();
        }
      }, 1000);
    }

    const target = state.typing.currentWord.kr.trim();
    if (typed.trim() === target) {
      state.typing.wordsCompleted += 1;
      state.typing.correctCharsTyped += target.length;
      state.typing.totalCharsTyped += target.length;

      const deck = getActiveDeck();
      state.typing.queue.shift();
      if (state.typing.queue.length === 0 && deck) {
        state.typing.queue = [...deck.cards].sort(() => Math.random() - 0.5);
      }
      state.typing.currentWord = state.typing.queue[0];
      if (els.inputTypingBox) els.inputTypingBox.value = '';
      renderTypingArena();
    }
  }

  function finishTypingTest() {
    stopTypingTimer();
    state.typing.finished = true;
    if (els.inputTypingBox) els.inputTypingBox.disabled = true;

    const wpm = state.typing.wordsCompleted;
    if (els.typingArenaContainer) els.typingArenaContainer.classList.add('hidden');
    if (els.typingSummaryContainer) els.typingSummaryContainer.classList.remove('hidden');
    if (els.typingResultWpm) els.typingResultWpm.textContent = `${wpm} WPM`;
    if (els.typingResultWords) els.typingResultWords.textContent = String(state.typing.wordsCompleted);
    if (els.typingResultAcc) els.typingResultAcc.textContent = '100%';

    if (wpm > 0) {
      awardXp(Math.min(40, wpm * 2), '1-Min Typing Test');
    }
  }

  // =========================================================================
  // 14. VIEW 3: MANAGE CARDS, BULK LIST ADD & EXPORT WORD LIST
  // =========================================================================
  function renderManageView() {
    const deck = getActiveDeck();
    if (!deck || !els.manageCardsList) return;

    if (deck.cards.length === 0) {
      els.manageCardsList.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">
          No items in this topic yet. Add one above or paste a full list!
        </div>
      `;
      return;
    }

    els.manageCardsList.innerHTML = deck.cards
      .map(
        (card) => `
          <div class="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-kr text-base sm:text-lg font-bold text-slate-900">${escapeHtml(card.kr)}</span>
                ${
                  card.mastered
                    ? '<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">Mastered</span>'
                    : ''
                }
              </div>
              <p class="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">${escapeHtml(card.en)}</p>
              ${card.note ? `<p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(card.note)}</p>` : ''}
            </div>
            <button
              type="button"
              data-delete-card-id="${escapeHtml(card.id)}"
              class="shrink-0 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition cursor-pointer"
            >
              Delete
            </button>
          </div>
        `
      )
      .join('');

    els.manageCardsList.querySelectorAll('[data-delete-card-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cardId = btn.getAttribute('data-delete-card-id');
        deck.cards = deck.cards.filter((c) => c.id !== cardId);
        saveState();
        renderDeckTabs();
        renderActiveDeckBanner();
        renderManageView();
        showToast('Item deleted');
      });
    });
  }

  function handleAddSingleCard(e) {
    e.preventDefault();
    const deck = getActiveDeck();
    if (!deck) return;
    const kr = (els.inputNewKr ? els.inputNewKr.value : '').trim();
    const en = (els.inputNewEn ? els.inputNewEn.value : '').trim();
    const note = (els.inputNewNote ? els.inputNewNote.value : '').trim();
    if (!kr || !en) return;

    deck.cards.push({
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kr,
      en,
      note,
      mastered: false
    });

    if (els.inputNewKr) els.inputNewKr.value = '';
    if (els.inputNewEn) els.inputNewEn.value = '';
    if (els.inputNewNote) els.inputNewNote.value = '';

    saveState();
    renderDeckTabs();
    renderActiveDeckBanner();
    renderManageView();
    showToast(`Added "${kr}"`);
  }

  function handleBulkAddCards() {
    const deck = getActiveDeck();
    if (!deck || !els.textareaBulkList) return;
    const lines = els.textareaBulkList.value.split('\n');
    const existingSet = new Set(deck.cards.map((c) => c.kr.trim()));
    let added = 0;

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      const parts = trimmed.split(/\s+-\s+|\t/);
      if (parts.length >= 2) {
        const kr = parts[0].trim();
        const en = parts[1].trim();
        const note = parts.slice(2).join(' - ').trim();
        if (kr && en && !existingSet.has(kr)) {
          existingSet.add(kr);
          deck.cards.push({
            id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            kr,
            en,
            note,
            mastered: false
          });
          added += 1;
        }
      }
    });

    els.textareaBulkList.value = '';
    if (els.bulkAddPanel) els.bulkAddPanel.classList.add('hidden');
    saveState();
    renderDeckTabs();
    renderActiveDeckBanner();
    renderManageView();
    showToast(`Added ${added} new item(s)`);
  }

  function handleExportActiveWordList() {
    const deck = getActiveDeck();
    if (!deck || !Array.isArray(deck.cards) || deck.cards.length === 0) {
      showToast('No items in this topic to export');
      return;
    }

    const lines = deck.cards.map((c) => {
      const kr = String(c.kr || '').trim();
      const en = String(c.en || '').trim();
      const note = String(c.note || '').trim();
      return note ? `${kr} - ${en} - ${note}` : `${kr} - ${en}`;
    });
    const textContent = lines.join('\n');

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(textContent).catch(() => {});
    }

    const safeTitle = String(deck.title || 'word-list')
      .trim()
      .replace(/[^a-zA-Z0-9가-힣_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'word-list';
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeTitle}-list.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast(`Exported ${deck.cards.length} items from "${deck.title}" (copied & downloaded)`);
  }

  // =========================================================================
  // 15. VIEW 4: GRAMMAR SENTENCE TEST TAB
  // =========================================================================
  function initGrammarSentenceTestView() {
    if (!els.selectGrammarPractice || !els.selectWordSourceDeck) return;
    const grammarDecks = getCategoryDecks('main-grammar');
    const wordDecks = getCategoryDecks('main-words');

    const grammarRules = [];
    grammarDecks.forEach((d) => {
      d.cards.forEach((c) => grammarRules.push({ deckTitle: d.title, card: c }));
    });

    els.selectGrammarPractice.innerHTML =
      `<option value="all">All Grammar Topics (Mixed)</option>` +
      grammarRules
        .map(
          (g) =>
            `<option value="${escapeHtml(g.card.id)}">${escapeHtml(g.card.kr)} — ${escapeHtml(g.card.en)}</option>`
        )
        .join('');

    els.selectWordSourceDeck.innerHTML =
      `<option value="all">All Word Topics (Mixed)</option>` +
      wordDecks
        .map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.emoji || '📚')} ${escapeHtml(d.title)}</option>`)
        .join('');
  }

  function generateRandomGrammarPrompt() {
    const grammarDecks = getCategoryDecks('main-grammar');
    const wordDecks = getCategoryDecks('main-words');
    const selectedGrammarId = els.selectGrammarPractice ? els.selectGrammarPractice.value : 'all';
    const selectedWordDeckId = els.selectWordSourceDeck ? els.selectWordSourceDeck.value : 'all';

    if (
      window.KoreanGrammarEngine &&
      typeof window.KoreanGrammarEngine.generateSentencePrompt === 'function'
    ) {
      const prompt = window.KoreanGrammarEngine.generateSentencePrompt({
        grammarDecks,
        wordDecks,
        selectedGrammarId,
        selectedWordDeckId
      });
      if (prompt) {
        state.sentencePractice.activePrompt = prompt;
        renderActiveSentencePrompt(prompt);
        return;
      }
    }

    const allGrammarCards = grammarDecks.flatMap((d) => d.cards);
    const chosenGrammar =
      allGrammarCards.find((c) => c.id === selectedGrammarId) ||
      allGrammarCards[Math.floor(Math.random() * Math.max(1, allGrammarCards.length))] || {
        kr: '-아/어요',
        en: 'Polite present tense',
        note: '저는 한국어를 공부해요.'
      };

    const filteredWordDecks =
      selectedWordDeckId === 'all' ? wordDecks : wordDecks.filter((d) => d.id === selectedWordDeckId);
    const allWords = filteredWordDecks.flatMap((d) => d.cards);
    const sampleWord = allWords[Math.floor(Math.random() * Math.max(1, allWords.length))] || {
      kr: '한국어',
      en: 'Korean language'
    };

    const fallbackPrompt = {
      grammarRule: chosenGrammar.kr,
      grammarMeaning: chosenGrammar.en,
      vocabItems: [sampleWord],
      english: `Practice "${chosenGrammar.kr}" (${chosenGrammar.en}) using "${sampleWord.en}" (${sampleWord.kr})`,
      hint: chosenGrammar.note || `Use ${chosenGrammar.kr}`,
      modelKorean: chosenGrammar.note ? chosenGrammar.note.split('(')[0].trim() : `${sampleWord.kr} 좋아요.`,
      breakdown: `${chosenGrammar.kr}: ${chosenGrammar.en}`
    };
    state.sentencePractice.activePrompt = fallbackPrompt;
    renderActiveSentencePrompt(fallbackPrompt);
  }

  function renderActiveSentencePrompt(prompt) {
    if (!prompt) return;
    if (els.promptGrammarBadge) els.promptGrammarBadge.textContent = `📐 ${prompt.grammarRule}`;
    if (els.grammarEnglishPrompt) els.grammarEnglishPrompt.textContent = prompt.english;
    if (els.grammarPatternHint) els.grammarPatternHint.textContent = prompt.hint || '';
    if (els.inputKoreanAnswer) els.inputKoreanAnswer.value = '';
    if (els.grammarFeedbackBox) els.grammarFeedbackBox.classList.add('hidden');
    if (els.grammarHangulKeyboard) els.grammarHangulKeyboard.classList.remove('hidden');
  }

  function checkKoreanSentenceAnswer() {
    const prompt = state.sentencePractice.activePrompt;
    if (!prompt) {
      generateRandomGrammarPrompt();
      return;
    }
    const userText = (els.inputKoreanAnswer ? els.inputKoreanAnswer.value : '').trim();
    if (!userText) {
      showToast('Write a Korean sentence first');
      return;
    }

    state.sentencePractice.checkedCount += 1;
    if (els.grammarTestScore) {
      els.grammarTestScore.textContent = `📊 ${state.sentencePractice.checkedCount} checked`;
    }

    let result = null;
    if (
      window.KoreanGrammarEngine &&
      typeof window.KoreanGrammarEngine.evaluateKoreanSentence === 'function'
    ) {
      result = window.KoreanGrammarEngine.evaluateKoreanSentence(userText, prompt);
    }

    const passed = result ? Boolean(result.passed) : userText.length >= 2;
    if (passed) {
      state.sentencePractice.correctCount += 1;
      awardXp(20, 'Sentence Checked!');
    }

    if (els.grammarFeedbackBox) {
      els.grammarFeedbackBox.classList.remove('hidden');
      els.grammarFeedbackBox.className = `rounded-xl border p-4 sm:p-5 space-y-3 ${
        passed ? 'bg-emerald-50/70 border-emerald-200' : 'bg-amber-50/70 border-amber-200'
      }`;
    }
    if (els.feedbackStatusBadge) {
      els.feedbackStatusBadge.textContent = passed ? '✓ Great Sentence!' : '💡 Compare with Model Answer';
      els.feedbackStatusBadge.className = `text-xs font-bold px-3 py-1 rounded-lg ${
        passed ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
      }`;
    }
    if (els.feedbackGrammarRule) {
      els.feedbackGrammarRule.textContent = `Rule: ${prompt.grammarRule}`;
    }
    if (els.feedbackModelKorean) {
      els.feedbackModelKorean.textContent = prompt.modelKorean || '';
    }
    if (els.feedbackModelBreakdown) {
      els.feedbackModelBreakdown.textContent = prompt.breakdown || '';
    }
  }

  // =========================================================================
  // 16. TOPIC MODAL & GITHUB JSON SYNC / EXPORT / IMPORT
  // =========================================================================
  function openTopicModal(mode) {
    state.modalMode = mode;
    const deck = getActiveDeck();
    if (els.topicModalTitle) {
      els.topicModalTitle.textContent = mode === 'rename' ? 'Rename Topic' : 'New Topic';
    }
    if (els.inputTopicEmoji) {
      els.inputTopicEmoji.value = mode === 'rename' && deck ? deck.emoji || '📚' : '📚';
    }
    if (els.inputTopicName) {
      els.inputTopicName.value = mode === 'rename' && deck ? deck.title : '';
    }
    if (els.topicModal) {
      els.topicModal.classList.remove('hidden');
    }
  }

  function closeTopicModal() {
    if (els.topicModal) {
      els.topicModal.classList.add('hidden');
    }
  }

  function saveTopicModal() {
    const emoji = (els.inputTopicEmoji ? els.inputTopicEmoji.value : '📚').trim() || '📚';
    const name = (els.inputTopicName ? els.inputTopicName.value : '').trim();
    if (!name) {
      showToast('Please enter a topic name');
      return;
    }

    if (state.modalMode === 'rename') {
      const deck = getActiveDeck();
      if (deck) {
        deck.emoji = emoji;
        deck.title = name;
      }
    } else {
      const newDeck = {
        id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category: state.mainCategory,
        title: name,
        emoji,
        cards: []
      };
      state.decks.push(newDeck);
      state.activeDeckId = newDeck.id;
    }

    saveState();
    closeTopicModal();
    renderAll();
    showToast(state.modalMode === 'rename' ? 'Topic renamed' : `Created "${name}"`);
  }

  function deleteActiveDeck() {
    const deck = getActiveDeck();
    if (!deck) return;
    const catDecks = getCategoryDecks(state.mainCategory);
    if (catDecks.length <= 1) {
      showToast('Keep at least 1 topic in this section');
      return;
    }
    state.decks = state.decks.filter((d) => d.id !== deck.id);
    const remaining = getCategoryDecks(state.mainCategory);
    state.activeDeckId = remaining[0] ? remaining[0].id : null;
    saveState();
    renderAll();
    showToast(`Deleted "${deck.title}"`);
  }

  async function syncFromGitHub(silent = false) {
    if (els.syncStatusLabel) els.syncStatusLabel.textContent = 'Syncing GitHub decks...';
    for (const url of GITHUB_RAW_URLS) {
      try {
        const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json();
        const incomingDecks = Array.isArray(data) ? data : Array.isArray(data.decks) ? data.decks : null;
        if (!incomingDecks || incomingDecks.length === 0) continue;

        const masteredMap = new Map();
        state.decks.forEach((d) => {
          (d.cards || []).forEach((c) => {
            if (c.mastered) masteredMap.set(c.kr.trim(), true);
          });
        });

        incomingDecks.forEach((d) => {
          if (isQuizWordsDeckTitleOrId(d)) {
            d.category = 'main-quiz-words';
            if (/^quiz\s*words$/i.test(String(d.title || '').trim())) {
              d.title = 'Week 1';
            }
          } else if (!d.category) {
            d.category = 'main-words';
          }
          (d.cards || []).forEach((c) => {
            if (masteredMap.has(String(c.kr || '').trim())) {
              c.mastered = true;
            }
          });
        });

        const existingExtraDecks = state.decks.filter(
          (d) => d.category === 'main-grammar' || d.category === 'main-quiz-words'
        );
        const mergedDecks = [...incomingDecks];
        existingExtraDecks.forEach((extraDeck) => {
          if (!mergedDecks.some((md) => md.id === extraDeck.id || md.title === extraDeck.title)) {
            mergedDecks.push(extraDeck);
          }
        });

        if (!mergedDecks.some((d) => d.category === 'main-grammar')) {
          const defaultGrammar = buildDefaultDecks().filter((d) => d.category === 'main-grammar');
          mergedDecks.push(...defaultGrammar);
        }

        state.decks = mergedDecks;
        ensureQuizWordsTabExists();
        saveState();
        renderAll();
        if (els.syncStatusLabel) els.syncStatusLabel.textContent = 'Synced with GitHub deck.json';
        if (!silent) showToast(`Synced ${mergedDecks.length} topics from GitHub`);
        return;
      } catch (_) {
        // Try next URL
      }
    }
    if (els.syncStatusLabel) els.syncStatusLabel.textContent = 'Local decks ready';
    if (!silent) showToast('Could not reach GitHub deck.json (using local data)');
  }

  function exportDecksJson() {
    const blob = new Blob([JSON.stringify({ decks: state.decks }, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hangul-studio-decks-${getTodayDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported decks JSON');
  }

  function handleImportJsonFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const imported = Array.isArray(parsed) ? parsed : Array.isArray(parsed.decks) ? parsed.decks : null;
        if (!imported || imported.length === 0) {
          showToast('Invalid decks JSON file');
          return;
        }
        state.decks = imported;
        ensureQuizWordsTabExists();
        saveState();
        renderAll();
        showToast(`Imported ${imported.length} topics`);
      } catch (_) {
        showToast('Could not parse JSON file');
      }
    };
    reader.readAsText(file);
  }

  // =========================================================================
  // 17. MASTER RENDER & EVENT LISTENERS
  // =========================================================================
  function renderAll() {
    applyTheme(state.theme);
    renderHeaderRankBadge();
    updateHeaderCategoryButtons();
    renderDeckTabs();
    renderActiveDeckBanner();
    renderModeViews();
  }

  function bindEventListeners() {
    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.addEventListener('click', () => {
        if (state.mainCategory === 'main-quiz-words') {
          switchMainCategory(state.lastNonQuizCategory || 'main-words');
        } else {
          const nextCat = state.mainCategory === 'main-grammar' ? 'main-words' : 'main-grammar';
          switchMainCategory(nextCat);
        }
      });
    }

    if (els.btnOpenQuizWordsPage) {
      els.btnOpenQuizWordsPage.addEventListener('click', () => {
        if (state.mainCategory !== 'main-quiz-words') {
          switchMainCategory('main-quiz-words');
        }
      });
    }

    if (els.btnDataMenu && els.dataDropdownPanel) {
      els.btnDataMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        els.dataDropdownPanel.classList.toggle('hidden');
      });
    }

    if (els.btnAllTopicsMenu && els.allTopicsDropdown) {
      els.btnAllTopicsMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        els.allTopicsDropdown.classList.toggle('hidden');
      });
    }

    document.addEventListener('click', () => {
      if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
      if (els.allTopicsDropdown) els.allTopicsDropdown.classList.add('hidden');
    });

    if (els.btnSyncGithub) els.btnSyncGithub.addEventListener('click', () => syncFromGitHub(false));
    if (els.btnExportJson) els.btnExportJson.addEventListener('click', exportDecksJson);
    if (els.inputImportJson) els.inputImportJson.addEventListener('change', handleImportJsonFile);

    if (els.btnToggleTheme) {
      els.btnToggleTheme.addEventListener('click', () => {
        applyTheme(state.theme === 'dark' ? 'light' : 'dark');
        saveState();
      });
    }

    if (els.btnOpenRanking) els.btnOpenRanking.addEventListener('click', openRankingModal);
    if (els.btnOpenRankingMobile) els.btnOpenRankingMobile.addEventListener('click', openRankingModal);
    if (els.btnCloseRankingModal) els.btnCloseRankingModal.addEventListener('click', closeRankingModal);
    if (els.btnSaveNickname) els.btnSaveNickname.addEventListener('click', handleSaveNickname);
    if (els.btnForceLiveSync) {
      els.btnForceLiveSync.addEventListener('click', () => {
        pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(true));
      });
    }

    if (els.btnSaveWelcomeUserName) {
      els.btnSaveWelcomeUserName.addEventListener('click', submitWelcomeDeviceName);
    }
    if (els.inputWelcomeUserName) {
      els.inputWelcomeUserName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitWelcomeDeviceName();
        }
      });
    }

    if (els.btnScrollTabsLeft && els.deckTabsBar) {
      els.btnScrollTabsLeft.addEventListener('click', () => {
        els.deckTabsBar.scrollBy({ left: -220, behavior: 'smooth' });
      });
    }
    if (els.btnScrollTabsRight && els.deckTabsBar) {
      els.btnScrollTabsRight.addEventListener('click', () => {
        els.deckTabsBar.scrollBy({ left: 220, behavior: 'smooth' });
      });
    }

    if (els.btnAddTopic) els.btnAddTopic.addEventListener('click', () => openTopicModal('add'));
    if (els.btnRenameDeck) els.btnRenameDeck.addEventListener('click', () => openTopicModal('rename'));
    if (els.btnDeleteDeckHeader) els.btnDeleteDeckHeader.addEventListener('click', deleteActiveDeck);
    if (els.btnDeleteDeck) els.btnDeleteDeck.addEventListener('click', deleteActiveDeck);
    if (els.btnCancelTopicModal) els.btnCancelTopicModal.addEventListener('click', closeTopicModal);
    if (els.btnSaveTopicModal) els.btnSaveTopicModal.addEventListener('click', saveTopicModal);

    if (els.btnModeStudy) els.btnModeStudy.addEventListener('click', () => setMode('study'));
    if (els.btnModeQuiz) els.btnModeQuiz.addEventListener('click', () => setMode('quiz'));
    if (els.btnModeMatch) els.btnModeMatch.addEventListener('click', () => setMode('match'));
    if (els.btnModeTyping) els.btnModeTyping.addEventListener('click', () => setMode('typing'));
    if (els.btnModeManage) els.btnModeManage.addEventListener('click', () => setMode('manage'));

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.getAttribute('data-filter') || 'all';
        state.currentIndex = 0;
        state.isFlipped = false;
        saveState();
        renderStudyView();
      });
    });

    if (els.btnShuffleCards) els.btnShuffleCards.addEventListener('click', shuffleActiveDeck);
    if (els.btnToggleDirection) {
      els.btnToggleDirection.addEventListener('click', () => {
        state.direction = state.direction === 'kr-en' ? 'en-kr' : 'kr-en';
        state.isFlipped = false;
        saveState();
        renderStudyView();
      });
    }

    if (els.flashcardInner) {
      els.flashcardInner.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        flipCard();
      });
    }

    const speakActiveCard = (rate) => {
      const deck = getActiveDeck();
      const filtered = getFilteredCards(deck);
      const card = filtered[state.currentIndex];
      if (card) speakKorean(card.kr, rate);
    };

    if (els.btnSpeakFrontSlow) els.btnSpeakFrontSlow.addEventListener('click', (e) => { e.stopPropagation(); speakActiveCard(0.5); });
    if (els.btnSpeakFrontFast) els.btnSpeakFrontFast.addEventListener('click', (e) => { e.stopPropagation(); speakActiveCard(1.0); });
    if (els.btnSpeakBackSlow) els.btnSpeakBackSlow.addEventListener('click', (e) => { e.stopPropagation(); speakActiveCard(0.5); });
    if (els.btnSpeakBackFast) els.btnSpeakBackFast.addEventListener('click', (e) => { e.stopPropagation(); speakActiveCard(1.0); });

    if (els.btnPrevCard) els.btnPrevCard.addEventListener('click', () => stepCard(-1));
    if (els.btnNextCard) els.btnNextCard.addEventListener('click', () => stepCard(1));
    if (els.btnToggleMastered) els.btnToggleMastered.addEventListener('click', toggleCurrentCardMastered);

    document.querySelectorAll('.quiz-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quiz.filter = btn.getAttribute('data-quiz-filter') || 'all';
        saveState();
        startQuizMode();
      });
    });
    if (els.selectQuizDirection) els.selectQuizDirection.addEventListener('change', startQuizMode);
    if (els.btnRestartQuiz) els.btnRestartQuiz.addEventListener('click', startQuizMode);
    if (els.btnQuizNext) els.btnQuizNext.addEventListener('click', nextQuizQuestion);
    if (els.btnQuizPlayAgain) els.btnQuizPlayAgain.addEventListener('click', startQuizMode);
    if (els.btnQuizSpeakSlow) {
      els.btnQuizSpeakSlow.addEventListener('click', () => {
        const q = state.quiz.questions[state.quiz.index];
        if (q) speakKorean(q.card.kr, 0.5);
      });
    }
    if (els.btnQuizSpeakFast) {
      els.btnQuizSpeakFast.addEventListener('click', () => {
        const q = state.quiz.questions[state.quiz.index];
        if (q) speakKorean(q.card.kr, 1.0);
      });
    }

    if (els.btnRestartMatch) els.btnRestartMatch.addEventListener('click', startMatchMode);
    if (els.btnMatchPlayAgain) els.btnMatchPlayAgain.addEventListener('click', startMatchMode);

    if (els.btnRestartTyping) els.btnRestartTyping.addEventListener('click', startTypingMode);
    if (els.btnTypingPlayAgain) els.btnTypingPlayAgain.addEventListener('click', startTypingMode);
    if (els.inputTypingBox) els.inputTypingBox.addEventListener('input', handleTypingInputChange);
    if (els.btnToggleTypingKbd && els.typingHangulKeyboard) {
      els.btnToggleTypingKbd.addEventListener('click', () => {
        els.typingHangulKeyboard.classList.toggle('hidden');
      });
    }
    if (els.btnTypingSpeakFast) {
      els.btnTypingSpeakFast.addEventListener('click', () => {
        if (state.typing.currentWord) speakKorean(state.typing.currentWord.kr, 1.0);
      });
    }

    if (els.formAddCard) els.formAddCard.addEventListener('submit', handleAddSingleCard);
    if (els.btnExportWordList) {
      els.btnExportWordList.addEventListener('click', handleExportActiveWordList);
    }
    if (els.btnToggleBulkAdd && els.bulkAddPanel) {
      els.btnToggleBulkAdd.addEventListener('click', () => els.bulkAddPanel.classList.toggle('hidden'));
    }
    if (els.btnCloseBulkAdd && els.bulkAddPanel) {
      els.btnCloseBulkAdd.addEventListener('click', () => els.bulkAddPanel.classList.add('hidden'));
    }
    if (els.btnSubmitBulkList) els.btnSubmitBulkList.addEventListener('click', handleBulkAddCards);

    if (els.btnGenerateSentence) els.btnGenerateSentence.addEventListener('click', generateRandomGrammarPrompt);
    if (els.btnNextGrammarPrompt) els.btnNextGrammarPrompt.addEventListener('click', generateRandomGrammarPrompt);
    if (els.btnCheckKoreanAnswer) els.btnCheckKoreanAnswer.addEventListener('click', checkKoreanSentenceAnswer);
    if (els.btnToggleGrammarKbd && els.grammarHangulKeyboard) {
      els.btnToggleGrammarKbd.addEventListener('click', () => {
        els.grammarHangulKeyboard.classList.toggle('hidden');
      });
    }
    if (els.btnClearKoreanInput && els.inputKoreanAnswer) {
      els.btnClearKoreanInput.addEventListener('click', () => {
        els.inputKoreanAnswer.value = '';
        els.inputKoreanAnswer.focus();
      });
    }
    if (els.btnSpeakModelSlow) {
      els.btnSpeakModelSlow.addEventListener('click', () => {
        if (state.sentencePractice.activePrompt) speakKorean(state.sentencePractice.activePrompt.modelKorean, 0.5);
      });
    }
    if (els.btnSpeakModelFast) {
      els.btnSpeakModelFast.addEventListener('click', () => {
        if (state.sentencePractice.activePrompt) speakKorean(state.sentencePractice.activePrompt.modelKorean, 1.0);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (state.mode !== 'study') return;
      if (e.code === 'Space') {
        e.preventDefault();
        flipCard();
      } else if (e.key === 'ArrowRight') {
        stepCard(1);
      } else if (e.key === 'ArrowLeft') {
        stepCard(-1);
      }
    });

    setupKoreanHangulKeyboardAndAutoIme();
  }

  // =========================================================================
  // 17.5 KOREAN DUBEOLSIK HANGUL COMPOSER & VIRTUAL KEYBOARD + AUTO-HANGUL
  // =========================================================================
  function setupKoreanHangulKeyboardAndAutoIme() {
    const CHO = [
      'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ',
      'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
    ];
    const JUNG = [
      'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ',
      'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'
    ];
    const JONG = [
      '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ',
      'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ',
      'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
    ];

    const COMPLEX_VOWELS = {
      'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ',
      'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ',
      'ㅡㅣ': 'ㅢ'
    };
    const SPLIT_VOWELS = {
      'ㅘ': ['ㅗ', 'ㅏ'], 'ㅙ': ['ㅗ', 'ㅐ'], 'ㅚ': ['ㅗ', 'ㅣ'],
      'ㅝ': ['ㅜ', 'ㅓ'], 'ㅞ': ['ㅜ', 'ㅔ'], 'ㅟ': ['ㅜ', 'ㅣ'],
      'ㅢ': ['ㅡ', 'ㅣ']
    };
    const COMPLEX_FINALS = {
      'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ',
      'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ',
      'ㅂㅅ': 'ㅄ'
    };
    const SPLIT_FINALS = {
      'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'],
      'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅅ'],
      'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'], 'ㅀ': ['ㄹ', 'ㅎ'], 'ㅄ': ['ㅂ', 'ㅅ']
    };

    const QWERTY_TO_JAMO = {
      q: 'ㅂ', Q: 'ㅃ', w: 'ㅈ', W: 'ㅉ', e: 'ㄷ', E: 'ㄸ', r: 'ㄱ', R: 'ㄲ', t: 'ㅅ', T: 'ㅆ',
      y: 'ㅛ', Y: 'ㅛ', u: 'ㅕ', U: 'ㅕ', i: 'ㅑ', I: 'ㅑ', o: 'ㅐ', O: 'ㅒ', p: 'ㅔ', P: 'ㅖ',
      a: 'ㅁ', A: 'ㅁ', s: 'ㄴ', S: 'ㄴ', d: 'ㅇ', D: 'ㅇ', f: 'ㄹ', F: 'ㄹ', g: 'ㅎ', G: 'ㅎ',
      h: 'ㅗ', H: 'ㅗ', j: 'ㅓ', J: 'ㅓ', k: 'ㅏ', K: 'ㅏ', l: 'ㅣ', L: 'ㅣ',
      z: 'ㅋ', Z: 'ㅋ', x: 'ㅌ', X: 'ㅌ', c: 'ㅊ', C: 'ㅊ', v: 'ㅍ', V: 'ㅍ',
      b: 'ㅠ', B: 'ㅠ', n: 'ㅜ', N: 'ㅜ', m: 'ㅡ', M: 'ㅡ'
    };

    function composeHangulFromJamoStream(jamos) {
      let out = '';
      let cho = -1;
      let jung = -1;
      let jong = 0;

      const flush = () => {
        if (cho >= 0 && jung >= 0) {
          out += String.fromCharCode(0xac00 + (cho * 21 + jung) * 28 + jong);
        } else if (cho >= 0) {
          out += CHO[cho];
        } else if (jung >= 0) {
          out += JUNG[jung];
        }
        cho = -1;
        jung = -1;
        jong = 0;
      };

      for (let i = 0; i < jamos.length; i++) {
        const ch = jamos[i];
        const cIdx = CHO.indexOf(ch);
        const vIdx = JUNG.indexOf(ch);

        if (cIdx === -1 && vIdx === -1) {
          flush();
          out += ch;
          continue;
        }

        if (vIdx >= 0) {
          if (cho >= 0 && jung === -1) {
            jung = vIdx;
          } else if (cho >= 0 && jung >= 0 && jong === 0) {
            const combo = COMPLEX_VOWELS[JUNG[jung] + ch];
            if (combo) {
              jung = JUNG.indexOf(combo);
            } else {
              flush();
              jung = vIdx;
            }
          } else if (cho >= 0 && jung >= 0 && jong > 0) {
            const finalChar = JONG[jong];
            const split = SPLIT_FINALS[finalChar];
            if (split) {
              jong = JONG.indexOf(split[0]);
              flush();
              cho = CHO.indexOf(split[1]);
              jung = vIdx;
            } else {
              jong = 0;
              flush();
              cho = CHO.indexOf(finalChar);
              jung = vIdx;
            }
          } else if (cho === -1 && jung >= 0) {
            const combo = COMPLEX_VOWELS[JUNG[jung] + ch];
            if (combo) {
              jung = JUNG.indexOf(combo);
            } else {
              flush();
              jung = vIdx;
            }
          } else {
            flush();
            jung = vIdx;
          }
        } else {
          if (cho === -1 && jung === -1) {
            cho = cIdx;
          } else if (cho >= 0 && jung === -1) {
            flush();
            cho = cIdx;
          } else if (cho >= 0 && jung >= 0 && jong === 0) {
            const fIdx = JONG.indexOf(ch);
            if (fIdx > 0) {
              jong = fIdx;
            } else {
              flush();
              cho = cIdx;
            }
          } else if (cho >= 0 && jung >= 0 && jong > 0) {
            const comboFinal = COMPLEX_FINALS[JONG[jong] + ch];
            if (comboFinal) {
              jong = JONG.indexOf(comboFinal);
            } else {
              flush();
              cho = cIdx;
            }
          } else {
            flush();
            cho = cIdx;
          }
        }
      }
      flush();
      return out;
    }

    function decomposeTextToJamos(text) {
      const result = [];
      for (const ch of String(text || '')) {
        const code = ch.charCodeAt(0);
        if (code >= 0xac00 && code <= 0xd7a3) {
          const offset = code - 0xac00;
          const cIdx = Math.floor(offset / 588);
          const vIdx = Math.floor((offset % 588) / 28);
          const fIdx = offset % 28;
          result.push(CHO[cIdx]);
          const vChar = JUNG[vIdx];
          if (SPLIT_VOWELS[vChar]) result.push(...SPLIT_VOWELS[vChar]);
          else result.push(vChar);
          if (fIdx > 0) {
            const fChar = JONG[fIdx];
            if (SPLIT_FINALS[fChar]) result.push(...SPLIT_FINALS[fChar]);
            else result.push(fChar);
          }
        } else {
          result.push(ch);
        }
      }
      return result;
    }

    function insertHangulChar(inputEl, jamoOrChar) {
      if (!inputEl || inputEl.disabled) return;
      const start = inputEl.selectionStart ?? inputEl.value.length;
      const end = inputEl.selectionEnd ?? inputEl.value.length;
      const before = inputEl.value.slice(0, start);
      const after = inputEl.value.slice(end);
      const stream = decomposeTextToJamos(before);
      stream.push(jamoOrChar);
      const composedBefore = composeHangulFromJamoStream(stream);
      inputEl.value = composedBefore + after;
      const newPos = composedBefore.length;
      inputEl.setSelectionRange(newPos, newPos);
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function backspaceHangulChar(inputEl) {
      if (!inputEl || inputEl.disabled) return;
      const start = inputEl.selectionStart ?? inputEl.value.length;
      const end = inputEl.selectionEnd ?? inputEl.value.length;
      if (start !== end) {
        inputEl.value = inputEl.value.slice(0, start) + inputEl.value.slice(end);
        inputEl.setSelectionRange(start, start);
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      if (start === 0) return;
      const before = inputEl.value.slice(0, start);
      const after = inputEl.value.slice(start);
      const stream = decomposeTextToJamos(before);
      stream.pop();
      const composedBefore = composeHangulFromJamoStream(stream);
      inputEl.value = composedBefore + after;
      const newPos = composedBefore.length;
      inputEl.setSelectionRange(newPos, newPos);
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function attachAutoKoreanIme(inputEl, onEnterSubmit) {
      if (!inputEl) return;
      inputEl.setAttribute('lang', 'ko');
      inputEl.style.imeMode = 'active';
      inputEl.addEventListener('keydown', (e) => {
        if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter' && typeof onEnterSubmit === 'function') {
          e.preventDefault();
          onEnterSubmit();
          return;
        }
        if (e.key === 'Backspace') {
          const pos = inputEl.selectionStart ?? 0;
          if (pos > 0 && inputEl.selectionStart === inputEl.selectionEnd) {
            const prevCode = inputEl.value.charCodeAt(pos - 1);
            if (prevCode >= 0xac00 && prevCode <= 0xd7a3) {
              e.preventDefault();
              backspaceHangulChar(inputEl);
            }
          }
          return;
        }
        if (e.key.length === 1 && QWERTY_TO_JAMO[e.key]) {
          e.preventDefault();
          insertHangulChar(inputEl, QWERTY_TO_JAMO[e.key]);
        }
      });
    }

    function renderVirtualHangulKeyboard(containerEl, targetInputEl, onEnterAction) {
      if (!containerEl || !targetInputEl) return;
      let shifted = false;

      const ROWS = [
        [
          { n: 'ㅂ', s: 'ㅃ', q: 'q' }, { n: 'ㅈ', s: 'ㅉ', q: 'w' }, { n: 'ㄷ', s: 'ㄸ', q: 'e' },
          { n: 'ㄱ', s: 'ㄲ', q: 'r' }, { n: 'ㅅ', s: 'ㅆ', q: 't' }, { n: 'ㅛ', s: 'ㅛ', q: 'y' },
          { n: 'ㅕ', s: 'ㅕ', q: 'u' }, { n: 'ㅑ', s: 'ㅑ', q: 'i' }, { n: 'ㅐ', s: 'ㅒ', q: 'o' },
          { n: 'ㅔ', s: 'ㅖ', q: 'p' }
        ],
        [
          { n: 'ㅁ', s: 'ㅁ', q: 'a' }, { n: 'ㄴ', s: 'ㄴ', q: 's' }, { n: 'ㅇ', s: 'ㅇ', q: 'd' },
          { n: 'ㄹ', s: 'ㄹ', q: 'f' }, { n: 'ㅎ', s: 'ㅎ', q: 'g' }, { n: 'ㅗ', s: 'ㅗ', q: 'h' },
          { n: 'ㅓ', s: 'ㅓ', q: 'j' }, { n: 'ㅏ', s: 'ㅏ', q: 'k' }, { n: 'ㅣ', s: 'ㅣ', q: 'l' }
        ],
        [
          { n: 'ㅋ', s: 'ㅋ', q: 'z' }, { n: 'ㅌ', s: 'ㅌ', q: 'x' }, { n: 'ㅊ', s: 'ㅊ', q: 'c' },
          { n: 'ㅍ', s: 'ㅍ', q: 'v' }, { n: 'ㅠ', s: 'ㅠ', q: 'b' }, { n: 'ㅜ', s: 'ㅜ', q: 'n' },
          { n: 'ㅡ', s: 'ㅡ', q: 'm' }
        ]
      ];

      const paint = () => {
        containerEl.innerHTML = `
          <div class="p-2.5 sm:p-3 rounded-2xl bg-slate-100 border border-slate-200 select-none space-y-1.5">
            <div class="flex items-center justify-between px-1 pb-0.5">
              <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                🇰🇷 Korean Auto-IME Active (Type on physical keyboard or tap keys)
              </span>
              <span class="text-[10px] font-semibold text-slate-400">Dubeolsik (두벌식)</span>
            </div>
            ${ROWS.map(
              (row, rIdx) => `
              <div class="flex items-center justify-center gap-1 sm:gap-1.5">
                ${
                  rIdx === 2
                    ? `<button type="button" data-kbd-act="shift" class="px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                        shifted
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                      }">⇧ 쌍자음</button>`
                    : ''
                }
                ${row
                  .map((k) => {
                    const ch = shifted ? k.s : k.n;
                    return `
                      <button
                        type="button"
                        data-kbd-char="${ch}"
                        class="font-kr flex-1 max-w-[46px] h-10 sm:h-11 rounded-xl bg-white hover:bg-indigo-50 active:bg-indigo-600 active:text-white border border-slate-200 text-sm sm:text-base font-bold text-slate-900 shadow-2xs transition cursor-pointer flex flex-col items-center justify-center leading-none"
                      >
                        <span>${ch}</span>
                        <span class="text-[9px] font-sans font-semibold text-slate-400 mt-0.5">${k.q.toUpperCase()}</span>
                      </button>
                    `;
                  })
                  .join('')}
                ${
                  rIdx === 2
                    ? `<button type="button" data-kbd-act="backspace" class="px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 text-xs font-bold text-slate-700 transition cursor-pointer">⌫</button>`
                    : ''
                }
              </div>
            `
            ).join('')}
            <div class="flex items-center justify-center gap-1.5 pt-0.5">
              <button type="button" data-kbd-char=" " class="flex-1 max-w-xs h-9 sm:h-10 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 transition cursor-pointer">
                Space (띄어쓰기)
              </button>
              <button type="button" data-kbd-char="." class="w-11 h-9 sm:h-10 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 transition cursor-pointer">
                .
              </button>
              <button type="button" data-kbd-char="?" class="w-11 h-9 sm:h-10 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 transition cursor-pointer">
                ?
              </button>
              ${
                typeof onEnterAction === 'function'
                  ? `<button type="button" data-kbd-act="enter" class="px-3.5 h-9 sm:h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">Enter ↵</button>`
                  : ''
              }
            </div>
          </div>
        `;

        containerEl.querySelectorAll('[data-kbd-char]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const ch = btn.getAttribute('data-kbd-char');
            targetInputEl.focus();
            insertHangulChar(targetInputEl, ch);
            if (shifted) {
              shifted = false;
              paint();
            }
          });
        });

        const shiftBtn = containerEl.querySelector('[data-kbd-act="shift"]');
        if (shiftBtn) {
          shiftBtn.addEventListener('click', () => {
            shifted = !shifted;
            paint();
            targetInputEl.focus();
          });
        }

        const bsBtn = containerEl.querySelector('[data-kbd-act="backspace"]');
        if (bsBtn) {
          bsBtn.addEventListener('click', () => {
            targetInputEl.focus();
            backspaceHangulChar(targetInputEl);
          });
        }

        const enterBtn = containerEl.querySelector('[data-kbd-act="enter"]');
        if (enterBtn && typeof onEnterAction === 'function') {
          enterBtn.addEventListener('click', () => {
            onEnterAction();
          });
        }
      };

      paint();
    }

    attachAutoKoreanIme(els.inputTypingBox, null);
    attachAutoKoreanIme(els.inputKoreanAnswer, checkKoreanSentenceAnswer);
    renderVirtualHangulKeyboard(els.typingHangulKeyboard, els.inputTypingBox, null);
    renderVirtualHangulKeyboard(els.grammarHangulKeyboard, els.inputKoreanAnswer, checkKoreanSentenceAnswer);
  }

  // =========================================================================
  // 18. BOOTSTRAP APPLICATION
  // =========================================================================
  async function init() {
    cacheElements();
    showLoadingOverlay('Loading Hangul Studio...', 'Restoring your current page & decks');
    try {
      loadState();
      bindEventListeners();
      renderAll();
      await syncFromGitHub(true);
    } finally {
      hideLoadingOverlay();
    }
    openWelcomeDeviceModalIfNeeded();
    startLiveScoreStream();
    pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
    setInterval(() => {
      pullLiveScoresFromCloud(false);
    }, 15000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
