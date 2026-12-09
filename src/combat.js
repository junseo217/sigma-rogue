// Tactical Mathematical Combat Engine

import { ENEMY_TEMPLATES } from './gameData.js';
import { planEffects, applyEffectPlan, applyEndTurnEffects, activatesAoe } from './effects.js';
import { initEnemy, planEnemyHit, updateBossPhase, chooseBan, blockedOperator, applyNonAttackProof, changeEnemyShield, rememberShieldChange, enemyActionNumbers } from './enemyMechanics.js';
import { formulaCost, scaledPower, handSavingBonus } from './balance.js';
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

export function createEnemyInstance(templateId, rng, index, count=1, floor=1) {
  const enhanced=templateId.endsWith('+');
  const tpl = ENEMY_TEMPLATES[enhanced?templateId.slice(0,-1):templateId];
  const [minHp, maxHp] = tpl.hpRange;
  const rawHp = minHp + Math.floor(rng() * (maxHp - minHp + 1));
  const hpScale=floor>=4?(tpl.isBoss?(floor===4?1.5:1.3):tpl.isElite?(floor===4?1.2:1.35):(floor===4?1.1:1.2)):1;
  const hp=Math.round(rawHp*hpScale);
  const enemy = {
    uid: `${templateId}-${index}-${Math.floor(rng() * 10000)}`,
    ...tpl,
    maxHp:hp,
    hp,
    enhanced,
    groupSize:count,
    index,
    shield: 0,
    weakTurns: 0,
    vulnTurns: 0,
    rampBonus: 0,
    intent: null
  };
  if(enhanced)enemy.name='강화 · '+enemy.name;
  if(enemy.isBoss)enemy.name=enemy.name.replace(/^(FINAL BOSS|BOSS) · /,floor>=5?'FINAL BOSS · ':'BOSS · ');
  enemy.shieldHistory=[];enemy.floor=floor;enemy.hpScale=hpScale;
  initEnemy(enemy,count,rng);
  if(!enemy.isBoss&&!enemy.isElite){const depth=Math.max(0,Math.min(4,(floor||1)-1));enemy.depthAtk=depth;enemy.depthShield=depth*2;enemy.baseAtk+=depth;changeEnemyShield(enemy,depth*2,'고층 강화',1);}
  else if(floor>=4){enemy.depthAtk=enemy.isBoss?(floor===4?5:4):(floor===4?2:4);enemy.baseAtk+=enemy.depthAtk;}
  enemy.intent = computeNextIntent(enemy, 1, rng);
  return enemy;
}

function rawIntent(e,turn,rng){
 const atk=Math.max(1,e.baseAtk+e.rampBonus),multi=e.groupSize>1;
 if(e.id==='null_imp'&&turn%2===0)return {type:'noise_attack',dmg:multi?0:Math.max(1,atk-2),label:'교란 카드 -3'+(multi?'':' · 공격 '+Math.max(1,atk-2))};
 if(e.traitType==='power_boss'){if(turn%2===0)return {type:'multi_attack',dmg:Math.ceil(atk*.55),hits:2,label:'연속 공격 '+Math.ceil(atk*.55)+'×2'};return {type:'attack',dmg:atk+2,label:'강공격 '+(atk+2)};}
 if(e.id==='pascal_colossus'){if(turn%2===1)return {type:'multi_attack',dmg:Math.ceil(atk*.55),hits:2,label:'연속 공격 '+Math.ceil(atk*.55)+'×2'};return {type:'shield_attack',dmg:atk,shield:10,label:'공격 '+atk+' · 방어도 +10'};}
 if(e.id==='omega_compound_lich'&&e.phase===2)return {type:'multi_attack',dmg:Math.ceil(atk*.5),hits:2,label:'연속 공격 '+Math.ceil(atk*.5)+'×2'};
 if(e.id==='sieve_sovereign'&&turn%2===1)return {type:'shield_attack',dmg:atk,shield:8,label:'공격 '+atk+' · 방어도 +8'};
 if(multi&&(e.index+turn)%e.groupSize!==0){
  if(e.id==='prime_slime'||e.id==='square_gargoyle'||e.id==='prime_sentinel_3')return {type:'support',shield:5,dmg:0,label:'아군 방어도 +5'};
  if(e.id==='fibonacci_hydra'||e.id==='exponent_demon')return {type:'buff',dmg:0,label:'아군 공격력 +1'};
  if(e.groupSize>=3||turn%2===0)return {type:'shield',shield:4,dmg:0,label:'자신 방어도 +4'};
 }
 const damage=multi?Math.max(1,Math.round(atk*(e.groupSize>=3?.75:.85))):atk;
 return {type:'attack',dmg:damage,label:'공격 '+damage};
}

