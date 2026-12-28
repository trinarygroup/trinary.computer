export const trits = ['−', '0', '+'] as const;
export type Trit = typeof trits[number];
export type Signal = Trit | 'Z';
export type Port = 0 | 1 | 2;
export type Inputs = [Trit, Trit, Trit];

// Each port points to the first port on its wire. Inputs on one wire share a source.
export const wiring = {
  separate: [0, 1, 2],
  first: [0, 0, 2],
  outer: [0, 1, 0],
  last: [0, 1, 1],
  all: [0, 0, 0],
} as const;
export type Wiring = keyof typeof wiring;
export const ports = [0, 1, 2] as const;

export function groups(mode: Wiring) {
  const wires = wiring[mode];
  return ports.filter(i => wires[i] === i).map(i => ports.filter(j => wires[j] === i));
}

export function evaluate(control: Port, inputs: Inputs, inputMode: Wiring, outputMode: Wiring) {
  const sources = wiring[inputMode];
  const outputs = wiring[outputMode];
  const value = inputs[sources[control]];
  return {
    control,
    inputs: sources.map(i => inputs[i]),
    outputs: outputs.map((wire): Signal => wire === outputs[control] ? value : 'Z'),
  };
}

// With the outputs joined the selected contact always drives the shared wire.
function mux(ctl: Trit, signals: Inputs, inputMode: Wiring = 'separate') {
  const control = ports.find(i => trits[i] === ctl)!;
  const { inputs, outputs: [value] } = evaluate(control, signals, inputMode, 'all');
  if (value === 'Z') throw new Error('Disconnected multiplexer output');
  return { control, inputs, value };
}

// The outer inputs share a wire; the middle one is tied to zero.
function passIfNonzero(ctl: Trit, signal: Trit) {
  return mux(ctl, [signal, '0', signal], 'outer');
}

export function halfAdder(a: Trit, b: Trit) {
  const previous = mux(a, ['+', '−', '0']);
  const next = mux(a, ['0', '+', '−']);
  const sum = mux(b, [previous.value, a, next.value]);
  const partialCarry = passIfNonzero(b, a);
  const carry = passIfNonzero(sum.value, partialCarry.value);
  return { previous, next, sum, partialCarry, carry };
}

export function truthTable(inputs: Inputs, inputMode: Wiring, outputMode: Wiring, exhaustive: boolean) {
  let combinations = [inputs];
  if (exhaustive) {
    for (const [source] of groups(inputMode)) {
      combinations = combinations.flatMap(values => trits.map(value => {
        const next: Inputs = [...values];
        next[source] = value;
        return next;
      }));
    }
  }
  return combinations.flatMap(values => ports.map(control => evaluate(control, values, inputMode, outputMode)));
}
