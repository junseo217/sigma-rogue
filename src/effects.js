// Card passives, curses and equipable strategy effects. Preview is pure.
export const CARD_EFFECTS={
 add_guard:{name:'덧셈의 가호',condition:'add',action:'shield',amount:3,text:'덧셈 포함 수식: 방어도'},
 prime_draw:{name:'소수의 예언',condition:'prime',action:'nextDraw',amount:1,text:'소수 결과: 다음 턴 드로우'},
 even_guard:{name:'짝수의 장벽',condition:'evenGuard',action:'shield',amount:4,text:'짝수 방어 수식: 방어도'},
 add_attack:{name:'가법의 검',condition:'onlyAddAttack',action:'damage',amount:4,text:'덧셈만 사용한 공격 수식: 피해'},
 small_draw:{name:'작은 수의 지혜',condition:'small',action:'nextDraw',amount:1,text:'결과 1~5: 다음 턴 드로우'},
 guard_link:{name:'공수의 전환',condition:'guard',action:'nextAttack',amount:3,text:'방어 수식: 이번 턴 다음 공격 피해'},
 repeat_draw:{name:'연산의 순환',condition:'repeat',action:'draw',amount:1,text:'직전 수식과 같은 결과: 드로우'},
 watch_add:{name:'가법의 서약',condition:'add',action:'shield',amount:3,text:'사용 후 이번 턴 첫 덧셈 수식: 방어도',duration:'turn'}
};
export const CURSES={
 add_penalty:{name:'가법의 저주',condition:'add',amount:5,text:'덧셈 포함 수식 최종 피해/기본 방어도 -5'},
 mul_penalty:{name:'곱셈의 저주',condition:'multiply',amount:6,text:'곱셈 포함 수식 최종 피해/기본 방어도 -6'}
};
export const STRATEGIES={
 additive:{name:'가법주의',condition:'onlyAdd',action:'shield',amount:4,text:'턴당 첫 덧셈 전용 수식: 방어도 +4'},
 prime_study:{name:'소수 연구',condition:'prime',action:'nextDraw',amount:1,text:'턴당 첫 소수 결과: 다음 턴 드로우 +1'},
 restraint:{name:'절제의 미학',condition:'small',action:'nextAp',amount:1,text:'턴당 첫 1~5 결과: 다음 턴 AP +1'},
 diversity:{name:'연산 다양성',condition:'diverse',action:'shield',amount:6,text:'한 턴에 서로 다른 연산자 3종 사용 시 방어도 +6 (턴당 1회)'},
 symmetry:{name:'대칭성',condition:'repeat',action:'shield',amount:6,text:'직전 수식과 동일한 결과: 방어도 +6 (턴당 1회)'},
 sequence:{name:'수열 연구',condition:'increment',action:'draw',amount:1,text:'직전 결과보다 정확히 1 큰 결과: 드로우 +1 (턴당 1회)'}
};
function amount(e,level=0){return e.amount+(level||0)*(['shield','damage','nextAttack'].includes(e.action)?2:1);}
export function cardDescription(c){
 const bits=[];
 if(CARD_EFFECTS[c.effect]){const e=CARD_EFFECTS[c.effect];bits.push(e.text+' +'+amount(e,c.effectLevel)+' (턴당 1회)');}
 if(CURSES[c.curse])bits.push('저주: '+CURSES[c.curse].text);
 if(c.flex)bits.push('유연 ±1');
 return bits.join(' / ')||c.note||'일반 숫자 카드';
}
function match(condition,ctx,mode,combat){
 const ops=ctx.opsUsed;
 switch(condition){
  case 'add':return ops.includes('+');
  case 'multiply':return ops.includes('*');
  case 'prime':return ctx.isPrime;
  case 'fib':return ctx.isFibonacci;
  case 'square':return ctx.isSquare;
  case 'evenGuard':return ctx.isEven&&mode==='guard';
  case 'onlyAddAttack':return mode==='attack'&&ops.length>0&&ops.every(x=>x==='+');
  case 'onlyAdd':return ops.length>0&&ops.every(x=>x==='+');
  case 'small':return ctx.value>=1&&ctx.value<=5;
  case 'guard':return mode==='guard'&&ctx.value>0;
  case 'repeat':return combat.lastResult!==null&&combat.lastResult===ctx.value;
  case 'increment':return combat.lastResult!==null&&ctx.value===combat.lastResult+1;
  case 'diverse':return new Set([...(combat.turnOps||[]),...ops]).size>=3;
  default:return false;
 }
}
const RELIC_EFFECTS={
 prime_oracle:{name:'소수의 예언서',condition:'prime',action:'nextDraw',amount:1},
 additive_shield:{name:'덧셈의 수호석',condition:'add',action:'shield',amount:3},
 fibonacci_scroll:{name:'피보나치 두루마리',condition:'fib',action:'draw',amount:1},
 square_charm:{name:'제곱의 부적',condition:'square',action:'shield',amount:5}
};
export function planEffects(combat,run,ctx,mode,cards){
 const p={damage:0,shield:0,draw:0,nextDraw:0,nextAp:0,nextAttack:0,penalty:0,used:[],watch:[],badges:[]};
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
 for(const id of new Set((run.equippedStrategies||[]).slice(0,3))){const e=STRATEGIES[id];if(e)add('strategy:'+id,e);}
 for(const id of run.relics){const e=RELIC_EFFECTS[id];if(e)add('relic:'+id,e);}
 return p;
}
export function applyEffectPlan(combat,p,rng,drawCards){
 combat.effectUsed.push(...p.used);
 for(const card of p.watch)if(!combat.effectWatches.some(c=>c.uid===card.uid))combat.effectWatches.push(card);
 combat.playerShield+=p.shield;combat.nextDraw+=p.nextDraw;combat.nextAp+=p.nextAp;combat.nextAttack+=p.nextAttack;
 if(p.draw)drawCards(combat,p.draw,rng);
}
export function enchantCost(card,action){
 if(action==='cleanse')return card.curse?25+Math.abs(card.value)*3:null;
 if(action==='enhance')return CARD_EFFECTS[card.effect]&&(card.effectLevel||0)<1?25+Math.abs(card.value)*4:null;
 if(action==='enchant')return !card.effect?20+Math.abs(card.value)*5:null;
 return null;
}
export function applyEnchant(card,action,effect){
 if(enchantCost(card,action)===null)return false;
 if(action==='cleanse'){delete card.curse;if(card.kind==='curse')card.kind=card.effect?'special':card.flex?'flex':'standard';card.tag=card.effect?CARD_EFFECTS[card.effect].name:card.flex?'유연 ±1':'기본';}
 if(action==='enhance')card.effectLevel=1;
 if(action==='enchant'){if(!CARD_EFFECTS[effect])return false;card.effect=effect;card.effectLevel=0;card.kind=card.curse?'curse':'special';card.tag=CARD_EFFECTS[effect].name;}
 return true;
}
