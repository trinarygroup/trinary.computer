<script lang="ts">
  import { onMount } from 'svelte';
  import type { Locale } from '../i18n';
  import SetunSwitch from './SetunSwitch.svelte';
  import SetunTerminal from './SetunTerminal.svelte';
  import { advance, boot, command, createMachine, load, reset, setCell, start, step, stop, type Machine } from '../lib/setun/machine';
  import { instructions, statuses } from '../lib/setun/reference';
  import type { Opcode } from '../lib/setun/state';

  let { locale }: { locale: Locale } = $props();
  const en = $derived(locale === 'en');
  const devices = $derived(en ? ['MD', 'FK', 'VP'] : ['МБ', 'ФК', 'ВП']);
  const singleStep = $derived(en ? 'Single step' : 'Однотактный режим');
  const buttons = $derived({
    stop: en ? 'Stop' : 'Останов', start: en ? 'Start' : 'Пуск',
    execute: en ? 'Execute' : 'Ком. ПУ', boot: en ? 'Boot' : 'Нач. пуск',
  });
  const terminalActions = ['boot', 'start', 'step', 'stop', 'reset'] as const;
  const labels = $derived({ ...buttons, step: en ? 'Step' : 'Такт', reset: en ? 'Reset' : 'Сброс' });
  type Action = keyof typeof buttons;
  type Word = 'instruction' | 'code' | 'address';
  const banks = $derived([
    { name: 'instruction', label: en ? 'Instruction' : 'Набор команды', x: 10, y: 170 },
    { name: 'code', label: en ? 'Set code' : 'Набор кода', x: 300, y: 170 },
    { name: 'address', label: en ? 'Stop address' : 'Адрес останова', x: 10, y: 250 },
  ] as const);
  const words = { instruction: '0'.repeat(9), code: '0'.repeat(18), address: '00000' };
  const registers = $derived([
    ['k', 'K', 30, 0, 9], ['f', 'F', 30, 50, 5], ['c', 'C', 30, 100, 5],
    ['w', 'ω', 168, 50, 1], ['p', 'φ', 260, 0, 2], ['s', 'S', 300, 0, 18],
    ['r', 'R', 300, 50, 18], ['mb', en ? 'Drum' : 'Зона МБ', 322, 100, 4],
  ] as const);

  let machine = $state.raw(createMachine());
  let terminal = $state(false);
  const readers = [1, 2] as const;
  let timer: number | undefined;
  const values = $derived(machine.registers);
  const currentInstruction = $derived(instructions[values.k.slice(5, 8) as Opcode]);
  let tapes = $state(['', '', '']);
  const loaded = ['', '', ''];
  let bootReady = $state(false);
  let now = $state<Date>();

  function update(next: Machine) {
    for (const reader of readers) {
      // Don't overwrite an unsubmitted edit when the CPU refreshes the panel.
      if (next.tapes[reader] !== machine.tapes[reader] && tapes[reader] === loaded[reader]) {
        loaded[reader] = tapes[reader] = next.tapes[reader].join('\n');
      }
    }
    machine = next;
    if (machine.status !== 'running') clearInterval(timer);
  }

  onMount(() => {
    now = new Date();
    const clock = setInterval(() => now = new Date(), 1000);
    return () => {
      clearInterval(clock);
      clearInterval(timer);
    };
  });

  function loadReader(reader: 1 | 2) {
    if (!tapes[reader]) return;
    loaded[reader] = tapes[reader];
    if (reader === 1) bootReady = true;
    update(load(machine, reader, tapes[reader]));
  }

  function change(name: Word, i: number, value: string) {
    const word = words[name];
    words[name] = word.slice(0, i) + value + word.slice(i + 1);
    if (name === 'code') machine = { ...machine, code: words.code };
    if (name === 'address') machine = { ...machine, stopAddress: words.address };
  }

  const controls = { boot, start, step, stop, reset, execute: (m: Machine) => command(m, words.instruction) };
  function press(action: keyof typeof controls) {
    if (action === 'boot' && !bootReady) return;
    clearInterval(timer);
    if (action === 'boot') bootReady = false;
    update(controls[action](machine));
    if (machine.status === 'running') {
      timer = window.setInterval(() => update(advance(machine, 10)), 10);
    }
  }

  // Nine-trit groups, with extra space between pairs.
  function offset(i: number) {
    return Math.floor(i / 9) * 182 + Math.floor(i % 9 / 2) * 39 + (i % 9 % 2) * 22;
  }
</script>

