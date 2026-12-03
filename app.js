(function () {
  'use strict';
  const STORAGE_KEY = 'korean_flashcards_grammar_studio_v4';
  const THEME_KEY = 'korean_flashcards_theme_v1';
  const LOCAL_DECKS_URL = './decks.json';
  const GITHUB_DECKS_URL = 'https://raw.githubusercontent.com/hellok2l/Korean-Flashcard/main/decks.json';

  const DEFAULT_WORDS_DECK = {
    id: 'words-starter-weather',
    category: 'main-words',
    title: '🌤️ Weather (날씨)',
    emoji: '',
    cards: [
      { id: 'w-1', kr: '봄', en: 'Spring', note: 'bom', mastered: false },
      { id: 'w-2', kr: '여름', en: 'Summer', note: 'yeoreum', mastered: false },
      { id: 'w-3', kr: '가을', en: 'Autumn / Fall', note: 'ga-eul', mastered: false },
      { id: 'w-4', kr: '겨울', en: 'Winter', note: 'gyeoul', mastered: false },
      { id: 'w-5', kr: '날씨', en: 'Weather', note: 'nalssi', mastered: false },
      { id: 'w-6', kr: '더워요', en: 'It is hot', note: 'deowoyo', mastered: false },
      { id: 'w-7', kr: '추워요', en: 'It is cold', note: 'chuwoyo', mastered: false },
      { id: 'w-8', kr: '따뜻해요', en: 'It is warm', note: 'ttatteuthaeyo', mastered: false }
    ]
  };

  const DEFAULT_GRAMMAR_DECKS = [
    {
      id: 'grammar-essential-particles',
      category: 'main-grammar',
      title: 'Essential Particles',
      emoji: '📐',
      cards: [
        { id: 'g-1', kr: '은/는', en: 'Topic marker ("as for / regarding")', note: '저는 학생이에요. (I am a student.)', mastered: false },
        { id: 'g-2', kr: '이/가', en: 'Subject marker', note: '날씨가 좋아요. (The weather is good.)', mastered: false },
        { id: 'g-3', kr: '을/를', en: 'Object marker', note: '커피를 마셔요. (I drink coffee.)', mastered: false },
        { id: 'g-4', kr: '에', en: 'Destination / Time ("to / at")', note: '학교에 가요. (I go to school.)', mastered: false },
        { id: 'g-5', kr: '에서', en: 'Action location ("at / in")', note: '도서관에서 공부해요. (I study at the library.)', mastered: false }
      ]
    },
    {
      id: 'grammar-tenses',
      category: 'main-grammar',
      title: 'Tenses',
      emoji: '⏳',
      cards: [
        { id: 'g-6', kr: '-아/어요', en: 'Polite present tense', note: '오늘 날씨가 따뜻해요. (Today the weather is warm.)', mastered: false },
        { id: 'g-7', kr: '-았/었어요', en: 'Polite past tense', note: '어제 영화를 봤어요. (I watched a movie yesterday.)', mastered: false },
        { id: 'g-8', kr: '-(으)ㄹ 거예요', en: 'Polite future tense ("will / going to")', note: '내일 공원에 갈 거예요. (I will go to the park tomorrow.)', mastered: false }
      ]
    }
  ];

  const state = {
    mainCategory: 'main-words',
    decks: [],
    activeDeckId: null,
    grammarSubView: 'test',
    mode: 'study',
    filter: 'all',
    direction: 'kr-en',
    studyOrder: [],
    studyIndex: 0,
    isFlipped: false,
    selectedGrammarTarget: '__all_grammar__',
    wordSourceDeckId: '__all_words__',
    currentTestPrompt: null,
    grammarTestCheckedCount: 0,
    topicModalMode: 'create',
    quiz: {
      questions: [],
      currentIndex: 0,
      score: 0,
      answered: false,
      direction: 'kr-en'
    },
    match: {
      pairs: [],
      krTiles: [],
      enTiles: [],
      selectedKrId: null,
      selectedEnId: null,
      matchedIds: new Set(),
      started: false,
      startTime: 0,
      timerInterval: null,
      elapsedSeconds: 0,
      bestTimesByDeck: {}
    },
    typing: {
      queue: [],
      currentIndex: 0,
      timeLeft: 60,
      started: false,
      finished: false,
      timerInterval: null,
      correctWords: 0,
      wrongWords: 0,
      bestWpmByDeck: {}
    },
    ranking: {
      todayKey: '',
      activeProfileId: 'player-1',
      profiles: [
        { id: 'player-1', name: 'Me', avatar: '🧑‍💻', dailyXp: 0, totalXp: 0, streak: 1, lastActiveDate: '' },
        { id: 'player-2', name: 'Brother', avatar: '🧑‍🎓', dailyXp: 0, totalXp: 0, streak: 1, lastActiveDate: '' }
      ]
    }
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
    toastBanner: document.getElementById('toast-banner'),
    toastMessage: document.getElementById('toast-message'),

    deckTabsBar: document.getElementById('deck-tabs-bar'),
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
    practiceConfigCard: document.getElementById('practice-config-card'),
    btnGenerateSentence: document.getElementById('btn-generate-sentence'),
    selectGrammarPractice: document.getElementById('select-grammar-practice'),
    selectWordSourceDeck: document.getElementById('select-word-source-deck'),
    promptGrammarBadge: document.getElementById('prompt-grammar-badge'),
    promptVocabPills: document.getElementById('prompt-vocab-pills'),
    grammarTestScore: document.getElementById('grammar-test-score'),
    grammarEnglishPrompt: document.getElementById('grammar-english-prompt'),
    grammarPatternHint: document.getElementById('grammar-pattern-hint'),
    inputKoreanAnswer: document.getElementById('input-korean-answer'),
    btnClearKoreanInput: document.getElementById('btn-clear-korean-input'),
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
    btnCloseRankingModal: document.getElementById('btn-close-ranking-modal'),
    rankingDateSubtitle: document.getElementById('ranking-date-subtitle'),
    playerProfilesBar: document.getElementById('player-profiles-bar'),
    btnAddPlayerProfile: document.getElementById('btn-add-player-profile'),
    rankCardBadge: document.getElementById('rank-card-badge'),
    rankCardTier: document.getElementById('rank-card-tier'),
    rankCardXpLabel: document.getElementById('rank-card-xp-label'),
    rankCardPosition: document.getElementById('rank-card-position'),
    rankNextLabel: document.getElementById('rank-next-label'),
    rankNextXp: document.getElementById('rank-next-xp'),
    rankProgressBar: document.getElementById('rank-progress-bar'),
    inputUserNickname: document.getElementById('input-user-nickname'),
    btnSaveNickname: document.getElementById('btn-save-nickname'),
    btnCopyScoreCode: document.getElementById('btn-copy-score-code'),
    inputImportRivalCode: document.getElementById('input-import-rival-code'),
    btnImportRivalCode: document.getElementById('btn-import-rival-code'),
    dailyLeaderCrown: document.getElementById('daily-leader-crown'),
    rankingLeaderboardList: document.getElementById('ranking-leaderboard-list')
  };

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    if (els.themeToggleIcon) {
      els.themeToggleIcon.textContent = isDark ? '☀️' : '🌙';
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch (e) {}
  }

  function initTheme() {
    let saved = 'light';
    try {
      saved = localStorage.getItem(THEME_KEY) || 'light';
    } catch (e) {}
    applyTheme(saved);
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toastBanner || !els.toastMessage) return;
    els.toastMessage.textContent = msg;
    els.toastBanner.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastBanner.classList.add('hidden');
    }, 2600);
  }

  function speakKorean(text, speedMode) {
    if (!text || !('speechSynthesis' in window)) return;
    const rate = speedMode === 'slow' ? 0.42 : 1.15;
    try {
      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();
      const koVoice = voices.find((v) => /ko[-_]?KR/i.test(v.lang));

      setTimeout(() => {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ko-KR';
        if (koVoice) utter.voice = koVoice;
        utter.rate = rate;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
      }, 40);
    } catch (err) {
      console.warn('Speech synthesis unavailable:', err);
    }
  }

  function normalizeCardObject(rawCard, idx) {
    const Engine = window.KoreanGrammarEngine;
    let kr = String(rawCard.kr || rawCard.korean || rawCard.front || '').trim();
    let en = String(
      rawCard.en || rawCard.english || rawCard.meaning || rawCard.definition || rawCard.translation || rawCard.back || ''
    ).trim();
    const note = String(rawCard.note || rawCard.romanization || rawCard.pronunciation || rawCard.hint || '').trim();

    if (Engine && !Engine.containsHangul(kr) && Engine.containsHangul(en) && Engine.containsLatin(kr)) {
      const temp = kr;
      kr = en;
      en = temp;
    }

    return {
      id: rawCard.id || `card-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      kr,
      en,
      note,
      mastered: Boolean(rawCard.mastered)
    };
  }

  function titleStartsWithEmoji(str) {
    if (!str) return false;
    const trimmed = str.trim();
    if (!trimmed) return false;
    const code = trimmed.codePointAt(0) || 0;
    return code > 0x2300;
  }

  function normalizeDeckObject(rawDeck, idx) {
    const title = String(rawDeck.title || rawDeck.name || `Topic ${idx + 1}`).trim();
    const isGrammar =
      rawDeck.category === 'main-grammar' ||
      /grammar|particle|tense|문법/i.test(title);
    const cards = Array.isArray(rawDeck.cards)
      ? rawDeck.cards.map((c, cIdx) => normalizeCardObject(c, cIdx)).filter((c) => c.kr || c.en)
      : [];

    const hasLeadingEmoji = titleStartsWithEmoji(title);
    const rawEmoji = String(rawDeck.emoji || '').trim();
    const resolvedEmoji = hasLeadingEmoji ? '' : (rawEmoji && rawEmoji !== '📚' ? rawEmoji : (isGrammar ? '📐' : ''));

    return {
      id: rawDeck.id || `deck-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      category: isGrammar ? 'main-grammar' : 'main-words',
      title,
      emoji: resolvedEmoji,
      cards
    };
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          decks: state.decks,
          activeDeckId: state.activeDeckId,
          mainCategory: state.mainCategory,
          bestTimesByDeck: state.match.bestTimesByDeck,
          bestWpmByDeck: state.typing.bestWpmByDeck,
          ranking: state.ranking
        })
      );
    } catch (err) {
      console.warn('Failed to save state:', err);
    }
  }

  function getLocalTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function ensureDailyRankingFresh() {
    const today = getLocalTodayKey();
    const yesterday = getYesterdayKey();
    if (!Array.isArray(state.ranking.profiles) || state.ranking.profiles.length === 0) {
      state.ranking.profiles = [
        { id: 'player-1', name: 'Me', avatar: '🧑‍💻', dailyXp: 0, totalXp: 0, streak: 1, lastActiveDate: today },
        { id: 'player-2', name: 'Brother', avatar: '🧑‍🎓', dailyXp: 0, totalXp: 0, streak: 1, lastActiveDate: today }
      ];
    }

    state.ranking.profiles.forEach((p) => {
      if (p.lastActiveDate && p.lastActiveDate !== today) {
        p.dailyXp = 0;
        if (p.lastActiveDate !== yesterday) {
          p.streak = 0;
        }
      }
    });
    state.ranking.todayKey = today;

    if (!state.ranking.profiles.some((p) => p.id === state.ranking.activeProfileId)) {
      state.ranking.activeProfileId = state.ranking.profiles[0].id;
    }
  }

  function getActivePlayerProfile() {
    ensureDailyRankingFresh();
    return (
      state.ranking.profiles.find((p) => p.id === state.ranking.activeProfileId) ||
      state.ranking.profiles[0]
    );
  }

  const RANK_TIERS = [
    { minXp: 0, icon: '🌱', title: 'Lv.1 입문자 (Beginner)', nextTitle: '초급자 (Elementary)', nextXp: 100 },
    { minXp: 100, icon: '📘', title: 'Lv.2 초급자 (Elementary)', nextTitle: '중급자 (Intermediate)', nextXp: 300 },
    { minXp: 300, icon: '🔥', title: 'Lv.3 중급자 (Intermediate)', nextTitle: '고급자 (Advanced)', nextXp: 700 },
    { minXp: 700, icon: '⚡', title: 'Lv.4 고급자 (Advanced)', nextTitle: '세종대왕급 (King Sejong)', nextXp: 1500 },
    { minXp: 1500, icon: '👑', title: 'Lv.5 세종대왕급 (Korean Master)', nextTitle: 'Max Rank Achieved!', nextXp: 1500 }
  ];

  function getRankTierInfo(totalXp) {
    let tier = RANK_TIERS[0];
    for (const t of RANK_TIERS) {
      if (totalXp >= t.minXp) tier = t;
    }
    return tier;
  }

  function awardStudyXp(points, reasonLabel) {
    if (!points || points <= 0) return;
    const today = getLocalTodayKey();
    const yesterday = getYesterdayKey();
    const player = getActivePlayerProfile();

    if (player.lastActiveDate !== today) {
      player.dailyXp = 0;
      player.streak = player.lastActiveDate === yesterday ? (player.streak || 0) + 1 : 1;
      player.lastActiveDate = today;
    }

    player.dailyXp = (player.dailyXp || 0) + points;
    player.totalXp = (player.totalXp || 0) + points;
    saveState();
    renderHeaderRankBadge();
    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModal();
    }
    if (reasonLabel) {
      showToast(`+${points} XP (${player.name}: ${reasonLabel})`);
    }
  }

  function renderHeaderRankBadge() {
    const player = getActivePlayerProfile();
    const tier = getRankTierInfo(player.totalXp || 0);
    if (els.headerRankIcon) els.headerRankIcon.textContent = tier.icon;
    if (els.headerRankXp) {
      els.headerRankXp.textContent = `${player.name}: ${player.dailyXp || 0} XP today`;
    }
  }

  function renderRankingModal() {
    ensureDailyRankingFresh();
    const activePlayer = getActivePlayerProfile();
    const tier = getRankTierInfo(activePlayer.totalXp || 0);

    if (els.rankingDateSubtitle) {
      els.rankingDateSubtitle.textContent = `Daily Competition • ${state.ranking.todayKey} (Resets at midnight)`;
    }

    if (els.playerProfilesBar) {
      els.playerProfilesBar.innerHTML = '';
      state.ranking.profiles.forEach((p) => {
        const isCurrent = p.id === activePlayer.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isCurrent
          ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold shadow-2xs cursor-pointer'
          : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer';
        btn.innerHTML = `<span>${p.avatar || '👤'}</span><span>${p.name}</span><span class="opacity-80">(${p.dailyXp || 0})</span>`;
        btn.addEventListener('click', () => {
          state.ranking.activeProfileId = p.id;
          saveState();
          renderHeaderRankBadge();
          renderRankingModal();
        });
        els.playerProfilesBar.appendChild(btn);
      });
    }

    const sortedDaily = [...state.ranking.profiles].sort((a, b) => {
      if ((b.dailyXp || 0) !== (a.dailyXp || 0)) return (b.dailyXp || 0) - (a.dailyXp || 0);
      return (b.totalXp || 0) - (a.totalXp || 0);
    });
    const position = sortedDaily.findIndex((p) => p.id === activePlayer.id) + 1;

    if (els.rankCardBadge) els.rankCardBadge.textContent = tier.icon;
    if (els.rankCardTier) els.rankCardTier.textContent = `${activePlayer.name} • ${tier.title}`;
    if (els.rankCardXpLabel) {
      els.rankCardXpLabel.textContent = `Today: ${activePlayer.dailyXp || 0} XP • Total: ${activePlayer.totalXp || 0} XP • 🔥 ${activePlayer.streak || 0}d streak`;
    }
    if (els.rankCardPosition) {
      els.rankCardPosition.textContent = `#${position} Today`;
    }

    const pct =
      tier.minXp >= 1500
        ? 100
        : Math.min(100, Math.max(0, Math.round(((activePlayer.totalXp - tier.minXp) / (tier.nextXp - tier.minXp)) * 100)));
    if (els.rankNextLabel) {
      els.rankNextLabel.textContent = tier.minXp >= 1500 ? 'Max Rank Achieved!' : `Next rank: ${tier.nextTitle}`;
    }
    if (els.rankNextXp) {
      els.rankNextXp.textContent = `${activePlayer.totalXp || 0} / ${tier.nextXp} XP`;
    }
    if (els.rankProgressBar) {
      els.rankProgressBar.style.width = `${pct}%`;
    }
    if (els.inputUserNickname) {
      els.inputUserNickname.value = activePlayer.name || '';
    }

    if (els.dailyLeaderCrown) {
      const leader = sortedDaily[0];
      els.dailyLeaderCrown.textContent =
        leader && (leader.dailyXp || 0) > 0 ? `👑 ${leader.name} leads today!` : '';
    }

    if (els.rankingLeaderboardList) {
      els.rankingLeaderboardList.innerHTML = '';
      sortedDaily.forEach((p, idx) => {
        const pTier = getRankTierInfo(p.totalXp || 0);
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
        const isCurrent = p.id === activePlayer.id;
        const row = document.createElement('div');
        row.className = isCurrent
          ? 'flex items-center justify-between p-3 rounded-2xl border-2 border-indigo-500 bg-indigo-50/70'
          : 'flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50/60';

        row.innerHTML = `
          <div class="flex items-center gap-2.5">
            <span class="w-7 text-center text-sm font-extrabold">${medal}</span>
            <span class="text-base">${p.avatar || pTier.icon}</span>
            <div>
              <p class="text-xs sm:text-sm font-extrabold text-slate-900">${p.name}${isCurrent ? ' (Active)' : ''}</p>
              <p class="text-[11px] text-slate-500">${pTier.title} • 🔥 ${p.streak || 0}d • Total ${p.totalXp || 0} XP</p>
            </div>
          </div>
          <span class="text-xs sm:text-sm font-extrabold text-indigo-700">${p.dailyXp || 0} XP today</span>
        `;
        els.rankingLeaderboardList.appendChild(row);
      });
    }
  }

  function ensureDefaultGrammarDeck() {
    const combinedIdx = state.decks.findIndex(
      (d) =>
        d.category === 'main-grammar' &&
        (d.id === 'grammar-essential-particles' || /essential particles\s*&\s*tenses/i.test(d.title))
    );

    if (combinedIdx !== -1) {
      const oldCombined = state.decks[combinedIdx];
      const hasTensesAlready = state.decks.some(
        (d) => d.category === 'main-grammar' && (d.id === 'grammar-tenses' || /^tenses$/i.test(d.title.trim()))
      );

      if (!hasTensesAlready) {
        const masteryByKr = new Map(oldCombined.cards.map((c) => [c.kr, Boolean(c.mastered)]));
        const splitDecks = DEFAULT_GRAMMAR_DECKS.map((defDeck) => ({
          ...defDeck,
          cards: defDeck.cards.map((c) => ({
            ...c,
            mastered: masteryByKr.get(c.kr) || false
          }))
        }));

        const defaultKrSet = new Set(DEFAULT_GRAMMAR_DECKS.flatMap((d) => d.cards.map((c) => c.kr)));
        oldCombined.cards.forEach((c) => {
          if (!defaultKrSet.has(c.kr)) {
            const isTenseCard = /아요|어요|았|었|거예요|tense|past|present|future/i.test(`${c.kr} ${c.en}`);
            splitDecks[isTenseCard ? 1 : 0].cards.push(c);
          }
        });

        state.decks.splice(combinedIdx, 1, ...splitDecks);
        return;
      }
    }

    const hasGrammar = state.decks.some((d) => d.category === 'main-grammar');
    if (!hasGrammar) {
      DEFAULT_GRAMMAR_DECKS.forEach((defDeck) => {
        state.decks.push(JSON.parse(JSON.stringify(defDeck)));
      });
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.decks)) {
          state.decks = parsed.decks.map((d, i) => normalizeDeckObject(d, i));
        }
        if (parsed.activeDeckId) state.activeDeckId = parsed.activeDeckId;
        if (parsed.mainCategory) state.mainCategory = parsed.mainCategory;
        if (parsed.bestTimesByDeck && typeof parsed.bestTimesByDeck === 'object') {
          state.match.bestTimesByDeck = parsed.bestTimesByDeck;
        }
        if (parsed.bestWpmByDeck && typeof parsed.bestWpmByDeck === 'object') {
          state.typing.bestWpmByDeck = parsed.bestWpmByDeck;
        }
        if (parsed.ranking && Array.isArray(parsed.ranking.profiles)) {
          state.ranking = parsed.ranking;
        }
      }
    } catch (e) {
      console.warn('Error loading local state:', e);
    }

    ensureDailyRankingFresh();
    ensureDefaultGrammarDeck();
    if (!state.decks.some((d) => d.category === 'main-words')) {
      state.decks.unshift(JSON.parse(JSON.stringify(DEFAULT_WORDS_DECK)));
    }
    ensureActiveDeckExists();
  }

  function getDecksInActiveCategory() {
    return state.decks.filter((d) => d.category === state.mainCategory);
  }

  function ensureActiveDeckExists() {
    const list = getDecksInActiveCategory();
    if (!list.some((d) => d.id === state.activeDeckId)) {
      state.activeDeckId = list.length > 0 ? list[0].id : null;
    }
  }

  function getActiveDeck() {
    return state.decks.find((d) => d.id === state.activeDeckId) || null;
  }

  function isGrammarTestActive() {
    return state.mainCategory === 'main-grammar' && state.grammarSubView === 'test';
  }

  async function syncFromGitHubDecksJson(silent) {
    try {
      if (!silent) showToast('Syncing decks.json from GitHub...');
      let data = null;
      try {
        const res = await fetch(`${GITHUB_DECKS_URL}?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) data = await res.json();
      } catch (_) {}

      if (!data) {
        const localRes = await fetch(`${LOCAL_DECKS_URL}?t=${Date.now()}`, { cache: 'no-store' });
        if (!localRes.ok) throw new Error(`HTTP ${localRes.status}`);
        data = await localRes.json();
      }

      const rawDecks = Array.isArray(data) ? data : Array.isArray(data.decks) ? data.decks : [];
      if (rawDecks.length === 0) throw new Error('No decks found in decks.json');

      const importedDecks = rawDecks.map((d, i) => normalizeDeckObject(d, i));

      const masteryMap = new Map();
      state.decks.forEach((deck) => {
        deck.cards.forEach((c) => {
          if (c.mastered && c.kr) masteryMap.set(c.kr, true);
        });
      });

      importedDecks.forEach((deck) => {
        deck.cards.forEach((c) => {
          if (masteryMap.has(c.kr)) c.mastered = true;
        });
      });

      state.decks = importedDecks;
      ensureDefaultGrammarDeck();
      ensureActiveDeckExists();
      if (state.mode === 'quiz') {
        startDeckQuiz();
      } else if (state.mode === 'match') {
        startSpeedMatchGame();
      } else if (state.mode === 'typing') {
        startTypingTest();
      }
      saveState();
      renderAll();

      if (els.syncStatusLabel) {
        els.syncStatusLabel.textContent = `Synced with GitHub (${state.decks.length} topics)`;
      }
      if (!silent) showToast(`Synced ${state.decks.length} topics from GitHub!`);
    } catch (err) {
      if (!silent) showToast(`GitHub sync failed: ${err.message}`);
    }
  }

  function getFilteredStudyCards(deck) {
    if (!deck) return [];
    if (state.filter === 'mastered') return deck.cards.filter((c) => c.mastered);
    if (state.filter === 'learning') return deck.cards.filter((c) => !c.mastered);
    return deck.cards;
  }

  function rebuildStudyOrder(shuffle) {
    const deck = getActiveDeck();
    const filtered = getFilteredStudyCards(deck);
    const ids = filtered.map((c) => c.id);
    if (shuffle) {
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
    state.studyOrder = ids;
    state.studyIndex = 0;
    state.isFlipped = false;
  }

  function renderHeaderCategoryToggle() {
    if (!els.toggleCategoryIcon || !els.toggleCategoryText) return;
    const grammarCount = state.decks.filter((d) => d.category === 'main-grammar').length;
    const wordsCount = state.decks.filter((d) => d.category === 'main-words').length;
    if (state.mainCategory === 'main-words') {
      els.toggleCategoryIcon.textContent = '📐';
      els.toggleCategoryText.textContent = `Switch to Grammar (${grammarCount})`;
    } else {
      els.toggleCategoryIcon.textContent = '📚';
      els.toggleCategoryText.textContent = `Switch to Words (${wordsCount})`;
    }
  }

  function renderDeckTabs() {
    if (!els.deckTabsBar) return;
    const decks = getDecksInActiveCategory();
    els.deckTabsBar.innerHTML = '';

    if (state.mainCategory === 'main-grammar') {
      const testTab = document.createElement('button');
      testTab.type = 'button';
      const activeTest = state.grammarSubView === 'test';
      testTab.className = activeTest
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer';
      testTab.innerHTML = '<span>✍️</span><span>Sentence Test</span>';
      testTab.addEventListener('click', () => {
        state.grammarSubView = 'test';
        renderAll();
      });
      els.deckTabsBar.appendChild(testTab);
    }

    decks.forEach((deck) => {
      const isSelected =
        deck.id === state.activeDeckId &&
        (state.mainCategory === 'main-words' || state.grammarSubView === 'deck');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs font-medium transition cursor-pointer';

      const iconHtml = deck.emoji && !titleStartsWithEmoji(deck.title) ? `<span>${deck.emoji}</span>` : '';
      btn.innerHTML = `${iconHtml}<span>${deck.title}</span><span class="opacity-70 text-[11px] tabular-nums">(${deck.cards.length})</span>`;
      btn.addEventListener('click', () => {
        state.activeDeckId = deck.id;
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
      });
      els.deckTabsBar.appendChild(btn);
    });
  }

  function extractSingleBadgeIcon(deck) {
    const raw = (deck.emoji || deck.title || '').trim();
    const chars = Array.from(raw);
    if (chars.length > 0 && (chars[0].codePointAt(0) || 0) > 0x2300) {
      return chars[0];
    }
    return deck.category === 'main-grammar' ? '문' : '단';
  }

  function renderActiveDeckBanner() {
    if (!els.activeDeckBanner) return;
    if (isGrammarTestActive()) {
      els.activeDeckBanner.classList.add('hidden');
      return;
    }

    const deck = getActiveDeck();
    if (!deck) {
      els.activeDeckBanner.classList.add('hidden');
      return;
    }

    const isWordsCategory = state.mainCategory === 'main-words' && deck.category === 'main-words';
    if (!isWordsCategory && state.mode === 'typing') {
      stopTypingTimer();
      state.mode = 'study';
    }

    els.activeDeckBanner.classList.remove('hidden');
    els.deckEmoji.textContent = extractSingleBadgeIcon(deck);
    els.deckEmoji.classList.remove('hidden');
    els.deckTitle.textContent = deck.title;

    const total = deck.cards.length;
    const mastered = deck.cards.filter((c) => c.mastered).length;
    const pct = total === 0 ? 0 : Math.round((mastered / total) * 100);

    els.deckStats.textContent = `${total} items • ${mastered} mastered (${pct}%)`;
    els.deckProgressBar.style.width = `${pct}%`;

    const activeCls = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer';
    const inactiveCls = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';

    els.btnModeStudy.className = state.mode === 'study' ? activeCls : inactiveCls;
    els.btnModeQuiz.className = state.mode === 'quiz' ? activeCls : inactiveCls;
    els.btnModeMatch.className = state.mode === 'match' ? activeCls : inactiveCls;
    if (els.btnModeTyping) {
      els.btnModeTyping.style.display = isWordsCategory ? '' : 'none';
      els.btnModeTyping.classList.toggle('hidden', !isWordsCategory);
      els.btnModeTyping.className =
        (!isWordsCategory ? 'hidden ' : '') +
        (state.mode === 'typing' ? activeCls : inactiveCls);
    }
    els.btnModeManage.className = state.mode === 'manage' ? activeCls : inactiveCls;
  }

  function renderStudyView() {
    const deck = getActiveDeck();
    if (!deck) {
      els.flashcardStage.classList.add('hidden');
      els.emptyStudyState.classList.remove('hidden');
      els.cardCounter.textContent = '0 / 0';
      return;
    }

    const allCount = deck.cards.length;
    const masteredCount = deck.cards.filter((c) => c.mastered).length;
    const learningCount = allCount - masteredCount;

    els.countAll.textContent = allCount;
    els.countLearning.textContent = learningCount;
    els.countMastered.textContent = masteredCount;

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const f = btn.getAttribute('data-filter');
      btn.className =
        f === state.filter
          ? 'filter-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer'
          : 'filter-btn px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
    });

    els.btnToggleDirection.textContent =
      state.direction === 'kr-en' ? '⇄ Korean → English' : '⇄ English → Korean';

    const validIds = getFilteredStudyCards(deck).map((c) => c.id);
    state.studyOrder = state.studyOrder.filter((id) => validIds.includes(id));
    if (state.studyOrder.length === 0 && validIds.length > 0) {
      state.studyOrder = [...validIds];
      state.studyIndex = 0;
    }

    if (state.studyOrder.length === 0) {
      els.flashcardStage.classList.add('hidden');
      els.emptyStudyState.classList.remove('hidden');
      els.cardCounter.textContent = '0 / 0';
      return;
    }

    els.flashcardStage.classList.remove('hidden');
    els.emptyStudyState.classList.add('hidden');

    if (state.studyIndex >= state.studyOrder.length) state.studyIndex = 0;
    if (state.studyIndex < 0) state.studyIndex = state.studyOrder.length - 1;

    const currentId = state.studyOrder[state.studyIndex];
    const card = deck.cards.find((c) => c.id === currentId) || deck.cards[0];

    els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);

    const englishDisplay = card.en || card.note || '—';
    const subNoteDisplay = card.en && card.note ? card.note : '';

    if (state.direction === 'kr-en') {
      els.cardFrontLang.textContent = 'KOREAN';
      els.cardFrontText.textContent = card.kr;
      els.cardFrontSub.textContent = '';
      els.cardBackLang.textContent = 'ENGLISH MEANING';
      els.cardBackText.textContent = englishDisplay;
      els.cardBackNote.textContent = subNoteDisplay;
    } else {
      els.cardFrontLang.textContent = 'ENGLISH';
      els.cardFrontText.textContent = englishDisplay;
      els.cardFrontSub.textContent = '';
      els.cardBackLang.textContent = 'KOREAN';
      els.cardBackText.textContent = card.kr;
      els.cardBackNote.textContent = subNoteDisplay;
    }

    els.cardMasteredBadge.classList.toggle('hidden', !card.mastered);
    els.cardCounter.textContent = `${state.studyIndex + 1} / ${state.studyOrder.length}`;
    els.btnToggleMastered.textContent = card.mastered ? '↺ Unmark Mastered' : '✓ Mark Mastered';
    els.btnToggleMastered.className = card.mastered
      ? 'px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs sm:text-sm font-bold transition cursor-pointer'
      : 'px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition cursor-pointer';
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startDeckQuiz() {
    const deck = getActiveDeck();
    if (!deck) {
      state.quiz.questions = [];
      renderQuizView();
      return;
    }

    const validCards = deck.cards.filter((c) => c.kr && (c.en || c.note));

    if (validCards.length < 2) {
      state.quiz.questions = [];
      renderQuizView();
      return;
    }

    const picked = shuffleArray(validCards).slice(0, 10);
    const dirSetting = els.selectQuizDirection ? els.selectQuizDirection.value : state.quiz.direction;
    state.quiz.direction = dirSetting;

    const questions = picked.map((targetCard) => {
      const qDir =
        dirSetting === 'mixed'
          ? Math.random() < 0.5
            ? 'kr-en'
            : 'en-kr'
          : dirSetting;

      const others = shuffleArray(
        validCards.filter((c) => c.id !== targetCard.id && c.kr !== targetCard.kr)
      );

      const seenTexts = new Set();
      const correctText = qDir === 'kr-en' ? (targetCard.en || targetCard.note) : targetCard.kr;
      seenTexts.add(correctText);

      const options = [{ text: correctText, isCorrect: true, kr: targetCard.kr }];
      for (const cand of others) {
        if (options.length >= 4) break;
        const optText = qDir === 'kr-en' ? (cand.en || cand.note) : cand.kr;
        if (optText && !seenTexts.has(optText)) {
          seenTexts.add(optText);
          options.push({ text: optText, isCorrect: false, kr: cand.kr });
        }
      }

      return {
        direction: qDir,
        promptText: qDir === 'kr-en' ? targetCard.kr : (targetCard.en || targetCard.note),
        koreanAudioText: targetCard.kr,
        note: targetCard.note || '',
        options: shuffleArray(options)
      };
    });

    state.quiz.questions = questions;
    state.quiz.currentIndex = 0;
    state.quiz.score = 0;
    state.quiz.answered = false;
    renderQuizView();
  }

  function renderQuizView() {
    const qState = state.quiz;
    const total = qState.questions.length;

    if (total === 0) {
      els.quizProgressBadge.textContent = 'Question 0 / 0';
      els.quizScoreBadge.textContent = 'Score: 0 / 0';
      els.quizQuestionContainer.classList.remove('hidden');
      els.quizSummaryContainer.classList.add('hidden');
      els.quizPromptLabel.textContent = 'ADD MORE ITEMS TO START QUIZ';
      els.quizQuestionText.textContent = 'Need at least 2 items in this topic tab.';
      els.quizOptionsGrid.innerHTML = '';
      els.quizFeedbackFooter.classList.add('hidden');
      return;
    }

    if (qState.currentIndex >= total) {
      els.quizQuestionContainer.classList.add('hidden');
      els.quizSummaryContainer.classList.remove('hidden');
      els.quizProgressBadge.textContent = `Completed (${total} / ${total})`;
      els.quizScoreBadge.textContent = `Score: ${qState.score} / ${total}`;
      const pct = Math.round((qState.score / total) * 100);
      els.quizFinalScoreText.textContent = `You scored ${qState.score} out of ${total} (${pct}%).`;
      return;
    }

    els.quizQuestionContainer.classList.remove('hidden');
    els.quizSummaryContainer.classList.add('hidden');

    const currentQ = qState.questions[qState.currentIndex];
    els.quizProgressBadge.textContent = `Question ${qState.currentIndex + 1} / ${total}`;
    els.quizScoreBadge.textContent = `Score: ${qState.score} / ${qState.currentIndex + (qState.answered ? 1 : 0)}`;

    els.quizPromptLabel.textContent =
      currentQ.direction === 'kr-en'
        ? 'WHAT DOES THIS KOREAN PHRASE MEAN?'
        : 'CHOOSE THE MATCHING KOREAN PHRASE';
    els.quizQuestionText.textContent = currentQ.promptText;
    els.quizAudioControls.classList.toggle('hidden', currentQ.direction !== 'kr-en');

    els.quizOptionsGrid.innerHTML = '';
    els.quizFeedbackFooter.classList.add('hidden');

    currentQ.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'font-kr w-full text-left p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-sm sm:text-base font-bold text-slate-800 transition cursor-pointer flex items-center gap-3';
      btn.innerHTML = `
        <span class="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 text-xs font-extrabold flex items-center justify-center shrink-0">${String.fromCharCode(65 + idx)}</span>
        <span class="break-words">${opt.text}</span>
      `;

      btn.addEventListener('click', () => {
        if (state.quiz.answered) return;
        state.quiz.answered = true;

        const allOptionButtons = els.quizOptionsGrid.querySelectorAll('button');
        allOptionButtons.forEach((b, bIdx) => {
          b.disabled = true;
          b.classList.remove('hover:border-indigo-400', 'hover:bg-indigo-50/40');
          const bOpt = currentQ.options[bIdx];
          if (bOpt.isCorrect) {
            b.className =
              'font-kr w-full text-left p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50 text-sm sm:text-base font-bold text-emerald-900 flex items-center gap-3';
          } else if (bIdx === idx && !opt.isCorrect) {
            b.className =
              'font-kr w-full text-left p-4 rounded-2xl border-2 border-rose-500 bg-rose-50 text-sm sm:text-base font-bold text-rose-900 flex items-center gap-3';
          } else {
            b.className =
              'font-kr w-full text-left p-4 rounded-2xl border border-slate-200 bg-slate-50 opacity-60 text-sm sm:text-base font-bold text-slate-500 flex items-center gap-3';
          }
        });

        if (opt.isCorrect) {
          state.quiz.score += 1;
          awardStudyXp(10, 'Quiz hit');
          els.quizFeedbackText.className = 'text-xs sm:text-sm font-extrabold text-emerald-700';
          els.quizFeedbackText.textContent = currentQ.note
            ? `✓ Correct! +10 XP (${currentQ.note})`
            : '✓ Correct! +10 XP';
        } else {
          const rightOpt = currentQ.options.find((o) => o.isCorrect);
          els.quizFeedbackText.className = 'text-xs sm:text-sm font-extrabold text-rose-700';
          els.quizFeedbackText.textContent = `✕ Not quite — Correct answer: ${rightOpt ? rightOpt.text : ''}`;
        }

        els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${state.quiz.currentIndex + 1}`;
        els.quizFeedbackFooter.classList.remove('hidden');
        speakKorean(currentQ.koreanAudioText, 'fast');
      });

      els.quizOptionsGrid.appendChild(btn);
    });
  }

  function stopMatchTimer() {
    if (state.match.timerInterval) {
      clearInterval(state.match.timerInterval);
      state.match.timerInterval = null;
    }
  }

  function startSpeedMatchGame() {
    stopMatchTimer();
    const deck = getActiveDeck();
    const m = state.match;
    m.selectedKrId = null;
    m.selectedEnId = null;
    m.matchedIds = new Set();
    m.started = false;
    m.elapsedSeconds = 0;

    if (!deck) {
      m.pairs = [];
      m.krTiles = [];
      m.enTiles = [];
      renderMatchView();
      return;
    }

    const validCards = deck.cards.filter((c) => c.kr && (c.en || c.note));
    if (validCards.length < 2) {
      m.pairs = [];
      m.krTiles = [];
      m.enTiles = [];
      renderMatchView();
      return;
    }

    const chosen = shuffleArray(validCards).slice(0, 6);
    m.pairs = chosen;
    m.krTiles = shuffleArray(chosen.map((c) => ({ id: c.id, text: c.kr })));
    m.enTiles = shuffleArray(chosen.map((c) => ({ id: c.id, text: c.en || c.note })));
    m.startTime = 0;

    renderMatchView();
  }

  function startMatchTimerIfNeeded() {
    const m = state.match;
    if (m.started || m.matchedIds.size >= m.pairs.length) return;
    m.started = true;
    m.startTime = performance.now();
    m.timerInterval = setInterval(() => {
      if (state.mode !== 'match' || m.matchedIds.size >= m.pairs.length) {
        stopMatchTimer();
        return;
      }
      m.elapsedSeconds = (performance.now() - m.startTime) / 1000;
      if (els.matchTimerBadge) {
        els.matchTimerBadge.textContent = `⏱️ ${m.elapsedSeconds.toFixed(1)}s`;
      }
    }, 100);
  }

  function handleMatchSelection(side, tileId) {
    const m = state.match;
    if (m.matchedIds.has(tileId)) return;

    startMatchTimerIfNeeded();

    if (side === 'kr') {
      m.selectedKrId = m.selectedKrId === tileId ? null : tileId;
      const krTile = m.krTiles.find((t) => t.id === tileId);
      if (krTile && m.selectedKrId) speakKorean(krTile.text, 'fast');
    } else {
      m.selectedEnId = m.selectedEnId === tileId ? null : tileId;
    }

    if (m.selectedKrId && m.selectedEnId) {
      if (m.selectedKrId === m.selectedEnId) {
        m.matchedIds.add(m.selectedKrId);
        m.selectedKrId = null;
        m.selectedEnId = null;

        if (m.matchedIds.size >= m.pairs.length) {
          stopMatchTimer();
          m.elapsedSeconds = (performance.now() - m.startTime) / 1000;
          awardStudyXp(25, 'Speed Match');
          const deck = getActiveDeck();
          if (deck) {
            const prevBest = m.bestTimesByDeck[deck.id];
            if (!prevBest || m.elapsedSeconds < prevBest) {
              m.bestTimesByDeck[deck.id] = m.elapsedSeconds;
              saveState();
            }
          }
        }
        renderMatchView();
      } else {
        const wrongKr = m.selectedKrId;
        const wrongEn = m.selectedEnId;
        m.selectedKrId = null;
        m.selectedEnId = null;
        renderMatchView(wrongKr, wrongEn);
        setTimeout(() => {
          if (state.mode === 'match') renderMatchView();
        }, 420);
      }
    } else {
      renderMatchView();
    }
  }

  function renderMatchView(wrongKrId, wrongEnId) {
    const m = state.match;
    const total = m.pairs.length;
    const deck = getActiveDeck();
    const bestTime = deck ? m.bestTimesByDeck[deck.id] : null;

    els.matchTimerBadge.textContent = `⏱️ ${m.elapsedSeconds.toFixed(1)}s`;
    els.matchPairsBadge.textContent = `Matched: ${m.matchedIds.size} / ${total}`;
    if (bestTime) {
      els.matchBestBadge.textContent = `🏆 Best: ${bestTime.toFixed(1)}s`;
      els.matchBestBadge.classList.remove('hidden');
    } else {
      els.matchBestBadge.classList.add('hidden');
    }

    if (total === 0) {
      els.matchBoardContainer.classList.remove('hidden');
      els.matchSummaryContainer.classList.add('hidden');
      els.matchColKr.innerHTML =
        '<div class="p-4 rounded-2xl border border-slate-200 text-xs text-slate-500 text-center">Need at least 2 items in this topic tab to play Speed Match.</div>';
      els.matchColEn.innerHTML = '';
      return;
    }

    if (m.matchedIds.size >= total) {
      els.matchBoardContainer.classList.add('hidden');
      els.matchSummaryContainer.classList.remove('hidden');
      const isNewRecord = bestTime && Math.abs(bestTime - m.elapsedSeconds) < 0.05;
      els.matchFinalTimeText.textContent = isNewRecord
        ? `Finished in ${m.elapsedSeconds.toFixed(1)}s — New Personal Best! 🎉`
        : `Finished in ${m.elapsedSeconds.toFixed(1)}s (Best: ${bestTime.toFixed(1)}s)`;
      return;
    }

    els.matchBoardContainer.classList.remove('hidden');
    els.matchSummaryContainer.classList.add('hidden');

    els.matchColKr.innerHTML = '';
    m.krTiles.forEach((tile) => {
      const isMatched = m.matchedIds.has(tile.id);
      const isSelected = m.selectedKrId === tile.id;
      const isWrong = wrongKrId === tile.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = isMatched;
      btn.textContent = tile.text;

      if (isMatched) {
        btn.className =
          'font-kr w-full py-3.5 px-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 text-emerald-700/60 text-sm sm:text-base font-extrabold opacity-50 transition';
      } else if (isWrong) {
        btn.className =
          'font-kr w-full py-3.5 px-4 rounded-2xl border-2 border-rose-500 bg-rose-50 text-rose-800 text-sm sm:text-base font-extrabold transition';
      } else if (isSelected) {
        btn.className =
          'font-kr w-full py-3.5 px-4 rounded-2xl border-2 border-indigo-600 bg-indigo-50 text-indigo-800 text-sm sm:text-base font-extrabold shadow-2xs transition cursor-pointer';
      } else {
        btn.className =
          'font-kr w-full py-3.5 px-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/30 text-slate-900 text-sm sm:text-base font-extrabold transition cursor-pointer';
      }

      btn.addEventListener('click', () => handleMatchSelection('kr', tile.id));
      els.matchColKr.appendChild(btn);
    });

    els.matchColEn.innerHTML = '';
    m.enTiles.forEach((tile) => {
      const isMatched = m.matchedIds.has(tile.id);
      const isSelected = m.selectedEnId === tile.id;
      const isWrong = wrongEnId === tile.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = isMatched;
      btn.textContent = tile.text;

      if (isMatched) {
        btn.className =
          'w-full py-3.5 px-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 text-emerald-700/60 text-xs sm:text-sm font-bold opacity-50 transition';
      } else if (isWrong) {
        btn.className =
          'w-full py-3.5 px-4 rounded-2xl border-2 border-rose-500 bg-rose-50 text-rose-800 text-xs sm:text-sm font-bold transition';
      } else if (isSelected) {
        btn.className =
          'w-full py-3.5 px-4 rounded-2xl border-2 border-purple-600 bg-purple-50 text-purple-800 text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer';
      } else {
        btn.className =
          'w-full py-3.5 px-4 rounded-2xl border border-slate-200 bg-white hover:border-purple-400 hover:bg-purple-50/30 text-slate-700 text-xs sm:text-sm font-bold transition cursor-pointer';
      }

      btn.addEventListener('click', () => handleMatchSelection('en', tile.id));
      els.matchColEn.appendChild(btn);
    });
  }

  function stopTypingTimer() {
    if (state.typing.timerInterval) {
      clearInterval(state.typing.timerInterval);
      state.typing.timerInterval = null;
    }
  }

  function buildTypingQueue(cards) {
    let pool = [];
    while (pool.length < 120) {
      pool = pool.concat(shuffleArray(cards));
    }
    return pool.map((c) => ({
      kr: c.kr.split('/')[0].trim(),
      en: c.en || c.note || '',
      note: c.note || ''
    }));
  }

  function startTypingTest() {
    stopTypingTimer();
    const deck = getActiveDeck();
    const t = state.typing;
    t.timeLeft = 60;
    t.started = false;
    t.finished = false;
    t.currentIndex = 0;
    t.correctWords = 0;
    t.wrongWords = 0;

    if (!deck) {
      t.queue = [];
      renderTypingView();
      return;
    }

    const validCards = deck.cards.filter((c) => c.kr && c.kr.trim().length > 0);
    t.queue = validCards.length > 0 ? buildTypingQueue(validCards) : [];

    if (els.inputTypingBox) {
      els.inputTypingBox.value = '';
      els.inputTypingBox.classList.remove('border-rose-500', 'bg-rose-50');
    }
    renderTypingView();
    setTimeout(() => {
      if (state.mode === 'typing' && els.inputTypingBox) els.inputTypingBox.focus();
    }, 30);
  }

  function finishTypingTest() {
    stopTypingTimer();
    const t = state.typing;
    t.finished = true;
    t.started = false;

    const wpm = t.correctWords;
    const totalAttempts = t.correctWords + t.wrongWords;
    const acc = totalAttempts === 0 ? 100 : Math.round((t.correctWords / totalAttempts) * 100);

    const deck = getActiveDeck();
    let isNewRecord = false;
    if (deck && wpm > 0) {
      const prevBest = t.bestWpmByDeck[deck.id] || 0;
      if (wpm > prevBest) {
        t.bestWpmByDeck[deck.id] = wpm;
        isNewRecord = true;
        saveState();
      }
    }

    if (t.correctWords > 0) {
      const xpEarned = Math.min(50, Math.max(15, t.correctWords * 2));
      awardStudyXp(xpEarned, `Typing Test (${wpm} WPM)`);
    }

    renderTypingView(isNewRecord, acc);
  }

  function beginTypingCountdownIfNeeded() {
    const t = state.typing;
    if (t.started || t.finished || t.queue.length === 0) return;
    t.started = true;
    t.timerInterval = setInterval(() => {
      if (state.mode !== 'typing') {
        stopTypingTimer();
        return;
      }
      t.timeLeft -= 1;
      if (t.timeLeft <= 0) {
        t.timeLeft = 0;
        finishTypingTest();
      } else {
        updateTypingBadges();
      }
    }, 1000);
  }

  function submitCurrentTypingAttempt(forceSubmit) {
    const t = state.typing;
    if (t.finished || t.queue.length === 0) return;
    const targetItem = t.queue[t.currentIndex];
    if (!targetItem) return;

    const typed = (els.inputTypingBox.value || '').trim();
    if (!typed) return;

    const targetClean = targetItem.kr.replace(/\s+/g, ' ').trim();
    if (typed === targetClean) {
      t.correctWords += 1;
      t.currentIndex += 1;
      els.inputTypingBox.value = '';
      els.inputTypingBox.classList.remove('border-rose-500', 'bg-rose-50');
      renderTypingView();
    } else if (forceSubmit) {
      t.wrongWords += 1;
      t.currentIndex += 1;
      els.inputTypingBox.value = '';
      els.inputTypingBox.classList.add('border-rose-500', 'bg-rose-50');
      setTimeout(() => {
        els.inputTypingBox?.classList.remove('border-rose-500', 'bg-rose-50');
      }, 220);
      renderTypingView();
    }
  }

  function updateTypingBadges() {
    const t = state.typing;
    const elapsed = Math.max(1, 60 - t.timeLeft);
    const liveWpm = t.started || t.finished ? Math.round((t.correctWords / elapsed) * 60) : 0;
    const totalAttempts = t.correctWords + t.wrongWords;
    const acc = totalAttempts === 0 ? 100 : Math.round((t.correctWords / totalAttempts) * 100);

    if (els.typingTimerBadge) els.typingTimerBadge.textContent = `⏱️ ${t.timeLeft}s`;
    if (els.typingWpmBadge) els.typingWpmBadge.textContent = `⚡ ${t.finished ? t.correctWords : liveWpm} WPM`;
    if (els.typingAccBadge) els.typingAccBadge.textContent = `🎯 ${acc}% Acc`;

    const deck = getActiveDeck();
    const best = deck ? t.bestWpmByDeck[deck.id] : 0;
    if (els.typingBestBadge) {
      if (best) {
        els.typingBestBadge.textContent = `🏆 Best: ${best} WPM`;
        els.typingBestBadge.classList.remove('hidden');
      } else {
        els.typingBestBadge.classList.add('hidden');
      }
    }
  }

  function renderTypingView(isNewRecord, finalAcc) {
    const t = state.typing;
    updateTypingBadges();

    if (t.queue.length === 0) {
      els.typingArenaContainer?.classList.remove('hidden');
      els.typingSummaryContainer?.classList.add('hidden');
      if (els.typingTargetKr) els.typingTargetKr.textContent = 'No words in this topic';
      if (els.typingTargetEn) els.typingTargetEn.textContent = 'Add some Korean words in List & Add first.';
      if (els.typingQueueStrip) els.typingQueueStrip.innerHTML = '';
      return;
    }

    if (t.finished) {
      els.typingArenaContainer?.classList.add('hidden');
      els.typingSummaryContainer?.classList.remove('hidden');
      const totalAttempts = t.correctWords + t.wrongWords;
      const acc = typeof finalAcc === 'number'
        ? finalAcc
        : totalAttempts === 0
          ? 100
          : Math.round((t.correctWords / totalAttempts) * 100);

      if (els.typingResultWpm) els.typingResultWpm.textContent = `${t.correctWords} WPM`;
      if (els.typingResultWords) els.typingResultWords.textContent = `${t.correctWords} words`;
      if (els.typingResultAcc) els.typingResultAcc.textContent = `${acc}%`;
      if (els.typingResultRecordMsg) {
        els.typingResultRecordMsg.textContent = isNewRecord
          ? `🎉 New Personal Record for this topic: ${t.correctWords} words in 1 minute!`
          : `You typed ${t.correctWords} Korean words in 60 seconds!`;
      }
      return;
    }

    els.typingArenaContainer?.classList.remove('hidden');
    els.typingSummaryContainer?.classList.add('hidden');

    const currentItem = t.queue[t.currentIndex];
    if (els.typingTargetKr) els.typingTargetKr.textContent = currentItem.kr;
    if (els.typingTargetEn) {
      els.typingTargetEn.textContent = currentItem.note && currentItem.note !== currentItem.en
        ? `${currentItem.en} (${currentItem.note})`
        : currentItem.en;
    }

    if (els.typingQueueStrip) {
      els.typingQueueStrip.innerHTML = '';
      const upcoming = t.queue.slice(t.currentIndex, t.currentIndex + 8);
      upcoming.forEach((item, idx) => {
        const pill = document.createElement('span');
        pill.className = idx === 0
          ? 'font-kr px-3 py-1 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-extrabold shadow-2xs'
          : 'font-kr px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs sm:text-sm font-semibold';
        pill.textContent = item.kr;
        els.typingQueueStrip.appendChild(pill);
      });
    }
  }

  function renderManageView() {
    const deck = getActiveDeck();
    els.manageCardsList.innerHTML = '';
    if (!deck) return;

    if (deck.cards.length === 0) {
      els.manageCardsList.innerHTML =
        '<div class="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500">No items yet. Add your first Korean word or grammar rule above!</div>';
      return;
    }

    deck.cards.forEach((card) => {
      const row = document.createElement('div');
      row.className =
        'bg-white border border-slate-200 rounded-2xl p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-3';
      row.innerHTML = `
        <div class="space-y-0.5 min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="font-kr font-extrabold text-sm sm:text-base text-slate-900">${card.kr}</span>
            <span class="text-slate-300">•</span>
            <span class="text-xs sm:text-sm font-semibold text-slate-700">${card.en || card.note || ''}</span>
            ${card.mastered ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Mastered</span>' : ''}
          </div>
          ${card.en && card.note ? `<p class="text-xs text-slate-500 truncate">${card.note}</p>` : ''}
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" data-action="speak-slow" class="w-8 h-8 rounded-xl bg-slate-100 hover:bg-emerald-50 flex items-center justify-center text-sm cursor-pointer" title="Slow pronunciation (Turtle)">🐢</button>
          <button type="button" data-action="speak-fast" class="w-8 h-8 rounded-xl bg-slate-100 hover:bg-indigo-50 flex items-center justify-center text-sm cursor-pointer" title="Fast pronunciation (Rabbit)">🐇</button>
          <button type="button" data-action="master" class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 text-xs font-bold cursor-pointer">${card.mastered ? 'Unmark' : 'Master'}</button>
          <button type="button" data-action="delete" class="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer">Delete</button>
        </div>
      `;

      row.querySelector('[data-action="speak-slow"]').addEventListener('click', () => speakKorean(card.kr, 'slow'));
      row.querySelector('[data-action="speak-fast"]').addEventListener('click', () => speakKorean(card.kr, 'fast'));
      row.querySelector('[data-action="master"]').addEventListener('click', () => {
        card.mastered = !card.mastered;
        if (card.mastered) awardStudyXp(15, 'Mastered card');
        saveState();
        renderAll();
      });
      row.querySelector('[data-action="delete"]').addEventListener('click', () => {
        deck.cards = deck.cards.filter((c) => c.id !== card.id);
        saveState();
        renderAll();
      });

      els.manageCardsList.appendChild(row);
    });
  }

  function populateGrammarPracticeDropdowns() {
    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const totalGrammarCards = grammarDecks.reduce((acc, d) => acc + d.cards.length, 0);

    els.selectGrammarPractice.innerHTML = '';
    const allOpt = document.createElement('option');
    allOpt.value = '__all_grammar__';
    allOpt.textContent = `All Grammar Patterns (${totalGrammarCards} patterns)`;
    els.selectGrammarPractice.appendChild(allOpt);

    grammarDecks.forEach((deck) => {
      const group = document.createElement('optgroup');
      group.label = `${deck.emoji} ${deck.title}`;

      const deckOpt = document.createElement('option');
      deckOpt.value = `deck:${deck.id}`;
      deckOpt.textContent = `All in ${deck.title} (${deck.cards.length})`;
      group.appendChild(deckOpt);

      deck.cards.forEach((card) => {
        const opt = document.createElement('option');
        opt.value = `card:${deck.id}:${card.id}`;
        opt.textContent = `${card.kr} — ${card.en}`;
        group.appendChild(opt);
      });

      els.selectGrammarPractice.appendChild(group);
    });

    if ([...els.selectGrammarPractice.options].some((o) => o.value === state.selectedGrammarTarget)) {
      els.selectGrammarPractice.value = state.selectedGrammarTarget;
    } else {
      state.selectedGrammarTarget = '__all_grammar__';
      els.selectGrammarPractice.value = '__all_grammar__';
    }

    const wordDecks = state.decks.filter((d) => d.category === 'main-words');
    els.selectWordSourceDeck.innerHTML = '';
    const allWordsOpt = document.createElement('option');
    allWordsOpt.value = '__all_words__';
    allWordsOpt.textContent = 'All Words Topics (Random)';
    els.selectWordSourceDeck.appendChild(allWordsOpt);

    wordDecks.forEach((deck) => {
      const opt = document.createElement('option');
      opt.value = deck.id;
      const prefix = deck.emoji && !titleStartsWithEmoji(deck.title) ? `${deck.emoji} ` : '';
      opt.textContent = `${prefix}${deck.title} (${deck.cards.length} words)`;
      els.selectWordSourceDeck.appendChild(opt);
    });

    if ([...els.selectWordSourceDeck.options].some((o) => o.value === state.wordSourceDeckId)) {
      els.selectWordSourceDeck.value = state.wordSourceDeckId;
    } else {
      state.wordSourceDeckId = '__all_words__';
      els.selectWordSourceDeck.value = '__all_words__';
    }
  }

  function updatePracticeLockUI() {
    const isLocked = Boolean(state.currentTestPrompt);
    els.btnGenerateSentence.disabled = isLocked;
    els.selectGrammarPractice.disabled = isLocked;
    els.selectWordSourceDeck.disabled = isLocked;
    els.btnFinishGrammarPractice.classList.toggle('hidden', !isLocked);
  }

  function getSelectedGrammarPool() {
    const target = els.selectGrammarPractice.value || state.selectedGrammarTarget;
    state.selectedGrammarTarget = target;
    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const pool = [];

    if (target.startsWith('card:')) {
      const [, deckId, cardId] = target.split(':');
      const deck = grammarDecks.find((d) => d.id === deckId);
      const card = deck && deck.cards.find((c) => c.id === cardId);
      if (deck && card) pool.push({ deck, card });
    } else if (target.startsWith('deck:')) {
      const deckId = target.slice(5);
      const deck = grammarDecks.find((d) => d.id === deckId);
      if (deck) deck.cards.forEach((card) => pool.push({ deck, card }));
    }

    if (pool.length === 0) {
      grammarDecks.forEach((deck) => {
        deck.cards.forEach((card) => pool.push({ deck, card }));
      });
    }
    return pool;
  }

  function getSelectedWordCards() {
    const sourceId = els.selectWordSourceDeck.value || state.wordSourceDeckId;
    state.wordSourceDeckId = sourceId;
    const wordDecks = state.decks.filter((d) => d.category === 'main-words');

    const allCards = [];
    wordDecks.forEach((d) => {
      d.cards.forEach((c) => allCards.push({ ...c, _deckTitle: d.title }));
    });

    if (sourceId !== '__all_words__') {
      const chosenDeck = wordDecks.find((d) => d.id === sourceId);
      if (chosenDeck && chosenDeck.cards.length > 0) {
        return {
          primary: chosenDeck.cards.map((c) => ({ ...c, _deckTitle: chosenDeck.title })),
          all: allCards,
          deckTitle: chosenDeck.title
        };
      }
    }

    return { primary: allCards, all: allCards, deckTitle: '' };
  }

  function generateNewGrammarPrompt() {
    const Engine = window.KoreanGrammarEngine;
    if (!Engine) return;

    const grammarPool = getSelectedGrammarPool();
    const { primary, all, deckTitle } = getSelectedWordCards();

    state.currentTestPrompt = Engine.buildSentencePrompt(grammarPool, primary, all, deckTitle);
    els.inputKoreanAnswer.value = '';
    els.grammarFeedbackBox.classList.add('hidden');
    updatePracticeLockUI();
    renderGrammarTestView();
    els.inputKoreanAnswer.focus();
  }

  function resetGrammarPracticeSession() {
    state.currentTestPrompt = null;
    els.inputKoreanAnswer.value = '';
    els.grammarFeedbackBox.classList.add('hidden');
    updatePracticeLockUI();
    renderGrammarTestView();
  }

  function checkCurrentKoreanAnswer() {
    const Engine = window.KoreanGrammarEngine;
    if (!Engine) return;

    if (!state.currentTestPrompt) {
      generateNewGrammarPrompt();
    }

    const p = state.currentTestPrompt;
    const result = Engine.evaluateUserKoreanTranslation(p, els.inputKoreanAnswer.value);
    state.grammarTestCheckedCount += 1;

    els.grammarTestScore.textContent = `📊 ${state.grammarTestCheckedCount} checked`;
    els.grammarFeedbackBox.classList.remove('hidden');

    if (result.allCorrect) {
      awardStudyXp(20, 'Sentence Test');
      els.grammarFeedbackBox.className =
        'rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 space-y-3';
      els.feedbackStatusBadge.className =
        'text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-600 text-white';
      els.feedbackStatusBadge.textContent = '✓ Great Job — Accurate Translation! (+20 XP)';
    } else {
      els.grammarFeedbackBox.className =
        'rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 space-y-3';
      els.feedbackStatusBadge.className =
        'text-xs font-extrabold px-3 py-1 rounded-full bg-amber-600 text-white';
      els.feedbackStatusBadge.textContent = '✕ Needs Revision — See Why Below';
    }

    els.feedbackGrammarRule.textContent = p.grammarPattern;
    els.feedbackDiagnosticsList.innerHTML = '';
    result.diagnostics.forEach((d) => {
      const row = document.createElement('p');
      row.className = d.ok ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium';
      row.textContent = `${d.ok ? '✓' : '✕'} ${d.text}`;
      els.feedbackDiagnosticsList.appendChild(row);
    });

    els.feedbackModelKorean.textContent = p.modelKorean;
    els.feedbackModelBreakdown.textContent = `Key parts: ${p.expectedTokens.join(' + ')}`;
    speakKorean(p.modelKorean, 'fast');
  }

  function renderGrammarTestView() {
    populateGrammarPracticeDropdowns();
    updatePracticeLockUI();
    els.grammarTestScore.textContent = `📊 ${state.grammarTestCheckedCount} checked`;

    const p = state.currentTestPrompt;
    if (!p) {
      els.promptGrammarBadge.textContent = '📐 Ready to Practice';
      els.promptVocabPills.innerHTML = '';
      els.grammarEnglishPrompt.textContent = 'Click "New Random Prompt" to start.';
      els.grammarPatternHint.textContent =
        'Choose your grammar rule and word source above, then click New Random Prompt.';
      return;
    }

    els.promptGrammarBadge.textContent = `📐 ${p.grammarDeckTitle}: ${p.grammarPattern}`;
    els.promptVocabPills.innerHTML = '';
    (p.usedWords || []).forEach((w) => {
      const pill = document.createElement('span');
      pill.className =
        'px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold';
      pill.textContent = w;
      els.promptVocabPills.appendChild(pill);
    });

    els.grammarEnglishPrompt.textContent = p.englishSentence;
    els.grammarPatternHint.textContent = p.grammarExample ? `Tip: ${p.grammarExample}` : '';
  }

  function renderAll() {
    renderHeaderRankBadge();
    renderHeaderCategoryToggle();
    renderDeckTabs();
    renderActiveDeckBanner();

    els.viewStudy?.classList.add('hidden');
    els.viewQuiz?.classList.add('hidden');
    els.viewMatch?.classList.add('hidden');
    els.viewTyping?.classList.add('hidden');
    els.viewManage?.classList.add('hidden');
    els.viewGrammarTest?.classList.add('hidden');

    if (isGrammarTestActive()) {
      stopMatchTimer();
      stopTypingTimer();
      els.viewGrammarTest?.classList.remove('hidden');
      renderGrammarTestView();
    } else if (state.mode === 'study') {
      stopMatchTimer();
      stopTypingTimer();
      els.viewStudy?.classList.remove('hidden');
      renderStudyView();
    } else if (state.mode === 'quiz') {
      stopMatchTimer();
      stopTypingTimer();
      els.viewQuiz?.classList.remove('hidden');
      renderQuizView();
    } else if (state.mode === 'match') {
      stopTypingTimer();
      els.viewMatch?.classList.remove('hidden');
      renderMatchView();
    } else if (state.mode === 'typing') {
      stopMatchTimer();
      els.viewTyping?.classList.remove('hidden');
      renderTypingView();
    } else {
      stopMatchTimer();
      stopTypingTimer();
      els.viewManage?.classList.remove('hidden');
      renderManageView();
    }
  }

  function openTopicModal(mode) {
    state.topicModalMode = mode;
    if (mode === 'rename') {
      const deck = getActiveDeck();
      if (!deck) return;
      els.topicModalTitle.textContent = 'Rename Topic';
      els.inputTopicEmoji.value = deck.emoji || '';
      els.inputTopicName.value = deck.title || '';
    } else {
      els.topicModalTitle.textContent =
        state.mainCategory === 'main-grammar' ? 'New Grammar Topic' : 'New Words Topic';
      els.inputTopicEmoji.value = state.mainCategory === 'main-grammar' ? '📐' : '';
      els.inputTopicName.value = '';
    }
    els.topicModal.classList.remove('hidden');
    els.inputTopicName.focus();
  }

  function closeTopicModal() {
    els.topicModal.classList.add('hidden');
  }

  function handleSaveTopicModal() {
    const name = els.inputTopicName.value.trim();
    const emoji = els.inputTopicEmoji.value.trim();
    if (!name) return;

    if (state.topicModalMode === 'rename') {
      const deck = getActiveDeck();
      if (deck) {
        deck.title = name;
        deck.emoji = titleStartsWithEmoji(name) ? '' : emoji;
      }
    } else {
      const newDeck = {
        id: `deck-${Date.now()}`,
        category: state.mainCategory,
        title: name,
        emoji: titleStartsWithEmoji(name) ? '' : emoji,
        cards: []
      };
      state.decks.push(newDeck);
      state.activeDeckId = newDeck.id;
      if (state.mainCategory === 'main-grammar') {
        state.grammarSubView = 'deck';
      }
      state.mode = 'manage';
    }

    saveState();
    closeTopicModal();
    renderAll();
  }

  function deleteCurrentActiveDeck() {
    const deck = getActiveDeck();
    if (!deck) return;
    state.decks = state.decks.filter((d) => d.id !== deck.id);
    if (state.mainCategory === 'main-grammar') {
      ensureDefaultGrammarDeck();
    }
    ensureActiveDeckExists();
    rebuildStudyOrder(false);
    saveState();
    renderAll();
    showToast(`Deleted "${deck.title}"`);
  }

  function bindEvents() {
    els.btnToggleTheme?.addEventListener('click', () => {
      const isDark = document.documentElement.classList.contains('dark');
      applyTheme(isDark ? 'light' : 'dark');
    });

    els.btnToggleMainCategory?.addEventListener('click', () => {
      state.mainCategory = state.mainCategory === 'main-words' ? 'main-grammar' : 'main-words';
      stopMatchTimer();
      stopTypingTimer();
      state.mode = 'study';
      state.filter = 'all';
      state.isFlipped = false;
      if (state.mainCategory === 'main-grammar') {
        state.grammarSubView = 'test';
      }
      ensureActiveDeckExists();
      state.studyOrder = [];
      rebuildStudyOrder(false);
      saveState();
      renderAll();
    });

    els.btnDataMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = els.dataDropdownPanel?.classList.contains('hidden');
      els.dataDropdownPanel?.classList.toggle('hidden', !isHidden);
      els.btnDataMenu?.setAttribute('aria-expanded', String(Boolean(isHidden)));
    });

    document.addEventListener('click', (e) => {
      if (els.dataMenuContainer && !els.dataMenuContainer.contains(e.target)) {
        els.dataDropdownPanel?.classList.add('hidden');
        els.btnDataMenu?.setAttribute('aria-expanded', 'false');
      }
    });

    els.btnSyncGithub?.addEventListener('click', () => {
      els.dataDropdownPanel?.classList.add('hidden');
      syncFromGitHubDecksJson(false);
    });

    els.btnExportJson?.addEventListener('click', () => {
      els.dataDropdownPanel?.classList.add('hidden');
      const blob = new Blob([JSON.stringify({ decks: state.decks }, null, 2)], {
        type: 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'decks.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported decks.json');
    });

    els.inputImportJson?.addEventListener('change', (e) => {
      els.dataDropdownPanel?.classList.add('hidden');
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.decks) ? parsed.decks : [];
          if (list.length === 0) throw new Error('Invalid decks JSON format');
          state.decks = list.map((d, i) => normalizeDeckObject(d, i));
          ensureDefaultGrammarDeck();
          ensureActiveDeckExists();
          rebuildStudyOrder(false);
          saveState();
          renderAll();
          showToast(`Imported ${state.decks.length} topics!`);
        } catch (err) {
          showToast(`Import failed: ${err.message}`);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    els.btnAddTopic?.addEventListener('click', () => openTopicModal('create'));
    els.btnRenameDeck?.addEventListener('click', () => openTopicModal('rename'));
    els.btnDeleteDeckHeader?.addEventListener('click', deleteCurrentActiveDeck);
    els.btnDeleteDeck?.addEventListener('click', deleteCurrentActiveDeck);
    els.btnCancelTopicModal?.addEventListener('click', closeTopicModal);
    els.btnSaveTopicModal?.addEventListener('click', handleSaveTopicModal);

    els.btnModeStudy?.addEventListener('click', () => {
      state.mode = 'study';
      rebuildStudyOrder(false);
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
      state.mode = 'typing';
      startTypingTest();
      renderAll();
    });

    els.btnModeManage?.addEventListener('click', () => {
      state.mode = 'manage';
      renderAll();
    });

    els.btnRestartMatch?.addEventListener('click', () => {
      startSpeedMatchGame();
    });

    els.btnMatchPlayAgain?.addEventListener('click', () => {
      startSpeedMatchGame();
    });

    els.btnRestartTyping?.addEventListener('click', () => {
      startTypingTest();
    });

    els.btnTypingPlayAgain?.addEventListener('click', () => {
      startTypingTest();
    });

    els.btnTypingSpeakFast?.addEventListener('click', () => {
      const currentItem = state.typing.queue[state.typing.currentIndex];
      if (currentItem) speakKorean(currentItem.kr, 'fast');
    });

    els.inputTypingBox?.addEventListener('input', () => {
      beginTypingCountdownIfNeeded();
      submitCurrentTypingAttempt(false);
    });

    els.inputTypingBox?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        beginTypingCountdownIfNeeded();
        submitCurrentTypingAttempt(true);
      } else if (e.key === ' ') {
        const currentItem = state.typing.queue[state.typing.currentIndex];
        if (currentItem && !currentItem.kr.includes(' ')) {
          e.preventDefault();
          beginTypingCountdownIfNeeded();
          submitCurrentTypingAttempt(true);
        }
      }
    });

    els.selectQuizDirection?.addEventListener('change', () => {
      startDeckQuiz();
    });

    els.btnRestartQuiz?.addEventListener('click', () => {
      startDeckQuiz();
    });

    els.btnQuizPlayAgain?.addEventListener('click', () => {
      startDeckQuiz();
    });

    els.btnQuizNext?.addEventListener('click', () => {
      state.quiz.currentIndex += 1;
      state.quiz.answered = false;
      renderQuizView();
    });

    els.btnQuizSpeakSlow?.addEventListener('click', () => {
      const currentQ = state.quiz.questions[state.quiz.currentIndex];
      if (currentQ) speakKorean(currentQ.koreanAudioText, 'slow');
    });

    els.btnQuizSpeakFast?.addEventListener('click', () => {
      const currentQ = state.quiz.questions[state.quiz.currentIndex];
      if (currentQ) speakKorean(currentQ.koreanAudioText, 'fast');
    });

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.getAttribute('data-filter') || 'all';
        rebuildStudyOrder(false);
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
      renderStudyView();
    });

    els.flashcardInner?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      state.isFlipped = !state.isFlipped;
      els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
    });

    els.btnSpeakFrontSlow?.addEventListener('click', (e) => {
      e.stopPropagation();
      const deck = getActiveDeck();
      const card = deck && deck.cards.find((c) => c.id === state.studyOrder[state.studyIndex]);
      if (card) speakKorean(card.kr, 'slow');
    });

    els.btnSpeakFrontFast?.addEventListener('click', (e) => {
      e.stopPropagation();
      const deck = getActiveDeck();
      const card = deck && deck.cards.find((c) => c.id === state.studyOrder[state.studyIndex]);
      if (card) speakKorean(card.kr, 'fast');
    });

    els.btnSpeakBackSlow?.addEventListener('click', (e) => {
      e.stopPropagation();
      const deck = getActiveDeck();
      const card = deck && deck.cards.find((c) => c.id === state.studyOrder[state.studyIndex]);
      if (card) speakKorean(card.kr, 'slow');
    });

    els.btnSpeakBackFast?.addEventListener('click', (e) => {
      e.stopPropagation();
      const deck = getActiveDeck();
      const card = deck && deck.cards.find((c) => c.id === state.studyOrder[state.studyIndex]);
      if (card) speakKorean(card.kr, 'fast');
    });

    els.btnPrevCard?.addEventListener('click', () => {
      state.studyIndex -= 1;
      state.isFlipped = false;
      renderStudyView();
    });

    els.btnNextCard?.addEventListener('click', () => {
      state.studyIndex += 1;
      state.isFlipped = false;
      renderStudyView();
    });

    els.btnToggleMastered?.addEventListener('click', () => {
      const deck = getActiveDeck();
      const card = deck && deck.cards.find((c) => c.id === state.studyOrder[state.studyIndex]);
      if (!card) return;
      card.mastered = !card.mastered;
      if (card.mastered) awardStudyXp(15, 'Mastered card');
      saveState();
      renderAll();
    });

    els.formAddCard?.addEventListener('submit', (e) => {
      e.preventDefault();
      const deck = getActiveDeck();
      if (!deck) return;
      const kr = els.inputNewKr.value.trim();
      const en = els.inputNewEn.value.trim();
      const note = els.inputNewNote.value.trim();
      if (!kr || !en) return;

      const exists = deck.cards.some(
        (c) => c.kr.trim().toLowerCase() === kr.toLowerCase()
      );
      if (exists) {
        showToast(`"${kr}" already exists in ${deck.title}!`);
        return;
      }

      deck.cards.push({
        id: `card-${Date.now()}`,
        kr,
        en,
        note,
        mastered: false
      });

      els.inputNewKr.value = '';
      els.inputNewEn.value = '';
      els.inputNewNote.value = '';
      saveState();
      renderAll();
      showToast('Added item!');
    });

    els.btnToggleBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.toggle('hidden');
      if (els.bulkAddPanel && !els.bulkAddPanel.classList.contains('hidden')) {
        els.textareaBulkList?.focus();
      }
    });

    els.btnCloseBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.add('hidden');
    });

    els.btnSubmitBulkList?.addEventListener('click', () => {
      const deck = getActiveDeck();
      if (!deck) return;
      const rawText = els.textareaBulkList?.value || '';
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length === 0) {
        showToast('Paste at least one line first.');
        return;
      }

      const existingKeys = new Set(
        deck.cards.map((c) => c.kr.trim().toLowerCase())
      );

      let addedCount = 0;
      let skippedCount = 0;

      lines.forEach((line, idx) => {
        const parts = line.includes('|')
          ? line.split('|').map((p) => p.trim())
          : line.split(/\s+-\s+|\t/).map((p) => p.trim());

        const kr = parts[0] || '';
        const en = parts[1] || '';
        const note = parts.slice(2).join(' - ').trim();

        if (!kr || !en) return;

        const key = kr.toLowerCase();
        if (existingKeys.has(key)) {
          skippedCount += 1;
          return;
        }

        existingKeys.add(key);
        deck.cards.push({
          id: `card-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
          kr,
          en,
          note,
          mastered: false
        });
        addedCount += 1;
      });

      if (els.textareaBulkList) els.textareaBulkList.value = '';
      saveState();
      renderAll();
      showToast(`Added ${addedCount} new items (${skippedCount} already existed).`);
    });

    els.selectGrammarPractice?.addEventListener('change', (e) => {
      state.selectedGrammarTarget = e.target.value;
    });

    els.selectWordSourceDeck?.addEventListener('change', (e) => {
      state.wordSourceDeckId = e.target.value;
    });

    els.btnGenerateSentence?.addEventListener('click', generateNewGrammarPrompt);
    els.btnNextGrammarPrompt?.addEventListener('click', generateNewGrammarPrompt);
    els.btnFinishGrammarPractice?.addEventListener('click', resetGrammarPracticeSession);
    els.btnCheckKoreanAnswer?.addEventListener('click', checkCurrentKoreanAnswer);

    els.btnSpeakModelSlow?.addEventListener('click', () => {
      if (state.currentTestPrompt) {
        speakKorean(state.currentTestPrompt.modelKorean, 'slow');
      }
    });

    els.btnSpeakModelFast?.addEventListener('click', () => {
      if (state.currentTestPrompt) {
        speakKorean(state.currentTestPrompt.modelKorean, 'fast');
      }
    });

    els.btnClearKoreanInput?.addEventListener('click', () => {
      if (els.inputKoreanAnswer) {
        els.inputKoreanAnswer.value = '';
        els.inputKoreanAnswer.focus();
      }
    });

    els.inputKoreanAnswer?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        checkCurrentKoreanAnswer();
      }
    });

    if (els.btnOpenRanking) {
      els.btnOpenRanking.addEventListener('click', () => {
        renderRankingModal();
        els.rankingModal.classList.remove('hidden');
      });
    }

    if (els.btnCloseRankingModal) {
      els.btnCloseRankingModal.addEventListener('click', () => {
        els.rankingModal.classList.add('hidden');
      });
    }

    if (els.btnAddPlayerProfile) {
      els.btnAddPlayerProfile.addEventListener('click', () => {
        const count = state.ranking.profiles.length + 1;
        const avatars = ['🧑‍💻', '🧑‍🎓', '🦊', '🐯', '🐼', '🚀'];
        const newProfile = {
          id: `player-${Date.now()}`,
          name: `Player ${count}`,
          avatar: avatars[(count - 1) % avatars.length],
          dailyXp: 0,
          totalXp: 0,
          streak: 1,
          lastActiveDate: getLocalTodayKey()
        };
        state.ranking.profiles.push(newProfile);
        state.ranking.activeProfileId = newProfile.id;
        saveState();
        renderHeaderRankBadge();
        renderRankingModal();
        showToast(`Created & switched to ${newProfile.name}`);
      });
    }

    if (els.btnSaveNickname) {
      els.btnSaveNickname.addEventListener('click', () => {
        const newName = (els.inputUserNickname.value || '').trim();
        if (!newName) return;
        const activePlayer = getActivePlayerProfile();
        activePlayer.name = newName;
        saveState();
        renderHeaderRankBadge();
        renderRankingModal();
        showToast(`Updated name to "${newName}"`);
      });
    }

    if (els.btnCopyScoreCode) {
      els.btnCopyScoreCode.addEventListener('click', () => {
        ensureDailyRankingFresh();
        const p = getActivePlayerProfile();
        const code = `KR-RANK|${encodeURIComponent(p.name)}|${p.dailyXp || 0}|${p.totalXp || 0}|${p.streak || 1}|${state.ranking.todayKey}`;
        const tempInput = document.createElement('input');
        tempInput.value = code;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        showToast('Copied your daily score code! Send it to your brother.');
      });
    }

    if (els.btnImportRivalCode) {
      els.btnImportRivalCode.addEventListener('click', () => {
        const raw = (els.inputImportRivalCode.value || '').trim();
        if (!raw.startsWith('KR-RANK|')) {
          showToast('Invalid score code. Ask your brother to tap "Copy My Score".');
          return;
        }
        const parts = raw.split('|');
        const rivalName = decodeURIComponent(parts[1] || 'Brother');
        const rivalDailyXp = Number(parts[2]) || 0;
        const rivalTotalXp = Number(parts[3]) || 0;
        const rivalStreak = Number(parts[4]) || 1;
        const codeDate = parts[5] || getLocalTodayKey();
        const effectiveDaily = codeDate === getLocalTodayKey() ? rivalDailyXp : 0;

        const existing = state.ranking.profiles.find(
          (p) => p.name.toLowerCase() === rivalName.toLowerCase() && p.id !== state.ranking.activeProfileId
        );
        if (existing) {
          existing.dailyXp = effectiveDaily;
          existing.totalXp = rivalTotalXp;
          existing.streak = rivalStreak;
          existing.lastActiveDate = codeDate;
        } else {
          state.ranking.profiles.push({
            id: `rival-${Date.now()}`,
            name: rivalName,
            avatar: '🧑‍🎓',
            dailyXp: effectiveDaily,
            totalXp: rivalTotalXp,
            streak: rivalStreak,
            lastActiveDate: codeDate
          });
        }

        els.inputImportRivalCode.value = '';
        saveState();
        renderRankingModal();
        showToast(`Updated ${rivalName}'s daily score (${effectiveDaily} XP today)!`);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (isGrammarTestActive() || state.mode !== 'study') return;

      if (e.code === 'Space') {
        e.preventDefault();
        state.isFlipped = !state.isFlipped;
        els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
      } else if (e.code === 'ArrowRight') {
        state.studyIndex += 1;
        state.isFlipped = false;
        renderStudyView();
      } else if (e.code === 'ArrowLeft') {
        state.studyIndex -= 1;
        state.isFlipped = false;
        renderStudyView();
      }
    });
  }

  function initApp() {
    initTheme();
    loadState();
    bindEvents();
    renderAll();
    syncFromGitHubDecksJson(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
