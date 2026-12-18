import { sanitizeDeckSpec } from './config.mjs';

export function buildDeck(deckInput, rng = Math.random) {
  const spec = Array.isArray(deckInput) ? deckInput : sanitizeDeckSpec(null, deckInput);
  const cards = [];
  let seq = 0;
  for (const entry of spec) {
    const values =
      Array.isArray(entry.values) && entry.values.length > 0
        ? entry.values
        : [Number(entry.value) || 0];
    const label = String(entry.label ?? values[0]);
    const primaryVal = values[0];
    for (let i = 0; i < entry.count; i++) {
      cards.push({
        id: `c_${seq++}_${label}`,
        label,
        value: primaryVal,
        values: [...values],
        public: false,
      });
    }
  }
  // Fisher-Yates shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function handSum(cards, limit = null) {
  let sums = new Set([0]);
  for (const c of cards) {
    const vals =
      Array.isArray(c.values) && c.values.length > 0 ? c.values : [Number(c.value) || 0];
    const next = new Set();
    for (const s of sums) {
      for (const v of vals) next.add(s + v);
    }
    sums = next;
  }
  const arr = [...sums];
  if (limit === null || limit === undefined) {
    return Math.max(...arr);
  }
  const valid = arr.filter((s) => s <= limit);
  if (valid.length > 0) return Math.max(...valid);
  return Math.min(...arr);
}
