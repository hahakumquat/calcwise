import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'raise-calculator',
  title: 'Raise Calculator',
  category: 'finance',
  description: 'See what a pay raise is really worth: new salary, extra per month, week and hour, the raise after inflation, and a rough after-tax figure.',
  keywords: ['raise calculator', 'pay raise calculator', 'salary increase calculator', 'how much is a 5% raise', 'real raise after inflation', 'raise per month'],
  updated: '2026-11-16',
  inputs: [
    { id: 'salary', label: 'Current yearly salary', type: 'number', prefix: '$', default: 60000, min: 0, step: 500, info: 'Your pay per year before tax, today.' },
    { id: 'raise', label: 'Raise', type: 'number', suffix: '%', default: 5, min: -100, max: 500, step: 0.1, info: 'The percentage increase on your current salary.' },
    { id: 'hours', label: 'Hours per week', type: 'number', default: 40, min: 1, max: 100, step: 1, info: 'Used for the hourly figures, assuming 52 weeks a year.' },
    { id: 'inflation', label: 'Yearly inflation', type: 'number', suffix: '%', default: 3, min: -10, max: 100, step: 0.1, info: 'Optional. Set to 0 to ignore it. Used to work out what the raise is worth in buying power.' },
    { id: 'tax', label: 'Your tax rate on extra pay', type: 'number', suffix: '%', default: 25, min: 0, max: 80, step: 0.5, info: 'An estimate: your marginal income tax rate plus payroll taxes. Your own rate may differ. Set 0 to see the pre-tax figure.' },
  ],
  outputs: [
    { id: 'newSalary', label: 'New yearly salary', format: 'currency', primary: true, info: 'Current salary plus the raise.' },
    { id: 'raiseYear', label: 'Extra per year (before tax)', format: 'currency', info: 'Salary × raise %.' },
    { id: 'raiseMonth', label: 'Extra per month', format: 'currency', info: 'The yearly raise ÷ 12.' },
    { id: 'raiseWeek', label: 'Extra per week', format: 'currency', info: 'The yearly raise ÷ 52.' },
    { id: 'oldHourly', label: 'Hourly pay now', format: 'currency', info: 'Salary ÷ (hours per week × 52).' },
    { id: 'newHourly', label: 'Hourly pay after the raise', format: 'currency', info: 'New salary ÷ (hours per week × 52).' },
    { id: 'real', label: 'Raise after inflation', format: 'percent', info: '(1 + raise) ÷ (1 + inflation) − 1. Negative means you can buy less than before.' },
    { id: 'salaryYear5', label: 'Salary after 5 yearly raises', format: 'currency', info: 'Salary × (1 + raise)^5, if you get the same raise every year for five years. Hidden when the raise is 0 or below.' },
    { id: 'extra5', label: 'Extra earned over 5 years (before tax)', format: 'currency', info: 'Sum for years 1 to 5 of salary × ((1 + raise)^year − 1): the extra pay compared with no raise at all. Hidden when the raise is 0 or below.' },
    { id: 'afterTax', label: 'Extra per year after tax (estimate)', format: 'currency', info: 'Raise × (1 − your tax rate on extra pay).' },
  ],
  compute: (v) => {
    const salary = num(v.salary);
    const raise = num(v.raise);
    const hours = num(v.hours);
    const infl = num(v.inflation);
    const tax = num(v.tax);
    if (salary === null || raise === null || hours === null || infl === null || tax === null || salary < 0 || hours <= 0 || raise <= -100 || infl <= -100) return { newSalary: null };
    const r = raise / 100;
    const raiseYear = salary * r;
    const newSalary = salary + raiseYear;
    const real = (1 + r) / (1 + infl / 100) - 1;
    const afterTax = raiseYear * (1 - tax / 100);
    let extra5 = 0;
    for (let k = 1; k <= 5; k++) extra5 += salary * ((1 + r) ** k - 1);
    const hourYear = hours * 52;
    const verdict =
      real > 0
        ? `After ${infl}% inflation this raise is worth about ${fmt(real * 100, 2)}% more buying power.`
        : real < 0
          ? `After ${infl}% inflation this raise buys about ${fmt(Math.abs(real) * 100, 2)}% less than before.`
          : 'After inflation this raise leaves your buying power unchanged.';
    return {
      newSalary,
      raiseYear,
      raiseMonth: raiseYear / 12,
      raiseWeek: raiseYear / 52,
      oldHourly: salary / hourYear,
      newHourly: newSalary / hourYear,
      real,
      afterTax,
      salaryYear5: r > 0 ? salary * (1 + r) ** 5 : null,
      extra5: r > 0 ? extra5 : null,
      note: `$${fmt(salary)} plus ${raise}% is $${fmt(newSalary)}, which is $${fmt(raiseYear / 12, 2)} more each month before tax. ${verdict} Tax is a rough estimate.`,
      chart: {
        type: 'bar',
        title: 'Yearly pay',
        categories: ['Now', 'After raise', 'After raise, in today’s money'],
        series: [{ name: 'Yearly salary', values: [salary, newSalary, newSalary / (1 + infl / 100)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Raise = $${fmt(salary, 2)} × ${raise}% = $${fmt(raiseYear, 2)}`,
        `Hourly = salary ÷ (${hours} × 52) = $${fmt(salary / hourYear, 2)} → $${fmt(newSalary / hourYear, 2)}`,
        `Real raise = ${fmt(1 + r, 4)} ÷ ${fmt(1 + infl / 100, 4)} − 1 = ${fmt(real * 100, 2)}%`,
      ],
    };
  },
  content: {
    formula: ['Salary after 5 yearly raises = salary × (1 + raise)^5', 'Extra over 5 years = sum for k = 1 to 5 of salary × ((1 + raise)^k − 1)', 'New salary = salary × (1 + raise %)', 'Hourly = salary ÷ (hours per week × 52)', 'Real raise = (1 + raise) ÷ (1 + inflation) − 1', 'After-tax raise = raise × (1 − tax rate)'],
    body: [
      'A raise sounds simple, but the useful question is what it changes in your life. This calculator turns a percentage into dollars per year, month, week and hour, then shows the same raise after inflation, which is what it does to your buying power.',
      'The after-tax figure uses a single rate that you choose. Your extra pay is taxed at your marginal rate, plus payroll taxes such as Social Security and Medicare, so a rate near 25–30% is a common starting guess for many US workers. It is an estimate, so use your own numbers for a decision.',
      'If you are negotiating, a useful habit is to compare the raise to inflation first: a 3% raise in a year of 3% inflation is a pay freeze in real terms. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much is a 5% raise on $60,000?', a: '$60,000 × 5% = $3,000 more a year, so a new salary of $63,000. That is $250 a month and about $57.69 a week before tax.' },
      { q: 'What is that raise worth after inflation?', a: 'With 3.3% inflation, 1.05 ÷ 1.033 − 1 is about 1.65%. The raise is real, but smaller than the headline 5%.' },
      { q: 'How much of a raise do I keep after tax?', a: 'It depends on your tax rate. At a combined 29.65% (22% federal plus 7.65% payroll tax), $3,000 becomes $2,110.50. State tax would reduce it further.' },
      { q: 'What is a 5% raise worth over five years?', a: 'Only if the same raise repeats every year. $60,000 at 5% a year reaches $76,576.89 in year 5, and you earn $48,114.77 more over the five years than with no raise, before tax. One raise that is never repeated stays a one-year gain.' },
      { q: 'Is a 2% raise on $60,000 worth it when inflation is 3%?', a: 'It is $1,200 more a year ($100 a month, $900 after a 25% tax rate), but in real terms it is a pay cut: 1.02 ÷ 1.03 − 1 = −0.97%. Your salary rises to $61,200 and buys about 1% less than $60,000 did a year ago. That gap is a useful number when you ask for more.' },
      { q: 'What is a 4% raise on $85,000?', a: '$85,000 × 4% = $3,400 a year, a new salary of $88,400, or $283.33 more a month. Hourly pay goes from $40.87 to $42.50. At 3% inflation the real raise is 0.97%, and $2,550 stays after a 25% tax rate. Repeated for five years it reaches $103,415.50. Next steps: check the new paycheck in the take-home pay calculator, or weigh a raise against a one-off payment in the bonus vs raise calculator.' },
    ],
    sections: [
      {
        heading: 'Worked example: a 5% raise on $60,000 with 3% inflation',
        paragraphs: [
          '$60,000 × 5% = $3,000 a year, so the new salary is $63,000. That is $250 a month and $57.69 a week. On a 40-hour week (2,080 hours) hourly pay moves from $28.85 to $30.29.',
          'With 3% inflation the real raise is 1.05 ÷ 1.03 − 1 = 1.94%, so only a little of the 5% is extra buying power. At a 25% tax rate you keep $2,250 of the $3,000, or $187.50 a month. If the same 5% repeats for five years the salary reaches $76,576.89.',
        ],
      },
    ],
    sources: [{ label: 'US Bureau of Labor Statistics: CPI inflation calculator', url: 'https://www.bls.gov/data/inflation_calculator.htm' }],
  },
  related: ['take-home-pay', 'net-to-gross', 'inflation', 'salary-to-hourly', 'income-tax', 'bonus-vs-raise', 'salary-growth-projection', 'ytd-income-projection'],
  examples: [
    // 60,000 × 5% = 3,000; 63,000; 250/mo; 57.6923/wk; 60,000/2080 = 28.8462; 63,000/2080 = 30.2885.
    // real = 1.05/1.033 − 1 = 0.016457; after tax 3,000 × 0.7035 = 2,110.5.
    { values: { salary: 60000, raise: 5, hours: 40, inflation: 3.3, tax: 29.65 }, expect: { newSalary: 63000, raiseYear: 3000, raiseMonth: 250, raiseWeek: 3000 / 52, oldHourly: 60000 / 2080, newHourly: 63000 / 2080, real: 1.05 / 1.033 - 1, afterTax: 2110.5 }, tolerance: 1e-6 },
    // 60,000 × (1.05^5 − 1) etc: year 5 = 76,576.89; extra = 3,000 + 6,150 + 9,457.50 + 12,930.38 + 16,576.89 = 48,114.77.
    { values: { salary: 60000, raise: 5, hours: 40, inflation: 3, tax: 25 }, expect: { salaryYear5: 76576.89, extra5: 48114.77 }, tolerance: 0.01 },
    // 60,000 × 2% = 1,200; 61,200; 100/mo; real = 1.02/1.03 − 1 = −0.009709; after tax 900; year 5 = 60,000 × 1.02^5 = 66,244.85.
    { values: { salary: 60000, raise: 2, hours: 40, inflation: 3, tax: 25 }, expect: { newSalary: 61200, raiseYear: 1200, raiseMonth: 100, real: 1.02 / 1.03 - 1, afterTax: 900, salaryYear5: 66244.85 }, tolerance: 0.01 },
    // 85,000 × 4% = 3,400; 88,400; 283.33/mo; 85,000/2080 = 40.8654; 88,400/2080 = 42.50; year 5 = 103,415.50; extra 53,802.91. Checked with Python.
    { values: { salary: 85000, raise: 4, hours: 40, inflation: 3, tax: 25 }, expect: { newSalary: 88400, raiseYear: 3400, raiseMonth: 283.33, oldHourly: 40.8654, newHourly: 42.5, afterTax: 2550, salaryYear5: 103415.5, extra5: 53802.91 }, tolerance: 0.01 },
    // 50,000 at 3%: 50,000 × 1.03^5 = 57,963.70; extra 23,420.49.
    { values: { salary: 50000, raise: 3, hours: 40, inflation: 3, tax: 25 }, expect: { salaryYear5: 57963.7, extra5: 23420.49 }, tolerance: 0.01 },
  ],
});
