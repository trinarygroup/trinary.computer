import { sum } from './arithmetic.ts';
import { decode, execute } from './instructions.ts';
import { read } from './memory.ts';
import { withRegisters, type Instruction, type Machine, type Operation } from './state.ts';

function nextAddress(address: string) {
  if (address === '+++++') return '----0';
  if (address === '0++++') return '+---0';
  if (address === '-++++') return '0---0';
  const increment = address[4] === '0' ? '+' : address[4] === '+' ? '+-' : '++';
  return sum(address, increment).padStart(5, '0');
}

function breakpoint(m: Machine, instruction: Instruction | null) {
  if (m.stopMode === '-') return m.stopAddress === m.registers.c;
  if (m.stopMode !== '+' || m.stopAddress !== instruction?.address) return false;
  if (m.device === '-') return instruction.opcode === '-0+' || instruction.opcode === '-0-';
  if (m.device === '+') return instruction.opcode === '-00';
  return true;
}

function fetch(m: Machine, address: string) {
  return withRegisters(m, { k: read(m.memory, address) });
}

function operation(instruction: Instruction, result: Machine): Operation {
  const op = { instruction, after: result.registers, status: result.status };
  if (result.status === 'breakpoint') return op;
  const { opcode, address } = instruction;
  switch (opcode) {
    case '00+': case '00-': case '-++': case '-+-':
      return { ...op, written: read(result.memory, address) };
    case '-0-': return { ...op, missingDrumZone: !result.drum[address.slice(1)] };
    default: return op;
  }
}

// WS retains the ten most recent frames, not ten full machine snapshots.
function finish(result: Machine, from: string, operations: Operation[], panel = false): Machine {
  const to = !panel && result.registers.c === from ? nextAddress(from) : result.registers.c;
  const frame = { cycle: result.cycles, panel, from, to, operations };
  return {
    ...result, registers: { ...result.registers, c: to },
    cycles: result.cycles + (panel ? 0 : 1), decoded: operations.at(-1)?.instruction ?? result.decoded,
    trace: [...result.trace.slice(-9), frame],
  };
}

function runLast(m: Machine, from: string, prior: Operation[]): Machine {
  const instruction = decode(m);
  const result: Machine = breakpoint(m, instruction) ? { ...m, status: 'breakpoint' } : execute(m, instruction);
  return finish(result, from, [...prior, operation(instruction, result)]);
}

export function cycle(m: Machine): Machine {
  const from = m.registers.c;
  if (!from.endsWith('-')) return runLast(fetch(m, from), from, []);

  // Original WS checks the previous effective address before decoding K.
  const prefix = from.slice(0, 4);
  const high = fetch(m, prefix + '0');
  if (breakpoint(high, high.decoded)) return finish({ ...high, status: 'breakpoint' }, from, []);

  // Repeat the same decoded operand, then fetch the low word *after* both
  // writes. Decoding the low half clears any halt from the high half.
  const instruction = decode(high);
  const first = execute(high, instruction);
  const second = execute(first, instruction);
  const low = fetch({ ...second, status: 'running' }, prefix + '+');
  return runLast(low, from, [operation(instruction, first), operation(instruction, second)]);
}

// A panel command executes K directly without advancing C or counting a cycle.
export function executePanel(m: Machine): Machine {
  const instruction = decode(m);
  const result = execute({ ...m, status: 'running', panelPending: false }, instruction);
  return finish(result, m.registers.c, [operation(instruction, result)], true);
}
