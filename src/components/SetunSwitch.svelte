<script lang="ts">
  let { x, y, label, number, modes, onchange }: {
    x: number;
    y: number;
    label: string;
    number?: number;
    modes?: string[];
    onchange: (value: string) => void;
  } = $props();

  // A three-position lever passes through neutral in both directions.
  const positions = $derived(modes?.length === 1 ? '-+' : '0+0-');
  let index = $state(0);
  const value = $derived(positions[index]);
  const angle = $derived(!modes ? 0 : modes.length === 1 ? -90 : 90);

  function toggle() {
    index = (index + 1) % positions.length;
    onchange(positions[index]);
  }
</script>

<g class="switcher" transform="translate({x} {y})" role="button" tabindex="0"
  aria-label="{label} {value}" data-value={value} onclick={toggle}
  onkeydown={event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
    }
  }}>
  <rect x="-8" y="-12" width="16" height="32" fill="transparent" />
  <g transform="rotate({angle})">
    <rect x="-3" y="-10" height="20" width="6" rx="1" fill="#eee" stroke="black" stroke-width="0.5" />
    {#if value === '0'}
      <ellipse rx="5" ry="4" fill="#ccc" stroke="#333" />
      <ellipse rx="3" ry="2" fill="#ccc" stroke="#333" />
    {:else}
      <g transform="rotate({value === '+' ? 0 : 180})" fill={value === '+' ? '#999' : '#ccc'} stroke="black">
        <circle r="3" />
        <polyline points="-4,0 -5,-8 5,-8 4,0" />
        <ellipse cy="-8" rx="4" ry="2.5" fill={value === '+' ? '#ccc' : '#999'} />
      </g>
    {/if}
  </g>
  {#if modes}
    {#each modes.length === 1 ? ['+'] : ['-', '+'] as sign, i}
      <g transform="translate({modes.length === 1 ? -20 : i * 50 - 25} 0)">
        <circle r="7" fill="#ccc" stroke="black" />
        <circle r="5" fill={value === sign ? 'yellow' : '#f2f3f7'} stroke="#555" />
      </g>
    {/each}
    {#each modes as mode, i}
      <text x={modes.length === 1 ? -10 : i * 25 - 25} y="20">{mode}</text>
    {/each}
  {:else}
    <text y="20">{number}</text>
  {/if}
</g>

<style>
  .switcher { cursor: pointer; }
</style>
