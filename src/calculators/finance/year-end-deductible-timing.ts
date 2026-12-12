import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const cost = (C: number, d: number, c: number, m: number) => Math.min(m, Math.min(C, d) + c * Math.max(0, C - d));

export default defineCalculator({
  slug: 'year-end-deductible-timing',
  title: 'Deductible Reset: Dec vs Jan Cost',
  metaDescription: 'Compare what a planned procedure costs you if you have it in December, with this year\'s deductible partly met, or in January after your deductible resets.',
  updated: '2026-12-12',
  category: 'finance',
  description: 'See what you pay for a planned procedure in December versus January, using your remaining deductible, coinsurance and out-of-pocket maximum.',
  keywords: ['deductible reset calculator', 'december vs january medical cost', 'year end deductible timing', 'schedule procedure before deductible resets', 'out of pocket max remaining'],
  inputs: [
    { id: 'cost', label: 'Allowed cost of the procedure', type: 'number', prefix: '$', default: 4000, min: 0, step: 100, info: 'The amount your insurer allows (the negotiated price), not the billed charge. Ask your insurer for an estimate.' },
    { id: 'dedLeft', label: 'Deductible remaining this year', type: 'number', prefix: '$', default: 500, min: 0, step: 50, info: 'What you still owe before coinsurance starts this year. Check your insurer portal. Enter 0 if it is met.' },
    { id: 'coins', label: 'Coinsurance you pay', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'Your share of the allowed cost after the deductible.' },
    { id: 'oopLeft', label: 'Out-of-pocket max remaining this year', type: 'number', prefix: '$', default: 4200, min: 0, step: 100, info: 'The most you can still pay this year. Check your insurer portal.' },
    { id: 'dedNext', label: 'Next year deductible', type: 'number', prefix: '$', default: 2000, min: 0, step: 100, info: 'Your deductible after the plan resets. Plans can change at renewal, so check the new plan documents.' },
    { id: 'oopNext', label: 'Next year out-of-pocket max', type: 'number', prefix: '$', default: 6000, min: 0, step: 100, info: 'Your out-of-pocket maximum after the reset. Check the new plan documents.' },
  ],
  outputs: [
    { id: 'saving', label: 'December saves you', format: 'currency', precision: 2, primary: true, info: 'January cost minus December cost. Negative means January is cheaper.' },
    { id: 'dec', label: 'Your cost in December', format: 'currency', precision: 2, info: 'Min of the out-of-pocket max remaining and (deductible portion + coinsurance × the rest).' },
    { id: 'jan', label: 'Your cost in January', format: 'currency', precision: 2, info: 'The same formula using next year\'s deductible and out-of-pocket max.' },
  ],
  compute: (v) => {
    const C = num(v.cost), d = num(v.dedLeft), c = num(v.coins), m = num(v.oopLeft), d2 = num(v.dedNext), m2 = num(v.oopNext);
    if (C === null || d === null || c === null || m === null || d2 === null || m2 === null) return { saving: null };
    if (C < 0 || d < 0 || m < 0 || d2 < 0 || m2 < 0) return { saving: null, error: 'Amounts cannot be negative.' };
    if (c < 0 || c > 100) return { saving: null, error: 'Enter coinsurance between 0% and 100%.' };

    const r = c / 100;
    const dec = cost(C, d, r, m);
    const jan = cost(C, d2, r, m2);
    const saving = jan - dec;

    return {
      saving,
      dec,
      jan,
      tone: saving > 0 ? 'good' : saving < 0 ? 'warn' : 'ok',
      badge: saving > 0 ? `December is ${money(saving, 0)} cheaper` : saving < 0 ? `January is ${money(-saving, 0)} cheaper` : 'Same cost either month',
      chart: {
        type: 'bar',
        title: 'Your cost by month',
        categories: ['December', 'January'],
        series: [{ name: 'You pay', values: [dec, jan] }],
        format: CURRENCY,
        highlight: saving >= 0 ? 0 : 1,
      },
      steps: [
        `December = min(${money(m, 0)}, min(${money(C, 0)}, ${money(d, 0)}) + ${c}% × max(0, ${money(C, 0)} − ${money(d, 0)})) = ${money(dec, 2)}`,
        `January = min(${money(m2, 0)}, min(${money(C, 0)}, ${money(d2, 0)}) + ${c}% × max(0, ${money(C, 0)} − ${money(d2, 0)})) = ${money(jan, 2)}`,
        `December saves ${money(jan, 2)} − ${money(dec, 2)} = ${money(saving, 2)}`,
      ],
      note: 'General information, not medical, insurance or financial advice. Only time care this way when it is elective and medically reasonable to wait; ask your doctor and insurer. Copays, out-of-network costs and plan changes at renewal are not modelled.',
    };
  },
  content: {
    formula: [
      'Cost = min(out-of-pocket max, min(cost, deductible) + coinsurance × max(0, cost − deductible))',
      'December uses this year\'s remaining deductible and out-of-pocket max; January uses next year\'s',
      'December saves = January cost − December cost',
    ],
    body: [
      'Health plan deductibles and out-of-pocket maximums usually reset on January 1. If you have already paid part of your deductible this year, a planned procedure in December may cost you less than the same procedure in January, when you start from zero again.',
      'Example: a $4,000 allowed cost with $500 of deductible left and 20% coinsurance costs you $500 + 20% × $3,500 = $1,200 in December. In January with a $2,000 deductible it costs $2,000 + 20% × $2,000 = $2,400. December saves $1,200.',
      'Check your remaining deductible and out-of-pocket maximum in your insurer portal, and your new plan documents for next year\'s figures. Everything runs in your browser and nothing is saved.',
    ],
    sections: [
      {
        heading: 'Before you move a date',
        paragraphs: [
          'Only consider timing for elective care where waiting or moving up is medically reasonable, and ask your doctor and insurer first. Copays, out-of-network rules, separate prescription or facility deductibles, and plan changes at renewal are not modelled here. If your plan changes next year, enter the new deductible and maximum. This is not advice.',
        ],
      },
    ],
    faq: [
      { q: 'Is it cheaper to have a procedure in December?', a: 'It can be, if you have already paid part of your deductible. In the default example, December costs $1,200.00 and January costs $2,400.00, so December saves $1,200.00.' },
      { q: 'What if I already met my deductible?', a: 'Enter 0 for the deductible remaining. For a $300 procedure at 20% coinsurance, December costs $60.00 and January (with a $2,000 deductible) costs $300.00.' },
      { q: 'What if I have paid nothing this year?', a: 'Then your remaining deductible and maximum equal next year\'s and the two months cost the same. With a $2,000 deductible, $6,000 maximum and 20% coinsurance on $4,000, both are $2,400.00 and the saving is $0.00.' },
      { q: 'What does the out-of-pocket max do?', a: 'It caps what you pay in the year. If the formula gives more than the maximum remaining, the cost is the maximum instead.' },
      { q: 'Does this cover copays or plan changes?', a: 'No. Copays, out-of-network costs and changes at renewal are not modelled, so enter next year\'s figures from your new plan and ask your insurer for an estimate.' },
    ],
    sources: [
      { label: 'HealthCare.gov: Out-of-pocket maximum/limit', url: 'https://www.healthcare.gov/glossary/out-of-pocket-maximum-limit/' },
      { label: 'HealthCare.gov: Deductible', url: 'https://www.healthcare.gov/glossary/deductible/' },
    ],
  },
  related: ['deductible-breakeven', 'health-plan-comparison', 'medical-expense-floor', 'fsa-spend-down'],
  examples: [
    // Dec = min(4200, 500 + 0.2*3500) = 1200; Jan = min(6000, 2000 + 0.2*2000) = 2400; saving 1200
    { values: { cost: 4000, dedLeft: 500, coins: 20, oopLeft: 4200, dedNext: 2000, oopNext: 6000 }, expect: { dec: 1200, jan: 2400, saving: 1200 }, tolerance: 1e-6 },
    // deductible met: Dec = 0.2*300 = 60; Jan = min(300, 2000) = 300; saving 240
    { values: { cost: 300, dedLeft: 0, coins: 20, oopLeft: 4200, dedNext: 2000, oopNext: 6000 }, expect: { dec: 60, jan: 300, saving: 240 }, tolerance: 1e-6 },
    // nothing met: Dec = Jan = 2000 + 0.2*2000 = 2400; saving 0
    { values: { cost: 4000, dedLeft: 2000, coins: 20, oopLeft: 6000, dedNext: 2000, oopNext: 6000 }, expect: { dec: 2400, jan: 2400, saving: 0 }, tolerance: 1e-6 },
  ],
});
