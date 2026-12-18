export const DEFAULT_DECK_SPEC = [
  { label: '7', values: [7], count: 1 },
  { label: '6', values: [6], count: 2 },
  { label: '5', values: [5], count: 3 },
  { label: '4', values: [4], count: 4 },
  { label: '3', values: [3], count: 5 },
  { label: '2', values: [2], count: 6 },
  { label: '1', values: [1], count: 7 },
  { label: '-1', values: [-1], count: 7 },
];

export const BLACKJACK_DECK_SPEC = [
  { label: 'A', values: [1, 11], count: 4 },
  { label: 'K', values: [10], count: 4 },
  { label: 'Q', values: [10], count: 4 },
  { label: 'J', values: [10], count: 4 },
  { label: '10', values: [10], count: 4 },
  { label: '9', values: [9], count: 4 },
  { label: '8', values: [8], count: 4 },
  { label: '7', values: [7], count: 4 },
  { label: '6', values: [6], count: 4 },
  { label: '5', values: [5], count: 4 },
  { label: '4', values: [4], count: 4 },
  { label: '3', values: [3], count: 4 },
  { label: '2', values: [2], count: 4 },
];

export const PRESET_CONFIGS = {
  classic: {
    startingChips: 30,
    startingAnte: 1,
    anteIncreaseEvery: 10,
    anteIncrement: 1,
    limitMin: 5,
    limitMax: 12,
    initialCards: 3,
    revealMode: 'choose', // 'choose' | 'random' | 'none'
    tieBreakMode: 'more_cards', // 'more_cards' | 'split'
    firstPlayerMode: 'random', // 'random' | 'seat'
    deckSpec: DEFAULT_DECK_SPEC,
  },
  blackjack: {
    startingChips: 50,
    startingAnte: 1,
    anteIncreaseEvery: 10,
    anteIncrement: 1,
    limitMin: 21,
    limitMax: 21,
    initialCards: 2,
    revealMode: 'random',
    tieBreakMode: 'split',
    firstPlayerMode: 'seat',
    deckSpec: BLACKJACK_DECK_SPEC,
  },
  party: {
    startingChips: 20,
    startingAnte: 2,
    anteIncreaseEvery: 4,
    anteIncrement: 1,
    limitMin: 6,
    limitMax: 9,
    initialCards: 3,
    revealMode: 'none',
    tieBreakMode: 'split',
    firstPlayerMode: 'random',
    deckSpec: DEFAULT_DECK_SPEC,
  },
};

export const DEFAULT_CONFIG = {
  ...PRESET_CONFIGS.classic,
  deckCounts: {
    '7': 1,
    '6': 2,
    '5': 3,
    '4': 4,
    '3': 5,
    '2': 6,
    '1': 7,
    '-1': 7,
  },
};

export function sanitizeDeckSpec(rawSpec, rawCounts) {
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Math.floor(n)));
  if (Array.isArray(rawSpec) && rawSpec.length > 0) {
    const cleaned = [];
    for (const item of rawSpec.slice(0, 24)) {
      if (!item || typeof item !== 'object') continue;
      const rawVals = Array.isArray(item.values)
        ? item.values
        : String(item.values ?? item.value ?? '')
            .split(/[,/\s]+/)
            .filter(Boolean);
      const values = [
        ...new Set(
          rawVals
            .map((v) => Number(v))
            .filter((n) => Number.isFinite(n))
            .map((n) => clamp(n, -99, 99))
        ),
      ].sort((a, b) => a - b);
      if (values.length === 0) continue;
      const label = String(item.label ?? values[0]).trim().slice(0, 6) || String(values[0]);
      const countNum = Number(item.count);
      const count = Number.isFinite(countNum) ? clamp(countNum, 0, 52) : 0;
      cleaned.push({ label, values, count });
    }
    if (cleaned.length > 0) return cleaned;
  }

  if (rawCounts && typeof rawCounts === 'object') {
    const fallback = structuredClone(DEFAULT_DECK_SPEC);
    for (const entry of fallback) {
      if (Object.prototype.hasOwnProperty.call(rawCounts, entry.label)) {
        const n = Number(rawCounts[entry.label]);
        if (Number.isFinite(n)) entry.count = clamp(n, 0, 52);
      }
    }
    return fallback;
  }

  return structuredClone(DEFAULT_DECK_SPEC);
}

export function sanitizeConfig(raw = {}) {
  const base = structuredClone(DEFAULT_CONFIG);
  const int = (v, fallback, min, max) => {
    const n = Math.floor(Number(v));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  };
  base.startingChips = int(raw.startingChips, base.startingChips, 5, 500);
  base.startingAnte = int(raw.startingAnte, base.startingAnte, 1, 50);
  base.anteIncreaseEvery = int(raw.anteIncreaseEvery, base.anteIncreaseEvery, 0, 50);
  base.anteIncrement = int(raw.anteIncrement, base.anteIncrement, 0, 20);
  base.limitMin = int(raw.limitMin, base.limitMin, 1, 99);
  base.limitMax = int(raw.limitMax, base.limitMax, base.limitMin, 99);
  base.initialCards = int(raw.initialCards, base.initialCards, 1, 7);
  base.revealMode =
    raw.revealMode === 'random' || raw.revealMode === 'none' ? raw.revealMode : 'choose';
  base.tieBreakMode = raw.tieBreakMode === 'split' ? 'split' : 'more_cards';
  base.firstPlayerMode = raw.firstPlayerMode === 'seat' ? 'seat' : 'random';
  base.deckSpec = sanitizeDeckSpec(raw.deckSpec, raw.deckCounts);

  // Keep legacy deckCounts synced for single-value numeric cards
  base.deckCounts = {};
  for (const entry of base.deckSpec) {
    base.deckCounts[entry.label] = entry.count;
  }
  return base;
}
