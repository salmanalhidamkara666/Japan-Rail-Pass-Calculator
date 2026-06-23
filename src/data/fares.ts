import { JRPassOption, Currency, Route, ItineraryPreset } from '../types';

// JR Pass Pricing (Current as of 2026 post-October 2023 price hike)
export const JR_PASS_OPTIONS: JRPassOption[] = [
  {
    id: 'nat-7',
    name: '7-Day Whole Japan Rail Pass',
    japanese: 'JR全日本パス 7日間',
    durationDays: 7,
    type: 'national',
    classType: 'ordinary',
    priceJPY: 50000,
    coveredAreas: ['tokyo', 'yokohama', 'nagoya', 'kanazawa', 'kyoto', 'osaka', 'nara', 'kobe', 'hiroshima', 'fukuoka', 'sendai', 'hakodate', 'sapporo'],
    description: 'Unlimited travel on all main JR lines, including Shinkansen (except Nozomi/Mizuho, unless buying supplementary tickets).'
  },
  {
    id: 'nat-14',
    name: '14-Day Whole Japan Rail Pass',
    japanese: 'JR全日本パス 14日間',
    durationDays: 14,
    type: 'national',
    classType: 'ordinary',
    priceJPY: 80000,
    coveredAreas: ['tokyo', 'yokohama', 'nagoya', 'kanazawa', 'kyoto', 'osaka', 'nara', 'kobe', 'hiroshima', 'fukuoka', 'sendai', 'hakodate', 'sapporo'],
    description: 'Unbeatable value for standard 2-week itineraries crossing Hokkaido to Kyushu.'
  },
  {
    id: 'nat-21',
    name: '21-Day Whole Japan Rail Pass',
    japanese: 'JR全日本パス 21日間',
    durationDays: 21,
    type: 'national',
    classType: 'ordinary',
    priceJPY: 100000,
    coveredAreas: ['tokyo', 'yokohama', 'nagoya', 'kanazawa', 'kyoto', 'osaka', 'nara', 'kobe', 'hiroshima', 'fukuoka', 'sendai', 'hakodate', 'sapporo'],
    description: 'Best choice for slow-travel and complete end-to-end explorations of Japan.'
  },
  {
    id: 'nat-7-green',
    name: '7-Day Green Pass (First Class)',
    japanese: 'グリーン車用 7日間',
    durationDays: 7,
    type: 'national',
    classType: 'green',
    priceJPY: 70000,
    coveredAreas: ['tokyo', 'yokohama', 'nagoya', 'kanazawa', 'kyoto', 'osaka', 'nara', 'kobe', 'hiroshima', 'fukuoka', 'sendai', 'hakodate', 'sapporo'],
    description: 'Provides access to the extremely quiet, spacious, and premium Shinkansen Green Cars.'
  },
  {
    id: 'nat-14-green',
    name: '14-Day Green Pass (First Class)',
    japanese: 'グリーン車用 14日間',
    durationDays: 14,
    type: 'national',
    classType: 'green',
    priceJPY: 110000,
    coveredAreas: ['tokyo', 'yokohama', 'nagoya', 'kanazawa', 'kyoto', 'osaka', 'nara', 'kobe', 'hiroshima', 'fukuoka', 'sendai', 'hakodate', 'sapporo'],
    description: 'Enjoy deluxe first-class seating throughout your 2-week journey.'
  },
  {
    id: 'nat-21-green',
    name: '21-Day Green Pass (First Class)',
    japanese: 'グリーン車用 21日間',
    durationDays: 21,
    type: 'national',
    classType: 'green',
    priceJPY: 140000,
    coveredAreas: ['tokyo', 'yokohama', 'nagoya', 'kanazawa', 'kyoto', 'osaka', 'nara', 'kobe', 'hiroshima', 'fukuoka', 'sendai', 'hakodate', 'sapporo'],
    description: 'The ultimate luxury train travel pass for deep country expeditions.'
  },
  // Regional Passes
  {
    id: 'reg-east-5',
    name: 'JR East Pass (Tohoku Area)',
    japanese: 'JR東日本パス（東北エリア）',
    durationDays: 5,
    type: 'regional',
    classType: 'ordinary',
    priceJPY: 30000,
    coveredAreas: ['tokyo', 'yokohama', 'sendai', 'hakodate'],
    description: 'Covers Shinkansen and local lines in Eastern Japan and Kanto, extending up to southern Hokkaido (Hakodate).'
  },
  {
    id: 'reg-west-5',
    name: 'JR Kansai Wide Area Pass',
    japanese: 'JR関西ワイドエリアパス',
    durationDays: 5,
    type: 'regional',
    classType: 'ordinary',
    priceJPY: 120000 / 10, // ¥12,000 (Adjust typo ¥120,000 to correct ¥12,000)
    coveredAreas: ['kyoto', 'osaka', 'nara', 'kobe'],
    description: 'Extremely cost-effective pass for exploring Kyoto, Osaka, Nara, Kobe, and Himeji.'
  },
  {
    id: 'reg-kyushu-7',
    name: 'JR Kyushu Rail Pass (All Kyushu)',
    japanese: 'JR九州レールパス（全九州）',
    durationDays: 7,
    type: 'regional',
    classType: 'ordinary',
    priceJPY: 26000,
    coveredAreas: ['fukuoka'],
    description: 'Covers both northern and southern Kyushu railroads, including Kyushu Shinkansen.'
  },
  {
    id: 'reg-hokkaido-7',
    name: 'JR Hokkaido Rail Pass',
    japanese: 'JR北海道レールパス',
    durationDays: 7,
    type: 'regional',
    classType: 'ordinary',
    priceJPY: 26000,
    coveredAreas: ['hakodate', 'sapporo'],
    description: 'Covers all JR trains (excluding Hokkaido Shinkansen south of Shin-Hakodate).'
  }
];

