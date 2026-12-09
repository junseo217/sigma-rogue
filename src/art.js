// Σ-Rogue illustration kit — every picture in the game is drawn here as inline SVG.
// Style: "Arcane Codex" — ink-dark silhouettes, gilded line work, jewel-tone glows.
// enemyArt(enemy) · cardArt(card) · relicArt(id) · nodeIcon(type) · eventArt(id) · icon(name)

/* ----------------------------------------------------------------- utils */
const OUT = '#0a0b10';
const GOLD = '#e3c27a';
const GOLD_HI = '#f8ebc6';
const GOLD_LO = '#9a7a3b';

function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Lighten (f>0) or darken (f<0) a hex colour. */
export function shade(hex, f) {
  const [r, g, b] = hexToRgb(hex);
  const t = f < 0 ? 0 : 255;
  const p = Math.abs(f);
  const c = (v) => Math.round((t - v) * p + v).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/* ------------------------------------------------------------- UI icons */
// 24×24 line icons, stroke = currentColor. Hand-drawn for this game.
const ICONS = {
  sword: '<path d="M20.5 3.5l-1 4.5L9.5 18 6 14.5 16 4.5z"/><path d="M4.5 13l6.5 6.5"/><path d="M7.2 16.8 3.5 20.5"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 7.9-7.5 9.5-4.3-1.6-7.5-5-7.5-9.5V6z"/><path d="M12 7.5v9M8.5 11h7" opacity=".55"/>',
  heart: '<path fill="currentColor" stroke="none" d="M12 20.5C5 16 3 12.2 3 9.2 3 6.6 5 4.5 7.5 4.5c1.9 0 3.5 1.1 4.5 2.8 1-1.7 2.6-2.8 4.5-2.8C19 4.5 21 6.6 21 9.2c0 3-2 6.8-9 11.3z"/>',
  bolt: '<path fill="currentColor" stroke="none" d="M13.2 2.5 5 13.6h6.4l-1 7.9 8.6-11.6h-6.5z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/>',
  skull: '<path d="M12 3.5c-4.4 0-7.5 3-7.5 7 0 2.4 1.1 4 2.8 5.1V19h9.4v-3.4c1.7-1.1 2.8-2.7 2.8-5.1 0-4-3.1-7-7.5-7z"/><circle cx="9.2" cy="11" r="1.6" fill="currentColor"/><circle cx="14.8" cy="11" r="1.6" fill="currentColor"/><path d="M10.5 19v-2.5M13.5 19v-2.5"/>',
  crown: '<path d="M3.5 18 5 7.5l4.5 4.5L12 5l2.5 7 4.5-4.5L20.5 18z"/><path d="M4 21h16"/>',
  flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.3 3.8-8.3.4 2 1.4 3 2.5 3.6C12 7.4 13 5 12.6 2.8c3.8 2.2 5.9 6.1 5.9 10.8C18.5 18 15.8 21 12 21z"/><path d="M12 21c-1.6 0-2.7-1.1-2.7-2.6 0-1.6 1.4-2.6 2.2-4 1.6 1 3.2 2.3 3.2 4 0 1.5-1.1 2.6-2.7 2.6z" opacity=".55"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  sparkle: '<path d="M12 2.8c.7 5.2 2.5 7.4 9.2 9.2-6.7 1.8-8.5 4-9.2 9.2-.7-5.2-2.5-7.4-9.2-9.2 6.7-1.8 8.5-4 9.2-9.2z"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.4a2.6 2.6 0 1 1 3.7 2.4c-.7.3-1.1.9-1.1 1.6v.6"/><circle cx="12" cy="16.9" r=".9" fill="currentColor"/>',
  bag: '<path d="M5.5 8.5h13l-1.2 11.5H6.7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/><path d="M9.5 13.5h5" opacity=".55"/>',
  scales: '<path d="M12 4v16M8 20h8M5 7h14"/><path d="M5 7l-2.5 6h5zM19 7l-2.5 6h5z"/><path d="M2.5 13a2.5 2.5 0 0 0 5 0M16.5 13a2.5 2.5 0 0 0 5 0"/>',
  square: '<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8l4 4-4 4-4-4z"/>',
  spiral: '<path d="M12 12a1.5 1.5 0 0 1 1.5 1.5 3 3 0 0 1-3 3A4.5 4.5 0 0 1 6 12a6 6 0 0 1 6-6 7.5 7.5 0 0 1 7.5 7.5"/>',
  divide: '<path d="M5 12h14"/><circle cx="12" cy="6.5" r="1.4" fill="currentColor"/><circle cx="12" cy="17.5" r="1.4" fill="currentColor"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 9.5h.01M9.3 9.5h.01M12.6 9.5h.01M15.9 9.5h.01M18 9.5h.01M8 14.5h8"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5z"/><path d="M12 6.5v13"/>',
  trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20h7l-1-3h-5z"/>',
  warning: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".9" fill="currentColor"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M4.5 12.5l4.8 4.8L19.5 7"/>',
  undo: '<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
  cards: '<rect x="3.5" y="6.5" width="10.5" height="14" rx="1.6"/><path d="M8.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h8.5A1.5 1.5 0 0 1 20 5v12a1.5 1.5 0 0 1-1.5 1.5H14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  scissors: '<circle cx="6.5" cy="6.5" r="2.6"/><circle cx="6.5" cy="17.5" r="2.6"/><path d="M8.6 8.1 20 18M8.6 15.9 20 6"/>',
  door: '<path d="M5.5 21V4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21"/><path d="M3.5 21h17"/><circle cx="15" cy="12.5" r="1" fill="currentColor"/>',
  bow: '<path d="M5 3.5c8 2 13.5 7.5 15.5 15.5"/><path d="M5 3.5 20.5 19"/><path d="M3.5 20.5l9-9M3.5 20.5h3.5M3.5 20.5V17"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="8.3" cy="8.3" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="15.7" cy="15.7" r="1.3" fill="currentColor"/>',
  quill: '<path d="M20 4C12 4 7 9.5 5.5 18.5"/><path d="M20 4c-.5 6.5-5 11-11.5 11.5"/><path d="M4 20.5l1.5-2"/>',
  arrow: '<path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  hourglass: '<path d="M6 3.5h12M6 20.5h12M7.5 3.5c0 5 9 5 9 8.5s-9 3.5-9 8.5M16.5 3.5c0 5-9 5-9 8.5s9 3.5 9 8.5"/>',
  horn: '<path d="M4 17c2-7 7-11 15-12-2 2-3 4.5-3 7.5-3 0-6 1.5-8.5 5"/><circle cx="7" cy="17.5" r="2.5"/>',
  party: '<path d="M4 20 8.5 8.5l7 7z"/><path d="M13 4.5l.5 2M18.5 6l-1.5 1.5M19.5 11l-2 .5M15 9l3-3"/>',
  rune: '<path d="M12 2.5 20.5 7.5v9L12 21.5 3.5 16.5v-9z"/><path d="M12 7v10M8.5 9.5l7 5M15.5 9.5l-7 5" opacity=".7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  infinity: '<path d="M12 12c-2-2.8-3.8-4.2-5.6-4.2a4.2 4.2 0 0 0 0 8.4c1.8 0 3.6-1.4 5.6-4.2s3.8-4.2 5.6-4.2a4.2 4.2 0 0 1 0 8.4c-1.8 0-3.6-1.4-5.6-4.2z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>'
};
/** Inline UI icon. `cls` adds extra classes. */
export function icon(name, cls = '') {
  const body = ICONS[name] || ICONS.rune;
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

/* ------------------------------------------------------------ map nodes */
// 48×48 two-tone emblems drawn to sit inside the gilded medallion of each map node.
const NODE_ART = {
  combat: `
    <path d="M9 9h4.5l15 15-4.5 4.5L9 13.5z" fill="#c7ccd6" stroke="${OUT}" stroke-width="1.4"/>
    <path d="M39 9h-4.5l-15 15 4.5 4.5L39 13.5z" fill="#e6e9ef" stroke="${OUT}" stroke-width="1.4"/>
    <path d="M14 34l6-6M34 34l-6-6" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M12.5 26.5l9 9M35.5 26.5l-9 9" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="11" cy="37" r="2.6" fill="${GOLD}" stroke="${OUT}"/><circle cx="37" cy="37" r="2.6" fill="${GOLD}" stroke="${OUT}"/>`,
  elite: `
    <path d="M10 15c-3-4-3-8 0-11 0 4 2 6 6 7M38 15c3-4 3-8 0-11 0 4-2 6-6 7" fill="${GOLD}" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M24 8c-8.5 0-14 5.4-14 13 0 4.4 2 7.4 5 9.3V37h18v-6.7c3-1.9 5-4.9 5-9.3C38 13.4 32.5 8 24 8z" fill="#e9e1cf" stroke="${OUT}" stroke-width="1.5"/>
    <path d="M14.5 20.5l7 2.5-1 4.5-6-1.5zM33.5 20.5l-7 2.5 1 4.5 6-1.5z" fill="#d9474f"/>
    <path d="M22.5 29.5h3l-1.5 3z" fill="${OUT}"/>
    <path d="M19 37v-4M24 37v-4M29 37v-4" stroke="${OUT}" stroke-width="1.4"/>`,
  event: `
    <path d="M11 9h22a4 4 0 0 1 4 4v24a2 2 0 0 1-2 2H13a4 4 0 0 1-4-4V11a2 2 0 0 1 2-2z" fill="#2a2140" stroke="${GOLD}" stroke-width="1.6"/>
    <path d="M14 14h18M14 33h18" stroke="${GOLD_LO}" stroke-width="1.2"/>
    <path d="M19.5 20a4.5 4.5 0 1 1 6.3 4.1c-1.1.5-1.8 1.4-1.8 2.6V28" fill="none" stroke="#d3c3ff" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="24" cy="31.5" r="1.7" fill="#d3c3ff"/>
    <circle cx="12.5" cy="24" r="1.4" fill="${GOLD}"/><circle cx="35.5" cy="24" r="1.4" fill="${GOLD}"/>`,
  shop: `
    <path d="M10 18h28l-2.5 20h-23z" fill="#6b4a2a" stroke="${OUT}" stroke-width="1.5"/>
    <path d="M17 18v-3a7 7 0 0 1 14 0v3" fill="none" stroke="${GOLD}" stroke-width="2.2"/>
    <path d="M10 18h28" stroke="${GOLD}" stroke-width="2"/>
    <circle cx="24" cy="28" r="6" fill="${GOLD}" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M24 24.5l3.5 3.5-3.5 3.5-3.5-3.5z" fill="#9a7a3b"/>`,
  rest: `
    <path d="M24 6c5.5 4 8.5 8.5 8.5 13.5 0 5-3.8 8.5-8.5 8.5s-8.5-3.5-8.5-8.5c0-3.5 2-5.5 3.5-8 .8 2.5 2 3.5 3.5 4 .5-3.5 1-6.5 1.5-9.5z" fill="#ffa676" stroke="#d9474f" stroke-width="1.2"/>
    <path d="M24 15c2.5 2 4 4 4 6.5S26.2 26 24 26s-4-2-4-4.5c0-2 1-3.5 2-5 .6 1 1 1.4 1.6 1.6.2-1.4.3-2.4.4-3.1z" fill="#f8ebc6"/>
    <path d="M12 29h24l-3 5H15z" fill="${GOLD}" stroke="${OUT}" stroke-width="1.3"/>
    <path d="M17 34h14l-2 8H19z" fill="#9a7a3b" stroke="${OUT}" stroke-width="1.3"/>
    <path d="M15 42h18" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>`,
  boss: `
    <path d="M7 34 9.5 14l7.5 7.5L24 9l7 12.5 7.5-7.5L41 34z" fill="${GOLD}" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M7 34h34v5H7z" fill="#9a7a3b" stroke="${OUT}" stroke-width="1.5"/>
    <circle cx="24" cy="27" r="3.6" fill="#d9474f" stroke="${OUT}"/>
    <circle cx="14" cy="29" r="2.2" fill="#6cb4ee" stroke="${OUT}"/><circle cx="34" cy="29" r="2.2" fill="#6cb4ee" stroke="${OUT}"/>
    <circle cx="9.5" cy="13" r="2" fill="${GOLD_HI}"/><circle cx="24" cy="8" r="2.2" fill="${GOLD_HI}"/><circle cx="38.5" cy="13" r="2" fill="${GOLD_HI}"/>`
};
export function nodeIcon(type) {
  return `<svg class="node-art" viewBox="0 0 48 48" aria-hidden="true">${NODE_ART[type] || NODE_ART.combat}</svg>`;
}

/* --------------------------------------------------------- mystery events */
const EVENT_ICON = { monty_hall: 'door', zeno_paradox: 'bow', goldbach_oracle: 'scales', kelly_gamble: 'dice' };
export function eventArt(id) {
  return `<span class="event-emblem">${icon(EVENT_ICON[id] || 'question')}</span>`;
}

/* ---------------------------------------------------------------- relics */
// 40×40 gilded objects on a jewel ground. Each relic has a hue + drawing.
const R = (hue, body) => ({ hue, body });
const RELIC_ART = {
  abacus_core: R('#8a5a2b', `<rect x="7" y="8" width="26" height="24" rx="2" fill="none" stroke="${GOLD}" stroke-width="2.2"/>
    <path d="M7 15h26M7 22h26M7 29h26" stroke="${GOLD_LO}" stroke-width="1.2"/>
    ${[[11, 15], [15, 15], [24, 15], [13, 22], [21, 22], [25, 22], [29, 22], [11, 29], [27, 29]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="2.1" fill="#e9a35c" stroke="${OUT}" stroke-width=".8"/>`).join('')}`),
  eratosthenes_sieve: R('#6a4fc4', `<circle cx="20" cy="20" r="13" fill="#2a2140" stroke="${GOLD}" stroke-width="2.2"/>
    ${[...Array(16)].map((_, i) => { const x = 12.5 + (i % 4) * 5, y = 12.5 + Math.floor(i / 4) * 5; const p = [1, 2, 4, 6, 9, 11, 13].includes(i); return `<circle cx="${x}" cy="${y}" r="1.6" fill="${p ? '#f8ebc6' : '#4b3d72'}"/>`; }).join('')}`),
  pythagoras_tablet: R('#5b6475', `<path d="M8 6h24l2 28H6z" fill="#c9c2b0" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M13 27V16l12 11z" fill="none" stroke="#3a3326" stroke-width="1.6"/>
    <rect x="9" y="16" width="4" height="11" fill="#e3c27a" opacity=".7"/><rect x="13" y="27" width="12" height="4" fill="#6cb4ee" opacity=".7"/>
    <path d="M19 21.5l6-6 5.5 5.5-6 6" fill="#d9474f" opacity=".55"/>`),
  euler_identity: R('#2b67a3', `<circle cx="20" cy="20" r="12" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
    <path d="M20 20l8.5-8.5" stroke="${GOLD_HI}" stroke-width="1.6"/><circle cx="8" cy="20" r="2.4" fill="#f0716f" stroke="${OUT}" stroke-width=".8"/>
    <text x="21" y="25" text-anchor="middle" font-family="Noto Serif KR, Georgia, serif" font-style="italic" font-weight="700" font-size="15" fill="${GOLD_HI}">e</text>`),
  gauss_sequence: R('#2b7d54', `${[1, 2, 3, 4, 5].map((n, i) => `<rect x="${7 + i * 5.4}" y="${32 - n * 4.6}" width="4.4" height="${n * 4.6}" fill="${i % 2 ? GOLD : GOLD_HI}" stroke="${OUT}" stroke-width=".8"/>`).join('')}
    <path d="M7 32h27" stroke="${GOLD}" stroke-width="1.6"/>`),
  golden_compass: R('#9a7a3b', `<path d="M20 20a2 2 0 1 1 2-2 4 4 0 0 1-4 4 7 7 0 0 1-7-7 11 11 0 0 1 11-11" fill="none" stroke="#f8ebc6" stroke-width="1.4" opacity=".7"/>
    <circle cx="20" cy="8" r="2.6" fill="${GOLD}" stroke="${OUT}"/>
    <path d="M19 10 11 33M21 10l8 23" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/><path d="M14 24h12" stroke="${GOLD_LO}" stroke-width="1.6"/>`),
  fermat_margin: R('#66512a', `<path d="M20 11c-3-2-7-2.5-12-2v21c5-.5 9 0 12 2 3-2 7-2.5 12-2V9c-5-.5-9 0-12 2z" fill="#efe4c8" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M20 11v21" stroke="#9a7a3b"/><path d="M11 14h6M11 18h6M11 22h4M23 14h6M23 18h4" stroke="#8a7a5a" stroke-width="1"/>
    <path d="M34 4c-6 2-9 8-10 15l2 .5c1.5-6 4-11 8-15.5z" fill="#fff" stroke="${OUT}" stroke-width="1"/>`),
  pascal_prism: R('#3f8fd6', `<path d="M20 6 33 30H7z" fill="#a8d4f8" fill-opacity=".35" stroke="${GOLD_HI}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M2 20l12-1" stroke="#fff" stroke-width="1.6"/><path d="M26 18l12-6M26.5 20l12-2M27 22l11 2" stroke-width="1.6"/>
    <path d="M26 18l12-6" stroke="#f0716f"/><path d="M26.5 20l12-2" stroke="#e3c27a"/><path d="M27 22l11 2" stroke="#6cb4ee"/>`),
  qed_seal: R('#a5303a', `<path d="M20 5l3.2 2.4 4-.4 1.6 3.7 3.7 1.6-.4 4L34.5 20l-2.4 3.2.4 4-3.7 1.6-1.6 3.7-4-.4L20 35l-3.2-2.4-4 .4-1.6-3.7-3.7-1.6.4-4L5.5 20l2.4-3.2-.4-4 3.7-1.6 1.6-3.7 4 .4z" fill="#c23a44" stroke="${OUT}" stroke-width="1.2"/>
    <circle cx="20" cy="20" r="9" fill="none" stroke="#ff9c96" stroke-width="1"/>
    <text x="20" y="23.5" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="8.5" fill="${GOLD_HI}">QED</text>`),
  modulo_clock: R('#66512a', `<circle cx="20" cy="20" r="13" fill="#1c2029" stroke="${GOLD}" stroke-width="2.2"/>
    ${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6, r1 = i % 3 ? 10.5 : 9, x1 = 20 + Math.sin(a) * r1, y1 = 20 - Math.cos(a) * r1, x2 = 20 + Math.sin(a) * 12, y2 = 20 - Math.cos(a) * 12; return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${GOLD_HI}" stroke-width="1"/>`; }).join('')}
    <path d="M20 20V11M20 20l6 3" stroke="${GOLD_HI}" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="20" r="1.6" fill="${GOLD}"/>`),
  sub_abacus: R('#2b7d54', `<rect x="8" y="10" width="24" height="20" rx="2" fill="none" stroke="${GOLD}" stroke-width="2"/>
    <path d="M8 17h24M8 24h24" stroke="${GOLD_LO}" stroke-width="1.2"/>
    <ellipse cx="13" cy="17" rx="2.4" ry="2" fill="#6fd09a" stroke="${OUT}" stroke-width=".8"/><ellipse cx="27" cy="24" rx="2.4" ry="2" fill="#6fd09a" stroke="${OUT}" stroke-width=".8"/>
    <path d="M14 34h12" stroke="${GOLD_HI}" stroke-width="3" stroke-linecap="round"/>`),
  addition_lens: R('#2b67a3', `<circle cx="17" cy="17" r="10" fill="#a8d4f8" fill-opacity=".25" stroke="${GOLD}" stroke-width="2.6"/>
    <path d="M24.5 24.5l9 9" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>
    <path d="M17 12v10M12 17h10" stroke="${GOLD_HI}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M11 13a7 7 0 0 1 4-3.5" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>`),
  inverse_key: R('#6a4fc4', `<circle cx="13" cy="15" r="7" fill="none" stroke="${GOLD}" stroke-width="2.6"/>
    <path d="M18 20l15 13M28 28.5l3-3M31 31l3-3" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M10 15h6" stroke="${GOLD_HI}" stroke-width="1.4"/><circle cx="13" cy="12.2" r="1" fill="${GOLD_HI}"/><circle cx="13" cy="17.8" r="1" fill="${GOLD_HI}"/>`),
  patience_hourglass: R('#9a7a3b', `<path d="M11 6h18M11 34h18" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M13 7c0 7 6 8 6 13s-6 6-6 13h14c0-7-6-8-6-13s6-6 6-13z" fill="#a8d4f8" fill-opacity=".18" stroke="${GOLD_HI}" stroke-width="1.4"/>
    <path d="M15 31c1-3 3-4 5-4s4 1 5 4zM16.5 12h7l-3.5 5z" fill="#e9c37a"/><path d="M20 18v8" stroke="#e9c37a" stroke-width=".8"/>`),
  prime_oracle: R('#6a4fc4', `<path d="M20 12c-3-2-7-2.5-12-2v20c5-.5 9 0 12 2 3-2 7-2.5 12-2V10c-5-.5-9 0-12 2z" fill="#3a2a66" stroke="${GOLD}" stroke-width="1.6"/>
    <path d="M20 12v20" stroke="${GOLD}" stroke-width="1"/>
    <path d="M14 16l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="${GOLD_HI}"/>
    <text x="26.5" y="25" text-anchor="middle" font-family="Noto Serif KR, Georgia, serif" font-weight="700" font-size="10" fill="#d3c3ff">ℙ</text>`),
  additive_shield: R('#2b67a3', `<path d="M20 5l12 4.5v8.5c0 7-5 12.5-12 15-7-2.5-12-8-12-15V9.5z" fill="#7d8798" stroke="${OUT}" stroke-width="1.4"/>
    <path d="M20 8l9 3.5v6.5c0 5.5-3.8 9.8-9 11.8-5.2-2-9-6.3-9-11.8v-6.5z" fill="none" stroke="${GOLD}" stroke-width="1.2"/>
    <path d="M20 12v13M13.5 18.5h13" stroke="${GOLD_HI}" stroke-width="3" stroke-linecap="round"/>`),
  fibonacci_scroll: R('#2b7d54', `<rect x="9" y="9" width="22" height="22" rx="1.5" fill="#efe4c8" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M7 9h26M7 31h26" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M21 20a1.4 1.4 0 1 1-1.4-1.4 2.8 2.8 0 0 1 2.8 2.8 4.6 4.6 0 0 1-4.6 4.6 7.4 7.4 0 0 1-7.4-7.4 12 12 0 0 1 12-6.5" fill="none" stroke="#2b7d54" stroke-width="1.6"/>`),
  square_charm: R('#3f8fd6', `<path d="M20 3v6" stroke="${GOLD}" stroke-width="1.4"/><path d="M20 9l11 11-11 11L9 20z" fill="#2b67a3" stroke="${GOLD}" stroke-width="2"/>
    <rect x="15" y="15" width="10" height="10" fill="#a8d4f8" stroke="${GOLD_HI}" stroke-width="1.2" transform="rotate(45 20 20)"/>
    <text x="20" y="23.3" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="8" fill="#163a5c">n²</text>`),
  prime_blade: R('#6a4fc4', `<path d="M30 4l2 4-17 17-4-2z" fill="#e6e9ef" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M30 4l-15.5 19.5" stroke="#b79cff" stroke-width="1.4"/>
    <path d="M9 21l10 10M12 28l-5 5" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M33 14l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#f8ebc6"/>`),
  divisor_chain: R('#5b6475', `${[0, 1, 2].map((i) => `<rect x="${5 + i * 9}" y="${21 - i * 7}" width="13" height="8" rx="4" fill="none" stroke="${i === 1 ? GOLD_HI : GOLD}" stroke-width="2.4" transform="rotate(-38 ${11.5 + i * 9} ${25 - i * 7})"/>`).join('')}`),
  zero_stone: R('#5b6475', `<ellipse cx="20" cy="21" rx="12" ry="11" fill="#8a93a3" stroke="${OUT}" stroke-width="1.3"/>
    <ellipse cx="20" cy="21" rx="5.5" ry="7" fill="none" stroke="#dce2eb" stroke-width="2.6"/>
    <path d="M12 16a9 9 0 0 1 5-4.5" stroke="#fff" stroke-width="1.2" opacity=".6"/>`),
  even_buckle: R('#66512a', `<rect x="6" y="11" width="28" height="18" rx="4" fill="none" stroke="${GOLD}" stroke-width="2.8"/>
    <path d="M20 11v18" stroke="${GOLD_LO}" stroke-width="2.4"/>
    <text x="20" y="25" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="12" fill="${GOLD_HI}">2</text>`)
};
/** Relic artwork (gilded object on a jewel coin). */
export function relicArt(id, cls = '') {
  const a = RELIC_ART[id] || R('#5b6475', `<path d="M20 6l12 14-12 14L8 20z" fill="${GOLD}" stroke="${OUT}"/>`);
  return `<svg class="relic-art ${cls}" viewBox="0 0 40 40" aria-hidden="true">
    <defs><radialGradient id="rg-${id}" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${shade(a.hue, 0.25)}"/><stop offset="1" stop-color="${shade(a.hue, -0.6)}"/></radialGradient></defs>
    <rect x="1" y="1" width="38" height="38" rx="9" fill="url(#rg-${id})"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">${a.body}</g></svg>`;
}

/* ----------------------------------------------------------------- cards */
// Each number card shows an illustrated window. Family colour comes from what the card does;
// the emblem comes from the specific effect, AoE type, curse or (for plain cards) its value.
const FAMILY = {
  shield: { bg: ['#2b67a3', '#0f2236'], ink: '#a8d4f8', name: 'guard' },
  draw: { bg: ['#6a4fc4', '#1d1438'], ink: '#d3c3ff', name: 'arcane' },
  nextDraw: { bg: ['#6a4fc4', '#1d1438'], ink: '#d3c3ff', name: 'arcane' },
  ap: { bg: ['#b8892f', '#2e220d'], ink: '#f8ebc6', name: 'gold' },
  damage: { bg: ['#a5303a', '#2e0c10'], ink: '#ffb3ae', name: 'attack' },
  nextAttack: { bg: ['#a5303a', '#2e0c10'], ink: '#ffb3ae', name: 'attack' },
  nextMul: { bg: ['#1f8a8a', '#08262a'], ink: '#9ff0e6', name: 'teal' },
  discount: { bg: ['#1f8a8a', '#08262a'], ink: '#9ff0e6', name: 'teal' }
};
const EFFECT_ACTION = {
  add_guard: 'shield', prime_draw: 'nextDraw', even_guard: 'shield', add_attack: 'damage', small_draw: 'nextDraw',
  guard_link: 'nextAttack', repeat_draw: 'draw', sub_charge: 'nextMul', add_discount: 'discount', inverse_draw: 'nextDraw',
  unit_breath: 'ap', insight_draw: 'draw', modest_draw: 'draw', balance_breath: 'ap', quotient_breath: 'ap',
  square_insight: 'draw', watch_add: 'shield'
};
const L = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, o = 1) => `<path d="${d}" fill="currentColor" opacity="${o}"/>`;
const T = (x, y, s, txt, w = 800) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="${w}" font-size="${s}" fill="currentColor">${txt}</text>`;
const shieldPath = 'M48 10l15 6v11c0 9-6.4 15.8-15 19-8.6-3.2-15-10-15-19V16z';
const EFFECT_EMBLEM = {
  add_guard: F(shieldPath, 0.22) + L(shieldPath) + L('M48 19v18M39 28h18', 3.2),
  even_guard: L('M22 48V22h8v-6h6v6h6V48M54 48V22h8v-6h6v6h6V48', 2.2) + F('M22 48V22h8v-6h6v6h6V48zM54 48V22h8v-6h6v6h6V48z', 0.18) + L('M42 34h12M14 48h68', 2) + T(48, 31, 11, '2'),
  watch_add: L('M34 30c0-8 6-13 14-13s14 5 14 13', 2.2) + F(shieldPath.replace(/48/g, '48'), 0.12) + L('M30 36h36l-4 10H34z', 2.2) + L('M48 22v10M43 27h10', 2.6) + L('M24 18l4 3M72 18l-4 3M48 8v4', 1.8),
  add_attack: F('M44 8h8l2 30h-12z', 0.25) + L('M44 8h8l2 30h-12zM48 10v26', 2) + L('M34 40h28M48 40v10', 3) + F('M45 52h6v4h-6z') + L('M70 14v10M65 19h10', 2.8),
  guard_link: L('M30 14l10 4v7c0 6-4 10-10 12-6-2-10-6-10-12v-7z', 2.2) + L('M58 44l18-24M72 18l6 0 0 6M54 40l8 8', 2.4) + L('M38 46c6 6 16 6 20-2', 2) + F('M58 44l-6-1 5-5z'),
  prime_draw: L('M48 20c-6-4-14-5-24-4v28c10-1 18 0 24 4 6-4 14-5 24-4V16c-10-1-18 0-24 4zM48 20v28', 2.2) + F('M48 4l2.4 6.2L57 12l-6.6 1.8L48 20l-2.4-6.2L39 12l6.6-1.8z') + T(60, 38, 12, 'ℙ', 700),
  small_draw: L('M48 46V30M42 46h12', 2.2) + F('M48 10c5 5 7 9 7 13a7 7 0 0 1-14 0c0-4 2-8 7-13z', 0.85) + L('M30 24h-6M72 24h-6M34 12l-4-4M62 12l4-4', 1.8) + T(48, 60, 9, '1·5', 700),
  repeat_draw: L('M26 32a22 18 0 0 1 40-10', 2.6) + L('M70 32a22 18 0 0 1-40 10', 2.6) + F('M66 14l4 10-10-1z') + F('M30 50l-4-10 10 1z') + L('M42 24h12v16H42z', 2),
  insight_draw: L('M20 32s10-14 28-14 28 14 28 14-10 14-28 14-28-14-28-14z', 2.2) + F('M48 24l8 14H40z', 0.9),
  modest_draw: L('M42 28m-12 0a12 12 0 1 0 24 0a12 12 0 1 0-24 0M51 37l12 12', 3) + T(42, 32, 10, '235', 800),
  square_insight: L('M28 12h40v40H28z', 2.2) + F('M38 22h20v20H38z', 0.25) + L('M38 22h20v20H38z', 1.6) + T(48, 37, 12, 'n²'),
  sub_charge: L('M34 16h28v36H34zM44 12h8', 2.4) + F('M37 36h22v13H37z', 0.55) + L('M41 28h14', 3) + L('M70 22l8 8M78 22l-8 8', 2.2),
  add_discount: L('M30 52V20M66 52V20M24 20h48M26 14h44M22 52h52', 2.4) + F('M30 20h36v4H30z', 0.3) + L('M48 28v16M40 36h16', 2.8),
  inverse_draw: L('M34 12h28M34 52h28M36 12c0 12 12 12 12 20s-12 8-12 20M60 12c0 12-12 12-12 20s12 8 12 20', 2.2) + T(76, 54, 9, '1/x', 700),
  unit_breath: L('M20 30c8 0 10-6 18-6s10 6 18 6 10-6 18-6M20 42c8 0 10-6 18-6s10 6 18 6 10-6 18-6', 2.2) + T(48, 22, 14, '1'),
  balance_breath: L('M48 12v40M38 52h20M22 20h52M22 20l-7 14h14zM74 20l-7 14h14z', 2.2) + F('M15 34a7 4 0 0 0 14 0zM67 34a7 4 0 0 0 14 0z', 0.5) + F('M48 6l4 6h-8z'),
  quotient_breath: L('M48 32m-18 0a18 18 0 1 0 36 0a18 18 0 1 0-36 0', 2) + L('M38 28h20M38 36h20', 3) + F('M64 12c6 0 10 4 10 10-6 0-10-4-10-10z', 0.7)
};
const AOE_EMBLEM = {
  base: L('M48 32m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0', 2) + [...Array(8)].map((_, i) => { const a = i * Math.PI / 4, x1 = 48 + Math.cos(a) * 12, y1 = 32 + Math.sin(a) * 12, x2 = 48 + Math.cos(a) * (i % 2 ? 22 : 28), y2 = 32 + Math.sin(a) * (i % 2 ? 18 : 24); return L(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, 2.4); }).join(''),
  add: T(48, 36.5, 12, '+'),
  even: T(48, 36.5, 11, '2'),
  diverse: T(48, 36, 10, '±'),
  always: T(48, 36, 11, '∞', 700)
};
const CURSE_EMBLEM = {
  sealed_power: L('M26 16h44v32H26z', 2) + L('M22 24h52M22 40h52', 3) + T(48, 37, 13, 'xⁿ', 700) + L('M42 8l12 48', 1.6),
  mul_penalty: L('M34 18l28 28M62 18L34 46', 3.4) + L('M26 32h44', 1.6),
  add_penalty: L('M48 14v36M30 32h36', 3.4) + L('M28 14l40 36', 1.6),
  aoe_mul_penalty: L('M48 32m-16 0a16 16 0 1 0 32 0a16 16 0 1 0-32 0', 2.2) + L('M38 22l20 20M58 22L38 42', 3)
};
/** Pips for plain cards: n dots on a sacred-geometry ring. 0 shows the empty ring. */
function pips(v) {
  const n = Math.max(0, Math.min(12, Math.round(v)));
  let s = `<circle cx="48" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".45"/>`;
  s += `<circle cx="48" cy="32" r="13" fill="none" stroke="currentColor" stroke-width=".8" opacity=".3"/>`;
  if (n === 0) return s + L('M48 32m-7 0a7 9 0 1 0 14 0a7 9 0 1 0-14 0', 2.4);
  if (n === 1) return s + `<circle cx="48" cy="32" r="5" fill="currentColor"/>`;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    pts.push([48 + Math.cos(a) * 17, 32 + Math.sin(a) * 17]);
  }
  s += `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.2" opacity=".75"/>`;
  return s + pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="currentColor"/>`).join('');
}
/** Family key for a card: used for CSS class and window colours. */
export function cardFamily(card) {
  if (card.kind === 'curse' || card.curse) return 'curse';
  if (card.effect && EFFECT_ACTION[card.effect]) return FAMILY[EFFECT_ACTION[card.effect]].name;
  if (card.aoe) return 'ember';
  if (card.kind === 'zero') return 'void';
  if (card.flex) return 'life';
  return 'plain';
}
const WINDOW = {
  curse: { bg: ['#5a1519', '#14070a'], ink: '#ff9c96' },
  ember: { bg: ['#b5541f', '#2a0f06'], ink: '#ffd2b0' },
  void: { bg: ['#5b6475', '#101319'], ink: '#dce2eb' },
  life: { bg: ['#2b7d54', '#0a2116'], ink: '#a6e8c1' },
  plain: { bg: ['#d9c79c', '#a8916a'], ink: '#4a3a22' }
};
/** Illustrated window for a number card (96×64). */
export function cardArt(card) {
  const fam = cardFamily(card);
  const pal = fam === 'curse' || fam === 'ember' || fam === 'void' || fam === 'life' || fam === 'plain'
    ? WINDOW[fam]
    : FAMILY[EFFECT_ACTION[card.effect]];
  let emblem;
  let corner = '';
  const value = card.value + (card.tweakDelta || 0);
  if (card.effect && EFFECT_EMBLEM[card.effect]) emblem = EFFECT_EMBLEM[card.effect];
  else if (card.aoe) emblem = AOE_EMBLEM.base + (AOE_EMBLEM[card.aoe] || '');
  else if (fam === 'curse') emblem = CURSE_EMBLEM[card.curse] || CURSE_EMBLEM.mul_penalty;
  else if (card.flex) emblem = L('M30 32h36M30 32l8-8M30 32l8 8M66 32l-8-8M66 32l-8 8', 2.6) + T(48, 22, 11, '±1', 700);
  else emblem = pips(value);
  // Secondary marks for hybrid cards (cursed effect cards, effect + AoE).
  if (card.aoe && card.effect) corner += `<g transform="translate(74 2) scale(.24)" color="#ffa676">${AOE_EMBLEM.base}</g>`;
  if (fam === 'curse' && (card.effect || card.aoe)) corner += `<g transform="translate(2 2) scale(.26)" color="#ff9c96">${CURSE_EMBLEM[card.curse] || ''}</g>`;
  const gid = `cw-${fam}`;
  return `<svg class="card-art" viewBox="0 0 96 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="${gid}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${pal.bg[0]}"/><stop offset="1" stop-color="${pal.bg[1]}"/></radialGradient></defs>
    <rect width="96" height="64" fill="url(#${gid})"/>
    <g opacity=".14" stroke="${pal.ink}" stroke-width=".6" fill="none"><circle cx="48" cy="32" r="30"/><path d="M0 32h96M48 0v64M14 0l68 64M82 0L14 64"/></g>
    <g color="${pal.ink}">${emblem}</g>${corner}</svg>`;
}

/* --------------------------------------------------------------- enemies */
// 200×200 characters. Classes used by CSS animation:
//   .a-body (idle bob root), .a-float (slow hover), .a-wing-l/.a-wing-r (flap),
//   .a-glow (pulse), .a-spin (slow rotation), .a-sway (head sway)
const ENEMY_TINT = { '#a78bfa': '#b79cff', '#38bdf8': '#6cb4ee', '#34d399': '#6fd09a', '#fb7185': '#f0716f', '#fbbf24': '#e3c27a', '#c084fc': '#c9a2ff' };

function eyes(pairs, { r = 7, iris = '#141019', glow = null, look = 1.5 } = {}) {
  return pairs.map(([x, y, s = 1]) => glow
    ? `<path class="a-glow" d="M${x - r * s} ${y}q${r * s} ${-r * 0.9 * s} ${2 * r * s} 0q${-r * s} ${r * 0.7 * s} ${-2 * r * s} 0z" fill="${glow}"/><circle cx="${x}" cy="${y}" r="${r * 0.28 * s}" fill="#fff"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${r * s}" ry="${r * 1.15 * s}" fill="#fbf7ee" stroke="${OUT}" stroke-width="2"/><circle cx="${x + look * s}" cy="${y + 1.5 * s}" r="${r * 0.55 * s}" fill="${iris}"/><circle cx="${x + look * s - r * 0.2 * s}" cy="${y - r * 0.15 * s}" r="${r * 0.2 * s}" fill="#fff"/>`
  ).join('');
}
const shadow = (rx = 58) => `<ellipse cx="100" cy="188" rx="${rx}" ry="8" fill="#000" opacity=".45"/>`;

