// Enemy state and pure hit preview. UI uses the same plans as execution.
export const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
const strong=ctx=>ctx.opsUsed.some(o=>['*','^','!'].includes(o));
export function initEnemy(e,count,rng){
 e.phase=1;e.openingGuard=e.isBoss?0:([0,.35,.25,.15,.10][count]||.10);
 if(e.enhanced){e.openingGuard=.45;e.baseAtk+=3;e.shield+=8;}
 e.lastHit=null;e.lastPrime=null;e.blockOdd=true;e.seal=12;e.sieveSeals=2;e.primesSeen=[];
 e.proofSeals=['prime','square','terms'];e.skipArmor=false;e.hydraStep=0;e.guardSeen=false;e.attackSeen=false;e.predicted='+';e.banned=null;e.actionWeak=false;e.reducedHits=0;e.regenStopped=false;
 e.evadeReady=e.id==='modulo_wraith'&&rng()<.25;e.drainUsed=false;
 if(e.id==='prime_slime')e.shield+=8;
 if(e.id==='modulo_sentinel')e.modRem=Math.floor(rng()*5);
}
export function phaseBoundary(e){
 if(!e.isBoss)return 0;
 if(e.id==='omega_compound_lich')return e.phase===1?Math.ceil(e.maxHp*.7):e.phase===2?Math.ceil(e.maxHp*.3):0;
 return e.phase===1?Math.ceil(e.maxHp*.5):0;
}
export function updateBossPhase(e,combat,rng){
 const bound=phaseBoundary(e);if(!bound||e.hp>bound)return false;
 e.phase++;
 if(e.id==='omega_compound_lich'&&e.phase===2)chooseBan(e,combat,rng);
 if(e.id==='omega_compound_lich'&&e.phase===3){e.banned=null;e.proofSeals=['prime','square','terms'];}
 if(e.traitType==='power_boss'){e.rampBonus+=3;e.staggerTurn=combat.turn;}
 if(e.id==='sieve_sovereign')e.rampBonus+=2;
 return true;
}
export function chooseBan(e,combat,rng){
 const ops=Object.keys(combat.opCharges).filter(o=>combat.opCharges[o]>0);
 e.banned=ops.length?ops[Math.floor(rng()*ops.length)]:null;
}
export function blockedOperator(combat,ops){
 const boss=combat.enemies.find(e=>e.hp>0&&e.id==='omega_compound_lich'&&e.phase===2);
 return boss&&ops.includes(boss.banned)?boss.banned:null;
}
export function planEnemyHit(e,ctx,combat,base,opts={}){
 const p={damage:base,pierces:false,clearShield:false,changes:{},badges:[],reflect:0,apDrain:0,qed:false,qedBonus:false};
 let factor=1,penalty=0;
 const opening=combat.turn===1?e.openingGuard:0;
 const positive=ctx.value>0;
 // Only a relic activates QED; opening and bosses turn it into a damage bonus.
 if(opts.qed&&positive&&!opts.aoe&&!opts.penalty){
  if(!e.isBoss&&!opening){p.qed=true;p.damage=e.hp;p.pierces=true;p.badges.push('Q.E.D. 즉사');return finish();}
  p.qedBonus=true;p.pierces=true;p.damage+=e.isBoss?12:5;p.badges.push('Q.E.D. 관통 +'+(e.isBoss?12:5));
 }
 if(positive)switch(e.id){
  case 'prime_slime':if(ctx.isPrime){p.clearShield=true;p.badges.push('소수 방벽 파괴');}break;
  case 'parity_goblin':
   if(ctx.isOdd===e.blockOdd){p.reflect=2;p.badges.push('홀짝 반격: 반사 피해 2');}
   else{p.changes.blockOdd=!e.blockOdd;p.badges.push('홀짝 반전');}break;
  case 'divisor_bat':if(ctx.isDivisor){p.changes.actionWeak=true;p.badges.push('인수분해: 이번 행동 피해 -50%');}break;
  case 'modulo_sentinel':if(ctx.value%5===e.modRem){p.clearShield=true;p.changes.actionWeak=true;p.badges.push('합동 방패 해제');}break;
  case 'sieve_sovereign':
   if(e.phase===1){let seals=e.sieveSeals;if(ctx.isPrime&&!e.primesSeen.includes(ctx.value)&&seals>0){seals--;p.changes.primesSeen=[...e.primesSeen,ctx.value];p.changes.sieveSeals=seals;p.badges.push('소수 봉인 '+e.sieveSeals+'→'+seals);if(!seals)p.changes.actionWeak=true;}factor*=1-.35*seals;if(seals)p.badges.push('봉인 피해 감소 '+35*seals+'%');}
   else if(ctx.isPrime){if(ctx.value===e.lastPrime){factor*=.3;p.badges.push('반복 소수 저항 70%');}else{p.changes.lastPrime=ctx.value;p.changes.shield=Math.max(0,e.shield-5);p.badges.push('새로운 소수: 방어도 -5');}}break;
  case 'square_gargoyle':if(ctx.isSquare){p.clearShield=true;p.changes.skipArmor=true;p.badges.push('기하 장갑 파괴');}break;
  case 'fibonacci_hydra':if(ctx.isFibonacci){p.changes.rampBonus=0;p.changes.hydraStep=0;p.badges.push('수열 성장 초기화');}break;
  case 'modulo_wraith':
   if(e.evadeReady){p.changes.evadeReady=false;if(ctx.value%4!==3){factor=0;p.badges.push('위상 회피: 이번 공격 무효');}else p.badges.push('mod 4 = 3: 회피 관통');}
   if(factor>0&&e.lastHit!==null&&e.lastHit%4===ctx.value%4){p.changes.shield=e.shield+5;p.badges.push('같은 나머지: 방어도 +5');}break;
  case 'euclid_warden':{const seal=e.seal/gcd(e.seal,ctx.value);p.changes.seal=seal;if(seal>1)factor*=.5;if(e.seal!==seal)p.badges.push('봉인 '+e.seal+'→'+seal);if(e.seal>1&&seal===1){p.clearShield=true;p.changes.vulnTurns=Math.max(2,e.vulnTurns);p.badges.push('봉인 해제 · 취약');}break;}
  case 'pascal_colossus':
   if(e.phase===1){if(ctx.termCount===1)factor*=.6;else if(ctx.termCount>=3){factor*=1.25;p.changes.reducedHits=1;p.badges.push('3장 조합: 피해 +25%, 연타 -1');}}
   else if(!e.attackSeen&&!e.guardSeen){factor*=.4;p.badges.push('공수 역전: 첫 공격 60% 감소');}p.changes.attackSeen=true;break;
  case 'exponent_demon':{let ramp=e.rampBonus;if(strong(ctx))ramp+=3;if(ctx.value<=5&&ctx.opsUsed.some(o=>o==='-'||o==='/'))ramp=Math.max(0,ramp-4);if(ramp!==e.rampBonus){p.changes.rampBonus=ramp;p.badges.push('폭주 '+e.rampBonus+'→'+ramp);}break;}
  case 'prime_sentinel_3':if(e.lastHit>=2&&ctx.value>=2&&gcd(e.lastHit,ctx.value)===1){factor*=1.25;p.badges.push('서로소 피해 +25% · AP 강탈 면제');}else if(!e.drainUsed){p.apDrain=1;}break;
  case 'laplace_avatar':if(ctx.opsUsed.includes(e.predicted)){factor*=.5;p.changes.shield=e.shield+5;p.badges.push('예측 적중: 피해 50% 감소');}else if(ctx.opsUsed.length&&!e.attackSeen){factor*=1.25;p.changes.attackSeen=true;p.badges.push('예측 회피: 피해 +25%');}break;
  case 'omega_compound_lich':if(e.phase===3){
    const seals=e.proofSeals.filter(s=>!(s==='prime'&&ctx.isPrime||s==='terms'&&ctx.termCount>=3));
    p.changes.proofSeals=seals;
    if(seals.length<e.proofSeals.length)p.badges.push('증명 봉인 '+e.proofSeals.length+'→'+seals.length);
    factor*=1-.25*seals.length;
    if(seals.length===e.proofSeals.length&&seals.length)p.reflect=3;
    if(e.proofSeals.length&&seals.length===0)p.changes.rampBonus=Math.max(0,e.rampBonus-4);
   }break;
 }
 if(positive)p.changes.lastHit=ctx.value;
 if(opening){factor*=1-opening;p.badges.push('선제 방호 '+Math.round(opening*100)+'%');}
 if(e.enhanced&&combat.turn>1){factor*=.85;p.badges.push('강화 장갑 15%');}
 p.damage=Math.max(0,Math.round(p.damage*factor-(opts.penalty||0)));
 return finish();
 function finish(){
  p.pierces=p.pierces||opts.pierces||false;
  if(p.qed){p.clearShield=true;p.hpLoss=e.hp;p.blocked=0;p.beforeResistance=e.hp;p.resistanceFactor=1;p.cursePenalty=0;return p;}
  const shield=p.clearShield?0:(p.changes.shield??e.shield);
  p.blocked=p.pierces?0:Math.min(p.damage,shield);const raw=p.damage-p.blocked;
  p.beforeResistance=base+(p.qedBonus?(e.isBoss?12:5):0);p.resistanceFactor=factor;p.cursePenalty=opts.penalty||0;
  p.hpLoss=Math.min(raw,Math.max(0,e.hp-phaseBoundary(e)));
  if(p.apDrain){if(p.hpLoss>0){p.changes.drainUsed=true;p.badges.push('공명 강탈: AP -1');}else p.apDrain=0;}
  if(e.id==='parity_goblin'&&p.damage<=0)p.reflect=0;
  if(p.hpLoss<raw)p.badges.push(phaseBoundary(e)>0?'페이즈 보호: 초과 피해 소실':'남은 HP까지만 피해');
  return p;
 }
}
export function applyNonAttackProof(e,ctx,mode,events){
 if(e.hp<=0)return;
 if(e.id==='pascal_colossus'&&mode==='guard'&&ctx.value>0)e.guardSeen=true;
 if(e.id==='omega_compound_lich'){
  if(e.phase===1&&ctx.value<=1)e.regenStopped=true;
  if(e.phase===3){
   const old=e.proofSeals.length;
   e.proofSeals=e.proofSeals.filter(s=>!(s==='square'&&mode==='guard'&&ctx.isSquare||s==='terms'&&ctx.termCount>=3));
   if(old>e.proofSeals.length)events.push('Ω 증명 봉인 '+old+'→'+e.proofSeals.length);
   if(old&&!e.proofSeals.length)e.rampBonus=Math.max(0,e.rampBonus-4);
  }
 }
}
export function enemyStatus(e,turn){
 const s=[];
 if(turn===1&&e.openingGuard)s.push('선제 방호 '+Math.round(e.openingGuard*100)+'%');
 if(e.enhanced)s.push('강화 장갑');
 if(e.depthAtk)s.push('고층 강화 · 공격 +'+e.depthAtk+' · 초기 방어 +'+e.depthShield);
 if(e.isBoss)s.push((e.traitType==='power_boss'?'화력형':'기믹형')+' · '+e.phase+'페이즈');
 switch(e.id){
 case 'parity_goblin':s.push((e.blockOdd?'홀수':'짝수')+' 공격에 반사 2');break;
 case 'modulo_sentinel':s.push('x mod 5 = '+e.modRem);break;
 case 'sieve_sovereign':s.push(e.phase===1?'소수 봉인 '+e.sieveSeals:'직전 소수 '+(e.lastPrime??'없음'));break;
 case 'euclid_warden':s.push('봉인 '+e.seal);break;
 case 'modulo_wraith':s.push('직전 나머지 '+(e.lastHit===null?'없음':e.lastHit%4));if(e.evadeReady)s.push('회피 준비 · mod 4 = 3으로 관통');break;
 case 'prime_sentinel_3':s.push('직전 결과 '+(e.lastHit??'없음'));s.push(e.drainUsed?'AP 강탈 사용됨':'AP 강탈 준비');break;
 case 'fibonacci_hydra':case 'exponent_demon':s.push('누적 공격 +'+e.rampBonus);break;
 case 'laplace_avatar':s.push('예측 '+e.predicted);break;
 case 'pascal_colossus':if(e.phase===2)s.push(e.guardSeen?'공수 역전 해제':'방어 선행 필요');break;
 case 'omega_compound_lich':if(e.phase===1)s.push(e.regenStopped?'회복 봉쇄':'회복 10%');if(e.phase===2)s.push('봉인 연산 '+e.banned);if(e.phase===3)s.push('증명 봉인: '+e.proofSeals.map(x=>({prime:'소수 공격',square:'제곱수 방어',terms:'3장 수식'}[x])).join(' / '));break;
 }
 if(e.actionWeak)s.push('이번 행동 피해 -50%');
 if(e.staggerTurn===turn)s.push('딜컷 경직 · 이번 공격 피해 75% 감소');
 return s;
}
