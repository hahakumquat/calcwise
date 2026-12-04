import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'insurance-bundle-savings',
  title: 'Insurance Bundle Savings Calculator',
  category: 'finance',
  description: 'Work out what bundling auto and home insurance saves a year at the discount you were quoted, and the bundle price where separate policies win.',
  keywords: ['insurance bundle calculator', 'is bundling home and auto insurance worth it', 'multi-policy discount', 'bundle savings'],
  updated: '2026-12-04',
  inputs: [
    { id: 'auto', label: 'Auto premium per year', type: 'number', prefix: '$', default: 1450, min: 0, step: 50, info: 'Your best separate auto quote.' },
    { id: 'home', label: 'Home premium per year', type: 'number', prefix: '$', default: 1200, min: 0, step: 50, info: 'Your best separate home quote.' },
    { id: 'disc', label: 'Bundle discount', type: 'number', default: 15, min: 0, max: 100, step: 1, suffix: '%', info: 'The discount the insurer quoted. It is not a fixed rule.' },
  ],
  outputs: [
    { id: 'saving', label: 'Saving per year', format: 'currency', primary: true, info: 'Separate total minus bundled total.' },
    { id: 'perMonth', label: 'Saving per month', format: 'currency', info: 'Yearly saving ÷ 12.' },
    { id: 'bundled', label: 'Bundled total', format: 'currency', info: 'Separate total × (1 − discount).' },
    { id: 'separate', label: 'Separate total', format: 'currency', info: 'Auto + home premiums.' },
  ],
  compute: (v) => {
    const a = num(v.auto), h = num(v.home), d = num(v.disc);
    if ([a, h, d].some((x) => x === null)) return { saving: null };
    if ((a as number) < 0 || (h as number) < 0 || (d as number) < 0 || (d as number) > 100) return { saving: null, error: 'Premiums cannot be negative and the discount must be 0–100%.' };
    const separate = (a as number) + (h as number);
    const bundled = separate * (1 - (d as number) / 100);
    const saving = separate - bundled;
    return {
      saving,
      perMonth: saving / 12,
      bundled,
      separate,
      tone: saving > 0 ? 'good' : 'ok',
      badge: `${fmt(d as number, 0)}% off`,
      note: `Bundled costs $${fmt(bundled)} against $${fmt(separate)} separate. If the bundled quote you get is above $${fmt(separate)}, separate policies are cheaper. Compare real quotes: the discount is not a rule.`,
      chart: {
        type: 'bar' as const,
        title: 'Yearly cost',
        categories: ['Separate', 'Bundled'],
        series: [{ name: 'Per year', values: [separate, bundled] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Separate = $${fmt(a as number)} + $${fmt(h as number)} = $${fmt(separate)}`,
        `Bundled = $${fmt(separate)} × (1 − ${fmt(d as number, 0)}%) = $${fmt(bundled)}`,
        `Saving = $${fmt(separate)} − $${fmt(bundled)} = $${fmt(saving)} a year`,
      ],
    };
  },
  content: {
    formula: [
      'Separate total = auto + home',
      'Bundled total = separate total × (1 − discount)',
      'Saving = separate total − bundled total',
    ],
    body: [
      'Insurers often discount a customer who buys both auto and home cover from them. This calculator applies the discount you were quoted to your two premiums.',
      'The discount is not guaranteed, and the bundled price can still be higher than the cheapest separate quotes. The break-even is simple: if the bundled quote is above the separate total, do not bundle.',
      'Always compare real quotes before renewing. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a 15% bundle discount save on $1,450 auto and $1,200 home?', a: 'Separate is $2,650. Bundled is $2,252.50, so you save $397.50 a year, or $33.13 a month.' },
      { q: 'Is bundling always cheaper?', a: 'No. The cheapest separate quotes can beat a bundled price, so compare real quotes.' },
      { q: 'Where do I find the discount?', a: 'Ask the insurer for a bundled quote and divide the difference by your separate total, or type the percentage they state.' },
      { q: 'Does this cover umbrella or other policies?', a: 'Not directly, but you can add any extra premium into the home field to approximate it.' },
    ],
  },
  related: ['deductible-breakeven', 'premium-refund', 'pet-insurance-break-even', 'bill-negotiation-savings'],
  examples: [
    // separate 2650; bundled 2650*0.85=2252.5; saving 397.5; /12 = 33.125
    { values: { auto: 1450, home: 1200, disc: 15 }, expect: { separate: 2650, bundled: 2252.5, saving: 397.5, perMonth: 33.125 }, tolerance: 1e-6 },
  ],
});
