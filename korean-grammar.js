// ... existing code ...
  function classifyWordCard(card, deckTitle = '') {
    const kr = (card.kr || '').trim();
    const en = cleanEnglishMeaning(card.en || '').toLowerCase();
    const dTitle = (deckTitle || '').toLowerCase();

    const isTasteDeck = /taste|flavor|맛/.test(dTitle);
    const isColorDeck = /color|colour|색/.test(dTitle);
    const isTimeDeck = /time|date|시간|날짜/.test(dTitle);
    const isFreqDeck = /frequency|빈도/.test(dTitle);

    // 1. Full sentences / questions / clauses (e.g., 비가 와요, 바람이 불어요, 오늘 날씨가 어때요?)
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
// ... existing code ...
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
    } else {
      const nKr = primaryItem.card.kr;
      const nEn = primaryItem.en || 'coffee';
// ... existing code ...
