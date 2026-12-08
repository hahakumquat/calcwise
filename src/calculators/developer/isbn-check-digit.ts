import { defineCalculator } from '../../lib/types';
import { str } from '../../lib/helpers/text';

/** ISBN-13 check digit for the first 12 digits: weights 1,3,1,3,... */
function sum13(body12: string): number {
  let s = 0;
  for (let i = 0; i < 12; i++) s += Number(body12[i]) * (i % 2 === 0 ? 1 : 3);
  return s;
}
function check13(body12: string): string {
  return String((10 - (sum13(body12) % 10)) % 10);
}
/** ISBN-10: weights 10..2 over the first 9 digits. */
function sum10(body9: string): number {
  let s = 0;
  for (let i = 0; i < 9; i++) s += Number(body9[i]) * (10 - i);
  return s;
}
function check10(body9: string): string {
  const c = (11 - (sum10(body9) % 11)) % 11;
  return c === 10 ? 'X' : String(c);
}

export default defineCalculator({
  slug: 'isbn-check-digit',
  title: 'ISBN Check Digit Calculator & Validator',
  category: 'developer',
  description: 'Validate an ISBN-10 or ISBN-13, find a missing check digit, and convert between ISBN-10 and ISBN-13, with the weighted sum shown. Runs in your browser.',
  keywords: ['isbn check digit calculator', 'isbn validator', 'isbn-10 to isbn-13', 'isbn-13 to isbn-10', 'isbn checksum', 'validate isbn'],
  updated: '2026-12-08',
  layout: 'wide',
  inputs: [
    { id: 'isbn', label: 'ISBN', type: 'text', default: '978030640615', info: 'Enter 9 digits or 10 characters (ISBN-10, last may be X), or 12 or 13 digits (ISBN-13). Hyphens and spaces are ignored. With 9 or 12 digits the check digit is calculated; with 10 or 13 the code is validated.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', format: 'text', primary: true, info: 'Valid or Invalid for a full ISBN; the check digit when you enter a code without one.' },
    { id: 'type', label: 'Detected type', format: 'text', info: 'ISBN-10 or ISBN-13, based on the length you entered.' },
    { id: 'check', label: 'Check digit', format: 'text', info: 'The correct check digit for the other digits. For ISBN-10 it can be X, which stands for 10.' },
    { id: 'sum', label: 'Weighted sum', format: 'integer', info: 'ISBN-13: digits weighted 1,3,1,3,... over the first 12. ISBN-10: digits weighted 10 down to 2 over the first 9.' },
    { id: 'full', label: 'Full valid ISBN', format: 'code', info: 'The code with the correct check digit.' },
    { id: 'isbn13', label: 'ISBN-13', format: 'code', info: 'The ISBN-13 form. An ISBN-10 gets the 978 prefix and a new check digit.' },
    { id: 'isbn10', label: 'ISBN-10', format: 'code', info: 'The ISBN-10 form. Only ISBN-13s starting with 978 have one.' },
  ],
  compute: (v) => {
    const raw = str(v.isbn).replace(/[\s-]/g, '').toUpperCase();
    if (!raw) return { result: null, note: 'Enter an ISBN.' };
    if (!/^\d+X?$/.test(raw)) return { result: null, error: 'Use digits only (an X is allowed as the last character of an ISBN-10). Spaces and hyphens are ignored.' };
    const n = raw.length;
    if (![9, 10, 12, 13].includes(n)) return { result: null, error: 'Enter 9 or 10 characters (ISBN-10) or 12 or 13 digits (ISBN-13).' };
    if (raw.includes('X') && n !== 10) return { result: null, error: 'X is only allowed as the check character of a 10-character ISBN-10.' };

    let body9 = '';
    let body12 = '';
    let type: string;
    let given: string | null = null; // supplied check character, if any
    if (n === 9 || n === 10) {
      type = 'ISBN-10';
      body9 = raw.slice(0, 9);
      if (n === 10) given = raw[9];
      body12 = '978' + body9;
    } else {
      type = 'ISBN-13';
      body12 = raw.slice(0, 12);
      if (n === 13) given = raw[12];
    }
    const c10 = type === 'ISBN-10' ? check10(body9) : '';
    const c13 = check13(body12);
    const check = type === 'ISBN-10' ? c10 : c13;
    const sum = type === 'ISBN-10' ? sum10(body9) : sum13(body12);
    const full = (type === 'ISBN-10' ? body9 : body12) + check;

    let isbn13: string;
    let isbn10: string;
    if (type === 'ISBN-10') {
      isbn10 = full;
      isbn13 = body12 + c13;
    } else {
      isbn13 = full;
      if (body12.startsWith('978')) {
        const b9 = body12.slice(3);
        isbn10 = b9 + check10(b9);
      } else {
        isbn10 = 'None (only 978 prefixes have an ISBN-10)';
      }
    }

    if (given === null) {
      return { result: check, type, check, sum, full, isbn13, isbn10, tone: 'ok', badge: 'Check digit', note: `Append ${check} to complete the ${type}.` };
    }
    const ok = given === check;
    return {
      result: ok ? 'Valid' : 'Invalid',
      type, check, sum, full, isbn13, isbn10,
      tone: ok ? 'good' : 'bad',
      badge: ok ? 'Checksum passes' : 'Checksum fails',
      note: ok
        ? 'The check digit matches. This proves the digits are consistent, not that a book exists.'
        : `The check digit should be ${check}, not ${given}. The conversions below use the corrected code.`,
    };
  },
  content: {
    formula: [
      'ISBN-13 check = (10 − (Σ digit × weight over the first 12, weights 1,3,1,3,…) mod 10) mod 10',
      'ISBN-10 check = (11 − (Σ digit × (10 − position + 1) over the first 9) mod 11) mod 11, written X when 10',
      'ISBN-10 → ISBN-13: prefix 978, drop the old check digit, recompute with the ISBN-13 rule',
    ],
    body: [
      'An ISBN is a book identifier whose last character is a check digit. The check catches most single-digit typing mistakes and many swapped neighbouring digits. It does not prove the book exists.',
      'Older ISBN-10s use weights 10 down to 2 and a modulus of 11, so the check can be 10, written X. ISBN-13s use alternating weights 1 and 3 and a modulus of 10, the same scheme as EAN-13 barcodes.',
      'To convert an ISBN-10 to ISBN-13, put 978 in front of its first nine digits and work out a fresh check digit. Going the other way only works for ISBN-13s starting with 978. Codes starting with 979 have no ISBN-10 form.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Take 978030640615. Weighted by 1,3,1,3,… the products are 9, 21, 8, 0, 3, 0, 6, 12, 0, 18, 1, 15, which add to 93. The check digit is (10 − 3) mod 10 = 7, so the full ISBN-13 is 9780306406157.',
          'Its ISBN-10 uses the digits after 978: 030640615. Weights 10 to 2 give 0 + 27 + 0 + 42 + 24 + 0 + 24 + 3 + 10 = 130, and 130 mod 11 = 9, so the check is (11 − 9) mod 11 = 2. The ISBN-10 is 0306406152.',
        ],
      },
    ],
    faq: [
      { q: 'What is the check digit for 978030640615?', a: '7. The weighted sum is 93, and (10 − 93 mod 10) mod 10 = 7, giving 9780306406157.' },
      { q: 'What is the ISBN-10 of 9780306406157?', a: '0306406152. Drop the 978 prefix and the check digit, then recompute with the ISBN-10 rule.' },
      { q: 'Why does an ISBN-10 end in X?', a: 'The ISBN-10 check can come out as 10, and X stands for 10. For example 080442957X has a weighted sum of 199, and 199 mod 11 = 1, so the check is 10, shown as X.' },
      { q: 'Does every ISBN-13 have an ISBN-10?', a: 'No. Only those starting with 978. A code starting with 979 has no ISBN-10, and the calculator says so.' },
      { q: 'Does a valid checksum mean the book exists?', a: 'No. It only shows the digits are self-consistent. Whether a title is registered is a separate question for a catalogue or the publisher.' },
    ],
    sources: [
      { label: 'ISO 2108: International Standard Book Number (ISBN)' },
      { label: 'International ISBN Agency: ISBN Users’ Manual', url: 'https://www.isbn-international.org/' },
    ],
  },
  related: ['luhn-checker', 'crc32-adler32-checksum', 'hash-generator', 'number-base-converter'],
  examples: [
    // 9,21,8,0,3,0,6,12,0,18,1,15 = 93; (10-3)%10 = 7
    { values: { isbn: '978030640615' }, expect: { result: '7', sum: 93, full: '9780306406157', isbn10: '0306406152' } },
    // full code valid, hyphens ignored
    { values: { isbn: '978-0-306-40615-7' }, expect: { result: 'Valid', sum: 93, isbn10: '0306406152' } },
    // 0*10+8*9+0*8+4*7+4*6+2*5+9*4+5*3+7*2 = 199; 199%11 = 1; check 10 -> X; ISBN-13: sum 117 -> check 3
    { values: { isbn: '080442957X' }, expect: { result: 'Valid', sum: 199, check: 'X', isbn13: '9780804429573' } },
    // 3*9+6*7+4*6+6*4+1*3+5*2 = 130; 130%11 = 9; check 2, so trailing 3 is wrong
    { values: { isbn: '0306406153' }, expect: { result: 'Invalid', sum: 130, check: '2', full: '0306406152' } },
  ],
});
