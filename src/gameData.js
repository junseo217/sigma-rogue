// Core Game Definitions: Classes, Cards, Operators, Relics, Enemies, Floors, Events

export const PLAYER_CLASSES = [
  {
    id: 'arithmage',
    name: '아리스메이지',
    icon: '∑',
    hp: 62,
    gold: 60,
    desc: '균형 잡힌 수식 마법사. 기본 사칙연산과 안정적인 숫자 덱으로 출발합니다.',
    meta: 'HP 62 · 시작 덱 11장 · × 1회/턴',
    deck: [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7],
    operators: { '+': Infinity, '-': Infinity, '*': 1, '/': 1 },
    startRelic: 'abacus_core'
  },
  {
    id: 'prime_seeker',
    name: '소수 탐구자',
    icon: 'ℙ',
    hp: 54,
    gold: 50,
    desc: '소수(Prime) 공명에 특화된 학자. 소수 수식으로 방어를 뚫고 강력한 피해를 입힙니다.',
    meta: 'HP 54 · 소수 덱 · 에라토스테네스 유물',
    deck: [2, 2, 3, 3, 5, 5, 7, 6, 1, 4],
    operators: { '+': Infinity, '-': Infinity, '*': 1, '%': 2 },
    startRelic: 'eratosthenes_sieve'
  },
  {
    id: 'geo_architect',
    name: '기하 설계사',
    icon: '△',
    hp: 68,
    gold: 45,
    desc: '완전제곱수와 제곱근(√)을 다루는 방어형 술사. 0과 1의 조화를 활용합니다.',
    meta: 'HP 68 · √ 룬 보유 · 방어 특화',
    deck: [0, 1, 2, 3, 4, 4, 5, 6, 6, 9],
    operators: { '+': Infinity, '-': Infinity, '*': 1, 'sqrt': 1 },
    startRelic: 'pythagoras_tablet'
  }
];

export const OPERATOR_INFO = {
  '+': { symbol: '+', name: '덧셈', desc: '무제한 사용 가능' },
  '-': { symbol: '-', name: '뺄셈', desc: '무제한 사용 가능' },
  '*': { symbol: '×', name: '곱셈 룬', desc: '곱셈 1회당 AP +1, 턴당 충전 제한' },
  '/': { symbol: '÷', name: '나눗셈 룬', desc: '정확히 떨어지는 정수/유리수 나눗셈 (턴당 제한)' },
  '%': { symbol: 'mod', name: '모듈로 룬', desc: '나머지 연산 (음수도 양의 나머지로 변환)' },
  '^': { symbol: '^', name: '거듭제곱 룬', desc: '지수 0~8, 1회당 AP +2' },
  'sqrt': { symbol: '√(', name: '제곱근 룬', desc: '완전제곱수의 제곱근 추출' },
  '!': { symbol: '!', name: '팩토리얼 룬', desc: '0! ~ 7!, AP +2. 사용 성공 시 영구 소모 (다시 획득 가능)' }
};

