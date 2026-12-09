import {
  PLAYER_CLASSES,
  OPERATOR_INFO,
  RELICS,
  FLOOR_META, TOTAL_FLOORS,
  MYSTERY_EVENTS, SPECIAL_CARDS_POOL, CURSED_CARDS_POOL
} from './gameData.js';
import {
  createRng,
  randomSeedCode,
  isPrime,
  formatTokensText
} from './mathEngine.js';
import {
  NODE_META,
  generateFloorMap,
  pickEncounterIds,
  pickUnownedRelic,
  generateCardRewards,
  generateShopInventory
} from './dungeon.js';
import {
  createCombatState,
  previewFormula,
  castFormula,
  endPlayerTurn
} from './combat.js';
import { sfx } from './audio.js';
import { CARD_EFFECTS, STRATEGIES, cardDescription, enchantCost, applyEnchant, generateEnchantOffers } from './effects.js';
import { formulaCost, highCardCost, OP_AP_COST, handSavingBonus } from './balance.js';
import { enemyArt, cardArt, cardFamily, relicArt, nodeIcon, eventArt, icon } from './art.js';

/** Small illustrated card used in lists (rewards, shop, deck). */
function miniCard(c, label = c.value) {
  return `<span class="mini-card fam-${cardFamily(c)}"><span class="mini-card-art">${cardArt(c)}</span><span class="mini-card-val">${label}</span></span>`;
}
import { describeEnemy, describePlayer, blockedOperator } from './enemyMechanics.js';
import { LIMITS, canAdd, addOrReplace, MIN_DECK, removeRewardCard } from './inventory.js';

const STORAGE_KEY = 'sigma_rogue_records_v1';

const state = {
  screen: 'title', // title | map | combat | reward | shop | rest | event | gameover | victory
  selectedClassId: 'arithmage',
  seedInput: '',
  run: null,
  rng: null,
  combat: null,
  tokens: [],
  mode: 'attack', // attack | guard
  rewardData: null,
  shopData: null,
  shopRemoveMode: false,
  restUpgradeMode: false,
  eventData: null,
  modalOpen: false, startingCard:0, startingPassive:'', enemyAnimating:false, restEnchantUsed:false, restEnchantOffers:[], restEnchantSelected:null
};

const els = {
  hud: document.getElementById('top-hud'),
  hudHp: document.getElementById('hud-hp'),
  hudGold: document.getElementById('hud-gold'),
  hudFloor: document.getElementById('hud-floor'),
  hudSeed: document.getElementById('hud-seed'),
  hudSeedBtn: document.getElementById('hud-seed-btn'),
  hudRelics: document.getElementById('hud-relics'),
  hudDeckCount: document.getElementById('hud-deck-count'),
  btnDeck: document.getElementById('btn-deck'),
  btnGuide: document.getElementById('btn-guide'),
  btnSound: document.getElementById('btn-sound'),
  btnMenu: document.getElementById('btn-menu'),
  root: document.getElementById('screen-root'),
  toasts: document.getElementById('toast-container'),
  modalOverlay: document.getElementById('modal-overlay'),
  modalCard: document.getElementById('modal-card')
};

// LocalStorage records
function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { bestFloor: 0, totalQed: 0, bestDamage: 0, wins: 0 };
}

function saveRunRecords(won = false) {
  if (!state.run) return;
  const rec = loadRecords();
  rec.bestFloor = Math.max(rec.bestFloor, state.run.floor);
  rec.totalQed += state.run.totalQedKills;
  rec.bestDamage = Math.max(rec.bestDamage, state.run.bestDamage);
  if (won) rec.wins += 1;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rec));
  } catch {
    // ignore
  }
}

function showToast(text, kind = 'info') {
  const div = document.createElement('div');
  div.className = `toast ${kind}`;
  div.textContent = text;
  els.toasts.appendChild(div);
  setTimeout(() => {
    div.remove();
  }, 3200);
}

// Start a new run
const START_CARDS=[...SPECIAL_CARDS_POOL.filter(c=>c.effect||c.aoe||c.flex),...CURSED_CARDS_POOL,...SPECIAL_CARDS_POOL.filter(c=>!c.effect&&!c.aoe&&!c.flex).filter((c,i,a)=>a.findIndex(x=>x.value===c.value)===i)];
function startNewRun() {
  const cls = PLAYER_CLASSES.find((c) => c.id === state.selectedClassId) || PLAYER_CLASSES[0];
  const seed = (state.seedInput || '').trim().toUpperCase() || randomSeedCode();
  const rng = createRng(seed);

  const deck = cls.deck.map((val, idx) => ({
    uid: `init-${idx}-${val}`,
    value: val,
    tag: '기본', kind: 'standard', note: '',
    flex: false
  }));

  const initialEffect=cls.id==='arithmage'?'add_guard':cls.id==='prime_seeker'?'prime_draw':'even_guard';
  const initialCard=deck.find(c=>c.value===(cls.id==='geo_architect'?4:cls.id==='prime_seeker'?3:2));
  if(initialCard){initialCard.effect=initialEffect;initialCard.tag=CARD_EFFECTS[initialEffect].name;initialCard.kind='special';}
  deck.push({...START_CARDS[state.startingCard],uid:'starter-choice',starterChosen:true});
  const passive=state.startingPassive||'relic:additive_shield';
  const chosenRelic=passive.startsWith('relic:')?passive.slice(6):null;
  const chosenStrategy=passive.startsWith('strategy:')?passive.slice(9):null;
  state.rng = rng;
  state.run = {
    seed,
    classId: cls.id,
    className: cls.name,
    hp: cls.hp,
    maxHp: cls.hp,
    gold: cls.gold,
    floor: 1,
    deck,
    operators: { ...cls.operators },
    relics: [...new Set([cls.startRelic,...(chosenRelic?[chosenRelic]:[])])],
    strategies: chosenStrategy?[chosenStrategy]:[], equippedStrategies: chosenStrategy?[chosenStrategy]:[],
    map: generateFloorMap(1, rng),
    totalQedKills: 0,
    bestDamage: 0,
    combatsWon: 0
  };
  state.tokens = [];
  state.mode = 'attack';
  state.enemyAnimating=false;
  state.screen = 'map';
  render();
  showToast(`시드 [${seed}]로 증명의 던전에 입장했습니다!`, 'good');
}

function updateHud() {
  if (!state.run || state.screen === 'title') {
    els.hud.classList.add('hidden');
    return;
  }
  els.hud.classList.remove('hidden');
  const r = state.run;
  els.hudHp.textContent = `${r.hp} / ${r.maxHp}`;
  els.hudGold.textContent = `${r.gold}`;
  const fm = FLOOR_META[r.floor - 1] || FLOOR_META[0];
  els.hudFloor.textContent = fm.name+' ('+r.floor+'/'+TOTAL_FLOORS+')';
  els.hudSeed.textContent = r.seed;
  els.hudDeckCount.textContent = r.deck.length+'/'+LIMITS.deck;

  els.hudRelics.innerHTML = r.relics
    .map((id) => {
      const rel = RELICS[id];
      if (!rel) return '';
      return `<div class="relic-chip" title="${rel.name}: ${rel.desc}">${relicArt(id)}</div>`;
    })
    .join('') + r.equippedStrategies.map(id=>`<div class="relic-chip strategy-chip" title="${STRATEGIES[id].name}: ${STRATEGIES[id].text}">${icon('rune')} ${STRATEGIES[id].name}</div>`).join('');
}

function render() {
  updateHud();
  switch (state.screen) {
    case 'title':
      renderTitle();
      break;
    case 'map':
      renderMap();
      break;
    case 'combat':
      renderCombat();
      break;
    case 'reward':
      renderReward();
      break;
    case 'shop':
      renderShop();
      break;
    case 'rest':
      renderRest();
      break;
    case 'event':
      renderEvent();
      break;
    case 'victory':
    case 'gameover':
      renderEnding(state.screen === 'victory');
      break;
  }
}

// ==================== TITLE SCREEN ====================
function starterPassiveOptions() {
  const classRelic = PLAYER_CLASSES.find(c => c.id === state.selectedClassId).startRelic;
  return [
    ...Object.values(RELICS).filter(r => r.id !== classRelic).map(r => ({
      id: `relic:${r.id}`, title: r.name, description: r.desc, type: '유물', mark: relicArt(r.id)
    })),
    ...Object.entries(STRATEGIES).map(([id, strategy]) => ({
      id: `strategy:${id}`, title: strategy.name, description: strategy.text, type: '전략', mark: icon('rune')
    }))
  ];
}

function starterCardFace({ title, description, type, mark }) {
  return `
    <span class="starter-card-type">${type}</span>
    <span class="starter-card-mark" aria-hidden="true">${mark}</span>
    <strong>${title}</strong>
    <span class="starter-card-effect">${description}</span>
  `;
}

function openStarterPicker(kind, options, selected) {
  const isNumberCard = kind === 'card';
  const title = isNumberCard ? '추가 숫자 카드 선택' : '추가 패시브 선택';
  openModal(`
    <div class="modal-header"><h3>${title}</h3><button class="hud-btn" data-close-modal>닫기</button></div>
    <div class="starter-option-grid">
      ${options.map(option => `
        <button type="button" class="starter-choice" data-starter-option="${option.id}" aria-pressed="${option.id === selected}">
          ${starterCardFace(option)}
          <span class="starter-card-action">${option.id === selected ? icon('check')+' 선택됨' : '선택'}</span>
        </button>
      `).join('')}
    </div>
  `);
  els.modalCard.querySelector('[aria-pressed="true"]')?.focus();
  els.modalCard.querySelectorAll('[data-starter-option]').forEach(button => {
    button.addEventListener('click', () => {
      if (isNumberCard) state.startingCard = Number(button.dataset.starterOption);
      else state.startingPassive = button.dataset.starterOption;
      sfx.clickCard();
      closeModal();
      renderTitle();
      els.root.querySelector(`[data-starter-picker="${kind}"]`).focus();
    });
  });
}

