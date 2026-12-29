import { emptyMemory, write, writeZone, zoneSize, type Memory, type Zone } from './memory.ts';

export type Reader = 1 | 2;
export type Trit = '-' | '0' | '+';
export type Opcode = `${Trit}${Trit}${Trit}`;
export type Status = 'running' | 'stopped' | 'breakpoint' | 'overflow' | 'halt' | 'unused';

export function registers(digit: string) {
  return {
    p: digit.repeat(2), s: digit.repeat(18), r: digit.repeat(18),
    f: digit.repeat(5), c: digit.repeat(5), k: digit.repeat(9),
    w: digit, mb: digit.repeat(4),
  };
}
export type Registers = Readonly<ReturnType<typeof registers>>;
export type Instruction = Readonly<{
  word: string; opcode: Opcode; f: string; address: string; cell: string; keying: boolean;
}>;
export type Operation = Readonly<{
  instruction: Instruction; after: Registers; status: Status;
  written?: string; missingDrumZone?: boolean;
}>;
export type Frame = Readonly<{
  cycle: number; panel: boolean; from: string; to: string; operations: readonly Operation[];
}>;

export type Machine = Readonly<{
  registers: Registers;
  memory: Memory;
  drum: Readonly<Partial<Record<string, Zone>>>;
  tapes: Readonly<Record<Reader, Zone>>;
  paper: string;
  status: Status;
  singleStep: boolean;
  keying: boolean;
  code: string;
  stopAddress: string;
  stopMode: string;
  device: string;
  panelPending: boolean;
  cycles: number;
  decoded: Instruction | null;
  trace: readonly Frame[];
}>;

export function createMachine(): Machine {
  return {
    registers: registers('+'), memory: write(emptyMemory(), '----0', '+++++++++'),
    drum: {}, tapes: { 1: [], 2: [] }, paper: '', status: 'stopped',
    singleStep: false, keying: false, code: '0'.repeat(18), stopAddress: '00000',
    stopMode: '0', device: '0', panelPending: false, cycles: 0, decoded: null, trace: [],
  };
}

export function withRegisters(m: Machine, patch: Partial<Registers>): Machine {
  return { ...m, registers: { ...m.registers, ...patch } };
}

export function readTape(m: Machine, reader: Reader, zone: string): Machine {
  const tape = m.tapes[reader];
  return {
    ...m, memory: writeZone(m.memory, zone, tape),
    tapes: { ...m.tapes, [reader]: tape.slice(zoneSize) },
  };
}