export function computeNextIntent(e,turn,rng){
 const i=rawIntent(e,turn,rng);
 if(e.id==='divisor_bat'&&turn%3===2){i.poison=2;i.label+=' · 독 2';}
 if(e.id==='fibonacci_hydra'&&turn%3===0){i.poison=3;i.label+=' · 독 3';}
 if((e.id==='parity_goblin'||e.id==='laplace_avatar')&&turn%3===2){i.addMark=2;i.label+=' · 덧셈 저주 2';}
 if(e.staggerTurn===turn&&i.dmg>0)i.label=i.label.replace(/(강공격 |연속 공격 |공격 )(\d+)/,(_,pre,num)=>pre+Math.round(Number(num)*.25))+' · 경직';
 return i;
}

export function createCombatState(runState, encounterIds, rng, isEliteOrBoss = false) {
  const enemies = encounterIds.map((id, i) => createEnemyInstance(id, rng, i, encounterIds.length, runState.floor||1));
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
    poison:0,addMark:0,turnAddCount:0,markNext:0,lastTurnEvents:[],lastCastEvents:[],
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
  if(!runState.combatsWon){const i=state.drawPile.findIndex(card=>card.starterChosen);if(i>=0)state.drawPile.push(state.drawPile.splice(i,1)[0]);}
  drawCards(state, drawCount, rng);
  return state;
}

export function resetOpCharges(runState) {
  const charges = { ...runState.operators };
  // Factorial is a single-use rune, not a rechargeable operator.
  if ('!' in charges) {if(charges['!']>0)charges['!']=1;else delete charges['!'];}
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

  const target= combat.enemies[targetIndex];
  const ctx=analyzeFormulaContext(tokens,evalRes,target&&target.hp>0?target.hp:0);
  const aoe=activatesAoe(cards,ctx,mode);
  const cost=formulaCost(tokens,combat.mulDiscount,aoe);
  const banned=blockedOperator(combat,ctx.opsUsed);
  if(banned)return {canCast:false,evalRes,ctx,...cost,reason:'봉인된 연산자: '+banned};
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


  const plan=planEffects(combat,runState,ctx,mode,cards);
  const shared={ap:runState.relics.includes('gauss_sequence')&&ctx.hasConsecutive&&!combat.gaussUsedThisTurn?1:0,shield:runState.relics.includes('euler_identity')&&ctx.hasZeroAndOne?10:0,draw:runState.relics.includes('euler_identity')&&ctx.hasZeroAndOne?1:0,heal:ctx.isFibonacci&&runState.relics.includes('golden_compass')&&combat.fibDrawCountThisTurn<2?Math.min(3,runState.maxHp-runState.hp):0};
  const previewCommon={shared,plan,addCount:combat.turnAddCount+ctx.opsUsed.filter(o=>o==='+').length};
  if (ctx.isZero && runState.relics.includes('zero_stone') && !combat.zeroUsedThisTurn && !plan.penalty) {
    return {
      canCast: !combat.zeroUsedThisTurn,
      evalRes,
      ctx,
      isZeroMode: true,
      ...cost,
      ...previewCommon,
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
      ...previewCommon,
      badges
    };
  }

  // Attack mode
  if (!target || target.hp <= 0) {
    return { canCast: false, evalRes, ctx, reason: '공격할 대상을 선택하세요' };
  }

  const targets=aoe?combat.enemies.map((enemy,index)=>({enemy,index})).filter(x=>x.enemy.hp>0):[{enemy:target,index:targetIndex}];
  const hits=targets.map(({enemy,index})=>{
    const local=analyzeFormulaContext(tokens,evalRes,enemy.hp);
    const base=calculateAttackDamage(local,enemy,runState,combat.turn);
    const total=(base.finalDamage+plan.damage+(combat.nextAttack||0))*(aoe?.6:1);
    const hit=planEnemyHit(enemy,local,combat,total,{aoe,penalty:plan.penalty,pierces:base.piercesShield,qed:local.isQED&&runState.relics.includes('qed_seal')});
    return {...hit,index,ctx:local,finalDamage:hit.damage,piercesShield:hit.pierces,isQED:hit.qed,badges:[...base.badges,...hit.badges]};
  });
  const first=hits.find(h=>h.index===targetIndex)||hits[0];
  const badges=[...plan.badges,...(aoe?['광역 60% · 대상별 피해',...hits.map(h=>combat.enemies[h.index].name+': HP -'+h.hpLoss+(h.badges.length?' · '+h.badges.join(', '):''))]:first.badges)];
  if(combat.nextAttack)badges.push('공수 연계 +'+combat.nextAttack);
  const squareShield=ctx.isSquare&&runState.relics.includes('pythagoras_tablet')&&hits.some(h=>combat.enemies[h.index].hp>h.hpLoss)?6:0;
  return {canCast:true,evalRes,ctx,...first,...cost,...previewCommon,squareShield,hits,badges};
}