export const SPECIAL_CARDS_POOL = [
 ...[1,2,3,4,5,6,1,2,3,4,5,6,4,5,6,0,2,3,5,6,7,8,9].map(value=>({value,tag:value>=7?'고수치':'기본',kind:'standard'})),
 {value:2,tag:'덧셈의 가호',kind:'special',effect:'add_guard'},
 {value:3,tag:'소수의 예언',kind:'special',effect:'prime_draw'},
 {value:3,tag:'짝수의 장벽',kind:'special',effect:'even_guard'},
 {value:3,tag:'가법의 검',kind:'special',effect:'add_attack'},
 {value:1,tag:'작은 수의 지혜',kind:'special',effect:'small_draw'},
 {value:2,tag:'공수의 전환',kind:'special',effect:'guard_link'},
 {value:3,tag:'연산의 순환',kind:'special',effect:'repeat_draw'},
 {value:2,tag:'가법의 서약',kind:'special',effect:'watch_add'},
 {value:3,tag:'유연 ±1',kind:'flex',flex:true},
 {value:2,tag:'연산 축적',kind:'special',effect:'sub_charge'},
 {value:1,tag:'기초의 정리',kind:'special',effect:'add_discount'},
 {value:2,tag:'역산의 원리',kind:'special',effect:'inverse_draw'},
 {value:2,tag:'분배의 법칙',kind:'special',aoe:'add'},
 {value:3,tag:'파동의 정리',kind:'special',aoe:'even'},
 {value:1,tag:'연쇄 증명',kind:'special',aoe:'diverse'},
 {value:1,tag:'단위의 숨결',kind:'special',effect:'unit_breath'},
 {value:1,tag:'차분의 통찰',kind:'special',effect:'insight_draw'},
 {value:2,tag:'소수의 단서',kind:'special',effect:'modest_draw'},
 {value:2,tag:'균형의 호흡',kind:'special',effect:'balance_breath'},
 {value:1,tag:'항등의 발상',kind:'special',effect:'quotient_breath'},
 {value:2,tag:'제곱의 직관',kind:'special',effect:'square_insight'}
];
export const CURSED_CARDS_POOL=[
 {value:9,tag:'봉인된 지수',kind:'curse',curse:'sealed_power'},
 {value:5,tag:'위태로운 장벽',kind:'curse',effect:'even_guard',curse:'mul_penalty'},
 {value:4,tag:'불완전한 확산',kind:'curse',aoe:'always',curse:'aoe_mul_penalty'}
];