function renderTitle() {
  const rec = loadRecords();
  const cards = START_CARDS.map((card, id) => ({
    id, title: card.tag, description: cardDescription(card), type: '숫자 카드', mark: miniCard(card)
  }));
  const passives = starterPassiveOptions();
  const passive = passives.find(option => option.id === state.startingPassive)
    ?? passives.find(option => option.id === 'relic:additive_shield')
    ?? passives[0];
  state.startingPassive = passive.id;
  els.root.innerHTML = `
    <section class="title-screen">
      <header class="title-banner">
        <div>
          <p class="title-genre">수학 덱 빌딩 로그라이크</p>
          <h1 class="title-heading"><span class="sigma">Σ-ROGUE</span><br/>증명의 던전</h1>
          <p class="title-sub">
            숫자 카드와 연산자 룬으로 수식을 만들고,
            <strong>Q.E.D.</strong>와 수학 공명으로 던전의 ${TOTAL_FLOORS}개 층을 돌파하세요.
          </p>
        </div>
        <div class="title-emblem" aria-hidden="true"></div>
      </header>
      <div class="title-hero">
        <h2 class="title-panel-heading">탐험 준비</h2>
        <div class="class-grid">
          ${PLAYER_CLASSES.map((c) => `
            <button class="class-card ${state.selectedClassId === c.id ? 'selected' : ''}" data-class-id="${c.id}" aria-pressed="${state.selectedClassId === c.id}">
              <div class="class-title"><span class="class-icon">${c.icon}</span><span>${c.name}</span></div>
              <div class="class-desc">${c.desc}</div>
              <div class="class-meta">${c.meta}</div>
            </button>
          `).join('')}
        </div>

        <section class="starter-picks" aria-labelledby="starter-heading">
          <h3 id="starter-heading">시작 보너스 선택</h3>
          <div class="starter-preview-grid">
            <button type="button" class="starter-choice" data-starter-picker="card" aria-haspopup="dialog">
              ${starterCardFace(cards[state.startingCard])}
              <span class="starter-card-action">숫자 카드 바꾸기</span>
            </button>
            <button type="button" class="starter-choice" data-starter-picker="passive" aria-haspopup="dialog">
              ${starterCardFace(passive)}
              <span class="starter-card-action">패시브 바꾸기</span>
            </button>
          </div>
          <p class="result-sub">선택한 숫자 카드는 첫 전투의 시작 손패에 들어갑니다.</p>
        </section>
        <div class="title-actions">
          <button id="btn-start-run" class="btn-primary">던전 탐험 시작</button>
          <div class="seed-input-wrap">
            <label for="input-seed">SEED</label>
            <input id="input-seed" type="text" maxlength="10" placeholder="랜덤" value="${state.seedInput}" />
          </div>
          <button id="btn-title-guide" class="btn-secondary">${icon('book')} 카드·유물 효과 가이드</button>
        </div>
      </div>

      <aside class="title-showcase">
        <div class="showcase-header">
          <h2>수학 공명</h2>
        </div>
        <div class="resonance-preview-list">
          <div class="resonance-item">
            <span class="resonance-badge badge-qed">${icon('target')} Q.E.D.</span>
            <div class="resonance-text">Q.E.D. 인장: 일반·정예는 첫 턴 이후 즉사, 첫 턴은 관통 +5, 보스는 관통 +12. 광역 제외.</div>
          </div>
          <div class="resonance-item">
            <span class="resonance-badge badge-prime">${icon('sparkle')} 소수</span>
            <div class="resonance-text">소수의 칼날 유물 보유 시 방어 관통 및 피해 ×1.25.</div>
          </div>
          <div class="resonance-item">
            <span class="resonance-badge badge-square">${icon('square')} 제곱수</span>
            <div class="resonance-text">제곱 관련 유물 또는 카드 효과로 방어도를 획득.</div>
          </div>
          <div class="resonance-item">
            <span class="resonance-badge badge-fib">${icon('spiral')} 피보나치</span>
            <div class="resonance-text">피보나치 두루마리 보유 시 턴당 첫 피보나치 결과에 드로우 +1.</div>
          </div>
          <div class="resonance-item">
            <span class="resonance-badge badge-div">${icon('divide')} 약수 타격</span>
            <div class="resonance-text">약수의 사슬 보유 시 적의 진약수 공격으로 약화.</div>
          </div>
          <div class="resonance-item">
            <span class="resonance-badge badge-zero">${icon('scales')} 영원소 (=0)</span>
            <div class="resonance-text">영원소의 돌 보유 시 턴당 첫 0 수식으로 명상 발동.</div>
          </div>
        </div>

        <div class="records-strip">
          <div class="record-box">
            <div class="record-val">${rec.wins}</div>
            <div class="record-lbl">클리어 횟수</div>
          </div>
          <div class="record-box">
            <div class="record-val">${rec.totalQed}</div>
            <div class="record-lbl">누적 Q.E.D.</div>
          </div>
          <div class="record-box">
            <div class="record-val">${rec.bestDamage}</div>
            <div class="record-lbl">최고 수식 피해</div>
          </div>
        </div>
      </aside>
    </section>
  `;

  els.root.querySelectorAll('[data-class-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedClassId = btn.dataset.classId;
      sfx.clickCard();
      renderTitle();
    });
  });

  const seedEl = document.getElementById('input-seed');
  seedEl.addEventListener('input', (e) => {
    state.seedInput = e.target.value;
  });

  els.root.querySelector('[data-starter-picker="card"]').addEventListener('click', () => {
    openStarterPicker('card', cards, state.startingCard);
  });
  els.root.querySelector('[data-starter-picker="passive"]').addEventListener('click', () => {
    openStarterPicker('passive', passives, state.startingPassive);
  });
  document.getElementById('btn-start-run').addEventListener('click', () => {
    sfx.qed();
    startNewRun();
  });

  document.getElementById('btn-title-guide').addEventListener('click', openGuideModal);
}

// ==================== MAP SCREEN ====================
function renderMap() {
  const r = state.run;
  const map = r.map;
  const fm = FLOOR_META[r.floor - 1] || FLOOR_META[0];

  els.root.innerHTML = `
    <section class="map-screen">
      <div class="section-banner">
        <div>
          <h2>${fm.name}</h2>
          <p>${fm.subtitle} — 빛나는 노드를 클릭해 경로를 선택하세요.</p>
        </div>
        <div class="map-legend">
          <span>${nodeIcon('combat')} 전투</span>
          <span>${nodeIcon('elite')} 정예(유물)</span>
          <span>${nodeIcon('event')} 난제</span>
          <span>${nodeIcon('shop')} 상점</span>
          <span>${nodeIcon('rest')} 제단</span>
          <span>${nodeIcon('boss')} 보스</span>
        </div>
      </div>

      <div class="map-board">
        <div class="map-columns" id="map-columns">
          <svg class="map-svg-edges" id="map-svg-edges"></svg>
          ${map.columns
            .map((colNodes, cIdx) => `
              <div class="map-col">
                <div class="map-col-label">${cIdx === 6 ? 'BOSS' : `STAGE ${cIdx + 1}`}</div>
                ${colNodes
                  .map((node) => {
                    const meta = NODE_META[node.type];
                    const isAvail = map.availableNodeIds.includes(node.id);
                    const isCurr = map.currentNodeId === node.id;
                    const cls = node.visited
                      ? 'visited'
                      : isAvail
                      ? 'available'
                      : 'locked';
                    return `
                      <button
                        class="map-node ${cls} ${isCurr ? 'current' : ''}"
                        data-node-id="${node.id}"
                        data-node-type="${node.type}"
                        ${isAvail ? '' : 'disabled'}
                      >
                        <span class="map-node-icon">${nodeIcon(node.type)}</span>
                        <span class="map-node-name">${meta.label}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            `)
            .join('')}
        </div>
      </div>
    </section>
  `;

  els.root.querySelectorAll('[data-node-id]').forEach((btn) => {
    btn.addEventListener('click', () => enterMapNode(btn.dataset.nodeId));
  });

  requestAnimationFrame(drawMapEdges);
}

function drawMapEdges() {
  const container = document.getElementById('map-columns');
  const svg = document.getElementById('map-svg-edges');
  if (!container || !svg || !state.run) return;

  const rect = container.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);

  const lines = [];
  const map = state.run.map;
  for (const col of map.columns) {
    for (const node of col) {
      const srcEl = container.querySelector(`[data-node-id="${node.id}"]`);
      if (!srcEl) continue;
      const sRect = srcEl.getBoundingClientRect();
      const x1 = sRect.left - rect.left + sRect.width / 2;
      const y1 = sRect.top - rect.top + sRect.height / 2;

      for (const nextId of node.next) {
        const dstEl = container.querySelector(`[data-node-id="${nextId}"]`);
        if (!dstEl) continue;
        const dRect = dstEl.getBoundingClientRect();
        const x2 = dRect.left - rect.left + dRect.width / 2;
        const y2 = dRect.top - rect.top + dRect.height / 2;

        const active =
          (map.currentNodeId === node.id && map.availableNodeIds.includes(nextId)) ||
          (node.visited && map.columns.flat().find((n) => n.id === nextId)?.visited);

        lines.push(
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${
            active ? 'rgba(227, 194, 122, 0.85)' : 'rgba(226, 205, 160, 0.16)'
          }" stroke-width="${active ? 3 : 2}" stroke-dasharray="${active ? 'none' : '5 5'}" />`
        );
      }
    }
  }
  svg.innerHTML = lines.join('');
}

function findNodeById(map, id) {
  for (const col of map.columns) {
    for (const node of col) {
      if (node.id === id) return node;
    }
  }
  return null;
}

function advanceNodeAvailability(nodeId) {
  const map = state.run.map;
  const node = findNodeById(map, nodeId);
  if (!node) return;
  node.visited = true;
  map.currentNodeId = node.id;
  map.availableNodeIds = [...node.next];
}

function enterMapNode(nodeId) {
  const map = state.run.map;
  const node = findNodeById(map, nodeId);
  if (!node) return;

  advanceNodeAvailability(nodeId);
  sfx.clickOp();

  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    const encIds = pickEncounterIds(state.run.floor, node.type, state.rng);
    state.combat = createCombatState(state.run, encIds, state.rng, node.type !== 'combat');
    state.combat.nodeType = node.type;
    state.tokens = [];
    state.mode = 'attack';
    state.screen = 'combat';
    render();
  } else if (node.type === 'shop') {
    state.shopData = generateShopInventory(state.run, state.rng);
    state.shopRemoveMode = false;
    state.screen = 'shop';
    render();
  } else if (node.type === 'rest') {
    state.restUpgradeMode = false;state.restEnchantUsed=false;state.restEnchantOffers=generateEnchantOffers(state.rng);state.restEnchantSelected=null;
    state.screen = 'rest';
    render();
  } else if (node.type === 'event') {
    initMysteryEvent();
    state.screen = 'event';
    render();
  }
}

// ==================== COMBAT SCREEN ====================
// Hit feedback: compare each render with the last snapshot of the same combat.
let fxSnap = null;
function floatNum(host, text, kind) {
  if (!host) return;
  const el = document.createElement('span');
  el.className = 'float-num ' + kind;
  el.textContent = text;
  el.style.setProperty('--dx', (Math.random() * 40 - 20).toFixed(0) + 'px');
  host.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}