export const CURRENCIES: Currency[] = [
  { code: 'JPY', symbol: '¥', rate: 1.0, label: 'JPY' },
  { code: 'USD', symbol: '$', rate: 0.0062, label: 'USD' },
  { code: 'EUR', symbol: '€', rate: 0.0058, label: 'EUR' },
  { code: 'GBP', symbol: '£', rate: 0.0049, label: 'GBP' },
  { code: 'AUD', symbol: 'A$', rate: 0.0094, label: 'AUD' },
  { code: 'SGD', symbol: 'S$', rate: 0.0084, label: 'SGD' },
  { code: 'IDR', symbol: 'Rp', rate: 95.8, label: 'IDR' }
];

// Fare Database with manual accurate overrides for popular paired routes
interface RoutePrice {
  fareJPY: number;
  durationMinutes: number;
  distanceKm: number;
  shinkansenAvailable: boolean;
}

const FARE_MATRIX: Record<string, Record<string, RoutePrice>> = {
  tokyo: {
    yokohama: { fareJPY: 490, durationMinutes: 25, distanceKm: 30, shinkansenAvailable: false },
    nagoya: { fareJPY: 11500, durationMinutes: 100, distanceKm: 342, shinkansenAvailable: true },
    kyoto: { fareJPY: 14100, durationMinutes: 135, distanceKm: 513, shinkansenAvailable: true },
    osaka: { fareJPY: 14700, durationMinutes: 150, distanceKm: 552, shinkansenAvailable: true },
    hiroshima: { fareJPY: 19400, durationMinutes: 240, distanceKm: 894, shinkansenAvailable: true },
    fukuoka: { fareJPY: 23300, durationMinutes: 300, distanceKm: 1174, shinkansenAvailable: true },
    sendai: { fareJPY: 11400, durationMinutes: 90, distanceKm: 351, shinkansenAvailable: true },
    hakodate: { fareJPY: 23400, durationMinutes: 250, distanceKm: 823, shinkansenAvailable: true },
    sapporo: { fareJPY: 28400, durationMinutes: 480, distanceKm: 1152, shinkansenAvailable: true }, // Tokyo-Hakodate (Shinkansen) + Hakodate-Sapporo (Express)
    kanazawa: { fareJPY: 14300, durationMinutes: 150, distanceKm: 450, shinkansenAvailable: true },
    nara: { fareJPY: 14900, durationMinutes: 190, distanceKm: 550, shinkansenAvailable: true }, // via Kyoto Shinkansen
    kobe: { fareJPY: 15400, durationMinutes: 170, distanceKm: 585, shinkansenAvailable: true }
  },
  osaka: {
    kyoto: { fareJPY: 580, durationMinutes: 30, distanceKm: 43, shinkansenAvailable: true }, // can use local or shinkansen
    nara: { fareJPY: 820, durationMinutes: 40, distanceKm: 40, shinkansenAvailable: false },
    kobe: { fareJPY: 420, durationMinutes: 22, distanceKm: 30, shinkansenAvailable: true },
    hiroshima: { fareJPY: 10600, durationMinutes: 85, distanceKm: 341, shinkansenAvailable: true },
    fukuoka: { fareJPY: 15600, durationMinutes: 150, distanceKm: 622, shinkansenAvailable: true },
    kanazawa: { fareJPY: 8000, durationMinutes: 170, distanceKm: 267, shinkansenAvailable: true }, // limited express Thunderbird
    nagoya: { fareJPY: 6700, durationMinutes: 50, distanceKm: 186, shinkansenAvailable: true },
    sendai: { fareJPY: 22500, durationMinutes: 270, distanceKm: 903, shinkansenAvailable: true }
  },
  kyoto: {
    nara: { fareJPY: 720, durationMinutes: 45, distanceKm: 41, shinkansenAvailable: false },
    kobe: { fareJPY: 1110, durationMinutes: 50, distanceKm: 73, shinkansenAvailable: true },
    hiroshima: { fareJPY: 11500, durationMinutes: 100, distanceKm: 380, shinkansenAvailable: true },
    fukuoka: { fareJPY: 16500, durationMinutes: 170, distanceKm: 665, shinkansenAvailable: true },
    kanazawa: { fareJPY: 7400, durationMinutes: 130, distanceKm: 225, shinkansenAvailable: true },
    nagoya: { fareJPY: 5900, durationMinutes: 35, distanceKm: 147, shinkansenAvailable: true }
  },
  fukuoka: {
    hiroshima: { fareJPY: 9400, durationMinutes: 70, distanceKm: 280, shinkansenAvailable: true }
  },
  hakodate: {
    sapporo: { fareJPY: 9440, durationMinutes: 230, distanceKm: 318, shinkansenAvailable: false } // Ltd Express Hokuto
  }
};

