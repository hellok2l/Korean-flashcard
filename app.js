(function () {
  'use strict';

  const STORAGE_KEY = 'korean_flashcards_grammar_studio_v3';
  const THEME_KEY = 'korean_flashcards_theme_v1';
  const GITHUB_DECKS_URL = 'https://raw.githubusercontent.com/hellok2l/Korean-Flashcard/main/decks.json';

  const DEFAULT_WORDS_DECKS = [
    {
      id: 'deck-words-daily',
      mainTabId: 'main-words',
      title: 'Daily & Places',
      emoji: '🏙️',
      cards: [
        { id: 'w1', kr: '도서관', en: 'library', note: 'Study place', mastered: false },
        { id: 'w2', kr: '카페', en: 'cafe', note: 'Coffee shop', mastered: false },
        { id: 'w3', kr: '공원', en: 'park', note: 'Outdoor park', mastered: false },
        { id: 'w4', kr: '학교', en: 'school', note: 'School', mastered: false },
        { id: 'w5', kr: '집', en: 'home', note: 'House / Home', mastered: false },
        { id: 'w6', kr: '커피', en: 'coffee', note: 'Drink', mastered: false },
        { id: 'w7', kr: '사과', en: 'apple', note: 'Fruit', mastered: false },
        { id: 'w8', kr: '날씨', en: 'weather', note: 'Weather', mastered: false },
        { id: 'w9', kr: '오늘', en: 'today', note: 'Time', mastered: false },
        { id: 'w10', kr: '내일', en: 'tomorrow', note: 'Time', mastered: false },
        { id: 'w11', kr: '어제', en: 'yesterday', note: 'Time', mastered: false },
        { id: 'w12', kr: '좋다', en: 'good', note: 'Adjective (base form)', mastered: false },
        { id: 'w13', kr: '예쁘다', en: 'pretty', note: 'Adjective (base form)', mastered: false },
        { id: 'w14', kr: '맛있다', en: 'delicious', note: 'Adjective (base form)', mastered: false }
      ]
    },
    {
      id: 'deck-words-taste',
      mainTabId: 'main-words',
      title: 'Taste',
      emoji: '😛',
      cards: [
        { id: 't1', kr: '달다', en: 'sweet', note: 'Base form', mastered: false },
        { id: 't2', kr: '맵다', en: 'spicy', note: 'Base form', mastered: false },
        { id: 't3', kr: '짜다', en: 'salty', note: 'Base form', mastered: false },
        { id: 't4', kr: '쓰다', en: 'bitter', note: 'Base form', mastered: false },
        { id: 't5', kr: '시다', en: 'sour', note: 'Base form', mastered: false },
        { id: 't6', kr: '고소하다', en: 'nutty / savory', note: 'Base form', mastered: false },
        { id: 't7', kr: '달콤하다', en: 'sweet and pleasant', note: 'Base form', mastered: false },
        { id: 't8', kr: '단맛', en: 'sweet taste', note: 'Noun', mastered: false },
        { id: 't9', kr: '매운맛', en: 'spicy taste', note: 'Noun', mastered: false }
      ]
    },
    {
      id: 'deck-words-color',
      mainTabId: 'main-words',
      title: 'Color',
      emoji: '❤️',
      cards: [
        { id: 'c1', kr: '빨간색', en: 'red', note: 'Color noun', mastered: false },
        { id: 'c2', kr: '파란색', en: 'blue', note: 'Color noun', mastered: false },
        { id: 'c3', kr: '노란색', en: 'yellow', note: 'Color noun', mastered: false },
        { id: 'c4', kr: '주황색', en: 'orange', note: 'Color noun', mastered: false },
        { id: 'c5', kr: '하얀색', en: 'white', note: 'Color noun', mastered: false },
        { id: 'c6', kr: '검은색', en: 'black', note: 'Color noun', mastered: false },
        { id: 'c7', kr: '밝다', en: 'bright', note: 'Base form', mastered: false },
        { id: 'c8', kr: '진하다', en: 'deep / rich', note: 'Base form', mastered: false }
      ]
    }
  ];

  const DEFAULT_GRAMMAR_CARDS = [
    { id: 'g-topic', kr: '은 / 는', en: 'Topic marker ("As for...")', note: '저는 학생이에요. (As for me, I am a student.)', mastered: false },
    { id: 'g-subject', kr: '이 / 가', en: 'Subject marker (identifies subject)', note: '날씨가 좋아요. (The weather is good.)', mastered: false },
    { id: 'g-object', kr: '을 / 를', en: 'Object marker (receives action)', note: '커피를 마셔요. (I drink coffee.)', mastered: false },
    { id: 'g-place-to', kr: '에', en: 'Destination / Time ("to / at")', note: '학교에 가요. (I go to school.)', mastered: false },
    { id: 'g-place-at', kr: '에서', en: 'Action location ("at / in")', note: '도서관에서 공부해요. (I study at the library.)', mastered: false },
    { id: 'g-present', kr: '-아/어요', en: 'Polite present tense', note: '오늘 날씨가 따뜻해요. (Today the weather is warm.)', mastered: false },
    { id: 'g-past', kr: '-았/었어요', en: 'Polite past tense', note: '어제 카페에 갔어요. (I went to the cafe yesterday.)', mastered: false },
    { id: 'g-future', kr: '-(으)ㄹ 거예요', en: 'Polite future tense ("will / going to")', note: '내일 공원에 갈 거예요. (I will go to the park tomorrow.)', mastered: false }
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
    topicModalMode: 'create'
  };

  const els = {
    syncStatusLabel: document.getElementById('sync-status-label'),
    btnToggleMainCategory: document.getElementById('btn-toggle-main-category'),
    toggleCategoryIcon: document.getElementById('toggle-category-icon'),
    toggleCategoryText: document.getElementById('toggle-category-text'),
    btnSyncGithub: document.getElementById('btn-sync-github'),
    btnExportJson: document.getElementById('btn-export-json'),
    inputImportJson: document.getElementById('input-import-json'),
    btnToggleTheme: document.getElementById('btn-toggle-theme'),
    themeToggleIcon: document.getElementById('theme-toggle-icon'),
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
    btnSpeakFront: document.getElementById('btn-speak-front'),
    cardFrontText: document.getElementById('card-front-text'),
    cardFrontSub: document.getElementById('card-front-sub'),
    cardBackLang: document.getElementById('card-back-lang'),
    btnSpeakBack: document.getElementById('btn-speak-back'),
    cardBackText: document.getElementById('card-back-text'),
    cardBackNote: document.getElementById('card-back-note'),
    emptyStudyState: document.getElementById('empty-study-state'),
    btnPrevCard: document.getElementById('btn-prev-card'),
    cardCounter: document.getElementById('card-counter'),
    btnNextCard: document.getElementById('btn-next-card'),
    btnToggleMastered: document.getElementById('btn-toggle-mastered'),
    viewManage: document.getElementById('view-manage'),
    formAddCard: document.getElementById('form-add-card'),
    inputNewKr: document.getElementById('input-new-kr'),
    inputNewEn: document.getElementById('input-new-en'),
    inputNewNote: document.getElementById('input-new-note'),
    btnDeleteDeck: document.getElementById('btn-delete-deck'),
    manageCardsList: document.getElementById('manage-cards-list'),
    viewGrammarTest: document.getElementById('view-grammar-test'),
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
    btnSpeakModelKorean: document.getElementById('btn-speak-model-korean'),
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
    btnSaveTopicModal: document.getElementById('btn-save-topic-modal')
  };

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    if (els.themeToggleIcon) els.themeToggleIcon.textContent = isDark ? '☀️' : '🌙';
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
    els.toastMessage.textContent = msg;
    els.toastBanner.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toastBanner.classList.add('hidden'), 3200);
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mainCategory: state.mainCategory,
          decks: state.decks,
          activeDeckId: state.activeDeckId,
          grammarSubView: state.grammarSubView,
          mode: state.mode,
          filter: state.filter,
          direction: state.direction,
          grammarTestCheckedCount: state.grammarTestCheckedCount
        })
      );
    } catch (err) {
      console.warn('Could not save state:', err);
    }
  }

  function speakKorean(text) {
    if (!text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ko-KR';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch (err) {
      console.warn('Speech synthesis unavailable:', err);
    }
  }

  function normalizeCardObject(rawCard, idx) {
    const { containsHangul, containsLatin } = window.KoreanGrammarEngine;
    let kr = String(rawCard.kr || rawCard.korean || rawCard.front || rawCard.word || '').trim();
    let en = String(rawCard.en || rawCard.english || rawCard.back || rawCard.meaning || '').trim();
    const note = String(rawCard.note || rawCard.hint || rawCard.romanization || '').trim();

    if (containsHangul(en) && !containsHangul(kr) && containsLatin(kr)) {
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

  function normalizeDeckObject(rawDeck, idx) {
    const title = rawDeck.title || rawDeck.name || rawDeck.topic || rawDeck.deckName || rawDeck.label || `Topic ${idx + 1}`;
    const emoji = rawDeck.emoji || rawDeck.icon || '📚';
    const isGrammar =
      rawDeck.mainTabId === 'main-grammar' ||
      rawDeck.category === 'grammar' ||
      /grammar|particle|tense|문법/i.test(title);
    const rawCards = Array.isArray(rawDeck.cards) ? rawDeck.cards : Array.isArray(rawDeck.items) ? rawDeck.items : [];
    return {
      id: rawDeck.id || `deck-${Date.now()}-${idx}`,
      mainTabId: isGrammar ? 'main-grammar' : 'main-words',
      title: String(title).trim(),
      emoji: String(emoji).trim(),
      cards: rawCards.map((c, cIdx) => normalizeCardObject(c, cIdx)).filter((c) => c.kr || c.en)
    };
  }

  function ensureDefaultGrammarDeck() {
    if (!state.decks.some((d) => d.mainTabId === 'main-grammar')) {
      state.decks.push({
        id: 'deck-grammar-essentials',
        mainTabId: 'main-grammar',
        title: 'Essential Particles & Tenses',
        emoji: '📐',
        cards: DEFAULT_GRAMMAR_CARDS.map((c) => ({ ...c }))
      });
    }
  }

  function getDecksInActiveCategory() {
    return state.decks.filter((d) => (d.mainTabId || 'main-words') === state.mainCategory);
  }

  function ensureActiveDeckExists() {
    const list = getDecksInActiveCategory();
    if (list.length === 0) {
      state.activeDeckId = null;
      return;
    }
    if (!list.some((d) => d.id === state.activeDeckId)) {
      state.activeDeckId = list[0].id;
    }
  }

  function getActiveDeck() {
    return state.decks.find((d) => d.id === state.activeDeckId) || null;
  }

  function isGrammarTestActive() {
    return state.mainCategory === 'main-grammar' && state.grammarSubView === 'test';
  }

  function loadState() {
    state.decks = DEFAULT_WORDS_DECKS.map((d) => normalizeDeckObject(d, 0));
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.decks) && parsed.decks.length > 0) {
          state.decks = parsed.decks.map((d, idx) => normalizeDeckObject(d, idx));
        }
        if (parsed.mainCategory === 'main-words' || parsed.mainCategory === 'main-grammar') state.mainCategory = parsed.mainCategory;
        if (parsed.activeDeckId) state.activeDeckId = parsed.activeDeckId;
        if (parsed.grammarSubView === 'test' || parsed.grammarSubView === 'deck') state.grammarSubView = parsed.grammarSubView;
        if (parsed.mode === 'study' || parsed.mode === 'manage') state.mode = parsed.mode;
        if (['all', 'learning', 'mastered'].includes(parsed.filter)) state.filter = parsed.filter;
        if (parsed.direction === 'kr-en' || parsed.direction === 'en-kr') state.direction = parsed.direction;
        if (typeof parsed.grammarTestCheckedCount === 'number') state.grammarTestCheckedCount = parsed.grammarTestCheckedCount;
      }
    } catch (err) {
      console.warn('Could not load saved state:', err);
    }

    state.selectedGrammarTarget = '__all_grammar__';
    state.wordSourceDeckId = '__all_words__';
    state.currentTestPrompt = null;

    ensureDefaultGrammarDeck();
    ensureActiveDeckExists();
    resetStudyOrder(false);
  }

  async function syncFromGitHubDecksJson(silent = false) {
    try {
      els.syncStatusLabel.textContent = 'Syncing decks.json from GitHub...';
      const res = await fetch(`${GITHUB_DECKS_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const remoteList = Array.isArray(data) ? data : Array.isArray(data.decks) ? data.decks : [];
      if (remoteList.length === 0) throw new Error('No decks found in decks.json');

      const localMasteredMap = new Map();
      state.decks.forEach((d) => {
        d.cards.forEach((c) => {
          if (c.mastered) localMasteredMap.set(`${c.kr}::${c.en}`, true);
        });
      });

      const normalizedRemote = remoteList.map((rDeck, idx) => {
        const norm = normalizeDeckObject(rDeck, idx);
        norm.cards.forEach((c) => {
          if (localMasteredMap.has(`${c.kr}::${c.en}`)) c.mastered = true;
        });
        return norm;
      });

      const remoteIds = new Set(normalizedRemote.map((d) => d.id));
      const customLocalDecks = state.decks.filter((d) => !remoteIds.has(d.id));
      state.decks = [...normalizedRemote, ...customLocalDecks];

      ensureDefaultGrammarDeck();
      ensureActiveDeckExists();
      resetStudyOrder(false);
      saveState();
      renderAll();
      els.syncStatusLabel.textContent = `Synced ${normalizedRemote.length} topics from GitHub`;
      if (!silent) showToast(`Synced ${normalizedRemote.length} topics from GitHub!`);
    } catch (err) {
      els.syncStatusLabel.textContent = 'Using saved browser decks';
      if (!silent) showToast(`GitHub sync note: ${err.message}`);
    }
  }

  function getFilteredGrammarCardsForPractice() {
    const grammarDecks = state.decks.filter((d) => d.mainTabId === 'main-grammar');
    const allPairs = [];
    grammarDecks.forEach((deck) => deck.cards.forEach((card) => allPairs.push({ deck, card })));
    if (allPairs.length === 0) {
      return DEFAULT_GRAMMAR_CARDS.map((card) => ({
        deck: { id: 'deck-grammar-essentials', title: 'Essential Particles & Tenses' },
        card
      }));
    }

    const target = els.selectGrammarPractice ? els.selectGrammarPractice.value : state.selectedGrammarTarget;
    if (!target || target === '__all_grammar__') return allPairs;
    if (target.startsWith('deck:')) {
      const deckId = target.slice(5);
      const filtered = allPairs.filter((p) => p.deck.id === deckId);
      return filtered.length > 0 ? filtered : allPairs;
    }
    if (target.startsWith('card:')) {
      const cardId = target.slice(5);
      const filtered = allPairs.filter((p) => p.card.id === cardId);
      return filtered.length > 0 ? filtered : allPairs;
    }
    return allPairs;
  }

  function getWordCardsPool() {
    const wordDecks = state.decks.filter((d) => (d.mainTabId || 'main-words') === 'main-words');
    const allCombined = [];
    wordDecks.forEach((d) => d.cards.forEach((c) => allCombined.push({ ...c, _deckTitle: d.title, _deckId: d.id })));

    const sourceId = els.selectWordSourceDeck ? els.selectWordSourceDeck.value : state.wordSourceDeckId;
    if (sourceId && sourceId !== '__all_words__') {
      const chosen = wordDecks.find((d) => d.id === sourceId);
      if (chosen && chosen.cards.length > 0) {
        return {
          cards: chosen.cards.map((c) => ({ ...c, _deckTitle: chosen.title, _deckId: chosen.id })),
          allCards: allCombined,
          deckTitle: chosen.title
        };
      }
    }
    return { cards: allCombined, allCards: allCombined, deckTitle: 'All Words' };
  }

  function generateNewGrammarPrompt() {
    const grammarPool = getFilteredGrammarCardsForPractice();
    const { cards, allCards, deckTitle } = getWordCardsPool();
    state.currentTestPrompt = window.KoreanGrammarEngine.buildSentencePrompt(grammarPool, cards, allCards, deckTitle);
    els.inputKoreanAnswer.value = '';
    els.grammarFeedbackBox.classList.add('hidden');
    renderGrammarTestView();
    els.inputKoreanAnswer.focus();
  }

  function finishGrammarPracticeSession() {
    state.currentTestPrompt = null;
    state.selectedGrammarTarget = '__all_grammar__';
    state.wordSourceDeckId = '__all_words__';
    els.inputKoreanAnswer.value = '';
    els.grammarFeedbackBox.classList.add('hidden');
    saveState();
    renderGrammarTestView();
  }

  function checkUserKoreanAnswer() {
    if (!state.currentTestPrompt) {
      showToast('Click "New Random Prompt" first!');
      return;
    }
    const p = state.currentTestPrompt;
    const { allCorrect, diagnostics } = window.KoreanGrammarEngine.evaluateUserKoreanTranslation(
      p,
      els.inputKoreanAnswer.value.trim()
    );

    state.grammarTestCheckedCount += 1;
    saveState();
    els.grammarTestScore.textContent = `📊 ${state.grammarTestCheckedCount} checked`;

    els.grammarFeedbackBox.classList.remove(
      'hidden',
      'bg-emerald-50',
      'border-emerald-200',
      'bg-amber-50',
      'border-amber-200'
    );

    if (allCorrect) {
      els.grammarFeedbackBox.classList.add('bg-emerald-50', 'border-emerald-200');
      els.feedbackStatusBadge.className = 'text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-600 text-white';
      els.feedbackStatusBadge.textContent = '✓ Great Job! Correct';
    } else {
      els.grammarFeedbackBox.classList.add('bg-amber-50', 'border-amber-200');
      els.feedbackStatusBadge.className = 'text-xs font-extrabold px-3 py-1 rounded-full bg-amber-600 text-white';
      els.feedbackStatusBadge.textContent = '✕ Needs Revision — See Why Below';
    }

    els.feedbackGrammarRule.textContent = p.grammarPattern;
    els.feedbackDiagnosticsList.innerHTML = diagnostics
      .map(
        (d) => `
        <div class="flex items-start gap-2 ${d.ok ? 'text-emerald-800' : 'text-rose-700 font-medium'}">
          <span class="font-extrabold shrink-0">${d.ok ? '✓' : '✕'}</span>
          <span>${d.text}</span>
        </div>`
      )
      .join('');

    els.feedbackModelKorean.textContent = p.modelKorean;
    els.feedbackModelBreakdown.textContent = `Key parts: ${p.expectedTokens.join(' + ')}`;
  }

  function getFilteredCards(deck) {
    if (!deck) return [];
    if (state.filter === 'learning') return deck.cards.filter((c) => !c.mastered);
    if (state.filter === 'mastered') return deck.cards.filter((c) => c.mastered);
    return deck.cards;
  }

  function resetStudyOrder(shuffle = false) {
    const deck = getActiveDeck();
    const filtered = getFilteredCards(deck);
    state.studyOrder = filtered.map((c) => c.id);
    if (shuffle) {
      for (let i = state.studyOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.studyOrder[i], state.studyOrder[j]] = [state.studyOrder[j], state.studyOrder[i]];
      }
    }
    state.studyIndex = 0;
    state.isFlipped = false;
  }

  function renderHeaderAndTabs() {
    const grammarDecksCount = state.decks.filter((d) => d.mainTabId === 'main-grammar').length;
    const wordsDecksCount = state.decks.filter((d) => (d.mainTabId || 'main-words') === 'main-words').length;

    if (state.mainCategory === 'main-words') {
      els.toggleCategoryIcon.textContent = '📐';
      els.toggleCategoryText.textContent = `Switch to Grammar (${grammarDecksCount})`;
    } else {
      els.toggleCategoryIcon.textContent = '📚';
      els.toggleCategoryText.textContent = `Switch to Words (${wordsDecksCount})`;
    }

    const decksInCategory = getDecksInActiveCategory();
    els.deckTabsBar.innerHTML = '';

    if (state.mainCategory === 'main-grammar') {
      const testBtn = document.createElement('button');
      testBtn.type = 'button';
      const active = state.grammarSubView === 'test';
      testBtn.className = active
        ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-700 text-white text-xs sm:text-sm font-bold shadow-2xs cursor-pointer'
        : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-purple-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold cursor-pointer';
      testBtn.innerHTML = '<span>✍️</span><span>Sentence Test</span>';
      testBtn.addEventListener('click', () => {
        state.grammarSubView = 'test';
        saveState();
        renderAll();
      });
      els.deckTabsBar.appendChild(testBtn);
    }

    decksInCategory.forEach((deck) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected =
        deck.id === state.activeDeckId && (state.mainCategory === 'main-words' || state.grammarSubView === 'deck');
      btn.className = isSelected
        ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-bold shadow-2xs cursor-pointer'
        : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold cursor-pointer';
      btn.innerHTML = `<span>${deck.emoji}</span><span>${deck.title}</span><span class="opacity-75 text-[11px]">(${deck.cards.length})</span>`;
      btn.addEventListener('click', () => {
        state.activeDeckId = deck.id;
        if (state.mainCategory === 'main-grammar') state.grammarSubView = 'deck';
        resetStudyOrder(false);
        saveState();
        renderAll();
      });
      els.deckTabsBar.appendChild(btn);
    });
  }

  function renderGrammarTestView() {
    const grammarDecks = state.decks.filter((d) => d.mainTabId === 'main-grammar');
    const totalPatterns = grammarDecks.reduce((sum, d) => sum + d.cards.length, 0);

    const prevGrammarVal = els.selectGrammarPractice.value || state.selectedGrammarTarget;
    els.selectGrammarPractice.innerHTML = `<option value="__all_grammar__">All Grammar Patterns (${totalPatterns} patterns)</option>`;

    grammarDecks.forEach((gDeck) => {
      const group = document.createElement('optgroup');
      group.label = `${gDeck.emoji} ${gDeck.title}`;

      const deckOpt = document.createElement('option');
      deckOpt.value = `deck:${gDeck.id}`;
      deckOpt.textContent = `All in ${gDeck.title} (${gDeck.cards.length})`;
      if (prevGrammarVal === `deck:${gDeck.id}`) deckOpt.selected = true;
      group.appendChild(deckOpt);

      gDeck.cards.forEach((gCard) => {
        const opt = document.createElement('option');
        opt.value = `card:${gCard.id}`;
        opt.textContent = `${gCard.kr} — ${gCard.en}`;
        if (prevGrammarVal === `card:${gCard.id}`) opt.selected = true;
        group.appendChild(opt);
      });

      els.selectGrammarPractice.appendChild(group);
    });

    const wordDecks = state.decks.filter((d) => (d.mainTabId || 'main-words') === 'main-words');
    const prevWordVal = els.selectWordSourceDeck.value || state.wordSourceDeckId;
    els.selectWordSourceDeck.innerHTML = '<option value="__all_words__">All Words Topics (Random)</option>';
    wordDecks.forEach((wDeck) => {
      const opt = document.createElement('option');
      opt.value = wDeck.id;
      opt.textContent = `${wDeck.emoji} ${wDeck.title} (${wDeck.cards.length} words)`;
      if (prevWordVal === wDeck.id) opt.selected = true;
      els.selectWordSourceDeck.appendChild(opt);
    });

    const isPracticing = Boolean(state.currentTestPrompt);
    els.btnGenerateSentence.disabled = isPracticing;
    els.selectGrammarPractice.disabled = isPracticing;
    els.selectWordSourceDeck.disabled = isPracticing;
    els.btnFinishGrammarPractice.classList.toggle('hidden', !isPracticing);

    if (!isPracticing) {
      els.promptGrammarBadge.textContent = '📐 Ready to Practice';
      els.promptVocabPills.innerHTML = '';
      els.grammarEnglishPrompt.textContent = 'Click "New Random Prompt" to start.';
      els.grammarPatternHint.textContent = 'Choose your grammar rule and word source above, then click New Random Prompt.';
      els.grammarTestScore.textContent = `📊 ${state.grammarTestCheckedCount} checked`;
      return;
    }

    const p = state.currentTestPrompt;
    els.promptGrammarBadge.textContent = `📐 ${p.grammarDeckTitle}: ${p.grammarPattern}`;
    els.promptVocabPills.innerHTML = p.usedWords
      .map(
        (w) =>
          `<span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">${w}</span>`
      )
      .join('');
    els.grammarEnglishPrompt.textContent = p.englishSentence;
    els.grammarPatternHint.textContent = p.grammarExample ? `Tip: ${p.grammarExample}` : '';
    els.grammarTestScore.textContent = `📊 ${state.grammarTestCheckedCount} checked`;
  }

  function renderDeckStudyAndManage() {
    const deck = getActiveDeck();
    if (!deck) {
      els.activeDeckBanner.classList.add('hidden');
      els.viewStudy.classList.add('hidden');
      els.viewManage.classList.add('hidden');
      return;
    }

    els.activeDeckBanner.classList.remove('hidden');
    els.deckEmoji.textContent = deck.emoji;
    els.deckTitle.textContent = deck.title;

    const total = deck.cards.length;
    const mastered = deck.cards.filter((c) => c.mastered).length;
    const pct = total === 0 ? 0 : Math.round((mastered / total) * 100);
    els.deckStats.textContent = `${total} items • ${mastered} mastered (${pct}%)`;
    els.deckProgressBar.style.width = `${pct}%`;

    els.btnModeStudy.className =
      state.mode === 'study'
        ? 'px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white text-indigo-600 shadow-2xs transition cursor-pointer'
        : 'px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer';
    els.btnModeManage.className =
      state.mode === 'manage'
        ? 'px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white text-indigo-600 shadow-2xs transition cursor-pointer'
        : 'px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer';

    if (state.mode === 'manage') {
      els.viewStudy.classList.add('hidden');
      els.viewManage.classList.remove('hidden');
      renderManageList(deck);
      return;
    }

    els.viewManage.classList.add('hidden');
    els.viewStudy.classList.remove('hidden');

    els.countAll.textContent = total;
    els.countLearning.textContent = total - mastered;
    els.countMastered.textContent = mastered;

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const f = btn.getAttribute('data-filter');
      btn.className =
        f === state.filter
          ? 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white transition cursor-pointer'
          : 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer';
    });

    els.btnToggleDirection.textContent = state.direction === 'kr-en' ? '⇄ Korean → English' : '⇄ English → Korean';

    const filtered = getFilteredCards(deck);
    if (filtered.length === 0) {
      els.flashcardStage.classList.add('hidden');
      els.emptyStudyState.classList.remove('hidden');
      els.cardCounter.textContent = '0 / 0';
      return;
    }

    els.flashcardStage.classList.remove('hidden');
    els.emptyStudyState.classList.add('hidden');

    if (state.studyIndex >= state.studyOrder.length) state.studyIndex = 0;
    const currentCardId = state.studyOrder[state.studyIndex];
    const card = filtered.find((c) => c.id === currentCardId) || filtered[0];

    els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);

    if (state.direction === 'kr-en') {
      els.cardFrontLang.textContent = 'KOREAN';
      els.cardFrontText.textContent = card.kr;
      els.cardFrontSub.textContent = '';
      els.cardBackLang.textContent = 'ENGLISH MEANING';
      els.cardBackText.textContent = card.en;
      els.cardBackNote.textContent = card.note || '';
    } else {
      els.cardFrontLang.textContent = 'ENGLISH';
      els.cardFrontText.textContent = card.en;
      els.cardFrontSub.textContent = '';
      els.cardBackLang.textContent = 'KOREAN';
      els.cardBackText.textContent = card.kr;
      els.cardBackNote.textContent = card.note || '';
    }

    els.cardMasteredBadge.classList.toggle('hidden', !card.mastered);
    els.btnToggleMastered.textContent = card.mastered ? '↺ Unmark Mastered' : '✓ Mark Mastered';
    els.cardCounter.textContent = `${state.studyIndex + 1} / ${filtered.length}`;
  }

  function renderManageList(deck) {
    els.manageCardsList.innerHTML = '';
    if (deck.cards.length === 0) {
      els.manageCardsList.innerHTML = '<p class="text-center text-xs text-slate-500 py-6">No items yet. Add your first item above!</p>';
      return;
    }
    deck.cards.forEach((card) => {
      const row = document.createElement('div');
      row.className = 'bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-3';
      row.innerHTML = `
        <div class="min-w-0">
          <p class="font-kr text-sm sm:text-base font-extrabold text-slate-900 truncate">${card.kr}</p>
          <p class="text-xs text-slate-600 truncate">${card.en}${card.note ? ` • <span class="text-slate-400">${card.note}</span>` : ''}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" class="btn-row-speak px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-xs cursor-pointer">🔊</button>
          <button type="button" class="btn-row-del px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer">Delete</button>
        </div>
      `;
      row.querySelector('.btn-row-speak').addEventListener('click', () => speakKorean(card.kr));
      row.querySelector('.btn-row-del').addEventListener('click', () => {
        deck.cards = deck.cards.filter((c) => c.id !== card.id);
        resetStudyOrder(false);
        saveState();
        renderAll();
      });
      els.manageCardsList.appendChild(row);
    });
  }

  function renderAll() {
    renderHeaderAndTabs();
    if (isGrammarTestActive()) {
      els.activeDeckBanner.classList.add('hidden');
      els.viewStudy.classList.add('hidden');
      els.viewManage.classList.add('hidden');
      els.viewGrammarTest.classList.remove('hidden');
      renderGrammarTestView();
    } else {
      els.viewGrammarTest.classList.add('hidden');
      renderDeckStudyAndManage();
    }
  }

  function deleteCurrentDeck() {
    const deck = getActiveDeck();
    if (!deck) return;
    state.decks = state.decks.filter((d) => d.id !== deck.id);
    ensureDefaultGrammarDeck();
    ensureActiveDeckExists();
    resetStudyOrder(false);
    saveState();
    renderAll();
    showToast(`Deleted "${deck.title}" tab.`);
  }

  function bindEvents() {
    els.btnToggleTheme.addEventListener('click', () => {
      const isDark = document.documentElement.classList.contains('dark');
      applyTheme(isDark ? 'light' : 'dark');
    });

    els.btnToggleMainCategory.addEventListener('click', () => {
      state.mainCategory = state.mainCategory === 'main-words' ? 'main-grammar' : 'main-words';
      if (state.mainCategory === 'main-grammar') state.grammarSubView = 'test';
      ensureActiveDeckExists();
      resetStudyOrder(false);
      saveState();
      renderAll();
    });

    els.btnSyncGithub.addEventListener('click', () => syncFromGitHubDecksJson(false));

    els.btnExportJson.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ decks: state.decks }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'decks.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported decks.json!');
    });

    els.inputImportJson.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.decks) ? parsed.decks : [];
          if (list.length === 0) throw new Error('No decks found in file');
          state.decks = list.map((d, idx) => normalizeDeckObject(d, idx));
          ensureDefaultGrammarDeck();
          ensureActiveDeckExists();
          resetStudyOrder(false);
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

    els.btnModeStudy.addEventListener('click', () => {
      state.mode = 'study';
      saveState();
      renderAll();
    });

    els.btnModeManage.addEventListener('click', () => {
      state.mode = 'manage';
      saveState();
      renderAll();
    });

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.getAttribute('data-filter');
        resetStudyOrder(false);
        saveState();
        renderAll();
      });
    });

    els.btnShuffleCards.addEventListener('click', () => {
      resetStudyOrder(true);
      renderAll();
      showToast('Shuffled cards!');
    });

    els.btnToggleDirection.addEventListener('click', () => {
      state.direction = state.direction === 'kr-en' ? 'en-kr' : 'kr-en';
      state.isFlipped = false;
      saveState();
      renderAll();
    });

    els.flashcardInner.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      state.isFlipped = !state.isFlipped;
      els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
    });

    els.btnSpeakFront.addEventListener('click', (e) => {
      e.stopPropagation();
      const filtered = getFilteredCards(getActiveDeck());
      const card = filtered[state.studyIndex];
      if (card) speakKorean(card.kr);
    });

    els.btnSpeakBack.addEventListener('click', (e) => {
      e.stopPropagation();
      const filtered = getFilteredCards(getActiveDeck());
      const card = filtered[state.studyIndex];
      if (card) speakKorean(card.kr);
    });

    els.btnPrevCard.addEventListener('click', () => {
      if (state.studyOrder.length === 0) return;
      state.studyIndex = (state.studyIndex - 1 + state.studyOrder.length) % state.studyOrder.length;
      state.isFlipped = false;
      renderAll();
    });

    els.btnNextCard.addEventListener('click', () => {
      if (state.studyOrder.length === 0) return;
      state.studyIndex = (state.studyIndex + 1) % state.studyOrder.length;
      state.isFlipped = false;
      renderAll();
    });

    els.btnToggleMastered.addEventListener('click', () => {
      const filtered = getFilteredCards(getActiveDeck());
      const card = filtered[state.studyIndex];
      if (!card) return;
      card.mastered = !card.mastered;
      saveState();
      renderAll();
    });

    els.formAddCard.addEventListener('submit', (e) => {
      e.preventDefault();
      const deck = getActiveDeck();
      if (!deck) return;
      const kr = els.inputNewKr.value.trim();
      const en = els.inputNewEn.value.trim();
      const note = els.inputNewNote.value.trim();
      if (!kr || !en) return;
      deck.cards.push({ id: `card-${Date.now()}`, kr, en, note, mastered: false });
      els.inputNewKr.value = '';
      els.inputNewEn.value = '';
      els.inputNewNote.value = '';
      resetStudyOrder(false);
      saveState();
      renderAll();
      showToast('Added new item!');
    });

    els.btnDeleteDeck.addEventListener('click', deleteCurrentDeck);
    if (els.btnDeleteDeckHeader) els.btnDeleteDeckHeader.addEventListener('click', deleteCurrentDeck);

    els.btnAddTopic.addEventListener('click', () => {
      state.topicModalMode = 'create';
      els.topicModalTitle.textContent = state.mainCategory === 'main-grammar' ? 'New Grammar Topic' : 'New Words Topic';
      els.inputTopicEmoji.value = state.mainCategory === 'main-grammar' ? '📐' : '📚';
      els.inputTopicName.value = '';
      els.topicModal.classList.remove('hidden');
      els.inputTopicName.focus();
    });

    els.btnRenameDeck.addEventListener('click', () => {
      const deck = getActiveDeck();
      if (!deck) return;
      state.topicModalMode = 'rename';
      els.topicModalTitle.textContent = 'Rename Topic';
      els.inputTopicEmoji.value = deck.emoji;
      els.inputTopicName.value = deck.title;
      els.topicModal.classList.remove('hidden');
      els.inputTopicName.focus();
    });

    els.btnCancelTopicModal.addEventListener('click', () => els.topicModal.classList.add('hidden'));

    els.btnSaveTopicModal.addEventListener('click', () => {
      const title = els.inputTopicName.value.trim();
      const emoji = els.inputTopicEmoji.value.trim() || '📚';
      if (!title) return;
      if (state.topicModalMode === 'create') {
        const newDeck = { id: `deck-${Date.now()}`, mainTabId: state.mainCategory, title, emoji, cards: [] };
        state.decks.push(newDeck);
        state.activeDeckId = newDeck.id;
        if (state.mainCategory === 'main-grammar') state.grammarSubView = 'deck';
      } else {
        const deck = getActiveDeck();
        if (deck) {
          deck.title = title;
          deck.emoji = emoji;
        }
      }
      els.topicModal.classList.add('hidden');
      resetStudyOrder(false);
      saveState();
      renderAll();
    });

    els.btnGenerateSentence.addEventListener('click', generateNewGrammarPrompt);
    els.btnNextGrammarPrompt.addEventListener('click', generateNewGrammarPrompt);
    els.btnFinishGrammarPractice.addEventListener('click', finishGrammarPracticeSession);

    els.selectGrammarPractice.addEventListener('change', (e) => {
      state.selectedGrammarTarget = e.target.value;
      saveState();
    });

    els.selectWordSourceDeck.addEventListener('change', (e) => {
      state.wordSourceDeckId = e.target.value;
      saveState();
    });

    els.btnClearKoreanInput.addEventListener('click', () => {
      els.inputKoreanAnswer.value = '';
      els.grammarFeedbackBox.classList.add('hidden');
      els.inputKoreanAnswer.focus();
    });

    els.btnCheckKoreanAnswer.addEventListener('click', checkUserKoreanAnswer);

    els.inputKoreanAnswer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        checkUserKoreanAnswer();
      }
    });

    els.btnSpeakModelKorean.addEventListener('click', () => {
      if (state.currentTestPrompt) speakKorean(state.currentTestPrompt.modelKorean);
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
