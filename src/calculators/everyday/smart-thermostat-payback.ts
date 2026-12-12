import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'smart-thermostat-payback',
  title: 'Smart Thermostat Payback Calculator',
  category: 'everyday',
  description: 'How many months a smart thermostat takes to pay for itself, from its price, install cost, rebate, your heating and cooling bill and the saving you expect.',
  keywords: ['smart thermostat payback', 'is a smart thermostat worth it', 'smart thermostat savings calculator', 'smart thermostat cost', 'nest thermostat payback', 'thermostat rebate'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'price', label: 'Thermostat price', type: 'number', prefix: '$', default: 180, min: 0, step: 10, info: 'The device price before any rebate.' },
    { id: 'install', label: 'Install cost', type: 'number', prefix: '$', default: 0, min: 0, step: 10, info: 'Enter 0 if you fit it yourself.' },
    { id: 'rebate', label: 'Utility rebate', type: 'number', prefix: '$', default: 50, min: 0, step: 10, info: 'Programs vary and change. Check your utility for current offers.' },
    { id: 'spend', label: 'Yearly heating and cooling spend', type: 'number', prefix: '$', default: 1800, min: 0, step: 50, info: 'Add up the heating and cooling part of your bills over a year.' },
    { id: 'pct', label: 'Assumed saving', type: 'number', suffix: '%', default: 8, min: 0, max: 100, step: 0.5, info: 'Your own estimate. We do not claim a typical figure, because results depend on your home and habits.' },
  ],
  outputs: [
    { id: 'payback', label: 'Payback', format: 'text', primary: true, info: 'Net cost ÷ yearly saving × 12.' },
    { id: 'months', label: 'Payback in months', format: 'number', precision: 2, info: 'Net cost ÷ yearly saving × 12.' },
    { id: 'saving', label: 'Saving per year', format: 'currency', precision: 2, info: 'Yearly spend × saving %.' },
    { id: 'monthly', label: 'Saving per month', format: 'currency', precision: 2, info: 'Yearly saving ÷ 12.' },
    { id: 'net', label: 'Net cost after rebate', format: 'currency', precision: 2, info: 'Price + install − rebate, not below 0.' },
    { id: 'tenYear', label: 'Net gain over 10 years', format: 'currency', precision: 2, info: 'Yearly saving × 10 − net cost.' },
  ],
  compute: (v) => {
    const pr = num(v.price), ins = num(v.install), reb = num(v.rebate), sp = num(v.spend), pc = num(v.pct);
    if ([pr, ins, reb, sp, pc].some((x) => x === null)) return { payback: null };
    const [p, i, r, s, pct] = [pr, ins, reb, sp, pc] as number[];
    if (p < 0 || i < 0 || r < 0 || s < 0 || pct < 0 || pct > 100) return { payback: null, error: 'Check the inputs: money cannot be negative and the saving must be between 0 and 100%.' };
    const net = Math.max(0, p + i - r);
    const saving = (s * pct) / 100;
    const monthly = saving / 12;
    const never = !(saving > 0);
    const months = never ? Infinity : (net / saving) * 12;
    const tenYear = saving * 10 - net;
    const payback = never ? 'Never' : net === 0 ? 'Immediately' : `${fmt(months)} months`;
    return {
      payback,
      months: never ? null : months,
      saving, monthly, net, tenYear,
      tone: never ? 'bad' : months <= 24 ? 'good' : months <= 60 ? 'ok' : 'warn',
      badge: never ? 'No saving at these numbers' : net === 0 ? `Saves ${money(saving)} a year` : `Pays back in ${fmt(months)} months`,
      note: 'The saving percentage is your assumption, not a promise. Real savings depend on your climate, home, heating system and how you used the old thermostat.',
      chart: {
        type: 'bar' as const,
        title: 'Net cost vs ten years of saving',
        categories: ['Net cost', 'Saving over 10 years'],
        series: [{ name: 'Amount', values: [net, saving * 10] }],
        format: CURRENCY,
        highlight: 1,
      },
      steps: [
        `Net cost = ${money(p)} + ${money(i)} − ${money(r)} = ${money(net)}`,
        `Saving per year = ${money(s)} × ${fmt(pct)}% = ${money(saving)} (${money(monthly)} a month)`,
        never ? 'No yearly saving, so there is no payback.' : `Payback = ${money(net)} ÷ ${money(saving)} × 12 = ${fmt(months)} months`,
        `Ten-year net = ${money(saving)} × 10 − ${money(net)} = ${money(tenYear)}`,
      ],
    };
  },
  content: {
    formula: [
      'Net cost = price + install cost − rebate (not below 0)',
      'Saving per year = yearly heating and cooling spend × saving % ÷ 100',
      'Payback in months = net cost ÷ saving per year × 12',
      'Ten-year net gain = saving per year × 10 − net cost',
    ],
    body: [
      'A smart thermostat pays for itself only if it cuts your heating and cooling bill by enough, and how much it cuts is specific to your home. This page does not assume a typical figure. You enter the percentage you expect, and it shows how long the device takes to pay back.',
      'Example: a $180 thermostat with no install cost and a $50 rebate has a net cost of $130. On a $1,800 yearly heating and cooling spend, an 8% saving is $144 a year, or $12 a month. That pays back in 10.83 months, and over ten years the net gain is $1,310.',
      'Try a lower percentage to see how sensitive the payback is. At 4%, the saving halves to $72 a year and the payback doubles. This does not cover how long the device lasts or any subscription fee. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much will a smart thermostat save me?', a: 'It depends on your home, climate, system and habits, so this page uses the percentage you enter. The default of 8% is a placeholder, not a typical figure. With $1,800 a year of heating and cooling, 8% is $144 a year.' },
      { q: 'How is payback worked out?', a: 'Net cost divided by the yearly saving, times 12. With a $130 net cost and a $144 yearly saving, that is 10.83 months.' },
      { q: 'Does it include rebates?', a: 'Yes, enter the amount in the rebate box. Offers vary by utility and change over time, so check yours. A rebate that exceeds the price and install cost brings the net cost to 0, not below.' },
      { q: 'How is this different from the thermostat setback calculator?', a: 'The setback calculator works out savings from changing the temperature by hand. This one is about whether the device itself pays for itself.' },
    ],
    sources: [
      { label: 'US DOE: Thermostats', url: 'https://www.energy.gov/energysaver/thermostats' },
      { label: 'ENERGY STAR: Smart thermostats', url: 'https://www.energystar.gov/products/smart_thermostats' },
    ],
  },
  related: ['thermostat-setback', 'energy-upgrade-payback', 'heat-pump-vs-furnace-cost', 'led-bulb-savings'],
  examples: [
    // net 180+0-50=130; saving 1800*8/100=144; monthly 12; months 130/144*12=10.8333; ten-year 144*10-130=1310
    { values: { price: 180, install: 0, rebate: 50, spend: 1800, pct: 8 }, expect: { payback: '10.83 months', months: 10.833333333333334, saving: 144, monthly: 12, net: 130, tenYear: 1310 }, tolerance: 0.001 },
  ],
});
