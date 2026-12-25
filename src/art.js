// 화면에 쓰는 모든 도트 그림. 그림 파일은 art-src/bake.py 가 굽고, 자리는 pixelData.js 에 있다.
// 한 그림은 언제나 정수 배(--px 또는 --ux)로만 커진다. 돌리거나 늘리지 않는다.
import { PIX } from './pixelData.js';

const at = (sheet, key, cls = '') => {
  const a = PIX[sheet].at[key];
  if (!a) return '';
  return `<i class="pix pix-${sheet} ${cls}" style="--x:${a[0]};--y:${a[1]};--w:${a[2]};--h:${a[3]}" aria-hidden="true"></i>`;
};

export const icon = (name, cls = '') => at('icons', 'i-' + name, 'ico ' + cls);
export const nodeIcon = (type) => at('icons', 'n-' + type, 'node-art');
export const relicArt = (id, cls = '') => at('icons', PIX.icons.at['r-' + id] ? 'r-' + id : 'r-zero_stone', 'relic-art ' + cls);
export const part = (key, cls = '') => at('icons', key, cls);

/* ---------------------------------------------------------------- numbers */
const CELL = { '-': 10, '−': 10, '+': 11, '×': 12 };
/** 숫자를 도트 글자로. kind: ink | bone | gold | dmg | hurt | heal | guard */
export function num(value, kind = 'bone') {
  const [w, h] = PIX.nums[kind];
  const body = [...String(value)].map((ch) => {
    const d = ch >= '0' && ch <= '9' ? Number(ch) : CELL[ch];
    if (d !== undefined) return `<i style="--d:${d}"></i>`;
    if (ch === '/') return part('o-slash', 'num-slash');
    if (ch === '→') return icon('arrow', 'num-arrow');
    return ch.trim() ? `<b>${ch}</b>` : '';
  }).join('');
  return `<span class="nums n-${kind}" style="--cw:${w};--ch:${h}" role="img" aria-label="${value}">${body}</span>`;
}
const OP_ART = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '%': 'mod', '^': 'pow', sqrt: 'sqrt', '!': 'fac', '(': 'lp', ')': 'rp', '=': 'eq', '?': 'q', x: 'bad' };
export const opArt = (op) => part('o-' + OP_ART[op], 'op-art');

/** 세어 볼 수 있는 구슬 줄(체력, AP). */
export function beads(on, total, kind) {
  return `<span class="beads" aria-hidden="true">${Array.from({ length: total }, (_, i) => part(i < on ? 'b-' + kind : 'b-off')).join('')}</span>`;
}

/* ------------------------------------------------------------------ cards */
// 가족 색은 카드가 하는 일에서, 창 안의 그림은 효과·저주·광역 종류·(평범한 카드면) 숫자에서 나온다.
const EFFECT_FAMILY = {
  add_guard: 'guard', even_guard: 'guard', watch_add: 'guard',
  prime_draw: 'arcane', small_draw: 'arcane', repeat_draw: 'arcane', inverse_draw: 'arcane', insight_draw: 'arcane', modest_draw: 'arcane', square_insight: 'arcane',
  unit_breath: 'gold', balance_breath: 'gold', quotient_breath: 'gold',
  add_attack: 'attack', guard_link: 'attack',
  sub_charge: 'teal', add_discount: 'teal'
};
export function cardFamily(card) {
  if (card.kind === 'curse' || card.curse) return 'curse';
  if (card.effect && EFFECT_FAMILY[card.effect]) return EFFECT_FAMILY[card.effect];
  if (card.aoe) return 'ember';
  if (card.kind === 'zero') return 'void';
  if (card.flex) return 'life';
  return 'plain';
}
function cardKey(card, fam) {
  if (fam === 'curse') {
    if (card.noise) return 'curse_noise';
    if (card.curse === 'sealed_power') return 'curse_sealed_power';
    if (card.aoe) return 'curse_aoe';
    if (card.effect === 'even_guard') return 'curse_even_guard';
  }
  if (card.effect && PIX.cards.at[card.effect]) return card.effect;
  if (fam === 'curse') return 'curse';
  if (card.aoe) return PIX.cards.at['aoe_' + card.aoe] ? 'aoe_' + card.aoe : 'aoe_always';
  if (fam === 'void') return 'zero';
  if (fam === 'life') return 'flex';
  return 'n' + Math.min(10, Math.abs(Math.round(card.value + (card.tweakDelta || 0))));
}
/** 카드 창 그림 52×32. 효과와 광역이 함께 있으면 오른쪽 위에 불꽃 표시를 단다. */
export function cardArt(card) {
  const fam = cardFamily(card);
  return `<span class="card-art">${at('cards', cardKey(card, fam))}${card.aoe && card.effect ? icon('flame', 'card-corner') : ''}</span>`;
}

/* ------------------------------------------------------------- characters */
const FALLBACK = { slime: 'prime_slime', polygon: 'parity_goblin', wing: 'divisor_bat', spark: 'null_imp', ring: 'modulo_wraith', crown: 'sieve_sovereign', cube: 'square_gargoyle', spiral: 'fibonacci_hydra', triangle: 'pascal_colossus' };
export const enemyKey = (e) => (PIX.enemy[e.id] ? e.id : FALLBACK[e.art] || 'prime_slime');
/** 움직이는 캐릭터. 프레임은 stage.js 의 시계가 바꾼다. uid 가 있으면 전투 동작까지 받는다. */
export function actorArt(kind, key, uid = '') {
  const m = PIX[kind][key];
  return `<i class="spr" data-spr="${kind}:${key}" ${uid ? `data-actor="${uid}"` : ''} style="--w:${m.w};--h:${m.h};--n:${m.n};--ax:${m.ax};--ay:${m.ay};background-image:url(assets/pixel/${kind}/${key}.png)" aria-hidden="true"></i>`;
}
export const enemyArt = (enemy) => actorArt('enemy', enemyKey(enemy));

/** 화면 위쪽의 넓은 장면 그림 480×140. */
export const banner = (key, inner = '') => `<div class="scene-banner"><div class="scene-art" style="background-image:url(assets/pixel/banner/${key}.png)"></div>${inner}</div>`;
