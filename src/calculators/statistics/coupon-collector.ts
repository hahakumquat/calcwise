import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const harmonic = (r: number) => {
  let h = 0;
  for (let i = 1; i <= r; i++) h += 1 / i;
  return h;
};

export default defineCalculator({
  slug: 'coupon-collector',
  title: 'Blind Box Collect-All Calculator',
  category: 'statistics',
  description: 'How many blind boxes or card packs must you buy to collect every item? Enter the set size and what you own to get the expected number of purchases.',
  keywords: ['blind box calculator', 'coupon collector problem', 'how many packs to complete a set', 'collect them all odds', 'trading card pack calculator', 'advent calendar collect all', 'expected purchases to complete set'],
  updated: '2026-11-29',
  popular: false,
  inputs: [
    { id: 'n', label: 'Distinct items in the set', type: 'number', default: 6, min: 1, max: 1000, step: 1, info: 'How many different items exist. Every item is assumed to be equally likely in each box.' },
    { id: 'owned', label: 'Items already owned', type: 'number', default: 0, min: 0, step: 1, optional: true, info: 'Different items you already have. Leave blank or 0 to start from scratch.' },
  ],
  outputs: [
    { id: 'expected', label: 'Expected purchases to finish', format: 'number', precision: 1, primary: true, info: 'n × H(n − owned), where H is the harmonic number 1 + 1/2 + … + 1/(n − owned).' },
    { id: 'sd', label: 'Standard deviation', format: 'number', precision: 1, info: 'sqrt(n² × Σ 1/i² − n × H). Real totals often land well above or below the average.' },
    { id: 'extra', label: 'Extra purchases from duplicates', format: 'number', precision: 1, info: 'Expected purchases minus the number of items you still need.' },
    { id: 'needed', label: 'Items still needed', format: 'integer', info: 'Set size minus items owned.' },
    { id: 'harmonic', label: 'Harmonic number H', format: 'number', precision: 4, info: '1 + 1/2 + … + 1/(items still needed).' },
  ],
  compute: (v) => {
    const nRaw = num(v.n);
    if (nRaw === null || nRaw < 1 || nRaw > 1000) return { expected: null };
    const n = Math.round(nRaw);
    const ownedRaw = v.owned === null || v.owned === undefined || v.owned === '' ? 0 : num(v.owned);
    if (ownedRaw === null || ownedRaw < 0 || ownedRaw > n) return { expected: null };
    const owned = Math.round(ownedRaw);
    const r = n - owned;
    const h = harmonic(r);
    const expected = n * h;
    let s2 = 0;
    for (let i = 1; i <= r; i++) s2 += 1 / (i * i);
    const sd = Math.sqrt(Math.max(0, n * n * s2 - n * h));
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i <= n; i++) {
      xs.push(i);
      ys.push(+(i * harmonic(i)).toFixed(2));
    }
    return {
      expected,
      sd,
      extra: expected - r,
      needed: r,
      harmonic: h,
      tone: r === 0 ? 'good' : 'ok',
      badge: r === 0 ? 'Set complete' : `About ${Math.round(expected)} purchases`,
      note: r === 0
        ? 'You already own every item.'
        : `Expect to buy about ${expected.toFixed(1)} boxes to finish, give or take ${sd.toFixed(1)}. That assumes every item is equally likely, and real sets rarely are, so treat it as a lower bound.`,
      chart: {
        type: 'line',
        title: 'Expected purchases to collect a full set, from scratch',
        x: xs,
        xLabel: 'Items in the set',
        yFormat: { format: 'number' },
        series: [{ name: 'Expected purchases', values: ys }],
        markers: [{ x: n, label: `${n} items` }],
      },
      steps: [
        `Items still needed = ${n} − ${owned} = ${r}`,
        `H(${r}) = 1 + 1/2 + … + 1/${r} = ${h.toFixed(4)}`,
        `Expected purchases = ${n} × ${h.toFixed(4)} = ${expected.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Expected purchases = n × H(n − owned), where H(r) = 1 + 1/2 + … + 1/r',
      'Standard deviation = sqrt(n² × Σ 1/i² − n × H(r)), summed for i = 1 to r',
      'Extra from duplicates = expected purchases − items still needed',
    ],
    body: [
      'This is the coupon collector problem. The first new item is easy, since everything is new. Once you hold most of the set, each box has a small chance of giving you something you need, so the last few items take most of the buying.',
      'With a set of 6, H(6) = 2.45 and the expected number of purchases is 6 × 2.45 = 14.7. With 12 items, H(12) = 3.1032 and you should expect 37.24 purchases. If you already own 7 of 10, you still need 3, and the expected number is 10 × (1 + 1/2 + 1/3) = 18.33.',
      'The calculator assumes every item has equal odds in each box and that boxes are independent. Real blind boxes and card packs usually have rarer items and sometimes guarantee a mix, so the real cost is usually higher than shown. Treat the result as a lower bound, and note that the standard deviation is large: bad luck can add many more purchases.',
    ],
    faq: [
      { q: 'How many blind boxes to collect a set of 6?', a: 'About 14.7 on average, since 6 × H(6) = 6 × 2.45. That is 8.7 more than the 6 you need, caused by duplicates.' },
      { q: 'How many for a set of 12?', a: 'About 37.24 purchases, from 12 × 3.1032.' },
      { q: 'What if I already own some?', a: 'Only the missing items count in the harmonic sum. With 7 of 10 owned, you still need 3 and expect 10 × (1 + 1/2 + 1/3) = 18.33 purchases.' },
      { q: 'Are the odds in real packs equal?', a: 'Rarely. Rare items make the real total higher, so this is a lower bound.' },
      { q: 'Why does the last item cost so much?', a: 'With one item left, each box has only a 1 in n chance of containing it, so that item alone takes n boxes on average.' },
    ],
    sources: [{ label: 'Wolfram MathWorld: Coupon Collector\'s Problem', url: 'https://mathworld.wolfram.com/CouponCollectorsProblem.html' }],
  },
  related: ['expected-value', 'lottery-odds', 'probability', 'birthday-paradox', 'hat-draw-derangement'],
  examples: [
    // H(6) = 1 + .5 + .33333 + .25 + .2 + .16667 = 2.45; 6 × 2.45 = 14.7; extra 8.7; Σ1/i² = 1.491389 → 36×1.491389 = 53.69; −14.7 = 38.99; sqrt = 6.244
    { values: { n: 6 }, expect: { harmonic: 2.45, expected: 14.7, extra: 8.7, needed: 6, sd: 6.244 }, tolerance: 0.001 },
    // H(12) = 3.103211; × 12 = 37.2385
    { values: { n: 12 }, expect: { expected: 37.2385 }, tolerance: 0.001 },
    // 10 × (1 + 1/2 + 1/3) = 10 × 1.833333 = 18.3333; still needed 3
    { values: { n: 10, owned: 7 }, expect: { expected: 18.3333, needed: 3 }, tolerance: 0.001 },
  ],
});
