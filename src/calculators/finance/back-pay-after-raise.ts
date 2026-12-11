import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'back-pay-after-raise',
  title: 'Back Pay After a Raise Calculator',
  seoTitle: 'Back Pay After a Raise Calculator',
  metaDescription: 'Raise took effect before it hit your paycheck? Work out the retro pay you are owed for the missed pay periods, before and after an estimated tax withholding.',
  updated: '2026-11-30',
  category: 'finance',
  description: 'Work out the back pay (retro pay) you are owed when a raise takes effect on a past date but payroll caught up late, before tax and after an estimated withholding.',
  keywords: ['back pay after raise', 'retroactive pay calculator', 'retro pay calculator', 'raise back pay', 'how much back pay am i owed'],
  inputs: [
    { id: 'oldSalary', label: 'Old annual salary', type: 'number', prefix: '$', default: 72000, min: 0, step: 1000, info: 'Your gross yearly pay before the raise.' },
    { id: 'newSalary', label: 'New annual salary', type: 'number', prefix: '$', default: 78000, min: 0, step: 1000, info: 'Your gross yearly pay after the raise, from your raise letter.' },
    { id: 'periods', label: 'Pay periods per year', type: 'number', default: 26, min: 1, step: 1, info: 'For example 52 weekly, 26 every two weeks, 24 twice a month, 12 monthly.' },
    { id: 'missed', label: 'Pay periods paid at the old rate', type: 'number', default: 6, min: 0, step: 1, info: 'How many paychecks since the raise took effect were still paid at the old salary.' },
    { id: 'tax', label: 'Tax withheld on the lump sum', type: 'number', suffix: '%', default: 22, min: 0, max: 100, step: 1, info: 'Your own estimate. Bonus-style withholding on a lump sum is often higher than on a regular paycheck.' },
  ],
  outputs: [
    { id: 'gross', label: 'Back pay before tax', format: 'currency', primary: true, info: 'Raise per pay period × pay periods paid at the old rate.' },
    { id: 'net', label: 'Back pay after estimated tax', format: 'currency', info: 'Back pay × (1 - tax withheld %). Your actual check can differ.' },
    { id: 'perPeriodRaise', label: 'Raise per pay period', format: 'currency', info: '(New salary - old salary) ÷ pay periods per year.' },
    { id: 'newPerPeriod', label: 'New gross pay per period', format: 'currency', info: 'New salary ÷ pay periods per year.' },
  ],
  compute: (v) => {
    const oldS = num(v.oldSalary), newS = num(v.newSalary), p = num(v.periods), m = num(v.missed), t = num(v.tax) ?? 22;
    if ([oldS, newS, p, m].some((x) => x === null)) return { gross: null };
    if ((p as number) < 1) return { gross: null, error: 'Pay periods per year must be at least 1.' };
    if ((m as number) < 0) return { gross: null, error: 'Pay periods missed cannot be negative.' };
    if ((newS as number) < (oldS as number)) return { gross: null, error: 'The new salary should be at least the old salary.' };
    if (t < 0 || t > 100) return { gross: null, error: 'Tax withheld must be between 0 and 100%.' };
    const perPeriodRaise = ((newS as number) - (oldS as number)) / (p as number);
    const gross = perPeriodRaise * (m as number);
    const net = gross * (1 - t / 100);
    const newPerPeriod = (newS as number) / (p as number);
    return {
      gross, net, perPeriodRaise, newPerPeriod,
      tone: gross > 0 ? 'good' : 'ok',
      badge: gross > 0 ? `${money(net, 0)} after tax` : 'No back pay',
      note: 'An estimate before your employer runs payroll. Whether back pay is required is a legal question that depends on your state and agreement, so ask HR.',
      chart: {
        type: 'donut' as const,
        title: 'Where the back pay goes',
        slices: [
          { label: 'Take-home', value: net },
          { label: 'Estimated tax', value: gross - net },
        ],
        format: CURRENCY,
        centerLabel: 'before tax',
        centerValue: money(gross, 0),
      },
      steps: [
        `Raise per period = (${money(newS as number, 0)} - ${money(oldS as number, 0)}) ÷ ${fmt(p as number)} = ${money(perPeriodRaise, 2)}`,
        `Back pay = ${money(perPeriodRaise, 2)} × ${fmt(m as number)} periods = ${money(gross, 2)}`,
        `After ${fmt(t, 1)}% tax = ${money(gross, 2)} × ${fmt(1 - t / 100, 4)} = ${money(net, 2)}`,
        `New gross pay per period = ${money(newS as number, 0)} ÷ ${fmt(p as number)} = ${money(newPerPeriod, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Raise per period = (new salary - old salary) ÷ pay periods per year',
      'Back pay = raise per period × periods paid at the old rate',
      'After tax = back pay × (1 - tax withheld %)',
    ],
    body: [
      'Raises and promotions often take effect on a past date, while payroll only updates later. Every paycheck issued in between was at the old salary, so the difference is owed as back pay, also called retro pay.',
      'The calculation is simple: the raise spread over a year is divided by your pay periods, and that amount is multiplied by the paychecks you missed. It is shown before tax, and again after the withholding rate you enter.',
      'Lump sums are often withheld at a higher flat rate than regular pay, so the check can look smaller than expected. Some of that is returned when you file your tax return. Whether an employer must pay retroactive pay at all is a legal question that depends on your state and your agreement, so ask your HR team.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A raise from $72,000 to $78,000 is $6,000 a year, or $230.77 per biweekly check across 26 periods. Six checks at the old rate means $230.77 × 6 = $1,384.62 owed before tax. At 22% withholding, about $1,080.00 reaches you. Your new gross pay is $3,000.00 each period.',
        ],
      },
      { heading: 'Related planning', paragraphs: ['The raise calculator shows the new pay in other periods, and the bonus tax calculator explains lump-sum withholding.'] },
    ],
    faq: [
      { q: 'How is back pay after a raise calculated?', a: 'Divide the yearly raise by your pay periods per year and multiply by the number of checks paid at the old rate. For $6,000 a year over 26 periods and 6 missed checks, that is $230.77 × 6 = $1,384.62 before tax.' },
      { q: 'Is retro pay taxed more?', a: 'It is taxed as normal income, but it is often withheld at a higher flat rate, so the check can look smaller. With 22% withholding, $1,384.62 becomes about $1,080.00. Some of it can come back when you file.' },
      { q: 'Does my employer have to pay it?', a: 'That is a legal question that depends on your state, your contract and your employer. Ask your HR team, and keep your raise letter.' },
      { q: 'Does how often I am paid change the total?', a: 'No, only the time that passed matters. On a $6,000 raise, 6 biweekly checks (12 weeks) at $230.77 and 12 weekly checks at $115.38 both come to $1,384.62 before tax.' },
    ],
    sources: [],
  },
  related: ['raise-calculator', 'prorated-salary', 'bonus-tax', 'paychecks-per-year', 'take-home-pay', 'bonus-vs-raise'],
  examples: [
    // raise 6000 / 26 = 230.7692; gross x6 = 1384.6154; net x0.78 = 1080.00; new per period 78000/26 = 3000
    { values: { oldSalary: 72000, newSalary: 78000, periods: 26, missed: 6, tax: 22 }, expect: { perPeriodRaise: 230.7692, gross: 1384.62, net: 1080, newPerPeriod: 3000 }, tolerance: 0.01 },
  ],
});
