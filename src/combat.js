// Tactical Mathematical Combat Engine

import { ENEMY_TEMPLATES } from './gameData.js';
import { planEffects, applyEffectPlan, applyEndTurnEffects } from './effects.js';
import { formulaCost, scaledPower } from './balance.js';
import {
  evaluateTokens,
  analyzeFormulaContext,
  isPrime,
  isPerfectSquare,
  isFibonacci,
  formatTokensText
} from './mathEngine.js';

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

export function shuffleWithRng(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createEnemyInstance(templateId, rng, index) {
  const tpl = ENEMY_TEMPLATES[templateId];
  const [minHp, maxHp] = tpl.hpRange;
  const hp = minHp + Math.floor(rng() * (maxHp - minHp + 1));
  const enemy = {
    uid: `${templateId}-${index}-${Math.floor(rng() * 10000)}`,
    ...tpl,
    maxHp,
    hp,
    shield: 0,
    weakTurns: 0,
    vulnTurns: 0,
    rampBonus: 0,
    intent: null
  };
  enemy.intent = computeNextIntent(enemy, 1, rng);
  return enemy;
}

export function computeNextIntent(enemy, turnNumber, rng) {
  const atk = enemy.baseAtk + enemy.rampBonus;
  if (enemy.traitType === 'square_weak' && turnNumber % 2 === 0) {
    return { type: 'shield_attack', dmg: Math.max(5, atk - 3), shield: 7, label: `⚔️ ${Math.max(5, atk - 3)} · 🛡️ +7` };
  }
  if (enemy.traitType === 'curse_noise' && turnNumber % 2 === 0) {
    return { type: 'noise_attack', dmg: Math.max(4, atk - 1), label: `⚔️ ${Math.max(4, atk - 1)} · 🌀 저주(-3)` };
  }
  if (enemy.traitType === 'boss_sieve' && turnNumber % 2 === 1) {
    return { type: 'shield_attack', dmg: atk, shield: 8, label: `⚔️ ${atk} · 🛡️ +8` };
  }
  if (enemy.traitType === 'boss_pascal') {
    if (turnNumber % 2 === 1) {
      return { type: 'multi_attack', dmg: Math.floor(atk * 0.55), hits: 2, label: `⚔️ ${Math.floor(atk * 0.55)}×2` };
    }
    return { type: 'shield_attack', dmg: atk, shield: 10, label: `⚔️ ${atk} · 🛡️ +10` };
  }
  if (enemy.traitType === 'boss_compound' && turnNumber % 2 === 0) {
    return { type: 'compound_attack', dmg: atk, label: `⚔️ ${atk} · 📈 복리(+15% HP)` };
  }
  if (rng() < 0.22 && !enemy.isBoss) {
    return { type: 'shield_attack', dmg: Math.max(4, atk - 3), shield: 5, label: `⚔️ ${Math.max(4, atk - 3)} · 🛡️ +5` };
  }
  return { type: 'attack', dmg: atk, label: `⚔️ ${atk}` };
}

export function createCombatState(runState, encounterIds, rng, isEliteOrBoss = false) {
  const enemies = encounterIds.map((id, i) => createEnemyInstance(id, rng, i));
  const deckClone = runState.deck.map((c, idx) => ({
    ...c,
    uid: c.uid || `card-${idx}-${c.value}`,
    tweakDelta: 0
  }));

  const state = {
    turn: 1,
    enemies,
    targetIndex: 0,
    playerShield: 0,
    ap: 3 + (runState.relics.includes('abacus_core') ? 1 : 0),
    maxAp: 3,
    drawPile: shuffleWithRng(deckClone, rng),
    hand: [],
    discardPile: [],
    opCharges: resetOpCharges(runState),
    gaussUsedThisTurn: false,
    zeroUsedThisTurn: false,
    fibDrawCountThisTurn: 0,
    effectUsed:[],effectWatches:[],turnOps:[],lastResult:null,nextDraw:0,nextAp:0,nextAttack:0,nextMul:0,mulDiscount:0,turnFormulaCount:0,turnMaxResult:0,
    isEliteOrBoss,
    finished: false,
    victory: false,
    logs: [],
    stats: {
      qedKills: 0,
      maxSingleDamage: 0,
      formulasCast: 0
    }
  };

  const drawCount = 5 + (runState.relics.includes('pascal_prism') ? 1 : 0);
  drawCards(state, drawCount, rng);
  return state;
}

export function resetOpCharges(runState) {
  const charges = { ...runState.operators };
  if (runState.relics.includes('modulo_clock')) {
    if ('%' in charges && Number.isFinite(charges['%'])) charges['%'] += 1;
    else if ('*' in charges && Number.isFinite(charges['*'])) charges['*'] += 1;
  }
  return charges;
}

export function drawCards(combat, count, rng) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 9) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = shuffleWithRng(combat.discardPile, rng);
      combat.discardPile = [];
    }
    const card = combat.drawPile.pop();
    if (card) {
      card.tweakDelta = 0;
      combat.hand.push(card);
    }
  }
}

