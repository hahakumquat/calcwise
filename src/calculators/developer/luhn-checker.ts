import { defineCalculator } from '../../lib/types';
import { str } from '../../lib/helpers/text';

/** Luhn sum of a digit string: from the right, double every second digit (subtract 9 if > 9), add all. */
function luhnSum(digits: string): number {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum;
}

export default defineCalculator({
  slug: 'luhn-checker',
  title: 'Luhn Algorithm Checker & Check Digit',
  category: 'developer',
  description: 'Validate a number with the Luhn algorithm or find its check digit, with the weighted sum shown. For test numbers only; runs in your browser.',
  keywords: ['luhn algorithm check', 'luhn validator', 'luhn check digit calculator', 'mod 10 checksum', 'luhn checksum', 'check digit calculator'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'mode', label: 'Mode', type: 'select', default: 'validate', info: 'Validate checks a complete number. Find check digit takes the number without its last digit and works out the digit to append.', options: [{ value: 'validate', label: 'Validate a number' }, { value: 'find', label: 'Find the check digit' }] },
    { id: 'number', label: 'Number', type: 'text', default: '79927398713', info: 'Digits only; spaces and dashes are ignored. For Find check digit, enter the payload without the check digit. Use test numbers, never real card numbers.', help: 'Use test numbers only. Nothing leaves your browser, but never type a real card number into any website.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'text', primary: true, info: 'Valid or invalid when validating; the check digit when finding one.' },
    { id: 'sum', label: 'Luhn sum', format: 'integer', info: 'Sum of the digits after doubling every second digit from the right. A valid number has a sum divisible by 10.' },
    { id: 'full', label: 'Full number', format: 'code', info: 'The number including its check digit.' },
    { id: 'digits', label: 'Digits', format: 'integer', info: 'Number of digits used.' },
  ],
  compute: (v) => {
    const s = str(v.number).replace(/[\s-]/g, '');
    if (!s) return { result: null, note: 'Enter a number.' };
    if (!/^\d+$/.test(s)) return { result: null, error: 'Use digits only (spaces and dashes are ignored).' };
    if (s.length > 64) return { result: null, error: 'Use at most 64 digits.' };
    if (str(v.mode) === 'find') {
      // append 0, compute the sum, check digit = (10 - sum mod 10) mod 10
      const sum = luhnSum(s + '0');
      const cd = (10 - (sum % 10)) % 10;
      return { result: String(cd), sum, full: s + cd, digits: s.length, tone: 'ok', badge: 'Check digit', note: `Append ${cd} to make the sum divisible by 10.` };
    }
    if (s.length < 2) return { result: null, error: 'A number needs at least 2 digits to validate.' };
    const sum = luhnSum(s);
    const ok = sum % 10 === 0;
    return {
      result: ok ? 'Valid' : 'Invalid',
      sum,
      full: s,
      digits: s.length,
      tone: ok ? 'good' : 'bad',
      badge: ok ? 'Passes Luhn' : 'Fails Luhn',
      note: ok ? `Sum ${sum} is divisible by 10. This only proves the checksum, not that an account exists.` : `Sum ${sum} leaves remainder ${sum % 10} when divided by 10.`,
    };
  },
  content: {
    formula: ['From the right, double every second digit (subtract 9 if the result is over 9)', 'Valid if the sum of all digits ≡ 0 (mod 10)', 'Check digit = (10 − (sum with 0 appended) mod 10) mod 10'],
    body: [
      'The Luhn algorithm is a checksum that catches most single-digit typos and many swapped neighbours. It is used for payment card numbers, IMEI numbers and some national ID numbers. It is not encryption and it does not show a number is real.',
      'To validate, work from the rightmost digit. Leave it as is, double the next one, leave the next, double the next, and so on. If a doubled digit is above 9, subtract 9. Add everything up; if the total ends in 0 the number is valid.',
      'To find a check digit, append a 0 to the payload, compute the sum the same way, and the check digit is whatever brings the total up to the next multiple of 10. Everything runs in your browser, but please use test numbers, never real card numbers.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '79927398713, from the right: 3, 1×2 = 2, 7, 8×2 = 16 → 7, 9, 3×2 = 6, 7, 2×2 = 4, 9, 9×2 = 18 → 9, 7. Total = 3 + 2 + 7 + 7 + 9 + 6 + 7 + 4 + 9 + 9 + 7 = 70, which is divisible by 10, so it is valid.',
          'For the payload 7992739871, append 0 and the sum is 67. The check digit is (10 − 7) mod 10 = 3, giving 79927398713.',
        ],
      },
    ],
    faq: [
      { q: 'Is 79927398713 a valid Luhn number?', a: 'Yes. Its Luhn sum is 70, which is divisible by 10.' },
      { q: 'What is the check digit for 7992739871?', a: '3. With a 0 appended the sum is 67, and (10 − 7) mod 10 = 3.' },
      { q: 'Does passing Luhn mean a card is real?', a: 'No. It only shows the digits are self-consistent. It says nothing about whether an account exists.' },
      { q: 'Should I enter my real card number?', a: 'No. The calculation runs in your browser and nothing is sent anywhere, but use test numbers anyway.' },
      { q: 'What does Luhn not catch?', a: 'Swapping 09 and 90, and some other transpositions or multi-digit errors, can go undetected.' },
    ],
    sources: [
      { label: 'Luhn algorithm (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Luhn_algorithm' },
      { label: 'ISO/IEC 7812-1: identification cards, numbering system (Annex B, Luhn formula)' },
    ],
  },
  related: ['hash-generator', 'number-base-converter', 'base64', 'contrast-checker'],
  examples: [
    // from right: 3,2,7,7(16-9),9,6,7,4,9,9(18-9),7 = 70
    { values: { mode: 'validate', number: '79927398713' }, expect: { result: 'Valid', sum: 70 } },
    // last digit 0 instead of 3: sum 67
    { values: { mode: 'validate', number: '79927398710' }, expect: { result: 'Invalid', sum: 67 } },
    // payload + '0' sums to 67; (10 - 7) % 10 = 3
    { values: { mode: 'find', number: '7992739871' }, expect: { result: '3', sum: 67, full: '79927398713' } },
    // dashes ignored; sum 60
    { values: { mode: 'validate', number: '1234-5678-1234-5670' }, expect: { result: 'Valid', sum: 60 } },
  ],
});
