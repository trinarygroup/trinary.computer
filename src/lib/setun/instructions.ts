import { digitProduct, inverse, normalize, product, shift, sign, sum } from './arithmetic.ts';
import { printZone } from './io.ts';
import { read, write, writeZone } from './memory.ts';
import { readTape, withRegisters, type Instruction, type Machine, type Opcode } from './state.ts';

export function decode(m: Machine): Instruction {
  const { k: word, f } = m.registers;
  const index = word[8] === '+' ? f : word[8] === '-' ? inverse(f) : '0';
  const address = sum(word.slice(0, 5), index).padStart(5, '0').slice(-5);
  return {
    word, opcode: word.slice(5, 8) as Opcode, f, address, keying: m.keying,
    cell: m.keying ? m.code : read(m.memory, address),
  };
}

function accumulate(m: Machine, s: string): Machine {
  return withRegisters(m, { s, w: sign(s) });
}

function multiply(m: Machine, opcode: Opcode, operand: string): Machine {
  const { s, r } = m.registers;
  const full = product(opcode === '++-' ? s : operand, opcode === '++0' ? s : r);
  const high = full.slice(2, 20);
  const overflow = full.slice(0, 2) !== '00';
  const result = opcode === '++0' ? full.slice(0, 20)
    : sum(opcode === '++-' ? operand : s, high).padStart(20, '0');
  const p = result.slice(0, 2);
  const next = accumulate(withRegisters(m, { p, r: opcode === '++0' ? s : r }), result.slice(-18));
  // WS tests the final sum for overflow only on multiply-plus.
  return overflow || (opcode === '+++' && p !== '00') ? { ...next, status: 'overflow' } : next;
}

function transfer(m: Machine, opcode: Opcode, address: string): Machine {
  const zone = address[0];
  const unit = address.slice(1);
  if (opcode === '-0+') {
    // Zones are immutable, so the drum can retain the current zone by reference.
    return withRegisters({ ...m, drum: { ...m.drum, [unit]: m.memory[zone] } }, { mb: unit });
  }
  if (opcode === '-0-') {
    const words = m.drum[unit];
    return words ? withRegisters({ ...m, memory: writeZone(m.memory, zone, words) }, { mb: unit }) : m;
  }
  if (unit === '000+') return readTape(m, 1, zone);
  if (unit === '00+0') return readTape(m, 2, zone);
  if (unit === '0-00') {
    const text = printZone(m.memory[zone]);
    if (text) return { ...m, paper: m.paper + (m.paper ? '\n' : '') + text };
  }
  return m;
}

// A decoded operand is a snapshot: a repeated instruction does not re-read it.
export function execute(m: Machine, { address, opcode, cell, keying }: Instruction): Machine {
  const r = m.registers;
  const operand = cell.padEnd(18, '0');
  switch (opcode) {
    case '+00': return accumulate(m, operand);
    case '+0+': case '+0-': {
      const result = sum(r.s, opcode === '+0+' ? operand : inverse(operand));
      // Unlike multiplication, the lamps show the *unpadded* sum's leading digits.
      const p = result.slice(-20).slice(0, 2).padStart(2, '0');
      const next = accumulate(withRegisters(m, { p }), result.slice(-18).padStart(18, '0'));
      return result.length > 18 ? { ...next, status: 'overflow' } : next;
    }
    case '++0': case '+++': case '++-': return multiply(m, opcode, operand);
    case '+-0': return accumulate(m, digitProduct(operand, r.s));
    case '+-+': case '+--': {
      const next = withRegisters(m, { r: operand, w: sign(operand) });
      return opcode === '+--' ? { ...next, status: 'halt' } : next;
    }
    case '0+0': case '0++': case '0+-':
      return r.w === opcode[2] ? withRegisters(m, { c: address }) : m;
    case '000': return withRegisters(m, { c: address });
    case '00+': return { ...m, memory: write(m.memory, address, r.c.padEnd(9, '0')) };
    case '00-': return withRegisters({ ...m, memory: write(m.memory, address, r.f.padEnd(9, '0')) }, { w: sign(r.f) });
    case '0-0': case '0-+': case '0--': {
      const base = opcode === '0-0' ? '0' : opcode === '0-+' ? r.c : r.f;
      const f = sum(base, cell.slice(0, 5)).padStart(5, '0').slice(0, 5);
      return withRegisters(m, { f, w: sign(f) });
    }
    case '-+0': return accumulate(m, shift(r.s, cell.slice(0, 5)).padStart(18, '0'));
    case '-++': {
      const value = keying ? cell : r.s;
      return withRegisters({ ...m, memory: write(m.memory, address, value) }, { w: sign(value) });
    }
    case '-+-': {
      const { mantissa, exponent } = normalize(r.s);
      return accumulate({ ...m, memory: write(m.memory, address, mantissa) }, exponent.padEnd(18, '0'));
    }
    case '-00': case '-0+': case '-0-': return transfer(m, opcode, address);
    case '--0': case '--+': case '---': return { ...m, status: 'unused' };
  }
}