export const RELICS = {
 sub_abacus:{id:'sub_abacus',name:'차분의 주판',icon:'➖',desc:'턴당 첫 뺄셈 포함 1~3 수식: 다음 턴 곱셈 충전 +1.',rarity:'uncommon'},
 addition_lens:{id:'addition_lens',name:'가법의 렌즈',icon:'➕',desc:'턴당 첫 덧셈 전용 수식: 이번 턴 다음 곱셈 수식 AP -1.',rarity:'rare'},
 inverse_key:{id:'inverse_key',name:'역원의 열쇠',icon:'🔑',desc:'턴당 첫 나눗셈 포함 결과 1: 다음 턴 드로우 +2.',rarity:'uncommon'},
 patience_hourglass:{id:'patience_hourglass',name:'절제의 모래시계',icon:'⌛',desc:'한 턴에 수식을 1회 이상 발동하고 모든 결과가 10 미만이면 다음 턴 AP +1.',rarity:'rare'},
 prime_oracle:{id:'prime_oracle',name:'소수의 예언서',icon:'📖',desc:'턴당 첫 소수 결과: 다음 턴 드로우 +1.',rarity:'uncommon'},
 additive_shield:{id:'additive_shield',name:'덧셈의 수호석',icon:'🛡️',desc:'턴당 첫 덧셈 수식: 방어도 +3.',rarity:'uncommon'},
 fibonacci_scroll:{id:'fibonacci_scroll',name:'피보나치 두루마리',icon:'🌀',desc:'턴당 첫 피보나치 결과: 드로우 +1.',rarity:'uncommon'},
 square_charm:{id:'square_charm',name:'제곱의 부적',icon:'🔷',desc:'턴당 첫 완전제곱수 결과: 방어도 +5.',rarity:'uncommon'},
 prime_blade:{id:'prime_blade',name:'소수의 칼날',icon:'✨',desc:'소수 공격: 방어도 관통, 피해 ×1.25.',rarity:'rare'},
 divisor_chain:{id:'divisor_chain',name:'약수의 사슬',icon:'⛓️',desc:'적 HP의 진약수(1 제외) 공격 시 약화 2턴.',rarity:'uncommon'},
 zero_stone:{id:'zero_stone',name:'영원소의 돌',icon:'⚖️',desc:'턴당 첫 0 수식: 방어도 +6, 드로우 +1, AP +1 획득. 저주 페널티가 없을 때.',rarity:'rare'},
 even_buckle:{id:'even_buckle',name:'짝수 버클',icon:'◈',desc:'짝수 방어 수식: 방어도 +2.',rarity:'uncommon'},
  abacus_core: {
    id: 'abacus_core',
    name: '아르키메데스 주판',
    icon: '🧮',
    desc: '전투 시작 시 첫 턴 AP +1.',
    rarity: 'starter'
  },
  eratosthenes_sieve: {
    id: 'eratosthenes_sieve',
    name: '에라토스테네스의 체',
    icon: '🔮',
    desc: '공격 수식 결과가 소수(Prime)면 최종 피해 +45%.',
    rarity: 'rare'
  },
  pythagoras_tablet: {
    id: 'pythagoras_tablet',
    name: '피타고라스의 석판',
    icon: '📐',
    desc: '완전제곱수 방어 수식 및 적이 살아남은 완전제곱수 공격 시 방어도 +6.',
    rarity: 'rare'
  },
  euler_identity: {
    id: 'euler_identity',
    name: '오일러의 항등식',
    icon: 'ℯ',
    desc: '한 수식에 숫자 0과 1을 함께 사용하면 방어도 +10 및 카드 1장 드로우.',
    rarity: 'epic'
  },
  gauss_sequence: {
    id: 'gauss_sequence',
    name: '가우스의 등차합',
    icon: '∞',
    desc: '한 수식에 연속된 두 숫자(예: 3과 4)를 사용하면 AP +1 획득 (턴당 1회).',
    rarity: 'rare'
  },
  golden_compass: {
    id: 'golden_compass',
    name: '황금비 나침반',
    icon: '🌀',
    desc: '피보나치 수 수식 연성 시 체력 3 회복 (턴당 최대 2회).',
    rarity: 'uncommon'
  },
  fermat_margin: {
    id: 'fermat_margin',
    name: '페르마의 여백',
    icon: '📜',
    desc: '거듭제곱(^) 또는 팩토리얼(!) 포함 수식 피해 +12.',
    rarity: 'rare'
  },
  pascal_prism: {
    id: 'pascal_prism',
    name: '파스칼의 삼각 프리즘',
    icon: '🔺',
    desc: '매 턴 시작 시 손패 드로우 +1장.',
    rarity: 'epic'
  },
  qed_seal: {
    id: 'qed_seal',
    name: 'Q.E.D. 증명 인장',
    icon: '🎯',
    desc: '적 HP와 같은 단일 공격: 첫 턴 일반·정예 관통 +5, 보스 관통 +12, 그 외 즉사·골드 +20·AP +1 획득. 저주 위력 감소 시 미발동.',
    rarity: 'uncommon'
  },
  modulo_clock: {
    id: 'modulo_clock',
    name: '합동 시계',
    icon: '🕰️',
    desc: '전투 중 모든 턴마다 `×` 또는 `mod` 충전 중 하나 +1회 (단, 보유 시).',
    rarity: 'uncommon'
  }
};

export const TOTAL_FLOORS=5;
export const FLOOR_META = [
  { floor: 1, name: '1층 · 아리스메틱 지하실', subtitle: '사칙연산과 소수의 기초 증명' },
  { floor: 2, name: '2층 · 기하학의 미궁', subtitle: '제곱수와 모듈로의 대칭 세계' },
  { floor: 3, name: '3층 · 무한의 첨탑', subtitle: '피보나치와 복리의 시련' },
  { floor: 4, name: '4층 · 정리의 회랑', subtitle: '강화된 정리와 복합 전투' },
  { floor: 5, name: '5층 · 공리의 성역', subtitle: '모든 증명을 잇는 최종 시련' }
];

