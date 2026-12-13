import { defineCalculator } from '../../lib/types';
import { str } from '../../lib/helpers/text';

/** IBAN lengths from the SWIFT IBAN registry for a handful of common countries. */
const LENGTHS: Record<string, number> = {
  GB: 22, DE: 22, FR: 27, ES: 24, IT: 27, NL: 18, BE: 16, IE: 22, CH: 21, AT: 20, PT: 25, SE: 24, PL: 28,
};

/** Convert letters to numbers (A=10 … Z=35) and take mod 97 in chunks, so no big integers are needed. */
function mod97(s: string): number {
  let rem = 0;
  for (const ch of s) {
    const digits = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
    for (const d of digits) rem = (rem * 10 + Number(d)) % 97;
  }
  return rem;
}

export default defineCalculator({
  slug: 'iban-checker',
  title: 'IBAN Checker: Validate with Mod 97',
  category: 'developer',
  description: 'Check an IBAN with the mod-97 test and country length, and see the check digits it should have. Runs in your browser; use test IBANs only.',
  keywords: ['iban checker', 'iban validator', 'iban check digits', 'iban mod 97', 'validate iban', 'iban calculator'],
  updated: '2026-12-13',
  layout: 'wide',
  inputs: [
    { id: 'iban', label: 'IBAN', type: 'text', default: 'GB82 WEST 1234 5698 7654 32', info: 'Spaces are ignored and letters are read as upper case. Use a published test IBAN, not a real account.', help: 'Nothing leaves your browser, but use sample IBANs rather than real account numbers.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'text', primary: true, info: 'Valid when the mod-97 remainder is 1 and the length matches the country.' },
    { id: 'remainder', label: 'Mod 97 remainder', format: 'integer', info: 'Remainder after moving the first four characters to the end, turning letters into numbers (A=10 to Z=35) and dividing by 97. A valid IBAN leaves 1.' },
    { id: 'length', label: 'Length', format: 'integer', info: 'Characters in the IBAN after spaces are removed.' },
    { id: 'check', label: 'Check digits it should have', format: 'text', info: 'The two digits after the country code that would make the rest of the IBAN pass: 98 minus (BBAN + country + 00) mod 97.' },
  ],
  compute: (v) => {
    const s = str(v.iban).replace(/\s/g, '').toUpperCase();
    if (!s) return { result: null, note: 'Enter an IBAN.' };
    if (!/^[A-Z0-9]+$/.test(s)) return { result: null, error: 'An IBAN has only letters and digits (spaces are ignored).' };
    if (s.length < 5 || s.length > 34) return { result: null, error: 'An IBAN has 5 to 34 characters.' };
    if (!/^[A-Z]{2}\d{2}/.test(s)) return { result: null, error: 'An IBAN starts with a 2-letter country code and 2 check digits.' };
    const rem = mod97(s.slice(4) + s.slice(0, 4));
    const check = String(98 - mod97(s.slice(4) + s.slice(0, 2) + '00')).padStart(2, '0');
    const country = s.slice(0, 2);
    const expected = LENGTHS[country];
    const lenOk = expected === undefined || expected === s.length;
    const ok = rem === 1 && lenOk;
    let note: string;
    if (ok) note = expected === undefined ? `Mod 97 passes. Length is not checked for ${country}. This does not prove the account exists.` : 'Mod 97 passes and the length matches. This does not prove the account exists.';
    else if (!lenOk) note = `${country} IBANs are ${expected} characters long; this one has ${s.length}.`;
    else note = `The remainder is ${rem}, not 1. With these digits the check digits would be ${check}, so a character is probably mistyped.`;
    return {
      result: ok ? 'Valid' : 'Invalid',
      remainder: rem,
      length: s.length,
      check,
      tone: ok ? 'good' : 'bad',
      badge: ok ? 'Passes mod 97' : 'Fails the check',
      steps: [
        `Move the first four characters to the end: ${s.slice(4)}${s.slice(0, 4)}`,
        'Replace letters with numbers (A=10 … Z=35) and divide by 97',
        `Remainder = ${rem} (a valid IBAN leaves 1)`,
        `Check digits for this country and account part = ${check}`,
      ],
      note,
    };
  },
  content: {
    formula: ['Move the first 4 characters to the end', 'Replace A–Z with 10–35', 'Valid if the number mod 97 = 1', 'Check digits = 98 − (BBAN + country + "00") mod 97'],
    body: [
      'An IBAN (International Bank Account Number) starts with a 2-letter country code and 2 check digits, followed by the country-specific account part. The check digits are chosen so that a simple mod-97 calculation leaves a remainder of 1. This catches nearly all single-character typos and most swapped neighbours.',
      'To check one by hand, move the first four characters to the end, turn each letter into a number (A = 10, B = 11, … Z = 35), and divide the resulting long number by 97. The calculator does this in chunks, so the length does not matter. It also compares the length against the registry length for common countries such as GB, DE and FR.',
      'A passing result only shows the IBAN is internally consistent. It does not show the account exists or belongs to anyone. Everything runs in your browser, but please use sample IBANs.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'GB82 WEST 1234 5698 7654 32 becomes WEST12345698765432GB82 after moving the first four characters. With letters converted, the number leaves remainder 1 when divided by 97, and the length is 22, the length for GB, so it is valid.',
          'Change the last digit to 3 and the remainder becomes 28, so the check fails. The check digits that would fit the rest of that IBAN would be 55, not the 82 written, so something is mistyped.',
        ],
      },
    ],
    faq: [
      { q: 'Is GB82 WEST 1234 5698 7654 32 a valid IBAN?', a: 'Yes. It is 22 characters, the right length for GB, and the mod-97 remainder is 1. It is a widely used example IBAN.' },
      { q: 'What are IBAN check digits?', a: 'The two digits after the country code. They are 98 minus the remainder of (account part + country code + 00) divided by 97, so the whole IBAN leaves 1.' },
      { q: 'Does a valid IBAN mean the account exists?', a: 'No. It only means the characters are consistent. Only the bank can confirm the account.' },
      { q: 'What about countries not in the length table?', a: 'They still get the mod-97 check, but the length is not checked, and the result says so.' },
      { q: 'Is my IBAN sent anywhere?', a: 'No. The calculation runs in your browser. Use sample IBANs anyway.' },
    ],
    sources: [
      { label: 'ISO 13616: International Bank Account Number (IBAN)' },
      { label: 'SWIFT IBAN Registry', url: 'https://www.swift.com/standards/data-standards/iban-international-bank-account-number' },
      { label: 'IBAN (Wikipedia)', url: 'https://en.wikipedia.org/wiki/International_Bank_Account_Number' },
    ],
  },
  related: ['luhn-checker', 'isbn-check-digit', 'upc-ean-check-digit', 'base64'],
  examples: [
    { values: { iban: 'GB82 WEST 1234 5698 7654 32' }, expect: { result: 'Valid', remainder: 1, length: 22, check: '82' } },
    { values: { iban: 'DE89370400440532013000' }, expect: { result: 'Valid', remainder: 1, length: 22, check: '89' } },
    { values: { iban: 'FR1420041010050500013M02606' }, expect: { result: 'Valid', remainder: 1, length: 27, check: '14' } },
    // last digit 3 instead of 2: remainder 28
    { values: { iban: 'GB82WEST12345698765433' }, expect: { result: 'Invalid', remainder: 28, length: 22, check: '55' } },
  ],
});
