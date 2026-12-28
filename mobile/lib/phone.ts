import {
  AsYouType,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from 'libphonenumber-js/min';

export function callingCode(region: string | null) {
  return region && isSupportedCountry(region) ? getCountryCallingCode(region) : '';
}

export function splitInternational(text: string) {
  if (!text.trim().startsWith('+')) return;
  const parsed = parsePhoneNumberFromString(text, { extract: false });
  if (parsed?.isPossible() && !parsed.ext) {
    return { prefix: parsed.countryCallingCode, phone: parsed.nationalNumber };
  }
}

export function phoneNumber(prefix: string, phone: string) {
  const input = phone.trim();
  if (!input || (!prefix && !input.startsWith('+'))) return;
  const international = input.startsWith('+') ? input : '+' + prefix + ' ' + input;
  const parsed = parsePhoneNumberFromString(international, { extract: false });
  if (parsed?.isPossible() && !parsed.ext) return parsed.number;
}

export function formatPhoneInput(prefix: string, phone: string) {
  if (!phone || !prefix || phone.trim().startsWith('+')) return phone;
  const start = '+' + prefix;
  const formatted = new AsYouType().input(phoneNumber(prefix, phone) ?? start + phone);
  return formatted.startsWith(start) ? formatted.slice(start.length).trimStart() : phone;
}