function grad(id, c) {
  return `<radialGradient id="eb-${id}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(c, 0.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.55)}"/></radialGradient>
  <linearGradient id="ed-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, -0.35)}"/><stop offset="1" stop-color="${shade(c, -0.75)}"/></linearGradient>
  <linearGradient id="em-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf3"/><stop offset=".5" stop-color="#9aa3b2"/><stop offset="1" stop-color="#4b5363"/></linearGradient>`;
}

const ENEMIES = {
  prime_slime: (B, D) => `${shadow(62)}
    <g class="a-squish">
      <path d="M38 180C30 150 46 88 100 84c54 4 70 66 62 96-14 8-110 8-124 0z" fill="url(#eb-prime_slime)" stroke="${OUT}" stroke-width="4"/>
      <path d="M50 176c2 9 9 9 10 0M134 177c2 10 10 10 11 0" fill="${B}" stroke="${OUT}" stroke-width="3"/>
      <ellipse cx="74" cy="108" rx="16" ry="8" fill="#fff" opacity=".35" transform="rotate(-28 74 108)"/>
      <circle cx="146" cy="134" r="4" fill="#fff" opacity=".3"/>
      <circle class="a-glow" cx="100" cy="158" r="16" fill="${GOLD}" opacity=".28"/>
      <text x="100" y="167" text-anchor="middle" font-family="Noto Serif KR, Georgia, serif" font-weight="700" font-size="26" fill="${GOLD_HI}">ℙ</text>
      ${eyes([[80, 124], [120, 124]], { r: 11 })}
      <path d="M88 142q12 9 24 0" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>
    </g>`,

  parity_goblin: (B, D) => `${shadow(52)}
    <g class="a-body">
      <path d="M78 126h44l8 54H70z" fill="${D}" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M84 180l-6 4M118 180l6 4" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
      <path d="M148 60v122" stroke="#8a6b3f" stroke-width="5" stroke-linecap="round"/>
      <path d="M148 40l8 22h-16z" fill="url(#em-parity_goblin)" stroke="${OUT}" stroke-width="2.5"/>
      <path d="M122 140l26-10" stroke="${B}" stroke-width="10" stroke-linecap="round"/>
      <g class="a-sway">
        <path d="M52 78l26 12-4 12zM148 78l-26 12 4 12z" fill="${B}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
        <ellipse cx="100" cy="98" rx="30" ry="28" fill="url(#eb-parity_goblin)" stroke="${OUT}" stroke-width="4"/>
        ${eyes([[88, 94], [112, 94]], { r: 6, glow: '#ffe27a' })}
        <path d="M86 112q14 8 28 0" fill="none" stroke="${OUT}" stroke-width="3"/>
        <path d="M92 112l3 6 3-5M104 113l3 5 3-6" fill="#fff" stroke="${OUT}" stroke-width="1.5"/>
      </g>
      <path d="M52 124h40v26c0 14-10 22-20 26-10-4-20-12-20-26z" fill="#4a5a75" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M56 128h32v21c0 10-7 16-16 19-9-3-16-9-16-19z" fill="none" stroke="${GOLD}" stroke-width="2"/>
      <text x="72" y="158" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="24" fill="${GOLD_HI}">2</text>
    </g>`,

  divisor_bat: (B, D) => `${shadow(44)}
    <g class="a-float">
      <g class="a-wing-l"><path d="M88 104C64 70 34 66 12 78c10 6 12 16 10 26 8-6 18-6 24 2 4-8 14-10 22-4 4-6 12-6 20 2z" fill="url(#ed-divisor_bat)" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/><path d="M84 100L22 104M80 98L46 106M76 96l-8 6" stroke="${B}" stroke-width="1.6" opacity=".6"/></g>
      <g class="a-wing-r"><path d="M112 104c24-34 54-38 76-26-10 6-12 16-10 26-8-6-18-6-24 2-4-8-14-10-22-4-4-6-12-6-20 2z" fill="url(#ed-divisor_bat)" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/><path d="M116 100l62 4M120 98l34 8M124 96l8 6" stroke="${B}" stroke-width="1.6" opacity=".6"/></g>
      <path d="M80 70l6-24 12 20M120 70l-6-24-12 20" fill="${B}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="100" cy="102" rx="26" ry="34" fill="url(#eb-divisor_bat)" stroke="${OUT}" stroke-width="4"/>
      ${eyes([[90, 90], [110, 90]], { r: 7, glow: '#ff5d6c' })}
      <path d="M90 106q10 6 20 0M94 106l2 7 3-6M106 106l-2 7-3-6" fill="#fff" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M90 124h20" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/><circle cx="100" cy="118" r="2.4" fill="${GOLD}"/><circle cx="100" cy="130" r="2.4" fill="${GOLD}"/>
      <path d="M92 134l-4 10M108 134l4 10" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>
    </g>`,

  null_imp: (B, D) => `${shadow(40)}
    <g class="a-float">
      <path d="M118 156c22 4 34-8 30-22-2 8-8 12-14 10" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>
      <path d="M144 132l8-4-2 9z" fill="${D}" stroke="${OUT}" stroke-width="2"/>
      <path d="M80 130c0-14 8-20 20-20s20 6 20 20l-4 28H84z" fill="url(#eb-null_imp)" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M88 158l-4 18M112 158l4 18" stroke="${OUT}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M76 84c-8-12-6-28 2-34 0 12 6 18 14 20M124 84c8-12 6-28-2-34 0 12-6 18-14 20" fill="${GOLD}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="100" cy="92" r="26" fill="url(#eb-null_imp)" stroke="${OUT}" stroke-width="4"/>
      ${eyes([[90, 90], [110, 90]], { r: 7, glow: '#fff27a' })}
      <path d="M88 104q12 8 24-2" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
      <path d="M80 128c-12 2-18 8-20 16M120 128c10-2 18-8 24-16" stroke="${B}" stroke-width="8" stroke-linecap="round"/>
      <g class="a-spin" style="transform-origin:56px 150px"><circle cx="56" cy="150" r="13" fill="#1a1022" stroke="${GOLD}" stroke-width="2.5"/><text x="56" y="156" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="16" fill="${GOLD_HI}">0</text></g>
      <g class="a-glow" fill="${GOLD_HI}"><path d="M150 78l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M44 96l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/><path d="M142 168l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></g>
    </g>`,

  modulo_sentinel: (B, D) => `${shadow(60)}
    <g class="a-body">
      <path d="M70 180l6-44h48l6 44z" fill="url(#em-modulo_sentinel)" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M64 108h72l-6 34H70z" fill="url(#em-modulo_sentinel)" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M76 116h48" stroke="${GOLD}" stroke-width="3"/>
      <path d="M54 110c-8 6-10 24-6 40M146 110c8 6 10 24 6 40" stroke="#6f7787" stroke-width="12" stroke-linecap="round"/>
      <path d="M160 50v132" stroke="${GOLD_LO}" stroke-width="5" stroke-linecap="round"/>
      <path d="M160 34c-12 6-14 20-4 26h8c10-6 8-20-4-26z" fill="${GOLD}" stroke="${OUT}" stroke-width="2.5"/>
      <g class="a-spin" style="transform-origin:100px 76px">
        <circle cx="100" cy="76" r="34" fill="none" stroke="${B}" stroke-width="5" stroke-dasharray="7 5"/>
      </g>
      <circle cx="100" cy="76" r="26" fill="#1c2029" stroke="${GOLD}" stroke-width="4"/>
      ${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(100 + Math.sin(a) * 20).toFixed(1)}" cy="${(76 - Math.cos(a) * 20).toFixed(1)}" r="${i % 3 ? 1.3 : 2.2}" fill="${GOLD_HI}"/>`; }).join('')}
      ${eyes([[91, 74], [109, 74]], { r: 6, glow: B })}
      <path d="M100 76l-0 -14" stroke="${GOLD_HI}" stroke-width="2.5" stroke-linecap="round" class="a-tick" style="transform-origin:100px 76px"/>
      <circle cx="44" cy="146" r="22" fill="#3a4152" stroke="${OUT}" stroke-width="3.5"/>
      <circle cx="44" cy="146" r="14" fill="none" stroke="${GOLD}" stroke-width="2.5"/>
      <text x="44" y="151" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="13" fill="${GOLD_HI}">mod</text>
    </g>`,

  sieve_sovereign: (B, D) => `${shadow(70)}
    <g class="a-body">
      <path d="M50 182c4-50 20-86 50-90 30 4 46 40 50 90z" fill="url(#ed-sieve_sovereign)" stroke="${OUT}" stroke-width="4"/>
      <path d="M100 96v86" stroke="${GOLD}" stroke-width="3"/>
      <path d="M70 120c10 8 50 8 60 0" fill="none" stroke="${GOLD}" stroke-width="3"/>
      ${[0, 1, 2, 3].map((i) => `<circle cx="${82 + i * 12}" cy="${136 + (i % 2) * 14}" r="3" fill="${GOLD_HI}" opacity=".8"/>`).join('')}
      <path d="M40 40v146" stroke="${GOLD_LO}" stroke-width="5" stroke-linecap="round"/>
      <g class="a-spin" style="transform-origin:40px 36px"><circle cx="40" cy="36" r="20" fill="#2a2140" stroke="${GOLD}" stroke-width="3.5"/>
      ${[...Array(9)].map((_, i) => `<circle cx="${32 + (i % 3) * 8}" cy="${28 + Math.floor(i / 3) * 8}" r="2.6" fill="${[1, 2, 4, 6].includes(i) ? GOLD_HI : '#4b3d72'}"/>`).join('')}</g>
      <path d="M52 112c-8 10-12 26-12 40" stroke="${D}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="100" cy="74" r="28" fill="url(#eb-sieve_sovereign)" stroke="${OUT}" stroke-width="4"/>
      <path d="M84 98c4 14 28 14 32 0" fill="#e9e1cf" stroke="${OUT}" stroke-width="3"/>
      ${eyes([[89, 72], [111, 72]], { r: 7, glow: GOLD_HI })}
      <path d="M68 52l4-30 14 16 14-24 14 24 14-16 4 30z" fill="${GOLD}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="100" cy="44" r="5" fill="#d9474f" stroke="${OUT}" stroke-width="2"/>
      <circle cx="80" cy="46" r="3" fill="${B}"/><circle cx="120" cy="46" r="3" fill="${B}"/>
    </g>`,

  square_gargoyle: (B, D) => `${shadow(60)}
    <g class="a-body">
      <g class="a-wing-l"><path d="M70 108L22 70l6 30-14 4 22 14-6 14 36-6z" fill="url(#ed-square_gargoyle)" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/></g>
      <g class="a-wing-r"><path d="M130 108l48-38-6 30 14 4-22 14 6 14-36-6z" fill="url(#ed-square_gargoyle)" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/></g>
      <path d="M64 180l4-58h64l4 58z" fill="#6f7787" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M70 180h18v-18H70zM112 180h18v-18h-18z" fill="#4b5363" stroke="${OUT}" stroke-width="3"/>
      <path d="M78 140h44M86 158h28" stroke="#3a4152" stroke-width="3"/>
      <rect x="66" y="52" width="68" height="64" rx="6" fill="#8a93a3" stroke="${OUT}" stroke-width="4"/>
      <path d="M66 74h68M100 52v22" stroke="#5b6475" stroke-width="2.4"/>
      <path d="M70 52l-8-20 22 14M130 52l8-20-22 14" fill="#5b6475" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
      ${eyes([[86, 86], [114, 86]], { r: 7, glow: B })}
      <path d="M80 102h40v8H80z" fill="${OUT}"/><path d="M84 102l4 6 4-6M108 102l4 6 4-6" fill="#e9e1cf"/>
      <rect x="88" y="128" width="24" height="24" fill="none" stroke="${B}" stroke-width="3" class="a-glow"/>
      <text x="100" y="146" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="13" fill="${B}" class="a-glow">n²</text>
    </g>`,

  fibonacci_hydra: (B, D) => `${shadow(64)}
    <g class="a-body">
      <path d="M100 180c-40 0-54-22-48-40 6-16 26-20 40-12 12 8 10 24-2 26" fill="none" stroke="${OUT}" stroke-width="30" stroke-linecap="round"/>
      <path d="M100 180c-40 0-54-22-48-40 6-16 26-20 40-12 12 8 10 24-2 26" fill="none" stroke="url(#eb-fibonacci_hydra)" stroke-width="23" stroke-linecap="round"/>
      <path d="M100 180c-40 0-54-22-48-40 6-16 26-20 40-12" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="2 8" opacity=".7"/>
      ${[[70, 50, -18], [100, 36, 0], [132, 52, 16]].map(([x, y, rot], i) => `
        <g class="a-sway" style="animation-delay:${i * -0.6}s;transform-origin:${100}px ${150}px">
          <path d="M${100 + (i - 1) * 14} 150C${100 + (i - 1) * 18} 120 ${x} ${y + 50} ${x} ${y + 14}" fill="none" stroke="${OUT}" stroke-width="${i === 1 ? 20 : 16}" stroke-linecap="round"/>
          <path d="M${100 + (i - 1) * 14} 150C${100 + (i - 1) * 18} 120 ${x} ${y + 50} ${x} ${y + 14}" fill="none" stroke="${B}" stroke-width="${i === 1 ? 13 : 10}" stroke-linecap="round"/>
          <g transform="rotate(${rot} ${x} ${y})">
            <path d="M${x - 15} ${y + 4}c0-14 8-20 15-20s15 6 15 20c0 8-6 12-15 12s-15-4-15-12z" fill="url(#eb-fibonacci_hydra)" stroke="${OUT}" stroke-width="3.5"/>
            <path d="M${x - 6} ${y - 14}l-6-10 10 6M${x + 6} ${y - 14}l6-10-10 6" fill="${GOLD}" stroke="${OUT}" stroke-width="2"/>
            ${eyes([[x - 6, y - 1, 0.8], [x + 6, y - 1, 0.8]], { r: 5, glow: '#ffe27a' })}
            <path d="M${x - 6} ${y + 10}l3 4 3-3 3 3 3-4" fill="#fff" stroke="${OUT}" stroke-width="1.4"/>
          </g>
          <text x="${x}" y="${y - 26}" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="11" fill="${GOLD_HI}" opacity=".85">${[3, 5, 8][i]}</text>
        </g>`).join('')}
    </g>`,

  modulo_wraith: (B, D) => `
    <ellipse cx="100" cy="188" rx="34" ry="6" fill="${B}" opacity=".18"/>
    <g class="a-float">
      <g class="a-spin" style="transform-origin:100px 62px"><circle cx="100" cy="62" r="40" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="3 7" opacity=".8"/></g>
      <path d="M62 80c0-26 16-40 38-40s38 14 38 40v56c0 14-6 30-14 40l-6-14-8 16-10-16-10 16-8-16-6 14c-8-10-14-26-14-40z" fill="url(#ed-modulo_wraith)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M62 120c-14 6-22 18-24 30M138 120c14 6 22 18 24 30" stroke="url(#ed-modulo_wraith)" stroke-width="12" stroke-linecap="round"/>
      <path d="M72 82c0-18 12-28 28-28s28 10 28 28c0 14-12 26-28 26S72 96 72 82z" fill="#08090d" stroke="${shade(B, -0.3)}" stroke-width="2"/>
      ${eyes([[89, 80], [111, 80]], { r: 7, glow: B })}
      <path d="M92 96q8 4 16 0" fill="none" stroke="${B}" stroke-width="2" opacity=".7"/>
      <circle cx="100" cy="134" r="14" fill="none" stroke="${GOLD}" stroke-width="2.5"/>
      <path d="M100 134v-9M100 134l6 4" stroke="${GOLD_HI}" stroke-width="2.2" stroke-linecap="round"/>
      <g fill="${B}" opacity=".6" class="a-glow"><circle cx="48" cy="80" r="3"/><circle cx="154" cy="92" r="2.4"/><circle cx="58" cy="150" r="2"/></g>
    </g>`,

  euclid_warden: (B, D) => `${shadow(70)}
    <g class="a-body">
      <path d="M62 182l6-50h64l6 50z" fill="#7d8798" stroke="${OUT}" stroke-width="4"/>
      <path d="M66 182h26v-20H66zM108 182h26v-20h-26z" fill="#5b6475" stroke="${OUT}" stroke-width="3"/>
      <path d="M50 74h100l-8 62H58z" fill="#8a93a3" stroke="${OUT}" stroke-width="4"/>
      <path d="M58 92h84M100 74v62" stroke="#5b6475" stroke-width="2.4"/>
      <circle cx="100" cy="112" r="14" fill="none" stroke="${B}" stroke-width="3" class="a-glow"/>
      <text x="100" y="117" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="11" fill="${B}" class="a-glow">gcd</text>
      <rect x="30" y="80" width="22" height="58" rx="8" fill="#6f7787" stroke="${OUT}" stroke-width="3.5"/>
      <rect x="148" y="80" width="22" height="58" rx="8" fill="#6f7787" stroke="${OUT}" stroke-width="3.5"/>
      <g transform="rotate(-14 172 150)"><path d="M172 120l-14 62M172 120l14 62" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/><circle cx="172" cy="118" r="6" fill="${GOLD}" stroke="${OUT}" stroke-width="2.5"/><path d="M162 160h20" stroke="${GOLD_LO}" stroke-width="3"/></g>
      <rect x="74" y="30" width="52" height="46" rx="6" fill="#9aa3b2" stroke="${OUT}" stroke-width="4"/>
      <path d="M74 46h52" stroke="#5b6475" stroke-width="2.4"/>
      ${eyes([[89, 56], [111, 56]], { r: 7, glow: B })}
      <path d="M88 68h24" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>
      <path d="M68 30l12-14 8 14M132 30l-12-14-8 14" fill="${GOLD}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
    </g>`,

  pascal_colossus: (B, D) => `${shadow(76)}
    <g class="a-body">
      ${[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]].map((row, ri) => row.map((n, ci) => {
        const x = 100 + (ci - (row.length - 1) / 2) * 26, y = 52 + ri * 28;
        return `<g><path d="M${x} ${y - 14}l12 7v14l-12 7-12-7v-14z" fill="${ri === 0 ? '#1c2029' : 'url(#eb-pascal_colossus)'}" stroke="${OUT}" stroke-width="3"/>${ri === 0 ? '' : `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="13" fill="${OUT}" opacity=".75">${n}</text>`}</g>`;
      }).join('')).join('')}
      ${eyes([[94, 52], [106, 52]], { r: 4.5, glow: GOLD_HI })}
      <path d="M48 136c-18 6-26 24-24 42M152 136c18 6 26 24 24 42" stroke="${D}" stroke-width="14" stroke-linecap="round"/>
      <path d="M18 178h14M168 178h14" stroke="${OUT}" stroke-width="8" stroke-linecap="round"/>
      <path d="M100 18l4-10M90 22l-6-8M110 22l6-8" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" class="a-glow"/>
    </g>`,

  exponent_demon: (B, D) => `${shadow(60)}
    <g class="a-body">
      <g class="a-glow" opacity=".75"><path d="M60 184c-10-30 4-44 10-60 6 14 10 18 16 20-2-18 6-34 14-44 8 10 16 26 14 44 6-2 10-6 16-20 6 16 20 30 10 60z" fill="#ff7a45" opacity=".45"/></g>
      <path d="M74 182l4-42h44l4 42z" fill="url(#ed-exponent_demon)" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M72 106c0-8 12-14 28-14s28 6 28 14l-4 38H76z" fill="url(#eb-exponent_demon)" stroke="${OUT}" stroke-width="4"/>
      <text x="100" y="130" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-style="italic" font-weight="800" font-size="20" fill="${GOLD_HI}" class="a-glow">xⁿ</text>
      <path d="M72 108c-16-4-26 6-30 22M128 108c16-4 26 6 30 22" stroke="${B}" stroke-width="11" stroke-linecap="round"/>
      <path d="M38 128l-6 10M42 132l-2 12M46 130l4 10M154 128l6 10M158 132l2 12M162 130l-4 10" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
      <path d="M78 58C60 44 56 22 66 8c2 18 12 28 24 34M122 58c18-14 22-36 12-50-2 18-12 28-24 34" fill="#2a1418" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M76 70c0-16 10-26 24-26s24 10 24 26c0 12-8 24-24 24S76 82 76 70z" fill="url(#eb-exponent_demon)" stroke="${OUT}" stroke-width="4"/>
      ${eyes([[90, 68], [110, 68]], { r: 7, glow: '#fff27a' })}
      <path d="M88 82q12 8 24 0" fill="#2a0c10" stroke="${OUT}" stroke-width="2.5"/>
      <path d="M92 82l2 5 2-4M104 82l2 4 2-5" fill="#fff"/>
    </g>`,

  prime_sentinel_3: (B, D) => `${shadow(66)}
    <g class="a-body">
      <path d="M64 182l10-40h52l10 40z" fill="url(#ed-prime_sentinel_3)" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M100 52l44 26-8 60H64l-8-60z" fill="url(#eb-prime_sentinel_3)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M100 52l-12 46 12 40 12-40zM56 78l32 20M144 78l-32 20" fill="none" stroke="${shade(B, 0.5)}" stroke-width="1.8" opacity=".7"/>
      <path d="M56 84L30 116l12 34 16-10-6-20 10-14zM144 84l26 32-12 34-16-10 6-20-10-14z" fill="url(#ed-prime_sentinel_3)" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M100 18l16 12-4 22H88l-4-22z" fill="${shade(B, 0.2)}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      ${eyes([[94, 36, 0.9], [106, 36, 0.9]], { r: 5, glow: '#ffffff' })}
      <circle cx="100" cy="104" r="12" fill="${GOLD}" opacity=".3" class="a-glow"/>
      <text x="100" y="111" text-anchor="middle" font-family="Noto Serif KR, Georgia, serif" font-weight="700" font-size="18" fill="${GOLD_HI}">ℙ</text>
      <g class="a-glow" fill="#fff"><path d="M38 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M162 50l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
    </g>`,

  laplace_avatar: (B, D) => `
    <ellipse cx="100" cy="188" rx="40" ry="6" fill="${B}" opacity=".15"/>
    <g class="a-float">
      <g class="a-spin" style="transform-origin:100px 96px">
        <ellipse cx="100" cy="96" rx="82" ry="26" fill="none" stroke="${GOLD}" stroke-width="2" opacity=".7"/>
        <circle cx="182" cy="96" r="5" fill="${GOLD_HI}"/><circle cx="18" cy="96" r="3.5" fill="${B}"/>
      </g>
      <g class="a-spin-r" style="transform-origin:100px 96px">
        <ellipse cx="100" cy="96" rx="26" ry="74" fill="none" stroke="${B}" stroke-width="1.6" stroke-dasharray="4 6" opacity=".8"/>
      </g>
      <path d="M40 96c16-30 40-44 60-44s44 14 60 44c-16 30-40 44-60 44s-44-14-60-44z" fill="#f4ecd8" stroke="${OUT}" stroke-width="4"/>
      <circle cx="100" cy="96" r="30" fill="url(#eb-laplace_avatar)" stroke="${OUT}" stroke-width="3"/>
      <circle cx="100" cy="96" r="22" fill="none" stroke="${shade(B, -0.4)}" stroke-width="1.5" stroke-dasharray="2 3"/>
      <circle class="a-pupil" cx="100" cy="96" r="12" fill="${OUT}"/>
      <circle cx="92" cy="88" r="5" fill="#fff"/>
      <path d="M40 96c16-30 40-44 60-44s44 14 60 44" fill="none" stroke="${GOLD}" stroke-width="3"/>
      ${[-40, -20, 0, 20, 40].map((dx) => `<path d="M${100 + dx} ${54 - Math.abs(dx) * 0.2}l${dx * 0.12} -14" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`).join('')}
      <path d="M86 150l14 30 14-30" fill="${GOLD}" opacity=".35" class="a-glow"/>
    </g>`,

  omega_compound_lich: (B, D) => `${shadow(70)}
    <g class="a-float">
      <path d="M44 184c6-48 22-90 56-96 34 6 50 48 56 96l-14-8-10 10-12-10-10 10-10-10-12 10-10-10z" fill="url(#ed-omega_compound_lich)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M78 98l22 64 22-64" fill="none" stroke="${GOLD}" stroke-width="3"/>
      <path d="M160 38v148" stroke="#4b3d72" stroke-width="6" stroke-linecap="round"/>
      <g class="a-glow"><circle cx="160" cy="30" r="18" fill="${B}" opacity=".35"/>
      <text x="160" y="40" text-anchor="middle" font-family="Noto Serif KR, Georgia, serif" font-weight="700" font-size="28" fill="${GOLD_HI}">Ω</text></g>
      <path d="M58 112c-10 10-14 26-12 44M142 112c10 4 16 10 18 20" stroke="url(#ed-omega_compound_lich)" stroke-width="14" stroke-linecap="round"/>
      <path d="M44 156l-6 8M48 158l-2 10M52 156l2 9" stroke="#e9e1cf" stroke-width="3" stroke-linecap="round"/>
      <path d="M64 70c0-26 16-42 36-42s36 16 36 42c0 14-8 24-16 28l-4 12H84l-4-12c-8-4-16-14-16-28z" fill="#2a1418" stroke="${OUT}" stroke-width="4"/>
      <path d="M76 72c0-18 10-30 24-30s24 12 24 30c0 10-6 18-12 20v8H88v-8c-6-2-12-10-12-20z" fill="#e9e1cf" stroke="${OUT}" stroke-width="3"/>
      ${eyes([[90, 72], [110, 72]], { r: 7, glow: B })}
      <path d="M98 82h4l-2 5z" fill="${OUT}"/><path d="M92 92v6M100 92v7M108 92v6" stroke="${OUT}" stroke-width="2"/>
      <path d="M70 40l4-24 12 12 14-20 14 20 12-12 4 24z" fill="${GOLD}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="100" cy="30" r="4.5" fill="${B}" stroke="${OUT}" stroke-width="2"/>
    </g>`,

  iron_axiom: (B, D) => `${shadow(70)}
    <g class="a-body">
      <path d="M66 184l6-48h56l6 48z" fill="url(#em-iron_axiom)" stroke="${OUT}" stroke-width="4"/>
      <path d="M70 184h24v-14H70zM106 184h24v-14h-24z" fill="#4b5363" stroke="${OUT}" stroke-width="3"/>
      <path d="M54 82h92l-8 58H62z" fill="url(#em-iron_axiom)" stroke="${OUT}" stroke-width="4"/>
      <path d="M100 82v58M62 104h76" stroke="#4b5363" stroke-width="2.4"/>
      <circle cx="100" cy="116" r="10" fill="${B}" class="a-glow"/>
      <path d="M40 80c6-8 18-8 22 0v18H40zM160 80c-6-8-18-8-22 0v18h22z" fill="#9aa3b2" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M170 36v150" stroke="#5b4630" stroke-width="6" stroke-linecap="round"/>
      <path d="M170 40c20 4 26 22 20 38-8-6-14-8-20-6z" fill="url(#em-iron_axiom)" stroke="${OUT}" stroke-width="3"/>
      <path d="M170 40c-20 4-26 22-20 38 8-6 14-8 20-6z" fill="url(#em-iron_axiom)" stroke="${OUT}" stroke-width="3"/>
      <path d="M16 96h44v50c0 18-12 28-22 34-10-6-22-16-22-34z" fill="#3a4152" stroke="${OUT}" stroke-width="4"/>
      <path d="M22 102h32v42c0 12-8 20-16 24-8-4-16-12-16-24z" fill="none" stroke="${GOLD}" stroke-width="2.4"/>
      <text x="38" y="140" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="800" font-size="20" fill="${GOLD_HI}">∀</text>
      <path d="M74 44c0-18 12-26 26-26s26 8 26 26v36H74z" fill="url(#em-iron_axiom)" stroke="${OUT}" stroke-width="4"/>
      <path d="M78 54h44v8H78z" fill="${OUT}"/>
      <g class="a-glow"><rect x="82" y="55" width="12" height="6" fill="${B}"/><rect x="106" y="55" width="12" height="6" fill="${B}"/></g>
      <path d="M100 18V6M94 10l6-6 6 6" stroke="${B}" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M86 68v8M94 68v8M106 68v8M114 68v8" stroke="#4b5363" stroke-width="2"/>
    </g>`,

  vector_titan: (B, D) => `${shadow(72)}
    <g class="a-body">
      <path d="M68 184l10-46h44l10 46z" fill="url(#ed-vector_titan)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M100 56l52 30-16 58H64L48 86z" fill="url(#eb-vector_titan)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M72 128l56-46" stroke="${GOLD_HI}" stroke-width="3.5" stroke-linecap="round" class="a-glow"/>
      <path d="M128 82l-14 2 10 10z" fill="${GOLD_HI}" class="a-glow"/>
      <path d="M48 86L22 118l14 6M152 86l26 32-14 6" fill="none" stroke="url(#ed-vector_titan)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M182 30l-20 100" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>
      <path d="M186 16l4 22-14-4z" fill="${GOLD_HI}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M8 100l18-30M18 66l10 2-2 10" fill="none" stroke="${B}" stroke-width="3" stroke-linecap="round" class="a-glow"/>
      <path d="M100 14l22 18-6 26H84l-6-26z" fill="${shade(B, 0.15)}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M86 36h28l-4 8H90z" fill="${OUT}"/>
      <g class="a-glow"><path d="M90 38h8v4h-8zM102 38h8v4h-8z" fill="#fff27a"/></g>
      <path d="M100 14V2" stroke="${GOLD}" stroke-width="3"/>
    </g>`,

  infinity_beast: (B, D) => `${shadow(80)}
    <g class="a-body">
      <path d="M100 150c-22-30-46-42-66-42-18 0-26 14-26 26s8 26 26 26c20 0 44-12 66-42 22 30 46 42 66 42 18 0 26-14 26-26s-8-26-26-26c-20 0-44 12-66 42z" fill="none" stroke="${OUT}" stroke-width="22" stroke-linejoin="round"/>
      <path d="M100 150c-22-30-46-42-66-42-18 0-26 14-26 26s8 26 26 26c20 0 44-12 66-42 22 30 46 42 66 42 18 0 26-14 26-26s-8-26-26-26c-20 0-44 12-66 42z" fill="none" stroke="url(#ed-infinity_beast)" stroke-width="15" stroke-linejoin="round"/>
      <path d="M100 150c-22-30-46-42-66-42-18 0-26 14-26 26" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="3 9" opacity=".8"/>
      <path d="M64 182l10-34h52l10 34z" fill="url(#ed-infinity_beast)" stroke="${OUT}" stroke-width="4"/>
      <path d="M70 182l-8 6h16zM130 182l8 6h-16z" fill="#e9e1cf" stroke="${OUT}" stroke-width="2"/>
      <path d="M60 104c0-30 18-50 40-50s40 20 40 50c0 18-10 34-24 40H84c-14-6-24-22-24-40z" fill="url(#eb-infinity_beast)" stroke="${OUT}" stroke-width="4"/>
      <path d="M68 66C48 52 44 24 58 8c-2 22 8 34 22 40M132 66c20-14 24-42 10-58 2 22-8 34-22 40" fill="#e9e1cf" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M74 52l8-18 8 14 10-20 10 20 8-14 8 18" fill="${GOLD}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
      ${eyes([[86, 92], [114, 92]], { r: 9, glow: '#fff27a' })}
      <path d="M78 120q22 18 44 0" fill="#2a0c10" stroke="${OUT}" stroke-width="3"/>
      <path d="M82 121l4 8 4-6M96 124l4 8 4-8M110 123l4 6 4-8" fill="#fff" stroke="${OUT}" stroke-width="1.4"/>
      <text x="100" y="78" text-anchor="middle" font-family="Noto Serif KR, Georgia, serif" font-weight="700" font-size="16" fill="${GOLD_HI}" class="a-glow">∞</text>
    </g>`
};

// Fallback by art family for unknown ids.
const ART_FALLBACK = { slime: 'prime_slime', polygon: 'parity_goblin', wing: 'divisor_bat', spark: 'null_imp', ring: 'modulo_wraith', crown: 'sieve_sovereign', cube: 'square_gargoyle', spiral: 'fibonacci_hydra', triangle: 'pascal_colossus' };

/** Full-body character for an enemy instance (or template). */
export function enemyArt(enemy, cls = '') {
  const key = ENEMIES[enemy.id] ? enemy.id : ART_FALLBACK[enemy.art] || 'prime_slime';
  const base = ENEMY_TINT[enemy.color] || enemy.color || '#b79cff';
  const body = ENEMIES[key](base, shade(base, -0.45));
  return `<svg class="enemy-art ${cls}" viewBox="0 0 200 200" data-art="${key}" aria-hidden="true"><defs>${grad(key, base)}</defs>${body}</svg>`;
}
