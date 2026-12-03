(function () {
  'use strict';

  /* ========================================================================
     Storage, GitHub Sync & Rank Tier Constants
     ======================================================================== */
  const STORAGE_KEY = 'korean_flashcards_studio_v3';
  const LEGACY_KEYS = ['korean_flashcards_studio_v2', 'korean_flashcards_studio_v1'];
  const GITHUB_REPO_OWNER = 'hellok2l';
  const GITHUB_REPO_NAME = 'Korean-Flashcard';
  const GITHUB_BRANCH = 'main';
  const GITHUB_DECK_FILES = ['deck.json', 'decks.json'];
  const LIVE_LEADERBOARD_ROOM = 'hellok2l-korean-flashcard-live-v1';
  const JSONBLOB_SEED_PAYLOAD = {
    room: 'hellok2l-korean-flashcard-live-v1',
    created: '2026-12-03',
    users: {}
  };
  const JSONBLOB_API_BASE = 'https://jsonblob.com/api/jsonBlob';
  const JSONBLOB_SEED_ID = '019ae38f-1c4a-7e31-98a4-f62d88b1e409';
  const NTFY_TOPIC_URL = `https://ntfy.sh/${LIVE_LEADERBOARD_ROOM}`;

  const RANK_TIERS = [
    { level: 1, icon: '🌱', title: '입문자 (Beginner)', minXp: 0 },
    { level: 2, icon: '📘', title: '초급자 (Elementary)', minXp: 100 },
    { level: 3, icon: '🎓', title: '중급자 (Intermediate)', minXp: 300 },
    { level: 4, icon: '🔥', title: '고급자 (Advanced)', minXp: 700 },
    { level: 5, icon: '👑', title: '세종대왕급 (Korean Master)', minXp: 1500 }
  ];

  const DEFAULT_WORD_DECKS = [
    {
      id: 'deck-weather',
      category: 'main-words',
      emoji: '🌤️',
      title: 'Weather (날씨)',
      cards: [
        { id: 'w-1', kr: '날씨', en: 'Weather', note: 'nalssi', mastered: false },
        { id: 'w-2', kr: '맑아요', en: 'It is sunny / clear', note: 'malgayo', mastered: false },
        { id: 'w-3', kr: '흐려요', en: 'It is cloudy', note: 'heuryeoyo', mastered: false },
        { id: 'w-4', kr: '비가 와요', en: 'It is raining', note: 'biga wayo', mastered: false },
        { id: 'w-5', kr: '눈이 와요', en: 'It is snowing', note: 'nuni wayo', mastered: false },
        { id: 'w-6', kr: '바람이 불어요', en: 'It is windy', note: 'barami bureoyo', mastered: false },
        { id: 'w-7', kr: '더워요', en: 'It is hot', note: 'deowoyo', mastered: false },
        { id: 'w-8', kr: '추워요', en: 'It is cold', note: 'chuwoyo', mastered: false },
        { id: 'w-9', kr: '따뜻해요', en: 'It is warm', note: 'ttatteuthaeyo', mastered: false },
        { id: 'w-10', kr: '시원해요', en: 'It is cool / refreshing', note: 'siwonhaeyo', mastered: false },
        { id: 'w-11', kr: '봄', en: 'Spring', note: 'bom', mastered: false },
        { id: 'w-12', kr: '여름', en: 'Summer', note: 'yeoreum', mastered: false },
        { id: 'w-13', kr: '가을', en: 'Autumn / Fall', note: 'gaeul', mastered: false },
        { id: 'w-14', kr: '겨울', en: 'Winter', note: 'gyeoul', mastered: false },
        { id: 'w-15', kr: '기온이 올라가요', en: 'Temperature goes up', note: 'gioni ollagayo', mastered: false },
        { id: 'w-16', kr: '기온이 내려가요', en: 'Temperature goes down', note: 'gioni naeryeogayo', mastered: false },
        { id: 'w-17', kr: '우산', en: 'Umbrella', note: 'usan', mastered: false },
        { id: 'w-18', kr: '계절', en: 'Season', note: 'gyejeol', mastered: false },
        { id: 'w-19', kr: '오늘 날씨가 어때요?', en: 'How is the weather today?', note: 'oneul nalssiga eottaeyo?', mastered: false },
        { id: 'w-20', kr: '어떤 계절을 제일 좋아해요?', en: 'Which season do you like most?', note: 'eotteon gyejeoreul jeil joahaeyo?', mastered: false }
      ]
    },
    {
      id: 'deck-places',
      category: 'main-words',
      emoji: '📍',
      title: 'Place',
      cards: [
        { id: 'p-1', kr: '도서관', en: 'Library', note: 'doseogwan', mastered: false },
        { id: 'p-2', kr: '카페', en: 'Cafe', note: 'kape', mastered: false },
        { id: 'p-3', kr: '공원', en: 'Park', note: 'gongwon', mastered: false },
        { id: 'p-4', kr: '학교', en: 'School', note: 'hakgyo', mastered: false },
        { id: 'p-5', kr: '식당', en: 'Restaurant', note: 'sikdang', mastered: false },
        { id: 'p-6', kr: '병원', en: 'Hospital', note: 'byeongwon', mastered: false },
        { id: 'p-7', kr: '공항', en: 'Airport', note: 'gonghang', mastered: false },
        { id: 'p-8', kr: '집', en: 'House / Home', note: 'jip', mastered: false }
      ]
    },
    {
      id: 'deck-quiz-words',
      category: 'main-words',
      emoji: '📝',
      title: 'Quiz Words',
      cards: []
    }
  ];

  const DEFAULT_GRAMMAR_DECKS = [
    {
      id: 'grammar-essential-particles',
      category: 'main-grammar',
      emoji: '📐',
      title: 'Essential Particles',
      cards: [
        { id: 'g-1', kr: '은 / 는', en: 'Topic marker (as for / regarding)', note: 'Consonant + 은 / Vowel + 는', mastered: false },
        { id: 'g-2', kr: '이 / 가', en: 'Subject marker (identifies subject)', note: 'Consonant + 이 / Vowel + 가', mastered: false },
        { id: 'g-3', kr: '을 / 를', en: 'Object marker (marks direct object)', note: 'Consonant + 을 / Vowel + 를', mastered: false },
        { id: 'g-4', kr: '에', en: 'Destination / Time / Location marker', note: '학교에 가다 / 아침에', mastered: false },
        { id: 'g-5', kr: '에서', en: 'Action location marker (at / in / from)', note: '카페에서 공부하다', mastered: false }
      ]
    },
    {
      id: 'grammar-tenses',
      category: 'main-grammar',
      emoji: '⏳',
      title: 'Tenses (-아/어요, -았/었어요, -(으)ㄹ 거예요)',
      cards: [
        { id: 't-1', kr: '-아/어요', en: 'Present polite tense', note: '가요, 먹어요, 해요', mastered: false },
        { id: 't-2', kr: '-았/었어요', en: 'Past polite tense', note: '갔어요, 먹었어요, 했어요', mastered: false },
        { id: 't-3', kr: '-(으)ㄹ 거예요', en: 'Future polite tense', note: '갈 거예요, 먹을 거예요, 할 거예요', mastered: false }
      ]
    }
  ];

  /* ========================================================================
     Utility, Theme & Device Detection Helpers
     ======================================================================== */
  function shuffleArray(items) {
    const arr = Array.isArray(items) ? [...items] : [];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getTodayDateString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function detectDeviceInfo() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    const isIPad = /iPad/i.test(ua) || (/Mac/i.test(platform) && navigator.maxTouchPoints > 1);
    const isIPhone = /iPhone|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isTablet = isIPad || (isAndroid && !/Mobile/i.test(ua));

    if (isIPhone) {
      return { deviceType: 'phone', icon: '📱', label: 'iPhone', defaultName: 'iPhone User' };
    }
    if (isAndroid && !isTablet) {
      return { deviceType: 'phone', icon: '📱', label: 'Android Phone', defaultName: 'Android User' };
    }
    if (isTablet) {
      return {
        deviceType: 'tablet',
        icon: '📲',
        label: isIPad ? 'iPad' : 'Android Tablet',
        defaultName: isIPad ? 'iPad User' : 'Tablet User'
      };
    }
    if (/Mac/i.test(platform) || /Mac/i.test(ua)) {
      return { deviceType: 'desktop', icon: '💻', label: 'MacBook / Mac', defaultName: 'Mac User' };
    }
    if (/Win/i.test(platform) || /Windows/i.test(ua)) {
      return { deviceType: 'desktop', icon: '💻', label: 'Windows PC', defaultName: 'Windows User' };
    }
    return { deviceType: 'desktop', icon: '💻', label: 'Laptop / PC', defaultName: 'PC User' };
  }

  function getOrCreateDeviceId() {
    const info = detectDeviceInfo();
    // Deterministic hardware/device signature so multiple browsers or tabs on the exact same PC share 1 profile
    const sigParts = [
      info.deviceType,
      info.label,
      navigator.platform || '',
      navigator.language || '',
      `${screen.width}x${screen.height}x${screen.colorDepth || 24}`,
      String(navigator.hardwareConcurrency || 4),
      Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    ].join('|');

    let hash = 2166136261;
    for (let i = 0; i < sigParts.length; i += 1) {
      hash ^= sigParts.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const stableId = `dev-${info.deviceType}-${(hash >>> 0).toString(36)}`;

    try {
      localStorage.setItem('hangul_studio_device_id_v1', stableId);
    } catch (_) {
      // Ignore storage errors
    }
    return stableId;
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    if (els.themeToggleIcon) {
      els.themeToggleIcon.textContent = isDark ? '☀️' : '🌙';
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toastBanner || !els.toastMessage) return;
    els.toastMessage.textContent = msg;
    els.toastBanner.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastBanner.classList.add('hidden');
    }, 2800);
  }

  function getFirstGrapheme(str) {
    if (!str) return '한';
    try {
      if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const seg = new Intl.Segmenter('ko', { granularity: 'grapheme' });
        const first = seg.segment(str.trim())[Symbol.iterator]().next().value;
        if (first && first.segment) return first.segment;
      }
    } catch (_) {
      // Fallback below
    }
    return Array.from(str.trim())[0] || '한';
  }

  function titleStartsWithEmoji(title) {
    if (!title) return false;
    const first = getFirstGrapheme(title);
    return /[\p{Extended_Pictographic}\p{Emoji_Presentation}]/u.test(first);
  }

  function getRankTierForXp(totalXp) {
    let current = RANK_TIERS[0];
    for (let i = 0; i < RANK_TIERS.length; i += 1) {
      if ((totalXp || 0) >= RANK_TIERS[i].minXp) {
        current = RANK_TIERS[i];
      }
    }
    return current;
  }

  function getNextRankTier(totalXp) {
    for (let i = 0; i < RANK_TIERS.length; i += 1) {
      if ((totalXp || 0) < RANK_TIERS[i].minXp) {
        return RANK_TIERS[i];
      }
    }
    return null;
  }

  function decodeBase64Utf8(base64Str) {
    try {
      const clean = (base64Str || '').replace(/\s+/g, '');
      const binary = atob(clean);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder('utf-8').decode(bytes);
    } catch (_) {
      return '';
    }
  }

  function normalizeDeckCategory(deck) {
    if (!deck || typeof deck !== 'object') return 'main-words';
    if (deck.category === 'main-grammar' || deck.category === 'main-words') {
      return deck.category;
    }
    const blob = `${deck.id || ''} ${deck.title || ''}`.toLowerCase();
    if (/grammar|particle|tense|문법|조사|시제/.test(blob)) {
      return 'main-grammar';
    }
    return 'main-words';
  }

  /* ========================================================================
     Application State & DOM Element References
     ======================================================================== */
  const DEVICE_INFO = detectDeviceInfo();
  const DEVICE_ID = getOrCreateDeviceId();

  const state = {
    mainCategory: 'main-words',
    activeDeckId: 'deck-weather',
    mode: 'study',
    filter: 'all',
    direction: 'kr-en',
    isFlipped: false,
    studyOrder: [],
    studyPos: 0,
    theme: 'light',
    decks: [],

    userProfile: {
      deviceId: DEVICE_ID,
      deviceType: DEVICE_INFO.deviceType,
      deviceIcon: DEVICE_INFO.icon,
      deviceLabel: DEVICE_INFO.label,
      name: DEVICE_INFO.defaultName,
      dailyXp: 0,
      totalXp: 0,
      streak: 1,
      lastStudyDate: getTodayDateString(),
      dailyDate: getTodayDateString()
    },
    remoteUsers: {},
    lastLiveSyncAt: null,

    quizQuestions: [],
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    quizDirection: 'kr-en',

    matchPairs: [],
    matchLeftOrder: [],
    matchRightOrder: [],
    matchSelectedKr: null,
    matchSelectedEn: null,
    matchMatchedIds: [],
    matchStartTime: null,
    matchElapsedSec: 0,
    matchTimerInterval: null,
    matchBestTimes: {},

    typingQueue: [],
    typingIndex: 0,
    typingTimeLeft: 60,
    typingStarted: false,
    typingFinished: false,
    typingCorrectWords: 0,
    typingCorrectChars: 0,
    typingTotalKeystrokes: 0,
    typingCorrectKeystrokes: 0,
    typingBestWpm: 0,
    typingTimerInterval: null,

    selectedGrammarDeckId: 'all',
    selectedWordSourceDeckId: 'all',
    currentGrammarPrompt: null,
    grammarCheckedCount: 0,
    grammarCorrectCount: 0,

    editingDeckId: null
  };

  const els = {
    syncStatusLabel: document.getElementById('sync-status-label'),
    btnToggleMainCategory: document.getElementById('btn-toggle-main-category'),
    toggleCategoryIcon: document.getElementById('toggle-category-icon'),
    toggleCategoryText: document.getElementById('toggle-category-text'),

    dataMenuContainer: document.getElementById('data-menu-container'),
    btnDataMenu: document.getElementById('btn-data-menu'),
    dataDropdownPanel: document.getElementById('data-dropdown-panel'),
    btnSyncGithub: document.getElementById('btn-sync-github'),
    btnExportJson: document.getElementById('btn-export-json'),
    inputImportJson: document.getElementById('input-import-json'),

    btnToggleTheme: document.getElementById('btn-toggle-theme'),
    themeToggleIcon: document.getElementById('theme-toggle-icon'),

    btnOpenRanking: document.getElementById('btn-open-ranking'),
    headerRankIcon: document.getElementById('header-rank-icon'),
    headerRankXp: document.getElementById('header-rank-xp'),
    btnOpenRankingMobile: document.getElementById('btn-open-ranking-mobile'),
    headerRankIconMobile: document.getElementById('header-rank-icon-mobile'),
    headerRankXpMobile: document.getElementById('header-rank-xp-mobile'),

    toastBanner: document.getElementById('toast-banner'),
    toastMessage: document.getElementById('toast-message'),

    btnScrollTabsLeft: document.getElementById('btn-scroll-tabs-left'),
    deckTabsBar: document.getElementById('deck-tabs-bar'),
    btnScrollTabsRight: document.getElementById('btn-scroll-tabs-right'),
    allTopicsMenuContainer: document.getElementById('all-topics-menu-container'),
    btnAllTopicsMenu: document.getElementById('btn-all-topics-menu'),
    allTopicsCountLabel: document.getElementById('all-topics-count-label'),
    allTopicsDropdown: document.getElementById('all-topics-dropdown'),
    btnAddTopic: document.getElementById('btn-add-topic'),

    activeDeckBanner: document.getElementById('active-deck-banner'),
    deckEmoji: document.getElementById('deck-emoji'),
    deckTitle: document.getElementById('deck-title'),
    btnRenameDeck: document.getElementById('btn-rename-deck'),
    btnDeleteDeckHeader: document.getElementById('btn-delete-deck-header'),
    deckStats: document.getElementById('deck-stats'),
    deckProgressBar: document.getElementById('deck-progress-bar'),

    btnModeStudy: document.getElementById('btn-mode-study'),
    btnModeQuiz: document.getElementById('btn-mode-quiz'),
    btnModeMatch: document.getElementById('btn-mode-match'),
    btnModeTyping: document.getElementById('btn-mode-typing'),
    btnModeManage: document.getElementById('btn-mode-manage'),

    viewStudy: document.getElementById('view-study'),
    filterBtns: Array.from(document.querySelectorAll('.filter-btn')),
    countAll: document.getElementById('count-all'),
    countLearning: document.getElementById('count-learning'),
    countMastered: document.getElementById('count-mastered'),
    btnShuffleCards: document.getElementById('btn-shuffle-cards'),
    btnToggleDirection: document.getElementById('btn-toggle-direction'),

    flashcardStage: document.getElementById('flashcard-stage'),
    flashcardInner: document.getElementById('flashcard-inner'),
    cardFrontLang: document.getElementById('card-front-lang'),
    cardBackLang: document.getElementById('card-back-lang'),
    cardMasteredBadge: document.getElementById('card-mastered-badge'),
    btnSpeakFrontSlow: document.getElementById('btn-speak-front-slow'),
    btnSpeakFrontFast: document.getElementById('btn-speak-front-fast'),
    btnSpeakBackSlow: document.getElementById('btn-speak-back-slow'),
    btnSpeakBackFast: document.getElementById('btn-speak-back-fast'),
    cardFrontText: document.getElementById('card-front-text'),
    cardFrontSub: document.getElementById('card-front-sub'),
    cardBackText: document.getElementById('card-back-text'),
    cardBackNote: document.getElementById('card-back-note'),
    emptyStudyState: document.getElementById('empty-study-state'),
    btnPrevCard: document.getElementById('btn-prev-card'),
    cardCounter: document.getElementById('card-counter'),
    btnNextCard: document.getElementById('btn-next-card'),
    btnToggleMastered: document.getElementById('btn-toggle-mastered'),

    viewQuiz: document.getElementById('view-quiz'),
    quizProgressBadge: document.getElementById('quiz-progress-badge'),
    quizScoreBadge: document.getElementById('quiz-score-badge'),
    selectQuizDirection: document.getElementById('select-quiz-direction'),
    btnRestartQuiz: document.getElementById('btn-restart-quiz'),
    quizQuestionContainer: document.getElementById('quiz-question-container'),
    quizPromptLabel: document.getElementById('quiz-prompt-label'),
    quizQuestionText: document.getElementById('quiz-question-text'),
    btnQuizSpeakSlow: document.getElementById('btn-quiz-speak-slow'),
    btnQuizSpeakFast: document.getElementById('btn-quiz-speak-fast'),
    quizOptionsGrid: document.getElementById('quiz-options-grid'),
    quizFeedbackFooter: document.getElementById('quiz-feedback-footer'),
    quizFeedbackText: document.getElementById('quiz-feedback-text'),
    btnQuizNext: document.getElementById('btn-quiz-next'),
    quizSummaryContainer: document.getElementById('quiz-summary-container'),
    quizFinalScoreText: document.getElementById('quiz-final-score-text'),
    btnQuizPlayAgain: document.getElementById('btn-quiz-play-again'),

    viewMatch: document.getElementById('view-match'),
    matchTimerBadge: document.getElementById('match-timer-badge'),
    matchPairsBadge: document.getElementById('match-pairs-badge'),
    matchBestBadge: document.getElementById('match-best-badge'),
    btnRestartMatch: document.getElementById('btn-restart-match'),
    matchBoardContainer: document.getElementById('match-board-container'),
    matchColKr: document.getElementById('match-col-kr'),
    matchColEn: document.getElementById('match-col-en'),
    matchSummaryContainer: document.getElementById('match-summary-container'),
    matchFinalTimeText: document.getElementById('match-final-time-text'),
    btnMatchPlayAgain: document.getElementById('btn-match-play-again'),

    viewTyping: document.getElementById('view-typing'),
    typingTimerBadge: document.getElementById('typing-timer-badge'),
    typingWpmBadge: document.getElementById('typing-wpm-badge'),
    typingAccBadge: document.getElementById('typing-acc-badge'),
    typingBestBadge: document.getElementById('typing-best-badge'),
    btnRestartTyping: document.getElementById('btn-restart-typing'),
    typingArenaContainer: document.getElementById('typing-arena-container'),
    typingQueueStrip: document.getElementById('typing-queue-strip'),
    btnTypingSpeakFast: document.getElementById('btn-typing-speak-fast'),
    typingTargetKr: document.getElementById('typing-target-kr'),
    typingTargetEn: document.getElementById('typing-target-en'),
    inputTypingBox: document.getElementById('input-typing-box'),
    btnToggleTypingKbd: document.getElementById('btn-toggle-typing-kbd'),
    typingHangulKeyboard: document.getElementById('typing-hangul-keyboard'),
    typingSummaryContainer: document.getElementById('typing-summary-container'),
    typingResultWpm: document.getElementById('typing-result-wpm'),
    typingResultWords: document.getElementById('typing-result-words'),
    typingResultAcc: document.getElementById('typing-result-acc'),
    typingResultRecordMsg: document.getElementById('typing-result-record-msg'),
    btnTypingPlayAgain: document.getElementById('btn-typing-play-again'),

    viewManage: document.getElementById('view-manage'),
    formAddCard: document.getElementById('form-add-card'),
    btnToggleBulkAdd: document.getElementById('btn-toggle-bulk-add'),
    bulkAddPanel: document.getElementById('bulk-add-panel'),
    btnCloseBulkAdd: document.getElementById('btn-close-bulk-add'),
    textareaBulkList: document.getElementById('textarea-bulk-list'),
    btnSubmitBulkList: document.getElementById('btn-submit-bulk-list'),
    inputNewKr: document.getElementById('input-new-kr'),
    inputNewEn: document.getElementById('input-new-en'),
    inputNewNote: document.getElementById('input-new-note'),
    btnDeleteDeck: document.getElementById('btn-delete-deck'),
    manageCardsList: document.getElementById('manage-cards-list'),

    viewGrammarTest: document.getElementById('view-grammar-test'),
    selectGrammarPractice: document.getElementById('select-grammar-practice'),
    selectWordSourceDeck: document.getElementById('select-word-source-deck'),
    btnGenerateSentence: document.getElementById('btn-generate-sentence'),
    promptGrammarBadge: document.getElementById('prompt-grammar-badge'),
    promptVocabPills: document.getElementById('prompt-vocab-pills'),
    grammarTestScore: document.getElementById('grammar-test-score'),
    grammarEnglishPrompt: document.getElementById('grammar-english-prompt'),
    grammarPatternHint: document.getElementById('grammar-pattern-hint'),
    btnToggleGrammarKbd: document.getElementById('btn-toggle-grammar-kbd'),
    btnClearKoreanInput: document.getElementById('btn-clear-korean-input'),
    inputKoreanAnswer: document.getElementById('input-korean-answer'),
    grammarHangulKeyboard: document.getElementById('grammar-hangul-keyboard'),
    btnCheckKoreanAnswer: document.getElementById('btn-check-korean-answer'),
    btnSpeakModelSlow: document.getElementById('btn-speak-model-slow'),
    btnSpeakModelFast: document.getElementById('btn-speak-model-fast'),
    btnFinishGrammarPractice: document.getElementById('btn-finish-grammar-practice'),
    btnNextGrammarPrompt: document.getElementById('btn-next-grammar-prompt'),
    grammarFeedbackBox: document.getElementById('grammar-feedback-box'),
    feedbackStatusBadge: document.getElementById('feedback-status-badge'),
    feedbackGrammarRule: document.getElementById('feedback-grammar-rule'),
    feedbackDiagnosticsList: document.getElementById('feedback-diagnostics-list'),
    feedbackModelKorean: document.getElementById('feedback-model-korean'),
    feedbackModelBreakdown: document.getElementById('feedback-model-breakdown'),

    topicModal: document.getElementById('topic-modal'),
    topicModalTitle: document.getElementById('topic-modal-title'),
    inputTopicEmoji: document.getElementById('input-topic-emoji'),
    inputTopicName: document.getElementById('input-topic-name'),
    btnCancelTopicModal: document.getElementById('btn-cancel-topic-modal'),
    btnSaveTopicModal: document.getElementById('btn-save-topic-modal'),

    rankingModal: document.getElementById('ranking-modal'),
    rankingDateSubtitle: document.getElementById('ranking-date-subtitle'),
    btnCloseRankingModal: document.getElementById('btn-close-ranking-modal'),
    detectedDeviceIcon: document.getElementById('detected-device-icon'),
    detectedDeviceLabel: document.getElementById('detected-device-label'),
    liveSyncStatusText: document.getElementById('live-sync-status-text'),
    btnForceLiveSync: document.getElementById('btn-force-live-sync'),
    rankCardBadge: document.getElementById('rank-card-badge'),
    rankCardTier: document.getElementById('rank-card-tier'),
    rankCardXpLabel: document.getElementById('rank-card-xp-label'),
    rankCardPosition: document.getElementById('rank-card-position'),
    rankNextLabel: document.getElementById('rank-next-label'),
    rankNextXp: document.getElementById('rank-next-xp'),
    rankProgressBar: document.getElementById('rank-progress-bar'),
    inputUserNickname: document.getElementById('input-user-nickname'),
    btnSaveNickname: document.getElementById('btn-save-nickname'),
    dailyLeaderCrown: document.getElementById('daily-leader-crown'),
    rankingLeaderboardList: document.getElementById('ranking-leaderboard-list')
  };

  /* ========================================================================
     1 Device = 1 User Profile, Daily Reset & Live Cross-Device Sync
     ======================================================================== */
  function isYesterday(prevStr, todayStr) {
    if (!prevStr || !todayStr) return false;
    const p = new Date(`${prevStr}T00:00:00`);
    const t = new Date(`${todayStr}T00:00:00`);
    const diffDays = Math.round((t - p) / (1000 * 60 * 60 * 24));
    return diffDays === 1;
  }

  function ensureDailyResetForUser() {
    const today = getTodayDateString();
    const prof = state.userProfile;
    if (prof.dailyDate !== today) {
      if (prof.lastStudyDate === today || isYesterday(prof.lastStudyDate, today)) {
        prof.streak = Math.max(1, prof.streak || 1);
      } else {
        prof.streak = 1;
      }
      prof.dailyXp = 0;
      prof.dailyDate = today;
    }
  }

  function awardStudyXp(xpAmount, reasonLabel = '') {
    if (!xpAmount || xpAmount <= 0) return;
    ensureDailyResetForUser();
    const today = getTodayDateString();
    const prof = state.userProfile;
    if (prof.lastStudyDate !== today) {
      prof.streak = (prof.streak || 0) + 1;
      prof.lastStudyDate = today;
    }
    prof.dailyXp = (prof.dailyXp || 0) + xpAmount;
    prof.totalXp = (prof.totalXp || 0) + xpAmount;
    prof.dailyDate = today;

    saveState();
    renderHeaderRankBadge();
    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModal();
    }
    if (reasonLabel) {
      showToast(`+${xpAmount} XP • ${reasonLabel}`);
    }
    pushDeviceScoreLive();
  }

  function renderHeaderRankBadge() {
    ensureDailyResetForUser();
    const prof = state.userProfile;
    const tier = getRankTierForXp(prof.totalXp);
    const label = `${prof.dailyXp || 0} XP`;
    if (els.headerRankIcon) els.headerRankIcon.textContent = tier.icon;
    if (els.headerRankXp) els.headerRankXp.textContent = label;
    if (els.headerRankIconMobile) els.headerRankIconMobile.textContent = tier.icon;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = label;
  }

  function buildCurrentDevicePayload() {
    ensureDailyResetForUser();
    const prof = state.userProfile;
    return {
      deviceId: prof.deviceId,
      deviceType: prof.deviceType,
      deviceIcon: prof.deviceIcon || DEVICE_INFO.icon,
      deviceLabel: prof.deviceLabel || DEVICE_INFO.label,
      name: (prof.name || DEVICE_INFO.defaultName).trim() || DEVICE_INFO.defaultName,
      dailyXp: prof.dailyXp || 0,
      totalXp: prof.totalXp || 0,
      streak: prof.streak || 1,
      dailyDate: prof.dailyDate || getTodayDateString(),
      updatedAt: Date.now()
    };
  }

  function mergeRemoteUserMaps(baseMap, incomingMap) {
    const merged = { ...(baseMap || {}) };
    if (!incomingMap || typeof incomingMap !== 'object') return merged;

    Object.entries(incomingMap).forEach(([devId, entry]) => {
      if (!entry || typeof entry !== 'object' || !entry.deviceId) return;
      const existing = merged[devId];
      if (!existing || (entry.updatedAt || 0) >= (existing.updatedAt || 0)) {
        merged[devId] = entry;
      }
    });
    return merged;
  }

  function consolidateAllDeviceEntries(userMap) {
    const today = getTodayDateString();
    const prof = state.userProfile;

    // 1. First absorb any higher XP or custom name that belongs to THIS device's label
    Object.values(userMap || {}).forEach((u) => {
      if (!u || !u.deviceId || u.deviceId === prof.deviceId) return;
      if (u.deviceLabel === prof.deviceLabel) {
        if ((!prof.name || prof.name === DEVICE_INFO.defaultName) && u.name && u.name !== DEVICE_INFO.defaultName) {
          prof.name = u.name;
        }
        if ((u.totalXp || 0) > (prof.totalXp || 0)) {
          prof.totalXp = u.totalXp;
        }
        if (u.dailyDate === today && (u.dailyXp || 0) > (prof.dailyXp || 0)) {
          prof.dailyXp = u.dailyXp;
          prof.dailyDate = today;
        }
      }
    });

    // 2. Group ALL entries (including other devices like iPhone/Android/iPad) by canonical device+name key
    // so multiple browsers or tabs on the same phone/PC never create duplicate rows
    const allEntries = Object.values(userMap || {}).filter((u) => u && u.deviceId);
    allEntries.push(buildCurrentDevicePayload());

    const byCanonicalKey = new Map();
    allEntries.forEach((entry) => {
      const cleanName = (entry.name || entry.deviceLabel || '').trim();
      const isDefaultName =
        !cleanName ||
        /^(iPhone User|Android User|iPad User|Tablet User|Mac User|Windows User|PC User)$/i.test(cleanName);
      const groupKey = isDefaultName
        ? `type::${entry.deviceLabel || 'Device'}`
        : `device-user::${entry.deviceLabel || 'Device'}::${cleanName.toLowerCase()}`;

      const prev = byCanonicalKey.get(groupKey);
      if (!prev) {
        byCanonicalKey.set(groupKey, { ...entry });
        return;
      }

      const isCurrentSelf = entry.deviceId === prof.deviceId || prev.deviceId === prof.deviceId;
      const bestTotalXp = Math.max(prev.totalXp || 0, entry.totalXp || 0);
      const prevTodayXp = prev.dailyDate === today ? prev.dailyXp || 0 : 0;
      const entryTodayXp = entry.dailyDate === today ? entry.dailyXp || 0 : 0;
      const bestDailyXp = Math.max(prevTodayXp, entryTodayXp);
      const newer = (entry.updatedAt || 0) >= (prev.updatedAt || 0) ? entry : prev;

      byCanonicalKey.set(groupKey, {
        ...newer,
        deviceId: isCurrentSelf ? prof.deviceId : newer.deviceId,
        name: cleanName || prev.name || entry.deviceLabel,
        totalXp: bestTotalXp,
        dailyXp: bestDailyXp,
        dailyDate: bestDailyXp > 0 ? today : newer.dailyDate || today,
        streak: Math.max(prev.streak || 1, entry.streak || 1),
        updatedAt: Math.max(prev.updatedAt || 0, entry.updatedAt || 0)
      });
    });

    const unifiedMap = {};
    byCanonicalKey.forEach((val) => {
      unifiedMap[val.deviceId] = val;
    });
    return unifiedMap;
  }

  async function fetchNtfyRecentUsers() {
    try {
      const res = await fetch(`${NTFY_TOPIC_URL}/json?poll=1&since=24h`, {
        cache: 'no-store'
      });
      if (!res.ok) return {};
      const text = await res.text();
      const users = {};
      text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line) => {
          try {
            const evt = JSON.parse(line);
            if (evt && evt.event === 'message' && typeof evt.message === 'string') {
              const parsed = JSON.parse(evt.message);
              if (parsed && parsed.deviceId) {
                const prev = users[parsed.deviceId];
                if (!prev || (parsed.updatedAt || 0) >= (prev.updatedAt || 0)) {
                  users[parsed.deviceId] = parsed;
                }
              }
            }
          } catch (_) {
            // Skip malformed lines
          }
        });
      return users;
    } catch (_) {
      return {};
    }
  }

  async function publishNtfyUserPayload(payload) {
    try {
      const res = await fetch(NTFY_TOPIC_URL, {
        method: 'POST',
        headers: {
          Title: 'HangulStudioScore',
          'Content-Type': 'text/plain; charset=utf-8'
        },
        body: JSON.stringify(payload)
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function pushDeviceScoreLive() {
    const payload = buildCurrentDevicePayload();
    state.remoteUsers = mergeRemoteUserMaps(state.remoteUsers, { [payload.deviceId]: payload });

    let syncedOk = false;

    // 1. Try JSONBlob shared room document
    try {
      const blobUrl = `${JSONBLOB_API_BASE}/${JSONBLOB_SEED_ID}`;
      let remoteUsers = {};
      const getRes = await fetch(blobUrl, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });

      if (getRes.ok) {
        const doc = await getRes.json();
        remoteUsers = doc && typeof doc.users === 'object' ? doc.users : {};
      }
      const combinedUsers = consolidateAllDeviceEntries(
        mergeRemoteUserMaps(
          mergeRemoteUserMaps(state.remoteUsers, remoteUsers),
          { [payload.deviceId]: payload }
        )
      );
      state.remoteUsers = combinedUsers;

      const putRes = await fetch(blobUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          ...JSONBLOB_SEED_PAYLOAD,
          updatedAt: Date.now(),
          users: combinedUsers
        })
      });

      if (putRes.ok) {
        syncedOk = true;
      }
    } catch (_) {
      // Fall back to ntfy live stream
    }

    // 2. Also broadcast via ntfy.sh CORS-enabled live room for instant cross-device discovery
    const ntfyOk = await publishNtfyUserPayload(payload);
    if (ntfyOk) syncedOk = true;

    if (syncedOk) {
      state.lastLiveSyncAt = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      saveState();
      updateLiveSyncIndicator(`Live synced at ${state.lastLiveSyncAt}`);
    } else {
      saveState();
      updateLiveSyncIndicator('Local device XP saved • Retry Sync Now when online');
    }
  }

  async function pullLiveScoresFromCloud(showFeedback = false) {
    let fetchedAny = false;
    let combined = { ...(state.remoteUsers || {}) };

    // 1. Pull from JSONBlob shared room
    try {
      const res = await fetch(`${JSONBLOB_API_BASE}/${JSONBLOB_SEED_ID}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (res.ok) {
        const doc = await res.json();
        if (doc && doc.users && typeof doc.users === 'object') {
          combined = mergeRemoteUserMaps(combined, doc.users);
          fetchedAny = true;
        }
      }
    } catch (_) {
      // Continue to ntfy fallback
    }

    // 2. Pull recent 24h updates from ntfy.sh live stream
    const ntfyUsers = await fetchNtfyRecentUsers();
    if (Object.keys(ntfyUsers).length > 0) {
      combined = mergeRemoteUserMaps(combined, ntfyUsers);
      fetchedAny = true;
    }

    // Always ensure current device is present and deduplicated globally across all devices
    const selfPayload = buildCurrentDevicePayload();
    combined = consolidateAllDeviceEntries(
      mergeRemoteUserMaps(combined, { [selfPayload.deviceId]: selfPayload })
    );
    state.remoteUsers = combined;
    saveState();
    renderHeaderRankBadge();

    if (fetchedAny) {
      state.lastLiveSyncAt = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      updateLiveSyncIndicator(`Live synced at ${state.lastLiveSyncAt}`);
      if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
        renderRankingModal();
      }
      if (showFeedback) {
        showToast('Synced live scores across devices');
      }
    } else {
      updateLiveSyncIndicator('Ready • Showing this device & cached scores');
      if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
        renderRankingModal();
      }
      if (showFeedback) {
        showToast('Device score saved locally — ready for other devices');
      }
    }
  }

  function updateLiveSyncIndicator(msg) {
    if (els.liveSyncStatusText) {
      els.liveSyncStatusText.textContent = msg;
    }
  }

  function openRankingModal() {
    ensureDailyResetForUser();
    renderRankingModal();
    els.rankingModal?.classList.remove('hidden');
    pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
  }

  function closeRankingModal() {
    els.rankingModal?.classList.add('hidden');
  }

  function renderRankingModal() {
    ensureDailyResetForUser();
    const today = getTodayDateString();
    const me = state.userProfile;

    if (els.rankingDateSubtitle) {
      els.rankingDateSubtitle.textContent = `1 Device = 1 User • ${today} • Real-time sync`;
    }
    if (els.detectedDeviceIcon) {
      els.detectedDeviceIcon.textContent = me.deviceIcon || DEVICE_INFO.icon;
    }
    if (els.detectedDeviceLabel) {
      els.detectedDeviceLabel.textContent = `Detected Device: ${me.deviceLabel || DEVICE_INFO.label}`;
    }
    if (els.inputUserNickname && document.activeElement !== els.inputUserNickname) {
      els.inputUserNickname.value = me.name || '';
    }

    const mergedMap = { ...(state.remoteUsers || {}) };
    mergedMap[me.deviceId] = {
      deviceId: me.deviceId,
      deviceType: me.deviceType,
      deviceIcon: me.deviceIcon || DEVICE_INFO.icon,
      deviceLabel: me.deviceLabel || DEVICE_INFO.label,
      name: me.name || DEVICE_INFO.defaultName,
      dailyXp: me.dailyXp || 0,
    const mergedMap = consolidateAllDeviceEntries({
      ...(state.remoteUsers || {}),
      [me.deviceId]: buildCurrentDevicePayload()
    });

    const boardEntries = Object.values(mergedMap)
      .filter((u) => u && u.deviceId)
      .map((u) => {
        const isCurrentToday = u.dailyDate === today;
        return {
          ...u,
          effectiveDailyXp: isCurrentToday ? u.dailyXp || 0 : 0,
          isSelf: u.deviceId === me.deviceId
        };
      })
      .sort((a, b) => b.effectiveDailyXp - a.effectiveDailyXp || (b.totalXp || 0) - (a.totalXp || 0));

    const myIdx = boardEntries.findIndex((u) => u.isSelf);
    const myRankPos = myIdx >= 0 ? `#${myIdx + 1} Today` : '#1 Today';
    const tier = getRankTierForXp(me.totalXp || 0);
    const nextTier = getNextRankTier(me.totalXp || 0);

    if (els.rankCardBadge) els.rankCardBadge.textContent = tier.icon;
    if (els.rankCardTier) els.rankCardTier.textContent = `Lv.${tier.level} ${tier.title}`;
    if (els.rankCardXpLabel) {
      els.rankCardXpLabel.textContent = `Today: ${me.dailyXp || 0} XP • Total: ${me.totalXp || 0} XP`;
    }
    if (els.rankCardPosition) els.rankCardPosition.textContent = myRankPos;

    if (nextTier) {
      const span = Math.max(1, nextTier.minXp - tier.minXp);
      const progress = Math.min(100, Math.max(0, Math.round((((me.totalXp || 0) - tier.minXp) / span) * 100)));
      if (els.rankNextLabel) els.rankNextLabel.textContent = `Next rank: ${nextTier.title}`;
      if (els.rankNextXp) els.rankNextXp.textContent = `${me.totalXp || 0} / ${nextTier.minXp} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = `${progress}%`;
    } else {
      if (els.rankNextLabel) els.rankNextLabel.textContent = 'Max rank reached!';
      if (els.rankNextXp) els.rankNextXp.textContent = `${me.totalXp || 0} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = '100%';
    }

    const leader = boardEntries[0];
    if (els.dailyLeaderCrown) {
      els.dailyLeaderCrown.textContent =
        leader && leader.effectiveDailyXp > 0
          ? `👑 Leader: ${leader.name} (${leader.effectiveDailyXp} XP)`
          : '';
    }

    if (!els.rankingLeaderboardList) return;
    els.rankingLeaderboardList.innerHTML = '';

    boardEntries.forEach((entry, idx) => {
      const entryTier = getRankTierForXp(entry.totalXp || 0);
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      const row = document.createElement('div');
      row.className = entry.isSelf
        ? 'flex items-center justify-between gap-3 p-3 rounded-xl bg-indigo-50/80 border border-indigo-200'
        : 'flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80';

      row.innerHTML = `
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-sm font-extrabold w-7 text-center shrink-0">${medal}</span>
          <span class="text-lg shrink-0">${entryTier.icon}</span>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs sm:text-sm font-bold text-slate-900 truncate">${escapeHtml(entry.name || entry.deviceLabel)}</span>
              <span class="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 text-[10px] font-semibold">
                ${entry.deviceIcon || '💻'} ${escapeHtml(entry.deviceLabel || 'Device')}
              </span>
              ${entry.isSelf ? '<span class="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold">THIS DEVICE</span>' : ''}
            </div>
            <p class="text-[11px] text-slate-500 truncate">
              ${entryTier.title} • All-time ${entry.totalXp || 0} XP • 🔥 ${entry.streak || 1}d
            </p>
          </div>
        </div>
        <div class="text-right shrink-0">
          <p class="text-sm font-extrabold text-indigo-700">${entry.effectiveDailyXp} XP</p>
          <p class="text-[10px] font-semibold text-slate-400">TODAY</p>
        </div>
      `;
      els.rankingLeaderboardList.appendChild(row);
    });
  }

  /* ========================================================================
     State Persistence & Deck Helpers
     ======================================================================== */
  function buildInitialDecks() {
    return [
      ...DEFAULT_WORD_DECKS.map((d) => ({
        ...d,
        category: 'main-words',
        cards: d.cards.map((c) => ({ ...c }))
      })),
      ...DEFAULT_GRAMMAR_DECKS.map((d) => ({
        ...d,
        category: 'main-grammar',
        cards: d.cards.map((c) => ({ ...c }))
      }))
    ];
  }

  function ensureQuizWordsTabExists() {
    const exists = state.decks.some(
      (d) => d.id === 'deck-quiz-words' || (d.title || '').trim().toLowerCase() === 'quiz words'
    );
    if (!exists) {
      state.decks.push({
        id: 'deck-quiz-words',
        category: 'main-words',
        emoji: '📝',
        title: 'Quiz Words',
        cards: []
      });
    }
  }

  function loadState() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const k of LEGACY_KEYS) {
          const old = localStorage.getItem(k);
          if (old) {
            raw = old;
            break;
          }
        }
      }
    } catch (_) {
      raw = null;
    }

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state.mainCategory = parsed.mainCategory === 'main-grammar' ? 'main-grammar' : 'main-words';
          state.activeDeckId = parsed.activeDeckId || 'deck-weather';
          state.mode = parsed.mode || 'study';
          state.filter = parsed.filter || 'all';
          state.direction = parsed.direction === 'en-kr' ? 'en-kr' : 'kr-en';
          state.theme = parsed.theme === 'dark' ? 'dark' : 'light';
          state.matchBestTimes = parsed.matchBestTimes && typeof parsed.matchBestTimes === 'object' ? parsed.matchBestTimes : {};
          state.typingBestWpm = Number(parsed.typingBestWpm) || 0;
          state.remoteUsers = parsed.remoteUsers && typeof parsed.remoteUsers === 'object' ? parsed.remoteUsers : {};

          if (parsed.userProfile && typeof parsed.userProfile === 'object') {
            state.userProfile = {
              ...state.userProfile,
              ...parsed.userProfile,
              deviceId: DEVICE_ID,
              deviceType: DEVICE_INFO.deviceType,
              deviceIcon: DEVICE_INFO.icon,
              deviceLabel: DEVICE_INFO.label
            };
          } else if (parsed.profiles && parsed.profiles.me) {
            state.userProfile = {
              ...state.userProfile,
              name: parsed.profiles.me.name || DEVICE_INFO.defaultName,
              dailyXp: parsed.profiles.me.dailyXp || 0,
              totalXp: parsed.profiles.me.totalXp || 0,
              streak: parsed.profiles.me.streak || 1,
              lastStudyDate: parsed.profiles.me.lastStudyDate || getTodayDateString(),
              dailyDate: parsed.profiles.me.dailyDate || getTodayDateString()
            };
          }

          if (Array.isArray(parsed.decks) && parsed.decks.length > 0) {
            state.decks = parsed.decks.map((d) => ({
              ...d,
              category: normalizeDeckCategory(d),
              cards: Array.isArray(d.cards) ? d.cards.map((c) => ({ ...c })) : []
            }));
          } else {
            state.decks = buildInitialDecks();
          }
          ensureQuizWordsTabExists();
          ensureDailyResetForUser();
          return;
        }
      } catch (_) {
        // Fall through to defaults
      }
    }

    state.decks = buildInitialDecks();
    ensureQuizWordsTabExists();
    ensureDailyResetForUser();
  }

  function saveState() {
    try {
      const toSave = {
        mainCategory: state.mainCategory,
        activeDeckId: state.activeDeckId,
        mode: state.mode,
        filter: state.filter,
        direction: state.direction,
        theme: state.theme,
        decks: state.decks,
        userProfile: state.userProfile,
        remoteUsers: state.remoteUsers,
        matchBestTimes: state.matchBestTimes,
        typingBestWpm: state.typingBestWpm
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (_) {
      // Ignore quota errors
    }
  }

  function getDecksInActiveCategory() {
    return state.decks.filter((d) => d.category === state.mainCategory);
  }

  function ensureActiveDeckExists() {
    const catDecks = getDecksInActiveCategory();
    if (!catDecks.some((d) => d.id === state.activeDeckId)) {
      state.activeDeckId = catDecks[0] ? catDecks[0].id : (state.decks[0] ? state.decks[0].id : null);
    }
  }

  function getActiveDeck() {
    return state.decks.find((d) => d.id === state.activeDeckId) || getDecksInActiveCategory()[0] || null;
  }

  function getFilteredCards(deck) {
    if (!deck || !Array.isArray(deck.cards)) return [];
    if (state.filter === 'learning') return deck.cards.filter((c) => !c.mastered);
    if (state.filter === 'mastered') return deck.cards.filter((c) => Boolean(c.mastered));
    return deck.cards;
  }

  function rebuildStudyOrder(shouldShuffle = false) {
    const deck = getActiveDeck();
    const list = getFilteredCards(deck);
    const ids = list.map((c) => c.id);
    state.studyOrder = shouldShuffle ? shuffleArray(ids) : ids;
    state.studyPos = 0;
    state.isFlipped = false;
  }

  function getCurrentStudyCard() {
    const deck = getActiveDeck();
    if (!deck) return null;
    const filtered = getFilteredCards(deck);
    if (filtered.length === 0) return null;
    const targetId = state.studyOrder[state.studyPos];
    return filtered.find((c) => c.id === targetId) || filtered[0];
  }

  /* ========================================================================
     Speech Synthesis (🐢 Slow & 🐇 Normal)
     ======================================================================== */
  function speakKorean(text, rate = 0.95) {
    const clean = (text || '').trim();
    if (!clean) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Speech synthesis is not supported on this browser');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'ko-KR';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const koVoice = voices.find((v) => /ko/i.test(v.lang));
      if (koVoice) utter.voice = koVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      showToast('Unable to play Korean audio');
    }
  }

  /* ========================================================================
     GitHub Sync, Export & Import (Supports deck.json & decks.json)
     ======================================================================== */
  function mergeDecksFromRemote(remoteDecks) {
    if (!Array.isArray(remoteDecks) || remoteDecks.length === 0) return state.decks;

    const localById = new Map(state.decks.map((d) => [d.id, d]));
    const localByTitle = new Map(state.decks.map((d) => [`${d.category || 'main-words'}::${(d.title || '').trim().toLowerCase()}`, d]));
    const seenIds = new Set();
    const merged = [];

    remoteDecks.forEach((rawDeck) => {
      if (!rawDeck || typeof rawDeck !== 'object') return;
      const category = normalizeDeckCategory(rawDeck);
      const titleKey = `${category}::${(rawDeck.title || '').trim().toLowerCase()}`;
      const matchedLocal = localById.get(rawDeck.id) || localByTitle.get(titleKey);

      const localCardsById = new Map((matchedLocal?.cards || []).map((c) => [c.id, c]));
      const localCardsByKr = new Map((matchedLocal?.cards || []).map((c) => [(c.kr || '').trim(), c]));

      const remoteCards = Array.isArray(rawDeck.cards) ? rawDeck.cards : [];
      const seenCardIds = new Set();
      const mergedCards = [];

      remoteCards.forEach((rc, idx) => {
        if (!rc || (!rc.kr && !rc.en)) return;
        const cardId = rc.id || `${rawDeck.id || 'deck'}-c-${idx}`;
        const prevCard = localCardsById.get(cardId) || localCardsByKr.get((rc.kr || '').trim());
        seenCardIds.add(cardId);
        mergedCards.push({
          id: cardId,
          kr: (rc.kr || '').trim(),
          en: (rc.en || '').trim(),
          note: (rc.note || '').trim(),
          mastered: prevCard ? Boolean(prevCard.mastered) : Boolean(rc.mastered)
        });
      });

      (matchedLocal?.cards || []).forEach((lc) => {
        if (!seenCardIds.has(lc.id) && !(lc.kr && remoteCards.some((rc) => (rc.kr || '').trim() === (lc.kr || '').trim()))) {
          mergedCards.push({ ...lc });
        }
      });

      const finalId = matchedLocal?.id || rawDeck.id || `deck-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      seenIds.add(finalId);
      merged.push({
        id: finalId,
        category,
        emoji: rawDeck.emoji || matchedLocal?.emoji || '📚',
        title: (rawDeck.title || matchedLocal?.title || 'Untitled Topic').trim(),
        cards: mergedCards
      });
    });

    state.decks.forEach((ld) => {
      if (!seenIds.has(ld.id)) {
        merged.push({
          ...ld,
          category: normalizeDeckCategory(ld),
          cards: Array.isArray(ld.cards) ? ld.cards.map((c) => ({ ...c })) : []
        });
      }
    });

    return merged;
  }

  async function fetchRemoteDecksPayload() {
    for (const fileName of GITHUB_DECK_FILES) {
      const apiUrl = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${fileName}?ref=${GITHUB_BRANCH}`;
      try {
        const res = await fetch(apiUrl, {
          headers: { Accept: 'application/vnd.github.v3+json' },
          cache: 'no-store'
        });
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.content === 'string') {
            const decodedText = decodeBase64Utf8(data.content);
            const parsed = JSON.parse(decodedText);
            const decksArr = Array.isArray(parsed) ? parsed : parsed?.decks;
            if (Array.isArray(decksArr) && decksArr.length > 0) {
              return { decks: decksArr, sourceFile: fileName };
            }
          }
        }
      } catch (_) {
        // Try next source
      }
    }

    for (const fileName of GITHUB_DECK_FILES) {
      const urls = [
        `./${fileName}?t=${Date.now()}`,
        `https://raw.githubusercontent.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/${GITHUB_BRANCH}/${fileName}?t=${Date.now()}`
      ];
      for (const u of urls) {
        try {
          const res = await fetch(u, { cache: 'no-store' });
          if (res.ok) {
            const parsed = await res.json();
            const decksArr = Array.isArray(parsed) ? parsed : parsed?.decks;
            if (Array.isArray(decksArr) && decksArr.length > 0) {
              return { decks: decksArr, sourceFile: fileName };
            }
          }
        } catch (_) {
          // Continue fallback loop
        }
      }
    }

    return null;
  }

  async function syncFromGitHub(showFeedback = false) {
    if (els.syncStatusLabel) {
      els.syncStatusLabel.textContent = 'Syncing with GitHub...';
    }
    const result = await fetchRemoteDecksPayload();
    if (result && Array.isArray(result.decks)) {
      state.decks = mergeDecksFromRemote(result.decks);
      ensureQuizWordsTabExists();
      ensureActiveDeckExists();
      rebuildStudyOrder(false);
      saveState();
      if (state.mode === 'typing') {
        state.typingQueue = [];
      }
      renderAll();
      if (els.syncStatusLabel) {
        els.syncStatusLabel.textContent = `Synced with ${result.sourceFile} (${state.decks.length} topics)`;
      }
      if (showFeedback) {
        showToast(`Synced ${state.decks.length} topics from ${result.sourceFile}`);
      }
    } else {
      if (els.syncStatusLabel) {
        els.syncStatusLabel.textContent = `Local data active (${state.decks.length} topics)`;
      }
      if (showFeedback) {
        showToast('Using local data — could not reach GitHub file');
      }
    }
  }

  function exportDecksJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      decks: state.decks
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deck.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported deck.json');
  }

  function importDecksFromFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String(e.target?.result || ''));
        const decksArr = Array.isArray(parsed) ? parsed : parsed?.decks;
        if (!Array.isArray(decksArr) || decksArr.length === 0) {
          showToast('Invalid JSON format: no decks array found');
          return;
        }
        state.decks = mergeDecksFromRemote(decksArr);
        ensureQuizWordsTabExists();
        ensureActiveDeckExists();
        rebuildStudyOrder(false);
        saveState();
        renderAll();
        showToast(`Imported ${state.decks.length} topics`);
      } catch (_) {
        showToast('Could not parse JSON file');
      }
    };
    reader.readAsText(file);
  }

  /* ========================================================================
     Topic Tabs, All Topics Dropdown & Topic CRUD
     ======================================================================== */
  function selectTopicById(deckId) {
    state.activeDeckId = deckId;
    if (state.mode === 'grammar-test') {
      state.mode = 'study';
    }
    rebuildStudyOrder(false);
    saveState();
    if (state.mode === 'quiz') startDeckQuiz();
    else if (state.mode === 'match') startSpeedMatch();
    else if (state.mode === 'typing') startTypingTest();
    renderAll();
  }

  function renderTopicNavigation() {
    const catDecks = getDecksInActiveCategory();
    if (els.allTopicsCountLabel) {
      els.allTopicsCountLabel.textContent = `All (${catDecks.length})`;
    }

    if (els.deckTabsBar) {
      els.deckTabsBar.innerHTML = '';
      catDecks.forEach((deck) => {
        const isActive = deck.id === state.activeDeckId && state.mode !== 'grammar-test';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.deckId = deck.id;
        btn.className = isActive
          ? 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-2xs transition cursor-pointer whitespace-nowrap'
          : 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer whitespace-nowrap';

        const iconText = deck.emoji || getFirstGrapheme(deck.title);
        const count = Array.isArray(deck.cards) ? deck.cards.length : 0;
        btn.innerHTML = `
          <span>${escapeHtml(iconText)}</span>
          <span class="font-kr">${escapeHtml(deck.title)}</span>
          <span class="${isActive ? 'text-indigo-200' : 'text-slate-400'} text-[11px] font-semibold">(${count})</span>
        `;
        btn.addEventListener('click', () => {
          selectTopicById(deck.id);
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        });
        els.deckTabsBar.appendChild(btn);
      });
    }

    if (els.allTopicsDropdown) {
      els.allTopicsDropdown.innerHTML = '';
      catDecks.forEach((deck) => {
        const item = document.createElement('button');
        item.type = 'button';
        const isActive = deck.id === state.activeDeckId;
        item.className = isActive
          ? 'w-full px-3.5 py-2 text-left text-xs font-bold bg-indigo-50 text-indigo-700 flex items-center justify-between gap-2 cursor-pointer'
          : 'w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer';
        item.innerHTML = `
          <span class="flex items-center gap-2 truncate">
            <span>${escapeHtml(deck.emoji || getFirstGrapheme(deck.title))}</span>
            <span class="font-kr truncate">${escapeHtml(deck.title)}</span>
          </span>
          <span class="text-[11px] text-slate-400 shrink-0">${(deck.cards || []).length}</span>
        `;
        item.addEventListener('click', () => {
          selectTopicById(deck.id);
          els.allTopicsDropdown?.classList.add('hidden');
        });
        els.allTopicsDropdown.appendChild(item);
      });
    }
  }

  function openTopicModal(editDeck = null) {
    if (editDeck) {
      state.editingDeckId = editDeck.id;
      if (els.topicModalTitle) els.topicModalTitle.textContent = 'Rename Topic';
      if (els.inputTopicEmoji) els.inputTopicEmoji.value = editDeck.emoji || '📚';
      if (els.inputTopicName) els.inputTopicName.value = editDeck.title || '';
    } else {
      state.editingDeckId = null;
      if (els.topicModalTitle) els.topicModalTitle.textContent = 'New Topic';
      if (els.inputTopicEmoji) els.inputTopicEmoji.value = state.mainCategory === 'main-grammar' ? '📐' : '📚';
      if (els.inputTopicName) els.inputTopicName.value = '';
    }
    els.topicModal?.classList.remove('hidden');
    els.inputTopicName?.focus();
  }

  function closeTopicModal() {
    state.editingDeckId = null;
    els.topicModal?.classList.add('hidden');
  }

  function saveTopicModal() {
    const rawName = (els.inputTopicName?.value || '').trim();
    if (!rawName) {
      showToast('Please enter a topic name');
      return;
    }
    const emoji = (els.inputTopicEmoji?.value || '').trim() || (titleStartsWithEmoji(rawName) ? '' : '📚');

    if (state.editingDeckId) {
      const target = state.decks.find((d) => d.id === state.editingDeckId);
      if (target) {
        target.title = rawName;
        target.emoji = emoji;
      }
      showToast('Topic updated');
    } else {
      const newDeck = {
        id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category: state.mainCategory,
        emoji,
        title: rawName,
        cards: []
      };
      state.decks.push(newDeck);
      state.activeDeckId = newDeck.id;
      state.mode = 'manage';
      showToast(`Created "${rawName}"`);
    }

    closeTopicModal();
    saveState();
    renderAll();
  }

  function deleteActiveTopic() {
    const deck = getActiveDeck();
    if (!deck) return;
    const catDecks = getDecksInActiveCategory();
    if (catDecks.length <= 1) {
      showToast('Cannot delete the last topic in this section');
      return;
    }
    state.decks = state.decks.filter((d) => d.id !== deck.id);
    ensureActiveDeckExists();
    rebuildStudyOrder(false);
    saveState();
    renderAll();
    showToast(`Deleted "${deck.title}"`);
  }

  /* ========================================================================
     Flashcard Study View
     ======================================================================== */
  function renderDeckHeader() {
    const deck = getActiveDeck();
    const isGrammar = state.mainCategory === 'main-grammar';
    const wordCount = state.decks.filter((d) => d.category === 'main-words').length;
    const grammarCount = state.decks.filter((d) => d.category === 'main-grammar').length;

    if (els.toggleCategoryIcon) {
      els.toggleCategoryIcon.textContent = isGrammar ? '📚' : '📐';
    }
    if (els.toggleCategoryText) {
      els.toggleCategoryText.textContent = isGrammar
        ? `Switch to Words (${wordCount})`
        : `Switch to Grammar (${grammarCount})`;
    }

    if (!deck) return;
    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    const masteredCount = cards.filter((c) => c.mastered).length;
    const pct = cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

    if (els.deckEmoji) els.deckEmoji.textContent = deck.emoji || getFirstGrapheme(deck.title);
    if (els.deckTitle) els.deckTitle.textContent = deck.title;
    if (els.deckStats) els.deckStats.textContent = `${cards.length} items • ${masteredCount} mastered (${pct}%)`;
    if (els.deckProgressBar) els.deckProgressBar.style.width = `${pct}%`;
  }

  function renderStudyView() {
    const deck = getActiveDeck();
    const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    const learningCount = cards.filter((c) => !c.mastered).length;
    const masteredCount = cards.filter((c) => c.mastered).length;

    if (els.countAll) els.countAll.textContent = String(cards.length);
    if (els.countLearning) els.countLearning.textContent = String(learningCount);
    if (els.countMastered) els.countMastered.textContent = String(masteredCount);

    els.filterBtns.forEach((btn) => {
      const isSelected = btn.dataset.filter === state.filter;
      btn.className = isSelected
        ? 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
    });

    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent =
        state.direction === 'kr-en' ? '⇄ Korean → English' : '⇄ English → Korean';
    }

    const filtered = getFilteredCards(deck);
    if (filtered.length === 0) {
      els.flashcardStage?.classList.add('hidden');
      els.emptyStudyState?.classList.remove('hidden');
      if (els.cardCounter) els.cardCounter.textContent = '0 / 0';
      if (els.btnToggleMastered) {
        els.btnToggleMastered.textContent = '✓ Mark Mastered';
        els.btnToggleMastered.disabled = true;
      }
      return;
    }

    els.flashcardStage?.classList.remove('hidden');
    els.emptyStudyState?.classList.add('hidden');
    if (els.btnToggleMastered) els.btnToggleMastered.disabled = false;

    if (state.studyPos < 0) state.studyPos = 0;
    if (state.studyPos >= filtered.length) state.studyPos = filtered.length - 1;

    const card = getCurrentStudyCard();
    if (!card) return;

    els.flashcardInner?.classList.toggle('rotate-y-180', state.isFlipped);

    const krToEn = state.direction === 'kr-en';
    if (els.cardFrontLang) els.cardFrontLang.textContent = krToEn ? 'KOREAN' : 'ENGLISH MEANING';
    if (els.cardBackLang) els.cardBackLang.textContent = krToEn ? 'ENGLISH MEANING' : 'KOREAN';

    if (els.cardFrontText) {
      els.cardFrontText.textContent = krToEn ? card.kr : card.en;
      els.cardFrontText.classList.toggle('font-kr', krToEn);
    }
    if (els.cardFrontSub) {
      els.cardFrontSub.textContent = krToEn ? '' : (card.note || '');
    }

    if (els.cardBackText) {
      els.cardBackText.textContent = krToEn ? card.en : card.kr;
      els.cardBackText.classList.toggle('font-kr', !krToEn);
    }
    if (els.cardBackNote) {
      const noteText = card.note || (krToEn ? '' : card.en);
      els.cardBackNote.textContent = noteText;
      els.cardBackNote.classList.toggle('hidden', !noteText);
    }

    els.cardMasteredBadge?.classList.toggle('hidden', !card.mastered);
    if (els.btnToggleMastered) {
      els.btnToggleMastered.textContent = card.mastered ? '↺ Unmark Mastered' : '✓ Mark Mastered';
      els.btnToggleMastered.className = card.mastered
        ? 'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition cursor-pointer text-center'
        : 'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-xs font-semibold transition cursor-pointer text-center';
    }

    if (els.cardCounter) {
      els.cardCounter.textContent = `${state.studyPos + 1} / ${filtered.length}`;
    }
  }

  function flipStudyCard() {
    const card = getCurrentStudyCard();
    if (!card) return;
    state.isFlipped = !state.isFlipped;
    els.flashcardInner?.classList.toggle('rotate-y-180', state.isFlipped);
  }

  function stepStudyCard(delta) {
    const deck = getActiveDeck();
    const filtered = getFilteredCards(deck);
    if (filtered.length === 0) return;
    state.studyPos = (state.studyPos + delta + filtered.length) % filtered.length;
    state.isFlipped = false;
    renderStudyView();
  }

  function toggleCurrentCardMastered() {
    const deck = getActiveDeck();
    const card = getCurrentStudyCard();
    if (!deck || !card) return;
    const realCard = deck.cards.find((c) => c.id === card.id);
    if (!realCard) return;

    const becomingMastered = !realCard.mastered;
    realCard.mastered = becomingMastered;
    saveState();
    renderDeckHeader();
    renderStudyView();

    if (becomingMastered) {
      awardStudyXp(15, `Mastered "${realCard.kr}"`);
    } else {
      showToast('Moved back to Learning');
    }
  }

  /* ========================================================================
     Multiple-Choice Quiz Mode (Strictly From Selected Topic Tab)
     ======================================================================== */
  function startDeckQuiz() {
    const deck = getActiveDeck();
    const deckCards = deck && Array.isArray(deck.cards) ? deck.cards.filter((c) => c.kr && c.en) : [];
    const otherCards = state.decks
      .filter((d) => d.id !== (deck ? deck.id : ''))
      .flatMap((d) => (Array.isArray(d.cards) ? d.cards : []))
      .filter((c) => c.kr && c.en);

    if (deckCards.length === 0) {
      state.quizQuestions = [];
      renderQuizView();
      return;
    }

    const totalQuestions = Math.min(10, deckCards.length);
    const sampledCards = shuffleArray(deckCards).slice(0, totalQuestions);

    state.quizQuestions = sampledCards.map((targetCard) => {
      let dir = state.quizDirection;
      if (dir === 'mixed') {
        dir = Math.random() < 0.5 ? 'kr-en' : 'en-kr';
      }

      const sameTabPool = deckCards.filter((c) => c.id !== targetCard.id);
      let distractors = shuffleArray(sameTabPool).slice(0, 3);

      if (distractors.length < 3) {
        const usedIds = new Set([targetCard.id, ...distractors.map((d) => d.id)]);
        const fallbackPool = shuffleArray(otherCards.filter((c) => !usedIds.has(c.id)));
        distractors = [...distractors, ...fallbackPool.slice(0, 3 - distractors.length)];
      }

      const choices = shuffleArray([targetCard, ...distractors]).map((item) => ({
        id: item.id,
        label: dir === 'kr-en' ? item.en : item.kr,
        isKorean: dir === 'en-kr',
        isCorrect: item.id === targetCard.id
      }));

      return {
        card: targetCard,
        dir,
        promptText: dir === 'kr-en' ? targetCard.kr : targetCard.en,
        isPromptKorean: dir === 'kr-en',
        choices
      };
    });

    state.quizIndex = 0;
    state.quizScore = 0;
    state.quizAnswered = false;
    renderQuizView();
  }

  function renderQuizView() {
    const total = state.quizQuestions.length;
    if (total === 0) {
      els.quizQuestionContainer?.classList.remove('hidden');
      els.quizSummaryContainer?.classList.add('hidden');
      if (els.quizProgressBadge) els.quizProgressBadge.textContent = '0 Questions';
      if (els.quizScoreBadge) els.quizScoreBadge.textContent = 'Score: 0 / 0';
      if (els.quizQuestionText) els.quizQuestionText.textContent = 'Add cards in Manage to take this quiz.';
      if (els.quizOptionsGrid) els.quizOptionsGrid.innerHTML = '';
      els.quizFeedbackFooter?.classList.add('hidden');
      return;
    }

    if (state.quizIndex >= total) {
      els.quizQuestionContainer?.classList.add('hidden');
      els.quizSummaryContainer?.classList.remove('hidden');
      if (els.quizFinalScoreText) {
        els.quizFinalScoreText.textContent = `You scored ${state.quizScore} out of ${total} in ${getActiveDeck()?.title || 'this topic'}.`;
      }
      return;
    }

    els.quizQuestionContainer?.classList.remove('hidden');
    els.quizSummaryContainer?.classList.add('hidden');
    els.quizFeedbackFooter?.classList.toggle('hidden', !state.quizAnswered);

    const q = state.quizQuestions[state.quizIndex];
    if (els.quizProgressBadge) els.quizProgressBadge.textContent = `Question ${state.quizIndex + 1} / ${total}`;
    if (els.quizScoreBadge) els.quizScoreBadge.textContent = `Score: ${state.quizScore} / ${total}`;
    if (els.quizPromptLabel) {
      els.quizPromptLabel.textContent = q.isPromptKorean
        ? 'SELECT THE MATCHING ENGLISH MEANING'
        : 'SELECT THE MATCHING KOREAN WORD';
    }
    if (els.quizQuestionText) {
      els.quizQuestionText.textContent = q.promptText;
      els.quizQuestionText.classList.toggle('font-kr', q.isPromptKorean);
    }

    if (els.quizOptionsGrid) {
      els.quizOptionsGrid.innerHTML = '';
      q.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = choice.isKorean
          ? 'font-kr p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-left text-base font-bold text-slate-900 transition cursor-pointer'
          : 'p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-left text-sm sm:text-base font-semibold text-slate-900 transition cursor-pointer';
        btn.textContent = choice.label;
        btn.disabled = state.quizAnswered;

        if (state.quizAnswered) {
          if (choice.isCorrect) {
            btn.className += ' !border-emerald-500 !bg-emerald-50 !text-emerald-900';
          } else if (choice.selectedWrong) {
            btn.className += ' !border-rose-500 !bg-rose-50 !text-rose-900';
          }
        }

        btn.addEventListener('click', () => {
          if (state.quizAnswered) return;
          state.quizAnswered = true;
          if (choice.isCorrect) {
            state.quizScore += 1;
            if (els.quizFeedbackText) {
              els.quizFeedbackText.textContent = `✓ Correct! ${q.card.kr} = ${q.card.en}`;
              els.quizFeedbackText.className = 'text-xs sm:text-sm font-bold text-emerald-700';
            }
            awardStudyXp(10, `Quiz hit: ${q.card.kr}`);
          } else {
            choice.selectedWrong = true;
            if (els.quizFeedbackText) {
              els.quizFeedbackText.textContent = `✕ Not quite — ${q.card.kr} means "${q.card.en}".`;
              els.quizFeedbackText.className = 'text-xs sm:text-sm font-bold text-rose-700';
            }
          }
          renderQuizView();
        });

        els.quizOptionsGrid.appendChild(btn);
      });
    }
  }

  /* ========================================================================
     Speed Match Game Mode
     ======================================================================== */
  function startSpeedMatch() {
    clearInterval(state.matchTimerInterval);
    state.matchTimerInterval = null;
    state.matchStartTime = null;
    state.matchElapsedSec = 0;
    state.matchSelectedKr = null;
    state.matchSelectedEn = null;
    state.matchMatchedIds = [];

    const deck = getActiveDeck();
    const valid = deck && Array.isArray(deck.cards) ? deck.cards.filter((c) => c.kr && c.en) : [];
    state.matchPairs = shuffleArray(valid).slice(0, 6);
    state.matchLeftOrder = shuffleArray(state.matchPairs.map((p) => p.id));
    state.matchRightOrder = shuffleArray(state.matchPairs.map((p) => p.id));

    els.matchBoardContainer?.classList.remove('hidden');
    els.matchSummaryContainer?.classList.add('hidden');
    renderSpeedMatch();
  }

  function ensureMatchTimerRunning() {
    if (state.matchStartTime !== null || state.matchTimerInterval !== null) return;
    state.matchStartTime = performance.now() - state.matchElapsedSec * 1000;
    state.matchTimerInterval = setInterval(() => {
      if (state.matchStartTime === null) return;
      state.matchElapsedSec = (performance.now() - state.matchStartTime) / 1000;
      if (els.matchTimerBadge) {
        els.matchTimerBadge.textContent = `⏱️ ${state.matchElapsedSec.toFixed(1)}s`;
      }
    }, 100);
  }

  function renderSpeedMatch() {
    const deck = getActiveDeck();
    const total = state.matchPairs.length;
    const matchedCount = state.matchMatchedIds.length;

    if (els.matchTimerBadge) els.matchTimerBadge.textContent = `⏱️ ${state.matchElapsedSec.toFixed(1)}s`;
    if (els.matchPairsBadge) els.matchPairsBadge.textContent = `Matched: ${matchedCount} / ${total}`;

    const bestSec = deck ? state.matchBestTimes[deck.id] : null;
    if (els.matchBestBadge) {
      if (typeof bestSec === 'number') {
        els.matchBestBadge.textContent = `🏆 Best: ${bestSec.toFixed(1)}s`;
        els.matchBestBadge.classList.remove('hidden');
      } else {
        els.matchBestBadge.classList.add('hidden');
      }
    }

    if (!els.matchColKr || !els.matchColEn) return;
    els.matchColKr.innerHTML = '';
    els.matchColEn.innerHTML = '';

    const pairMap = new Map(state.matchPairs.map((p) => [p.id, p]));

    (state.matchLeftOrder || []).forEach((id) => {
      const pair = pairMap.get(id);
      if (!pair) return;
      const isMatched = state.matchMatchedIds.includes(id);
      const isSelected = state.matchSelectedKr === id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = isMatched;
      btn.className = isMatched
        ? 'font-kr w-full p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-700 font-bold text-sm sm:text-base opacity-60 cursor-default'
        : isSelected
          ? 'font-kr w-full p-3.5 rounded-xl border-2 border-indigo-600 bg-indigo-50 text-indigo-900 font-bold text-sm sm:text-base shadow-2xs transition cursor-pointer'
          : 'font-kr w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-slate-900 font-bold text-sm sm:text-base transition cursor-pointer';
      btn.textContent = pair.kr;
      btn.addEventListener('click', () => handleMatchSelect('kr', id));
      els.matchColKr.appendChild(btn);
    });

    (state.matchRightOrder || []).forEach((id) => {
      const pair = pairMap.get(id);
      if (!pair) return;
      const isMatched = state.matchMatchedIds.includes(id);
      const isSelected = state.matchSelectedEn === id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = isMatched;
      btn.className = isMatched
        ? 'w-full p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-700 font-semibold text-xs sm:text-sm opacity-60 cursor-default'
        : isSelected
          ? 'w-full p-3.5 rounded-xl border-2 border-purple-600 bg-purple-50 text-purple-900 font-bold text-xs sm:text-sm shadow-2xs transition cursor-pointer'
          : 'w-full p-3.5 rounded-xl border border-slate-200 bg-white hover:border-purple-300 text-slate-800 font-semibold text-xs sm:text-sm transition cursor-pointer';
      btn.textContent = pair.en;
      btn.addEventListener('click', () => handleMatchSelect('en', id));
      els.matchColEn.appendChild(btn);
    });
  }

  function handleMatchSelect(side, id) {
    if (state.matchMatchedIds.includes(id)) return;
    ensureMatchTimerRunning();

    if (side === 'kr') {
      state.matchSelectedKr = state.matchSelectedKr === id ? null : id;
    } else {
      state.matchSelectedEn = state.matchSelectedEn === id ? null : id;
    }

    if (state.matchSelectedKr && state.matchSelectedEn) {
      if (state.matchSelectedKr === state.matchSelectedEn) {
        state.matchMatchedIds.push(state.matchSelectedKr);
        state.matchSelectedKr = null;
        state.matchSelectedEn = null;

        if (state.matchMatchedIds.length === state.matchPairs.length && state.matchPairs.length > 0) {
          clearInterval(state.matchTimerInterval);
          state.matchTimerInterval = null;
          const finalSec = Number(state.matchElapsedSec.toFixed(1));
          const deck = getActiveDeck();
          if (deck) {
            const prevBest = state.matchBestTimes[deck.id];
            if (typeof prevBest !== 'number' || finalSec < prevBest) {
              state.matchBestTimes[deck.id] = finalSec;
            }
          }
          saveState();
          els.matchBoardContainer?.classList.add('hidden');
          els.matchSummaryContainer?.classList.remove('hidden');
          if (els.matchFinalTimeText) {
            els.matchFinalTimeText.textContent = `Completed all ${state.matchPairs.length} pairs in ${finalSec.toFixed(1)}s!`;
          }
          awardStudyXp(25, `Speed Match (${finalSec.toFixed(1)}s)`);
        }
      } else {
        state.matchSelectedKr = null;
        state.matchSelectedEn = null;
        renderSpeedMatch();
        showToast('Not a match — try again!');
        return;
      }
    }

    renderSpeedMatch();
  }

  /* ========================================================================
     1-Minute Korean Typing Test
     ======================================================================== */
  function startTypingTest() {
    clearInterval(state.typingTimerInterval);
    state.typingTimerInterval = null;
    state.typingTimeLeft = 60;
    state.typingStarted = false;
    state.typingFinished = false;
    state.typingCorrectWords = 0;
    state.typingCorrectChars = 0;
    state.typingTotalKeystrokes = 0;
    state.typingCorrectKeystrokes = 0;
    state.typingIndex = 0;

    const deck = getActiveDeck();
    const krCards = deck && Array.isArray(deck.cards) ? deck.cards.filter((c) => c.kr && c.kr.trim()) : [];
    state.typingQueue = krCards.length > 0 ? shuffleArray(krCards) : [];

    if (els.inputTypingBox) {
      els.inputTypingBox.value = '';
      els.inputTypingBox.disabled = state.typingQueue.length === 0;
    }

    els.typingArenaContainer?.classList.remove('hidden');
    els.typingSummaryContainer?.classList.add('hidden');
    renderTypingView();

    if (els.inputTypingBox && !els.inputTypingBox.disabled) {
      requestAnimationFrame(() => {
        els.inputTypingBox?.focus();
      });
    }
  }

  function ensureTypingTimerStarted() {
    if (state.typingStarted || state.typingFinished) return;
    state.typingStarted = true;
    state.typingTimerInterval = setInterval(() => {
      state.typingTimeLeft -= 1;
      renderTypingBadges();
      if (state.typingTimeLeft <= 0) {
        finishTypingTest();
      }
    }, 1000);
  }

  function finishTypingTest() {
    clearInterval(state.typingTimerInterval);
    state.typingTimerInterval = null;
    state.typingFinished = true;
    state.typingStarted = false;
    if (els.inputTypingBox) els.inputTypingBox.disabled = true;

    const elapsedMinutes = Math.max(1 / 60, (60 - Math.max(0, state.typingTimeLeft)) / 60);
    const wpm = Math.round((state.typingCorrectChars / 5) / elapsedMinutes);
    const acc =
      state.typingTotalKeystrokes > 0
        ? Math.round((state.typingCorrectKeystrokes / state.typingTotalKeystrokes) * 100)
        : 100;

    let isNewRecord = false;
    if (wpm > state.typingBestWpm) {
      state.typingBestWpm = wpm;
      isNewRecord = true;
    }
    saveState();

    els.typingArenaContainer?.classList.add('hidden');
    els.typingSummaryContainer?.classList.remove('hidden');
    if (els.typingResultWpm) els.typingResultWpm.textContent = `${wpm} WPM`;
    if (els.typingResultWords) els.typingResultWords.textContent = String(state.typingCorrectWords);
    if (els.typingResultAcc) els.typingResultAcc.textContent = `${acc}%`;
    if (els.typingResultRecordMsg) {
      els.typingResultRecordMsg.textContent = isNewRecord
        ? `🎉 New Personal Best: ${wpm} WPM!`
        : `Personal Best: ${state.typingBestWpm} WPM`;
    }

    if (state.typingCorrectWords > 0) {
      awardStudyXp(Math.min(40, 10 + state.typingCorrectWords * 2), `Typing Test (${wpm} WPM)`);
    }
  }

  function renderTypingBadges() {
    const elapsedSec = Math.max(1, 60 - state.typingTimeLeft);
    const wpm = state.typingStarted || state.typingFinished
      ? Math.round((state.typingCorrectChars / 5) / (elapsedSec / 60))
      : 0;
    const acc =
      state.typingTotalKeystrokes > 0
        ? Math.round((state.typingCorrectKeystrokes / state.typingTotalKeystrokes) * 100)
        : 100;

    if (els.typingTimerBadge) els.typingTimerBadge.textContent = `⏱️ ${state.typingTimeLeft}s`;
    if (els.typingWpmBadge) els.typingWpmBadge.textContent = `⚡ ${wpm} WPM`;
    if (els.typingAccBadge) els.typingAccBadge.textContent = `🎯 ${acc}% Acc`;
    if (els.typingBestBadge) {
      if (state.typingBestWpm > 0) {
        els.typingBestBadge.textContent = `🏆 Best: ${state.typingBestWpm} WPM`;
        els.typingBestBadge.classList.remove('hidden');
      } else {
        els.typingBestBadge.classList.add('hidden');
      }
    }
  }

  function renderTypingView() {
    if (state.typingQueue.length === 0 && !state.typingFinished) {
      const deck = getActiveDeck();
      const krCards = deck && Array.isArray(deck.cards) ? deck.cards.filter((c) => c.kr && c.kr.trim()) : [];
      if (krCards.length > 0) {
        state.typingQueue = shuffleArray(krCards);
        state.typingIndex = 0;
        if (els.inputTypingBox) els.inputTypingBox.disabled = false;
      }
    }

    renderTypingBadges();
    if (state.typingQueue.length === 0) {
      if (els.typingTargetKr) els.typingTargetKr.textContent = 'No Korean words in this topic';
      if (els.typingTargetEn) els.typingTargetEn.textContent = 'Switch to another topic or add words in Manage.';
      if (els.typingQueueStrip) els.typingQueueStrip.innerHTML = '';
      return;
    }

    const len = state.typingQueue.length;
    const current = state.typingQueue[state.typingIndex % len];
    if (els.typingTargetKr) els.typingTargetKr.textContent = current.kr;
    if (els.typingTargetEn) {
      els.typingTargetEn.textContent = current.note ? `${current.en} (${current.note})` : current.en || '';
    }

    if (els.typingQueueStrip) {
      els.typingQueueStrip.innerHTML = '';
      const previewCount = Math.min(8, len);
      for (let i = 0; i < previewCount; i += 1) {
        const item = state.typingQueue[(state.typingIndex + i) % len];
        const chip = document.createElement('span');
        chip.className =
          i === 0
            ? 'font-kr px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold shadow-2xs'
            : 'font-kr px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-semibold';
        chip.textContent = item.kr;
        els.typingQueueStrip.appendChild(chip);
      }
    }
  }

  function handleTypingInput(forceSubmit = false) {
    if (state.typingFinished || state.typingQueue.length === 0 || !els.inputTypingBox) return;
    ensureTypingTimerStarted();

    const current = state.typingQueue[state.typingIndex % state.typingQueue.length];
    const targetKr = (current.kr || '').trim();
    const typedRaw = els.inputTypingBox.value;
    const typedClean = typedRaw.trim();

    state.typingTotalKeystrokes += 1;
    if (targetKr.startsWith(typedClean) && typedClean.length > 0) {
      state.typingCorrectKeystrokes += 1;
    }

    if (typedClean === targetKr || (forceSubmit && typedClean === targetKr)) {
      state.typingCorrectWords += 1;
      state.typingCorrectChars += targetKr.length;
      state.typingIndex += 1;
      els.inputTypingBox.value = '';
      renderTypingView();
    } else {
      renderTypingBadges();
    }
  }

  /* ========================================================================
     Manage / Add / Bulk-Add Cards View
     ======================================================================== */
  function renderManageView() {
    const deck = getActiveDeck();
    if (!deck || !els.manageCardsList) return;
    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    els.manageCardsList.innerHTML = '';

    if (cards.length === 0) {
      els.manageCardsList.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">
          No items yet in <strong>${escapeHtml(deck.title)}</strong>. Add one above or paste a list!
        </div>
      `;
      return;
    }

    cards.forEach((card) => {
      const row = document.createElement('div');
      row.className =
        'bg-white border border-slate-200/90 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3';
      row.innerHTML = `
        <div class="min-w-0 space-y-0.5">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-kr text-base sm:text-lg font-bold text-slate-900">${escapeHtml(card.kr)}</span>
            <span class="text-xs sm:text-sm font-semibold text-indigo-700">${escapeHtml(card.en)}</span>
            ${card.mastered ? '<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">Mastered</span>' : ''}
          </div>
          ${card.note ? `<p class="text-xs text-slate-500 truncate">${escapeHtml(card.note)}</p>` : ''}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-speak-kr="${escapeAttr(card.kr)}"
            class="btn-row-speak w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs flex items-center justify-center cursor-pointer"
            title="Listen"
          >
            🐇
          </button>
          <button
            type="button"
            data-del-card="${escapeAttr(card.id)}"
            class="btn-row-del w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center justify-center cursor-pointer"
            title="Delete item"
          >
            ✕
          </button>
        </div>
      `;
      row.querySelector('.btn-row-speak')?.addEventListener('click', () => speakKorean(card.kr, 0.95));
      row.querySelector('.btn-row-del')?.addEventListener('click', () => {
        deck.cards = deck.cards.filter((c) => c.id !== card.id);
        rebuildStudyOrder(false);
        saveState();
        renderAll();
        showToast('Removed item');
      });
      els.manageCardsList.appendChild(row);
    });
  }

  function handleAddSingleCard(e) {
    e.preventDefault();
    const deck = getActiveDeck();
    if (!deck) return;
    const kr = (els.inputNewKr?.value || '').trim();
    const en = (els.inputNewEn?.value || '').trim();
    const note = (els.inputNewNote?.value || '').trim();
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

    rebuildStudyOrder(false);
    saveState();
    renderAll();
    showToast(`Added "${kr}"`);
  }

  function handleBulkAddCards() {
    const deck = getActiveDeck();
    if (!deck || !els.textareaBulkList) return;
    const lines = els.textareaBulkList.value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      showToast('Paste at least one line first');
      return;
    }

    const existingKr = new Set((deck.cards || []).map((c) => (c.kr || '').trim()));
    let addedCount = 0;
    let skippedCount = 0;

    lines.forEach((line, idx) => {
      const parts = line.split(/\s*-\s*|\t+|\s*\|\s*/).map((p) => p.trim()).filter(Boolean);
      if (parts.length < 2) return;
      const kr = parts[0];
      const en = parts[1];
      const note = parts.slice(2).join(' - ');

      if (existingKr.has(kr)) {
        skippedCount += 1;
        return;
      }
      existingKr.add(kr);
      deck.cards.push({
        id: `card-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        kr,
        en,
        note,
        mastered: false
      });
      addedCount += 1;
    });

    els.textareaBulkList.value = '';
    els.bulkAddPanel?.classList.add('hidden');
    rebuildStudyOrder(false);
    saveState();
    renderAll();
    showToast(`Added ${addedCount} item${addedCount === 1 ? '' : 's'}${skippedCount ? ` (${skippedCount} skipped)` : ''}`);
  }

  /* ========================================================================
     Grammar Sentence Test View
     ======================================================================== */
  function populateGrammarTestSelectors() {
    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const wordDecks = state.decks.filter((d) => d.category === 'main-words');

    if (els.selectGrammarPractice) {
      const prev = state.selectedGrammarDeckId;
      els.selectGrammarPractice.innerHTML = '<option value="all">All Grammar Topics</option>';
      grammarDecks.forEach((gd) => {
        const opt = document.createElement('option');
        opt.value = gd.id;
        opt.textContent = `${gd.emoji || '📐'} ${gd.title}`;
        els.selectGrammarPractice.appendChild(opt);
      });
      els.selectGrammarPractice.value =
        prev === 'all' || grammarDecks.some((d) => d.id === prev) ? prev : 'all';
    }

    if (els.selectWordSourceDeck) {
      const prevW = state.selectedWordSourceDeckId;
      els.selectWordSourceDeck.innerHTML = '<option value="all">All Word Topics</option>';
      wordDecks.forEach((wd) => {
        const opt = document.createElement('option');
        opt.value = wd.id;
        opt.textContent = `${wd.emoji || '📚'} ${wd.title} (${(wd.cards || []).length})`;
        els.selectWordSourceDeck.appendChild(opt);
      });
      els.selectWordSourceDeck.value =
        prevW === 'all' || wordDecks.some((d) => d.id === prevW) ? prevW : 'all';
    }
  }

  function generateGrammarSentencePrompt() {
    const engine = window.KoreanGrammarEngine;
    if (!engine) return;

    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const chosenGrammarDecks =
      state.selectedGrammarDeckId && state.selectedGrammarDeckId !== 'all'
        ? grammarDecks.filter((d) => d.id === state.selectedGrammarDeckId)
        : grammarDecks;

    const grammarPool = [];
    chosenGrammarDecks.forEach((gd) => {
      (gd.cards || []).forEach((c) => grammarPool.push({ deck: gd, card: c }));
    });

    const wordDecks = state.decks.filter((d) => d.category === 'main-words');
    const allWordCards = [];
    wordDecks.forEach((wd) => {
      (wd.cards || []).forEach((c) => allWordCards.push({ ...c, _deckTitle: wd.title }));
    });

    const primaryDecks =
      state.selectedWordSourceDeckId && state.selectedWordSourceDeckId !== 'all'
        ? wordDecks.filter((d) => d.id === state.selectedWordSourceDeckId)
        : wordDecks;

    const primaryWordCards = [];
    let selectedDeckTitle = '';
    primaryDecks.forEach((wd) => {
      selectedDeckTitle = wd.title;
      (wd.cards || []).forEach((c) => primaryWordCards.push({ ...c, _deckTitle: wd.title }));
    });

    if (grammarPool.length === 0) {
      showToast('No grammar patterns available');
      return;
    }

    const promptObj = engine.buildSentencePrompt(
      grammarPool,
      primaryWordCards,
      allWordCards,
      selectedDeckTitle
    );
    state.currentGrammarPrompt = promptObj;

    if (els.inputKoreanAnswer) els.inputKoreanAnswer.value = '';
    els.grammarFeedbackBox?.classList.add('hidden');
    renderGrammarTestView();
  }

  function renderGrammarTestView() {
    populateGrammarTestSelectors();
    if (els.grammarTestScore) {
      els.grammarTestScore.textContent = `📊 ${state.grammarCorrectCount} / ${state.grammarCheckedCount} passed`;
    }

    const p = state.currentGrammarPrompt;
    if (!p) {
      if (els.promptGrammarBadge) els.promptGrammarBadge.textContent = '📐 Ready to Practice';
      if (els.promptVocabPills) els.promptVocabPills.innerHTML = '';
      if (els.grammarEnglishPrompt) els.grammarEnglishPrompt.textContent = 'Click "New Random Prompt" to start.';
      if (els.grammarPatternHint) {
        els.grammarPatternHint.textContent = 'Choose your grammar rule and word source above, then click New Random Prompt.';
      }
      return;
    }

    if (els.promptGrammarBadge) {
      els.promptGrammarBadge.textContent = `📐 ${p.grammarPattern}`;
    }
    if (els.promptVocabPills) {
      els.promptVocabPills.innerHTML = '';
      (p.usedWords || []).forEach((w) => {
        const pill = document.createElement('span');
        pill.className = 'px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-[11px] font-semibold';
        pill.textContent = w;
        els.promptVocabPills.appendChild(pill);
      });
    }
    if (els.grammarEnglishPrompt) els.grammarEnglishPrompt.textContent = p.englishSentence;
    if (els.grammarPatternHint) {
      els.grammarPatternHint.textContent = p.grammarExample
        ? `Rule note: ${p.grammarExample}`
        : `Grammar focus: ${p.grammarPattern}`;
    }
  }

  function checkCurrentKoreanAnswer() {
    const engine = window.KoreanGrammarEngine;
    const p = state.currentGrammarPrompt;
    if (!engine || !p) {
      showToast('Generate a sentence prompt first');
      return;
    }

    const userAns = els.inputKoreanAnswer?.value || '';
    const evalResult = engine.evaluateUserKoreanTranslation(p, userAns);

    state.grammarCheckedCount += 1;
    if (evalResult.allCorrect) {
      state.grammarCorrectCount += 1;
      awardStudyXp(20, 'Grammar sentence passed');
    }

    els.grammarFeedbackBox?.classList.remove('hidden');
    if (els.feedbackStatusBadge) {
      els.feedbackStatusBadge.textContent = evalResult.allCorrect ? '✓ Great Korean Sentence!' : '💡 Review Model & Hints';
      els.feedbackStatusBadge.className = evalResult.allCorrect
        ? 'text-xs font-bold px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800'
        : 'text-xs font-bold px-3 py-1 rounded-lg bg-amber-100 text-amber-800';
    }
    if (els.feedbackGrammarRule) {
      els.feedbackGrammarRule.textContent = p.grammarPattern;
    }

    if (els.feedbackDiagnosticsList) {
      els.feedbackDiagnosticsList.innerHTML = '';
      evalResult.diagnostics.forEach((d) => {
        const line = document.createElement('p');
        line.className = d.ok ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold';
        line.textContent = `${d.ok ? '✓' : '•'} ${d.text}`;
        els.feedbackDiagnosticsList.appendChild(line);
      });
    }

    if (els.feedbackModelKorean) els.feedbackModelKorean.textContent = p.modelKorean;
    if (els.feedbackModelBreakdown) {
      els.feedbackModelBreakdown.textContent = `Key parts: ${(p.expectedTokens || []).join('  •  ')}`;
    }

    renderGrammarTestView();
  }

  /* ========================================================================
     Master View Router
     ======================================================================== */
  function setMode(newMode) {
    if (newMode !== 'match' && state.matchTimerInterval) {
      clearInterval(state.matchTimerInterval);
      state.matchTimerInterval = null;
    }
    if (newMode !== 'typing' && state.typingTimerInterval) {
      clearInterval(state.typingTimerInterval);
      state.typingTimerInterval = null;
    }

    state.mode = newMode;
    saveState();
    renderAll();

    if (newMode === 'quiz') {
      startDeckQuiz();
    } else if (newMode === 'match') {
      startSpeedMatch();
    } else if (newMode === 'typing') {
      startTypingTest();
    } else if (newMode === 'grammar-test' && !state.currentGrammarPrompt) {
      generateGrammarSentencePrompt();
    }

    if (newMode === 'typing' && els.inputTypingBox && !els.inputTypingBox.disabled) {
      requestAnimationFrame(() => els.inputTypingBox?.focus());
    } else if (newMode === 'grammar-test' && els.inputKoreanAnswer) {
      requestAnimationFrame(() => els.inputKoreanAnswer?.focus());
    }
  }

  function renderAll() {
    renderHeaderRankBadge();
    renderTopicNavigation();
    renderDeckHeader();

    const isGrammarTest = state.mode === 'grammar-test';
    els.activeDeckBanner?.classList.toggle('hidden', isGrammarTest);
    els.viewStudy?.classList.toggle('hidden', state.mode !== 'study');
    els.viewQuiz?.classList.toggle('hidden', state.mode !== 'quiz');
    els.viewMatch?.classList.toggle('hidden', state.mode !== 'match');
    els.viewTyping?.classList.toggle('hidden', state.mode !== 'typing');
    els.viewManage?.classList.toggle('hidden', state.mode !== 'manage');
    els.viewGrammarTest?.classList.toggle('hidden', !isGrammarTest);

    const modeMap = [
      { btn: els.btnModeStudy, active: state.mode === 'study' },
      { btn: els.btnModeQuiz, active: state.mode === 'quiz' },
      { btn: els.btnModeMatch, active: state.mode === 'match' },
      { btn: els.btnModeTyping, active: state.mode === 'typing' },
      { btn: els.btnModeManage, active: state.mode === 'manage' }
    ];
    modeMap.forEach(({ btn, active }) => {
      if (!btn) return;
      btn.className = active
        ? 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
    });

    if (state.mode === 'study') renderStudyView();
    else if (state.mode === 'quiz') renderQuizView();
    else if (state.mode === 'match') renderSpeedMatch();
    else if (state.mode === 'typing') renderTypingView();
    else if (state.mode === 'manage') renderManageView();
    else if (state.mode === 'grammar-test') renderGrammarTestView();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return String(str || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ========================================================================
     Event Bindings
     ======================================================================== */
  function bindEvents() {
    els.btnToggleMainCategory?.addEventListener('click', () => {
      state.mainCategory = state.mainCategory === 'main-words' ? 'main-grammar' : 'main-words';
      state.mode = 'study';
      ensureActiveDeckExists();
      rebuildStudyOrder(false);
      saveState();
      renderAll();
    });

    els.btnDataMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      els.allTopicsDropdown?.classList.add('hidden');
      els.dataDropdownPanel?.classList.toggle('hidden');
    });

    els.btnAllTopicsMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      els.dataDropdownPanel?.classList.add('hidden');
      els.allTopicsDropdown?.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
      if (els.dataMenuContainer && !els.dataMenuContainer.contains(e.target)) {
        els.dataDropdownPanel?.classList.add('hidden');
      }
      if (els.allTopicsMenuContainer && !els.allTopicsMenuContainer.contains(e.target)) {
        els.allTopicsDropdown?.classList.add('hidden');
      }
    });

    els.btnSyncGithub?.addEventListener('click', () => {
      els.dataDropdownPanel?.classList.add('hidden');
      syncFromGitHub(true);
    });

    els.btnExportJson?.addEventListener('click', () => {
      els.dataDropdownPanel?.classList.add('hidden');
      exportDecksJson();
    });

    els.inputImportJson?.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importDecksFromFile(f);
      e.target.value = '';
      els.dataDropdownPanel?.classList.add('hidden');
    });

    els.btnToggleTheme?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.theme);
      saveState();
    });

    els.btnOpenRanking?.addEventListener('click', openRankingModal);
    els.btnOpenRankingMobile?.addEventListener('click', openRankingModal);
    els.btnCloseRankingModal?.addEventListener('click', closeRankingModal);
    els.rankingModal?.addEventListener('click', (e) => {
      if (e.target === els.rankingModal) closeRankingModal();
    });
    els.btnForceLiveSync?.addEventListener('click', () => {
      pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(true));
    });
    els.btnSaveNickname?.addEventListener('click', () => {
      const val = (els.inputUserNickname?.value || '').trim();
      if (!val) {
        showToast('Please enter your name');
        return;
      }
      state.userProfile.name = val;
      saveState();
      renderRankingModal();
      pushDeviceScoreLive();
      showToast(`Saved name "${val}" for this device`);
    });

    els.btnScrollTabsLeft?.addEventListener('click', () => {
      if (!els.deckTabsBar) return;
      els.deckTabsBar.scrollBy({ left: -240, behavior: 'smooth' });
    });
    els.btnScrollTabsRight?.addEventListener('click', () => {
      if (!els.deckTabsBar) return;
      els.deckTabsBar.scrollBy({ left: 240, behavior: 'smooth' });
    });

    if (els.deckTabsBar) {
      els.deckTabsBar.addEventListener(
        'wheel',
        (e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            els.deckTabsBar.scrollLeft += e.deltaY;
            e.preventDefault();
          }
        },
        { passive: false }
      );

      let isDraggingTabs = false;
      let tabDragStartX = 0;
      let tabDragStartScroll = 0;

      els.deckTabsBar.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isDraggingTabs = true;
        tabDragStartX = e.pageX;
        tabDragStartScroll = els.deckTabsBar.scrollLeft;
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDraggingTabs) return;
        const dx = e.pageX - tabDragStartX;
        els.deckTabsBar.scrollLeft = tabDragStartScroll - dx;
      });

      window.addEventListener('mouseup', () => {
        isDraggingTabs = false;
      });
    }

    els.btnAddTopic?.addEventListener('click', () => openTopicModal(null));
    els.btnRenameDeck?.addEventListener('click', () => openTopicModal(getActiveDeck()));
    els.btnDeleteDeckHeader?.addEventListener('click', deleteActiveTopic);
    els.btnDeleteDeck?.addEventListener('click', deleteActiveTopic);
    els.btnCancelTopicModal?.addEventListener('click', closeTopicModal);
    els.btnSaveTopicModal?.addEventListener('click', saveTopicModal);
    els.topicModal?.addEventListener('click', (e) => {
      if (e.target === els.topicModal) closeTopicModal();
    });

    els.btnModeStudy?.addEventListener('click', () => setMode('study'));
    els.btnModeQuiz?.addEventListener('click', () => setMode('quiz'));
    els.btnModeMatch?.addEventListener('click', () => setMode('match'));
    els.btnModeTyping?.addEventListener('click', () => setMode('typing'));
    els.btnModeManage?.addEventListener('click', () => setMode('manage'));

    els.filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter || 'all';
        rebuildStudyOrder(false);
        saveState();
        renderStudyView();
      });
    });

    els.btnShuffleCards?.addEventListener('click', () => {
      rebuildStudyOrder(true);
      renderStudyView();
      showToast('Shuffled cards');
    });

    els.btnToggleDirection?.addEventListener('click', () => {
      state.direction = state.direction === 'kr-en' ? 'en-kr' : 'kr-en';
      state.isFlipped = false;
      saveState();
      renderStudyView();
    });

    els.flashcardInner?.addEventListener('click', flipStudyCard);

    if (els.flashcardStage) {
      let touchStartX = 0;
      let touchStartY = 0;
      els.flashcardStage.addEventListener(
        'touchstart',
        (e) => {
          const t = e.touches && e.touches[0];
          if (!t) return;
          touchStartX = t.clientX;
          touchStartY = t.clientY;
        },
        { passive: true }
      );
      els.flashcardStage.addEventListener(
        'touchend',
        (e) => {
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          const dx = t.clientX - touchStartX;
          const dy = t.clientY - touchStartY;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0) stepStudyCard(1);
            else stepStudyCard(-1);
          }
        },
        { passive: true }
      );
    }

    els.btnPrevCard?.addEventListener('click', () => stepStudyCard(-1));
    els.btnNextCard?.addEventListener('click', () => stepStudyCard(1));
    els.btnToggleMastered?.addEventListener('click', toggleCurrentCardMastered);

    const getCardKorean = () => {
      const c = getCurrentStudyCard();
      return c ? c.kr : '';
    };
    els.btnSpeakFrontSlow?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakKorean(getCardKorean(), 0.45);
    });
    els.btnSpeakFrontFast?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakKorean(getCardKorean(), 1.0);
    });
    els.btnSpeakBackSlow?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakKorean(getCardKorean(), 0.45);
    });
    els.btnSpeakBackFast?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakKorean(getCardKorean(), 1.0);
    });

    els.selectQuizDirection?.addEventListener('change', (e) => {
      state.quizDirection = e.target.value || 'kr-en';
      startDeckQuiz();
    });
    els.btnRestartQuiz?.addEventListener('click', startDeckQuiz);
    els.btnQuizPlayAgain?.addEventListener('click', startDeckQuiz);
    els.btnQuizNext?.addEventListener('click', () => {
      state.quizIndex += 1;
      state.quizAnswered = false;
      renderQuizView();
    });
    els.btnQuizSpeakSlow?.addEventListener('click', () => {
      const q = state.quizQuestions[state.quizIndex];
      if (q?.card?.kr) speakKorean(q.card.kr, 0.45);
    });
    els.btnQuizSpeakFast?.addEventListener('click', () => {
      const q = state.quizQuestions[state.quizIndex];
      if (q?.card?.kr) speakKorean(q.card.kr, 1.0);
    });

    els.btnRestartMatch?.addEventListener('click', startSpeedMatch);
    els.btnMatchPlayAgain?.addEventListener('click', startSpeedMatch);

    els.btnRestartTyping?.addEventListener('click', startTypingTest);
    els.btnTypingPlayAgain?.addEventListener('click', startTypingTest);
    els.btnTypingSpeakFast?.addEventListener('click', () => {
      const cur = state.typingQueue[state.typingIndex % Math.max(1, state.typingQueue.length)];
      if (cur?.kr) speakKorean(cur.kr, 1.0);
    });
    els.inputTypingBox?.addEventListener('input', () => handleTypingInput(false));
    els.inputTypingBox?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleTypingInput(true);
      }
    });

    els.btnToggleTypingKbd?.addEventListener('click', () => {
      els.typingHangulKeyboard?.classList.toggle('hidden');
    });

    els.btnToggleGrammarKbd?.addEventListener('click', () => {
      els.grammarHangulKeyboard?.classList.toggle('hidden');
    });

    els.formAddCard?.addEventListener('submit', handleAddSingleCard);
    els.btnToggleBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.toggle('hidden');
    });
    els.btnCloseBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.add('hidden');
    });
    els.btnSubmitBulkList?.addEventListener('click', handleBulkAddCards);

    els.selectGrammarPractice?.addEventListener('change', (e) => {
      state.selectedGrammarDeckId = e.target.value || 'all';
      generateGrammarSentencePrompt();
    });
    els.selectWordSourceDeck?.addEventListener('change', (e) => {
      state.selectedWordSourceDeckId = e.target.value || 'all';
      generateGrammarSentencePrompt();
    });
    els.btnGenerateSentence?.addEventListener('click', generateGrammarSentencePrompt);
    els.btnNextGrammarPrompt?.addEventListener('click', generateGrammarSentencePrompt);
    els.btnCheckKoreanAnswer?.addEventListener('click', checkCurrentKoreanAnswer);
    els.btnClearKoreanInput?.addEventListener('click', () => {
      if (els.inputKoreanAnswer) els.inputKoreanAnswer.value = '';
      els.inputKoreanAnswer?.focus();
    });
    els.inputKoreanAnswer?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        checkCurrentKoreanAnswer();
      }
    });
    els.btnSpeakModelSlow?.addEventListener('click', () => {
      if (state.currentGrammarPrompt?.modelKorean) {
        speakKorean(state.currentGrammarPrompt.modelKorean, 0.45);
      }
    });
    els.btnSpeakModelFast?.addEventListener('click', () => {
      if (state.currentGrammarPrompt?.modelKorean) {
        speakKorean(state.currentGrammarPrompt.modelKorean, 1.0);
      }
    });
    els.btnFinishGrammarPractice?.addEventListener('click', () => {
      state.currentGrammarPrompt = null;
      els.grammarFeedbackBox?.classList.add('hidden');
      renderGrammarTestView();
    });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (state.mode !== 'study') return;
      if (e.code === 'Space') {
        e.preventDefault();
        flipStudyCard();
      } else if (e.key === 'ArrowRight') {
        stepStudyCard(1);
      } else if (e.key === 'ArrowLeft') {
        stepStudyCard(-1);
      }
    });
  }

  /* ========================================================================
     Interactive Korean Hangul Virtual Keyboard + Syllable Composer
     ======================================================================== */
  const CHO_LIST = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const JUNG_LIST = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
  const JONG_LIST = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

  const COMBINE_VOWELS = {
    'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ',
    'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ',
    'ㅡㅣ': 'ㅢ'
  };

  const SPLIT_VOWELS = {
    'ㅘ': ['ㅗ', 'ㅏ'], 'ㅙ': ['ㅗ', 'ㅐ'], 'ㅚ': ['ㅗ', 'ㅣ'],
    'ㅝ': ['ㅜ', 'ㅓ'], 'ㅞ': ['ㅜ', 'ㅔ'], 'ㅟ': ['ㅜ', 'ㅣ'],
    'ㅢ': ['ㅡ', 'ㅣ']
  };

  const COMBINE_JONG = {
    'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ',
    'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ',
    'ㅂㅅ': 'ㅄ'
  };

  const SPLIT_JONG = {
    'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'],
    'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅅ'],
    'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'], 'ㅀ': ['ㄹ', 'ㅎ'],
    'ㅄ': ['ㅂ', 'ㅅ']
  };

  function decomposeHangulChar(ch) {
    if (!ch) return null;
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const cho = Math.floor(offset / 588);
      const jung = Math.floor((offset % 588) / 28);
      const jong = offset % 28;
      return {
        type: 'syllable',
        cho: CHO_LIST[cho],
        jung: JUNG_LIST[jung],
        jong: JONG_LIST[jong]
      };
    }
    if (CHO_LIST.includes(ch)) return { type: 'cho', cho: ch };
    if (JUNG_LIST.includes(ch)) return { type: 'jung', jung: ch };
    return null;
  }

  function composeHangulChar(cho, jung, jong = '') {
    const choIdx = CHO_LIST.indexOf(cho);
    const jungIdx = JUNG_LIST.indexOf(jung);
    const jongIdx = JONG_LIST.indexOf(jong || '');
    if (choIdx < 0 || jungIdx < 0 || jongIdx < 0) return `${cho}${jung}${jong || ''}`;
    return String.fromCharCode(0xac00 + choIdx * 588 + jungIdx * 28 + jongIdx);
  }

  function insertHangulJamo(currentText, jamo) {
    const isVowel = JUNG_LIST.includes(jamo);
    const isConsonant = CHO_LIST.includes(jamo);
    if (!isVowel && !isConsonant) return currentText + jamo;

    if (!currentText) return jamo;
    const prefix = currentText.slice(0, -1);
    const lastChar = currentText.slice(-1);
    const parsed = decomposeHangulChar(lastChar);

    if (!parsed) return currentText + jamo;

    if (parsed.type === 'cho') {
      if (isVowel) {
        return prefix + composeHangulChar(parsed.cho, jamo, '');
      }
      return currentText + jamo;
    }

    if (parsed.type === 'jung') {
      if (isVowel && COMBINE_VOWELS[parsed.jung + jamo]) {
        return prefix + COMBINE_VOWELS[parsed.jung + jamo];
      }
      return currentText + jamo;
    }

    if (parsed.type === 'syllable') {
      if (!parsed.jong) {
        if (isVowel) {
          const combinedV = COMBINE_VOWELS[parsed.jung + jamo];
          if (combinedV) {
            return prefix + composeHangulChar(parsed.cho, combinedV, '');
          }
          return currentText + jamo;
        }
        if (JONG_LIST.includes(jamo)) {
          return prefix + composeHangulChar(parsed.cho, parsed.jung, jamo);
        }
        return currentText + jamo;
      }

      if (isVowel) {
        const splitJ = SPLIT_JONG[parsed.jong];
        if (splitJ) {
          const leftSyllable = composeHangulChar(parsed.cho, parsed.jung, splitJ[0]);
          const rightSyllable = composeHangulChar(splitJ[1], jamo, '');
          return prefix + leftSyllable + rightSyllable;
        }
        const leftSyllable = composeHangulChar(parsed.cho, parsed.jung, '');
        const rightSyllable = composeHangulChar(parsed.jong, jamo, '');
        return prefix + leftSyllable + rightSyllable;
      }

      const combinedJ = COMBINE_JONG[parsed.jong + jamo];
      if (combinedJ) {
        return prefix + composeHangulChar(parsed.cho, parsed.jung, combinedJ);
      }
      return currentText + jamo;
    }

    return currentText + jamo;
  }

  function backspaceHangulText(currentText) {
    if (!currentText) return '';
    const prefix = currentText.slice(0, -1);
    const lastChar = currentText.slice(-1);
    const parsed = decomposeHangulChar(lastChar);
    if (!parsed || parsed.type !== 'syllable') return prefix;

    if (parsed.jong) {
      const splitJ = SPLIT_JONG[parsed.jong];
      if (splitJ) {
        return prefix + composeHangulChar(parsed.cho, parsed.jung, splitJ[0]);
      }
      return prefix + composeHangulChar(parsed.cho, parsed.jung, '');
    }

    const splitV = SPLIT_VOWELS[parsed.jung];
    if (splitV) {
      return prefix + composeHangulChar(parsed.cho, splitV[0], '');
    }

    return prefix + parsed.cho;
  }

  const KEYBOARD_ROWS_NORMAL = [
    [
      { kr: 'ㅂ', en: 'Q' }, { kr: 'ㅈ', en: 'W' }, { kr: 'ㄷ', en: 'E' }, { kr: 'ㄱ', en: 'R' }, { kr: 'ㅅ', en: 'T' },
      { kr: 'ㅛ', en: 'Y' }, { kr: 'ㅕ', en: 'U' }, { kr: 'ㅑ', en: 'I' }, { kr: 'ㅐ', en: 'O' }, { kr: 'ㅔ', en: 'P' }
    ],
    [
      { kr: 'ㅁ', en: 'A' }, { kr: 'ㄴ', en: 'S' }, { kr: 'ㅇ', en: 'D' }, { kr: 'ㄹ', en: 'F' }, { kr: 'ㅎ', en: 'G' },
      { kr: 'ㅗ', en: 'H' }, { kr: 'ㅓ', en: 'J' }, { kr: 'ㅏ', en: 'K' }, { kr: 'ㅣ', en: 'L' }
    ],
    [
      { kr: 'ㅋ', en: 'Z' }, { kr: 'ㅌ', en: 'X' }, { kr: 'ㅊ', en: 'C' }, { kr: 'ㅍ', en: 'V' },
      { kr: 'ㅠ', en: 'B' }, { kr: 'ㅜ', en: 'N' }, { kr: 'ㅡ', en: 'M' }
    ]
  ];

  const KEYBOARD_ROWS_SHIFT = [
    [
      { kr: 'ㅃ', en: 'Q' }, { kr: 'ㅉ', en: 'W' }, { kr: 'ㄸ', en: 'E' }, { kr: 'ㄲ', en: 'R' }, { kr: 'ㅆ', en: 'T' },
      { kr: 'ㅛ', en: 'Y' }, { kr: 'ㅕ', en: 'U' }, { kr: 'ㅑ', en: 'I' }, { kr: 'ㅒ', en: 'O' }, { kr: 'ㅖ', en: 'P' }
    ],
    [
      { kr: 'ㅁ', en: 'A' }, { kr: 'ㄴ', en: 'S' }, { kr: 'ㅇ', en: 'D' }, { kr: 'ㄹ', en: 'F' }, { kr: 'ㅎ', en: 'G' },
      { kr: 'ㅗ', en: 'H' }, { kr: 'ㅓ', en: 'J' }, { kr: 'ㅏ', en: 'K' }, { kr: 'ㅣ', en: 'L' }
    ],
    [
      { kr: 'ㅋ', en: 'Z' }, { kr: 'ㅌ', en: 'X' }, { kr: 'ㅊ', en: 'C' }, { kr: 'ㅍ', en: 'V' },
      { kr: 'ㅠ', en: 'B' }, { kr: 'ㅜ', en: 'N' }, { kr: 'ㅡ', en: 'M' }
    ]
  ];

  function mountHangulKeyboard(containerEl, targetInputEl, onAfterEdit) {
    if (!containerEl || !targetInputEl) return;
    let isShift = false;
    let shiftBtnEl = null;
    let spaceBtnEl = null;
    let enterBtnEl = null;
    let bkspBtnEl = null;
    const keyButtonsByCode = new Map();

    // Disable OS/browser IME composition so only the website's Korean Hangul keyboard is active
    targetInputEl.setAttribute('lang', 'ko');
    targetInputEl.style.imeMode = 'disabled';

    const isTouchDevice = () =>
      (typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));

    if (isTouchDevice()) {
      targetInputEl.setAttribute('inputmode', 'none');
    }

    const focusInputSafely = () => {
      if (!isTouchDevice()) {
        targetInputEl.focus();
      }
    };

    const isOwnerViewActive = () => {
      if (targetInputEl === els.inputTypingBox) return state.mode === 'typing' && !state.typingFinished;
      if (targetInputEl === els.inputKoreanAnswer) return state.mode === 'grammar-test';
      return document.activeElement === targetInputEl;
    };

    const CODE_TO_EN = {
      KeyQ: 'Q', KeyW: 'W', KeyE: 'E', KeyR: 'R', KeyT: 'T',
      KeyY: 'Y', KeyU: 'U', KeyI: 'I', KeyO: 'O', KeyP: 'P',
      KeyA: 'A', KeyS: 'S', KeyD: 'D', KeyF: 'F', KeyG: 'G',
      KeyH: 'H', KeyJ: 'J', KeyK: 'K', KeyL: 'L',
      KeyZ: 'Z', KeyX: 'X', KeyC: 'C', KeyV: 'V', KeyB: 'B',
      KeyN: 'N', KeyM: 'M'
    };

    const setButtonPressedState = (btnEl, isPressed, isPrimaryAction = false) => {
      if (!btnEl) return;
      clearTimeout(btnEl._flashTimer);
      if (isPressed) {
        btnEl.dataset.kbdPressed = 'true';
        if (isPrimaryAction) {
          btnEl.classList.add('kbd-key-active-primary');
        } else {
          btnEl.classList.add('kbd-key-active');
        }
      } else {
        delete btnEl.dataset.kbdPressed;
        btnEl.classList.remove('kbd-key-active', 'kbd-key-active-primary');
      }
    };

    const flashButtonHighlight = (btnEl, isPrimaryAction = false) => {
      if (!btnEl) return;
      setButtonPressedState(btnEl, true, isPrimaryAction);
      btnEl._flashTimer = setTimeout(() => {
        setButtonPressedState(btnEl, false, isPrimaryAction);
      }, 220);
    };

    const updateShiftVisual = () => {
      if (!shiftBtnEl) return;
      shiftBtnEl.className = isShift
        ? 'px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs transition cursor-pointer';
    };

    const renderKeys = () => {
      const rows = isShift ? KEYBOARD_ROWS_SHIFT : KEYBOARD_ROWS_NORMAL;
      containerEl.innerHTML = '';
      keyButtonsByCode.clear();

      const wrapper = document.createElement('div');
      wrapper.className = 'rounded-2xl bg-slate-100 border border-slate-200/90 p-2 sm:p-3 space-y-1.5 select-none';

      rows.forEach((rowKeys, rowIdx) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'flex items-center justify-center gap-1 sm:gap-1.5';

        if (rowIdx === 2) {
          const shiftBtn = document.createElement('button');
          shiftBtn.type = 'button';
          shiftBtn.textContent = '⇧ Shift';
          shiftBtn.addEventListener('click', () => {
            isShift = !isShift;
            renderKeys();
          });
          shiftBtnEl = shiftBtn;
          updateShiftVisual();
          rowDiv.appendChild(shiftBtn);
        }

        rowKeys.forEach((keyObj) => {
          const keyBtn = document.createElement('button');
          keyBtn.type = 'button';
          keyBtn.className =
            'font-kr flex-1 max-w-[46px] h-10 sm:h-11 rounded-xl bg-white hover:bg-indigo-50 active:scale-95 border border-slate-200 flex flex-col items-center justify-center shadow-2xs transition-all duration-75 cursor-pointer';
          keyBtn.innerHTML = `
            <span class="kbd-kr text-sm sm:text-base font-bold text-slate-900 leading-none">${keyObj.kr}</span>
            <span class="kbd-en text-[9px] font-semibold text-slate-400 leading-none mt-0.5">${keyObj.en}</span>
          `;
          keyButtonsByCode.set(`Key${keyObj.en}`, { btn: keyBtn, jamo: keyObj.kr });

          keyBtn.addEventListener('click', () => {
            if (targetInputEl.disabled) return;
            flashButtonHighlight(keyBtn);
            targetInputEl.value = insertHangulJamo(targetInputEl.value, keyObj.kr);
            if (isShift) {
              isShift = false;
              renderKeys();
            }
            focusInputSafely();
            if (typeof onAfterEdit === 'function') onAfterEdit('char');
          });
          rowDiv.appendChild(keyBtn);
        });

        if (rowIdx === 2) {
          const bkspBtn = document.createElement('button');
          bkspBtn.type = 'button';
          bkspBtn.className =
            'px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl bg-white hover:bg-rose-50 active:scale-95 border border-slate-200 text-slate-700 hover:text-rose-600 text-xs sm:text-sm font-bold shadow-2xs transition-all duration-75 cursor-pointer';
          bkspBtn.textContent = '⌫';
          bkspBtn.title = 'Backspace';
          bkspBtn.addEventListener('click', () => {
            if (targetInputEl.disabled) return;
            flashButtonHighlight(bkspBtn);
            targetInputEl.value = backspaceHangulText(targetInputEl.value);
            focusInputSafely();
            if (typeof onAfterEdit === 'function') onAfterEdit('backspace');
          });
          bkspBtnEl = bkspBtn;
          rowDiv.appendChild(bkspBtn);
        }

        wrapper.appendChild(rowDiv);
      });

      const bottomRow = document.createElement('div');
      bottomRow.className = 'flex items-center justify-center gap-1.5 pt-0.5';

      const spaceBtn = document.createElement('button');
      spaceBtn.type = 'button';
      spaceBtn.className =
        'flex-1 max-w-xs h-9 sm:h-10 rounded-xl bg-white hover:bg-slate-50 active:scale-[0.99] border border-slate-200 text-xs font-semibold text-slate-600 shadow-2xs transition-all duration-75 cursor-pointer';
      spaceBtn.textContent = 'Space (띄어쓰기)';
      spaceBtn.addEventListener('click', () => {
        if (targetInputEl.disabled) return;
        flashButtonHighlight(spaceBtn);
        if (targetInputEl === els.inputTypingBox) {
          handleTypingInput(true);
        } else {
          targetInputEl.value += ' ';
          focusInputSafely();
          if (typeof onAfterEdit === 'function') onAfterEdit('space');
        }
      });
      spaceBtnEl = spaceBtn;

      const enterBtn = document.createElement('button');
      enterBtn.type = 'button';
      enterBtn.className =
        'px-4 h-9 sm:h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs font-bold shadow-2xs transition-all duration-75 cursor-pointer';
      enterBtn.textContent = targetInputEl === els.inputTypingBox ? 'Submit ↵' : 'Check ↵';
      enterBtn.addEventListener('click', () => {
        if (targetInputEl.disabled) return;
        flashButtonHighlight(enterBtn, true);
        if (targetInputEl === els.inputTypingBox) {
          handleTypingInput(true);
        } else {
          checkCurrentKoreanAnswer();
        }
      });
      enterBtnEl = enterBtn;

      bottomRow.appendChild(spaceBtn);
      bottomRow.appendChild(enterBtn);
      wrapper.appendChild(bottomRow);
      containerEl.appendChild(wrapper);
    };

    // Website Korean Hangul Keyboard Only: always route physical key presses through the built-in Hangul composer
    const handlePhysicalKeyDown = (e) => {
      if (targetInputEl.disabled || !isOwnerViewActive()) return;
      if (e.target && e.target !== targetInputEl && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
        return;
      }

      if (document.activeElement !== targetInputEl && !e.ctrlKey && !e.metaKey && !e.altKey) {
        targetInputEl.focus();
      }

      if (e.key === 'Shift' && !isShift) {
        isShift = true;
        renderKeys();
        return;
      }

      if (e.code === 'Backspace') {
        setButtonPressedState(bkspBtnEl, true);
        if (!e.isComposing) {
          e.preventDefault();
          targetInputEl.value = backspaceHangulText(targetInputEl.value);
          if (typeof onAfterEdit === 'function') onAfterEdit('backspace');
        }
        return;
      }

      if (e.code === 'Space') {
        setButtonPressedState(spaceBtnEl, true);
        return;
      }

      if (e.key === 'Enter') {
        setButtonPressedState(enterBtnEl, true, true);
        return;
      }

      // Sync Shift state if held during letter press
      if (e.shiftKey !== isShift && CODE_TO_EN[e.code]) {
        isShift = e.shiftKey;
        renderKeys();
      }

      const mapped = keyButtonsByCode.get(e.code);
      if (mapped && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setButtonPressedState(mapped.btn, true);
        targetInputEl.value = insertHangulJamo(targetInputEl.value, mapped.jamo);
        if (typeof onAfterEdit === 'function') onAfterEdit('char');
      }
    };

    const handlePhysicalKeyUp = (e) => {
      if (!isOwnerViewActive()) return;

      if (e.key === 'Shift' && isShift) {
        isShift = false;
        renderKeys();
        return;
      }

      if (e.code === 'Backspace') {
        setButtonPressedState(bkspBtnEl, false);
        return;
      }

      if (e.code === 'Space') {
        setButtonPressedState(spaceBtnEl, false);
        return;
      }

      if (e.key === 'Enter') {
        setButtonPressedState(enterBtnEl, false, true);
        return;
      }

      const mapped = keyButtonsByCode.get(e.code);
      if (mapped) {
        setButtonPressedState(mapped.btn, false);
      }
    };

    document.addEventListener('keydown', handlePhysicalKeyDown);
    document.addEventListener('keyup', handlePhysicalKeyUp);

    window.addEventListener('blur', () => {
      if (isShift) {
        isShift = false;
        renderKeys();
      }
      keyButtonsByCode.forEach(({ btn }) => setButtonPressedState(btn, false));
      setButtonPressedState(bkspBtnEl, false);
      setButtonPressedState(spaceBtnEl, false);
      setButtonPressedState(enterBtnEl, false, true);
    });

    renderKeys();
  }

  function init() {
    try {
      loadState();
      applyTheme(state.theme);
      ensureActiveDeckExists();
      rebuildStudyOrder(false);
      bindEvents();
      mountHangulKeyboard(els.typingHangulKeyboard, els.inputTypingBox, () => handleTypingInput(false));
      mountHangulKeyboard(els.grammarHangulKeyboard, els.inputKoreanAnswer, null);
      setMode(state.mode || 'study');
      syncFromGitHub();
      pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
    } catch (err) {
      console.error('Hangul Studio init error:', err);
      showToast('Recovered from initialization issue');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
