import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const YEAR = 365.25 * 86400;
const POOLS: Record<string, string> = { '26': 'lowercase letters', '52': 'upper and lowercase letters', '62': 'letters and digits', '94': 'letters, digits and symbols' };

const sci = (x: number) => {
  const [m, e] = x.toExponential(3).split('e');
  return `${m} x 10^${Number(e)}`;
};
const trim = (x: number, d: number) => Number(x.toFixed(d)).toLocaleString('en-US');

/** Shows seconds in the biggest sensible unit. */
function fmtTime(s: number): string {
  if (s < 1) return 'less than a second';
  const u = (n: number, one: string, many = one + 's') => `${trim(n, n < 100 ? 1 : 0)} ${Math.abs(n - 1) < 0.05 ? one : many}`;
  if (s < 60) return u(s, 'second');
  if (s < 3600) return u(s / 60, 'minute');
  if (s < 86400) return u(s / 3600, 'hour');
  if (s < YEAR) return u(s / 86400, 'day');
  const y = s / YEAR;
  if (y < 1e6) return u(y, 'year');
  if (y < 1e9) return `${trim(y / 1e6, 1)} million years`;
  if (y < 1e12) return `${trim(y / 1e9, 1)} billion years`;
  if (y < 1e15) return `${trim(y / 1e12, 1)} trillion years`;
  return `${sci(y)} years`;
}

