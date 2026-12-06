// Mathematical Expression Evaluator (Exact Rational Arithmetic) & Number Theory Engine

export function hashSeed(seedStr) {
  const str = String(seedStr || 'SIGMA');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seedStr) {
  let state = hashSeed(seedStr) || 123456789;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeedCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

// BigInt Exact Fraction helpers
function absBig(a) {
  return a < 0n ? -a : a;
}

function gcdBig(a, b) {
  a = absBig(a);
  b = absBig(b);
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a === 0n ? 1n : a;
}

function makeFrac(num, den = 1n) {
  if (den === 0n) throw new Error('0으로 나눌 수 없습니다');
  if (den < 0n) {
    num = -num;
    den = -den;
  }
  if (num === 0n) return { num: 0n, den: 1n };
  const g = gcdBig(num, den);
  return { num: num / g, den: den / g };
}

function addFrac(a, b) {
  return makeFrac(a.num * b.den + b.num * a.den, a.den * b.den);
}

function subFrac(a, b) {
  return makeFrac(a.num * b.den - b.num * a.den, a.den * b.den);
}

function mulFrac(a, b) {
  return makeFrac(a.num * b.num, a.den * b.den);
}

function divFrac(a, b) {
  if (b.num === 0n) throw new Error('0으로 나눌 수 없습니다');
  return makeFrac(a.num * b.den, a.den * b.num);
}

function powBigInt(base, exp) {
  let result = 1n;
  let b = base;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result *= b;
    b *= b;
    e >>= 1n;
  }
  return result;
}

function powFrac(a, b) {
  if (b.den !== 1n) throw new Error('지수는 정수여야 합니다');
  if (b.num < 0n || b.num > 8n) throw new Error('지수는 0~8 범위만 가능합니다');
  if (a.num === 0n && b.num === 0n) throw new Error('0의 0제곱은 정의되지 않습니다');
  const e = b.num;
  return makeFrac(powBigInt(a.num, e), powBigInt(a.den, e));
}

function modFrac(a, b) {
  if (a.den !== 1n || b.den !== 1n) throw new Error('mod 연산은 정수에만 적용됩니다');
  if (b.num <= 0n) throw new Error('mod 나누는 수는 양의 정수여야 합니다');
  const m = ((a.num % b.num) + b.num) % b.num;
  return makeFrac(m, 1n);
}

function sqrtBigIntExact(n) {
  if (n < 0n) return null;
  if (n === 0n || n === 1n) return n;
  let x = n;
  let y = (x + 1n) >> 1n;
  while (y < x) {
    x = y;
    y = (x + n / x) >> 1n;
  }
  return x * x === n ? x : null;
}

function sqrtFrac(a) {
  if (a.num < 0n) throw new Error('음수의 제곱근은 허용되지 않습니다');
  const rn = sqrtBigIntExact(a.num);
  const rd = sqrtBigIntExact(a.den);
  if (rn === null || rd === null) {
    throw new Error('정수/유리수 제곱근이 아닙니다');
  }
  return makeFrac(rn, rd);
}

function factorialFrac(a) {
  if (a.den !== 1n) throw new Error('팩토리얼은 정수에만 적용됩니다');
  if (a.num < 0n || a.num > 7n) throw new Error('팩토리얼은 0! ~ 7! 까지만 가능합니다');
  let res = 1n;
  for (let i = 2n; i <= a.num; i++) res *= i;
  return makeFrac(res, 1n);
}

/**
 * Evaluate a list of tokens:
 * - { type: 'num', value: number, cardId?: string }
 * - { type: 'op', op: '+' | '-' | '*' | '/' | '%' | '^' }
 * - { type: 'func', op: 'sqrt' } (acts as '√(')
 * - { type: 'postfix', op: '!' }
 * - { type: 'paren', value: '(' | ')' }
 */