export function previewFormula(combat, runState, tokens, mode, targetIndex) {
  const evalRes = evaluateTokens(tokens);
  const nums=tokens.filter(t=>t.type==='num');
  const cards=nums.map(t=>combat.hand.find(c=>c.uid===t.cardId));
  if(combat.finished||cards.some((card,i)=>!card||card.value+(card.tweakDelta||0)!==nums[i].value)||new Set(nums.map(t=>t.cardId)).size!==nums.length)return {canCast:false,evalRes,reason:'현재 손패의 숫자 카드를 한 번씩만 사용하세요'};
  if (!evalRes.valid) {
    return {
      canCast: false,
      evalRes,
      reason: evalRes.error
    };
  }

  const cost=formulaCost(tokens,combat.mulDiscount);
  if (combat.ap < cost.apCost) {
    return { canCast: false, evalRes, ...cost, reason: 'AP 부족: '+cost.apCost+' 필요 / '+combat.ap+' 보유' };
  }

  // Check operator charges
  const usedCounts = {};
  for (const t of tokens) {
    if (t.type === 'op' || t.type === 'func' || t.type === 'postfix') {
      usedCounts[t.op] = (usedCounts[t.op] || 0) + 1;
    }
  }
  for (const [op, cnt] of Object.entries(usedCounts)) {
    const avail = combat.opCharges[op] ?? 0;
    if (cnt > avail) {
      return { canCast: false, evalRes, ...cost, reason: `연산자 [${op}] 충전 횟수가 부족합니다` };
    }
  }

  const target = combat.enemies[targetIndex];
  const targetHp = target && target.hp > 0 ? target.hp : 0;
  const ctx = analyzeFormulaContext(tokens, evalRes, targetHp);

  const plan=planEffects(combat,runState,ctx,mode,cards);
  if (ctx.isZero && runState.relics.includes('zero_stone') && !combat.zeroUsedThisTurn && !plan.penalty) {
    return {
      canCast: !combat.zeroUsedThisTurn,
      evalRes,
      ctx,
      isZeroMode: true,
      ...cost,
      plan,
      zeroShield: 6,
      reason: combat.zeroUsedThisTurn ? '영원소 명상은 턴당 1회만 가능합니다' : null,
      badges: ['⚖️ 영원소 (=0): 방어도 +6 · 카드 +1 · AP +1',...plan.badges]
    };
  }

  if (ctx.value < 0) {
    return {
      canCast: false,
      evalRes,
      ctx,
      reason: '공격/방어 수식 결과는 0 이상이어야 합니다'
    };
  }

  if (mode === 'guard') {
    let shieldGain = ctx.value===0?0:Math.max(2, Math.ceil(scaledPower(ctx.value) * 0.65));
    const badges = [`방어 변환: ${ctx.value} → +${shieldGain}`];
    if (runState.relics.includes('pythagoras_tablet') && ctx.isSquare) {
      shieldGain += 6;
      badges.push('📐 피타고라스 (+6)');
    }
    if (ctx.isEven && runState.relics.includes('even_buckle')) {
      shieldGain += 2;
      badges.push('짝수 (+2)');
    }
    shieldGain=Math.max(0,shieldGain-plan.penalty);
    badges.push(...plan.badges);
    return {
      canCast: true,
      evalRes,
      ctx,
      shieldGain,
      ...cost,
      plan,
      badges
    };
  }

  // Attack mode
  if (!target || target.hp <= 0) {
    return { canCast: false, evalRes, ctx, reason: '공격할 대상을 선택하세요' };
  }

  const dmgInfo = calculateAttackDamage({...ctx,isQED:ctx.isQED&&!plan.penalty}, target, runState, combat.turn);
  if(!dmgInfo.isQED)dmgInfo.finalDamage=Math.max(0,dmgInfo.finalDamage+plan.damage+(combat.nextAttack||0)-plan.penalty);
  if(combat.nextAttack)dmgInfo.badges.push('공수 연계 +'+combat.nextAttack);
  dmgInfo.badges.push(...plan.badges);
  return {
    canCast: true,
    evalRes,
    ctx,
    ...dmgInfo,
    ...cost,
    plan
  };
}