export default defineCalculator({
  slug: 'password-crack-time',
  title: 'Password Crack Time Estimator',
  category: 'developer',
  description: 'Estimate how long a random password could take to brute-force from its length, character set and guess rate. A best-case estimate, run in your browser.',
  keywords: ['password crack time', 'how long to crack a password', 'brute force time calculator', 'password entropy calculator', 'password strength time', 'password combinations'],
  updated: '2026-11-29',
  inputs: [
    { id: 'length', label: 'Password length', type: 'number', suffix: 'characters', default: 12, min: 1, max: 128, step: 1, help: 'Enter only a length. Never type a real password into any website.', info: 'How many characters the password has. Only the length is used: this page never asks for or sees a password.' },
    { id: 'pool', label: 'Characters used', type: 'select', default: '62', options: [{ value: '26', label: 'Lowercase only (26)' }, { value: '52', label: 'Upper + lowercase (52)' }, { value: '62', label: 'Letters + digits (62)' }, { value: '94', label: 'Letters, digits, symbols (94)' }], info: 'The set each character is picked from at random. A bigger set means more combinations per character.' },
    { id: 'rate', label: 'Guesses per second', type: 'number', default: 10000000000, min: 1, step: 1000000000, help: '10 billion = 1e10. Fast hashes on strong hardware can be quicker; slow password hashes are far slower.', info: 'How many guesses an attacker can try each second. It depends on how the password is stored, so edit it to test other cases.' },
  ],
  outputs: [
    { id: 'time', label: 'Average time to crack', format: 'text', primary: true, info: 'Half the combinations divided by the guess rate: on average an attacker finds a random password after trying half of them.' },
    { id: 'worst', label: 'Longest time (every guess)', format: 'text', info: 'All combinations divided by the guess rate: the time to try every possibility.' },
    { id: 'bits', label: 'Entropy', format: 'number', precision: 2, suffix: 'bits', info: 'length x log2(character set size). Each extra bit doubles the number of guesses needed.' },
    { id: 'combos', label: 'Possible combinations', format: 'text', info: 'Character set size raised to the length: how many different passwords exist with these settings.' },
  ],
  compute: (v) => {
    const len = num(v.length), rate = num(v.rate);
    const pool = Number(v.pool);
    if (len === null || rate === null) return { time: null };
    if (!POOLS[String(v.pool)]) return { time: null };
    if (len < 1 || len > 128 || !Number.isInteger(len)) return { time: null, error: 'Length must be a whole number from 1 to 128.' };
    if (rate <= 0) return { time: null, error: 'Guesses per second must be above 0.' };
    const combos = Math.pow(pool, len);
    const bits = len * Math.log2(pool);
    const worst = combos / rate;
    const avg = worst / 2;
    const days = avg / 86400;
    const tone = days < 1 ? 'bad' : avg < YEAR ? 'warn' : avg < 100 * YEAR ? 'ok' : 'good';
    const badge = tone === 'bad' ? 'Falls in under a day' : tone === 'warn' ? 'Falls within a year' : tone === 'ok' ? 'Holds for decades' : 'Holds for centuries';
    const shown = [8, 10, 12, 14, 16, 20];
    return {
      time: fmtTime(avg),
      worst: fmtTime(worst),
      bits,
      combos: combos < 1e15 ? combos.toLocaleString('en-US') : sci(combos),
      tone,
      badge,
      chart: {
        type: 'scale' as const,
        title: 'Entropy of a random password with these settings',
        min: 0,
        max: 128,
        value: Math.min(bits, 128),
        valueLabel: `${bits.toFixed(1)} bits`,
        bands: [
          { from: 0, to: 40, label: 'Low', tone: 'bad' as const },
          { from: 40, to: 60, label: 'Moderate', tone: 'warn' as const },
          { from: 60, to: 80, label: 'Good', tone: 'ok' as const },
          { from: 80, to: 128, label: 'Very high', tone: 'good' as const },
        ],
      },
      steps: [
        `Combinations = ${pool}^${len} = ${combos < 1e15 ? combos.toLocaleString('en-US') : sci(combos)}.`,
        `Entropy = ${len} x log2(${pool}) = ${bits.toFixed(2)} bits.`,
        `Average time = combinations / 2 / ${rate.toLocaleString('en-US')} per second = ${fmtTime(avg)}.`,
        `For comparison, lengths ${shown.join(', ')} at this character set: ${shown.map((n) => fmtTime(Math.pow(pool, n) / 2 / rate)).join('; ')}.`,
      ],
      note: 'A best-case estimate for a truly random password. Real passwords made of words, names, dates or common patterns fall much faster, and the guess rate depends on how the site stores passwords. Nothing you enter leaves your browser, and you should never type a real password.',
    };
  },
  content: {
    formula: [
      'Combinations = character set size ^ length',
      'Entropy (bits) = length x log2(character set size)',
      'Average time = combinations / 2 / guesses per second',
    ],
    body: [
      'A brute-force attack tries every possible password until one works. The number of possibilities is the size of the character set raised to the password length, so each added character multiplies the work. On average an attacker finds the answer after trying half of them.',
      'This estimator takes only a length, a character set and a guess rate. It never asks for a password, so there is nothing to store or send, and everything is calculated in your browser. Do not type a real password into any website, including this one.',
      'Treat the answer as a best case. It assumes every character is chosen at random. Passwords built from words, names, keyboard patterns or leaked lists are found far faster by dictionary attacks. The guess rate is also an assumption: it can be millions of times lower when a site uses a slow password hash, and higher with specialised hardware, so edit it to see how the answer changes.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '12 characters from letters and digits (62): 62^12 is about 3.226 x 10^21 combinations, or 12 x log2(62) = 71.45 bits. At 10 billion guesses per second the average time is 3.226e21 / 2 / 1e10 = 1.613e11 seconds, about 5,112 years.',
          '8 lowercase letters: 26^8 = 208,827,064,576 combinations, 37.60 bits, and an average of 208,827,064,576 / 2 / 1e10 = 10.4 seconds.',
        ],
      },
    ],
    faq: [
      { q: 'How long would a 12-character letters-and-digits password take to crack?', a: 'With 62 characters and 10 billion guesses per second, about 5,112 years on average (62^12 = 3.226e21 combinations, 71.45 bits). That assumes the password is random.' },
      { q: 'How long does an 8-letter lowercase password take?', a: 'About 10.4 seconds on average at 10 billion guesses per second: 26^8 = 208,827,064,576 combinations, 37.60 bits.' },
      { q: 'Is it safe to enter my password here?', a: 'You never need to. The tool asks only for a length and a character set, and runs entirely in your browser. As a rule, do not type a real password into any website.' },
      { q: 'Why is the real answer often much shorter?', a: 'Because people rarely pick random characters. Words, names, dates and common patterns are tried first, so such passwords fall far faster than this best-case figure.' },
      { q: 'What guess rate should I use?', a: 'It depends on how the password is stored. Slow, purpose-built password hashes allow far fewer guesses per second than fast general hashes. The default of 10 billion per second is only a round-number assumption, so change it to test others.' },
    ],
    sources: [],
  },
  related: ['password-generator', 'hash-generator', 'exponent'],
  examples: [
    // 62^12 = 3.2263e21; avg = 3.2263e21 / 2 / 1e10 = 1.6132e11 s; / 31,557,600 = 5,111.8 years -> "5,112 years". 12 x log2(62) = 71.45.
    { values: { length: 12, pool: '62', rate: 10000000000 }, expect: { time: '5,112 years', bits: 71.4504, combos: '3.226 x 10^21' }, tolerance: 0.0001 },
    // 26^8 = 208,827,064,576; avg = 10.44 s; 8 x log2(26) = 37.60 bits; worst = 20.9 s.
    { values: { length: 8, pool: '26', rate: 10000000000 }, expect: { time: '10.4 seconds', worst: '20.9 seconds', bits: 37.6035, combos: '208,827,064,576' }, tolerance: 0.0001 },
    { values: { length: 0, pool: '26', rate: 10000000000 }, expect: { error: 'Length must be a whole number from 1 to 128.' } },
  ],
});
