import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'renters-insurance-coverage-needed',
  title: 'Renters Insurance Coverage Needed Calculator',
  category: 'finance',
  description: 'Estimate how much renters insurance you need by adding up your belongings and the extra living costs if you had to move out after a loss.',
  keywords: ['how much renters insurance do I need', 'renters insurance coverage calculator', 'renters insurance personal property coverage', 'renters insurance cost per 1000', 'renters insurance estimate'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'electronics', label: 'Electronics', type: 'number', prefix: '$', default: 8000, min: 0, step: 100, info: 'Replacement cost of phones, laptops, TV, consoles and similar items.' },
    { id: 'furniture', label: 'Furniture', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'Replacement cost of beds, sofas, tables and other furniture.' },
    { id: 'clothing', label: 'Clothing and shoes', type: 'number', prefix: '$', default: 4000, min: 0, step: 100, info: 'What it would cost to buy your wardrobe again.' },
    { id: 'kitchen', label: 'Kitchen and other', type: 'number', prefix: '$', default: 2500, min: 0, step: 100, info: 'Cookware, bedding, books, decor and everything else.' },
    { id: 'months', label: 'Months of extra living cost', type: 'number', default: 3, min: 0, max: 36, step: 1, info: 'How long you might need a temporary place to stay after a covered loss.' },
    { id: 'rent', label: 'Monthly rent', type: 'number', prefix: '$', default: 1800, min: 0, step: 50, info: 'Used as a stand-in for monthly living cost while you are displaced. Use your own figure.' },
    { id: 'premium', label: 'Annual premium (quote)', type: 'number', prefix: '$', default: 180, min: 0, step: 10, info: 'The yearly price in a quote you have. Leave at the default to see an example.' },
  ],
  outputs: [
    { id: 'coverage', label: 'Suggested total coverage', format: 'currency', precision: 0, primary: true, info: 'Belongings plus extra living cost.' },
    { id: 'belongings', label: 'Belongings (personal property)', format: 'currency', precision: 0, info: 'Sum of the four belongings estimates.' },
    { id: 'living', label: 'Extra living cost (loss of use)', format: 'currency', precision: 0, info: 'Months × monthly rent.' },
    { id: 'per1000', label: 'Premium per $1,000 of belongings', format: 'currency', precision: 2, info: 'Annual premium ÷ (belongings ÷ 1,000).' },
    { id: 'monthly', label: 'Premium per month', format: 'currency', precision: 2, info: 'Annual premium ÷ 12.' },
  ],
  compute: (v) => {
    const raw = [v.electronics, v.furniture, v.clothing, v.kitchen, v.months, v.rent, v.premium].map(num);
    if (raw.some((x) => x === null)) return { coverage: null };
    const [e, f, c, k, m, r, p] = raw as number[];
    if ([e, f, c, k, m, r, p].some((x) => x < 0)) return { coverage: null };
    const belongings = e + f + c + k;
    if (belongings <= 0) return { coverage: null };
    const living = m * r;
    const coverage = belongings + living;
    const per1000 = p / (belongings / 1000);
    const monthly = p / 12;
    return {
      coverage,
      belongings,
      living,
      per1000,
      monthly,
      tone: 'ok' as const,
      badge: `${money(coverage, 0)} of cover`,
      note: `Your belongings come to ${money(belongings, 0)} and ${fmt(m, 0)} months of extra living cost adds ${money(living, 0)}, so look for about ${money(coverage, 0)} in total. The premium works out at ${money(monthly)} a month, or ${money(per1000)} per $1,000 of belongings. These are your own estimates, so check them against the policy limits and any sub-limits for jewelry or electronics.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the cover goes',
        categories: ['Electronics', 'Furniture', 'Clothing', 'Kitchen and other', 'Living cost'],
        series: [{ name: 'Amount', values: [e, f, c, k, living] }],
        format: { format: 'currency' as const },
        highlight: 4,
      },
      steps: [
        `Belongings = ${money(e, 0)} + ${money(f, 0)} + ${money(c, 0)} + ${money(k, 0)} = ${money(belongings, 0)}`,
        `Living cost = ${fmt(m, 0)} × ${money(r, 0)} = ${money(living, 0)}; coverage = ${money(belongings, 0)} + ${money(living, 0)} = ${money(coverage, 0)}`,
        `Premium = ${money(p)} ÷ (${money(belongings, 0)} ÷ 1,000) = ${money(per1000)} per $1,000; ${money(p)} ÷ 12 = ${money(monthly)} a month`,
      ],
    };
  },
  content: {
    formula: [
      'Belongings = electronics + furniture + clothing + kitchen and other',
      'Living cost = months × monthly rent',
      'Suggested coverage = belongings + living cost',
      'Premium per $1,000 = annual premium ÷ (belongings ÷ 1,000)',
      'Monthly premium = annual premium ÷ 12',
    ],
    body: [
      'Renters insurance has two parts that matter for sizing: personal property, which pays for your things, and loss of use, which pays for a temporary place to stay. This calculator adds your own estimates of both so you can compare it with the limits in a quote.',
      'Example: electronics of $8,000, furniture of $3,000, clothing of $4,000 and $2,500 of kitchen and other items give $17,500 of belongings. Three months of extra living cost at $1,800 rent adds $5,400, so the total is $22,900. A $180 annual premium is $15 a month, or $10.29 per $1,000 of belongings.',
      'Every figure is your own estimate, since the right number depends on what you own and where you live. Policies pay either replacement cost or actual cash value, which is lower, and many cap items such as jewelry. Liability cover is separate and not sized here. This is not insurance advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much renters insurance do I need?', a: 'Enough to replace your belongings plus the extra living cost if you had to move out. In the example that is $17,500 + $5,400 = $22,900.' },
      { q: 'What is the difference between replacement cost and actual cash value?', a: 'Replacement cost pays what it costs to buy a new item today. Actual cash value subtracts depreciation, so it pays less. Replacement cost is the safer choice if your estimates are replacement prices.' },
      { q: 'How is the premium per $1,000 worked out?', a: 'It is the annual premium divided by your belongings in thousands. In the example, $180 ÷ 17.5 = $10.29 per $1,000.' },
      { q: 'Where do the numbers come from?', a: 'They are your own estimates. Walk through each room, or use photos and receipts, then adjust the four belongings inputs.' },
      { q: 'Does this include liability cover?', a: 'No. Liability protects you if someone is hurt or you damage the property of others, and is set separately in the policy. Check the limit in your quote.' },
    ],
    sources: [],
  },
  related: ['rent-affordability', 'moving-cost', 'emergency-fund', 'pet-insurance-break-even'],
  examples: [
    // belongings 8000+3000+4000+2500 = 17500; living 3*1800 = 5400; coverage 22900; per1000 180/17.5 = 10.2857; monthly 15
    { values: { electronics: 8000, furniture: 3000, clothing: 4000, kitchen: 2500, months: 3, rent: 1800, premium: 180 }, expect: { coverage: 22900, belongings: 17500, living: 5400, per1000: 10.2857, monthly: 15 }, tolerance: 0.001 },
  ],
});
