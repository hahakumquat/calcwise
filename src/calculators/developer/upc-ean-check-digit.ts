import { defineCalculator } from '../../lib/types';
import { str } from '../../lib/helpers/text';

/** GS1 weighted sum over a 12-digit EAN-13 body: weights 3,1,3,1,... from the right, i.e. 1,3,1,3,... from the left. */
function sum12(body12: string): number {
  let s = 0;
  for (let i = 0; i < 12; i++) s += Number(body12[i]) * (i % 2 === 0 ? 1 : 3);
  return s;
}
const checkOf = (s: number): string => String((10 - (s % 10)) % 10);

export default defineCalculator({
  slug: 'upc-ean-check-digit',
  title: 'UPC & EAN-13 Check Digit Calculator',
  category: 'developer',
  description: 'Find the missing check digit of a UPC-A or EAN-13 barcode, or validate a full code, with the weighted sum shown. Runs in your browser, nothing is sent.',
  keywords: ['upc check digit calculator', 'ean-13 check digit', 'barcode check digit', 'upc-a validator', 'ean-13 validator', 'upc to ean-13', 'gtin check digit'],
  updated: '2026-12-08',
  layout: 'wide',
  inputs: [
    {
      id: 'type', label: 'Code type', type: 'select', segmented: true, default: 'upc',
      options: [{ value: 'upc', label: 'UPC-A (12 digits)' }, { value: 'ean', label: 'EAN-13 (13 digits)' }],
      info: 'UPC-A has 11 data digits plus a check digit. EAN-13 has 12 data digits plus a check digit.',
    },
    { id: 'code', label: 'Digits', type: 'text', default: '03600029145', info: 'Enter the data digits without the check digit (11 for UPC-A, 12 for EAN-13) to calculate it, or the full code (12 or 13) to validate it. Spaces and hyphens are ignored.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'text', primary: true, info: 'The check digit when you enter a code without one; Valid or Invalid for a full code.' },
    { id: 'check', label: 'Correct check digit', format: 'text', info: 'The check digit the data digits should end with.' },
    { id: 'sum', label: 'Weighted sum', format: 'integer', info: 'Digits weighted 3,1,3,1,... starting from the rightmost data digit, then added up.' },
    { id: 'full', label: 'Full valid code', format: 'code', info: 'The data digits followed by the correct check digit.' },
    { id: 'ean13', label: 'As EAN-13', format: 'code', info: 'A UPC-A becomes an EAN-13 by adding a leading 0. The check digit does not change.' },
  ],
  compute: (v) => {
    const raw = str(v.code).replace(/[\s-]/g, '');
    const isUpc = str(v.type) !== 'ean';
    const dataLen = isUpc ? 11 : 12;
    const name = isUpc ? 'UPC-A' : 'EAN-13';
    if (!raw) return { result: null, note: 'Enter the digits of a barcode.' };
    if (!/^\d+$/.test(raw)) return { result: null, error: 'Use digits only. Spaces and hyphens are ignored.' };
    if (raw.length !== dataLen && raw.length !== dataLen + 1) {
      return { result: null, error: `A ${name} needs ${dataLen} digits (to calculate the check digit) or ${dataLen + 1} digits (to validate). You entered ${raw.length}.` };
    }
    const body = raw.slice(0, dataLen);
    const given = raw.length === dataLen + 1 ? raw[dataLen] : null;
    const body12 = isUpc ? '0' + body : body; // a UPC-A is an EAN-13 with a leading 0
    const sum = sum12(body12);
    const check = checkOf(sum);
    const full = body + check;
    const ean13 = isUpc ? '0' + full : full;
    if (given === null) {
      return { result: check, check, sum, full, ean13, tone: 'ok', badge: 'Check digit', note: `Append ${check} to complete the ${name}.` };
    }
    const ok = given === check;
    return {
      result: ok ? 'Valid' : 'Invalid',
      check, sum, full, ean13,
      tone: ok ? 'good' : 'bad',
      badge: ok ? 'Checksum passes' : 'Checksum fails',
      note: ok
        ? 'The check digit matches. This shows the digits are consistent, not that the product exists.'
        : `The check digit should be ${check}, not ${given}. The full code above uses the corrected digit.`,
    };
  },
  content: {
    formula: [
      'Weighted sum = Σ digit × weight over the data digits, weights 3,1,3,1,… starting from the rightmost data digit',
      'Check digit = (10 − (sum mod 10)) mod 10',
      'UPC-A → EAN-13: add a leading 0; the check digit stays the same',
    ],
    body: [
      'UPC-A and EAN-13 barcodes end in a check digit that lets a scanner reject most misreads and typing slips. The rule comes from the GS1 General Specifications and is the same for both: weight the data digits 3,1,3,1,… starting from the rightmost one, add them up, and pick the digit that rounds the total up to the next multiple of 10.',
      'Because the rightmost data digit gets weight 3, a UPC-A (11 data digits) puts weight 3 on its 1st, 3rd, 5th… digits from the left. An EAN-13 (12 data digits) puts weight 1 on the 1st digit and weight 3 on the 2nd, 4th, 6th… Choose the code type first so there is no guessing about which one you mean.',
      'A UPC-A is simply an EAN-13 with a 0 in front, which is why the two give the same check digit for the same digits. A passing check does not mean a product is registered; it only means the digits agree with each other.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Take the UPC-A data digits 03600029145. Weights 3,1,3,1,… from the left give 0, 3, 18, 0, 0, 0, 6, 9, 3, 4, 15, which add to 58. The check digit is (10 − 8) mod 10 = 2, so the full UPC-A is 036000291452 and its EAN-13 form is 0036000291452.',
          'For the EAN-13 data digits 400638133393 the weights run 1,3,1,3,… from the left. The products are 4, 0, 0, 18, 3, 24, 1, 9, 3, 9, 9, 9, which add to 89. The check digit is (10 − 9) mod 10 = 1, giving 4006381333931.',
        ],
      },
    ],
    faq: [
      { q: 'What is the check digit for UPC 03600029145?', a: '2. The weighted sum is 58, and (10 − 58 mod 10) mod 10 = 2, giving 036000291452.' },
      { q: 'What is the check digit for EAN-13 400638133393?', a: '1. The weighted sum is 89, and (10 − 89 mod 10) mod 10 = 1, giving 4006381333931.' },
      { q: 'How do I turn a UPC-A into an EAN-13?', a: 'Add a leading 0. 036000291452 becomes 0036000291452, and the check digit 2 stays the same.' },
      { q: 'Is 036000291453 a valid UPC?', a: 'No. The data digits 03600029145 have a weighted sum of 58, so the check digit should be 2, not 3. The calculator marks it Invalid and shows the corrected code.' },
      { q: 'Does a valid check digit mean the product exists?', a: 'No. It only shows the digits are self-consistent. Whether a code is assigned to a product is recorded in the GS1 registry, not in the digits.' },
    ],
    sources: [
      { label: 'GS1 General Specifications: check digit calculation', url: 'https://www.gs1.org/standards/barcodes-epcrfid-id-keys/gs1-general-specifications' },
    ],
  },
  related: ['isbn-check-digit', 'luhn-checker', 'crc32-adler32-checksum', 'number-base-converter'],
  examples: [
    // 0,3,18,0,0,0,6,9,3,4,15 = 58; (10-8)%10 = 2
    { values: { type: 'upc', code: '03600029145' }, expect: { result: '2', sum: 58, full: '036000291452', ean13: '0036000291452' } },
    // EAN-13: 4,0,0,18,3,24,1,9,3,9,9,9 = 89; (10-9)%10 = 1
    { values: { type: 'ean', code: '400638133393' }, expect: { result: '1', sum: 89, full: '4006381333931' } },
    // valid full UPC-A, hyphens ignored
    { values: { type: 'upc', code: '0-36000-29145-2' }, expect: { result: 'Valid', sum: 58, check: '2' } },
    // invalid: trailing 3 should be 2
    { values: { type: 'upc', code: '036000291453' }, expect: { result: 'Invalid', sum: 58, check: '2', full: '036000291452' } },
    // valid full EAN-13
    { values: { type: 'ean', code: '4006381333931' }, expect: { result: 'Valid', sum: 89 } },
  ],
});