export const ENEMY_TEMPLATES = {
  // Floor 1 Normal
  prime_slime: {
    id: 'prime_slime',
    name: '소수 슬라임',
    hpRange: [17, 23],
    traitName: '소수 방벽',
    traitDesc: '초기 방어도 8. 소수 공격으로 방어도를 제거.',
    traitType: 'prime_armor',
    baseAtk: 7,
    art: 'slime',
    color: '#a78bfa'
  },
  parity_goblin: {
    id: 'parity_goblin',
    name: '짝수 고블린',
    hpRange: [20, 26],
    traitName: '홀짝 반전',
    traitDesc: '처음에는 홀수 공격에 반사 피해 2(방어 가능). 반대 홀짝의 양수 공격을 받으면 반사 조건이 바뀜.',
    traitType: 'even_weak',
    baseAtk: 8,
    art: 'polygon',
    color: '#38bdf8'
  },
  divisor_bat: {
    id: 'divisor_bat',
    name: '약수 박쥐',
    hpRange: [18, 24],
    traitName: '인수분해',
    traitDesc: '공격 직전 HP의 진약수(1 제외)로 공격하면 이번 턴 공격력 50% 감소.',
    traitType: 'divisor_stun',
    baseAtk: 6,
    art: 'wing',
    color: '#34d399'
  },
  null_imp: {
    id: 'null_imp',
    name: '노이즈 임프',
    hpRange: [16, 21],
    traitName: '산술 교란',
    traitDesc: '2턴마다 -3 교란 카드 생성. 양수 또는 0 수식에 사용하면 전투 중 소멸.',
    traitType: 'curse_noise',
    baseAtk: 6,
    art: 'spark',
    color: '#fb7185'
  },

  // Floor 1 Elite & Boss
  modulo_sentinel: {
    id: 'modulo_sentinel',
    name: '정예 · 모듈로 파수꾼',
    hpRange: [37, 43],
    traitName: '합동 방패',
    traitDesc: '2턴마다 방어도 15. 표시된 mod 5 조건 공격 시 방어 제거 및 이번 행동 피해 50% 감소.',
    traitType: 'mod_weak',
    modBase: 5,
    modRem: 2,
    baseAtk: 10,
    art: 'ring',
    color: '#fbbf24',
    isElite: true
  },
  sieve_sovereign: {
    id: 'sieve_sovereign',
    name: 'BOSS · 에라토스테네스의 군주',
    hpRange: [67, 73],
    traitName: '소수의 체',
    traitDesc: '기믹형 보스. 서로 다른 소수로 봉인 2개 해제. HP 50% 이하에서는 반복 소수 피해 70% 감소.',
    traitType: 'boss_sieve',
    baseAtk: 11,
    art: 'crown',
    color: '#a78bfa',
    isBoss: true
  },

  // Floor 2 Normal & Elite & Boss
  square_gargoyle: {
    id: 'square_gargoyle',
    name: '제곱수 가고일',
    hpRange: [32, 42],
    traitName: '기하 장갑',
    traitDesc: '턴 종료 방어도 +6. 제곱수 공격 시 방어도 제거 및 다음 방어 획득 차단.',
    traitType: 'square_weak',
    baseAtk: 10,
    art: 'cube',
    color: '#38bdf8'
  },
  fibonacci_hydra: {
    id: 'fibonacci_hydra',
    name: '피보나치 히드라',
    hpRange: [34, 45],
    traitName: '수열 재생',
    traitDesc: '턴마다 피보나치 수만큼 공격력 누적 증가. 피보나치 공격에 누적 초기화.',
    traitType: 'fib_weak',
    baseAtk: 8,
    art: 'spiral',
    color: '#34d399'
  },
  modulo_wraith: {
    id: 'modulo_wraith',
    name: '모듈로 망령',
    hpRange: [29, 38],
    traitName: '잔여의 저주',
    traitDesc: '매 턴 시작 25% 확률로 첫 공격을 무효화하는 회피 준비. 결과를 4로 나눈 나머지가 3이면 관통. 같은 나머지의 연속 공격에 방어도 +5.',
    traitType: 'mod_weak',
    modBase: 4,
    modRem: 3,
    baseAtk: 11,
    art: 'ring',
    color: '#c084fc'
  },
  euclid_warden: {
    id: 'euclid_warden',
    name: '정예 · 유클리드 호제 거인',
    hpRange: [58, 66],
    traitName: '최대공약수 봉인',
    traitDesc: '봉인 수 12. 공격 결과와의 최대공약수로 봉인을 나눔. 봉인 중 피해 50% 감소.',
    traitType: 'gcd_weak',
    baseAtk: 13,
    art: 'cube',
    color: '#fbbf24',
    isElite: true
  },
  pascal_colossus: {
    id: 'pascal_colossus',
    name: 'BOSS · 파스칼의 거신',
    hpRange: [108, 120],
    traitName: '조합과 전환',
    traitDesc: '기믹형 보스. 3장 이상 공격에 약하며 HP 50% 이하에서는 방어 수식 선행으로 피해 감소 해제.',
    traitType: 'boss_pascal',
    baseAtk: 13,
    art: 'triangle',
    color: '#38bdf8',
    isBoss: true
  },

  // Floor 3 Normal & Elite & Boss
  exponent_demon: {
    id: 'exponent_demon',
    name: '지수 악마',
    hpRange: [48, 58],
    traitName: '지수적 폭주',
    traitDesc: '턴마다 공격력 증가. 강력 연산 공격에 +3, 뺄셈·나눗셈으로 1~5 공격 시 -4.',
    traitType: 'exp_ramp',
    baseAtk: 10,
    art: 'spark',
    color: '#fb7185'
  },
  prime_sentinel_3: {
    id: 'prime_sentinel_3',
    name: '무한 소수 골렘',
    hpRange: [53, 61],
    traitName: '수의 적응',
    traitDesc: '턴당 첫 HP 피해에 AP 1 강탈. 직전 공격 결과와 서로소인 2 이상 수로 공격하면 강탈을 피하고 피해 25% 증가.',
    traitType: 'prime_armor',
    baseAtk: 14,
    art: 'polygon',
    color: '#a78bfa'
  },
  laplace_avatar: {
    id: 'laplace_avatar',
    name: '정예 · 라플라스의 결정자',
    hpRange: [76, 88],
    traitName: '미래 예측',
    traitDesc: '예고 연산자 공격 피해 50% 감소 및 방어도 +5. 다른 연산자 첫 공격 피해 +25%.',
    traitType: 'turn_parity',
    baseAtk: 15,
    art: 'spiral',
    color: '#fbbf24',
    isElite: true
  },
  omega_compound_lich: {
    id: 'omega_compound_lich',
    name: 'FINAL BOSS · 복리 리치 Ω',
    hpRange: [148, 165],
    traitName: '무한 증식',
    traitDesc: '기믹형 보스. 회복→연산 봉쇄→증명 봉인, HP 70%와 30%에서 전환.',
    traitType: 'boss_compound',
    baseAtk: 15,
    art: 'crown',
    color: '#fb7185',
    isBoss: true
  }
};

