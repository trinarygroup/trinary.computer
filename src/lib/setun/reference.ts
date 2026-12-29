import type { Opcode, Status } from './state.ts';

function entry(en: string, ru: string, formula: string) {
  return { en, ru, formula };
}
const unused = entry('Unassigned', 'Не задействована', 'STOP');

export const instructions = {
  '+00': entry('Load S', 'Посылка в S', '(A*) → S'),
  '+0+': entry('Add to S', 'Сложение в S', 'S + (A*) → S'),
  '+0-': entry('Subtract from S', 'Вычитание в S', 'S − (A*) → S'),
  '++0': entry('Multiply 0', 'Умножение 0', 'S → R; (A*) × R → S'),
  '+++': entry('Multiply +', 'Умножение +', 'S + (A*) × R → S'),
  '++-': entry('Multiply −', 'Умножение −', '(A*) + S × R → S'),
  '+-0': entry('Digit product', 'Поразрядное умножение', '(A*) ⊙ S → S'),
  '+-+': entry('Load R', 'Посылка в R', '(A*) → R'),
  '+--': entry('Halt', 'Останов', 'STOP; (A*) → R'),
  '0+0': entry('Branch on zero', 'Условный переход 0', 'ω = 0: A* → C'),
  '0++': entry('Branch on positive', 'Условный переход +', 'ω = +: A* → C'),
  '0+-': entry('Branch on negative', 'Условный переход −', 'ω = −: A* → C'),
  '000': entry('Jump', 'Безусловный переход', 'A* → C'),
  '00+': entry('Store C', 'Запись из C', 'C → (A*)'),
  '00-': entry('Store F', 'Запись из F', 'F → (A*)'),
  '0-0': entry('Load F', 'Посылка в F', '(A*) → F'),
  '0--': entry('Add to F', 'Сложение в F', 'F + (A*) → F'),
  '0-+': entry('Add with C', 'Сложение в F с C', 'C + (A*) → F'),
  '-+0': entry('Shift', 'Сдвиг', 'S ↔ (A*) → S'),
  '-++': entry('Store S', 'Запись из S', 'S → (A*)'),
  '-+-': entry('Normalize', 'Нормализация', 'norm(S) → (A*); N → S'),
  '-00': entry('Input/output', 'Ввод-вывод', 'FT → RAM → EUM-46'),
  '-0+': entry('Write drum', 'Запись на МБ', 'RAM → MD'),
  '-0-': entry('Read drum', 'Считывание с МБ', 'MD → RAM'),
  '--0': unused, '--+': unused, '---': unused,
} satisfies Record<Opcode, ReturnType<typeof entry>>;

export const statuses = {
  running: { en: 'Running', ru: 'Работа' }, stopped: { en: 'Stopped', ru: 'Остановлено' },
  breakpoint: { en: 'Breakpoint', ru: 'Останов по адресу' }, overflow: { en: 'Overflow', ru: 'Переполнение' },
  halt: { en: 'Halt instruction', ru: 'Команда останова' }, unused: { en: 'Unassigned instruction', ru: 'Команда не задействована' },
} satisfies Record<Status, { en: string; ru: string }>;