function replayClass(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
function applyCombatFx(c, r) {
  const snap = { combat: c, hp: r.hp, shield: c.playerShield, enemies: new Map(c.enemies.map((e) => [e.uid, { hp: e.hp, shield: e.shield }])) };
  if (fxSnap && fxSnap.combat === c) {
    els.root.querySelectorAll('.enemy-card[data-uid]').forEach((card) => {
      const e = c.enemies[Number(card.dataset.enemyIdx)];
      const before = fxSnap.enemies.get(card.dataset.uid);
      if (!e || !before) return;
      const fxHost = card.querySelector('.enemy-fx');
      const dHp = e.hp - before.hp;
      const dSh = e.shield - before.shield;
      if (dHp < 0) {
        replayClass(card, before.hp > 0 && e.hp <= 0 ? 'is-dying' : 'is-hit');
        floatNum(fxHost, String(dHp), 'dmg');
        if (dSh < 0) floatNum(fxHost, '방어 ' + dSh, 'block');
      } else if (dSh < 0) {
        replayClass(card, 'is-blocked');
        floatNum(fxHost, '방어 ' + dSh, 'block');
      }
      if (dHp > 0) floatNum(fxHost, '+' + dHp, 'heal');
      if (dSh > 0) { replayClass(card, 'is-shielded'); floatNum(fxHost, '+' + dSh, 'shield'); }
    });
    const bar = els.root.querySelector('.battle-player-bar');
    const lost = fxSnap.hp - r.hp;
    if (lost > 0) {
      replayClass(bar, 'is-hit');
      replayClass(els.root.querySelector('.combat-screen'), 'is-shaking');
      floatNum(bar, '-' + lost, 'dmg');
    } else if (lost < 0) floatNum(bar, '+' + -lost, 'heal');
    if (c.playerShield > fxSnap.shield) floatNum(bar, '+' + (c.playerShield - fxSnap.shield), 'shield');
  }
  fxSnap = snap;
}

function formulaDetails(p,c,r){
 const a=[],plan=p.plan||{},shared=p.shared||{};
 if(p.ctx?.opsUsed.includes('!'))a.push('팩토리얼 룬 소모: 다시 획득하기 전까지 사용 불가');
 if(p.hits)for(const h of p.hits){const en=c.enemies[h.index];const mods=h.resistanceFactor!==1?' ×'+Math.round(h.resistanceFactor*100)+'%':'';a.push(en.name+': 보정 전 '+Math.round(h.beforeResistance??h.damage)+mods+(h.cursePenalty?' −'+h.cursePenalty+' 저주':'')+' → 위력 '+h.damage+(h.blocked?' · 방어 흡수 '+h.blocked:'')+' → HP −'+h.hpLoss+(h.clearShield?' · 방어 파괴':'')+(h.reflect?' · 반사 '+h.reflect:'')+(h.apDrain?' · AP 강탈 최대 '+h.apDrain:''));}
 const shield=(p.shieldGain||0)+(p.zeroShield||0)+(plan.shield||0)+(shared.shield||0)+(p.squareShield||0);
 const draw=(plan.draw||0)+(shared.draw||0)+(p.isZeroMode?1:0),ap=(plan.ap||0)+(shared.ap||0)+(p.isZeroMode?1:0)+(p.isQED?1:0);
 if(shield)a.push('방어도 +'+shield);if(draw)a.push('즉시 드로우 최대 +'+draw+' (손패/덱 제한)');const drain=(p.hits||[]).reduce((sum,h)=>sum+(h.apDrain||0),0);if(ap||drain)a.push('AP '+(ap?'획득 +'+ap+' ':'')+(drain?'강탈 최대 -'+drain+' ':'')+'· 발동 후 AP '+Math.max(0,c.ap-p.apCost+ap-drain));
 if(shared.heal)a.push('HP 회복 +'+shared.heal);if(plan.nextDraw||plan.nextAp||plan.nextMul)a.push('다음 턴: 드로우 +'+plan.nextDraw+' / AP +'+plan.nextAp+' / 곱셈 충전 +'+plan.nextMul);
 if(plan.nextAttack||plan.discount)a.push('이번 턴 다음 공격 +'+plan.nextAttack+' / 곱셈 할인 +'+plan.discount);
 if(c.addMark&&p.addCount>=3)a.push('덧셈 저주: 턴 종료 시 '+c.addMark+' 피해 예정');return a;
}

function renderCombat() {
  const c = state.combat;
  const r = state.run;
  const prev = previewFormula(c, r, state.tokens, state.mode, c.targetIndex);
  const usedCardIds = new Set(state.tokens.filter((t) => t.type === 'num').map((t) => t.cardId));

  let resultDisplay = '= ?';
  let subDisplay = '숫자 카드와 연산자를 조합하세요';
  let resultBoxClass = '';
  let castBtnClass = state.mode === 'guard' ? 'guard-mode' : '';
  let castBtnLabel = state.mode === 'guard' ? icon('shield')+' 방어 연성 [Enter]' : icon('sword')+' 공격 연성 [Enter]';

  if (state.tokens.length > 0) {
    if (prev.evalRes && prev.evalRes.valid) {
      resultDisplay = `= ${prev.evalRes.value}`;
      if (prev.isZeroMode) {
        castBtnClass = 'zero-mode';
        castBtnLabel = icon('scales')+' 영원소 명상 [Enter]';
        subDisplay = prev.canCast ? '실드 +6 · 카드 +1 · AP +1' : prev.reason;
      } else if (!prev.canCast) {
        resultBoxClass = 'invalid';
        subDisplay = prev.reason;
      } else if (state.mode === 'guard') {
        subDisplay = `방어도 +${prev.shieldGain+(prev.plan?.shield||0)} 획득 (카드/패시브 포함)`;
      } else {
        if (prev.isQED) {
          resultBoxClass = 'valid-qed';
          subDisplay = 'Q.E.D. 정확 처치!';
        } else {
          subDisplay = prev.aoe?'광역 · 총 HP 피해 '+prev.hits.reduce((sum,h)=>sum+h.hpLoss,0):`예상 HP 피해 ${prev.hits?.[0]?.hpLoss??prev.finalDamage}`;
        }
      }
    } else {
      resultBoxClass = 'invalid';
      resultDisplay = prev.evalRes?.fraction ? `= ${prev.evalRes.fraction}` : '= ✗';
      subDisplay = prev.evalRes?.error || '수식 미완성';
    }
  }

  if(state.tokens.length){const cost=prev.apCost??formulaCost(state.tokens,c.mulDiscount).apCost;castBtnLabel+=' · AP '+cost;}
  const details=prev.canCast?formulaDetails(prev,c,r):[];
  const badgesHtml = (prev.badges || [])
    .map((b) => `<span class="resonance-badge ${prev.isQED ? 'badge-qed' : 'badge-prime'}">${b}</span>`)
    .join('');

  const opKeys = ['+', '-', '*', '/', '%', '^', 'sqrt', '!'].filter((k) => k in c.opCharges);

  els.root.innerHTML = `
    <section class="combat-screen ${state.enemyAnimating ? 'enemy-acting' : ''} enemies-${c.enemies.length}">
      <div class="enemies-stage">
        ${c.enemies
          .map((e, idx) => {
            const pct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
            const isTarget = idx === c.targetIndex && e.hp > 0;
            const info=describeEnemy(e,c),act=info.action;
            const intentHtml = e.hp > 0
              ? (e.intent.dmg > 0
                  ? icon('sword') + ' ' + act.each + (act.hits > 1 ? ' × ' + act.hits : '') + (e.intent.shield ? ' · ' + icon('shield') + ' +' + e.intent.shield : '') + (e.intent.poison ? ' · 독 ' + e.intent.poison : '') + (e.intent.addMark ? ' · 저주 ' + e.intent.addMark : '') + (e.intent.type === 'noise_attack' ? ' · 교란 −3' : '')
                  : icon(e.intent.shield ? 'shield' : 'sparkle') + ' ' + e.intent.label)
              : '처치됨';
            const rank = e.isBoss ? 'boss' : /정예/.test(e.name) ? 'elite' : 'normal';
            return `
              <div class="enemy-card rank-${rank} ${isTarget ? 'targeted' : ''} ${e.hp <= 0 ? 'dead' : ''}" data-enemy-idx="${idx}" data-uid="${e.uid}">
                <div class="enemy-intent ${e.intent.dmg > 0 ? '' : 'buff'}">${intentHtml}</div>
                <div class="enemy-figure">
                  <div class="enemy-reticle"></div>
                  <div class="enemy-sprite">${enemyArt(e)}</div>
                  <div class="enemy-fx"></div>
                </div>
                <div class="enemy-plate">
                  <div class="enemy-name">${e.name}</div>
                  <div class="enemy-hp-row">
                    <div class="hp-bar-track"><div class="hp-bar-fill" style="width:${pct}%"></div><span class="hp-bar-text">${e.hp} / ${e.maxHp}</span></div>
                    ${e.shield > 0 ? `<span class="enemy-shield-tag">${icon('shield')} ${e.shield}</span>` : ''}
                  </div>
                  <div class="enemy-statuses">
                    ${e.isBoss?`<span class="status-chip">${e.traitType==='power_boss'?'화력형':'기믹형'} · ${e.phase}페이즈</span>`:''}
                    ${info.active.map(s=>`<span class="status-chip ${s.kind==='debuff'?'status-negative':'status-positive'}" title="${s.detail}">${s.name} ${s.value}</span>`).join('')}
                  </div>
                  <div class="enemy-trait-box">
                    <strong title="${e.traitName}">${e.traitName}</strong><div class="enemy-quick-actions"><button class="inspect-btn" data-inspect="${idx}" title="상세 정보">${icon('info')}<span>정보</span></button>${e.hp>0?`<button class="inspect-btn ${isTarget?'selected':''}" data-target-only="${idx}">${icon('target')}<span>${isTarget?'대상':'지정'}</span></button>`:''}</div>
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>

      ${c.lastCastEvents?.length?`<details class="battle-log"><summary>직전 수식 · ${c.lastCastEvents[0]}</summary>${c.lastCastEvents.map(ev=>`<div>${ev}</div>`).join('')}</details>`:''}
      ${c.lastTurnEvents?.length?`<details class="battle-log"><summary>직전 적 턴 · ${c.lastTurnEvents.length}개 행동 기록 보기</summary>${c.lastTurnEvents.map(ev=>`<div>${ev}</div>`).join('')}</details>`:''}
      <!-- Formula Forge -->
      <div class="forge-panel">
        <div class="forge-top">
          <div class="mode-toggle">
            <button class="mode-btn ${state.mode === 'attack' ? 'active-attack' : ''}" id="mode-attack">${icon('sword')} 공격 연성</button>
            <button class="mode-btn ${state.mode === 'guard' ? 'active-guard' : ''}" id="mode-guard">${icon('shield')} 방어 연성</button>
          </div>
          <div class="player-combat-stats">
            <span class="stat-pill hp-pill">${icon('heart')} ${r.hp} / ${r.maxHp}</span>
            <span class="player-shield-pill">${icon('shield')} 방어도 ${c.playerShield}</span>
            <span class="ap-pill">${icon('bolt')} AP ${c.ap} (기본 ${c.maxAp})</span>
            <span class="pile-badge">턴 ${c.turn}</span>
          </div>
        </div>

        <div class="forge-expression-row">
          <div class="expression-box" id="expression-box">
            ${
              state.tokens.length === 0
                ? `<span class="expr-placeholder">아래 숫자 카드(1~9키)와 연산자를 눌러 수식을 만드세요. [Tab] 공격/방어 전환</span>`
                : state.tokens
                    .map((t, i) => {
                      const label =
                        t.type === 'num'
                          ? t.value
                          : t.type === 'op'
                          ? OPERATOR_INFO[t.op]?.symbol || t.op
                          : t.type === 'func'
                          ? '√('
                          : t.type === 'postfix'
                          ? '!'
                          : t.value;
                      const cls = t.type === 'num' ? 'num' : t.type === 'paren' ? 'paren' : 'op';
                      return `<button class="token-chip ${cls}" data-token-idx="${i}" title="클릭하면 이후 토큰 삭제">${label}</button>`;
                    })
                    .join('')
            }
          </div>

          <div class="result-preview-box ${resultBoxClass}">
            <div class="result-main">${resultDisplay}</div>
            <div class="result-sub">${subDisplay}</div>
            ${state.tokens.length?`<div class="result-sub">필요 AP ${(prev.apCost??formulaCost(state.tokens,c.mulDiscount).apCost)} / 보유 ${c.ap}${prev.lengthCost?' · 길이 +'+prev.lengthCost:''}</div>`:''}
            ${details.length?`<div class="formula-details">${details.map(s=>`<div>${s}</div>`).join('')}</div>`:''}
          </div>
        </div>

        <div class="resonance-strip">
          <div class="resonance-tags">
            ${badgesHtml || '<span class="result-sub">조건에 맞는 카드와 유물 효과가 여기에 표시됩니다.</span>'}
            ${(c.nextDraw||c.nextAp||c.nextAttack||c.nextMul||c.mulDiscount)?`<span class="resonance-badge">예약: 다음 턴 드로우 +${c.nextDraw} / AP +${c.nextAp} / × 충전 +${c.nextMul} · 다음 공격 +${c.nextAttack} · 곱셈 AP 할인 ${c.mulDiscount}</span>`:''}
          </div>
          <div class="forge-controls">
            <button id="btn-undo" class="btn-secondary" ${state.tokens.length === 0 ? 'disabled' : ''}>${icon('undo')} 되돌리기</button>
            <button id="btn-clear" class="btn-secondary" ${state.tokens.length === 0 ? 'disabled' : ''}>비우기</button>
            <button id="btn-cast" class="btn-cast ${castBtnClass}" ${prev.canCast ? '' : 'disabled'}>${castBtnLabel}</button>
          </div>
        </div>
      </div>

      <!-- Operators & Hand -->
      <div class="deck-workbench">
        <div class="battle-player-bar"><strong>${icon('heart')} ${r.hp} / ${r.maxHp}</strong><div class="player-hp-track"><div style="width:${Math.max(0,100*r.hp/r.maxHp)}%"></div></div><span>${icon('shield')} ${c.playerShield}</span><span>${icon('bolt')} ${c.ap} AP</span>${describePlayer(c).filter(s=>s.name!=='방어도').map(s=>`<span class="status-chip ${s.kind==='debuff'?'status-negative':'status-positive'}" title="${s.detail}">${s.name} ${s.value}</span>`).join('')}<button class="inspect-btn" id="btn-player-info">${icon('info')} 내 상태</button></div>
        <div class="compact-enemy-hp">${c.enemies.map((e,i)=>e.hp>0?`<button class="compact-target ${i===c.targetIndex?'targeted':''}" data-enemy-idx="${i}"><span>${e.name} · ${icon('heart')} ${e.hp}/${e.maxHp} ${e.shield?icon('shield')+' '+e.shield:''}</span><span class="compact-hp-track"><span style="width:${100*e.hp/e.maxHp}%"></span></span></button>`:'').join('')}</div>
        <div class="operator-bar">
          <div class="operator-buttons">
            <button class="op-btn" data-paren="(">(</button>
            <button class="op-btn" data-paren=")">)</button>
            ${opKeys
              .map((op) => {
                const info = OPERATOR_INFO[op];
                const rem = c.opCharges[op];
                const disabled = (Number.isFinite(rem) && rem <= 0)||!!blockedOperator(c,[op]);
                return `
                  <button class="op-btn" data-op="${op}" ${disabled ? 'disabled' : ''} title="${info.name}: ${info.desc}">
                    <span>${info.symbol}${blockedOperator(c,[op])?' '+icon('lock'):''}</span>
                    <span class="op-charge">${Number.isFinite(rem) ? rem : '∞'}</span>${OP_AP_COST[op]?`<small>AP +${OP_AP_COST[op]}</small>`:''}
                  </button>
                `;
              })
              .join('')}
          </div>
          <div class="pile-actions">
            <span class="pile-badge">뽑기 ${c.drawPile.length}</span>
            <span class="pile-badge">버림 ${c.discardPile.length}</span>
            <button id="btn-end-turn" class="btn-end-turn">턴 종료 [Space] · 다음 AP +${handSavingBonus(c.hand.length)}</button>
          </div>
        </div>

        <div class="hand-row">
          ${c.hand
            .map((card, idx) => {
              const effVal = card.value + (card.tweakDelta || 0);
              const used = usedCardIds.has(card.uid);
              const specialCls =
                card.kind === 'curse'
                  ? 'curse-card'
                  : card.effect || card.aoe
                  ? 'special-prime'
                  : card.kind === 'zero'
                  ? 'special-zero'
                  : card.flex
                  ? 'special-flex'
                  : '';
              const fam = cardFamily(card);
              return `
                <div class="num-card ${specialCls} fam-${fam} ${used ? 'used-in-expr' : ''}">
                  <span class="card-hotkey">${idx + 1}</span>
                  <div class="card-window">${cardArt(card)}</div>
                  <button class="card-value" data-card-uid="${card.uid}" ${used ? 'disabled' : ''} aria-label="숫자 ${effVal} · ${card.tag}">${effVal}</button>
                  <span class="card-tag">${card.tag}${highCardCost(effVal)?' · AP+1':''}</span>
                  ${
                    card.flex && !used
                      ? `<div class="flex-tweak-row">
                           <button class="tweak-mini-btn" data-tweak="${card.uid}:-1">-1</button>
                           <button class="tweak-mini-btn" data-tweak="${card.uid}:1">+1</button>
                         </div>`
                      : ''
                  }
                  <div class="card-note" title="${cardDescription(card)}">${cardDescription(card)}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>
  `;

  applyCombatFx(c, r);

  // Event bindings
  els.root.querySelectorAll('[data-enemy-idx]').forEach(el=>el.addEventListener('click',()=>{if(!state.enemyAnimating)openEnemyInfo(Number(el.dataset.enemyIdx));}));
  els.root.querySelectorAll('[data-inspect]').forEach(btn=>btn.onclick=ev=>{ev.stopPropagation();if(!state.enemyAnimating)openEnemyInfo(Number(btn.dataset.inspect));});
  els.root.querySelectorAll('[data-target-only]').forEach(btn=>btn.onclick=ev=>{ev.stopPropagation();selectEnemyTarget(Number(btn.dataset.targetOnly));});
  document.getElementById('btn-player-info').onclick=()=>openPlayerInfo();

  document.getElementById('mode-attack').addEventListener('click', () => {
    state.mode = 'attack';
    renderCombat();
  });
  document.getElementById('mode-guard').addEventListener('click', () => {
    state.mode = 'guard';
    renderCombat();
  });

  // The whole card face is a click target for its number.
  els.root.querySelectorAll('.num-card').forEach((card) => card.addEventListener('click', (ev) => {
    if (ev.target.closest('button')) return;
    const btn = card.querySelector('.card-value');
    if (btn && !btn.disabled) btn.click();
  }));
  els.root.querySelectorAll('[data-card-uid]').forEach((btn) => {
    btn.addEventListener('click', () => addCardToFormula(btn.dataset.cardUid));
  });

  els.root.querySelectorAll('[data-tweak]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const [uid, deltaStr] = btn.dataset.tweak.split(':');
      const card = c.hand.find((x) => x.uid === uid);
      if (card) {
        const nextDelta = (card.tweakDelta || 0) + Number(deltaStr);
        if (Math.abs(nextDelta) <= 1) {
          card.tweakDelta = nextDelta;
          sfx.clickCard();
          renderCombat();
        }
      }
    });
  });

  els.root.querySelectorAll('[data-op]').forEach((btn) => {
    btn.addEventListener('click', () => addOperatorToFormula(btn.dataset.op));
  });

  els.root.querySelectorAll('[data-paren]').forEach((btn) => {
    btn.addEventListener('click', () => addParenToFormula(btn.dataset.paren));
  });

  els.root.querySelectorAll('[data-token-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.tokenIdx);
      state.tokens = state.tokens.slice(0, idx);
      renderCombat();
    });
  });

  document.getElementById('btn-undo').addEventListener('click', () => {
    state.tokens.pop();
    renderCombat();
  });

  document.getElementById('btn-clear').addEventListener('click', () => {
    state.tokens = [];
    renderCombat();
  });

  document.getElementById('btn-cast').addEventListener('click', handleCast);
  document.getElementById('btn-end-turn').addEventListener('click', handleEndTurn);
}

