<script lang="ts">
  import { ui, type Locale } from '../i18n';
  import { bases, formatInteger, parseInteger, type Base } from '../lib/numerals';

  let { locale, compact = false }: { locale: Locale; compact?: boolean } = $props();
  const text = $derived(ui[locale]);
  let source = $state.raw<Base>();
  let input = $state('');
  const value = $derived(source ? parseInteger(input, source) : null);
  const invalid = $derived(input !== '' && value === null);
</script>

<div class={['machine-translator', { compact }]}>
  {#each bases as base, i (base.id)}
    <div class="input-group">
      <label for="number_{base.id}" title={text.bases[i]}>
        {compact ? base.id.toUpperCase() : text.bases[i]}
      </label>
      <input
        id="number_{base.id}"
        type="text"
        aria-label={text.bases[i]}
        aria-invalid={base === source && invalid}
        autocomplete="off"
        spellcheck="false"
        pattern={base.pattern.source}
        placeholder={base.digits.split('').join(' ')}
        value={base === source ? input : value === null ? '' : formatInteger(value, base)}
        oninput={(event) => {
          source = base;
          input = event.currentTarget.value;
        }}
      />
    </div>
  {/each}
  <p role="alert" hidden={!invalid}>{text.invalid}</p>
</div>
{#if !compact}<p>{text.instructions}</p>{/if}
