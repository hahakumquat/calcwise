import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'hybrid-vs-gas-payback',
  title: 'Hybrid vs Gas Car Payback Calculator',
  category: 'finance',
  description: 'Find how many years a hybrid takes to pay back its higher price in fuel savings compared with a gas car, and what you net over the years you keep it.',
  keywords: ['is a hybrid worth it', 'hybrid payback years', 'hybrid vs gas car cost', 'hybrid break even', 'hybrid fuel savings'],
  updated: '2026-12-04',
  inputs: [
    { id: 'gasPrice', label: 'Gas car price', type: 'number', prefix: '$', default: 28500, min: 0, step: 500, info: 'The price you would pay for the gas version of the car.' },
    { id: 'hybridPrice', label: 'Hybrid car price', type: 'number', prefix: '$', default: 31500, min: 0, step: 500, info: 'The price you would pay for the hybrid version.' },
    { id: 'miles', label: 'Miles driven per year', type: 'number', default: 12000, min: 1, step: 500, info: 'Your yearly mileage.' },
    { id: 'mpgGas', label: 'Gas car mpg', type: 'number', default: 28, min: 0.1, step: 0.5, info: 'Combined miles per gallon for the gas car.' },
    { id: 'mpgHybrid', label: 'Hybrid mpg', type: 'number', default: 42, min: 0.1, step: 0.5, info: 'Combined miles per gallon for the hybrid.' },
    { id: 'fuel', label: 'Fuel price per gallon', type: 'number', prefix: '$', default: 3.4, min: 0.01, step: 0.05, info: 'What you pay per gallon.' },
    { id: 'years', label: 'Years you keep the car', type: 'number', default: 8, min: 1, step: 1, suffix: 'years', info: 'How long you expect to own it.' },
  ],
  outputs: [
    { id: 'payback', label: 'Years to pay back the premium', format: 'number', precision: 2, suffix: 'years', primary: true, info: 'Price premium divided by yearly fuel saving. Empty if the hybrid does not save fuel.' },
    { id: 'months', label: 'Payback in months', format: 'integer', suffix: 'months', info: 'Payback years × 12, rounded up to a whole month.' },
    { id: 'saving', label: 'Fuel saved per year', format: 'currency', info: 'Gas car fuel cost minus hybrid fuel cost per year.' },
    { id: 'premium', label: 'Price premium', format: 'currency', info: 'Hybrid price minus gas car price.' },
    { id: 'net', label: 'Net over the years you keep it', format: 'currency', info: 'Years × yearly saving − premium. Negative means the hybrid has not paid back by then.' },
  ],
  compute: (v) => {
    const g = num(v.gasPrice), h = num(v.hybridPrice), mi = num(v.miles), mg = num(v.mpgGas), mh = num(v.mpgHybrid), f = num(v.fuel), y = num(v.years);
    if ([g, h, mi, mg, mh, f, y].some((x) => x === null)) return { payback: null };
    if ((g as number) < 0 || (h as number) < 0 || (mi as number) <= 0 || (mg as number) <= 0 || (mh as number) <= 0 || (f as number) <= 0 || (y as number) <= 0) return { payback: null, error: 'Miles, mpg, fuel price and years must be above zero, and prices cannot be negative.' };
    const G = g as number, H = h as number, M = mi as number, mpgG = mg as number, mpgH = mh as number, P = f as number, Y = y as number;
    const fuelGas = (M / mpgG) * P;
    const fuelHyb = (M / mpgH) * P;
    const saving = fuelGas - fuelHyb;
    const premium = H - G;
    const net = Y * saving - premium;
    if (saving <= 0) {
      return {
        payback: null, months: null, saving, premium, net,
        tone: 'bad', badge: 'No fuel savings to pay back the premium',
        note: `At these numbers the hybrid uses $${fmt(-saving)} a year more fuel than the gas car, so the price premium never pays back through fuel.`,
      };
    }
    const payback = Math.max(0, premium) / saving;
    const months = Math.ceil(payback * 12 - 1e-9);
    const ok = payback <= Y;
    return {
      payback,
      months,
      saving,
      premium,
      net,
      tone: ok ? 'good' : 'warn',
      badge: ok ? `Pays back in ${fmt(payback)} years` : `Not paid back within ${fmt(Y, 0)} years`,
      note: `Fuel saves $${fmt(saving)} a year against a $${fmt(premium)} premium. Over ${fmt(Y, 0)} years that nets ${net >= 0 ? '+' : '−'}$${fmt(Math.abs(net))}. This ignores insurance, repairs, resale value and interest on the extra price.`,
      chart: {
        type: 'bar' as const,
        title: 'Fuel cost per year',
        categories: ['Gas car', 'Hybrid'],
        series: [{ name: 'Fuel per year', values: [fuelGas, fuelHyb] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Gas fuel = ${fmt(M, 0)} ÷ ${fmt(mpgG, 1)} × $${fmt(P)} = $${fmt(fuelGas)} a year`,
        `Hybrid fuel = ${fmt(M, 0)} ÷ ${fmt(mpgH, 1)} × $${fmt(P)} = $${fmt(fuelHyb)} a year`,
        `Saving = $${fmt(saving)} a year; premium = $${fmt(H)} − $${fmt(G)} = $${fmt(premium)}`,
        `Payback = $${fmt(premium)} ÷ $${fmt(saving)} = ${fmt(payback)} years`,
      ],
    };
  },
  content: {
    formula: [
      'Fuel per year = miles ÷ mpg × fuel price',
      'Saving = gas car fuel − hybrid fuel',
      'Payback years = (hybrid price − gas price) ÷ saving',
      'Net over keep = years kept × saving − premium',
    ],
    body: [
      'A hybrid usually costs more to buy and less to fuel. This calculator divides the extra purchase price by the yearly fuel saving to show how many years it takes to break even, and what you are ahead or behind by the time you sell.',
      'It compares fuel only. Insurance, repairs, resale value and the interest on the extra price are not included, and each can move the answer. Use mpg figures for your own kind of driving and the fuel price you actually pay.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is a hybrid worth it?', a: 'It is when the fuel saving pays back the extra price within the years you keep the car. With the default numbers the hybrid saves $485.71 a year against a $3,000 premium, so it pays back in 6.18 years and nets +$885.71 over 8.' },
      { q: 'How is the payback calculated?', a: 'Gas fuel is 12,000 ÷ 28 × $3.40 = $1,457.14 a year, hybrid fuel is 12,000 ÷ 42 × $3.40 = $971.43. The $485.71 gap divided into the $3,000 premium gives 6.18 years, or 75 months rounded up.' },
      { q: 'What does this leave out?', a: 'Insurance, repairs, resale value and interest on the extra price. Check those for your two cars before deciding.' },
      { q: 'What if I drive less?', a: 'The saving shrinks in proportion, so payback gets longer. Halve the miles and the payback doubles.' },
    ],
  },
  related: ['ev-vs-gas-cost', 'keep-vs-replace-car', 'gas-cost', 'car-affordability', 'car-lease-vs-buy'],
  examples: [
    // gas fuel 12000/28*3.4 = 1457.142857; hybrid 12000/42*3.4 = 971.428571; saving 485.714286; premium 3000; payback 3000/485.714286 = 6.176471; months ceil(74.12) = 75; net 8*485.714286 - 3000 = 885.714286
    { values: { gasPrice: 28500, hybridPrice: 31500, miles: 12000, mpgGas: 28, mpgHybrid: 42, fuel: 3.4, years: 8 }, expect: { saving: 485.7143, premium: 3000, payback: 6.1765, months: 75, net: 885.7143 }, tolerance: 1e-3 },
  ],
});
