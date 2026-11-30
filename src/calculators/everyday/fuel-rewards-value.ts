import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (x: number) => '$' + x.toFixed(2);

export default defineCalculator({
  slug: 'fuel-rewards-value',
  title: 'Grocery Fuel Rewards Value Calculator',
  seoTitle: 'Fuel Rewards Value: Cents Off Per Gallon',
  metaDescription: 'Turn grocery fuel points into cents off per gallon, dollars saved at the pump and the effective rebate on your grocery spend. Enter your own program terms.',
  category: 'everyday',
  description: 'See what your grocery fuel points are worth: cents off per gallon, dollars saved on a fill-up and the effective rebate on your grocery spend.',
  keywords: ['fuel rewards calculator', 'grocery fuel points value', 'cents off per gallon calculator', 'fuel points savings', 'gas rewards worth it'],
  updated: '2026-11-30',
  inputs: [
    { id: 'spend', label: 'Monthly grocery spend', type: 'number', default: 600, min: 0, step: 10, prefix: '$', info: 'What you spend on groceries each month at the store that gives fuel points.' },
    { id: 'ppd', label: 'Points per dollar', type: 'number', default: 1, min: 0, step: 0.5, info: 'Points earned per dollar spent. Check your own rewards app: this default is a placeholder, not any chain\'s terms.' },
    { id: 'per10', label: 'Points per 10 cents off a gallon', type: 'number', default: 100, min: 1, step: 10, info: 'How many points buy 10 cents off each gallon. Placeholder default; use your program\'s number.' },
    { id: 'fill', label: 'Gallons you fill', type: 'number', default: 12, min: 0, step: 1, info: 'Gallons you pump when you redeem.' },
    { id: 'cap', label: 'Max gallons per redemption', type: 'number', default: 20, min: 1, step: 1, info: 'Most programs limit how many gallons get the discount. Enter your program\'s limit.' },
    { id: 'price', label: 'Gas price per gallon', type: 'number', default: 3.5, min: 0, step: 0.01, prefix: '$', info: 'The pump price before the discount.' },
  ],
  outputs: [
    { id: 'saved', label: 'Saved at the pump', format: 'currency', primary: true, info: 'Cents off per gallon times the gallons that get the discount.' },
    { id: 'cents', label: 'Cents off per gallon', format: 'number', precision: 1, suffix: 'cents', info: 'Points divided by points per 10 cents, times 10, capped at the gas price.' },
    { id: 'points', label: 'Points earned', format: 'integer', info: 'Grocery spend times points per dollar.' },
    { id: 'rebate', label: 'Effective grocery rebate', format: 'percent', precision: 1, info: 'Dollars saved at the pump divided by the grocery spend.' },
    { id: 'after', label: 'Gas price after discount', format: 'currency', info: 'Pump price minus the cents off per gallon.' },
  ],
  compute: (v) => {
    const spend = num(v.spend);
    const ppd = num(v.ppd);
    const per10 = num(v.per10);
    const fill = num(v.fill);
    const cap = num(v.cap);
    const price = num(v.price);
    if ([spend, ppd, per10, fill, cap, price].some((x) => x === null)) return { saved: null };
    if (spend! <= 0) return { saved: null, error: 'Enter a monthly grocery spend above zero.' };
    if (per10! <= 0 || cap! <= 0) return { saved: null, error: 'Points per 10 cents and the gallon limit must be above zero.' };
    if (ppd! < 0 || fill! < 0 || price! < 0) return { saved: null, error: 'Values cannot be negative.' };
    const points = spend! * ppd!;
    const cents = Math.min((points / per10!) * 10, price! * 100);
    const gallons = Math.min(fill!, cap!);
    const saved = (cents / 100) * gallons;
    const rebate = saved / spend!;
    const after = price! - cents / 100;
    return {
      saved,
      cents,
      points,
      rebate,
      after,
      tone: rebate >= 0.03 ? 'good' : rebate >= 0.01 ? 'ok' : 'warn',
      badge: `${(rebate * 100).toFixed(1)}% back on groceries`,
      chart: {
        type: 'bar' as const,
        title: 'Gas price per gallon: before and after points',
        categories: ['Before', 'After'],
        series: [{ name: 'Price per gallon', values: [price!, after] }],
        format: { format: 'currency' as const, precision: 2 },
        highlight: 1,
      },
      steps: [
        `Points = ${money(spend!)} × ${ppd} = ${Math.round(points * 100) / 100}`,
        `Cents off = ${Math.round(points * 100) / 100} ÷ ${per10} × 10 = ${cents.toFixed(1)}`,
        `Saved = ${money(cents / 100)} × ${gallons} gallons = ${money(saved)}`,
        `Rebate = ${money(saved)} ÷ ${money(spend!)} = ${(rebate * 100).toFixed(1)}%`,
      ],
      note: `${Math.round(points * 100) / 100} points take ${cents.toFixed(1)} cents off each of ${gallons} gallons, so ${money(price!)} becomes ${money(after)}. Redeem before your points expire.`,
    };
  },
  content: {
    formula: [
      'Points = grocery spend × points per dollar',
      'Cents off per gallon = points ÷ points per 10 cents × 10 (never more than the gas price)',
      'Saved = cents off ÷ 100 × min(gallons filled, gallon limit)',
      'Effective rebate = saved ÷ grocery spend',
    ],
    body: [
      'Grocery fuel programs turn spending into points, and points into cents off each gallon. The terms differ by chain, so every program number here is an input you type from your own rewards app. The defaults are placeholders, not any chain\'s real terms.',
      'The useful number is the effective rebate: dollars saved at the pump divided by what you spent on groceries. It lets you compare a fuel program with a plain cash-back card on the same spending.',
      'Most programs cap the gallons that get the discount, so filling a bigger tank than the limit does not save more. Points usually expire, so redeem them at the pump before they do.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Spend $600 at 1 point per dollar and you earn 600 points. At 100 points per 10 cents, that is 60 cents off a gallon. Filling 12 gallons saves $7.20, a 1.2% rebate on the groceries, and a $3.50 gallon costs $2.90. Spend $900 at 2 points per dollar and you earn 1,800 points, 180 cents off, but a 20-gallon cap limits the saving to $1.80 × 20 = $36.00, a 4.0% rebate.'],
      },
    ],
    faq: [
      { q: 'How much do I save per gallon with 600 points?', a: 'At 100 points per 10 cents off, 600 points is 60 cents off each gallon, taking a $3.50 gallon to $2.90.' },
      { q: 'How much is that on a 12-gallon fill?', a: '60 cents × 12 gallons = $7.20, which is a 1.2% rebate on $600 of groceries.' },
      { q: 'What if the discount is bigger than the gas price?', a: 'The calculator caps the discount at the pump price, so the gallon never costs less than zero.' },
      { q: 'Are the defaults any store\'s real terms?', a: 'No. They are placeholders. Enter the points rate, redemption rate and gallon limit from your own rewards app.' },
    ],
    sources: [],
  },
  related: ['gas-cost', 'cash-back-rewards', 'gas-detour'],
  examples: [
    // 600 pts; 600/100*10 = 60c; 0.60 x 12 = 7.20; 7.20/600 = 1.2%; 3.50 - 0.60 = 2.90
    { values: { spend: 600, ppd: 1, per10: 100, fill: 12, cap: 20, price: 3.5 }, expect: { saved: 7.2, cents: 60, points: 600, rebate: 0.012, after: 2.9 }, tolerance: 0.001 },
    // 1800 pts; 180c; 1.80 x 20 = 36.00; 36/900 = 4.0%; 3.50 - 1.80 = 1.70
    { values: { spend: 900, ppd: 2, per10: 100, fill: 25, cap: 20, price: 3.5 }, expect: { saved: 36, cents: 180, points: 1800, rebate: 0.04, after: 1.7 }, tolerance: 0.001 },
  ],
});