export function calculateAttackDamage(ctx,enemy,runState,turnNumber){
 let dmg=scaledPower(ctx.value),piercesShield=false;const badges=[];
 if(ctx.value>20)badges.push('기본 위력 점감 '+Math.round(dmg*10)/10);
 if(ctx.isPrime&&runState.relics.includes('prime_blade')){dmg*=1.25;piercesShield=true;badges.push('소수 칼날 ×1.25');}
 if(ctx.isPrime&&runState.relics.includes('eratosthenes_sieve')){dmg*=1.45;badges.push('에라토스테네스 ×1.45');}
 if(runState.relics.includes('fermat_margin')&&ctx.opsUsed.some(o=>o==='^'||o==='!')){dmg+=12;badges.push('페르마 +12');}
 if(enemy.vulnTurns>0){dmg*=1.5;badges.push('취약 ×1.5');}
 return {finalDamage:Math.max(0,Math.round(dmg)),piercesShield,badges};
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

  const spentFactorial=tokens.some(t=>t.type==='postfix'&&t.op==='!');
  if(spentFactorial){delete combat.opCharges['!'];delete runState.operators['!'];}

  // Move used hand cards to discard
  const usedCardIds = new Set(tokens.filter((t) => t.type === 'num').map((t) => t.cardId));
  const kept = [];
  for (const card of combat.hand) {
    if (usedCardIds.has(card.uid)) {
      if(!card.noise)combat.discardPile.push(card);
    } else {
      kept.push(card);
    }
  }
  combat.hand = kept;
  combat.stats.formulasCast += 1;

  const { ctx } = preview;
  const events = [];
  if(spentFactorial)events.push('팩토리얼 룬 소멸 · 새로 획득하기 전까지 사용 불가');
  if(mode==='attack'&&!preview.isZeroMode)combat.nextAttack=0;
  applyEffectPlan(combat,preview.plan,rng,drawCards);
  combat.turnFormulaCount++;combat.turnMaxResult=Math.max(combat.turnMaxResult,ctx.value);combat.turnAddCount+=ctx.opsUsed.filter(o=>o==='+').length;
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

  // Apply formula-wide proof conditions once, not once per target.
  for(const enemy of combat.enemies)if(mode==='guard'||preview.isZeroMode||ctx.value<=1)applyNonAttackProof(enemy,ctx,mode,events);
  if (preview.isZeroMode) {
    combat.zeroUsedThisTurn = true;
    combat.playerShield += 6;
    combat.ap += 1;
    drawCards(combat, 1, rng);
    const msg = `⚖️ 영원소 명상 [${formatTokensText(tokens)} = 0]: 방어도 +6, AP +1, 드로우 +1`;
    combat.logs.unshift(msg,...events);combat.lastCastEvents=[msg,...events];
    return { ok: true, events: [msg, ...events], isZero: true };
  }

  if (mode === 'guard') {
    combat.playerShield += preview.shieldGain;
    const msg = `🛡️ 방어 연성 [${formatTokensText(tokens)} = ${ctx.value}]: 방어도 +${preview.shieldGain}`;
    combat.logs.unshift(msg,...events);combat.lastCastEvents=[msg,...events];
    return { ok: true, events: [msg, ...events], shieldGain: preview.shieldGain };
  }

  let pythagoras=false,totalDamage=0,anyQed=false;
  for(const h of preview.hits){
   const enemy=combat.enemies[h.index];
   const oldShield=enemy.shield;
   Object.assign(enemy,h.changes);
   if(enemy.shield!==oldShield)rememberShieldChange(enemy,enemy.shield-oldShield,h.badges.filter(b=>b.includes('방어도')).join(' / ')||'고유 기믹',combat.turn,events);
   if(h.clearShield)changeEnemyShield(enemy,-enemy.shield,h.badges.filter(b=>/파괴|해제/.test(b)).join(' / ')||'방벽 파괴',combat.turn,events);
   if(!h.pierces&&!h.qed)changeEnemyShield(enemy,-h.damage,'공격 피해 흡수',combat.turn,events);
   enemy.hp=Math.max(0,enemy.hp-h.hpLoss);
   totalDamage+=h.hpLoss;
   combat.stats.maxSingleDamage=Math.max(combat.stats.maxSingleDamage,h.hpLoss);
   runState.bestDamage=Math.max(runState.bestDamage,h.hpLoss);
   if(h.qed){anyQed=true;combat.stats.qedKills++;runState.totalQedKills++;runState.gold+=20;combat.ap++;events.push('Q.E.D. 정확 처치: 골드 +20, AP +1');}
   if(h.reflect>0){dealDamageToPlayer(combat,runState,h.reflect);events.push(enemy.name+' 반사 피해 '+h.reflect);}
   if(h.apDrain){const lost=Math.min(combat.ap,h.apDrain);combat.ap-=lost;events.push(enemy.name+' 공명 강탈: AP -'+lost);}
   if(enemy.hp>0){
    if(h.ctx.isDivisor&&runState.relics.includes('divisor_chain'))enemy.weakTurns=Math.max(enemy.weakTurns,2);
    if(h.ctx.isSquare&&runState.relics.includes('pythagoras_tablet'))pythagoras=true;
    if(updateBossPhase(enemy,combat,rng))events.push(enemy.name+' '+enemy.phase+'페이즈 진입'+(enemy.staggerTurn===combat.turn?' · 이번 공격 피해 75% 감소':''));
    enemy.intent=computeNextIntent(enemy,combat.turn,rng);
   }
   events.push(enemy.name+': HP -'+h.hpLoss+(h.badges.length?' · '+h.badges.join(', '):''));
  }
  if(pythagoras)combat.playerShield+=6;
  const msg='['+formatTokensText(tokens)+' = '+ctx.value+'] '+(preview.aoe?'광역 ':'')+'총 HP 피해 '+totalDamage;
  combat.logs.unshift(msg,...events);combat.lastCastEvents=[msg,...events];
  const alive=combat.enemies.findIndex(e=>e.hp>0);
  if(runState.hp<=0){combat.finished=true;combat.victory=false;}
  else if(alive===-1){combat.finished=true;combat.victory=true;}
  else if(combat.enemies[targetIndex].hp<=0)combat.targetIndex=alive;
  return {ok:true,events:[msg,...events],isQED:anyQed,damage:totalDamage,playerDead:runState.hp<=0};
}

