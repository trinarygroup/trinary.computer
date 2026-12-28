<script lang="ts">
  import { local, ui, type Locale } from '../i18n';
  import { drawSinchron, type ClockMode } from '../lib/sinchron';

  let { locale, mode = 'inline' }: { locale: Locale; mode?: ClockMode } = $props();
  const inline = $derived(mode === 'inline');
  let canvas: HTMLCanvasElement;
  let width = $state(0);
  let height = $state(0);

  $effect(() => {
    if (!width || !height) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = width;
    canvas.height = height;
    const tick = () => drawSinchron(ctx, new Date(), mode);
    tick();
    const timer = setInterval(tick, 50);
    return () => clearInterval(timer);
  });
</script>

{#snippet face()}
  <canvas
    id={inline ? 'trinary-clock-sinchron-canvas' : 'trinary-clock-sinchron'}
    aria-label={ui[locale].clock}
    bind:this={canvas}
    bind:clientWidth={width}
    bind:clientHeight={height}
  ></canvas>
{/snippet}

{#if inline}
  <a class="clock" href={local(locale, '/projects/sinchron/fullscreen')} aria-label={ui[locale].clock}>
    {@render face()}
  </a>
{:else}
  {@render face()}
{/if}
