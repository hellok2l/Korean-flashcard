(function (global) {
  'use strict';

  function containsHangul(str) {
    return /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/.test(String(str || ''));
  }

  function containsLatin(str) {
    return /[a-zA-Z]/.test(String(str || ''));
  }

  function cleanEnglishMeaning(rawEn) {
    if (!rawEn) return '';
    const cleaned = String(rawEn)
      .split('/')[0]
      .replace(/\(.*?\)/g, '')
      .replace(/^to\s+/i, '')
      .trim();
    if (containsHangul(cleaned)) return '';
    return cleaned;
  }

  function hasFinalConsonant(koreanWord) {
    if (!koreanWord) return false;
    const trimmed = koreanWord.trim();
    const lastChar = trimmed.charCodeAt(trimmed.length - 1);
    if (lastChar < 0xac00 || lastChar > 0xd7a3) return false;
    return (lastChar - 0xac00) % 28 !== 0;
  }

  function applyTopicParticle(noun) {
    return noun + (hasFinalConsonant(noun) ? '은' : '는');
  }

  function applySubjectParticle(noun) {
    return noun + (hasFinalConsonant(noun) ? '이' : '가');
  }

  function applyObjectParticle(noun) {
    return noun + (hasFinalConsonant(noun) ? '을' : '를');
  }

  function applyPlaceParticle(place, isActionLocation) {
    return place + (isActionLocation ? '에서' : '에');
  }

  function conjugatePolitePresent(baseForm) {
    const w = (baseForm || '').trim();
    const IRREGULAR_PRESENT = {
      좋다: '좋아요',
      나쁘다: '나빠요',
      예쁘다: '예뻐요',
      기쁘다: '기뻐요',
      슬프다: '슬퍼요',
      맛있다: '맛있어요',
      달다: '달아요',
      맵다: '매워요',
      짜다: '짜요',
      쓰다: '써요',
      시다: '셔요',
      덥다: '더워요',
      춥다: '추워요',
      밝다: '밝아요',
      어둡다: '어두워요',
      크다: '커요',
      작다: '작아요',
      많다: '많아요',
      적다: '적어요',
      길다: '길어요',
      짧다: '짧아요',
      높다: '높아요',
      낮다: '낮아요',
      넓다: '넓어요',
      좁다: '좁아요',
      무겁다: '무거워요',
      가볍다: '가벼워요',
      비싸다: '비싸요',
      싸다: '싸요',
      빠르다: '빨라요',
      느리다: '느려요',
      어렵다: '어려워요',
      쉽다: '쉬워요',
      바쁘다: '바빠요',
      아프다: '아파요',
      배고프다: '배고파요',
      빨갛다: '빨개요',
      파랗다: '파래요',
      노랗다: '노래요',
      까맣다: '까매요',
      하얗다: '하얘요',
      가다: '가요',
      오다: '와요',
      먹다: '먹어요',
      마시다: '마셔요',
      보다: '봐요'
    };
    if (IRREGULAR_PRESENT[w]) return IRREGULAR_PRESENT[w];
    if (w.endsWith('하다')) return w.slice(0, -2) + '해요';
    if (w.endsWith('다')) {
      const stem = w.slice(0, -1);
      const lastCode = stem.charCodeAt(stem.length - 1);
      if (lastCode >= 0xac00 && lastCode <= 0xd7a3) {
        const medial = Math.floor(((lastCode - 0xac00) % 588) / 28);
        const final = (lastCode - 0xac00) % 28;
        if (medial === 18 && final === 0) {
          const initial = Math.floor((lastCode - 0xac00) / 588);
          let prevIsBright = false;
          if (stem.length >= 2) {
            const prevCode = stem.charCodeAt(stem.length - 2);
            if (prevCode >= 0xac00 && prevCode <= 0xd7a3) {
              const prevMedial = Math.floor(((prevCode - 0xac00) % 588) / 28);
              prevIsBright = prevMedial === 0 || prevMedial === 8;
            }
          }
          const newMedial = prevIsBright ? 0 : 4;
          const contracted = String.fromCharCode(0xac00 + initial * 588 + newMedial * 28);
          return stem.slice(0, -1) + contracted + '요';
        }
        return stem + (medial === 0 || medial === 8 ? '아요' : '어요');
      }
      return stem + '어요';
    }
    return w;
  }

  function conjugateCopulaPresent(noun) {
    return noun + (hasFinalConsonant(noun) ? '이에요' : '예요');
  }

  function conjugateCopulaPast(noun) {
    return noun + (hasFinalConsonant(noun) ? '이었어요' : '였어요');
  }

  function conjugateCopulaFuture(noun) {
    return noun + '일 거예요';
  }

  function inflectKoreanPredicate(politePresent, tense) {
    if (tense === 'present') return politePresent;
    if (tense === 'past') {
      if (politePresent.endsWith('해요')) return politePresent.slice(0, -2) + '했어요';
      if (politePresent.endsWith('아요')) return politePresent.slice(0, -2) + '았어요';
      if (politePresent.endsWith('어요')) return politePresent.slice(0, -2) + '었어요';
      if (politePresent.endsWith('애요')) return politePresent.slice(0, -2) + '앴어요';
      if (politePresent.endsWith('얘요')) return politePresent.slice(0, -2) + '얬어요';
      if (politePresent.endsWith('와요')) return politePresent.slice(0, -2) + '왔어요';
      if (politePresent.endsWith('봐요')) return politePresent.slice(0, -2) + '봤어요';
      if (politePresent.endsWith('셔요')) return politePresent.slice(0, -2) + '셨어요';
      if (politePresent.endsWith('려요')) return politePresent.slice(0, -2) + '렸어요';
      if (politePresent.endsWith('예요')) return politePresent.slice(0, -2) + '였어요';
      return politePresent;
    }

    const FUTURE_MAP = {
      가요: '갈 거예요',
      와요: '올 거예요',
      공부해요: '공부할 거예요',
      읽어요: '읽을 거예요',
      마셔요: '마실 거예요',
      먹어요: '먹을 거예요',
      만나요: '만날 거예요',
      산책해요: '산책할 거예요',
      운동해요: '운동할 거예요',
      찍어요: '찍을 거예요',
      해요: '할 거예요',
      수영해요: '수영할 거예요',
      쉬어요: '쉴 거예요',
      사요: '살 거예요',
      쇼핑해요: '쇼핑할 거예요',
      봐요: '볼 거예요',
      불러요: '부를 거예요',
      일해요: '일할 거예요',
      요리해요: '요리할 거예요',
      기다려요: '기다릴 거예요',
      좋아요: '좋을 거예요',
      예뻐요: '예쁠 거예요',
      맛있어요: '맛있을 거예요',
      달아요: '달 거예요',
      매워요: '매울 거예요',
      더워요: '더울 거예요',
      추워요: '추울 거예요',
      바빠요: '바쁠 거예요',
      재미있어요: '재미있을 거예요',
      넓어요: '넓을 거예요',
      좁아요: '좁을 거예요'
    };
    if (FUTURE_MAP[politePresent]) return FUTURE_MAP[politePresent];
    if (politePresent.endsWith('해요')) return politePresent.slice(0, -2) + '할 거예요';
    if (politePresent.endsWith('아요') || politePresent.endsWith('어요')) {
      const stem = politePresent.slice(0, -2);
      return stem + (hasFinalConsonant(stem) ? '을 거예요' : 'ㄹ 거예요');
    }
    return politePresent + '일 거예요';
  }

  function inflectEnglishAction(baseEn, tense) {
    if (tense === 'future') return `will ${baseEn}`;
    if (tense === 'present') return baseEn;
    const PAST_EN = {
      'go to': 'went to',
      'study Korean': 'studied Korean',
      'read a book': 'read a book',
      'drink coffee': 'drank coffee',
      'eat bread': 'ate bread',
      'meet a friend': 'met a friend',
      'eat lunch': 'ate lunch',
      'eat Korean food': 'ate Korean food',
      'take a walk': 'took a walk',
      exercise: 'exercised',
      'take photos': 'took photos',
      'play soccer': 'played soccer',
      swim: 'swam',
      rest: 'rested',
      'buy fruit': 'bought fruit',
      shop: 'shopped',
      'buy a book': 'bought a book',
      'watch a movie': 'watched a movie',
      'look at art': 'looked at art',
      'sing songs': 'sang songs',
      work: 'worked',
      'watch TV': 'watched TV',
      'cook dinner': 'cooked dinner',
      'see a doctor': 'saw a doctor',
      'buy medicine': 'bought medicine',
      'wait for a friend': 'waited for a friend',
      'buy a ticket': 'bought a ticket',
      'exchange money': 'exchanged money',
      'send a package': 'sent a package',
      'cut my hair': 'cut my hair'
    };
    return PAST_EN[baseEn] || `${baseEn}ed`;
  }

  function pickRandomItem(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function classifyWordCard(card, deckTitle = '') {
    const kr = (card.kr || '').trim();
    const en = cleanEnglishMeaning(card.en || '').toLowerCase();
    const dTitle = (deckTitle || '').toLowerCase();

    const isTasteDeck = /taste|flavor|맛/.test(dTitle);
    const isColorDeck = /color|colour|색/.test(dTitle);
    const isTimeDeck = /time|date|시간|날짜/.test(dTitle);
    const isFreqDeck = /frequency|빈도/.test(dTitle);

    const isAdjective =
      (kr.endsWith('다') && !kr.endsWith('하다') ? true : kr.endsWith('하다')) &&
      !/가다|오다|먹다|마시다|공부하다|일하다|운동하다|보다/.test(kr);

    if (isTasteDeck) return { role: isAdjective ? 'taste_adj' : 'taste_noun', card, en };
    if (isColorDeck) return { role: isAdjective ? 'color_adj' : 'color_noun', card, en };
    if (
      isTimeDeck ||
      /오늘|내일|어제|모레|그저께|글피|주말|평일|주중|매일|매주|매달|매년|새벽|아침|오전|정오|낮|오후|저녁|밤|자정|지금|방금|아까|나중에|곧|이번|지난|다음|다다음|올해|작년|내년|내후년|시간|날짜|달력/.test(kr)
    ) {
      return { role: 'time', card, en };
    }
    if (/^(봄|여름|가을|겨울)$/.test(kr)) return { role: 'season', card, en };
    if (
      isFreqDeck ||
      /항상|늘|언제나|자주|종종|흔히|보통|주로|대개|대체로|가끔|때때로|간혹|드물게|거의|별로|전혀|절대|결코|매번|자꾸|계속|다시|또/.test(kr)
    ) {
      return { role: 'frequency', card, en };
    }
    if (
      /집|학교|도서관|카페|공원|식당|병원|은행|회사|시장|공항|바다|산|교실|방|역|항구|가게|마트|서점|약국|극장|영화관/.test(kr) ||
      /place|location/.test(dTitle)
    ) {
      return { role: 'place', card, en };
    }
    if (isAdjective) return { role: 'adjective', card, en };
    return { role: 'noun', card, en };
  }

  function formatNaturalTimePhrase(timeCard) {
    const kr = (timeCard?.kr || '오늘').trim();
    const rawEn = cleanEnglishMeaning(timeCard?.en || 'today');

    if (/달력/.test(kr)) return { enPhrase: 'today', krPhrase: '오늘', takesE: false, isMetaNoun: true, metaEn: 'calendar', metaKr: '달력' };
    if (/날짜/.test(kr)) return { enPhrase: 'today', krPhrase: '오늘', takesE: false, isMetaNoun: true, metaEn: 'date', metaKr: '날짜' };
    if (/^시간$/.test(kr)) return { enPhrase: 'today', krPhrase: '오늘', takesE: false, isMetaNoun: true, metaEn: 'time', metaKr: '시간' };

    const TAKES_E_MAP = {
      새벽: { en: 'at dawn', kr: '새벽에' },
      아침: { en: 'in the morning', kr: '아침에' },
      오전: { en: 'in the morning (AM)', kr: '오전에' },
      정오: { en: 'at noon', kr: '정오에' },
      낮: { en: 'during the daytime', kr: '낮에' },
      오후: { en: 'in the afternoon', kr: '오후에' },
      저녁: { en: 'in the evening', kr: '저녁에' },
      밤: { en: 'at night', kr: '밤에' },
      자정: { en: 'at midnight', kr: '자정에' },
      평일: { en: 'on weekdays', kr: '평일에' },
      주중: { en: 'on weekdays', kr: '주중에' },
      주말: { en: 'on the weekend', kr: '주말에' },
      지난주: { en: 'last week', kr: '지난주에', forcedTense: 'past' },
      '이번 주': { en: 'this week', kr: '이번 주에' },
      '다음 주': { en: 'next week', kr: '다음 주에', forcedTense: 'future' },
      '다다음 주': { en: 'the week after next', kr: '다다음 주에', forcedTense: 'future' },
      지난달: { en: 'last month', kr: '지난달에', forcedTense: 'past' },
      '이번 달': { en: 'this month', kr: '이번 달에' },
      '다음 달': { en: 'next month', kr: '다음 달에', forcedTense: 'future' },
      '다다음 달': { en: 'the month after next', kr: '다다음 달에', forcedTense: 'future' }
    };
    if (TAKES_E_MAP[kr]) {
      const entry = TAKES_E_MAP[kr];
      return { enPhrase: entry.en, krPhrase: entry.kr, takesE: true, forcedTense: entry.forcedTense || null };
    }

    const NO_E_MAP = {
      '그저께 / 그제': { en: 'the day before yesterday', kr: '그저께', forcedTense: 'past' },
      그저께: { en: 'the day before yesterday', kr: '그저께', forcedTense: 'past' },
      어제: { en: 'yesterday', kr: '어제', forcedTense: 'past' },
      오늘: { en: 'today', kr: '오늘' },
      내일: { en: 'tomorrow', kr: '내일', forcedTense: 'future' },
      모레: { en: 'the day after tomorrow', kr: '모레', forcedTense: 'future' },
      글피: { en: 'three days from today', kr: '글피', forcedTense: 'future' },
      작년: { en: 'last year', kr: '작년', forcedTense: 'past' },
      올해: { en: 'this year', kr: '올해' },
      내년: { en: 'next year', kr: '내년', forcedTense: 'future' },
      내후년: { en: 'the year after next', kr: '내후년', forcedTense: 'future' },
      매일: { en: 'every day', kr: '매일' },
      매주: { en: 'every week', kr: '매주' },
      '매달 / 매월': { en: 'every month', kr: '매달' },
      매년: { en: 'every year', kr: '매년' },
      지금: { en: 'now', kr: '지금' },
      방금: { en: 'just now', kr: '방금', forcedTense: 'past' },
      아까: { en: 'earlier', kr: '아까', forcedTense: 'past' },
      나중에: { en: 'later', kr: '나중에', forcedTense: 'future' },
      곧: { en: 'soon', kr: '곧', forcedTense: 'future' }
    };
    if (NO_E_MAP[kr]) {
      const entry = NO_E_MAP[kr];
      return { enPhrase: entry.en, krPhrase: entry.kr, takesE: false, forcedTense: entry.forcedTense || null };
    }

    return { enPhrase: rawEn || 'today', krPhrase: kr, takesE: false };
  }

  function getActivityForPlace(placeKr, placeEn) {
    const key = `${placeKr} ${placeEn}`.toLowerCase();
    const PLACE_ACTIVITIES = [
      {
        match: /도서관|학교|교실|대학교|학원|library|school|classroom|university|academy/,
        options: [
          { en: 'study Korean', kr: '한국어를 공부해요', keyKr: '공부해요' },
          { en: 'read a book', kr: '책을 읽어요', keyKr: '읽어요' }
        ]
      },
      {
        match: /카페|빵집|베이커리|cafe|bakery/,
        options: [
          { en: 'drink coffee', kr: '커피를 마셔요', keyKr: '마셔요' },
          { en: 'eat bread', kr: '빵을 먹어요', keyKr: '먹어요' },
          { en: 'meet a friend', kr: '친구를 만나요', keyKr: '만나요' }
        ]
      },
      {
        match: /식당|음식점|restaurant/,
        options: [
          { en: 'eat lunch', kr: '점심을 먹어요', keyKr: '먹어요' },
          { en: 'eat Korean food', kr: '한국 음식을 먹어요', keyKr: '먹어요' }
        ]
      },
      {
        match: /공원|산|숲|강|호수|park|mountain|forest|river|lake/,
        options: [
          { en: 'take a walk', kr: '산책해요', keyKr: '산책해요' },
          { en: 'exercise', kr: '운동해요', keyKr: '운동해요' },
          { en: 'take photos', kr: '사진을 찍어요', keyKr: '찍어요' }
        ]
      },
      {
        match: /헬스장|체육관|운동장|gym|fitness|field|playground/,
        options: [
          { en: 'exercise', kr: '운동해요', keyKr: '운동해요' },
          { en: 'play soccer', kr: '축구를 해요', keyKr: '해요' }
        ]
      },
      {
        match: /수영장|바다|해변|바닷가|pool|sea|ocean|beach/,
        options: [
          { en: 'swim', kr: '수영해요', keyKr: '수영해요' },
          { en: 'rest', kr: '쉬어요', keyKr: '쉬어요' }
        ]
      },
      {
        match: /마트|슈퍼|백화점|시장|가게|상점|편의점|mart|supermarket|department|market|store|shop/,
        options: [
          { en: 'buy fruit', kr: '과일을 사요', keyKr: '사요' },
          { en: 'shop', kr: '쇼핑해요', keyKr: '쇼핑해요' }
        ]
      },
      {
        match: /서점|bookstore/,
        options: [
          { en: 'buy a book', kr: '책을 사요', keyKr: '사요' },
          { en: 'read a book', kr: '책을 읽어요', keyKr: '읽어요' }
        ]
      },
      {
        match: /영화관|극장|cinema|movie|theater/,
        options: [{ en: 'watch a movie', kr: '영화를 봐요', keyKr: '봐요' }]
      },
      {
        match: /회사|사무실|company|office/,
        options: [{ en: 'work', kr: '일해요', keyKr: '일해요' }]
      },
      {
        match: /집|방|아파트|기숙사|home|house|room|apartment|dormitory/,
        options: [
          { en: 'rest', kr: '쉬어요', keyKr: '쉬어요' },
          { en: 'watch TV', kr: '텔레비전을 봐요', keyKr: '봐요' },
          { en: 'cook dinner', kr: '저녁을 요리해요', keyKr: '요리해요' }
        ]
      },
      {
        match: /공항|역|지하철역|버스 정류장|항구|airport|station|bus stop|port|harbor/,
        options: [
          { en: 'wait for a friend', kr: '친구를 기다려요', keyKr: '기다려요' },
          { en: 'take photos', kr: '사진을 찍어요', keyKr: '찍어요' },
          { en: 'buy a ticket', kr: '표를 사요', keyKr: '사요' }
        ]
      }
    ];

    for (const group of PLACE_ACTIVITIES) {
      if (group.match.test(key)) return pickRandomItem(group.options);
    }

    return pickRandomItem([
      { en: 'meet a friend', kr: '친구를 만나요', keyKr: '만나요' },
      { en: 'take photos', kr: '사진을 찍어요', keyKr: '찍어요' }
    ]);
  }

  function getSubjectForAdjective(adjKr, adjEn) {
    const key = `${adjKr} ${adjEn}`.toLowerCase();
    if (/덥다|춥다|따뜻하다|시원하다|맑다|흐리다|쌀쌀하다|무덥다|습하다|건조하다/.test(key)) {
      return { kr: '날씨', en: 'weather' };
    }
    if (/맛있다|맛없다|달다|맵다|짜다|쓰다|시다|싱겁다|고소하다|담백하다|느끼하다|얼큰하다|달콤하다/.test(key)) {
      return pickRandomItem([
        { kr: '음식', en: 'food' },
        { kr: '김치', en: 'kimchi' },
        { kr: '커피', en: 'coffee' },
        { kr: '케이크', en: 'cake' }
      ]);
    }
    if (/비싸다|싸다|무겁다|가볍다|두껍다|얇다|새롭다|오래되다|깨끗하다|더럽다/.test(key)) {
      return pickRandomItem([
        { kr: '가방', en: 'bag' },
        { kr: '옷', en: 'clothes' },
        { kr: '책', en: 'book' },
        { kr: '방', en: 'room' }
      ]);
    }
    if (/넓다|좁다|조용하다|시끄럽다|복잡하다|안전하다|위험하다|편하다|불편하다/.test(key)) {
      return pickRandomItem([
        { kr: '도서관', en: 'library' },
        { kr: '카페', en: 'cafe' },
        { kr: '공원', en: 'park' },
        { kr: '방', en: 'room' }
      ]);
    }
    if (/쉽다|어렵다|중요하다|필요하다|가능하다|재미있다|재미없다/.test(key)) {
      return pickRandomItem([
        { kr: '한국어', en: 'Korean' },
        { kr: '숙제', en: 'homework' },
        { kr: '시험', en: 'exam' }
      ]);
    }
    if (/피곤하다|바쁘다|한가하다|행복하다|기쁘다|슬프다|배고프다|목마르다|졸리다|건강하다|친절하다/.test(key)) {
      return { kr: '친구', en: 'my friend', isPerson: true };
    }
    if (/예쁘다|아름답다|멋있다|귀엽다|크다|작다/.test(key)) {
      return pickRandomItem([
        { kr: '꽃', en: 'flower' },
        { kr: '가방', en: 'bag' },
        { kr: '공원', en: 'park' }
      ]);
    }
    return { kr: '날씨', en: 'weather' };
  }

  function buildSentencePrompt(grammarPool, selectedPool, allCards, deckTitle) {
    const chosenGrammar = pickRandomItem(grammarPool);
    const gCard = chosenGrammar.card;
    const gDeck = chosenGrammar.deck;
    const patternKey = `${gCard.kr} ${gCard.en}`.toLowerCase();

    const validSelected = selectedPool.filter((c) => c.kr && cleanEnglishMeaning(c.en));
    const validGlobal = allCards.filter((c) => c.kr && cleanEnglishMeaning(c.en));

    const classifiedSelected = validSelected.map((c) => classifyWordCard(c, c._deckTitle || deckTitle));
    const classifiedGlobal = validGlobal.map((c) => classifyWordCard(c, c._deckTitle || ''));

    const primaryItem =
      pickRandomItem(classifiedSelected) || { role: 'noun', card: { kr: '도서관', en: 'library' }, en: 'library' };

    const globalPlaces = classifiedGlobal.filter((x) => x.role === 'place' && x.card.kr !== '장소');
    const globalTimes = classifiedGlobal.filter((x) => x.role === 'time');
    const globalAdjs = classifiedGlobal.filter((x) => x.role === 'adjective');

    const safePlace =
      (primaryItem.role === 'place' && primaryItem.card.kr !== '장소' ? primaryItem : null) ||
      pickRandomItem(globalPlaces) || { card: { kr: '도서관', en: 'library' }, en: 'library' };

    const safeAdj =
      primaryItem.role === 'adjective'
        ? primaryItem
        : pickRandomItem(globalAdjs) || { card: { kr: '좋다', en: 'good' }, en: 'good' };

    const foodSubjects = [
      { kr: '커피', en: 'coffee' },
      { kr: '음식', en: 'food' },
      { kr: '김치', en: 'kimchi' },
      { kr: '케이크', en: 'cake' }
    ];
    const objectSubjects = [
      { kr: '가방', en: 'bag' },
      { kr: '옷', en: 'clothes' },
      { kr: '꽃', en: 'flower' },
      { kr: '우산', en: 'umbrella' }
    ];

    let grammarType = 'topic';
    if (/에서|action location/.test(patternKey)) grammarType = 'place_action';
    else if (/^에\b|destination|to \/ at/.test(patternKey)) grammarType = 'place_dest';
    else if (/을\s*\/\s*를|object/.test(patternKey)) grammarType = 'object';
    else if (/었|았|past/.test(patternKey)) grammarType = 'past';
    else if (/ㄹ\s*거예요|future/.test(patternKey)) grammarType = 'future';
    else if (/이\s*\/\s*가|subject/.test(patternKey)) grammarType = 'subject';
    else if (/아\s*\/\s*어요|present/.test(patternKey)) grammarType = 'present';

    const defaultTense = grammarType === 'past' ? 'past' : grammarType === 'future' ? 'future' : 'present';

    let englishSentence = '';
    let modelKorean = '';
    let expectedTokens = [];
    let usedWords = [];

    if (primaryItem.role === 'time') {
      let tInfo = formatNaturalTimePhrase(primaryItem.card);
      if (tInfo.isMetaNoun) {
        usedWords = [tInfo.metaEn];
        if (grammarType === 'object') {
          englishSentence = `I check the ${tInfo.metaEn} today.`;
          modelKorean = `오늘 ${applyObjectParticle(tInfo.metaKr)} 봐요.`;
          expectedTokens = [applyObjectParticle(tInfo.metaKr), '봐요'];
        } else if (grammarType === 'subject') {
          englishSentence = `The ${tInfo.metaEn} is important.`;
          modelKorean = `${applySubjectParticle(tInfo.metaKr)} 중요해요.`;
          expectedTokens = [applySubjectParticle(tInfo.metaKr), '중요해요'];
        } else {
          englishSentence = `The ${tInfo.metaEn} is important.`;
          modelKorean = `${applyTopicParticle(tInfo.metaKr)} 중요해요.`;
          expectedTokens = [applyTopicParticle(tInfo.metaKr), '중요해요'];
        }
      } else {
        if (grammarType === 'place_dest' && !tInfo.takesE) {
          const eTime = globalTimes.find((t) => formatNaturalTimePhrase(t.card).takesE);
          if (eTime) tInfo = formatNaturalTimePhrase(eTime.card);
        }
        const effTense = tInfo.forcedTense || defaultTense;
        const act = getActivityForPlace(safePlace.card.kr, safePlace.en);
        usedWords = [tInfo.enPhrase, safePlace.en];

        if (grammarType === 'place_dest') {
          const verbEn = inflectEnglishAction('go to', effTense);
          const verbKr = inflectKoreanPredicate('가요', effTense);
          englishSentence = `I ${verbEn} the ${safePlace.en} ${tInfo.enPhrase}.`;
          modelKorean = `${tInfo.krPhrase} ${applyPlaceParticle(safePlace.card.kr, false)} ${verbKr}.`;
          expectedTokens = [tInfo.takesE ? tInfo.krPhrase : applyPlaceParticle(safePlace.card.kr, false), verbKr];
        } else if (grammarType === 'place_action') {
          const verbEn = inflectEnglishAction(act.en, effTense);
          const verbKr = inflectKoreanPredicate(act.kr, effTense);
          const keyVerb = inflectKoreanPredicate(act.keyKr, effTense);
          englishSentence = `I ${verbEn} at the ${safePlace.en} ${tInfo.enPhrase}.`;
          modelKorean = `${tInfo.krPhrase} ${applyPlaceParticle(safePlace.card.kr, true)} ${verbKr}.`;
          expectedTokens = [applyPlaceParticle(safePlace.card.kr, true), keyVerb];
        } else if (grammarType === 'object') {
          const verbEn = inflectEnglishAction('drink coffee', effTense);
          const verbKr = inflectKoreanPredicate('마셔요', effTense);
          englishSentence = `I ${verbEn} at the cafe ${tInfo.enPhrase}.`;
          modelKorean = `${tInfo.krPhrase} 카페에서 커피를 ${verbKr}.`;
          expectedTokens = ['커피를', verbKr];
        } else if (grammarType === 'subject') {
          const adjKr = effTense === 'past' ? '좋았어요' : effTense === 'future' ? '좋을 거예요' : '좋아요';
          const beEn = effTense === 'past' ? 'was' : effTense === 'future' ? 'will be' : 'is';
          englishSentence = `The weather ${beEn} good ${tInfo.enPhrase}.`;
          modelKorean = `${tInfo.krPhrase} 날씨가 ${adjKr}.`;
          expectedTokens = ['날씨가', adjKr];
        } else if (grammarType === 'topic') {
          const verbEn = inflectEnglishAction('go to', effTense);
          const verbKr = inflectKoreanPredicate('가요', effTense);
          const capTime = tInfo.enPhrase.charAt(0).toUpperCase() + tInfo.enPhrase.slice(1);
          englishSentence = `${capTime} I ${verbEn} the ${safePlace.en}.`;
          modelKorean = `${tInfo.krPhrase} 저는 ${applyPlaceParticle(safePlace.card.kr, false)} ${verbKr}.`;
          expectedTokens = ['저는', verbKr];
        } else {
          const verbEn = inflectEnglishAction(act.en, effTense);
          const verbKr = inflectKoreanPredicate(act.kr, effTense);
          const keyVerb = inflectKoreanPredicate(act.keyKr, effTense);
          const capTime = tInfo.enPhrase.charAt(0).toUpperCase() + tInfo.enPhrase.slice(1);
          englishSentence = `${capTime} I ${verbEn} at the ${safePlace.en}.`;
          modelKorean = `${tInfo.krPhrase} ${applyPlaceParticle(safePlace.card.kr, true)} ${verbKr}.`;
          expectedTokens = [tInfo.krPhrase, keyVerb];
        }
      }
    } else if (primaryItem.role === 'season') {
      const sKr = primaryItem.card.kr;
      const sEn = primaryItem.en || 'spring';
      const SEASON_WEATHER = {
        봄: { adjEn: 'warm', adjKr: '따뜻해요' },
        여름: { adjEn: 'hot', adjKr: '더워요' },
        가을: { adjEn: 'cool', adjKr: '시원해요' },
        겨울: { adjEn: 'cold', adjKr: '추워요' }
      };
      const sw = SEASON_WEATHER[sKr] || { adjEn: 'nice', adjKr: '좋아요' };
      const inflectedKr = inflectKoreanPredicate(sw.adjKr, defaultTense);
      const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
      usedWords = [sEn, 'weather', sw.adjEn];

      if (grammarType === 'subject') {
        englishSentence = `In ${sEn}, the weather ${beEn} ${sw.adjEn}.`;
        modelKorean = `${sKr}에 날씨가 ${inflectedKr}.`;
        expectedTokens = ['날씨가', inflectedKr];
      } else {
        englishSentence = `In ${sEn}, the weather ${beEn} ${sw.adjEn}.`;
        modelKorean = `${sKr}에는 날씨가 ${inflectedKr}.`;
        expectedTokens = [`${sKr}에는`, inflectedKr];
      }
    } else if (primaryItem.role === 'place') {
      const pKr = primaryItem.card.kr === '장소' ? '도서관' : primaryItem.card.kr;
      const pEn = primaryItem.card.kr === '장소' ? 'library' : primaryItem.en;
      const act = getActivityForPlace(pKr, pEn);
      const timeSlot =
        defaultTense === 'past'
          ? { en: 'Yesterday', kr: '어제' }
          : defaultTense === 'future'
            ? { en: 'Tomorrow', kr: '내일' }
            : { en: 'Today', kr: '오늘' };
      usedWords = [pEn, timeSlot.en.toLowerCase()];

      if (grammarType === 'place_dest' || grammarType === 'future' || grammarType === 'past') {
        const verbEn = inflectEnglishAction('go to', defaultTense);
        const verbKr = inflectKoreanPredicate('가요', defaultTense);
        englishSentence = `${timeSlot.en} I ${verbEn} the ${pEn}.`;
        modelKorean = `${timeSlot.kr} ${applyPlaceParticle(pKr, false)} ${verbKr}.`;
        expectedTokens = [applyPlaceParticle(pKr, false), verbKr];
      } else if (grammarType === 'subject') {
        englishSentence = `The ${pEn} is clean and nice.`;
        modelKorean = `${applySubjectParticle(pKr)} 깨끗하고 좋아요.`;
        expectedTokens = [applySubjectParticle(pKr), '좋아요'];
      } else if (grammarType === 'topic') {
        englishSentence = `${timeSlot.en} the ${pEn} is quiet.`;
        modelKorean = `${timeSlot.kr} ${applyTopicParticle(pKr)} 조용해요.`;
        expectedTokens = [applyTopicParticle(pKr), '조용해요'];
      } else {
        englishSentence = `${timeSlot.en} I ${act.en} at the ${pEn}.`;
        modelKorean = `${timeSlot.kr} ${applyPlaceParticle(pKr, true)} ${act.kr}.`;
        expectedTokens = [applyPlaceParticle(pKr, true), act.keyKr];
      }
    } else if (primaryItem.role === 'adjective') {
      const adjKr = primaryItem.card.kr;
      const adjEn = adjKr === '넓다' ? 'spacious' : primaryItem.en || 'good';
      const subj = getSubjectForAdjective(adjKr, adjEn);
      const presKr = conjugatePolitePresent(adjKr);
      const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
      const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
      const timeSlot =
        defaultTense === 'past'
          ? { en: 'Yesterday', kr: '어제' }
          : defaultTense === 'future'
            ? { en: 'Tomorrow', kr: '내일' }
            : { en: 'Today', kr: '오늘' };
      usedWords = [subj.en, adjEn, timeSlot.en.toLowerCase()];

      if (grammarType === 'subject') {
        englishSentence = `${timeSlot.en} ${subj.isPerson ? 'my friend' : `the ${subj.en}`} ${beEn} ${adjEn}.`;
        modelKorean = `${timeSlot.kr} ${applySubjectParticle(subj.kr)} ${inflectedKr}.`;
        expectedTokens = [applySubjectParticle(subj.kr), inflectedKr];
      } else {
        englishSentence = `${timeSlot.en} ${subj.isPerson ? 'my friend' : `the ${subj.en}`} ${beEn} ${adjEn}.`;
        modelKorean = `${timeSlot.kr} ${applyTopicParticle(subj.kr)} ${inflectedKr}.`;
        expectedTokens = [applyTopicParticle(subj.kr), inflectedKr];
      }
    } else if (primaryItem.role === 'frequency') {
      const fKr = primaryItem.card.kr;
      const fEn = primaryItem.en || 'often';
      const isNeg = /거의 안|별로|전혀|절대|결코/.test(fKr);
      const act = getActivityForPlace(safePlace.card.kr, safePlace.en);
      usedWords = [fEn, safePlace.en];

      if (isNeg) {
        const cleanAdv = fKr === '거의 안' ? '거의' : fKr;
        englishSentence = `I ${fEn} go to the ${safePlace.en}.`;
        modelKorean = `저는 ${applyPlaceParticle(safePlace.card.kr, false)} ${cleanAdv} 안 가요.`;
        expectedTokens = [cleanAdv, '안 가요'];
      } else if (grammarType === 'place_action') {
        englishSentence = `I ${fEn} ${act.en} at the ${safePlace.en}.`;
        modelKorean = `저는 ${fKr} ${applyPlaceParticle(safePlace.card.kr, true)} ${act.kr}.`;
        expectedTokens = [applyPlaceParticle(safePlace.card.kr, true), fKr];
      } else if (grammarType === 'object') {
        englishSentence = `I ${fEn} drink coffee at the cafe.`;
        modelKorean = `저는 ${fKr} 카페에서 커피를 마셔요.`;
        expectedTokens = ['커피를', fKr];
      } else {
        englishSentence = `I ${fEn} go to the ${safePlace.en}.`;
        modelKorean = `저는 ${fKr} ${applyPlaceParticle(safePlace.card.kr, false)} 가요.`;
        expectedTokens = [applyPlaceParticle(safePlace.card.kr, false), fKr];
      }
    } else if (primaryItem.role === 'taste_adj' || primaryItem.role === 'taste_noun') {
      const food = pickRandomItem(foodSubjects);
      if (primaryItem.role === 'taste_adj') {
        const tAdjKr = primaryItem.card.kr;
        const tAdjEn = primaryItem.en || 'delicious';
        const presKr = conjugatePolitePresent(tAdjKr);
        const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
        const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
        usedWords = [food.en, tAdjEn];

        if (grammarType === 'subject' || grammarType === 'past') {
          englishSentence = `The ${food.en} ${beEn} ${tAdjEn}.`;
          modelKorean = `${applySubjectParticle(food.kr)} ${inflectedKr}.`;
          expectedTokens = [applySubjectParticle(food.kr), inflectedKr];
        } else {
          englishSentence = `The ${food.en} ${beEn} ${tAdjEn}.`;
          modelKorean = `${applyTopicParticle(food.kr)} ${inflectedKr}.`;
          expectedTokens = [applyTopicParticle(food.kr), inflectedKr];
        }
      } else {
        const tNounKr = primaryItem.card.kr;
        const tNounEn = primaryItem.en || 'sweet taste';
        usedWords = [food.en, tNounEn];
        if (grammarType === 'object') {
          englishSentence = `I like a ${tNounEn}.`;
          modelKorean = `저는 ${applyObjectParticle(tNounKr)} 좋아해요.`;
          expectedTokens = [applyObjectParticle(tNounKr), '좋아해요'];
        } else {
          englishSentence = `The ${food.en} has a ${tNounEn}.`;
          modelKorean = `${applyTopicParticle(food.kr)} ${applySubjectParticle(tNounKr)} 나요.`;
          expectedTokens = [applySubjectParticle(tNounKr), '나요'];
        }
      }
    } else if (primaryItem.role === 'color_noun' || primaryItem.role === 'color_adj') {
      const obj = pickRandomItem(objectSubjects);
      if (primaryItem.role === 'color_noun') {
        const cNounKr = primaryItem.card.kr.split('/')[0].trim();
        const cNounEn = primaryItem.en || 'red';
        usedWords = [obj.en, cNounEn];
        if (grammarType === 'past') {
          englishSentence = `The ${obj.en} was ${cNounEn}.`;
          modelKorean = `${applyTopicParticle(obj.kr)} ${conjugateCopulaPast(cNounKr)}.`;
          expectedTokens = [applyTopicParticle(obj.kr), conjugateCopulaPast(cNounKr)];
        } else if (grammarType === 'future') {
          englishSentence = `The ${obj.en} will be ${cNounEn}.`;
          modelKorean = `${applyTopicParticle(obj.kr)} ${conjugateCopulaFuture(cNounKr)}.`;
          expectedTokens = [applyTopicParticle(obj.kr), conjugateCopulaFuture(cNounKr)];
        } else if (grammarType === 'object') {
          englishSentence = `I like ${cNounEn}.`;
          modelKorean = `저는 ${applyObjectParticle(cNounKr)} 좋아해요.`;
          expectedTokens = [applyObjectParticle(cNounKr), '좋아해요'];
        } else if (grammarType === 'subject') {
          englishSentence = `The ${obj.en} is ${cNounEn}.`;
          modelKorean = `${applySubjectParticle(obj.kr)} ${conjugateCopulaPresent(cNounKr)}.`;
          expectedTokens = [applySubjectParticle(obj.kr), conjugateCopulaPresent(cNounKr)];
        } else {
          englishSentence = `The ${obj.en} is ${cNounEn}.`;
          modelKorean = `${applyTopicParticle(obj.kr)} ${conjugateCopulaPresent(cNounKr)}.`;
          expectedTokens = [applyTopicParticle(obj.kr), conjugateCopulaPresent(cNounKr)];
        }
      } else {
        const cAdjKr = primaryItem.card.kr;
        const cAdjEn = primaryItem.en || 'bright';
        const presKr = conjugatePolitePresent(cAdjKr);
        const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
        const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
        usedWords = ['color', cAdjEn];
        englishSentence = `The color ${beEn} ${cAdjEn}.`;
        modelKorean = `색깔은 ${inflectedKr}.`;
        expectedTokens = ['색깔은', inflectedKr];
      }
    } else {
      const nKr = primaryItem.card.kr;
      const nEn = primaryItem.en || 'coffee';
      const adjPres = conjugatePolitePresent(safeAdj.card.kr);
      usedWords = [nEn, 'today'];

      if (grammarType === 'object') {
        const isDrink = /커피|물|차|우유|주스|coffee|tea|water|milk|juice/i.test(`${nKr} ${nEn}`);
        const verbEn = isDrink ? 'drink' : 'buy';
        const verbKr = isDrink ? '마셔요' : '사요';
        englishSentence = `Today I ${verbEn} ${nEn}.`;
        modelKorean = `오늘 ${applyObjectParticle(nKr)} ${verbKr}.`;
        expectedTokens = [applyObjectParticle(nKr), verbKr];
      } else if (grammarType === 'past') {
        const pastAdj = inflectKoreanPredicate(adjPres, 'past');
        englishSentence = `Yesterday the ${nEn} was ${safeAdj.en}.`;
        modelKorean = `어제 ${applySubjectParticle(nKr)} ${pastAdj}.`;
        expectedTokens = [applySubjectParticle(nKr), pastAdj];
      } else if (grammarType === 'future') {
        const futAdj = inflectKoreanPredicate(adjPres, 'future');
        englishSentence = `Tomorrow the ${nEn} will be ${safeAdj.en}.`;
        modelKorean = `내일 ${applySubjectParticle(nKr)} ${futAdj}.`;
        expectedTokens = [applySubjectParticle(nKr), futAdj];
      } else if (grammarType === 'subject') {
        englishSentence = `Today the ${nEn} is ${safeAdj.en}.`;
        modelKorean = `오늘 ${applySubjectParticle(nKr)} ${adjPres}.`;
        expectedTokens = [applySubjectParticle(nKr), adjPres];
      } else {
        englishSentence = `Today the ${nEn} is ${safeAdj.en}.`;
        modelKorean = `오늘 ${applyTopicParticle(nKr)} ${adjPres}.`;
        expectedTokens = [applyTopicParticle(nKr), adjPres];
      }
    }

    return {
      grammarDeckTitle: gDeck.title,
      grammarPattern: `${gCard.kr} — ${gCard.en}`,
      grammarExample: gCard.note || '',
      englishSentence,
      modelKorean,
      expectedTokens,
      grammarCheckType: grammarType,
      usedWords
    };
  }

  function evaluateUserKoreanTranslation(promptObj, userRaw) {
    const userNorm = userRaw.replace(/[.!?~]/g, '').replace(/\s+/g, ' ').trim();
    const modelNorm = promptObj.modelKorean.replace(/[.!?~]/g, '').replace(/\s+/g, ' ').trim();

    const diagnostics = [];
    let allCorrect = true;

    if (!userNorm) {
      allCorrect = false;
      diagnostics.push({
        ok: false,
        text: 'No Korean answer entered — compare your attempt with the model sentence below.'
      });
    } else {
      const grammarToken = promptObj.expectedTokens[0] || '';
      const userCompact = userNorm.replace(/\s+/g, '');
      const tokenCompact = grammarToken.replace(/\s+/g, '');

      if (tokenCompact && userCompact.includes(tokenCompact)) {
        diagnostics.push({
          ok: true,
          text: `Grammar particle/form ("${grammarToken}") is used accurately.`
        });
      } else if (tokenCompact) {
        allCorrect = false;
        let reason = `Expected "${grammarToken}" for ${promptObj.grammarPattern}.`;
        if (promptObj.grammarCheckType === 'topic') {
          reason += ' Use 은 after a consonant (받침) and 는 after a vowel.';
        } else if (promptObj.grammarCheckType === 'subject') {
          reason += ' Use 이 after a consonant (받침) and 가 after a vowel.';
        } else if (promptObj.grammarCheckType === 'object') {
          reason += ' Use 을 after a consonant (받침) and 를 after a vowel.';
        } else if (promptObj.grammarCheckType === 'place_action') {
          reason += ' Use 에서 (not 에) because an action happens at that location.';
        } else if (promptObj.grammarCheckType === 'place_dest') {
          reason += ' Use 에 to mark the destination of movement (가다/오다).';
        }
        diagnostics.push({ ok: false, text: reason });
      }

      const predToken = promptObj.expectedTokens[1] || '';
      if (predToken) {
        const predCompact = predToken.replace(/\s+/g, '');
        if (userCompact.includes(predCompact)) {
          diagnostics.push({
            ok: true,
            text: `Predicate / conjugation ("${predToken}") matches naturally.`
          });
        } else {
          allCorrect = false;
          diagnostics.push({
            ok: false,
            text: `Predicate mismatch — expected "${predToken}" (check tense/vowel contraction).`
          });
        }
      }

      if (/(요|니다)$/.test(userNorm)) {
        diagnostics.push({
          ok: true,
          text: 'Polite sentence ending (-요 / -니다) is included.'
        });
      } else {
        allCorrect = false;
        diagnostics.push({
          ok: false,
          text: 'Missing polite ending — finish Korean sentences with -아/어요 or -습니다.'
        });
      }

      if (userCompact === modelNorm.replace(/\s+/g, '')) {
        allCorrect = true;
      }
    }

    return { allCorrect, diagnostics };
  }

  global.KoreanGrammarEngine = {
    containsHangul,
    containsLatin,
    buildSentencePrompt,
    evaluateUserKoreanTranslation
  };
})(window);