// Calculate cost for a specific route segment
export const calculateSegmentCost = (
  from: string,
  to: string,
  trainType: Route['trainType'],
  seatType: Route['seatType']
): { fare: number; distance: number; duration: number; shinkansen: boolean } => {
  if (from === to) {
    return { fare: 0, distance: 0, duration: 0, shinkansen: false };
  }

  // Lookup in matrix bidirectional
  let match = FARE_MATRIX[from]?.[to] || FARE_MATRIX[to]?.[from];

  let baseFare = 0;
  let distance = 0;
  let duration = 0;
  let shinkansenAvailable = false;

  if (match) {
    baseFare = match.fareJPY;
    distance = match.distanceKm;
    duration = match.durationMinutes;
    shinkansenAvailable = match.shinkansenAvailable;
  } else {
    // If no direct database match, compute a dynamic synthetic fallback
    // relative to standard geography distances.
    // Standard JR tariff estimation: ~¥20 - ¥30 per km for Shinkansen, ~¥15 per km for local
    const p1 = CITIES_COORDS[from] || { x: 500, y: 500 };
    const p2 = CITIES_COORDS[to] || { x: 500, y: 500 };
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const pixelDist = Math.sqrt(dx * dx + dy * dy);
    
    // Scale pixel distance to real world KM (estimated scale factor: 1 pixel ~ 2.2 km)
    distance = Math.round(pixelDist * 2.2);
    shinkansenAvailable = trainType === 'shinkansen';
    
    if (trainType === 'shinkansen') {
      baseFare = Math.round(distance * 24 + 4000);
      duration = Math.round(distance * 0.45 + 20); // very fast Shinkansen speeds
    } else if (trainType === 'express') {
      baseFare = Math.round(distance * 18 + 2000);
      duration = Math.round(distance * 0.9 + 30);
    } else {
      baseFare = Math.round(distance * 15);
      duration = Math.round(distance * 1.5 + 10);
    }
  }

  // Seat Type Surcharge adjustments
  let seatSurcharge = 0;
  
  if (shinkansenAvailable && trainType === 'shinkansen') {
    if (seatType === 'reserved') {
      seatSurcharge = 530; // standard JR seat reservation fee
    } else if (seatType === 'green') {
      seatSurcharge = Math.round(distance * 5 + 3000); // green car upgrade is distance dependent
    }
  } else if (trainType === 'express') {
    if (seatType === 'reserved') {
      seatSurcharge = 330;
    } else if (seatType === 'green') {
      seatSurcharge = Math.round(distance * 3 + 2000);
    }
  }

  return {
    fare: Math.max(150, baseFare + seatSurcharge),
    distance: Math.max(10, distance),
    duration: Math.max(5, duration),
    shinkansen: shinkansenAvailable && trainType === 'shinkansen'
  };
};

