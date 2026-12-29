// Public controls. Each action returns a new snapshot; the caller owns the clock.
import { decodeTape } from './io.ts';
import { emptyMemory, write } from './memory.ts';
import { cycle, executePanel } from './processor.ts';
import { readTape, registers, withRegisters, type Machine, type Reader } from './state.ts';

export { createMachine, type Machine, type Reader } from './state.ts';

export function load(m: Machine, reader: Reader, text: string): Machine {
  return { ...m, tapes: { ...m.tapes, [reader]: decodeTape(text) } };
}

export function setCell(m: Machine, address: string, word: string): Machine {
  return { ...m, memory: write(m.memory, address, word) };
}

// A reset leaves switches, drum, paper and remaining tape intact.
export function reset(m: Machine): Machine {
  return {
    ...m, registers: registers('0'), memory: emptyMemory(), status: 'stopped',
    panelPending: false, cycles: 0, decoded: null, trace: [],
  };
}

export function boot(m: Machine): Machine {
  const ready = readTape(reset(m), 1, '0');
  return withRegisters({ ...ready, status: 'running' }, { c: '0000+' });
}

export function stop(m: Machine): Machine {
  return m.status === 'running' ? { ...m, status: 'stopped' } : m;
}

export function step(m: Machine): Machine {
  return stop(m.panelPending ? executePanel(m) : cycle({ ...m, status: 'running' }));
}

export function start(m: Machine): Machine {
  return m.singleStep ? step(m) : { ...m, status: 'running' };
}

// In single-step mode the panel instruction waits in K until Start.
export function command(m: Machine, word: string): Machine {
  const k = word.slice(0, 9).replace(/[^+0-]/g, '0').padStart(9, '0');
  const ready = withRegisters(m, { k });
  return m.singleStep ? { ...ready, panelPending: true, status: 'stopped' } : executePanel(ready);
}

export function advance(m: Machine, cycles: number): Machine {
  for (let i = 0; i < cycles && m.status === 'running'; i++) m = cycle(m);
  return m;
}
