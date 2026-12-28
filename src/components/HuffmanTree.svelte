<script lang="ts">
  import { on } from 'svelte/events';
  import { symbolLabel, type HuffmanNode } from '../lib/huffman';

  let { id, title, root }: { id: string; title: string; root: HuffmanNode } = $props();
  const diagram = $derived.by(() => {
    type Point = { x: number; y: number; label: string; branch: boolean };
    const nodes: Point[] = [];
    const edges: { from: Point; to: Point }[] = [];
    let width = 0;
    let height = 0;

    // Space leaves evenly and center each parent over its children.
    function place(node: HuffmanNode, y: number): Point {
      height = Math.max(height, y + 20);
      if ('symbol' in node) {
        const leaf = { x: width + 20, y, label: symbolLabel(node.symbol), branch: false };
        width += 40;
        nodes.push(leaf);
        return leaf;
      }
      const children = node.children.map(child => place(child, y + 48));
      const x = (children[0].x + children[children.length - 1].x) / 2;
      const parent = { x, y, label: `#${node.id}`, branch: true };
      nodes.push(parent);
      for (const child of children) edges.push({ from: parent, to: child });
      return parent;
    }
    place(root, 20);
    return { nodes, edges, width, height };
  });

  let svg: SVGSVGElement;
  let width = $state(0);
  let zoom = $state(1);
  let x = $state(0);
  let y = $state(0);
  let startX = 0;
  let startY = 0;
  const scale = $derived(zoom * Math.min(1, width / diagram.width, 300 / diagram.height));

  function changeZoom(direction: number) {
    zoom = Math.min(32, Math.max(0.25, zoom * (direction > 0 ? 1.15 : 1 / 1.15)));
  }

  function wheelZoom(element: HTMLDivElement) {
    return on(element, 'wheel', event => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      changeZoom(-event.deltaY);
    }, { passive: false });
  }

  function keyZoom(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || !svg.matches(':hover')) return;
    if (event.target instanceof HTMLTextAreaElement) return;
    if (event.key === '+' || event.key === '=') changeZoom(1);
    if (event.key === '-') changeZoom(-1);
  }
</script>

<svelte:window onkeydown={keyZoom} />
<div class="flex items-center gap-2">
  <h4>{title}</h4>
  <button aria-label="{title}: −" onclick={() => changeZoom(-1)}>−</button>
  <button aria-label="{title}: +" onclick={() => changeZoom(1)}>+</button>
</div>
<div {id} class="tr-diagram" bind:clientWidth={width} {@attach wheelZoom}>
  <svg
    bind:this={svg}
    role="img" aria-label={title}
    width="100%" height="300"
    class={['block cursor-grab select-none active:cursor-grabbing', zoom > 1 ? 'touch-none' : 'touch-pan-y']}
    onpointerdown={event => {
      svg.setPointerCapture(event.pointerId);
      startX = event.clientX - x;
      startY = event.clientY - y;
    }}
    onpointermove={event => {
      if (!svg.hasPointerCapture(event.pointerId)) return;
      x = event.clientX - startX;
      y = event.clientY - startY;
    }}
  >
    <g transform="translate({width / 2 + x} {150 + y}) scale({scale}) translate({-diagram.width / 2} {-diagram.height / 2})">
      {#each diagram.edges as { from, to }}
        <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
      {/each}
      {#each diagram.nodes as node}
        <g class={{ node: node.branch }}>
          <circle cx={node.x} cy={node.y} r="15" />
          <text x={node.x} y={node.y}>{node.label}</text>
        </g>
      {/each}
    </g>
  </svg>
</div>

<style>
  line { stroke: #333; }
  text { fill: white; font: 14px sans-serif; text-anchor: middle; dominant-baseline: middle; }
  circle { fill: #369; stroke: #000; }
  .node circle { fill: #ddd; stroke: #333; }
  .node text { fill: #333; font-size: 10px; }
</style>
