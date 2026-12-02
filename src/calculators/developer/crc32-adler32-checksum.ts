import { defineCalculator } from '../../lib/types';

const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let a = 1, b = 0;
  for (const x of bytes) {
    a = (a + x) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

const hex = (n: number) => n.toString(16).padStart(8, '0');

export default defineCalculator({
  slug: 'crc32-adler32-checksum',
  title: 'CRC-32 and Adler-32 Checksum Calculator',
  category: 'developer',
  description: 'Compute the CRC-32 and Adler-32 checksums of any text (UTF-8) in hex and decimal, with the byte count. Runs in your browser; nothing is uploaded.',
  keywords: ['crc32 calculator', 'adler32 calculator', 'crc-32 checksum online', 'checksum calculator', 'crc32 of a string', 'adler-32 checksum'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'Text', type: 'textarea', default: '123456789', mono: true, info: 'The text is encoded as UTF-8 before the checksums are computed. A trailing newline counts as a byte.' },
  ],
  outputs: [
    { id: 'crc', label: 'CRC-32 (hex)', format: 'code', primary: true, info: 'The standard IEEE 802.3 CRC-32 used by zip, gzip and PNG (polynomial 0xEDB88320, reflected), as 8 hex digits.' },
    { id: 'crcDec', label: 'CRC-32 (decimal)', format: 'integer', info: 'The same value as an unsigned 32-bit integer.' },
    { id: 'adler', label: 'Adler-32 (hex)', format: 'code', info: 'The checksum used by zlib: B × 65536 + A, where A is 1 plus the sum of the bytes and B is the sum of the running A values, both mod 65521.' },
    { id: 'adlerDec', label: 'Adler-32 (decimal)', format: 'integer', info: 'The same value as an unsigned 32-bit integer.' },
    { id: 'bytes', label: 'Bytes', format: 'integer', info: 'Number of bytes after UTF-8 encoding.' },
  ],
  compute: (v) => {
    const text = typeof v.text === 'string' ? v.text : '';
    const bytes = new TextEncoder().encode(text);
    if (bytes.length > 5_000_000) return { crc: null, error: 'Use at most 5 MB of text.' };
    const c = crc32(bytes), a = adler32(bytes);
    return {
      crc: hex(c), crcDec: c, adler: hex(a), adlerDec: a, bytes: bytes.length,
      tone: 'ok',
      badge: 'Checksums, not security',
      note: `${bytes.length} byte${bytes.length === 1 ? '' : 's'}: CRC-32 is ${hex(c)} and Adler-32 is ${hex(a)}. These detect accidental errors only and are not safe against tampering.`,
    };
  },
  content: {
    formula: ['CRC-32: remainder of the message divided by the polynomial 0x04C11DB7 (reflected 0xEDB88320), with initial value and final XOR 0xFFFFFFFF', 'Adler-32: A = 1 + Σ bytes (mod 65521); B = Σ of each running A (mod 65521); result = B × 65536 + A'],
    body: [
      'CRC-32 and Adler-32 are checksums that detect accidental corruption of data. CRC-32, the variant used by zip, gzip and PNG, treats the data as a long binary number and keeps the remainder after dividing by a fixed polynomial. Adler-32, used by zlib, keeps two running sums modulo 65521, the largest prime below 65536.',
      'The text is converted to UTF-8 bytes first, so non-English characters take more than one byte. Matching bytes give matching checksums, which makes this useful for comparing a file or string against a published value.',
      'Neither checksum is a cryptographic hash. Anyone can craft different data with the same value, so do not use them for security. Use the hash generator for SHA-256.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'The standard test string "123456789" has CRC-32 CBF43926 (3,421,780,262 in decimal). Its Adler-32 is 091E01DE: A = 1 + 441 = 442 = 0x01DE, and B = 442 + … gives 2,334 = 0x091E.',
        ],
      },
    ],
    faq: [
      { q: 'What is the CRC-32 of "123456789"?', a: 'cbf43926, the standard check value for CRC-32. The Adler-32 is 091e01de.' },
      { q: 'What are the checksums of "abc"?', a: 'CRC-32 is 352441c2 and Adler-32 is 024d0127.' },
      { q: 'What are the checksums of an empty string?', a: 'CRC-32 is 00000000 and Adler-32 is 00000001.' },
      { q: 'What is the Adler-32 of "Wikipedia"?', a: '11e60398, the example value given in the Adler-32 Wikipedia article. Its CRC-32 is adaac02e.' },
      { q: 'Are these secure?', a: 'No. They catch accidental errors, not deliberate tampering. Use SHA-256 or similar for integrity against an attacker.' },
    ],
    sources: [
      { label: 'Cyclic redundancy check (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cyclic_redundancy_check' },
      { label: 'Adler-32 (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Adler-32' },
      { label: 'RFC 1950: ZLIB Compressed Data Format', url: 'https://www.rfc-editor.org/rfc/rfc1950' },
    ],
  },
  related: ['hash-generator', 'luhn-checker', 'base64', 'bitwise-calculator'],
  examples: [
    { values: { text: '123456789' }, expect: { crc: 'cbf43926', crcDec: 3421780262, adler: '091e01de', adlerDec: 152961502, bytes: 9 } },
    { values: { text: 'abc' }, expect: { crc: '352441c2', adler: '024d0127', bytes: 3 } },
    { values: { text: 'Wikipedia' }, expect: { crc: 'adaac02e', adler: '11e60398', bytes: 9 } },
    { values: { text: '' }, expect: { crc: '00000000', adler: '00000001', bytes: 0 } },
  ],
});