export function evaluateTokens(tokens) {
  if (!tokens || tokens.length === 0) {
    return { valid: false, error: '수식을 입력하세요' };
  }

  let idx = 0;
  const peek = () => tokens[idx] || null;
  const consume = () => tokens[idx++];

  function parseExpression() {
    let left = parseTerm();
    while (peek() && peek().type === 'op' && (peek().op === '+' || peek().op === '-')) {
      const op = consume().op;
      const right = parseTerm();
      left = op === '+' ? addFrac(left, right) : subFrac(left, right);
    }
    return left;
  }

  function parseTerm() {
    let left = parsePower();
    while (
      peek() &&
      peek().type === 'op' &&
      (peek().op === '*' || peek().op === '/' || peek().op === '%')
    ) {
      const op = consume().op;
      const right = parsePower();
      if (op === '*') left = mulFrac(left, right);
      else if (op === '/') left = divFrac(left, right);
      else left = modFrac(left, right);
    }
    return left;
  }

  function parsePower() {
    const base = parsePostfix();
    if (peek() && peek().type === 'op' && peek().op === '^') {
      consume();
      const exp = parsePower(); // right-associative
      return powFrac(base, exp);
    }
    return base;
  }

  function parsePostfix() {
    let val = parsePrimary();
    while (peek() && peek().type === 'postfix' && peek().op === '!') {
      consume();
      val = factorialFrac(val);
    }
    return val;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error('수식이 완성되지 않았습니다');

    if (tok.type === 'num') {
      consume();
      if (!Number.isInteger(tok.value)) throw new Error('숫자 카드 값이 정수가 아닙니다');
      return makeFrac(BigInt(tok.value), 1n);
    }

    if (tok.type === 'paren' && tok.value === '(') {
      consume();
      const inner = parseExpression();
      const close = peek();
      if (!close || close.type !== 'paren' || close.value !== ')') {
        throw new Error('닫는 괄호 ) 가 필요합니다');
      }
      consume();
      return inner;
    }

    if (tok.type === 'func' && tok.op === 'sqrt') {
      consume();
      const inner = parseExpression();
      const close = peek();
      if (!close || close.type !== 'paren' || close.value !== ')') {
        throw new Error('√(...) 의 닫는 괄호 ) 가 필요합니다');
      }
      consume();
      return sqrtFrac(inner);
    }

    throw new Error('올바르지 않은 토큰 순서입니다');
  }

  try {
    const res = parseExpression();
    if (idx < tokens.length) {
      throw new Error('남은 토큰이 올바르지 않습니다');
    }
    if (res.den !== 1n) {
      return {
        valid: false,
        fraction: `${res.num}/${res.den}`,
        error: `정수 결과가 아닙니다 (${res.num}/${res.den})`
      };
    }
    const numVal = Number(res.num);
    if (!Number.isSafeInteger(numVal) || Math.abs(numVal) > 99999) {
      return { valid: false, error: '값이 허용 범위(±99999)를 초과했습니다' };
    }
    return { valid: true, value: numVal };
  } catch (err) {
    return { valid: false, error: err.message || '잘못된 수식' };
  }
}

export function isPrime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  const limit = Math.floor(Math.sqrt(n));
  for (let i = 3; i <= limit; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function isPerfectSquare(n) {
  if (!Number.isInteger(n) || n < 1) return false;
  const r = Math.round(Math.sqrt(n));
  return r * r === n;
}

export function isFibonacci(n) {
  if (!Number.isInteger(n) || n < 1) return false;
  return isPerfectSquare(5 * n * n + 4) || isPerfectSquare(5 * n * n - 4);
}

export function getTermMultiplier(numCount) {
  if (numCount >= 5) return 2.0;
  if (numCount === 4) return 1.6;
  if (numCount === 3) return 1.35;
  if (numCount === 2) return 1.15;
  return 1.0;
}

export function hasConsecutiveNumbers(values) {
  if (values.length < 2) return false;
  const set = new Set(values);
  for (const v of set) {
    if (set.has(v + 1)) return true;
  }
  return false;
}

export function analyzeFormulaContext(tokens, evalResult, enemyHp = 0) {
  if (!evalResult.valid) return null;
  const val = evalResult.value;
  const numTokens = tokens.filter((t) => t.type === 'num');
  const numValues = numTokens.map((t) => t.value);
  const opsUsed = tokens
    .filter((t) => t.type === 'op' || t.type === 'func' || t.type === 'postfix')
    .map((t) => t.op);

  return {
    value: val,
    termCount: numTokens.length,
    termMultiplier: getTermMultiplier(numTokens.length),
    isQED: enemyHp > 0 && val === enemyHp,
    isPrime: isPrime(val),
    isSquare: isPerfectSquare(val),
    isFibonacci: isFibonacci(val),
    isDivisor: enemyHp > 0 && val > 1 && val < enemyHp && enemyHp % val === 0,
    isZero: val === 0,
    isEven: val !== 0 && val % 2 === 0,
    isOdd: Math.abs(val % 2) === 1,
    hasZeroAndOne: numValues.includes(0) && numValues.includes(1),
    hasConsecutive: hasConsecutiveNumbers(numValues),
    opsUsed
  };
}

export function formatTokensText(tokens) {
  const opMap = { '*': '×', '/': '÷', '%': 'mod', '^': '^', '+': '+', '-': '-' };
  return tokens
    .map((t) => {
      if (t.type === 'num') return String(t.value);
      if (t.type === 'op') return opMap[t.op] || t.op;
      if (t.type === 'func' && t.op === 'sqrt') return '√(';
      if (t.type === 'postfix') return t.op;
      if (t.type === 'paren') return t.value;
      return '';
    })
    .join(' ')
    .replace(/\s+\)/g, ')')
    .replace(/\(\s+/g, '(');
}
