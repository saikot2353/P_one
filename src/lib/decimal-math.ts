/**
 * Exact decimal / rational arithmetic helpers using BigInt
 * Eliminates IEEE-754 floating-point drift (e.g., 10 / 34 * 34 = 9.999999998).
 */

export interface Rational {
  num: bigint;
  den: bigint;
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

export function normalizeRational(num: bigint, den: bigint): Rational {
  if (den === 0n) throw new Error("Division by zero");
  const sign = den < 0n ? -1n : 1n;
  const n = num * sign;
  const d = den * sign;
  const g = gcdBigInt(n, d);
  return { num: n / g, den: d / g };
}

export function toRational(value: number | string): Rational {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return { num: 0n, den: 1n };
    return toRational(value.toString());
  }
  const str = value.trim();
  if (!str) return { num: 0n, den: 1n };

  // Handle scientific notation like 1e-7 or 2.5e3
  const sciMatch = str.match(/^([+-]?\d+(?:\.\d+)?)[eE]([+-]?\d+)$/);
  if (sciMatch) {
    const mantissa = sciMatch[1];
    const exp = parseInt(sciMatch[2], 10);
    const base = toRational(mantissa);
    if (exp >= 0) {
      return normalizeRational(base.num * 10n ** BigInt(exp), base.den);
    }
    return normalizeRational(base.num, base.den * 10n ** BigInt(-exp));
  }

  const parts = str.split(".");
  if (parts.length === 1) {
    return { num: BigInt(parts[0] || "0"), den: 1n };
  }
  const intPart = parts[0] || "0";
  const fracPart = parts[1] || "";
  const isNeg = intPart.startsWith("-");
  const absInt = isNeg ? intPart.slice(1) : intPart;
  const digits = (absInt || "0") + fracPart;
  const scale = 10n ** BigInt(fracPart.length);
  const num = BigInt(digits) * (isNeg ? -1n : 1n);
  return normalizeRational(num, scale);
}

export function mulExact(a: number | string, b: number | string): number {
  const ra = toRational(a);
  const rb = toRational(b);
  const res = normalizeRational(ra.num * rb.num, ra.den * rb.den);
  return Number(res.num) / Number(res.den);
}

export function divExact(a: number | string, b: number | string): number {
  const ra = toRational(a);
  const rb = toRational(b);
  if (rb.num === 0n) return 0;
  const res = normalizeRational(ra.num * rb.den, ra.den * rb.num);
  return Number(res.num) / Number(res.den);
}

export function subExact(a: number | string, b: number | string): number {
  const ra = toRational(a);
  const rb = toRational(b);
  const res = normalizeRational(ra.num * rb.den - rb.num * ra.den, ra.den * rb.den);
  return Number(res.num) / Number(res.den);
}

export function rationalDiv(a: Rational, b: Rational): Rational {
  if (b.num === 0n) return { num: 0n, den: 1n };
  return normalizeRational(a.num * b.den, a.den * b.num);
}

export function rationalMul(a: Rational, b: Rational): Rational {
  return normalizeRational(a.num * b.num, a.den * b.den);
}

export function rationalToNumber(r: Rational): number {
  return Number(r.num) / Number(r.den);
}

export function serializeRational(r: Rational): { num: string; den: string } {
  return { num: r.num.toString(), den: r.den.toString() };
}

export function deserializeRational(
  s?: { num: string; den: string } | null
): Rational | null {
  if (!s || !s.num || !s.den) return null;
  try {
    return normalizeRational(BigInt(s.num), BigInt(s.den));
  } catch {
    return null;
  }
}

export function formatOrderQtyDisplay(value: number, maxDecimals = 4): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** maxDecimals;
  return Math.round(value * factor) / factor;
}
