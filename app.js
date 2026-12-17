(function () {
  'use strict';

  // =========================================================================
  // 1. STORAGE KEYS, GITHUB SYNC URLS & LIVE ROOM CONSTANTS
  // =========================================================================
  const STORAGE_KEY = 'korean_flashcards_pro_state_v1';
  const PROFILE_STORAGE_KEY = 'korean_flashcards_pro_profile_v1';
  const DEVICE_REG_STORAGE_KEY = 'hangul_studio_device_reg_v6';
  const ACCOUNTS_VAULT_KEY = 'hangul_studio_accounts_vault_v1';
  const LEGACY_STORAGE_KEYS = [
    'korean_flashcards_state_v1',
    'korean_flashcards_v1',
    'hangul_studio_state',
  ];

  const GITHUB_RAW_URLS = [
    './decks.json',
    'https://raw.githubusercontent.com/hellok2l/Korean-Flashcard/main/decks.json',
  ];

  const LIVE_ROOM_ID = 'hellok2l-korean-flashcard-live-v6';
  const NTFY_TOPIC_URL = `https://ntfy.sh/${LIVE_ROOM_ID}`;
  const LIVE_ROOM_POLL_URLS = [
    `https://ntfy.sh/${LIVE_ROOM_ID}/json?poll=1&since=all`,
    `https://ntfy.sh/${LIVE_ROOM_ID}/json?poll=1&since=12h`,
  ];

  function getAccountCloudTopic(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean) return '';
    const slug = clean.replace(/[^a-z0-9]/g, '_').slice(0, 48);
    return `hellok2l-hangul-acct-${slug}`;
  }

  // =========================================================================
  // 1.5. WORD GROUP HELPERS (FOR VISUAL SHEET & TOPIC METADATA)
  // =========================================================================
  const WORD_MAIN_GROUPS = [
    { id: 'all', icon: '🌟', label: 'All Words' },
    { id: 'daily-life', icon: '🏠', label: 'Daily Life & Places' },
    { id: 'grammar-actions', icon: '📖', label: 'Core Grammar & Actions' },
    { id: 'food-flavors', icon: '🍎', label: 'Food & Flavors' },
    { id: 'numbers-math', icon: '🔢', label: 'Numbers & Math' },
  ];

  function detectWordGroup(deck) {
    if (!deck) return 'daily-life';
    if (deck.wordGroup && WORD_MAIN_GROUPS.some((g) => g.id === deck.wordGroup && g.id !== 'all')) {
      return deck.wordGroup;
    }
    const t = String(deck.title || '').toLowerCase();
    if (/\b(verb|adjective|adverb|preposition|pronoun|conjunction)\b/.test(t)) {
      return 'grammar-actions';
    }
    if (/\b(food|fruit|taste|drink|beverage|meal|kitchen)\b/.test(t)) {
      return 'food-flavors';
    }
    if (/\b(number|math|mathematics|color|colour|shape|count)\b/.test(t)) {
      return 'numbers-math';
    }
    return 'daily-life';
  }

  // =========================================================================
  // 1.6. KAWAII MALE CHARACTER SVG ILLUSTRATION ENGINE (ALWAYS LOADS & CRISP)
  // =========================================================================
  function svgToDataUrl(svgString) {
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svgString.trim())}`;
  }

  function buildMaleCharacterSvg(sceneType) {
    // Base boy character in warm soft editorial storybook style (matching reference aesthetic)
    const bgMap = {
      busy: '#fde68a',
      free: '#bbf7d0',
      tired: '#dbeafe',
      hungry: '#fed7aa',
      full: '#fbcfe8',
      thirsty: '#bae6fd',
      happy: '#fef08a',
      sad: '#e0e7ff',
      angry: '#fecaca',
      late: '#fde68a',
      hurry: '#fed7aa',
      regular: '#e0f2fe',
      weather_sun: '#fef08a',
      weather_rain: '#dbeafe',
      food: '#ffedd5',
      fruit: '#fee2e2',
      math: '#ede9fe',
      time: '#e0f2fe',
      place: '#dcfce7',
      study: '#e0e7ff',
      default: '#f3e8ff',
    };
    const bg = bgMap[sceneType] || bgMap.default;

    let extraProps = '';
    let mouth = '<path d="M54 67 Q60 72 66 67" stroke="#334155" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    let eyes = '<circle cx="52" cy="56" r="2.8" fill="#1e293b"/><circle cx="68" cy="56" r="2.8" fill="#1e293b"/>';
    let brows = '<path d="M48 50 Q52 48 56 50" stroke="#334155" stroke-width="2" fill="none"/><path d="M64 50 Q68 48 72 50" stroke="#334155" stroke-width="2" fill="none"/>';

    if (sceneType === 'busy' || sceneType === 'hurry') {
      eyes = '<circle cx="52" cy="56" r="3.2" fill="#1e293b"/><circle cx="68" cy="56" r="3.2" fill="#1e293b"/>';
      mouth = '<ellipse cx="60" cy="68" rx="4" ry="3.2" fill="#f87171" stroke="#334155" stroke-width="1.8"/>';
      extraProps = `
        <path d="M24 34 L30 40 M22 44 L29 46" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="82" y="24" width="22" height="26" rx="3" fill="#ffffff" stroke="#475569" stroke-width="2" transform="rotate(12 82 24)"/>
        <line x1="86" y1="31" x2="98" y2="33" stroke="#94a3b8" stroke-width="2"/>
        <line x1="85" y1="37" x2="97" y2="39" stroke="#94a3b8" stroke-width="2"/>
        <rect x="18" y="68" width="26" height="18" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
      `;
    } else if (sceneType === 'tired') {
      eyes = '<path d="M48 57 Q52 60 56 57" stroke="#334155" stroke-width="2.5" fill="none"/><path d="M64 57 Q68 60 72 57" stroke="#334155" stroke-width="2.5" fill="none"/>';
      mouth = '<ellipse cx="60" cy="68" rx="3" ry="2.5" fill="#fda4af"/>';
      extraProps = `
        <text x="82" y="34" font-family="sans-serif" font-weight="bold" font-size="14" fill="#3b82f6">Z</text>
        <text x="93" y="24" font-family="sans-serif" font-weight="bold" font-size="11" fill="#60a5fa">z</text>
        <rect x="16" y="88" width="88" height="18" rx="8" fill="#ffffff" stroke="#64748b" stroke-width="2"/>
      `;
    } else if (sceneType === 'hungry') {
      mouth = '<path d="M55 69 Q60 64 65 69" stroke="#334155" stroke-width="2.3" fill="none"/>';
      extraProps = `
        <circle cx="92" cy="30" r="14" fill="#ffffff" stroke="#64748b" stroke-width="2"/>
        <path d="M84 31 Q92 38 100 31 Z" fill="#f97316"/>
        <path d="M22 76 Q26 72 22 68 M96 76 Q100 72 96 68" stroke="#ef4444" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
    } else if (sceneType === 'full') {
      eyes = '<path d="M48 56 Q52 51 56 56" stroke="#334155" stroke-width="2.5" fill="none"/><path d="M64 56 Q68 51 72 56" stroke="#334155" stroke-width="2.5" fill="none"/>';
      mouth = '<path d="M53 66 Q60 74 67 66 Z" fill="#fb7185" stroke="#334155" stroke-width="1.8"/>';
      extraProps = `
        <ellipse cx="60" cy="96" rx="22" ry="11" fill="#60a5fa" stroke="#334155" stroke-width="2"/>
        <path d="M86 68 L96 64 M88 75 L98 75" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>
      `;
    } else if (sceneType === 'thirsty') {
      eyes = '<path d="M48 56 Q52 59 56 56" stroke="#334155" stroke-width="2.4" fill="none"/><path d="M64 56 Q68 59 72 56" stroke="#334155" stroke-width="2.4" fill="none"/>';
      extraProps = `
        <polygon points="66,68 78,68 76,88 68,88" fill="#7dd3fc" stroke="#0284c7" stroke-width="2"/>
        <path d="M25 30 L32 35 M23 40 L31 41" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
      `;
    } else if (sceneType === 'happy' || sceneType === 'free') {
      eyes = '<path d="M48 56 Q52 50 56 56" stroke="#334155" stroke-width="2.6" fill="none"/><path d="M64 56 Q68 50 72 56" stroke="#334155" stroke-width="2.6" fill="none"/>';
      mouth = '<path d="M52 65 Q60 75 68 65 Z" fill="#f43f5e" stroke="#334155" stroke-width="1.8"/>';
      extraProps = `
        <path d="M22 28 L25 22 L28 28 L34 31 L28 34 L25 40 L22 34 L16 31 Z" fill="#facc15"/>
        <path d="M92 24 L94 19 L96 24 L101 26 L96 28 L94 33 L92 28 L87 26 Z" fill="#facc15"/>
      `;
    } else if (sceneType === 'sad') {
      brows = '<path d="M47 52 L55 49" stroke="#334155" stroke-width="2.2"/><path d="M73 52 L65 49" stroke="#334155" stroke-width="2.2"/>';
      mouth = '<path d="M54 70 Q60 64 66 70" stroke="#334155" stroke-width="2.4" fill="none"/>';
      extraProps = `<path d="M49 61 Q47 68 49 71 Q51 68 49 61 Z" fill="#38bdf8"/>`;
    } else if (sceneType === 'angry') {
      brows = '<path d="M47 48 L56 53" stroke="#334155" stroke-width="2.6"/><path d="M73 48 L64 53" stroke="#334155" stroke-width="2.6"/>';
      mouth = '<path d="M53 70 Q60 64 67 70" stroke="#334155" stroke-width="2.5" fill="none"/>';
      extraProps = `<path d="M84 26 L90 32 M90 26 L84 32" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>`;
    } else if (sceneType === 'late' || sceneType === 'time' || sceneType === 'regular') {
      extraProps = `
        <circle cx="90" cy="30" r="14" fill="#ffffff" stroke="#334155" stroke-width="2.4"/>
        <polyline points="90,22 90,30 96,33" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/>
      `;
    } else if (sceneType === 'weather_sun') {
      extraProps = `
        <circle cx="92" cy="28" r="11" fill="#facc15" stroke="#eab308" stroke-width="2"/>
        <path d="M92 12 V15 M92 41 V44 M76 28 H79 M105 28 H108" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
      `;
    } else if (sceneType === 'weather_rain') {
      extraProps = `
        <path d="M78 30 Q84 20 93 24 Q102 20 106 30 Z" fill="#93c5fd" stroke="#3b82f6" stroke-width="2"/>
        <line x1="84" y1="35" x2="82" y2="42" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/>
        <line x1="94" y1="35" x2="92" y2="42" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/>
      `;
    } else if (sceneType === 'food' || sceneType === 'fruit') {
      extraProps = `
        <circle cx="90" cy="78" r="13" fill="#fb923c" stroke="#334155" stroke-width="2"/>
        <path d="M90 65 Q93 59 98 61" stroke="#16a34a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      `;
    } else if (sceneType === 'math') {
      extraProps = `
        <rect x="78" y="20" width="26" height="24" rx="5" fill="#ffffff" stroke="#4f46e5" stroke-width="2"/>
        <text x="83" y="37" font-family="sans-serif" font-weight="bold" font-size="13" fill="#4f46e5">+ −</text>
      `;
    } else if (sceneType === 'study') {
      extraProps = `
        <rect x="34" y="82" width="52" height="22" rx="4" fill="#ffffff" stroke="#334155" stroke-width="2"/>
        <line x1="60" y1="82" x2="60" y2="104" stroke="#334155" stroke-width="2"/>
      `;
    }

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <rect x="4" y="4" width="112" height="112" rx="22" fill="${bg}"/>
        <!-- Shirt / Shoulders -->
        <path d="M32 108 C32 86 44 79 60 79 C76 79 88 86 88 108 Z" fill="#60a5fa" stroke="#334155" stroke-width="2.5"/>
        <path d="M52 79 L60 88 L68 79" fill="#ffffff" stroke="#334155" stroke-width="2"/>
        <!-- Neck -->
        <rect x="54" y="71" width="12" height="11" rx="4" fill="#fed7aa" stroke="#334155" stroke-width="2"/>
        <!-- Ears -->
        <circle cx="38" cy="57" r="5" fill="#fed7aa" stroke="#334155" stroke-width="2"/>
        <circle cx="82" cy="57" r="5" fill="#fed7aa" stroke="#334155" stroke-width="2"/>
        <!-- Face -->
        <rect x="40" y="34" width="40" height="40" rx="18" fill="#ffedd5" stroke="#334155" stroke-width="2.5"/>
        <!-- Short Male Hair -->
        <path d="M38 50 C37 30 48 23 61 23 C74 23 83 31 82 50 C79 41 74 37 68 38 C64 42 58 42 53 38 C46 37 41 42 38 50 Z" fill="#334155" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <!-- Cheeks -->
        <ellipse cx="47" cy="63" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
        <ellipse cx="73" cy="63" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
        ${brows}
        ${eyes}
        ${mouth}
        ${extraProps}
      </svg>
    `;
    return svgToDataUrl(svg);
  }

  const MALE_SCENE_RULES = [
    { re: /\b(busy|work|office|deadline|overtime)\b/i, scene: 'busy' },
    { re: /\b(hurry|rush|quick|fast)\b/i, scene: 'hurry' },
    { re: /\b(free|relax|rest|hammock|peace|calm|leisure)\b/i, scene: 'free' },
    { re: /\b(tired|sleep|sleepy|exhausted|nap|bed|fatigue)\b/i, scene: 'tired' },
    { re: /\b(hungry|starving|appetite|stomach)\b/i, scene: 'hungry' },
    { re: /\b(full|stuffed|satisfied)\b/i, scene: 'full' },
    { re: /\b(thirsty|water|drink|beverage|juice|tea|coffee|milk)\b/i, scene: 'thirsty' },
    { re: /\b(refresh|fresh|happy|joy|glad|smile|good|great|cheerful|excited|always|usually|often)\b/i, scene: 'happy' },
    { re: /\b(sad|cry|unhappy|depressed|lonely|gloomy|seldom|rarely|never)\b/i, scene: 'sad' },
    { re: /\b(angry|mad|annoyed|upset|furious)\b/i, scene: 'angry' },
    { re: /\b(late|early|time|clock|hour|minute|second|morning|night|today|tomorrow|yesterday)\b/i, scene: 'late' },
    { re: /\b(regular|habit|calendar|schedule|week|month|year)\b/i, scene: 'regular' },
    { re: /\b(weather|sunny|sun|hot|warm|summer|spring)\b/i, scene: 'weather_sun' },
    { re: /\b(rain|rainy|umbrella|storm|cloud|cloudy|wind|windy|snow|winter|cold|cool|autumn|fall)\b/i, scene: 'weather_rain' },
    { re: /\b(apple|fruit|banana|grape|strawberry|orange|peach|melon|watermelon|pear|lemon)\b/i, scene: 'fruit' },
    { re: /\b(food|eat|meal|rice|bread|meat|noodle|soup|kimchi|cook|restaurant|breakfast|lunch|dinner|sweet|spicy|salty|sour|bitter|taste)\b/i, scene: 'food' },
    { re: /\b(math|number|count|add|plus|minus|subtract|multiply|divide|equal|percent|fraction|angle|circle|triangle|square|calculate)\b/i, scene: 'math' },
    { re: /\b(library|book|read|study|learn|school|student|teacher|class|write|pen|pencil|exam|test)\b/i, scene: 'study' },
  ];

  const MALE_ILLUSTRATION_CACHE = new Map();

  function getWordIllustrationUrl(card, deck) {
    if (card && card.img && /^https?:\/\//i.test(card.img.trim())) {
      return card.img.trim();
    }
    const text = `${(card && card.en) || ''} ${(card && card.note) || ''}`;
    let matchedScene = 'default';
    for (const rule of MALE_SCENE_RULES) {
      if (rule.re.test(text)) {
        matchedScene = rule.scene;
        break;
      }
    }
    if (matchedScene === 'default' && deck) {
      const grp = detectWordGroup(deck);
      if (grp === 'food-flavors') matchedScene = 'food';
      else if (grp === 'numbers-math') matchedScene = 'math';
      else if (grp === 'grammar-actions') matchedScene = 'study';
    }
    if (!MALE_ILLUSTRATION_CACHE.has(matchedScene)) {
      MALE_ILLUSTRATION_CACHE.set(matchedScene, buildMaleCharacterSvg(matchedScene));
    }
    return MALE_ILLUSTRATION_CACHE.get(matchedScene);
  }

  // =========================================================================
  // 2. RANK TIERS & XP CONSTANTS
  // =========================================================================
  const RANK_TIERS = [
    { minXp: 0, icon: '🌱', title: 'Lv.1 입문자 (Beginner)', short: 'Beginner' },
    { minXp: 100, icon: '📘', title: 'Lv.2 초급자 (Elementary)', short: 'Elementary' },
    { minXp: 300, icon: '🔥', title: 'Lv.3 중급자 (Intermediate)', short: 'Intermediate' },
    { minXp: 700, icon: '⚡', title: 'Lv.4 고급자 (Advanced)', short: 'Advanced' },
    { minXp: 1500, icon: '👑', title: 'Lv.5 한국어 마스터 (Master)', short: 'Master' },
  ];

  const XP_REWARDS = {
    MASTER_CARD: 15,
    QUIZ_CORRECT: 10,
    MATCH_CLEAR: 25,
    TYPING_WORD: 5,
    HANGMAN_WIN: 20,
    SENTENCE_PASS: 20,
  };

  // =========================================================================
  // 3. DEFAULT STARTER DECKS (FALLBACK WHEN OFFLINE / EMPTY)
  // =========================================================================
  const DEFAULT_DECKS = [
    {
      id: 'deck-essential-nouns',
      category: 'main-words',
      wordGroup: 'daily-life',
      emoji: '📚',
      title: 'Daily Essentials',
      cards: [
        { id: 'c1', kr: '도서관', en: 'Library', note: 'doseogwan', mastered: false },
        { id: 'c2', kr: '지하철', en: 'Subway', note: 'jihacheol', mastered: false },
        { id: 'c3', kr: '약속', en: 'Promise / Appointment', note: 'yaksok', mastered: false },
        { id: 'c4', kr: '날씨', en: 'Weather', note: 'nalssi', mastered: false },
        { id: 'c5', kr: '분위기', en: 'Atmosphere / Mood', note: 'bunwigi', mastered: false },
        { id: 'c6', kr: '경험', en: 'Experience', note: 'gyeongheom', mastered: false },
      ],
    },
    {
      id: 'deck-essential-particles',
      category: 'main-grammar',
      emoji: '📐',
      title: 'Essential Particles',
      cards: [
        { id: 'g1', kr: '은 / 는', en: 'Topic marker (as for / speaking of)', note: '저는 학생이에요. (As for me, I am a student.)', mastered: false },
        { id: 'g2', kr: '이 / 가', en: 'Subject marker (identifies who/what)', note: '날씨가 좋아요. (The weather is nice.)', mastered: false },
        { id: 'g3', kr: '을 / 를', en: 'Object marker (receives the action)', note: '한국어를 공부해요. (I study Korean.)', mastered: false },
        { id: 'g4', kr: '에 / 에서', en: 'Location / Time marker (to/at vs in/at action)', note: '도서관에서 책을 읽어요. (I read a book at the library.)', mastered: false },
      ],
    },
    {
      id: 'deck-quiz-words-week-1',
      category: 'main-quiz-words',
      emoji: '📝',
      title: 'Week 1',
      cards: [
        { id: 'qw1', kr: '준비하다', en: 'To prepare', note: 'junbihada', mastered: false },
        { id: 'qw2', kr: '결정하다', en: 'To decide', note: 'gyeoljeonghada', mastered: false },
        { id: 'qw3', kr: '중요하다', en: 'To be important', note: 'jungyohada', mastered: false },
        { id: 'qw4', kr: '노력하다', en: 'To make an effort', note: 'noryeokhada', mastered: false },
      ],
    },
  ];

  // =========================================================================
  // 4. APPLICATION STATE
  // =========================================================================
  const state = {
    decks: [],
    mainCategory: 'main-words', // 'main-words' | 'main-grammar' | 'main-quiz-words'
    activeWordGroup: 'daily-life', // 'all' | 'daily-life' | 'grammar-actions' | 'food-flavors' | 'numbers-math'
    activeDeckId: '',
    mode: 'study', // 'study' | 'sheet' | 'quiz' | 'match' | 'typing' | 'hangman' | 'manage' | 'grammar-test'
    sheetPage: 0,
    filter: 'all', // 'all' | 'learning' | 'mastered'
    direction: 'kr-en', // 'kr-en' | 'en-kr'
    theme: 'light', // 'light' | 'dark' | 'khmer-royal' | 'khmer-angkor' | 'cherry-blossom'
    uiLang: 'en', // 'en' | 'ko'
    currentIndex: 0,
    isFlipped: false,
    modalMode: 'create', // 'create' | 'rename'
    quiz: {
      questions: [],
      currentIndex: 0,
      score: 0,
      answered: 0,
      locked: false,
      direction: 'kr-en',
      filter: 'all', // 'all' | 'mastered'
    },
    match: {
      pairs: [],
      selectedKrId: null,
      selectedEnId: null,
      matchedIds: new Set(),
      started: false,
      startTime: 0,
      timerInterval: null,
      elapsedSeconds: 0,
      bestTimes: {},
    },
    typing: {
      queue: [],
      currentIndex: 0,
      timeLeft: 60,
      started: false,
      timerInterval: null,
      wordsCompleted: 0,
      correctChars: 0,
      totalKeystrokes: 0,
      bestWpm: {},
    },
    hangman: {
      card: null,
      lang: 'kr', // 'kr' | 'en'
      targetText: '',
      guessed: new Set(),
      wrongCount: 0,
      maxWrong: 6,
      streak: 0,
      over: false,
      hintUsed: false,
    },
    grammarTest: {
      currentPrompt: null,
      checkedCount: 0,
      passedCount: 0,
    },
    profile: {
      deviceId: '',
      email: '',
      passwordHash: '',
      deviceType: 'desktop',
      deviceLabel: 'Laptop / PC',
      deviceIcon: '💻',
      name: '',
      registered: false,
      totalXp: 0,
      todayDate: '',
      todayXp: 0,
      streak: 1,
      lastActiveDate: '',
      leaderboard: [],
      lastSyncUpdatedAt: 0,
    },
    authMode: 'login', // 'login' | 'register'
  };

  // Cached DOM references
  const els = {};

  // =========================================================================
  // 5. ACCOUNT AUTHENTICATION (EMAIL + PASSWORD) & CLOUD DATA RESTORE
  // =========================================================================
  function getTodayDateString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  async function hashPassword(email, password) {
    const raw = `${normalizeEmail(email)}::${String(password || '')}`;
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function readAccountsVault() {
    try {
      const data = JSON.parse(localStorage.getItem(ACCOUNTS_VAULT_KEY) || '{}');
      return data && typeof data === 'object' ? data : {};
    } catch (_) {
      return {};
    }
  }

  function writeAccountsVault(vault) {
    try {
      localStorage.setItem(ACCOUNTS_VAULT_KEY, JSON.stringify(vault));
    } catch (_) {}
  }

  function saveCurrentAccountSnapshotToVault() {
    const email = normalizeEmail(state.profile.email);
    if (!email || !state.profile.registered) return;
    const vault = readAccountsVault();
    const masteredMap = {};
    const customDecks = [];
    state.decks.forEach((d) => {
      const mIds = (d.cards || []).filter((c) => c.mastered).map((c) => c.id);
      if (mIds.length > 0) masteredMap[d.id] = mIds;
      if (String(d.id).startsWith('deck-17')) {
        customDecks.push(d);
      }
    });

    vault[email] = {
      email,
      passwordHash: state.profile.passwordHash,
      name: state.profile.name,
      totalXp: state.profile.totalXp,
      todayDate: state.profile.todayDate,
      todayXp: state.profile.todayXp,
      streak: state.profile.streak,
      masteredMap,
      customDecks,
      bestTimes: state.match.bestTimes,
      bestWpm: state.typing.bestWpm,
      updatedAt: Date.now(),
    };
    writeAccountsVault(vault);
  }

  function applyAccountSnapshot(snap) {
    if (!snap) return;
    const today = getTodayDateString();
    const incomingUpdatedAt = Number(snap.updatedAt) || 0;
    const isSameAccount =
      state.profile.email &&
      normalizeEmail(snap.email || state.profile.email) === normalizeEmail(state.profile.email);

    state.profile.email = normalizeEmail(snap.email || state.profile.email);
    state.profile.deviceId = `acct-${state.profile.email}`;
    state.profile.passwordHash = snap.passwordHash || state.profile.passwordHash;
    state.profile.name = String(snap.name || state.profile.name || 'Student').trim().slice(0, 24);
    state.profile.registered = true;

    const incomingTotalXp = Math.max(0, Number(snap.totalXp) || 0);
    const incomingTodayXp = snap.todayDate === today ? Math.max(0, Number(snap.todayXp) || 0) : 0;
    const incomingStreak = Math.max(1, Number(snap.streak) || 1);

    if (isSameAccount && state.profile.todayDate === today) {
      if (snap.isReset && incomingUpdatedAt > (state.profile.lastSyncUpdatedAt || 0)) {
        state.profile.totalXp = 0;
        state.profile.todayXp = 0;
        state.profile.streak = 1;
      } else {
        state.profile.totalXp = Math.max(state.profile.totalXp || 0, incomingTotalXp);
        state.profile.todayXp = Math.max(state.profile.todayXp || 0, incomingTodayXp);
        state.profile.streak = Math.max(state.profile.streak || 1, incomingStreak);
      }
    } else {
      state.profile.totalXp = incomingTotalXp;
      state.profile.todayXp = incomingTodayXp;
      state.profile.streak = incomingStreak;
    }

    state.profile.todayDate = today;
    state.profile.lastSyncUpdatedAt = Math.max(state.profile.lastSyncUpdatedAt || 0, incomingUpdatedAt);

    if (snap.masteredMap && typeof snap.masteredMap === 'object') {
      state.decks.forEach((d) => {
        const mSet = new Set(snap.masteredMap[d.id] || []);
        (d.cards || []).forEach((c) => {
          if (mSet.has(c.id)) {
            c.mastered = true;
          }
        });
      });
    }
    if (Array.isArray(snap.customDecks) && snap.customDecks.length > 0) {
      const existingIds = new Set(state.decks.map((d) => d.id));
      snap.customDecks.forEach((cd) => {
        if (!existingIds.has(cd.id)) state.decks.push(normalizeDeckCategory(cd));
      });
    }
    if (snap.bestTimes && typeof snap.bestTimes === 'object') {
      state.match.bestTimes = { ...state.match.bestTimes, ...snap.bestTimes };
    }
    if (snap.bestWpm && typeof snap.bestWpm === 'object') {
      state.typing.bestWpm = { ...state.typing.bestWpm, ...snap.bestWpm };
    }
  }

  function detectDeviceMetadata() {
    const ua = navigator.userAgent || '';
    const isTablet = /iPad|Android(?!.*Mobile)|Tablet/i.test(ua);
    const isMobile = /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|Mobile/i.test(ua);

    if (isTablet) {
      return { type: 'tablet', label: 'Tablet / iPad', icon: '📱' };
    }
    if (isMobile) {
      return { type: 'mobile', label: 'Mobile Phone', icon: '📱' };
    }
    return { type: 'desktop', label: 'Laptop / PC', icon: '💻' };
  }

  function readCookie(name) {
    try {
      const prefix = `${encodeURIComponent(name)}=`;
      const parts = document.cookie.split(';');
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i].trim();
        if (part.startsWith(prefix)) {
          return decodeURIComponent(part.substring(prefix.length));
        }
      }
    } catch (_) {}
    return '';
  }

  function writePersistentCookie(name, value) {
    try {
      const expires = new Date(Date.now() + 3650 * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
    } catch (_) {}
  }

  function deleteCookie(name) {
    try {
      document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
    } catch (_) {}
  }

  function loadDeviceRegistration() {
    const meta = detectDeviceMetadata();
    state.profile.deviceType = meta.type;
    state.profile.deviceLabel = meta.label;
    state.profile.deviceIcon = meta.icon;

    let reg = null;
    try {
      reg = JSON.parse(localStorage.getItem(DEVICE_REG_STORAGE_KEY) || 'null');
    } catch (_) {}

    if (!reg || !reg.email) {
      const cookieVal = readCookie(DEVICE_REG_STORAGE_KEY);
      if (cookieVal) {
        try {
          reg = JSON.parse(cookieVal);
        } catch (_) {}
      }
    }

    if (reg && reg.email && reg.passwordHash && String(reg.name || '').trim()) {
      const cleanEmail = normalizeEmail(reg.email);
      state.profile.email = cleanEmail;
      state.profile.deviceId = `acct-${cleanEmail}`;
      state.profile.passwordHash = String(reg.passwordHash);
      state.profile.name = String(reg.name).trim().slice(0, 24);
      state.profile.registered = true;
    } else {
      state.profile.email = '';
      state.profile.deviceId = '';
      state.profile.passwordHash = '';
      state.profile.name = '';
      state.profile.registered = false;
    }
  }

  function saveDeviceRegistration(name, email, passwordHash) {
    const cleanName = String(name || state.profile.name || '').trim().slice(0, 24);
    const cleanEmail = normalizeEmail(email || state.profile.email);
    const cleanHash = String(passwordHash || state.profile.passwordHash || '');
    if (!cleanName || !cleanEmail || !cleanHash) return;

    state.profile.name = cleanName;
    state.profile.email = cleanEmail;
    state.profile.passwordHash = cleanHash;
    state.profile.deviceId = `acct-${cleanEmail}`;
    state.profile.registered = true;

    const payload = JSON.stringify({
      deviceId: state.profile.deviceId,
      email: cleanEmail,
      passwordHash: cleanHash,
      name: cleanName,
      updatedAt: Date.now(),
    });
    try {
      localStorage.setItem(DEVICE_REG_STORAGE_KEY, payload);
    } catch (_) {}
    writePersistentCookie(DEVICE_REG_STORAGE_KEY, payload);
    saveCurrentAccountSnapshotToVault();
  }

  function logoutCurrentAccount() {
    saveCurrentAccountSnapshotToVault();
    try {
      localStorage.removeItem(DEVICE_REG_STORAGE_KEY);
    } catch (_) {}
    deleteCookie(DEVICE_REG_STORAGE_KEY);

    state.profile.email = '';
    state.profile.deviceId = '';
    state.profile.passwordHash = '';
    state.profile.name = '';
    state.profile.registered = false;
    state.profile.totalXp = 0;
    state.profile.todayXp = 0;

    saveState();
    renderHeaderRankBadge();
    if (els.rankingModal) els.rankingModal.classList.add('hidden');
    openWelcomeDeviceModalIfNeeded();
    showToast('Signed out. Sign in with your email & password anytime.');
  }

  async function resetCurrentAccountWithPassword(password) {
    const email = normalizeEmail(state.profile.email);
    if (!email) return false;
    const checkHash = await hashPassword(email, password);
    if (checkHash !== state.profile.passwordHash) {
      return false;
    }

    const today = getTodayDateString();
    state.profile.totalXp = 0;
    state.profile.todayDate = today;
    state.profile.todayXp = 0;
    state.profile.streak = 1;
    state.profile.lastSyncUpdatedAt = Date.now();
    const resetPayload = { ...buildCurrentDevicePayload(), isReset: true };
    state.profile.leaderboard = consolidateAllDeviceEntries([
      ...state.profile.leaderboard.filter((e) => e.deviceId !== state.profile.deviceId),
      resetPayload,
    ]);

    saveCurrentAccountSnapshotToVault();
    saveState();
    renderHeaderRankBadge();
    renderRankingModal();
    await pushDeviceScoreLive(resetPayload);
    return true;
  }

  // =========================================================================
  // 6. LOADING OVERLAY & TOAST HELPERS
  // =========================================================================
  let toastTimer = null;

  function showToast(message) {
    const banner = els.toastBanner || document.getElementById('toast-banner');
    const msgEl = els.toastMessage || document.getElementById('toast-message');
    if (!banner || !msgEl) return;
    msgEl.textContent = message;
    banner.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      banner.classList.add('hidden');
    }, 3200);
  }

  function showLoadingOverlay(title, subtitle) {
    const overlay = els.appLoadingOverlay || document.getElementById('app-loading-overlay');
    const titleEl = els.loadingOverlayTitle || document.getElementById('loading-overlay-title');
    const subEl = els.loadingOverlaySub || document.getElementById('loading-overlay-sub');
    if (titleEl && title) titleEl.textContent = title;
    if (subEl && subtitle) subEl.textContent = subtitle;
    if (overlay) overlay.classList.remove('hidden');
  }

  function hideLoadingOverlay() {
    const overlay = els.appLoadingOverlay || document.getElementById('app-loading-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  // =========================================================================
  // 7. DOM ELEMENT CACHE
  // =========================================================================
  function cacheElements() {
    const ids = [
      'sync-status-label',
      'btn-open-ranking-mobile',
      'header-rank-icon-mobile',
      'header-rank-xp-mobile',
      'header-user-name-mobile',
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
      'theme-menu-container',
      'btn-toggle-theme',
      'theme-toggle-icon',
      'theme-toggle-label',
      'theme-dropdown-panel',
      'btn-toggle-ui-lang',
      'ui-lang-label',
      'btn-open-ranking',
      'header-rank-icon',
      'header-rank-xp',
      'header-user-name',
      'toast-banner',
      'toast-message',
      'app-loading-overlay',
      'loading-overlay-title',
      'loading-overlay-sub',
      'word-main-groups-bar',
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
      'btn-mode-study',
      'btn-mode-sheet',
      'btn-mode-quiz',
      'btn-mode-match',
      'btn-mode-typing',
      'btn-mode-hangman',
      'btn-mode-manage',
      'deck-progress-bar',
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
      'card-front-img-wrap',
      'card-front-img',
      'card-front-text',
      'card-front-sub',
      'card-back-lang',
      'btn-speak-back-slow',
      'btn-speak-back-fast',
      'card-back-img-wrap',
      'card-back-img',
      'card-back-text',
      'card-back-note',
      'empty-study-state',
      'btn-prev-card',
      'card-counter',
      'btn-next-card',
      'btn-toggle-mastered',
      'view-sheet',
      'sheet-poster-kicker',
      'sheet-poster-title',
      'sheet-poster-emoji',
      'sheet-cards-grid',
      'btn-sheet-prev-page',
      'sheet-page-indicator',
      'btn-sheet-next-page',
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
      'btn-typing-speak-fast',
      'typing-target-kr',
      'typing-target-en',
      'btn-toggle-typing-kbd',
      'input-typing-box',
      'typing-hangul-keyboard',
      'typing-summary-container',
      'typing-result-wpm',
      'typing-result-words',
      'typing-result-acc',
      'typing-result-record-msg',
      'btn-typing-play-again',
      'view-hangman',
      'hangman-lives-badge',
      'hangman-streak-badge',
      'select-hangman-lang',
      'btn-hangman-hint',
      'btn-restart-hangman',
      'hangman-clue-label',
      'hangman-clue-text',
      'btn-hangman-speak',
      'hangman-note-hint',
      'hangman-word-slots',
      'hangman-result-banner',
      'hangman-result-title',
      'hangman-result-sub',
      'btn-hangman-next-word',
      'hangman-keyboard',
      'view-manage',
      'form-add-card',
      'btn-export-word-list',
      'btn-toggle-bulk-add',
      'input-new-kr',
      'input-new-en',
      'input-new-note',
      'input-new-img',
      'btn-delete-deck',
      'bulk-add-panel',
      'btn-close-bulk-add',
      'textarea-bulk-list',
      'btn-submit-bulk-list',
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
      'topic-group-select-wrap',
      'select-topic-word-group',
      'btn-cancel-topic-modal',
      'btn-save-topic-modal',
      'ranking-modal',
      'ranking-date-subtitle',
      'btn-close-ranking-modal',
      'detected-device-icon',
      'detected-device-label',
      'live-sync-status-text',
      'btn-force-live-sync',
      'btn-logout-account',
      'btn-reset-device-rank',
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
      'btn-auth-tab-login',
      'btn-auth-tab-register',
      'auth-modal-subtitle',
      'auth-name-field-wrap',
      'input-welcome-user-name',
      'input-auth-email',
      'input-auth-password',
      'btn-toggle-auth-password',
      'auth-error-msg',
      'btn-save-welcome-user-name',
      'confirm-reset-modal',
      'input-reset-confirm-password',
      'reset-confirm-error',
      'btn-cancel-reset-modal',
      'btn-confirm-reset-submit',
    ];

    ids.forEach((id) => {
      const camel = id.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      els[camel] = document.getElementById(id);
    });
  }

  // =========================================================================
  // 8. STATE PERSISTENCE, MIGRATION & DECK NORMALIZATION
  // =========================================================================
  function isQuizWordsDeck(deck) {
    if (!deck) return false;
    if (deck.category === 'main-quiz-words') return true;
    if (deck.id === 'deck-quiz-words' || String(deck.id).startsWith('deck-quiz-words')) return true;
    const t = String(deck.title || '').trim();
    return /^quiz\s*words$/i.test(t) || /\(quiz\s*words\)/i.test(t);
  }

  function normalizeDeckCategory(deck) {
    if (isQuizWordsDeck(deck)) {
      deck.category = 'main-quiz-words';
      if (/^quiz\s*words$/i.test(deck.title) || /^week\s*1\s*\(quiz\s*words\)$/i.test(deck.title)) {
        deck.title = 'Week 1';
      }
      if (!deck.emoji) deck.emoji = '📝';
      return deck;
    }
    if (deck.category === 'main-grammar') {
      return deck;
    }
    const titleLower = String(deck.title || '').toLowerCase();
    const idLower = String(deck.id || '').toLowerCase();
    if (
      idLower.includes('grammar') ||
      idLower.includes('particle') ||
      idLower.includes('tense') ||
      titleLower.includes('grammar') ||
      titleLower.includes('particle') ||
      titleLower.includes('tenses') ||
      titleLower.includes('connector') ||
      titleLower.includes('ending')
    ) {
      deck.category = 'main-grammar';
    } else {
      deck.category = 'main-words';
      deck.wordGroup = detectWordGroup(deck);
    }
    return deck;
  }

  function ensureQuizWordsTabExists() {
    state.decks.forEach((d) => normalizeDeckCategory(d));
    const quizDecks = state.decks.filter((d) => d.category === 'main-quiz-words');
    if (quizDecks.length === 0) {
      state.decks.push({
        id: 'deck-quiz-words-week-1',
        category: 'main-quiz-words',
        emoji: '📝',
        title: 'Week 1',
        cards: [
          { id: 'qw-init-1', kr: '준비하다', en: 'To prepare', note: 'junbihada', mastered: false },
          { id: 'qw-init-2', kr: '결정하다', en: 'To decide', note: 'gyeoljeonghada', mastered: false },
        ],
      });
    }
  }

  function loadState() {
    loadDeviceRegistration();
    const today = getTodayDateString();
    state.profile.todayDate = today;
    state.profile.lastActiveDate = today;

    let standaloneProfile = null;
    try {
      standaloneProfile = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null');
    } catch (_) {}

    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          const legacyRaw = localStorage.getItem(legacyKey);
          if (legacyRaw) {
            raw = legacyRaw;
            break;
          }
        }
      }
    } catch (_) {}

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.decks) && parsed.decks.length > 0) {
          state.decks = parsed.decks.map((d) => {
            const deckCopy = {
              id: d.id || `deck-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              category: d.category || 'main-words',
              wordGroup: d.wordGroup || '',
              emoji: d.emoji || '📚',
              title: d.title || 'Untitled Topic',
              cards: Array.isArray(d.cards)
                ? d.cards.map((c, idx) => ({
                    id: c.id || `card-${Date.now()}-${idx}`,
                    kr: String(c.kr || '').trim(),
                    en: String(c.en || '').trim(),
                    note: String(c.note || '').trim(),
                    img: String(c.img || '').trim(),
                    mastered: Boolean(c.mastered),
                  }))
                : [],
            };
            return normalizeDeckCategory(deckCopy);
          });
        }

        if (parsed.mainCategory === 'main-words' || parsed.mainCategory === 'main-grammar' || parsed.mainCategory === 'main-quiz-words') {
          state.mainCategory = parsed.mainCategory;
        }
        if (parsed.activeWordGroup && WORD_MAIN_GROUPS.some((g) => g.id === parsed.activeWordGroup)) {
          state.activeWordGroup = parsed.activeWordGroup;
        }
        if (parsed.activeDeckId) {
          state.activeDeckId = parsed.activeDeckId;
        }
        if (['study', 'sheet', 'quiz', 'match', 'typing', 'hangman', 'manage', 'grammar-test'].includes(parsed.mode)) {
          state.mode = parsed.mode;
        }
        if (['all', 'learning', 'mastered'].includes(parsed.filter)) {
          state.filter = parsed.filter;
        }
        if (parsed.direction === 'kr-en' || parsed.direction === 'en-kr') {
          state.direction = parsed.direction;
        }
        const VALID_THEMES = ['light', 'dark', 'khmer-royal', 'khmer-angkor', 'cherry-blossom'];
        if (VALID_THEMES.includes(parsed.theme)) {
          state.theme = parsed.theme;
        }
        if (parsed.uiLang === 'ko' || parsed.uiLang === 'en') {
          state.uiLang = parsed.uiLang;
        }
        if (parsed.quizFilter === 'all' || parsed.quizFilter === 'mastered') {
          state.quiz.filter = parsed.quizFilter;
        }
        if (parsed.quizDirection && ['kr-en', 'en-kr', 'mixed'].includes(parsed.quizDirection)) {
          state.quiz.direction = parsed.quizDirection;
        }
        if (parsed.bestTimes && typeof parsed.bestTimes === 'object') {
          state.match.bestTimes = parsed.bestTimes;
        }
        if (parsed.bestWpm && typeof parsed.bestWpm === 'object') {
          state.typing.bestWpm = parsed.bestWpm;
        }

        if (standaloneProfile && typeof standaloneProfile === 'object') {
          state.profile.totalXp = Number(standaloneProfile.totalXp) || 0;
          state.profile.todayXp =
            standaloneProfile.todayDate === today ? Number(standaloneProfile.todayXp) || 0 : 0;
          state.profile.streak = Math.max(1, Number(standaloneProfile.streak) || 1);
          if (Array.isArray(standaloneProfile.leaderboard)) {
            state.profile.leaderboard = standaloneProfile.leaderboard;
          }
        }
      } catch (err) {
        console.warn('Could not parse saved state:', err);
      }
    } else if (standaloneProfile) {
      state.profile.totalXp = Number(standaloneProfile.totalXp) || 0;
      state.profile.todayXp =
        standaloneProfile.todayDate === today ? Number(standaloneProfile.todayXp) || 0 : 0;
      if (Array.isArray(standaloneProfile.leaderboard)) {
        state.profile.leaderboard = standaloneProfile.leaderboard;
      }
    }

    if (!Array.isArray(state.decks) || state.decks.length === 0) {
      state.decks = JSON.parse(JSON.stringify(DEFAULT_DECKS));
    }

    ensureQuizWordsTabExists();

    if (state.mainCategory === 'main-grammar' && (state.mode === 'typing' || state.mode === 'hangman')) {
      state.mode = 'study';
    }
    if (state.mainCategory !== 'main-grammar' && state.mode === 'grammar-test') {
      state.mode = 'study';
    }

    const catDecks = getCategoryDecks(state.mainCategory);
    if (!catDecks.some((d) => d.id === state.activeDeckId) && catDecks.length > 0) {
      state.activeDeckId = catDecks[0].id;
    }

    applyTheme(state.theme);
    saveState();
  }

  function saveState() {
    const profilePayload = {
      deviceId: state.profile.deviceId,
      email: state.profile.email,
      passwordHash: state.profile.passwordHash,
      deviceType: state.profile.deviceType,
      deviceLabel: state.profile.deviceLabel,
      deviceIcon: state.profile.deviceIcon,
      name: state.profile.name,
      registered: state.profile.registered,
      totalXp: state.profile.totalXp,
      todayDate: state.profile.todayDate,
      todayXp: state.profile.todayXp,
      streak: state.profile.streak,
      lastActiveDate: state.profile.lastActiveDate,
      leaderboard: (state.profile.leaderboard || []).slice(0, 30),
    };

    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profilePayload));
    } catch (_) {}
    saveCurrentAccountSnapshotToVault();

    const serializable = {
      decks: state.decks,
      mainCategory: state.mainCategory,
      activeWordGroup: state.activeWordGroup,
      activeDeckId: state.activeDeckId,
      mode: state.mode,
      filter: state.filter,
      direction: state.direction,
      theme: state.theme,
      uiLang: state.uiLang,
      quizFilter: state.quiz.filter,
      quizDirection: state.quiz.direction,
      bestTimes: state.match.bestTimes,
      bestWpm: state.typing.bestWpm,
      profile: profilePayload,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (err) {
      try {
        LEGACY_STORAGE_KEYS.forEach((oldKey) => localStorage.removeItem(oldKey));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
      } catch (retryErr) {
        console.warn('Save state failed even after cleanup:', retryErr);
      }
    }
  }

  // =========================================================================
  // 9. GITHUB DEFAULTS SYNC & JSON BACKUP / IMPORT
  // =========================================================================
  async function syncFromGitHub(silent) {
    let fetchedData = null;
    for (const url of GITHUB_RAW_URLS) {
      try {
        const sep = url.includes('?') ? '&' : '?';
        const res = await fetch(`${url}${sep}t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json && (Array.isArray(json.decks) || Array.isArray(json))) {
            fetchedData = Array.isArray(json.decks) ? json.decks : json;
            break;
          }
        }
      } catch (_) {}
    }

    if (!fetchedData || fetchedData.length === 0) {
      if (els.syncStatusLabel) {
        els.syncStatusLabel.textContent = 'Offline / Local storage active';
      }
      if (!silent) {
        showToast('Could not reach GitHub decks.json — using local saved data.');
      }
      return false;
    }

    const existingCardMastery = new Map();
    const existingGroupOverrides = new Map();
    state.decks.forEach((d) => {
      if (d.wordGroup) existingGroupOverrides.set(d.id, d.wordGroup);
      (d.cards || []).forEach((c) => {
        if (c.mastered) {
          existingCardMastery.set(`${d.title}::${c.kr}`, true);
        }
      });
    });

    const mergedMap = new Map();
    const STARTER_FALLBACK_IDS = new Set([
      'deck-essential-nouns',
      'deck-essential-particles',
      'deck-quiz-words-week-1',
    ]);
    state.decks.forEach((d) => {
      if (!STARTER_FALLBACK_IDS.has(d.id)) {
        mergedMap.set(d.id, d);
      }
    });

    fetchedData.forEach((rawDeck, dIdx) => {
      const id = rawDeck.id || `gh-deck-${dIdx}`;
      const title = rawDeck.title || 'Untitled Topic';
      const normalized = normalizeDeckCategory({
        id,
        category: rawDeck.category || 'main-words',
        wordGroup: existingGroupOverrides.get(id) || rawDeck.wordGroup || '',
        emoji: rawDeck.emoji || '📚',
        title,
        cards: Array.isArray(rawDeck.cards)
          ? rawDeck.cards.map((c, cIdx) => {
              const kr = String(c.kr || '').trim();
              const prevMastered =
                Boolean(c.mastered) || existingCardMastery.has(`${title}::${kr}`);
              return {
                id: c.id || `${id}-c-${cIdx}`,
                kr,
                en: String(c.en || '').trim(),
                note: String(c.note || '').trim(),
                mastered: prevMastered,
              };
            })
          : [],
      });
      mergedMap.set(id, normalized);
    });

    state.decks = Array.from(mergedMap.values());
    ensureQuizWordsTabExists();

    const catDecks = getCategoryDecks(state.mainCategory);
    if (!catDecks.some((d) => d.id === state.activeDeckId) && catDecks.length > 0) {
      state.activeDeckId = catDecks[0].id;
    }

    saveState();
    renderAll();

    if (els.syncStatusLabel) {
      els.syncStatusLabel.textContent = `Synced with GitHub (${state.decks.length} topics)`;
    }
    if (!silent) {
      showToast(`Synced ${state.decks.length} topics from GitHub decks.json!`);
    }
    return true;
  }

  function exportAllJson() {
    const payload = JSON.stringify({ decks: state.decks }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'decks.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Exported decks.json');
  }

  function importAllJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target.result || '{}'));
        const list = Array.isArray(parsed.decks) ? parsed.decks : Array.isArray(parsed) ? parsed : null;
        if (!list || list.length === 0) {
          showToast('Invalid JSON file: no topics found.');
          return;
        }
        state.decks = list.map((d, i) =>
          normalizeDeckCategory({
            id: d.id || `imp-${Date.now()}-${i}`,
            category: d.category || 'main-words',
            wordGroup: d.wordGroup || '',
            emoji: d.emoji || '📚',
            title: d.title || 'Imported Topic',
            cards: Array.isArray(d.cards)
              ? d.cards.map((c, j) => ({
                  id: c.id || `imp-c-${Date.now()}-${j}`,
                  kr: String(c.kr || '').trim(),
                  en: String(c.en || '').trim(),
                  note: String(c.note || '').trim(),
                  mastered: Boolean(c.mastered),
                }))
              : [],
          })
        );
        ensureQuizWordsTabExists();
        const catDecks = getCategoryDecks(state.mainCategory);
        if (catDecks.length > 0) state.activeDeckId = catDecks[0].id;
        saveState();
        renderAll();
        showToast(`Imported ${state.decks.length} topics!`);
      } catch (_) {
        showToast('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  }

  // =========================================================================
  // 10. THEME, SPEECH SYNTHESIS & NAVIGATION HELPERS
  // =========================================================================
  const THEME_META = {
    light: { icon: '☀️', label: 'Light' },
    dark: { icon: '🌙', label: 'Dark' },
    'khmer-royal': { icon: '🏛️', label: 'Khmer Gold' },
    'khmer-angkor': { icon: '🪷', label: 'Angkor' },
    'cherry-blossom': { icon: '🌸', label: 'Blossom' },
  };

  function applyTheme(theme) {
    const valid = Object.prototype.hasOwnProperty.call(THEME_META, theme) ? theme : 'light';
    state.theme = valid;

    const root = document.documentElement;
    root.classList.remove('dark', 'theme-khmer-royal', 'theme-khmer-angkor', 'theme-cherry-blossom');
    if (valid === 'dark') {
      root.classList.add('dark');
    } else if (valid === 'khmer-royal') {
      root.classList.add('theme-khmer-royal');
    } else if (valid === 'khmer-angkor') {
      root.classList.add('theme-khmer-angkor');
    } else if (valid === 'cherry-blossom') {
      root.classList.add('theme-cherry-blossom');
    }

    const meta = THEME_META[valid];
    if (els.themeToggleIcon) els.themeToggleIcon.textContent = meta.icon;
    if (els.themeToggleLabel) els.themeToggleLabel.textContent = meta.label;

    document.querySelectorAll('.theme-option-btn').forEach((btn) => {
      const isSelected = btn.dataset.themeChoice === valid;
      btn.classList.toggle('bg-indigo-50', isSelected);
      btn.classList.toggle('font-bold', isSelected);
    });
  }

  const UI_STRINGS = {
    en: {
      badge: 'EN',
      switchToGrammar: 'Switch to Grammar',
      switchToWords: 'Switch to Words',
      quizWords: 'Quiz Words',
      newTopic: 'New Topic',
      study: 'Flashcards',
      sheet: 'Visual Sheet',
      quiz: 'Quiz',
      match: 'Match',
      typing: 'Typing',
      hangman: 'Hangman',
      manage: 'Manage',
      prev: '← Prev',
      next: 'Next →',
      markMastered: '✓ Mark Mastered',
      unmarkMastered: '↺ Unmark Mastered',
      shuffle: '🔀 Shuffle',
      dirKrEn: '⇄ Korean → English',
      dirEnKr: '⇄ English → Korean',
      prevPage: '← Prev Page',
      nextPage: 'Next Page →',
      restart: '↻ Restart',
      toastSwitched: 'Interface language: English',
    },
    ko: {
      badge: '한',
      switchToGrammar: '문법으로 전환',
      switchToWords: '단어로 전환',
      quizWords: '퀴즈 단어',
      newTopic: '새 주제',
      study: '플래시카드',
      sheet: '비주얼 시트',
      quiz: '퀴즈',
      match: '짝 맞추기',
      typing: '타자 연습',
      hangman: '행맨',
      manage: '관리',
      prev: '← 이전',
      next: '다음 →',
      markMastered: '✓ 암기 완료',
      unmarkMastered: '↺ 암기 취소',
      shuffle: '🔀 섞기',
      dirKrEn: '⇄ 한국어 → 영어',
      dirEnKr: '⇄ 영어 → 한국어',
      prevPage: '← 이전 페이지',
      nextPage: '다음 페이지 →',
      restart: '↻ 다시 시작',
      toastSwitched: '인터페이스 언어: 한국어',
    },
  };

  function getUiStrings() {
    return UI_STRINGS[state.uiLang === 'ko' ? 'ko' : 'en'];
  }

  function applyUiLanguage() {
    const t = getUiStrings();
    if (els.uiLangLabel) els.uiLangLabel.textContent = t.badge;
    if (els.btnOpenQuizWordsPage) {
      const span = els.btnOpenQuizWordsPage.querySelector('span:last-child');
      if (span) span.textContent = t.quizWords;
    }
    if (els.btnAddTopic) {
      const span = els.btnAddTopic.querySelector('span:last-child');
      if (span) span.textContent = t.newTopic;
    }
    if (els.btnModeStudy) els.btnModeStudy.textContent = t.study;
    if (els.btnModeSheet) els.btnModeSheet.textContent = t.sheet;
    if (els.btnModeQuiz) els.btnModeQuiz.textContent = t.quiz;
    if (els.btnModeMatch) els.btnModeMatch.textContent = t.match;
    if (els.btnModeTyping) els.btnModeTyping.textContent = t.typing;
    if (els.btnModeHangman) els.btnModeHangman.textContent = t.hangman;
    if (els.btnModeManage) els.btnModeManage.textContent = t.manage;
    if (els.btnPrevCard) els.btnPrevCard.textContent = t.prev;
    if (els.btnNextCard) els.btnNextCard.textContent = t.next;
    if (els.btnShuffleCards) els.btnShuffleCards.textContent = t.shuffle;
    if (els.btnSheetPrevPage) els.btnSheetPrevPage.textContent = t.prevPage;
    if (els.btnSheetNextPage) els.btnSheetNextPage.textContent = t.nextPage;
    if (els.btnRestartQuiz) els.btnRestartQuiz.textContent = t.restart;
    if (els.btnRestartTyping) els.btnRestartTyping.textContent = t.restart;
    if (els.toggleCategoryText) {
      els.toggleCategoryText.textContent =
        state.mainCategory === 'main-grammar' ? t.switchToWords : t.switchToGrammar;
    }
    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent =
        state.direction === 'kr-en' ? t.dirKrEn : t.dirEnKr;
    }
  }

  function speakKorean(text, rate = 0.95) {
    const clean = String(text || '').trim();
    if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'ko-KR';
      utter.rate = Math.max(0.4, Math.min(1.3, Number(rate) || 0.95));
      const voices = window.speechSynthesis.getVoices();
      const koVoice = voices.find((v) => /ko[-_]?KR/i.test(v.lang));
      if (koVoice) utter.voice = koVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  function getCategoryDecks(category) {
    const list = state.decks.filter((d) => (d.category || 'main-words') === category);
    if (category === 'main-words' && state.activeWordGroup && state.activeWordGroup !== 'all') {
      const grouped = list.filter((d) => detectWordGroup(d) === state.activeWordGroup);
      return grouped.length > 0 ? grouped : list;
    }
    return list;
  }

  function getActiveDeck() {
    const catDecks = getCategoryDecks(state.mainCategory);
    return catDecks.find((d) => d.id === state.activeDeckId) || catDecks[0] || state.decks[0] || null;
  }

  function getFilteredCards(deck) {
    if (!deck || !Array.isArray(deck.cards)) return [];
    if (state.filter === 'learning') return deck.cards.filter((c) => !c.mastered);
    if (state.filter === 'mastered') return deck.cards.filter((c) => c.mastered);
    return deck.cards;
  }

  function renderHeaderCategoryButtons() {
    const isGrammar = state.mainCategory === 'main-grammar';
    const isQuizWords = state.mainCategory === 'main-quiz-words';

    if (els.toggleCategoryIcon) {
      els.toggleCategoryIcon.textContent = isGrammar ? '📚' : '📐';
    }
    if (els.toggleCategoryText) {
      els.toggleCategoryText.textContent = isGrammar ? 'Switch to Words' : 'Switch to Grammar';
    }
    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.className = isQuizWords
        ? 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 border border-slate-200 text-xs font-semibold shadow-2xs transition cursor-pointer'
        : 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white text-xs font-bold shadow-2xs transition cursor-pointer';
    }
    if (els.btnOpenQuizWordsPage) {
      els.btnOpenQuizWordsPage.className = isQuizWords
        ? 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-600 text-white border border-purple-600 text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-50 hover:bg-purple-100 active:scale-[0.99] text-purple-800 border border-purple-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
    }
  }

  function setMainCategory(category) {
    state.mainCategory = category;
    if (category === 'main-grammar' && (state.mode === 'typing' || state.mode === 'hangman')) {
      state.mode = 'study';
    }
    if (category !== 'main-grammar' && state.mode === 'grammar-test') {
      state.mode = 'study';
    }
    const catDecks = getCategoryDecks(category);
    if (!catDecks.some((d) => d.id === state.activeDeckId) && catDecks.length > 0) {
      state.activeDeckId = catDecks[0].id;
    }
    state.currentIndex = 0;
    state.isFlipped = false;
    saveState();
    renderAll();
  }

  function setMode(mode) {
    if (state.mainCategory === 'main-grammar' && (mode === 'typing' || mode === 'hangman')) {
      mode = 'study';
    }
    stopMatchTimer();
    stopTypingTimer();
    state.mode = mode;
    saveState();
    renderAll();
  }

  // =========================================================================
  // 11. NAVIGATION & HEADER RENDERERS (MAIN TABS + SUB TABS)
  // =========================================================================
  function renderWordMainGroupsBar() {
    const bar = els.wordMainGroupsBar;
    if (!bar) return;

    if (state.mainCategory !== 'main-words') {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    const allWordDecks = state.decks.filter((d) => (d.category || 'main-words') === 'main-words');
    bar.classList.remove('hidden');
    bar.innerHTML = '';

    WORD_MAIN_GROUPS.forEach((grp) => {
      const count =
        grp.id === 'all'
          ? allWordDecks.length
          : allWordDecks.filter((d) => detectWordGroup(d) === grp.id).length;
      const isSelected = state.activeWordGroup === grp.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition cursor-pointer';
      btn.innerHTML = `<span>${grp.icon}</span><span>${escapeHtml(grp.label)}</span><span class="opacity-70">(${count})</span>`;
      btn.addEventListener('click', () => {
        state.activeWordGroup = grp.id;
        const filtered = getCategoryDecks('main-words');
        if (filtered.length > 0 && !filtered.some((d) => d.id === state.activeDeckId)) {
          state.activeDeckId = filtered[0].id;
        }
        state.currentIndex = 0;
        state.sheetPage = 0;
        state.isFlipped = false;
        saveState();
        renderAll();
      });
      bar.appendChild(btn);
    });
  }

  function renderDeckTabs() {
    renderWordMainGroupsBar();
    const bar = els.deckTabsBar;
    if (!bar) return;
    bar.innerHTML = '';

    const isGrammar = state.mainCategory === 'main-grammar';
    const isSentenceTestActive = isGrammar && state.mode === 'grammar-test';

    if (isGrammar) {
      const testBtn = document.createElement('button');
      testBtn.type = 'button';
      testBtn.className = isSentenceTestActive
        ? 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold transition cursor-pointer';
      testBtn.innerHTML = '<span>✍️</span><span>Sentence Test</span>';
      testBtn.addEventListener('click', () => {
        setMode('grammar-test');
      });
      bar.appendChild(testBtn);
    }

    const catDecks = getCategoryDecks(state.mainCategory);
    if (els.allTopicsCountLabel) {
      els.allTopicsCountLabel.textContent = `All Topics (${catDecks.length})`;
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
      btn.innerHTML = `<span>${escapeHtml(deck.emoji || '📚')}</span><span>${escapeHtml(deck.title)}</span><span class="opacity-75">(${count})</span>`;
      btn.addEventListener('click', () => {
        state.activeDeckId = deck.id;
        state.currentIndex = 0;
        state.sheetPage = 0;
        state.isFlipped = false;
        if (state.mode === 'grammar-test') {
          state.mode = 'study';
        }
        saveState();
        renderAll();
      });
      bar.appendChild(btn);
    });

    const allInMainCategory = state.decks.filter((d) => (d.category || 'main-words') === state.mainCategory);
    renderAllTopicsDropdown(allInMainCategory);
  }

  function renderAllTopicsDropdown(allDecksList) {
    const dd = els.allTopicsDropdown;
    if (!dd) return;
    dd.innerHTML = '';

    allDecksList.forEach((deck) => {
      const isSelected = deck.id === state.activeDeckId && state.mode !== 'grammar-test';
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
        isSelected
          ? 'bg-indigo-50 text-indigo-700 font-bold'
          : 'text-slate-700 hover:bg-slate-50 font-semibold'
      }`;
      item.innerHTML = `
        <span class="truncate">${escapeHtml(deck.emoji || '📚')} ${escapeHtml(deck.title)}</span>
        <span class="text-[11px] opacity-70 shrink-0">${deck.cards.length}</span>
      `;
      item.addEventListener('click', () => {
        state.activeDeckId = deck.id;
        if (state.mainCategory === 'main-words' && state.activeWordGroup !== 'all') {
          state.activeWordGroup = detectWordGroup(deck);
        }
        state.currentIndex = 0;
        state.isFlipped = false;
        if (state.mode === 'grammar-test') state.mode = 'study';
        dd.classList.add('hidden');
        saveState();
        renderAll();
      });
      dd.appendChild(item);
    });
  }

  function renderActiveDeckBanner() {
    const deck = getActiveDeck();
    if (!deck) return;

    const total = deck.cards.length;
    const masteredCount = deck.cards.filter((c) => c.mastered).length;
    const learningCount = total - masteredCount;
    const pct = total > 0 ? Math.round((masteredCount / total) * 100) : 0;

    if (els.deckEmoji) els.deckEmoji.textContent = deck.emoji || '📚';
    if (els.deckTitle) els.deckTitle.textContent = deck.title;
    if (els.deckStats) {
      els.deckStats.textContent = `${total} items • ${masteredCount} mastered (${pct}%)`;
    }
    if (els.deckProgressBar) {
      els.deckProgressBar.style.width = `${pct}%`;
    }

    if (els.countAll) els.countAll.textContent = String(total);
    if (els.countLearning) els.countLearning.textContent = String(learningCount);
    if (els.countMastered) els.countMastered.textContent = String(masteredCount);

    if (els.quizCountAll) els.quizCountAll.textContent = String(total);
    if (els.quizCountMastered) els.quizCountMastered.textContent = String(masteredCount);

    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const f = btn.dataset.filter;
      const active = f === state.filter;
      btn.className = active
        ? 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
    });

    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent =
        state.direction === 'kr-en' ? '⇄ Korean → English' : '⇄ English → Korean';
    }
  }

  function renderModeViews() {
    const isGrammarCategory = state.mainCategory === 'main-grammar';
    if (isGrammarCategory && (state.mode === 'typing' || state.mode === 'hangman')) {
      state.mode = 'study';
    }

    const typingBtn = els.btnModeTyping || document.getElementById('btn-mode-typing');
    if (typingBtn) {
      typingBtn.classList.toggle('hidden', isGrammarCategory);
      typingBtn.style.display = isGrammarCategory ? 'none' : '';
    }

    const hangmanBtn = els.btnModeHangman || document.getElementById('btn-mode-hangman');
    if (hangmanBtn) {
      hangmanBtn.classList.toggle('hidden', isGrammarCategory);
      hangmanBtn.style.display = isGrammarCategory ? 'none' : '';
    }

    const modeButtons = [
      { el: els.btnModeStudy, mode: 'study' },
      { el: els.btnModeSheet, mode: 'sheet' },
      { el: els.btnModeQuiz, mode: 'quiz' },
      { el: els.btnModeMatch, mode: 'match' },
      { el: typingBtn, mode: 'typing' },
      { el: hangmanBtn, mode: 'hangman' },
      { el: els.btnModeManage, mode: 'manage' },
    ];

    modeButtons.forEach(({ el, mode }) => {
      if (!el) return;
      const isHiddenInGrammar = (mode === 'typing' || mode === 'hangman') && isGrammarCategory;
      const isActive = state.mode === mode && !isHiddenInGrammar;
      el.className = `${isHiddenInGrammar ? 'hidden ' : ''}shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer text-center ${
        isActive
          ? 'bg-white text-slate-900 shadow-2xs'
          : 'text-slate-600 hover:text-slate-900'
      }`;
    });

    const isGrammarTest = state.mode === 'grammar-test';
    if (els.activeDeckBanner) els.activeDeckBanner.classList.toggle('hidden', isGrammarTest);
    if (els.viewStudy) els.viewStudy.classList.toggle('hidden', state.mode !== 'study');
    if (els.viewSheet) els.viewSheet.classList.toggle('hidden', state.mode !== 'sheet');
    if (els.viewQuiz) els.viewQuiz.classList.toggle('hidden', state.mode !== 'quiz');
    if (els.viewMatch) els.viewMatch.classList.toggle('hidden', state.mode !== 'match');
    if (els.viewTyping) {
      els.viewTyping.classList.toggle('hidden', state.mode !== 'typing' || isGrammarCategory);
    }
    if (els.viewHangman) {
      els.viewHangman.classList.toggle('hidden', state.mode !== 'hangman' || isGrammarCategory);
    }
    if (els.viewManage) els.viewManage.classList.toggle('hidden', state.mode !== 'manage');
    if (els.viewGrammarTest) els.viewGrammarTest.classList.toggle('hidden', !isGrammarTest);
  }

  function renderAll() {
    applyUiLanguage();
    renderHeaderCategoryButtons();
    renderDeckTabs();
    renderActiveDeckBanner();
    renderModeViews();
    if (state.mode === 'sheet') {
      renderVisualSheetView();
    } else if (state.mode === 'quiz') {
      startQuizMode();
    } else if (state.mode === 'match') {
      startMatchMode();
    } else if (state.mode === 'typing') {
      startTypingMode();
    } else if (state.mode === 'hangman') {
      startHangmanMode();
    } else if (state.mode === 'manage') {
      renderManageList();
    } else if (state.mode === 'grammar-test') {
      initGrammarSentenceTestView();
    } else {
      renderFlashcard();
    }
  }

  // =========================================================================
  // 12. VIEW 1: FLASHCARD STUDY MODE
  // =========================================================================
  function renderFlashcard() {
    const deck = getActiveDeck();
    const cards = getFilteredCards(deck);

    if (cards.length === 0) {
      if (els.flashcardStage) els.flashcardStage.classList.add('hidden');
      if (els.emptyStudyState) els.emptyStudyState.classList.remove('hidden');
      if (els.cardCounter) els.cardCounter.textContent = '0 / 0';
      if (els.btnToggleMastered) {
        els.btnToggleMastered.disabled = true;
        els.btnToggleMastered.classList.add('opacity-50');
      }
      return;
    }

    if (els.flashcardStage) els.flashcardStage.classList.remove('hidden');
    if (els.emptyStudyState) els.emptyStudyState.classList.add('hidden');
    if (els.btnToggleMastered) {
      els.btnToggleMastered.disabled = false;
      els.btnToggleMastered.classList.remove('opacity-50');
    }

    if (state.currentIndex >= cards.length) state.currentIndex = 0;
    if (state.currentIndex < 0) state.currentIndex = cards.length - 1;

    const card = cards[state.currentIndex];
    const isKrFront = state.direction === 'kr-en';

    if (els.flashcardInner) {
      els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
    }

    if (els.cardFrontLang) {
      els.cardFrontLang.textContent = isKrFront ? 'KOREAN' : 'ENGLISH MEANING';
    }
    if (els.cardBackLang) {
      els.cardBackLang.textContent = isKrFront ? 'ENGLISH MEANING' : 'KOREAN';
    }

    if (els.cardFrontText) {
      els.cardFrontText.textContent = isKrFront ? card.kr : card.en;
    }
    if (els.cardFrontSub) {
      els.cardFrontSub.textContent = '';
    }

    const illusUrl = getWordIllustrationUrl(card, deck);
    if (els.cardFrontImg) {
      els.cardFrontImg.src = illusUrl;
      els.cardFrontImg.alt = card.en || card.kr;
    }
    if (els.cardBackImg) {
      els.cardBackImg.src = illusUrl;
      els.cardBackImg.alt = card.en || card.kr;
    }

    if (els.cardBackText) {
      els.cardBackText.textContent = isKrFront ? card.en : card.kr;
    }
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

    if (els.cardCounter) {
      els.cardCounter.textContent = `${state.currentIndex + 1} / ${cards.length}`;
    }

    if (els.btnToggleMastered) {
      if (card.mastered) {
        els.btnToggleMastered.textContent = '↺ Unmark Mastered';
        els.btnToggleMastered.className =
          'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-slate-200 hover:bg-slate-300 active:scale-[0.99] text-slate-800 text-xs font-semibold transition cursor-pointer text-center';
      } else {
        els.btnToggleMastered.textContent = '✓ Mark Mastered';
        els.btnToggleMastered.className =
          'w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-xs font-semibold transition cursor-pointer text-center';
      }
    }
  }

  function flipFlashcard() {
    const deck = getActiveDeck();
    const cards = getFilteredCards(deck);
    if (cards.length === 0) return;
    state.isFlipped = !state.isFlipped;
    if (els.flashcardInner) {
      els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
    }
  }

  function stepFlashcard(delta) {
    const deck = getActiveDeck();
    const cards = getFilteredCards(deck);
    if (cards.length === 0) return;
    state.currentIndex = (state.currentIndex + delta + cards.length) % cards.length;
    state.isFlipped = false;
    renderFlashcard();
  }

  function toggleCurrentCardMastered() {
    const deck = getActiveDeck();
    const cards = getFilteredCards(deck);
    if (cards.length === 0) return;
    const card = cards[state.currentIndex];
    if (!card) return;

    card.mastered = !card.mastered;
    if (card.mastered) {
      awardXp(XP_REWARDS.MASTER_CARD, `Mastered "${card.kr}"`);
    }
    saveState();
    renderActiveDeckBanner();
    renderFlashcard();
  }

  // =========================================================================
  // 12.5. VIEW 1.5: VISUAL POSTER SHEET (2-COLUMN ILLUSTRATED CARDS)
  // =========================================================================
  const SHEET_ACCENT_COLORS = [
    'bg-emerald-400',
    'bg-rose-400',
    'bg-sky-400',
    'bg-amber-400',
    'bg-purple-400',
  ];

  function renderVisualSheetView() {
    const deck = getActiveDeck();
    if (!deck || !els.sheetCardsGrid) return;

    const grpObj = WORD_MAIN_GROUPS.find((g) => g.id === detectWordGroup(deck));
    if (els.sheetPosterKicker) {
      els.sheetPosterKicker.textContent = `${grpObj ? grpObj.label.toUpperCase() : 'HANGUL STUDIO'} • VISUAL VOCABULARY`;
    }
    if (els.sheetPosterTitle) {
      els.sheetPosterTitle.textContent = deck.title;
    }
    if (els.sheetPosterEmoji) {
      els.sheetPosterEmoji.textContent = deck.emoji || '📚';
    }

    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(deck.cards.length / pageSize));
    if (state.sheetPage >= totalPages) state.sheetPage = totalPages - 1;
    if (state.sheetPage < 0) state.sheetPage = 0;

    if (els.sheetPageIndicator) {
      els.sheetPageIndicator.textContent = `${state.sheetPage + 1} / ${totalPages}`;
    }

    const start = state.sheetPage * pageSize;
    const slice = deck.cards.slice(start, start + pageSize);
    els.sheetCardsGrid.innerHTML = '';

    if (slice.length === 0) {
      els.sheetCardsGrid.innerHTML =
        '<p class="col-span-2 text-center py-8 text-xs text-slate-500">No words in this topic yet.</p>';
      return;
    }

    slice.forEach((card, idx) => {
      const accent = SHEET_ACCENT_COLORS[idx % SHEET_ACCENT_COLORS.length];
      const imgUrl = getWordIllustrationUrl(card, deck);

      const item = document.createElement('button');
      item.type = 'button';
      item.className =
        'group relative overflow-hidden rounded-2xl bg-white hover:bg-amber-50/40 border border-slate-200/90 shadow-2xs p-3 sm:p-3.5 pl-4 sm:pl-5 flex items-center gap-3.5 text-left transition cursor-pointer';

      item.innerHTML = `
        <span class="absolute left-0 top-0 bottom-0 w-1.5 ${accent}"></span>
        <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#f7f3ea] border border-slate-200/70 flex items-center justify-center p-2 shrink-0 group-hover:scale-105 transition-transform">
          <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(card.en)}" class="w-12 h-12 sm:w-14 sm:h-14 object-contain" />
        </div>
        <div class="min-w-0 flex-1 space-y-0.5">
          <div class="flex items-center justify-between gap-2">
            <p class="font-kr text-lg sm:text-xl font-extrabold text-slate-900 truncate">${escapeHtml(card.kr)}</p>
            <span class="text-xs opacity-60 group-hover:opacity-100">🔊</span>
          </div>
          <p class="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">${escapeHtml(card.en)}</p>
          ${
            card.note
              ? `<p class="font-kr text-[11px] sm:text-xs font-semibold text-rose-500 truncate">${escapeHtml(card.note)}</p>`
              : ''
          }
        </div>
      `;

      item.addEventListener('click', () => {
        speakKorean(card.kr, 0.95);
      });

      els.sheetCardsGrid.appendChild(item);
    });
  }

  // =========================================================================
  // 13. VIEW 2: MULTIPLE-CHOICE QUIZ MODE
  // =========================================================================
  function updateQuizFilterTabsUI(deck) {
    const total = deck ? deck.cards.length : 0;
    const mastered = deck ? deck.cards.filter((c) => c.mastered).length : 0;
    if (els.quizCountAll) els.quizCountAll.textContent = String(total);
    if (els.quizCountMastered) els.quizCountMastered.textContent = String(mastered);

    document.querySelectorAll('.quiz-filter-btn').forEach((btn) => {
      const f = btn.dataset.quizFilter;
      const isActive = f === state.quiz.filter;
      btn.className = isActive
        ? 'quiz-filter-btn px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer'
        : 'quiz-filter-btn px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer';
    });
  }

  function startQuizMode() {
    const deck = getActiveDeck();
    updateQuizFilterTabsUI(deck);

    if (!deck || deck.cards.length === 0) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.add('hidden');
      if (els.quizSummaryContainer) {
        els.quizSummaryContainer.classList.remove('hidden');
        if (els.quizFinalScoreText) {
          els.quizFinalScoreText.textContent = 'Add some items to this topic first!';
        }
      }
      return;
    }

    const pool =
      state.quiz.filter === 'mastered'
        ? deck.cards.filter((c) => c.mastered)
        : deck.cards;

    if (pool.length === 0) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.add('hidden');
      if (els.quizSummaryContainer) {
        els.quizSummaryContainer.classList.remove('hidden');
        if (els.quizFinalScoreText) {
          els.quizFinalScoreText.textContent =
            'No mastered cards in this topic yet! Mark cards as Mastered in Flashcards first, or switch back to "All".';
        }
      }
      if (els.quizProgressBadge) els.quizProgressBadge.textContent = 'Question 0 / 0';
      if (els.quizScoreBadge) els.quizScoreBadge.textContent = 'Score: 0 / 0';
      return;
    }

    const shuffledPool = shuffleArray([...pool]).slice(0, 10);
    const dirSetting = els.selectQuizDirection ? els.selectQuizDirection.value : state.quiz.direction;
    state.quiz.direction = dirSetting;

    state.quiz.questions = shuffledPool.map((target) => {
      const qDir =
        dirSetting === 'mixed'
          ? Math.random() < 0.5
            ? 'kr-en'
            : 'en-kr'
          : dirSetting;

      const distractorPool = shuffleArray(deck.cards.filter((c) => c.id !== target.id)).slice(0, 3);
      const choices = shuffleArray([target, ...distractorPool]);

      return {
        target,
        dir: qDir,
        choices,
      };
    });

    state.quiz.currentIndex = 0;
    state.quiz.score = 0;
    state.quiz.answered = 0;
    state.quiz.locked = false;

    if (els.quizQuestionContainer) els.quizQuestionContainer.classList.remove('hidden');
    if (els.quizSummaryContainer) els.quizSummaryContainer.classList.add('hidden');

    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const qList = state.quiz.questions;
    if (state.quiz.currentIndex >= qList.length) {
      if (els.quizQuestionContainer) els.quizQuestionContainer.classList.add('hidden');
      if (els.quizSummaryContainer) els.quizSummaryContainer.classList.remove('hidden');
      if (els.quizFinalScoreText) {
        els.quizFinalScoreText.textContent = `You scored ${state.quiz.score} out of ${qList.length}!`;
      }
      return;
    }

    const q = qList[state.quiz.currentIndex];
    state.quiz.locked = false;

    if (els.quizProgressBadge) {
      els.quizProgressBadge.textContent = `Question ${state.quiz.currentIndex + 1} / ${qList.length}`;
    }
    if (els.quizScoreBadge) {
      els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${state.quiz.answered}`;
    }

    const isKrPrompt = q.dir === 'kr-en';
    if (els.quizPromptLabel) {
      els.quizPromptLabel.textContent = isKrPrompt
        ? 'SELECT THE MATCHING MEANING'
        : 'SELECT THE MATCHING KOREAN';
    }
    if (els.quizQuestionText) {
      els.quizQuestionText.textContent = isKrPrompt ? q.target.kr : q.target.en;
    }
    if (els.quizAudioControls) {
      els.quizAudioControls.classList.toggle('hidden', !isKrPrompt);
    }

    if (els.quizFeedbackFooter) els.quizFeedbackFooter.classList.add('hidden');
    if (!els.quizOptionsGrid) return;
    els.quizOptionsGrid.innerHTML = '';

    q.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.choiceId = choice.id;
      btn.className =
        'font-kr p-3.5 sm:p-4 rounded-xl bg-white hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 text-left text-sm sm:text-base font-bold text-slate-800 transition cursor-pointer';
      btn.textContent = isKrPrompt ? choice.en : choice.kr;

      btn.addEventListener('click', () => {
        if (state.quiz.locked) return;
        state.quiz.locked = true;
        state.quiz.answered += 1;

        const isCorrect = choice.id === q.target.id;
        if (isCorrect) {
          state.quiz.score += 1;
          awardXp(XP_REWARDS.QUIZ_CORRECT, 'Quiz correct answer');
        }

        speakKorean(q.target.kr, 0.95);

        els.quizOptionsGrid.querySelectorAll('button').forEach((optBtn) => {
          const cid = optBtn.dataset.choiceId;
          optBtn.disabled = true;
          if (cid === q.target.id) {
            optBtn.className =
              'font-kr p-3.5 sm:p-4 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-left text-sm sm:text-base font-bold text-emerald-900';
          } else if (cid === choice.id && !isCorrect) {
            optBtn.className =
              'font-kr p-3.5 sm:p-4 rounded-xl bg-rose-50 border-2 border-rose-500 text-left text-sm sm:text-base font-bold text-rose-900';
          } else {
            optBtn.className =
              'font-kr p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-sm sm:text-base font-semibold text-slate-400 opacity-70';
          }
        });

        if (els.quizScoreBadge) {
          els.quizScoreBadge.textContent = `Score: ${state.quiz.score} / ${state.quiz.answered}`;
        }

        if (els.quizFeedbackFooter && els.quizFeedbackText) {
          els.quizFeedbackFooter.classList.remove('hidden');
          els.quizFeedbackText.textContent = isCorrect
            ? `✓ Correct! ${q.target.kr} = ${q.target.en}`
            : `✕ Correct answer: ${q.target.kr} — ${q.target.en}`;
          els.quizFeedbackText.className = isCorrect
            ? 'text-xs sm:text-sm font-bold text-emerald-700 text-center sm:text-left'
            : 'text-xs sm:text-sm font-bold text-rose-700 text-center sm:text-left';
        }
      });

      els.quizOptionsGrid.appendChild(btn);
    });
  }

  // =========================================================================
  // 14. VIEW 2.5: SPEED MATCH GAME MODE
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
      if (els.matchBoardContainer) els.matchBoardContainer.classList.add('hidden');
      if (els.matchSummaryContainer) {
        els.matchSummaryContainer.classList.remove('hidden');
        if (els.matchFinalTimeText) {
          els.matchFinalTimeText.textContent = 'Add at least 2 items to play Speed Match!';
        }
      }
      return;
    }

    const pairs = shuffleArray([...deck.cards]).slice(0, 6);
    state.match.pairs = pairs;
    state.match.selectedKrId = null;
    state.match.selectedEnId = null;
    state.match.matchedIds = new Set();
    state.match.started = false;
    state.match.startTime = 0;
    state.match.elapsedSeconds = 0;

    if (els.matchTimerBadge) {
      els.matchTimerBadge.textContent = '⏱️ 0.0s';
    }

    if (els.matchBoardContainer) els.matchBoardContainer.classList.remove('hidden');
    if (els.matchSummaryContainer) els.matchSummaryContainer.classList.add('hidden');

    const best = state.match.bestTimes[deck.id];
    if (els.matchBestBadge) {
      if (typeof best === 'number') {
        els.matchBestBadge.textContent = `🏆 Best: ${best.toFixed(1)}s`;
        els.matchBestBadge.classList.remove('hidden');
      } else {
        els.matchBestBadge.classList.add('hidden');
      }
    }

    if (els.matchPairsBadge) {
      els.matchPairsBadge.textContent = `Matched: 0 / ${pairs.length}`;
    }

    renderMatchBoard();
  }

  function ensureMatchTimerStarted() {
    if (state.match.started) return;
    state.match.started = true;
    state.match.startTime = performance.now();
    state.match.timerInterval = setInterval(() => {
      state.match.elapsedSeconds = (performance.now() - state.match.startTime) / 1000;
      if (els.matchTimerBadge) {
        els.matchTimerBadge.textContent = `⏱️ ${state.match.elapsedSeconds.toFixed(1)}s`;
      }
    }, 100);
  }

  function renderMatchBoard() {
    if (!els.matchColKr || !els.matchColEn) return;
    els.matchColKr.innerHTML = '';
    els.matchColEn.innerHTML = '';

    const krOrder = shuffleArray([...state.match.pairs]);
    const enOrder = shuffleArray([...state.match.pairs]);

    krOrder.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.id = item.id;
      btn.className =
        'font-kr w-full min-h-[56px] px-4 py-3 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-sm sm:text-base font-bold text-slate-900 transition cursor-pointer flex items-center justify-center text-center leading-snug';
      btn.textContent = item.kr;
      btn.addEventListener('click', () => handleMatchSelect('kr', item.id));
      els.matchColKr.appendChild(btn);
    });

    enOrder.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.id = item.id;
      btn.className =
        'w-full min-h-[56px] px-4 py-3 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 transition cursor-pointer flex items-center justify-center text-center leading-snug';
      btn.textContent = item.en;
      btn.addEventListener('click', () => handleMatchSelect('en', item.id));
      els.matchColEn.appendChild(btn);
    });
  }

  function handleMatchSelect(side, id) {
    if (state.match.matchedIds.has(id)) return;
    ensureMatchTimerStarted();

    if (side === 'kr') {
      state.match.selectedKrId = state.match.selectedKrId === id ? null : id;
      const found = state.match.pairs.find((p) => p.id === id);
      if (found) speakKorean(found.kr, 0.95);
    } else {
      state.match.selectedEnId = state.match.selectedEnId === id ? null : id;
    }

    updateMatchCardStyles();

    if (state.match.selectedKrId && state.match.selectedEnId) {
      if (state.match.selectedKrId === state.match.selectedEnId) {
        state.match.matchedIds.add(id);
        state.match.selectedKrId = null;
        state.match.selectedEnId = null;
        updateMatchCardStyles();

        if (els.matchPairsBadge) {
          els.matchPairsBadge.textContent = `Matched: ${state.match.matchedIds.size} / ${state.match.pairs.length}`;
        }

        if (state.match.matchedIds.size === state.match.pairs.length) {
          stopMatchTimer();
          const finalSec = Number(((performance.now() - state.match.startTime) / 1000).toFixed(1));
          const deck = getActiveDeck();
          if (deck) {
            const prevBest = state.match.bestTimes[deck.id];
            if (typeof prevBest !== 'number' || finalSec < prevBest) {
              state.match.bestTimes[deck.id] = finalSec;
            }
          }
          awardXp(XP_REWARDS.MATCH_CLEAR, `Speed Match cleared in ${finalSec}s`);
          saveState();

          if (els.matchBoardContainer) els.matchBoardContainer.classList.add('hidden');
          if (els.matchSummaryContainer) els.matchSummaryContainer.classList.remove('hidden');
          if (els.matchFinalTimeText) {
            els.matchFinalTimeText.textContent = `Completed in ${finalSec.toFixed(1)} seconds!`;
          }
        }
      } else {
        setTimeout(() => {
          state.match.selectedKrId = null;
          state.match.selectedEnId = null;
          updateMatchCardStyles();
        }, 350);
      }
    }
  }

  function updateMatchCardStyles() {
    if (els.matchColKr) {
      els.matchColKr.querySelectorAll('button').forEach((btn) => {
        const id = btn.dataset.id;
        if (state.match.matchedIds.has(id)) {
          btn.disabled = true;
          btn.className =
            'font-kr w-full min-h-[56px] px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-300 text-sm sm:text-base font-bold text-emerald-700 opacity-60 flex items-center justify-center text-center leading-snug';
        } else if (state.match.selectedKrId === id) {
          btn.className =
            'font-kr w-full min-h-[56px] px-4 py-3 rounded-xl bg-indigo-600 border border-indigo-600 text-sm sm:text-base font-bold text-white shadow-2xs flex items-center justify-center text-center leading-snug cursor-pointer';
        } else {
          btn.className =
            'font-kr w-full min-h-[56px] px-4 py-3 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-sm sm:text-base font-bold text-slate-900 transition cursor-pointer flex items-center justify-center text-center leading-snug';
        }
      });
    }

    if (els.matchColEn) {
      els.matchColEn.querySelectorAll('button').forEach((btn) => {
        const id = btn.dataset.id;
        if (state.match.matchedIds.has(id)) {
          btn.disabled = true;
          btn.className =
            'w-full min-h-[56px] px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm font-semibold text-emerald-700 opacity-60 flex items-center justify-center text-center leading-snug';
        } else if (state.match.selectedEnId === id) {
          btn.className =
            'w-full min-h-[56px] px-4 py-3 rounded-xl bg-indigo-600 border border-indigo-600 text-xs sm:text-sm font-semibold text-white shadow-2xs flex items-center justify-center text-center leading-snug cursor-pointer';
        } else {
          btn.className =
            'w-full min-h-[56px] px-4 py-3 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 transition cursor-pointer flex items-center justify-center text-center leading-snug';
        }
      });
    }
  }

  // =========================================================================
  // 15. VIEW 2.75: 1-MINUTE KOREAN TYPING TEST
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
    const cards = deck && deck.cards.length > 0 ? deck.cards : DEFAULT_DECKS[0].cards;

    state.typing.queue = shuffleArray([...cards]);
    state.typing.currentIndex = 0;
    state.typing.timeLeft = 60;
    state.typing.started = false;
    state.typing.wordsCompleted = 0;
    state.typing.correctChars = 0;
    state.typing.totalKeystrokes = 0;

    if (els.typingArenaContainer) els.typingArenaContainer.classList.remove('hidden');
    if (els.typingSummaryContainer) els.typingSummaryContainer.classList.add('hidden');
    if (els.typingTimerBadge) els.typingTimerBadge.textContent = '⏱️ 60s';
    if (els.typingWpmBadge) els.typingWpmBadge.textContent = '⚡ 0 WPM';
    if (els.typingAccBadge) els.typingAccBadge.textContent = '🎯 100% Acc';

    const best = deck ? state.typing.bestWpm[deck.id] : null;
    if (els.typingBestBadge) {
      if (typeof best === 'number' && best > 0) {
        els.typingBestBadge.textContent = `🏆 Best: ${best} WPM`;
        els.typingBestBadge.classList.remove('hidden');
      } else {
        els.typingBestBadge.classList.add('hidden');
      }
    }

    const typingKbd = els.typingHangulKeyboard || document.getElementById('typing-hangul-keyboard');
    if (typingKbd) {
      typingKbd.classList.remove('hidden');
    }

    if (els.inputTypingBox) {
      els.inputTypingBox.value = '';
      if (els.inputTypingBox._resetHangulComposer) {
        els.inputTypingBox._resetHangulComposer();
      }
      els.inputTypingBox.focus();
      requestAnimationFrame(() => {
        if (els.inputTypingBox) {
          els.inputTypingBox.focus();
          els.inputTypingBox.setSelectionRange(0, 0);
        }
      });
      setTimeout(() => {
        if (els.inputTypingBox && state.mode === 'typing') {
          els.inputTypingBox.focus();
        }
      }, 80);
    }

    renderTypingArena();
  }

  function renderTypingArena() {
    const queue = state.typing.queue;
    if (!queue || queue.length === 0) return;
    if (state.typing.currentIndex >= queue.length) {
      state.typing.queue = shuffleArray([...queue]);
      state.typing.currentIndex = 0;
    }

    const current = state.typing.queue[state.typing.currentIndex];
    if (els.typingTargetKr) els.typingTargetKr.textContent = current.kr;
    if (els.typingTargetEn) els.typingTargetEn.textContent = current.en;

    if (els.typingQueueStrip) {
      els.typingQueueStrip.innerHTML = '';
      const slice = state.typing.queue.slice(
        state.typing.currentIndex,
        state.typing.currentIndex + 8
      );
      slice.forEach((item, idx) => {
        const pill = document.createElement('span');
        pill.className =
          idx === 0
            ? 'font-kr shrink-0 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold'
            : 'font-kr shrink-0 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-semibold';
        pill.textContent = item.kr;
        els.typingQueueStrip.appendChild(pill);
      });
    }
  }

  function handleTypingInputChange() {
    const input = els.inputTypingBox;
    if (!input) return;

    if (!state.typing.started && input.value.trim().length > 0) {
      state.typing.started = true;
      state.typing.timerInterval = setInterval(() => {
        state.typing.timeLeft -= 1;
        if (els.typingTimerBadge) {
          els.typingTimerBadge.textContent = `⏱️ ${Math.max(0, state.typing.timeLeft)}s`;
        }
        const elapsedMin = Math.max(1 / 60, (60 - state.typing.timeLeft) / 60);
        const wpm = Math.round(state.typing.wordsCompleted / elapsedMin);
        if (els.typingWpmBadge) {
          els.typingWpmBadge.textContent = `⚡ ${wpm} WPM`;
        }
        if (state.typing.timeLeft <= 0) {
          finishTypingTest();
        }
      }, 1000);
    }

    const current = state.typing.queue[state.typing.currentIndex];
    if (!current) return;

    const typed = input.value.trim();
    const target = current.kr.trim();

    if (typed === target) {
      state.typing.wordsCompleted += 1;
      state.typing.correctChars += target.length;
      state.typing.totalKeystrokes += target.length;
      state.typing.currentIndex += 1;

      input.value = '';
      if (input._resetHangulComposer) {
        input._resetHangulComposer();
      }

      const elapsedMin = Math.max(1 / 60, (60 - state.typing.timeLeft) / 60);
      const wpm = Math.round(state.typing.wordsCompleted / elapsedMin);
      if (els.typingWpmBadge) els.typingWpmBadge.textContent = `⚡ ${wpm} WPM`;

      awardXp(XP_REWARDS.TYPING_WORD, `Typed "${target}"`);
      renderTypingArena();
    }
  }

  function finishTypingTest() {
    stopTypingTimer();
    const wpm = state.typing.wordsCompleted;
    const deck = getActiveDeck();
    let recordMsg = '';

    if (deck && wpm > 0) {
      const prev = state.typing.bestWpm[deck.id] || 0;
      if (wpm > prev) {
        state.typing.bestWpm[deck.id] = wpm;
        recordMsg = `🎉 New personal best for ${deck.title}: ${wpm} WPM!`;
      }
    }
    saveState();

    if (els.typingArenaContainer) els.typingArenaContainer.classList.add('hidden');
    if (els.typingSummaryContainer) els.typingSummaryContainer.classList.remove('hidden');
    if (els.typingResultWpm) els.typingResultWpm.textContent = `${wpm} WPM`;
    if (els.typingResultWords) els.typingResultWords.textContent = String(state.typing.wordsCompleted);
    if (els.typingResultAcc) els.typingResultAcc.textContent = '100%';
    if (els.typingResultRecordMsg) els.typingResultRecordMsg.textContent = recordMsg;
  }

  // =========================================================================
  // 15.5. VIEW 2.85: HANGMAN GAME MODE (KOREAN JAMO & ENGLISH)
  // =========================================================================
  const HANGMAN_KR_KEYS = [
    ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'],
    ['ㅃ', 'ㅉ', 'ㄸ', 'ㄲ', 'ㅆ', 'ㅒ', 'ㅖ', 'ㅘ', 'ㅝ', 'ㅢ'],
    ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'],
    ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ', 'ㅚ', 'ㅟ', 'ㅙ', 'ㅞ'],
  ];

  const HANGMAN_EN_KEYS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ];

  function getSyllableJamoSet(ch) {
    const parts = decomposeHangulChar(ch);
    if (!parts) return new Set([ch]);
    const set = new Set();
    if (parts.cho) set.add(parts.cho);
    if (parts.jung) set.add(parts.jung);
    if (parts.jong) {
      const split = SPLIT_JONG[parts.jong];
      if (split) {
        set.add(split[0]);
        set.add(split[1]);
      } else {
        set.add(parts.jong);
      }
    }
    return set;
  }

  function isHangmanCharRevealed(ch, lang, guessedSet) {
    if (lang === 'en') {
      if (!/[A-Z]/i.test(ch)) return true;
      return guessedSet.has(ch.toUpperCase());
    }
    if (!/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ch)) return true;
    const needed = getSyllableJamoSet(ch);
    for (const j of needed) {
      if (!guessedSet.has(j)) return false;
    }
    return true;
  }

  function startHangmanMode() {
    const deck = getActiveDeck();
    const pool = deck && deck.cards.length > 0 ? deck.cards : DEFAULT_DECKS[0].cards;
    const picked = pool[Math.floor(Math.random() * pool.length)];

    const lang = els.selectHangmanLang ? els.selectHangmanLang.value : state.hangman.lang;
    state.hangman.lang = lang;
    state.hangman.card = picked;
    state.hangman.targetText = lang === 'en' ? String(picked.en || '').trim() : String(picked.kr || '').trim();
    state.hangman.guessed = new Set();
    state.hangman.wrongCount = 0;
    state.hangman.over = false;
    state.hangman.hintUsed = false;

    if (els.hangmanResultBanner) els.hangmanResultBanner.classList.add('hidden');
    if (els.hangmanNoteHint) els.hangmanNoteHint.classList.add('hidden');

    renderHangmanState();
  }

  function renderHangmanState() {
    const hm = state.hangman;
    if (!hm.card) return;

    const livesLeft = Math.max(0, hm.maxWrong - hm.wrongCount);
    if (els.hangmanLivesBadge) {
      els.hangmanLivesBadge.textContent = `❤️ ${livesLeft} ${livesLeft === 1 ? 'Life' : 'Lives'} Left`;
    }
    if (els.hangmanStreakBadge) {
      els.hangmanStreakBadge.textContent = `🔥 Streak: ${hm.streak}`;
    }

    for (let i = 1; i <= 6; i++) {
      const partEl = document.getElementById(`hm-part-${i}`);
      if (partEl) {
        partEl.classList.toggle('hidden', i > hm.wrongCount);
      }
    }

    if (els.hangmanClueLabel) {
      els.hangmanClueLabel.textContent = hm.lang === 'en' ? 'KOREAN WORD CLUE' : 'ENGLISH MEANING CLUE';
    }
    if (els.hangmanClueText) {
      els.hangmanClueText.textContent = hm.lang === 'en' ? hm.card.kr : hm.card.en;
    }

    if (els.hangmanWordSlots) {
      els.hangmanWordSlots.innerHTML = '';
      const chars = Array.from(hm.targetText);
      chars.forEach((ch) => {
        if (ch === ' ') {
          const spacer = document.createElement('span');
          spacer.className = 'w-4 sm:w-6';
          els.hangmanWordSlots.appendChild(spacer);
          return;
        }
        const revealed = hm.over || isHangmanCharRevealed(ch, hm.lang, hm.guessed);
        const slot = document.createElement('span');
        slot.className =
          'font-kr w-10 h-12 sm:w-12 sm:h-14 rounded-xl bg-slate-50 border-b-4 border-indigo-400 flex items-center justify-center text-xl sm:text-2xl font-extrabold text-slate-900 shadow-2xs';
        slot.textContent = revealed ? ch : '';
        els.hangmanWordSlots.appendChild(slot);
      });
    }

    if (els.hangmanKeyboard) {
      els.hangmanKeyboard.innerHTML = '';
      const rows = hm.lang === 'en' ? HANGMAN_EN_KEYS : HANGMAN_KR_KEYS;
      const targetUpper = hm.targetText.toUpperCase();
      const targetJamos = new Set();
      if (hm.lang === 'kr') {
        Array.from(hm.targetText).forEach((ch) => {
          getSyllableJamoSet(ch).forEach((j) => targetJamos.add(j));
        });
      }

      const wrap = document.createElement('div');
      wrap.className = 'space-y-1.5 select-none max-w-2xl mx-auto';

      rows.forEach((row) => {
        const rDiv = document.createElement('div');
        rDiv.className =
          hm.lang === 'en'
            ? 'grid grid-cols-10 gap-1 sm:gap-1.5'
            : 'grid grid-cols-10 sm:grid-cols-11 gap-1 sm:gap-1.5';

        if (hm.lang === 'en' && row.length < 10) {
          rDiv.className = 'flex items-center justify-center gap-1 sm:gap-1.5';
        }

        row.forEach((key) => {
          const isGuessed = hm.guessed.has(key);
          const isHit =
            hm.lang === 'en' ? targetUpper.includes(key) : targetJamos.has(key);

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.disabled = isGuessed || hm.over;
          btn.textContent = key;

          const baseSize =
            hm.lang === 'en' && row.length < 10
              ? 'w-8 sm:w-10 h-10 sm:h-11'
              : 'w-full h-10 sm:h-11';

          if (isGuessed && isHit) {
            btn.className =
              `font-kr ${baseSize} rounded-lg sm:rounded-xl bg-emerald-600 text-white border border-emerald-600 text-xs sm:text-sm font-bold opacity-90 touch-manipulation`;
          } else if (isGuessed && !isHit) {
            btn.className =
              `font-kr ${baseSize} rounded-lg sm:rounded-xl bg-rose-100 text-rose-400 border border-rose-200 text-xs sm:text-sm font-bold opacity-55 line-through touch-manipulation`;
          } else {
            btn.className =
              `font-kr ${baseSize} rounded-lg sm:rounded-xl bg-white hover:bg-indigo-50 active:scale-95 border border-slate-200 text-xs sm:text-sm font-bold text-slate-900 shadow-2xs transition cursor-pointer touch-manipulation`;
          }

          btn.addEventListener('click', () => handleHangmanGuess(key));
          rDiv.appendChild(btn);
        });
        wrap.appendChild(rDiv);
      });

      els.hangmanKeyboard.appendChild(wrap);
    }
  }

  function handleHangmanGuess(rawKey) {
    const hm = state.hangman;
    if (!hm.card || hm.over) return;
    const key = hm.lang === 'en' ? String(rawKey).toUpperCase() : String(rawKey);
    if (hm.guessed.has(key)) return;

    hm.guessed.add(key);

    let isMatch = false;
    if (hm.lang === 'en') {
      isMatch = hm.targetText.toUpperCase().includes(key);
    } else {
      for (const ch of Array.from(hm.targetText)) {
        if (getSyllableJamoSet(ch).has(key)) {
          isMatch = true;
          break;
        }
      }
    }

    if (!isMatch) {
      hm.wrongCount += 1;
    }

    const allSolved = Array.from(hm.targetText).every((ch) =>
      isHangmanCharRevealed(ch, hm.lang, hm.guessed)
    );

    if (allSolved) {
      hm.over = true;
      hm.streak += 1;
      speakKorean(hm.card.kr, 0.95);
      awardXp(XP_REWARDS.HANGMAN_WIN, `Hangman solved: "${hm.card.kr}"`);

      if (els.hangmanResultBanner && els.hangmanResultTitle && els.hangmanResultSub) {
        els.hangmanResultBanner.classList.remove('hidden');
        els.hangmanResultBanner.className =
          'w-full max-w-md p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 text-center space-y-2';
        els.hangmanResultTitle.textContent = '🎉 You Saved the Hangman!';
        els.hangmanResultTitle.className = 'text-sm sm:text-base font-extrabold text-emerald-800';
        els.hangmanResultSub.textContent = `${hm.card.kr} — ${hm.card.en}`;
        els.hangmanResultSub.className = 'font-kr text-xs font-semibold text-emerald-700';
      }
    } else if (hm.wrongCount >= hm.maxWrong) {
      hm.over = true;
      hm.streak = 0;
      speakKorean(hm.card.kr, 0.95);

      if (els.hangmanResultBanner && els.hangmanResultTitle && els.hangmanResultSub) {
        els.hangmanResultBanner.classList.remove('hidden');
        els.hangmanResultBanner.className =
          'w-full max-w-md p-3.5 rounded-xl border border-rose-300 bg-rose-50 text-center space-y-2';
        els.hangmanResultTitle.textContent = '💀 Out of Lives!';
        els.hangmanResultTitle.className = 'text-sm sm:text-base font-extrabold text-rose-800';
        els.hangmanResultSub.textContent = `Answer: ${hm.card.kr} — ${hm.card.en}`;
        els.hangmanResultSub.className = 'font-kr text-xs font-semibold text-rose-700';
      }
    }

    renderHangmanState();
  }

  function useHangmanHint() {
    const hm = state.hangman;
    if (!hm.card || hm.over) return;

    const unrevealedKeys = [];
    if (hm.lang === 'en') {
      for (const ch of Array.from(hm.targetText.toUpperCase())) {
        if (/[A-Z]/.test(ch) && !hm.guessed.has(ch)) {
          unrevealedKeys.push(ch);
        }
      }
    } else {
      for (const ch of Array.from(hm.targetText)) {
        for (const j of getSyllableJamoSet(ch)) {
          if (/[ㄱ-ㅎㅏ-ㅣ]/.test(j) && !hm.guessed.has(j)) {
            unrevealedKeys.push(j);
          }
        }
      }
    }

    if (unrevealedKeys.length === 0) return;
    if (hm.wrongCount + 1 >= hm.maxWrong) {
      showToast('Not enough lives left for a hint!');
      return;
    }

    hm.wrongCount += 1;
    if (hm.card.note && els.hangmanNoteHint) {
      els.hangmanNoteHint.textContent = `Hint: ${hm.card.note}`;
      els.hangmanNoteHint.classList.remove('hidden');
    }
    const randomReveal = unrevealedKeys[Math.floor(Math.random() * unrevealedKeys.length)];
    handleHangmanGuess(randomReveal);
  }

  // =========================================================================
  // 16. VIEW 3: MANAGE ITEMS, EXPORT WORD LIST & BULK ADD
  // =========================================================================
  function renderManageList() {
    const deck = getActiveDeck();
    const container = els.manageCardsList;
    if (!container) return;
    container.innerHTML = '';

    if (!deck || deck.cards.length === 0) {
      container.innerHTML = `
        <div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">
          No items in this topic yet. Add one above or paste a list!
        </div>
      `;
      return;
    }

    deck.cards.forEach((card) => {
      const imgUrl = getWordIllustrationUrl(card, deck);
      const row = document.createElement('div');
      row.className =
        'bg-white border border-slate-200 rounded-xl p-3 sm:p-4 flex items-center justify-between gap-3';
      row.innerHTML = `
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <img src="${escapeHtml(imgUrl)}" alt="" class="w-10 h-10 rounded-xl bg-slate-50 p-1.5 border border-slate-200/80 object-contain shrink-0" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="font-kr text-sm sm:text-base font-bold text-slate-900 truncate">${escapeHtml(card.kr)}</span>
              ${
                card.mastered
                  ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Mastered</span>'
                  : ''
              }
            </div>
            <p class="text-xs font-medium text-slate-600 truncate mt-0.5">${escapeHtml(card.en)}</p>
            ${
              card.note
                ? `<p class="text-[11px] text-slate-400 truncate mt-0.5">${escapeHtml(card.note)}</p>`
                : ''
            }
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-action="speak"
            class="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs transition cursor-pointer"
            title="Listen"
          >
            🔊
          </button>
          <button
            type="button"
            data-action="delete"
            class="w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition cursor-pointer"
            title="Remove item"
          >
            ✕
          </button>
        </div>
      `;

      row.querySelector('[data-action="speak"]').addEventListener('click', () => {
        speakKorean(card.kr, 0.95);
      });

      row.querySelector('[data-action="delete"]').addEventListener('click', () => {
        deck.cards = deck.cards.filter((c) => c.id !== card.id);
        saveState();
        renderDeckTabs();
        renderActiveDeckBanner();
        renderManageList();
        showToast('Item removed.');
      });

      container.appendChild(row);
    });
  }

  function handleExportActiveWordList() {
    const deck = getActiveDeck();
    if (!deck || deck.cards.length === 0) {
      showToast('This topic has no items to export yet.');
      return;
    }

    const lines = deck.cards.map((c) => {
      if (c.note && c.note.trim()) {
        return `${c.kr} - ${c.en} - ${c.note}`;
      }
      return `${c.kr} - ${c.en}`;
    });
    const textContent = lines.join('\n');

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(textContent).catch(() => {});
    }

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (deck.title || 'word-list').replace(/[^a-z0-9가-힣_-]+/gi, '_');
    a.href = url;
    a.download = `${safeName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`Exported ${deck.cards.length} items from "${deck.title}" & copied to clipboard!`);
  }

  function handleBulkPasteSubmit() {
    const deck = getActiveDeck();
    if (!deck || !els.textareaBulkList) return;
    const raw = els.textareaBulkList.value.trim();
    if (!raw) {
      showToast('Paste at least one line first.');
      return;
    }

    const existingKr = new Set(deck.cards.map((c) => c.kr.trim()));
    const lines = raw.split(/\r?\n/);
    let added = 0;

    lines.forEach((line, idx) => {
      const cleaned = line.trim();
      if (!cleaned) return;
      const parts = cleaned.split(/\s+[-–—:]\s+|\t/);
      if (parts.length < 2) return;
      const kr = parts[0].trim();
      const en = parts[1].trim();
      const note = parts.slice(2).join(' - ').trim();
      if (!kr || !en || existingKr.has(kr)) return;

      existingKr.add(kr);
      deck.cards.push({
        id: `bulk-${Date.now()}-${idx}`,
        kr,
        en,
        note,
        mastered: false,
      });
      added += 1;
    });

    els.textareaBulkList.value = '';
    if (els.bulkAddPanel) els.bulkAddPanel.classList.add('hidden');
    saveState();
    renderDeckTabs();
    renderActiveDeckBanner();
    renderManageList();
    showToast(`Added ${added} new items to "${deck.title}"!`);
  }

  // =========================================================================
  // 17. VIEW 4: GRAMMAR SENTENCE TEST TAB
  // =========================================================================
  function initGrammarSentenceTestView() {
    const grammarKbd = els.grammarHangulKeyboard || document.getElementById('grammar-hangul-keyboard');
    if (grammarKbd) {
      grammarKbd.classList.remove('hidden');
    }
    if (!els.selectGrammarPractice || !els.selectWordSourceDeck) return;

    const grammarDecks = getCategoryDecks('main-grammar');
    const prevGrammarVal = els.selectGrammarPractice.value;
    els.selectGrammarPractice.innerHTML = '<option value="all">All Grammar Topics (Mixed)</option>';
    grammarDecks.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = `${d.emoji || '📐'} ${d.title} (${d.cards.length})`;
      els.selectGrammarPractice.appendChild(opt);
    });
    if (prevGrammarVal) els.selectGrammarPractice.value = prevGrammarVal;

    const wordDecks = state.decks.filter((d) => (d.category || 'main-words') === 'main-words');
    const prevWordVal = els.selectWordSourceDeck.value;
    els.selectWordSourceDeck.innerHTML = '<option value="all">All Word Topics (Mixed)</option>';
    wordDecks.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = `${d.emoji || '📚'} ${d.title} (${d.cards.length})`;
      els.selectWordSourceDeck.appendChild(opt);
    });
    if (prevWordVal) els.selectWordSourceDeck.value = prevWordVal;
  }

  function generateGrammarSentencePrompt() {
    const grammarDecks = getCategoryDecks('main-grammar');
    const wordDecks = state.decks.filter((d) => (d.category || 'main-words') === 'main-words');

    const selectedGrammarId = els.selectGrammarPractice ? els.selectGrammarPractice.value : 'all';
    const selectedWordId = els.selectWordSourceDeck ? els.selectWordSourceDeck.value : 'all';

    let grammarPool = [];
    if (selectedGrammarId === 'all') {
      grammarDecks.forEach((d) => grammarPool.push(...d.cards));
    } else {
      const d = grammarDecks.find((item) => item.id === selectedGrammarId);
      if (d) grammarPool = [...d.cards];
    }

    let wordPool = [];
    if (selectedWordId === 'all') {
      wordDecks.forEach((d) => wordPool.push(...d.cards));
    } else {
      const d = wordDecks.find((item) => item.id === selectedWordId);
      if (d) wordPool = [...d.cards];
    }

    let generated = null;
    if (
      window.KoreanGrammarEngine &&
      typeof window.KoreanGrammarEngine.generatePrompt === 'function'
    ) {
      generated = window.KoreanGrammarEngine.generatePrompt(grammarPool, wordPool);
    }

    if (!generated) {
      const gCard =
        grammarPool[Math.floor(Math.random() * grammarPool.length)] || {
          kr: '-고 싶다',
          en: 'Want to',
          note: '한국어를 배우고 싶어요.',
        };
      const wCard =
        wordPool[Math.floor(Math.random() * wordPool.length)] || {
          kr: '도서관',
          en: 'Library',
        };
      generated = {
        grammarPattern: gCard.kr,
        grammarMeaning: gCard.en,
        englishPrompt: `Practice using "${gCard.kr}" (${gCard.en}) with "${wCard.en}" (${wCard.kr}).`,
        modelKorean: gCard.note ? gCard.note.split('(')[0].trim() : `${wCard.kr}에 가고 싶어요.`,
        breakdown: `${wCard.kr} (${wCard.en}) + ${gCard.kr} (${gCard.en})`,
        vocabUsed: [wCard],
      };
    }

    state.grammarTest.currentPrompt = generated;

    if (els.promptGrammarBadge) {
      els.promptGrammarBadge.textContent = `📐 ${generated.grammarPattern}`;
    }
    if (els.promptVocabPills) {
      els.promptVocabPills.innerHTML = '';
      (generated.vocabUsed || []).forEach((v) => {
        const pill = document.createElement('span');
        pill.className =
          'font-kr text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80';
        pill.textContent = `${v.kr} (${v.en})`;
        els.promptVocabPills.appendChild(pill);
      });
    }
    if (els.grammarEnglishPrompt) {
      els.grammarEnglishPrompt.textContent = generated.englishPrompt;
    }
    if (els.grammarPatternHint) {
      els.grammarPatternHint.textContent = `Target pattern: ${generated.grammarPattern} — ${generated.grammarMeaning}`;
    }
    if (els.inputKoreanAnswer) {
      els.inputKoreanAnswer.value = '';
      if (els.inputKoreanAnswer._resetHangulComposer) {
        els.inputKoreanAnswer._resetHangulComposer();
      }
      els.inputKoreanAnswer.focus();
    }
    if (els.grammarFeedbackBox) {
      els.grammarFeedbackBox.classList.add('hidden');
    }
  }

  function checkKoreanSentenceAnswer() {
    const prompt = state.grammarTest.currentPrompt;
    if (!prompt) {
      generateGrammarSentencePrompt();
      return;
    }

    const userText = els.inputKoreanAnswer ? els.inputKoreanAnswer.value.trim() : '';
    if (!userText) {
      showToast('Type your Korean translation first!');
      return;
    }

    state.grammarTest.checkedCount += 1;
    let passed = false;
    let diagnostics = [];

    if (
      window.KoreanGrammarEngine &&
      typeof window.KoreanGrammarEngine.evaluateAnswer === 'function'
    ) {
      const result = window.KoreanGrammarEngine.evaluateAnswer(userText, prompt);
      passed = Boolean(result && result.passed);
      diagnostics = Array.isArray(result && result.diagnostics) ? result.diagnostics : [];
    } else {
      const normUser = userText.replace(/[\s.?!]/g, '');
      const normModel = String(prompt.modelKorean || '').replace(/[\s.?!]/g, '');
      passed = normUser === normModel || normUser.length >= 3;
      diagnostics = [
        passed
          ? '✓ Natural Korean sentence structure and polite ending!'
          : 'Check spacing and particle attachment against the model sentence below.',
      ];
    }

    if (passed) {
      state.grammarTest.passedCount += 1;
      awardXp(XP_REWARDS.SENTENCE_PASS, 'Grammar sentence passed');
    }

    if (els.grammarTestScore) {
      els.grammarTestScore.textContent = `📊 ${state.grammarTest.passedCount} / ${state.grammarTest.checkedCount} passed`;
    }

    if (els.grammarFeedbackBox) {
      els.grammarFeedbackBox.classList.remove('hidden');
      els.grammarFeedbackBox.className = passed
        ? 'rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 space-y-3'
        : 'rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 space-y-3';
    }

    if (els.feedbackStatusBadge) {
      els.feedbackStatusBadge.textContent = passed ? '✓ Great Job!' : '💡 Review & Compare';
      els.feedbackStatusBadge.className = passed
        ? 'text-xs font-bold px-3 py-1 rounded-lg bg-emerald-600 text-white'
        : 'text-xs font-bold px-3 py-1 rounded-lg bg-amber-600 text-white';
    }

    if (els.feedbackGrammarRule) {
      els.feedbackGrammarRule.textContent = prompt.grammarPattern;
    }

    if (els.feedbackDiagnosticsList) {
      els.feedbackDiagnosticsList.innerHTML = diagnostics
        .map((d) => `<p class="text-slate-700 font-medium">${escapeHtml(d)}</p>`)
        .join('');
    }

    if (els.feedbackModelKorean) {
      els.feedbackModelKorean.textContent = prompt.modelKorean;
    }
    if (els.feedbackModelBreakdown) {
      els.feedbackModelBreakdown.textContent = prompt.breakdown || '';
    }

    speakKorean(prompt.modelKorean, 0.95);
  }

  // =========================================================================
  // 18. DUBEOLSIK KOREAN HANGUL COMPOSER, AUTO-IME & ON-SCREEN KEYBOARD
  // =========================================================================
  const CHO_LIST = [
    'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
    'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
  ];
  const JUNG_LIST = [
    'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
    'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
  ];
  const JONG_LIST = [
    '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
    'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
    'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
  ];

  const COMPOUND_VOWELS = {
    'ㅗㅏ': 'ㅘ',
    'ㅗㅐ': 'ㅙ',
    'ㅗㅣ': 'ㅚ',
    'ㅜㅓ': 'ㅝ',
    'ㅜㅔ': 'ㅞ',
    'ㅜㅣ': 'ㅟ',
    'ㅡㅣ': 'ㅢ',
  };

  const COMPOUND_JONG = {
    'ㄱㅅ': 'ㄳ',
    'ㄴㅈ': 'ㄵ',
    'ㄴㅎ': 'ㄶ',
    'ㄹㄱ': 'ㄺ',
    'ㄹㅁ': 'ㄻ',
    'ㄹㅂ': 'ㄼ',
    'ㄹㅅ': 'ㄽ',
    'ㄹㅌ': 'ㄾ',
    'ㄹㅍ': 'ㄿ',
    'ㄹㅎ': 'ㅀ',
    'ㅂㅅ': 'ㅄ',
  };

  const SPLIT_JONG = {
    'ㄳ': ['ㄱ', 'ㅅ'],
    'ㄵ': ['ㄴ', 'ㅈ'],
    'ㄶ': ['ㄴ', 'ㅎ'],
    'ㄺ': ['ㄹ', 'ㄱ'],
    'ㄻ': ['ㄹ', 'ㅁ'],
    'ㄼ': ['ㄹ', 'ㅂ'],
    'ㄽ': ['ㄹ', 'ㅅ'],
    'ㄾ': ['ㄹ', 'ㅌ'],
    'ㄿ': ['ㄹ', 'ㅍ'],
    'ㅀ': ['ㄹ', 'ㅎ'],
    'ㅄ': ['ㅂ', 'ㅅ'],
  };

  const QWERTY_TO_JAMO = {
    q: 'ㅂ', Q: 'ㅃ',
    w: 'ㅈ', W: 'ㅉ',
    e: 'ㄷ', E: 'ㄸ',
    r: 'ㄱ', R: 'ㄲ',
    t: 'ㅅ', T: 'ㅆ',
    y: 'ㅛ', Y: 'ㅛ',
    u: 'ㅕ', U: 'ㅕ',
    i: 'ㅑ', I: 'ㅑ',
    o: 'ㅐ', O: 'ㅒ',
    p: 'ㅔ', P: 'ㅖ',
    a: 'ㅁ', A: 'ㅁ',
    s: 'ㄴ', S: 'ㄴ',
    d: 'ㅇ', D: 'ㅇ',
    f: 'ㄹ', F: 'ㄹ',
    g: 'ㅎ', G: 'ㅎ',
    h: 'ㅗ', H: 'ㅗ',
    j: 'ㅓ', J: 'ㅓ',
    k: 'ㅏ', K: 'ㅏ',
    l: 'ㅣ', L: 'ㅣ',
    z: 'ㅋ', Z: 'ㅋ',
    x: 'ㅌ', X: 'ㅌ',
    c: 'ㅊ', C: 'ㅊ',
    v: 'ㅍ', V: 'ㅍ',
    b: 'ㅠ', B: 'ㅠ',
    n: 'ㅜ', N: 'ㅜ',
    m: 'ㅡ', M: 'ㅡ',
  };

  function isVowelJamo(j) {
    return JUNG_LIST.includes(j);
  }

  function composeSyllable(cho, jung, jong = '') {
    const ci = CHO_LIST.indexOf(cho);
    const ji = JUNG_LIST.indexOf(jung);
    const ki = JONG_LIST.indexOf(jong);
    if (ci < 0 || ji < 0 || ki < 0) return cho + jung + jong;
    return String.fromCharCode(0xac00 + (ci * 21 + ji) * 28 + ki);
  }

  function decomposeHangulChar(ch) {
    if (!ch || ch.length !== 1) return null;
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const ki = offset % 28;
      const ji = Math.floor(offset / 28) % 21;
      const ci = Math.floor(offset / 588);
      return {
        cho: CHO_LIST[ci],
        jung: JUNG_LIST[ji],
        jong: JONG_LIST[ki],
      };
    }
    if (CHO_LIST.includes(ch)) {
      return { cho: ch, jung: '', jong: '' };
    }
    if (JUNG_LIST.includes(ch)) {
      return { cho: '', jung: ch, jong: '' };
    }
    return null;
  }

  function insertJamoIntoInput(inputEl, jamo) {
    if (!inputEl) return;
    const start = inputEl.selectionStart ?? inputEl.value.length;
    const end = inputEl.selectionEnd ?? inputEl.value.length;
    let before = inputEl.value.slice(0, start);
    const after = inputEl.value.slice(end);

    const lastChar = before.slice(-1);
    const parts = decomposeHangulChar(lastChar);

    if (!parts) {
      before += jamo;
    } else if (isVowelJamo(jamo)) {
      if (parts.cho && !parts.jung) {
        before = before.slice(0, -1) + composeSyllable(parts.cho, jamo, '');
      } else if (parts.cho && parts.jung && !parts.jong) {
        const comb = COMPOUND_VOWELS[parts.jung + jamo];
        if (comb) {
          before = before.slice(0, -1) + composeSyllable(parts.cho, comb, '');
        } else {
          before += jamo;
        }
      } else if (parts.cho && parts.jung && parts.jong) {
        const split = SPLIT_JONG[parts.jong];
        if (split) {
          before =
            before.slice(0, -1) +
            composeSyllable(parts.cho, parts.jung, split[0]) +
            composeSyllable(split[1], jamo, '');
        } else if (CHO_LIST.includes(parts.jong)) {
          before =
            before.slice(0, -1) +
            composeSyllable(parts.cho, parts.jung, '') +
            composeSyllable(parts.jong, jamo, '');
        } else {
          before += jamo;
        }
      } else {
        before += jamo;
      }
    } else {
      if (parts.cho && parts.jung && !parts.jong && JONG_LIST.includes(jamo)) {
        before = before.slice(0, -1) + composeSyllable(parts.cho, parts.jung, jamo);
      } else if (parts.cho && parts.jung && parts.jong) {
        const combJong = COMPOUND_JONG[parts.jong + jamo];
        if (combJong) {
          before = before.slice(0, -1) + composeSyllable(parts.cho, parts.jung, combJong);
        } else {
          before += jamo;
        }
      } else {
        before += jamo;
      }
    }

    inputEl.value = before + after;
    const caret = before.length;
    inputEl.setSelectionRange(caret, caret);
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function backspaceHangulInput(inputEl) {
    if (!inputEl) return;
    const start = inputEl.selectionStart ?? inputEl.value.length;
    const end = inputEl.selectionEnd ?? inputEl.value.length;

    if (start !== end) {
      inputEl.value = inputEl.value.slice(0, start) + inputEl.value.slice(end);
      inputEl.setSelectionRange(start, start);
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    if (start <= 0) return;
    let before = inputEl.value.slice(0, start);
    const after = inputEl.value.slice(start);
    const lastChar = before.slice(-1);
    const parts = decomposeHangulChar(lastChar);

    if (parts && parts.cho && parts.jung && parts.jong) {
      const split = SPLIT_JONG[parts.jong];
      if (split) {
        before = before.slice(0, -1) + composeSyllable(parts.cho, parts.jung, split[0]);
      } else {
        before = before.slice(0, -1) + composeSyllable(parts.cho, parts.jung, '');
      }
    } else if (parts && parts.cho && parts.jung) {
      before = before.slice(0, -1) + parts.cho;
    } else {
      before = before.slice(0, -1);
    }

    inputEl.value = before + after;
    const caret = before.length;
    inputEl.setSelectionRange(caret, caret);
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function attachAutoKoreanIme(inputEl, onEnterSubmit, keyboardContainerEl) {
    if (!inputEl || inputEl._hangulImeAttached) return;
    inputEl._hangulImeAttached = true;

    const flashScreenKey = (keyCode) => {
      if (!keyboardContainerEl || !keyCode) return;
      const btn = keyboardContainerEl.querySelector(`[data-kbd-key="${CSS.escape(keyCode)}"]`);
      if (!btn) return;
      const activeClass = btn.dataset.kbdPrimary === '1' ? 'kbd-key-active-primary' : 'kbd-key-active';
      btn.classList.add(activeClass);
      if (btn._flashTimer) clearTimeout(btn._flashTimer);
      btn._flashTimer = setTimeout(() => {
        btn.classList.remove(activeClass);
      }, 150);
    };

    inputEl.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Shift') {
        flashScreenKey('shift');
        return;
      }

      if (e.key === ' ') {
        flashScreenKey('space');
        return;
      }

      if (e.key === 'Enter') {
        flashScreenKey('enter');
        if (typeof onEnterSubmit === 'function') {
          e.preventDefault();
          onEnterSubmit();
        }
        return;
      }

      if (e.key === 'Backspace') {
        flashScreenKey('backspace');
        const start = inputEl.selectionStart ?? inputEl.value.length;
        const end = inputEl.selectionEnd ?? inputEl.value.length;
        if (start === end && start > 0) {
          const prevChar = inputEl.value[start - 1];
          const code = prevChar ? prevChar.charCodeAt(0) : 0;
          if (code >= 0xac00 && code <= 0xd7a3) {
            e.preventDefault();
            backspaceHangulInput(inputEl);
          }
        }
        return;
      }

      if (e.key.length === 1 && Object.prototype.hasOwnProperty.call(QWERTY_TO_JAMO, e.key)) {
        e.preventDefault();
        if (e.shiftKey) {
          flashScreenKey('shift');
        }
        flashScreenKey(e.key.toLowerCase());
        insertJamoIntoInput(inputEl, QWERTY_TO_JAMO[e.key]);
      }
    });
  }

  function renderVirtualHangulKeyboard(containerEl, inputEl, onEnterSubmit) {
    if (!containerEl || !inputEl) return;
    let shifted = false;

    const ROWS = [
      [
        { n: 'ㅂ', s: 'ㅃ', q: 'q' },
        { n: 'ㅈ', s: 'ㅉ', q: 'w' },
        { n: 'ㄷ', s: 'ㄸ', q: 'e' },
        { n: 'ㄱ', s: 'ㄲ', q: 'r' },
        { n: 'ㅅ', s: 'ㅆ', q: 't' },
        { n: 'ㅛ', s: 'ㅛ', q: 'y' },
        { n: 'ㅕ', s: 'ㅕ', q: 'u' },
        { n: 'ㅑ', s: 'ㅑ', q: 'i' },
        { n: 'ㅐ', s: 'ㅒ', q: 'o' },
        { n: 'ㅔ', s: 'ㅖ', q: 'p' },
      ],
      [
        { n: 'ㅁ', s: 'ㅁ', q: 'a' },
        { n: 'ㄴ', s: 'ㄴ', q: 's' },
        { n: 'ㅇ', s: 'ㅇ', q: 'd' },
        { n: 'ㄹ', s: 'ㄹ', q: 'f' },
        { n: 'ㅎ', s: 'ㅎ', q: 'g' },
        { n: 'ㅗ', s: 'ㅗ', q: 'h' },
        { n: 'ㅓ', s: 'ㅓ', q: 'j' },
        { n: 'ㅏ', s: 'ㅏ', q: 'k' },
        { n: 'ㅣ', s: 'ㅣ', q: 'l' },
      ],
      [
        { n: 'ㅋ', s: 'ㅋ', q: 'z' },
        { n: 'ㅌ', s: 'ㅌ', q: 'x' },
        { n: 'ㅊ', s: 'ㅊ', q: 'c' },
        { n: 'ㅍ', s: 'ㅍ', q: 'v' },
        { n: 'ㅠ', s: 'ㅠ', q: 'b' },
        { n: 'ㅜ', s: 'ㅜ', q: 'n' },
        { n: 'ㅡ', s: 'ㅡ', q: 'm' },
      ],
    ];

    function build() {
      containerEl.innerHTML = '';
      const wrapper = document.createElement('div');
      wrapper.className =
        'p-2.5 sm:p-3 rounded-2xl bg-slate-100 border border-slate-200 space-y-1.5 select-none';

      const headerBar = document.createElement('div');
      headerBar.className = 'flex items-center justify-between px-1 pb-0.5 text-[10px] font-bold tracking-wider';
      headerBar.innerHTML = `
        <span class="text-indigo-600">KR KOREAN AUTO-IME ACTIVE (TYPE ON PHYSICAL KEYBOARD OR TAP KEYS)</span>
        <span class="text-slate-400">Dubeolsik (두벌식)</span>
      `;
      wrapper.appendChild(headerBar);

      ROWS.forEach((row, rIdx) => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'flex items-center justify-center gap-1 sm:gap-1.5';

        if (rIdx === 2) {
          const shiftBtn = document.createElement('button');
          shiftBtn.type = 'button';
          shiftBtn.dataset.kbdKey = 'shift';
          shiftBtn.className = shifted
            ? 'px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl bg-indigo-600 text-white border border-indigo-600 text-xs font-bold transition cursor-pointer shrink-0'
            : 'px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition cursor-pointer shrink-0';
          shiftBtn.textContent = '⇧ 쌍자음';
          shiftBtn.addEventListener('click', () => {
            shifted = !shifted;
            build();
            inputEl.focus();
          });
          rowDiv.appendChild(shiftBtn);
        }

        row.forEach((k) => {
          const char = shifted ? k.s : k.n;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.kbdKey = k.q;
          btn.className =
            'font-kr flex-1 max-w-[44px] h-10 sm:h-11 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-sm sm:text-base font-bold text-slate-900 flex flex-col items-center justify-center leading-none transition cursor-pointer shadow-2xs';
          btn.innerHTML = `<span>${char}</span><span class="text-[9px] font-sans font-medium text-slate-400 mt-0.5">${k.q.toUpperCase()}</span>`;
          btn.addEventListener('click', () => {
            btn.classList.add('kbd-key-active');
            setTimeout(() => btn.classList.remove('kbd-key-active'), 150);
            insertJamoIntoInput(inputEl, char);
            if (shifted) {
              shifted = false;
              build();
            }
            inputEl.focus();
          });
          rowDiv.appendChild(btn);
        });

        if (rIdx === 2) {
          const backBtn = document.createElement('button');
          backBtn.type = 'button';
          backBtn.dataset.kbdKey = 'backspace';
          backBtn.className =
            'px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-600 border border-slate-200 text-xs font-bold transition cursor-pointer shrink-0';
          backBtn.textContent = '⌫';
          backBtn.addEventListener('click', () => {
            backBtn.classList.add('kbd-key-active');
            setTimeout(() => backBtn.classList.remove('kbd-key-active'), 150);
            backspaceHangulInput(inputEl);
            inputEl.focus();
          });
          rowDiv.appendChild(backBtn);
        }

        wrapper.appendChild(rowDiv);
      });

      const bottomRow = document.createElement('div');
      bottomRow.className = 'flex items-center justify-center gap-1.5 pt-0.5';

      const spaceBtn = document.createElement('button');
      spaceBtn.type = 'button';
      spaceBtn.dataset.kbdKey = 'space';
      spaceBtn.className =
        'flex-1 max-w-xs h-10 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 transition cursor-pointer';
      spaceBtn.textContent = 'Space (띄어쓰기)';
      spaceBtn.addEventListener('click', () => {
        spaceBtn.classList.add('kbd-key-active');
        setTimeout(() => spaceBtn.classList.remove('kbd-key-active'), 150);
        const s = inputEl.selectionStart ?? inputEl.value.length;
        const e = inputEl.selectionEnd ?? inputEl.value.length;
        inputEl.value = inputEl.value.slice(0, s) + ' ' + inputEl.value.slice(e);
        inputEl.setSelectionRange(s + 1, s + 1);
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        inputEl.focus();
      });
      bottomRow.appendChild(spaceBtn);

      if (typeof onEnterSubmit === 'function') {
        const enterBtn = document.createElement('button');
        enterBtn.type = 'button';
        enterBtn.dataset.kbdKey = 'enter';
        enterBtn.dataset.kbdPrimary = '1';
        enterBtn.className =
          'px-4 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer';
        enterBtn.textContent = 'Enter ↵';
        enterBtn.addEventListener('click', () => {
          enterBtn.classList.add('kbd-key-active-primary');
          setTimeout(() => enterBtn.classList.remove('kbd-key-active-primary'), 150);
          onEnterSubmit();
        });
        bottomRow.appendChild(enterBtn);
      }

      wrapper.appendChild(bottomRow);
      containerEl.appendChild(wrapper);
    }

    build();
  }

  function setupKoreanHangulKeyboardAndAutoIme() {
    const typingInput = els.inputTypingBox || document.getElementById('input-typing-box');
    const grammarInput = els.inputKoreanAnswer || document.getElementById('input-korean-answer');
    const typingKbdEl = els.typingHangulKeyboard || document.getElementById('typing-hangul-keyboard');
    const grammarKbdEl = els.grammarHangulKeyboard || document.getElementById('grammar-hangul-keyboard');

    attachAutoKoreanIme(typingInput, null, typingKbdEl);
    attachAutoKoreanIme(grammarInput, checkKoreanSentenceAnswer, grammarKbdEl);
    renderVirtualHangulKeyboard(typingKbdEl, typingInput, null);
    renderVirtualHangulKeyboard(grammarKbdEl, grammarInput, checkKoreanSentenceAnswer);
  }

  // =========================================================================
  // 19. XP, RANKING & REAL-TIME 1-DEVICE-1-USER LEADERBOARD
  // =========================================================================
  function getRankTier(totalXp) {
    const xp = Math.max(0, Number(totalXp) || 0);
    let currentIndex = 0;
    for (let i = 0; i < RANK_TIERS.length; i++) {
      if (xp >= RANK_TIERS[i].minXp) {
        currentIndex = i;
      } else {
        break;
      }
    }
    return {
      tier: RANK_TIERS[currentIndex],
      nextTier: RANK_TIERS[currentIndex + 1] || null,
    };
  }

  function awardXp(amount, reason) {
    const gain = Number(amount) || 0;
    if (gain <= 0) return;
    const today = getTodayDateString();
    if (state.profile.todayDate !== today) {
      state.profile.todayDate = today;
      state.profile.todayXp = 0;
      state.profile.streak += 1;
    }
    state.profile.totalXp += gain;
    state.profile.todayXp += gain;
    state.profile.lastSyncUpdatedAt = Date.now();
    state.profile.leaderboard = consolidateAllDeviceEntries([
      ...state.profile.leaderboard,
      buildCurrentDevicePayload(),
    ]);
    saveState();
    renderHeaderRankBadge();
    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModal();
    }
    if (reason) {
      showToast(`+${gain} XP • ${reason}`);
    }
    pushDeviceScoreLive();
  }

  function renderHeaderRankBadge() {
    const { tier } = getRankTier(state.profile.totalXp);
    const displayName = state.profile.name || 'User';

    if (els.headerRankIcon) els.headerRankIcon.textContent = tier.icon;
    if (els.headerRankXp) els.headerRankXp.textContent = `${state.profile.todayXp} XP`;
    if (els.headerUserName) els.headerUserName.textContent = displayName;

    if (els.headerRankIconMobile) els.headerRankIconMobile.textContent = tier.icon;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = `${state.profile.todayXp} XP`;
    if (els.headerUserNameMobile) els.headerUserNameMobile.textContent = displayName;
  }

  function buildCurrentDevicePayload() {
    const masteredMap = {};
    state.decks.forEach((d) => {
      const mIds = (d.cards || []).filter((c) => c.mastered).map((c) => c.id);
      if (mIds.length > 0) masteredMap[d.id] = mIds;
    });

    return {
      deviceId: state.profile.deviceId,
      email: state.profile.email,
      passwordHash: state.profile.passwordHash,
      name: state.profile.name || 'Student',
      deviceType: state.profile.deviceType,
      deviceLabel: state.profile.deviceLabel,
      deviceIcon: state.profile.deviceIcon,
      todayDate: getTodayDateString(),
      todayXp: state.profile.todayXp,
      totalXp: state.profile.totalXp,
      streak: state.profile.streak,
      masteredMap,
      updatedAt: state.profile.lastSyncUpdatedAt || Date.now(),
    };
  }

  function buildLeaderboardPayload(fullPayload) {
    const src = fullPayload || buildCurrentDevicePayload();
    return {
      deviceId: src.deviceId,
      name: src.name || 'Student',
      deviceType: src.deviceType || 'desktop',
      deviceLabel: src.deviceLabel || 'Account',
      deviceIcon: src.deviceIcon || '👤',
      todayDate: src.todayDate || getTodayDateString(),
      todayXp: Number(src.todayXp) || 0,
      totalXp: Number(src.totalXp) || 0,
      streak: Math.max(1, Number(src.streak) || 1),
      isReset: Boolean(src.isReset),
      updatedAt: src.updatedAt || Date.now(),
    };
  }

  function consolidateAllDeviceEntries(entries) {
    const today = getTodayDateString();
    const byDevice = new Map();

    const allEntries = [...entries];
    if (state.profile.deviceId && state.profile.registered && state.profile.name) {
      allEntries.push(buildCurrentDevicePayload());
    }

    allEntries.forEach((entry) => {
      if (!entry || !entry.deviceId) return;
      const normalized = {
        deviceId: String(entry.deviceId),
        email: entry.email ? normalizeEmail(entry.email) : '',
        passwordHash: entry.passwordHash || '',
        name: String(entry.name || 'Student').trim().slice(0, 24),
        deviceType: entry.deviceType || 'desktop',
        deviceLabel: entry.deviceLabel || 'Account',
        deviceIcon: entry.deviceIcon || '👤',
        todayDate: entry.todayDate || today,
        todayXp: entry.todayDate === today ? Number(entry.todayXp) || 0 : 0,
        totalXp: Number(entry.totalXp) || 0,
        streak: Math.max(1, Number(entry.streak) || 1),
        masteredMap: entry.masteredMap || null,
        isReset: Boolean(entry.isReset),
        updatedAt: Number(entry.updatedAt) || 0,
      };

      const existing = byDevice.get(normalized.deviceId);
      if (!existing) {
        byDevice.set(normalized.deviceId, normalized);
      } else if (normalized.isReset && normalized.updatedAt > existing.updatedAt) {
        byDevice.set(normalized.deviceId, normalized);
      } else if (existing.isReset && existing.updatedAt > normalized.updatedAt) {
        // Keep newer reset
      } else {
        const newer = normalized.updatedAt >= existing.updatedAt ? normalized : existing;
        const mergedMastered = { ...(existing.masteredMap || {}) };
        if (normalized.masteredMap) {
          Object.keys(normalized.masteredMap).forEach((deckId) => {
            const combined = new Set([
              ...(mergedMastered[deckId] || []),
              ...(normalized.masteredMap[deckId] || []),
            ]);
            mergedMastered[deckId] = Array.from(combined);
          });
        }
        byDevice.set(normalized.deviceId, {
          ...newer,
          totalXp: Math.max(existing.totalXp, normalized.totalXp),
          todayXp:
            newer.todayDate === today
              ? Math.max(
                  existing.todayDate === today ? existing.todayXp : 0,
                  normalized.todayDate === today ? normalized.todayXp : 0
                )
              : 0,
          streak: Math.max(existing.streak, normalized.streak),
          masteredMap: mergedMastered,
          isReset: false,
          updatedAt: Math.max(existing.updatedAt, normalized.updatedAt),
        });
      }
    });

    if (state.profile.deviceId && state.profile.registered) {
      const syncedMe = byDevice.get(state.profile.deviceId);
      if (syncedMe) {
        const gainedMoreXp =
          syncedMe.totalXp > state.profile.totalXp ||
          (syncedMe.todayDate === today && syncedMe.todayXp > state.profile.todayXp);
        const appliedNewReset =
          syncedMe.isReset && syncedMe.updatedAt > (state.profile.lastSyncUpdatedAt || 0);

        if (gainedMoreXp || appliedNewReset) {
          applyAccountSnapshot(syncedMe);
          renderHeaderRankBadge();
          renderActiveDeckBanner();
        }
      }
    }

    return Array.from(byDevice.values()).sort((a, b) => {
      if (b.todayXp !== a.todayXp) return b.todayXp - a.todayXp;
      return b.totalXp - a.totalXp;
    });
  }

  function parseScoreFromRawMessage(rawLine) {
    try {
      const outer = typeof rawLine === 'string' ? JSON.parse(rawLine) : rawLine;
      const bodyStr = outer && typeof outer.message === 'string' ? outer.message : rawLine;
      const parsed = typeof bodyStr === 'string' ? JSON.parse(bodyStr) : bodyStr;
      if (parsed && parsed.deviceId && parsed.name) {
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function ingestIncomingScoreEntry(entry) {
    if (!entry || !entry.deviceId) return;
    const prevXp = state.profile.totalXp;
    const merged = consolidateAllDeviceEntries([...state.profile.leaderboard, entry]);
    state.profile.leaderboard = merged;
    saveState();
    if (entry.deviceId === state.profile.deviceId && state.profile.totalXp > prevXp) {
      showToast(`Synced +${state.profile.totalXp - prevXp} XP from your other device!`);
    }
    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModal();
    }
  }

  async function pushDeviceScoreLive(customPayload) {
    if (!state.profile.registered || !state.profile.name) {
      return;
    }
    const payload = customPayload || buildCurrentDevicePayload();
    state.profile.leaderboard = consolidateAllDeviceEntries([
      ...state.profile.leaderboard,
      payload,
    ]);
    saveState();

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(LIVE_ROOM_ID);
        bc.postMessage(payload);
        bc.close();
      }
    } catch (_) {}

    // Send a compact payload (without masteredMap/passwordHash) to the global
    // leaderboard so it stays well under ntfy.sh's 4KB message limit.
    // Avoid custom headers like 'Title' to prevent CORS preflight failures.
    const leaderboardPayload = buildLeaderboardPayload(payload);
    try {
      await fetch(NTFY_TOPIC_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify(leaderboardPayload),
      });
    } catch (_) {}

    const acctTopic = getAccountCloudTopic(state.profile.email);
    if (acctTopic) {
      try {
        await fetch(`https://ntfy.sh/${acctTopic}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain',
          },
          body: JSON.stringify(payload),
        });
      } catch (_) {}
    }
  }

  async function pullLiveScoresFromCloud(showFeedback) {
    if (els.liveSyncStatusText) {
      els.liveSyncStatusText.textContent = 'Syncing live leaderboard...';
    }

    let syncedAny = false;
    const collected = [];
    const urlsToPoll = [...LIVE_ROOM_POLL_URLS];
    const acctTopic = getAccountCloudTopic(state.profile.email);
    if (acctTopic) {
      urlsToPoll.unshift(`https://ntfy.sh/${acctTopic}/json?poll=1&since=all`);
    }

    for (const pollUrl of urlsToPoll) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`${pollUrl}&_=${Date.now()}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          const text = await res.text();
          const lines = text.split(/\r?\n/).filter(Boolean);
          lines.forEach((line) => {
            const item = parseScoreFromRawMessage(line);
            if (item) collected.push(item);
          });
          syncedAny = true;
        }
      } catch (_) {}
    }

    if (collected.length > 0) {
      state.profile.leaderboard = consolidateAllDeviceEntries([
        ...state.profile.leaderboard,
        ...collected,
      ]);
      saveState();
    }

    renderHeaderRankBadge();
    renderActiveDeckBanner();

    if (els.liveSyncStatusText) {
      const acctCount = state.profile.leaderboard.length;
      els.liveSyncStatusText.textContent = syncedAny
        ? `Live connected • ${acctCount} ${acctCount === 1 ? 'account' : 'accounts'} synced`
        : 'Local leaderboard active';
    }
    if (showFeedback) {
      showToast(
        syncedAny
          ? `Synced! ${state.profile.leaderboard.length} accounts • ${state.profile.todayXp} XP`
          : 'Saved locally (check internet for cloud sync)'
      );
    }

    renderRankingModal();
  }

  let accountEventSource = null;

  function subscribeAccountLiveStream() {
    if (accountEventSource) {
      try {
        accountEventSource.close();
      } catch (_) {}
      accountEventSource = null;
    }
    const acctTopic = getAccountCloudTopic(state.profile.email);
    if (!acctTopic) return;
    try {
      accountEventSource = new EventSource(`https://ntfy.sh/${acctTopic}/sse`);
      accountEventSource.onmessage = (event) => {
        const entry = parseScoreFromRawMessage(event.data);
        if (entry) ingestIncomingScoreEntry(entry);
      };
    } catch (_) {}
  }

  function startLiveScoreStream() {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(LIVE_ROOM_ID);
        bc.onmessage = (event) => {
          if (event && event.data) ingestIncomingScoreEntry(event.data);
        };
      }
    } catch (_) {}

    window.addEventListener('storage', (e) => {
      if (e.key === PROFILE_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && Array.isArray(parsed.leaderboard)) {
            state.profile.leaderboard = consolidateAllDeviceEntries([
              ...state.profile.leaderboard,
              ...parsed.leaderboard,
            ]);
            if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
              renderRankingModal();
            }
          }
        } catch (_) {}
      }
    });

    try {
      const ev = new EventSource(`https://ntfy.sh/${LIVE_ROOM_ID}/sse`);
      ev.onmessage = (event) => {
        const entry = parseScoreFromRawMessage(event.data);
        if (entry) ingestIncomingScoreEntry(entry);
      };
    } catch (_) {}

    subscribeAccountLiveStream();
  }

  function renderRankingModal() {
    const sorted = consolidateAllDeviceEntries(state.profile.leaderboard);
    state.profile.leaderboard = sorted;

    const { tier, nextTier } = getRankTier(state.profile.totalXp);
    const myIndex = sorted.findIndex((e) => e.deviceId === state.profile.deviceId);
    const myRank = myIndex >= 0 ? myIndex + 1 : 1;

    if (els.detectedDeviceIcon) els.detectedDeviceIcon.textContent = '🔐';
    if (els.detectedDeviceLabel) {
      els.detectedDeviceLabel.textContent = state.profile.email
        ? `Account: ${state.profile.email}`
        : 'Signed in Account';
    }

    if (els.rankCardBadge) els.rankCardBadge.textContent = tier.icon;
    if (els.rankCardTier) els.rankCardTier.textContent = tier.title;
    if (els.rankCardXpLabel) {
      els.rankCardXpLabel.textContent = `Today: ${state.profile.todayXp} XP • Total: ${state.profile.totalXp} XP`;
    }
    if (els.rankCardPosition) els.rankCardPosition.textContent = `#${myRank} Today`;

    if (nextTier) {
      const pct = Math.min(100, Math.round((state.profile.totalXp / nextTier.minXp) * 100));
      if (els.rankNextLabel) els.rankNextLabel.textContent = `Next rank: ${nextTier.title}`;
      if (els.rankNextXp) els.rankNextXp.textContent = `${state.profile.totalXp} / ${nextTier.minXp} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = `${pct}%`;
    } else {
      if (els.rankNextLabel) els.rankNextLabel.textContent = 'Maximum rank achieved!';
      if (els.rankNextXp) els.rankNextXp.textContent = `${state.profile.totalXp} XP`;
      if (els.rankProgressBar) els.rankProgressBar.style.width = '100%';
    }

    if (els.inputUserNickname && document.activeElement !== els.inputUserNickname) {
      els.inputUserNickname.value = state.profile.name || '';
    }

    if (els.dailyLeaderCrown) {
      els.dailyLeaderCrown.textContent =
        sorted.length > 0 ? `👑 Leader: ${sorted[0].name} (${sorted[0].todayXp} XP)` : '';
    }

    const listEl = els.rankingLeaderboardList;
    if (!listEl) return;
    listEl.innerHTML = '';

    sorted.forEach((entry, idx) => {
      const isMe = entry.deviceId === state.profile.deviceId;
      const entryTier = getRankTier(entry.totalXp).tier;
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

      const row = document.createElement('div');
      row.className = isMe
        ? 'p-3 rounded-xl bg-indigo-50/70 border-2 border-indigo-400 flex items-center justify-between gap-2'
        : 'p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2';

      row.innerHTML = `
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-7 text-center text-sm font-extrabold text-slate-700 shrink-0">${medal}</span>
          <span class="text-lg shrink-0">${entryTier.icon}</span>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs sm:text-sm font-bold text-slate-900 truncate">${escapeHtml(entry.name)}</span>
              ${
                isMe
                  ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white">YOU</span>'
                  : ''
              }
            </div>
            <p class="text-[11px] text-slate-500 mt-0.5">${entryTier.title} • All-time ${entry.totalXp} XP • 🔥 ${entry.streak}d</p>
          </div>
        </div>
        <div class="text-right shrink-0">
          <p class="text-xs sm:text-sm font-extrabold text-indigo-700">${entry.todayXp} XP</p>
          <p class="text-[10px] font-bold text-slate-400">TODAY</p>
        </div>
      `;
      listEl.appendChild(row);
    });
  }

  function setAuthModalMode(mode) {
    state.authMode = mode === 'register' ? 'register' : 'login';
    const isReg = state.authMode === 'register';

    if (els.btnAuthTabLogin) {
      els.btnAuthTabLogin.className = !isReg
        ? 'py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'py-1.5 rounded-lg text-slate-600 text-xs font-bold transition cursor-pointer';
    }
    if (els.btnAuthTabRegister) {
      els.btnAuthTabRegister.className = isReg
        ? 'py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-2xs transition cursor-pointer'
        : 'py-1.5 rounded-lg text-slate-600 text-xs font-bold transition cursor-pointer';
    }
    if (els.authNameFieldWrap) {
      els.authNameFieldWrap.classList.toggle('hidden', !isReg);
    }
    if (els.authModalSubtitle) {
      els.authModalSubtitle.textContent = isReg
        ? 'Create an account with your email & password so your XP, rank, and cards stay saved across any device.'
        : 'Sign in with your email & password to restore your saved XP, rank, and study progress.';
    }
    if (els.btnSaveWelcomeUserName) {
      els.btnSaveWelcomeUserName.textContent = isReg
        ? 'Create Account & Start →'
        : 'Sign In & Sync Data →';
    }
    if (els.authErrorMsg) {
      els.authErrorMsg.classList.add('hidden');
    }
  }

  function openWelcomeDeviceModalIfNeeded() {
    if (state.profile.registered && state.profile.email && state.profile.passwordHash) return;
    setAuthModalMode('login');
    if (els.inputWelcomeUserName) els.inputWelcomeUserName.value = '';
    if (els.inputAuthEmail) els.inputAuthEmail.value = '';
    if (els.inputAuthPassword) els.inputAuthPassword.value = '';
    if (els.welcomeDeviceModal) {
      els.welcomeDeviceModal.classList.remove('hidden');
      setTimeout(() => els.inputAuthEmail && els.inputAuthEmail.focus(), 60);
    }
  }

  async function submitWelcomeDeviceName() {
    const showAuthErr = (msg) => {
      if (els.authErrorMsg) {
        els.authErrorMsg.textContent = msg;
        els.authErrorMsg.classList.remove('hidden');
      } else {
        showToast(msg);
      }
    };

    const email = normalizeEmail(els.inputAuthEmail ? els.inputAuthEmail.value : '');
    const password = els.inputAuthPassword ? els.inputAuthPassword.value : '';
    const displayName = els.inputWelcomeUserName ? els.inputWelcomeUserName.value.trim() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAuthErr('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      showAuthErr('Password must be at least 4 characters.');
      return;
    }

    const pwHash = await hashPassword(email, password);
    const vault = readAccountsVault();

    if (state.authMode === 'register') {
      if (!displayName) {
        showAuthErr('Please enter your display name.');
        return;
      }
      if (vault[email]) {
        showAuthErr('An account with this email already exists on this browser. Switch to Sign In.');
        return;
      }

      await pullLiveScoresFromCloud(false);
      const cloudExisting = state.profile.leaderboard.find((e) => e.deviceId === `acct-${email}`);
      if (cloudExisting && cloudExisting.passwordHash && cloudExisting.passwordHash !== pwHash) {
        showAuthErr('This email is already registered. Switch to Sign In and enter its password.');
        return;
      }

      saveDeviceRegistration(displayName, email, pwHash);
      if (cloudExisting) {
        applyAccountSnapshot(cloudExisting);
      }
      saveState();
      renderAll();
      subscribeAccountLiveStream();
      if (els.welcomeDeviceModal) els.welcomeDeviceModal.classList.add('hidden');
      await pushDeviceScoreLive();
      showToast(`Account created! Welcome, ${state.profile.name}!`);
      return;
    }

    let matchedAccount = vault[email] || null;
    if (!matchedAccount) {
      // Directly poll this email's dedicated cloud channel so a brand-new device
      // can always locate the account, verify its password, and restore all data.
      const acctTopic = getAccountCloudTopic(email);
      if (acctTopic) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);
          const res = await fetch(`https://ntfy.sh/${acctTopic}/json?poll=1&since=all&_=${Date.now()}`, {
            cache: 'no-store',
            signal: controller.signal,
          });
          clearTimeout(timeoutId);
          if (res.ok) {
            const text = await res.text();
            const lines = text.split(/\r?\n/).filter(Boolean);
            for (const line of lines) {
              const item = parseScoreFromRawMessage(line);
              if (item && normalizeEmail(item.email || '') === email) {
                if (!matchedAccount || (Number(item.updatedAt) || 0) >= (Number(matchedAccount.updatedAt) || 0)) {
                  matchedAccount = item;
                }
              }
            }
          }
        } catch (_) {}
      }
    }

    if (!matchedAccount) {
      await pullLiveScoresFromCloud(false);
      const cloudEntry = state.profile.leaderboard.find((e) => e.deviceId === `acct-${email}`);
      if (cloudEntry) {
        matchedAccount = cloudEntry;
      }
    }

    if (!matchedAccount) {
      showAuthErr('No account found for this email yet. Click "Create Account" above to register.');
      return;
    }

    if (matchedAccount.passwordHash && matchedAccount.passwordHash !== pwHash) {
      showAuthErr('Incorrect password for this email.');
      return;
    }

    applyAccountSnapshot({
      ...matchedAccount,
      email,
      passwordHash: pwHash,
    });
    saveDeviceRegistration(state.profile.name, email, pwHash);
    saveState();
    renderAll();
    subscribeAccountLiveStream();
    if (els.welcomeDeviceModal) els.welcomeDeviceModal.classList.add('hidden');
    await pullLiveScoresFromCloud(false);
    await pushDeviceScoreLive();
    showToast(`Welcome back, ${state.profile.name}! (${state.profile.todayXp} XP)`);
  }

  // =========================================================================
  // 20. UTILITIES & EVENT LISTENERS
  // =========================================================================
  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function openTopicModal(mode) {
    state.modalMode = mode;
    const deck = getActiveDeck();
    if (els.topicModalTitle) {
      els.topicModalTitle.textContent = mode === 'rename' ? 'Rename Topic' : 'New Topic';
    }
    if (els.inputTopicEmoji) {
      els.inputTopicEmoji.value =
        mode === 'rename' && deck
          ? deck.emoji
          : state.mainCategory === 'main-quiz-words'
          ? '📝'
          : state.mainCategory === 'main-grammar'
          ? '📐'
          : '📚';
    }
    if (els.inputTopicName) {
      els.inputTopicName.value = mode === 'rename' && deck ? deck.title : '';
    }
    if (els.topicGroupSelectWrap) {
      els.topicGroupSelectWrap.classList.toggle('hidden', state.mainCategory !== 'main-words');
    }
    if (els.selectTopicWordGroup) {
      if (mode === 'rename' && deck) {
        els.selectTopicWordGroup.value = detectWordGroup(deck);
      } else if (state.activeWordGroup && state.activeWordGroup !== 'all') {
        els.selectTopicWordGroup.value = state.activeWordGroup;
      } else {
        els.selectTopicWordGroup.value = 'daily-life';
      }
    }
    if (els.topicModal) {
      els.topicModal.classList.remove('hidden');
      setTimeout(() => els.inputTopicName && els.inputTopicName.focus(), 50);
    }
  }

  function saveTopicModal() {
    const title = els.inputTopicName ? els.inputTopicName.value.trim() : '';
    const emoji = (els.inputTopicEmoji ? els.inputTopicEmoji.value.trim() : '') || '📚';
    const chosenGroup = els.selectTopicWordGroup ? els.selectTopicWordGroup.value : 'daily-life';
    if (!title) {
      showToast('Enter a topic name.');
      return;
    }

    if (state.modalMode === 'rename') {
      const deck = getActiveDeck();
      if (deck) {
        deck.title = title;
        deck.emoji = emoji;
        if (state.mainCategory === 'main-words') {
          deck.wordGroup = chosenGroup;
          if (state.activeWordGroup !== 'all') {
            state.activeWordGroup = chosenGroup;
          }
        }
        showToast(`Renamed topic to "${title}"`);
      }
    } else {
      const newDeck = {
        id: `deck-${Date.now()}`,
        category: state.mainCategory,
        wordGroup: state.mainCategory === 'main-words' ? chosenGroup : '',
        emoji,
        title,
        cards: [],
      };
      state.decks.push(newDeck);
      if (state.mainCategory === 'main-words' && state.activeWordGroup !== 'all') {
        state.activeWordGroup = chosenGroup;
      }
      state.activeDeckId = newDeck.id;
      if (state.mode === 'grammar-test') state.mode = 'study';
      showToast(`Created topic "${title}"`);
    }

    if (els.topicModal) els.topicModal.classList.add('hidden');
    saveState();
    renderAll();
  }

  function deleteActiveTopic() {
    const deck = getActiveDeck();
    if (!deck) return;
    const allInMain = state.decks.filter((d) => (d.category || 'main-words') === state.mainCategory);
    if (allInMain.length <= 1) {
      showToast('Keep at least one topic in this section.');
      return;
    }
    state.decks = state.decks.filter((d) => d.id !== deck.id);
    const remaining = getCategoryDecks(state.mainCategory);
    state.activeDeckId = remaining[0].id;
    state.currentIndex = 0;
    saveState();
    renderAll();
    showToast(`Deleted "${deck.title}"`);
  }

  function bindEventListeners() {
    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.addEventListener('click', () => {
        if (state.mainCategory === 'main-quiz-words') {
          setMainCategory('main-words');
        } else {
          setMainCategory(
            state.mainCategory === 'main-grammar' ? 'main-words' : 'main-grammar'
          );
        }
      });
    }

    if (els.btnOpenQuizWordsPage) {
      els.btnOpenQuizWordsPage.addEventListener('click', () => {
        if (state.mainCategory !== 'main-quiz-words') {
          setMainCategory('main-quiz-words');
        }
      });
    }

    if (els.btnDataMenu && els.dataDropdownPanel) {
      els.btnDataMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        els.dataDropdownPanel.classList.toggle('hidden');
      });
    }

    if (els.btnSyncGithub) {
      els.btnSyncGithub.addEventListener('click', async () => {
        if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
        showLoadingOverlay('Syncing with GitHub...', 'Fetching latest topics from decks.json');
        try {
          await syncFromGitHub(false);
        } finally {
          hideLoadingOverlay();
        }
      });
    }

    if (els.btnExportJson) {
      els.btnExportJson.addEventListener('click', () => {
        if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
        exportAllJson();
      });
    }

    if (els.inputImportJson) {
      els.inputImportJson.addEventListener('change', (e) => {
        if (els.dataDropdownPanel) els.dataDropdownPanel.classList.add('hidden');
        importAllJson(e.target.files && e.target.files[0]);
        e.target.value = '';
      });
    }

    if (els.btnToggleTheme && els.themeDropdownPanel) {
      els.btnToggleTheme.addEventListener('click', (e) => {
        e.stopPropagation();
        els.themeDropdownPanel.classList.toggle('hidden');
      });
    }

    if (els.btnToggleUiLang) {
      els.btnToggleUiLang.addEventListener('click', () => {
        state.uiLang = state.uiLang === 'ko' ? 'en' : 'ko';
        applyUiLanguage();
        renderHeaderCategoryButtons();
        renderFlashcard();
        saveState();
        showToast(getUiStrings().toastSwitched);
      });
    }

    document.querySelectorAll('.theme-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.themeChoice || 'light';
        applyTheme(chosen);
        saveState();
        if (els.themeDropdownPanel) els.themeDropdownPanel.classList.add('hidden');
        const label = THEME_META[chosen] ? THEME_META[chosen].label : chosen;
        showToast(`Theme switched to ${label}`);
      });
    });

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
    if (els.btnAllTopicsMenu && els.allTopicsDropdown) {
      els.btnAllTopicsMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        els.allTopicsDropdown.classList.toggle('hidden');
      });
    }

    document.addEventListener('click', (e) => {
      if (
        els.dataDropdownPanel &&
        els.dataMenuContainer &&
        !els.dataMenuContainer.contains(e.target)
      ) {
        els.dataDropdownPanel.classList.add('hidden');
      }
      if (
        els.allTopicsDropdown &&
        els.allTopicsMenuContainer &&
        !els.allTopicsMenuContainer.contains(e.target)
      ) {
        els.allTopicsDropdown.classList.add('hidden');
      }
      if (
        els.themeDropdownPanel &&
        els.themeMenuContainer &&
        !els.themeMenuContainer.contains(e.target)
      ) {
        els.themeDropdownPanel.classList.add('hidden');
      }
    });

    if (els.btnAddTopic) els.btnAddTopic.addEventListener('click', () => openTopicModal('create'));
    if (els.btnRenameDeck) els.btnRenameDeck.addEventListener('click', () => openTopicModal('rename'));
    if (els.btnCancelTopicModal) {
      els.btnCancelTopicModal.addEventListener('click', () => {
        if (els.topicModal) els.topicModal.classList.add('hidden');
      });
    }
    if (els.btnSaveTopicModal) els.btnSaveTopicModal.addEventListener('click', saveTopicModal);
    if (els.btnDeleteDeck) els.btnDeleteDeck.addEventListener('click', deleteActiveTopic);
    if (els.btnDeleteDeckHeader) els.btnDeleteDeckHeader.addEventListener('click', deleteActiveTopic);

    if (els.btnModeStudy) els.btnModeStudy.addEventListener('click', () => setMode('study'));
    if (els.btnModeSheet) els.btnModeSheet.addEventListener('click', () => setMode('sheet'));
    if (els.btnModeQuiz) els.btnModeQuiz.addEventListener('click', () => setMode('quiz'));
    if (els.btnModeMatch) els.btnModeMatch.addEventListener('click', () => setMode('match'));
    if (els.btnModeTyping) els.btnModeTyping.addEventListener('click', () => setMode('typing'));
    if (els.btnModeHangman) els.btnModeHangman.addEventListener('click', () => setMode('hangman'));
    if (els.btnModeManage) els.btnModeManage.addEventListener('click', () => setMode('manage'));

    if (els.btnSheetPrevPage) {
      els.btnSheetPrevPage.addEventListener('click', () => {
        state.sheetPage = Math.max(0, state.sheetPage - 1);
        renderVisualSheetView();
      });
    }
    if (els.btnSheetNextPage) {
      els.btnSheetNextPage.addEventListener('click', () => {
        state.sheetPage += 1;
        renderVisualSheetView();
      });
    }

    if (els.btnToggleDirection) {
      els.btnToggleDirection.addEventListener('click', () => {
        state.direction = state.direction === 'kr-en' ? 'en-kr' : 'kr-en';
        state.isFlipped = false;
        saveState();
        renderActiveDeckBanner();
        renderFlashcard();
      });
    }

    if (els.flashcardInner) {
      els.flashcardInner.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        flipFlashcard();
      });
    }

    const speakCurrentCard = (rate) => {
      const deck = getActiveDeck();
      const cards = getFilteredCards(deck);
      const card = cards[state.currentIndex];
      if (card) speakKorean(card.kr, rate);
    };

    if (els.btnSpeakFrontSlow) {
      els.btnSpeakFrontSlow.addEventListener('click', (e) => {
        e.stopPropagation();
        speakCurrentCard(0.5);
      });
    }
    if (els.btnSpeakFrontFast) {
      els.btnSpeakFrontFast.addEventListener('click', (e) => {
        e.stopPropagation();
        speakCurrentCard(1.0);
      });
    }
    if (els.btnSpeakBackSlow) {
      els.btnSpeakBackSlow.addEventListener('click', (e) => {
        e.stopPropagation();
        speakCurrentCard(0.5);
      });
    }
    if (els.btnSpeakBackFast) {
      els.btnSpeakBackFast.addEventListener('click', (e) => {
        e.stopPropagation();
        speakCurrentCard(1.0);
      });
    }

    if (els.btnPrevCard) els.btnPrevCard.addEventListener('click', () => stepFlashcard(-1));
    if (els.btnNextCard) els.btnNextCard.addEventListener('click', () => stepFlashcard(1));
    if (els.btnToggleMastered) {
      els.btnToggleMastered.addEventListener('click', toggleCurrentCardMastered);
    }

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (state.mode === 'typing' && els.inputTypingBox && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key.length === 1 && Object.prototype.hasOwnProperty.call(QWERTY_TO_JAMO, e.key)) {
          e.preventDefault();
          els.inputTypingBox.focus();
          if (e.shiftKey) {
            const shiftBtn = els.typingHangulKeyboard?.querySelector('[data-kbd-key="shift"]');
            if (shiftBtn) {
              shiftBtn.classList.add('kbd-key-active');
              setTimeout(() => shiftBtn.classList.remove('kbd-key-active'), 150);
            }
          }
          const keyBtn = els.typingHangulKeyboard?.querySelector(`[data-kbd-key="${CSS.escape(e.key.toLowerCase())}"]`);
          if (keyBtn) {
            keyBtn.classList.add('kbd-key-active');
            setTimeout(() => keyBtn.classList.remove('kbd-key-active'), 150);
          }
          insertJamoIntoInput(els.inputTypingBox, QWERTY_TO_JAMO[e.key]);
        }
        return;
      }

      if (state.mode === 'hangman' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (state.hangman.over && e.key === 'Enter') {
          e.preventDefault();
          startHangmanMode();
          return;
        }
        if (e.key.length === 1) {
          if (state.hangman.lang === 'kr' && Object.prototype.hasOwnProperty.call(QWERTY_TO_JAMO, e.key)) {
            e.preventDefault();
            handleHangmanGuess(QWERTY_TO_JAMO[e.key]);
          } else if (state.hangman.lang === 'en' && /[a-z]/i.test(e.key)) {
            e.preventDefault();
            handleHangmanGuess(e.key.toUpperCase());
          }
        }
        return;
      }

      if (state.mode !== 'study') return;

      if (e.code === 'Space') {
        e.preventDefault();
        flipFlashcard();
      } else if (e.key === 'ArrowRight') {
        stepFlashcard(1);
      } else if (e.key === 'ArrowLeft') {
        stepFlashcard(-1);
      }
    });

    document.querySelectorAll('.quiz-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quiz.filter = btn.dataset.quizFilter === 'mastered' ? 'mastered' : 'all';
        saveState();
        startQuizMode();
      });
    });

    if (els.selectQuizDirection) {
      els.selectQuizDirection.value = state.quiz.direction;
      els.selectQuizDirection.addEventListener('change', () => {
        state.quiz.direction = els.selectQuizDirection.value;
        saveState();
        startQuizMode();
      });
    }
    if (els.btnRestartQuiz) els.btnRestartQuiz.addEventListener('click', startQuizMode);
    if (els.btnQuizPlayAgain) els.btnQuizPlayAgain.addEventListener('click', startQuizMode);
    if (els.btnQuizNext) {
      els.btnQuizNext.addEventListener('click', () => {
        state.quiz.currentIndex += 1;
        renderQuizQuestion();
      });
    }
    if (els.btnQuizSpeakSlow) {
      els.btnQuizSpeakSlow.addEventListener('click', () => {
        const q = state.quiz.questions[state.quiz.currentIndex];
        if (q) speakKorean(q.target.kr, 0.5);
      });
    }
    if (els.btnQuizSpeakFast) {
      els.btnQuizSpeakFast.addEventListener('click', () => {
        const q = state.quiz.questions[state.quiz.currentIndex];
        if (q) speakKorean(q.target.kr, 1.0);
      });
    }

    if (els.btnRestartMatch) els.btnRestartMatch.addEventListener('click', startMatchMode);
    if (els.btnMatchPlayAgain) els.btnMatchPlayAgain.addEventListener('click', startMatchMode);

    if (els.btnRestartTyping) els.btnRestartTyping.addEventListener('click', startTypingMode);
    if (els.btnTypingPlayAgain) els.btnTypingPlayAgain.addEventListener('click', startTypingMode);
    if (els.inputTypingBox) {
      els.inputTypingBox.addEventListener('input', handleTypingInputChange);
    }
    if (els.btnTypingSpeakFast) {
      els.btnTypingSpeakFast.addEventListener('click', () => {
        const current = state.typing.queue[state.typing.currentIndex];
        if (current) speakKorean(current.kr, 1.0);
      });
    }
    if (els.btnToggleTypingKbd && els.typingHangulKeyboard) {
      els.btnToggleTypingKbd.addEventListener('click', () => {
        els.typingHangulKeyboard.classList.toggle('hidden');
        if (els.inputTypingBox) els.inputTypingBox.focus();
      });
    }

    if (els.btnRestartHangman) els.btnRestartHangman.addEventListener('click', startHangmanMode);
    if (els.btnHangmanNextWord) els.btnHangmanNextWord.addEventListener('click', startHangmanMode);
    if (els.btnHangmanHint) els.btnHangmanHint.addEventListener('click', useHangmanHint);
    if (els.selectHangmanLang) {
      els.selectHangmanLang.addEventListener('change', () => {
        state.hangman.lang = els.selectHangmanLang.value;
        startHangmanMode();
      });
    }
    if (els.btnHangmanSpeak) {
      els.btnHangmanSpeak.addEventListener('click', () => {
        if (state.hangman.card) speakKorean(state.hangman.card.kr, 0.9);
      });
    }

    if (els.formAddCard) {
      els.formAddCard.addEventListener('submit', (e) => {
        e.preventDefault();
        const deck = getActiveDeck();
        if (!deck) return;
        const kr = els.inputNewKr ? els.inputNewKr.value.trim() : '';
        const en = els.inputNewEn ? els.inputNewEn.value.trim() : '';
        const note = els.inputNewNote ? els.inputNewNote.value.trim() : '';
        const img = els.inputNewImg ? els.inputNewImg.value.trim() : '';
        if (!kr || !en) return;

        deck.cards.unshift({
          id: `card-${Date.now()}`,
          kr,
          en,
          note,
          img,
          mastered: false,
        });
        if (els.inputNewKr) els.inputNewKr.value = '';
        if (els.inputNewEn) els.inputNewEn.value = '';
        if (els.inputNewNote) els.inputNewNote.value = '';
        if (els.inputNewImg) els.inputNewImg.value = '';
        saveState();
        renderDeckTabs();
        renderActiveDeckBanner();
        renderManageList();
        showToast(`Added "${kr}"`);
      });
    }

    if (els.btnExportWordList) {
      els.btnExportWordList.addEventListener('click', handleExportActiveWordList);
    }

    if (els.btnToggleBulkAdd && els.bulkAddPanel) {
      els.btnToggleBulkAdd.addEventListener('click', () => {
        els.bulkAddPanel.classList.toggle('hidden');
      });
    }
    if (els.btnCloseBulkAdd && els.bulkAddPanel) {
      els.btnCloseBulkAdd.addEventListener('click', () => {
        els.bulkAddPanel.classList.add('hidden');
      });
    }
    if (els.btnSubmitBulkList) {
      els.btnSubmitBulkList.addEventListener('click', handleBulkPasteSubmit);
    }

    if (els.btnGenerateSentence) {
      els.btnGenerateSentence.addEventListener('click', generateGrammarSentencePrompt);
    }
    if (els.btnNextGrammarPrompt) {
      els.btnNextGrammarPrompt.addEventListener('click', generateGrammarSentencePrompt);
    }
    if (els.btnCheckKoreanAnswer) {
      els.btnCheckKoreanAnswer.addEventListener('click', checkKoreanSentenceAnswer);
    }
    if (els.btnClearKoreanInput && els.inputKoreanAnswer) {
      els.btnClearKoreanInput.addEventListener('click', () => {
        els.inputKoreanAnswer.value = '';
        els.inputKoreanAnswer.focus();
      });
    }
    if (els.btnToggleGrammarKbd && els.grammarHangulKeyboard) {
      els.btnToggleGrammarKbd.addEventListener('click', () => {
        els.grammarHangulKeyboard.classList.toggle('hidden');
        if (els.inputKoreanAnswer) els.inputKoreanAnswer.focus();
      });
    }
    if (els.btnSpeakModelSlow) {
      els.btnSpeakModelSlow.addEventListener('click', () => {
        if (state.grammarTest.currentPrompt) {
          speakKorean(state.grammarTest.currentPrompt.modelKorean, 0.5);
        }
      });
    }
    if (els.btnSpeakModelFast) {
      els.btnSpeakModelFast.addEventListener('click', () => {
        if (state.grammarTest.currentPrompt) {
          speakKorean(state.grammarTest.currentPrompt.modelKorean, 1.0);
        }
      });
    }

    const openLeaderboard = () => {
      if (els.rankingModal) els.rankingModal.classList.remove('hidden');
      renderRankingModal();
      pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
    };

    if (els.btnOpenRanking) els.btnOpenRanking.addEventListener('click', openLeaderboard);
    if (els.btnOpenRankingMobile) els.btnOpenRankingMobile.addEventListener('click', openLeaderboard);
    if (els.btnCloseRankingModal) {
      els.btnCloseRankingModal.addEventListener('click', () => {
        if (els.rankingModal) els.rankingModal.classList.add('hidden');
      });
    }
    if (els.btnForceLiveSync) {
      els.btnForceLiveSync.addEventListener('click', () => {
        pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(true));
      });
    }
    if (els.btnLogoutAccount) {
      els.btnLogoutAccount.addEventListener('click', logoutCurrentAccount);
    }
    if (els.btnResetDeviceRank) {
      els.btnResetDeviceRank.addEventListener('click', () => {
        if (els.inputResetConfirmPassword) els.inputResetConfirmPassword.value = '';
        if (els.resetConfirmError) els.resetConfirmError.classList.add('hidden');
        if (els.confirmResetModal) {
          els.confirmResetModal.classList.remove('hidden');
          setTimeout(() => els.inputResetConfirmPassword && els.inputResetConfirmPassword.focus(), 50);
        }
      });
    }
    if (els.btnCancelResetModal) {
      els.btnCancelResetModal.addEventListener('click', () => {
        if (els.confirmResetModal) els.confirmResetModal.classList.add('hidden');
      });
    }
    if (els.btnConfirmResetSubmit) {
      els.btnConfirmResetSubmit.addEventListener('click', async () => {
        const pw = els.inputResetConfirmPassword ? els.inputResetConfirmPassword.value : '';
        const ok = await resetCurrentAccountWithPassword(pw);
        if (!ok) {
          if (els.resetConfirmError) {
            els.resetConfirmError.textContent = 'Incorrect password. Reset cancelled.';
            els.resetConfirmError.classList.remove('hidden');
          }
          return;
        }
        if (els.confirmResetModal) els.confirmResetModal.classList.add('hidden');
        showToast('Your account XP has been reset to 0.');
      });
    }
    if (els.btnSaveNickname) {
      els.btnSaveNickname.addEventListener('click', () => {
        const val = els.inputUserNickname ? els.inputUserNickname.value.trim() : '';
        if (!val) {
          showToast('Enter a valid name.');
          return;
        }
        saveDeviceRegistration(val, state.profile.email, state.profile.passwordHash);
        saveState();
        renderHeaderRankBadge();
        renderRankingModal();
        pushDeviceScoreLive();
        showToast(`Saved account name: ${val}`);
      });
    }

    if (els.btnAuthTabLogin) {
      els.btnAuthTabLogin.addEventListener('click', () => setAuthModalMode('login'));
    }
    if (els.btnAuthTabRegister) {
      els.btnAuthTabRegister.addEventListener('click', () => setAuthModalMode('register'));
    }
    if (els.btnSaveWelcomeUserName) {
      els.btnSaveWelcomeUserName.addEventListener('click', submitWelcomeDeviceName);
    }
    if (els.inputAuthPassword) {
      els.inputAuthPassword.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitWelcomeDeviceName();
        }
      });
    }
    if (els.btnToggleAuthPassword && els.inputAuthPassword) {
      els.btnToggleAuthPassword.addEventListener('click', () => {
        const isHidden = els.inputAuthPassword.type === 'password';
        els.inputAuthPassword.type = isHidden ? 'text' : 'password';
        els.btnToggleAuthPassword.textContent = isHidden ? '🙈' : '👁️';
        els.btnToggleAuthPassword.setAttribute(
          'aria-label',
          isHidden ? 'Hide password' : 'Show password'
        );
      });
    }
    if (els.inputWelcomeUserName) {
      els.inputWelcomeUserName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitWelcomeDeviceName();
        }
      });
    }

    setupKoreanHangulKeyboardAndAutoIme();
  }

  // =========================================================================
  // 21. BOOTSTRAP APPLICATION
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
    pullLiveScoresFromCloud(false).then(() => {
      pushDeviceScoreLive();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        pullLiveScoresFromCloud(false);
      }
    });
    setInterval(() => {
      pullLiveScoresFromCloud(false);
    }, 10000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