<div id="setunwsplaceholder" class="overflow-x-auto">
  <div id="setunws" class={{ terminal }}>
    <div class="toolbar">
      <button type="button" data-view="panel" aria-pressed={!terminal} onclick={() => terminal = false}>
        {en ? 'Control panel' : 'Вид пульта'}
      </button>
      <button type="button" data-view="terminal" aria-pressed={terminal} onclick={() => terminal = true}>
        {en ? 'Terminal' : 'Консольный режим'}
      </button>
      <span>{statuses[machine.status][locale]} · {en ? 'Cycles' : 'Тактов'}: {machine.cycles}</span>
    </div>
    {#if terminal}
      <div class="toolbar">
        {#each terminalActions as action}
          <button type="button" data-control={action} disabled={action === 'boot' && !bootReady}
            onclick={() => press(action)}>{labels[action]}</button>
        {/each}
        {#if machine.singleStep}<span>{singleStep}</span>{/if}
      </div>
    {/if}
    <svg viewBox="0 0 650 325" aria-label={en ? 'Setun control panel' : 'Пульт Сетунь'}>
      {#each registers as [key, label, x, y, size]}
        <g class="register" transform="translate({x} {y})" data-register={key}>
          {#if key === 'k'}<title>{currentInstruction[locale]} · {currentInstruction.formula}</title>{/if}
          {#if key !== 'p'}
            <text x={key === 's' ? -56 : -16} y="22" text-anchor="end" font-weight="bold">{label}</text>
          {/if}
          {#each Array(size) as _, i}
            {const value = $derived(values[key][i])}
            <g class="indicator" transform="translate({key === 'p' ? i * 17 : offset(i)} 0)" data-value={value}>
              {#each ['+', '-'] as sign, j}
                <circle cy={10 + j * 16} r="7" fill="#ccc" stroke="black" />
                <circle cy={10 + j * 16} r="5" fill={value === sign ? 'yellow' : '#f2f3f7'} stroke="#555" />
              {/each}
              <text y="40" font-size="8" fill="#555">{key === 'p' ? 'φ ' : ''}{i + 1}</text>
            </g>
          {/each}
        </g>
      {/each}
      <g transform="translate(230 75)" aria-hidden="true">
        <circle r="35" fill="white" stroke="#555" />
        <circle r="33" fill="white" stroke="#555" />
        {#each Array(12) as _, i}
          {const angle = $derived(i * Math.PI / 6)}
          <text x={27 * Math.sin(angle)} y={-27 * Math.cos(angle)} dominant-baseline="middle">{i || 12}</text>
        {/each}
        {#if now}
          <path d="M0 0V-18" stroke="#333" stroke-width="3" transform="rotate({now.getHours() * 30 + now.getMinutes() / 2})" />
          <path d="M0 0V-23" stroke="#333" stroke-width="2" transform="rotate({now.getMinutes() * 6})" />
        {/if}
        <circle r="3" fill="white" stroke="#555" />
      </g>
      {#each banks as { name, label, x, y }}
        <g data-bank={name} transform="translate({x} {y})">
          {#each Array(words[name].length) as _, i}
            <SetunSwitch x={offset(i)} y={0} label="{label} {i + 1}" number={i + 1}
              onchange={value => change(name, i, value)} />
          {/each}
          {#if name !== 'code'}<text y="35" text-anchor="start">{label}</text>{/if}
        </g>
      {/each}
      <SetunSwitch x={240} y={170} label={banks[1].label} modes={[banks[1].label]}
        onchange={value => machine = { ...machine, keying: value === '+' }} />
      <SetunSwitch x={155} y={220} label="C/K" modes={['C', '', 'K']}
        onchange={value => machine = { ...machine, stopMode: value }} />
      <SetunSwitch x={155} y={270} label={devices.join('/')} modes={devices}
        onchange={value => machine = { ...machine, device: value }} />
      <SetunSwitch x={530} y={250} label={singleStep} modes={[singleStep]}
        onchange={value => machine = { ...machine, singleStep: value === '+' }} />
      {#each Object.keys(buttons) as key, i}
        {const action = $derived(key as Action)}
        {const disabled = $derived(action === 'boot' && !bootReady)}
        <g class="button" data-action={action} transform="translate({275 + i * 50} 250)"
          role="button" tabindex={disabled ? -1 : 0} aria-disabled={disabled} aria-label={buttons[action]}
          onclick={() => press(action)} onkeydown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              press(action);
            }
          }}>
          <circle r="6" fill={disabled ? '#900' : '#e00'} stroke="#555" stroke-width="3" />
          <text y="20">{buttons[action]}</text>
        </g>
      {/each}
    </svg>
    <div class="peripherals">
      {#each readers as reader}
        <div class="reader">
          <label for="ft-{reader}">{en ? 'FT' : 'ФТ'}-{reader}</label>
          <textarea id="ft-{reader}" bind:value={tapes[reader]} spellcheck="false"
            ondblclick={event => event.currentTarget.select()}></textarea>
          <button type="button" onclick={() => loadReader(reader)}>{en ? 'Load tape' : 'Загрузить ленту'}</button>
        </div>
      {/each}
      <div class="printer">
        <div>{en ? 'EUM-46 printer' : 'Принтер ЭУМ-46'}</div>
        <div class="output" aria-live="polite">{machine.paper}</div>
      </div>
    </div>
    {#if terminal}
      <SetunTerminal {locale} {machine} onwrite={(address, word) => update(setCell(machine, address, word))} />
    {/if}
  </div>
</div>