const CITIES_COORDS: Record<string, { x: number; y: number }> = {
  tokyo: { x: 620, y: 440 },
  yokohama: { x: 610, y: 462 },
  nagoya: { x: 520, y: 490 },
  kanazawa: { x: 510, y: 390 },
  kyoto: { x: 450, y: 485 },
  nara: { x: 460, y: 510 },
  osaka: { x: 430, y: 495 },
  kobe: { x: 410, y: 490 },
  hiroshima: { x: 290, y: 512 },
  fukuoka: { x: 160, y: 545 },
  sendai: { x: 695, y: 320 },
  hakodate: { x: 690, y: 195 },
  sapporo: { x: 740, y: 110 }
};

// Check if a segment is coverable by a pass
export const isCityCoveredByPass = (cityId: string, passId: string): boolean => {
  const pass = JR_PASS_OPTIONS.find(p => p.id === passId);
  if (!pass) return false;
  if (pass.type === 'national') return true; // Whole national pass covers everything in our list
  return pass.coveredAreas.includes(cityId);
};

// Preset Intineraries
export const PRESETS: ItineraryPreset[] = [
  {
    id: 'golden',
    name: 'Classic Golden Route',
    durationDays: 7,
    description: 'First-time visitor path connecting high-capacity cities, historical artifacts, and gourmet centers.',
    routes: [
      { from: 'tokyo', to: 'kyoto', date: '2026-06-25', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false },
      { from: 'kyoto', to: 'nara', date: '2026-06-27', trainType: 'local', seatType: 'unreserved', roundTrip: true },
      { from: 'kyoto', to: 'osaka', date: '2026-06-28', trainType: 'local', seatType: 'unreserved', roundTrip: false },
      { from: 'osaka', to: 'tokyo', date: '2026-06-30', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false }
    ]
  },
  {
    id: 'northern',
    name: 'Northern Japan Splendor',
    durationDays: 14,
    description: 'Uncover the lush scenery of Tohoku and the wild culinary landscapes of Hokkaido.',
    routes: [
      { from: 'tokyo', to: 'sendai', date: '2026-07-02', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false },
      { from: 'sendai', to: 'hakodate', date: '2026-07-05', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false },
      { from: 'hakodate', to: 'sapporo', date: '2026-07-08', trainType: 'express', seatType: 'reserved', roundTrip: false },
      { from: 'sapporo', to: 'tokyo', date: '2026-07-12', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false }
    ]
  },
  {
    id: 'kyushu',
    name: 'Kyushu Explorer',
    durationDays: 7,
    description: 'Hot springs, active volcanoes, and famous Hakata tonkotsu ramen in Japan\'s sunny south.',
    routes: [
      { from: 'tokyo', to: 'fukuoka', date: '2026-08-01', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false },
      { from: 'fukuoka', to: 'hiroshima', date: '2026-08-04', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false },
      { from: 'hiroshima', to: 'tokyo', date: '2026-08-06', trainType: 'shinkansen', seatType: 'reserved', roundTrip: false }
    ]
  }
];
