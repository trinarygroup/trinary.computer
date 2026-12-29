import { locales, type Locale } from './i18n.ts';

type Localized<T> = Record<Locale, T>;
type Term = {
  title: Localized<string>;
  definition: Localized<string>;
  aliases?: Localized<string[]>;
  related?: string[];
};

const setunMap = encodeURI('/assets/media/Карта распространения ЭВМ Сетунь.pdf');
const setunList = encodeURI('/assets/media/Список выпущенных машин ЭВМ Сетунь 60-65гг.pdf');

// Keys are public anchors in both languages. Related terms are directional.
export const glossary: Record<string, Term> = {
  'balanced-numeral-system': {
    title: { en: 'Balanced numeral system', ru: 'Уравновешенная система счисления' },
    definition: {
      en: 'A positional number system whose digits are symmetric about zero. For every positive digit there is a negative digit of the same magnitude. Think of a balance scale: each weight can go on the left pan, on the right pan or on neither.',
      ru: 'Позиционная система счисления, в которой значения цифр симметричны относительно нуля. Каждой положительной цифре соответствует равная по модулю отрицательная. Так, при взвешивании каждую гирю можно положить на левую чашу весов, на правую или не использовать.',
    },
    related: ['balanced-ternary'],
  },
  'balanced-ternary': {
    title: { en: 'Balanced ternary', ru: 'Троичная симметричная система счисления' },
    aliases: { en: ['Symmetric ternary'], ru: ['Троичная уравновешенная система счисления'] },
    definition: {
      en: 'A base-three system whose [digits](/kb/83bd47e4-efa9-4826-bbe9-04e979381cc0) `-`, `0` and `+` represent −1, 0 and +1. For example, `+-` means 3 − 1 = 2. Swapping the signs gives `-+`, or −2. See [Ternary arithmetic](/kb/3d3703c1-75fb-4bf8-9041-a27d34a30508) for worked examples.',
      ru: 'Система счисления по основанию 3, в которой [цифры](/ru/kb/18153031-8224-4357-a1a3-b839a41632cf) `-`, `0` и `+` обозначают −1, 0 и +1. Например, `+-` означает 3 − 1 = 2. Если поменять знаки на противоположные, получится `-+`, то есть −2. Примеры вычислений приведены в статье «[Троичная арифметика](/ru/kb/3d3703c1-75fb-4bf8-9041-a27d34a30508)».',
    },
    related: ['ternary-notation', 'balanced-numeral-system', 'trit'],
  },
  dssp: {
    title: { en: 'DSSP', ru: 'ДССП' },
    aliases: { en: ['Dialog System for Structured Programming'], ru: ['Диалоговая система структурного программирования'] },
    definition: {
      en: 'A programming system that emulates the architecture of Setun-70 on binary computers. N. P. Brusentsov led its development in 1980 at the Faculty of Computational Mathematics and Cybernetics of Moscow State University. The [DSSP project](/projects/dssp/) includes sample programs and manuals.',
      ru: 'Система программирования, которая воспроизводит архитектуру «Сетуни-70» на двоичных ЭВМ. Разработана в 1980 году под руководством Н. П. Брусенцова на факультете вычислительной математики и кибернетики МГУ. На [странице ДССП](/ru/projects/dssp/) собраны примеры программ и руководства.',
    },
    related: ['raya', 'ternary-computer'],
  },
  nit: {
    title: { en: 'Nit', ru: 'Нит' },
    definition: {
      en: 'A unit of information equal to two trits, or about 3.17 bits. A single [balanced nonary digit](/kb/bcdb3d94-3134-4fcd-8bec-c5777fadf03d) can represent any of the nine possible pairs of trits.',
      ru: 'Единица информации, равная двум тритам (около 3,17 бита). Любую из девяти возможных пар тритов можно записать одной цифрой [девятеричной симметричной системы счисления](/ru/kb/bcdb3d94-3134-4fcd-8bec-c5777fadf03d).',
    },
    related: ['trit', 'tryte'],
  },
  raya: {
    title: { en: 'RAYA', ru: 'РАЯ' },
    aliases: { en: ['Extensible adaptive language'], ru: ['Развиваемый адаптивный язык'] },
    definition: {
      en: 'The programming language of DSSP. Defining a procedure adds a new word to the language. A program can then use that word alongside the built-in commands. See the [RAYA language guide](/kb/d62d8074-50eb-422e-b571-fe2a9ab80584).',
      ru: 'Язык программирования ДССП. Определяя процедуру, программист добавляет в язык новое слово. Его можно использовать наравне со встроенными командами. Подробнее — в [описании языка РАЯ](/ru/kb/d62d8074-50eb-422e-b571-fe2a9ab80584).',
    },
    related: ['dssp'],
  },
  setun: {
    title: { en: 'Setun', ru: 'Сетунь' },
    definition: {
      en: `The first electronic computer to use ternary arithmetic, built in the Soviet Union at Moscow State University. You can [run the Setun emulator](/projects/setunws/) and [load a diagnostic tape](/projects/setunws/quick-start).

Archive documents in Russian: [map of Setun installations (PDF)](${setunMap}) and [list of machines built in 1960–65 (PDF)](${setunList}).`,
      ru: `Первая в мире электронная вычислительная машина с троичной арифметикой, созданная в СССР в Московском государственном университете. В [эмуляторе «Сетуни»](/ru/projects/setunws/) можно [запустить тестовую программу с перфоленты](/ru/projects/setunws/quick-start).

Архивные документы: [карта распространения ЭВМ «Сетунь» (PDF)](${setunMap}) и [список машин, выпущенных в 1960–1965 годах (PDF)](${setunList}).`,
    },
    related: ['ternary-computer', 'balanced-ternary', 'ternary-register'],
  },
  'ternary-computer': {
    title: { en: 'Ternary computer', ru: 'Троичный компьютер' },
    aliases: { en: ['Electronic ternary computer'], ru: ['Троичная ЭВМ'] },
    definition: {
      en: 'A computer that processes trits rather than bits. Its [logic elements](/kb/5267fd6d-6395-49ec-a9b7-e10709c83995) distinguish three states. Two Soviet examples were Setun and Setun-70. The latter inspired the DSSP programming system.',
      ru: 'Компьютер, который обрабатывает триты вместо битов. Его [логические элементы](/ru/kb/5267fd6d-6395-49ec-a9b7-e10709c83995) различают три состояния. В СССР были созданы две такие машины: «Сетунь» и «Сетунь-70». Архитектура второй легла в основу системы программирования ДССП.',
    },
    related: ['trit', 'setun', 'dssp'],
  },
  'ternary-flip-flop': {
    title: { en: 'Ternary flip-flop', ru: 'Троичный триггер' },
    aliases: { en: ['Ternary trigger'], ru: [] },
    definition: {
      en: 'A circuit that stores one trit. Its three stable states can represent −1, 0 and +1. A [circuit built from binary gates](/kb/0e65630c-3fa8-4033-b5d7-ab9524a88ae7) can also store these three states.',
      ru: 'Электронная схема для хранения одного трита. Её три устойчивых состояния могут обозначать −1, 0 и +1. Такой [триггер можно построить на двоичных логических элементах](/ru/kb/a02fcbb5-09b2-4e72-9f6c-ab5d63683957).',
    },
    related: ['trit', 'ternary-register'],
  },
  'ternary-notation': {
    title: { en: 'Ternary notation', ru: 'Троичная система счисления' },
    definition: {
      en: 'Ordinary ternary uses the digits 0, 1 and 2. Reading from right to left, each place is worth three times the previous one. For example, `12` in ternary means 1 × 3 + 2 = 5. Balanced ternary uses the same [powers of three](/kb/3d3703c1-75fb-4bf8-9041-a27d34a30508#powers-of-three) but different digits.',
      ru: 'В обычной троичной системе используют цифры 0, 1 и 2. Вес каждого разряда втрое больше веса соседнего справа. Например, троичная запись `12` означает 1 × 3 + 2 = 5. В симметричной системе веса разрядов — те же [степени тройки](/ru/kb/3d3703c1-75fb-4bf8-9041-a27d34a30508#powers-of-three), но цифры другие.',
    },
    related: ['balanced-ternary', 'trit'],
  },
  'ternary-register': {
    title: { en: 'Ternary register', ru: 'Троичный регистр' },
    definition: {
      en: 'A group of ternary flip-flops under common control that temporarily stores data or instructions. Each flip-flop holds one trit. For example, [Setun’s result register S](/projects/setunws/documentation#registers) holds 18 trits and can shift them left or right.',
      ru: 'Группа троичных триггеров с общим управлением для временного хранения данных или команд. Каждый триггер хранит один трит. Например, [регистр результата S в «Сетуни»](/ru/projects/setunws/documentation#registers) хранит 18 тритов и может сдвигать их влево или вправо.',
    },
    related: ['ternary-flip-flop', 'setun'],
  },
  trit: {
    title: { en: 'Trit', ru: 'Трит' },
    aliases: { en: ['Ternary digit'], ru: ['Троичная цифра'] },
    definition: {
      en: 'A digit with three possible values. The name combines *ternary* and *digit*. Learning which of three equally likely outcomes occurred gives you one trit of information: log₂ 3, or about 1.585 bits.',
      ru: 'Цифра, которая может принимать одно из трёх значений. Название образовано от английских слов *ternary* и *digit*. Как единица информации трит соответствует выбору одного из трёх равновероятных исходов и равен log₂ 3, то есть примерно 1,585 бита.',
    },
    related: ['nit', 'tryte', 'balanced-ternary'],
  },
  tryte: {
    title: { en: 'Tryte', ru: 'Трайт' },
    definition: {
      en: 'A group of trits treated as a single unit of data. On Setun-70, the smallest addressable unit was a tryte of six trits. It could represent 3⁶ = 729 distinct values, equivalent to about 9.51 bits.',
      ru: 'Группа тритов, с которой компьютер работает как с единицей данных. В «Сетуни-70» наименьшей адресуемой единицей был трайт из шести тритов. Он мог принимать 3⁶ = 729 различных значений, что соответствует примерно 9,51 бита.',
    },
    related: ['trit', 'nit', 'ternary-computer'],
  },
  ute: {
    title: { en: 'Universal ternary element', ru: 'Универсальный троичный элемент' },
    aliases: { en: ['UTE'], ru: ['UTE'] },
    definition: {
      en: `A switch with three lines: −, 0 and +. The control signal closes the contact on the matching line.¹ Join the outputs to implement a logic function in the [interactive model](/projects/ute/).

<small>¹ A. V. Abrosov proposed using such a switch to prototype logic circuits in MATLAB.</small>`,
      ru: `Коммутатор с тремя линиями: −, 0 и +. Управляющий сигнал замыкает контакт на одноимённой линии.¹ В [интерактивной модели](/ru/projects/ute/) можно объединить выходы и задать логическую функцию.

<small>¹ А. В. Абросов предложил использовать такой коммутатор для прототипирования логических схем в MATLAB.</small>`,
    },
    related: ['trit'],
  },
};

for (const [id, term] of Object.entries(glossary)) {
  if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error(`Invalid glossary anchor: ${id}`);
  for (const locale of locales) {
    if (!term.title[locale]?.trim() || !term.definition[locale]?.trim()) {
      throw new Error(`Incomplete glossary entry: ${locale}:${id}`);
    }
  }
  for (const target of term.related ?? []) {
    if (target === id || !Object.hasOwn(glossary, target)) throw new Error(`Invalid glossary link: ${id} → ${target}`);
  }
}
