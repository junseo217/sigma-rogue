import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createRng,
  evaluateTokens,
  isPrime,
  isPerfectSquare,
  isFibonacci,
  analyzeFormulaContext
} from '../src/mathEngine.js';
import { generateFloorMap } from '../src/dungeon.js';
import {
  createCombatState,
  previewFormula,
  castFormula,
  endPlayerTurn
} from '../src/combat.js';

const num = (v, id = `c-${v}`) => ({ type: 'num', value: v, cardId: id });
const op = (o) => ({ type: 'op', op: o });
const par = (p) => ({ type: 'paren', value: p });

test('evaluateTokens handles exact rational intermediate fractions and precedence', () => {
  // (3 / 2) * 4 = 6
  const res1 = evaluateTokens([par('('), num(3), op('/'), num(2), par(')'), op('*'), num(4)]);
  assert.equal(res1.valid, true);
  assert.equal(res1.value, 6);

  // 2 + 3 * 4 = 14
  const res2 = evaluateTokens([num(2), op('+'), num(3), op('*'), num(4)]);
  assert.equal(res2.valid, true);
  assert.equal(res2.value, 14);

  // 2 ^ 3 ^ 2 = 2 ^ 9 -> exponent > 8 rejected
  const resPowTooBig = evaluateTokens([num(2), op('^'), num(3), op('^'), num(2)]);
  assert.equal(resPowTooBig.valid, false);

  // (2 ^ 3) + 1 = 9, sqrt(9)! = 3! = 6
  const resComplex = evaluateTokens([
    { type: 'func', op: 'sqrt' },
    num(2),
    op('^'),
    num(3),
    op('+'),
    num(1),
    par(')'),
    { type: 'postfix', op: '!' }
  ]);
  assert.equal(resComplex.valid, true);
  assert.equal(resComplex.value, 6);

  // Negative modulo normalized: (2 - 5) mod 5 = 2
  const resMod = evaluateTokens([par('('), num(2), op('-'), num(5), par(')'), op('%'), num(5)]);
  assert.equal(resMod.valid, true);
  assert.equal(resMod.value, 2);

  // Non-integer final result rejected
  const resFrac = evaluateTokens([num(7), op('/'), num(2)]);
  assert.equal(resFrac.valid, false);
  assert.equal(resFrac.fraction, '7/2');
});

test('number theory resonance helpers classify values accurately', () => {
  assert.equal(isPrime(2), true);
  assert.equal(isPrime(13), true);
  assert.equal(isPrime(1), false);
  assert.equal(isPrime(21), false);

  assert.equal(isPerfectSquare(16), true);
  assert.equal(isPerfectSquare(15), false);

  assert.equal(isFibonacci(13), true);
  assert.equal(isFibonacci(21), true);
  assert.equal(isFibonacci(22), false);

  const ctx = analyzeFormulaContext([num(5), op('+'), num(8)], { valid: true, value: 13 }, 13);
  assert.equal(ctx.isQED, true);
  assert.equal(ctx.isPrime, true);
  assert.equal(ctx.isFibonacci, true);
  assert.equal(ctx.termCount, 2);
});

test('generateFloorMap creates reachable graph from stage 1 to boss', () => {
  const rng = createRng('TESTSEED');
  const map = generateFloorMap(1, rng);
  assert.equal(map.columns.length, 7);
  assert.equal(map.columns[6][0].type, 'boss');

  // BFS from start node
  const visited = new Set();
  const queue = [map.columns[0][0].id];
  const byId = new Map();
  for (const col of map.columns) {
    for (const n of col) byId.set(n.id, n);
  }
  while (queue.length > 0) {
    const id = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    const node = byId.get(id);
    for (const nxt of node.next) queue.push(nxt);
  }
  assert.equal(visited.has(map.columns[6][0].id), true);
  assert.equal(visited.size, byId.size);
});

