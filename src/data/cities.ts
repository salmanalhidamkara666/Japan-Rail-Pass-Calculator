import { City } from '../types';

export const CITIES: City[] = [
  {
    id: 'tokyo',
    name: 'Tokyo',
    japanese: '東京',
    romaji: 'Toukyou',
    alternatives: ['tokyo', 'tokio', 'toukyou', 'tokyo station', '東京', 'とうきょう', 'edo', 'kanto'],
    x: 620,
    y: 440,
    region: 'Kanto',
    description: 'Capital city. Hub of Shinkansen networks (Tokaido, Tohoku, Hokuriku, Joetsu).'
  },
  {
    id: 'yokohama',
    name: 'Yokohama',
    japanese: '横浜',
    romaji: 'Yokohama',
    alternatives: ['yokohama', 'jokohama', 'yokohama station', '横浜', 'よこはま'],
    x: 610,
    y: 462,
    region: 'Kanto',
    description: 'Port city south of Tokyo. Famous for Chinatown and Minato Mirai.'
  },
  {
    id: 'nagoya',
    name: 'Nagoya',
    japanese: '名古屋',
    romaji: 'Nagoya',
    alternatives: ['nagoya', 'nagoya station', '名古屋', 'なごや'],
    x: 520,
    y: 490,
    region: 'Chubu',
    description: 'Industrial heartland. Famous for Nagoya Castle and red miso.'
  },
  {
    id: 'kanazawa',
    name: 'Kanazawa',
    japanese: '金沢',
    romaji: 'Kanazawa',
    alternatives: ['kanazawa', 'kanasawa', '金沢', 'かなざわ', 'ishikawa'],
    x: 510,
    y: 390,
    region: 'Chubu',
    description: 'Historical town with well-preserved Edo districts and Kenroku-en garden.'
  },
  {
    id: 'kyoto',
    name: 'Kyoto',
    japanese: '京都',
    romaji: 'Kyouto',
    alternatives: ['kyoto', 'kioto', 'kyouto', '京都', 'きょうと'],
    x: 450,
    y: 485,
    region: 'Kansai',
    description: 'Japan\'s cultural heart. Fushimi Inari, Kinkaku-ji, and traditional districts.'
  },
  {
    id: 'nara',
    name: 'Nara',
    japanese: '奈良',
    romaji: 'Nara',
    alternatives: ['nara', 'nara park', '奈良', 'なら'],
    x: 460,
    y: 510,
    region: 'Kansai',
    description: 'Ancient capital of Japan. Famous for Nara Park deer and Todai-ji giant Buddha.'
  },
  {
    id: 'osaka',
    name: 'Osaka',
    japanese: '大阪',
    romaji: 'Oosaka',
    alternatives: ['osaka', 'oosaka', 'shinkansen', 'shin-osaka', '大阪', 'おおさか', 'tennoji', 'umeda'],
    x: 430,
    y: 495,
    region: 'Kansai',
    description: 'Street food city of Dotonbori, Osaka Castle, and warm, friendly citizens.'
  },
  {
    id: 'kobe',
    name: 'Kobe',
    japanese: '神戸',
    romaji: 'Koube',
    alternatives: ['kobe', 'koube', 'kobe harborland', '神戸', 'こうべ'],
    x: 410,
    y: 490,
    region: 'Kansai',
    description: 'Cosmopolitan port town flanked by Mount Rokko. World-famous Kobe Beef.'
  },
  {
    id: 'hiroshima',
    name: 'Hiroshima',
    japanese: '広島',
    romaji: 'Hiroshima',
    alternatives: ['hiroshima', 'hirosima', '広島', 'ひろしま', 'peace memorial'],
    x: 290,
    y: 512,
    region: 'Chugoku',
    description: 'City of peace. Famous for Peace Memorial Park and Miyajima torii gate.'
  },
  {
    id: 'fukuoka',
    name: 'Fukuoka',
    japanese: '福岡',
    romaji: 'Fukuoka',
    alternatives: ['fukuoka', 'hakata', 'hukuoka', '福岡', 'ふくおか', 'はかた', 'kyushu'],
    x: 160,
    y: 545,
    region: 'Kyushu',
    description: 'Kyushu\'s gateway, renowned for Hakata ramen food stalls (Yatai).'
  },
  {
    id: 'sendai',
    name: 'Sendai',
    japanese: '仙台',
    romaji: 'Sendai',
    alternatives: ['sendai', 'sendai station', '仙台', 'せんだい', 'miyagi', 'tohoku'],
    x: 695,
    y: 320,
    region: 'Tohoku',
    description: 'City of Trees, founding seat of Date Masamune, gate to beautiful Tohoku.'
  },
  {
    id: 'hakodate',
    name: 'Hakodate',
    japanese: '函館',
    romaji: 'Hakodate',
    alternatives: ['hakodate', 'hacodate', '函館', 'はこだて', 'hokkaido'],
    x: 690,
    y: 195,
    region: 'Hokkaido',
    description: 'Historic port town in Hokkaido, famous for Goryokaku and night views.'
  },
  {
    id: 'sapporo',
    name: 'Sapporo',
    japanese: '札幌',
    romaji: 'Sapporo',
    alternatives: ['sapporo', 'saporro', 'saporro', '札幌', 'さっぽろ', 'shinkansen terminal'],
    x: 740,
    y: 110,
    region: 'Hokkaido',
    description: 'Capital of Hokkaido, home of Beer, Ramen, Snow Festivals, and pristine nature.'
  }
];

// Helper to find a city by ID
export const getCityById = (id: string): City | undefined => {
  return CITIES.find(c => c.id === id);
};

// Search is typo-tolerant and handles multilingual values
export const searchCities = (query: string): City[] => {
  const norm = query.toLowerCase().trim();
  if (!norm) return [];

  // Exact starts-with hits have priority, then fuzzy substring matches
  const exactMatches: City[] = [];
  const fuzzyMatches: City[] = [];

  for (const city of CITIES) {
    const matched = city.alternatives.some(alt => alt.includes(norm)) ||
                    city.name.toLowerCase().includes(norm) ||
                    city.japanese.includes(norm) ||
                    city.romaji.toLowerCase().includes(norm);

    if (matched) {
      if (city.name.toLowerCase().startsWith(norm) || city.japanese.startsWith(norm)) {
        exactMatches.push(city);
      } else {
        fuzzyMatches.push(city);
      }
    }
  }

  return [...exactMatches, ...fuzzyMatches];
};
