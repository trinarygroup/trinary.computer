<script lang="ts">
  import type { Locale } from '../i18n';
  import { evaluate, groups, ports, trits, truthTable, wiring, type Inputs, type Port, type Wiring } from '../lib/ute';

  let { locale }: { locale: Locale } = $props();
  const ru = $derived(locale === 'ru');
  const examples: { ru: string; en: string; input: Wiring; output: Wiring; values: Inputs }[] = [
    { ru: 'Раздельные линии', en: 'Separate lines', input: 'separate', output: 'separate', values: ['+', '0', '−'] },
    { ru: 'Демультиплексор · 1 → 3', en: 'Demultiplexer · 1 → 3', input: 'all', output: 'separate', values: ['+', '+', '+'] },
    { ru: 'Мультиплексор · 3 → 1', en: 'Multiplexer · 3 → 1', input: 'separate', output: 'all', values: ['−', '0', '+'] },
    { ru: 'Инвертор', en: 'Inverter', input: 'separate', output: 'all', values: ['+', '0', '−'] },
    { ru: 'Модуль', en: 'Absolute value', input: 'outer', output: 'all', values: ['+', '0', '+'] },
    { ru: 'Проверка на ноль', en: 'Zero detector', input: 'outer', output: 'all', values: ['−', '+', '−'] },
    { ru: 'Сквозное соединение', en: 'Pass-through', input: 'all', output: 'all', values: ['+', '+', '+'] },
  ];
  const modes = Object.keys(wiring) as Wiring[];
  let control = $state<Port>(0);
  let signals = $state<Inputs>([...examples[0].values]);
  let inputMode = $state<Wiring>('separate');
  let outputMode = $state<Wiring>('separate');
  let exhaustive = $state(false);
  const inputGroups = $derived(groups(inputMode));
  const outputGroups = $derived(groups(outputMode));
  const current = $derived(evaluate(control, signals, inputMode, outputMode));
  const rows = $derived(truthTable(signals, inputMode, outputMode, exhaustive));
  const summary = $derived(ru
    ? `Линия «${trits[control]}» передаёт сигнал ${current.inputs[control]}`
    : `Line “${trits[control]}” carries ${current.inputs[control]}`);

  function load(example: typeof examples[number]) {
    inputMode = example.input;
    outputMode = example.output;
    signals = [...example.values];
  }

  function label(group: Port[]) {
    return group.map(i => trits[i]).join(', ');
  }

  function modeLabel(mode: Wiring) {
    if (mode === 'separate') return ru ? 'Раздельно' : 'Separate';
    if (mode === 'all') return ru ? 'Объединить все' : 'Join all';
    const pair = groups(mode).find(group => group.length === 2)!;
    return `${ru ? 'Объединить' : 'Join'} ${label(pair)}`;
  }

  // Keep the contacts and the row spacing fixed while the wire runs adapt to the page.
  let width = $state(540);
  const mid = $derived(width / 2);
  const edge = $derived(mid - Math.min(120, Math.max(50, width * .22)));
  const bus = $derived(edge / 2);
  const y = (i: Port) => 44 + 84 * i;
  const outer = (group: Port[]) => group.length === 2 && group[1] - group[0] === 2;
  const terminal = (group: Port[]) => outer(group) ? 76 : (y(group[0]) + y(group[group.length - 1])) / 2;
</script>

