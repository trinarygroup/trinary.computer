import { trits } from './arithmetic.ts';

// A zone contains 27 pairs of nine-trit cells. A '-' suffix names both
// halves; the physical addresses end in '0' and '+'.
export const zones = ['-', '0', '+'] as const;
export const suffixes = Array.from({ length: 27 }, (_, i) => trits(i - 13, 3))
  .flatMap(prefix => [prefix + '0', prefix + '+']);
export const zoneSize = suffixes.length;
const offsets = Object.fromEntries(suffixes.map((suffix, index) => [suffix, index]));
export type Zone = readonly string[];
export type Memory = Readonly<Record<string, Zone>>;

export function emptyMemory(): Memory {
  const blank: Zone = Array(zoneSize).fill('000000000');
  return { '-': blank, '0': blank, '+': blank };
}

function cell(word: string) {
  return word.slice(0, 9).replace(/[^+0-]/g, '0').padStart(9, '0');
}

export function read(memory: Memory, address: string): string {
  const bank = memory[address[0]];
  if (!address.endsWith('-')) return bank[offsets[address.slice(1)]];
  const high = offsets[address.slice(1, 4) + '0'];
  return bank[high] + bank[high + 1];
}

export function write(memory: Memory, address: string, word: string): Memory {
  const zone = address[0];
  const bank = memory[zone].slice();
  if (address.endsWith('-')) {
    const high = offsets[address.slice(1, 4) + '0'];
    const data = word.padEnd(18, '0');
    bank[high] = cell(data);
    bank[high + 1] = cell(data.slice(9));
  } else {
    bank[offsets[address.slice(1)]] = cell(word);
  }
  return { ...memory, [zone]: bank };
}

// A short tape overwrites only the cells it supplied.
export function writeZone(memory: Memory, zone: string, words: Zone): Memory {
  const data = words.slice(0, zoneSize).map(cell);
  return { ...memory, [zone]: data.concat(memory[zone].slice(data.length)) };
}