test('combat engine handles QED kills, guard mode, zero equilibrium, and enemy turns', () => {
  const rng = createRng('COMBAT1');
  const runState = {
    hp: 60,
    maxHp: 60,
    gold: 50,
    deck: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v, i) => ({
      uid: `c-${i}`,
      value: v,
      tag: '기본',
      kind: 'standard'
    })),
    operators: { '+': Infinity, '-': Infinity, '*': 1, '/': 1 },
    relics: ['abacus_core', 'qed_seal', 'zero_stone'],
    totalQedKills: 0,
    bestDamage: 0
  };

  const combat = createCombatState(runState, ['prime_slime'], rng);
  assert.equal(combat.ap, 4); // 3 base + 1 abacus_core
  assert.equal(combat.hand.length, 5);

  // Force enemy HP to 10 and test QED kill using 2 cards summing or single card
  combat.enemies[0].hp = 10;
  combat.turn=2;
  combat.hand = [
    { uid: 'h1', value: 4, tag: '기본', kind: 'standard', tweakDelta: 0 },
    { uid: 'h2', value: 6, tag: '기본', kind: 'standard', tweakDelta: 0 },
    { uid: 'h3', value: 3, tag: '기본', kind: 'standard', tweakDelta: 0 },
    { uid: 'h4', value: 3, tag: '기본', kind: 'standard', tweakDelta: 0 }
  ];

  // Zero equilibrium first: 3 - 3 = 0
  const zeroRes = castFormula(
    combat,
    runState,
    [num(3, 'h3'), op('-'), num(3, 'h4')],
    'attack',
    0,
    rng
  );
  assert.equal(zeroRes.ok, true);
  assert.equal(zeroRes.isZero, true);
  assert.equal(combat.playerShield, 6);
  assert.equal(combat.ap, 5); // zero base cost +1 gained

  // QED kill: 4 + 6 = 10
  const prev = previewFormula(combat, runState, [num(4, 'h1'), op('+'), num(6, 'h2')], 'attack', 0);
  assert.equal(prev.isQED, true);
  const killRes = castFormula(combat, runState, [num(4, 'h1'), op('+'), num(6, 'h2')], 'attack', 0, rng);
  assert.equal(killRes.ok, true);
  assert.equal(combat.finished, true);
  assert.equal(combat.victory, true);
  assert.equal(runState.totalQedKills, 1);
  assert.equal(runState.gold, 70); // 50 + 8 base QED + 12 qed_seal

  // End turn check on a fresh combat
  const combat2 = createCombatState(runState, ['parity_goblin'], rng);
  combat2.playerShield = 5;
  combat2.enemies[0].intent = { type: 'attack', dmg: 8, label: '⚔️ 8' };
  const turnRes = endPlayerTurn(combat2, runState, rng);
  assert.equal(turnRes.playerDead, false);
  assert.equal(runState.hp, 57); // 8 - 5 shield = 3 damage
  assert.equal(combat2.turn, 2);
});

test('guard mode, relic synergies, and enemy trait multipliers work correctly', () => {
  const rng = createRng('RELICTEST');
  const runState = {
    hp: 50,
    maxHp: 60,
    gold: 100,
    deck: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((v, i) => ({
      uid: `c-${i}`,
      value: v,
      tag: '기본',
      kind: 'standard'
    })),
    operators: { '+': Infinity, '-': Infinity, '*': 2, '/': 1, '%': 2 },
    relics: ['eratosthenes_sieve', 'pythagoras_tablet', 'euler_identity', 'gauss_sequence'],
    totalQedKills: 0,
    bestDamage: 0
  };

  const combat = createCombatState(runState, ['modulo_sentinel'], rng);
  combat.hand = [
    { uid: 'h0', value: 0, tag: '영원소', kind: 'zero', tweakDelta: 0 },
    { uid: 'h1', value: 1, tag: '단위원', kind: 'unit', tweakDelta: 0 },
    { uid: 'h3', value: 3, tag: '기본', kind: 'standard', tweakDelta: 0 },
    { uid: 'h4', value: 4, tag: '기본', kind: 'standard', tweakDelta: 0 },
    { uid: 'h7', value: 7, tag: '소수', kind: 'prime', tweakDelta: 0 }
  ];

  // Guard mode with 3 + 1 = 4 (only Pythagoras +6)
  const guardPrev = previewFormula(combat, runState, [num(3, 'h3'), op('+'), num(1, 'h1')], 'guard', 0);
  assert.equal(guardPrev.canCast, true);
  assert.equal(guardPrev.shieldGain, 9); // ceil(4*0.65)=3 + 6 = 9

  // Attack modulo_sentinel (mod 5 == 2) with prime 7 (also 7 mod 5 == 2!)
  combat.enemies[0].hp = 40;
  const atkPrev = previewFormula(combat, runState, [num(7, 'h7')], 'attack', 0);
  assert.equal(atkPrev.canCast, true);
  assert.equal(atkPrev.piercesShield, false);
  assert.ok(atkPrev.finalDamage >= 1);

  // Gauss consecutive (3 and 4) refunds 1 AP
  const apBefore = combat.ap;
  const resGauss = castFormula(combat, runState, [num(3, 'h3'), op('+'), num(4, 'h4')], 'attack', 0, rng);
  assert.equal(resGauss.ok, true);
  assert.equal(combat.ap, apBefore+1); // zero base cost +1 gained
});

test('all 5 floors generate valid maps with boss nodes', () => {
  const rng = createRng('FLOORS3');
  for (let floor = 1; floor <= 5; floor++) {
    const map = generateFloorMap(floor, rng);
    assert.equal(map.floor, floor);
    assert.equal(map.columns[6][0].type, 'boss');
  }
});


