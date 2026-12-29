export const locales = ['en', 'ru'] as const;
export type Locale = typeof locales[number];
export const local = (locale: Locale, path: string) => locale === 'ru' ? `/ru${path}` : path;

const en = {
  site: 'Trinary', home: 'Ternary logic and digital computing',
  description: 'Balanced ternary arithmetic, three-valued logic and the history of ternary computing. Explore the Setun emulator, DSSP, clocks and coding tools.',
  projects: 'Projects', kb: 'Knowledge base', glossary: 'Glossary',
  glossaryDescription: 'Definitions and examples from ternary arithmetic, hardware and programming.',
  alphabet: 'Alphabetical index', seeAlso: 'See also',
  calculator: 'Ternary calculator', clock: 'Sinchron ternary clock', calendar: 'Ternary calendar',
  bases: ['Binary', 'Balanced ternary', 'Octal', 'Balanced nonary', 'Decimal', 'Hexadecimal'] as const,
  invalid: 'Use only the digits shown for this base.',
  instructions: 'Enter an integer in any field. Balanced ternary uses −, 0 and + for −1, 0 and 1. In balanced nonary, w, x, y and z stand for −4 through −1.',
};
type Dictionary = { [K in keyof typeof en]: K extends 'bases' ? readonly [string, string, string, string, string, string] : string };
export const ui: Record<Locale, Dictionary> = {
  en,
  ru: {
    site: 'Тринари', home: 'Троичная логика и троичная цифровая техника',
    description: 'Троичная симметричная система счисления, троичная логика и история троичных вычислений. Эмулятор Сетуни, ДССП, часы и системы кодирования.',
    projects: 'Проекты', kb: 'База знаний', glossary: 'Глоссарий',
    glossaryDescription: 'Термины троичной арифметики, вычислительной техники и программирования с примерами.',
    alphabet: 'Алфавитный указатель', seeAlso: 'См. также',
    calculator: 'Троичный калькулятор', clock: 'Троичные часы «Синхрон»', calendar: 'Троичный календарь',
    bases: ['Двоичная', 'Троичная симметричная', 'Восьмеричная', 'Девятеричная симметричная', 'Десятичная', 'Шестнадцатеричная'],
    invalid: 'Используйте только указанные цифры этой системы счисления.',
    instructions: 'Введите целое число в любое поле. В троичной симметричной системе −, 0 и + обозначают −1, 0 и 1. В девятеричной симметричной системе w, x, y и z обозначают числа от −4 до −1.',
  },
};