function addCardToFormula(uid) {
  if(state.enemyAnimating)return;
  const c = state.combat;
  if (!c) return;
  const card = c.hand.find((x) => x.uid === uid);
  if (!card) return;
  if (state.tokens.some((t) => t.type === 'num' && t.cardId === uid)) return;

  const val = card.value + (card.tweakDelta || 0);
  const last = state.tokens[state.tokens.length - 1];
  // Auto-insert '+' if user clicks two numbers consecutively? No, keep explicit or warn:
  if (last && (last.type === 'num' || (last.type === 'paren' && last.value === ')') || last.type === 'postfix')) {
    showToast('숫자 사이에 연산자(+, -, × 등)를 먼저 넣으세요.', 'warn');
    sfx.error();
    return;
  }

  state.tokens.push({ type: 'num', value: val, cardId: uid });
  sfx.clickCard();
  renderCombat();
}

function addOperatorToFormula(op) {
  if(state.enemyAnimating)return;
  if (op === 'sqrt') {
    const last = state.tokens[state.tokens.length - 1];
    if (last && (last.type === 'num' || (last.type === 'paren' && last.value === ')') || last.type === 'postfix')) {
      showToast('√( 앞에는 연산자나 여는 괄호가 와야 합니다.', 'warn');
      sfx.error();
      return;
    }
    state.tokens.push({ type: 'func', op: 'sqrt' });
  } else if (op === '!') {
    state.tokens.push({ type: 'postfix', op: '!' });
  } else {
    state.tokens.push({ type: 'op', op });
  }
  sfx.clickOp();
  renderCombat();
}

function addParenToFormula(p) {
  if(state.enemyAnimating)return;
  state.tokens.push({ type: 'paren', value: p });
  sfx.clickOp();
  renderCombat();
}

function handleCast() {
  const c = state.combat;
  if (!c || c.finished || state.enemyAnimating) return;
  const res = castFormula(c, state.run, state.tokens, state.mode, c.targetIndex, state.rng);
  if (!res.ok) {
    showToast(res.message, 'warn');
    sfx.error();
    return;
  }

  state.tokens = [];
  if (res.isQED) {
    sfx.qed();
    showToast('Q.E.D. 정확 처치 달성!', 'qed');
  } else if (state.mode === 'guard' || res.isZero) {
    sfx.shield();
  } else {
    sfx.attack();
  }

  if (res.events && res.events.length > 1) {
    showToast(res.events[1], 'good');
  }

  if(res.playerDead){saveRunRecords(false);state.screen='gameover';render();}
  else if (c.finished && c.victory) {
    // Let the final blow and death animation play before the reward screen.
    render();
    state.enemyAnimating = true;
    setTimeout(() => {
      state.enemyAnimating = false;
      if (state.screen === 'combat' && state.combat === c) onCombatVictory();
    }, 900);
  } else {
    render();
  }
}

async function handleEndTurn(){
 const c=state.combat;if(!c||c.finished||state.enemyAnimating)return;
 state.enemyAnimating=true;state.tokens=[];
 const wait=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
 const screen=els.root.querySelector('.combat-screen');screen?.classList.add('enemy-acting');
 const overlay=document.createElement('div');overlay.className='enemy-turn-overlay';overlay.innerHTML='<div class="enemy-turn-banner"><span class="enemy-turn-slash">'+icon('sword')+'</span><strong>적의 턴</strong></div>';document.body.appendChild(overlay);
 await wait(520);
 if(state.screen!=='combat'||state.combat!==c){overlay.remove();state.enemyAnimating=false;return;}
 // Attackers lunge one after another.
 const attackers=[...els.root.querySelectorAll('.enemy-card:not(.dead)')].filter(el=>c.enemies[Number(el.dataset.enemyIdx)]?.intent?.dmg>0);
 for(const el of attackers){replayClass(el,'is-attacking');await wait(260);}
 if(attackers.length)await wait(240);
 const before=state.run.hp,res=endPlayerTurn(c,state.run,state.rng);
 render();
 overlay.classList.add('summary');
 overlay.innerHTML='<div class="enemy-turn-banner"><strong>적 행동 완료</strong><div class="enemy-turn-hp">HP '+before+' → '+state.run.hp+'</div><div class="enemy-turn-events">'+res.events.map(ev=>'<div>'+ev+'</div>').join('')+'</div></div>';
 await wait(1300);
 overlay.remove();state.enemyAnimating=false;
 if(state.screen!=='combat'||state.combat!==c)return;
 if(res.playerDead){saveRunRecords(false);state.screen='gameover';}render();
}

function onCombatVictory() {
  const r = state.run;
  const c = state.combat;
  r.combatsWon += 1;

  const isBoss = c.nodeType === 'boss';
  const isElite = c.nodeType === 'elite';
  const goldReward = isBoss ? 80 : isElite ? 45 : 22 + Math.floor(state.rng() * 12);
  r.gold += goldReward;

  // Check final floor boss victory!
  if (isBoss && r.floor >= TOTAL_FLOORS) {
    saveRunRecords(true);
    state.screen = 'victory';
    render();
    return;
  }

  const relic = (isElite||isBoss||r.combatsWon===1||state.rng()<.25)?pickUnownedRelic(r.relics,state.rng):null;
  const cardChoices = generateCardRewards(state.rng, 3,r.combatsWon===1);
  const pool=(isBoss||isElite)?Object.keys(STRATEGIES).filter(id=>!r.strategies.includes(id)):[];
  const offered=[];while(pool.length&&offered.length<3)offered.push(pool.splice(Math.floor(state.rng()*pool.length),1)[0]);

  // Boss also offers an operator rune upgrade
  let opReward = null;
  if (isBoss) {
    const candidates = ['*', '/', '%', '^', 'sqrt', '!'];
    const unowned = candidates.filter((op) => !(op in r.operators));
    const chosen = unowned.length > 0 ? unowned[Math.floor(state.rng() * unowned.length)] : '*';
    opReward = chosen;
    r.operators[chosen] = chosen==='!'?1:(r.operators[chosen] || 0) + 1;
  }

  state.rewardData = {
    goldReward,
    relic, relicPicked:false,
    opReward,
    cardChoices, strategyChoices:offered, strategyPicked:false,
    cardPicked: false, cardRemoved:false,
    isBoss
  };
  state.screen = 'reward';
  render();
}

