import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'phone-plan-total-cost',
  title: 'Phone Plan Total Cost Calculator',
  category: 'finance',
  description: 'Compare two phone plans over the whole contract, including monthly price, activation fees, device price and bill credits, to see which really costs less.',
  keywords: ['phone plan total cost', 'is the free phone deal really free', 'phone contract cost calculator', 'bill credits phone deal', 'compare phone plans'],
  updated: '2026-12-04',
  inputs: [
    { id: 'months', label: 'Contract length', type: 'number', default: 24, min: 1, step: 1, suffix: 'months', info: 'How long you will stay on the plan.' },
    { id: 'aMonthly', label: 'Plan A monthly price', type: 'number', prefix: '$', default: 65, min: 0, step: 1, info: 'Plan A monthly service price.' },
    { id: 'aFee', label: 'Plan A one-time fee', type: 'number', prefix: '$', default: 35, min: 0, step: 1, info: 'Activation or setup fee.' },
    { id: 'aDevice', label: 'Plan A device price', type: 'number', prefix: '$', default: 800, min: 0, step: 10, info: 'Full price of the phone on this plan.' },
    { id: 'aCredit', label: 'Plan A bill credit per month', type: 'number', prefix: '$', default: 20, min: 0, step: 1, info: 'Monthly credit toward the phone. Usually stops if you leave early.' },
    { id: 'bMonthly', label: 'Plan B monthly price', type: 'number', prefix: '$', default: 40, min: 0, step: 1, info: 'Plan B monthly service price.' },
    { id: 'bFee', label: 'Plan B one-time fee', type: 'number', prefix: '$', default: 0, min: 0, step: 1, info: 'Activation or setup fee.' },
    { id: 'bDevice', label: 'Plan B device price', type: 'number', prefix: '$', default: 800, min: 0, step: 10, info: 'Full price of the phone on this plan.' },
    { id: 'bCredit', label: 'Plan B bill credit per month', type: 'number', prefix: '$', default: 0, min: 0, step: 1, info: 'Monthly credit toward the phone.' },
  ],
  outputs: [
    { id: 'gap', label: 'Plan A minus Plan B', format: 'currency', primary: true, info: 'Positive means Plan B is cheaper over the contract.' },
    { id: 'aTotal', label: 'Plan A total cost', format: 'currency', info: 'Months × monthly + one-time fee + device − months × credit.' },
    { id: 'bTotal', label: 'Plan B total cost', format: 'currency', info: 'Months × monthly + one-time fee + device − months × credit.' },
    { id: 'aPer', label: 'Plan A per month', format: 'currency', info: 'Total ÷ months.' },
    { id: 'bPer', label: 'Plan B per month', format: 'currency', info: 'Total ÷ months.' },
  ],
  compute: (v) => {
    const keys = ['months', 'aMonthly', 'aFee', 'aDevice', 'aCredit', 'bMonthly', 'bFee', 'bDevice', 'bCredit'];
    const n = keys.map((k) => num(v[k]));
    if (n.some((x) => x === null)) return { gap: null };
    const [M, am, af, ad, ac, bm, bf, bd, bc] = n as number[];
    if (M <= 0 || [am, af, ad, ac, bm, bf, bd, bc].some((x) => x < 0)) return { gap: null, error: 'Months must be above zero and prices cannot be negative.' };
    const aTotal = M * am + af + ad - M * ac;
    const bTotal = M * bm + bf + bd - M * bc;
    const gap = aTotal - bTotal;
    const cheaper = gap > 0 ? 'Plan B' : 'Plan A';
    return {
      gap,
      aTotal,
      bTotal,
      aPer: aTotal / M,
      bPer: bTotal / M,
      tone: 'ok',
      badge: gap === 0 ? 'Both plans cost the same' : `${cheaper} is $${fmt(Math.abs(gap))} cheaper`,
      note: `Over ${fmt(M, 0)} months Plan A costs $${fmt(aTotal)} and Plan B costs $${fmt(bTotal)}. Bill credits usually stop if you leave early, so a plan with big credits can cost more than it looks.`,
      chart: {
        type: 'bar' as const,
        title: 'Total cost over the contract',
        categories: ['Plan A', 'Plan B'],
        series: [{ name: 'Total', values: [aTotal, bTotal] }],
        format: { format: 'currency' as const },
        highlight: gap > 0 ? 1 : 0,
      },
      steps: [
        `Plan A = ${fmt(M, 0)} × $${fmt(am)} + $${fmt(af)} + $${fmt(ad)} − ${fmt(M, 0)} × $${fmt(ac)} = $${fmt(aTotal)}`,
        `Plan B = ${fmt(M, 0)} × $${fmt(bm)} + $${fmt(bf)} + $${fmt(bd)} − ${fmt(M, 0)} × $${fmt(bc)} = $${fmt(bTotal)}`,
        `Difference = $${fmt(aTotal)} − $${fmt(bTotal)} = $${fmt(gap)}`,
      ],
    };
  },
  content: {
    formula: [
      'Total = months × monthly price + one-time fee + device price − months × bill credit',
      'Per month = total ÷ months',
      'Gap = Plan A total − Plan B total',
    ],
    body: [
      'A phone deal looks different once you add everything up. This calculator totals the service price, fees, the device and any monthly bill credits for each plan over the same number of months.',
      'The prices are your own numbers from the offer, so check them against the fine print. Bill credits usually end if you cancel or switch early, and taxes and surcharges are not included.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is a $65 plan with a $20 monthly credit cheaper than a $40 plan?', a: 'Not in the default example. Plan A totals $1,915.00 over 24 months and Plan B totals $1,760.00, so Plan B is $155.00 cheaper.' },
      { q: 'How is the per-month cost calculated?', a: 'The total over the contract divided by the number of months: $1,915 ÷ 24 is $79.79 for Plan A and $1,760 ÷ 24 is $73.33 for Plan B.' },
      { q: 'What happens to bill credits if I leave early?', a: 'They usually stop, and you may owe the remaining device balance. This calculator assumes you stay the full contract.' },
      { q: 'Does it include taxes?', a: 'No. Add them to the monthly price if you want them counted.' },
    ],
  },
  related: ['phone-upgrade-vs-keep', 'family-plan-split', 'subscription-cost', 'promo-price-true-cost'],
  examples: [
    // A: 24*65=1560+35+800-480=1915; B: 960+0+800-0=1760; gap 155; per 79.7917, 73.3333
    { values: { months: 24, aMonthly: 65, aFee: 35, aDevice: 800, aCredit: 20, bMonthly: 40, bFee: 0, bDevice: 800, bCredit: 0 }, expect: { aTotal: 1915, bTotal: 1760, gap: 155, aPer: 79.79167, bPer: 73.33333 }, tolerance: 1e-3 },
  ],
});
