<script lang="ts">
  import { onMount } from 'svelte';
  import { ui, type Locale } from '../i18n';
  import { monthWeeks } from '../lib/calendar';
  import { calendarPdf, type Orientation } from '../lib/calendar-pdf';
  import { bases, formatInteger } from '../lib/numerals';

  let { locale, compact = false }: { locale: Locale; compact?: boolean } = $props();
  const en = $derived(locale === 'en');
  const months = $derived(en
    ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    : ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']);
  const weekdays = $derived(en ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']);

  // Use the visitor's local date, not the static build date.
  let today = $state<Date>();
  const current = $derived(today?.getFullYear());
  let year = $derived(current);
  let system = $state<'trinary' | 'nonary'>('trinary');
  const baseIndex = $derived(system === 'nonary' ? 3 : 1);
  let orientation = $state<Orientation>('landscape');
  let downloading = $state(false);
  let downloadFailed = $state(false);
  onMount(() => { today = new Date(); });

  function format(value: number) {
    return formatInteger(BigInt(value), bases[baseIndex])
      .padStart(system === 'nonary' ? 2 : 4, '0').replaceAll('-', '−');
  }

  async function downloadPdf() {
    if (!year || downloading) return;
    downloading = true;
    downloadFailed = false;
    try {
      const pdf = await calendarPdf({ orientation, year, system: ui[locale].bases[baseIndex], months, weekdays, format });
      pdf.save(`calendar-${year}-${system}-${locale}-${orientation}.pdf`);
    } catch (error) {
      console.error(error);
      downloadFailed = true;
    } finally {
      downloading = false;
    }
  }
</script>

{#if !compact}
  <div class="mb-8 flex flex-wrap items-center gap-2">
    {en ? 'Calendar for' : 'Календарь на'}
    <select aria-label={en ? 'Year' : 'Год'} id="calendar_year" bind:value={year} disabled={downloading}>
      {#if current}
        {#each [current - 1, current, current + 1] as value}
          <option value={value}>{value}</option>
        {/each}
      {/if}
    </select>
    {en ? 'in' : 'год в'}
    <select aria-label={en ? 'Number system' : 'Система счисления'} id="calendar_style" bind:value={system} disabled={downloading}>
      <option value="trinary">{en ? 'balanced ternary' : 'троичной симметричной'}</option>
      <option value="nonary">{en ? 'balanced nonary' : 'девятеричной симметричной'}</option>
    </select>
    {en ? '' : 'системе'}
    <div class="flex flex-wrap items-center gap-2">
      <select aria-label={en ? 'PDF orientation' : 'Ориентация PDF'} id="calendar_orientation" bind:value={orientation} disabled={downloading}>
        <option value="landscape">{en ? 'Landscape' : 'Альбомная'}</option>
        <option value="portrait">{en ? 'Portrait' : 'Книжная'}</option>
      </select>
      <button id="calendar_download" type="button" class="cursor-pointer bg-[#2659ab] text-white disabled:opacity-60"
        disabled={!year || downloading} onclick={downloadPdf}>
        {downloading ? (en ? 'Preparing PDF…' : 'Подготовка PDF…') : (en ? 'Download PDF' : 'Скачать PDF')}
      </button>
    </div>
  </div>
  {#if downloadFailed}
    <p role="alert">{en ? 'Could not create the PDF. Please try again.' : 'Не удалось создать PDF. Попробуйте ещё раз.'}</p>
  {/if}
{/if}
<div id="calendar_container" class="overflow-x-auto">
  {#if today && year}
    <div class="calendar {system}">
      {#if !compact}
        <div class="year"><h2>{format(year)}</h2></div>
      {/if}
      {#each compact ? [today.getMonth()] : months.keys() as month}
        <div class={{ 'calendar-month': !compact }}>
          <table class="month">
            <caption class="month-name">{months[month]}</caption>
            <thead>
              <tr class="day-names">
                {#each weekdays as name, column}
                  <th scope="col" class={['day font-normal', { holyday: column >= 5 }]}>{name}</th>
                {/each}
              </tr>
            </thead>
            <tbody>
              {#each monthWeeks(year, month) as week}
                <tr class="week">
                  {#each week as day, column}
                    <td class={['day', {
                      holyday: day !== null && column >= 5,
                      highlight: compact && day === today.getDate(),
                    }]}>{day === null ? '' : format(day)}</td>
                  {/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/each}
    </div>
  {/if}
</div>
