// Mossbell Garden — tuning and content data.
// Every number the game balances on lives here so the rules can be read
// in one place. No DOM, no randomness: safe to import from Node tests.

export const GARDEN_NAME = 'Mossbell Garden';
export const TOTAL_DAYS = 30;
export const SEASON_LENGTH = 10;
export const ACTIONS_PER_DAY = 16;
export const CAN_CAPACITY = 8;
export const WATER_PER_POUR = 2;
export const COMPOST_COST = 4;
export const MAX_FERTILITY = 3;
export const PLOTS_PER_BED = 6;
export const BED_COUNT = 4;

export const SEASONS = [
  { name: 'Spring', tint: '#7ec850', bonusCrop: 'sunpetal', blurb: 'Sunpetals pay double' },
  { name: 'Summer', tint: '#f2a93b', bonusCrop: 'moonmelon', blurb: 'Moonmelons pay double' },
  { name: 'Autumn', tint: '#d97b4f', bonusCrop: 'emberberry', blurb: 'Emberberries pay double' },
];

// Crops pay off on different schedules: fast and cheap, steady, slow and
// rich, slowest and richest. Each crop's bonus season doubles its price.
export const CROPS = {
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal',
    seedCost: 2,
    growDays: 2,
    sell: 6,
    bonusSeason: 'Spring',
    petal: '#f2c230',
    leaf: '#4d9b3a',
    stem: '#3d7d2e',
    note: 'Fast bloom',
  },
  cloudcarrot: {
    id: 'cloudcarrot',
    name: 'Cloudcarrot',
    seedCost: 3,
    growDays: 3,
    sell: 10,
    bonusSeason: null,
    petal: '#e8821e',
    leaf: '#5aa843',
    stem: '#4a8a35',
    note: 'Steady all season',
  },
  moonmelon: {
    id: 'moonmelon',
    name: 'Moonmelon',
    seedCost: 6,
    growDays: 4,
    sell: 18,
    bonusSeason: 'Summer',
    petal: '#3fae9c',
    leaf: '#3f8f5f',
    stem: '#2f7a4a',
    note: 'Big fruit, big pay',
  },
  emberberry: {
    id: 'emberberry',
    name: 'Emberberry',
    seedCost: 9,
    growDays: 5,
    sell: 28,
    bonusSeason: 'Autumn',
    petal: '#d63a2f',
    leaf: '#5d8a3c',
    stem: '#4a7030',
    note: 'Slowest, richest',
  },
};

export const CROP_ORDER = ['sunpetal', 'cloudcarrot', 'moonmelon', 'emberberry'];

export const STARTING_COINS = 20;
export const STARTING_SEEDS = { sunpetal: 6, cloudcarrot: 4, moonmelon: 2, emberberry: 2 };

// Weather: rain soaks every bed for free, sun and cloud do nothing special.
export const WEATHER = {
  sun: { label: 'Sunny', chance: 0.55 },
  cloud: { label: 'Cloudy', chance: 0.2 },
  rain: { label: 'Rainy', chance: 0.25 },
};

export function seasonForDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_LENGTH));
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_LENGTH) + 1;
}

export function sellPrice(cropId, day) {
  const crop = CROPS[cropId];
  const season = seasonForDay(day);
  const doubled = crop.bonusSeason !== null && crop.bonusSeason === season.name;
  return doubled ? crop.sell * 2 : crop.sell;
}

export function isBonusSeason(cropId, day) {
  const crop = CROPS[cropId];
  return crop.bonusSeason !== null && seasonForDay(day).name === crop.bonusSeason;
}