// Power bosses retain simple direct-damage gameplay; their HP is intentionally higher.
Object.assign(ENEMY_TEMPLATES,{
 iron_axiom:{id:'iron_axiom',name:'BOSS · 강철의 공리',hpRange:[100,112],baseAtk:11,traitName:'강철의 의지',traitDesc:'화력형 보스. 높은 HP, 절반 이하 공격력 +3. 복잡한 공략 조건 없음.',traitType:'power_boss',art:'cube',color:'#a78bfa',isBoss:true,bossType:'power'},
 vector_titan:{id:'vector_titan',name:'BOSS · 벡터 타이탄',hpRange:[145,160],baseAtk:14,traitName:'충격량',traitDesc:'화력형 보스. 강공격과 연속 공격을 교대로 수행, HP 절반 이하 공격력 +3.',traitType:'power_boss',art:'triangle',color:'#38bdf8',isBoss:true,bossType:'power'},
 infinity_beast:{id:'infinity_beast',name:'FINAL BOSS · 무한의 짐승',hpRange:[205,225],baseAtk:17,traitName:'무한의 힘',traitDesc:'화력형 보스. 높은 HP와 강공격, HP 절반 이하 공격력 +3.',traitType:'power_boss',art:'crown',color:'#fb7185',isBoss:true,bossType:'power'}
});
export const FLOOR_ENCOUNTER_POOLS = {
 1:{normal:[['prime_slime'],['parity_goblin'],['divisor_bat'],['null_imp'],['prime_slime','parity_goblin'],['null_imp','divisor_bat'],['prime_slime','null_imp']],elite:[['modulo_sentinel']],boss:[['sieve_sovereign'],['iron_axiom']]},
 2:{normal:[['square_gargoyle'],['fibonacci_hydra'],['modulo_wraith'],['square_gargoyle+'],['fibonacci_hydra+'],['modulo_wraith+'],['square_gargoyle','fibonacci_hydra'],['parity_goblin','null_imp'],['modulo_wraith','divisor_bat']],elite:[['euclid_warden']],boss:[['pascal_colossus'],['vector_titan']]},
 3:{normal:[['exponent_demon+'],['prime_sentinel_3+'],['fibonacci_hydra+'],['exponent_demon'],['prime_sentinel_3'],['fibonacci_hydra','modulo_wraith'],['exponent_demon','prime_sentinel_3'],['square_gargoyle','exponent_demon'],['prime_slime','modulo_wraith','fibonacci_hydra'],['null_imp','parity_goblin','divisor_bat','prime_slime']],elite:[['laplace_avatar']],boss:[['omega_compound_lich'],['infinity_beast']]},
 4:{normal:[['exponent_demon+'],['prime_sentinel_3+'],['modulo_wraith+','divisor_bat'],['square_gargoyle+','fibonacci_hydra'],['exponent_demon','prime_sentinel_3'],['fibonacci_hydra','modulo_wraith','prime_slime'],['parity_goblin','null_imp','divisor_bat','square_gargoyle']],elite:[['euclid_warden'],['laplace_avatar']],boss:[['pascal_colossus'],['vector_titan']]},
 5:{normal:[['exponent_demon+'],['prime_sentinel_3+'],['exponent_demon+','modulo_wraith'],['prime_sentinel_3+','square_gargoyle'],['fibonacci_hydra+','exponent_demon'],['modulo_wraith','prime_sentinel_3','divisor_bat'],['square_gargoyle','fibonacci_hydra','null_imp','parity_goblin']],elite:[['laplace_avatar'],['euclid_warden']],boss:[['omega_compound_lich'],['infinity_beast']]}
};