// ==================== REWARD SCREEN ====================
function renderReward() {
  const rw = state.rewardData;
  els.root.innerHTML = `
    <section class="panel-center">
      <div class="section-banner">
        <div>
          <h2>${icon('trophy','title-ico')} 증명 완료 — 전투 보상</h2>
          <p>골드 +${rw.goldReward}를 획득했습니다. 카드 1장 획득 / 카드 1장 무료 제거 / 10골드 획득 중 하나를 선택하세요.</p>
        </div>
        <button id="btn-reward-continue" class="btn-primary">
          ${rw.isBoss ? `${state.run.floor + 1}층으로 이동 →` : '던전 지도로 돌아가기 →'}
        </button>
      </div>

      ${
        rw.relic
          ? `<div class="resonance-item">
               <span class="relic-feature">${relicArt(rw.relic.id)}</span><span class="resonance-badge badge-qed">유물 보상</span>
               <div class="resonance-text"><strong>${rw.relic.name}</strong> — ${rw.relic.desc}</div><button id="btn-claim-relic" class="btn-secondary" ${rw.relicPicked?'disabled':''}>${rw.relicPicked?'수령 완료':'유물 획득 ('+state.run.relics.length+'/'+LIMITS.relics+')'}</button>
             </div>`
          : ''
      }

      ${
        rw.opReward
          ? `<div class="resonance-item">
               <span class="resonance-badge badge-prime">연산 룬 각인</span>
               <div class="resonance-text"><strong>${OPERATOR_INFO[rw.opReward].name} (${OPERATOR_INFO[rw.opReward].symbol})</strong> 사용 횟수 +1!</div>
             </div>`
          : ''
      }

      <div class="choices-grid">
        ${rw.cardChoices
          .map(
            (card, i) => `
          <button class="choice-card has-mini" data-reward-card="${i}" ${rw.cardPicked ? 'disabled' : ''}>
            ${miniCard(card)}
            <div class="choice-title">
              <span>숫자 [ ${card.value} ]${highCardCost(card.value)?' · AP+1':''}</span>
              <span class="badge-mini">${card.tag}</span>
            </div>
            <div class="choice-desc">${cardDescription(card)}</div>
          </button>
        `
          )
          .join('')}
      </div>

      <div class="resonance-item"><div class="resonance-text"><strong>덱 정리 (${state.run.deck.length}장)</strong> — ${rw.cardRemoved?'이번 전투의 카드 제거 완료':rw.cardPicked?'카드 보상 선택 완료':state.run.deck.length<=MIN_DECK?'최소 5장 유지':'새 카드 대신 기존 카드 1장을 영구 제거 (무료)'}</div><button id="btn-reward-remove" class="btn-secondary" ${rw.cardPicked||rw.cardRemoved||state.run.deck.length<=MIN_DECK?'disabled':''}>${rw.cardRemoved?'제거 완료':'카드 제거'}</button></div>
      ${rw.strategyChoices.length?`<h3>전략 패시브 · 1개 선택 (선택 생략 가능)</h3><div class="choices-grid">${rw.strategyChoices.map(id=>`<button class="choice-card" data-strategy="${id}" ${rw.strategyPicked?'disabled':''}><div class="choice-title">${STRATEGIES[id].name}</div><div class="choice-desc">${STRATEGIES[id].text}</div></button>`).join('')}</div>`:''}
      ${rw.strategyPicked?'<div class="result-sub">전략 패시브 획득 완료 · 지도에서 덱 메뉴로 장착 변경</div>':''}
      ${
        !rw.cardPicked
          ? `<button id="btn-skip-card" class="btn-secondary" style="align-self:flex-start">카드 선택 건너뛰기 (+10 골드)</button>`
          : `<div class="resonance-text" style="color:var(--emerald)">${icon('check')} 카드 보상 선택 완료. 계속 버튼을 눌러 진행하세요.</div>`
      }
    </section>
  `;

  els.root.querySelectorAll('[data-reward-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rewardCard);
      const card = rw.cardChoices[idx];
      if (!card || rw.cardPicked) return;
      acquire('deck',{...card,uid:'rew-'+Date.now()+'-'+idx},()=>{rw.cardPicked=true;sfx.clickCard();showToast('카드 획득','good');updateHud();renderReward();});
    });
  });

  document.getElementById('btn-reward-remove').onclick=()=>{
    if(rw.cardPicked||rw.cardRemoved||state.run.deck.length<=MIN_DECK)return;
    openModal(`<div class="modal-header"><h3>덱에서 영구 제거할 카드 선택</h3><button class="hud-btn" data-close-modal>취소</button></div><p>새 카드와 건너뛰기 골드 대신 카드 1장을 무료 제거합니다. 최소 5장 유지.</p><div class="deck-grid">${state.run.deck.map((card,index)=>`<button class="choice-card" data-free-remove="${index}"><div class="deck-mini-val">${card.value}</div><div class="choice-desc">${card.tag} · ${cardDescription(card)}</div></button>`).join('')}</div>`);
    els.modalCard.querySelectorAll('[data-free-remove]').forEach(btn=>btn.onclick=()=>{const removed=removeRewardCard(state.run.deck,rw,Number(btn.dataset.freeRemove));if(!removed)return;closeModal();showToast(removed.value+' · '+removed.tag+' 제거','good');updateHud();renderReward();});
  };
  document.getElementById('btn-claim-relic')?.addEventListener('click',()=>{if(!rw.relicPicked)acquire('relics',rw.relic.id,()=>{rw.relicPicked=true;updateHud();renderReward();});});
  els.root.querySelectorAll('[data-strategy]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.strategy;if(rw.strategyPicked||!rw.strategyChoices.includes(id))return;acquire('strategies',id,()=>{rw.strategyPicked=true;updateHud();renderReward();});}));
  const skipBtn = document.getElementById('btn-skip-card');
  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      if(rw.cardPicked)return;
      state.run.gold += 10;
      rw.cardPicked = true;
      showToast('보상 카드를 건너뛰고 +10 골드를 얻었습니다.', 'info');
      renderReward();
    });
  }

  document.getElementById('btn-reward-continue').addEventListener('click', () => {
    if(rw.relic&&!rw.relicPicked&&canAdd(state.run.relics,'relics')){addOrReplace(state.run.relics,'relics',rw.relic.id);rw.relicPicked=true;}
    if (rw.isBoss) {
      state.run.floor += 1;
      state.run.hp = Math.min(state.run.maxHp, state.run.hp + 15);
      state.run.map = generateFloorMap(state.run.floor, state.rng);
      showToast(`${state.run.floor}층에 진입했습니다! 체력 +15 회복.`, 'good');
    }
    state.screen = 'map';
    render();
  });
}

// ==================== SHOP SCREEN ====================
function renderShop() {
  const r = state.run;
  const s = state.shopData;

  if (state.shopRemoveMode) {
    els.root.innerHTML = `
      <section class="panel-center">
        <div class="section-banner">
          <div>
            <h2>덱에서 제거할 카드 선택</h2>
            <p>불필요한 숫자나 저주 카드를 제거해 덱을 압축하세요. (${s.removePrice} 골드)</p>
          </div>
          <button id="btn-cancel-remove" class="btn-secondary">취소</button>
        </div>
        <div class="deck-grid">
          ${r.deck
            .map(
              (c, i) => `
            <button class="choice-card" data-remove-idx="${i}">
              ${miniCard(c)}
              <div class="choice-desc">${c.tag}</div>
            </button>
          `
            )
            .join('')}
        </div>
      </section>
    `;
    document.getElementById('btn-cancel-remove').addEventListener('click', () => {
      state.shopRemoveMode = false;
      renderShop();
    });
    els.root.querySelectorAll('[data-remove-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (r.deck.length <= 5) {
          showToast('덱은 최소 5장 이상이어야 합니다!', 'warn');
          return;
        }
        const idx = Number(btn.dataset.removeIdx);
        const removed = r.deck.splice(idx, 1)[0];
        r.gold -= s.removePrice;
        s.removeUsed = true;
        state.shopRemoveMode = false;
        showToast(`[${removed.value}] 카드를 덱에서 제거했습니다.`, 'good');
        renderShop();
      });
    });
    return;
  }

  els.root.innerHTML = `
    <section class="panel-center">
      <div class="section-banner">
        <div>
          <h2>${icon('bag','title-ico')} 데카르트의 좌표 상점</h2>
          <p>보유 골드: <strong>${r.gold} ${icon('coin')}</strong> — 수식 엔진을 강화하세요.</p>
        </div>
        <button id="btn-leave-shop" class="btn-primary">지도로 나가기 →</button>
      </div>

      <div class="choices-grid">
        ${s.cards
          .map(
            (slot, idx) => `
          <button class="choice-card has-mini" data-buy-card="${idx}" ${slot.sold || r.gold < slot.price ? 'disabled' : ''}>
            ${miniCard(slot.item)}
            <div class="choice-title">
              <span>숫자 [ ${slot.item.value} ] (${slot.item.tag})${highCardCost(slot.item.value)?' · AP+1':''}</span>
              <span class="price-tag">${slot.sold ? '판매됨' : `${slot.price} ${icon('coin')}`}</span>
            </div>
            <div class="choice-desc">${cardDescription(slot.item)}</div>
          </button>
        `
          )
          .join('')}
      </div>

      <div class="choices-grid">
        ${
          s.relicSlot
            ? `<button class="choice-card" id="btn-buy-relic" ${s.relicSlot.sold || r.gold < s.relicSlot.price ? 'disabled' : ''}>
                 <div class="choice-title">
                   <span class="relic-inline">${relicArt(s.relicSlot.item.id)} ${s.relicSlot.item.name}</span>
                   <span class="price-tag">${s.relicSlot.sold ? '판매됨' : `${s.relicSlot.price} ${icon('coin')}`}</span>
                 </div>
                 <div class="choice-desc">${s.relicSlot.item.desc}</div>
               </button>`
            : ''
        }

        <button class="choice-card" id="btn-buy-op" ${s.opSlot.sold || r.gold < s.opSlot.price ? 'disabled' : ''}>
          <div class="choice-title">
            <span>${s.opSlot.info.symbol} ${s.opSlot.info.name} ${s.opSlot.isUnlock ? '해금' : '+1 충전'}</span>
            <span class="price-tag">${s.opSlot.sold ? '판매됨' : `${s.opSlot.price} ${icon('coin')}`}</span>
          </div>
          <div class="choice-desc">${s.opSlot.info.desc}</div>
        </button>

        <button class="choice-card" id="btn-buy-heal" ${s.healUsed || r.gold < s.healPrice || r.hp >= r.maxHp ? 'disabled' : ''}>
          <div class="choice-title">
            <span>${icon('heart')} 공리 정제수 (HP +20)</span>
            <span class="price-tag">${s.healUsed ? '사용됨' : `${s.healPrice} ${icon('coin')}`}</span>
          </div>
          <div class="choice-desc">체력을 20 회복합니다.</div>
        </button>

        <button class="choice-card" id="btn-buy-remove" ${s.removeUsed || r.gold < s.removePrice || r.deck.length <= 5 ? 'disabled' : ''}>
          <div class="choice-title">
            <span>${icon('scissors')} 카드 제거</span>
            <span class="price-tag">${s.removeUsed ? '사용됨' : `${s.removePrice} ${icon('coin')}`}</span>
          </div>
          <div class="choice-desc">덱에서 원치 않는 숫자 카드 1장을 제거합니다.</div>
        </button>
      </div>
    </section>
  `;

  els.root.querySelectorAll('[data-buy-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = s.cards[Number(btn.dataset.buyCard)];
      if (!slot || slot.sold || r.gold < slot.price) return;
      acquire('deck',{...slot.item,uid:'shop-'+Date.now()+'-'+btn.dataset.buyCard},()=>{r.gold-=slot.price;slot.sold=true;sfx.clickCard();updateHud();renderShop();});
    });
  });

  const relicBtn = document.getElementById('btn-buy-relic');
  if (relicBtn) {
    relicBtn.addEventListener('click', () => {
      if (s.relicSlot.sold || r.gold < s.relicSlot.price) return;
      acquire('relics',s.relicSlot.item.id,()=>{r.gold-=s.relicSlot.price;s.relicSlot.sold=true;sfx.qed();updateHud();renderShop();});
    });
  }

  document.getElementById('btn-buy-op').addEventListener('click', () => {
    if (s.opSlot.sold || r.gold < s.opSlot.price) return;
    r.gold -= s.opSlot.price;
    s.opSlot.sold = true;
    const op = s.opSlot.op;
    r.operators[op] = op==='!'?1:(r.operators[op] || 0) + 1;
    sfx.clickOp();
    renderShop();
  });

  document.getElementById('btn-buy-heal').addEventListener('click', () => {
    if (s.healUsed || r.gold < s.healPrice) return;
    r.gold -= s.healPrice;
    s.healUsed = true;
    r.hp = Math.min(r.maxHp, r.hp + 20);
    sfx.shield();
    renderShop();
  });

  document.getElementById('btn-buy-remove').addEventListener('click', () => {
    if (s.removeUsed || r.gold < s.removePrice) return;
    state.shopRemoveMode = true;
    renderShop();
  });

  document.getElementById('btn-leave-shop').addEventListener('click', () => {
    state.screen = 'map';
    render();
  });
}

