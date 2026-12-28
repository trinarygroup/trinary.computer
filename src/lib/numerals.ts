export const bases = [
  { id: 'bin', digits: '01', pattern: /^[+\-]?[01]+$/, prefix: '0b' },
  { id: 'tri', digits: '-0+', pattern: /^[+0\-]+$/ },
  { id: 'oct', digits: '01234567', pattern: /^[+\-]?[0-7]+$/, prefix: '0o' },
  { id: 'non', digits: 'wxyz01234', pattern: /^[wxyzWXYZ0-4]+$/ },
  { id: 'dec', digits: '0123456789', pattern: /^[+\-]?[0-9]+$/, prefix: '' },
  { id: 'hex', digits: '0123456789abcdef', pattern: /^[+\-]?[0-9a-fA-F]+$/, prefix: '0x' },
] as const;

export type Base = typeof bases[number];

export function parseInteger(input: string, base: Base): bigint | null {
  if (!base.pattern.test(input)) return null;
  if ('prefix' in base) {
    const magnitude = BigInt(base.prefix + input.replace(/^[+-]/, ''));
    return input.startsWith('-') ? -magnitude : magnitude;
  }

  const radix = BigInt(base.digits.length);
  const zero = base.digits.indexOf('0');
  let value = 0n;
  for (const digit of input.toLowerCase()) {
    value = value * radix + BigInt(base.digits.indexOf(digit) - zero);
  }
  return value;
}

export function formatInteger(value: bigint, base: Base): string {
  if ('prefix' in base) return value.toString(base.digits.length);

  const radix = BigInt(base.digits.length);
  const half = radix / 2n;
  let result = '';
  do {
    // Carry in either direction to keep the remainder in [-half, half].
    let digit = value % radix;
    if (digit > half) digit -= radix;
    if (digit < -half) digit += radix;
    result = base.digits[Number(digit + half)] + result;
    value = (value - digit) / radix;
  } while (value !== 0n);
  return result;
}
