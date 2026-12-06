import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { growthCharts } from '../../lib/helpers/finance';
import { money, toYears, YEAR_S, MONTH_S } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'simple-interest',
  title: 'Simple Interest Calculator',
  category: 'finance',
  description: 'Calculate simple interest and the total amount owed or earned from principal, rate and time.',
  keywords: ['simple interest', 'I = Prt', 'interest formula', 'flat interest'],
  inputs: [
    { id: 'principal', label: 'Principal', type: 'number', prefix: '$', default: 10000, min: 0, info: 'The original amount borrowed or deposited. Interest is calculated on this amount only.' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', suffix: '%', default: 5, min: 0, step: 0.1, info: 'The yearly interest rate as a percentage.' },
    { id: 'time', label: 'Time', type: 'number', unit: 'time', units: ['yr', 'mo', 'd'], defaultUnit: 'yr', default: 3, min: 0, info: 'How long the money is borrowed or invested. Days are converted to years using 365.2425 days.' },
  ],
  outputs: [
    { id: 'interest', label: 'Interest', format: 'currency', primary: true, info: 'Interest charged or earned: principal × rate × time.' },
    { id: 'total', label: 'Total (principal + interest)', format: 'currency', info: 'The principal plus the interest — what you repay or receive at the end.' },
    { id: 'perYear', label: 'Interest per year', format: 'currency', info: 'Interest for one full year. With simple interest it is the same every year.' },
    { id: 'perMonth', label: 'Interest per month', format: 'currency', info: 'Interest for one month: principal × rate ÷ 12.' },
    { id: 'perDay', label: 'Interest per day', format: 'currency', precision: 4, info: 'Interest for one day: principal × rate ÷ 365.2425, the day length this page uses.' },
    { id: 'yearsToDouble', label: 'Years to double your money', format: 'number', precision: 2, suffix: 'years', info: 'With simple interest the balance grows by the same amount each year, so doubling takes 100 ÷ rate years. Blank at a 0% rate.' },
    { id: 'compoundTotal', label: 'Total with annual compounding', format: 'currency', info: 'What the same principal would grow to at the same rate with interest compounded once a year: P × (1 + r)^t.' },
    { id: 'compoundExtra', label: 'Extra from compounding', format: 'currency', info: 'How much more compounding adds compared with simple interest over the same time.' },
  ],
  compute: (v) => {
    const P = num(v.principal);
    const rate = num(v.rate);
    const timeS = num(v.time);
    if (P === null || rate === null || timeS === null || P < 0 || rate < 0 || timeS < 0) return { interest: null };
    const t = toYears(timeS);
    const r = rate / 100;
    const interest = P * r * t;
    const xs = Array.from({ length: 11 }, (_, i) => +((t * i) / 10).toFixed(3));
    return {
      interest,
      total: P + interest,
      perYear: P * r,
      perMonth: (P * r) / 12,
      perDay: (P * r) / 365.2425,
      yearsToDouble: rate > 0 ? 100 / rate : null,
      compoundTotal: P * Math.pow(1 + r, t),
      compoundExtra: P * Math.pow(1 + r, t) - (P + interest),
      chart: growthCharts(xs, xs.map(() => P), xs.map((x) => P * (1 + r * x)), 'Principal', 'Interest'),
      steps: [`t = ${+t.toFixed(6)} years`, `I = P × r × t = ${money(P)} × ${r} × ${+t.toFixed(6)} = ${money(interest)}`, `Total = ${money(P)} + ${money(interest)} = ${money(P + interest)}`],
    };
  },
  content: {
    formula: ['I = P × r × t', 'Total A = P(1 + r·t)', 'r = annual rate as a decimal, t = time in years'],
    body: [
      'Simple interest is charged or earned only on the original principal. Unlike compound interest, the interest itself never earns more interest, so the balance grows in a straight line: the same dollar amount every year.',
      'It is used for some short-term loans, many auto loans calculated on a daily simple-interest basis, Treasury bills and certain bonds, and informal loans between people. Most savings accounts and credit cards compound instead.',
      'When time is given in days, the calculator converts it to years using an average year of 365.2425 days. Banks sometimes use a 360-day or 365-day year by convention, which can change the result by a few cents to a few dollars.',
      'Worked example with the default inputs: $10,000 at 5% for 3 years. Interest is 10,000 × 0.05 × 3 = $1,500, so the total is $11,500. That is $500 a year, $41.67 a month and about $1.37 a day. With annual compounding the same loan would reach $11,576.25, which is $76.25 more. Over 10 years the gap grows to $1,288.95 ($15,000 simple against $16,288.95 compounded).',
      'Next step: to see how compounding changes the picture, use the compound interest calculator. To see what a loan really costs per year, try the APR calculator, and to estimate payments on a loan, use the loan calculator.',
    ],
    faq: [
      { q: 'What do the default inputs give?', a: '$10,000 at 5% for 3 years earns $1,500 of interest, for a total of $11,500. That is $500 a year, $41.67 a month and $1.37 a day, and doubling the money would take 20 years.' },
      { q: 'How much interest is that for 18 months?', a: 'Convert months to years first: 18 months is 1.5 years. $10,000 at 5% then earns 10,000 × 0.05 × 1.5 = $750, for a total of $10,750. Annual compounding would give $10,759.30, only $9.30 more, because the gap between simple and compound interest is small over short periods.' },
      { q: 'How is simple interest different from compound interest?', a: 'With simple interest you only earn on the principal. With compound interest you also earn on interest already added. Over one year the two are close; over decades compound interest pulls far ahead. On $10,000 at 5% for 3 years, simple interest totals $11,500 and annual compounding $11,576.25, so compounding adds $76.25. See the compound interest calculator for other schedules.' },
      { q: 'Does a 360-day or 365-day year change the interest?', a: 'Yes, slightly. For 90 days on $10,000 at 5%, a 365-day year gives $123.29 and a 360-day year gives $125.00, a difference of $1.71. This calculator converts days at 365.2425 per year, so it shows $123.21; ask your lender which basis the loan uses.' },
      { q: 'How do I find the rate if I know the interest?', a: 'Rearrange the formula: r = I ÷ (P × t). For example, $600 of interest on $5,000 over 2 years is 600 ÷ 10,000 = 6% a year.' },
      { q: 'Why does simple interest double money in a straight line when the Rule of 72 says otherwise?', a: 'With simple interest you earn the same dollars every year, so doubling takes 100 ÷ rate years: 20 years at 5%. The Rule of 72 (72 ÷ rate, about 14.4 years at 5%) is for compounding, where interest earns interest. See the rule of 72 calculator.' },
    ],
  },
  related: ['compound-interest', 'rule-of-72', 'loan', 'cd', 'apr'],
  examples: [
    { values: { principal: 10000, rate: 5, time: 3 * YEAR_S }, expect: { interest: 1500, total: 11500, compoundTotal: 11576.25, compoundExtra: 76.25 } },
    // 10000 x 0.05 / 12 = 41.6667; 500 / 365.2425 = 1.36902; 100 / 5 = 20 years
    { values: { principal: 10000, rate: 5, time: 3 * YEAR_S }, expect: { perMonth: 41.6667, perDay: 1.369, yearsToDouble: 20 }, tolerance: 0.001 },
    // 10000 x 0.05 x 90 / 365.2425 = 123.2058
    { values: { principal: 10000, rate: 5, time: 90 * 86400 }, expect: { interest: 123.2058153 } },
    { values: { principal: 2000, rate: 6, time: 6 * MONTH_S }, expect: { interest: 60 } },
    // 10000 x 0.05 x 1.5 = 750; compound 10000 x 1.05^1.5 = 10759.30
    { values: { principal: 10000, rate: 5, time: 18 * MONTH_S }, expect: { interest: 750, total: 10750, compoundTotal: 10759.2983 }, tolerance: 0.001 },
    // 10 years: simple 5,000; compound 10000 x 1.05^10 = 16,288.95, extra 1,288.95
    { values: { principal: 10000, rate: 5, time: 10 * YEAR_S }, expect: { interest: 5000, compoundTotal: 16288.9463, compoundExtra: 1288.9463 }, tolerance: 0.001 },
  ],
});