// ==================== REST ALTAR SCREEN ====================
function renderRest() {
  const r = state.run;
  if(typeof state.restUpgradeMode==='string'){
    const action=state.restUpgradeMode;
    const label={enchant:'인챈트',enhance:'효과 강화',cleanse:'저주 제거'}[action];
    const needsEffect=action==='enchant';
    const selected=state.restEnchantSelected;
    els.root.innerHTML=`<section class="panel-center"><h2>${label} · 보유 골드 ${r.gold}</h2>
    ${needsEffect?`<p>이번 제단에서 제공하는 효과 3개 중 1개를 선택하세요. 뒤로 가도 후보는 바뀌지 않습니다.</p><div class="choices-grid">${state.restEnchantOffers.map(id=>`<button class="choice-card" data-enchant-offer="${id}" aria-pressed="${id===selected}" style="${id===selected?'border-color:var(--cyan);box-shadow:0 0 0 1px var(--cyan)':''}"><div class="choice-title">${id===selected?icon('check')+' ':''}${CARD_EFFECTS[id].name}</div><div class="choice-desc">${cardDescription({effect:id})}</div></button>`).join('')}</div><p>${selected?'효과를 부여할 카드를 선택하세요.':'먼저 인챈트 효과를 선택하세요.'}</p>`:''}
    <div class="deck-grid">${r.deck.map((c,i)=>{const cost=enchantCost(c,action);return `<button class="choice-card" data-enchant="${i}" ${cost===null||r.gold<cost||needsEffect&&!selected||state.restEnchantUsed?'disabled':''}><div class="deck-mini-val">${c.value}</div><div class="choice-desc">${c.tag} · ${cardDescription(c)} · ${cost===null?'불가':cost+' 골드'}</div></button>`}).join('')}</div><button id="back-rest" class="btn-secondary">뒤로</button></section>`;
    document.getElementById('back-rest').onclick=()=>{state.restUpgradeMode=false;renderRest();};
    els.root.querySelectorAll('[data-enchant-offer]').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.enchantOffer;if(!state.restEnchantOffers.includes(id)||state.restEnchantUsed)return;state.restEnchantSelected=id;renderRest();});
    els.root.querySelectorAll('[data-enchant]').forEach(btn=>btn.onclick=()=>{if(state.restEnchantUsed||needsEffect&&!state.restEnchantOffers.includes(state.restEnchantSelected))return;const card=r.deck[Number(btn.dataset.enchant)];if(!card)return;const cost=enchantCost(card,action);if(cost===null||r.gold<cost||!applyEnchant(card,action,needsEffect?state.restEnchantSelected:undefined))return;r.gold-=cost;state.restUpgradeMode=false;state.restEnchantUsed=true;showToast(label+' 완료 · '+cost+' 골드','good');updateHud();renderRest();});return;
  }
  if (state.restUpgradeMode) {
    els.root.innerHTML = `
      <section class="panel-center">
        <div class="section-banner">
          <div>
            <h2>연마할 숫자 카드 선택</h2>
            <p>선택한 카드에 <strong>유연 ±1</strong> 속성을 부여하고 숫자를 +1 강화합니다.</p>
          </div>
          <button id="btn-cancel-upgrade" class="btn-secondary">뒤로</button>
        </div>
        <div class="deck-grid">
          ${r.deck
            .map(
              (c, i) => `
            <button class="choice-card" data-upg-idx="${i}">
              ${miniCard(c, c.value + ' → ' + (c.value + 1))}
              <div class="choice-desc">${c.tag} · 유연 ±1 부여${highCardCost(c.value+1)?' · 강화 후 AP+1':''}</div>
            </button>
          `
            )
            .join('')}
        </div>
      </section>
    `;
    document.getElementById('btn-cancel-upgrade').addEventListener('click', () => {
      state.restUpgradeMode = false;
      renderRest();
    });
    els.root.querySelectorAll('[data-upg-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = r.deck[Number(btn.dataset.upgIdx)];
        if (card) {
          card.value += 1;
          state.restUpgradeMode=false;
          card.flex = true;
          if(!card.effect&&!card.curse){card.tag = '유연 ±1';card.kind = 'flex';}
          sfx.qed();
          showToast(`숫자 카드가 [${card.value} · 유연 ±1]로 연마되었습니다!`, 'good');
          state.screen = 'map';
          render();
        }
      });
    });
    return;
  }

  const healAmt = Math.round(r.maxHp * 0.35);
  els.root.innerHTML = `
    <section class="panel-center">
      <div class="section-banner">
        <div>
          <h2>${icon('flame','title-ico')} 증명의 제단</h2>
          <p>유료 인챈트·효과 강화·해주 중 1회와 회복·숫자 연마·룬 강화 중 1회를 함께 선택할 수 있습니다.</p>
        </div>
      </div>

      <div class="choices-grid">
        <button class="choice-card" id="btn-rest-heal">
          <div class="choice-title"><span>${icon('heart')} 정리 회복</span><span class="price-tag">+${healAmt} HP</span></div>
          <div class="choice-desc">최대 체력의 35%만큼 체력을 회복합니다.</div>
        </button>

        <button class="choice-card" id="btn-rest-upgrade">
          <div class="choice-title"><span>${icon('sparkle')} 숫자 연마</span><span class="price-tag">카드 강화</span></div>
          <div class="choice-desc">덱의 숫자 카드 1장을 선택해 값 +1 및 유연(±1) 특성을 부여합니다.</div>
        </button>

        <button class="choice-card" id="btn-rest-enchant" ${state.restEnchantUsed?'disabled':''}><div class="choice-title">인챈트</div><div class="choice-desc">무작위 효과 3종 중 1종 선택 후 카드에 부여 (15 + 숫자 절댓값 × 4 골드)</div></button>
        <button class="choice-card" id="btn-rest-enhance" ${state.restEnchantUsed?'disabled':''}><div class="choice-title">효과 강화</div><div class="choice-desc">기존 효과 1회 강화 (20 + 숫자 절댓값 × 3 골드)</div></button>
        <button class="choice-card" id="btn-rest-cleanse" ${state.restEnchantUsed?'disabled':''}><div class="choice-title">저주 제거</div><div class="choice-desc">해주 가능한 저주만 제거, 좋은 효과 유지 (25 + 숫자 절댓값 × 3 골드)</div></button>
        <button class="choice-card" id="btn-rest-op">
          <div class="choice-title"><span>× 곱셈 룬 연성</span><span class="price-tag">× 충전 +1</span></div>
          <div class="choice-desc">매 턴 사용할 수 있는 곱셈(×) 룬의 횟수를 영구히 +1 늘립니다.</div>
        </button>
      </div>
    </section>
  `;

  document.getElementById('btn-rest-heal').addEventListener('click', () => {
    r.hp = Math.min(r.maxHp, r.hp + healAmt);
    sfx.shield();
    showToast(`체력이 +${healAmt} 회복되었습니다.`, 'good');
    state.screen = 'map';
    render();
  });

  document.getElementById('btn-rest-upgrade').addEventListener('click', () => {
    state.restUpgradeMode = true;
    renderRest();
  });

  for(const action of ['enchant','enhance','cleanse'])document.getElementById('btn-rest-'+action).onclick=()=>{state.restUpgradeMode=action;renderRest();};
  document.getElementById('btn-rest-op').addEventListener('click', () => {
    r.operators['*'] = (r.operators['*'] || 0) + 1;
    sfx.clickOp();
    showToast('곱셈(×) 룬 충전량이 영구적으로 +1 증가했습니다!', 'good');
    state.screen = 'map';
    render();
  });
}

// ==================== MYSTERY EVENTS ====================
function initMysteryEvent() {
  const tpl = MYSTERY_EVENTS[Math.floor(state.rng() * MYSTERY_EVENTS.length)];
  const ev = { ...tpl, resolved: false, outcomeText: '' };

  if (tpl.id === 'monty_hall') {
    ev.prizeDoor = Math.floor(state.rng() * 3);
    ev.phase = 'pick'; // pick -> reveal -> done
    ev.pickedDoor = null;
    ev.revealedDoor = null;
  } else if (tpl.id === 'goldbach_oracle') {
    const targets = [14, 16, 18, 20, 22, 24, 28, 30];
    ev.targetEven = targets[Math.floor(state.rng() * targets.length)];
    ev.selectedNums = [];
    // Generate candidate pool guaranteeing at least one valid prime pair summing to targetEven
    let p1 = 3;
    while (!isPrime(p1) || !isPrime(ev.targetEven - p1)) p1 += 2;
    const p2 = ev.targetEven - p1;
    const pool = new Set([p1, p2, 4, 6, 9, 15, 2, 5, 7, 11, 13, 17, 19]);
    ev.candidates = [...pool].filter((n) => n < ev.targetEven).slice(0, 8).sort((a, b) => a - b);
  }
  state.eventData = ev;
}

