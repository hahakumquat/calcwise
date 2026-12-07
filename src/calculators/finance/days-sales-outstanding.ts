import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'days-sales-outstanding',
  title: 'Days Sales Outstanding (DSO) Calculator',
  category: 'finance',
  description: 'Calculate days sales outstanding from accounts receivable and credit sales: how many days it takes, on average, to collect payment.',
  keywords: ['days sales outstanding calculator', 'dso calculator', 'dso formula', 'average collection period', 'accounts receivable days'],
  updated: '2026-12-07',
  inputs: [
    { id: 'ar', label: 'Accounts receivable', type: 'number', default: 50000, min: 0, step: 100, prefix: '$', info: 'Money customers owe you at the end of the period.' },
    { id: 'sales', label: 'Credit sales in the period', type: 'number', default: 365000, min: 0, step: 100, prefix: '$', info: 'Sales made on credit during the period. Cash sales are left out.' },
    { id: 'days', label: 'Days in the period', type: 'number', default: 365, min: 1, step: 1, info: '365 for a year, 90 for a quarter, 30 for a month.' },
  ],
  outputs: [
    { id: 'dso', label: 'Days sales outstanding', format: 'number', precision: 1, primary: true, info: 'Receivable ÷ credit sales × days.' },
    { id: 'turnover', label: 'Receivables turnover', format: 'number', precision: 2, info: 'Credit sales ÷ accounts receivable: how many times the balance is collected per period.' },
  ],
  compute: (v) => {
    const ar = num(v.ar), sales = num(v.sales), days = num(v.days);
    if (ar === null || sales === null || days === null) return { dso: null };
    if (ar < 0) return { dso: null, error: 'Accounts receivable cannot be negative.' };
    if (sales <= 0) return { dso: null, error: 'Credit sales must be above $0.' };
    if (days < 1) return { dso: null, error: 'Days in the period must be at least 1.' };
    const dso = (ar / sales) * days;
    return {
      dso,
      turnover: ar > 0 ? sales / ar : null,
      tone: dso <= 45 ? 'good' : 'ok',
      badge: dso <= 45 ? 'Collecting within about 45 days' : 'Collecting slower than 45 days',
      note: `With $${fmt(ar)} receivable on $${fmt(sales)} of credit sales over ${fmt(days)} days, customers take about ${fmt(+dso.toFixed(1))} days to pay. What counts as healthy depends on your payment terms and industry.`,
      chart: {
        type: 'bar',
        title: 'Days to collect',
        categories: ['Your DSO', 'Net 30 terms', 'Net 60 terms'],
        series: [{ name: 'Days', values: [+dso.toFixed(2), 30, 60] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `DSO = $${fmt(ar)} ÷ $${fmt(sales)} × ${fmt(days)} = ${fmt(+dso.toFixed(4))} days`,
      ],
    };
  },
  content: {
    formula: ['DSO = accounts receivable ÷ credit sales × days in period'],
    body: [
      'Days sales outstanding measures how long it takes, on average, to collect payment after a credit sale. A lower number means cash arrives sooner.',
      'Enter the receivables balance, the credit sales for the period and the number of days. Compare the result with your payment terms: a DSO well above net-30 terms suggests customers are paying late. The 45-day marker in the badge is a rough yardstick, not a rule, and varies widely by industry.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Receivables of $50,000 on $365,000 of annual credit sales: 50,000 ÷ 365,000 × 365 = 50 days. Receivables of $30,000 on $180,000 of sales over a 90-day quarter: 30,000 ÷ 180,000 × 90 = 15 days.'],
      },
    ],
    faq: [
      { q: 'What is DSO for $50,000 receivable and $365,000 yearly credit sales?', a: '50 days: 50,000 ÷ 365,000 × 365 = 50.' },
      { q: 'Should I use total sales or credit sales?', a: 'Credit sales are more accurate, since cash sales never sit in receivables. Total sales is a common shortcut but understates DSO if many sales are cash.' },
      { q: 'What is a good DSO?', a: 'It depends on your terms and industry. A DSO close to your stated payment terms is good; far above them points to slow collection.' },
      { q: 'How does it relate to receivables turnover?', a: 'DSO equals days in the period divided by receivables turnover. A turnover of 7.3 over 365 days is a DSO of 50.' },
      { q: 'Which period should I use?', a: 'Use the same period for sales and the day count, such as a year with 365 days or a quarter with 90.' },
    ],
    sources: [
      { label: 'Days sales outstanding (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Days_sales_outstanding' },
      { label: 'Investopedia: Days sales outstanding', url: 'https://www.investopedia.com/terms/d/dso.asp' },
    ],
  },
  related: ['receivables-turnover-calculator', 'cash-conversion-cycle', 'working-capital-calculator', 'payables-turnover-calculator'],
  examples: [
    // 50000/365000*365 = 50; turnover 7.3
    { values: { ar: 50000, sales: 365000, days: 365 }, expect: { dso: 50, turnover: 7.3 }, tolerance: 1e-9 },
    // 30000/180000*90 = 15; turnover 6
    { values: { ar: 30000, sales: 180000, days: 90 }, expect: { dso: 15, turnover: 6 }, tolerance: 1e-9 },
  ],
});