export const MYSTERY_EVENTS = [
  {
    id: 'monty_hall',
    title: '몬티 홀의 세 문',
    icon: '🚪',
    desc: '세 개의 닫힌 문 중 하나 뒤에 고대 유물이, 나머지 둘 뒤에는 염소가 있습니다. 문을 고르면 사회자가 염소 문 하나를 열어줍니다. 확률을 믿고 선택을 바꾸시겠습니까?'
  },
  {
    id: 'zeno_paradox',
    title: '제논의 이분법 제단',
    icon: '🏹',
    desc: '화살은 영원히 과녁에 닿지 못한다... 제단에 현재 체력의 절반을 바치면, 무한을 뚫는 강력한 공리 유물을 하사받습니다.'
  },
  {
    id: 'goldbach_oracle',
    title: '골드바흐의 신탁',
    icon: '⚖️',
    desc: '2보다 큰 모든 짝수는 두 소수의 합으로 표현할 수 있습니다. 신탁이 제시한 짝수를 두 소수의 합으로 증명하면 큰 보상을 얻습니다.'
  },
  {
    id: 'kelly_gamble',
    title: '켈리 기준의 도박장',
    icon: '🎲',
    desc: '승률 60%의 동전 던지기! 보유 골드의 일부를 베팅해 기댓값을 극대화할지, 안전하게 떠날지 결정하세요.'
  }
];
