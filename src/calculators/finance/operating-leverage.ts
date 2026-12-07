import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'operating-leverage',
  title: 'Operating Leverage Calculator',
  category: 'finance',
  description: 'Calculate the degree of operating leverage (DOL) from sales, variable costs and fixed costs, and see how a change in sales moves operating income.',
  keywords: ['operating leverage calculator', 'degree of operating leverage', 'DOL formula', 'contribution margin ratio', 'fixed costs vs variable costs profit sensitivity', 'operating income change from sales change'],
  updated: '2026-12-07',
  inputs: [
    { id: 'sales', label: 'Sales (revenue)', type: 'number', prefix: '$', default: 500000, min: 0, step: 1000, info: 'Total sales for the period.' },
    { id: 'variable', label: 'Variable costs', type: 'number', prefix: '$', default: 300000, min: 0, step: 1000, info: 'Costs that rise and fall with sales, such as materials and sales commissions.' },
    { id: 'fixed', label: 'Fixed costs', type: 'number', prefix: '$', default: 120000, min: 0, step: 1000, info: 'Costs that stay the same regardless of sales, such as rent and salaries.' },
    { id: 'change', label: 'Sales change (optional)', type: 'number', suffix: '%', default: 10, step: 1, optional: true, info: 'A possible rise or fall in sales, in percent. Use a negative number for a drop. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'dol', label: 'Degree of operating leverage', format: 'number', precision: 2, suffix: 'x', primary: true, info: 'Contribution margin ÷ operating income. Each 1% change in sales moves operating income by about this many percent.' },
    { id: 'cm', label: 'Contribution margin', format: 'currency', precision: 0, info: 'Sales minus variable costs.' },
    { id: 'oi', label: 'Operating income', format: 'currency', precision: 0, info: 'Contribution margin minus fixed costs.' },
    { id: 'incomeChange', label: 'Operating income change', format: 'percent', precision: 1, info: 'DOL × sales change. Shown only when you enter a sales change.' },
  ],
  compute: (v) => {
    const sales = num(v.sales);
    const variable = num(v.variable);
    const fixed = num(v.fixed);
    const change = num(v.change);
    if (sales === null || variable === null || fixed === null) return { dol: null };
    const cm = sales - variable;
    const oi = cm - fixed;
    if (oi <= 0) return { dol: null, cm, oi, error: 'Operating income is 0 or negative, so the degree of operating leverage is not meaningful. Lower costs or raise sales.' };
    const dol = cm / oi;
    const ic = change === null ? null : (dol * change) / 100;
    const tone = dol < 2 ? 'good' : dol < 4 ? 'ok' : 'warn';
    return {
      dol,
      cm,
      oi,
      incomeChange: ic,
      tone,
      badge: dol < 2 ? 'Low leverage' : dol < 4 ? 'Moderate leverage' : 'High leverage',
      note: 'A higher DOL means profit is more sensitive to sales: gains are magnified, and so are losses. It is a snapshot at the current sales level and changes as sales move.',
      chart: {
        type: 'donut' as const,
        title: 'Where each sales dollar goes',
        slices: [
          { label: 'Variable costs', value: variable },
          { label: 'Fixed costs', value: fixed },
          { label: 'Operating income', value: oi },
        ],
        format: { format: 'currency' as const },
        centerLabel: 'Sales',
        centerValue: `$${fmt(sales, 0)}`,
      },
      steps: [
        `Contribution margin = $${fmt(sales, 0)} − $${fmt(variable, 0)} = $${fmt(cm, 0)}`,
        `Operating income = $${fmt(cm, 0)} − $${fmt(fixed, 0)} = $${fmt(oi, 0)}`,
        `DOL = $${fmt(cm, 0)} ÷ $${fmt(oi, 0)} = ${fmt(dol, 2)}`,
        ...(ic === null ? [] : [`Operating income change = ${fmt(dol, 2)} × ${fmt(change as number, 1)}% = ${fmt(ic * 100, 1)}%`]),
      ],
    };
  },
  content: {
    formula: ['Contribution margin = sales − variable costs', 'Operating income = contribution margin − fixed costs', 'DOL = contribution margin ÷ operating income', '% change in operating income = DOL × % change in sales'],
    body: [
      'Operating leverage describes how much a business\'s profit swings when sales change. A company with high fixed costs and low variable costs has high operating leverage: once the fixed costs are covered, extra sales drop through to profit quickly, but a sales decline cuts profit just as sharply.',
      'The degree of operating leverage (DOL) puts a number on this. A DOL of 2.5 means a 1% change in sales leads to roughly a 2.5% change in operating income, in the same direction.',
      'DOL is highest when a business is close to break-even and falls as profit grows. It only applies while costs behave as assumed: fixed costs stay fixed and variable costs rise in proportion to sales. If operating income is zero or negative the ratio breaks down, so the calculator reports an error rather than a misleading figure.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['With sales of $500,000, variable costs of $300,000 and fixed costs of $120,000, contribution margin is $200,000 and operating income is $80,000. DOL = 200,000 ÷ 80,000 = 2.5. If sales rise 10%, operating income should rise about 2.5 × 10% = 25%, from $80,000 to $100,000.'] },
    ],
    faq: [
      { q: 'How do you calculate the degree of operating leverage?', a: 'Divide contribution margin (sales minus variable costs) by operating income. For $500,000 of sales, $300,000 variable and $120,000 fixed costs, that is 200,000 ÷ 80,000 = 2.5.' },
      { q: 'What does a DOL of 2.5 mean?', a: 'A 10% rise in sales is expected to lift operating income by about 25%, and a 10% fall would cut it by about 25%.' },
      { q: 'Is a high operating leverage good or bad?', a: 'Neither. It magnifies results in both directions. It helps when sales grow and hurts when they shrink, so businesses with high fixed costs carry more risk.' },
      { q: 'Why is there an error when operating income is zero or negative?', a: 'DOL divides by operating income. At zero the ratio is undefined, and at a loss it is no longer a meaningful measure of sensitivity.' },
    ],
    sources: [
      { label: 'Operating leverage (Investopedia)', url: 'https://www.investopedia.com/terms/o/operatingleverage.asp' },
      { label: 'Degree of operating leverage (Corporate Finance Institute)', url: 'https://corporatefinanceinstitute.com/resources/accounting/degree-of-operating-leverage/' },
    ],
  },
  related: ['break-even', 'profit-margin', 'ebitda-calculator', 'markup'],
  examples: [
    // CM = 500000 - 300000 = 200000; OI = 200000 - 120000 = 80000; DOL = 2.5; +10% -> 0.25
    { values: { sales: 500000, variable: 300000, fixed: 120000, change: 10 }, expect: { dol: 2.5, cm: 200000, oi: 80000, incomeChange: 0.25 }, tolerance: 1e-9 },
    // CM 150000; OI 150000 - 50000 = 100000; DOL 1.5; -20% -> -0.3
    { values: { sales: 400000, variable: 250000, fixed: 50000, change: -20 }, expect: { dol: 1.5, oi: 100000, incomeChange: -0.3 }, tolerance: 1e-9 },
  ],
});
