// 도트 무대: 정수 배율, 배우 배치, 프레임 시계, 캔버스 효과.
import { PIX } from './pixelData.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = () => performance.now();
export const view = { px: 2, ux: 2, vw: 640, vh: 360, compact: false };

/* ------------------------------------------------------------------ scale */
/** 그림 한 점을 화면 점 몇 개로 그릴지 정한다. 언제나 정수. need: 무대에 꼭 필요한 너비(좁은 화면). */
export function fit(need = 380) {
  const dpr = devicePixelRatio || 1, W = document.documentElement.clientWidth, H = innerHeight;
  const compact = W < 700 || W / H < 1.15;
  let s = 1;
  if (compact) s = Math.max(1, Math.floor((W * dpr) / need));
  else while ((W * dpr) / (s + 1) >= 600 && (H * dpr) / (s + 1) >= 300) s += 1;
  view.px = s / dpr;
  // 손가락과 눈이 닿는 조작부는 너무 작아지지 않게 따로 정수 배율을 갖는다.
  view.ux = view.px < 1.34 ? Math.max(1, Math.round((!compact && H < 480 ? 1.3 : 1.5) * dpr)) / dpr : compact ? Math.max(1, Math.floor(2 * dpr)) / dpr : view.px;
  if (compact && W < 480) view.ux = Math.max(1, Math.round(1.5 * dpr)) / dpr;
  view.vw = W / view.px; view.vh = H / view.px; view.compact = compact;
  const r = document.documentElement;
  r.style.setProperty('--px', view.px + 'px');
  r.style.setProperty('--ux', view.ux + 'px');
  // 무대 배경은 350칸이라 화면이 높으면 남는 높이를 조작판이 가져간다.
  const uh = H / view.ux;
  r.style.setProperty('--console', Math.round(uh >= 345 ? Math.max(98, uh - 350) : Math.max(84, uh - 250)));
  r.classList.toggle('is-compact', compact);
  r.classList.toggle('is-short', !compact && uh < 345);
}

/* ----------------------------------------------------------------- actors */
const acts = new Map(); // uid → { kind, t0, ... }
export function act(uid, kind, delay = 0) { acts.set(uid, { kind, t0: now() + delay }); }
export const clearActs = () => { acts.clear(); fx.length = 0; };

const HERO = PIX.hero.arithmage;
const heroFrame = (part, t, loop) => {
  const [from, count] = HERO[part]; const ms = HERO.ms.slice(from, from + count); const sum = ms.reduce((a, b) => a + b, 0);
  if (!loop && t >= sum) return -1;
  t = loop ? t % sum : t;
  for (let i = 0; i < count; i++) { if (t < ms[i]) return from + i; t -= ms[i]; }
  return from;
};
/** 지금 보여 줄 프레임과 옮김(칸 단위). */
function pose(kind, uid, t, seed) {
  const a = uid && acts.get(uid); const dt = a ? t - a.t0 : -1; const live = a && dt >= 0;
  if (kind === 'hero') {
    if (live && a.kind === 'cast') { const f = heroFrame('cast', dt); if (f >= 0) return { f }; }
    if (live && a.kind === 'hurt') { const f = heroFrame('hurt', dt); if (f >= 0) return { f, x: dt < 60 ? -7 : dt < 190 ? -5 : dt < 360 ? -3 : -1 }; }
    if (live && a.kind === 'fall') return { f: HERO.hurt[0] + 1, x: -5, gone: Math.min(1, dt / 800) };
    if (live) acts.delete(uid);
    return { f: heroFrame('idle', t, true) };
  }
  const idle = calm() ? 0 : Math.floor(((t + seed * 260) % 1440) / 240);
  if (a?.kind === 'die') { if (!live) return { f: idle }; if (dt < 80) return { f: 8, x: 8 }; if (dt < 260) return { f: 6, x: 6 }; return { f: dt < 340 ? 8 : 6, x: 6, gone: Math.min(1, (dt - 260) / 460) }; }
  if (live) {
    if (a.kind === 'hit') { if (dt < 70) return { f: 8, x: 7 }; if (dt < 150) return { f: 6, x: 6 }; if (dt < 300) return { f: 6, x: 3 }; if (dt < 380) return { f: 6, x: 1 }; }
    if (a.kind === 'block') { if (dt < 60) return { f: 0, x: 3 }; if (dt < 130) return { f: 0, x: -1 }; if (dt < 190) return { f: 0, x: 1 }; }
    if (a.kind === 'attack') { if (dt < 90) return { f: idle, x: 4 }; if (dt < 170) return { f: idle, x: 8 }; if (dt < 210) return { f: 7, x: -18 }; if (dt < 330) return { f: 7, x: -26 }; if (dt < 400) return { f: 7, x: -20 }; if (dt < 470) return { f: idle, x: -9 }; if (dt < 520) return { f: idle, x: -3 }; }
    if (a.kind === 'cheer') { if (dt < 90) return { f: idle, y: -3 }; if (dt < 180) return { f: idle, y: -5 }; if (dt < 260) return { f: idle, y: -2 }; }
    acts.delete(uid);
  }
  return { f: idle };
}