export function calculateAttackDamage(ctx, enemy, runState, turnNumber) {
  if (ctx.isQED && runState.relics.includes('qed_seal')) {
    return {
      finalDamage: enemy.hp + enemy.shield,
      piercesShield: true,
      isQED: true,
      badges: ['🎯 Q.E.D. 정확 처치! (방어 무시 즉사)']
    };
  }

  let dmg = scaledPower(ctx.value);
  let piercesShield = false;
  const badges = [];

  if(ctx.value>20)badges.push('기본 위력 점감: '+Math.round(dmg*10)/10);

  if (ctx.isPrime && runState.relics.includes('prime_blade')) {
    dmg *= 1.25;
    piercesShield = true;
    badges.push('✨ 소수 (관통 · ×1.25)');
  }

  if (runState.relics.includes('eratosthenes_sieve') && ctx.isPrime) {
    dmg *= 1.45;
    badges.push('🔮 체 유물 (×1.45)');
  }

  if (runState.relics.includes('fermat_margin') && (ctx.opsUsed.includes('^') || ctx.opsUsed.includes('!'))) {
    dmg += 12;
    badges.push('📜 페르마 (+12)');
  }

  // Enemy traits
  switch (enemy.traitType) {
    case 'prime_armor':
    case 'boss_sieve':
      if (ctx.isPrime) {
        dmg *= 1.45;
        badges.push('💥 소수 약점 (×1.45)');
      } else {
        dmg *= 0.6;
        badges.push('🛡️ 소수 방벽 반감 (×0.6)');
      }
      break;
    case 'even_weak':
      if (ctx.isEven) {
        dmg *= 1.35;
        badges.push('💥 짝수 약점 (×1.35)');
      } else {
        dmg *= 0.7;
        badges.push('🛡️ 홀수 반감 (×0.7)');
      }
      break;
    case 'mod_weak': {
      const rem = ((ctx.value % enemy.modBase) + enemy.modBase) % enemy.modBase;
      if (rem === enemy.modRem) {
        dmg *= 1.75;
        piercesShield = true;
        badges.push(`💥 합동 적중 mod ${enemy.modBase}≡${enemy.modRem} (×1.75)`);
      }
      break;
    }
    case 'square_weak':
      if (ctx.isSquare) {
        dmg *= 1.6;
        piercesShield = true;
        badges.push('💥 제곱수 관통 (×1.6)');
      }
      break;
    case 'fib_weak':
      if (ctx.isFibonacci) {
        dmg *= 1.75;
        badges.push('💥 피보나치 치명타 (×1.75)');
      }
      break;
    case 'gcd_weak':
      if (gcd(ctx.value, enemy.hp) > 1) {
        dmg *= 1.5;
        piercesShield = true;
        badges.push('💥 공약수 봉인 해제 (×1.5)');
      }
      break;
    case 'boss_pascal':
      if (ctx.termCount >= 3) {
        dmg *= 1.35;
        badges.push('💥 다항 증명 약점 (×1.35)');
      }
      break;
    case 'turn_parity': {
      const wantOdd = turnNumber % 2 === 1;
      if ((wantOdd && ctx.isOdd) || (!wantOdd && ctx.isEven)) {
        dmg *= 1.6;
        badges.push('💥 인과율 일치 (×1.6)');
      } else {
        dmg *= 0.7;
        badges.push('🛡️ 인과율 불일치 (×0.7)');
      }
      break;
    }
  }

  if (enemy.vulnTurns > 0) {
    dmg *= 1.5;
    badges.push('취약 (×1.5)');
  }

  if(ctx.isDivisor&&(runState.relics.includes('divisor_chain')||enemy.traitType==='divisor_stun'))badges.push('⚡ 약수 타격');

  return {
    finalDamage: Math.max(0, Math.round(dmg)),
    piercesShield,
    isQED: false,
    badges
  };
}

