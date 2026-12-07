import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'bidet-payback',
  title: 'Bidet Payback Calculator',
  category: 'everyday',
  description: 'How many weeks until a bidet pays for itself? Enter your toilet paper use, roll price and paper you would skip to see payback time and five-year savings.',
  keywords: ['bidet payback', 'is a bidet worth it', 'bidet vs toilet paper cost', 'bidet savings', 'how much toilet paper does a bidet save'],
  updated: '2026-12-01',
  inputs: [
    { id: 'rolls', label: 'Rolls used a week', type: 'number', default: 4, min: 0, step: 0.5, info: 'How many rolls your household gets through each week.' },
    { id: 'price', label: 'Price per roll', type: 'number', prefix: '$', default: 0.85, min: 0, step: 0.05, info: 'What one roll costs you.' },
    { id: 'pct', label: 'Paper you would stop using', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 5, info: 'Your own estimate. Many people still use some paper to dry off.' },
    { id: 'bidet', label: 'Bidet price', type: 'number', prefix: '$', default: 50, min: 0, step: 5, info: 'What the bidet costs, including installation if you pay for it.' },
  ],
  outputs: [
    { id: 'payWeeks', label: 'Weeks to pay back', format: 'number', precision: 1, suffix: 'weeks', primary: true, info: 'Bidet price ÷ saving per week.' },
    { id: 'paperYear', label: 'Paper cost a year', format: 'currency', info: 'Rolls a week × 52 × price per roll.' },
    { id: 'savingYear', label: 'Saving a year', format: 'currency', info: 'Paper cost a year × percent you stop using.' },
    { id: 'net5', label: 'Five-year net saving', format: 'currency', info: 'Saving a year × 5 − bidet price.' },
  ],
  compute: (v) => {
    const r = num(v.rolls), p = num(v.price), pct = num(v.pct), b = num(v.bidet);
    if ([r, p, pct, b].some((x) => x === null)) return { payWeeks: null };
    if (r! < 0 || p! < 0 || pct! < 0 || pct! > 100 || b! < 0) return { payWeeks: null, error: 'Enter rolls, prices of 0 or more, and a percent between 0 and 100.' };
    const paperYear = r! * 52 * p!;
    const savingYear = paperYear * pct! / 100;
    const savingWeek = savingYear / 52;
    if (savingWeek <= 0) return { payWeeks: null, error: 'Never pays back: with these numbers you would save no toilet paper.' };
    const payWeeks = b! / savingWeek;
    const net5 = savingYear * 5 - b!;
    return {
      payWeeks,
      paperYear,
      savingYear,
      net5,
      tone: net5 >= 0 ? 'good' : 'warn',
      badge: net5 >= 0 ? `Saves $${fmt(+net5.toFixed(2))} over 5 years` : `Not paid back within 5 years`,
      chart: {
        type: 'bar',
        title: 'Five-year cost',
        categories: ['Paper only', 'Bidet + less paper'],
        series: [{ name: 'Dollars', values: [+(paperYear * 5).toFixed(2), +((paperYear - savingYear) * 5 + b!).toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Paper a year = ${fmt(r!)} × 52 × $${fmt(p!)} = $${fmt(+paperYear.toFixed(2))}`,
        `Saving a year = $${fmt(+paperYear.toFixed(2))} × ${fmt(pct!)}% = $${fmt(+savingYear.toFixed(2))}`,
        `Saving a week = $${fmt(+savingYear.toFixed(2))} ÷ 52 = $${fmt(+savingWeek.toFixed(2))}`,
        `Weeks to pay back = $${fmt(b!)} ÷ $${fmt(+savingWeek.toFixed(2))} = ${fmt(+payWeeks.toFixed(1))}`,
        `Five-year net = $${fmt(+savingYear.toFixed(2))} × 5 − $${fmt(b!)} = $${fmt(+net5.toFixed(2))}`,
      ],
      note: 'Water and hot-water use are ignored, and they are usually small. The percent of paper you would stop using is your own estimate.',
    };
  },
  content: {
    formula: [
      'Paper a year = rolls a week × 52 × price per roll',
      'Saving a year = paper a year × percent you stop using ÷ 100',
      'Weeks to pay back = bidet price ÷ (saving a year ÷ 52)',
      'Five-year net saving = saving a year × 5 − bidet price',
    ],
    body: [
      'A bidet cuts down on toilet paper, so its payback depends on how much paper your household uses and how much of it you would really stop using. Enter your own numbers to see how many weeks it takes.',
      'The calculator ignores water and hot-water use, which are usually small. It also ignores installation if you do it yourself.',
      'Everything runs in your browser and nothing is stored. See also the toilet paper value calculator for comparing roll sizes.',
    ],
    sections: [],
    faq: [
      { q: 'How much does a household spend on toilet paper?', a: 'At 4 rolls a week and $0.85 a roll, it is $176.80 a year.' },
      { q: 'How much does a bidet save?', a: 'If you stop using 60% of that paper, you save $106.08 a year, or about $2.04 a week.' },
      { q: 'How long until a $50 bidet pays for itself?', a: 'At $2.04 a week it takes about 24.5 weeks.' },
      { q: 'What is the five-year saving?', a: '$106.08 × 5 is $530.40, less the $50 bidet, so $480.40.' },
    ],
    sources: [],
  },
  related: ['toilet-paper-value', 'unit-price', 'subscription-cost', 'hand-warmers-payback'],
  examples: [
    // paper 4*52*0.85 = 176.8; saving 176.8*0.6 = 106.08; week 2.04; 50/2.04 = 24.5098; net 530.4-50 = 480.4
    { values: { rolls: 4, price: 0.85, pct: 60, bidet: 50 }, expect: { paperYear: 176.8, savingYear: 106.08, payWeeks: 24.509803921568633, net5: 480.4 }, tolerance: 1e-6 },
    // paper 2*52*1 = 104; saving 52; week 1; 40/1 = 40; net 260-40 = 220
    { values: { rolls: 2, price: 1, pct: 50, bidet: 40 }, expect: { paperYear: 104, savingYear: 52, payWeeks: 40, net5: 220 }, tolerance: 1e-6 },
  ],
});
