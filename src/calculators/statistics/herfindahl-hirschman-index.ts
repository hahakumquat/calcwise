import { defineCalculator } from '../../lib/types';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'herfindahl-hirschman-index',
  title: 'Herfindahl-Hirschman Index (HHI) Calculator',
  category: 'statistics',
  description: 'Enter market shares to get the Herfindahl-Hirschman Index (HHI), the normalised index and the effective number of equal-sized competitors.',
  keywords: ['herfindahl hirschman index calculator', 'hhi calculator', 'market concentration index', 'how to calculate hhi', 'effective number of competitors', 'concentration ratio'],
  updated: '2026-12-07',
  inputs: [
    { id: 'shares', label: 'Market shares', type: 'list', default: '40, 30, 20, 10', placeholder: 'One share per firm', help: 'At least 2 values, none negative. Any scale works: percentages, revenues or units sold.', info: 'Each firm\'s share of the market, as a percentage or as raw sales. If they do not add up to 100 they are rescaled to percentages before squaring.' },
  ],
  outputs: [
    { id: 'hhi', label: 'HHI (0 to 10,000)', format: 'number', precision: 0, primary: true, info: 'The sum of squared market shares in percent. 10,000 means one firm has everything; a market of n equal firms scores 10,000 ÷ n.' },
    { id: 'norm', label: 'Normalised HHI (0 to 1)', format: 'number', precision: 4, info: '(H − 1/N) ÷ (1 − 1/N), where H is the HHI as a fraction and N the number of firms. Removes the effect of how many firms there are.' },
    { id: 'eff', label: 'Effective number of competitors', format: 'number', precision: 2, info: '10,000 ÷ HHI. How many equal-sized firms would give the same HHI.' },
    { id: 'top', label: 'Largest share', format: 'percent', precision: 1, info: 'The share of the biggest firm after rescaling.' },
    { id: 'n', label: 'Firms', format: 'integer', info: 'How many values you entered.' },
  ],
  compute: (v) => {
    const xs = nums(v.shares);
    if (!xs.length) return { hhi: null };
    if (xs.length < 2) return { hhi: null, error: 'Enter at least 2 market shares.' };
    if (xs.some((x) => x < 0)) return { hhi: null, error: 'Shares cannot be negative.' };
    const total = xs.reduce((a, b) => a + b, 0);
    if (total <= 0) return { hhi: null, error: 'The shares must add up to more than 0.' };
    const n = xs.length;
    const pct = xs.map((x) => (x / total) * 100);
    const hhi = pct.reduce((a, p) => a + p * p, 0);
    const norm = (hhi / 10000 - 1 / n) / (1 - 1 / n);
    const eff = 10000 / hhi;
    const top = Math.max(...pct) / 100;
    const r = (x: number) => +x.toFixed(6);
    const order = pct.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p).slice(0, 12);
    return {
      hhi, norm, eff, top, n,
      tone: 'ok',
      badge: `Like ${fmt(r(eff), 4)} equal firms`,
      note: `An HHI of ${fmt(Math.round(hhi))} behaves like a market of ${fmt(+eff.toFixed(2))} equal-sized firms. Rules of thumb for "concentrated" differ by regulator, so this page only reports the number.`,
      chart: {
        type: 'bar',
        title: 'Each firm\'s contribution to the HHI (share squared)',
        categories: order.map((o) => `Firm ${o.i + 1}`),
        series: [{ name: 'Share² (points)', values: order.map((o) => r(o.p * o.p)) }],
        horizontal: true,
      },
      steps: [
        ...(Math.abs(total - 100) > 1e-9 ? [`Shares add to ${fmt(r(total))}, so each is rescaled to a percentage of 100`] : []),
        `HHI = ${order.map((o) => `${fmt(r(o.p))}²`).join(' + ')}${n > 12 ? ' + …' : ''} = ${fmt(r(hhi))}`,
        `Effective number = 10,000 ÷ ${fmt(r(hhi))} = ${fmt(r(eff))}`,
      ],
    };
  },
  content: {
    formula: ['HHI = s₁² + s₂² + … + sₙ² (shares in percent, 0 to 10,000)', 'Normalised HHI = (H − 1/N) ÷ (1 − 1/N), H = HHI ÷ 10,000', 'Effective number of firms = 10,000 ÷ HHI'],
    body: [
      'The Herfindahl-Hirschman Index measures how concentrated a market is. You square each firm\'s market share, in percent, and add the squares. One firm with 100% scores 10,000. A market split into n equal firms scores 10,000 ÷ n, so ten equal firms score 1,000.',
      'Squaring gives big firms more weight, so a market with one 50% firm and many tiny ones scores far higher than one where everyone is similar. The effective number of competitors, 10,000 ÷ HHI, turns the score into an intuitive count of equal-sized firms. The normalised version runs from 0 to 1 whatever the number of firms.',
      'Enter percentages or raw figures such as revenue; if they do not add to 100 they are rescaled. Include every firm you want counted, since leaving out small firms raises the shares of the rest. Regulators use different thresholds, so check the one that applies to you; this page gives the number and does not classify it.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Four firms with shares 40, 30, 20 and 10: HHI = 1,600 + 900 + 400 + 100 = 3,000. The effective number is 10,000 ÷ 3,000 = 3.33 firms, and the normalised index is (0.3 − 0.25) ÷ 0.75 = 0.0667.'],
      },
    ],
    faq: [
      { q: 'What is the HHI for shares of 40, 30, 20 and 10?', a: '3,000. 40² + 30² + 20² + 10² = 1,600 + 900 + 400 + 100.' },
      { q: 'What is the HHI of two firms with 50% each?', a: '5,000, which is 10,000 ÷ 2, equal to two equal firms.' },
      { q: 'What is the HHI of a pure monopoly?', a: '10,000, a single firm with 100%.' },
      { q: 'What is the HHI for shares 60, 20, 10, 5 and 5?', a: '4,150. The effective number of competitors is 10,000 ÷ 4,150 = 2.41.' },
      { q: 'Do my shares have to add up to 100?', a: 'No. They are rescaled to percentages first, so you can paste revenues or units sold.' },
    ],
    sources: [
      { label: 'Herfindahl-Hirschman index (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Herfindahl%E2%80%93Hirschman_index' },
      { label: 'Hirschman, A. O. (1945). National Power and the Structure of Foreign Trade. University of California Press' },
    ],
  },
  related: ['gini-coefficient', 'shannon-entropy', 'coefficient-of-variation', 'mean-median-mode'],
  examples: [
    // 1600+900+400+100 = 3000; norm (0.3-0.25)/0.75 = 0.0666667; eff 3.3333333; top 0.4
    { values: { shares: [40, 30, 20, 10] }, expect: { hhi: 3000, norm: 0.0666666667, eff: 3.3333333333, top: 0.4, n: 4 }, tolerance: 1e-8 },
    // 50,50: 2500+2500 = 5000; norm (0.5-0.5)/0.5 = 0
    { values: { shares: [50, 50] }, expect: { hhi: 5000, norm: 0, eff: 2 }, tolerance: 1e-9 },
    // 60,20,10,5,5: 3600+400+100+25+25 = 4150; eff 2.4096386; norm (0.415-0.2)/0.8 = 0.26875
    { values: { shares: [60, 20, 10, 5, 5] }, expect: { hhi: 4150, eff: 2.4096385542, norm: 0.26875 }, tolerance: 1e-8 },
    // raw revenue rescaled: 4,3,2,1 same as 40,30,20,10
    { values: { shares: [4, 3, 2, 1] }, expect: { hhi: 3000 }, tolerance: 1e-8 },
  ],
});