/* -------------------------------------------------------------------- fx */
const canvas = document.createElement('canvas'); canvas.className = 'stage-fx'; canvas.setAttribute('aria-hidden', 'true');
const g = canvas.getContext('2d'); const fx = [];
const TONE = {
  attack: ['#fffbe6', '#ffe88c', '#f6be3c', '#e0762c', '#8c2c2c'],
  guard: ['#f0faff', '#a4d0ff', '#5c98f8', '#3c5cd8', '#1e2148'],
  zero: ['#fff0ff', '#dcb4ff', '#a06cf0', '#6438b8', '#2c1454'],
  hurt: ['#fff0e6', '#ffb088', '#ff6a5a', '#b4243c', '#4c0c24'],
  heal: ['#f4ffe0', '#b4f0a0', '#48b878', '#1c8460', '#0c2c34']
};
const sheets = {}; for (const k of Object.keys(PIX.nums)) { sheets[k] = new Image(); sheets[k].src = `assets/pixel/ui/num-${k}.png`; }
const add = (delay, life, draw) => { if (fx.length < 260) fx.push({ t0: now() + delay, life, draw }); };
const dot = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const step = (k, list) => list[Math.min(list.length - 1, Math.floor(k * list.length))];

/** 숫자가 튀어 올라 멈췄다가 깜빡이며 사라진다. */
export function popNumber(x, y, text, kind, delay = 0) {
  const [w, h] = PIX.nums[kind], adv = w - 5; const cells = [...String(text)].map((c) => (c === '-' ? 10 : c === '+' ? 11 : Number(c)));
  add(delay, 1150, (k, t) => {
    if (k > .82 && Math.floor(t / 60) % 2) return;
    const up = t < 60 ? 4 : t < 120 ? 12 : t < 180 ? 16 : t < 240 ? 14 : 14 + Math.floor((t - 240) / 160);
    cells.forEach((d, i) => g.drawImage(sheets[kind], d * w, 0, w, h, Math.round(x - (adv * cells.length) / 2 + i * adv - 2), Math.round(y - up - h / 2 - (t < 200 && i % 2 ? 2 : 0)), w, h));
  });
}
/** 빛살, 고리, 불티, 주판알이 한꺼번에 터진다. */
export function burst(x, y, tone = 'attack', delay = 0, size = 1) {
  const c = TONE[tone], n = 11, rays = Array.from({ length: n }, (_, i) => ({ a: (i / n) * Math.PI * 2 + Math.random() * .4, l: (16 + Math.random() * 22) * size }));
  add(delay, 220, (k) => { for (const r of rays) { const from = r.l * (k < .3 ? 0 : (k - .3) * 1.35), to = r.l * Math.min(1, .45 + k * 1.6); for (let d = from; d < to; d += 1) { const q = d / r.l, w = Math.max(1, Math.round((1 - q) * 5 * (1 - k * .7))); dot(x + Math.cos(r.a) * d - w / 2, y + Math.sin(r.a) * d * .85 - w / 2, w, w, step(q * .75 + k * .35, c)); } } if (k < .55) { const r = Math.round((9 - k * 10) * size); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); dot(x - w, y + j, w * 2, 1, c[k < .25 ? 0 : 1]); } } });
  ring(x, y, 6, 30 * size, tone, delay + 40);
  sparks(x, y, tone, 16, delay + 20, 1.1 * size);
}
export function ring(x, y, r0, r1, tone, delay = 0, life = 260, flat = .8) {
  const c = TONE[tone];
  add(delay, life, (k) => { const r = r0 + (r1 - r0) * (1 - (1 - k) ** 3), n = Math.round(r * 6); for (let i = 0; i < n; i++) { if (k > .55 && (i * 7) % 10 < (k - .55) * 22) continue; const a = (i / n) * Math.PI * 2; dot(x + Math.cos(a) * r, y + Math.sin(a) * r * flat, 1, 1, step(k, c)); } });
}
export function sparks(x, y, tone, n, delay = 0, power = 1) {
  const c = TONE[tone];
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (40 + Math.random() * 110) * power, vx = Math.cos(a) * v, vy = Math.sin(a) * v - 50, big = i % 4 === 0;
    add(delay, 320 + Math.random() * 320, (k, t) => { const s = t / 1000, X = x + vx * s, Y = y + vy * s + 210 * s * s; const col = step(k, c); if (big) { dot(X - 2, Y, 5, 1, col); dot(X - 1, Y - 1, 3, 3, col); } else dot(X, Y, k < .4 ? 2 : 1, 1, col); }); }
}
/** 컴퍼스 끝에서 과녁까지 곧게 뻗는 식의 빛줄기. */
export function beam(x0, y0, x1, y1, tone, delay = 0) {
  const c = TONE[tone], L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  add(delay, 210, (k) => { const head = Math.min(1, k * 3.4), tail = Math.max(0, (k - .42) * 1.75); for (let d = L * tail; d < L * head; d += 1) { const q = d / L, w = Math.max(1, Math.round((3 + q * 7) * (1 - Math.max(0, k - .4) * 1.4))); const X = x0 + ux * d, Y = y0 + uy * d; dot(X, Y - w, 1, w * 2, c[2]); dot(X, Y - Math.round(w * .6), 1, Math.max(1, Math.round(w * 1.2)), c[1]); if (w > 2) dot(X, Y - Math.round(w * .25), 1, Math.max(1, Math.round(w * .5)), c[0]); if ((Math.floor(d) * 13) % 29 === 0) dot(X, Y + (d % 2 ? -w - 3 : w + 2), 2, 1, c[3]); } });
  for (let i = 0; i < 2; i++) add(delay - 30 + i * 30, 230, (k) => { const h = 21 - i * 7, w = 7 - i * 2, n = 90; for (let j = 0; j < n; j++) { if (k > .6 && j % 3 < (k - .6) * 8) continue; const a = (j / n) * Math.PI * 2; dot(x0 + Math.cos(a) * w, y0 + Math.sin(a) * h, i ? 1 : 2, 1, c[k < .5 ? i : 2]); } });
}
/** 발밑에서 오르는 빛 알갱이(방어, 회복, 강화). */
export function rise(x, y, tone, delay = 0, w = 26, h = 70) {
  const c = TONE[tone];
  for (let i = 0; i < 20; i++) { const X = x + (Math.random() * 2 - 1) * w, d = delay + Math.random() * 260; add(d, 380 + Math.random() * 260, (k) => { const l = 2 + (i % 3) * 2; dot(X, y - k * h - (i % 5) * 3, 1, l, step(k, c)); }); }
}
/** 육각 방패가 몸 앞에 켜졌다 부서진다. */
export function ward(x, y, tone = 'guard', delay = 0, r = 30) {
  const c = TONE[tone], P = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3 + Math.PI / 6), Math.sin(i * Math.PI / 3 + Math.PI / 6)]);
  add(delay, 420, (k) => { const R = r * (k < .15 ? .7 + k * 2 : 1); for (let s = 0; s < 6; s++) { const [ax, ay] = P[s], [bx, by] = P[(s + 1) % 6], n = Math.ceil(R); for (let i = 0; i < n; i++) { const q = i / n; if (k > .6 && (i * 5 + s) % 9 < (k - .6) * 24) continue; const X = x + (ax + (bx - ax) * q) * R, Y = y + (ay + (by - ay) * q) * R; dot(X, Y, 2, 2, c[k < .2 ? 0 : k < .6 ? 1 : 2]); if (k < .5) dot(x + (X - x) * .82, y + (Y - y) * .82, 1, 1, c[2]); } } });
}