import { enchantCost, applyEnchant } from '../src/effects.js';
test('base resonance removed, cards and next-turn bonuses, curses',()=>{
 const rng=createRng('NEW');
 const run={hp:100,maxHp:100,gold:100,deck:[1,2,3,4,5,6,7,8,9,10].map((value,i)=>({uid:'d'+i,value})),operators:{'+':Infinity,'-':Infinity},relics:[],equippedStrategies:['restraint'],totalQedKills:0,bestDamage:0};
 const c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=5;c.enemies[0].openingGuard=0;
 c.hand=[{uid:'a',value:2,effect:'add_guard'},{uid:'b',value:3,effect:'prime_draw'},{uid:'c',value:8,curse:'add_penalty'},{uid:'e',value:1}];
 const tokens=[num(2,'a'),op('+'),num(3,'b')],p=previewFormula(c,run,tokens,'attack',0);
 assert.equal(p.isQED,false);assert.equal(p.piercesShield,false);assert.equal(p.finalDamage,5);assert.equal(c.nextDraw,0);
 c.enemies[0].hp=100;c.enemies[0].openingGuard=0;assert.equal(castFormula(c,run,tokens,'attack',0,rng).ok,true);assert.equal(c.playerShield,3);assert.equal(c.nextDraw,1);assert.equal(c.nextAp,1);
 assert.equal(previewFormula(c,run,[num(8,'c'),op('+'),num(1,'e')],'attack',0).finalDamage,4);
 endPlayerTurn(c,run,rng);assert.equal(c.ap,5);assert.equal(c.hand.length,6);assert.equal(c.nextDraw,0);
});
test('enchant costs and curse removal preserve benefits',()=>{
 const card={value:5,effect:'even_guard',curse:'mul_penalty',kind:'curse'};
 assert.equal(enchantCost(card,'cleanse'),40);assert.equal(applyEnchant(card,'cleanse'),true);assert.equal(card.effect,'even_guard');assert.equal(card.curse,undefined);
 assert.equal(applyEnchant(card,'enhance'),true);assert.equal(enchantCost(card,'enhance'),null);
 const plain={value:3};assert.equal(enchantCost(plain,'enchant'),27);assert.equal(applyEnchant(plain,'enchant','add_guard'),true);
});
test('turn watch and next attack resolve only on valid casts',()=>{
 const rng=createRng('WATCH');
 const run={hp:100,maxHp:100,gold:0,deck:[],operators:{'+':Infinity,'-':Infinity},relics:[],totalQedKills:0,bestDamage:0};
 const c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=100;c.enemies[0].openingGuard=0;
 c.hand=[{uid:'w',value:2,effect:'watch_add'},{uid:'g',value:2,effect:'guard_link'},{uid:'a',value:3},{uid:'b',value:4}];
 assert.equal(castFormula(c,run,[num(2,'w')],'attack',0,rng).ok,true);assert.equal(c.playerShield,0);
 assert.equal(castFormula(c,run,[num(2,'g')],'guard',0,rng).ok,true);assert.equal(c.nextAttack,3);
 const tok=[num(3,'a'),op('+'),num(4,'b')];assert.equal(previewFormula(c,run,tok,'attack',0).finalDamage,10);
 assert.equal(castFormula(c,run,tok,'attack',0,rng).ok,true);assert.equal(c.nextAttack,0);assert.equal(c.playerShield,5);
});

