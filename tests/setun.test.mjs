import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { bases, parseInteger } from '../src/lib/numerals.ts';
import { digitProduct, inverse, normalize, product, shift, sum, trits } from '../src/lib/setun/arithmetic.ts';
import { decodeTape, nonary, printZone, textToCode } from '../src/lib/setun/io.ts';
import { advance, boot, command, createMachine, load, reset, setCell, start, step, stop } from '../src/lib/setun/machine.ts';
import { emptyMemory, read, write, writeZone } from '../src/lib/setun/memory.ts';
import { instructions } from '../src/lib/setun/reference.ts';

test('balanced arithmetic carries, shifts and retains all 36 product trits', () => {
  assert.equal(sum('++', '+'), '+--');
  assert.equal(sum('--', '-'), '-++');
  assert.equal(inverse('0-+0'), '0+-0');
  assert.equal(digitProduct('0+-+', '+--0'), '0-+0');
  assert.equal(shift('00+-', '+'), '+-0');
  assert.equal(shift('00+-', '-'), '+');
  assert.equal(shift('00+-', '--'), '0');
  assert.deepEqual(normalize('000+-'), { mantissa: '0+-'.padEnd(18, '0'), exponent: trits(-15, 5) });
  const max = (3n ** 18n - 1n) / 2n;
  const result = product('+'.repeat(18), '-'.repeat(18));
  assert.equal(result.length, 36);
  assert.equal(parseInteger(result, bases[1]), -max * max);
});

test('three 54-cell zones share storage with paired words', () => {
  let memory = emptyMemory();
  for (const zone of ['-', '0', '+']) {
    const words = Array.from({ length: 54 }, (_, i) => zone + trits(i, 8));
    memory = writeZone(memory, zone, words);
    assert.deepEqual(memory[zone], words);
    assert.equal(read(memory, zone + '----'), words[0] + words[1]);
    assert.equal(read(memory, zone + '+++-'), words[52] + words[53]);
  }
  const changed = write(memory, '0000-', '+'.repeat(9) + '-'.repeat(9));
  assert.equal(read(changed, '00000'), '+'.repeat(9));
  assert.equal(read(changed, '0000+'), '-'.repeat(9));
  assert.notEqual(read(memory, '0000-'), read(changed, '0000-'));
  assert.equal(changed['+'], memory['+']);
});

test('tape aliases, trit padding and printer shift codes', () => {
  assert.deepEqual(decodeTape('0zyxw 04300'), decodeTape('0ЦУХЖ\n0чз00'));
  assert.deepEqual(decodeTape('+-0\n-'), ['+-0000000', '-00000000']);
  assert.equal(printZone(['0++++-0++', '++0-0-+0-', '---000000']), 'T4\nС');
});

test('a panel instruction in single-step mode executes only on Start', () => {
  const panel = { ...createMachine(), singleStep: true, keying: true, code: '+0-'.repeat(6) };
  const waiting = command(panel, '0000--++0'); // Store the keyed code at a double address.
  const m = start(waiting);
  assert.equal(read(waiting.memory, '0000-'), '0'.repeat(18));
  assert.equal(read(m.memory, '0000-'), m.code);
  assert.equal(m.trace[0].operations[0].written, m.code);
  assert.equal(m.status, 'stopped');
  assert.equal(m.cycles, 0);
  const indexed = { ...m, keying: false, registers: { ...m.registers, f: '0000+' } };
  const result = start(command(indexed, '00000+00+')); // Load from address 0 + F.
  assert.equal(result.registers.s, '+0-'.repeat(3) + '0'.repeat(9));
});

test('reader 2, drum transfers, and independent machines', () => {
  const loaded = load(createMachine(), 2, '+-+');
  const readIn = command(loaded, '+00+0-000'); // FT-2 to zone +
  assert.equal(readIn.tapes[2].length, 0);
  assert.deepEqual(loaded.tapes[2], ['+-+000000']);
  const saved = command(readIn, '+000+-0+0'); // zone + to drum 000+
  const changed = setCell(saved, '+---0', '---------');
  const m = command(reset(changed), '-000+-0-0'); // drum 000+ to zone -
  assert.equal(m.registers.mb, '000+');
  assert.equal(read(m.memory, '----0'), '+-+000000');
  assert.deepEqual(readIn.drum, {});
  assert.ok(command(readIn, '-000+-0-0').trace.at(-1).operations[0].missingDrumZone);
  assert.deepEqual(createMachine().drum, {});
});

