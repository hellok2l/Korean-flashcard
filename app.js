(function () {
  'use strict';

  const STORAGE_KEY = 'hangul_studio_state_v30';
  const LEGACY_STORAGE_KEYS = [
    'hangul_studio_state_v29',
    'hangul_studio_state_v28',
    'hangul_studio_state_v27',
    'hangul_studio_state_v26',
    'hangul_studio_state_v25',
    'hangul_studio_state_v24',
    'hangul_studio_state_v20',
    'hangul_studio_state_v1'
  ];
  const GITHUB_RAW_URLS = [
    'https://raw.githubusercontent.com/hellok2l/Korean-Flashcard/main/deck.json',
    'https://raw.githubusercontent.com/hellok2l/Korean-Flashcard/main/decks.json'
  ];
  const LIVE_LEADERBOARD_ROOM = 'hellok2l-korean-flashcard-live-v4';
  const NTFY_TOPIC_URL = `https://ntfy.sh/${LIVE_LEADERBOARD_ROOM}`;
  const NTFY_POLL_URL = `https://ntfy.sh/${LIVE_LEADERBOARD_ROOM}/json?poll=1&since=all`;
  const NTFY_STREAM_URL = `https://ntfy.sh/${LIVE_LEADERBOARD_ROOM}/sse?since=10m`;
  const SHARED_STORE_API = 'https://jsonblob.com/api/jsonBlob';
  const SHARED_STORE_STORAGE_KEY = 'hangul_studio_shared_blob_id_v4';
  const SHARED_STORE_SEED_ID = '019a5d7c-8e4b-7f2a-9c1d-3e5f7a9b1c4e';
  const DEVICE_REGISTRATION_KEY = 'hangul_studio_registered_device_v4';
  const LIVE_BROADCAST_CHANNEL = 'hangul_studio_live_scores_v4';
  const DEFAULT_WORD_DECKS = [
    {
      id: 'deck-weather',
      category: 'main-words',
      emoji: '🌤️',
      title: 'Weather (날씨)',
      cards: [
        { id: 'w-1', kr: '날씨', en: 'Weather', note: 'nalssi' },
        { id: 'w-2', kr: '봄', en: 'Spring', note: 'bom' },
        { id: 'w-3', kr: '여름', en: 'Summer', note: 'yeoreum' },
        { id: 'w-4', kr: '가을', en: 'Autumn / Fall', note: 'gaeul' },
        { id: 'w-5', kr: '겨울', en: 'Winter', note: 'gyeoul' },
        { id: 'w-6', kr: '맑다', en: 'To be clear / sunny', note: 'makda' },
        { id: 'w-7', kr: '흐리다', en: 'To be cloudy', note: 'heurida' },
        { id: 'w-8', kr: '덥다', en: 'To be hot (weather)', note: 'deopda' },
        { id: 'w-9', kr: '춥다', en: 'To be cold (weather)', note: 'chupda' },
        { id: 'w-10', kr: '따뜻하다', en: 'To be warm', note: 'ttatteuthada' },
        { id: 'w-11', kr: '시원하다', en: 'To be cool / refreshing', note: 'siwonhada' },
        { id: 'w-12', kr: '비가 와요', en: 'It is raining', note: 'biga wayo' },
        { id: 'w-13', kr: '눈이 와요', en: 'It is snowing', note: 'nuni wayo' },
        { id: 'w-14', kr: '바람이 불어요', en: 'The wind is blowing', note: 'barami bureoyo' },
        { id: 'w-15', kr: '기온이 올라가요', en: 'The temperature goes up', note: 'gioni ollagayo' },
        { id: 'w-16', kr: '기온이 내려가요', en: 'The temperature goes down', note: 'gioni naeryeogayo' }
      ]
    },
    {
      id: 'deck-taste',
      category: 'main-words',
      emoji: '😜',
      title: 'Taste',
      cards: [
        { id: 't-1', kr: '맛있다', en: 'To be delicious / tasty', note: 'masitda' },
        { id: 't-2', kr: '맛없다', en: 'To taste bad / not delicious', note: 'madeopda' },
        { id: 't-3', kr: '달다', en: 'To be sweet', note: 'dalda' },
        { id: 't-4', kr: '맵다', en: 'To be spicy', note: 'maepda' },
        { id: 't-5', kr: '짜다', en: 'To be salty', note: 'jjada' },
        { id: 't-6', kr: '시다', en: 'To be sour', note: 'sida' },
        { id: 't-7', kr: '쓰다', en: 'To be bitter', note: 'sseuda' },
        { id: 't-8', kr: '싱겁다', en: 'To be bland / not salty enough', note: 'singgeopda' },
        { id: 't-9', kr: '고소하다', en: 'To be nutty / savory', note: 'gosohada' },
        { id: 't-10', kr: '느끼하다', en: 'To be greasy / rich', note: 'neukkihada' }
      ]
    },
    {
      id: 'deck-color',
      category: 'main-words',
      emoji: '❤️',
      title: 'Color',
      cards: [
        { id: 'c-1', kr: '색 / 색깔', en: 'Color', note: 'saek / saekkkal' },
        { id: 'c-2', kr: '빨간색', en: 'Red', note: 'ppalgansaek' },
        { id: 'c-3', kr: '파란색', en: 'Blue', note: 'paransaek' },
        { id: 'c-4', kr: '노란색', en: 'Yellow', note: 'noransaek' },
        { id: 'c-5', kr: '초록색', en: 'Green', note: 'choroksaek' },
        { id: 'c-6', kr: '검은색 / 까만색', en: 'Black', note: 'geomeunsaek' },
        { id: 'c-7', kr: '하얀색 / 흰색', en: 'White', note: 'hayansaek' },
        { id: 'c-8', kr: '주황색', en: 'Orange', note: 'juhwangsaek' },
        { id: 'c-9', kr: '보라색', en: 'Purple', note: 'borasaek' },
        { id: 'c-10', kr: '분홍색', en: 'Pink', note: 'bunhongsaek' },
        { id: 'c-11', kr: '갈색', en: 'Brown', note: 'galsaek' },
        { id: 'c-12', kr: '회색', en: 'Gray', note: 'hoesaek' }
      ]
    },
    {
      id: 'deck-place',
      category: 'main-words',
      emoji: '📍',
      title: 'Place',
      cards: [
        { id: 'p-1', kr: '도서관', en: 'Library', note: 'doseogwan' },
        { id: 'p-2', kr: '카페', en: 'Cafe', note: 'kape' },
        { id: 'p-3', kr: '공원', en: 'Park', note: 'gongwon' },
        { id: 'p-4', kr: '학교', en: 'School', note: 'hakgyo' },
        { id: 'p-5', kr: '집', en: 'Home / House', note: 'jip' },
        { id: 'p-6', kr: '식당', en: 'Restaurant', note: 'sikdang' },
        { id: 'p-7', kr: '병원', en: 'Hospital', note: 'byeongwon' },
        { id: 'p-8', kr: '약국', en: 'Pharmacy', note: 'yakguk' },
        { id: 'p-9', kr: '은행', en: 'Bank', note: 'eunhaeng' },
        { id: 'p-10', kr: '공항', en: 'Airport', note: 'gonghang' },
        { id: 'p-11', kr: '역', en: 'Station (Subway / Train)', note: 'yeok' },
        { id: 'p-12', kr: '서점', en: 'Bookstore', note: 'seojeom' }
      ]
    },
    {
      id: 'deck-time',
      category: 'main-words',
      emoji: '⌚',
      title: 'Time',
      cards: [
        { id: 'tm-1', kr: '오늘', en: 'Today', note: 'oneul' },
        { id: 'tm-2', kr: '내일', en: 'Tomorrow', note: 'naeil' },
        { id: 'tm-3', kr: '어제', en: 'Yesterday', note: 'eoje' },
        { id: 'tm-4', kr: '지금', en: 'Now', note: 'jigeum' },
        { id: 'tm-5', kr: '아침', en: 'Morning', note: 'achim' },
        { id: 'tm-6', kr: '점심', en: 'Lunch / Noon', note: 'jeomsim' },
        { id: 'tm-7', kr: '저녁', en: 'Evening / Dinner', note: 'jeonyeok' },
        { id: 'tm-8', kr: '밤', en: 'Night', note: 'bam' },
        { id: 'tm-9', kr: '주말', en: 'Weekend', note: 'jumal' },
        { id: 'tm-10', kr: '매일', en: 'Every day', note: 'maeil' }
      ]
    }
  ];

  const DEFAULT_GRAMMAR_DECKS = [
    {
      id: 'gram-particles',
      category: 'main-grammar',
      emoji: '📐',
      title: 'Particles (조사)',
      cards: [
        { id: 'g-1', kr: '은 / 는', en: 'Topic marker (as for...)', note: '저는 학생이에요.' },
        { id: 'g-2', kr: '이 / 가', en: 'Subject marker', note: '날씨가 좋아요.' },
        { id: 'g-3', kr: '을 / 를', en: 'Object marker', note: '커피를 마셔요.' },
        { id: 'g-4', kr: '에', en: 'Destination / Time marker (to / at / in)', note: '도서관에 가요.' },
        { id: 'g-5', kr: '에서', en: 'Action location marker (at / in)', note: '카페에서 공부해요.' }
      ]
    },
    {
      id: 'gram-tenses',
      category: 'main-grammar',
      emoji: '⏳',
      title: 'Tenses (시제)',
      cards: [
        { id: 'g-6', kr: '-아/어요', en: 'Polite present tense', note: '오늘 날씨가 맑아요.' },
        { id: 'g-7', kr: '-았/었어요', en: 'Polite past tense', note: '어제 비가 왔어요.' },
        { id: 'g-8', kr: '-(으)ㄹ 거예요', en: 'Polite future tense (will)', note: '내일 공원에 갈 거예요.' }
      ]
    }
  ];

  const RANK_TIERS = [
    { minXp: 0, icon: '🌱', title: 'Lv.1 입문자 (Beginner)', nextTitle: '초급자 (Elementary)', nextXp: 100 },
    { minXp: 100, icon: '📘', title: 'Lv.2 초급자 (Elementary)', nextTitle: '중급자 (Intermediate)', nextXp: 300 },
    { minXp: 300, icon: '⚡', title: 'Lv.3 중급자 (Intermediate)', nextTitle: '고급자 (Advanced)', nextXp: 700 },
    { minXp: 700, icon: '🔥', title: 'Lv.4 고급자 (Advanced)', nextTitle: '마스터 (Master)', nextXp: 1500 },
    { minXp: 1500, icon: '👑', title: 'Lv.5 마스터 (Master)', nextTitle: 'Top Rank Reached', nextXp: 3000 }
  ];

  const KEYBOARD_ROWS_NORMAL = [
    [
      { code: 'KeyQ', en: 'Q', kr: 'ㅂ' },
      { code: 'KeyW', en: 'W', kr: 'ㅈ' },
      { code: 'KeyE', en: 'E', kr: 'ㄷ' },
      { code: 'KeyR', en: 'R', kr: 'ㄱ' },
      { code: 'KeyT', en: 'T', kr: 'ㅅ' },
      { code: 'KeyY', en: 'Y', kr: 'ㅛ' },
      { code: 'KeyU', en: 'U', kr: 'ㅕ' },
      { code: 'KeyI', en: 'I', kr: 'ㅑ' },
      { code: 'KeyO', en: 'O', kr: 'ㅐ' },
      { code: 'KeyP', en: 'P', kr: 'ㅔ' }
    ],
    [
      { code: 'KeyA', en: 'A', kr: 'ㅁ' },
      { code: 'KeyS', en: 'S', kr: 'ㄴ' },
      { code: 'KeyD', en: 'D', kr: 'ㅇ' },
      { code: 'KeyF', en: 'F', kr: 'ㄹ' },
      { code: 'KeyG', en: 'G', kr: 'ㅎ' },
      { code: 'KeyH', en: 'H', kr: 'ㅗ' },
      { code: 'KeyJ', en: 'J', kr: 'ㅓ' },
      { code: 'KeyK', en: 'K', kr: 'ㅏ' },
      { code: 'KeyL', en: 'L', kr: 'ㅣ' }
    ],
    [
      { code: 'ShiftLeft', en: 'Shift', kr: '⇧ Shift', isAction: 'shift', wide: true },
      { code: 'KeyZ', en: 'Z', kr: 'ㅋ' },
      { code: 'KeyX', en: 'X', kr: 'ㅌ' },
      { code: 'KeyC', en: 'C', kr: 'ㅊ' },
      { code: 'KeyV', en: 'V', kr: 'ㅍ' },
      { code: 'KeyB', en: 'B', kr: 'ㅠ' },
      { code: 'KeyN', en: 'N', kr: 'ㅜ' },
      { code: 'KeyM', en: 'M', kr: 'ㅡ' },
      { code: 'Backspace', en: 'Back', kr: '⌫', isAction: 'backspace', wide: true }
    ]
  ];

  const KEYBOARD_ROWS_SHIFT = [
    [
      { code: 'KeyQ', en: 'Q', kr: 'ㅃ' },
      { code: 'KeyW', en: 'W', kr: 'ㅉ' },
      { code: 'KeyE', en: 'E', kr: 'ㄸ' },
      { code: 'KeyR', en: 'R', kr: 'ㄲ' },
      { code: 'KeyT', en: 'T', kr: 'ㅆ' },
      { code: 'KeyY', en: 'Y', kr: 'ㅛ' },
      { code: 'KeyU', en: 'U', kr: 'ㅕ' },
      { code: 'KeyI', en: 'I', kr: 'ㅑ' },
      { code: 'KeyO', en: 'O', kr: 'ㅒ' },
      { code: 'KeyP', en: 'P', kr: 'ㅖ' }
    ],
    [
      { code: 'KeyA', en: 'A', kr: 'ㅁ' },
      { code: 'KeyS', en: 'S', kr: 'ㄴ' },
      { code: 'KeyD', en: 'D', kr: 'ㅇ' },
      { code: 'KeyF', en: 'F', kr: 'ㄹ' },
      { code: 'KeyG', en: 'G', kr: 'ㅎ' },
      { code: 'KeyH', en: 'H', kr: 'ㅗ' },
      { code: 'KeyJ', en: 'J', kr: 'ㅓ' },
      { code: 'KeyK', en: 'K', kr: 'ㅏ' },
      { code: 'KeyL', en: 'L', kr: 'ㅣ' }
    ],
    [
      { code: 'ShiftLeft', en: 'Shift', kr: '⇧ Shift', isAction: 'shift', wide: true },
      { code: 'KeyZ', en: 'Z', kr: 'ㅋ' },
      { code: 'KeyX', en: 'X', kr: 'ㅌ' },
      { code: 'KeyC', en: 'C', kr: 'ㅊ' },
      { code: 'KeyV', en: 'V', kr: 'ㅍ' },
      { code: 'KeyB', en: 'B', kr: 'ㅠ' },
      { code: 'KeyN', en: 'N', kr: 'ㅜ' },
      { code: 'KeyM', en: 'M', kr: 'ㅡ' },
      { code: 'Backspace', en: 'Back', kr: '⌫', isAction: 'backspace', wide: true }
    ]
  ];

  const CHO_LIST = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const JUNG_LIST = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
  const JONG_LIST = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

  const VOWEL_COMBINE = {
    'ㅗ+ㅏ': 'ㅘ',
    'ㅗ+ㅐ': 'ㅙ',
    'ㅗ+ㅣ': 'ㅚ',
    'ㅜ+ㅓ': 'ㅝ',
    'ㅜ+ㅔ': 'ㅞ',
    'ㅜ+ㅣ': 'ㅟ',
    'ㅡ+ㅣ': 'ㅢ'
  };

  const VOWEL_SPLIT = {
    'ㅘ': ['ㅗ', 'ㅏ'],
    'ㅙ': ['ㅗ', 'ㅐ'],
    'ㅚ': ['ㅗ', 'ㅣ'],
    'ㅝ': ['ㅜ', 'ㅓ'],
    'ㅞ': ['ㅜ', 'ㅔ'],
    'ㅟ': ['ㅜ', 'ㅣ'],
    'ㅢ': ['ㅡ', 'ㅣ']
  };

  const JONG_COMBINE = {
    'ㄱ+ㅅ': 'ㄳ',
    'ㄴ+ㅈ': 'ㄵ',
    'ㄴ+ㅎ': 'ㄶ',
    'ㄹ+ㄱ': 'ㄺ',
    'ㄹ+ㅁ': 'ㄻ',
    'ㄹ+ㅂ': 'ㄼ',
    'ㄹ+ㅅ': 'ㄽ',
    'ㄹ+ㅌ': 'ㄾ',
    'ㄹ+ㅍ': 'ㄿ',
    'ㄹ+ㅎ': 'ㅀ',
    'ㅂ+ㅅ': 'ㅄ'
  };

  const JONG_SPLIT = {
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
    'ㅄ': ['ㅂ', 'ㅅ']
  };

  function isConsonantJamo(ch) {
    return CHO_LIST.includes(ch) || JONG_LIST.includes(ch);
  }

  function isVowelJamo(ch) {
    return JUNG_LIST.includes(ch);
  }

  function composeSyllable(cho, jung, jong) {
    const cIdx = CHO_LIST.indexOf(cho);
    const jIdx = JUNG_LIST.indexOf(jung);
    const tIdx = jong ? JONG_LIST.indexOf(jong) : 0;
    if (cIdx < 0 || jIdx < 0 || tIdx < 0) return '';
    return String.fromCharCode(0xac00 + cIdx * 588 + jIdx * 28 + tIdx);
  }

  function decomposeSyllable(ch) {
    if (!ch) return null;
    const code = ch.charCodeAt(0);
    if (code < 0xac00 || code > 0xd7a3) return null;
    const offset = code - 0xac00;
    const cIdx = Math.floor(offset / 588);
    const jIdx = Math.floor((offset % 588) / 28);
    const tIdx = offset % 28;
    return {
      cho: CHO_LIST[cIdx],
      jung: JUNG_LIST[jIdx],
      jong: JONG_LIST[tIdx]
    };
  }

  function appendHangulJamo(text, jamo) {
    const str = text || '';
    if (!str) return jamo;
    const last = str[str.length - 1];
    const rest = str.slice(0, -1);

    if (isConsonantJamo(last)) {
      if (isVowelJamo(jamo) && CHO_LIST.includes(last)) {
        return rest + composeSyllable(last, jamo, '');
      }
      return str + jamo;
    }

    const parts = decomposeSyllable(last);
    if (!parts) return str + jamo;

    if (isVowelJamo(jamo)) {
      if (!parts.jong) {
        const mergedVowel = VOWEL_COMBINE[`${parts.jung}+${jamo}`];
        if (mergedVowel) {
          return rest + composeSyllable(parts.cho, mergedVowel, '');
        }
        return str + jamo;
      } else {
        const splitJong = JONG_SPLIT[parts.jong];
        if (splitJong) {
          const movedJong = splitJong[1];
          const keptJong = splitJong[0];
          const firstPart = composeSyllable(parts.cho, parts.jung, keptJong);
          if (keptJong) {
            return rest + firstPart + (isVowelJamo(jamo) ? composeSyllable(movedJong, jamo, '') : movedJong + jamo);
          }
          return rest + composeSyllable(parts.cho, parts.jung, '') + (isVowelJamo(jamo) ? composeSyllable(movedJong, jamo, '') : movedJong + jamo);
        }
        if (isVowelJamo(jamo) && CHO_LIST.includes(parts.jong)) {
          return rest + composeSyllable(parts.cho, parts.jung, '') + composeSyllable(parts.jong, jamo, '');
        }
        return str + jamo;
      }
    }

    if (isConsonantJamo(jamo)) {
      if (!parts.jong && JONG_LIST.includes(jamo)) {
        return rest + composeSyllable(parts.cho, parts.jung, jamo);
      }
      if (parts.jong) {
        const mergedJong = JONG_COMBINE[`${parts.jong}+${jamo}`];
        if (mergedJong) {
          return rest + composeSyllable(parts.cho, parts.jung, mergedJong);
        }
      }
      return str + jamo;
    }

    return str + jamo;
  }

  function backspaceHangul(text) {
    const str = text || '';
    if (!str) return '';
    const last = str[str.length - 1];
    const rest = str.slice(0, -1);
    const parts = decomposeSyllable(last);
    if (!parts) return rest;

    if (parts.jong) {
      const splitJong = JONG_SPLIT[parts.jong];
      if (splitJong) {
        return rest + composeSyllable(parts.cho, parts.jung, splitJong[0]);
      }
      return rest + composeSyllable(parts.cho, parts.jung, '');
    }

    const splitVowel = VOWEL_SPLIT[parts.jung];
    if (splitVowel) {
      return rest + composeSyllable(parts.cho, splitVowel[0], '');
    }

    return rest + parts.cho;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const copy = Array.isArray(arr) ? arr.slice() : [];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function titleStartsWithEmoji(title) {
    if (!title) return false;
    return /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(String(title).trim());
  }

  function getFirstGrapheme(str) {
    const s = String(str || '').trim();
    if (!s) return '한';
    const chars = Array.from(s);
    return chars[0] || '한';
  }

  function getTodayDateString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function detectDeviceInfo() {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isPhone = /iPhone|Android.+Mobile|Windows Phone/i.test(ua);
    const isTablet = /iPad|Android(?!.*Mobile)|Tablet/i.test(ua);
    if (isPhone) {
      return { deviceType: 'phone', icon: '📱', label: 'Mobile Phone', defaultName: 'Phone User', isPhone: true };
    }
    if (isTablet) {
      return { deviceType: 'tablet', icon: '📟', label: 'Tablet', defaultName: 'Tablet User', isPhone: false };
    }
    return { deviceType: 'desktop', icon: '💻', label: 'Laptop / PC', defaultName: 'Desktop User', isPhone: false };
  }

  const DEVICE_INFO = detectDeviceInfo();
  const KV_BUCKET_BASE = 'https://keyvalue.immanuel.co/api/KeyVal';

  const els = {};

  const state = {
    theme: 'light',
    mainCategory: 'main-words',
    mode: 'study',
    filter: 'all',
    direction: 'kr-en',
    activeDeckIdByCategory: {
      'main-words': 'deck-weather',
      'main-grammar': 'gram-particles',
      'main-quiz-words': 'quiz-week-1'
    },
    decks: [],
    studyOrder: [],
    studyIndex: 0,
    isFlipped: false,
    quizQuestions: [],
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    quizDirection: 'kr-en',
    matchPairs: [],
    matchSelectedKr: null,
    matchSelectedEn: null,
    matchMatchedIds: new Set(),
    matchStartTime: null,
    matchTimerInterval: null,
    matchBestTimes: {},
    typingQueue: [],
    typingIndex: 0,
    typingStartTime: null,
    typingSecondsLeft: 60,
    typingTimerInterval: null,
    typingCorrectWords: 0,
    typingTotalKeystrokes: 0,
    typingCorrectKeystrokes: 0,
    typingBestWpm: 0,
    typingKbdVisible: true,
    grammarKbdVisible: true,
    kbdShift: false,
    editingTopicId: null,
    grammarSelectedGrammarDeckId: 'all',
    grammarSelectedWordDeckId: 'all',
    grammarCurrentPrompt: null,
    grammarPracticeActive: false,
    grammarCheckedCount: 0,
    grammarCorrectCount: 0,
    showAllLeaderboardDevices: false,
    lastLiveSyncAt: 0,
    userProfile: {
      deviceId: '',
      name: DEVICE_INFO.defaultName,
      hasCustomName: false,
      totalXp: 0,
      dailyXp: 0,
      dailyDate: getTodayDateString(),
      streak: 1,
      lastActiveDate: getTodayDateString()
    },
    remoteUsers: {}
  };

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
      'btn-toggle-theme',
      'theme-toggle-icon',
      'btn-open-ranking',
      'header-rank-icon',
      'header-rank-xp',
      'header-user-name',
      'toast-banner',
      'toast-message',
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
      'btn-mode-quiz',
      'btn-mode-match',
      'btn-mode-typing',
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
      'btn-toggle-bulk-add',
      'input-new-kr',
      'input-new-en',
      'input-new-note',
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
      'input-korean-answer',
      'btn-toggle-grammar-kbd',
      'btn-clear-korean-input',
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
      const camel = id.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase());
      els[camel] = document.getElementById(id);
    });
    els.filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  }

  let toastTimer = null;

  function showToast(msg) {
    if (!els.toastBanner || !els.toastMessage) return;
    els.toastMessage.textContent = String(msg || '');
    els.toastBanner.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastBanner?.classList.add('hidden');
    }, 2600);
  }

  function applyTheme() {
    const isDark = state.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    if (els.themeToggleIcon) {
      els.themeToggleIcon.textContent = isDark ? '☀️' : '🌙';
    }
  }

  function speakKorean(text, rate = 1.0) {
    const clean = String(text || '').trim();
    if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'ko-KR';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const krVoice = voices.find((v) => /ko(-|_|$)/i.test(v.lang));
      if (krVoice) utter.voice = krVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // Ignore speech synthesis errors
    }
  }

  function getDecksForCurrentCategory() {
    if (state.mainCategory === 'main-grammar') {
      return state.decks.filter((d) => d.category === 'main-grammar');
    }
    if (state.mainCategory === 'main-quiz-words') {
      return state.decks.filter((d) => d.category === 'main-quiz-words');
    }
    return state.decks.filter((d) => (d.category || 'main-words') === 'main-words');
  }

  function getRankTierForXp(xp) {
    const val = Number(xp) || 0;
    let current = RANK_TIERS[0];
    for (let i = 0; i < RANK_TIERS.length; i += 1) {
      if (val >= RANK_TIERS[i].minXp) {
        current = RANK_TIERS[i];
      }
    }
    return current;
  }

  function ensureDailyResetForUser() {
    const today = getTodayDateString();
    if (state.userProfile.dailyDate !== today) {
      const yesterday = new Date(Date.now() - 86400000);
      const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(
        yesterday.getDate()
      ).padStart(2, '0')}`;
      if (state.userProfile.lastActiveDate === yStr && (state.userProfile.dailyXp || 0) > 0) {
        state.userProfile.streak = (state.userProfile.streak || 1) + 1;
      } else if (state.userProfile.lastActiveDate !== today) {
        state.userProfile.streak = 1;
      }
      state.userProfile.dailyXp = 0;
      state.userProfile.dailyDate = today;
    }
  }

  function renderHeaderRankBadge() {
    const tier = getRankTierForXp(state.userProfile.totalXp || 0);
    const xpText = `${state.userProfile.dailyXp || 0} XP`;
    const nameText = state.userProfile.name || DEVICE_INFO.defaultName;

    if (els.headerRankIcon) els.headerRankIcon.textContent = tier.icon;
    if (els.headerRankXp) els.headerRankXp.textContent = xpText;
    if (els.headerUserName) els.headerUserName.textContent = nameText;

    if (els.headerRankIconMobile) els.headerRankIconMobile.textContent = tier.icon;
    if (els.headerRankXpMobile) els.headerRankXpMobile.textContent = xpText;
    if (els.headerUserNameMobile) els.headerUserNameMobile.textContent = nameText;
  }

  function buildCurrentDevicePayload() {
    ensureDailyResetForUser();
    return {
      deviceId: state.userProfile.deviceId || computeDeterministicDeviceId(),
      registered: Boolean(state.userProfile.hasCustomName),
      name: state.userProfile.name || DEVICE_INFO.defaultName,
      deviceType: DEVICE_INFO.deviceType,
      deviceIcon: DEVICE_INFO.icon,
      deviceLabel: DEVICE_INFO.label,
      totalXp: Number(state.userProfile.totalXp) || 0,
      dailyXp: Number(state.userProfile.dailyXp) || 0,
      dailyDate: state.userProfile.dailyDate || getTodayDateString(),
      streak: Number(state.userProfile.streak) || 1,
      updatedAt: Date.now()
    };
  }

  function consolidateAllDeviceEntries(usersMap) {
    const clean = {};
    if (!usersMap || typeof usersMap !== 'object') return clean;
    const myId = state.userProfile.deviceId || computeDeterministicDeviceId();

    Object.values(usersMap).forEach((raw) => {
      if (!raw || typeof raw !== 'object') return;
      const devId = String(raw.deviceId || '').trim();
      if (!devId || !raw.registered) return;

      const existing = clean[devId];
      if (!existing) {
        clean[devId] = {
          deviceId: devId,
          registered: true,
          name: String(raw.name || DEVICE_INFO.defaultName).trim() || DEVICE_INFO.defaultName,
          deviceType: raw.deviceType || 'desktop',
          deviceIcon: raw.deviceIcon || '💻',
          deviceLabel: raw.deviceLabel || 'Device',
          totalXp: Number(raw.totalXp) || 0,
          dailyXp: Number(raw.dailyXp) || 0,
          dailyDate: raw.dailyDate || getTodayDateString(),
          streak: Number(raw.streak) || 1,
          updatedAt: Number(raw.updatedAt) || 0
        };
      } else {
        const rawNewer = (Number(raw.updatedAt) || 0) >= (Number(existing.updatedAt) || 0);
        existing.totalXp = Math.max(existing.totalXp, Number(raw.totalXp) || 0);
        if (raw.dailyDate === existing.dailyDate) {
          existing.dailyXp = Math.max(existing.dailyXp, Number(raw.dailyXp) || 0);
        } else if (rawNewer) {
          existing.dailyXp = Number(raw.dailyXp) || 0;
          existing.dailyDate = raw.dailyDate || getTodayDateString();
        }
        existing.streak = Math.max(existing.streak, Number(raw.streak) || 1);
        if (rawNewer && raw.name) {
          existing.name = String(raw.name).trim();
        }
        existing.updatedAt = Math.max(existing.updatedAt, Number(raw.updatedAt) || 0);
      }
    });

    // Enforce strict 1 Device = 1 User: deduplicate by unique deviceId AND by same user+deviceType
    const byUniqueDeviceId = {};
    Object.values(clean).forEach((entry) => {
      const idKey = String(entry.deviceId || '').trim();
      if (!idKey) return;
      const prev = byUniqueDeviceId[idKey];
      if (!prev) {
        byUniqueDeviceId[idKey] = entry;
      } else {
        const keepNew = (Number(entry.updatedAt) || 0) >= (Number(prev.updatedAt) || 0);
        const winner = keepNew ? entry : prev;
        const loser = keepNew ? prev : entry;
        winner.totalXp = Math.max(Number(winner.totalXp) || 0, Number(loser.totalXp) || 0);
        if (winner.dailyDate === loser.dailyDate) {
          winner.dailyXp = Math.max(Number(winner.dailyXp) || 0, Number(loser.dailyXp) || 0);
        }
        winner.streak = Math.max(Number(winner.streak) || 1, Number(loser.streak) || 1);
        winner.updatedAt = Math.max(Number(winner.updatedAt) || 0, Number(loser.updatedAt) || 0);
        byUniqueDeviceId[idKey] = winner;
      }
    });

    // Also collapse any duplicate browser profiles on the exact same physical device type with the exact same name
    const byOwnerDeviceKey = {};
    Object.values(byUniqueDeviceId).forEach((entry) => {
      const ownerKey = `${String(entry.name || '').trim().toLowerCase()}::${entry.deviceType || 'desktop'}`;
      const prev = byOwnerDeviceKey[ownerKey];
      if (!prev) {
        byOwnerDeviceKey[ownerKey] = entry;
      } else {
        const preferMe = entry.deviceId === myId ? entry : prev.deviceId === myId ? prev : null;
        const keepNew = preferMe
          ? preferMe === entry
          : (Number(entry.updatedAt) || 0) >= (Number(prev.updatedAt) || 0);
        const winner = keepNew ? entry : prev;
        const loser = keepNew ? prev : entry;
        winner.totalXp = Math.max(Number(winner.totalXp) || 0, Number(loser.totalXp) || 0);
        if (winner.dailyDate === loser.dailyDate) {
          winner.dailyXp = Math.max(Number(winner.dailyXp) || 0, Number(loser.dailyXp) || 0);
        }
        winner.streak = Math.max(Number(winner.streak) || 1, Number(loser.streak) || 1);
        winner.updatedAt = Math.max(Number(winner.updatedAt) || 0, Number(loser.updatedAt) || 0);
        byOwnerDeviceKey[ownerKey] = winner;
      }
    });

    const finalMap = {};
    Object.values(byOwnerDeviceKey).forEach((entry) => {
      finalMap[entry.deviceId] = entry;
    });

    if (finalMap[myId]) {
      const me = finalMap[myId];
      if ((me.totalXp || 0) > (state.userProfile.totalXp || 0)) {
        state.userProfile.totalXp = me.totalXp;
      }
      if (me.dailyDate === getTodayDateString() && (me.dailyXp || 0) > (state.userProfile.dailyXp || 0)) {
        state.userProfile.dailyXp = me.dailyXp;
        state.userProfile.dailyDate = me.dailyDate;
      }
    }

    return finalMap;
  }

  function readSavedDeviceRegistration() {
    try {
      const raw = localStorage.getItem(DEVICE_REGISTRATION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.deviceId && parsed.name && parsed.registered) {
          return parsed;
        }
      }
    } catch (_) {
      // Ignore storage errors
    }
    try {
      const match = document.cookie
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith(`${DEVICE_REGISTRATION_KEY}=`));
      if (match) {
        const decoded = JSON.parse(decodeURIComponent(match.split('=').slice(1).join('=')));
        if (decoded && decoded.deviceId && decoded.name && decoded.registered) {
          return decoded;
        }
      }
    } catch (_) {
      // Ignore cookie parse errors
    }
    return null;
  }

  function writeSavedDeviceRegistration(regObj) {
    if (!regObj || !regObj.deviceId || !regObj.name) return;
    const payload = {
      deviceId: regObj.deviceId,
      name: String(regObj.name).trim(),
      deviceType: DEVICE_INFO.deviceType,
      registered: true,
      registeredAt: regObj.registeredAt || Date.now()
    };
    try {
      localStorage.setItem(DEVICE_REGISTRATION_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage errors
    }
    try {
      const maxAge = 60 * 60 * 24 * 365 * 2;
      document.cookie = `${DEVICE_REGISTRATION_KEY}=${encodeURIComponent(
        JSON.stringify(payload)
      )}; path=/; max-age=${maxAge}; SameSite=Lax`;
    } catch (_) {
      // Ignore cookie errors
    }
  }

  function awardStudyXp(points, reason = '') {
    const pts = Number(points) || 0;
    if (pts <= 0) return;
    ensureDailyResetForUser();
    state.userProfile.totalXp = (Number(state.userProfile.totalXp) || 0) + pts;
    state.userProfile.dailyXp = (Number(state.userProfile.dailyXp) || 0) + pts;
    state.userProfile.lastActiveDate = getTodayDateString();
    saveState();
    renderHeaderRankBadge();
    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModal();
    }
    if (reason) {
      showToast(`+${pts} XP • ${reason}`);
    }
    pushDeviceScoreLive();
  }

  function checkFirstTimeDeviceOnboarding() {
    const savedReg = readSavedDeviceRegistration();
    if (savedReg && savedReg.registered && savedReg.name) {
      state.userProfile.deviceId = savedReg.deviceId;
      state.userProfile.name = savedReg.name;
      state.userProfile.hasCustomName = true;
      saveState();
      renderHeaderRankBadge();
      return;
    }

    if (!state.userProfile.hasCustomName && els.welcomeDeviceModal) {
      if (els.welcomeDeviceBadge) {
        els.welcomeDeviceBadge.textContent = `${DEVICE_INFO.icon} ${DEVICE_INFO.label}`;
      }
      if (els.inputWelcomeUserName) {
        els.inputWelcomeUserName.value = '';
      }
      els.welcomeDeviceModal.classList.remove('hidden');
      setTimeout(() => els.inputWelcomeUserName?.focus(), 50);
    }
  }

  function submitWelcomeDeviceName() {
    const raw = (els.inputWelcomeUserName?.value || '').trim();
    if (!raw) {
      showToast('Please enter your name for this device');
      els.inputWelcomeUserName?.focus();
      return;
    }
    const devId = state.userProfile.deviceId || computeDeterministicDeviceId();
    state.userProfile.deviceId = devId;
    state.userProfile.name = raw;
    state.userProfile.hasCustomName = true;
    writeSavedDeviceRegistration({
      deviceId: devId,
      name: raw,
      registered: true,
      registeredAt: Date.now()
    });
    saveState();
    els.welcomeDeviceModal?.classList.add('hidden');
    renderHeaderRankBadge();
    pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
    showToast(`Device registered as ${state.userProfile.name}!`);
  }

  function saveState() {
    try {
      const serializable = {
        theme: state.theme,
        mainCategory: state.mainCategory,
        mode: state.mode,
        filter: state.filter,
        direction: state.direction,
        activeDeckIdByCategory: state.activeDeckIdByCategory,
        decks: state.decks,
        matchBestTimes: state.matchBestTimes,
        typingBestWpm: state.typingBestWpm,
        typingKbdVisible: state.typingKbdVisible,
        grammarKbdVisible: state.grammarKbdVisible,
        grammarSelectedGrammarDeckId: state.grammarSelectedGrammarDeckId,
        grammarSelectedWordDeckId: state.grammarSelectedWordDeckId,
        userProfile: state.userProfile,
        remoteUsers: state.remoteUsers
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function loadState() {
    let devId = '';
    try {
      devId = computeDeterministicDeviceId();
    } catch (_) {
      devId = `dev-${DEVICE_INFO.deviceType}`;
    }
    state.userProfile.deviceId = devId;

    try {
      state.decks = buildInitialDecks();
    } catch (_) {
      state.decks = [
        ...DEFAULT_WORD_DECKS.map((d) => ({
          ...d,
          cards: (d.cards || []).map((c) => ({ ...c, mastered: Boolean(c.mastered) }))
        })),
        ...DEFAULT_GRAMMAR_DECKS.map((d) => ({
          ...d,
          cards: (d.cards || []).map((c) => ({ ...c, mastered: Boolean(c.mastered) }))
        }))
      ];
    }

    let rawData = null;
    try {
      const current = localStorage.getItem(STORAGE_KEY);
      if (current) {
        rawData = JSON.parse(current);
      } else {
        for (let i = 0; i < LEGACY_STORAGE_KEYS.length; i += 1) {
          const legacyVal = localStorage.getItem(LEGACY_STORAGE_KEYS[i]);
          if (legacyVal) {
            rawData = JSON.parse(legacyVal);
            break;
          }
        }
      }
    } catch (_) {
      rawData = null;
    }

    if (rawData && typeof rawData === 'object') {
      if (rawData.theme === 'dark' || rawData.theme === 'light') state.theme = rawData.theme;
      if (
        rawData.mainCategory === 'main-words' ||
        rawData.mainCategory === 'main-grammar' ||
        rawData.mainCategory === 'main-quiz-words'
      ) {
        state.mainCategory = rawData.mainCategory;
      }
      if (rawData.mode) state.mode = rawData.mode;
      if (rawData.filter) state.filter = rawData.filter;
      if (rawData.direction) state.direction = rawData.direction;
      if (rawData.activeDeckIdByCategory && typeof rawData.activeDeckIdByCategory === 'object') {
        state.activeDeckIdByCategory = {
          ...state.activeDeckIdByCategory,
          ...rawData.activeDeckIdByCategory
        };
      }
      if (Array.isArray(rawData.decks) && rawData.decks.length > 0) {
        state.decks = rawData.decks.map((d) => ({
          ...d,
          category: d.category || 'main-words',
          cards: Array.isArray(d.cards)
            ? d.cards.map((c) => ({ ...c, mastered: Boolean(c.mastered) }))
            : []
        }));
      }
      if (rawData.matchBestTimes && typeof rawData.matchBestTimes === 'object') {
        state.matchBestTimes = rawData.matchBestTimes;
      }
      if (typeof rawData.typingBestWpm === 'number') state.typingBestWpm = rawData.typingBestWpm;
      if (typeof rawData.typingKbdVisible === 'boolean') state.typingKbdVisible = rawData.typingKbdVisible;
      if (typeof rawData.grammarKbdVisible === 'boolean') state.grammarKbdVisible = rawData.grammarKbdVisible;
      if (rawData.grammarSelectedGrammarDeckId) {
        state.grammarSelectedGrammarDeckId = rawData.grammarSelectedGrammarDeckId;
      }
      if (rawData.grammarSelectedWordDeckId) {
        state.grammarSelectedWordDeckId = rawData.grammarSelectedWordDeckId;
      }
      if (rawData.userProfile && typeof rawData.userProfile === 'object') {
        state.userProfile = {
          ...state.userProfile,
          ...rawData.userProfile,
          deviceId: devId
        };
      }
      if (rawData.remoteUsers && typeof rawData.remoteUsers === 'object') {
        state.remoteUsers = consolidateAllDeviceEntries(rawData.remoteUsers);
      }
    }

    // Check v4 permanent device registration so each device registers once and remembers on future logins
    const savedReg = readSavedDeviceRegistration();
    if (savedReg && savedReg.registered && savedReg.name) {
      state.userProfile.deviceId = savedReg.deviceId;
      state.userProfile.name = savedReg.name;
      state.userProfile.hasCustomName = true;
    } else {
      // Reset old un-registered v3 leaderboard entries so every device registers cleanly once
      state.userProfile.hasCustomName = false;
      state.userProfile.name = DEVICE_INFO.defaultName;
      state.remoteUsers = {};
    }

    ensureQuizWordsTabExists();
    ensureDailyResetForUser();
    if (state.userProfile.hasCustomName) {
      const me = buildCurrentDevicePayload();
      state.remoteUsers[state.userProfile.deviceId] = me;
    }
    saveState();
  }

  function computeDeterministicDeviceId() {
    const savedReg = readSavedDeviceRegistration();
    if (savedReg && savedReg.deviceId) {
      return savedReg.deviceId;
    }

    const storageKey = 'hangul_studio_stable_device_id_v4';
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return saved;
    } catch (_) {
      // Ignore storage read errors
    }

    let canvasSig = '';
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('hangul-studio-device', 2, 2);
        canvasSig = canvas.toDataURL().slice(-32);
      }
    } catch (_) {
      canvasSig = '';
    }

    const parts = [
      DEVICE_INFO.deviceType,
      typeof navigator !== 'undefined' ? navigator.userAgent || '' : '',
      typeof navigator !== 'undefined' ? navigator.platform || '' : '',
      typeof navigator !== 'undefined' ? navigator.language || '' : '',
      typeof navigator !== 'undefined' ? String(navigator.hardwareConcurrency || '') : '',
      typeof screen !== 'undefined' ? `${screen.width}x${screen.height}x${screen.colorDepth || ''}` : '',
      typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone || '' : '',
      canvasSig
    ].join('|');

    let hash = 2166136261;
    for (let i = 0; i < parts.length; i += 1) {
      hash ^= parts.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const id = `dev-${(hash >>> 0).toString(16)}`;
    try {
      localStorage.setItem(storageKey, id);
    } catch (_) {
      // Ignore storage write errors
    }
    return id;
  }

  function buildInitialDecks() {
    return [
      ...DEFAULT_WORD_DECKS.map((d) => ({
        ...d,
        cards: (d.cards || []).map((c) => ({ ...c, mastered: Boolean(c.mastered) }))
      })),
      ...DEFAULT_GRAMMAR_DECKS.map((d) => ({
        ...d,
        cards: (d.cards || []).map((c) => ({ ...c, mastered: Boolean(c.mastered) }))
      }))
    ];
  }

  function ensureQuizWordsTabExists() {
    // Move any legacy 'deck-quiz-words' or deck titled "Quiz Words" out of normal Words into 'main-quiz-words'
    state.decks.forEach((d) => {
      const titleLower = String(d.title || '').trim().toLowerCase();
      if (
        d.id === 'deck-quiz-words' ||
        titleLower === 'quiz words' ||
        titleLower === 'quiz word' ||
        titleLower === 'week 1 (quiz words)'
      ) {
        d.category = 'main-quiz-words';
        if (
          titleLower === 'quiz words' ||
          titleLower === 'quiz word' ||
          titleLower === 'week 1 (quiz words)'
        ) {
          d.title = 'Week 1';
        }
      }
    });

    const hasQuizWordsDeck = state.decks.some((d) => d.category === 'main-quiz-words');
    if (!hasQuizWordsDeck) {
      state.decks.push({
        id: 'quiz-week-1',
        category: 'main-quiz-words',
        emoji: '📝',
        title: 'Week 1',
        cards: []
      });
    }
    if (!state.activeDeckIdByCategory['main-quiz-words']) {
      const firstQuizDeck = state.decks.find((d) => d.category === 'main-quiz-words');
      if (firstQuizDeck) {
        state.activeDeckIdByCategory['main-quiz-words'] = firstQuizDeck.id;
      }
    }
  }

  async function ensureSharedBlobId() {
    try {
      const saved = localStorage.getItem(SHARED_STORE_STORAGE_KEY);
      if (saved) return saved;
    } catch (_) {
      // Ignore storage read errors
    }
    return SHARED_STORE_SEED_ID;
  }

  function parseScoreFromRawMessage(rawStr) {
    if (!rawStr) return null;
    try {
      let candidate = String(rawStr).trim();
      const outer = JSON.parse(candidate);
      if (outer && typeof outer === 'object') {
        if (outer.deviceId && outer.registered) return outer;
        if (typeof outer.message === 'string') {
          candidate = outer.message.trim();
        }
      }
      if (candidate.startsWith('SCORE:')) {
        candidate = candidate.slice(6).trim();
      }
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object' && parsed.deviceId && parsed.registered) {
        return parsed;
      }
    } catch (_) {
      // Ignore malformed lines
    }
    return null;
  }

  function ingestIncomingScoreEntry(userObj) {
    if (!userObj || !userObj.deviceId || !userObj.registered) return;
    const prev = state.remoteUsers[userObj.deviceId];
    state.remoteUsers = consolidateAllDeviceEntries({
      ...state.remoteUsers,
      [userObj.deviceId]: prev
        ? {
            ...prev,
            ...userObj,
            totalXp: Math.max(Number(prev.totalXp) || 0, Number(userObj.totalXp) || 0),
            dailyXp:
              prev.dailyDate === userObj.dailyDate
                ? Math.max(Number(prev.dailyXp) || 0, Number(userObj.dailyXp) || 0)
                : Number(userObj.dailyXp) || 0,
            updatedAt: Math.max(Number(prev.updatedAt) || 0, Number(userObj.updatedAt) || 0)
          }
        : userObj
    });
    saveState();
    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModal();
    }
  }

  async function pushDeviceScoreLive() {
    const mePayload = buildCurrentDevicePayload();
    state.remoteUsers[mePayload.deviceId] = mePayload;
    state.remoteUsers = consolidateAllDeviceEntries(state.remoteUsers);
    saveState();

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(LIVE_BROADCAST_CHANNEL);
        bc.postMessage({ type: 'SCORE_UPDATE', payload: mePayload });
        bc.close();
      }
    } catch (_) {
      // Ignore BroadcastChannel errors
    }

    try {
      await fetch(NTFY_TOPIC_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Cache': 'yes'
        },
        body: `SCORE:${JSON.stringify(mePayload)}`
      });
    } catch (_) {
      // Ignore network errors
    }

    try {
      const blobId = await ensureSharedBlobId();
      if (blobId) {
        await fetch(`${SHARED_STORE_API}/${blobId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({ users: state.remoteUsers, updatedAt: Date.now() })
        });
      }
    } catch (_) {
      // Ignore fallback errors
    }
  }

  async function pullLiveScoresFromCloud(showFeedback = false) {
    let incomingUsers = { ...state.remoteUsers };
    let fetchedAny = false;

    // 1. Pull latest published device scores from ntfy.sh
    try {
      const res = await fetch(`${NTFY_POLL_URL}&t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store'
      });
      if (res.ok) {
        const rawText = await res.text();
        const lines = rawText
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

        lines.forEach((line) => {
          const userObj = parseScoreFromRawMessage(line);
          if (userObj) {
            const prev = incomingUsers[userObj.deviceId];
            const merged = consolidateAllDeviceEntries({
              ...(prev ? { [userObj.deviceId]: prev } : {}),
              [userObj.deviceId]: userObj
            });
            incomingUsers[userObj.deviceId] = merged[userObj.deviceId];
          }
        });
        fetchedAny = true;
      }
    } catch (_) {
      // Ignore network errors
    }

    // 2. Merge persistent JSON store snapshot across devices
    try {
      const blobId = await ensureSharedBlobId();
      if (blobId) {
        const res = await fetch(`${SHARED_STORE_API}/${blobId}?t=${Date.now()}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store'
        });
        if (res.ok) {
          const remoteDoc = await res.json();
          if (remoteDoc && typeof remoteDoc.users === 'object') {
            incomingUsers = consolidateAllDeviceEntries({
              ...incomingUsers,
              ...remoteDoc.users
            });
            fetchedAny = true;
          }
        }
      }
    } catch (_) {
      // Ignore fallback errors
    }

    incomingUsers[state.userProfile.deviceId] = buildCurrentDevicePayload();
    state.remoteUsers = consolidateAllDeviceEntries(incomingUsers);
    saveState();

    if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
      renderRankingModal();
    }

    const deviceCount = Object.keys(state.remoteUsers).length;
    if (els.liveSyncStatusText) {
      els.liveSyncStatusText.textContent = `Connected • ${deviceCount} device(s)`;
    }
    if (showFeedback && fetchedAny) {
      showToast(`Synced ${deviceCount} device(s)`);
    }
  }

  let livePollTimer = null;
  let liveEventSource = null;

  function startLiveStreamListener() {
    if (typeof EventSource === 'undefined') return;
    if (liveEventSource) return;
    try {
      liveEventSource = new EventSource(NTFY_STREAM_URL);
      liveEventSource.onmessage = (event) => {
        const userObj = parseScoreFromRawMessage(event?.data || '');
        if (userObj) {
          ingestIncomingScoreEntry(userObj);
        }
      };
      liveEventSource.onerror = () => {
        // EventSource automatically reconnects; keep polling as backup
      };
    } catch (_) {
      // Ignore EventSource errors
    }
  }

  function openRankingModal() {
    if (!els.rankingModal) return;
    renderRankingModal();
    els.rankingModal.classList.remove('hidden');
    startLiveStreamListener();
    pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
    if (livePollTimer) clearInterval(livePollTimer);
    livePollTimer = setInterval(() => {
      if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
        pullLiveScoresFromCloud(false);
      }
    }, 5000);
  }

  function closeRankingModal() {
    els.rankingModal?.classList.add('hidden');
    if (livePollTimer) {
      clearInterval(livePollTimer);
      livePollTimer = null;
    }
  }

  function renderRankingModal() {
    ensureDailyResetForUser();
    const today = getTodayDateString();
    const mePayload = buildCurrentDevicePayload();
    state.remoteUsers[mePayload.deviceId] = mePayload;

    const allBoardEntries = Object.values(state.remoteUsers)
      .map((u) => ({
        ...u,
        isMe: u.deviceId === mePayload.deviceId,
        effectiveDailyXp: u.dailyDate === today ? u.dailyXp || 0 : 0
      }))
      .sort(
        (a, b) =>
          b.effectiveDailyXp - a.effectiveDailyXp ||
          (b.totalXp || 0) - (a.totalXp || 0) ||
          (b.updatedAt || 0) - (a.updatedAt || 0)
      );

    const myRankPos = Math.max(1, allBoardEntries.findIndex((e) => e.isMe) + 1);
    const tier = getRankTierForXp(mePayload.totalXp || 0);

    if (els.rankingDateSubtitle) {
      els.rankingDateSubtitle.textContent = `1 Device = 1 User • ${today} • Real-time sync`;
    }
    if (els.detectedDeviceIcon) els.detectedDeviceIcon.textContent = DEVICE_INFO.icon;
    if (els.detectedDeviceLabel) {
      els.detectedDeviceLabel.textContent = `Detected Device: ${DEVICE_INFO.label}`;
    }
    if (els.rankCardBadge) els.rankCardBadge.textContent = tier.icon;
    if (els.rankCardTier) els.rankCardTier.textContent = tier.title;
    if (els.rankCardXpLabel) {
      els.rankCardXpLabel.textContent = `Today: ${mePayload.dailyXp || 0} XP • Total: ${mePayload.totalXp || 0} XP`;
    }
    if (els.rankCardPosition) els.rankCardPosition.textContent = `#${myRankPos} Today`;
    if (els.rankNextLabel) els.rankNextLabel.textContent = `Next rank: ${tier.nextTitle}`;
    if (els.rankNextXp) els.rankNextXp.textContent = `${mePayload.totalXp || 0} / ${tier.nextXp} XP`;
    if (els.rankProgressBar) {
      const pct = Math.min(100, Math.round(((mePayload.totalXp || 0) / Math.max(1, tier.nextXp)) * 100));
      els.rankProgressBar.style.width = `${pct}%`;
    }
    if (els.inputUserNickname && document.activeElement !== els.inputUserNickname) {
      els.inputUserNickname.value = mePayload.name;
    }

    const leader = allBoardEntries[0];
    if (els.dailyLeaderCrown) {
      els.dailyLeaderCrown.textContent =
        leader && leader.effectiveDailyXp > 0
          ? `👑 Leader: ${leader.name} (${leader.effectiveDailyXp} XP)`
          : '';
    }

    if (!els.rankingLeaderboardList) return;
    els.rankingLeaderboardList.innerHTML = '';

    const defaultLimit = DEVICE_INFO.isPhone ? 5 : 3;
    const boardEntries = state.showAllLeaderboardDevices
      ? allBoardEntries
      : allBoardEntries.slice(0, defaultLimit);

    boardEntries.forEach((entry, idx) => {
      const entryTier = getRankTierForXp(entry.totalXp || 0);
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      const row = document.createElement('div');
      row.className = `flex items-center justify-between gap-2.5 p-3 rounded-xl border ${
        entry.isMe
          ? 'bg-indigo-50/70 border-indigo-300'
          : 'bg-slate-50/80 border-slate-200/80'
      }`;
      row.innerHTML = `
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-7 text-center text-sm font-extrabold text-slate-700 shrink-0">${medal}</span>
          <span class="text-lg shrink-0">${entryTier.icon}</span>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <p class="text-xs sm:text-sm font-bold text-slate-900 truncate">${escapeHtml(entry.name)}</p>
              <span class="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                ${escapeHtml(entry.deviceIcon || '💻')} ${escapeHtml(entry.deviceLabel || 'Device')}
              </span>
              ${
                entry.isMe
                  ? '<span class="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-extrabold uppercase">THIS DEVICE</span>'
                  : ''
              }
            </div>
            <p class="text-[11px] text-slate-500">
              ${escapeHtml(entryTier.title)} • All-time ${entry.totalXp || 0} XP • 🔥 ${entry.streak || 1}d
            </p>
          </div>
        </div>
        <div class="text-right shrink-0">
          <p class="text-sm font-extrabold text-indigo-700">${entry.effectiveDailyXp} XP</p>
          <p class="text-[10px] font-bold uppercase text-slate-400">TODAY</p>
        </div>
      `;
      els.rankingLeaderboardList.appendChild(row);
    });

    if (allBoardEntries.length > defaultLimit) {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className =
        'w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition cursor-pointer';
      toggleBtn.textContent = state.showAllLeaderboardDevices
        ? `Show Top ${defaultLimit} Only`
        : `Show All ${allBoardEntries.length} Devices`;
      toggleBtn.addEventListener('click', () => {
        state.showAllLeaderboardDevices = !state.showAllLeaderboardDevices;
        renderRankingModal();
      });
      els.rankingLeaderboardList.appendChild(toggleBtn);
    }
  }

  async function syncFromGitHub(silent = false) {
    if (!silent && els.syncStatusLabel) els.syncStatusLabel.textContent = 'Syncing from GitHub...';
    for (let i = 0; i < GITHUB_RAW_URLS.length; i += 1) {
      try {
        const res = await fetch(`${GITHUB_RAW_URLS[i]}?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json();
        const incomingDecks = Array.isArray(data) ? data : data?.decks;
        if (Array.isArray(incomingDecks) && incomingDecks.length > 0) {
          const masteredLookup = new Map();
          const localExtraDecks = [];
          const incomingIds = new Set(incomingDecks.map((d) => d.id));

          state.decks.forEach((d) => {
            (d.cards || []).forEach((c) => {
              if (c.mastered && c.kr) masteredLookup.set(c.kr.trim(), true);
            });
            if (
              !incomingIds.has(d.id) &&
              (d.category === 'main-quiz-words' || d.id === 'deck-quiz-words' || (d.cards && d.cards.length > 0))
            ) {
              localExtraDecks.push(d);
            }
          });

          state.decks = [
            ...incomingDecks.map((d) => {
              const titleLower = String(d.title || '').trim().toLowerCase();
              const isQuizDeck =
                d.id === 'deck-quiz-words' ||
                titleLower === 'quiz words' ||
                titleLower === 'quiz word' ||
                d.category === 'main-quiz-words';
              return {
                ...d,
                category: isQuizDeck ? 'main-quiz-words' : d.category || 'main-words',
                cards: Array.isArray(d.cards)
                  ? d.cards.map((c) => ({
                      ...c,
                      mastered: Boolean(c.mastered || masteredLookup.get((c.kr || '').trim()))
                    }))
                  : []
              };
            }),
            ...localExtraDecks
          ];
          ensureQuizWordsTabExists();
          saveState();
          renderAll();
          if (els.syncStatusLabel) els.syncStatusLabel.textContent = 'Synced with GitHub deck.json';
          if (!silent) showToast(`Synced ${state.decks.length} topics from GitHub`);
          return;
        }
      } catch (_) {
        // Try next URL
      }
    }
    if (els.syncStatusLabel) els.syncStatusLabel.textContent = 'Local & GitHub deck.json ready';
    if (!silent) showToast('Could not fetch GitHub deck.json (using local)');
  }

  function getActiveDeck() {
    const list = getDecksForCurrentCategory();
    if (list.length === 0) return null;
    const targetId = state.activeDeckIdByCategory[state.mainCategory];
    const found = list.find((d) => d.id === targetId);
    if (found) return found;
    state.activeDeckIdByCategory[state.mainCategory] = list[0].id;
    return list[0];
  }

  function selectDeck(deckId) {
    state.activeDeckIdByCategory[state.mainCategory] = deckId;
    state.isFlipped = false;
    rebuildStudyOrder(false);
    saveState();
    renderAll();
    if (state.mode === 'quiz') startDeckQuiz();
    if (state.mode === 'match') startSpeedMatch();
    if (state.mode === 'typing') startTypingTest();
  }

  function setMainCategory(category) {
    state.mainCategory = category;
    if (category === 'main-grammar' && state.mode === 'grammar-test') {
      // keep grammar-test
    } else if (category !== 'main-grammar' && state.mode === 'grammar-test') {
      state.mode = 'study';
    } else if (category === 'main-grammar' && state.mode === 'typing') {
      state.mode = 'study';
    }
    rebuildStudyOrder(false);
    saveState();
    renderAll();
  }

  function setMode(mode) {
    if (state.mainCategory === 'main-grammar' && mode === 'typing') {
      mode = 'study';
    }
    state.mode = mode;
    saveState();
    renderDeckTabs();
    renderModeViews();
    if (mode === 'study') {
      rebuildStudyOrder(false);
      renderStudyView();
    }
    if (mode === 'quiz') startDeckQuiz();
    if (mode === 'match') startSpeedMatch();
    if (mode === 'typing') startTypingTest();
    if (mode === 'manage') renderManageView();
    if (mode === 'grammar-test') initGrammarTestView();
  }

  function renderCategoryHeader() {
    const isGrammar = state.mainCategory === 'main-grammar';
    const isQuizWords = state.mainCategory === 'main-quiz-words';

    if (els.toggleCategoryIcon) els.toggleCategoryIcon.textContent = isGrammar ? '📚' : '📐';
    if (els.toggleCategoryText) {
      els.toggleCategoryText.textContent = isGrammar ? 'Switch to Words' : 'Switch to Grammar';
    }

    if (els.btnToggleMainCategory) {
      els.btnToggleMainCategory.className = isQuizWords
        ? 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 border border-slate-200 text-xs font-semibold shadow-2xs transition cursor-pointer'
        : 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white text-xs font-semibold shadow-2xs transition cursor-pointer';
    }

    if (els.btnOpenQuizWordsPage) {
      els.btnOpenQuizWordsPage.className = isQuizWords
        ? 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-700 hover:bg-purple-800 active:scale-[0.99] text-white text-xs font-semibold shadow-2xs transition cursor-pointer'
        : 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-purple-50 hover:bg-purple-100 active:scale-[0.99] text-purple-800 border border-purple-200 text-xs font-semibold shadow-2xs transition cursor-pointer';
    }
  }

  function renderDeckTabs() {
    if (!els.deckTabsBar) return;
    const decks = getDecksForCurrentCategory();
    const activeDeck = getActiveDeck();
    els.deckTabsBar.innerHTML = '';

    if (state.mainCategory === 'main-grammar') {
      const testTab = document.createElement('button');
      testTab.type = 'button';
      const isTestActive = state.mode === 'grammar-test';
      testTab.className = `shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
        isTestActive
          ? 'bg-purple-700 text-white shadow-2xs'
          : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200'
      }`;
      testTab.innerHTML = '<span>✍️</span><span>Sentence Test</span>';
      testTab.addEventListener('click', () => setMode('grammar-test'));
      els.deckTabsBar.appendChild(testTab);
    }

    decks.forEach((deck) => {
      const isActive = activeDeck && activeDeck.id === deck.id && state.mode !== 'grammar-test';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
        isActive
          ? 'bg-indigo-600 text-white shadow-2xs'
          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
      }`;
      const emojiPrefix = titleStartsWithEmoji(deck.title) ? '' : `${deck.emoji || '📚'} `;
      btn.innerHTML = `<span>${escapeHtml(emojiPrefix + deck.title)}</span><span class="opacity-75">(${(deck.cards || []).length})</span>`;
      btn.addEventListener('click', () => {
        if (state.mode === 'grammar-test') state.mode = 'study';
        selectDeck(deck.id);
      });
      els.deckTabsBar.appendChild(btn);
    });

    if (els.allTopicsCountLabel) {
      els.allTopicsCountLabel.textContent = `All (${decks.length})`;
    }
    if (els.allTopicsDropdown) {
      els.allTopicsDropdown.innerHTML = '';
      decks.forEach((deck) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className =
          'w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer';
        const emojiPrefix = titleStartsWithEmoji(deck.title) ? '' : `${deck.emoji || '📚'} `;
        item.innerHTML = `<span class="truncate">${escapeHtml(emojiPrefix + deck.title)}</span><span class="text-slate-400 shrink-0">${(deck.cards || []).length}</span>`;
        item.addEventListener('click', () => {
          els.allTopicsDropdown.classList.add('hidden');
          if (state.mode === 'grammar-test') state.mode = 'study';
          selectDeck(deck.id);
        });
        els.allTopicsDropdown.appendChild(item);
      });
    }
  }

  function renderActiveDeckBanner() {
    const deck = getActiveDeck();
    if (!deck) return;
    const cards = deck.cards || [];
    const masteredCount = cards.filter((c) => c.mastered).length;
    const pct = cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

    if (els.deckEmoji) {
      els.deckEmoji.textContent = titleStartsWithEmoji(deck.title)
        ? getFirstGrapheme(deck.title)
        : deck.emoji || '한';
    }
    if (els.deckTitle) els.deckTitle.textContent = deck.title;
    if (els.deckStats) {
      els.deckStats.textContent = `${cards.length} items • ${masteredCount} mastered (${pct}%)`;
    }
    if (els.deckProgressBar) {
      els.deckProgressBar.style.width = `${pct}%`;
    }
  }

  function renderModeViews() {
    const isGrammarTest = state.mode === 'grammar-test';
    const isGrammarCategory = state.mainCategory === 'main-grammar';
    if (isGrammarCategory && state.mode === 'typing') {
      state.mode = 'study';
    }
    els.activeDeckBanner?.classList.toggle('hidden', isGrammarTest);
    els.viewStudy?.classList.toggle('hidden', state.mode !== 'study');
    els.viewQuiz?.classList.toggle('hidden', state.mode !== 'quiz');
    els.viewMatch?.classList.toggle('hidden', state.mode !== 'match');
    els.viewTyping?.classList.toggle('hidden', state.mode !== 'typing' || isGrammarCategory);
    els.viewManage?.classList.toggle('hidden', state.mode !== 'manage');
    els.viewGrammarTest?.classList.toggle('hidden', !isGrammarTest);

    const modeButtons = [
      { el: els.btnModeStudy, mode: 'study' },
      { el: els.btnModeQuiz, mode: 'quiz' },
      { el: els.btnModeMatch, mode: 'match' },
      { el: els.btnModeTyping, mode: 'typing' },
      { el: els.btnModeManage, mode: 'manage' }
    ];
    modeButtons.forEach(({ el, mode }) => {
      if (!el) return;
      if (mode === 'typing' && isGrammarCategory) {
        el.className = 'hidden';
        el.style.display = 'none';
        return;
      }
      el.style.display = '';
      const active = state.mode === mode;
      el.className = active
        ? 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'shrink-0 flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
    });
  }

  function getFilteredCardsForActiveDeck() {
    const deck = getActiveDeck();
    const cards = deck ? deck.cards || [] : [];
    if (state.filter === 'learning') return cards.filter((c) => !c.mastered);
    if (state.filter === 'mastered') return cards.filter((c) => c.mastered);
    return cards;
  }

  function rebuildStudyOrder(shouldShuffle = false) {
    const filtered = getFilteredCardsForActiveDeck();
    const ids = filtered.map((c) => c.id);
    state.studyOrder = shouldShuffle ? shuffleArray(ids) : ids;
    state.studyIndex = 0;
    state.isFlipped = false;
  }

  function getCurrentStudyCard() {
    const deck = getActiveDeck();
    if (!deck || !deck.cards || deck.cards.length === 0) return null;
    const filtered = getFilteredCardsForActiveDeck();
    if (filtered.length === 0) return null;
    const validIds = new Set(filtered.map((c) => c.id));
    const orderIsValid =
      state.studyOrder.length === filtered.length &&
      state.studyOrder.every((id) => validIds.has(id));
    if (!orderIsValid) {
      rebuildStudyOrder(false);
    }
    const id = state.studyOrder[state.studyIndex];
    return filtered.find((c) => c.id === id) || filtered[0] || null;
  }

  function renderStudyView() {
    const deck = getActiveDeck();
    const allCards = deck ? deck.cards || [] : [];
    const learningCount = allCards.filter((c) => !c.mastered).length;
    const masteredCount = allCards.filter((c) => c.mastered).length;

    if (els.countAll) els.countAll.textContent = String(allCards.length);
    if (els.countLearning) els.countLearning.textContent = String(learningCount);
    if (els.countMastered) els.countMastered.textContent = String(masteredCount);

    let filtered = getFilteredCardsForActiveDeck();
    if (filtered.length === 0 && allCards.length > 0 && state.filter !== 'all') {
      state.filter = 'all';
      filtered = allCards;
    }

    els.filterBtns.forEach((btn) => {
      const isAct = btn.dataset.filter === state.filter;
      btn.className = isAct
        ? 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-2xs transition cursor-pointer text-center'
        : 'filter-btn px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center';
    });

    if (els.btnToggleDirection) {
      els.btnToggleDirection.textContent =
        state.direction === 'kr-en' ? '⇄ Korean → English' : '⇄ English → Korean';
    }

    const card = getCurrentStudyCard();
    if (!card) {
      els.flashcardStage?.classList.add('hidden');
      els.emptyStudyState?.classList.remove('hidden');
      if (els.cardCounter) els.cardCounter.textContent = '0 / 0';
      return;
    }

    els.flashcardStage?.classList.remove('hidden');
    els.emptyStudyState?.classList.add('hidden');

    if (els.flashcardInner) {
      els.flashcardInner.classList.toggle('rotate-y-180', state.isFlipped);
    }

    const isKrFront = state.direction === 'kr-en';
    if (els.cardFrontLang) els.cardFrontLang.textContent = isKrFront ? 'KOREAN' : 'ENGLISH';
    if (els.cardBackLang) {
      els.cardBackLang.textContent = isKrFront ? 'ENGLISH MEANING' : 'KOREAN';
    }
    if (els.cardFrontText) els.cardFrontText.textContent = isKrFront ? card.kr : card.en;
    if (els.cardFrontSub) els.cardFrontSub.textContent = '';
    if (els.cardBackText) els.cardBackText.textContent = isKrFront ? card.en : card.kr;
    if (els.cardBackNote) {
      els.cardBackNote.textContent = card.note || '';
      els.cardBackNote.classList.toggle('hidden', !card.note);
    }
    if (els.cardMasteredBadge) {
      els.cardMasteredBadge.classList.toggle('hidden', !card.mastered);
    }
    if (els.cardCounter) {
      els.cardCounter.textContent = `${state.studyIndex + 1} / ${state.studyOrder.length}`;
    }
    if (els.btnToggleMastered) {
      els.btnToggleMastered.textContent = card.mastered ? '↺ Unmark Mastered' : '✓ Mark Mastered';
    }
  }

  function flipStudyCard() {
    state.isFlipped = !state.isFlipped;
    els.flashcardInner?.classList.toggle('rotate-y-180', state.isFlipped);
  }

  function stepStudyCard(delta) {
    if (state.studyOrder.length === 0) return;
    state.studyIndex = (state.studyIndex + delta + state.studyOrder.length) % state.studyOrder.length;
    state.isFlipped = false;
    renderStudyView();
  }

  function toggleCurrentCardMastered() {
    const card = getCurrentStudyCard();
    if (!card) return;
    const becomingMastered = !card.mastered;
    card.mastered = becomingMastered;
    saveState();
    renderActiveDeckBanner();
    renderStudyView();
    if (becomingMastered) {
      awardStudyXp(15, 'Card Mastered');
    }
  }

  function startDeckQuiz() {
    const deck = getActiveDeck();
    const cards = deck ? deck.cards || [] : [];
    els.quizSummaryContainer?.classList.add('hidden');
    els.quizQuestionContainer?.classList.remove('hidden');
    els.quizFeedbackFooter?.classList.add('hidden');

    if (cards.length < 2) {
      if (els.quizQuestionText) els.quizQuestionText.textContent = 'Add at least 2 items in Manage to start a quiz.';
      if (els.quizOptionsGrid) els.quizOptionsGrid.innerHTML = '';
      if (els.quizProgressBadge) els.quizProgressBadge.textContent = 'Question 0 / 0';
      return;
    }

    const pool = shuffleArray(cards).slice(0, Math.min(10, cards.length));
    const allCardsAcrossCategory = getDecksForCurrentCategory().flatMap((d) => d.cards || []);

    state.quizQuestions = pool.map((card) => {
      const dir =
        state.quizDirection === 'mixed'
          ? Math.random() < 0.5
            ? 'kr-en'
            : 'en-kr'
          : state.quizDirection;
      const isKrPrompt = dir === 'kr-en';
      const correctText = isKrPrompt ? card.en : card.kr;

      let distractors = cards
        .filter((c) => c.id !== card.id)
        .map((c) => (isKrPrompt ? c.en : c.kr))
        .filter((t) => t && t !== correctText);

      if (distractors.length < 3) {
        const extra = allCardsAcrossCategory
          .filter((c) => c.id !== card.id)
          .map((c) => (isKrPrompt ? c.en : c.kr))
          .filter((t) => t && t !== correctText && !distractors.includes(t));
        distractors = distractors.concat(extra);
      }

      const uniqueDistractors = Array.from(new Set(distractors));
      const chosenDistractors = shuffleArray(uniqueDistractors).slice(0, 3);
      const options = shuffleArray([correctText, ...chosenDistractors]);

      return {
        card,
        dir,
        promptText: isKrPrompt ? card.kr : card.en,
        correctText,
        options
      };
    });

    state.quizIndex = 0;
    state.quizScore = 0;
    state.quizAnswered = false;
    renderQuizView();
  }

  function renderQuizView() {
    const total = state.quizQuestions.length;
    if (total === 0) return;

    if (state.quizIndex >= total) {
      els.quizQuestionContainer?.classList.add('hidden');
      els.quizSummaryContainer?.classList.remove('hidden');
      if (els.quizFinalScoreText) {
        els.quizFinalScoreText.textContent = `You scored ${state.quizScore} out of ${total} (${Math.round((state.quizScore / total) * 100)}%)!`;
      }
      return;
    }

    const q = state.quizQuestions[state.quizIndex];
    if (els.quizProgressBadge) els.quizProgressBadge.textContent = `Question ${state.quizIndex + 1} / ${total}`;
    if (els.quizScoreBadge) els.quizScoreBadge.textContent = `Score: ${state.quizScore} / ${state.quizIndex}`;
    if (els.quizPromptLabel) {
      els.quizPromptLabel.textContent =
        q.dir === 'kr-en' ? 'SELECT THE MATCHING ENGLISH MEANING' : 'SELECT THE MATCHING KOREAN WORD';
    }
    if (els.quizQuestionText) els.quizQuestionText.textContent = q.promptText;
    if (els.quizAudioControls) {
      els.quizAudioControls.classList.toggle('hidden', q.dir !== 'kr-en');
    }
    els.quizFeedbackFooter?.classList.add('hidden');

    if (!els.quizOptionsGrid) return;
    els.quizOptionsGrid.innerHTML = '';

    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'font-kr p-4 rounded-xl bg-white hover:bg-indigo-50/60 border border-slate-200 text-left text-sm sm:text-base font-bold text-slate-800 transition cursor-pointer';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleQuizChoice(opt, btn));
      els.quizOptionsGrid.appendChild(btn);
    });
  }

  function handleQuizChoice(selectedOpt, clickedBtn) {
    if (state.quizAnswered) return;
    state.quizAnswered = true;
    const q = state.quizQuestions[state.quizIndex];
    const isCorrect = selectedOpt === q.correctText;

    if (isCorrect) {
      state.quizScore += 1;
      awardStudyXp(10, 'Quiz Correct');
    }

    const buttons = els.quizOptionsGrid?.querySelectorAll('button') || [];
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.textContent === q.correctText) {
        b.className =
          'font-kr p-4 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-left text-sm sm:text-base font-bold text-emerald-900';
      } else if (b === clickedBtn && !isCorrect) {
        b.className =
          'font-kr p-4 rounded-xl bg-rose-50 border-2 border-rose-500 text-left text-sm sm:text-base font-bold text-rose-900';
      }
    });

    if (els.quizScoreBadge) {
      els.quizScoreBadge.textContent = `Score: ${state.quizScore} / ${state.quizIndex + 1}`;
    }
    if (els.quizFeedbackText) {
      els.quizFeedbackText.textContent = isCorrect
        ? '✓ Correct! Great job.'
        : `✕ Answer: ${q.correctText}`;
      els.quizFeedbackText.className = isCorrect
        ? 'text-xs sm:text-sm font-bold text-emerald-700'
        : 'text-xs sm:text-sm font-bold text-rose-700';
    }
    els.quizFeedbackFooter?.classList.remove('hidden');
  }

  function startSpeedMatch() {
    if (state.matchTimerInterval) {
      clearInterval(state.matchTimerInterval);
      state.matchTimerInterval = null;
    }

    const deck = getActiveDeck();
    const cards = deck ? deck.cards || [] : [];
    els.matchSummaryContainer?.classList.add('hidden');
    els.matchBoardContainer?.classList.remove('hidden');

    if (cards.length < 2) {
      if (els.matchColKr) els.matchColKr.innerHTML = '<p class="text-xs text-slate-400">Add at least 2 items in Manage.</p>';
      if (els.matchColEn) els.matchColEn.innerHTML = '';
      return;
    }

    const chosen = shuffleArray(cards).slice(0, Math.min(6, cards.length));
    state.matchPairs = chosen;
    state.matchSelectedKr = null;
    state.matchSelectedEn = null;
    state.matchMatchedIds = new Set();
    state.matchStartTime = null;

    if (els.matchTimerBadge) els.matchTimerBadge.textContent = '⏱️ 0.0s';
    if (els.matchPairsBadge) els.matchPairsBadge.textContent = `Matched: 0 / ${chosen.length}`;

    const best = deck ? state.matchBestTimes[deck.id] : null;
    if (els.matchBestBadge) {
      els.matchBestBadge.classList.toggle('hidden', !best);
      if (best) els.matchBestBadge.textContent = `🏆 Best: ${best.toFixed(1)}s`;
    }

    renderMatchBoard();
  }

  function renderMatchBoard() {
    if (!els.matchColKr || !els.matchColEn) return;
    const krList = shuffleArray(state.matchPairs);
    const enList = shuffleArray(state.matchPairs);

    els.matchColKr.innerHTML = '';
    els.matchColEn.innerHTML = '';

    krList.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.cardId = card.id;
      btn.className =
        'font-kr w-full p-3.5 rounded-xl bg-white hover:bg-indigo-50/70 border border-slate-200 text-center text-sm sm:text-base font-bold text-slate-900 transition cursor-pointer';
      btn.textContent = card.kr;
      btn.addEventListener('click', () => handleMatchTap('kr', card.id, btn));
      els.matchColKr.appendChild(btn);
    });

    enList.forEach((card) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.cardId = card.id;
      btn.className =
        'w-full p-3.5 rounded-xl bg-white hover:bg-purple-50/70 border border-slate-200 text-center text-xs sm:text-sm font-semibold text-slate-800 transition cursor-pointer';
      btn.textContent = card.en;
      btn.addEventListener('click', () => handleMatchTap('en', card.id, btn));
      els.matchColEn.appendChild(btn);
    });
  }

  function handleMatchTap(side, cardId, btnEl) {
    if (state.matchMatchedIds.has(cardId)) return;

    if (!state.matchStartTime) {
      state.matchStartTime = performance.now();
      state.matchTimerInterval = setInterval(() => {
        const elapsed = (performance.now() - state.matchStartTime) / 1000;
        if (els.matchTimerBadge) els.matchTimerBadge.textContent = `⏱️ ${elapsed.toFixed(1)}s`;
      }, 100);
    }

    if (side === 'kr') {
      els.matchColKr?.querySelectorAll('button').forEach((b) => {
        if (!state.matchMatchedIds.has(b.dataset.cardId)) {
          b.classList.remove('border-indigo-600', 'bg-indigo-50');
        }
      });
      state.matchSelectedKr = { cardId, btnEl };
      btnEl.classList.add('border-indigo-600', 'bg-indigo-50');
    } else {
      els.matchColEn?.querySelectorAll('button').forEach((b) => {
        if (!state.matchMatchedIds.has(b.dataset.cardId)) {
          b.classList.remove('border-purple-600', 'bg-purple-50');
        }
      });
      state.matchSelectedEn = { cardId, btnEl };
      btnEl.classList.add('border-purple-600', 'bg-purple-50');
    }

    if (state.matchSelectedKr && state.matchSelectedEn) {
      const krSel = state.matchSelectedKr;
      const enSel = state.matchSelectedEn;
      state.matchSelectedKr = null;
      state.matchSelectedEn = null;

      if (krSel.cardId === enSel.cardId) {
        state.matchMatchedIds.add(krSel.cardId);
        [krSel.btnEl, enSel.btnEl].forEach((b) => {
          b.disabled = true;
          b.className =
            'w-full p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-center text-xs sm:text-sm font-bold text-emerald-700 opacity-65';
        });

        if (els.matchPairsBadge) {
          els.matchPairsBadge.textContent = `Matched: ${state.matchMatchedIds.size} / ${state.matchPairs.length}`;
        }

        if (state.matchMatchedIds.size === state.matchPairs.length) {
          clearInterval(state.matchTimerInterval);
          state.matchTimerInterval = null;
          const totalSec = (performance.now() - state.matchStartTime) / 1000;
          const deck = getActiveDeck();
          if (deck) {
            const prevBest = state.matchBestTimes[deck.id];
            if (!prevBest || totalSec < prevBest) {
              state.matchBestTimes[deck.id] = totalSec;
              saveState();
            }
          }
          awardStudyXp(25, 'Speed Match Complete');
          els.matchBoardContainer?.classList.add('hidden');
          els.matchSummaryContainer?.classList.remove('hidden');
          if (els.matchFinalTimeText) {
            els.matchFinalTimeText.textContent = `Completed ${state.matchPairs.length} pairs in ${totalSec.toFixed(1)}s!`;
          }
        }
      } else {
        [krSel.btnEl, enSel.btnEl].forEach((b) => {
          b.classList.add('border-rose-500', 'bg-rose-50');
          setTimeout(() => {
            b.classList.remove('border-rose-500', 'bg-rose-50', 'border-indigo-600', 'bg-indigo-50', 'border-purple-600', 'bg-purple-50');
          }, 350);
        });
      }
    }
  }

  function startTypingTest() {
    if (state.typingTimerInterval) {
      clearInterval(state.typingTimerInterval);
      state.typingTimerInterval = null;
    }

    const deck = getActiveDeck();
    const cards = deck ? (deck.cards || []).filter((c) => c.kr && c.kr.trim()) : [];
    state.typingQueue = cards.length > 0 ? shuffleArray(cards) : [];
    state.typingIndex = 0;
    state.typingStartTime = null;
    state.typingSecondsLeft = 60;
    state.typingCorrectWords = 0;
    state.typingTotalKeystrokes = 0;
    state.typingCorrectKeystrokes = 0;

    els.typingSummaryContainer?.classList.add('hidden');
    els.typingArenaContainer?.classList.remove('hidden');

    if (els.inputTypingBox) {
      els.inputTypingBox.value = '';
      els.inputTypingBox.disabled = state.typingQueue.length === 0;
    }
    if (els.typingTimerBadge) els.typingTimerBadge.textContent = '⏱️ 60s';
    if (els.typingWpmBadge) els.typingWpmBadge.textContent = '⚡ 0 WPM';
    if (els.typingAccBadge) els.typingAccBadge.textContent = '🎯 100% Acc';
    if (els.typingBestBadge) {
      els.typingBestBadge.classList.toggle('hidden', !state.typingBestWpm);
      if (state.typingBestWpm) {
        els.typingBestBadge.textContent = `🏆 Best: ${state.typingBestWpm} WPM`;
      }
    }

    renderTypingView();
    if (state.typingQueue.length > 0) {
      setTimeout(() => els.inputTypingBox?.focus(), 40);
    }
  }

  function renderTypingView() {
    if (state.typingQueue.length === 0) {
      const deck = getActiveDeck();
      const cards = deck ? (deck.cards || []).filter((c) => c.kr && c.kr.trim()) : [];
      if (cards.length > 0) {
        state.typingQueue = shuffleArray(cards);
      }
    }

    if (state.typingQueue.length === 0) {
      if (els.typingTargetKr) els.typingTargetKr.textContent = 'No Korean words in this topic';
      if (els.typingTargetEn) els.typingTargetEn.textContent = 'Switch to another topic or add words in Manage.';
      if (els.typingQueueStrip) els.typingQueueStrip.innerHTML = '';
      return;
    }

    const current = state.typingQueue[state.typingIndex % state.typingQueue.length];
    if (els.typingTargetKr) els.typingTargetKr.textContent = current.kr;
    if (els.typingTargetEn) {
      els.typingTargetEn.textContent = current.note ? `${current.en} (${current.note})` : current.en;
    }

    if (els.typingQueueStrip) {
      els.typingQueueStrip.innerHTML = '';
      const previewCount = Math.min(8, state.typingQueue.length);
      for (let i = 0; i < previewCount; i += 1) {
        const item = state.typingQueue[(state.typingIndex + i) % state.typingQueue.length];
        const chip = document.createElement('span');
        chip.className =
          i === 0
            ? 'font-kr px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold'
            : 'font-kr px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-semibold';
        chip.textContent = item.kr;
        els.typingQueueStrip.appendChild(chip);
      }
    }
  }

  function ensureTypingTimerRunning() {
    if (state.typingStartTime || state.typingQueue.length === 0) return;
    state.typingStartTime = Date.now();
    state.typingTimerInterval = setInterval(() => {
      state.typingSecondsLeft -= 1;
      if (els.typingTimerBadge) {
        els.typingTimerBadge.textContent = `⏱️ ${Math.max(0, state.typingSecondsLeft)}s`;
      }
      const elapsedMin = Math.max(1 / 60, (60 - state.typingSecondsLeft) / 60);
      const wpm = Math.round(state.typingCorrectWords / elapsedMin);
      if (els.typingWpmBadge) els.typingWpmBadge.textContent = `⚡ ${wpm} WPM`;

      if (state.typingSecondsLeft <= 0) {
        finishTypingTest();
      }
    }, 1000);
  }

  function handleTypingInput(forceSubmit = false) {
    if (state.typingQueue.length === 0 || !els.inputTypingBox) return;
    ensureTypingTimerRunning();

    const current = state.typingQueue[state.typingIndex % state.typingQueue.length];
    const target = (current.kr || '').trim();
    const typed = (els.inputTypingBox.value || '').trim();

    if (typed.length > 0) {
      state.typingTotalKeystrokes += 1;
      if (target.startsWith(typed)) {
        state.typingCorrectKeystrokes += 1;
      }
    }

    const acc =
      state.typingTotalKeystrokes > 0
        ? Math.min(100, Math.round((state.typingCorrectKeystrokes / state.typingTotalKeystrokes) * 100))
        : 100;
    if (els.typingAccBadge) els.typingAccBadge.textContent = `🎯 ${acc}% Acc`;

    if (typed === target || (forceSubmit && typed.length > 0)) {
      if (typed === target) {
        state.typingCorrectWords += 1;
      }
      state.typingIndex += 1;
      els.inputTypingBox.value = '';
      renderTypingView();
    }
  }

  function finishTypingTest() {
    if (state.typingTimerInterval) {
      clearInterval(state.typingTimerInterval);
      state.typingTimerInterval = null;
    }
    const wpm = state.typingCorrectWords;
    const acc =
      state.typingTotalKeystrokes > 0
        ? Math.min(100, Math.round((state.typingCorrectKeystrokes / state.typingTotalKeystrokes) * 100))
        : 100;

    let isNewRecord = false;
    if (wpm > state.typingBestWpm) {
      state.typingBestWpm = wpm;
      isNewRecord = true;
      saveState();
    }

    if (wpm > 0) {
      awardStudyXp(Math.min(40, wpm * 2), `Typing Test (${wpm} WPM)`);
    }

    els.typingArenaContainer?.classList.add('hidden');
    els.typingSummaryContainer?.classList.remove('hidden');
    if (els.typingResultWpm) els.typingResultWpm.textContent = `${wpm} WPM`;
    if (els.typingResultWords) els.typingResultWords.textContent = String(state.typingCorrectWords);
    if (els.typingResultAcc) els.typingResultAcc.textContent = `${acc}%`;
    if (els.typingResultRecordMsg) {
      els.typingResultRecordMsg.textContent = isNewRecord
        ? `🎉 New Personal Record: ${wpm} WPM!`
        : `Personal Best: ${state.typingBestWpm} WPM`;
    }
  }

  function renderManageView() {
    const deck = getActiveDeck();
    if (!deck || !els.manageCardsList) return;
    const cards = deck.cards || [];
    els.manageCardsList.innerHTML = '';

    if (cards.length === 0) {
      els.manageCardsList.innerHTML =
        '<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">No items in this topic yet. Add one above or paste a bulk list!</div>';
      return;
    }

    cards.forEach((card) => {
      const row = document.createElement('div');
      row.className =
        'bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3';
      row.innerHTML = `
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2 flex-wrap">
            <p class="font-kr text-sm sm:text-base font-bold text-slate-900">${escapeHtml(card.kr)}</p>
            ${
              card.mastered
                ? '<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">✓ Mastered</span>'
                : ''
            }
          </div>
          <p class="text-xs sm:text-sm text-slate-600">${escapeHtml(card.en)}${
        card.note ? ` <span class="text-slate-400">• ${escapeHtml(card.note)}</span>` : ''
      }</p>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" data-action="speak" class="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs cursor-pointer" title="Listen">🐇</button>
          <button type="button" data-action="delete" class="w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer" title="Delete">✕</button>
        </div>
      `;

      row.querySelector('[data-action="speak"]')?.addEventListener('click', () => {
        speakKorean(card.kr, 1.0);
      });
      row.querySelector('[data-action="delete"]')?.addEventListener('click', () => {
        deck.cards = deck.cards.filter((c) => c.id !== card.id);
        saveState();
        renderAll();
      });

      els.manageCardsList.appendChild(row);
    });
  }

  function initGrammarTestView() {
    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const wordDecks = state.decks.filter((d) => (d.category || 'main-words') === 'main-words');

    if (els.selectGrammarPractice) {
      els.selectGrammarPractice.innerHTML = '<option value="all">All Grammar Topics (Mixed)</option>';
      grammarDecks.forEach((d) => {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = `${d.title} (${(d.cards || []).length})`;
        els.selectGrammarPractice.appendChild(opt);
      });
      els.selectGrammarPractice.value = state.grammarSelectedGrammarDeckId;
    }

    if (els.selectWordSourceDeck) {
      els.selectWordSourceDeck.innerHTML = '<option value="all">All Word Topics (Mixed)</option>';
      wordDecks.forEach((d) => {
        const opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = `${d.title} (${(d.cards || []).length})`;
        els.selectWordSourceDeck.appendChild(opt);
      });
      els.selectWordSourceDeck.value = state.grammarSelectedWordDeckId;
    }

    if (!state.grammarCurrentPrompt) {
      generateNewGrammarSentencePrompt();
    }
  }

  function generateNewGrammarSentencePrompt() {
    const engine = window.KoreanGrammarEngine;
    if (!engine) return;

    const grammarDecks = state.decks.filter((d) => d.category === 'main-grammar');
    const chosenGramDecks =
      state.grammarSelectedGrammarDeckId === 'all'
        ? grammarDecks
        : grammarDecks.filter((d) => d.id === state.grammarSelectedGrammarDeckId);

    const grammarPool = [];
    chosenGramDecks.forEach((deck) => {
      (deck.cards || []).forEach((card) => {
        grammarPool.push({ deck, card });
      });
    });

    if (grammarPool.length === 0) {
      showToast('Add grammar rules first');
      return;
    }

    const wordDecks = state.decks.filter((d) => (d.category || 'main-words') === 'main-words');
    const allWordCards = [];
    const primaryWordCards = [];
    let selectedDeckTitle = 'All Words';

    wordDecks.forEach((deck) => {
      const tagged = (deck.cards || []).map((c) => ({ ...c, _deckTitle: deck.title }));
      allWordCards.push(...tagged);
      if (state.grammarSelectedWordDeckId === 'all' || deck.id === state.grammarSelectedWordDeckId) {
        primaryWordCards.push(...tagged);
        if (deck.id === state.grammarSelectedWordDeckId) selectedDeckTitle = deck.title;
      }
    });

    const promptObj = engine.buildSentencePrompt(
      grammarPool,
      primaryWordCards.length > 0 ? primaryWordCards : allWordCards,
      allWordCards,
      selectedDeckTitle
    );

    state.grammarCurrentPrompt = promptObj;
    state.grammarPracticeActive = true;

    if (els.promptGrammarBadge) {
      els.promptGrammarBadge.textContent = `📐 ${promptObj.grammarDeckTitle}`;
    }
    if (els.promptVocabPills) {
      els.promptVocabPills.innerHTML = '';
      (promptObj.usedWords || []).forEach((w) => {
        const pill = document.createElement('span');
        pill.className = 'px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-semibold';
        pill.textContent = w;
        els.promptVocabPills.appendChild(pill);
      });
    }
    if (els.grammarEnglishPrompt) els.grammarEnglishPrompt.textContent = promptObj.englishSentence;
    if (els.grammarPatternHint) {
      els.grammarPatternHint.textContent = `Target pattern: ${promptObj.grammarPattern}`;
    }
    if (els.inputKoreanAnswer) {
      els.inputKoreanAnswer.value = '';
      setTimeout(() => els.inputKoreanAnswer?.focus(), 40);
    }
    els.grammarFeedbackBox?.classList.add('hidden');
    els.btnFinishGrammarPractice?.classList.remove('hidden');
  }

  function checkCurrentGrammarTranslation() {
    const engine = window.KoreanGrammarEngine;
    const promptObj = state.grammarCurrentPrompt;
    if (!engine || !promptObj) return;

    const userInput = els.inputKoreanAnswer?.value || '';
    const evalRes = engine.evaluateUserKoreanTranslation(promptObj, userInput);

    state.grammarCheckedCount += 1;
    if (evalRes.allCorrect) {
      state.grammarCorrectCount += 1;
      awardStudyXp(20, 'Sentence Translation Passed');
    }

    if (els.grammarTestScore) {
      els.grammarTestScore.textContent = `📊 ${state.grammarCorrectCount} / ${state.grammarCheckedCount} passed`;
    }

    if (els.grammarFeedbackBox) {
      els.grammarFeedbackBox.classList.remove('hidden', 'bg-emerald-50/70', 'border-emerald-200', 'bg-amber-50/70', 'border-amber-200');
      if (evalRes.allCorrect) {
        els.grammarFeedbackBox.classList.add('bg-emerald-50/70', 'border-emerald-200');
      } else {
        els.grammarFeedbackBox.classList.add('bg-amber-50/70', 'border-amber-200');
      }
    }

    if (els.feedbackStatusBadge) {
      els.feedbackStatusBadge.textContent = evalRes.allCorrect
        ? '✓ Natural & Accurate!'
        : '💡 Compare with Model Answer';
      els.feedbackStatusBadge.className = evalRes.allCorrect
        ? 'text-xs font-bold px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800'
        : 'text-xs font-bold px-3 py-1 rounded-lg bg-amber-100 text-amber-800';
    }

    if (els.feedbackGrammarRule) {
      els.feedbackGrammarRule.textContent = promptObj.grammarPattern;
    }

    if (els.feedbackDiagnosticsList) {
      els.feedbackDiagnosticsList.innerHTML = '';
      evalRes.diagnostics.forEach((d) => {
        const line = document.createElement('p');
        line.className = d.ok ? 'text-emerald-700 font-medium' : 'text-amber-800 font-medium';
        line.textContent = `${d.ok ? '✓' : '•'} ${d.text}`;
        els.feedbackDiagnosticsList.appendChild(line);
      });
    }

    if (els.feedbackModelKorean) els.feedbackModelKorean.textContent = promptObj.modelKorean;
    if (els.feedbackModelBreakdown) {
      els.feedbackModelBreakdown.textContent = promptObj.grammarExample
        ? `Example: ${promptObj.grammarExample}`
        : '';
    }
  }

  function getActiveKeyboardTargetInput() {
    if (state.mode === 'typing') return els.inputTypingBox;
    if (state.mode === 'grammar-test') return els.inputKoreanAnswer;
    return null;
  }

  function handleVirtualHangulAction(keyObj) {
    const targetInput = getActiveKeyboardTargetInput();
    if (!targetInput) return;

    if (keyObj.isAction === 'shift') {
      state.kbdShift = !state.kbdShift;
      renderAllHangulKeyboards();
      return;
    }

    if (keyObj.isAction === 'backspace') {
      targetInput.value = backspaceHangul(targetInput.value);
    } else if (keyObj.isAction === 'space') {
      if (state.mode === 'typing') {
        handleTypingInput(true);
        return;
      }
      targetInput.value += ' ';
    } else if (keyObj.isAction === 'submit') {
      if (state.mode === 'typing') {
        handleTypingInput(true);
      } else if (state.mode === 'grammar-test') {
        checkCurrentGrammarTranslation();
      }
      return;
    } else if (keyObj.kr) {
      targetInput.value = appendHangulJamo(targetInput.value, keyObj.kr);
      if (state.kbdShift) {
        state.kbdShift = false;
        renderAllHangulKeyboards();
      }
    }

    if (state.mode === 'typing') {
      handleTypingInput(false);
    }
  }

  function mountHangulKeyboard(containerEl, isVisible) {
    if (!containerEl) return;
    containerEl.classList.toggle('hidden', !isVisible);
    if (!isVisible) return;

    const rows = state.kbdShift ? KEYBOARD_ROWS_SHIFT : KEYBOARD_ROWS_NORMAL;
    containerEl.innerHTML = '';

    const wrapper = document.createElement('div');
    wrapper.className = 'p-2.5 sm:p-3 rounded-2xl bg-slate-100 border border-slate-200/90 space-y-1.5 select-none';

    rows.forEach((row) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'flex items-center justify-center gap-1 sm:gap-1.5';

      row.forEach((keyObj) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.kbdCode = keyObj.code;
        const isShiftActive = keyObj.isAction === 'shift' && state.kbdShift;
        btn.className = `${
          keyObj.wide ? 'px-2.5 sm:px-3.5' : 'flex-1 max-w-[44px]'
        } h-10 sm:h-11 rounded-xl border text-center flex flex-col items-center justify-center transition cursor-pointer ${
          isShiftActive
            ? 'bg-indigo-600 border-indigo-700 text-white font-bold'
            : 'bg-white hover:bg-indigo-50 border-slate-200 text-slate-900 shadow-2xs'
        }`;

        if (keyObj.isAction) {
          btn.innerHTML = `<span class="text-xs font-bold">${escapeHtml(keyObj.kr)}</span>`;
        } else {
          btn.innerHTML = `
            <span class="kbd-kr font-kr text-sm sm:text-base font-extrabold leading-none">${escapeHtml(keyObj.kr)}</span>
            <span class="kbd-en text-[9px] font-semibold text-slate-400 leading-none mt-0.5">${escapeHtml(keyObj.en)}</span>
          `;
        }

        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          btn.classList.add('kbd-key-active');
          handleVirtualHangulAction(keyObj);
          setTimeout(() => btn.classList.remove('kbd-key-active'), 160);
        });

        rowEl.appendChild(btn);
      });

      wrapper.appendChild(rowEl);
    });

    const bottomRow = document.createElement('div');
    bottomRow.className = 'flex items-center justify-center gap-1.5 pt-0.5';

    const spaceBtn = document.createElement('button');
    spaceBtn.type = 'button';
    spaceBtn.dataset.kbdCode = 'Space';
    spaceBtn.className =
      'flex-1 max-w-xs h-10 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs transition cursor-pointer';
    spaceBtn.textContent = 'Space (띄어쓰기)';
    spaceBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      spaceBtn.classList.add('kbd-key-active');
      handleVirtualHangulAction({ isAction: 'space' });
      setTimeout(() => spaceBtn.classList.remove('kbd-key-active'), 160);
    });

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.dataset.kbdCode = 'Enter';
    submitBtn.className =
      'px-4 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer';
    submitBtn.textContent = 'Submit ↵';
    submitBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      submitBtn.classList.add('kbd-key-active-primary');
      handleVirtualHangulAction({ isAction: 'submit' });
      setTimeout(() => submitBtn.classList.remove('kbd-key-active-primary'), 160);
    });

    bottomRow.appendChild(spaceBtn);
    bottomRow.appendChild(submitBtn);
    wrapper.appendChild(bottomRow);
    containerEl.appendChild(wrapper);
  }

  function renderAllHangulKeyboards() {
    mountHangulKeyboard(els.typingHangulKeyboard, state.typingKbdVisible);
    mountHangulKeyboard(els.grammarHangulKeyboard, state.grammarKbdVisible);
  }

  function highlightOnScreenKey(code, isDown) {
    if (!code) return;
    document.querySelectorAll(`[data-kbd-code="${code}"]`).forEach((btn) => {
      const cls = code === 'Enter' ? 'kbd-key-active-primary' : 'kbd-key-active';
      btn.classList.toggle(cls, isDown);
    });
  }

  function openTopicModal(deckToEdit) {
    state.editingTopicId = deckToEdit ? deckToEdit.id : null;
    if (els.topicModalTitle) {
      els.topicModalTitle.textContent = deckToEdit ? 'Rename Topic' : 'New Topic';
    }
    if (els.inputTopicEmoji) {
      els.inputTopicEmoji.value = deckToEdit ? deckToEdit.emoji || '📚' : '📚';
    }
    if (els.inputTopicName) {
      els.inputTopicName.value = deckToEdit ? deckToEdit.title || '' : '';
    }
    els.topicModal?.classList.remove('hidden');
    setTimeout(() => els.inputTopicName?.focus(), 40);
  }

  function closeTopicModal() {
    els.topicModal?.classList.add('hidden');
    state.editingTopicId = null;
  }

  function saveTopicModal() {
    const title = (els.inputTopicName?.value || '').trim();
    const emoji = (els.inputTopicEmoji?.value || '📚').trim() || '📚';
    if (!title) {
      showToast('Please enter a topic name');
      return;
    }

    if (state.editingTopicId) {
      const deck = state.decks.find((d) => d.id === state.editingTopicId);
      if (deck) {
        deck.title = title;
        deck.emoji = emoji;
      }
      showToast('Topic updated');
    } else {
      const newDeck = {
        id: `deck-${Date.now()}`,
        category: state.mainCategory,
        emoji,
        title,
        cards: []
      };
      state.decks.push(newDeck);
      state.activeDeckIdByCategory[state.mainCategory] = newDeck.id;
      showToast(`Added "${title}"`);
    }

    closeTopicModal();
    saveState();
    renderAll();
  }

  function deleteActiveTopic() {
    const list = getDecksForCurrentCategory();
    if (list.length <= 1) {
      showToast('Keep at least one topic in this category');
      return;
    }
    const deck = getActiveDeck();
    if (!deck) return;
    state.decks = state.decks.filter((d) => d.id !== deck.id);
    const remaining = getDecksForCurrentCategory();
    state.activeDeckIdByCategory[state.mainCategory] = remaining[0]?.id || '';
    saveState();
    renderAll();
    showToast(`Deleted "${deck.title}"`);
  }

  function exportDecksJson() {
    const blob = new Blob([JSON.stringify(state.decks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deck.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported deck.json');
  }

  function importDecksJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const incoming = Array.isArray(parsed) ? parsed : parsed?.decks;
        if (!Array.isArray(incoming) || incoming.length === 0) {
          showToast('Invalid JSON format');
          return;
        }
        state.decks = incoming.map((d) => ({
          ...d,
          category: d.category || 'main-words',
          cards: Array.isArray(d.cards) ? d.cards : []
        }));
        ensureQuizWordsTabExists();
        saveState();
        renderAll();
        showToast(`Imported ${state.decks.length} topics`);
      } catch (_) {
        showToast('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
  }

  function renderAll() {
    renderHeaderRankBadge();
    renderCategoryHeader();
    renderDeckTabs();
    renderActiveDeckBanner();
    renderModeViews();
    if (state.mode === 'study') renderStudyView();
    if (state.mode === 'manage') renderManageView();
    renderAllHangulKeyboards();
  }

  function bindEvents() {
    els.btnToggleMainCategory?.addEventListener('click', () => {
      if (state.mainCategory === 'main-quiz-words') {
        setMainCategory('main-words');
        return;
      }
      setMainCategory(state.mainCategory === 'main-words' ? 'main-grammar' : 'main-words');
    });

    els.btnOpenQuizWordsPage?.addEventListener('click', () => {
      if (state.mainCategory !== 'main-quiz-words') {
        setMainCategory('main-quiz-words');
      }
    });

    els.btnDataMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      els.dataDropdownPanel?.classList.toggle('hidden');
    });

    els.btnAllTopicsMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      els.allTopicsDropdown?.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!els.dataMenuContainer?.contains(e.target)) {
        els.dataDropdownPanel?.classList.add('hidden');
      }
      if (!els.allTopicsMenuContainer?.contains(e.target)) {
        els.allTopicsDropdown?.classList.add('hidden');
      }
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
      importDecksJsonFile(e.target.files?.[0]);
      e.target.value = '';
    });

    els.btnToggleTheme?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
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
      const name = (els.inputUserNickname?.value || '').trim();
      if (!name) {
        showToast('Please enter a name');
        return;
      }
      const devId = state.userProfile.deviceId || computeDeterministicDeviceId();
      state.userProfile.deviceId = devId;
      state.userProfile.name = name;
      state.userProfile.hasCustomName = true;
      writeSavedDeviceRegistration({
        deviceId: devId,
        name,
        registered: true,
        registeredAt: Date.now()
      });
      saveState();
      renderHeaderRankBadge();
      renderRankingModal();
      pushDeviceScoreLive();
      showToast('Saved device name');
    });

    els.btnSaveWelcomeUserName?.addEventListener('click', submitWelcomeDeviceName);
    els.inputWelcomeUserName?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitWelcomeDeviceName();
      }
    });

    els.btnScrollTabsLeft?.addEventListener('click', () => {
      els.deckTabsBar?.scrollBy({ left: -220, behavior: 'smooth' });
    });
    els.btnScrollTabsRight?.addEventListener('click', () => {
      els.deckTabsBar?.scrollBy({ left: 220, behavior: 'smooth' });
    });
    els.btnAddTopic?.addEventListener('click', () => openTopicModal(null));
    els.btnRenameDeck?.addEventListener('click', () => {
      const deck = getActiveDeck();
      if (deck) openTopicModal(deck);
    });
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

    els.flashcardInner?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      flipStudyCard();
    });

    let touchStartX = 0;
    let touchStartY = 0;
    els.flashcardStage?.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches || !e.touches[0]) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    els.flashcardStage?.addEventListener(
      'touchend',
      (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          stepStudyCard(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    const speakCurrentCard = (rate) => {
      const card = getCurrentStudyCard();
      if (card?.kr) speakKorean(card.kr, rate);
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

    els.btnPrevCard?.addEventListener('click', () => stepStudyCard(-1));
    els.btnNextCard?.addEventListener('click', () => stepStudyCard(1));
    els.btnToggleMastered?.addEventListener('click', toggleCurrentCardMastered);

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
      if (state.typingQueue.length > 0) {
        const cur = state.typingQueue[state.typingIndex % state.typingQueue.length];
        if (cur?.kr) speakKorean(cur.kr, 1.0);
      }
    });
    els.inputTypingBox?.addEventListener('input', () => handleTypingInput(false));
    els.inputTypingBox?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleTypingInput(true);
      }
    });

    els.btnToggleTypingKbd?.addEventListener('click', () => {
      state.typingKbdVisible = !state.typingKbdVisible;
      renderAllHangulKeyboards();
    });
    els.btnToggleGrammarKbd?.addEventListener('click', () => {
      state.grammarKbdVisible = !state.grammarKbdVisible;
      renderAllHangulKeyboards();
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
      renderAll();
      showToast('Added item');
    });

    els.btnToggleBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.toggle('hidden');
    });
    els.btnCloseBulkAdd?.addEventListener('click', () => {
      els.bulkAddPanel?.classList.add('hidden');
    });
    els.btnSubmitBulkList?.addEventListener('click', () => {
      const deck = getActiveDeck();
      if (!deck) return;
      const lines = (els.textareaBulkList?.value || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const existingKr = new Set((deck.cards || []).map((c) => (c.kr || '').trim()));
      let addedCount = 0;

      lines.forEach((line) => {
        const parts = line.split(/\s+-\s+|\t/);
        if (parts.length < 2) return;
        const kr = parts[0].trim();
        const en = parts[1].trim();
        const note = parts.slice(2).join(' - ').trim();
        if (!kr || !en || existingKr.has(kr)) return;
        existingKr.add(kr);
        deck.cards.push({
          id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          kr,
          en,
          note,
          mastered: false
        });
        addedCount += 1;
      });

      if (els.textareaBulkList) els.textareaBulkList.value = '';
      els.bulkAddPanel?.classList.add('hidden');
      saveState();
      renderAll();
      showToast(`Added ${addedCount} new item(s)`);
    });

    els.selectGrammarPractice?.addEventListener('change', (e) => {
      state.grammarSelectedGrammarDeckId = e.target.value || 'all';
      generateNewGrammarSentencePrompt();
    });
    els.selectWordSourceDeck?.addEventListener('change', (e) => {
      state.grammarSelectedWordDeckId = e.target.value || 'all';
      generateNewGrammarSentencePrompt();
    });
    els.btnGenerateSentence?.addEventListener('click', generateNewGrammarSentencePrompt);
    els.btnNextGrammarPrompt?.addEventListener('click', generateNewGrammarSentencePrompt);
    els.btnCheckKoreanAnswer?.addEventListener('click', checkCurrentGrammarTranslation);
    els.btnClearKoreanInput?.addEventListener('click', () => {
      if (els.inputKoreanAnswer) {
        els.inputKoreanAnswer.value = '';
        els.inputKoreanAnswer.focus();
      }
    });
    els.btnSpeakModelSlow?.addEventListener('click', () => {
      if (state.grammarCurrentPrompt?.modelKorean) {
        speakKorean(state.grammarCurrentPrompt.modelKorean, 0.45);
      }
    });
    els.btnSpeakModelFast?.addEventListener('click', () => {
      if (state.grammarCurrentPrompt?.modelKorean) {
        speakKorean(state.grammarCurrentPrompt.modelKorean, 1.0);
      }
    });
    els.btnFinishGrammarPractice?.addEventListener('click', () => {
      state.grammarPracticeActive = false;
      els.btnFinishGrammarPractice?.classList.add('hidden');
      showToast(`Session summary: ${state.grammarCorrectCount}/${state.grammarCheckedCount} passed`);
    });
    els.inputKoreanAnswer?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        checkCurrentGrammarTranslation();
      }
    });

    document.addEventListener('keydown', (e) => {
      const isTypingOrGrammar = state.mode === 'typing' || state.mode === 'grammar-test';
      const activeTag = document.activeElement?.tagName;
      const inOtherInput =
        (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') &&
        document.activeElement !== els.inputTypingBox &&
        document.activeElement !== els.inputKoreanAnswer;

      if (inOtherInput) return;

      if (isTypingOrGrammar && !e.ctrlKey && !e.metaKey && !e.altKey) {
        highlightOnScreenKey(e.code, true);

        if (e.key === 'Shift') {
          if (!state.kbdShift) {
            state.kbdShift = true;
            renderAllHangulKeyboards();
          }
          return;
        }

        const rows = state.kbdShift || e.shiftKey ? KEYBOARD_ROWS_SHIFT : KEYBOARD_ROWS_NORMAL;
        const flatKeys = rows.flat();
        const matched = flatKeys.find((k) => k.code === e.code && !k.isAction);

        if (matched) {
          e.preventDefault();
          const targetInput = getActiveKeyboardTargetInput();
          if (targetInput) {
            targetInput.focus();
            targetInput.value = appendHangulJamo(targetInput.value, matched.kr);
            if (state.mode === 'typing') handleTypingInput(false);
          }
          return;
        }

        if (e.code === 'Backspace') {
          const targetInput = getActiveKeyboardTargetInput();
          if (targetInput && document.activeElement !== targetInput) {
            e.preventDefault();
            targetInput.focus();
            targetInput.value = backspaceHangul(targetInput.value);
            if (state.mode === 'typing') handleTypingInput(false);
          }
          return;
        }
      }

      if (state.mode === 'study' && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
        if (e.code === 'Space') {
          e.preventDefault();
          flipStudyCard();
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          stepStudyCard(1);
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          stepStudyCard(-1);
        }
      }
    });

    document.addEventListener('keyup', (e) => {
      highlightOnScreenKey(e.code, false);
      if (e.key === 'Shift' && state.kbdShift) {
        state.kbdShift = false;
        renderAllHangulKeyboards();
      }
    });

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(LIVE_BROADCAST_CHANNEL);
        bc.onmessage = (event) => {
          const data = event?.data;
          if (data && data.type === 'SCORE_UPDATE' && data.payload?.deviceId) {
            const prev = state.remoteUsers[data.payload.deviceId];
            if (!prev || (data.payload.updatedAt || 0) >= (prev.updatedAt || 0)) {
              state.remoteUsers[data.payload.deviceId] = data.payload;
              saveState();
              if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
                renderRankingModal();
              }
            }
          }
        };
      }
    } catch (_) {
      // Ignore BroadcastChannel errors
    }

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && typeof parsed.remoteUsers === 'object') {
            state.remoteUsers = consolidateAllDeviceEntries({
              ...state.remoteUsers,
              ...parsed.remoteUsers
            });
            if (els.rankingModal && !els.rankingModal.classList.contains('hidden')) {
              renderRankingModal();
            }
          }
        } catch (_) {
          // Ignore parse errors
        }
      }
    });
  }

  function init() {
    try {
      cacheElements();
      loadState();
      applyTheme();
      bindEvents();
      setMode(state.mode || 'study');
      renderAll();
      checkFirstTimeDeviceOnboarding();
      syncFromGitHub(true);
      startLiveStreamListener();
      pushDeviceScoreLive().then(() => pullLiveScoresFromCloud(false));
      setInterval(() => {
        pullLiveScoresFromCloud(false);
      }, 15000);
    } catch (err) {
      console.error('Hangul Studio init error:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
