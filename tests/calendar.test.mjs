import assert from 'node:assert/strict';
import test from 'node:test';
import { monthWeeks } from '../src/lib/calendar.ts';

test('weeks start on Monday and end on Sunday without extra rows', () => {
  const february = monthWeeks(2021, 1);
  assert.equal(february.length, 4);
  assert.deepEqual(february[0], [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(february.at(-1), [22, 23, 24, 25, 26, 27, 28]);

  const june = monthWeeks(2025, 5);
  assert.equal(june.length, 6);
  assert.deepEqual(june[0], [null, null, null, null, null, null, 1]);
  assert.deepEqual(june.at(-1), [30, null, null, null, null, null, null]);
});

test('February includes a leap day only in leap years', () => {
  assert.deepEqual(monthWeeks(2024, 1).at(-1), [26, 27, 28, 29, null, null, null]);
  assert.deepEqual(monthWeeks(2025, 1).at(-1), [24, 25, 26, 27, 28, null, null]);
});