test('breakpoints stop before executing and Start resumes at the next cell', () => {
  let m = boot(createMachine());
  m = setCell(m, '0000+', '00000+000');
  m = setCell(m, '000+0', '00000+--0');
  m = setCell(m, '00000', '+++++++++');
  m = advance({ ...m, stopMode: '-', stopAddress: '0000+' }, 10);
  assert.equal(m.status, 'breakpoint');
  assert.equal(m.registers.s, '0'.repeat(18));
  assert.equal(m.registers.c, '000+0');
  m = advance(start(m), 10);
  assert.equal(m.registers.r, '+'.repeat(9) + '0'.repeat(9));
  assert.equal(m.status, 'halt');
});

test('terminal preserves word widths, Cyrillic aliases and the WS key table', () => {
  assert.equal(nonary('0000-'), '00z');
  assert.equal(nonary('0---0-+0-'), '0wxyz');
  assert.equal(nonary('0---0-+0-', 'ru'), '0жхуц');
  assert.equal(textToCode('AА6'), '+-0'.repeat(3));
  assert.equal(textToCode('CС?F-_'), '+0-' + '--+'.repeat(3)); // Only Cyrillic С.
  assert.equal(textToCode('ЩЮЯ '), '+++-000+-+0+');
  for (let i = -13; i <= 13; i++) {
    const opcode = trits(i, 3);
    assert.ok(instructions[opcode].en && instructions[opcode].ru && instructions[opcode].formula);
    const result = command(reset(createMachine()), `00000${opcode}0`);
    assert.equal(result.decoded.opcode, opcode);
    assert.equal(result.status, opcode.startsWith('--') ? 'unused' : opcode === '+--' ? 'halt' : 'running');
  }
});

test('double fetch repeats the high half, then clears its halt on the low decode', () => {
  const ready = setCell(boot(createMachine()), '0000-', '000+0+--0' + '000++0000');
  const m = advance({ ...ready, registers: { ...ready.registers, c: '0000-' } }, 1);
  assert.equal(m.status, 'running');
  assert.equal(m.registers.c, '000++');
  assert.deepEqual(m.trace[0].operations.map(op => op.status), ['halt', 'halt', 'running']);
});

test('double fetch checks the previous effective address before decoding K', () => {
  const ready = setCell(boot(createMachine()), '0000-', '000+0+000' + '000++0000');
  const pair = { ...ready, registers: { ...ready.registers, c: '0000-' }, stopMode: '+', stopAddress: '000+0' };
  const m = advance(pair, 1);
  assert.equal(m.status, 'running');
  assert.equal(m.registers.c, '000++');
  const blocked = advance(command(pair, '000+0+000'), 1);
  assert.equal(blocked.status, 'breakpoint');
  assert.equal(blocked.trace.at(-1).operations.length, 0);
  const low = advance({ ...pair, stopAddress: '000++' }, 1);
  assert.equal(low.status, 'breakpoint');
  assert.equal(low.trace[0].operations.at(-1).instruction.opcode, '000');
});

test('step, batched and split execution agree without mutating earlier snapshots', () => {
  const ready = boot(load(createMachine(), 1, '+0-'));
  const snapshot = structuredClone(ready);
  const once = step(stop(ready));
  assert.deepEqual(once, stop(advance(ready, 1)));
  const m = advance(ready, 24);
  assert.deepEqual(m, advance(advance(ready, 8), 16));
  assert.deepEqual(ready, snapshot);
  assert.equal(m.trace.length, 10);
  assert.equal(m.trace[0].cycle, 14);
  assert.equal(m.trace.at(-1).to, m.registers.c);
  assert.equal(advance(once, 50), once);
  assert.deepEqual(reset(m).trace, []);
  assert.equal(boot(m).decoded, null);
});

const tapes = [
  {
    file: 'test1.txt',
    output: '\nTEСT1',
    trace: '504f51aca763dbeb4294dd30502010bb11efc91ca2b021ef640cfda8a44bf578',
  },
  {
    file: 'test4.txt',
    output: '\nTEСT4',
    trace: 'cbb33c50656565a1affc1bc2838f97dd7056b18fdb1e13b72cdfd6dfed24290a',
  },
];

for (const tape of tapes) {
  test(`${tape.file} matches the original processor through the first printout`, () => {
    const listing = readFileSync(new URL(`../src/lib/setun/tapes/${tape.file}`, import.meta.url), 'utf8');
    let machine = boot(load(createMachine(), 1, listing));
    const trace = createHash('sha256');
    for (let cycle = 0; cycle < 500_000 && machine.status === 'running' && !machine.paper; cycle++) {
      machine = advance(machine, 1);
      const { p, s, r, f, c, k, w, mb } = machine.registers;
      trace.update([p, s, r, f, c, k, w, mb].join('|'));
    }
    assert.equal(machine.paper, tape.output);
    assert.equal(trace.digest('hex'), tape.trace);
  });
}
