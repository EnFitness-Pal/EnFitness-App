import { regexPassword } from '../src/utility';
import { limitError } from '../src/utility/limits';

test.each([
  ['age', 13, false], ['age', 14, true], ['age', 81, true], ['age', 82, false],
  ['height', 100, false], ['height', 101, true], ['height', 300, true], ['height', 301, false],
  ['bodyFat', 0, true], ['bodyFat', 50, true], ['bodyFat', 51, false], ['bodyFat', '', false],
])('%s %s', (field, value, allowed) => {
  expect(limitError(field, value) === null).toBe(allowed);
});

test.each([
  ['Abcdef1!', true], ['Abcde1!', false], ['A long one', false],
  [`Aa1!${'x'.repeat(124)}`, true], [`Aa1!${'x'.repeat(125)}`, false],
  ['abcdefg1!', false], ['Abcdefgh!', false], ['Abcdefg12', false],
])('password %#', (password, allowed) => {
  expect(regexPassword.test(password)).toBe(allowed);
});
