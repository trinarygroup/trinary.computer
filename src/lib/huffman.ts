type SymbolRow = { symbol: string; frequency: number; binary: number; ternary: number };
export type HuffmanNode = SymbolRow | { id: number; frequency: number; children: HuffmanNode[] };

function buildTree(symbols: SymbolRow[], system: 'binary' | 'ternary') {
  const queue: HuffmanNode[] = [...symbols];
  let id = 0;
  do {
    // An even ternary alphabet needs one two-way merge before the three-way merges.
    const arity = system === 'ternary' && queue.length % 2 === 1 ? 3 : 2;
    const children = queue.splice(-arity).reverse();
    const frequency = children.reduce((sum, child) => sum + child.frequency, 0);
    // As in the original encoder, take the newest node first on ties.
    let index = queue.length;
    while (index > 0 && queue[index - 1].frequency < frequency) index--;
    queue.splice(index, 0, { id: id++, frequency, children });
  } while (queue.length > 1);

  function measure(node: HuffmanNode, depth: number): number {
    if ('children' in node) {
      return node.children.reduce((sum, child) => sum + measure(child, depth + 1), 0);
    }
    node[system] = depth;
    return depth * node.frequency;
  }

  const root = queue[0];
  const size = measure(root, 0);
  const original = root.frequency * (system === 'binary' ? 8 : 6);
  return { root, size, original, ratio: Math.round(10000 * size / original) / 100 };
}

export function encode(text: string) {
  if (!text) return null;
  const counts: Record<string, number> = Object.create(null);
  for (const symbol of text) counts[symbol] = (counts[symbol] ?? 0) + 1;
  const symbols = Object.entries(counts)
    .map(([symbol, frequency]) => ({ symbol, frequency, binary: 0, ternary: 0 }))
    .sort((a, b) => b.frequency - a.frequency);
  const binary = buildTree(symbols, 'binary');
  const ternary = buildTree(symbols, 'ternary');
  return { count: binary.root.frequency, symbols, binary, ternary };
}

export function symbolLabel(symbol: string) {
  switch (symbol) {
    case ' ': return '␠';
    case '\t': return '␉';
    case '\r': return '␍';
    case '\n': return '␤';
    default: return symbol;
  }
}