import { formulaCost, scaledPower } from '../src/balance.js';
import { PLAYER_CLASSES, SPECIAL_CARDS_POOL, CURSED_CARDS_POOL } from '../src/gameData.js';
test('AP and diminishing returns: boundaries and no stacking high-card surcharge',()=>{
 assert.equal(formulaCost([num(7),op('+'),num(9)]).apCost,1);
 assert.equal(formulaCost([num(6),op('*'),num(6)]).apCost,1);
 assert.equal(formulaCost([num(7),op('^'),num(3)]).apCost,3);
 assert.equal(formulaCost([num(6),{type:'postfix',op:'!'}]).apCost,2);
 assert.equal(formulaCost([num(7),op('*'),num(8),op('*'),num(3)],1).apCost,2);
 for(const [x,y] of [[0,0],[20,20],[50,32],[100,37],[46656,60]])assert.equal(scaledPower(x),y);
 assert.equal(Math.round(scaledPower(36)),26);assert.equal(Math.round(scaledPower(720)),49);
 assert.ok(PLAYER_CLASSES.every(cls=>cls.deck.every(v=>v<=9)));
 assert.ok(SPECIAL_CARDS_POOL.every(card=>card.value<=9));
 assert.ok(CURSED_CARDS_POOL.every(card=>card.value<=9));
});
function balanceRun(relics=[],strategies=[]){return {hp:100,maxHp:100,gold:0,deck:[],operators:{'+':Infinity,'-':Infinity,'*':2,'/':2,'^':1,'!':1},relics,equippedStrategies:strategies,totalQedKills:0,bestDamage:0};}
test('preview and cast enforce AP exactly; invalid cast consumes nothing; guard is scaled',()=>{
 const rng=createRng('AP');const run=balanceRun();const c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=1000;c.enemies[0].openingGuard=0;
 c.hand=[{uid:'a',value:7},{uid:'b',value:3},{uid:'c',value:6},{uid:'d',value:6}];
 const pow=[num(7,'a'),op('^'),num(3,'b')];
 c.ap=2;assert.equal(previewFormula(c,run,pow,'attack',0).apCost,3);assert.equal(castFormula(c,run,pow,'attack',0,rng).ok,false);
 assert.equal(c.ap,2);assert.equal(c.hand.length,4);assert.equal(c.opCharges['^'],1);
 const mul=[num(6,'c'),op('*'),num(6,'d')];const p=previewFormula(c,run,mul,'guard',0);assert.equal(p.apCost,1);assert.equal(p.shieldGain,18);
 assert.equal(castFormula(c,run,mul,'guard',0,rng).ok,true);assert.equal(c.ap,1);assert.equal(c.playerShield,18);assert.equal(c.opCharges['*'],1);
});
test('discount applies to a later multiplication only, is consumed, and next-turn bonuses reset',()=>{
 const rng=createRng('LINK');const run=balanceRun(['addition_lens','sub_abacus','patience_hourglass'],['patient_training']);const c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=1000;c.enemies[0].openingGuard=0;
 c.hand=[{uid:'a',value:1},{uid:'b',value:2},{uid:'c',value:2},{uid:'d',value:3},{uid:'e',value:3},{uid:'f',value:2}];
 assert.equal(castFormula(c,run,[num(1,'a'),op('+'),num(2,'b')],'guard',0,rng).ok,true);assert.equal(c.mulDiscount,1);
 const mul=[num(2,'c'),op('*'),num(3,'d')];assert.equal(previewFormula(c,run,mul,'attack',0).apCost,0);assert.equal(c.mulDiscount,1);
 assert.equal(castFormula(c,run,mul,'attack',0,rng).ok,true);assert.equal(c.mulDiscount,0);
 assert.equal(castFormula(c,run,[num(3,'e'),op('-'),num(2,'f')],'guard',0,rng).ok,true);assert.equal(c.nextMul,1);
 endPlayerTurn(c,run,rng);assert.equal(c.ap,5);assert.equal(c.opCharges['*'],3);assert.equal(c.nextMul,0);assert.equal(c.turnFormulaCount,0);assert.equal(c.mulDiscount,0);
 endPlayerTurn(c,run,rng);assert.equal(c.ap,5);assert.equal(c.opCharges['*'],2);
});
test('large formula blocks patience and inverse relic schedules two draws',()=>{
 const rng=createRng('PATIENCE');const run=balanceRun(['inverse_key','patience_hourglass']);const c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=1000;c.enemies[0].openingGuard=0;
 c.hand=[{uid:'a',value:5},{uid:'b',value:5},{uid:'c',value:5},{uid:'d',value:5}];
 assert.equal(castFormula(c,run,[num(5,'a'),op('/'),num(5,'b')],'guard',0,rng).ok,true);assert.equal(c.nextDraw,2);
 assert.equal(castFormula(c,run,[num(5,'c'),op('*'),num(5,'d')],'attack',0,rng).ok,true);endPlayerTurn(c,run,rng);assert.equal(c.ap,3);
});
test('sealed high card cannot be cleansed and strong operator penalty applies after scaling',()=>{
 const rng=createRng('CURSE');const run=balanceRun();const c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=1000;c.enemies[0].openingGuard=0;
 const cursed={uid:'a',value:9,curse:'sealed_power',kind:'curse'};c.hand=[cursed,{uid:'b',value:2}];
 assert.equal(enchantCost(cursed,'cleanse'),null);assert.equal(applyEnchant(cursed,'cleanse'),false);
 const mul=previewFormula(c,run,[num(9,'a'),op('*'),num(2,'b')],'attack',0);assert.equal(mul.apCost,2);assert.equal(mul.finalDamage,10);
 assert.equal(previewFormula(c,run,[num(9,'a'),op('+'),num(2,'b')],'attack',0).finalDamage,11);
});

