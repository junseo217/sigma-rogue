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
    relics: ['abacus_core', 'qed_seal'],
    totalQedKills: 0,
    bestDamage: 0
  };

  const combat = createCombatState(runState, ['prime_slime'], rng);
  assert.equal(combat.ap, 4); // 3 base + 1 abacus_core
  assert.equal(combat.hand.length, 5);

  // Force enemy HP to 10 and test QED kill using 2 cards summing or single card
  combat.enemies[0].hp = 10;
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
  assert.equal(combat.ap, 4); // -1 + 1 refunded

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

  // Guard mode with 3 + 1 = 4 (perfect square -> +5, pythagoras -> +6, even -> +2 = 16 total)
  const guardPrev = previewFormula(combat, runState, [num(3, 'h3'), op('+'), num(1, 'h1')], 'guard', 0);
  assert.equal(guardPrev.canCast, true);
  assert.equal(guardPrev.shieldGain, 16); // ceil(4*0.65)=3 + 5 + 6 + 2 = 16

  // Attack modulo_sentinel (mod 5 == 2) with prime 7 (also 7 mod 5 == 2!)
  combat.enemies[0].hp = 40;
  const atkPrev = previewFormula(combat, runState, [num(7, 'h7')], 'attack', 0);
  assert.equal(atkPrev.canCast, true);
  assert.equal(atkPrev.piercesShield, true);
  assert.ok(atkPrev.finalDamage > 15);

  // Gauss consecutive (3 and 4) refunds 1 AP
  const apBefore = combat.ap;
  const resGauss = castFormula(combat, runState, [num(3, 'h3'), op('+'), num(4, 'h4')], 'attack', 0, rng);
  assert.equal(resGauss.ok, true);
  assert.equal(combat.ap, apBefore); // -1 + 1 refunded
});

test('all 3 floors generate valid maps with boss nodes', () => {
  const rng = createRng('FLOORS3');
  for (let floor = 1; floor <= 3; floor++) {
    const map = generateFloorMap(floor, rng);
    assert.equal(map.floor, floor);
    assert.equal(map.columns[6][0].type, 'boss');
  }
});