let shake = 0;
export const quake = (delay = 0) => { shake = now() + delay; };

/* ----------------------------------------------------------------- layout */
let stage = null, spots = {}, sprites = [];
/** 배우를 무대에 세운다. 겹치지 않으면 고르게, 넘치면 앞뒤로 어긋나게 겹친다. */
export function mount(el) {
  stage = el; const p = view.px, W = el.clientWidth / p, H = el.clientHeight / p, crowd = el.querySelectorAll('.actor.foe').length > 2, foot = Math.round(Math.max(54, view.compact ? (crowd ? 84 : 66) / p : 54 * view.ux / p));
  el.style.setProperty('--foot', foot); el.appendChild(canvas);
  canvas.width = Math.ceil(W); canvas.height = Math.ceil(H);
  const mid = Math.round(W / 2), ground = Math.round(H - foot); spots = {};
  const hx = view.compact ? 30 : Math.max(46, mid - 190); const hero = el.querySelector('.actor.hero');
  if (hero) { place(hero, hx, 0); spots.hero = { x: hx, y: ground, t: HERO.t, r: HERO.r, l: HERO.l }; }
  const foes = [...el.querySelectorAll('.actor.foe')], meta = foes.map((f) => PIX.enemy[f.dataset.key]), widths = meta.map((m) => m.l + m.r), sum = widths.reduce((a, b) => a + b, 0), n = foes.length;
  const L = hx + (view.compact ? 16 : 58), R = Math.min(W - 6, mid + 330), room = R - L; let x = [];
  if (sum + 10 * (n - 1) <= room) { const gap = Math.min(46, (room - sum) / n); let c = L + (room - sum - gap * (n - 1)) * (view.compact ? .8 : .62); widths.forEach((w, i) => { x.push(c + meta[i].l); c += w + gap; }); }
  else if (n === 1) x = [Math.min(W - 4 - meta[0].r, L + meta[0].l + 20)];
  else { const a = L + Math.min(meta[0].l, room / n / 2 + 14), b = R - Math.min(meta[n - 1].r, room / n / 2 + 14); x = foes.map((_, i) => a + ((b - a) * i) / (n - 1)); }
  const tight = n > 1 && sum > room; const pitch = n > 1 ? Math.min(...x.slice(1).map((v, i) => v - x[i])) : 220;
  const plate = Math.min(view.compact ? (n === 1 ? 232 : 170) : 150 * view.ux, pitch * p - 4);
  const slate = el.parentElement.querySelector('.forge')?.getBoundingClientRect();
  foes.forEach((f, i) => { const over = n === 1 && !view.compact ? Math.max(0, foot + meta[i].t + 8 - H) : 0, y = over ? -Math.min(over, foot - 12) : tight && i % 2 ? 9 : 0; place(f, Math.round(x[i]), y); spots[f.dataset.uid] = { x: Math.round(x[i]), y: ground - y, t: meta[i].t, l: meta[i].l, r: meta[i].r };
    const tag = el.querySelector(`.enemy-plate[data-for="${CSS.escape(f.dataset.uid)}"]`); if (tag) { const half = plate / 2, c = Math.max(half + 3, Math.min(el.clientWidth - half - 3, over ? (x[i] - meta[i].l + 26) * p - half : x[i] * p)); tag.style.width = plate + 'px'; tag.style.left = c - half + 'px'; tag.classList.toggle('narrow', plate < 118 * view.ux); }
    const say = el.querySelector(`.enemy-say[data-for="${CSS.escape(f.dataset.uid)}"]`); if (say) { const w = say.offsetWidth, under = slate && x[i] * p - w / 2 < slate.right + 4, box = el.getBoundingClientRect(), top = under ? H - (slate.bottom - box.top) / p - say.offsetHeight / p - 1 : H - 46;
      say.style.left = Math.min(el.clientWidth - w / 2 - 3, x[i] * p) + 'px'; const over = foot + y + Math.min(meta[i].t, 165) + 4; say.style.bottom = (under && top < over - 24 ? foot - 6 : Math.min(top, over)) * p + 'px'; } });
  watch();
}
function place(el, x, y) { el.style.setProperty('--ax0', x); el.style.setProperty('--up', y); el.style.zIndex = y ? 1 : 2; }
/** 문서에서 움직이는 그림을 다시 찾는다. 화면을 새로 그릴 때마다 부른다. */
export function watch() {
  sprites = [...document.querySelectorAll('[data-spr]')].map((el, i) => { const [kind, key] = el.dataset.spr.split(':'); return { el, kind, uid: el.dataset.actor, w: PIX[kind][key].w, seed: i, last: '' }; });
  if (stage && !stage.isConnected) stage = null;
  tick(true);
}
export const spot = (uid) => spots[uid];

