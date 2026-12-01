import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'paper-towel-vs-cloth',
  title: 'Paper vs Cloth Towels Calculator',
  category: 'everyday',
  description: 'Would cloth towels beat paper towels once you count the extra laundry? See your yearly saving, the payback time in months and the saving in later years.',
  keywords: ['paper towels vs cloth towels', 'reusable towels savings', 'paper towel cost per year', 'cloth towel payback', 'stop buying paper towels'],
  updated: '2026-12-01',
  inputs: [
    { id: 'rolls', label: 'Paper towel rolls a month', type: 'number', default: 2, min: 0, step: 0.5, info: 'Rolls your household uses each month.' },
    { id: 'rollPrice', label: 'Price per roll', type: 'number', prefix: '$', default: 2.5, min: 0, step: 0.25, info: 'What you pay for one roll.' },
    { id: 'pct', label: 'Share of use you would replace', type: 'number', suffix: '%', default: 70, min: 0, max: 100, step: 5, info: 'Your own estimate. Some uses, such as greasy spills, may stay paper.' },
    { id: 'setPrice', label: 'Cloth towel set price', type: 'number', prefix: '$', default: 20, min: 0, step: 1, info: 'One-off cost of the cloths.' },
    { id: 'loads', label: 'Extra laundry loads a month', type: 'number', default: 1, min: 0, step: 0.5, info: 'Loads added by washing the cloths.' },
    { id: 'loadCost', label: 'Cost per load', type: 'number', prefix: '$', default: 0.75, min: 0, step: 0.05, info: 'Water, power and detergent for one load.' },
  ],
  outputs: [
    { id: 'saveYear1', label: 'Saving in year one', format: 'currency', primary: true, info: 'Paper you stop buying − (cloth set + laundry).' },
    { id: 'paperYear', label: 'Paper towels a year', format: 'currency', info: 'Rolls × 12 × price per roll.' },
    { id: 'replaced', label: 'Paper spend replaced', format: 'currency', info: 'Paper a year × share replaced.' },
    { id: 'laundryYear', label: 'Extra laundry a year', format: 'currency', info: 'Loads × 12 × cost per load.' },
    { id: 'saveLater', label: 'Saving in later years', format: 'currency', info: 'Paper spend replaced − laundry, no set to buy.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 1, suffix: 'months', info: 'Set price ÷ monthly saving.' },
  ],
  compute: (v) => {
    const r = num(v.rolls), rp = num(v.rollPrice), p = num(v.pct), s = num(v.setPrice), l = num(v.loads), lc = num(v.loadCost);
    if ([r, rp, p, s, l, lc].some((x) => x === null)) return { saveYear1: null };
    if (r! < 0 || rp! < 0 || p! < 0 || p! > 100 || s! < 0 || l! < 0 || lc! < 0) {
      return { saveYear1: null, error: 'Enter values of 0 or more, with the share replaced between 0 and 100.' };
    }
    const paperYear = r! * 12 * rp!;
    const replaced = (paperYear * p!) / 100;
    const laundryYear = l! * 12 * lc!;
    const monthlySaving = replaced / 12 - l! * lc!;
    if (monthlySaving <= 0) {
      return { saveYear1: null, error: 'Cloth towels never pay back here: the extra laundry costs as much as the paper you would stop buying. Try a higher share replaced or a lower laundry cost.' };
    }
    const saveYear1 = replaced - (s! + laundryYear);
    const saveLater = replaced - laundryYear;
    const payback = s! / monthlySaving;
    return {
      saveYear1,
      paperYear,
      replaced,
      laundryYear,
      saveLater,
      payback,
      tone: saveYear1 >= 0 ? 'good' : 'warn',
      badge: saveYear1 >= 0 ? `Pays back in ${fmt(+payback.toFixed(1))} months` : `Takes ${fmt(+payback.toFixed(1))} months to pay back`,
      chart: {
        type: 'bar',
        title: 'Cost in year one',
        categories: ['Paper towels replaced', 'Cloth set + laundry'],
        series: [{ name: 'Dollars', values: [+replaced.toFixed(2), +(s! + laundryYear).toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Paper a year = ${fmt(r!)} rolls × 12 × $${fmt(rp!)} = $${fmt(+paperYear.toFixed(2))}`,
        `Replaced = $${fmt(+paperYear.toFixed(2))} × ${fmt(p!)}% = $${fmt(+replaced.toFixed(2))}`,
        `Laundry a year = ${fmt(l!)} loads × 12 × $${fmt(lc!)} = $${fmt(+laundryYear.toFixed(2))}`,
        `Year one = $${fmt(+replaced.toFixed(2))} − ($${fmt(s!)} + $${fmt(+laundryYear.toFixed(2))}) = $${fmt(+saveYear1.toFixed(2))}`,
        `Later years = $${fmt(+replaced.toFixed(2))} − $${fmt(+laundryYear.toFixed(2))} = $${fmt(+saveLater.toFixed(2))}`,
        `Payback = $${fmt(s!)} ÷ ($${fmt(+(replaced / 12).toFixed(2))} − $${fmt(+(l! * lc!).toFixed(2))}) = ${fmt(+payback.toFixed(1))} months`,
      ],
      note: 'The share replaced is your own estimate. Cloths wear out eventually, and that replacement cost is not included.',
    };
  },
  content: {
    formula: [
      'Paper a year = rolls a month × 12 × price per roll',
      'Replaced spend = paper a year × share replaced ÷ 100',
      'Laundry a year = extra loads a month × 12 × cost per load',
      'Year-one saving = replaced spend − (cloth set price + laundry a year)',
      'Later-year saving = replaced spend − laundry a year',
      'Payback months = set price ÷ (replaced spend ÷ 12 − loads × cost per load)',
    ],
    body: [
      'Cloth towels cost money up front and add a little laundry, so the saving is smaller than your paper towel bill. This calculator counts both, so the number you see is net.',
      'The share replaced is up to you. Most households keep some paper for greasy or messy jobs. If the extra laundry costs as much as the paper you stop buying, there is no payback and the calculator says so.',
      'Everything runs in your browser and nothing is stored. See also the laundry cost calculator for your own cost per load.',
    ],
    sections: [],
    faq: [
      { q: 'How much do 2 rolls a month cost over a year?', a: '2 × 12 × $2.50 is $60 a year.' },
      { q: 'How much of that would I replace at 70%?', a: '70% of $60 is $42 a year.' },
      { q: 'What does the extra laundry cost?', a: 'One extra load a month at $0.75 is $9 a year.' },
      { q: 'How much do I save in year one?', a: '$42 less the $20 set and $9 of laundry is $13.' },
      { q: 'How much do I save in later years, and when does it pay back?', a: 'Later years save $42 − $9 = $33. The set pays back in about 7.3 months.' },
    ],
    sources: [],
  },
  related: ['laundry-cost', 'bidet-payback', 'unit-price'],
  examples: [
    // 2*12*2.5=60; 60*.7=42; 1*12*.75=9; 42-(20+9)=13; 42-9=33; 20/(42/12-.75)=20/2.75=7.2727
    { values: { rolls: 2, rollPrice: 2.5, pct: 70, setPrice: 20, loads: 1, loadCost: 0.75 }, expect: { paperYear: 60, replaced: 42, laundryYear: 9, saveYear1: 13, saveLater: 33, payback: 7.272727272727273 }, tolerance: 1e-6 },
    // 3*12*3=108; *.5=54; 2*12*.5=12; 54-(30+12)=12; 54-12=42; 30/(54/12-1)=30/3.5=8.5714
    { values: { rolls: 3, rollPrice: 3, pct: 50, setPrice: 30, loads: 2, loadCost: 0.5 }, expect: { paperYear: 108, replaced: 54, laundryYear: 12, saveYear1: 12, saveLater: 42, payback: 8.571428571428571 }, tolerance: 1e-6 },
  ],
});
