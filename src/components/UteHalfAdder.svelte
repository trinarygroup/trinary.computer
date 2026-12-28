<script lang="ts">
  import type { Locale } from '../i18n';
  import { halfAdder, ports, trits, type Trit } from '../lib/ute';

  let { locale }: { locale: Locale } = $props();
  const ru = $derived(locale === 'ru');
  let a = $state<Trit>('+');
  let b = $state<Trit>('+');
  const circuit = $derived(halfAdder(a, b));
  const sumLabel = $derived(ru ? 'Сумма' : 'Sum');
  const carryLabel = $derived(ru ? 'Перенос' : 'Carry');
  const result = $derived(`S = ${circuit.sum.value}, C = ${circuit.carry.value}`);
  const number = (value: Trit) => value === '−' ? '(−1)' : value === '+' ? '1' : '0';
</script>

{#snippet operand(name: string, value: Trit, set: (value: Trit) => void)}
  <div class="operand" role="group" aria-label={name}>
    <strong>{name}</strong>
    {#each trits as trit}
      <button type="button" aria-pressed={value === trit} onclick={() => set(trit)}>{trit}</button>
    {/each}
  </div>
{/snippet}

{#snippet gate(x: number, y: number, name: keyof typeof circuit)}
  {const state = $derived(circuit[name])}
  {const shared = $derived(name === 'partialCarry' || name === 'carry')}
  <g transform="translate({x} {y})">
    <rect x="-58" y="-56" width="116" height="112" rx="10" />
    {#if shared}
      <circle class={{ live: state.control !== 1 }} cx="-116" r="3.5" />
    {/if}
    {#each ports as i}
      {const offset = $derived((i - 1) * 34)}
      <g transform="translate(0 {offset})" class={{ live: state.control === i }}>
        <text class="port" x="-42" y="-10">{trits[i]}</text>
        {#if shared && i !== 1}
          <path d="M-116 {-offset} V0 H-58" />
        {:else if name !== 'sum'}
          <text x="-96">{state.inputs[i]}</text>
          <path d="M-82 0 H-58" />
        {/if}
        <path d="M-58 0 H-14 M14 0 H80 V{-offset}" />
        <g transform="translate(-14 0)"><path class="arm" d="M0 0 H28" /></g>
        <circle class="contact" cx="-14" r="3.5" />
        <circle class="contact" cx="14" r="3.5" />
      </g>
    {/each}
    <circle class="live" cx="80" r="3.5" />
  </g>
{/snippet}

<section class="adder not-prose" aria-labelledby="half-adder">
  <h2 id="half-adder">{ru ? 'Троичный полусумматор на пяти UTE' : 'A ternary half adder with five UTEs'}</h2>
  <p>{ru
    ? 'Выберите два трита A и B. Полусумматор выдаёт трит суммы S и перенос C в следующий разряд: A + B = 3 × C + S.'
    : 'Choose two trits A and B. The half adder produces a sum trit S and a carry C into the next position: A + B = 3 × C + S.'}</p>
  <div class="controls">
    {@render operand('A', a, value => a = value)}
    {@render operand('B', b, value => b = value)}
    <output>{result}</output>
  </div>
  <div class="drawing">
    <svg viewBox="0 0 860 490" role="img" aria-labelledby="adder-title adder-desc">
      <title id="adder-title">{ru ? 'Схема троичного полусумматора' : 'Ternary half adder circuit'}</title>
      <desc id="adder-desc">A = {a}, B = {b}, {result}.</desc>

      <!-- A controls both cyclic shifts and feeds the sum and carry paths. -->
      <text x="30" y="172">A = {a}</text>
      <path class="live" d="M10 194 H62 V22 H180 V44 M62 194 V218 H180 V232" />
      <circle class="live" cx="62" cy="194" r="3.5" />
      <circle class="live" cx="62" cy="218" r="3.5" />
      {@render gate(180, 100, 'previous')}
      {@render gate(180, 288, 'next')}
      <text x="290" y="84">{circuit.previous.value}</text>
      <text x="290" y="272">{circuit.next.value}</text>
      <path class={{ live: b === '−' }} d="M260 100 H330 V160 H392" />
      <path class={{ live: b === '0' }} d="M62 194 H392" />
      <path class={{ live: b === '+' }} d="M260 288 H330 V228 H392" />
      {@render gate(450, 194, 'sum')}
      <path class="live" d="M530 194 H806 M690 194 V368" />
      <circle class="live" cx="690" cy="194" r="3.5" />
      <text x="772" y="167">{sumLabel} S</text>
      <circle class="live" cx="826" cy="194" r="20" />
      <text class="value" x="826" y="194">{circuit.sum.value}</text>

      <!-- B crosses S without joining it. Both signals drive a carry gate. -->
      <text x="450" y="26">B = {b}</text>
      <path class="clearance" d="M566 186 a8 8 0 0 0 0 16" />
      <path class="live" d="M450 42 V138 M450 76 H566 V186 a8 8 0 0 0 0 16 V324 H450 V368" />
      <circle class="live" cx="450" cy="76" r="3.5" />
      <text x="502" y="348">CTL = B</text>
      <text x="742" y="348">CTL = S</text>
      <path class={{ live: b !== '0' }} d="M62 218 V424 H334" />
      {@render gate(450, 424, 'partialCarry')}
      <path class={{ live: circuit.sum.value !== '0' }} d="M530 424 H574" />
      <text x="552" y="407">{circuit.partialCarry.value}</text>
      {@render gate(690, 424, 'carry')}
      <path class="live" d="M770 424 H806" />
      <text x="798" y="365">{carryLabel} C</text>
      <circle class="live" cx="826" cy="424" r="20" />
      <text class="value" x="826" y="424">{circuit.carry.value}</text>
    </svg>
  </div>
  <p class="equation">{number(a)} + {number(b)} = 3 × {number(circuit.carry.value)} + {number(circuit.sum.value)}</p>
  {#if ru}
    <p>Два UTE слева дают предыдущий и следующий триты относительно A в цикле <strong>− → 0 → + → −</strong>. Если B = +, верхний средний UTE выбирает следующий трит, если B = − — предыдущий, а при B = 0 пропускает A. Так получается S.</p>
    <p>Два нижних UTE соединены последовательно. У каждого крайние входы объединены, а на средний подан ноль. Первый пропускает A, если B ≠ 0. Вторым управляет <strong>сама сумма S</strong>: её выход подключён к CTL. Если S = 0, слагаемые компенсируют друг друга и переноса нет.</p>
    <p>Поэтому <strong>C = A × |B| × |S|</strong>. Перенос возникает только при сложении двух плюсов или двух минусов.</p>
  {:else}
    <p>The two UTEs on the left produce the trits before and after A in the cycle <strong>− → 0 → + → −</strong>. The upper middle UTE selects the next trit for B = +, the previous one for B = −, or A itself for B = 0. This gives S.</p>
    <p>The two bottom UTEs are connected in series. Each shares its outer inputs and has zero on its middle input. The first passes A when B ≠ 0. The <strong>sum output S</strong> drives CTL of the second. If S = 0, the operands cancel and there is no carry.</p>
    <p>So <strong>C = A × |B| × |S|</strong>. Only two positive trits or two negative trits produce a nonzero carry.</p>
  {/if}
</section>

<style>
  .adder { margin-block: 2rem; --accent: #5030a0; }
  .controls, .operand { display: flex; align-items: center; }
  .controls { justify-content: center; flex-wrap: wrap; gap: .75rem 2rem; margin-block: 1.5rem; font: bold 1.1rem monospace; }
  .operand { gap: .2rem; }
  strong { margin-right: .25rem; }
  button { font: inherit; background: white; color: inherit; border: 1px solid #c5cbda; border-radius: 6px; width: 2.25rem; height: 2.25rem; cursor: pointer; }
  button:hover { border-color: var(--accent); }
  button[aria-pressed=true] { color: white; background: var(--accent); border-color: var(--accent); }
  output, .equation { color: var(--accent); }
  .equation { text-align: center; font: 600 1.05rem monospace; }
  .drawing { overflow-x: auto; }
  svg { display: block; min-width: 42rem; width: 100%; max-width: 54rem; margin: auto; color: #778398; stroke-width: 2; }
  rect { fill: #f7f8fc; stroke: #c5cbda; stroke-width: 1.5; }
  path, .contact { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
  .live { color: var(--accent); stroke-width: 3; }
  .clearance { stroke: white; stroke-width: 8; }
  .arm { transform: rotate(-32deg); transition: transform 160ms ease-in-out; }
  .live .arm { transform: rotate(0deg); }
  @media (prefers-reduced-motion: reduce) { .arm { transition: none; } }
  circle { fill: currentColor; }
  .contact { fill: white; }
  text { text-anchor: middle; dominant-baseline: central; font: 600 18px monospace; fill: #31374b; }
  .live text { fill: var(--accent); }
  .port { font-size: 15px; }
  .value { fill: white; font-size: 23px; }
</style>
