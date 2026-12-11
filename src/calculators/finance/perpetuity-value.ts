import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'perpetuity-value',
  title: 'Perpetuity Value Calculator',
  seoTitle: 'Perpetuity Calculator: Growing and Level',
  metaDescription: 'Find the present value of a perpetuity, level or growing: first payment divided by the discount rate minus growth. Includes the formula and a worked example.',
  updated: '2026-12-11',
  category: 'finance',
  description: 'Value a payment stream that lasts forever, level or growing, from the first payment, the discount rate and the growth rate.',
  keywords: ['perpetuity calculator', 'perpetuity formula', 'growing perpetuity', 'present value of perpetuity', 'perpetuity value'],
  inputs: [
    { id: 'payment', label: 'First payment', type: 'number', prefix: '$', default: 10000, min: 0, step: 100, info: 'The payment you receive at the end of the first period.' },
    { id: 'rate', label: 'Discount rate', type: 'number', suffix: '% a year', default: 7, step: 0.1, info: 'The yearly return you require. It must be higher than the growth rate.' },
    { id: 'growth', label: 'Growth rate', type: 'number', suffix: '% a year', default: 2, step: 0.1, info: 'How fast the payment grows each year. Enter 0 for a level perpetuity.' },
  ],
  outputs: [
    { id: 'pv', label: 'Present value', primary: true, format: 'currency', precision: 2, info: 'First payment ÷ (discount rate − growth rate).' },
    { id: 'levelPv', label: 'Present value with no growth', format: 'currency', precision: 2, info: 'First payment ÷ discount rate.' },
    { id: 'premium', label: 'Value added by growth', format: 'currency', precision: 2, info: 'Growing value minus level value.' },
    { id: 'yield', label: 'Starting yield', format: 'percent', precision: 2, info: 'First payment ÷ present value, which equals discount rate − growth.' },
  ],
  compute: (v) => {
    const c = num(v.payment);
    const r = num(v.rate);
    const g = num(v.growth) ?? 0;
    if (c === null || r === null || c < 0) return { pv: null };
    if (r <= 0) return { pv: null, error: 'The discount rate must be above zero.' };
    if (r <= g) return { pv: null, error: 'The discount rate must be higher than the growth rate, or the value is infinite.' };
    const pv = c / ((r - g) / 100);
    const level = c / (r / 100);
    return {
      pv,
      levelPv: level,
      premium: pv - level,
      yield: pv > 0 ? c / pv : 0,
      tone: 'ok',
      badge: g === 0 ? 'Level perpetuity' : 'Growing perpetuity',
      chart: {
        type: 'bar',
        title: 'Level vs growing perpetuity',
        categories: ['Level', 'Growing'],
        series: [{ name: 'Present value', values: [level, pv] }],
        format: CURRENCY,
        highlight: 1,
      },
      steps: [
        `Growing: ${money(c)} ÷ (${r}% − ${g}%) = ${money(pv)}`,
        `Level: ${money(c)} ÷ ${r}% = ${money(level)}`,
      ],
    };
  },
  content: {
    formula: ['Growing perpetuity: PV = C ÷ (r − g)', 'Level perpetuity: PV = C ÷ r', 'Requires r > g'],
    body: [
      'A perpetuity is a payment that never stops. Because the payments last forever, the present value has a simple closed form: the first payment divided by the discount rate, minus the growth rate if the payment grows.',
      'A first payment of $10,000 at a 7% discount rate and 2% growth is worth $10,000 ÷ 0.05 = $200,000. With no growth it is worth $10,000 ÷ 0.07 = $142,857.14, so growth adds $57,142.86.',
      'The formula only works when the discount rate is higher than the growth rate. The closer they are, the more the value swings, so treat the result as a rough guide.',
    ],
    faq: [
      { q: 'What is the perpetuity formula?', a: 'PV = C ÷ (r − g) for a growing perpetuity, and PV = C ÷ r when growth is zero.' },
      { q: 'What is a $10,000 perpetuity worth at 7%?', a: 'With no growth, $10,000 ÷ 0.07 = $142,857.14. With 2% growth it is $10,000 ÷ 0.05 = $200,000.' },
      { q: 'Why must the discount rate exceed growth?', a: 'If growth is equal or higher, the formula gives an infinite or negative value, which is not meaningful.' },
      { q: 'Is the first payment now or in a year?', a: 'The formula assumes the first payment arrives one period from now, at the end of the first year.' },
    ],
    sources: [{ label: 'Investopedia — Perpetuity', url: 'https://www.investopedia.com/terms/p/perpetuity.asp' }],
  },
  related: ['present-value', 'annuity-calculator', 'gordon-growth-model'],
  examples: [
    // 10,000 / (0.07 - 0.02) = 200,000; level 10,000 / 0.07 = 142,857.14; premium 57,142.86; yield 0.05
    { values: { payment: 10000, rate: 7, growth: 2 }, expect: { pv: 200000, levelPv: 142857.14, premium: 57142.86, yield: 0.05 }, tolerance: 0.01 },
    { values: { payment: 10000, rate: 7, growth: 0 }, expect: { pv: 142857.14, premium: 0 }, tolerance: 0.01 },
  ],
});
