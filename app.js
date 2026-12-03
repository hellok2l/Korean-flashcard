(function () {
  'use strict';

  const STORAGE_KEY = 'korean_flashcards_studio_v3';
  const LEGACY_KEYS = ['korean_flashcards_studio_v2', 'korean_flashcards_studio_v1'];
  const GITHUB_REPO_OWNER = 'hellok2l';
  const GITHUB_REPO_NAME = 'Korean-Flashcard';
  const GITHUB_BRANCH = 'main';
  const GITHUB_DECKS_PATHS = ['deck.json', 'decks.json'];
  const LIVE_SYNC_ROOM_KEY = 'hellok2l-korean-flashcard-live-v1';
  const LIVE_SYNC_TOPIC_URL = `https://ntfy.sh/${LIVE_SYNC_ROOM_KEY}`;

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
        { id: 'w-10', kr: '시원해요', en: 'It is cool / refreshing', note: 'siwonhaeyo', mastered: false }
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
        {
          id: 'g-1',
          kr: '은 / 는',
          en: 'Topic marker (as for / regarding)',
          note: 'Consonant + 은 (학생은) / Vowel + 는 (저는)',
          mastered: false
        },
        {
          id: 'g-2',
          kr: '이 / 가',
          en: 'Subject marker (identifies the subject)',
          note: 'Consonant + 이 (날씨가) / Vowel + 가 (비가)',
          mastered: false
        },
        {
          id: 'g-3',
          kr: '을 / 를',
          en: 'Object marker (receives the action)',
          note: 'Consonant + 을 (책을) / Vowel + 를 (커피를)',
          mastered: false
        },
        {
          id: 'g-4',
          kr: '에',
          en: 'Location (static existence) or Destination (to)',
          note: '도서관에 가요. (I go to the library.)',
          mastered: false
        },
        {
          id: 'g-5',
          kr: '에서',
          en: 'Action location (at / in where an action happens)',
          note: '카페에서 공부해요. (I study at the cafe.)',
          mastered: false
        }
      ]
    },
    {
      id: 'grammar-tenses',
      category: 'main-grammar',
      emoji: '⏳',
      title: 'Tenses',
      cards: [
        {
          id: 'g-6',
          kr: '-아/어요',
          en: 'Polite present tense',
          note: '날씨가 좋아요. (The weather is good.)',
          mastered: false
        },
        {
          id: 'g-7',
          kr: '-았/었어요',
          en: 'Polite past tense',
          note: '어제 영화를 봤어요. (I watched a movie yesterday.)',
          mastered: false
        },
        {
          id: 'g-8',
          kr: '-(으)ㄹ 거예요',
          en: 'Polite future tense (will / going to)',
          note: '내일 공원에 갈 거예요. (I will go to the park tomorrow.)',
          mastered: false
        }
      ]
    }
  ];

  function getTodayDateKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function detectCurrentDeviceInfo() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    const maxTouch = navigator.maxTouchPoints || 0;

    if (/iPhone/i.test(ua)) {
      return { icon: '📱', label: 'iPhone', shortName: 'iPhone User' };
    }
    if (/iPad/i.test(ua) || (platform === 'MacIntel' && maxTouch > 1)) {
      return { icon: '📲', label: 'iPad', shortName: 'iPad User' };
    }
    if (/Android/i.test(ua)) {
      const isMobile = /Mobile/i.test(ua);
      return isMobile
        ? { icon: '📱', label: 'Android Phone', shortName: 'Android User' }
        : { icon: '📲', label: 'Android Tablet', shortName: 'Tablet User' };
    }
    if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) {
      return { icon: '💻', label: 'MacBook / Mac', shortName: 'Mac User' };
    }
    if (/Win/i.test(platform) || /Windows/i.test(ua)) {
      return { icon: '💻', label: 'Windows PC', shortName: 'Windows User' };
    }
    if (/Linux/i.test(platform) || /Linux/i.test(ua)) {
      return { icon: '💻', label: 'Linux PC', shortName: 'Linux User' };
    }
    return { icon: '💻', label: 'Web Device', shortName: 'Student' };
  }

  function getOrCreateDeviceId() {
    const key = 'hangul_studio_device_uid_v1';
    let uid = localStorage.getItem(key);
    if (!uid) {
      uid = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem(key, uid);
    }
    return uid;
  }

  function createDefaultRankingState() {
    const today = getTodayDateKey();
    const device = detectCurrentDeviceInfo();
    const deviceId = getOrCreateDeviceId();
    return {
      deviceId,
      deviceLabel: device.label,
      deviceIcon: device.icon,
      user: {
        id: deviceId,
        name: device.shortName,
        deviceLabel: device.label,
        deviceIcon: device.icon,
        totalXp: 0,
        dailyXp: 0,
        dailyDate: today,
        streak: 1,
        lastActiveDate: today,
        updatedAt: Date.now()
      },
      peers: {}
    };
  }

  const state = {
    theme: 'light',
    mainCategory: 'main-words',
    grammarSubView: 'deck', // 'deck' | 'test'
    activeDeckId: 'deck-weather',
    mode: 'study', // 'study' | 'quiz' | 'match' | 'typing' | 'manage'
    filter: 'all', // 'all' | 'learning' | 'mastered'
    direction: 'kr-en', // 'kr-en' | 'en-kr'
    isFlipped: false,
    studyOrder: [],
    currentIndex: 0,
    decks: [],
    editingDeckId: null,
    bestTimesByDeck: {},
    bestWpmByDeck: {},
    ranking: createDefaultRankingState(),

    quiz: {
      direction: 'kr-en',
      questions: [],
      index: 0,
      score: 0,
      answered: false
    },

    match: {
      pairs: [],
      leftItems: [],
      rightItems: [],
      selectedLeftId: null,
      selectedRightId: null,
      matchedIds: new Set(),
      startTime: 0,
      timerStarted: false,
      elapsedSec: 0,
      timerHandle: null
    },

    typing: {
      queue: [],
      index: 0,
      timeLeft: 60,
      running: false,
      finished: false,
      timerHandle: null,
      wordsTyped: 0,
      correctChars: 0,
      totalChars: 0
    },

    grammarTest: {
      locked: false,
      selectedGrammarDeckId: 'all',
      selectedWordDeckId: 'all',
      currentPrompt: null,
      checkedCount: 0,
      correctCount: 0
    }
  };

  const els = {
    btnToggleMainCategory: document.getElementById('btn-toggle-main-category'),
    toggleCategoryIcon: document.getElementById('toggle-category-icon'),
    toggleCategoryText: document.getElementById('toggle-category-text'),
    syncStatusLabel: document.getElementById('sync-status-label'),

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

    deckTabsBar: document.getElementById('deck-tabs-bar'),
    btnScrollTabsLeft: document.getElementById('btn-scroll-tabs-left'),
    btnScrollTabsRight: document.getElementById('btn-scroll-tabs-right'),
    allTopicsMenuContainer: document.getElementById('all-topics-menu-container'),
    btnAllTopicsMenu: document.getElementById('btn-all-topics-menu'),
    allTopicsCountLabel: document.getElementById('all-topics-count-label'),
    allTopicsDropdown: document.getElementById('all-topics-dropdown'),
    btnAddTopic: document.getElementById('btn-add-topic'),
    activeDeckBanner: document.getElementById('active-deck-banner'),

    deckEmoji: document.getElementById('deck-emoji'),
    deckTitle: document.getElementById('deck-title'),
    deckStats: document.getElementById('deck-stats'),
    deckProgressBar: document.getElementById('deck-progress-bar'),
    btnRenameDeck: document.getElementById('btn-rename-deck'),
    btnDeleteDeckHeader: document.getElementById('btn-delete-deck-header'),

    btnModeStudy: document.getElementById('btn-mode-study'),
    btnModeQuiz: document.getElementById('btn-mode-quiz'),
    btnModeMatch: document.getElementById('btn-mode-match'),
    btnModeTyping: document.getElementById('btn-mode-typing'),
    btnModeManage: document.getElementById('btn-mode-manage'),

    viewStudy: document.getElementById('view-study'),
    countAll: document.getElementById('count-all'),
    countLearning: document.getElementById('count-learning'),
    countMastered: document.getElementById('count-mastered'),
    btnShuffleCards: document.getElementById('btn-shuffle-cards'),
    btnToggleDirection: document.getElementById('btn-toggle-direction'),

    flashcardStage: document.getElementById('flashcard-stage'),
    flashcardInner: document.getElementById('flashcard-inner'),
    cardFrontLang: document.getElementById('card-front-lang'),
    cardMasteredBadge: document.getElementById('card-mastered-badge'),
    btnSpeakFrontSlow: document.getElementById('btn-speak-front-slow'),
    btnSpeakFrontFast: document.getElementById('btn-speak-front-fast'),
    cardFrontText: document.getElementById('card-front-text'),
    cardFrontSub: document.getElementById('card-front-sub'),

    cardBackLang: document.getElementById('card-back-lang'),
    btnSpeakBackSlow: document.getElementById('btn-speak-back-slow'),
    btnSpeakBackFast: document.getElementById('btn-speak-back-fast'),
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
    quizAudioControls: document.getElementById('quiz-audio-controls'),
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
    typingSummaryContainer: document.getElementById('typing-summary-container'),
    typingResultWpm: document.getElementById('typing-result-wpm'),
    typingResultWords: document.getElementById('typing-result-words'),
    typingResultAcc: document.getElementById('typing-result-acc'),
    typingResultRecordMsg: document.getElementById('typing-result-record-msg'),
    btnTypingPlayAgain: document.getElementById('btn-typing-play-again'),

    viewManage: document.getElementById('view-manage'),
    formAddCard: document.getElementById('form-add-card'),
    btnToggleBulkAdd: document.getElementById('btn-toggle-bulk-add'),
    inputNewKr: document.getElementById('input-new-kr'),
    inputNewEn: document.getElementById('input-new-en'),
    inputNewNote: document.getElementById('input-new-note'),
    btnDeleteDeck: document.getElementById('btn-delete-deck'),
    bulkAddPanel: document.getElementById('bulk-add-panel'),
    btnCloseBulkAdd: document.getElementById('btn-close-bulk-add'),
    textareaBulkList: document.getElementById('textarea-bulk-list'),
    btnSubmitBulkList: document.getElementById('btn-submit-bulk-list'),
    manageCardsList: document.getElementById('manage-cards-list'),

    viewGrammarTest: document.getElementById('view-grammar-test'),
    practiceConfigCard: document.getElementById('practice-config-card'),
    btnGenerateSentence: document.getElementById('btn-generate-sentence'),
    selectGrammarPractice: document.getElementById('select-grammar-practice'),
    selectWordSourceDeck: document.getElementById('select-word-source-deck'),
    promptGrammarBadge: document.getElementById('prompt-grammar-badge'),
    promptVocabPills: document.getElementById('prompt-vocab-pills'),
    grammarTestScore: document.getElementById('grammar-test-score'),
    grammarEnglishPrompt: document.getElementById('grammar-english-prompt'),
    grammarPatternHint: document.getElementById('grammar-pattern-hint'),
    btnClearKoreanInput: document.getElementById('btn-clear-korean-input'),
    inputKoreanAnswer: document.getElementById('input-korean-answer'),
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

  let liveSyncPollHandle = null;

  function ensureDailyResetForProfiles() {
    const today = getTodayDateKey();
    const device = detectCurrentDeviceInfo();
    const deviceId = getOrCreateDeviceId();

    if (!state.ranking || !state.ranking.user) {
      // Migrate from legacy multi-profile state if present
      let legacyProfile = null;
      if (state.ranking && Array.isArray(state.ranking.profiles)) {
        legacyProfile =
          state.ranking.profiles.find((p) => p.id === state.ranking.activeProfileId) ||
          state.ranking.profiles[0];
      }
      state.ranking = createDefaultRankingState();
      if (legacyProfile) {
        if (legacyProfile.name && legacyProfile.name !== 'Me') {
          state.ranking.user.name = legacyProfile.name;
        }
        state.ranking.user.totalXp = legacyProfile.totalXp || 0;
        state.ranking.user.dailyXp = legacyProfile.dailyDate === today ? (legacyProfile.dailyXp || 0) : 0;
        state.ranking.user.streak = legacyProfile.streak || 1;
      }
    }

    state.ranking.deviceId = deviceId;
    state.ranking.deviceLabel = device.label;
    state.ranking.deviceIcon = device.icon;
    state.ranking.user.id = deviceId;
    state.ranking.user.deviceLabel = device.label;
    state.ranking.user.deviceIcon = device.icon;

    if (state.ranking.user.dailyDate !== today) {
      state.ranking.user.dailyXp = 0;
      state.ranking.user.dailyDate = today;
    }
    if (!state.ranking.user.lastActiveDate) {
      state.ranking.user.lastActiveDate = today;
    }
    if (!state.ranking.peers || typeof state.ranking.peers !== 'object') {
      state.ranking.peers = {};
    }

    Object.values(state.ranking.peers).forEach((peer) => {
      if (peer && peer.dailyDate !== today) {
        peer.dailyXp = 0;
        peer.dailyDate = today;
      }
    });
  }

  function getActivePlayerProfile() {
    ensureDailyResetForProfiles();
    return state.ranking.user;
  }

  function getRankTierForXp(xp) {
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

  function renderHeaderRankBadge() {
    const player = getActivePlayerProfile();
    const { current } = getRankTierForXp(player.totalXp);
    const devIcon = player.deviceIcon || detectDeviceInfo().icon;
    if (els.headerRankIcon) els.headerRankIcon.textContent = current.icon;
    if (els.headerRankXp) els.headerRankXp.textContent = `${devIcon} ${player.name}: ${player.dailyXp} XP`;
    if (els.headerRankIconMobile) els.headerRankIconMobile.textContent = devIcon;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = `${player.dailyXp} XP`;
  }

  function awardStudyXp(amount, reasonLabel) {
    if (!amount || amount <= 0) return;
    const player = getActivePlayerProfile();
    const today = getTodayDateKey();
    const prevTier = getRankTierForXp(player.totalXp).current;

    if (player.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      player.streak = player.lastActiveDate === yesterday ? (player.streak || 1) + 1 : 1;
      player.lastActiveDate = today;
    }

    player.dailyXp = (player.dailyXp || 0) + amount;
    player.totalXp = (player.totalXp || 0) + amount;
    player.updatedAt = Date.now();
    const newTier = getRankTierForXp(player.totalXp).current;

    saveState();
    renderHeaderRankBadge();
    pushDeviceScoreLive();

    if (newTier.level > prevTier.level) {
      showToast(`🎉 Rank Up! ${player.name} reached ${newTier.icon} ${newTier.title}!`);
    } else if (reasonLabel) {
      showToast(`✨ +${amount} XP (${player.name}) • ${reasonLabel}`);
    }
  }

  async function pushDeviceScoreLive() {
    try {
      const user = getActivePlayerProfile();
      const payload = {
        type: 'HANGUL_STUDIO_SCORE_V1',
        deviceId: user.id,
        name: user.name,
        deviceLabel: user.deviceLabel,
        deviceIcon: user.deviceIcon,
        dailyXp: user.dailyXp || 0,
        totalXp: user.totalXp || 0,
        streak: user.streak || 1,
        dailyDate: user.dailyDate || getTodayDateKey(),
        updatedAt: Date.now()
      };
      await fetch(LIVE_SYNC_TOPIC_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch (_) {}
  }

  async function pullLiveScoresFromCloud(showFeedback = false) {
    if (els.liveSyncStatusText) {
      els.liveSyncStatusText.textContent = 'Syncing live points across devices...';
    }
    try {
      const res = await fetch(`${LIVE_SYNC_TOPIC_URL}/json?poll=1&since=24h`, {
        cache: 'no-store'
      });
      if (!res.ok) throw new Error('Sync unreachable');
      const text = await res.text();
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      const myId = getActivePlayerProfile().id;
      const today = getTodayDateKey();
      let updatedPeers = 0;

      lines.forEach((line) => {
        try {
          const envelope = JSON.parse(line);
          if (!envelope || !envelope.message) return;
          const msg = JSON.parse(envelope.message);
          if (msg && msg.type === 'HANGUL_STUDIO_SCORE_V1' && msg.deviceId && msg.deviceId !== myId) {
            const existing = state.ranking.peers[msg.deviceId];
            if (!existing || (msg.updatedAt || 0) >= (existing.updatedAt || 0)) {
              state.ranking.peers[msg.deviceId] = {
                id: msg.deviceId,
                name: msg.name || msg.deviceLabel || 'Student',
                deviceLabel: msg.deviceLabel || 'Device',
                deviceIcon: msg.deviceIcon || '📱',
                dailyXp: msg.dailyDate === today ? (msg.dailyXp || 0) : 0,
                totalXp: msg.totalXp || 0,
                streak: msg.streak || 1,
                dailyDate: today,
                updatedAt: msg.updatedAt || Date.now()
              };
              updatedPeers += 1;
            }
          }
        } catch (_) {}
      });

      saveState();
      if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
        renderRankingModal();
      }
      if (els.liveSyncStatusText) {
        const peerCount = Object.keys(state.ranking.peers).length;
        els.liveSyncStatusText.textContent =
          peerCount > 0
            ? `Live synced • ${peerCount + 1} active device${peerCount + 1 > 1 ? 's' : ''} connected`
            : 'Live synced • Share GitHub link to compete live!';
      }
      if (showFeedback) {
        showToast('Live leaderboard synced!');
      }
    } catch (_) {
      if (els.liveSyncStatusText) {
        els.liveSyncStatusText.textContent = 'Offline mode • Scores saved on this device';
      }
    }
  }

  function getCombinedDailyLeaderboard() {
    ensureDailyResetForProfiles();
    const me = state.ranking.user;
    const entries = [
      {
        id: me.id,
        name: me.name,
        deviceLabel: me.deviceLabel || 'This Device',
        deviceIcon: me.deviceIcon || '💻',
        dailyXp: me.dailyXp || 0,
        totalXp: me.totalXp || 0,
        streak: me.streak || 1,
        isCurrent: true
      }
    ];

    Object.values(state.ranking.peers || {}).forEach((peer) => {
      if (!peer || peer.id === me.id) return;
      entries.push({
        id: peer.id,
        name: peer.name,
        deviceLabel: peer.deviceLabel || 'Device',
        deviceIcon: peer.deviceIcon || '📱',
        dailyXp: peer.dailyXp || 0,
        totalXp: peer.totalXp || 0,
        streak: peer.streak || 1,
        isCurrent: false
      });
    });

    entries.sort((a, b) => {
      if (b.dailyXp !== a.dailyXp) return b.dailyXp - a.dailyXp;
      return b.totalXp - a.totalXp;
    });
    return entries;
  }

  function renderRankingModal() {
    const activePlayer = getActivePlayerProfile();
    const { current, next } = getRankTierForXp(activePlayer.totalXp);
    const leaderboard = getCombinedDailyLeaderboard();
    const myRankIndex = leaderboard.findIndex((e) => e.isCurrent);

    if (els.rankingDateSubtitle) {
      els.rankingDateSubtitle.textContent = `Today (${getTodayDateKey()}) • 1 Device = 1 User`;
    }

    if (els.detectedDeviceIcon) {
      els.detectedDeviceIcon.textContent = activePlayer.deviceIcon || '💻';
    }
    if (els.detectedDeviceLabel) {
      els.detectedDeviceLabel.textContent = `Detected Device: ${activePlayer.deviceLabel}`;
    }

    if (els.rankCardBadge) els.rankCardBadge.textContent = current.icon;
    if (els.rankCardTier) els.rankCardTier.textContent = `${activePlayer.name} • Lv.${current.level} ${current.title}`;
    if (els.rankCardXpLabel) {
      els.rankCardXpLabel.textContent = `Today: ${activePlayer.dailyXp} XP • All-Time: ${activePlayer.totalXp} XP • 🔥 ${activePlayer.streak || 1}d streak`;
    }
    if (els.rankCardPosition) {
      els.rankCardPosition.textContent = `#${myRankIndex + 1} Today`;
    }
    if (els.inputUserNickname) {
      els.inputUserNickname.value = activePlayer.name;
    }

    if (next) {
      const span = next.minXp - current.minXp;
      const gained = activePlayer.totalXp - current.minXp;
      const pct = Math.max(0, Math.min(100, Math.round((gained / span) * 100)));
      if (els.rankNextLabel) els.rankNextLabel.textContent = `Next rank: ${next.icon} ${next.title}`;
      if (els.rankNextXp) els.rankNextXp.textContent = `${activePlayer.totalXp} / ${next.minXp} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = `${pct}%`;
    } else {
      if (els.rankNextLabel) els.rankNextLabel.textContent = 'Maximum Rank Achieved!';
      if (els.rankNextXp) els.rankNextXp.textContent = `${activePlayer.totalXp} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = '100%';
    }

    if (els.dailyLeaderCrown) {
      const top = leaderboard[0];
      els.dailyLeaderCrown.textContent = top && top.dailyXp > 0 ? `👑 Leader: ${top.name} (${top.dailyXp} XP)` : '';
    }

    if (els.rankingLeaderboardList) {
      els.rankingLeaderboardList.innerHTML = '';
      leaderboard.forEach((entry, idx) => {
        const tier = getRankTierForXp(entry.totalXp).current;
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
        const row = document.createElement('div');
        row.className = entry.isCurrent
          ? 'flex items-center justify-between gap-3 p-3 rounded-xl bg-indigo-50 border border-indigo-200'
          : 'flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80';

        row.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 text-center text-sm font-bold">${medal}</span>
            <span class="text-lg">${tier.icon}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-bold text-slate-900 truncate">
                ${entry.name}
                <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 ml-1">${entry.deviceIcon} ${entry.deviceLabel}</span>
                ${entry.isCurrent ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white ml-1">THIS DEVICE</span>' : ''}
              </p>
              <p class="text-[11px] text-slate-500 font-medium">${tier.title} • All-time ${entry.totalXp} XP • 🔥 ${entry.streak}d</p>
            </div>
          </div>
          <div class="text-right shrink-0">
            <span class="text-xs sm:text-sm font-bold text-indigo-700">${entry.dailyXp} XP</span>
            <p class="text-[10px] text-slate-400 font-bold">TODAY</p>
          </div>
        `;
        els.rankingLeaderboardList.appendChild(row);
      });
    }
  }

  function migrateSplitGrammarDecks(decksList) {
    if (!Array.isArray(decksList)) return decksList;
    const result = [];
    decksList.forEach((deck) => {
      const titleLower = (deck.title || '').toLowerCase();
      const isCombinedDeck =
        deck.id === 'grammar-essential-particles' &&
        (titleLower.includes('tense') || (Array.isArray(deck.cards) && deck.cards.some((c) => /았|었|거예요|아\/어요/.test(c.kr || ''))));

      if (isCombinedDeck) {
        const particleCards = [];
        const tenseCards = [];
        (deck.cards || []).forEach((card) => {
          const raw = `${card.kr || ''} ${card.en || ''}`.toLowerCase();
          if (/았|었|거예요|아\s*\/\s*어요|tense|past|present|future/.test(raw)) {
            tenseCards.push(card);
          } else {
            particleCards.push(card);
          }
        });

        result.push({
          id: 'grammar-essential-particles',
          category: 'main-grammar',
          emoji: '📐',
          title: 'Essential Particles',
          cards: particleCards.length > 0 ? particleCards : DEFAULT_GRAMMAR_DECKS[0].cards
        });

        result.push({
          id: 'grammar-tenses',
          category: 'main-grammar',
          emoji: '⏳',
          title: 'Tenses',
          cards: tenseCards.length > 0 ? tenseCards : DEFAULT_GRAMMAR_DECKS[1].cards
        });
      } else {
        result.push(deck);
      }
    });

    const hasGrammarDecks = result.some((d) => d.category === 'main-grammar');
    if (!hasGrammarDecks) {
      result.push(...JSON.parse(JSON.stringify(DEFAULT_GRAMMAR_DECKS)));
    }
    const hasQuizWordsDeck = result.some(
      (d) =>
        d.category === 'main-words' &&
        (d.id === 'deck-quiz-words' || (d.title || '').trim().toLowerCase() === 'quiz words' || (d.title || '').trim().toLowerCase() === 'quiz')
    );
    if (!hasQuizWordsDeck) {
      result.push({
        id: 'deck-quiz-words',
        category: 'main-words',
        emoji: '📝',
        title: 'Quiz Words',
        cards: []
      });
    }
    return result;
  }

  function loadState() {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const oldKey of LEGACY_KEYS) {
        const legacyRaw = localStorage.getItem(oldKey);
        if (legacyRaw) {
          raw = legacyRaw;
          break;
        }
      }
    }

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.decks) && parsed.decks.length > 0) {
          state.decks = migrateSplitGrammarDecks(parsed.decks);
          state.theme = parsed.theme === 'dark' ? 'dark' : 'light';
          state.mainCategory = parsed.mainCategory || 'main-words';
          state.activeDeckId = parsed.activeDeckId || state.decks[0].id;
          state.bestTimesByDeck = parsed.bestTimesByDeck || {};
          state.bestWpmByDeck = parsed.bestWpmByDeck || {};
          if (parsed.ranking) {
            state.ranking = parsed.ranking;
          }
          ensureDailyResetForProfiles();
          saveState();
          return;
        }
      } catch (e) {
        console.warn('Could not parse saved state, loading defaults.', e);
      }
    }

    state.decks = [
      ...JSON.parse(JSON.stringify(DEFAULT_WORD_DECKS)),
      ...JSON.parse(JSON.stringify(DEFAULT_GRAMMAR_DECKS))
    ];
    state.activeDeckId = state.decks[0].id;
    saveState();
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          mainCategory: state.mainCategory,
          activeDeckId: state.activeDeckId,
          bestTimesByDeck: state.bestTimesByDeck,
          bestWpmByDeck: state.bestWpmByDeck,
          ranking: state.ranking,
          decks: state.decks
        })
      );
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  function getDecksInActiveCategory() {
    return state.decks.filter((d) => d.category === state.mainCategory);
  }

  function getActiveDeck() {
    const categoryDecks = getDecksInActiveCategory();
    let deck = categoryDecks.find((d) => d.id === state.activeDeckId);
    if (!deck && categoryDecks.length > 0) {
      deck = categoryDecks[0];
      state.activeDeckId = deck.id;
    }
    return deck || null;
  }

  function ensureActiveDeckExists() {
    const categoryDecks = getDecksInActiveCategory();
    if (categoryDecks.length === 0) {
      const fallback = {
        id: 'deck-' + Date.now(),
        category: state.mainCategory,
        emoji: state.mainCategory === 'main-grammar' ? '📐' : '📚',
        title: state.mainCategory === 'main-grammar' ? 'New Grammar' : 'New Topic',
        cards: []
      };
      state.decks.push(fallback);
      state.activeDeckId = fallback.id;
    } else if (!categoryDecks.some((d) => d.id === state.activeDeckId)) {
      state.activeDeckId = categoryDecks[0].id;
    }
  }

  function getFilteredCards(deck) {
    if (!deck) return [];
    if (state.filter === 'learning') return deck.cards.filter((c) => !c.mastered);
    if (state.filter === 'mastered') return deck.cards.filter((c) => c.mastered);
    return deck.cards;
  }

  function rebuildStudyOrder(shuffle = false) {
    const deck = getActiveDeck();
    const filtered = getFilteredCards(deck);
    const ids = filtered.map((c) => c.id);
    state.studyOrder = shuffle ? shuffleArray(ids) : ids;
    state.currentIndex = 0;
    state.isFlipped = false;
  }

  function getCurrentStudyCard() {
    const deck = getActiveDeck();
    if (!deck || state.studyOrder.length === 0) return null;
    const cardId = state.studyOrder[state.currentIndex];
    return deck.cards.find((c) => c.id === cardId) || null;
  }

  let preferredKoreanVoice = null;
  function loadKoreanVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    preferredKoreanVoice =
      voices.find((v) => v.lang.toLowerCase().includes('ko') && v.name.toLowerCase().includes('google')) ||
      voices.find((v) => v.lang.toLowerCase().includes('ko') && v.name.toLowerCase().includes('natural')) ||
      voices.find((v) => v.lang.toLowerCase().includes('ko')) ||
      null;
  }

  if ('speechSynthesis' in window) {
    loadKoreanVoice();
    window.speechSynthesis.onvoiceschanged = loadKoreanVoice;
  }

  function speakKorean(text, rate = 1.0) {
    if (!text) return;
    if (!('speechSynthesis' in window)) {
      showToast('Audio pronunciation is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/\//g, ', ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ko-KR';
    utterance.rate = rate;
    if (preferredKoreanVoice) {
      utterance.voice = preferredKoreanVoice;
    }
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 40);
  }

  function isGrammarTestActive() {
    return state.mainCategory === 'main-grammar' && state.grammarSubView === 'test';
  }

  function renderHeaderCategoryToggle() {
    const wordCount = state.decks.filter((d) => d.category === 'main-words').length;
    const grammarCount = state.decks.filter((d) => d.category === 'main-grammar').length;

    if (state.mainCategory === 'main-words') {
      if (els.toggleCategoryIcon) els.toggleCategoryIcon.textContent = '📐';
      if (els.toggleCategoryText) els.toggleCategoryText.textContent = `Grammar (${grammarCount})`;
    } else {
      if (els.toggleCategoryIcon) els.toggleCategoryIcon.textContent = '📚';
      if (els.toggleCategoryText) els.toggleCategoryText.textContent = `Words (${wordCount})`;
    }
  }

  let isDraggingTabs = false;
  let hasDraggedTabs = false;
  let dragStartX = 0;
  let dragStartScrollLeft = 0;

  function renderDeckTabs() {
    if (!els.deckTabsBar) return;
    const decks = getDecksInActiveCategory();
    els.deckTabsBar.innerHTML = '';
    if (els.allTopicsDropdown) els.allTopicsDropdown.innerHTML = '';
    if (els.allTopicsCountLabel) {
      els.allTopicsCountLabel.textContent = `All (${decks.length})`;
    }

    const selectDeck = (deckId) => {
      state.activeDeckId = deckId;
      if (state.mainCategory === 'main-grammar') {
        state.grammarSubView = 'deck';
        if (state.mode === 'typing') {
          stopTypingTimer();
          state.mode = 'study';
        }
      }
      rebuildStudyOrder(false);
      if (state.mode === 'quiz') {
        startDeckQuiz();
      } else if (state.mode === 'match') {
        startSpeedMatchGame();
      } else if (state.mode === 'typing') {
        startTypingTest();
      }
      saveState();
      renderAll();
    };

    if (state.mainCategory === 'main-grammar') {
      const testTab = document.createElement('button');
      testTab.type = 'button';
      const activeTest = state.grammarSubView === 'test';
      testTab.className = activeTest
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer';
      testTab.innerHTML = '<span>✍️</span><span>Sentence Test</span>';
      testTab.addEventListener('click', () => {
        if (hasDraggedTabs) return;
        state.grammarSubView = 'test';
        renderAll();
      });
      els.deckTabsBar.appendChild(testTab);

      if (els.allTopicsDropdown) {
        const dropTest = document.createElement('button');
        dropTest.type = 'button';
        dropTest.className = activeTest
          ? 'w-full px-3.5 py-2 text-left text-xs font-bold bg-indigo-50 text-indigo-700 flex items-center justify-between cursor-pointer'
          : 'w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer';
        dropTest.innerHTML = '<span>✍️ Sentence Test</span>';
        dropTest.addEventListener('click', () => {
          state.grammarSubView = 'test';
          els.allTopicsDropdown.classList.add('hidden');
          renderAll();
        });
        els.allTopicsDropdown.appendChild(dropTest);
      }
    }

    decks.forEach((deck) => {
      const isSelected =
        deck.id === state.activeDeckId &&
        (state.mainCategory === 'main-words' ||
          (state.mainCategory === 'main-grammar' && state.grammarSubView === 'deck'));

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs font-medium transition cursor-pointer';

      const iconHtml = deck.emoji && !titleStartsWithEmoji(deck.title) ? `<span>${deck.emoji}</span>` : '';
      btn.innerHTML = `${iconHtml}<span>${deck.title}</span><span class="opacity-70 text-[11px] tabular-nums">(${deck.cards.length})</span>`;
      btn.addEventListener('click', () => {
        if (hasDraggedTabs) return;
        selectDeck(deck.id);
      });
      els.deckTabsBar.appendChild(btn);

      if (isSelected) {
        setTimeout(() => {
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }, 10);
      }

      if (els.allTopicsDropdown) {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = isSelected
          ? 'w-full px-3.5 py-2 text-left text-xs font-bold bg-indigo-50 text-indigo-700 flex items-center justify-between gap-2 cursor-pointer'
          : 'w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer';
        item.innerHTML = `<span class="truncate">${iconHtml}${deck.title}</span><span class="text-[11px] opacity-65 shrink-0">(${deck.cards.length})</span>`;
        item.addEventListener('click', () => {
          els.allTopicsDropdown.classList.add('hidden');
          selectDeck(deck.id);
        });
        els.allTopicsDropdown.appendChild(item);
      }
    });
  }

  function renderActiveDeckBanner() {
    if (!els.activeDeckBanner) return;
    if (isGrammarTestActive()) {
      els.activeDeckBanner.classList.add('hidden');
      return;
    }
    els.activeDeckBanner.classList.remove('hidden');

    const deck = getActiveDeck();
    if (!deck) return;

    const total = deck.cards.length;
    const masteredCount = deck.cards.filter((c) => c.mastered).length;
    const pct = total === 0 ? 0 : Math.round((masteredCount / total) * 100);

    if (els.deckEmoji) {
      els.deckEmoji.textContent = getFirstGrapheme(deck.emoji || deck.title || '한');
    }
    if (els.deckTitle) els.deckTitle.textContent = deck.title;
    if (els.deckStats) els.deckStats.textContent = `${total} items • ${masteredCount} mastered (${pct}%)`;
    if (els.deckProgressBar) els.deckProgressBar.style.width = `${pct}%`;

    const isWordsMode = state.mainCategory === 'main-words';
    if (els.btnModeTyping) {
      if (isWordsMode) {
        els.btnModeTyping.classList.remove('hidden');
        els.btnModeTyping.style.display = '';
      } else {
        els.btnModeTyping.classList.add('hidden');
        els.btnModeTyping.style.display = 'none';
        if (state.mode === 'typing') {
          stopTypingTimer();
          state.mode = 'study';
        }
      }
    }

    const activeCls = 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center';
    const inactiveCls = 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
    if (els.btnModeStudy) els.btnModeStudy.className = state.mode === 'study' ? activeCls : inactiveCls;
    if (els.btnModeQuiz) els.btnModeQuiz.className = state.mode === 'quiz' ? activeCls : inactiveCls;
    if (els.btnModeMatch) els.btnModeMatch.className = state.mode === 'match' ? activeCls : inactiveCls;
    if (els.btnModeTyping) {
      els.btnModeTyping.className = !isWordsMode
        ? 'hidden'
        : state.mode === 'typing'
          ? activeCls
          : inactiveCls;
    }
    if (els.btnModeManage) els.btnModeManage.className = state.mode === 'manage' ? activeCls : inactiveCls;
  }

  function renderStudyView() {
    const deck = getActiveDeck();
    if (!deck) return;

    const total = deck.cards.length;
    const masteredCount = deck.cards.filter((c) => c.mastered).length;
    const learningCount = total - masteredCount;

    if (els.countAll) els.countAll.textContent = total;
    if (els.countLearning) els.countLearning.textContent = learningCount;
    if (els.countMastered) els.countMastered.textContent = masteredCount;

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const isActive = btn.dataset.filter === state.filter;
      btn.className = isActive
        ? 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
    });

    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent =
        state.direction === 'kr-en' ? '⇄ Korean → English' : '⇄ English → Korean';
    }

    const card = getCurrentStudyCard();
    if (!card) {
      if (els.flashcardStage) els.flashcardStage.classList.add('hidden');
      if (els.emptyStudyState) els.emptyStudyState.classList.remove('hidden');
      if (els.cardCounter) els.cardCounter.textContent = '0 / 0';
      return;
    }

    if (els.flashcardStage) els.flashcardStage.classList.remove('hidden');
    if (els.emptyStudyState) els.emptyStudyState.classList.add('hidden');
    if (els.cardCounter) els.cardCounter.textContent = `${state.currentIndex + 1} / ${state.studyOrder.length}`;

    if (els.flashcardInner) {
      if (state.isFlipped) {
        els.flashcardInner.classList.add('rotate-y-180');
      } else {
        els.flashcardInner.classList.remove('rotate-y-180');
      }
    }

    if (els.cardMasteredBadge) {
      if (card.mastered) {
        els.cardMasteredBadge.classList.remove('hidden');
      } else {
        els.cardMasteredBadge.classList.add('hidden');
      }
    }

    if (els.btnToggleMastered) {
      els.btnToggleMastered.textContent = card.mastered ? '↺ Unmark Mastered' : '✓ Mark Mastered';
      els.btnToggleMastered.className = card.mastered
        ? 'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition cursor-pointer text-center'
        : 'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-xs font-semibold transition cursor-pointer text-center';
    }

    if (state.direction === 'kr-en') {
      if (els.cardFrontLang) els.cardFrontLang.textContent = 'KOREAN';
      if (els.cardFrontText) els.cardFrontText.textContent = card.kr;
      if (els.cardFrontSub) els.cardFrontSub.textContent = '';

      if (els.cardBackLang) els.cardBackLang.textContent = 'ENGLISH MEANING';
      if (els.cardBackText) els.cardBackText.textContent = card.en;
      if (els.cardBackNote) {
        els.cardBackNote.textContent = card.note || '';
        els.cardBackNote.classList.toggle('hidden', !card.note);
      }
    } else {
      if (els.cardFrontLang) els.cardFrontLang.textContent = 'ENGLISH';
      if (els.cardFrontText) els.cardFrontText.textContent = card.en;
      if (els.cardFrontSub) els.cardFrontSub.textContent = '';

      if (els.cardBackLang) els.cardBackLang.textContent = 'KOREAN';
      if (els.cardBackText) els.cardBackText.textContent = card.kr;
      if (els.cardBackNote) {
        els.cardBackNote.textContent = card.note || '';
        els.cardBackNote.classList.toggle('hidden', !card.note);
      }
    }
  }

  /* ========================================================================
     Multiple-Choice Quiz Mode
     ======================================================================== */

  function startDeckQuiz() {
    const deck = getActiveDeck();
    const sourceCards = deck ? deck.cards : [];

    if (sourceCards.length === 0) {
      state.quiz.questions = [];
      renderQuizView();
      return;
    }

    const dirSetting = els.selectQuizDirection ? els.selectQuizDirection.value : state.quiz.direction;
    state.quiz.direction = dirSetting;

    const questionLimit = Math.min(10, sourceCards.length);
    const pool = shuffleArray(sourceCards).slice(0, questionLimit);

    state.quiz.questions = pool.map((targetCard) => {
      const qDir =
        dirSetting === 'mixed' ? (Math.random() < 0.5 ? 'kr-en' : 'en-kr') : dirSetting;

      // Pick distractors strictly from the selected topic tab
      const distractorsPool = deck.cards.filter((c) => c.id !== targetCard.id);
      const distractors = shuffleArray(distractorsPool).slice(0, 3);
      const choices = shuffleArray([targetCard, ...distractors]);

      return {
        targetCard,
        direction: qDir,
        choices
      };
    });

    state.quiz.index = 0;
    state.quiz.score = 0;
    state.quiz.answered = false;
    renderQuizView();
  }

  function renderQuizView() {
    const totalQ = state.quiz.questions.length;
    if (totalQ === 0) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.add('hidden');
      if (els.quizSummaryContainer) els.quizSummaryContainer.classList.remove('hidden');
      if (els.quizFinalScoreText) els.quizFinalScoreText.textContent = 'Add at least 2 items to this topic to start a quiz!';
      return;
    }

    if (state.quiz.index >= totalQ) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.add('hidden');
      if (els.quizSummaryContainer) els.quizSummaryContainer.classList.remove('hidden');
      const pct = Math.round((state.quiz.score / totalQ) * 100);
      if (els.quizFinalScoreText) {
        els.quizFinalScoreText.textContent = `You scored ${state.quiz.score} out of ${totalQ} (${pct}%)!`;
      }
      if (els.quizProgressBadge) els.quizProgressBadge.textContent = `Finished (${totalQ} / ${totalQ})`;
      if (els.quizScoreBadge) els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${totalQ}`;
      return;
    }

    if (els.quizQuestionContainer) els.quizQuestionContainer.classList.remove('hidden');
    if (els.quizSummaryContainer) els.quizSummaryContainer.classList.add('hidden');

    const currentQ = state.quiz.questions[state.quiz.index];
    if (els.quizProgressBadge) els.quizProgressBadge.textContent = `Question ${state.quiz.index + 1} / ${totalQ}`;
    if (els.quizScoreBadge) els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${state.quiz.index}`;

    if (currentQ.direction === 'kr-en') {
      if (els.quizPromptLabel) {
        els.quizPromptLabel.textContent = 'SELECT THE MATCHING ENGLISH MEANING';
      }
      if (els.quizQuestionText) els.quizQuestionText.textContent = currentQ.targetCard.kr;
      if (els.quizAudioControls) els.quizAudioControls.classList.remove('hidden');
    } else {
      if (els.quizPromptLabel) {
        els.quizPromptLabel.textContent = 'SELECT THE MATCHING KOREAN TERM';
      }
      if (els.quizQuestionText) els.quizQuestionText.textContent = currentQ.targetCard.en;
      if (els.quizAudioControls) els.quizAudioControls.classList.add('hidden');
    }

    if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.add('hidden');
    if (!els.quizOptionsGrid) return;
    els.quizOptionsGrid.innerHTML = '';

    currentQ.choices.forEach((choiceCard) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'w-full text-left px-4 py-3.5 rounded-xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 text-sm sm:text-base font-semibold text-slate-800 transition cursor-pointer';
      btn.textContent = currentQ.direction === 'kr-en' ? choiceCard.en : choiceCard.kr;
      if (currentQ.direction === 'en-kr') {
        btn.classList.add('font-kr');
      }

      btn.addEventListener('click', () => {
        if (state.quiz.answered) return;
        state.quiz.answered = true;
        const isCorrect = choiceCard.id === currentQ.targetCard.id;
        if (isCorrect) {
          state.quiz.score += 1;
          awardStudyXp(10, 'Quiz hit');
        }

        speakKorean(currentQ.targetCard.kr, 1.0);

        Array.from(els.quizOptionsGrid.children).forEach((b, idx) => {
          const c = currentQ.choices[idx];
          b.disabled = true;
          b.classList.remove('hover:bg-indigo-50/70', 'cursor-pointer');
          if (c.id === currentQ.targetCard.id) {
            b.className =
              'w-full text-left px-4 py-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-sm sm:text-base font-bold text-emerald-800 transition';
          } else if (c.id === choiceCard.id && !isCorrect) {
            b.className =
              'w-full text-left px-4 py-3.5 rounded-xl bg-rose-50 border-2 border-rose-500 text-sm sm:text-base font-bold text-rose-800 transition';
          } else {
            b.className =
              'w-full text-left px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base font-medium text-slate-400 opacity-60 transition';
          }
        });

        if (els.quizScoreBadge) els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${state.quiz.index + 1}`;
        if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.remove('hidden');
        if (els.quizFeedbackText) {
          if (isCorrect) {
            els.quizFeedbackText.className = 'text-xs sm:text-sm font-bold text-emerald-700';
            els.quizFeedbackText.textContent = `✓ Correct! ${currentQ.targetCard.kr} = ${currentQ.targetCard.en}`;
          } else {
            els.quizFeedbackText.className = 'text-xs sm:text-sm font-bold text-rose-700';
            els.quizFeedbackText.textContent = `✕ Answer: ${currentQ.targetCard.kr} = ${currentQ.targetCard.en}`;
          }
        }
      });

      els.quizOptionsGrid.appendChild(btn);
    });
  }

  /* ========================================================================
     Speed Match Game Mode (Timer Starts on First Card Tap)
     ======================================================================== */

  function stopMatchTimer() {
    if (state.match.timerHandle) {
      clearInterval(state.match.timerHandle);
      state.match.timerHandle = null;
    }
  }

  function startMatchTimerIfNeeded() {
    if (state.match.timerStarted || state.match.timerHandle) return;
    state.match.timerStarted = true;
    state.match.startTime = performance.now();
    state.match.timerHandle = setInterval(() => {
      state.match.elapsedSec = (performance.now() - state.match.startTime) / 1000;
      if (els.matchTimerBadge) {
        els.matchTimerBadge.textContent = `⏱️ ${state.match.elapsedSec.toFixed(1)}s`;
      }
    }, 100);
  }

  function startSpeedMatchGame() {
    stopMatchTimer();
    const deck = getActiveDeck();
    if (!deck || deck.cards.length < 2) {
      state.match.pairs = [];
      renderMatchView();
      return;
    }

    const roundCards = shuffleArray(deck.cards).slice(0, Math.min(6, deck.cards.length));
    state.match.pairs = roundCards;
    state.match.leftItems = shuffleArray(roundCards.map((c) => ({ id: c.id, text: c.kr })));
    state.match.rightItems = shuffleArray(roundCards.map((c) => ({ id: c.id, text: c.en })));
    state.match.selectedLeftId = null;
    state.match.selectedRightId = null;
    state.match.matchedIds = new Set();
    state.match.timerStarted = false;
    state.match.elapsedSec = 0;

    if (els.matchTimerBadge) {
      els.matchTimerBadge.textContent = '⏱️ 0.0s';
    }

    renderMatchView();
  }

  function checkMatchSelection() {
    const leftId = state.match.selectedLeftId;
    const rightId = state.match.selectedRightId;
    if (!leftId || !rightId) return;

    if (leftId === rightId) {
      state.match.matchedIds.add(leftId);
      state.match.selectedLeftId = null;
      state.match.selectedRightId = null;

      if (state.match.matchedIds.size === state.match.pairs.length) {
        stopMatchTimer();
        const finalSec = Number(state.match.elapsedSec.toFixed(1));
        const deck = getActiveDeck();
        if (deck) {
          const prevBest = state.bestTimesByDeck[deck.id];
          if (!prevBest || finalSec < prevBest) {
            state.bestTimesByDeck[deck.id] = finalSec;
            saveState();
          }
        }
        awardStudyXp(25, `Speed Match cleared (${finalSec}s)`);
      }
      renderMatchView();
    } else {
      const wrongLeft = leftId;
      const wrongRight = rightId;
      state.match.selectedLeftId = null;
      state.match.selectedRightId = null;
      renderMatchView(wrongLeft, wrongRight);
      setTimeout(() => {
        renderMatchView();
      }, 360);
    }
  }

  function renderMatchView(wrongLeftId = null, wrongRightId = null) {
    const deck = getActiveDeck();
    const totalPairs = state.match.pairs.length;

    if (deck && state.bestTimesByDeck[deck.id]) {
      if (els.matchBestBadge) {
        els.matchBestBadge.textContent = `🏆 Best: ${state.bestTimesByDeck[deck.id]}s`;
        els.matchBestBadge.classList.remove('hidden');
      }
    } else if (els.matchBestBadge) {
      els.matchBestBadge.classList.add('hidden');
    }

    if (totalPairs < 2) {
      if (els.matchBoardContainer) els.matchBoardContainer.classList.add('hidden');
      if (els.matchSummaryContainer) els.matchSummaryContainer.classList.remove('hidden');
      if (els.matchFinalTimeText) els.matchFinalTimeText.textContent = 'Add at least 2 items to this topic to play Speed Match!';
      return;
    }

    if (state.match.matchedIds.size >= totalPairs) {
      if (els.matchBoardContainer) els.matchBoardContainer.classList.add('hidden');
      if (els.matchSummaryContainer) els.matchSummaryContainer.classList.remove('hidden');
      const finalSec = state.match.elapsedSec.toFixed(1);
      const bestText = deck && state.bestTimesByDeck[deck.id] ? ` (Personal Best: ${state.bestTimesByDeck[deck.id]}s)` : '';
      if (els.matchFinalTimeText) {
        els.matchFinalTimeText.textContent = `You matched all ${totalPairs} pairs in ${finalSec} seconds!${bestText}`;
      }
      if (els.matchPairsBadge) els.matchPairsBadge.textContent = `Matched: ${totalPairs} / ${totalPairs}`;
      return;
    }

    if (els.matchBoardContainer) els.matchBoardContainer.classList.remove('hidden');
    if (els.matchSummaryContainer) els.matchSummaryContainer.classList.add('hidden');
    if (els.matchPairsBadge) els.matchPairsBadge.textContent = `Matched: ${state.match.matchedIds.size} / ${totalPairs}`;

    if (els.matchColKr) {
      els.matchColKr.innerHTML = '';
      state.match.leftItems.forEach((item) => {
        const isMatched = state.match.matchedIds.has(item.id);
        const isSelected = state.match.selectedLeftId === item.id;
        const isWrong = wrongLeftId === item.id;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = isMatched;
        btn.textContent = item.text;

        if (isMatched) {
          btn.className =
            'font-kr w-full px-3 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm sm:text-base font-bold text-emerald-700 opacity-50 transition';
        } else if (isWrong) {
          btn.className =
            'font-kr w-full px-3 py-3 rounded-xl bg-rose-50 border-2 border-rose-500 text-sm sm:text-base font-bold text-rose-700 transition';
        } else if (isSelected) {
          btn.className =
            'font-kr w-full px-3 py-3 rounded-xl bg-indigo-600 border-2 border-indigo-600 text-sm sm:text-base font-bold text-white transition cursor-pointer';
        } else {
          btn.className =
            'font-kr w-full px-3 py-3 rounded-xl bg-slate-50 hover:bg-indigo-50/80 border border-slate-200 text-sm sm:text-base font-bold text-slate-900 transition cursor-pointer';
        }

        btn.addEventListener('click', () => {
          if (isMatched) return;
          startMatchTimerIfNeeded();
          speakKorean(item.text, 1.0);
          state.match.selectedLeftId = state.match.selectedLeftId === item.id ? null : item.id;
          renderMatchView();
          checkMatchSelection();
        });

        els.matchColKr.appendChild(btn);
      });
    }

    if (els.matchColEn) {
      els.matchColEn.innerHTML = '';
      state.match.rightItems.forEach((item) => {
        const isMatched = state.match.matchedIds.has(item.id);
        const isSelected = state.match.selectedRightId === item.id;
        const isWrong = wrongRightId === item.id;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = isMatched;
        btn.textContent = item.text;

        if (isMatched) {
          btn.className =
            'w-full px-3 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-700 opacity-50 transition';
        } else if (isWrong) {
          btn.className =
            'w-full px-3 py-3 rounded-xl bg-rose-50 border-2 border-rose-500 text-xs sm:text-sm font-bold text-rose-700 transition';
        } else if (isSelected) {
          btn.className =
            'w-full px-3 py-3 rounded-xl bg-purple-600 border-2 border-purple-600 text-xs sm:text-sm font-bold text-white transition cursor-pointer';
        } else {
          btn.className =
            'w-full px-3 py-3 rounded-xl bg-slate-50 hover:bg-purple-50/80 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 transition cursor-pointer';
        }

        btn.addEventListener('click', () => {
          if (isMatched) return;
          startMatchTimerIfNeeded();
          state.match.selectedRightId = state.match.selectedRightId === item.id ? null : item.id;
          renderMatchView();
          checkMatchSelection();
        });

        els.matchColEn.appendChild(btn);
      });
    }
  }

  /* ========================================================================
     1-Minute Korean Typing Test (Words Mode Only)
     ======================================================================== */

  function stopTypingTimer() {
    if (state.typing.timerHandle) {
      clearInterval(state.typing.timerHandle);
      state.typing.timerHandle = null;
    }
  }

  function cleanKoreanTypingTarget(rawKr) {
    if (!rawKr) return '';
    return rawKr.split('/')[0].replace(/\(.*?\)/g, '').trim();
  }

  function startTypingTest() {
    stopTypingTimer();
    const deck = getActiveDeck();
    const cards = deck && Array.isArray(deck.cards) ? deck.cards : [];
    const queue = [];
    if (cards.length > 0) {
      while (queue.length < 80) {
        queue.push(...shuffleArray(cards));
      }
    }

    state.typing.queue = queue;
    state.typing.index = 0;
    state.typing.timeLeft = 60;
    state.typing.running = false;
    state.typing.finished = false;
    state.typing.wordsTyped = 0;
    state.typing.correctChars = 0;
    state.typing.totalChars = 0;

    if (els.inputTypingBox) {
      els.inputTypingBox.value = '';
      els.inputTypingBox.disabled = false;
    }

    renderTypingView();
  }

  function startTypingCountdownIfNeeded() {
    if (state.typing.running || state.typing.finished) return;
    state.typing.running = true;
    state.typing.timerHandle = setInterval(() => {
      state.typing.timeLeft -= 1;
      if (state.typing.timeLeft <= 0) {
        state.typing.timeLeft = 0;
        finishTypingTest();
      } else {
        updateTypingLiveStats();
      }
    }, 1000);
  }

  function updateTypingLiveStats() {
    const elapsedSec = Math.max(1, 60 - state.typing.timeLeft);
    const wpm = state.typing.running || state.typing.finished
      ? Math.round((state.typing.wordsTyped * 60) / elapsedSec)
      : 0;
    const acc = state.typing.totalChars > 0
      ? Math.max(0, Math.min(100, Math.round((state.typing.correctChars / state.typing.totalChars) * 100)))
      : 100;

    if (els.typingTimerBadge) els.typingTimerBadge.textContent = `⏱️ ${state.typing.timeLeft}s`;
    if (els.typingWpmBadge) els.typingWpmBadge.textContent = `⚡ ${wpm} WPM`;
    if (els.typingAccBadge) els.typingAccBadge.textContent = `🎯 ${acc}% Acc`;
  }

  function finishTypingTest() {
    stopTypingTimer();
    state.typing.running = false;
    state.typing.finished = true;
    if (els.inputTypingBox) els.inputTypingBox.disabled = true;

    const finalWpm = state.typing.wordsTyped;
    const acc = state.typing.totalChars > 0
      ? Math.max(0, Math.min(100, Math.round((state.typing.correctChars / state.typing.totalChars) * 100)))
      : 100;

    const deck = getActiveDeck();
    let recordMsg = `You typed ${finalWpm} Korean words in 60 seconds!`;
    if (deck) {
      const prevBest = state.bestWpmByDeck[deck.id] || 0;
      if (finalWpm > prevBest) {
        state.bestWpmByDeck[deck.id] = finalWpm;
        saveState();
        recordMsg = `🎉 New Personal Record for ${deck.title}: ${finalWpm} WPM!`;
      } else if (prevBest > 0) {
        recordMsg = `Personal Best for ${deck.title}: ${prevBest} WPM`;
      }
    }

    if (finalWpm > 0) {
      awardStudyXp(30, `Typing Race (${finalWpm} WPM)`);
    }

    if (els.typingResultWpm) els.typingResultWpm.textContent = `${finalWpm} WPM`;
    if (els.typingResultWords) els.typingResultWords.textContent = `${finalWpm}`;
    if (els.typingResultAcc) els.typingResultAcc.textContent = `${acc}%`;
    if (els.typingResultRecordMsg) els.typingResultRecordMsg.textContent = recordMsg;

    renderTypingView();
  }

  function renderTypingView() {
    const deck = getActiveDeck();
    if (deck && state.bestWpmByDeck[deck.id]) {
      if (els.typingBestBadge) {
        els.typingBestBadge.textContent = `🏆 Best: ${state.bestWpmByDeck[deck.id]} WPM`;
        els.typingBestBadge.classList.remove('hidden');
      }
    } else if (els.typingBestBadge) {
      els.typingBestBadge.classList.add('hidden');
    }

    updateTypingLiveStats();

    if (state.typing.queue.length === 0) {
      if (els.typingArenaContainer) els.typingArenaContainer.classList.add('hidden');
      if (els.typingSummaryContainer) els.typingSummaryContainer.classList.remove('hidden');
      if (els.typingResultRecordMsg) els.typingResultRecordMsg.textContent = 'Add words to this topic first to play the 1-minute typing test!';
      return;
    }

    if (state.typing.finished) {
      if (els.typingArenaContainer) els.typingArenaContainer.classList.add('hidden');
      if (els.typingSummaryContainer) els.typingSummaryContainer.classList.remove('hidden');
      return;
    }

    if (els.typingArenaContainer) els.typingArenaContainer.classList.remove('hidden');
    if (els.typingSummaryContainer) els.typingSummaryContainer.classList.add('hidden');

    const currentCard = state.typing.queue[state.typing.index];
    const targetKr = cleanKoreanTypingTarget(currentCard.kr);
    const typedVal = els.inputTypingBox ? els.inputTypingBox.value.trim() : '';

    if (els.typingTargetKr) {
      if (!typedVal) {
        els.typingTargetKr.textContent = targetKr;
      } else {
        let html = '';
        for (let i = 0; i < targetKr.length; i++) {
          const ch = targetKr[i];
          if (i < typedVal.length) {
            if (typedVal[i] === ch) {
              html += `<span class="text-emerald-600">${ch}</span>`;
            } else {
              html += `<span class="text-rose-600 underline">${ch}</span>`;
            }
          } else {
            html += `<span>${ch}</span>`;
          }
        }
        els.typingTargetKr.innerHTML = html;
      }
    }

    if (els.typingTargetEn) {
      els.typingTargetEn.textContent = currentCard.note
        ? `${currentCard.en} (${currentCard.note})`
        : currentCard.en;
    }

    if (els.typingQueueStrip) {
      els.typingQueueStrip.innerHTML = '';
      const upcoming = state.typing.queue.slice(state.typing.index, state.typing.index + 8);
      upcoming.forEach((c, idx) => {
        const pill = document.createElement('span');
        const cleanWord = cleanKoreanTypingTarget(c.kr);
        pill.className =
          idx === 0
            ? 'font-kr px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs sm:text-sm font-bold'
            : 'font-kr px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-600';
        pill.textContent = cleanWord;
        els.typingQueueStrip.appendChild(pill);
      });
    }
  }

  function handleTypingInput(forceSubmit = false) {
    if (state.typing.finished || state.typing.queue.length === 0 || !els.inputTypingBox) return;
    const rawVal = els.inputTypingBox.value;
    if (rawVal.length > 0) {
      startTypingCountdownIfNeeded();
    }

    const currentCard = state.typing.queue[state.typing.index];
    const targetKr = cleanKoreanTypingTarget(currentCard.kr);
    const cleanedInput = rawVal.trim();

    if (cleanedInput === targetKr || (forceSubmit && cleanedInput.length > 0)) {
      state.typing.totalChars += Math.max(targetKr.length, cleanedInput.length);
      if (cleanedInput === targetKr) {
        state.typing.wordsTyped += 1;
        state.typing.correctChars += targetKr.length;
      } else {
        let matched = 0;
        for (let i = 0; i < Math.min(targetKr.length, cleanedInput.length); i++) {
          if (targetKr[i] === cleanedInput[i]) matched += 1;
        }
        state.typing.correctChars += matched;
      }

      state.typing.index = (state.typing.index + 1) % state.typing.queue.length;
      els.inputTypingBox.value = '';
    }

    renderTypingView();
  }

  /* ========================================================================
     Manage / List & Add View
     ======================================================================== */

  function renderManageView() {
    const deck = getActiveDeck();
    if (!deck || !els.manageCardsList) return;

    els.manageCardsList.innerHTML = '';
    if (deck.cards.length === 0) {
      els.manageCardsList.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">
          No items in this topic yet. Add one above or paste a full list!
        </div>
      `;
      return;
    }

    deck.cards.forEach((card) => {
      const row = document.createElement('div');
      row.className =
        'bg-white border border-slate-200/90 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-2xs';

      row.innerHTML = `
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="font-kr text-base sm:text-lg font-bold text-slate-900 truncate">${card.kr}</span>
            ${card.mastered ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Mastered</span>' : ''}
          </div>
          <p class="text-xs sm:text-sm font-medium text-slate-600 truncate">${card.en}</p>
          ${card.note ? `<p class="text-[11px] text-slate-400 truncate mt-0.5">${card.note}</p>` : ''}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-action="slow" class="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs flex items-center justify-center cursor-pointer" title="Slow">🐢</button>
          <button type="button" data-action="fast" class="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs flex items-center justify-center cursor-pointer" title="Fast">🐇</button>
          <button type="button" data-action="delete" class="w-8 h-8 rounded-lg bg-slate-50 hover:bg-rose-50 border border-slate-200 text-rose-500 text-xs font-bold flex items-center justify-center cursor-pointer" title="Delete">✕</button>
        </div>
      `;

      row.querySelector('[data-action="slow"]').addEventListener('click', () => speakKorean(card.kr, 0.45));
      row.querySelector('[data-action="fast"]').addEventListener('click', () => speakKorean(card.kr, 1.0));
      row.querySelector('[data-action="delete"]').addEventListener('click', () => {
        deck.cards = deck.cards.filter((c) => c.id !== card.id);
        rebuildStudyOrder(false);
        saveState();
        renderAll();
        showToast('Removed item.');
      });

      els.manageCardsList.appendChild(row);
    });
  }

  /* ========================================================================
     Grammar Sentence Test View
     ======================================================================== */

  function populateGrammarTestSelectors() {
    if (!els.selectGrammarPractice || !els.selectWordSourceDeck) return;
    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const wordDecks = state.decks.filter((d) => d.category === 'main-words');

    const prevGrammarVal = els.selectGrammarPractice.value || state.grammarTest.selectedGrammarDeckId;
    els.selectGrammarPractice.innerHTML = '';

    const allGramOpt = document.createElement('option');
    allGramOpt.value = 'all';
    allGramOpt.textContent = 'All Grammar Rules (Mixed)';
    els.selectGrammarPractice.appendChild(allGramOpt);

    grammarDecks.forEach((gDeck) => {
      const optGroup = document.createElement('optgroup');
      optGroup.label = `${gDeck.emoji || '📐'} ${gDeck.title}`;

      const deckOpt = document.createElement('option');
      deckOpt.value = `deck:${gDeck.id}`;
      deckOpt.textContent = `All in ${gDeck.title} (${gDeck.cards.length})`;
      optGroup.appendChild(deckOpt);

      gDeck.cards.forEach((c) => {
        const cOpt = document.createElement('option');
        cOpt.value = `card:${gDeck.id}:${c.id}`;
        cOpt.textContent = `${c.kr} — ${c.en}`;
        optGroup.appendChild(cOpt);
      });

      els.selectGrammarPractice.appendChild(optGroup);
    });

    if (Array.from(els.selectGrammarPractice.options).some((o) => o.value === prevGrammarVal)) {
      els.selectGrammarPractice.value = prevGrammarVal;
    }

    const prevWordVal = els.selectWordSourceDeck.value || state.grammarTest.selectedWordDeckId;
    els.selectWordSourceDeck.innerHTML = '';

    const allWordsOpt = document.createElement('option');
    allWordsOpt.value = 'all';
    allWordsOpt.textContent = `All Words Topics (${wordDecks.reduce((acc, d) => acc + d.cards.length, 0)} words)`;
    els.selectWordSourceDeck.appendChild(allWordsOpt);

    wordDecks.forEach((wDeck) => {
      const opt = document.createElement('option');
      opt.value = wDeck.id;
      opt.textContent = `${wDeck.emoji || '📚'} ${wDeck.title} (${wDeck.cards.length})`;
      els.selectWordSourceDeck.appendChild(opt);
    });

    if (Array.from(els.selectWordSourceDeck.options).some((o) => o.value === prevWordVal)) {
      els.selectWordSourceDeck.value = prevWordVal;
    }
  }

  function updateGrammarLockUI() {
    const locked = state.grammarTest.locked;
    if (els.selectGrammarPractice) els.selectGrammarPractice.disabled = locked;
    if (els.selectWordSourceDeck) els.selectWordSourceDeck.disabled = locked;
    if (els.btnGenerateSentence) els.btnGenerateSentence.disabled = locked;

    if (els.practiceConfigCard) {
      if (locked) {
        els.practiceConfigCard.classList.add('opacity-65');
        if (els.btnFinishGrammarPractice) els.btnFinishGrammarPractice.classList.remove('hidden');
      } else {
        els.practiceConfigCard.classList.remove('opacity-65');
        if (els.btnFinishGrammarPractice) els.btnFinishGrammarPractice.classList.add('hidden');
      }
    }
  }

  function generateNewGrammarSentence() {
    if (!window.KoreanGrammarEngine) {
      showToast('Grammar engine is still loading.');
      return;
    }

    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const wordDecks = state.decks.filter((d) => d.category === 'main-words');

    const gVal = els.selectGrammarPractice ? els.selectGrammarPractice.value : 'all';
    let grammarPool = [];
    if (gVal.startsWith('card:')) {
      const [, dId, cId] = gVal.split(':');
      const deck = grammarDecks.find((d) => d.id === dId);
      const card = deck ? deck.cards.find((c) => c.id === cId) : null;
      if (deck && card) grammarPool.push({ deck, card });
    } else if (gVal.startsWith('deck:')) {
      const dId = gVal.slice(5);
      const deck = grammarDecks.find((d) => d.id === dId);
      if (deck) deck.cards.forEach((card) => grammarPool.push({ deck, card }));
    }

    if (grammarPool.length === 0) {
      grammarDecks.forEach((deck) => deck.cards.forEach((card) => grammarPool.push({ deck, card })));
    }

    const wVal = els.selectWordSourceDeck ? els.selectWordSourceDeck.value : 'all';
    const allWordCards = [];
    wordDecks.forEach((d) => {
      d.cards.forEach((c) => allWordCards.push({ ...c, _deckTitle: d.title }));
    });

    let primaryWordCards = allWordCards;
    let selectedDeckTitle = 'All Words';
    if (wVal !== 'all') {
      const chosenWDeck = wordDecks.find((d) => d.id === wVal);
      if (chosenWDeck && chosenWDeck.cards.length > 0) {
        primaryWordCards = chosenWDeck.cards.map((c) => ({ ...c, _deckTitle: chosenWDeck.title }));
        selectedDeckTitle = chosenWDeck.title;
      }
    }

    const promptObj = window.KoreanGrammarEngine.buildSentencePrompt(
      grammarPool,
      primaryWordCards,
      allWordCards,
      selectedDeckTitle
    );

    state.grammarTest.currentPrompt = promptObj;
    state.grammarTest.locked = true;
    updateGrammarLockUI();

    if (els.promptGrammarBadge) els.promptGrammarBadge.textContent = `📐 ${promptObj.grammarPattern}`;
    if (els.promptVocabPills) {
      els.promptVocabPills.innerHTML = '';
      (promptObj.usedWords || []).forEach((w) => {
        const pill = document.createElement('span');
        pill.className = 'px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-semibold';
        pill.textContent = w;
        els.promptVocabPills.appendChild(pill);
      });
    }

    if (els.grammarEnglishPrompt) els.grammarEnglishPrompt.textContent = promptObj.englishSentence;
    if (els.grammarPatternHint) {
      els.grammarPatternHint.textContent = promptObj.grammarExample
        ? `Hint: ${promptObj.grammarExample}`
        : `Focus pattern: ${promptObj.grammarPattern}`;
    }

    if (els.inputKoreanAnswer) {
      els.inputKoreanAnswer.value = '';
      els.inputKoreanAnswer.focus();
    }
    if (els.grammarFeedbackBox) els.grammarFeedbackBox.classList.add('hidden');
  }

  function checkCurrentKoreanAnswer() {
    if (!state.grammarTest.currentPrompt || !window.KoreanGrammarEngine) {
      generateNewGrammarSentence();
      return;
    }

    const userInput = els.inputKoreanAnswer ? els.inputKoreanAnswer.value : '';
    const result = window.KoreanGrammarEngine.evaluateUserKoreanTranslation(
      state.grammarTest.currentPrompt,
      userInput
    );

    state.grammarTest.checkedCount += 1;
    if (result.allCorrect) {
      state.grammarTest.correctCount += 1;
      awardStudyXp(20, 'Sentence Test passed');
    }

    if (els.grammarTestScore) {
      els.grammarTestScore.textContent = `📊 ${state.grammarTest.correctCount} / ${state.grammarTest.checkedCount} passed`;
    }

    if (els.grammarFeedbackBox) {
      els.grammarFeedbackBox.classList.remove('hidden');
      els.grammarFeedbackBox.className = result.allCorrect
        ? 'rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 space-y-3'
        : 'rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 space-y-3';
    }

    if (els.feedbackStatusBadge) {
      els.feedbackStatusBadge.textContent = result.allCorrect ? '✓ Great Korean Sentence!' : '💡 Compare With Model Answer';
      els.feedbackStatusBadge.className = result.allCorrect
        ? 'text-xs font-bold px-3 py-1 rounded-lg bg-emerald-600 text-white'
        : 'text-xs font-bold px-3 py-1 rounded-lg bg-amber-500 text-white';
    }

    if (els.feedbackGrammarRule) els.feedbackGrammarRule.textContent = state.grammarTest.currentPrompt.grammarDeckTitle;

    if (els.feedbackDiagnosticsList) {
      els.feedbackDiagnosticsList.innerHTML = '';
      result.diagnostics.forEach((d) => {
        const line = document.createElement('p');
        line.className = d.ok ? 'font-semibold text-emerald-800' : 'font-semibold text-amber-900';
        line.textContent = `${d.ok ? '✓' : '•'} ${d.text}`;
        els.feedbackDiagnosticsList.appendChild(line);
      });
    }

    if (els.feedbackModelKorean) els.feedbackModelKorean.textContent = state.grammarTest.currentPrompt.modelKorean;
    if (els.feedbackModelBreakdown) {
      els.feedbackModelBreakdown.textContent = `Key targets: ${state.grammarTest.currentPrompt.expectedTokens.join(' • ')}`;
    }
  }

  function renderGrammarTestView() {
    populateGrammarTestSelectors();
    updateGrammarLockUI();
  }

  function renderAll() {
    ensureActiveDeckExists();
    renderHeaderCategoryToggle();
    renderHeaderRankBadge();
    renderDeckTabs();
    renderActiveDeckBanner();

    if (isGrammarTestActive()) {
      stopMatchTimer();
      stopTypingTimer();
      if (els.viewStudy) els.viewStudy.classList.add('hidden');
      if (els.viewQuiz) els.viewQuiz.classList.add('hidden');
      if (els.viewMatch) els.viewMatch.classList.add('hidden');
      if (els.viewTyping) els.viewTyping.classList.add('hidden');
      if (els.viewManage) els.viewManage.classList.add('hidden');
      if (els.viewGrammarTest) els.viewGrammarTest.classList.remove('hidden');
      renderGrammarTestView();
      return;
    }

    if (els.viewGrammarTest) els.viewGrammarTest.classList.add('hidden');
    if (els.viewStudy) els.viewStudy.classList.toggle('hidden', state.mode !== 'study');
    if (els.viewQuiz) els.viewQuiz.classList.toggle('hidden', state.mode !== 'quiz');
    if (els.viewMatch) els.viewMatch.classList.toggle('hidden', state.mode !== 'match');
    if (els.viewTyping) els.viewTyping.classList.toggle('hidden', state.mode !== 'typing');
    if (els.viewManage) els.viewManage.classList.toggle('hidden', state.mode !== 'manage');

    if (state.mode !== 'match') stopMatchTimer();
    if (state.mode !== 'typing') stopTypingTimer();

    if (state.mode === 'study') {
      const deck = getActiveDeck();
      if (deck && state.studyOrder.length === 0 && deck.cards.length > 0) {
        rebuildStudyOrder(false);
      }
      renderStudyView();
    } else if (state.mode === 'quiz') {
      renderQuizView();
    } else if (state.mode === 'match') {
      renderMatchView();
    } else if (state.mode === 'typing') {
      renderTypingView();
    } else if (state.mode === 'manage') {
      renderManageView();
    }
  }

  function normalizeDeckCategory(deck) {
    if (!deck) return deck;
    if (deck.category === 'main-words' || deck.category === 'main-grammar') {
      return {
        ...deck,
        cards: Array.isArray(deck.cards) ? deck.cards : []
      };
    }
    const rawCat = (deck.category || '').toLowerCase();
    const rawTitle = (deck.title || '').toLowerCase();
    const isGrammar =
      rawCat.includes('grammar') ||
      (deck.id || '').toLowerCase().includes('grammar') ||
      /grammar|particle|tense/.test(rawTitle);
    return {
      ...deck,
      category: isGrammar ? 'main-grammar' : 'main-words',
      cards: Array.isArray(deck.cards) ? deck.cards : []
    };
  }

  function decodeBase64Utf8(base64Str) {
    const clean = (base64Str || '').replace(/\s+/g, '');
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  }

  function extractDecksArray(payload) {
    if (!payload) return null;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.decks)) return payload.decks;
    if (typeof payload.content === 'string' && payload.encoding === 'base64') {
      try {
        const decoded = JSON.parse(decodeBase64Utf8(payload.content));
        if (Array.isArray(decoded)) return decoded;
        if (decoded && Array.isArray(decoded.decks)) return decoded.decks;
      } catch (_) {
        return null;
      }
    }
    return null;
  }

  async function syncFromGitHub() {
    if (els.syncStatusLabel) els.syncStatusLabel.textContent = 'Syncing with GitHub...';
    const bust = Date.now();

    try {
      let incomingDecks = null;
      let syncedFileName = 'deck.json';

      for (const fileName of GITHUB_DECKS_PATHS) {
        const localSiteUrl = `./${fileName}?t=${bust}`;
        const apiUrl = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${fileName}?ref=${GITHUB_BRANCH}`;
        const rawUrl = `https://raw.githubusercontent.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/${GITHUB_BRANCH}/${fileName}?t=${bust}`;

        try {
          const apiRes = await fetch(apiUrl, { cache: 'no-store' });
          if (apiRes.ok) {
            const apiJson = await apiRes.json();
            incomingDecks = extractDecksArray(apiJson);
          }
        } catch (_) {}

        if (!incomingDecks || incomingDecks.length === 0) {
          try {
            const rawRes = await fetch(rawUrl, { cache: 'no-store' });
            if (rawRes.ok) {
              const rawJson = await rawRes.json();
              incomingDecks = extractDecksArray(rawJson);
            }
          } catch (_) {}
        }

        if (!incomingDecks || incomingDecks.length === 0) {
          try {
            const siteRes = await fetch(localSiteUrl, { cache: 'no-store' });
            if (siteRes.ok) {
              const siteJson = await siteRes.json();
              incomingDecks = extractDecksArray(siteJson);
            }
          } catch (_) {}
        }

        if (Array.isArray(incomingDecks) && incomingDecks.length > 0) {
          syncedFileName = fileName;
          break;
        }
      }

      if (!Array.isArray(incomingDecks) || incomingDecks.length === 0) {
        throw new Error('No decks found in deck.json or decks.json');
      }

      const masteredMap = new Map();
      const localDeckById = new Map();
      const localDeckByTitle = new Map();

      state.decks.forEach((d) => {
        localDeckById.set(d.id, d);
        localDeckByTitle.set(`${d.category}::${(d.title || '').trim().toLowerCase()}`, d);
        (d.cards || []).forEach((c) => {
          if (c.mastered) masteredMap.set(`${c.kr}::${c.en}`, true);
        });
      });

      const normalizedIncoming = migrateSplitGrammarDecks(
        incomingDecks.map(normalizeDeckCategory)
      );
      const matchedLocalIds = new Set();

      const merged = normalizedIncoming.map((remoteDeck) => {
        const titleKey = `${remoteDeck.category}::${(remoteDeck.title || '').trim().toLowerCase()}`;
        const localMatch = localDeckById.get(remoteDeck.id) || localDeckByTitle.get(titleKey);
        if (localMatch) {
          matchedLocalIds.add(localMatch.id);
        }

        const remoteCards = (remoteDeck.cards || []).map((c) => ({
          ...c,
          mastered: masteredMap.has(`${c.kr}::${c.en}`) ? true : Boolean(c.mastered)
        }));

        if (localMatch && Array.isArray(localMatch.cards)) {
          const remoteCardKeys = new Set(remoteCards.map((c) => `${(c.kr || '').trim()}::${(c.en || '').trim().toLowerCase()}`));
          localMatch.cards.forEach((lc) => {
            const k = `${(lc.kr || '').trim()}::${(lc.en || '').trim().toLowerCase()}`;
            if (!remoteCardKeys.has(k)) {
              remoteCards.push(lc);
            }
          });
        }

        return {
          ...remoteDeck,
          cards: remoteCards
        };
      });

      let localOnlyCount = 0;
      state.decks.forEach((localDeck) => {
        if (!matchedLocalIds.has(localDeck.id)) {
          merged.push(localDeck);
          localOnlyCount += 1;
        }
      });

      state.decks = merged;
      ensureActiveDeckExists();
      rebuildStudyOrder(false);
      saveState();
      renderAll();

      const extraNote = localOnlyCount > 0 ? ` + ${localOnlyCount} local tab` : '';
      if (els.syncStatusLabel) {
        els.syncStatusLabel.textContent = `Synced ${syncedFileName} (${state.decks.length} topics${extraNote})`;
      }
      showToast(`Synced ${state.decks.length} topics from GitHub (${syncedFileName})!`);
    } catch (err) {
      if (els.syncStatusLabel) els.syncStatusLabel.textContent = 'Local storage active (GitHub sync offline)';
      showToast('Using local data (GitHub deck.json not reachable).');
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
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported deck.json!');
  }

  function handleImportJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        const importedDecks = Array.isArray(parsed) ? parsed : parsed.decks;
        if (!Array.isArray(importedDecks) || importedDecks.length === 0) {
          throw new Error('Invalid JSON structure');
        }
        state.decks = migrateSplitGrammarDecks(importedDecks.map(normalizeDeckCategory));
        ensureActiveDeckExists();
        rebuildStudyOrder(false);
        saveState();
        renderAll();
        showToast(`Imported ${state.decks.length} topics!`);
      } catch (err) {
        showToast('Could not import JSON file.');
      }
    };
    reader.readAsText(file);
  }

  function parseAndAddBulkList(rawText) {
    const deck = getActiveDeck();
    if (!deck) return;
    const lines = rawText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      showToast('Paste at least one line first.');
      return;
    }

    const existingSet = new Set(deck.cards.map((c) => `${c.kr.trim()}::${c.en.trim().toLowerCase()}`));
    let added = 0;
    let skipped = 0;

    lines.forEach((line, idx) => {
      const parts = line.split(/\s+-\s+|\t|\|/).map((p) => p.trim());
      if (parts.length < 2 || !parts[0] || !parts[1]) return;

      const kr = parts[0];
      const en = parts[1];
      const note = parts.slice(2).join(' - ');
      const key = `${kr}::${en.toLowerCase()}`;

      if (existingSet.has(key)) {
        skipped += 1;
        return;
      }

      existingSet.add(key);
      deck.cards.push({
        id: `card-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        kr,
        en,
        note,
        mastered: false
      });
      added += 1;
    });

    rebuildStudyOrder(false);
    saveState();
    renderAll();
    if (els.textareaBulkList) els.textareaBulkList.value = '';
    if (els.bulkAddPanel) els.bulkAddPanel.classList.add('hidden');
    showToast(`Added ${added} items${skipped > 0 ? ` (${skipped} duplicates skipped)` : ''}!`);
  }

  function openTopicModal(deckToEdit = null) {
    state.editingDeckId = deckToEdit ? deckToEdit.id : null;
    if (els.topicModalTitle) els.topicModalTitle.textContent = deckToEdit ? 'Rename Topic' : 'New Topic';
    if (els.inputTopicEmoji) els.inputTopicEmoji.value = deckToEdit ? deckToEdit.emoji || '📚' : '📚';
    if (els.inputTopicName) els.inputTopicName.value = deckToEdit ? deckToEdit.title : '';
    if (els.topicModal) els.topicModal.classList.remove('hidden');
    if (els.inputTopicName) els.inputTopicName.focus();
  }

  function closeTopicModal() {
    if (els.topicModal) els.topicModal.classList.add('hidden');
    state.editingDeckId = null;
  }

  function deleteCurrentActiveDeck() {
    const deck = getActiveDeck();
    if (!deck) return;
    const categoryDecks = getDecksInActiveCategory();
    if (categoryDecks.length <= 1) {
      showToast('Keep at least one topic in this section.');
      return;
    }
    state.decks = state.decks.filter((d) => d.id !== deck.id);
    ensureActiveDeckExists();
    rebuildStudyOrder(false);
    saveState();
    renderAll();
    showToast(`Deleted "${deck.title}".`);
  }

  function bindEvents() {
    els.btnToggleMainCategory?.addEventListener('click', () => {
      stopMatchTimer();
      stopTypingTimer();
      state.mainCategory = state.mainCategory === 'main-words' ? 'main-grammar' : 'main-words';
      state.wordsSubView = 'deck';
      state.grammarSubView = 'deck';
      state.mode = 'study';
      state.filter = 'all';
      state.isFlipped = false;
      state.studyOrder = [];
      ensureActiveDeckExists();
      rebuildStudyOrder(false);
      saveState();
      renderAll();
    });

    els.btnDataMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!els.dataDropdownPanel) return;
      const isHidden = els.dataDropdownPanel.classList.toggle('hidden');
      els.btnDataMenu.setAttribute('aria-expanded', String(!isHidden));
    });

    document.addEventListener('click', (e) => {
      if (els.dataMenuContainer && !els.dataMenuContainer.contains(e.target)) {
        els.dataDropdownPanel?.classList.add('hidden');
        els.btnDataMenu?.setAttribute('aria-expanded', 'false');
      }
      if (els.allTopicsMenuContainer && !els.allTopicsMenuContainer.contains(e.target)) {
        els.allTopicsDropdown?.classList.add('hidden');
      }
    });

    els.btnScrollTabsLeft?.addEventListener('click', () => {
      if (!els.deckTabsBar) return;
      els.deckTabsBar.scrollLeft -= 240;
    });

    els.btnScrollTabsRight?.addEventListener('click', () => {
      if (!els.deckTabsBar) return;
      els.deckTabsBar.scrollLeft += 240;
    });

    els.deckTabsBar?.addEventListener('wheel', (e) => {
      if (!els.deckTabsBar) return;
      if (e.deltaY !== 0) {
        e.preventDefault();
        els.deckTabsBar.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    els.deckTabsBar?.addEventListener('mousedown', (e) => {
      if (!els.deckTabsBar) return;
      isDraggingTabs = true;
      hasDraggedTabs = false;
      dragStartX = e.pageX - els.deckTabsBar.offsetLeft;
      dragStartScrollLeft = els.deckTabsBar.scrollLeft;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDraggingTabs || !els.deckTabsBar) return;
      const x = e.pageX - els.deckTabsBar.offsetLeft;
      const walk = x - dragStartX;
      if (Math.abs(walk) > 4) {
        hasDraggedTabs = true;
        els.deckTabsBar.scrollLeft = dragStartScrollLeft - walk;
      }
    });

    window.addEventListener('mouseup', () => {
      if (!isDraggingTabs) return;
      isDraggingTabs = false;
      setTimeout(() => {
        hasDraggedTabs = false;
      }, 40);
    });

    els.btnAllTopicsMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      els.allTopicsDropdown?.classList.toggle('hidden');
    });

    els.btnSyncGithub?.addEventListener('click', () => {
      els.dataDropdownPanel?.classList.add('hidden');
      syncFromGitHub();
    });

    els.btnExportJson?.addEventListener('click', () => {
      els.dataDropdownPanel?.classList.add('hidden');
      exportDecksJson();
    });

    els.inputImportJson?.addEventListener('change', (e) => {
      els.dataDropdownPanel?.classList.add('hidden');
      if (e.target.files && e.target.files[0]) {
        handleImportJsonFile(e.target.files[0]);
        e.target.value = '';
      }
    });

    els.btnToggleTheme?.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      saveState();
    });

    const openRankingModal = () => {
      renderRankingModal();
      els.rankingModal?.classList.remove('hidden');
      pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
    };
    els.btnOpenRanking?.addEventListener('click', openRankingModal);
    els.btnOpenRankingMobile?.addEventListener('click', openRankingModal);

    els.btnForceLiveSync?.addEventListener('click', () => {
      pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(true));
    });

    els.btnCloseRankingModal?.addEventListener('click', () => {
      els.rankingModal?.classList.add('hidden');
    });

    els.rankingModal?.addEventListener('click', (e) => {
      if (e.target === els.rankingModal) {
        els.rankingModal.classList.add('hidden');
      }
    });

    els.btnSaveNickname?.addEventListener('click', () => {
      const val = (els.inputUserNickname?.value || '').trim();
      if (!val) return;
      const activePlayer = getActivePlayerProfile();
      activePlayer.name = val;
      activePlayer.updatedAt = Date.now();
      saveState();
      renderHeaderRankBadge();
      renderRankingModal();
      pushDeviceScoreLive();
      showToast(`Saved name "${val}" on this ${activePlayer.deviceLabel}!`);
    });

    els.rankingModal?.addEventListener('click', (e) => {
      if (e.target === els.rankingModal) {
        clearInterval(liveSyncPollHandle);
        els.rankingModal.classList.add('hidden');
      }
    });

    els.btnAddPlayerProfile?.addEventListener('click', () => {
      const idx = state.ranking.profiles.length + 1;
      const today = getTodayDateKey();
      const dev = detectDeviceInfo();
      const newProfile = {
        id: `player-${Date.now()}`,
        name: `Player ${idx}`,
        deviceType: dev.type,
        deviceIcon: dev.icon,
        totalXp: 0,
        dailyXp: 0,
        dailyDate: today,
        streak: 1,
        lastActiveDate: today
      };
      state.ranking.profiles.push(newProfile);
      state.ranking.activeProfileId = newProfile.id;
      saveState();
      renderHeaderRankBadge();
      renderRankingModal();
      syncLiveLeaderboard(true);
      showToast(`Added & switched to ${newProfile.name}!`);
    });

    els.btnSaveNickname?.addEventListener('click', () => {
      const val = (els.inputUserNickname?.value || '').trim();
      if (!val) return;
      const activePlayer = getActivePlayerProfile();
      activePlayer.name = val;
      saveState();
      renderHeaderRankBadge();
      renderRankingModal();
      syncLiveLeaderboard(false);
    });

    els.btnForceLiveSync?.addEventListener('click', () => {
      syncLiveLeaderboard(false);
    });

    els.btnSaveLiveRoom?.addEventListener('click', () => {
      const room = (els.inputLiveRoomCode?.value || '').trim();
      if (!room) {
        showToast('Enter a shared room name.');
        return;
      }
      state.ranking.roomCode = room;
      saveState();
      syncLiveLeaderboard(false);
    });

    els.btnAddTopic?.addEventListener('click', () => openTopicModal(null));
    els.btnRenameDeck?.addEventListener('click', () => openTopicModal(getActiveDeck()));
    els.btnDeleteDeckHeader?.addEventListener('click', deleteCurrentActiveDeck);
    els.btnDeleteDeck?.addEventListener('click', deleteCurrentActiveDeck);

    els.btnCancelTopicModal?.addEventListener('click', closeTopicModal);
    els.btnSaveTopicModal?.addEventListener('click', () => {
      const name = (els.inputTopicName?.value || '').trim();
      const emoji = (els.inputTopicEmoji?.value || '').trim() || '📚';
      if (!name) {
        showToast('Please enter a topic name.');
        return;
      }

      if (state.editingDeckId) {
        const deck = state.decks.find((d) => d.id === state.editingDeckId);
        if (deck) {
          deck.title = name;
          deck.emoji = emoji;
        }
      } else {
        const newDeck = {
          id: 'deck-' + Date.now(),
          category: state.mainCategory,
          emoji,
          title: name,
          cards: []
        };
        state.decks.push(newDeck);
        state.activeDeckId = newDeck.id;
        state.grammarSubView = 'deck';
        rebuildStudyOrder(false);
      }

      closeTopicModal();
      saveState();
      renderAll();
      showToast(`Saved "${name}"!`);
    });

    els.btnModeStudy?.addEventListener('click', () => {
      state.mode = 'study';
      renderAll();
    });

    els.btnModeQuiz?.addEventListener('click', () => {
      state.mode = 'quiz';
      startDeckQuiz();
      renderAll();
    });

    els.btnModeMatch?.addEventListener('click', () => {
      state.mode = 'match';
      startSpeedMatchGame();
      renderAll();
    });

    els.btnModeTyping?.addEventListener('click', () => {
      if (state.mainCategory !== 'main-words') return;
      state.mode = 'typing';
      startTypingTest();
      renderAll();
      setTimeout(() => els.inputTypingBox?.focus(), 40);
    });

    els.btnModeManage?.addEventListener('click', () => {
      state.mode = 'manage';
      renderAll();
    });

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        rebuildStudyOrder(false);
        renderStudyView();
      });
    });

    els.btnShuffleCards?.addEventListener('click', () => {
      rebuildStudyOrder(true);
      renderStudyView();
      showToast('Shuffled cards!');
    });

    els.btnToggleDirection?.addEventListener('click', () => {
      state.direction = state.direction === 'kr-en' ? 'en-kr' : 'kr-en';
      state.isFlipped = false;
      renderStudyView();
    });

    els.flashcardStage?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      state.isFlipped = !state.isFlipped;
      renderStudyView();
    });

    let touchStartX = 0;
    let touchStartY = 0;
    els.flashcardStage?.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length === 0) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    els.flashcardStage?.addEventListener('touchend', (e) => {
      if (!e.changedTouches || e.changedTouches.length === 0 || state.studyOrder.length === 0) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) {
          state.currentIndex = (state.currentIndex + 1) % state.studyOrder.length;
        } else {
          state.currentIndex = (state.currentIndex - 1 + state.studyOrder.length) % state.studyOrder.length;
        }
        state.isFlipped = false;
        renderStudyView();
      }
    }, { passive: true });

    const speakCurrentCard = (rate) => {
      const card = getCurrentStudyCard();
      if (card) speakKorean(card.kr, rate);
    };

    els.btnSpeakFrontSlow?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakCurrentCard(0.45);
    });
    els.btnSpeakFrontFast?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakCurrentCard(1.0);
    });
    els.btnSpeakBackSlow?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakCurrentCard(0.45);
    });
    els.btnSpeakBackFast?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakCurrentCard(1.0);
    });

    els.btnPrevCard?.addEventListener('click', () => {
      if (state.studyOrder.length === 0) return;
      state.currentIndex = (state.currentIndex - 1 + state.studyOrder.length) % state.studyOrder.length;
      state.isFlipped = false;
      renderStudyView();
    });

    els.btnNextCard?.addEventListener('click', () => {
      if (state.studyOrder.length === 0) return;
      state.currentIndex = (state.currentIndex + 1) % state.studyOrder.length;
      state.isFlipped = false;
      renderStudyView();
    });

    els.btnToggleMastered?.addEventListener('click', () => {
      const card = getCurrentStudyCard();
      if (!card) return;
      const wasMastered = card.mastered;
      card.mastered = !card.mastered;
      if (!wasMastered && card.mastered) {
        awardStudyXp(15, `Mastered "${card.kr}"`);
      }
      saveState();
      renderActiveDeckBanner();
      renderStudyView();
    });

    els.selectQuizDirection?.addEventListener('change', startDeckQuiz);
    els.btnRestartQuiz?.addEventListener('click', startDeckQuiz);
    els.btnQuizPlayAgain?.addEventListener('click', startDeckQuiz);
    els.btnQuizNext?.addEventListener('click', () => {
      state.quiz.index += 1;
      state.quiz.answered = false;
      renderQuizView();
    });

    els.btnQuizSpeakSlow?.addEventListener('click', () => {
      const q = state.quiz.questions[state.quiz.index];
      if (q) speakKorean(q.targetCard.kr, 0.45);
    });

    els.btnQuizSpeakFast?.addEventListener('click', () => {
      const q = state.quiz.questions[state.quiz.index];
      if (q) speakKorean(q.targetCard.kr, 1.0);
    });

    els.btnRestartMatch?.addEventListener('click', startSpeedMatchGame);
    els.btnMatchPlayAgain?.addEventListener('click', startSpeedMatchGame);

    els.btnRestartTyping?.addEventListener('click', () => {
      startTypingTest();
      setTimeout(() => els.inputTypingBox?.focus(), 30);
    });
    els.btnTypingPlayAgain?.addEventListener('click', () => {
      startTypingTest();
      setTimeout(() => els.inputTypingBox?.focus(), 30);
    });
    els.btnTypingSpeakFast?.addEventListener('click', () => {
      const c = state.typing.queue[state.typing.index];
      if (c) speakKorean(cleanKoreanTypingTarget(c.kr), 1.0);
    });
    els.inputTypingBox?.addEventListener('input', () => handleTypingInput(false));
    els.inputTypingBox?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleTypingInput(true);
      }
    });

    els.formAddCard?.addEventListener('submit', (e) => {
      e.preventDefault();
      const deck = getActiveDeck();
      if (!deck) return;
      const kr = (els.inputNewKr?.value || '').trim();
      const en = (els.inputNewEn?.value || '').trim();
      const note = (els.inputNewNote?.value || '').trim();
      if (!kr || !en) return;

      deck.cards.push({
        id: 'card-' + Date.now(),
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
      showToast(`Added "${kr}"!`);
    });

    els.btnToggleBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.toggle('hidden');
    });

    els.btnCloseBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.add('hidden');
    });

    els.btnSubmitBulkList?.addEventListener('click', () => {
      parseAndAddBulkList(els.textareaBulkList?.value || '');
    });

    els.btnGenerateSentence?.addEventListener('click', generateNewGrammarSentence);
    els.btnNextGrammarPrompt?.addEventListener('click', generateNewGrammarSentence);
    els.btnCheckKoreanAnswer?.addEventListener('click', checkCurrentKoreanAnswer);
    els.btnClearKoreanInput?.addEventListener('click', () => {
      if (els.inputKoreanAnswer) {
        els.inputKoreanAnswer.value = '';
        els.inputKoreanAnswer.focus();
      }
    });

    els.btnFinishGrammarPractice?.addEventListener('click', () => {
      state.grammarTest.locked = false;
      updateGrammarLockUI();
      showToast('Unlocked practice settings.');
    });

    els.btnSpeakModelSlow?.addEventListener('click', () => {
      if (state.grammarTest.currentPrompt) {
        speakKorean(state.grammarTest.currentPrompt.modelKorean, 0.45);
      }
    });

    els.btnSpeakModelFast?.addEventListener('click', () => {
      if (state.grammarTest.currentPrompt) {
        speakKorean(state.grammarTest.currentPrompt.modelKorean, 1.0);
      }
    });

    els.inputKoreanAnswer?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        checkCurrentKoreanAnswer();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (state.mode !== 'study' || isGrammarTestActive()) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (!els.topicModal?.classList.contains('hidden') || !els.rankingModal?.classList.contains('hidden')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        state.isFlipped = !state.isFlipped;
        renderStudyView();
      } else if (e.code === 'ArrowRight') {
        els.btnNextCard?.click();
      } else if (e.code === 'ArrowLeft') {
        els.btnPrevCard?.click();
      }
    });
  }

  function init() {
    loadState();
    applyTheme(state.theme);
    ensureActiveDeckExists();
    rebuildStudyOrder(false);
    bindEvents();
    renderAll();
    syncFromGitHub();
    pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
  }

  init();
})();