export function castFormula(combat, runState, tokens, mode, targetIndex, rng) {
  const preview = previewFormula(combat, runState, tokens, mode, targetIndex);
  if (!preview.canCast) {
    return { ok: false, message: preview.reason };
  }

  // Consume AP & op charges
  combat.ap -= preview.apCost;
  combat.mulDiscount-=preview.usedDiscount;
  for (const t of tokens) {
    if ((t.type === 'op' || t.type === 'func' || t.type === 'postfix') && Number.isFinite(combat.opCharges[t.op])) {
      combat.opCharges[t.op] -= 1;
    }
  }

  // Move used hand cards to discard
  const usedCardIds = new Set(tokens.filter((t) => t.type === 'num').map((t) => t.cardId));
  const kept = [];
  for (const card of combat.hand) {
    if (usedCardIds.has(card.uid)) {
      combat.discardPile.push(card);
    } else {
      kept.push(card);
    }
  }
  combat.hand = kept;
  combat.stats.formulasCast += 1;

  const { ctx } = preview;
  const events = [];
  if(mode==='attack'&&!preview.isZeroMode)combat.nextAttack=0;
  applyEffectPlan(combat,preview.plan,rng,drawCards);
  combat.turnFormulaCount++;combat.turnMaxResult=Math.max(combat.turnMaxResult,ctx.value);
  combat.lastResult=ctx.value;combat.turnOps=[...new Set([...combat.turnOps,...ctx.opsUsed])];
  events.push(...preview.plan.badges);

  // Shared relic triggers
  if (runState.relics.includes('gauss_sequence') && ctx.hasConsecutive && !combat.gaussUsedThisTurn) {
    combat.gaussUsedThisTurn = true;
    combat.ap += 1;
    events.push('∞ 가우스 등차합: AP +1 반환!');
  }

  if (runState.relics.includes('euler_identity') && ctx.hasZeroAndOne) {
    combat.playerShield += 10;
    drawCards(combat, 1, rng);
    events.push('ℯ 오일러 항등식: 방어도 +10, 카드 1장 드로우!');
  }

  if (ctx.isFibonacci && runState.relics.includes('golden_compass') && combat.fibDrawCountThisTurn < 2) {
    combat.fibDrawCountThisTurn += 1;
    {
      runState.hp = Math.min(runState.maxHp, runState.hp + 3);
      events.push('🌀 황금비 나침반: 체력 +3 회복!');
    }
  }

  if (preview.isZeroMode) {
    combat.zeroUsedThisTurn = true;
    combat.playerShield += 6;
    combat.ap += 1;
    drawCards(combat, 1, rng);
    const msg = `⚖️ 영원소 명상 [${formatTokensText(tokens)} = 0]: 방어도 +6, AP +1, 드로우 +1`;
    combat.logs.unshift(msg);
    return { ok: true, events: [msg, ...events], isZero: true };
  }

  if (mode === 'guard') {
    combat.playerShield += preview.shieldGain;
    const msg = `🛡️ 방어 연성 [${formatTokensText(tokens)} = ${ctx.value}]: 방어도 +${preview.shieldGain}`;
    combat.logs.unshift(msg);
    return { ok: true, events: [msg, ...events], shieldGain: preview.shieldGain };
  }

  // Attack mode
  const enemy = combat.enemies[targetIndex];
  if (preview.isQED) {
    enemy.shield = 0;
    enemy.hp = 0;
    combat.stats.qedKills += 1;
    runState.totalQedKills += 1;
    runState.gold += 8;
    events.push('🎯 Q.E.D. 정확 처치! (+8 골드)');
    if (runState.relics.includes('qed_seal')) {
      combat.ap += 1;
      runState.gold += 12;
      events.push('🎯 Q.E.D. 인장: AP +1 & 골드 +12!');
    }
    combat.stats.maxSingleDamage = Math.max(combat.stats.maxSingleDamage, ctx.value);
    runState.bestDamage = Math.max(runState.bestDamage, ctx.value);
  } else {
    let remDmg = preview.finalDamage;
    if (!preview.piercesShield && enemy.shield > 0) {
      const blocked = Math.min(enemy.shield, remDmg);
      enemy.shield -= blocked;
      remDmg -= blocked;
    } else if (preview.piercesShield && enemy.shield > 0 && (ctx.isSquare || ctx.isPrime || enemy.traitType === 'mod_weak' || enemy.traitType === 'gcd_weak')) {
      if (ctx.isSquare && enemy.traitType === 'square_weak') enemy.shield = 0;
    }
    enemy.hp = Math.max(0, enemy.hp - remDmg);
    combat.stats.maxSingleDamage = Math.max(combat.stats.maxSingleDamage, preview.finalDamage);
    runState.bestDamage = Math.max(runState.bestDamage, preview.finalDamage);

    if (enemy.hp > 0) {
      if (ctx.isDivisor && (runState.relics.includes('divisor_chain')||enemy.traitType==='divisor_stun')) {
        enemy.weakTurns = Math.max(enemy.weakTurns, 2);
        if (enemy.traitType === 'divisor_stun') {
          enemy.vulnTurns = Math.max(enemy.vulnTurns, 2);
        }
        events.push(`⚡ 약수 타격: ${enemy.name} 약화 부여!`);
      }
      if (ctx.isSquare && runState.relics.includes('pythagoras_tablet')) {
        const bonusShield = 6;
        combat.playerShield += bonusShield;
        events.push(`🔷 완전제곱수 공명: 방어도 +${bonusShield}`);
      }
    }
  }

  const msg = `⚔️ [${formatTokensText(tokens)} = ${ctx.value}] → ${enemy.name}에게 ${preview.isQED ? 'Q.E.D. 즉사!' : preview.finalDamage + ' 피해'}`;
  combat.logs.unshift(msg);

  // Check if all enemies defeated
  const aliveIdx = combat.enemies.findIndex((e) => e.hp > 0);
  if (aliveIdx === -1) {
    combat.finished = true;
    combat.victory = true;
  } else if (enemy.hp <= 0) {
    combat.targetIndex = aliveIdx;
  }

  return {
    ok: true,
    events: [msg, ...events],
    hitEnemyIndex: targetIndex,
    isQED: preview.isQED,
    damage: preview.finalDamage
  };
}

