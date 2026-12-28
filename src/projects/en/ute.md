## How the UTE works

The control signal **CTL** closes the contact on the line with the matching label. For example, **CTL = 0** activates line “0”. If you send **+** to its input, you get **+** at its output. The other two contacts remain open.

Try changing CTL, then change the signal on the selected input. The diagram highlights the active line and the truth table highlights the row that matches the current signals.

The table shows **Z** when no source drives an output. This differs from **0**, which is one of the three signal values.

By default, the table shows all three values of CTL with the inputs held at their current values. Select “All input combinations” to see the full truth table.

## Connecting inputs and outputs

- **One input, three outputs: demultiplexer.** Join all three inputs and set the shared input to **+**. Change CTL to route the signal to each output in turn.
- **Three inputs, one output: multiplexer.** Join only the outputs. The shared output carries the signal from the input selected by CTL.
- **One input, one output: pass-through.** Join the three inputs together and the three outputs together. The signal reaches the shared output for every value of CTL. Only its path through the switch changes.

You can also join just two inputs or two outputs. Joined inputs share a single source. A dot marks a connection between wires, while an arch marks a crossing without a connection.

## Building a logic function

Join all three outputs and set each input to a constant value. CTL is now the argument of a function and the shared output gives its result.

For an **inverter**, set inputs “−”, “0” and “+” to **+**, **0** and **−** respectively. The inverter reverses the sign of CTL and leaves zero unchanged.

Each row below gives the input settings for one function.

| Function | Input − | Input 0 | Input + |
| --- | :---: | :---: | :---: |
| Identity | − | 0 | + |
| Inversion | + | 0 | − |
| Absolute value | + | 0 | + |
| Zero detector | − | + | − |

In the last two examples, inputs “−” and “+” have the same value, so they can share a wire. The zero detector uses + for “yes” and − for “no”.

With the inputs separate, you can independently choose one of three results for each of the three values of CTL. That gives **3 × 3 × 3 = 27** possible settings. A single UTE with a shared output can therefore implement every function that maps one trit to another.
