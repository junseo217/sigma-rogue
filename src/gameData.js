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
  '!': { symbol: '!', name: '팩토리얼 룬', desc: '0! ~ 7!, 1회당 AP +2' }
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
 {value:2,tag:'역산의 원리',kind:'special',effect:'inverse_draw'}
];
export const CURSED_CARDS_POOL=[
 {value:9,tag:'봉인된 지수',kind:'curse',curse:'sealed_power'},
 {value:5,tag:'위태로운 장벽',kind:'curse',effect:'even_guard',curse:'mul_penalty'}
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
 zero_stone:{id:'zero_stone',name:'영원소의 돌',icon:'⚖️',desc:'턴당 첫 0 수식: 방어도 +6, 드로우 +1, AP 1 반환. 저주 페널티가 없을 때.',rarity:'rare'},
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
    desc: '한 수식에 연속된 두 숫자(예: 3과 4)를 사용하면 AP +1 반환 (턴당 1회).',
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
    desc: '공격 결과가 적 현재 HP와 같으면 방어 무시 즉사, 골드 +20 및 AP 1 반환. 저주 위력 감소 시 발동하지 않음.',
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

export const FLOOR_META = [
  { floor: 1, name: '1층 · 아리스메틱 지하실', subtitle: '사칙연산과 소수의 기초 증명' },
  { floor: 2, name: '2층 · 기하학의 미궁', subtitle: '제곱수와 모듈로의 대칭 세계' },
  { floor: 3, name: '3층 · 무한의 첨탑', subtitle: '피보나치와 복리의 극한 시련' }
];

export const ENEMY_TEMPLATES = {
  // Floor 1 Normal
  prime_slime: {
    id: 'prime_slime',
    name: '소수 슬라임',
    hpRange: [17, 23],
    traitName: '소수 방벽',
    traitDesc: '소수 피해 ×1.5 | 합성수(비소수) 피해 ×0.6',
    traitType: 'prime_armor',
    baseAtk: 7,
    art: 'slime',
    color: '#a78bfa'
  },
  parity_goblin: {
    id: 'parity_goblin',
    name: '짝수 고블린',
    hpRange: [20, 26],
    traitName: '우함수 갑옷',
    traitDesc: '짝수 피해 ×1.35 | 홀수 피해 ×0.7',
    traitType: 'even_weak',
    baseAtk: 8,
    art: 'polygon',
    color: '#38bdf8'
  },
  divisor_bat: {
    id: 'divisor_bat',
    name: '약수 박쥐',
    hpRange: [18, 24],
    traitName: '인수분해 약점',
    traitDesc: '현재 HP의 약수로 공격하면 취약(피해+50%) 부여',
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
    traitDesc: '매 2턴마다 방해 카드(-3)를 버린 덱에 섞음',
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
    traitName: '합동 방패 (mod 5 ≡ 2)',
    traitDesc: '결과 ≡ 2 (mod 5)로 공격 시 방어도 파쇄 + 피해 ×1.8',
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
    traitName: '소수 체(Sieve)',
    traitDesc: '소수 공격 ×1.4 | 홀수 턴마다 방어도 +8 획득',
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
    traitDesc: '매 턴 방어도 +6 | 완전제곱수 공격 시 방어 무시 + ×1.6 피해',
    traitType: 'square_weak',
    baseAtk: 10,
    art: 'cube',
    color: '#38bdf8'
  },
  fibonacci_hydra: {
    id: 'fibonacci_hydra',
    name: '피보나치 히드라',
    hpRange: [34, 45],
    traitName: '황금 비늘',
    traitDesc: '피보나치 수 피해 ×1.75 | 턴마다 공격력 +2 증가',
    traitType: 'fib_weak',
    baseAtk: 8,
    art: 'spiral',
    color: '#34d399'
  },
  modulo_wraith: {
    id: 'modulo_wraith',
    name: '모듈로 망령',
    hpRange: [29, 38],
    traitName: '합동 장벽 (mod 4 ≡ 3)',
    traitDesc: '결과 ≡ 3 (mod 4) 공격 시 피해 ×1.75 & 약화 부여',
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
    traitName: '공약수 봉인',
    traitDesc: '현재 HP와 공약수(>1)를 갖는 수식으로 공격 시 방어도 파쇄 + 피해 ×1.5',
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
    traitName: '이항 계수 장벽',
    traitDesc: '3항 이상 수식에 약점(피해 ×1.35) | 매 턴 방어도와 공격을 번갈아 강화',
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
    traitName: '기하급수 증폭',
    traitDesc: '공격력이 10 → 13 → 17 → 22로 가속 상승',
    traitType: 'exp_ramp',
    baseAtk: 10,
    art: 'spark',
    color: '#fb7185'
  },
  prime_sentinel_3: {
    id: 'prime_sentinel_3',
    name: '무한 소수 골렘',
    hpRange: [53, 61],
    traitName: '고차 소수 방벽',
    traitDesc: '10 이상 소수 피해 ×1.6 | 합성수 피해 ×0.65',
    traitType: 'prime_armor',
    baseAtk: 14,
    art: 'polygon',
    color: '#a78bfa'
  },
  laplace_avatar: {
    id: 'laplace_avatar',
    name: '정예 · 라플라스의 결정자',
    hpRange: [76, 88],
    traitName: '인과율 방정식',
    traitDesc: '홀수 턴에는 홀수 피해, 짝수 턴에는 짝수 피해에 취약 (×1.6)',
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
    traitName: '복리 증식 (e^rt)',
    traitDesc: '2턴마다 남은 HP의 15%만큼 복리 재생!',
    traitType: 'boss_compound',
    baseAtk: 15,
    art: 'crown',
    color: '#fb7185',
    isBoss: true
  }
};

export const FLOOR_ENCOUNTER_POOLS = {
  1: {
    normal: [['prime_slime'], ['parity_goblin'], ['divisor_bat'], ['null_imp', 'divisor_bat']],
    elite: [['modulo_sentinel']],
    boss: ['sieve_sovereign']
  },
  2: {
    normal: [['square_gargoyle'], ['fibonacci_hydra'], ['modulo_wraith'], ['parity_goblin', 'null_imp']],
    elite: [['euclid_warden']],
    boss: ['pascal_colossus']
  },
  3: {
    normal: [['exponent_demon'], ['prime_sentinel_3'], ['fibonacci_hydra', 'modulo_wraith']],
    elite: [['laplace_avatar']],
    boss: ['omega_compound_lich']
  }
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