function renderEvent() {
  const ev = state.eventData;
  const r = state.run;

  if (ev.id === 'monty_hall') {
    els.root.innerHTML = `
      <section class="panel-center">
        <div class="section-banner">
          <div>
            <h2>${eventArt(ev.id)} ${ev.title}</h2>
            <p>${ev.desc}</p>
          </div>
        </div>

        <div class="doors-row">
          ${[0, 1, 2]
            .map((d) => {
              const isPicked = ev.pickedDoor === d;
              const isGoat = ev.revealedDoor === d || (ev.phase === 'done' && d !== ev.prizeDoor);
              const isWin = ev.phase === 'done' && d === ev.prizeDoor;
              return `
                <button class="door-card ${isPicked ? 'picked' : ''} ${isGoat ? 'goat' : ''} ${isWin ? 'win' : ''}"
                  data-door="${d}" ${ev.phase !== 'pick' ? 'disabled' : ''}>
                  <span class="event-result-ico">${icon(isGoat ? 'horn' : isWin ? 'trophy' : 'door')}</span>
                  <span>문 ${d + 1}</span>
                  <span class="choice-desc">${isPicked ? '선택됨' : ev.revealedDoor === d ? '염소 공개!' : ''}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          ev.phase === 'reveal'
            ? `<div class="title-actions">
                 <button id="btn-mh-stay" class="btn-secondary">문 ${ev.pickedDoor + 1} 유지하기 (확률 1/3)</button>
                 <button id="btn-mh-switch" class="btn-primary">다른 닫힌 문으로 바꾸기 (확률 2/3)</button>
               </div>`
            : ''
        }

        ${
          ev.phase === 'done'
            ? `<div class="resonance-item"><div class="resonance-text">${ev.outcomeText}</div></div>
               <button id="btn-event-leave" class="btn-primary" style="align-self:flex-start">지도로 돌아가기 →</button>`
            : ''
        }
      </section>
    `;

    els.root.querySelectorAll('[data-door]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = Number(btn.dataset.door);
        ev.pickedDoor = d;
        const goats = [0, 1, 2].filter((x) => x !== d && x !== ev.prizeDoor);
        ev.revealedDoor = goats[Math.floor(state.rng() * goats.length)];
        ev.phase = 'reveal';
        sfx.clickCard();
        renderEvent();
      });
    });

    const resolveMH = (switched) => {
      if (switched) {
        ev.pickedDoor = [0, 1, 2].find((x) => x !== ev.pickedDoor && x !== ev.revealedDoor);
      }
      ev.phase = 'done';
      if (ev.pickedDoor === ev.prizeDoor) {
        const relic = pickUnownedRelic(r.relics, state.rng);
        if (relic) {
          acquire('relics',relic.id,()=>{updateHud();showToast('유물 획득: '+relic.name,'good');});
          ev.outcomeText = `확률의 승리! 유물 [${relic.name}]을 보상으로 제안받았습니다!`;
        } else {
          r.gold += 55;
          ev.outcomeText = '확률의 승리! +55 골드를 획득했습니다!';
        }
        sfx.qed();
      } else {
        r.gold += 10;
        ev.outcomeText = '염소가 나왔습니다... 그래도 위로금 +10 골드를 챙겼습니다.';
        sfx.error();
      }
      renderEvent();
    };

    document.getElementById('btn-mh-stay')?.addEventListener('click', () => resolveMH(false));
    document.getElementById('btn-mh-switch')?.addEventListener('click', () => resolveMH(true));
    document.getElementById('btn-event-leave')?.addEventListener('click', () => {
      state.screen = 'map';
      render();
    });
    return;
  }

  if (ev.id === 'goldbach_oracle') {
    els.root.innerHTML = `
      <section class="panel-center">
        <div class="section-banner">
          <div>
            <h2>${eventArt(ev.id)} ${ev.title}</h2>
            <p>${ev.desc}</p>
          </div>
        </div>
        <div class="resonance-item">
          <span class="resonance-badge badge-qed">목표 짝수: ${ev.targetEven}</span>
          <div class="resonance-text">아래 수 중 <strong>두 개의 소수(Prime)</strong>를 골라 합이 <strong>${ev.targetEven}</strong>이 되게 하세요.</div>
        </div>

        <div class="choices-grid" style="grid-template-columns:repeat(auto-fit,minmax(90px,1fr))">
          ${ev.candidates
            .map((num) => {
              const picked = ev.selectedNums.includes(num);
              return `
                <button class="choice-card ${picked ? 'selected' : ''}" data-gb-num="${num}" ${ev.resolved ? 'disabled' : ''}>
                  <div class="deck-mini-val" style="color:${picked ? 'var(--cyan)' : 'inherit'}">${num}</div>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          ev.resolved
            ? `<div class="resonance-item"><div class="resonance-text">${ev.outcomeText}</div></div>
               <button id="btn-event-leave" class="btn-primary" style="align-self:flex-start">지도로 돌아가기 →</button>`
            : `<button id="btn-gb-submit" class="btn-primary" ${ev.selectedNums.length !== 2 ? 'disabled' : ''} style="align-self:flex-start">
                 신탁에 제출 (${ev.selectedNums.join(' + ') || '?'})
               </button>`
        }
      </section>
    `;

    els.root.querySelectorAll('[data-gb-num]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.gbNum);
        if (ev.selectedNums.includes(val)) {
          ev.selectedNums = ev.selectedNums.filter((x) => x !== val);
        } else if (ev.selectedNums.length < 2) {
          ev.selectedNums.push(val);
        }
        sfx.clickCard();
        renderEvent();
      });
    });

    document.getElementById('btn-gb-submit')?.addEventListener('click', () => {
      const [a, b] = ev.selectedNums;
      ev.resolved = true;
      if (isPrime(a) && isPrime(b) && a + b === ev.targetEven) {
        r.gold += 35;
        r.hp = Math.min(r.maxHp, r.hp + 12);
        ev.outcomeText = `증명 성공! ${a} + ${b} = ${ev.targetEven} (둘 다 소수). 골드 +35 및 체력 +12 회복!`;
        sfx.qed();
      } else {
        ev.outcomeText = `증명 실패 (${a} + ${b} = ${a + b}, 소수 조건 불충족). 보상을 얻지 못했습니다.`;
        sfx.error();
      }
      renderEvent();
    });

    document.getElementById('btn-event-leave')?.addEventListener('click', () => {
      state.screen = 'map';
      render();
    });
    return;
  }

  // Zeno or Kelly
  els.root.innerHTML = `
    <section class="panel-center">
      <div class="section-banner">
        <div>
          <h2>${eventArt(ev.id)} ${ev.title}</h2>
          <p>${ev.desc}</p>
        </div>
      </div>

      ${
        ev.resolved
          ? `<div class="resonance-item"><div class="resonance-text">${ev.outcomeText}</div></div>
             <button id="btn-event-leave" class="btn-primary" style="align-self:flex-start">지도로 돌아가기 →</button>`
          : ev.id === 'zeno_paradox'
          ? `<div class="choices-grid">
               <button class="choice-card" id="btn-zeno-accept">
                 <div class="choice-title"><span>${icon('bow')} 체력 절반 바치기 (-${Math.floor(r.hp / 2)} HP)</span></div>
                 <div class="choice-desc">최대 체력 +5 및 랜덤 공리 유물 1개 획득!</div>
               </button>
               <button class="choice-card" id="btn-zeno-skip">
                 <div class="choice-title"><span>지나치기</span></div>
                 <div class="choice-desc">체력을 보존하고 +12 골드를 줍습니다.</div>
               </button>
             </div>`
          : `<div class="choices-grid">
               <button class="choice-card" id="btn-kelly-bet">
                 <div class="choice-title"><span>${icon('dice')} 골드 50% 베팅 (${Math.floor(r.gold * 0.5)} ${icon('coin')})</span></div>
                 <div class="choice-desc">60% 확률로 베팅액의 2배를 얻습니다!</div>
               </button>
               <button class="choice-card" id="btn-kelly-skip">
                 <div class="choice-title"><span>안전하게 떠나기</span></div>
                 <div class="choice-desc">체력을 +6 회복하고 떠납니다.</div>
               </button>
             </div>`
      }
    </section>
  `;

  document.getElementById('btn-zeno-accept')?.addEventListener('click', () => {
    const cost = Math.floor(r.hp / 2);
    r.hp = Math.max(1, r.hp - cost);
    r.maxHp += 5;
    const relic = pickUnownedRelic(r.relics, state.rng);
    if (relic) {
      acquire('relics',relic.id,()=>{updateHud();showToast('유물 획득: '+relic.name,'good');});
      ev.outcomeText = `체력 ${cost}을 바치고 최대 체력 +5, 유물 [${relic.name}]을 보상으로 제안받았습니다!`;
    } else {
      r.gold += 60;
      ev.outcomeText = `체력 ${cost}을 바치고 최대 체력 +5 및 +60 골드를 얻었습니다!`;
    }
    ev.resolved = true;
    sfx.qed();
    renderEvent();
  });

  document.getElementById('btn-zeno-skip')?.addEventListener('click', () => {
    r.gold += 12;
    ev.outcomeText = '안전하게 제단을 지나치며 +12 골드를 획득했습니다.';
    ev.resolved = true;
    renderEvent();
  });

  document.getElementById('btn-kelly-bet')?.addEventListener('click', () => {
    const bet = Math.floor(r.gold * 0.5);
    ev.resolved = true;
    if (state.rng() < 0.6) {
      r.gold += bet;
      ev.outcomeText = `승리! +${bet} 골드를 획득했습니다!`;
      sfx.qed();
    } else {
      r.gold -= bet;
      ev.outcomeText = `패배... ${bet} 골드를 잃었습니다.`;
      sfx.error();
    }
    renderEvent();
  });

  document.getElementById('btn-kelly-skip')?.addEventListener('click', () => {
    r.hp = Math.min(r.maxHp, r.hp + 6);
    ev.outcomeText = '도박장을 떠나며 휴식을 취해 체력 +6을 회복했습니다.';
    ev.resolved = true;
    renderEvent();
  });

  document.getElementById('btn-event-leave')?.addEventListener('click', () => {
    state.screen = 'map';
    render();
  });
}

// ==================== VICTORY / GAMEOVER ====================
function renderEnding(won) {
  const r = state.run;
  els.root.innerHTML = `
    <section class="panel-center" style="text-align:center; align-items:center">
      <div class="ending-emblem ${won ? 'won' : 'lost'}">${won ? icon('trophy') : icon('skull')}</div>
      <h2 style="margin:0;font-size:1.8rem">${won ? 'Q.E.D. — 무한의 첨탑 정복!' : '증명 실패 — 던전에서 쓰러졌습니다'}</h2>
      <p style="color:var(--text-muted);max-width:52ch">
        ${
          won
            ? '5층의 마지막 보스까지 물리치고 완벽한 정리를 증명했습니다!'
            : `${r.floor}층에서 체력이 다했습니다. 새로운 시드와 전략으로 다시 증명해 보세요.`
        }
      </p>
      <div class="records-strip" style="width:100%;max-width:520px">
        <div class="record-box"><div class="record-val">${r.floor}층</div><div class="record-lbl">도달 층</div></div>
        <div class="record-box"><div class="record-val">${r.totalQedKills}</div><div class="record-lbl">Q.E.D. 처치</div></div>
        <div class="record-box"><div class="record-val">${r.bestDamage}</div><div class="record-lbl">최고 수식 피해</div></div>
      </div>
      <div class="title-actions">
        <button id="btn-retry-title" class="btn-primary">타이틀로 돌아가기</button>
      </div>
    </section>
  `;
  document.getElementById('btn-retry-title').addEventListener('click', () => {
    state.screen = 'title';
    render();
  });
}

// ==================== MODALS (DECK & GUIDE) ====================

function selectEnemyTarget(idx){
 const c=state.combat;if(state.enemyAnimating||!c?.enemies[idx]||c.enemies[idx].hp<=0)return;
 c.targetIndex=idx;state.mode='attack';closeModal();renderCombat();
}
function statusRows(items){
 return items.length?items.map(s=>`<div class="inspect-row ${s.kind==='debuff'?'negative':'positive'}"><div><strong>${s.name}</strong><span class="inspect-value">${s.value}</span></div><p>${s.detail}</p></div>`).join(''):'<p class="inspect-muted">현재 적용 중인 효과 없음.</p>';
}
function openEnemyInfo(idx){
 const c=state.combat,e=c?.enemies[idx];if(!e||state.enemyAnimating)return;
 const info=describeEnemy(e,c),type=e.isBoss?(e.traitType==='power_boss'?'화력형 보스':'기믹형 보스'):e.isElite?'정예':'일반';
 const livePreview=state.tokens.length&&state.mode==='attack'?previewFormula(c,state.run,state.tokens,'attack',idx):null;
 const hit=livePreview?.canCast?livePreview.hits?.find(h=>h.index===idx):null;
 openModal(`<div class="enemy-inspector">
 <div class="modal-header"><h3>적 상세 정보</h3><button class="hud-btn" data-close-modal>닫기 (Esc)</button></div>
 <div class="inspect-hero"><div class="inspect-portrait">${enemyArt(e)}</div><div class="inspect-hero-info"><span class="inspect-muted">${type} · ${c.turn}턴${e.isBoss?' · '+e.phase+'페이즈':''}</span><h2>${e.name}</h2><div class="hp-bar-track"><div class="hp-bar-fill" style="width:${Math.max(0,100*e.hp/e.maxHp)}%"></div></div><div class="inspect-stats"><span>${icon('heart')} HP <b>${e.hp}/${e.maxHp}</b></span><span>${icon('shield')} 방어도 <b>${e.shield}</b></span><span>${icon('sword')} 공격력 <b>${e.baseAtk+e.rampBonus}</b></span></div>${info.phaseLimit?`<p class="inspect-muted">다음 페이즈 경계 HP ${info.phaseLimit}</p>`:''}</div></div>
 <section class="inspect-section"><h3>현재 버프 · 디버프</h3>${statusRows(info.active)}</section>
 <section class="inspect-section"><h3>받는 피해 보정</h3><div class="inspect-row"><div><strong>현재 공통 피해 감소</strong><span class="inspect-value">${Math.round((1-info.baseFactor)*100)}%</span></div><p>선제 방호 및 강화 장갑만 적용한 값. 조건별 저항과 방어도는 별도입니다.</p></div>${info.vulnerability>1?'<div class="inspect-row negative"><strong>취약: 공격 위력 +50%</strong></div>':''}${info.res.map(x=>`<div class="inspect-row"><div><strong>${x.condition}</strong><span class="inspect-value">${x.multiplier===1?'100% (정상)':Math.round(x.multiplier*100)+'% ('+(x.multiplier<1?'감소 '+Math.round((1-x.multiplier)*100):'증가 '+Math.round((x.multiplier-1)*100))+'%)'}</span></div><p>공통 보정과 곱연산. 조건별 효과는 서로 다른 공격의 예시입니다.</p></div>`).join('')}${hit?`<div class="inspect-row"><strong>현재 입력한 수식의 예상 결과</strong><p>최종 위력 ${hit.damage} · 방어 흡수 ${hit.blocked||0} · HP 피해 ${hit.hpLoss}${hit.reflect?' · 반사 '+hit.reflect:''}${hit.apDrain?' · AP 강탈 최대 '+hit.apDrain:''}</p><p>${hit.badges.join(' · ')||'추가 보정 없음'}</p></div>`:''}</section>
 <section class="inspect-section"><h3>이번 턴 예정 행동</h3>${e.hp<=0?'<p>처치됨</p>':info.actions.map(s=>`<p class="inspect-action">${s}</p>`).join('')||'<p>별도 행동 없음.</p>'}<p class="inspect-muted">아군 지원이나 새로운 수식에 의해 예정 행동은 바뀔 수 있습니다.</p></section>
 <section class="inspect-section"><h3>고유 패시브 · 기믹</h3>${info.passives.map(x=>`<div class="inspect-row"><strong>${x.name}</strong><p>${x.detail}</p></div>`).join('')}</section>
 <section class="inspect-section inspect-tips"><h3>공략 힌트</h3>${info.advice.map(s=>`<p>· ${s}</p>`).join('')||'<p>예정 행동을 확인하고 필요한 방어도를 확보하세요.</p>'}</section>
 <section class="inspect-section"><h3>방어도 변화 기록 (최근 16건)</h3>${info.shieldHistory.length?info.shieldHistory.map(x=>`<div class="inspect-history"><span>${x.turn}턴 · ${x.reason}</span><b class="${x.delta>0?'gain':'loss'}">${x.delta>0?'+':''}${x.delta} → ${x.after}</b></div>`).join(''):'<p class="inspect-muted">이번 전투에서 방어도 변화 없음.</p>'}</section>
 <div class="inspect-footer">${c.enemies.map((a,i)=>`<button class="inspect-btn ${i===idx?'selected':''}" data-inspect-next="${i}">${i+1}. ${a.name}</button>`).join('')}${e.hp>0?`<button class="btn-primary" id="inspect-select-target">공격 대상으로 지정</button>`:''}</div>
 </div>`);
 els.modalCard.scrollTop=0;
 els.modalCard.querySelectorAll('[data-inspect-next]').forEach(b=>b.onclick=()=>openEnemyInfo(Number(b.dataset.inspectNext)));
 els.modalCard.querySelector('#inspect-select-target')?.addEventListener('click',()=>selectEnemyTarget(idx));
}
function openPlayerInfo(){
 const c=state.combat,r=state.run;if(!c||state.enemyAnimating)return;
 openModal(`<div class="enemy-inspector"><div class="modal-header"><h3>플레이어 상세 상태</h3><button class="hud-btn" data-close-modal>닫기 (Esc)</button></div><div class="inspect-stats"><span>${icon('heart')} HP <b>${r.hp}/${r.maxHp}</b></span><span>${icon('shield')} 방어도 <b>${c.playerShield}</b></span><span>${icon('bolt')} AP <b>${c.ap}</b></span></div><section class="inspect-section"><h3>버프 · 디버프 및 예약 효과</h3>${statusRows(describePlayer(c))}</section><section class="inspect-section"><h3>턴 종료 보너스</h3><p>현재 손패 ${c.hand.length}장 → 다음 턴 AP +${handSavingBonus(c.hand.length)}. 손패 2장당 +1, 최대 +2. 남은 카드는 버린 카드 더미로 이동합니다.</p></section><section class="inspect-section"><h3>보유 유물</h3>${r.relics.map(id=>`<div class="inspect-row"><strong>${RELICS[id].name}</strong><p>${RELICS[id].desc}</p></div>`).join('')}</section><section class="inspect-section"><h3>장착 전략</h3>${r.equippedStrategies.map(id=>`<div class="inspect-row"><strong>${STRATEGIES[id].name}</strong><p>${STRATEGIES[id].text}</p></div>`).join('')||'<p>없음</p>'}</section></div>`);
 els.modalCard.scrollTop=0;
}

