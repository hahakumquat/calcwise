import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'clippers-vs-barber',
  title: 'Clippers vs Barber Calculator',
  category: 'everyday',
  description: 'How many haircuts until home clippers pay for themselves? Compare barber price and tip with a clippers kit to see payback cuts, months and first-year saving.',
  keywords: ['clippers vs barber', 'are hair clippers worth it', 'home haircut savings', 'clippers payback', 'barber cost per year'],
  updated: '2026-12-01',
  inputs: [
    { id: 'price', label: 'Barber price per cut', type: 'number', prefix: '$', default: 30, min: 0, step: 1, info: 'What the barber charges before tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 20, min: 0, step: 1, info: 'The tip you usually leave, as a percent of the price.' },
    { id: 'cuts', label: 'Cuts per year', type: 'number', default: 12, min: 1, step: 1, info: 'How many haircuts you get in a year.' },
    { id: 'kit', label: 'Clippers kit price', type: 'number', prefix: '$', default: 45, min: 0, step: 5, info: 'What the clippers and guards cost up front.' },
    { id: 'upkeep', label: 'Blades, oil and guards per year', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'Your own estimate of yearly upkeep.' },
  ],
  outputs: [
    { id: 'payCuts', label: 'Cuts to pay back', format: 'integer', primary: true, info: 'Kit price ÷ (barber cost per cut − upkeep per cut), rounded up.' },
    { id: 'payMonths', label: 'Months to pay back', format: 'number', precision: 1, suffix: 'months', info: 'Cuts to pay back ÷ cuts per year × 12.' },
    { id: 'barberYear', label: 'Barber cost a year', format: 'currency', info: 'Price with tip × cuts per year.' },
    { id: 'saving', label: 'First-year saving', format: 'currency', info: 'Barber cost a year − (kit + upkeep).' },
  ],
  compute: (v) => {
    const p = num(v.price), t = num(v.tip), c = num(v.cuts), k = num(v.kit), u = num(v.upkeep);
    if ([p, t, c, k, u].some((x) => x === null)) return { payCuts: null };
    if (p! < 0 || t! < 0 || c! <= 0 || k! < 0 || u! < 0) return { payCuts: null, error: 'Enter cuts per year above 0, and prices, tip and upkeep of 0 or more.' };
    const perCut = p! * (1 + t! / 100);
    const upkeepPerCut = u! / c!;
    if (perCut <= upkeepPerCut) return { payCuts: null, error: `Never pays back: the barber costs $${fmt(+perCut.toFixed(2))} a cut, no more than your $${fmt(+upkeepPerCut.toFixed(2))} a cut of clipper upkeep.` };
    const barberYear = perCut * c!;
    const homeYear = k! + u!;
    const saving = barberYear - homeYear;
    const payCuts = Math.ceil(k! / (perCut - upkeepPerCut));
    const payMonths = (payCuts / c!) * 12;
    return {
      payCuts,
      payMonths,
      barberYear,
      saving,
      tone: saving >= 0 ? 'good' : 'warn',
      badge: saving >= 0 ? `Saves $${fmt(+saving.toFixed(2))} in year one` : `Costs $${fmt(+(-saving).toFixed(2))} more in year one`,
      chart: {
        type: 'bar',
        title: 'First-year cost',
        categories: ['Barber', 'Clippers at home'],
        series: [{ name: 'Dollars', values: [+barberYear.toFixed(2), +homeYear.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Barber per cut = $${fmt(p!)} × (1 + ${fmt(t!)}%) = $${fmt(+perCut.toFixed(2))}`,
        `Barber a year = $${fmt(+perCut.toFixed(2))} × ${fmt(c!)} = $${fmt(+barberYear.toFixed(2))}`,
        `Home first year = $${fmt(k!)} + $${fmt(u!)} = $${fmt(+homeYear.toFixed(2))}`,
        `Cuts to pay back = $${fmt(k!)} ÷ ($${fmt(+perCut.toFixed(2))} − $${fmt(+upkeepPerCut.toFixed(2))}) = ${fmt(+(k! / (perCut - upkeepPerCut)).toFixed(2))}, rounded up to ${payCuts}`,
      ],
      note: 'This assumes you can cut your own hair to a standard you are happy with. Results depend on your skill, and a bad cut may send you back to the barber.',
    };
  },
  content: {
    formula: [
      'Barber per cut = price × (1 + tip ÷ 100)',
      'Home first-year cost = kit price + upkeep per year',
      'First-year saving = barber cost a year − home first-year cost',
      'Cuts to pay back = kit price ÷ (barber per cut − upkeep per cut), rounded up',
    ],
    body: [
      'Home clippers pay for themselves quickly if you go to the barber often. Add your usual tip to the barber price, then see how many cuts it takes for the kit to cost less than the visits it replaces.',
      'The calculator also spreads your yearly upkeep for blades, oil and guards across your cuts, so the payback is not flattered by ignoring them.',
      'The result depends on your skill and on how fussy you are about the cut. Everything runs in your browser and nothing is stored. See also the subscription cost and unit price calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many cuts until a $45 clippers kit pays for itself?', a: 'With a $30 cut and a 20% tip the barber costs $36 a cut. After $0.83 a cut of upkeep the kit pays back in 2 cuts.' },
      { q: 'How much do I save in the first year?', a: 'At 12 cuts a year the barber costs $432. Home costs $45 plus $10 upkeep, which is $55, so you save $377.' },
      { q: 'How long is that in months?', a: '2 cuts at 12 a year is 2.0 months.' },
      { q: 'What if the barber costs less than my upkeep?', a: 'Then the clippers never pay back on price and the calculator shows a never pays back message.' },
    ],
    sources: [],
  },
  related: ['subscription-cost', 'unit-price', 'bill-negotiation-savings'],
  examples: [
    // perCut 30*1.2 = 36; barber 36*12 = 432; home 45+10 = 55; saving 377; upkeep/cut 10/12 = 0.8333; ceil(45/35.1667) = ceil(1.2796) = 2; 2/12*12 = 2
    { values: { price: 30, tip: 20, cuts: 12, kit: 45, upkeep: 10 }, expect: { payCuts: 2, payMonths: 2, barberYear: 432, saving: 377 }, tolerance: 1e-6 },
    // perCut 20; barber 20*6 = 120; home 60+6 = 66; saving 54; upkeep/cut 1; ceil(60/19) = ceil(3.158) = 4; 4/6*12 = 8
    { values: { price: 20, tip: 0, cuts: 6, kit: 60, upkeep: 6 }, expect: { payCuts: 4, payMonths: 8, barberYear: 120, saving: 54 }, tolerance: 1e-6 },
  ],
});
