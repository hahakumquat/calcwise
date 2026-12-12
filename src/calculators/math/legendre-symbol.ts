import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

function powMod(b: number, e: number, m: number): number {
  let r = 1n;
  let base = BigInt(b) % BigInt(m);
  let ex = BigInt(e);
  const mm = BigInt(m);
  while (ex > 0n) {
    if (ex & 1n) r = (r * base) % mm;
    base = (base * base) % mm;
    ex >>= 1n;
  }
  return Number(r);
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
  return true;
}

export default defineCalculator({
  slug: 'legendre-symbol',
  title: 'Legendre Symbol Calculator',
  category: 'math',
  description: 'Compute the Legendre symbol (a|p) with Euler\'s criterion to see whether a is a quadratic residue mod an odd prime p, and list all residues mod p.',
  keywords: ['legendre symbol calculator', 'quadratic residue calculator', 'is a a quadratic residue mod p', 'euler criterion calculator', 'legendre symbol 3 mod 7'],
  updated: '2026-12-12',
  inputs: [
    { id: 'a', label: 'Number a', type: 'number', default: 3, min: -1000000000, max: 1000000000, step: 1, info: 'A whole number. Negative values are reduced mod p first.' },
    { id: 'p', label: 'Odd prime p', type: 'number', default: 7, min: 3, max: 1000000000, step: 1, info: 'An odd prime number such as 3, 5, 7, 11 or 13.' },
  ],
  outputs: [
    { id: 'symbol', label: 'Legendre symbol (a|p)', format: 'integer', primary: true, info: '+1 if a is a nonzero square mod p, −1 if it is not, 0 if p divides a.' },
    { id: 'euler', label: 'a^((p−1)/2) mod p', format: 'integer', info: 'Euler\'s criterion value. It is 1 for a residue and p − 1 for a non-residue.' },
    { id: 'residues', label: 'Quadratic residues mod p (p ≤ 500)', format: 'code', info: 'The nonzero squares mod p, sorted. Shown only for p up to 500.' },
  ],
  compute: (v) => {
    const a0 = num(v.a), p = num(v.p);
    if (a0 === null || p === null) return { symbol: null };
    if (!Number.isInteger(a0) || !Number.isInteger(p) || Math.abs(a0) > 1e9 || p < 3 || p > 1e9) return { symbol: null, error: 'Enter whole numbers: p from 3 to 1,000,000,000 and a within ±1,000,000,000.' };
    if (!isPrime(p)) return { symbol: null, error: `${p} is not an odd prime. The Legendre symbol needs a prime p.` };
    const a = ((a0 % p) + p) % p;
    const r = powMod(a, (p - 1) / 2, p);
    const symbol = a === 0 ? 0 : r === 1 ? 1 : -1;
    const showList = p <= 500;
    let residues: string | null = null;
    if (showList) {
      const set = new Set<number>();
      for (let x = 1; x < p; x++) set.add((x * x) % p);
      residues = [...set].sort((x, y) => x - y).join(', ');
    }
    const half = (p - 1) / 2;
    return {
      symbol, euler: r, residues,
      tone: symbol === 1 ? 'good' : 'ok',
      badge: symbol === 1 ? 'Quadratic residue' : symbol === -1 ? 'Non-residue' : 'Divisible by p',
      note: symbol === 1 ? `${a0} is a square mod ${p}.` : symbol === -1 ? `${a0} is not a square mod ${p}.` : `${p} divides ${a0}, so the symbol is 0.`,
      chart: {
        type: 'bar',
        title: `Nonzero numbers mod ${p}: residues and non-residues`,
        categories: ['Residues', 'Non-residues'],
        series: [{ name: 'Count', values: [half, half] }],
        format: { format: 'integer' },
      },
      steps: [
        `Reduce: a = ${a} (mod ${p})`,
        `Euler's criterion: ${a}^${half} mod ${p} = ${r}`,
        symbol === 0 ? 'The result is 0, so the symbol is 0.' : `${r} ${r === 1 ? '= 1, so the symbol is +1' : `= ${p} − 1, so the symbol is −1`}`,
      ],
    };
  },
  content: {
    formula: ['(a|p) = a^((p−1)/2) mod p, read as 1 → +1, p − 1 → −1', '(a|p) = 0 when p divides a', 'Exactly (p − 1)/2 nonzero residues exist mod an odd prime p'],
    body: [
      'The Legendre symbol (a|p) tells you whether a is a perfect square modulo an odd prime p. It is +1 when a is a nonzero square mod p (a quadratic residue), −1 when it is not, and 0 when p divides a.',
      'Euler\'s criterion computes it directly: raise a to the power (p − 1)/2 and take the remainder mod p. The answer is 1 for a residue and p − 1 (which is −1 mod p) for a non-residue. The calculator uses fast modular exponentiation, so large primes are quick.',
      'For small p the tool also lists every quadratic residue, which you can check by squaring 1, 2, … , p − 1 mod p.',
    ],
    sections: [],
    faq: [
      { q: 'Is 3 a quadratic residue mod 7?', a: 'No. 3^3 = 27 and 27 mod 7 = 6 = p − 1, so (3|7) = −1.' },
      { q: 'Is 2 a quadratic residue mod 7?', a: 'Yes. 2^3 = 8 and 8 mod 7 = 1, so (2|7) = +1. Indeed 3² = 9 ≡ 2 (mod 7).' },
      { q: 'What are (5|11) and (5|13)?', a: '5^5 mod 11 = 1, so (5|11) = +1. 5^6 mod 13 = 12 = p − 1, so (5|13) = −1.' },
      { q: 'Why must p be an odd prime?', a: 'Euler\'s criterion works for odd primes. For other moduli use the Jacobi or Kronecker symbols, which this tool does not compute.' },
    ],
    sources: [{ label: 'Legendre symbol (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Legendre_symbol' }],
  },
  related: ['multiplicative-order', 'modular-inverse', 'euler-totient', 'prime-number-checker'],
  examples: [
    // 3^3 = 27 = 3*7 + 6 -> 6 = p - 1 -> -1
    { values: { a: 3, p: 7 }, expect: { symbol: -1, euler: 6, residues: '1, 2, 4' }, tolerance: 0 },
    // 2^3 = 8 = 7 + 1 -> +1
    { values: { a: 2, p: 7 }, expect: { symbol: 1, euler: 1 }, tolerance: 0 },
    // 5^5 = 3125 = 284*11 + 1 -> +1
    { values: { a: 5, p: 11 }, expect: { symbol: 1, euler: 1 }, tolerance: 0 },
    // 5^6 = 15625 = 1201*13 + 12 -> -1
    { values: { a: 5, p: 13 }, expect: { symbol: -1, euler: 12 }, tolerance: 0 },
    { values: { a: 14, p: 7 }, expect: { symbol: 0, euler: 0 }, tolerance: 0 },
  ],
});