export function endPlayerTurn(combat, runState, rng) {
  if (combat.finished) return { playerDead: false, events: [] };

  // Discard remaining hand
  while (combat.hand.length > 0) {
    combat.discardPile.push(combat.hand.pop());
  }

  const events = [];

  // Enemy actions
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    const intent = enemy.intent;
    const mult = enemy.weakTurns > 0 ? 0.65 : 1;

    if (intent.type === 'attack' || intent.type === 'shield_attack' || intent.type === 'noise_attack' || intent.type === 'compound_attack') {
      const incoming = Math.max(1, Math.round(intent.dmg * mult));
      dealDamageToPlayer(combat, runState, incoming);
      events.push(`${enemy.name}의 공격 (${incoming} 피해)`);

      if (intent.shield) {
        enemy.shield += intent.shield;
      }
      if (intent.type === 'noise_attack') {
        combat.discardPile.push({
          uid: `curse-${combat.turn}-${Math.floor(rng() * 10000)}`,
          value: -3,
          tag: '저주',
          kind: 'curse',
          note: '산술 교란 카드',
          tweakDelta: 0
        });
        events.push(`${enemy.name}이(가) 저주 카드(-3)를 섞었습니다!`);
      }
      if (intent.type === 'compound_attack') {
        const regen = Math.max(4, Math.round(enemy.hp * 0.15));
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + regen);
        events.push(`📈 복리 리치 Ω가 +${regen} HP 복리 재생!`);
      }
    } else if (intent.type === 'multi_attack') {
      for (let h = 0; h < intent.hits; h++) {
        const incoming = Math.max(1, Math.round(intent.dmg * mult));
        dealDamageToPlayer(combat, runState, incoming);
      }
      events.push(`${enemy.name}의 연속 공격 (${Math.max(1, Math.round(intent.dmg * mult))}×${intent.hits})`);
    }

    // End-of-turn scaling
    if (enemy.traitType === 'square_weak') {
      enemy.shield += 6;
    } else if (enemy.traitType === 'fib_weak') {
      enemy.rampBonus += 2;
    } else if (enemy.traitType === 'exp_ramp') {
      enemy.rampBonus += 3 + combat.turn;
    }

    if (enemy.weakTurns > 0) enemy.weakTurns -= 1;
    if (enemy.vulnTurns > 0) enemy.vulnTurns -= 1;

    if (runState.hp <= 0) {
      combat.finished = true;
      combat.victory = false;
      return { playerDead: true, events };
    }
  }

  // End-turn passives are evaluated after surviving enemy actions.
  applyEndTurnEffects(combat,runState,events);
  // Advance turn
  combat.turn += 1;
  combat.playerShield = 0;
  combat.ap = combat.maxAp + combat.nextAp;
  combat.nextAp=0;combat.nextAttack=0;combat.effectUsed=[];combat.effectWatches=[];combat.turnOps=[];combat.lastResult=null;
  combat.mulDiscount=0;combat.turnFormulaCount=0;combat.turnMaxResult=0;
  combat.opCharges = resetOpCharges(runState);
  if(combat.nextMul>0&&'*' in combat.opCharges)combat.opCharges['*']+=combat.nextMul;
  combat.nextMul=0;
  combat.gaussUsedThisTurn = false;
  combat.zeroUsedThisTurn = false;
  combat.fibDrawCountThisTurn = 0;

  for (const enemy of combat.enemies) {
    if (enemy.hp > 0) {
      enemy.intent = computeNextIntent(enemy, combat.turn, rng);
    }
  }

  const drawCount = 5 + (runState.relics.includes('pascal_prism') ? 1 : 0) + combat.nextDraw;
  combat.nextDraw=0;
  drawCards(combat, drawCount, rng);

  return { playerDead: false, events };
}

function dealDamageToPlayer(combat, runState, amount) {
  let rem = amount;
  if (combat.playerShield > 0) {
    const blocked = Math.min(combat.playerShield, rem);
    combat.playerShield -= blocked;
    rem -= blocked;
  }
  if (rem > 0) {
    runState.hp = Math.max(0, runState.hp - rem);
  }
}
