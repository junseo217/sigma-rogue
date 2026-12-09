// Card passives, curses and equipable strategy effects. Preview is pure.
export const CARD_EFFECTS={
 add_guard:{name:'덧셈의 가호',condition:'add',action:'shield',amount:3,text:'덧셈 포함 수식: 방어도'},
 prime_draw:{name:'소수의 예언',condition:'prime',action:'nextDraw',amount:1,text:'소수 결과: 다음 턴 드로우'},
 even_guard:{name:'짝수의 장벽',condition:'evenGuard',action:'shield',amount:4,text:'짝수 방어 수식: 방어도'},
 add_attack:{name:'가법의 검',condition:'onlyAddAttack',action:'damage',amount:4,text:'덧셈만 사용한 공격 수식: 피해'},
 small_draw:{name:'작은 수의 지혜',condition:'small',action:'nextDraw',amount:1,text:'결과 1~5: 다음 턴 드로우'},
 guard_link:{name:'공수의 전환',condition:'guard',action:'nextAttack',amount:3,text:'방어 수식: 이번 턴 다음 공격 피해'},
 repeat_draw:{name:'연산의 순환',condition:'repeat',action:'draw',amount:1,text:'직전 수식과 같은 결과: 드로우'},
 sub_charge:{name:'연산 축적',condition:'smallSub',action:'nextMul',amount:1,text:'뺄셈 포함 1~3 결과: 다음 턴 곱셈 충전'},
 add_discount:{name:'기초의 정리',condition:'onlyAdd',action:'discount',amount:1,text:'덧셈 전용 수식: 이번 턴 다음 곱셈 AP 할인'},
 inverse_draw:{name:'역산의 원리',condition:'inverseOne',action:'nextDraw',amount:2,text:'나눗셈 포함 결과 1: 다음 턴 드로우'},
 unit_breath:{name:'단위의 숨결',condition:'unit',action:'ap',amount:1,text:'결과가 1이면 즉시 AP 획득'},
 insight_draw:{name:'차분의 통찰',condition:'smallSub',action:'draw',amount:2,text:'뺄셈 포함 결과 1~3이면 즉시 드로우'},
 modest_draw:{name:'소수의 단서',condition:'smallPrime',action:'draw',amount:1,text:'결과 2, 3, 5이면 즉시 드로우'},
 balance_breath:{name:'균형의 호흡',condition:'smallEvenGuard',action:'ap',amount:1,text:'방어 수식 결과가 2 또는 4이면 즉시 AP 획득'},
 quotient_breath:{name:'항등의 발상',condition:'easyIdentity',action:'ap',amount:1,text:'결과 0 또는 나눗셈 포함 결과 1~5: 즉시 AP 획득'},
 square_insight:{name:'제곱의 직관',condition:'smallSquare',action:'draw',amount:2,text:'결과가 4 또는 9이면 즉시 드로우'},
 watch_add:{name:'가법의 서약',condition:'add',action:'shield',amount:3,text:'사용 후 이번 턴 첫 덧셈 수식: 방어도',duration:'turn'}
};
export const AOE_TEXT={add:'덧셈을 포함한 공격 수식을 사용하면',even:'공격 수식의 결과가 짝수이면',diverse:'공격 수식에 서로 다른 연산자를 2종 이상 사용하면',always:'공격 수식에 사용하면'};
export function activatesAoe(cards,ctx,mode){return mode==='attack'&&ctx.value>0&&cards.some(c=>c.aoe==='always'||c.aoe==='add'&&ctx.opsUsed.includes('+')||c.aoe==='even'&&ctx.isEven||c.aoe==='diverse'&&new Set(ctx.opsUsed).size>=2);}
export const CURSES={
 aoe_mul_penalty:{name:'확산의 저주',condition:'multiply',amount:5,text:'곱셈 포함 수식 최종 피해/기본 방어도 -5'},
 add_penalty:{name:'가법의 저주',condition:'add',amount:5,text:'덧셈 포함 수식 최종 피해/기본 방어도 -5'},
 mul_penalty:{name:'곱셈의 저주',condition:'multiply',amount:6,text:'곱셈 포함 수식 최종 피해/기본 방어도 -6'},
 sealed_power:{name:'봉인된 지수',condition:'strongOp',amount:8,locked:true,text:'곱셈·거듭제곱·팩토리얼 포함 수식 최종 피해/기본 방어도 -8 (해주 불가)'}
};
export const STRATEGIES={
 additive:{name:'가법주의',condition:'onlyAdd',action:'shield',amount:4,text:'턴당 첫 덧셈 전용 수식: 방어도 +4'},
 prime_study:{name:'소수 연구',condition:'prime',action:'nextDraw',amount:1,text:'턴당 첫 소수 결과: 다음 턴 드로우 +1'},
 restraint:{name:'절제의 미학',condition:'small',action:'nextAp',amount:1,text:'턴당 첫 1~5 결과: 다음 턴 AP +1'},
 diversity:{name:'연산 다양성',condition:'diverse',action:'shield',amount:6,text:'한 턴에 서로 다른 연산자 3종 사용 시 방어도 +6 (턴당 1회)'},
 symmetry:{name:'대칭성',condition:'repeat',action:'shield',amount:6,text:'직전 수식과 동일한 결과: 방어도 +6 (턴당 1회)'},
 sub_training:{name:'차분 연구',condition:'smallSub',action:'nextMul',amount:1,text:'턴당 첫 뺄셈 포함 1~3 결과: 다음 턴 곱셈 충전 +1'},
 additive_training:{name:'가법의 기초',condition:'onlyAdd',action:'discount',amount:1,text:'턴당 첫 덧셈 전용 수식: 이번 턴 다음 곱셈 AP -1'},
 inverse_training:{name:'역원의 연구',condition:'inverseOne',action:'nextDraw',amount:2,text:'턴당 첫 나눗셈 포함 결과 1: 다음 턴 드로우 +2'},
 patient_training:{name:'도약의 준비',endTurn:true,text:'수식을 1회 이상 발동하고 모든 결과가 10 미만인 턴 종료 시 다음 턴 AP +1'},
 sequence:{name:'수열 연구',condition:'increment',action:'draw',amount:1,text:'직전 결과보다 정확히 1 큰 결과: 드로우 +1 (턴당 1회)'}
};
function amount(e,level=0){if(e.action==='ap')return e.amount;return e.amount+(level||0)*(['shield','damage','nextAttack'].includes(e.action)?2:1);}
export function cardDescription(c){
 const bits=[];
 if(CARD_EFFECTS[c.effect]){const e=CARD_EFFECTS[c.effect];bits.push(e.text+' +'+amount(e,c.effectLevel)+' (이 카드로 턴당 1회)');}
 if(c.aoe)bits.push(AOE_TEXT[c.aoe]+', 선택한 적과 다른 모든 적에게 각각 단일 공격 위력의 60%를 가합니다. (AP 1 추가, 적별 방어·저항 적용)');
 if(CURSES[c.curse])bits.push('저주: '+CURSES[c.curse].text+' (사용할 때마다)');
 if(c.flex)bits.push('사용 전 카드 숫자를 1만큼 높이거나 낮출 수 있습니다.');
 return bits.join(' / ')||c.note||'일반 숫자 카드';
}
function match(condition,ctx,mode,combat){
 const ops=ctx.opsUsed;
 switch(condition){
  case 'add':return ops.includes('+');
  case 'multiply':return ops.includes('*');
  case 'strongOp':return ops.some(o=>['*','^','!'].includes(o));
  case 'smallSub':return ops.includes('-')&&ctx.value>=1&&ctx.value<=3;
  case 'inverseOne':return ops.includes('/')&&ctx.value===1;
  case 'easyIdentity':return ctx.value===0||(ops.includes('/')&&ctx.value>=1&&ctx.value<=5);
  case 'prime':return ctx.isPrime;
  case 'fib':return ctx.isFibonacci;
  case 'square':return ctx.isSquare;
  case 'evenGuard':return ctx.isEven&&mode==='guard';
  case 'onlyAddAttack':return mode==='attack'&&ops.length>0&&ops.every(x=>x==='+');
  case 'onlyAdd':return ops.length>0&&ops.every(x=>x==='+');
  case 'small':return ctx.value>=1&&ctx.value<=5;
  case 'unit':return ctx.value===1;
  case 'smallEvenGuard':return mode==='guard'&&(ctx.value===2||ctx.value===4);
  case 'smallSquare':return ctx.value===4||ctx.value===9;
  case 'smallPrime':return ctx.isPrime&&ctx.value<=5;
  case 'guard':return mode==='guard'&&ctx.value>0;
  case 'repeat':return combat.lastResult!==null&&combat.lastResult===ctx.value;
  case 'increment':return combat.lastResult!==null&&ctx.value===combat.lastResult+1;
  case 'diverse':return new Set([...(combat.turnOps||[]),...ops]).size>=3;
  default:return false;
 }
}
const RELIC_EFFECTS={
 sub_abacus:{name:'차분의 주판',condition:'smallSub',action:'nextMul',amount:1},
 addition_lens:{name:'가법의 렌즈',condition:'onlyAdd',action:'discount',amount:1},
 inverse_key:{name:'역원의 열쇠',condition:'inverseOne',action:'nextDraw',amount:2},
 prime_oracle:{name:'소수의 예언서',condition:'prime',action:'nextDraw',amount:1},
 additive_shield:{name:'덧셈의 수호석',condition:'add',action:'shield',amount:3},
 fibonacci_scroll:{name:'피보나치 두루마리',condition:'fib',action:'draw',amount:1},
 square_charm:{name:'제곱의 부적',condition:'square',action:'shield',amount:5}
};
export function planEffects(combat,run,ctx,mode,cards){
 const p={damage:0,shield:0,draw:0,ap:0,nextDraw:0,nextAp:0,nextAttack:0,nextMul:0,discount:0,penalty:0,used:[],watch:[],badges:[]};
 const candidates=new Map((combat.effectWatches||[]).map(c=>[c.uid,c]));
 for(const card of cards){
  const e=CARD_EFFECTS[card.effect];if(e){candidates.set(card.uid,card);if(e.duration==='turn')p.watch.push(card);}
  const curse=CURSES[card.curse];if(curse&&match(curse.condition,ctx,mode,combat)){p.penalty+=curse.amount;p.badges.push(curse.name+' -'+curse.amount);}
 }
 function add(key,e,level=0){
  if((combat.effectUsed||[]).includes(key)||!match(e.condition,ctx,mode,combat))return;
  const a=amount(e,level);p[e.action]+=a;p.used.push(key);p.badges.push(e.name+' +'+a);
 }
 for(const [uid,card] of candidates){const e=CARD_EFFECTS[card.effect];if(e)add('card:'+uid,e,card.effectLevel);}
 for(const id of new Set((run.equippedStrategies||[]).slice(0,3))){const e=STRATEGIES[id];if(e&&!e.endTurn)add('strategy:'+id,e);}
 for(const id of run.relics){const e=RELIC_EFFECTS[id];if(e)add('relic:'+id,e);}
 return p;
}
export function applyEffectPlan(combat,p,rng,drawCards){
 combat.effectUsed.push(...p.used);
 for(const card of p.watch)if(!combat.effectWatches.some(c=>c.uid===card.uid))combat.effectWatches.push(card);
 combat.playerShield+=p.shield;combat.ap+=p.ap;combat.nextDraw+=p.nextDraw;combat.nextAp+=p.nextAp;combat.nextAttack+=p.nextAttack;combat.nextMul+=p.nextMul;combat.mulDiscount+=p.discount;
 if(p.draw)drawCards(combat,p.draw,rng);
}
export function enchantCost(card,action){
 if(action==='cleanse')return card.curse&&!CURSES[card.curse]?.locked?25+Math.abs(card.value)*3:null;
 if(action==='enhance')return CARD_EFFECTS[card.effect]&&CARD_EFFECTS[card.effect].action!=='ap'&&(card.effectLevel||0)<1?20+Math.abs(card.value)*3:null;
 if(action==='enchant')return !card.effect&&!card.aoe?15+Math.abs(card.value)*4:null;
 return null;
}
export function applyEnchant(card,action,effect){
 if(enchantCost(card,action)===null)return false;
 if(action==='cleanse'){delete card.curse;if(card.kind==='curse')card.kind=card.effect||card.aoe?'special':card.flex?'flex':'standard';card.tag=card.effect?CARD_EFFECTS[card.effect].name:card.aoe?card.tag:card.flex?'유연 ±1':'기본';}
 if(action==='enhance')card.effectLevel=1;
 if(action==='enchant'){if(!CARD_EFFECTS[effect])return false;card.effect=effect;card.effectLevel=0;card.kind=card.curse?'curse':'special';card.tag=CARD_EFFECTS[effect].name;}
 return true;
}

// End-turn triggers require at least one completed formula.
export function applyEndTurnEffects(combat,run,events){
 if(!combat.turnFormulaCount||combat.turnMaxResult>=10)return;
 if(run.relics.includes('patience_hourglass')){combat.nextAp++;events.push('절제의 모래시계: 다음 턴 AP +1');}
 if((run.equippedStrategies||[]).slice(0,3).includes('patient_training')){combat.nextAp++;events.push('도약의 준비: 다음 턴 AP +1');}
}

export function generateEnchantOffers(rng,count=3){const pool=Object.keys(CARD_EFFECTS),out=[];while(pool.length&&out.length<count)out.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);return out;}
