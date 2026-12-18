export const NF = {
  qr: '\uf029',
  user: '\uf007',
  play: '\uf04b',
  limit: '\uedec',   // nf-fa-dice
  pot: '\uf091',     // nf-fa-trophy
  ante: '\u{f188f}', // nf-md-hand_coin
  deck: '\u{f18af}', // nf-md-cards_playing_spade_multiple
  chips: '\uede8',   // nf-fa-coins
  bet: '\ue26b',     // nf-fae-coins
  sigma: '\u{f04a0}', // nf-md-sigma
  cards: '\u{f0638}', // nf-md-cards
  bell: '\uf0f3',
  trophy: '\uf091',
  reset: '\uf0e2',
  eye: '\uf06e',
  next: '\uf061',
  help: '\uf059',
  info: '\uf05a',
  tune: '\uf1de',    // nf-fa-sliders
  plus: '\uf067',
  pause: '\uf04c',
  fold: '\uf05e',
  check: '\uf00c',
  raise: '\uf062',
};

export function nf(glyph) {
  return `<span class="nf" aria-hidden="true">${glyph}</span>`;
}

export function nfAfter(glyph) {
  return `<span class="nf nf-after" aria-hidden="true">${glyph}</span>`;
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function isNegativeCard(c) {
  const vals = Array.isArray(c.values) && c.values.length > 0 ? c.values : [c.value];
  return Math.max(...vals) < 0;
}
