import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'roth-conversion-ladder',
  title: 'Roth Conversion Ladder Calculator',
  category: 'fire',
  description: 'Plan a Roth conversion ladder: see each rung conversion year, the year it can be withdrawn, tax per rung and the cash bridge you need while rungs season.',
  keywords: ['roth conversion ladder calculator', 'roth ladder timeline', 'five year rule roth conversion', 'early retirement roth ladder', 'roth ladder bridge cash'],
  updated: '2026-12-01',
  inputs: [
    { id: 'start', label: 'First conversion year', type: 'number', default: 2027, min: 2000, max: 2100, step: 1, info: 'The calendar year of your first conversion from a traditional account to a Roth.' },
    { id: 'conv', label: 'Conversion per year', type: 'number', default: 40000, min: 0, step: 1000, prefix: '$', info: 'How much you convert in each year of the ladder.' },
    { id: 'rungs', label: 'Number of rungs', type: 'number', default: 5, min: 1, max: 40, step: 1, info: 'How many years you convert. One rung per year.' },
    { id: 'spend', label: 'Annual spending', type: 'number', default: 40000, min: 0, step: 1000, prefix: '$', info: 'What you plan to spend each year in early retirement.' },
    { id: 'wait', label: 'Seasoning wait (editable)', type: 'number', default: 5, min: 1, max: 10, step: 1, suffix: 'years', info: 'Years before a converted amount can be withdrawn without the early-withdrawal penalty. The default of 5 is the commonly quoted rule, counted from January 1 of the conversion year. Check the current rule at IRS.gov (Publication 590-B).' },
    { id: 'offset', label: 'Deductions and credits offsetting conversion income', type: 'number', default: 15000, min: 0, step: 500, prefix: '$', info: 'Standard deduction or other amounts that shelter the conversion from tax. The default is an example; check the current IRS figure for your filing status.' },
    { id: 'rate', label: 'Tax rate on the taxable part', type: 'number', default: 10, min: 0, max: 60, step: 0.5, suffix: '%', info: 'Your own estimate of the rate on the converted amount above the offset.' },
  ],
  outputs: [
    { id: 'firstOpen', label: 'First rung withdrawable from', format: 'text', primary: true, info: 'First conversion year plus the seasoning wait.' },
    { id: 'lastOpen', label: 'Last rung withdrawable from', format: 'text', info: 'Last conversion year plus the seasoning wait.' },
    { id: 'taxPerRung', label: 'Tax per rung', format: 'currency', info: 'Taxable part of one conversion × your tax rate.' },
    { id: 'totalConverted', label: 'Total converted', format: 'currency', info: 'Rungs × conversion per year.' },
    { id: 'totalTax', label: 'Total tax on the ladder', format: 'currency', info: 'Rungs × tax per rung.' },
    { id: 'bridge', label: 'Cash bridge needed', format: 'currency', info: 'Wait years × annual spending: what you live on before the first rung is withdrawable, unless it comes from other sources.' },
  ],
  compute: (v) => {
    const y = num(v.start), c = num(v.conv), n = num(v.rungs), sp = num(v.spend), w = num(v.wait), off = num(v.offset), r = num(v.rate);
    if (y === null || c === null || n === null || sp === null || w === null || off === null || r === null || c < 0 || n < 1 || n > 40 || sp < 0 || w < 1 || off < 0 || r < 0) return { firstOpen: null };
    const rungs = Math.floor(n), wait = Math.floor(w), start = Math.floor(y);
    const taxable = Math.max(0, c - off);
    const taxPerRung = (taxable * r) / 100;
    const totalConverted = rungs * c;
    const totalTax = rungs * taxPerRung;
    const bridge = wait * sp;
    const lastConv = start + rungs - 1;
    const cats: string[] = [], vals: number[] = [];
    for (let k = 0; k < rungs; k++) { cats.push(`${start + k} → ${start + k + wait}`); vals.push(c); }
    return {
      firstOpen: String(start + wait),
      lastOpen: String(lastConv + wait),
      taxPerRung, totalConverted, totalTax, bridge,
      tone: 'ok',
      badge: `Rungs open ${start + wait} to ${lastConv + wait}`,
      note: 'Not tax advice. The wait is counted per conversion, and earnings, age 59½ and state tax rules differ. Brackets and ACA subsidy effects are not modelled. Check the current rules at IRS.gov.',
      chart: {
        type: 'bar',
        title: 'Each rung: conversion year → first withdrawable year',
        categories: cats,
        series: [{ name: 'Converted', values: vals }],
        format: { format: 'currency' },
      },
      steps: [
        `Rung k converts in year ${start} + k − 1; it opens ${wait} years later (${start + wait} for rung 1, ${lastConv + wait} for rung ${rungs})`,
        `Taxable = max(0, $${fmt(c)} − $${fmt(off)}) = $${fmt(taxable)}; tax per rung = $${fmt(taxable)} × ${fmt(r, 1)}% = $${fmt(taxPerRung)}`,
        `Total converted = ${rungs} × $${fmt(c)} = $${fmt(totalConverted)}; total tax = ${rungs} × $${fmt(taxPerRung)} = $${fmt(totalTax)}`,
        `Bridge cash = ${wait} × $${fmt(sp)} = $${fmt(bridge)}`,
      ],
    };
  },
  content: {
    formula: ['Rung k converts in year (first year + k − 1)', 'Rung k is withdrawable from (conversion year + wait)', 'Tax per rung = max(0, conversion − offsets) × rate', 'Bridge cash = wait years × annual spending'],
    body: [
      'A Roth conversion ladder moves money from a traditional account to a Roth a slice each year. Each conversion has its own waiting period before the converted amount can be taken out without the early-withdrawal penalty. The commonly quoted wait is five years counted from January 1 of the conversion year. It is an editable input here, so check the current rule at IRS.gov (Publication 590-B) before you rely on it.',
      'Example: converting $40,000 a year from 2027 for 5 rungs. The first rung opens in 2032 and the fifth, converted in 2031, opens in 2036. With $15,000 of deductions the taxable part is $25,000, so at 10% each rung costs $2,500. Five rungs convert $200,000 and cost $12,500 in tax. Spending $40,000 a year for the 5 years before the first rung opens needs $200,000 of cash from other sources.',
      'The tax rate and offset are your own estimates. State tax, tax brackets and health insurance subsidy effects are not modelled. For one conversion in detail see the Roth conversion calculator, and for funding the gap see the early retirement bridge calculator.',
    ],
    faq: [
      { q: 'When can I withdraw the first rung?', a: 'With a 2027 first conversion and a 5 year wait, from 2032. The fifth rung, converted in 2031, opens in 2036.' },
      { q: 'How much tax does the default ladder cost?', a: 'Each $40,000 conversion less $15,000 of offsets leaves $25,000 taxable. At 10% that is $2,500 a rung, or $12,500 over 5 rungs.' },
      { q: 'How much cash do I need while the rungs season?', a: '5 years at $40,000 of spending is $200,000 with the defaults, from taxable savings or other sources.' },
      { q: 'Is the five year wait certain?', a: 'It is the commonly quoted rule, but check the current rules at IRS.gov. This page lets you change the wait, and it is not tax advice.' },
    ],
    sources: [{ label: 'IRS Publication 590-B, Distributions from IRAs (check the current edition)', url: 'https://www.irs.gov/publications/p590b' }],
  },
  related: ['roth-conversion', 'early-retirement-bridge', 'fi-progress-percent'],
  examples: [
    // taxable 40000-15000 = 25000; tax 2500; 5 rungs convert 200000, tax 12500; bridge 5x40000 = 200000; opens 2032 .. 2036
    { values: { start: 2027, conv: 40000, rungs: 5, spend: 40000, wait: 5, offset: 15000, rate: 10 }, expect: { firstOpen: '2032', lastOpen: '2036', taxPerRung: 2500, totalConverted: 200000, totalTax: 12500, bridge: 200000 }, tolerance: 1e-9 },
  ],
});
