import assert from 'node:assert/strict';
import test from 'node:test';
import { bases, formatInteger, parseInteger } from '../src/lib/numerals.ts';

test('all six bases agree on signed integers and zero', () => {
  for (const [value, expected] of [
    [42n, ['101010', '+---0', '52', '1wx', '42', '2a']],
    [-42n, ['-101010', '-+++0', '-52', 'z43', '-42', '-2a']],
    [0n, ['0', '0', '0', '0', '0', '0']],
  ]) {
    for (const [i, base] of bases.entries()) {
      assert.equal(formatInteger(value, base), expected[i]);
      assert.equal(parseInteger(expected[i], base), value);
    }
  }
});

test('balanced digits carry in both directions and large values stay exact', () => {
  for (const base of bases) {
    for (let n = -100n; n <= 100n; n++) {
      assert.equal(parseInteger(formatInteger(n, base), base), n);
    }
    const large = 2n ** 128n + 1n;
    for (const n of [large, -large]) {
      assert.equal(parseInteger(formatInteger(n, base), base), n);
    }
  }
});

test('accepts explicit signs and uppercase digits, rejects partial matches', () => {
  const valid = ['+0101010', '+---0', '+52', '1WX', '+042', '+2A'];
  const invalid = ['102', '+1', '78', '-4', '+', '0x2a'];
  for (const [i, base] of bases.entries()) {
    assert.equal(parseInteger(valid[i], base), 42n);
    assert.equal(parseInteger(invalid[i], base), null);
    assert.equal(parseInteger('', base), null);
  }
});