/* ------------------------------------------------------------------ clock */
const motes = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: .4 + Math.random(), s: i }));
function tick(once) {
  const t = now();
  for (const s of sprites) {
    if (!s.el.isConnected) continue;
    const p = pose(s.kind, s.uid, t, s.seed), key = `${p.f}|${p.x || 0}|${p.y || 0}|${p.gone ? Math.ceil(p.gone * 12) : 0}`;
    if (key === s.last) continue; s.last = key;
    s.el.style.setProperty('--f', p.f); s.el.style.setProperty('--dx', p.x || 0); s.el.style.setProperty('--dy', p.y || 0);
    s.el.style.clipPath = p.gone ? `inset(0 0 ${Math.ceil(p.gone * 12) / 12 * 100}% 0)` : '';
    if (p.gone >= 1) s.el.style.visibility = 'hidden';
  }
  if (stage) {
    const dt = t - shake, k = dt >= 0 && dt < 260 && !calm() ? [3, -3, 2, -2, 1, -1][Math.floor(dt / 44)] || 0 : 0; stage.style.setProperty('--sx', k);
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (!calm()) for (const m of motes) { const T = t / 1000; const x = ((m.x * canvas.width + T * 3 * m.v + Math.sin(T * .7 + m.s) * 6) % canvas.width), y = canvas.height * (1 - ((m.y + T * .012 * m.v) % 1)); if (Math.sin(T * 1.3 + m.s * 2) > -.2) dot(x, y, 1, 1, m.s % 3 ? '#f6be3c' : '#ffe88c'); }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i], d = t - f.t0; if (d >= f.life) fx.splice(i, 1); else if (d >= 0) f.draw(d / f.life, d); }
  }
  if (once !== true) requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
