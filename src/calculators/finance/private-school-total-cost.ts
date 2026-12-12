import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'private-school-total-cost',
  title: 'Private School Total Cost Calculator',
  category: 'finance',
  description: 'Add up private school tuition over every year with tuition growth and fees, then see the extra over public school, the monthly cost and its present value.',
  keywords: ['private school cost k-12 total', 'is private school worth the money', 'private school tuition calculator', 'private vs public school cost', 'total cost of private school'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 't0', label: 'First-year tuition', type: 'number', prefix: '$', default: 16000, min: 0, step: 500, info: 'Tuition for the first year you pay.' },
    { id: 'g', label: 'Tuition growth per year', type: 'number', suffix: '%', default: 4, min: 0, max: 20, step: 0.5, info: 'How much you assume tuition rises each year.' },
    { id: 'fees', label: 'Fees and uniforms per year', type: 'number', prefix: '$', default: 1500, min: 0, step: 100, info: 'Books, uniforms, activities and other yearly costs. Held flat.' },
    { id: 'n', label: 'Years of private school', type: 'number', default: 13, min: 1, max: 20, step: 1, info: 'Kindergarten through grade 12 is 13 years.' },
    { id: 'pub', label: 'Public-school cost per year', type: 'number', prefix: '$', default: 500, min: 0, step: 50, info: 'What you would still pay a year at a public school, such as supplies and fees.' },
    { id: 'd', label: 'Discount rate', type: 'number', suffix: '%', default: 5, min: 0, max: 20, step: 0.5, info: 'What the money could earn if you did not spend it. An assumption you choose.' },
  ],
  outputs: [
    { id: 'total', label: 'Total private school cost', format: 'currency', precision: 2, primary: true, info: 'Tuition over all years plus fees times years.' },
    { id: 'extra', label: 'Extra over public school', format: 'currency', precision: 2, info: 'Total minus public-school cost times years.' },
    { id: 'perMonth', label: 'Extra per month', format: 'currency', precision: 2, info: 'Extra divided by years times 12.' },
    { id: 'pv', label: 'Present value of the extra', format: 'currency', precision: 2, info: 'Each year\'s extra discounted back to today at your discount rate.' },
    { id: 'lastTuition', label: 'Tuition in the last year', format: 'currency', precision: 2, info: 'First-year tuition grown for the remaining years.' },
    { id: 'tuitionSum', label: 'Tuition over all years', format: 'currency', precision: 2, info: 'Sum of yearly tuition, before fees.' },
  ],
  compute: (v) => {
    const t0 = num(v.t0);
    const g = num(v.g);
    const fees = num(v.fees);
    const nn = num(v.n);
    const pub = num(v.pub);
    const d = num(v.d);
    if ([t0, g, fees, nn, pub, d].some((x) => x === null)) return { total: null };
    if (nn! < 1) return { total: null, error: 'Enter at least 1 year.' };
    if ([t0!, g!, fees!, pub!, d!].some((x) => x < 0)) return { total: null, error: 'Amounts and rates cannot be negative.' };
    const n = Math.round(nn!);
    const gr = g! / 100;
    const dr = d! / 100;
    let tuitionSum = 0;
    let pv = 0;
    let last = 0;
    const cats: string[] = [];
    const vals: number[] = [];
    for (let k = 0; k < n; k++) {
      const tk = t0! * Math.pow(1 + gr, k);
      tuitionSum += tk;
      pv += (tk + fees! - pub!) / Math.pow(1 + dr, k);
      last = tk;
      cats.push(`Yr ${k + 1}`);
      vals.push(+(tk + fees!).toFixed(2));
    }
    const total = tuitionSum + fees! * n;
    const extra = total - pub! * n;
    const perMonth = extra / (n * 12);
    return {
      total,
      extra,
      perMonth,
      pv,
      lastTuition: last,
      tuitionSum,
      tone: 'ok' as const,
      badge: `${money(perMonth)} a month extra`,
      note: `Over ${n} years you would pay ${money(total)}, which is ${money(extra)} more than the public-school costs you entered. In today's money, discounted at ${d}% a year, that extra is ${money(pv)}. These are your own assumptions, not a forecast.`,
      chart: {
        type: 'bar' as const,
        title: 'Tuition and fees each year',
        categories: cats,
        series: [{ name: 'Cost', values: vals }],
        format: { format: 'currency' as const },
        highlight: n - 1,
      },
      steps: [
        `Tuition in year k = ${money(t0!)} × (1 + ${g}%)^k; the last year is ${money(last)}`,
        `Tuition sum = ${money(tuitionSum)}; total = ${money(tuitionSum)} + ${money(fees!)} × ${n} = ${money(total)}`,
        `Extra = ${money(total)} − ${money(pub!)} × ${n} = ${money(extra)}; per month = ${money(extra)} ÷ ${n * 12} = ${money(perMonth)}`,
        `Present value of the extra = sum of (tuition + fees − public) ÷ (1 + ${d}%)^k = ${money(pv)}`,
      ],
    };
  },
  content: {
    formula: [
      'Tuition in year k = first-year tuition × (1 + growth)^k, for k = 0 to years − 1',
      'Total = sum of tuition + fees × years',
      'Extra over public = total − public-school cost × years',
      'Extra per month = extra ÷ (years × 12)',
      'Present value = sum of (tuition_k + fees − public) ÷ (1 + discount rate)^k',
    ],
    body: [
      'Private school tuition is paid every year, and it usually rises. This calculator adds up the whole run, from the first year to the last, using the growth rate you choose, then compares it with what you would still spend at a public school.',
      'Example: tuition starts at $16,000 and grows 4% a year for 13 years, so the last year is $25,616.52 and tuition adds up to $266,029.40. Fees and uniforms of $1,500 a year add $19,500, for a total of $285,529.40. Public-school costs of $500 a year are $6,500, so the extra is $279,029.40, or $1,788.65 a month. Discounted at 5% a year, that extra is $206,382.88 in today\'s money.',
      'Every figure is your own input. The result is arithmetic, not a view on whether private school is worth it. This is not financial advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does private school cost in total?', a: 'It depends on your inputs. With $16,000 first-year tuition rising 4% a year, $1,500 of yearly fees and 13 years, the total is $285,529.40.' },
      { q: 'How much more is that than public school?', a: 'With $500 a year of public-school costs over 13 years, the extra is $279,029.40, or $1,788.65 a month.' },
      { q: 'What is the present value of the extra?', a: 'It discounts each year\'s extra back to today at your discount rate. At 5% in the example it is $206,382.88, which is less than the plain extra because later years are worth less today.' },
      { q: 'What should I use as the discount rate?', a: 'Use what you think the money could earn elsewhere. It is an assumption you choose, not a forecast. Set it to 0 to see the plain total.' },
      { q: 'Are fees assumed to grow?', a: 'No. Fees and uniforms are held flat each year. Only tuition grows at the rate you enter.' },
    ],
    sources: [],
  },
  related: ['college-net-price', 'college-savings-goal', 'tuition-payment-plan-cost', 'childcare-vs-work'],
  examples: [
    // t0 16000, g 4%, fees 1500, n 13, public 500, d 5%. last = 16000*1.04^12 = 25616.52; tuition sum = 266029.40; total = 266029.40 + 19500 = 285529.40; extra = 285529.40 - 6500 = 279029.40; /156 = 1788.65; pv = 206382.88 (python)
    { values: { t0: 16000, g: 4, fees: 1500, n: 13, pub: 500, d: 5 }, expect: { total: 285529.40, extra: 279029.40, perMonth: 1788.65, pv: 206382.88, lastTuition: 25616.52, tuitionSum: 266029.40 }, tolerance: 0.01 },
  ],
});
