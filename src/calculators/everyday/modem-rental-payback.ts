import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'modem-rental-payback',
  title: 'Modem Rental vs Buying Calculator',
  category: 'everyday',
  description: 'Is your ISP modem rental fee worth paying? Compare the monthly fee with buying your own modem or router to see the break-even month and your savings over time.',
  keywords: ['modem rental vs buy', 'isp equipment fee', 'buy your own modem', 'modem rental break even', 'router rental fee savings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'fee', label: 'Rental fee per month', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'The equipment fee on your internet bill.' },
    { id: 'price', label: 'Modem or router price', type: 'number', prefix: '$', default: 80, min: 0, step: 5, info: 'What your own device would cost.' },
    { id: 'years', label: 'Years to compare', type: 'number', suffix: 'years', default: 3, min: 0, step: 1, info: 'How long you expect to keep the device.' },
  ],
  outputs: [
    { id: 'breakEven', label: 'Break-even', format: 'number', precision: 1, suffix: 'months', primary: true, info: 'Device price ÷ monthly rental fee.' },
    { id: 'rentalYear', label: 'Rental cost a year', format: 'currency', info: 'Monthly fee × 12.' },
    { id: 'saveYear1', label: 'Year-one saving', format: 'currency', info: 'Rental cost a year − device price.' },
    { id: 'saveHorizon', label: 'Saving over the horizon', format: 'currency', info: 'Rental cost a year × years − device price.' },
  ],
  compute: (v) => {
    const f = num(v.fee), p = num(v.price), y = num(v.years);
    if ([f, p, y].some((x) => x === null)) return { breakEven: null };
    if (f! < 0 || p! < 0 || y! < 0) return { breakEven: null, error: 'Enter a fee, price and years of 0 or more.' };
    if (f! === 0) return { breakEven: null, error: 'Never pays back: with no rental fee there is nothing to save by buying your own.' };
    const breakEven = p! / f!;
    const rentalYear = f! * 12;
    const saveYear1 = rentalYear - p!;
    const saveHorizon = rentalYear * y! - p!;
    return {
      breakEven,
      rentalYear,
      saveYear1,
      saveHorizon,
      tone: saveHorizon >= 0 ? 'good' : 'warn',
      badge: saveHorizon >= 0 ? `Saves $${fmt(+saveHorizon.toFixed(2))} over ${fmt(y!)} years` : `Not paid back within ${fmt(y!)} years`,
      chart: {
        type: 'bar',
        title: `Total cost over ${fmt(y!)} years`,
        categories: ['Rent from ISP', 'Buy your own'],
        series: [{ name: 'Dollars', values: [+(rentalYear * y!).toFixed(2), +p!.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Rental a year = $${fmt(f!)} × 12 = $${fmt(+rentalYear.toFixed(2))}`,
        `Break-even = $${fmt(p!)} ÷ $${fmt(f!)} = ${fmt(+breakEven.toFixed(1))} months`,
        `Year-one saving = $${fmt(+rentalYear.toFixed(2))} − $${fmt(p!)} = $${fmt(+saveYear1.toFixed(2))}`,
        `Saving over ${fmt(y!)} years = $${fmt(+rentalYear.toFixed(2))} × ${fmt(y!)} − $${fmt(p!)} = $${fmt(+saveHorizon.toFixed(2))}`,
      ],
      note: 'Check your provider\'s list of compatible devices before you buy, and that the device supports your plan\'s speed. Replacement and support costs are not included.',
    };
  },
  content: {
    formula: [
      'Rental cost a year = monthly fee × 12',
      'Break-even months = device price ÷ monthly fee',
      'Year-one saving = rental cost a year − device price',
      'Saving over the horizon = rental cost a year × years − device price',
    ],
    body: [
      'Many internet providers charge a monthly fee to rent a modem or router. Buying your own is a one-off cost, so it pays for itself once the fees you avoid add up to the device price.',
      'Check your provider\'s list of compatible devices first, because not every modem works on every network. Enter your own fee and price here.',
      'Everything runs in your browser and nothing is stored. See also the subscription cost and bill negotiation savings calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much is a $15 monthly fee over a year?', a: '$15 × 12 is $180 a year.' },
      { q: 'How long until an $80 modem pays for itself?', a: '$80 ÷ $15 is about 5.3 months.' },
      { q: 'How much do I save in the first year?', a: '$180 in fees avoided, less the $80 device, is $100.' },
      { q: 'How much over three years?', a: '$180 × 3 is $540, less $80, so $460.' },
    ],
    sources: [],
  },
  related: ['subscription-cost', 'bill-negotiation-savings', 'unit-price', 'robot-vacuum-payback'],
  examples: [
    // year 15*12 = 180; 80/15 = 5.3333; 180-80 = 100; 180*3-80 = 460
    { values: { fee: 15, price: 80, years: 3 }, expect: { rentalYear: 180, breakEven: 5.333333333333333, saveYear1: 100, saveHorizon: 460 }, tolerance: 1e-6 },
    // year 10*12 = 120; 150/10 = 15; 120-150 = -30; 120*2-150 = 90
    { values: { fee: 10, price: 150, years: 2 }, expect: { rentalYear: 120, breakEven: 15, saveYear1: -30, saveHorizon: 90 }, tolerance: 1e-6 },
  ],
});
