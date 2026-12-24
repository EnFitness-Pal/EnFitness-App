import {toDay, toLocalDateTime} from '../src/utility/dates';

test('uses the local day, also just after midnight', () => {
  const date = new Date(2026, 11, 24, 3, 5, 9);
  expect(toDay(date)).toBe('2026-12-24');
  expect(toLocalDateTime(date)).toBe('2026-12-24T03:05:09');
  expect(toDay('2026-12-24')).toBe('2026-12-24');
});
