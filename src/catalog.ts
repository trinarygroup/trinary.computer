import { getCollection } from 'astro:content';
import { local, locales, ui, type Locale } from './i18n';

type Details = { name: string; description: string; title?: string };
type Project = {
  slug: string;
  order?: number; // Guides and standalone displays are not index entries.
  minimal?: boolean;
  ru: Details;
  en: Details;
};

export const projects: Project[] = [
  { slug: 'setunws/', order: 1,
    en: { name: 'Setun WS', title: 'Setun WS ternary computer emulator', description: 'Run programs on an emulation of Setun, the first Soviet ternary computer.' },
    ru: { name: 'Сетунь ВС', title: 'Сетунь ВС — эмулятор первой троичной советской ЭВМ', description: 'Эмулятор первой троичной советской МЦВМ «Сетунь»' } },
  { slug: 'dssp/', order: 2,
    en: { name: 'DSSP', title: 'DSSP — Dialog System for Structured Programming', description: 'Explore the Dialog System for Structured Programming, its stack language and sample programs.' },
    ru: { name: 'ДССП', title: 'ДССП — диалоговая система структурного программирования', description: 'Диалоговая система структурного программирования' } },
  { slug: 'translator/', order: 2,
    en: { name: 'Calculator', title: 'Ternary calculator and base converter', description: 'Convert integers between binary, balanced ternary, octal, balanced nonary, decimal and hexadecimal.' },
    ru: { name: 'Калькулятор', description: 'Перевод чисел в двоичную, троичную, восьмеричную, девятеричную, десятичную, шестнадцатеричную системы счисления' } },
  { slug: 'sinchron/', order: 3,
    en: { name: 'Sinchron', title: 'Sinchron ternary clock', description: 'Read the time on an analog clock that uses waves instead of hands.' },
    ru: { name: 'Синхрон', title: 'Синхрон — троичные аналоговые часы', description: 'Троичные аналоговые часы' } },
  { slug: 'ute/', order: 4,
    en: { name: 'Universal ternary element (UTE)', title: 'Universal ternary element simulator', description: 'Click CTL to cycle through the three lines, or click a switch to close it. Follow the highlighted signal from input to output.' },
    ru: { name: 'Универсальный троичный элемент (UTE)', title: 'Интерактивная модель универсального троичного элемента', description: 'Нажимайте на CTL, чтобы переключать линии по очереди, или выберите ключ прямо на схеме. Фиолетовым показан путь сигнала от входа до выхода.' } },
  { slug: 'thencoder/', order: 5,
    en: { name: 'Huffman encoder', title: 'Binary and ternary Huffman encoder', description: 'Encode text, compare binary and ternary code trees and see how often each symbol occurs.' },
    ru: { name: 'Кодирующее устройство №2', title: 'Кодирование в троичный экономный код по алгоритму Хаффмана', description: 'Кодирование в троичный экономный код по алгоритму Хаффмана. Двоичные и троичные кодовые деревья. Вычисление префиксных кодов' } },
  { slug: 'calendar/', order: 10,
    en: { name: 'Ternary calendar', title: 'Balanced ternary and nonary calendar', description: 'View a year of dates in balanced ternary or balanced nonary.' },
    ru: { name: 'Календарь', description: 'Календарь на год в троичной и девятеричной системах счисления' } },
  { slug: 'setunws/quick-start',
    en: { name: 'Setun WS quick start', description: 'Load and run two punched tape test programs on Setun WS.' },
    ru: { name: 'Быстрый старт «Сетунь ВС»', description: 'Загрузка и запуск тестовых программ' } },
  { slug: 'setunws/documentation',
    en: { name: 'Setun WS user guide', description: 'A guide to the emulator controls, registers, instruction set and test programs.' },
    ru: { name: 'Описание эмулятора «Сетунь ВС»', description: 'Руководство по работе с эмулятором' } },
  ...['fullscreen', 'mobile/i/'].map(path => ({ slug: `sinchron/${path}`, minimal: true,
    en: { name: 'Sinchron', description: 'Sinchron ternary clock' },
    ru: { name: 'Синхрон', description: 'Троичные аналоговые часы' } })),
];

export type Page = {
  locale: Locale;
  path: string;
  key: string;
  title: string;
  heading: string;
  description: string;
  minimal?: boolean;
  slug?: string;
  article?: string;
  previousPermalink?: string;
  date?: Date;
};

export async function catalog() {
  const articles = await getCollection('kb');
  const pages: Page[] = [];
  for (const locale of locales) {
    const text = ui[locale];
    for (const key of ['home', 'projects', 'kb', 'glossary'] as const) {
      const home = key === 'home';
      pages.push({ locale, key, path: local(locale, home ? '/' : `/${key}/`),
        title: home ? text.site : text[key], heading: text[key],
        description: key === 'glossary' ? text.glossaryDescription : text.description });
    }
    for (const { slug, minimal, ...project } of projects) {
      const details = project[locale];
      pages.push({ locale, key: `projects/${slug}`, path: local(locale, `/projects/${slug}`),
        slug, minimal, title: details.title ?? (project.order ? details.description : details.name),
        heading: details.name, description: details.description });
    }
  }
  for (const { id, data } of articles) {
    pages.push({ locale: data.locale, key: `kb/${data.translationKey}`, path: local(data.locale, data.permalink),
      article: id, previousPermalink: data.previousPermalink, date: data.date, title: data.title, heading: data.title, description: data.excerpt || data.title });
  }
  return pages;
}