// Stage 3 tests
import {pickEncounterIds} from '../src/dungeon.js';
test('curated encounters: no more than two in lower floors; both boss types and enhanced singles',()=>{
 const rng=createRng('ENCOUNTERS');const boss=new Set(),high=new Set();
 for(let i=0;i<300;i++){for(const f of [1,2])assert.ok(pickEncounterIds(f,'combat',rng).length<=2);const ids=pickEncounterIds(3,'combat',rng);high.add(ids.length);assert.ok(ids.length<=4);boss.add(pickEncounterIds(1,'boss',rng)[0]);}
 assert.equal(boss.size,2);assert.ok(high.has(1)&&high.has(4));
});
test('opening protection and QED first-turn limit',()=>{
 const rng=createRng('OPEN');const run=balanceRun(['qed_seal']);const c=createCombatState(run,['null_imp'],rng);
 c.enemies[0].hp=5;c.hand=[{uid:'a',value:5}];const p=previewFormula(c,run,[num(5,'a')],'attack',0);assert.equal(p.isQED,false);assert.equal(p.hpLoss,5);assert.equal(p.qedBonus,true);
 c.turn=2;assert.equal(previewFormula(c,run,[num(5,'a')],'attack',0).isQED,true);
});
test('AOE conditional extra AP, per-target damage, no QED, shared effects once',()=>{
 const rng=createRng('AOE');const run=balanceRun(['qed_seal','additive_shield']);const c=createCombatState(run,['null_imp','null_imp','null_imp'],rng);
 for(const en of c.enemies){en.hp=20;en.openingGuard=0;}
 c.hand=[{uid:'a',value:2,aoe:'add'},{uid:'b',value:3}];
 const tokens=[num(2,'a'),op('+'),num(3,'b')];const p=previewFormula(c,run,tokens,'attack',0);
 assert.equal(p.apCost,1);assert.equal(p.hits.length,3);assert.equal(p.hits[0].hpLoss,3);assert.equal(p.isQED,false);
 assert.equal(castFormula(c,run,tokens,'attack',0,rng).ok,true);assert.equal(c.ap,2);assert.equal(c.playerShield,3);assert.ok(c.enemies.every(e=>e.hp===17));
});
test('boss phase gate prevents bypass including exact HP; prime shield and gcd seal',()=>{
 const rng=createRng('PHASE');const run=balanceRun(['qed_seal']);const c=createCombatState(run,['sieve_sovereign'],rng,true);
 const en=c.enemies[0];en.hp=en.maxHp=70;en.sieveSeals=0;c.hand=[{uid:'a',value:7},{uid:'b',value:10}];c.ap=5;
 const tok=[num(7,'a'),op('*'),num(10,'b')];const p=previewFormula(c,run,tok,'attack',0);
 assert.equal(p.isQED,false);assert.equal(p.qedBonus,true);assert.equal(p.hpLoss,35);castFormula(c,run,tok,'attack',0,rng);assert.equal(en.hp,35);assert.equal(en.phase,2);
 const c2=createCombatState(run,['euclid_warden'],rng,true);c2.enemies[0].openingGuard=0;c2.hand=[{uid:'a',value:6}];
 castFormula(c2,run,[num(6,'a')],'attack',0,rng);assert.equal(c2.enemies[0].seal,2);
});
test('noise card exhausts and final boss bans an operator and unlocks proof via guard',()=>{
 const rng=createRng('NOISE');const run=balanceRun();const c=createCombatState(run,['null_imp'],rng);
 c.hand=[{uid:'a',value:-3,noise:true},{uid:'b',value:3}];
 castFormula(c,run,[num(-3,'a'),op('+'),num(3,'b')],'guard',0,rng);assert.ok(!c.discardPile.some(x=>x.uid==='a'));
 const c2=createCombatState(run,['omega_compound_lich'],rng,true),en=c2.enemies[0];en.phase=2;en.banned='+';
 c2.hand=[{uid:'x',value:2},{uid:'y',value:2}];assert.equal(previewFormula(c2,run,[num(2,'x'),op('+'),num(2,'y')],'guard',0).canCast,false);
 en.phase=3;en.banned=null;assert.equal(castFormula(c2,run,[num(2,'x'),op('+'),num(2,'y')],'guard',0,rng).ok,true);assert.ok(!en.proofSeals.includes('square'));
});

import {generateCardRewards} from '../src/dungeon.js';
import {LIMITS,addOrReplace} from '../src/inventory.js';
test('length surcharge 6-9 +1, 10+ +2',()=>{for(const [n,cost] of [[1,0],[2,0],[3,0],[4,0],[5,0],[6,1],[7,1],[9,1],[10,2],[11,2]])assert.equal(formulaCost(Array.from({length:n},(_,i)=>num(1,'a'+i))).apCost,cost);});
test('power boss stagger lasts only transition turn',()=>{const rng=createRng('STAGGER'),run=balanceRun(),c=createCombatState(run,['iron_axiom'],rng,true),en=c.enemies[0];en.maxHp=100;en.hp=51;c.hand=[{uid:'a',value:2}];castFormula(c,run,[num(2,'a')],'attack',0,rng);assert.equal(en.phase,2);assert.equal(en.staggerTurn,1);const dmg=en.intent.dmg;endPlayerTurn(c,run,rng);assert.equal(run.hp,100-Math.round(dmg*.25));const old=run.hp,second=en.intent;endPlayerTurn(c,run,rng);assert.equal(run.hp,old-second.dmg*(second.hits||1));});
test('reward odds and inventory limits',()=>{const rng=createRng('REWARDS');let curses=0,aoes=0,effects=0;for(let i=0;i<500;i++){const cards=generateCardRewards(rng,3,i===0);assert.ok(cards.filter(c=>c.aoe).length<=1);assert.ok(cards.filter(c=>c.curse).length<=1);assert.ok(cards.some(c=>c.effect||c.aoe||c.flex||c.curse));curses+=cards.filter(c=>c.curse).length;aoes+=cards.filter(c=>c.aoe).length;effects+=cards.filter(c=>c.effect).length;}assert.ok(curses>60&&aoes>45&&aoes<180&&effects>400);for(const k of ['deck','relics','strategies']){const list=Array.from({length:LIMITS[k]},(_,i)=>i);assert.equal(addOrReplace(list,k,99),false);assert.equal(addOrReplace(list,k,99,0),true);assert.equal(list.length,LIMITS[k]);assert.equal(list[0],99);}});
test('AP return and draw effects once per card per turn',()=>{const rng=createRng('UTIL'),run=balanceRun(),c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=100;c.enemies[0].openingGuard=0;c.hand=[{uid:'a',value:1,effect:'unit_breath'},{uid:'b',value:2,effect:'modest_draw'}];c.drawPile=[{uid:'x',value:3}];assert.equal(previewFormula(c,run,[num(1,'a')],'guard',0).plan.ap,1);assert.equal(c.ap,3);castFormula(c,run,[num(1,'a')],'guard',0,rng);assert.equal(c.ap,4);castFormula(c,run,[num(2,'b')],'attack',0,rng);assert.equal(c.ap,4);assert.ok(c.hand.some(x=>x.uid==='x'));c.hand=[{uid:'a',value:1,effect:'unit_breath'}];assert.equal(previewFormula(c,run,[num(1,'a')],'guard',0).plan.ap,0);});
test('status damage only on following player turn; count valid additions',()=>{const rng=createRng('STATUS'),run=balanceRun(),c=createCombatState(run,['divisor_bat'],rng);c.enemies[0].intent={type:'attack',dmg:0,poison:2,addMark:2};endPlayerTurn(c,run,rng);assert.equal(run.hp,100);assert.equal(c.poison,2);assert.equal(c.addMark,2);c.enemies[0].hp=100;c.hand=[1,1,1,1].map((value,i)=>({uid:'x'+i,value}));const tok=[num(1,'x0'),op('+'),num(1,'x1'),op('+'),num(1,'x2'),op('+'),num(1,'x3')];castFormula(c,run,tok,'attack',0,rng);assert.equal(c.turnAddCount,3);c.enemies[0].intent={type:'attack',dmg:0};endPlayerTurn(c,run,rng);assert.equal(run.hp,96);assert.equal(c.poison,1);assert.equal(c.addMark,0);});

