// Adapted from trinary.core.js.
import { bases, formatInteger, parseInteger } from '../numerals.ts';

const ternary = bases[1];

export function trits(n: number | bigint, width = 1): string {
  return formatInteger(BigInt(n), ternary).padStart(width, '0');
}

function integer(word: string): bigint {
  const value = parseInteger(word, ternary);
  if (value === null) throw new Error(`Invalid Setun word: ${word}`);
  return value;
}

export function sign(word: string): string {
  return word.match(/[+-]/)?.[0] ?? '0';
}

export function inverse(word: string): string {
  return word.replace(/[+-]/g, digit => digit === '+' ? '-' : '+');
}

export function sum(a: string, b: string): string {
  return trits(integer(a) + integer(b));
}

// A full product is 36 trits and can exceed Number.MAX_SAFE_INTEGER.
export function product(a: string, b: string): string {
  return trits(integer(a) * integer(b), 36);
}

export function digitProduct(a: string, b: string): string {
  const size = Math.min(a.length, b.length);
  let result = '';
  for (let i = size; i > 0; i--) {
    const x = a.at(-i), y = b.at(-i);
    result += x === '0' || y === '0' ? '0' : x === y ? '+' : '-';
  }
  return result;
}

export function shift(word: string, count: string): string {
  const n = Number(integer(count));
  const shifted = n < 0 ? word.slice(0, n) : word + '0'.repeat(n);
  return shifted.replace(/^0+/, '') || '0';
}

export function normalize(word: string) {
  const digits = word.replace(/^0+/, '') || '0';
  return {
    mantissa: ('0' + digits).slice(0, 18).padEnd(18, '0'),
    exponent: trits(digits.length + 1 - 18, 5),
  };
}