export function endPlayerTurn(combat, runState, rng) {
  if (combat.finished) return { playerDead: false, events: [] };

  // Snapshot unused cards before normal discard. The bonus does not retain cards.
  const savedAp=handSavingBonus(combat.hand.length);
  // Discard remaining hand
  while (combat.hand.length > 0) {
    combat.discardPile.push(combat.hand.pop());
  }

  const events = [];
  if(combat.poison>0){const amount=combat.poison;runState.hp=Math.max(0,runState.hp-amount);combat.poison--;events.push('독: HP -'+amount+' (방어 무시)');}
  if(combat.addMark>0&&combat.turnAddCount>=3){dealDamageToPlayer(combat,runState,combat.addMark);events.push('덧셈 저주: '+combat.addMark+' 피해 (덧셈 '+combat.turnAddCount+'회)');}
  combat.addMark=0;combat.turnAddCount=0;
  if(runState.hp<=0){combat.finished=true;combat.victory=false;combat.lastTurnEvents=events;return {playerDead:true,events};}

  // Enemy actions
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    const intent=enemy.intent;
    const action=enemyActionNumbers(enemy,combat.turn);
    const allies=combat.enemies.filter(e=>e.hp>0&&e!==enemy);
    if(intent.type==='support'){const ally=allies.sort((a,b)=>a.shield-b.shield)[0]||enemy;changeEnemyShield(ally,intent.shield,enemy.name+' 지원',combat.turn,events);}
    else if(intent.type==='buff'){const ally=allies[0]||enemy;ally.rampBonus+=1;ally.intent=computeNextIntent(ally,combat.turn,rng);events.push(enemy.name+' 아군 공격력 +1');}
    else if(intent.type==='shield'){changeEnemyShield(enemy,intent.shield,'자신 방어 행동',combat.turn,events);}
    else {
      const hits=action.hits;
      if(intent.dmg>0){const incoming=action.each;for(let h=0;h<hits;h++)dealDamageToPlayer(combat,runState,incoming);events.push(enemy.name+' 공격 '+incoming+'×'+hits);}
      if(intent.shield)changeEnemyShield(enemy,intent.shield,'공격과 함께 방어',combat.turn,events);
      if(intent.type==='noise_attack'){combat.discardPile.push({uid:'noise-'+combat.turn+'-'+enemy.uid,value:-3,tag:'교란',kind:'curse',noise:true,note:'0 이상의 수식에 사용하면 전투 중 소멸',tweakDelta:0});events.push(enemy.name+' 교란 카드(-3) 생성');}
    }
    if(intent.poison){combat.poison=Math.min(9,combat.poison+intent.poison);events.push(enemy.name+' 독 '+intent.poison+' 부여 (다음 턴 종료부터)');}
    if(intent.addMark){combat.markNext=Math.min(6,combat.markNext+intent.addMark);events.push(enemy.name+' 덧셈 저주 '+intent.addMark+' 부여 (다음 턴 3회 이상 사용 시)');}
    if(enemy.id==='square_gargoyle'){if(!enemy.skipArmor)changeEnemyShield(enemy,6,'기하 장갑: 행동 후',combat.turn,events);else events.push(enemy.name+' 기하 장갑 차단: 방어도 획득 없음');}
    if(enemy.id==='fibonacci_hydra'){const fib=[1,1,2,3,5,8,13];enemy.rampBonus+=fib[Math.min(enemy.hydraStep,fib.length-1)];enemy.hydraStep++;}
    if(enemy.id==='exponent_demon')enemy.rampBonus+=1+Math.min(combat.turn,3);
    if(enemy.id==='modulo_sentinel'&&combat.turn%2===0){changeEnemyShield(enemy,15,'합동 방패: 짝수 턴',combat.turn,events);enemy.modRem=Math.floor(rng()*5);events.push(enemy.name+' 새 합동 조건: 나머지 '+enemy.modRem);}
    if(enemy.id==='omega_compound_lich'&&enemy.phase===1){if(!enemy.regenStopped){const heal=Math.ceil(enemy.hp*.1);enemy.hp=Math.min(enemy.maxHp,enemy.hp+heal);events.push(enemy.name+' 복리 회복 '+heal);}enemy.rampBonus++;}
    enemy.skipArmor=false;enemy.actionWeak=false;enemy.reducedHits=0;enemy.guardSeen=false;enemy.attackSeen=false;enemy.regenStopped=false;
    if (enemy.weakTurns > 0) enemy.weakTurns -= 1;
    if (enemy.vulnTurns > 0) enemy.vulnTurns -= 1;

    if (runState.hp <= 0) {
      combat.lastTurnEvents=events;
      combat.finished = true;
      combat.victory = false;
      return { playerDead: true, events };
    }
  }

  // End-turn passives are evaluated after surviving enemy actions.
  applyEndTurnEffects(combat,runState,events);
  // Advance turn
  combat.turn += 1;
  combat.lastTurnEvents=[...events];combat.addMark=combat.markNext;combat.markNext=0;
  combat.playerShield = 0;
  combat.ap = combat.maxAp + combat.nextAp + savedAp;
  if(savedAp)events.push('손패 절약: 다음 턴 AP +'+savedAp);
  combat.lastTurnEvents=[...events];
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
      enemy.drainUsed=false;if(enemy.id==='modulo_wraith')enemy.evadeReady=rng()<.25;
      if(enemy.id==='laplace_avatar'){const ops=Object.keys(combat.opCharges).filter(o=>combat.opCharges[o]>0);enemy.predicted=ops[Math.floor(rng()*ops.length)]||'+';}
      if(enemy.id==='omega_compound_lich'&&enemy.phase===2)chooseBan(enemy,combat,rng);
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
