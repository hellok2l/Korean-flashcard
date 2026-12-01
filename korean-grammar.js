(function () {
  'use strict';

  function containsHangul(str) {
    return /[\uAC00-\uD7A3]/.test(str || '');
  }

  function containsLatin(str) {
    return /[a-zA-Z]/.test(str || '');
  }

  function pickRandomItem(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function cleanEnglishMeaning(en) {
    if (!en) return '';
    return en
      .replace(/\(.*?\)/g, '')
      .split('/')[0]
      .split(',')[0]
      .trim();
  }

  function hasFinalConsonant(koreanWord) {
    if (!koreanWord) return false;
    const trimmed = koreanWord.trim();
    const lastChar = trimmed[trimmed.length - 1];
    const code = lastChar.charCodeAt(0);
    if (code < 0xac00 || code > 0xd7a3) return false;
    return (code - 0xac00) % 28 !== 0;
  }

  function applyTopicParticle(word) {
    return word + (hasFinalConsonant(word) ? '은' : '는');
  }

  function applySubjectParticle(word) {
    return word + (hasFinalConsonant(word) ? '이' : '가');
  }

  function applyObjectParticle(word) {
    return word + (hasFinalConsonant(word) ? '을' : '를');
  }

  function applyPlaceParticle(word, type) {
    if (type === 'at') return `${word}에서`;
    return `${word}에`;
  }

  function conjugatePolitePresent(dictForm) {
    if (!dictForm) return '';
    const w = dictForm.trim();
    if (w.endsWith('요')) return w;
    if (!w.endsWith('다')) return w;

    const irregulars = {
      가다: '가요',
      오다: '와요',
      보다: '봐요',
      주다: '줘요',
      마시다: '마셔요',
      먹다: '먹어요',
      읽다: '읽어요',
      쓰다: '써요',
      크다: '커요',
      예쁘다: '예뻐요',
      바쁘다: '바빠요',
      나쁘다: '나빠요',
      아프다: '아파요',
      슬프다: '슬퍼요',
      기쁘다: '기뻐요',
      배고프다: '배고파요',
      게으르다: '게을러요',
      빠르다: '빨라요',
      다르다: '달라요',
      모르다: '몰라요',
      부르다: '불러요',
      덥다: '더워요',
      춥다: '추워요',
      맵다: '매워요',
      쉽다: '쉬워요',
      어렵다: '어려워요',
      무겁다: '무거워요',
      가볍다: '가벼워요',
      아름답다: '아름다워요',
      귀엽다: '귀여워요',
      무섭다: '무서워요',
      즐겁다: '즐거워요',
      싱겁다: '싱거워요',
      어둡다: '어두워요',
      시끄럽다: '시끄러워요',
      더럽다: '더러워요',
      비리다: '비려요',
      시다: '셔요',
      좋다: '좋아요',
      많다: '많아요',
      작다: '작아요',
      넓다: '넓어요',
      좁다: '좁아요',
      길다: '길어요',
      짧다: '짧아요',
      높다: '높아요',
      낮다: '낮아요',
      밝다: '밝아요',
      맑다: '맑아요',
      빨갛다: '빨개요',
      파랗다: '파래요',
      노랗다: '노래요',
      까맣다: '까매요',
      하얗다: '하얘요',
      맛있다: '맛있어요',
      맛없다: '맛없어요',
      재미있다: '재미있어요',
      재미없다: '재미없어요',
      멋있다: '멋있어요',
      늦다: '늦어요',
      이르다: '일러요',
      느리다: '느려요',
      흐리다: '흐려요',
      졸리다: '졸려요',
      목마르다: '목말라요',
      배부르다: '배불러요',
      오래되다: '오래됐어요'
    };
    if (irregulars[w]) return irregulars[w];

    if (w.endsWith('하다')) {
      return w.slice(0, -2) + '해요';
    }

    const stem = w.slice(0, -1);
    const lastChar = stem[stem.length - 1];
    const code = lastChar.charCodeAt(0);
    if (code < 0xac00 || code > 0xd7a3) return `${stem}어요`;

    const offset = code - 0xac00;
    const initialIdx = Math.floor(offset / 588);
    const medialIdx = Math.floor((offset % 588) / 28);
    const finalIdx = offset % 28;

    // 으-irregular contraction (when final consonant is empty and vowel is ㅡ = 18)
    if (finalIdx === 0 && medialIdx === 18) {
      const prevChar = stem.length >= 2 ? stem[stem.length - 2] : '';
      const prevCode = prevChar ? prevChar.charCodeAt(0) : 0;
      let isBright = false;
      if (prevCode >= 0xac00 && prevCode <= 0xd7a3) {
        const prevMedial = Math.floor(((prevCode - 0xac00) % 588) / 28);
        isBright = prevMedial === 0 || prevMedial === 8;
      }
      const contractedMedial = isBright ? 0 : 4; // ㅏ or ㅓ
      const contractedSyllable = String.fromCharCode(0xac00 + initialIdx * 588 + contractedMedial * 28);
      return `${stem.slice(0, -1)}${contractedSyllable}요`;
    }

    // Bright vowels ㅏ(0), ㅗ(8)
    if (medialIdx === 0 || medialIdx === 8) {
      return `${stem}아요`;
    }
    return `${stem}어요`;
  }

  function inflectKoreanPredicate(politePresent, tense) {
    if (tense === 'present') return politePresent;

    const stemYo = politePresent.endsWith('요') ? politePresent.slice(0, -1) : politePresent;
    if (tense === 'past') {
      if (stemYo === '해') return '했어요';
      if (stemYo.endsWith('해')) return `${stemYo.slice(0, -1)}했어요`;
      if (stemYo === '와') return '왔어요';
      if (stemYo === '가') return '갔어요';
      if (stemYo === '봐') return '봤어요';
      if (stemYo === '줘') return '줬어요';
      if (stemYo === '써') return '썼어요';
      if (stemYo === '커') return '컸어요';
      if (stemYo === '셔') return '셨어요';
      const last = stemYo[stemYo.length - 1];
      const code = last.charCodeAt(0);
      if (code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 === 0) {
        const withSs = String.fromCharCode(code + 20); // ㅆ
        return `${stemYo.slice(0, -1)}${withSs}어요`;
      }
      return `${stemYo}었어요`;
    }

    // Future tense -(으)ㄹ 거예요
    if (stemYo === '해' || stemYo.endsWith('해')) {
      return `${stemYo.slice(0, -1)}할 거예요`;
    }
    const futureMap = {
      가요: '갈 거예요',
      와요: '올 거예요',
      봐요: '볼 거예요',
      줘요: '줄 거예요',
      마셔요: '마실 거예요',
      먹어요: '먹을 거예요',
      읽어요: '읽을 거예요',
      써요: '쓸 거예요',
      커요: '클 거예요',
      예뻐요: '예쁠 거예요',
      바빠요: '바쁠 거예요',
      나빠요: '나쁠 거예요',
      아파요: '아플 거예요',
      슬퍼요: '슬플 거예요',
      기뻐요: '기쁠 거예요',
      좋아요: '좋을 거예요',
      많아요: '많을 거예요',
      작아요: '작을 거예요',
      넓어요: '넓을 거예요',
      좁아요: '좁을 거예요',
      길어요: '길 거예요',
      짧아요: '짧을 거예요',
      높아요: '높을 거예요',
      낮아요: '낮을 거예요',
      밝아요: '밝을 거예요',
      맑아요: '맑을 거예요',
      더워요: '더울 거예요',
      추워요: '추울 거예요',
      매워요: '매울 거예요',
      쉬워요: '쉬울 거예요',
      어려워요: '어려울 거예요',
      무거워요: '무거울 거예요',
      가벼워요: '가벼울 거예요',
      아름다워요: '아름다울 거예요',
      귀여워요: '귀여울 거예요',
      무서워요: '무서울 거예요',
      즐거워요: '즐거울 거예요',
      싱거워요: '싱거울 거예요',
      어두워요: '어두울 거예요',
      시끄러워요: '시끄러울 거예요',
      더러워요: '더러울 거예요',
      맛있어요: '맛있을 거예요',
      맛없어요: '맛없을 거예요',
      재미있어요: '재미있을 거예요',
      재미없어요: '재미없을 거예요',
      멋있어요: '멋있을 거예요',
      늦어요: '늦을 거예요',
      느려요: '느릴 거예요',
      흐려요: '흐릴 거예요',
      빨개요: '빨갤 거예요',
      파래요: '파랠 거예요',
      노래요: '노랠 거예요',
      까매요: '까맬 거예요',
      하얘요: '하얘질 거예요'
    };
    if (futureMap[politePresent]) return futureMap[politePresent];

    if (stemYo.endsWith('아') || stemYo.endsWith('어')) {
      const base = stemYo.slice(0, -1);
      if (base) {
        const lastBase = base[base.length - 1];
        const bCode = lastBase.charCodeAt(0);
        if (bCode >= 0xac00 && bCode <= 0xd7a3 && (bCode - 0xac00) % 28 === 0) {
          const withRieul = String.fromCharCode(bCode + 8); // ㄹ
          return `${base.slice(0, -1)}${withRieul} 거예요`;
        }
        return `${base}을 거예요`;
      }
    }
    return `${stemYo}을 거예요`;
  }

  function detectGrammarType(grammarCard) {
    const raw = `${grammarCard.kr || ''} ${grammarCard.en || ''}`.toLowerCase();
    if (/은\s*\/\s*는|topic/.test(raw)) return 'topic';
    if (/이\s*\/\s*가|subject/.test(raw)) return 'subject';
    if (/을\s*\/\s*를|object/.test(raw)) return 'object';
    if (/에서|action location/.test(raw)) return 'place_at';
    if (/(^|\s)에(\s|$)|destination|time/.test(raw)) return 'place_to';
    if (/았|었|past/.test(raw)) return 'past';
    if (/거예요|을\s*거|ㄹ\s*거|future/.test(raw)) return 'future';
    if (/아\s*\/\s*어요|present/.test(raw)) return 'present';
    return 'general';
  }

  function classifyWordCard(card, deckTitle = '') {
    const kr = (card.kr || '').trim();
    const en = cleanEnglishMeaning(card.en || '').toLowerCase();
    const dTitle = (deckTitle || '').toLowerCase();

    const isTasteDeck = /taste|flavor|맛/.test(dTitle);
    const isColorDeck = /color|colour|색/.test(dTitle);
    const isTimeDeck = /time|date|시간|날짜/.test(dTitle);
    const isFreqDeck = /frequency|빈도/.test(dTitle);

    // 1. Full clauses / questions (e.g., 비가 와요, 바람이 불어요, 오늘 날씨가 어때요?)
    if (kr.includes(' ') && /(요|다|까|\?)$/.test(kr)) {
      return { role: 'clause', card, en };
    }

    // 2. Single-word already-conjugated polite weather/state predicates (e.g., 더워요, 추워요, 맑아요)
    if (!kr.includes(' ') && /(아요|어요|해요|워요|려요)$/.test(kr)) {
      return { role: 'polite_weather_adj', card, en };
    }

    const isAdjective =
      (kr.endsWith('다') && !kr.endsWith('하다') ? true : kr.endsWith('하다')) &&
      !/가다|오다|먹다|마시다|공부하다|일하다|운동하다|보다/.test(kr);

    if (isTasteDeck) {
      return { role: isAdjective ? 'taste_adj' : 'taste_noun', card, en };
    }
    if (isColorDeck) {
      return { role: isAdjective ? 'color_adj' : 'color_noun', card, en };
    }
    if (isTimeDeck || isFreqDeck) {
      return { role: isFreqDeck ? 'frequency' : 'time', card, en };
    }

    const timeKeywords = [
      '오늘', '내일', '어제', '모레', '그저께', '글피', '지금', '방금', '아까', '나중에', '곧',
      '아침', '점심', '저녁', '밤', '새벽', '오전', '오후', '정오', '자정', '낮',
      '주말', '평일', '주중', '이번 주', '다음 주', '지난주', '이번 달', '다음 달', '지난달',
      '올해', '내년', '작년', '매일', '매주', '매달', '매년', '날짜', '시간', '달력'
    ];
    if (timeKeywords.some((t) => kr.includes(t))) {
      return { role: 'time', card, en };
    }

    const seasonKeywords = ['봄', '여름', '가을', '겨울'];
    if (seasonKeywords.includes(kr)) {
      return { role: 'season', card, en };
    }

    const placeKeywords = [
      '도서관', '카페', '공원', '학교', '집', '식당', '음식점', '병원', '약국', '은행', '우체국',
      '마트', '슈퍼', '백화점', '시장', '서점', '빵집', '편의점', '영화관', '극장', '박물관', '미술관',
      '공항', '항구', '역', '정류장', '회사', '사무실', '교실', '대학교', '학원', '수영장', '헬스장',
      '체육관', '운동장', '노래방', '찜질방', '바다', '해변', '산', '강', '호수', '섬', '숲', '도시', '시내', '시골'
    ];
    if (placeKeywords.some((p) => kr.includes(p)) || /place|location|장소/.test(dTitle)) {
      return { role: 'place', card, en };
    }

    if (isAdjective) {
      return { role: 'adjective', card, en };
    }

    return { role: 'noun', card, en };
  }

  function getActivityForPlace(placeKr, placeEn) {
    const p = `${placeKr} ${placeEn}`.toLowerCase();
    if (/카페|cafe|coffee/.test(p)) {
      return {
        enBase: 'drink coffee',
        enPast: 'drank coffee',
        enFuture: 'will drink coffee',
        krPres: '커피를 마셔요',
        krPast: '커피를 마셨어요',
        krFuture: '커피를 마실 거예요',
        verbToken: '마셔요'
      };
    }
    if (/식당|음식점|restaurant|빵집|bakery/.test(p)) {
      return {
        enBase: 'eat dinner',
        enPast: 'ate dinner',
        enFuture: 'will eat dinner',
        krPres: '저녁을 먹어요',
        krPast: '저녁을 먹었어요',
        krFuture: '저녁을 먹을 거예요',
        verbToken: '먹어요'
      };
    }
    if (/공원|park|산|mountain|해변|beach|바다|숲|forest/.test(p)) {
      return {
        enBase: 'take a walk',
        enPast: 'took a walk',
        enFuture: 'will take a walk',
        krPres: '산책해요',
        krPast: '산책했어요',
        krFuture: '산책할 거예요',
        verbToken: '산책해요'
      };
    }
    if (/헬스장|체육관|운동장|gym|sports/.test(p)) {
      return {
        enBase: 'exercise',
        enPast: 'exercised',
        enFuture: 'will exercise',
        krPres: '운동해요',
        krPast: '운동했어요',
        krFuture: '운동할 거예요',
        verbToken: '운동해요'
      };
    }
    if (/수영장|pool/.test(p)) {
      return {
        enBase: 'swim',
        enPast: 'swam',
        enFuture: 'will swim',
        krPres: '수영해요',
        krPast: '수영했어요',
        krFuture: '수영할 거예요',
        verbToken: '수영해요'
      };
    }
    if (/영화관|극장|cinema|movie|theater/.test(p)) {
      return {
        enBase: 'watch a movie',
        enPast: 'watched a movie',
        enFuture: 'will watch a movie',
        krPres: '영화를 봐요',
        krPast: '영화를 봤어요',
        krFuture: '영화를 볼 거예요',
        verbToken: '봐요'
      };
    }
    if (/시장|마트|백화점|가게|상점|편의점|market|mart|store|shop/.test(p)) {
      return {
        enBase: 'buy fruit',
        enPast: 'bought fruit',
        enFuture: 'will buy fruit',
        krPres: '과일을 사요',
        krPast: '과일을 샀어요',
        krFuture: '과일을 살 거예요',
        verbToken: '사요'
      };
    }
    if (/서점|bookstore/.test(p)) {
      return {
        enBase: 'read a book',
        enPast: 'read a book',
        enFuture: 'will read a book',
        krPres: '책을 읽어요',
        krPast: '책을 읽었어요',
        krFuture: '책을 읽을 거예요',
        verbToken: '읽어요'
      };
    }
    if (/항구|port|harbor|공항|airport|역|station/.test(p)) {
      return {
        enBase: 'wait for a friend',
        enPast: 'waited for a friend',
        enFuture: 'will wait for a friend',
        krPres: '친구를 기다려요',
        krPast: '친구를 기다렸어요',
        krFuture: '친구를 기다릴 거예요',
        verbToken: '기다려요'
      };
    }
    if (/회사|사무실|office|company/.test(p)) {
      return {
        enBase: 'work',
        enPast: 'worked',
        enFuture: 'will work',
        krPres: '일해요',
        krPast: '일했어요',
        krFuture: '일할 거예요',
        verbToken: '일해요'
      };
    }
    return {
      enBase: 'study Korean',
      enPast: 'studied Korean',
      enFuture: 'will study Korean',
      krPres: '한국어를 공부해요',
      krPast: '한국어를 공부했어요',
      krFuture: '한국어를 공부할 거예요',
      verbToken: '공부해요'
    };
  }

  function formatTimeExpression(timeCard) {
    const kr = (timeCard.kr || '').trim();
    const en = cleanEnglishMeaning(timeCard.en || '').toLowerCase();

    const NO_E_WORDS = ['오늘', '내일', '어제', '모레', '그저께', '글피', '지금', '방금', '아까', '올해', '내년', '작년', '매일', '매주', '매달', '매년'];
    const NEEDS_E_WORDS = ['아침', '점심', '저녁', '밤', '새벽', '오전', '오후', '정오', '자정', '낮', '주말', '평일', '이번 주', '다음 주', '지난주', '이번 달', '다음 달', '지난달'];

    let krPhrase = kr;
    if (NEEDS_E_WORDS.some((w) => kr === w)) {
      krPhrase = `${kr}에`;
    } else if (!NO_E_WORDS.includes(kr) && !kr.endsWith('에')) {
      krPhrase = `${kr}에`;
    }

    let tenseHint = null;
    if (/어제|그저께|지난|작년|방금|아까|yesterday|last|ago|earlier/.test(`${kr} ${en}`)) {
      tenseHint = 'past';
    } else if (/내일|모레|글피|다음|내년|나중에|곧|tomorrow|next|later|soon/.test(`${kr} ${en}`)) {
      tenseHint = 'future';
    } else if (/오늘|지금|today|now/.test(`${kr} ${en}`)) {
      tenseHint = 'present';
    }

    const enCap = en ? en.charAt(0).toUpperCase() + en.slice(1) : 'Today';
    return { en: enCap, kr: krPhrase, tenseHint };
  }

  function buildSentencePrompt(grammarPool, primaryWordCards, allWordCards, selectedDeckTitle) {
    const chosenPair = pickRandomItem(grammarPool);
    const grammarCard = chosenPair.card;
    const grammarDeckTitle = chosenPair.deck.title;
    const grammarType = detectGrammarType(grammarCard);

    const primaryClassified = (primaryWordCards || []).map((c) => classifyWordCard(c, c._deckTitle || selectedDeckTitle));
    const allClassified = (allWordCards || []).map((c) => classifyWordCard(c, c._deckTitle || ''));

    const primaryItem = pickRandomItem(primaryClassified) || {
      role: 'place',
      card: { kr: '도서관', en: 'library' },
      en: 'library'
    };

    const allPlaces = allClassified.filter((x) => x.role === 'place');
    const allTimes = allClassified.filter((x) => x.role === 'time');
    const allAdjs = allClassified.filter((x) => x.role === 'adjective');

    const fallbackPlace = pickRandomItem(allPlaces) || { card: { kr: '도서관', en: 'library' }, en: 'library' };
    const fallbackAdj = pickRandomItem(allAdjs) || { card: { kr: '좋다', en: 'good' }, en: 'good' };

    let defaultTense = 'present';
    if (grammarType === 'past') defaultTense = 'past';
    if (grammarType === 'future') defaultTense = 'future';

    let englishSentence = '';
    let modelKorean = '';
    let expectedTokens = [];
    let usedWords = [];

    if (primaryItem.role === 'taste_adj') {
      const food = pickRandomItem([
        { kr: '커피', en: 'coffee' },
        { kr: '김치', en: 'kimchi' },
        { kr: '음식', en: 'food' },
        { kr: '케이크', en: 'cake' },
        { kr: '찌개', en: 'stew' }
      ]);
      const adjKr = primaryItem.card.kr;
      const adjEn = primaryItem.en || 'sweet';
      const presKr = conjugatePolitePresent(adjKr);
      const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
      const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
      const subjParticleKr = grammarType === 'subject' ? applySubjectParticle(food.kr) : applyTopicParticle(food.kr);

      usedWords = [food.en, adjEn];
      englishSentence = `The ${food.en} ${beEn} ${adjEn}.`;
      modelKorean = `${subjParticleKr} ${inflectedKr}.`;
      expectedTokens = [subjParticleKr, inflectedKr];
    } else if (primaryItem.role === 'taste_noun') {
      const tNounKr = primaryItem.card.kr;
      const tNounEn = primaryItem.en || 'sweet taste';
      const objKr = applyObjectParticle(tNounKr);
      const verbEn = defaultTense === 'past' ? 'liked' : defaultTense === 'future' ? 'will like' : 'like';
      const verbKr = defaultTense === 'past' ? '좋아했어요' : defaultTense === 'future' ? '좋아할 거예요' : '좋아해요';

      usedWords = [tNounEn];
      englishSentence = `I ${verbEn} the ${tNounEn}.`;
      modelKorean = `저는 ${objKr} ${verbKr}.`;
      expectedTokens = [objKr, verbKr];
    } else if (primaryItem.role === 'color_noun') {
      const cKr = primaryItem.card.kr.split('/')[0].trim();
      const cEn = primaryItem.en || 'red';
      const itemObj = pickRandomItem([
        { kr: '가방', en: 'bag' },
        { kr: '모자', en: 'hat' },
        { kr: '신발', en: 'shoes' },
        { kr: '우산', en: 'umbrella' }
      ]);

      if (grammarType === 'object' || grammarType === 'past' || grammarType === 'future') {
        const objPart = applyObjectParticle(itemObj.kr);
        const verbEn = defaultTense === 'past' ? 'bought' : defaultTense === 'future' ? 'will buy' : 'buy';
        const verbKr = defaultTense === 'past' ? '샀어요' : defaultTense === 'future' ? '살 거예요' : '사요';
        usedWords = [cEn, itemObj.en];
        englishSentence = `I ${verbEn} a ${cEn} ${itemObj.en}.`;
        modelKorean = `저는 ${cKr} ${objPart} ${verbKr}.`;
        expectedTokens = [cKr, objPart, verbKr];
      } else {
        const copulaKr = defaultTense === 'past' ? '이었어요' : defaultTense === 'future' ? '일 거예요' : '이에요';
        const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
        const subjKr = grammarType === 'subject' ? applySubjectParticle(itemObj.kr) : applyTopicParticle(itemObj.kr);
        usedWords = [itemObj.en, cEn];
        englishSentence = `The ${itemObj.en} ${beEn} ${cEn}.`;
        modelKorean = `${subjKr} ${cKr}${copulaKr}.`;
        expectedTokens = [subjKr, `${cKr}${copulaKr}`];
      }
    } else if (primaryItem.role === 'color_adj') {
      const cAdjKr = primaryItem.card.kr;
      const cAdjEn = primaryItem.en || 'bright';
      const presKr = conjugatePolitePresent(cAdjKr);
      const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
      const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
      usedWords = ['color', cAdjEn];
      englishSentence = `The color ${beEn} ${cAdjEn}.`;
      modelKorean = `색깔은 ${inflectedKr}.`;
      expectedTokens = ['색깔은', inflectedKr];
    } else if (primaryItem.role === 'clause') {
      const cKr = primaryItem.card.kr;
      const CLAUSE_MAP = {
        '비가 와요': {
          present: { en: 'Today it is raining.', kr: '오늘 비가 와요.', tokens: ['비가', '와요'] },
          past: { en: 'Yesterday it rained.', kr: '어제 비가 왔어요.', tokens: ['비가', '왔어요'] },
          future: { en: 'Tomorrow it will rain.', kr: '내일 비가 올 거예요.', tokens: ['비가', '올 거예요'] }
        },
        '눈이 와요': {
          present: { en: 'Today it is snowing.', kr: '오늘 눈이 와요.', tokens: ['눈이', '와요'] },
          past: { en: 'Yesterday it snowed.', kr: '어제 눈이 왔어요.', tokens: ['눈이', '왔어요'] },
          future: { en: 'Tomorrow it will snow.', kr: '내일 눈이 올 거예요.', tokens: ['눈이', '올 거예요'] }
        },
        '바람이 불어요': {
          present: { en: 'Today the wind is blowing.', kr: '오늘 바람이 불어요.', tokens: ['바람이', '불어요'] },
          past: { en: 'Yesterday the wind blew.', kr: '어제 바람이 불었어요.', tokens: ['바람이', '불었어요'] },
          future: { en: 'Tomorrow the wind will blow.', kr: '내일 바람이 불 거예요.', tokens: ['바람이', '불 거예요'] }
        },
        '기온이 올라가요': {
          present: { en: 'Today the temperature goes up.', kr: '오늘 기온이 올라가요.', tokens: ['기온이', '올라가요'] },
          past: { en: 'Yesterday the temperature went up.', kr: '어제 기온이 올라갔어요.', tokens: ['기온이', '올라갔어요'] },
          future: { en: 'Tomorrow the temperature will go up.', kr: '내일 기온이 올라갈 거예요.', tokens: ['기온이', '올라갈 거예요'] }
        },
        '기온이 내려가요': {
          present: { en: 'Today the temperature goes down.', kr: '오늘 기온이 내려가요.', tokens: ['기온이', '내려가요'] },
          past: { en: 'Yesterday the temperature went down.', kr: '어제 기온이 내려갔어요.', tokens: ['기온이', '내려갔어요'] },
          future: { en: 'Tomorrow the temperature will go down.', kr: '내일 기온이 내려갈 거예요.', tokens: ['기온이', '내려갈 거예요'] }
        },
        '오늘 날씨가 어때요?': {
          present: { en: 'How is the weather today?', kr: '오늘 날씨가 어때요?', tokens: ['날씨가', '어때요'] },
          past: { en: 'How was the weather yesterday?', kr: '어제 날씨가 어땠어요?', tokens: ['날씨가', '어땠어요'] },
          future: { en: 'How will the weather be tomorrow?', kr: '내일 날씨가 어떨까요?', tokens: ['날씨가', '어떨까요'] }
        },
        '어떤 계절을 제일 좋아해요?': {
          present: { en: 'Which season do you like the most?', kr: '어떤 계절을 제일 좋아해요?', tokens: ['계절을', '좋아해요'] },
          past: { en: 'Which season did you like the most?', kr: '어떤 계절을 제일 좋아했어요?', tokens: ['계절을', '좋아했어요'] },
          future: { en: 'Which season do you like the most?', kr: '어떤 계절을 제일 좋아해요?', tokens: ['계절을', '좋아해요'] }
        }
      };

      const entry = CLAUSE_MAP[cKr];
      if (entry) {
        const chosen = entry[defaultTense] || entry.present;
        englishSentence = chosen.en;
        modelKorean = chosen.kr;
        expectedTokens = chosen.tokens;
        usedWords = [primaryItem.en || 'weather'];
      } else {
        const cleanEnClause = (primaryItem.card.en || '').replace(/\(.*?\)/g, '').trim();
        englishSentence = cleanEnClause.charAt(0).toUpperCase() + cleanEnClause.slice(1);
        if (!/[.!?]$/.test(englishSentence)) englishSentence += '.';
        modelKorean = /[.!?]$/.test(cKr) ? cKr : `${cKr}.`;
        expectedTokens = cKr.replace(/[.!?]/g, '').split(/\s+/).slice(-2);
        usedWords = [primaryItem.en || 'phrase'];
      }
    } else if (primaryItem.role === 'polite_weather_adj') {
      const presKr = primaryItem.card.kr;
      const cleanAdjEn = (primaryItem.en || 'nice').replace(/^it is\s+/i, '').trim();
      const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
      const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
      const timeSlot =
        defaultTense === 'past'
          ? { en: 'Yesterday', kr: '어제' }
          : defaultTense === 'future'
            ? { en: 'Tomorrow', kr: '내일' }
            : { en: 'Today', kr: '오늘' };
      usedWords = ['weather', cleanAdjEn, timeSlot.en.toLowerCase()];
      englishSentence = `${timeSlot.en} the weather ${beEn} ${cleanAdjEn}.`;
      if (grammarType === 'subject') {
        modelKorean = `${timeSlot.kr} 날씨가 ${inflectedKr}.`;
        expectedTokens = ['날씨가', inflectedKr];
      } else {
        modelKorean = `${timeSlot.kr} 날씨는 ${inflectedKr}.`;
        expectedTokens = ['날씨는', inflectedKr];
      }
    } else if (primaryItem.role === 'season') {
      const sKr = primaryItem.card.kr;
      const sEn = primaryItem.en || 'spring';
      const seasonWeather = {
        봄: { adjKr: '따뜻해요', adjEn: 'warm' },
        여름: { adjKr: '더워요', adjEn: 'hot' },
        가을: { adjKr: '시원해요', adjEn: 'cool' },
        겨울: { adjKr: '추워요', adjEn: 'cold' }
      }[sKr] || { adjKr: '좋아요', adjEn: 'good' };

      const inflectedKr = inflectKoreanPredicate(seasonWeather.adjKr, defaultTense);
      const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
      usedWords = [sEn, 'weather', seasonWeather.adjEn];
      englishSentence = `In ${sEn}, the weather ${beEn} ${seasonWeather.adjEn}.`;
      modelKorean = `${sKr}에는 날씨가 ${inflectedKr}.`;
      expectedTokens = [`${sKr}에는`, '날씨가', inflectedKr];
    } else if (primaryItem.role === 'time' || primaryItem.role === 'frequency') {
      const tInfo = formatTimeExpression(primaryItem.card);
      const effectiveTense =
        grammarType === 'past' || grammarType === 'future' || grammarType === 'present'
          ? defaultTense
          : tInfo.tenseHint || 'present';

      const placeKr = fallbackPlace.card.kr.split('/')[0].trim();
      const placeEn = fallbackPlace.en || 'library';
      const act = getActivityForPlace(placeKr, placeEn);

      if (grammarType === 'place_to') {
        const destKr = applyPlaceParticle(placeKr, 'to');
        const goEn = effectiveTense === 'past' ? 'went' : effectiveTense === 'future' ? 'will go' : 'go';
        const goKr = effectiveTense === 'past' ? '갔어요' : effectiveTense === 'future' ? '갈 거예요' : '가요';
        usedWords = [tInfo.en.toLowerCase(), placeEn];
        englishSentence = `${tInfo.en} I ${goEn} to the ${placeEn}.`;
        modelKorean = `${tInfo.kr} ${destKr} ${goKr}.`;
        expectedTokens = [tInfo.kr, destKr, goKr];
      } else {
        const locKr = applyPlaceParticle(placeKr, 'at');
        const actEn = effectiveTense === 'past' ? act.enPast : effectiveTense === 'future' ? act.enFuture : act.enBase;
        const actKr = effectiveTense === 'past' ? act.krPast : effectiveTense === 'future' ? act.krFuture : act.krPres;
        usedWords = [tInfo.en.toLowerCase(), placeEn];
        englishSentence = `${tInfo.en} I ${actEn} at the ${placeEn}.`;
        modelKorean = `${tInfo.kr} ${locKr} ${actKr}.`;
        expectedTokens = [tInfo.kr, locKr, act.verbToken];
      }
    } else if (primaryItem.role === 'adjective') {
      const adjKr = primaryItem.card.kr;
      let adjEn = primaryItem.en || 'good';
      if (adjKr === '넓다') adjEn = 'spacious';

      const presKr = conjugatePolitePresent(adjKr);
      const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
      const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';

      const isPersonEmotion = /피곤|바쁘|한가|슬프|기쁘|행복|심심|배고프|배부르|목마르|졸리|건강|아프|친절|착하|똑똑|성실|게으르/.test(adjKr);
      const isWeatherAdj = /좋다|나쁘다|맑다|흐리다|덥다|춥다|따뜻하다|시원하다/.test(adjKr);

      let subjKrBase = '날씨';
      let subjEnBase = 'weather';
      if (isPersonEmotion) {
        subjKrBase = '친구';
        subjEnBase = 'friend';
      } else if (!isWeatherAdj) {
        subjKrBase = fallbackPlace.card.kr.split('/')[0].trim();
        subjEnBase = fallbackPlace.en || 'park';
      }

      const timeSlot =
        defaultTense === 'past'
          ? { en: 'Yesterday', kr: '어제' }
          : defaultTense === 'future'
            ? { en: 'Tomorrow', kr: '내일' }
            : { en: 'Today', kr: '오늘' };

      const subjWithParticle =
        grammarType === 'subject' ? applySubjectParticle(subjKrBase) : applyTopicParticle(subjKrBase);

      usedWords = [timeSlot.en.toLowerCase(), subjEnBase, adjEn];
      englishSentence = `${timeSlot.en} the ${subjEnBase} ${beEn} ${adjEn}.`;
      modelKorean = `${timeSlot.kr} ${subjWithParticle} ${inflectedKr}.`;
      expectedTokens = [subjWithParticle, inflectedKr];
    } else {
      const nKr = primaryItem.card.kr.split('/')[0].trim();
      const nEn = primaryItem.en || 'library';

      if (primaryItem.role === 'place' && grammarType === 'place_at') {
        const act = getActivityForPlace(nKr, nEn);
        const locKr = applyPlaceParticle(nKr, 'at');
        usedWords = ['today', nEn];
        englishSentence = `Today I ${act.enBase} at the ${nEn}.`;
        modelKorean = `오늘 ${locKr} ${act.krPres}.`;
        expectedTokens = [locKr, act.verbToken];
      } else if (primaryItem.role === 'place' && (grammarType === 'place_to' || grammarType === 'past' || grammarType === 'future')) {
        const destKr = applyPlaceParticle(nKr, 'to');
        const goEn = defaultTense === 'past' ? 'went' : defaultTense === 'future' ? 'will go' : 'go';
        const goKr = defaultTense === 'past' ? '갔어요' : defaultTense === 'future' ? '갈 거예요' : '가요';
        const timeEn = defaultTense === 'past' ? 'Yesterday' : defaultTense === 'future' ? 'Tomorrow' : 'Today';
        const timeKr = defaultTense === 'past' ? '어제' : defaultTense === 'future' ? '내일' : '오늘';
        usedWords = [timeEn.toLowerCase(), nEn];
        englishSentence = `${timeEn} I ${goEn} to the ${nEn}.`;
        modelKorean = `${timeKr} ${destKr} ${goKr}.`;
        expectedTokens = [destKr, goKr];
      } else if (grammarType === 'object') {
        const objKr = applyObjectParticle(nKr);
        usedWords = ['today', nEn];
        englishSentence = `Today I see the ${nEn}.`;
        modelKorean = `오늘 저는 ${objKr} 봐요.`;
        expectedTokens = [objKr, '봐요'];
      } else {
        const adjKr = fallbackAdj.card.kr;
        const adjEn = fallbackAdj.en || 'good';
        const presKr = conjugatePolitePresent(adjKr);
        const inflectedKr = inflectKoreanPredicate(presKr, defaultTense);
        const beEn = defaultTense === 'past' ? 'was' : defaultTense === 'future' ? 'will be' : 'is';
        const subjKr = grammarType === 'subject' ? applySubjectParticle(nKr) : applyTopicParticle(nKr);
        usedWords = [nEn, adjEn];
        englishSentence = `The ${nEn} ${beEn} ${adjEn}.`;
        modelKorean = `${subjKr} ${inflectedKr}.`;
        expectedTokens = [subjKr, inflectedKr];
      }
    }

    return {
      grammarDeckTitle,
      grammarPattern: `${grammarCard.kr} — ${grammarCard.en}`,
      grammarExample: grammarCard.note || '',
      grammarType,
      englishSentence,
      modelKorean,
      expectedTokens,
      usedWords
    };
  }

  function evaluateUserKoreanTranslation(promptObj, userRawInput) {
    const cleanUser = (userRawInput || '').replace(/[.!?~]/g, '').replace(/\s+/g, ' ').trim();
    const cleanModel = (promptObj.modelKorean || '').replace(/[.!?~]/g, '').replace(/\s+/g, ' ').trim();

    if (!cleanUser) {
      return {
        allCorrect: false,
        diagnostics: [
          { ok: false, text: 'No Korean answer entered — compare your attempt with the model sentence below.' }
        ]
      };
    }

    const diagnostics = [];
    let allCorrect = true;

    if (!containsHangul(cleanUser)) {
      allCorrect = false;
      diagnostics.push({ ok: false, text: 'Write your answer using Korean Hangul characters.' });
    }

    const userNoSpace = cleanUser.replace(/\s+/g, '');
    promptObj.expectedTokens.forEach((token) => {
      const cleanTok = token.replace(/[.!?~]/g, '').trim();
      const tokNoSpace = cleanTok.replace(/\s+/g, '');
      if (userNoSpace.includes(tokNoSpace)) {
        diagnostics.push({ ok: true, text: `Includes "${cleanTok}" accurately.` });
      } else {
        allCorrect = false;
        diagnostics.push({ ok: false, text: `Missing or different form for "${cleanTok}".` });
      }
    });

    if (userNoSpace === cleanModel.replace(/\s+/g, '')) {
      allCorrect = true;
    }

    return { allCorrect, diagnostics };
  }

  window.KoreanGrammarEngine = {
    containsHangul,
    containsLatin,
    pickRandomItem,
    cleanEnglishMeaning,
    hasFinalConsonant,
    applyTopicParticle,
    applySubjectParticle,
    applyObjectParticle,
    applyPlaceParticle,
    conjugatePolitePresent,
    inflectKoreanPredicate,
    detectGrammarType,
    classifyWordCard,
    buildSentencePrompt,
    evaluateUserKoreanTranslation
  };
})();