test('new utility cards: conditional guard AP, division AP and square draw',()=>{
 const rng=createRng('UTIL6'),run=balanceRun(),c=createCombatState(run,['null_imp'],rng);
 c.enemies[0].hp=100;c.enemies[0].openingGuard=0;
 c.hand=[{uid:'a',value:2,effect:'balance_breath'},{uid:'b',value:1,effect:'quotient_breath'},{uid:'c',value:1},{uid:'d',value:2,effect:'square_insight'},{uid:'e',value:2}];
 c.drawPile=[{uid:'x',value:3},{uid:'y',value:4}];
 assert.equal(previewFormula(c,run,[num(2,'a')],'attack',0).plan.ap,0);
 assert.equal(previewFormula(c,run,[num(2,'a')],'guard',0).plan.ap,1);
 assert.equal(castFormula(c,run,[num(2,'a')],'guard',0,rng).ok,true);assert.equal(c.ap,4);
 const q=[num(1,'b'),op('/'),num(1,'c')];assert.equal(previewFormula(c,run,q,'attack',0).plan.ap,1);
 assert.equal(castFormula(c,run,q,'attack',0,rng).ok,true);assert.equal(c.ap,5);
 const sq=[num(2,'d'),op('+'),num(2,'e')];assert.equal(previewFormula(c,run,sq,'attack',0).plan.draw,2);
 assert.equal(castFormula(c,run,sq,'attack',0,rng).ok,true);assert.equal(c.ap,5);assert.ok(c.hand.some(x=>x.uid==='x')&&c.hand.some(x=>x.uid==='y'));
 c.hand=[{uid:'a',value:2,effect:'balance_breath'}];assert.equal(previewFormula(c,run,[num(2,'a')],'guard',0).plan.ap,0);
});

import {handSavingBonus} from '../src/balance.js';
test('zero AP allows free attack, guard and zero cards but not paid operators; AP generation works at zero',()=>{
 const rng=createRng('FREE'),run=balanceRun(),c=createCombatState(run,['null_imp'],rng);c.enemies[0].hp=100;c.enemies[0].openingGuard=0;c.ap=0;
 c.hand=[{uid:'a',value:2},{uid:'b',value:3},{uid:'c',value:0},{uid:'d',value:1,effect:'quotient_breath'},{uid:'e',value:1}];
 assert.equal(previewFormula(c,run,[num(2,'a'),op('*'),num(3,'b')],'attack',0).canCast,false);
 assert.equal(castFormula(c,run,[num(2,'a')],'attack',0,rng).ok,true);assert.equal(c.ap,0);
 assert.equal(castFormula(c,run,[num(0,'c')],'guard',0,rng).ok,true);assert.equal(c.ap,0);
 assert.equal(castFormula(c,run,[num(1,'d'),op('-'),num(1,'e')],'guard',0,rng).ok,true);assert.equal(c.ap,1);
});
test('unused hand bonus caps at two, discards normally, and stacks with other next AP',()=>{
 for(const [n,bonus] of [[0,0],[1,0],[2,1],[3,1],[4,2],[5,2],[9,2]]){
 const rng=createRng('SAVE'+n),run=balanceRun(),c=createCombatState(run,['null_imp'],rng);c.enemies[0].intent={type:'attack',dmg:0};c.ap=7;c.nextAp=1;
 c.hand=Array.from({length:n},(_,i)=>({uid:'a'+i,value:1}));c.drawPile=Array.from({length:5},(_,i)=>({uid:'b'+i,value:2}));
 assert.equal(handSavingBonus(n),bonus);endPlayerTurn(c,run,rng);assert.equal(c.ap,4+bonus);assert.equal(c.nextAp,0);assert.equal(c.discardPile.length,n);assert.equal(c.hand.length,5);
 }
});
test('identity card accepts quotient 1-5 or zero but not plain positive addition',()=>{
 const rng=createRng('IDENTITY'),run=balanceRun(),c=createCombatState(run,['null_imp'],rng);
 c.hand=[{uid:'a',value:4,effect:'quotient_breath'},{uid:'b',value:2},{uid:'c',value:4}];
 assert.equal(previewFormula(c,run,[num(4,'a'),op('/'),num(2,'b')],'guard',0).plan.ap,1);
 assert.equal(previewFormula(c,run,[num(4,'a'),op('-'),num(4,'c')],'guard',0).plan.ap,1);
 assert.equal(previewFormula(c,run,[num(4,'a'),op('+'),num(2,'b')],'guard',0).plan.ap,0);
});

