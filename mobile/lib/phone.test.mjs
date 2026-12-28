import { test, expect } from 'bun:test';
import { callingCode, formatPhoneInput, phoneNumber, splitInternational } from './phone';

test('device region sets a calling code without limiting destinations', () => {
  expect(callingCode('GB')).toBe('44');
  expect(callingCode('US')).toBe('1');
  expect(callingCode('AU')).toBe('61');
  expect(callingCode(null)).toBe('');
  expect(callingCode('ZZ')).toBe('');
});

test('national numbers are converted to E.164 with country-specific zero handling', () => {
  expect(phoneNumber('44', '07700 900123')).toBe('+447700900123');
  expect(phoneNumber('39', '06 6982')).toBe('+39066982');
  expect(phoneNumber('1', '(650) 555-0198')).toBe('+16505550198');
});

test('pasting or autofilling a full international number overrides the default', () => {
  expect(splitInternational('+44 77')).toBeUndefined();
  expect(splitInternational('+44 7700 900123')).toEqual({ prefix: '44', phone: '7700900123' });
  expect(phoneNumber('1', '+44 7700 900123')).toBe('+447700900123');
  expect(phoneNumber('', '7700900123')).toBeUndefined();
  expect(phoneNumber('44', '')).toBeUndefined();
  expect(phoneNumber('44', '123')).toBeUndefined();
});

test('the editable part groups digits without repeating the calling code', () => {
  expect(formatPhoneInput('44', '7700900123')).toBe('7700 900123');
  expect(formatPhoneInput('44', '07700 900123')).toBe('7700 900123');
  expect(formatPhoneInput('44', '77009')).toBe('7700 9');
  expect(formatPhoneInput('1', '6505550198')).toBe('650 555 0198');
  expect(formatPhoneInput('44', '')).toBe('');
  expect(phoneNumber('44', formatPhoneInput('44', '7700900123'))).toBe('+447700900123');
});
