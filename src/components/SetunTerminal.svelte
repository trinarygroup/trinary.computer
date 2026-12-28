<script lang="ts">
  import type { Locale } from '../i18n';
  import { nonary, textToCode } from '../lib/setun/io';
  import { suffixes, zones } from '../lib/setun/memory';
  import { instructions, statuses } from '../lib/setun/reference';
  import type { Machine, Registers } from '../lib/setun/state';

  let { locale, machine, onwrite }: {
    locale: Locale;
    machine: Machine;
    onwrite: (address: string, word: string) => void;
  } = $props();
  const en = $derived(locale === 'en');
  const names = $derived({
    k: 'K', f: 'F', c: 'C', w: 'ω', p: 'φ', s: 'S', r: 'R', mb: en ? 'MD' : 'МБ',
  });
  const keys = $derived(Object.keys(names) as (keyof Registers)[]);
  const last = $derived(machine.trace.at(-1));
  let text = $state('');

  function selected(address: string, pointer?: string) {
    return address === pointer || (pointer?.endsWith('-') && address.slice(0, 4) === pointer.slice(0, 4));
  }

  function commit(field: HTMLInputElement, address: string, original: string) {
    if (machine.status !== 'running' && /^[+0-]{1,9}$/.test(field.value)) {
      field.value = field.value.padStart(9, '0');
      if (field.value !== original) onwrite(address, field.value);
    } else {
      field.value = original;
    }
  }
</script>

<section aria-label={en ? 'Terminal' : 'Консольный режим'}>
  <h3>{en ? 'Registers' : 'Регистры'}</h3>
  <div class="registers">
    {#each keys as key}
      <span><b>{names[key]}</b> {machine.registers[key]} <small>{nonary(machine.registers[key], locale)}</small></span>
    {/each}
  </div>

  <h3>{en ? 'Execution trace' : 'Трассировка команд'}</h3>
  <div class="console">
    {#each machine.trace.slice().reverse() as frame}
      <div class="frame">
        <b>{frame.panel ? (en ? 'Panel' : 'Пульт') : `#${frame.cycle}`} C: {frame.from} → {frame.to}</b>
        {#each frame.operations as op}
          {const i = $derived(op.instruction)}
          {const info = $derived(instructions[i.opcode])}
          <div>
            K: {i.word} · {nonary(i.opcode + '0', locale)} {info[locale]} · {info.formula}<br />
            A*: {i.word.slice(0, 5)} + ({i.word[8]}) × {i.f} = {i.address} [{nonary(i.address, locale)}]
            · {i.keying ? (en ? 'Keyed' : 'Код') : '(A*)'}: {i.cell} [{nonary(i.cell, locale)}]<br />
            S: {op.after.s} · R: {op.after.r} · F: {op.after.f} · ω: {op.after.w} · φ: {op.after.p}
            {#if op.written} · (A*) ← {op.written}{/if}
            {#if op.missingDrumZone}<strong>{en ? 'Empty drum zone' : 'Зона МБ пуста'}</strong>{/if}
            {#if op.status !== 'running'}<strong>{statuses[op.status][locale]}</strong>{/if}
          </div>
        {:else}
          <strong>{statuses.breakpoint[locale]}</strong>
        {/each}
      </div>
    {:else}
      {en ? 'Step or start the processor to see the last 10 cycles.' : 'Нажмите «Такт» или «Пуск», чтобы увидеть последние 10 тактов.'}
    {/each}
  </div>

  <details>
    <summary>{en ? 'Instruction reference' : 'Справочник команд'}</summary>
    <table>
      <thead><tr><th>3</th><th>9</th><th>{en ? 'Instruction' : 'Команда'}</th><th>{en ? 'Operation' : 'Действие'}</th></tr></thead>
      <tbody>
        {#each Object.entries(instructions) as [opcode, info]}
          <tr class={{ current: machine.decoded?.opcode === opcode }}>
            <td>{opcode}</td><td>{nonary(opcode + '0', locale)}</td><td>{info[locale]}</td><td>{info.formula}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </details>
  <details>
    <summary>{en ? 'EUM-46 text encoder' : 'Кодирование текста ЭУМ-46'}</summary>
    <p>{en ? 'Use uppercase. Unsupported characters are skipped. Shift codes are not added.' : 'Используйте заглавные буквы. Неизвестные символы пропускаются. Коды смены регистра не добавляются.'}</p>
    <input type="text" aria-label={en ? 'Text' : 'Текст'} bind:value={text} />
    <input type="text" aria-label={en ? 'Trits' : 'Триты'} value={textToCode(text)} readonly onfocus={event => event.currentTarget.select()} />
  </details>

  <h3>{en ? 'Memory' : 'ОЗУ'}</h3>
  <p>{en ? 'Stop to edit. Enter 1–9 trits (+, 0, −) and press Enter. Escape cancels.' : 'Для правки остановите машину. Введите 1–9 тритов (+, 0, −) и нажмите Enter. Escape отменяет правку.'}</p>
  <p><span class="current">{en ? 'Current address' : 'Текущий адрес'}</span> · <span class="previous">{en ? 'Previous address' : 'Предыдущий адрес'}</span></p>
  <div class="banks">
    {#each zones as zone}
      <div>
        <b>{en ? 'Zone' : 'Зона'} {zone}</b>
        {#each suffixes as suffix, index}
          {const address = $derived(zone + suffix)}
          {const word = $derived(machine.memory[zone][index])}
          <div class={{ cell: true, current: selected(address, machine.registers.c),
            previous: last && !last.panel && selected(address, last.from) }}>
            <span>{address} <small>{nonary(address, locale)}</small></span>
            <input aria-label={address} value={word} maxlength="9" disabled={machine.status === 'running'}
              onfocus={event => event.currentTarget.select()}
              onblur={event => commit(event.currentTarget, address, word)}
              onkeydown={event => {
                if (event.key === 'Escape') event.currentTarget.value = word;
                if (event.key === 'Escape' || event.key === 'Enter') event.currentTarget.blur();
              }} />
            <small>{nonary(word, locale)}</small>
          </div>
        {/each}
      </div>
    {/each}
  </div>
</section>

<style>
  section { font-size: .9rem; }
  h3, p, details { margin: .6rem 0; }
  summary { cursor: pointer; color: #275baf; }
  .registers, .banks, .console, input, td:first-child { font: 14px/1.5 monospace; }
  small { font-size: .9em; }
  .registers { display: grid; grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr)); gap: .25rem; }
  .console { background: #f5f6fa; padding: .6rem; max-height: 16rem; overflow: auto; overflow-wrap: anywhere; }
  .frame + .frame { margin-top: .5rem; border-top: 1px solid #ccc; }
  .frame strong { color: #982600; }
  table { width: 100%; text-align: left; border-collapse: collapse; }
  th, td { padding: .2rem; border-bottom: 1px solid #ddd; }
  input { padding: .2rem; border: 1px solid #aaa; border-radius: .2rem; }
  details input { width: 100%; box-sizing: border-box; margin-bottom: .35rem; }
  .banks { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: .5rem; }
  .cell { display: flex; align-items: center; justify-content: space-between; padding: .15rem; }
  .cell input { width: 9.5ch; }
  .cell input:disabled { color: inherit; }
  .cell input:focus { outline: 2px solid #275baf; }
  .previous { background: #ffe4b9; }
  .current { background: #ccf0dc; }
</style>