test('factorial is consumed across turns and battles only after successful cast',()=>{
 const rng=createRng('FACTORIAL'),run=balanceRun(),c=createCombatState(run,['null_imp'],rng);
 c.enemies[0].hp=1000;c.enemies[0].openingGuard=0;c.hand=[{uid:'a',value:4},{uid:'b',value:3}];
 const tok=[num(4,'a'),{type:'postfix',op:'!'}];
 assert.equal(previewFormula(c,run,tok,'attack',0).canCast,true);assert.equal(run.operators['!'],1);
 c.ap=1;assert.equal(castFormula(c,run,tok,'attack',0,rng).ok,false);assert.equal(run.operators['!'],1);assert.equal(c.opCharges['!'],1);
 c.ap=3;assert.equal(castFormula(c,run,[...tok,{type:'postfix',op:'!'}],'attack',0,rng).ok,false);assert.equal(run.operators['!'],1);
 assert.equal(castFormula(c,run,tok,'attack',0,rng).ok,true);assert.equal(c.ap,1);assert.equal(run.operators['!'],undefined);assert.equal(c.opCharges['!'],undefined);
 assert.equal(previewFormula(c,run,[num(3,'b'),{type:'postfix',op:'!'}],'attack',0).canCast,false);
 c.enemies[0].intent={type:'attack',dmg:0};endPlayerTurn(c,run,rng);assert.equal(c.opCharges['!'],undefined);
 assert.equal(createCombatState(run,['null_imp'],rng).opCharges['!'],undefined);
 run.operators['!']=1;assert.equal(createCombatState(run,['null_imp'],rng).opCharges['!'],1);
});

import {removeRewardCard} from '../src/inventory.js';
test('weighted bosses and normal enemy scaling without HP inflation',()=>{
 const rng=createRng('BOSS WEIGHT');for(let f=1;f<=5;f++){let power=0;for(let k=0;k<1000;k++){if(['iron_axiom','vector_titan','infinity_beast'].includes(pickEncounterIds(f,'boss',rng)[0]))power++;}assert.ok(power>180&&power<320);}
 const a=balanceRun(),b=balanceRun();a.floor=1;b.floor=3;
 const ea=createCombatState(a,['prime_slime'],createRng('FLOOR')).enemies[0],eb=createCombatState(b,['prime_slime'],createRng('FLOOR')).enemies[0];
 assert.equal(ea.hp,eb.hp);assert.equal(eb.baseAtk,ea.baseAtk+2);assert.equal(eb.shield,ea.shield+4);
});
test('parity reflection, preannounced evasion and AP drain agree with pure preview',()=>{
 const rng=createRng('VARIETY'),run=balanceRun();let c=createCombatState(run,['parity_goblin'],rng);let en=c.enemies[0];en.hp=100;en.openingGuard=0;c.hand=[{uid:'a',value:3},{uid:'b',value:2}];c.playerShield=1;
 let q=previewFormula(c,run,[num(3,'a')],'attack',0);assert.equal(q.hpLoss,3);assert.equal(q.hits[0].reflect,2);assert.equal(run.hp,100);castFormula(c,run,[num(3,'a')],'attack',0,rng);assert.equal(run.hp,99);
 castFormula(c,run,[num(2,'b')],'attack',0,rng);assert.equal(en.blockOdd,false);
 c=createCombatState(run,['modulo_wraith'],rng);en=c.enemies[0];en.hp=100;en.openingGuard=0;en.evadeReady=true;c.hand=[{uid:'a',value:4},{uid:'b',value:3},{uid:'c',value:2}];
 q=previewFormula(c,run,[num(4,'a')],'attack',0);assert.equal(q.hpLoss,0);assert.equal(en.evadeReady,true);
 assert.equal(previewFormula(c,run,[num(3,'b')],'attack',0).hpLoss,3);castFormula(c,run,[num(4,'a')],'attack',0,rng);assert.equal(en.evadeReady,false);assert.equal(en.hp,100);castFormula(c,run,[num(2,'c')],'attack',0,rng);assert.equal(en.hp,98);
 c=createCombatState(run,['prime_sentinel_3'],rng);en=c.enemies[0];en.hp=100;en.openingGuard=0;c.hand=[{uid:'a',value:4},{uid:'b',value:4},{uid:'c',value:3}];
 q=previewFormula(c,run,[num(4,'a')],'attack',0);assert.equal(q.hits[0].apDrain,1);assert.equal(c.ap,3);castFormula(c,run,[num(4,'a')],'attack',0,rng);assert.equal(c.ap,2);assert.equal(en.drainUsed,true);assert.equal(previewFormula(c,run,[num(4,'b')],'attack',0).hits[0].apDrain,0);assert.equal(previewFormula(c,run,[num(3,'c')],'attack',0).hpLoss,4);
 c.ap=0;en.drainUsed=false;castFormula(c,run,[num(4,'b')],'attack',0,rng);assert.equal(c.ap,0);
});
test('reward removal is exclusive with acquisition or gold skip, minimum five',()=>{
 const deck=Array.from({length:6},(_,i)=>({uid:'d'+i,value:i}));
 assert.equal(removeRewardCard(deck,{cardPicked:true},0),null);
 assert.equal(deck.length,6);
 const reward={cardPicked:false,cardRemoved:false};
 assert.equal(removeRewardCard(deck,reward,0).uid,'d0');assert.equal(deck.length,5);assert.equal(reward.cardPicked,true);assert.equal(reward.cardRemoved,true);
 deck.push({uid:'new',value:1});assert.equal(removeRewardCard(deck,reward,0),null);
 assert.equal(removeRewardCard(deck,{cardPicked:false},0).uid,'d1');assert.equal(removeRewardCard(deck,{cardPicked:false},0),null);
});
import {generateEnchantOffers,CARD_EFFECTS} from '../src/effects.js';
test('enchant offers contain three distinct valid effects and are seed reproducible',()=>{
 const a=createRng('ENCHANT'),b=createRng('ENCHANT'),seen=new Set();
 for(let k=0;k<50;k++){const offers=generateEnchantOffers(a);assert.equal(offers.length,3);assert.equal(new Set(offers).size,3);assert.equal(offers.join(','),generateEnchantOffers(b).join(','));for(const id of offers){assert.ok(CARD_EFFECTS[id]);seen.add(id);}}
 assert.ok(seen.size>3);
});

