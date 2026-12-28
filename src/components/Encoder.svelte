<script lang="ts">
  import type { Locale } from '../i18n';
  import { encode, symbolLabel } from '../lib/huffman';
  import HuffmanTree from './HuffmanTree.svelte';

  let { locale }: { locale: Locale } = $props();
  const en = $derived(locale === 'en');
  let source = $derived(en ? 'hologram' : 'голограмма');
  let result = $state.raw<ReturnType<typeof encode>>(null);
</script>

<div class="mb-5">
  <label for="encodesource">{en ? 'Text to encode' : 'Введите кодируемый текст'}</label>
  <textarea class="mb-2.5 h-[10em]" id="encodesource" bind:value={source}></textarea>
  <button class="cursor-pointer bg-[#2659ab] text-white" id="encode" onclick={() => result = encode(source)}>
    {en ? 'Encode' : 'Закодировать'}
  </button>
</div>

{#if result}
  <div class="encoded-results overflow-x-auto">
    {#key result}
      <HuffmanTree id="btree" root={result.binary.root} title={en ? 'Binary code tree' : 'Двоичное кодовое дерево'} />
      <HuffmanTree id="ttree" root={result.ternary.root} title={en ? 'Ternary code tree' : 'Троичное кодовое дерево'} />
    {/key}
    <table>
      <thead>
        <tr>
          <th rowspan="2">{en ? 'Symbol' : 'Символ'}</th>
          <th rowspan="2">{en ? 'Frequency' : 'Частота'}</th>
          <th colspan="2">{en ? 'Prefix code lengths' : 'Длины префиксных кодов'}</th>
        </tr>
        <tr>
          <th>{en ? 'Binary' : 'Двоичных'}</th>
          <th>{en ? 'Ternary' : 'Троичных'}</th>
        </tr>
      </thead>
      <tbody id="statistics-symbols">
        {#each result.symbols as row (row.symbol)}
          <tr>
            <th scope="row">{symbolLabel(row.symbol)}</th>
            <td>{row.frequency}</td><td>{row.binary}</td><td>{row.ternary}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    <h4>{en ? 'Statistics' : 'Статистика'}</h4>
    <table>
      <tbody>
        <tr><th>{en ? 'Characters' : 'Количество кодируемых символов'}</th><th colspan="2" id="src_symbols_qty">{result.count}</th></tr>
        <tr><th>{en ? 'Number system' : 'Система'}</th><td>{en ? 'Binary (bits)' : 'Двоичная'}</td><td>{en ? 'Ternary (trits)' : 'Троичная'}</td></tr>
        <tr>
          <th>{en ? 'Original size' : 'Исходный размер текста'}</th>
          <td id="bin_src_size">{result.binary.original}</td><td id="tri_src_size">{result.ternary.original}</td>
        </tr>
        <tr>
          <th>{en ? 'Encoded size' : 'Размер закодированного текста'}</th>
          <td id="bin_encoded_size">{result.binary.size}</td><td id="tri_encoded_size">{result.ternary.size}</td>
        </tr>
        <tr>
          <th>{en ? 'Compression ratio' : 'Степень сжатия'}</th>
          <td id="bin_ratio">{result.binary.ratio}%</td><td id="tri_ratio">{result.ternary.ratio}%</td>
        </tr>
      </tbody>
    </table>
  </div>
{/if}
