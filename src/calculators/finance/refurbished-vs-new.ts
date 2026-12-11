import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'refurbished-vs-new',
  title: 'Refurbished vs New Cost Calculator',
  category: 'finance',
  description: 'Compare refurbished and new by cost per year of use, see the upfront saving and how long the refurbished one must last to come out ahead.',
  keywords: ['refurbished vs new', 'is refurbished worth it', 'refurbished vs new cost per year', 'refurbished laptop worth it', 'buy refurbished or new'],
  updated: '2026-12-11',
  inputs: [
    { id: 'newPrice', label: 'New price', type: 'number', prefix: '$', default: 1000, min: 0, step: 10, info: 'What the brand-new item costs.' },
    { id: 'refurbPrice', label: 'Refurbished price', type: 'number', prefix: '$', default: 700, min: 0, step: 10, info: 'What the refurbished version of the same item costs.' },
    { id: 'newYears', label: 'Years the new one will last', type: 'number', suffix: 'years', default: 4, min: 0.5, max: 50, step: 0.5, info: 'Your own estimate of how long you will use it before replacing it.' },
    { id: 'refurbYears', label: 'Years the refurbished one will last', type: 'number', suffix: 'years', default: 3, min: 0.5, max: 50, step: 0.5, info: 'Your own estimate. It is an input, not a claim that refurbished items last less or more.' },
    { id: 'allowance', label: 'Extra warranty or repair allowance', type: 'number', prefix: '$', default: 0, min: 0, step: 10, info: 'Money you set aside for a longer warranty or repairs on the refurbished one. Leave at 0 if it comes with cover.' },
  ],
  outputs: [
    { id: 'yearSaving', label: 'Refurbished saves per year', format: 'currency', primary: true, info: 'Cost per year of the new one minus cost per year of the refurbished one. Negative means new is cheaper per year.' },
    { id: 'newPerYear', label: 'New: cost per year', format: 'currency', info: 'New price ÷ years it will last.' },
    { id: 'refurbPerYear', label: 'Refurbished: cost per year', format: 'currency', info: '(Refurbished price + allowance) ÷ years it will last.' },
    { id: 'upfront', label: 'Upfront saving', format: 'currency', info: 'New price minus refurbished price, before any allowance.' },
    { id: 'upfrontPct', label: 'Upfront saving, share of new price', format: 'percent', precision: 1, info: 'Upfront saving ÷ new price.' },
    { id: 'breakEven', label: 'Break-even life of the refurbished one', format: 'number', precision: 1, suffix: 'years', info: '(Refurbished price + allowance) ÷ new cost per year. If the refurbished one lasts longer than this, it costs less per year.' },
  ],
  compute: (v) => {
    const newPrice = num(v.newPrice);
    const refurbPrice = num(v.refurbPrice);
    const newYears = num(v.newYears);
    const refurbYears = num(v.refurbYears);
    const allowance = num(v.allowance) ?? 0;
    if (newPrice === null || refurbPrice === null || newYears === null || refurbYears === null) return { yearSaving: null };
    if (newPrice <= 0 || refurbPrice < 0 || allowance < 0 || newYears <= 0 || refurbYears <= 0) return { yearSaving: null };
    const newPerYear = newPrice / newYears;
    const refurbTotal = refurbPrice + allowance;
    const refurbPerYear = refurbTotal / refurbYears;
    const yearSaving = newPerYear - refurbPerYear;
    const upfront = newPrice - refurbPrice;
    const upfrontPct = upfront / newPrice;
    const breakEven = refurbTotal / newPerYear;
    const cheaper = Math.abs(yearSaving) < 0.005 ? 'tie' : yearSaving > 0 ? 'refurb' : 'new';
    return {
      yearSaving,
      newPerYear,
      refurbPerYear,
      upfront,
      upfrontPct,
      breakEven,
      tone: cheaper === 'refurb' ? ('good' as const) : cheaper === 'tie' ? ('ok' as const) : ('warn' as const),
      badge: cheaper === 'refurb' ? 'Refurbished is cheaper' : cheaper === 'tie' ? 'About equal' : 'New is cheaper per year',
      note:
        cheaper === 'new'
          ? `New costs $${fmt(newPerYear, 2)} a year against $${fmt(refurbPerYear, 2)} for refurbished, so new is $${fmt(-yearSaving, 2)} a year cheaper if the lifespans are right. The refurbished one would need to last ${fmt(breakEven, 1)} years to break even.`
          : `New costs $${fmt(newPerYear, 2)} a year and refurbished $${fmt(refurbPerYear, 2)}, a difference of $${fmt(Math.abs(yearSaving), 2)} a year. You save $${fmt(upfront, 2)} (${fmt(upfrontPct * 100, 1)}%) upfront, and the refurbished one breaks even if it lasts ${fmt(breakEven, 1)} years. Lifespans are your estimates.`,
      chart: {
        type: 'bar',
        title: 'Cost per year of use',
        categories: ['New', 'Refurbished'],
        series: [{ name: 'Per year', values: [newPerYear, refurbPerYear] }],
        format: { format: 'currency' },
        highlight: refurbPerYear < newPerYear ? 1 : 0,
      },
      steps: [
        `New per year = $${fmt(newPrice, 2)} ÷ ${fmt(newYears, 1)} = $${fmt(newPerYear, 2)}`,
        `Refurbished per year = ($${fmt(refurbPrice, 2)} + $${fmt(allowance, 2)}) ÷ ${fmt(refurbYears, 1)} = $${fmt(refurbPerYear, 2)}`,
        `Upfront saving = $${fmt(newPrice, 2)} − $${fmt(refurbPrice, 2)} = $${fmt(upfront, 2)} (${fmt(upfrontPct * 100, 1)}%)`,
        `Break-even life = $${fmt(refurbTotal, 2)} ÷ $${fmt(newPerYear, 2)} = ${fmt(breakEven, 1)} years`,
      ],
    };
  },
  content: {
    formula: [
      'New per year = new price ÷ years it lasts',
      'Refurbished per year = (refurbished price + warranty or repair allowance) ÷ years it lasts',
      'Upfront saving = new price − refurbished price',
      'Break-even life = (refurbished price + allowance) ÷ new cost per year',
    ],
    body: [
      'A lower price tag is not the same as a lower cost. A refurbished item that wears out sooner can cost more per year than a new one that lasts. This calculator divides each price by the years you expect to use it, so you compare like with like.',
      'The lifespans are your own estimates. They are inputs, and nothing here claims that refurbished items last more or less than new ones. If you are unsure, try a few values and look at the break-even life: the number of years the refurbished one must last to match the new one.',
      'If the refurbished item has a short warranty, use the allowance box to set aside money for repairs. Resale value is not modelled, so subtract what you expect to sell it for from the price yourself. Everything runs in your browser, and this is not financial advice.',
    ],
    faq: [
      { q: 'Where do the lifespans come from?', a: 'From you. They are your estimates, not facts about refurbished or new products. Try a pessimistic and an optimistic value to see how much the answer depends on them.' },
      { q: 'How is the break-even life calculated?', a: 'The refurbished price plus any allowance, divided by the new item’s cost per year. With $700 refurbished and $1,000 new over 4 years ($250 a year), it is $700 ÷ $250 = 2.8 years. Beyond that, refurbished costs less per year.' },
      { q: 'Does the warranty matter?', a: 'It can. If the refurbished item has little cover, enter a repair allowance. It is added to the refurbished price before dividing by its lifespan.' },
      { q: 'Is resale value included?', a: 'No. If you expect to sell either one later, subtract that amount from its price before entering it. This is general information, not financial advice.' },
    ],
  },
  related: ['cost-per-use', 'cost-per-wear', 'black-friday-deal-check', 'keep-vs-replace-car'],
  examples: [
    // new 1,000 ÷ 4 = 250; refurb 700 ÷ 3 = 233.333; saving 16.667; upfront 300 (30%); break-even 700 ÷ 250 = 2.8
    { values: { newPrice: 1000, refurbPrice: 700, newYears: 4, refurbYears: 3, allowance: 0 }, expect: { newPerYear: 250, refurbPerYear: 233.333333333, yearSaving: 16.666666667, upfront: 300, upfrontPct: 0.3, breakEven: 2.8 }, tolerance: 1e-6 },
    // new 500 ÷ 5 = 100; refurb (300 + 50) ÷ 2 = 175; saving −75; upfront 200 (40%); break-even 350 ÷ 100 = 3.5
    { values: { newPrice: 500, refurbPrice: 300, newYears: 5, refurbYears: 2, allowance: 50 }, expect: { newPerYear: 100, refurbPerYear: 175, yearSaving: -75, upfront: 200, upfrontPct: 0.4, breakEven: 3.5 }, tolerance: 1e-9 },
  ],
});