function openModal(html) {
  state.modalOpen = true;
  els.modalCard.innerHTML = html;
  els.modalOverlay.classList.remove('hidden');
  els.modalCard.querySelector('[data-close-modal]')?.addEventListener('click', closeModal);
}

function closeModal() {
  state.modalOpen = false;
  els.modalOverlay.classList.add('hidden');
}

function acquire(kind,item,onDone){
 const r=state.run,list=r[kind],limit=LIMITS[kind];
 const describe=x=>kind==='deck'?x.value+' · '+x.tag+' — '+cardDescription(x):kind==='relics'?RELICS[x].name+' — '+RELICS[x].desc:STRATEGIES[x].name+' — '+STRATEGIES[x].text;
 function finish(index){const old=list[index];if(!addOrReplace(list,kind,item,index))return;if(kind==='strategies'){r.equippedStrategies=r.equippedStrategies.filter(id=>id!==old&&list.includes(id));if(!r.equippedStrategies.includes(item))r.equippedStrategies.push(item);}closeModal();onDone?.();}
 if(canAdd(list,kind)){finish(null);return;}
 openModal(`<div class="modal-header"><h3>보유 한도 ${limit}개 · 교체할 항목 선택</h3><button class="hud-btn" data-close-modal>취소</button></div><p>새 항목: ${describe(item)}</p><p>기존 항목을 선택하면 버리고 새 항목을 얻습니다.</p><div class="choices-grid">${list.map((x,i)=>`<button class="choice-card" data-replace="${i}">${describe(x)}</button>`).join('')}</div>`);
 els.modalCard.querySelectorAll('[data-replace]').forEach(btn=>btn.onclick=()=>finish(Number(btn.dataset.replace)));
}

function openDeckModal() {
  if (!state.run) return;
  const sorted = [...state.run.deck].sort((a, b) => a.value - b.value);
  openModal(`
    <div class="modal-header">
      <h3>${icon('cards')} 현재 숫자 덱 (${sorted.length}/${LIMITS.deck}장)</h3>
      <button class="hud-btn" data-close-modal>닫기</button>
    </div>
    <h3>유물 (${state.run.relics.length}/${LIMITS.relics})</h3><div class="choices-grid">${state.run.relics.map(id=>`<div class="choice-card relic-card">${relicArt(id)}<strong>${RELICS[id].name}</strong><div class="choice-desc">${RELICS[id].desc}</div></div>`).join('')}</div>
    <h3>전략 패시브 (장착 ${state.run.equippedStrategies.length}/${LIMITS.strategies})</h3>
    <div class="choices-grid">${state.run.strategies.map(id=>`<button class="choice-card" data-equip="${id}" ${state.screen!=='map'?'disabled':''}><div class="choice-title">${state.run.equippedStrategies.includes(id)?icon('check')+' ':''}${STRATEGIES[id].name}</div><div class="choice-desc">${STRATEGIES[id].text}</div></button>`).join('')||'정예/보스 보상에서 획득'}</div>
    <p class="result-sub">장착 변경은 지도 화면에서만 가능합니다.</p>
    <div class="deck-grid">
      ${sorted
        .map(
          (c) => `
        <div class="deck-mini-card">
          ${miniCard(c)}
          <div style="font-size:0.75rem;color:var(--cyan)">${c.tag}</div>
          <div style="font-size:0.7rem;color:var(--text-muted)">${cardDescription(c)}</div>
        </div>
      `
        )
        .join('')}
    </div>
  `);
  els.modalCard.querySelectorAll('[data-equip]').forEach(btn=>btn.onclick=()=>{if(state.screen!=='map')return;const id=btn.dataset.equip;const equipped=state.run.equippedStrategies;if(equipped.includes(id))state.run.equippedStrategies=equipped.filter(x=>x!==id);else if(equipped.length<3)equipped.push(id);else{showToast('최대 3개까지 장착 가능','info');return;}updateHud();openDeckModal();});
}

function openGuideModal() {
  openModal(`
    <div class="modal-header">
      <h3>${icon('book')} 수학 공명 도감 & 단축키</h3>
      <button class="hud-btn" data-close-modal>닫기</button>
    </div>
    <div class="resonance-preview-list">
      <div class="resonance-item"><span class="resonance-badge">AP / 위력</span><div class="resonance-text">수식 기본 AP 0 · 손패 2장당 다음 턴 AP +1 (최대 +2, 카드 자체는 버림) · 숫자 1~5장 추가 비용 없음, 6~9장 +1, 10장 이상 +2 · 곱셈마다 +1 · 거듭제곱/팩토리얼마다 +2 (팩토리얼은 사용 후 소멸, 재획득 필요) · 사용 숫자 중 7 이상이 있으면 총 +1. 수식 결과 20 초과분은 점감하며 기본 위력은 최대 60. 카드 수 배율은 없음. 방어는 점감 위력의 65%.</div></div>
      <div class="resonance-item">
        <span class="resonance-badge badge-qed">${icon('target')} Q.E.D.</span>
        <div class="resonance-text">Q.E.D. 인장: 첫 턴 관통 +5, 보스 관통 +12, 그 외 즉사. 광역·저주 위력 감소 시 발동하지 않음.</div>
      </div>
      <div class="resonance-item">
        <span class="resonance-badge badge-prime">${icon('sparkle')} 소수 (Prime)</span>
        <div class="resonance-text">소수의 칼날 보유 시 방어 관통 및 피해 ×1.25.</div>
      </div>
      <div class="resonance-item">
        <span class="resonance-badge badge-square">${icon('square')} 완전제곱수</span>
        <div class="resonance-text">관련 유물 또는 카드 보유 시 방어도 추가 획득.</div>
      </div>
      <div class="resonance-item">
        <span class="resonance-badge badge-fib">${icon('spiral')} 피보나치</span>
        <div class="resonance-text">피보나치 두루마리 보유 시 턴당 첫 피보나치 수식에 드로우 +1.</div>
      </div>
      <div class="resonance-item">
        <span class="resonance-badge badge-div">${icon('divide')} 약수 타격</span>
        <div class="resonance-text">약수의 사슬 보유 시 적의 진약수 공격으로 약화.</div>
      </div>
      <div class="resonance-item">
        <span class="resonance-badge badge-zero">${icon('scales')} 영원소 (=0)</span>
        <div class="resonance-text">영원소의 돌 보유 시 턴당 첫 0 결과에 방어도 +6, AP 획득, 드로우 +1.</div>
      </div>
      <div class="resonance-item">
        <span class="resonance-badge badge-prime">${icon('keyboard')} 단축키</span>
        <div class="resonance-text"><code>1~9</code> 카드 선택 · <code>+ - * / % ^ ( ) !</code> 연산자 · <code>Tab</code> 공격/방어 전환 · <code>Enter</code> 발동 · <code>Backspace</code> 취소 · <code>Space</code> 턴 종료</div>
      </div>
    </div>
  `);
}

// Global HUD & Keyboard bindings
els.btnDeck.addEventListener('click', openDeckModal);
els.btnGuide.addEventListener('click', openGuideModal);
els.btnSound.addEventListener('click', () => {
  sfx.enabled = !sfx.enabled;
  els.btnSound.innerHTML = icon(sfx.enabled ? 'sound' : 'mute');
});
els.btnMenu.addEventListener('click', () => {
  state.screen = 'title';
  state.combat = null;
  render();
});
els.hudSeedBtn.addEventListener('click', () => {
  if (state.run?.seed && navigator.clipboard) {
    navigator.clipboard.writeText(state.run.seed).catch(() => {});
    showToast(`시드 [${state.run.seed}] 복사됨`, 'info');
  }
});
els.modalOverlay.addEventListener('click', (e) => {
  if (e.target === els.modalOverlay) closeModal();
});

window.addEventListener('resize', () => {
  if (state.screen === 'map') drawMapEdges();
});

window.addEventListener('keydown', (e) => {
  if (state.modalOpen) {
    if (e.key === 'Escape') closeModal();
    return;
  }
  if (state.screen !== 'combat' || !state.combat || state.enemyAnimating) return;

  if (e.key >= '1' && e.key <= '9') {
    const idx = Number(e.key) - 1;
    const card = state.combat.hand[idx];
    if (card) addCardToFormula(card.uid);
  } else if (['+', '-', '*', '/', '%', '^', '!'].includes(e.key)) {
    if (e.key in state.combat.opCharges) addOperatorToFormula(e.key);
  } else if (e.key === '(' || e.key === ')') {
    addParenToFormula(e.key);
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    state.tokens.pop();
    renderCombat();
  } else if (e.key === 'Escape') {
    state.tokens = [];
    renderCombat();
  } else if (e.key === 'Tab') {
    e.preventDefault();
    state.mode = state.mode === 'attack' ? 'guard' : 'attack';
    renderCombat();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    handleCast();
  } else if (e.key === ' ') {
    e.preventDefault();
    handleEndTurn();
  }
});

// Boot
render();
