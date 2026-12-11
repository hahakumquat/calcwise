import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';
import { FIRE_UPDATED, fireNumber, IN, SOURCES } from '../../lib/helpers/fire';

export default defineCalculator({
  slug: 'fire-number-with-pension-income',
  title: 'FIRE Number With Pension or Social Security',
  seoTitle: 'FIRE Number With Pension or Social Security',
  metaDescription: 'See how a pension or Social Security check shrinks the portfolio you need: subtract guaranteed income from spending, then divide by your withdrawal rate.',
  updated: FIRE_UPDATED,
  category: 'fire',
  description: 'Find the portfolio you need when a pension or Social Security covers part of your spending, and how much smaller that makes your FIRE number.',
  keywords: ['FIRE number with social security', 'FIRE number with pension', 'retirement number with pension', 'portfolio needed with social security', 'pension offset FIRE'],
  inputs: [
    IN.spending(60000, 'Annual spending'),
    { id: 'income', label: 'Guaranteed income (pension or Social Security)', type: 'number', prefix: '$', default: 24000, min: 0, step: 1000, info: 'Yearly income you can count on, in today\'s dollars, for the years it will be paying.' },
    IN.swr(4),
  ],
  outputs: [
    { id: 'needed', label: 'Portfolio needed', primary: true, format: 'currency', precision: 0, info: '(Spending − guaranteed income) ÷ withdrawal rate.' },
    { id: 'full', label: 'FIRE number with no income', format: 'currency', precision: 0, info: 'Spending ÷ withdrawal rate, for comparison.' },
    { id: 'saved', label: 'Smaller than the full number', format: 'percent', precision: 1, info: '1 − portfolio needed ÷ full number.' },
    { id: 'gap', label: 'Withdrawn from portfolio each year', format: 'currency', precision: 0, info: 'Spending minus guaranteed income.' },
  ],
  compute: (v) => {
    const spending = num(v.spending);
    const income = num(v.income) ?? 0;
    const swr = num(v.swr);
    if (spending === null || swr === null || swr <= 0 || spending < 0 || income < 0) return { needed: null };
    const gap = Math.max(0, spending - income);
    const needed = fireNumber(gap, swr);
    const full = fireNumber(spending, swr);
    const saved = full > 0 ? 1 - needed / full : 0;
    return {
      needed,
      full,
      saved,
      gap,
      tone: saved > 0 ? 'good' : 'ok',
      badge: `${(saved * 100).toFixed(0)}% smaller`,
      chart: {
        type: 'bar',
        title: 'Portfolio needed',
        categories: ['No guaranteed income', 'With guaranteed income'],
        series: [{ name: 'Portfolio', values: [full, needed] }],
        format: CURRENCY,
        highlight: 1,
      },
      steps: [
        `Gap = ${money(spending, 0)} − ${money(income, 0)} = ${money(gap, 0)} a year`,
        `Portfolio needed = ${money(gap, 0)} ÷ ${swr}% = ${money(needed, 0)}`,
        `Without the income: ${money(spending, 0)} ÷ ${swr}% = ${money(full, 0)}`,
      ],
      note: 'This only covers the years the income is paying. Before a pension or Social Security starts, you need the full number or a bridge.',
    };
  },
  content: {
    formula: ['Portfolio needed = (annual spending − guaranteed income) ÷ withdrawal rate', 'Smaller by = 1 − portfolio needed ÷ (spending ÷ withdrawal rate)'],
    body: [
      'A pension or Social Security check pays part of your bills, so your portfolio only has to cover the rest. Subtract the guaranteed income from spending and divide the gap by your withdrawal rate.',
      'With $60,000 of spending, $24,000 of guaranteed income and a 4% rate, the gap is $36,000 and the portfolio needed is $900,000, against $1,500,000 with no income. That is 40% smaller.',
      'Timing matters. The smaller number only works for the years the income is paying. If you retire at 55 and Social Security starts at 67, you still need to fund the gap years from savings; the early retirement bridge calculator covers that.',
    ],
    faq: [
      { q: 'How much does a $24,000 pension reduce my FIRE number?', a: 'At $60,000 of spending and a 4% rate it cuts the number from $1,500,000 to $900,000, a reduction of $600,000 or 40%.' },
      { q: 'Should I include Social Security?', a: 'Only for the years it will be paying. Early retirees usually need the full number until benefits start.' },
      { q: 'Are the amounts in today\'s dollars?', a: 'Yes. Enter spending and income in today\'s dollars. Check whether your pension rises with inflation; if it does not, its real value will shrink.' },
      { q: 'What if income is larger than spending?', a: 'Then the gap is zero and no portfolio is needed on these numbers.' },
    ],
    sources: [SOURCES.bengen, SOURCES.ssa],
  },
  related: ['fire-number', 'early-retirement-bridge', 'fire-calculator', 'barista-fire'],
  examples: [
    // (60,000 - 24,000) / 0.04 = 900,000; full 60,000 / 0.04 = 1,500,000; saved 1 - 900/1500 = 0.4
    { values: { spending: 60000, income: 24000, swr: 4 }, expect: { needed: 900000, full: 1500000, saved: 0.4, gap: 36000 } },
    // income above spending: gap 0
    { values: { spending: 30000, income: 40000, swr: 4 }, expect: { needed: 0, gap: 0, saved: 1 } },
  ],
});
