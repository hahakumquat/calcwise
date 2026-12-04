import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'premium-gas-break-even',
  title: 'Premium Gas Break-Even Calculator',
  category: 'finance',
  description: 'See what premium gas costs you extra each year and how many mpg your car would need to get on premium for it to pay for itself against regular.',
  keywords: ['is premium gas worth it', 'premium vs regular gas cost', 'premium gas break even mpg', 'does premium gas save money', 'octane cost difference'],
  updated: '2026-12-04',
  inputs: [
    { id: 'miles', label: 'Miles driven per year', type: 'number', default: 12000, min: 1, step: 500, info: 'Your yearly mileage. Many drivers are near 12,000.' },
    { id: 'mpgReg', label: 'Miles per gallon on regular', type: 'number', default: 30, min: 0.1, step: 0.5, info: 'Your own figure from a few full tanks: miles driven divided by gallons filled.' },
    { id: 'mpgPrem', label: 'Miles per gallon on premium', type: 'number', default: 31.5, min: 0.1, step: 0.5, info: 'Your own figure from full tanks of premium. Do not guess from the octane number, measure it.' },
    { id: 'priceReg', label: 'Regular price per gallon', type: 'number', prefix: '$', default: 3.3, min: 0.01, step: 0.05, info: 'What you pay for regular at the pump.' },
    { id: 'pricePrem', label: 'Premium price per gallon', type: 'number', prefix: '$', default: 4.1, min: 0.01, step: 0.05, info: 'What you pay for premium at the same station.' },
  ],
  outputs: [
    { id: 'extra', label: 'Extra cost of premium per year', format: 'currency', primary: true, info: 'Premium cost per year minus regular cost per year. Negative means premium is cheaper for you.' },
    { id: 'costReg', label: 'Regular, cost per year', format: 'currency', info: 'Miles ÷ mpg on regular × regular price.' },
    { id: 'costPrem', label: 'Premium, cost per year', format: 'currency', info: 'Miles ÷ mpg on premium × premium price.' },
    { id: 'breakEven', label: 'Break-even mpg on premium', format: 'number', precision: 2, suffix: 'mpg', info: 'Regular mpg × premium price ÷ regular price. Reach this on premium and the two cost the same.' },
    { id: 'gainNeeded', label: 'mpg gain needed', format: 'percent', precision: 1, info: 'Break-even mpg ÷ regular mpg − 1, which is the same as the price gap in percent.' },
  ],
  compute: (v) => {
    const miles = num(v.miles), mr = num(v.mpgReg), mp = num(v.mpgPrem), pr = num(v.priceReg), pp = num(v.pricePrem);
    if ([miles, mr, mp, pr, pp].some((x) => x === null)) return { extra: null };
    if ((miles as number) <= 0 || (mr as number) <= 0 || (mp as number) <= 0 || (pr as number) <= 0 || (pp as number) <= 0) return { extra: null, error: 'Miles, mpg and prices must all be above zero.' };
    const M = miles as number, mpgR = mr as number, mpgP = mp as number, pR = pr as number, pP = pp as number;
    const costReg = (M / mpgR) * pR;
    const costPrem = (M / mpgP) * pP;
    const extra = costPrem - costReg;
    const breakEven = (mpgR * pP) / pR;
    const gainNeeded = breakEven / mpgR - 1;
    const worth = extra <= 0;
    return {
      extra,
      costReg,
      costPrem,
      breakEven,
      gainNeeded,
      tone: worth ? 'good' : 'warn',
      badge: worth ? 'Premium pays for itself' : `Premium costs $${fmt(extra)} more a year`,
      note: worth
        ? `At ${fmt(mpgP, 1)} mpg on premium you spend $${fmt(-extra)} a year less than on regular. That is only true if those mpg figures come from your own tanks.`
        : `You would need ${fmt(breakEven)} mpg on premium to break even, a ${fmt(gainNeeded * 100, 1)}% gain over regular. At ${fmt(mpgP, 1)} mpg you pay $${fmt(extra)} more a year. Your car's manual says which fuel it needs, and that decides it if the car requires premium.`,
      chart: {
        type: 'bar' as const,
        title: 'Fuel cost per year',
        categories: ['Regular', 'Premium'],
        series: [{ name: 'Cost per year', values: [costReg, costPrem] }],
        format: { format: 'currency' as const },
        highlight: costPrem <= costReg ? 1 : 0,
      },
      steps: [
        `Regular = ${fmt(M, 0)} ÷ ${fmt(mpgR, 1)} × $${fmt(pR)} = $${fmt(costReg)} a year`,
        `Premium = ${fmt(M, 0)} ÷ ${fmt(mpgP, 1)} × $${fmt(pP)} = $${fmt(costPrem)} a year`,
        `Extra = $${fmt(costPrem)} − $${fmt(costReg)} = $${fmt(extra)} a year`,
        `Break-even = ${fmt(mpgR, 1)} × $${fmt(pP)} ÷ $${fmt(pR)} = ${fmt(breakEven)} mpg`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per year = miles ÷ mpg × price per gallon',
      'Extra cost = premium cost per year − regular cost per year',
      'Break-even mpg on premium = regular mpg × premium price ÷ regular price',
    ],
    body: [
      'Premium gas costs more per gallon, so it only saves money if it also gets you enough extra miles per gallon to make up the gap. This calculator puts the yearly fuel cost of each grade side by side and works out the mpg you would need on premium to break even.',
      'The mpg figures are the part that matters, and they are yours to measure. Fill the tank, note the miles and gallons over a few tanks of each grade, and enter what you actually got. An octane number on the pump does not tell you your mpg.',
      'This only compares cost. If your car\'s manual says it requires premium, use premium. If it only recommends it, the manual and your own tank numbers are the place to look. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is premium gas worth it?', a: 'Only if your mpg rises by at least as much as the price gap in percent. At $3.30 for regular and $4.10 for premium, that gap is 24.2%, so a car getting 30 mpg on regular would need 37.27 mpg on premium to break even.' },
      { q: 'How much extra does premium cost per year?', a: 'Using 12,000 miles, regular at 30 mpg and $3.30 costs $1,320.00 a year. Premium at 31.5 mpg and $4.10 costs $1,561.90 a year, which is $241.90 more.' },
      { q: 'What mpg do I need on premium to break even?', a: 'Multiply your regular mpg by the premium price and divide by the regular price: 30 × $4.10 ÷ $3.30 = 37.27 mpg.' },
      { q: 'Where do I get my mpg on each grade?', a: 'Measure it. Fill up, reset the trip meter, drive, then fill up again and divide miles by gallons. Repeat for a few tanks of each grade, because one tank can be off.' },
      { q: 'Should I use premium if my car recommends it?', a: 'Your car\'s manual decides what it needs. This calculator only compares cost and cannot say what is safe for your engine.' },
    ],
  },
  related: ['gas-cost', 'fuel-rewards-value', 'commute-cost', 'keep-vs-replace-car', 'car-affordability'],
  examples: [
    // regular = 12000/30 = 400 gal × 3.30 = 1,320; premium = 12000/31.5 = 380.952 gal × 4.10 = 1,561.9048; extra = 241.9048; break-even = 30 × 4.10 / 3.30 = 37.2727
    { values: { miles: 12000, mpgReg: 30, mpgPrem: 31.5, priceReg: 3.3, pricePrem: 4.1 }, expect: { costReg: 1320, costPrem: 1561.9048, extra: 241.9048, breakEven: 37.2727 }, tolerance: 1e-3 },
    // premium = 12000/40 = 300 gal × 4.10 = 1,230; extra = 1,230 − 1,320 = −90
    { values: { miles: 12000, mpgReg: 30, mpgPrem: 40, priceReg: 3.3, pricePrem: 4.1 }, expect: { costPrem: 1230, extra: -90 }, tolerance: 1e-9 },
  ],
});
