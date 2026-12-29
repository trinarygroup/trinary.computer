// Tape digits represent pairs of balanced trits, including the Cyrillic
// aliases in the historical listings. The first pair loses its high trit.
const pairs: Record<string, string> = {
  '4': '++', '3': '+0', '2': '+-', '1': '0+', '0': '00',
  z: '0-', y: '-+', x: '-0', w: '--',
};
const aliases: Record<string, string> = { ц: 'z', у: 'y', х: 'x', ж: 'w', ч: '4', з: '3' };
const digits = Object.fromEntries(Object.entries(pairs).map(([digit, pair]) => [pair, digit]));

// Preserve leading zeroes in addresses and words on the terminal.
export function nonary(word: string, locale: 'ru' | 'en' = 'en'): string {
  const padded = word.length % 2 ? '0' + word : word;
  const value = padded.replace(/../g, pair => digits[pair]);
  return locale === 'ru' ? value.replace(/[wxyz]/g, d => 'жхуц'['wxyz'.indexOf(d)]) : value;
}

export function decodeTape(text: string): string[] {
  const nonary = /[1234zyxwцухжчз]/i.test(text);
  return text.toLowerCase().split(/\r?\n| /).map(word => {
    if (!nonary) return word.slice(0, 9).replace(/[^+0-]/g, '0').padEnd(9, '0');
    return Array.from(word.slice(0, 5), digit => pairs[aliases[digit] ?? digit] ?? '00').join('').slice(1);
  });
}

// EUM-46 letter and figure shifts. The original table uses Cyrillic С
// alongside Latin T and E; retain the exact glyphs on the printed tape.
const symbols: Record<string, string> = {
  '+-0': 'A6', '+-+': 'B7', '+0-': 'С8', '+00': 'D9', '+0+': 'E ',
  '--+': '__', '-00': 'G/', '-0+': 'H.', '-+0': 'J+', '-++': 'IV',
  '0--': 'KW', '0-0': 'LX', '0-+': 'MY', '00-': 'NZ', '000': 'P0',
  '00+': 'Q1', '0+-': 'R2', '0+0': 'S3', '0++': 'T4', '+--': 'U5',
  '+++': '()', '-+-': '=*',
};

// The WS text2code table is not the inverse of printZone: several keys
// share a punch, and no letter/figure shifts are inserted automatically.
const keys: Record<string, string> = {
  '+-0': 'A6А', '+-+': 'B7В', '+0-': 'С8', '+00': 'D9Д', '+0+': 'E Е',
  '--+': 'F-Б_', '-00': 'G/Ю', '-0+': 'H.Н,', '-+0': 'J+Л', '-++': 'IVЫЭ',
  '0--': 'KWКЖ', '0-0': 'LXГХ', '0-+': 'MYМУ', '00-': 'NZЦ', '000': 'P0Р',
  '00+': 'Q1Й', '0+-': 'R2Я', '0+0': 'S3Ь', '0++': 'T4Т', '+--': 'U5П',
  '+++': '()ЩФ', '-+-': '=*',
};
const punches = Object.fromEntries(Object.entries(keys).flatMap(([code, chars]) =>
  Array.from(chars, char => [char, code])));

export function textToCode(text: string): string {
  return Array.from(text, char => punches[char] ?? '').join('');
}

export function printZone(words: readonly string[]): string {
  const data = words.join('');
  let column = 0;
  let text = '';
  for (let i = 0; i < data.length; i += 3) {
    const code = data.slice(i, i + 3);
    if (code === '---') break;
    if (code === '++0') column = 0;
    else if (code === '++-') column = 1;
    else if (code === '-0-') text += '\n';
    else text += symbols[code]?.[column] ?? '';
  }
  return text;
}
