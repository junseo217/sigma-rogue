// Enemy state and pure hit preview. UI uses the same plans as execution.
export const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
const strong=ctx=>ctx.opsUsed.some(o=>['*','^','!'].includes(o));
export function initEnemy(e,count,rng){
 e.phase=1;e.openingGuard=e.isBoss?0:([0,.35,.25,.15,.10][count]||.10);
 if(e.enhanced){e.openingGuard=.45;e.baseAtk+=3;changeEnemyShield(e,8,'강화 장갑',1);}
 e.lastHit=null;e.lastPrime=null;e.blockOdd=true;e.seal=12;e.sieveSeals=2;e.primesSeen=[];
 e.proofSeals=['prime','square','terms'];e.skipArmor=false;e.hydraStep=0;e.guardSeen=false;e.attackSeen=false;e.predicted='+';e.banned=null;e.actionWeak=false;e.reducedHits=0;e.regenStopped=false;
 e.evadeReady=e.id==='modulo_wraith'&&rng()<.25;e.drainUsed=false;
 if(e.id==='prime_slime')changeEnemyShield(e,8,'소수 방벽',1);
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

// Actual shield changes only; pure previews cannot write the history.
export function rememberShieldChange(e,delta,reason,turn,events){
 if(!delta)return;
 const entry={turn,delta,reason,after:e.shield};
 (e.shieldHistory??=[]).unshift(entry);e.shieldHistory=e.shieldHistory.slice(0,16);
 if(events)events.push(e.name+' 방어도 '+(delta>0?'+':'')+delta+' ('+reason+') · 현재 '+e.shield);
}
export function changeEnemyShield(e,delta,reason,turn,events){
 const before=e.shield;e.shield=Math.max(0,before+delta);
 rememberShieldChange(e,e.shield-before,reason,turn,events);
}
export function enemyActionNumbers(e,turn){
 const i=e.intent||{},factor=(e.weakTurns>0?.65:1)*(e.actionWeak?.5:1)*(e.staggerTurn===turn?.25:1);
 const hits=i.type==='multi_attack'?Math.max(1,i.hits-e.reducedHits):1;
 const each=Math.max(0,Math.round((i.dmg||0)*factor));
 return {factor,hits,each,total:each*hits};
}

export function describeEnemy(e,c){
 const turn=c.turn,active=[],passives=[],advice=[],res=[];
 const add=(name,value,detail,kind='buff')=>active.push({name,value,detail,kind});
 const rule=(name,detail)=>passives.push({name,detail});
 const resist=(condition,multiplier)=>res.push({condition,multiplier});
 let baseFactor=1;
 if(turn===1&&e.openingGuard){baseFactor*=1-e.openingGuard;add('선제 방호',Math.round(e.openingGuard*100)+'% 감소','첫 턴에만 받는 피해 감소.');}
 if(e.enhanced){rule('강화 개체','첫 턴 선제 방호 45%, 2턴 이후 받는 피해 15% 감소. 시작 방어도 +8, 공격력 +3.');if(turn>1){baseFactor*=.85;add('강화 장갑','15% 감소','2턴부터 지속.');}}
 if(e.depthAtk||e.hpScale>1)add('고층 강화','공격 +'+(e.depthAtk||0),'초기 방어도 +'+(e.depthShield||0)+' · 최대 HP 배율 '+Math.round((e.hpScale||1)*100)+'%');
 if(e.rampBonus)add('누적 공격 강화','+'+e.rampBonus,'기본 공격력에 합산.');
 if(e.weakTurns>0)add('약화',e.weakTurns+'턴','주는 공격 피해 35% 감소. 적 행동 후 1턴 감소.','debuff');
 if(e.vulnTurns>0)add('취약',e.vulnTurns+'턴','받는 공격 위력 50% 증가. 적 행동 후 1턴 감소.','debuff');
 if(e.actionWeak)add('행동 약화','50% 감소','이번 적 턴에 주는 공격 피해 절반.','debuff');
 if(e.staggerTurn===turn)add('페이즈 경직','75% 감소','이번 적 턴에 주는 공격 피해 75% 감소.','debuff');
 if(e.reducedHits)add('연타 감소','−'+e.reducedHits+'회','이번 턴 연속 공격 횟수 감소 (최소 1회).','debuff');
 if(e.isBoss){const bound=phaseBoundary(e);rule('페이즈 보호',bound?'현재 '+e.phase+'페이즈 · HP '+bound+'에서 전환. 경계를 넘는 초과 HP 피해는 소실.':'최종 페이즈. 추가 HP 경계 없음.');}
 if(e.groupSize>1)rule('다수전 행동','전투 시작 인원수에 따라 공격·지원·방어 행동을 분담. 일반 공격 위력은 2인전 85%, 3인 이상 75%. 지원은 아군 방어도 +5 또는 공격력 +1, 자신 방어도 +4. 지원할 아군이 없으면 자신에게 적용.');
 switch(e.id){
 case 'prime_slime':rule('소수 방벽','시작 방어도 8. 양의 소수 공격으로 피해 계산 전 방어도 전부 파괴.');advice.push('2, 3, 5, 7, 11 등 소수 공격.');break;
 case 'parity_goblin':add('홀짝 반격',e.blockOdd?'홀수':'짝수','현재 조건과 같은 홀짝의 양수 공격이 양의 위력을 내면 반사 피해 2 (방어 가능).');rule('홀짝 반전','반대 홀짝의 양수 공격을 받으면 반격 조건 전환. 턴 번호 mod 3 = 2이면 덧셈 저주 2 부여.');advice.push('반격 조건과 반대 홀짝으로 공격.');break;
 case 'divisor_bat':rule('인수분해','공격 직전 HP의 진약수(1 제외)로 공격하면 이번 행동 피해 50% 감소. 턴 번호 mod 3 = 2이면 독 2 부여.');advice.push('현재 HP '+e.hp+'의 진약수: '+(Array.from({length:Math.max(0,e.hp-2)},(_,i)=>i+2).filter(x=>e.hp%x===0).join(', ')||'없음'));break;
 case 'null_imp':rule('산술 교란','짝수 턴 -3 교란 카드 1장을 버린 카드 더미에 생성. 단독이면 공격력보다 2 작은 피해(최소 1), 다수전이면 교란만. 0 이상의 유효한 수식에 교란 카드를 사용하면 전투 중 소멸.');advice.push('3 + (−3) 등으로 교란 카드 제거.');break;
 case 'modulo_sentinel':add('합동 조건','나머지 '+e.modRem,'공격 결과 mod 5가 이 값이면 방어도 전부 제거 및 이번 행동 피해 50% 감소.');rule('합동 방패','짝수 턴 행동 후 방어도 +15, 새 나머지 0~4 무작위 결정.');advice.push('공격 결과를 5로 나눈 나머지를 '+e.modRem+'로 맞추기.');break;
 case 'sieve_sovereign':
  rule('1페이즈 · 소수의 체','새로운 소수 결과 공격마다 봉인 1개를 피해 계산 전에 해제. 남은 봉인당 피해 35% 감소 (2개 70%, 1개 35%, 0개 0%). 마지막 해제 시 그 턴 공격 피해 절반.');
  rule('2페이즈 · 소수 적응','HP 50% 경계에서 공격력 +2. 직전에 사용한 소수와 같은 소수 공격은 70% 감소. 다른 소수는 피해 계산 전 방어도 최대 5 제거. 합성수는 이 저항 없음. 홀수 턴 공격 후 방어도 +8.');
  if(e.phase===1){add('소수 봉인',e.sieveSeals+'개 · '+35*e.sieveSeals+'% 감소','해제한 소수: '+(e.primesSeen.join(', ')||'없음'));resist('새 소수가 아닌 공격',1-.35*e.sieveSeals);resist('새 소수 공격',1-.35*Math.max(0,e.sieveSeals-1));advice.push('서로 다른 소수로 봉인 해제.');}else{add('소수 적응','직전 소수 '+(e.lastPrime??'없음'),'같은 소수 반복 피해 70% 감소.');if(e.lastPrime!==null)resist('직전 소수 '+e.lastPrime,.3);resist('다른 수',1);advice.push('다른 소수 또는 합성수 사용.');}break;
 case 'square_gargoyle':add('기하 장갑',e.skipArmor?'차단됨':'활성','행동 후 방어도 +6. 제곱수 공격으로 이번 획득 차단.',e.skipArmor?'debuff':'buff');rule('기하 장갑','양의 완전제곱수 공격은 기존 방어도 전부 파괴 및 이번 행동 후 방어 +6 차단. 아군 지원은 별도.');advice.push('1, 4, 9, 16, 25 등으로 공격.');break;
 case 'fibonacci_hydra':add('수열 성장','다음 +'+[1,1,2,3,5,8,13][Math.min(e.hydraStep,6)],'적 행동 후 공격력 누적 증가.');rule('수열 재생','행동 후 1, 1, 2, 3, 5, 8, 13(이후 13)씩 공격력 증가. 피보나치 공격으로 누적 공격력과 성장 단계 초기화. 3의 배수 턴에 독 3 부여.');advice.push('1, 2, 3, 5, 8, 13, 21 등으로 폭주 초기화.');break;
 case 'modulo_wraith':add('위상 회피',e.evadeReady?'준비 · 100% 무효':'비활성','매 턴 시작 25% 확률로 준비. 첫 양수 공격 무효화 후 소모. 결과 mod 4 = 3이면 관통.');add('직전 나머지',e.lastHit===null?'없음':String(e.lastHit%4),'같은 나머지의 공격을 받으면 공격 전에 방어도 +5.');rule('잔여의 저주','직전 양수 공격과 4로 나눈 나머지가 같고 이번 공격이 회피되지 않으면, 피해 계산 전에 방어도 5를 얻어 이번 공격부터 흡수.');if(e.evadeReady){resist('나머지 3이 아닌 첫 양수 공격',0);resist('나머지 3인 공격',1);}advice.push('직전 나머지와 다른 수로 공격. 회피 준비 중에는 3, 7, 11, 15 등 사용.');break;
 case 'euclid_warden':add('최대공약수 봉인',e.seal,'남은 봉인이 1보다 크면 피해 50% 감소.');rule('봉인 해제','초기 봉인 12. 공격마다 새 봉인 = 기존 봉인 ÷ gcd(기존 봉인, 결과). 새 봉인이 1이면 방어도 제거 및 취약 2턴 부여. 취약 +50%는 이후 공격부터.');if(e.seal>1){resist('봉인이 남는 공격',.5);resist('이번 공격으로 봉인을 1로 만드는 경우',1);}advice.push('현재 봉인 '+e.seal+'의 배수 또는 공약수로 공격.');break;
 case 'pascal_colossus':rule('1페이즈 · 조합','숫자 카드 1장 공격 위력 40% 감소, 2장은 정상, 3장 이상은 25% 증가 및 이번 턴 연타 1회 감소.');rule('2페이즈 · 공수 전환','HP 50% 이하. 양수 방어 수식을 먼저 사용하지 않으면 매 턴 첫 양수 공격 위력 60% 감소. 이후 공격에는 미적용.');rule('행동 순서','홀수 턴 2연타(공격력의 55%씩 올림), 짝수 턴 공격과 방어도 +10.');if(e.phase===1){resist('숫자 1장',.6);resist('숫자 2장',1);resist('숫자 3장 이상',1.25);advice.push('3장 이상 수식으로 공격.');}else{add('공수 역전',e.guardSeen?'방어 선행 완료':e.attackSeen?'첫 공격 완료':'방어 선행 필요','방어 없이 첫 공격 시 60% 감소.');if(!e.guardSeen&&!e.attackSeen)resist('방어 없는 첫 공격',.4);resist('방어 선행 또는 후속 공격',1);advice.push('공격 전에 양수 방어 수식 사용.');}break;
 case 'exponent_demon':rule('지수적 폭주','행동 후 공격력 +1+min(턴,3). 곱셈·거듭제곱·팩토리얼 포함 양수 공격을 받으면 즉시 공격력 +3. 뺄셈·나눗셈 포함 결과 1~5 공격은 누적 공격력 −4(최소 0).');advice.push('작은 뺄셈·나눗셈으로 공격력 감소.');break;
 case 'prime_sentinel_3':add('공명 강탈',e.drainUsed?'소모됨':'준비','턴당 첫 HP 피해를 받으면 AP 최대 1 제거. 서로소 조건 만족 시 면제.');add('직전 공격 결과',e.lastHit??'없음','서로소 판정 기준.');rule('서로소 공략','직전과 현재 공격 결과가 모두 2 이상이고 최대공약수가 1이면 위력 25% 증가 및 AP 강탈 면제. 방어도로 모두 흡수된 공격은 강탈 소모 없음.');if(e.lastHit>=2)resist('직전 결과와 서로소인 2 이상 수',1.25);advice.push('직전 결과와 서로소인 수 선택.');break;
 case 'laplace_avatar':add('연산 예측',e.predicted,'해당 연산자 포함 양수 공격 위력 50% 감소 및 공격 직전 방어도 +5.');rule('미래 예측','첫 턴 + 예측, 이후 매 턴 사용 가능한 연산자 중 하나 예측. 예측 연산자를 포함하면 위력 50% 감소 및 방어 +5. 예측 연산자 없이 다른 연산자를 사용한 첫 공격은 25% 증가. 턴 mod 3 = 2에 덧셈 저주 2.');resist('예측 연산자 '+e.predicted+' 포함',.5);resist('예측 없는 첫 연산자 포함 공격',e.attackSeen?1:1.25);resist('단일 숫자 공격',1);advice.push('예측 연산자 '+e.predicted+' 피하기.');break;
 case 'omega_compound_lich':
  rule('1페이즈 · 무한 증식','HP 70% 경계까지. 행동 후 현재 HP 10% 올림 회복, 누적 공격력 +1. 결과 0 또는 1인 수식으로 이번 턴 회복 차단(공격/방어 모두).');
  rule('2페이즈 · 연산 봉쇄','HP 30% 경계까지. 진입 및 매 턴 시작 시 사용 가능한 연산자 하나 봉쇄. 봉쇄 연산자를 포함한 수식 발동 불가. 공격력의 50%씩 올림한 2연타.');
  rule('3페이즈 · 증명 봉인','소수 공격, 양의 제곱수 방어, 숫자 3장 이상 수식으로 각각 해제. 남은 봉인당 피해 25% 감소. 공격으로 새 봉인을 해제하지 못하면 반사 피해 3(방어 가능). 모두 해제 시 누적 공격력 −4(최소 0).');
  if(e.phase===1){add('복리 회복',e.regenStopped?'차단됨':'현재 HP 10%','이번 행동 후 회복 '+(e.regenStopped?0:Math.min(e.maxHp-e.hp,Math.ceil(e.hp*.1)))+' 예정.');advice.push('매 턴 0 또는 1 수식 사용.');}
  if(e.phase===2){add('연산 봉쇄',e.banned??'없음','해당 연산자를 포함하면 발동 불가.');advice.push('봉쇄 연산자 제외.');}
  if(e.phase===3){const names={prime:'소수 공격',square:'제곱수 방어',terms:'3장 이상 수식'};add('증명 봉인',e.proofSeals.length+'개 · '+25*e.proofSeals.length+'% 감소','남은 조건: '+(e.proofSeals.map(s=>names[s]).join(' / ')||'모두 해제'));resist('봉인 해제 없는 공격',1-.25*e.proofSeals.length);if(e.proofSeals.includes('prime')||e.proofSeals.includes('terms'))resist('봉인 1개 해제 공격',1-.25*Math.max(0,e.proofSeals.length-1));if(e.proofSeals.includes('prime')&&e.proofSeals.includes('terms'))resist('소수 + 3장으로 봉인 2개 해제',1-.25*Math.max(0,e.proofSeals.length-2));advice.push(...e.proofSeals.map(s=>'남은 조건: '+names[s]));}break;
 default:if(e.traitType==='power_boss'){rule('화력형 페이즈 전환','HP 50%에서 공격력 +3. 전환한 그 턴에 주는 공격 피해 75% 감소. 홀수 턴 공격력 +2 강공격, 짝수 턴 공격력 55%씩 올림한 2연타.');advice.push('HP 50% 경계와 남은 손패를 확인.');}
 }
 const action=enemyActionNumbers(e,turn),i=e.intent||{},actions=[];
 if(i.dmg>0)actions.push('공격 '+action.each+' × '+action.hits+' = '+action.total+' (플레이어 방어 적용 전)');
 if(i.type==='support')actions.push('방어도가 가장 낮은 생존 아군에게 방어도 +'+i.shield+' (없으면 자신)');
 if(i.type==='buff')actions.push('첫 생존 아군 공격력 +1 (없으면 자신)');
 if(i.type==='shield'||i.type==='shield_attack')actions.push('자신 방어도 +'+i.shield);
 if(i.type==='noise_attack')actions.push('버린 카드 더미에 −3 교란 카드 1장 추가');
 if(i.poison)actions.push('독 '+i.poison+' 부여 · 다음 플레이어 턴 종료부터 HP 피해');
 if(i.addMark)actions.push('덧셈 저주 '+i.addMark+' 부여 · 다음 턴 + 연산 3회 이상 시 피해');
 if(e.id==='square_gargoyle')actions.push(e.skipArmor?'기하 장갑 획득 차단됨':'행동 후 방어도 +6');
 if(e.id==='modulo_sentinel'&&turn%2===0)actions.push('행동 후 방어도 +15, 합동 조건 재설정');
 if(e.id==='fibonacci_hydra')actions.push('행동 후 공격력 +'+[1,1,2,3,5,8,13][Math.min(e.hydraStep,6)]);
 if(e.id==='exponent_demon')actions.push('행동 후 공격력 +'+(1+Math.min(turn,3)));
 if(e.id==='omega_compound_lich'&&e.phase===1)actions.push('행동 후 공격력 +1'+(e.regenStopped?' · 회복 차단':' · HP 10% 회복'));
 return {active,passives,advice,res,baseFactor,vulnerability:e.vulnTurns>0?1.5:1,action,actions,shieldHistory:e.shieldHistory||[],phaseLimit:phaseBoundary(e)};
}
export function describePlayer(c){
 const a=[];const add=(name,value,detail,kind='buff')=>a.push({name,value,detail,kind});
 if(c.poison)add('독',c.poison,'이번 턴 종료 시 방어 무시 HP 피해 '+c.poison+'. 이후 독 1 감소. 최대 9.','debuff');
 if(c.addMark)add('덧셈 저주',c.turnAddCount+'/3','이번 턴 유효한 수식에 + 연산 3회 이상 사용하면 종료 시 피해 '+c.addMark+' (방어 가능). 턴 종료 후 제거.','debuff');
 if(c.playerShield)add('방어도',c.playerShield,'피해를 먼저 흡수. 다음 플레이어 턴 시작 시 0.');
 if(c.nextAp)add('예약 AP','+'+c.nextAp,'다음 턴 시작 시 추가.');
 if(c.nextDraw)add('예약 드로우','+'+c.nextDraw,'다음 턴 추가 드로우, 손패 최대 9장.');
 if(c.nextMul)add('예약 곱셈 충전','+'+c.nextMul,'다음 턴 곱셈 사용 횟수 증가.');
 if(c.nextAttack)add('공수 연계','+'+c.nextAttack,'이번 턴 다음 공격 위력 증가.');
 if(c.mulDiscount)add('곱셈 할인',c.mulDiscount,'이번 턴 다음 곱셈 AP 비용 감소.');
 return a;
}
