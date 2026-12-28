import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, groups, halfAdder, trits, truthTable, wiring } from '../src/lib/ute.ts';

test('the half adder gates A by B and then by the sum for all nine pairs', () => {
  const number = trit => trits.indexOf(trit) - 1;
  for (const a of trits) for (const b of trits) {
    const { sum, partialCarry, carry } = halfAdder(a, b);
    assert.equal(trits[partialCarry.control], b);
    assert.equal(partialCarry.value, b === '0' ? '0' : a);
    assert.equal(trits[carry.control], sum.value);
    assert.deepEqual(carry.inputs, [partialCarry.value, '0', partialCarry.value]);
    assert.equal(carry.value, a === b ? a : '0');
    assert.equal(number(a) + number(b), 3 * number(carry.value) + number(sum.value));
  }
});

test('a shared input routes zero to one output, leaving the other two disconnected', () => {
  const rows = truthTable(['0', '+', '−'], 'all', 'separate', false);
  assert.deepEqual(rows.map(row => row.outputs), [
    ['0', 'Z', 'Z'], ['Z', '0', 'Z'], ['Z', 'Z', '0'],
  ]);
});

test('only the selected contact connects the input and output groups', () => {
  assert.deepEqual(evaluate(2, ['+', '0', '−'], 'outer', 'last'), {
    control: 2, inputs: ['+', '0', '+'], outputs: ['Z', '+', '+'],
  });
  assert.deepEqual(evaluate(1, ['+', '0', '−'], 'outer', 'outer').outputs, ['Z', '0', 'Z']);
});

test('three independent inputs and one output implement all 27 unary functions', () => {
  const functions = new Set();
  for (const a of trits) for (const b of trits) for (const c of trits) {
    const rows = truthTable([a, b, c], 'separate', 'all', false);
    const values = rows.map(row => row.outputs[0]);
    assert.deepEqual(values, [a, b, c]);
    functions.add(values.join(''));
  }
  assert.equal(functions.size, 27);
});

test('full tables enumerate each possible state once for every wiring combination', () => {
  for (const input of Object.keys(wiring)) for (const output of Object.keys(wiring)) {
    const rows = truthTable(['−', '0', '+'], input, output, true);
    assert.equal(rows.length, 3 ** (groups(input).length + 1));
    assert.equal(new Set(rows.map(row => row.control + row.inputs.join(''))).size, rows.length);
    for (const { control, inputs, outputs } of rows) {
      for (const group of groups(input)) assert.ok(group.every(i => inputs[i] === inputs[group[0]]));
      for (const group of groups(output)) {
        const expected = group.includes(control) ? inputs[control] : 'Z';
        assert.ok(group.every(i => outputs[i] === expected));
      }
    }
  }
});