import {ENEMY_TEMPLATES,FLOOR_META,FLOOR_ENCOUNTER_POOLS,TOTAL_FLOORS} from '../src/gameData.js';
import {describeEnemy,describePlayer,enemyActionNumbers} from '../src/enemyMechanics.js';
test('five floor pools reuse monsters and increase difficulty',()=>{
 assert.equal(TOTAL_FLOORS,5);assert.equal(FLOOR_META.length,5);
 for(let f=1;f<=5;f++)for(const type of ['normal','elite','boss']){assert.ok(FLOOR_ENCOUNTER_POOLS[f][type].length>0);for(const enc of FLOOR_ENCOUNTER_POOLS[f][type])for(const id of enc)assert.ok(ENEMY_TEMPLATES[id.replace(/\+$/,'')]);}
 const a=balanceRun(),b=balanceRun();a.floor=3;b.floor=5;
 const x=createCombatState(a,['exponent_demon','omega_compound_lich'],createRng('FIVE')),y=createCombatState(b,['exponent_demon','omega_compound_lich'],createRng('FIVE'));
 assert.ok(y.enemies[0].hp>x.enemies[0].hp&&y.enemies[0].baseAtk>x.enemies[0].baseAtk);assert.ok(y.enemies[1].hp>x.enemies[1].hp);assert.ok(!x.enemies[1].name.includes('FINAL'));assert.ok(y.enemies[1].name.includes('FINAL'));
});
test('codex describes every enemy and current resistance',()=>{
 for(const id of Object.keys(ENEMY_TEMPLATES)){const c=createCombatState(balanceRun(),[id],createRng('INFO'+id));const info=describeEnemy(c.enemies[0],c);assert.ok(info.passives.length>0&&info.actions.length>0);assert.ok(info.baseFactor>=0&&info.baseFactor<=1);}
 const c=createCombatState(balanceRun(),['sieve_sovereign'],createRng('CODEX')),e=c.enemies[0];assert.equal(describeEnemy(e,c).res[0].multiplier,1-.35*2);assert.equal(describeEnemy(e,c).res[1].multiplier,.65);
 e.weakTurns=2;e.actionWeak=true;e.intent={type:'attack',dmg:20};assert.equal(enemyActionNumbers(e,c.turn).total,7);c.poison=3;assert.ok(describePlayer(c).some(s=>s.name==='독'&&s.value===3));
});
test('shield history records actual gain and absorption without preview side effects',()=>{
 const rng=createRng('HISTORY'),run=balanceRun(),c=createCombatState(run,['modulo_wraith'],rng),e=c.enemies[0];e.hp=100;e.openingGuard=0;e.evadeReady=false;e.lastHit=3;c.hand=[{uid:'a',value:3}];
 const q=previewFormula(c,run,[num(3,'a')],'attack',0);assert.equal(q.hpLoss,0);assert.equal(e.shieldHistory.length,0);
 castFormula(c,run,[num(3,'a')],'attack',0,rng);assert.equal(e.shield,2);assert.equal(e.shieldHistory[0].delta,-3);assert.equal(e.shieldHistory[1].delta,5);assert.ok(e.shieldHistory[1].reason.includes('나머지'));assert.ok(c.lastCastEvents.some(x=>x.includes('방어도 +5')));
 e.intent={type:'shield',shield:4,dmg:0};endPlayerTurn(c,run,rng);assert.equal(e.shield,6);assert.equal(e.shieldHistory[0].delta,4);assert.ok(c.lastTurnEvents.some(x=>x.includes('자신 방어 행동')));
});
