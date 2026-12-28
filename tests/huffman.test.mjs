import assert from 'node:assert/strict';
import test from 'node:test';
import { encode } from '../src/lib/huffman.ts';

test('English sample uses three-way ternary merges and rounded size ratios', () => {
  const { count, binary, ternary, symbols } = encode('hologram');
  assert.equal(count, 8);
  assert.deepEqual(symbols[0], { symbol: 'o', frequency: 2, binary: 2, ternary: 1 });
  assert.deepEqual([binary.original, binary.size, binary.ratio], [64, 22, 34.38]);
  assert.deepEqual([ternary.original, ternary.size, ternary.ratio], [48, 14, 29.17]);
});

test('Russian sample retains tie ordering and merges the two singletons first', () => {
  const { symbols, binary, ternary } = encode('голограмма');
  assert.deepEqual(symbols.map(row => [row.symbol, row.frequency, row.binary, row.ternary]), [
    ['г', 2, 2, 1], ['о', 2, 3, 1], ['а', 2, 3, 2],
    ['м', 2, 2, 2], ['л', 1, 3, 3], ['р', 1, 3, 3],
  ]);
  assert.equal(binary.size, 26);
  assert.equal(ternary.size, 18);
});

test('empty input clears results and a single symbol gets a one-digit code', () => {
  assert.equal(encode(''), null);
  const { symbols, binary, ternary } = encode('🙂🙂🙂');
  assert.deepEqual(symbols, [{ symbol: '🙂', frequency: 3, binary: 1, ternary: 1 }]);
  assert.equal(binary.size, 3);
  assert.equal(ternary.size, 3);
});