{#snippet wires(wires: Port[][])}
  <!-- Draw the middle wire first so the outer pair can cross over it. -->
  {#each wires.toReversed() as group}
    {const junction = $derived(terminal(group))}
    <line class={{ live: group.includes(control) }} x1="0" x2={bus} y1={junction} y2={junction} />
    {#each group as i}
      {const bridge = $derived(outer(group) && i === 2 ? 'V120 a8 8 0 0 0 0 16' : '')}
      {#if bridge}<path class="clearance" d="M{bus} 120 {bridge}" />{/if}
      <path class={{ live: control === i }} d="M{bus} {junction} {bridge} V{y(i)} H{mid - 22}" />
    {/each}
    {#if group.length > 1}
      <circle class={{ live: group.includes(control) }} cx={bus} cy={junction} r="4" />
    {/if}
  {/each}
{/snippet}

{#snippet topology(title: string, mode: Wiring, change: (next: Wiring) => void, mirror: boolean)}
  <div class="topology" role="group" aria-label={title}>
    <span>{title}</span>
    {#each modes as option}
      <button type="button" title={modeLabel(option)} aria-label={modeLabel(option)}
        aria-pressed={option === mode} onclick={() => change(option)}>
        <svg viewBox="0 0 32 28" aria-hidden="true">
          <g transform={mirror ? 'translate(32 0) scale(-1 1)' : undefined}>
            {#each groups(option) as group}
              {const start = $derived(4 + group[0] * 10)}
              {const end = $derived(4 + group[group.length - 1] * 10)}
              {const center = $derived(outer(group) ? start : (start + end) / 2)}
              <path d="M3 {center} H15 M15 {start} {outer(group) ? 'V11 a3 3 0 0 1 0 6' : ''} V{end}" />
              <circle cx="3" cy={center} r="2.2" />
              {#each group as i}
                <path d="M{option === 'outer' && i === 1 ? 21 : 15} {4 + i * 10} H29" />
              {/each}
            {/each}
          </g>
        </svg>
      </button>
    {/each}
  </div>
{/snippet}

<section class="ute not-prose" aria-label={ru ? 'Модель UTE' : 'UTE simulator'}>
  <div class="bench">
    <div class="circuit" bind:clientWidth={width}>
      <button type="button" class="ctl" title={ru ? 'Переключить линию' : 'Cycle lines'}
        onclick={() => control = ports[(control + 1) % 3]}><span>CTL</span>{trits[control]}</button>
      {#each inputGroups as group}
        <div class={{ source: true, connected: group.includes(control) }} style:top="{terminal(group)}px"
          role="group" aria-label="{ru ? 'Вход' : 'Input'} {label(group)}">
          {#each trits as value}
            <button type="button" aria-pressed={current.inputs[group[0]] === value}
              onclick={() => signals[group[0]] = value}>{value}</button>
          {/each}
        </div>
      {/each}
      <svg class="diagram" viewBox="0 0 {width} 256" preserveAspectRatio="none" aria-hidden="true">
        <rect x={edge} y="1" width={width - 2 * edge} height="254" rx="14" />
        {@render wires(inputGroups)}
        <g transform="translate({width} 0) scale(-1 1)">{@render wires(outputGroups)}</g>
        {#each ports as i}
          <g class={{ live: i === control }} transform="translate({mid - 22} {y(i)})">
            <text x={edge - mid + 36} y="-11">{trits[i]}</text>
            <path class="arm" d="M0 0 H44" />
            <circle class="contact" r="5" />
            <circle class="contact" cx="44" r="5" />
          </g>
        {/each}
      </svg>
      {#each ports as i}
        <button type="button" class="switch" style:top="{y(i)}px" style:left="{edge}px" style:width="{width - 2 * edge}px"
          aria-label="{ru ? 'Линия' : 'Line'} {trits[i]}" aria-pressed={control === i} onclick={() => control = i}></button>
      {/each}
      {#each outputGroups as group}
        <div class={{ indicator: true, connected: group.includes(control) }} style:top="{terminal(group)}px">
          <span class="sr-only">{ru ? 'Выход' : 'Output'} {label(group)}: </span>{current.outputs[group[0]]}
        </div>
      {/each}
    </div>
    <output class="sr-only">{summary}</output>
    <div class="connections">
      {@render topology(ru ? 'Входы' : 'Inputs', inputMode, next => inputMode = next, false)}
      {@render topology(ru ? 'Выходы' : 'Outputs', outputMode, next => outputMode = next, true)}
    </div>
  </div>
  <div class="examples">
    <strong>{ru ? 'Примеры' : 'Examples'}</strong>
    {#each examples as example}
      <button type="button" onclick={() => load(example)}>{example[locale]}</button>
    {/each}
  </div>
  <details>
    <summary>{ru ? 'Таблица истинности' : 'Truth table'}</summary>
    <label><input type="checkbox" bind:checked={exhaustive} /> {ru ? 'Все сочетания входов' : 'All input combinations'}</label>
    <div class="results">
      <table aria-label={ru ? 'Таблица истинности UTE' : 'UTE truth table'}>
        <thead>
          <tr>
            <th scope="col" rowspan="2">CTL</th>
            <th scope="colgroup" colspan={inputGroups.length}>{ru ? 'Входы' : 'Inputs'}</th>
            <th scope="colgroup" colspan={outputGroups.length}>{ru ? 'Выходы' : 'Outputs'}</th>
          </tr>
          <tr>
            {#each inputGroups as group}<th scope="col">{label(group)}</th>{/each}
            {#each outputGroups as group}<th scope="col">{label(group)}</th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each rows as row}
            <tr aria-current={row.control === control && row.inputs.every((v, i) => v === current.inputs[i]) ? 'true' : undefined}>
              <th scope="row">{trits[row.control]}</th>
              {#each inputGroups as [i]}<td>{row.inputs[i]}</td>{/each}
              {#each outputGroups as [i]}<td class={{ disconnected: row.outputs[i] === 'Z' }}>{row.outputs[i]}</td>{/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <small>{ru ? 'Z — линия не подключена к источнику сигнала.' : 'Z means that no source is driving the wire.'}</small>
  </details>
</section>

<style>
  .ute { --accent: #5030a0; --wire: #778398; --border: #c5cbda; color: #25283c; margin-block: 1.5rem; container-type: inline-size; }
  button { background: none; border: 0; padding: 0; color: inherit; font: inherit; cursor: pointer; touch-action: manipulation; }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; z-index: 1; }
  .bench { max-width: 50rem; margin: auto; padding-top: 72px; }
  .circuit { --source: clamp(90px, 18cqi, 132px); --out: 40px; position: relative; margin-inline: var(--source) var(--out); font: bold 20px/1 monospace; }
  .diagram { display: block; width: 100%; height: 256px; color: var(--wire); stroke-width: 2.5; }
  rect { fill: #f7f8fc; stroke: var(--border); stroke-width: 1.5; }
  line, path, .contact { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
  circle, text { fill: currentColor; }
  .live { color: var(--accent); stroke-width: 4; }
  .arm { transform: rotate(-32deg); transition: transform 160ms ease-in-out; }
  .live .arm { transform: rotate(0deg); }
  .contact { fill: white; }
  .clearance { stroke: white; stroke-width: 9; }
  .switch, .indicator, .source { position: absolute; transform: translateY(-50%); }
  .switch { height: 78px; border-radius: 10px; }
  .ctl, .indicator { border-radius: 50%; display: grid; place-items: center; box-sizing: border-box; }
  .ctl { position: absolute; bottom: calc(100% + 28px); left: 50%; transform: translateX(-50%); width: 44px; height: 44px; font-size: 24px; }
  .ctl span { position: absolute; right: calc(100% + 10px); color: var(--accent); font-size: 17px; }
  .ctl::after { content: ''; position: absolute; top: 100%; left: calc(50% - 1.5px); width: 3px; height: 29px; background: var(--accent); }
  .indicator { left: 100%; width: var(--out); height: var(--out); color: #637084; border: 2px solid var(--wire); }
  .source { right: 100%; box-sizing: border-box; width: var(--source); display: flex; padding: 2px; border: 1px solid var(--border); border-radius: 9px; }
  .source button { flex: 1; height: 34px; border-radius: 6px; }
  .source [aria-pressed=true] { background: #e6eaf1; }
  .source.connected { border-color: var(--accent); }
  .ctl, .indicator.connected, .source.connected [aria-pressed=true] { background: var(--accent); border-color: var(--accent); color: white; }
  .connections { display: flex; justify-content: space-between; gap: .75rem; margin-top: 1.25rem; }
  .topology { display: grid; grid-template-columns: repeat(5, 1fr); gap: .3rem; text-align: center; color: #536076; }
  .topology span { grid-column: 1 / -1; font-size: .9rem; font-weight: 500; }
  .topology button { width: clamp(42px, 8cqi, 52px); height: 44px; border: 1px solid var(--border); border-radius: 7px; }
  .topology svg { display: block; width: 31px; margin: auto; stroke-width: 1.8; }
  .topology [aria-pressed=true] { background: #eee9ff; color: var(--accent); border-color: currentColor; }
  .examples { display: flex; flex-wrap: wrap; gap: .3rem 1rem; margin: 2rem 0 1rem; }
  .examples strong { width: 100%; }
  .examples button { color: #275baf; }
  summary { cursor: pointer; font-weight: 600; padding-block: .5rem; }
  @media (hover: hover) {
    .switch:hover, .source button:not([aria-pressed=true]):hover { background: #5030a00d; }
    .topology button:hover { border-color: var(--accent); }
    .ctl:hover { background: #3a0897; }
    .examples button:hover { text-decoration: underline; }
  }
  @media (prefers-reduced-motion: reduce) { .arm { transition: none; } }
  @container (max-width: 32rem) {
    .connections { flex-direction: column; align-items: center; }
    .topology { grid-template-columns: 4.5rem repeat(5, 1fr); align-items: center; gap: .2rem; }
    .topology span { grid-column: 1; text-align: left; }
    .topology button { width: clamp(32px, 13cqi, 48px); }
    .topology svg { width: 26px; }
  }
  .results { max-height: 19rem; overflow: auto; margin-top: .5rem; }
  .results table { display: table; width: 100%; margin: 0; font: 1rem/1.5 monospace; }
  .results :is(th, td) { text-align: center; padding: .4rem .25rem; white-space: nowrap; border: 0; border-bottom: 1px solid #e1e4ed; }
  thead { position: sticky; top: 0; background: #f5f6fb; }
  th[scope=colgroup] { font: 600 .9rem system-ui, sans-serif; }
  tr[aria-current] { background: #ede8ff; color: #3a0897; font-weight: bold; }
  .disconnected { color: #657187; }
  small { display: block; margin-top: .5rem; }
</style>
