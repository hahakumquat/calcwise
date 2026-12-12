import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'time-of-use-rate-savings',
  title: 'Time-of-Use vs Flat Rate Electricity Calculator',
  category: 'everyday',
  description: 'Is a time-of-use electricity plan cheaper than a flat rate? Enter your rates, monthly kWh and peak share to see the bill, savings and break-even peak share.',
  keywords: ['time of use rate calculator', 'is time of use electricity worth it', 'time of use vs flat rate', 'off-peak electricity savings', 'tou plan calculator'],
  updated: '2026-12-12',
  inputs: [
    { id: 'flat', label: 'Flat rate per kWh', type: 'number', prefix: '$', default: 0.16, min: 0, step: 0.01, info: 'Your current single rate, from your bill or tariff sheet.' },
    { id: 'peak', label: 'Time-of-use peak rate per kWh', type: 'number', prefix: '$', default: 0.28, min: 0, step: 0.01, info: 'The peak price on the time-of-use tariff sheet.' },
    { id: 'off', label: 'Time-of-use off-peak rate per kWh', type: 'number', prefix: '$', default: 0.10, min: 0, step: 0.01, info: 'The off-peak price on the time-of-use tariff sheet.' },
    { id: 'kwh', label: 'Monthly use', type: 'number', suffix: 'kWh', default: 900, min: 0, step: 10, info: 'Kilowatt-hours you use in a typical month.' },
    { id: 'share', label: 'Share of use at peak', type: 'number', suffix: '%', default: 40, min: 0, max: 100, step: 5, info: 'Your estimate of how much of your use falls in peak hours.' },
    { id: 'shift', label: 'Peak use you could shift off-peak', type: 'number', suffix: '%', default: 25, min: 0, max: 100, step: 5, info: 'Share of your peak use you could move to off-peak hours, such as laundry or EV charging.' },
  ],
  outputs: [
    { id: 'savingMonth', label: 'Monthly saving after shifting', format: 'currency', primary: true, info: 'Flat bill minus time-of-use bill after shifting.' },
    { id: 'flatBill', label: 'Flat-rate bill', format: 'currency', info: 'kWh × flat rate.' },
    { id: 'touBill', label: 'Time-of-use bill, no shifting', format: 'currency', info: 'kWh × (peak share × peak rate + off-peak share × off-peak rate).' },
    { id: 'shiftedBill', label: 'Time-of-use bill after shifting', format: 'currency', info: 'Same formula with the peak share reduced by what you shift.' },
    { id: 'savingYear', label: 'Yearly saving after shifting', format: 'currency', info: 'Monthly saving × 12.' },
    { id: 'breakEven', label: 'Break-even peak share', format: 'percent', precision: 2, info: '(flat − off-peak) ÷ (peak − off-peak). Above this peak share the flat rate is cheaper.' },
  ],
  compute: (v) => {
    const f = num(v.flat), pk = num(v.peak), of = num(v.off), k = num(v.kwh), s = num(v.share), sh = num(v.shift);
    if ([f, pk, of, k, s, sh].some((x) => x === null)) return { savingMonth: null };
    if ([f!, pk!, of!, k!].some((x) => x < 0) || s! < 0 || s! > 100 || sh! < 0 || sh! > 100) {
      return { savingMonth: null, error: 'Enter rates and kWh of 0 or more, and percents between 0 and 100.' };
    }
    if (pk! <= of!) return { savingMonth: null, error: 'The peak rate should be higher than the off-peak rate.' };
    const p = s! / 100;
    const p2 = p * (1 - sh! / 100);
    const flatBill = k! * f!;
    const touBill = k! * (p * pk! + (1 - p) * of!);
    const shiftedBill = k! * (p2 * pk! + (1 - p2) * of!);
    const savingMonth = flatBill - shiftedBill;
    const savingYear = savingMonth * 12;
    const breakEven = (f! - of!) / (pk! - of!);
    return {
      savingMonth,
      flatBill,
      touBill,
      shiftedBill,
      savingYear,
      breakEven,
      tone: savingMonth > 0 ? 'good' : savingMonth === 0 ? 'ok' : 'warn',
      badge: savingMonth > 0 ? `Saves $${fmt(+savingYear.toFixed(2))} a year` : savingMonth === 0 ? 'Same cost as flat rate' : `Costs $${fmt(+(-savingYear).toFixed(2))} more a year`,
      chart: {
        type: 'bar',
        title: 'Monthly bill',
        categories: ['Flat rate', 'Time-of-use', 'Time-of-use, shifted'],
        series: [{ name: 'Dollars', values: [+flatBill.toFixed(2), +touBill.toFixed(2), +shiftedBill.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Flat bill = ${fmt(k!)} kWh × $${fmt(f!)} = $${fmt(+flatBill.toFixed(2))}`,
        `Time-of-use bill = ${fmt(k!)} × (${fmt(+p.toFixed(4))} × $${fmt(pk!)} + ${fmt(+(1 - p).toFixed(4))} × $${fmt(of!)}) = $${fmt(+touBill.toFixed(2))}`,
        `Peak share after shifting = ${fmt(+p.toFixed(4))} × (1 − ${fmt(+(sh! / 100).toFixed(4))}) = ${fmt(+p2.toFixed(4))}`,
        `Shifted bill = $${fmt(+shiftedBill.toFixed(2))}, so saving = $${fmt(+flatBill.toFixed(2))} − $${fmt(+shiftedBill.toFixed(2))} = $${fmt(+savingMonth.toFixed(2))} a month`,
        `Break-even peak share = ($${fmt(f!)} − $${fmt(of!)}) ÷ ($${fmt(pk!)} − $${fmt(of!)}) = ${fmt(+(breakEven * 100).toFixed(2))}%`,
      ],
      note: 'Ignores fixed daily charges, seasonal rates and demand charges. Use the rates from your own tariff sheet and your own estimate of peak share.',
    };
  },
  content: {
    formula: [
      'Flat bill = kWh × flat rate',
      'Time-of-use bill = kWh × (peak share × peak rate + (1 − peak share) × off-peak rate)',
      'Peak share after shifting = peak share × (1 − share shifted)',
      'Saving = flat bill − shifted time-of-use bill',
      'Break-even peak share = (flat − off-peak) ÷ (peak − off-peak)',
    ],
    body: [
      'A time-of-use plan charges more for electricity at busy hours and less overnight. Whether it beats a flat rate depends on how much of your use falls in peak hours, and how much of it you can move.',
      'Enter the rates from your own tariff sheet and your best estimate of your peak share. The break-even peak share shows how much peak use you can have before the flat rate wins.',
      'Fixed daily charges, seasonal rates and demand charges are ignored. Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'What does the flat rate cost?', a: 'At 900 kWh and $0.16 per kWh, the flat bill is $144.00 a month.' },
      { q: 'Is time-of-use cheaper without changing habits?', a: 'Not in the example. With 40% of use at peak, the time-of-use bill is $154.80, which is $10.80 more than flat.' },
      { q: 'How much can shifting save?', a: 'Moving 25% of peak use off-peak cuts the peak share to 30%. The bill falls to $138.60, saving $5.40 a month or $64.80 a year.' },
      { q: 'What is the break-even peak share?', a: '($0.16 − $0.10) ÷ ($0.28 − $0.10) is 0.3333, or 33.33%. Below that peak share, time-of-use is cheaper.' },
    ],
    sources: [],
  },
  related: ['electricity-cost', 'electricity-rate-from-bill', 'home-ev-charger-payback'],
  examples: [
    // flat 900*0.16 = 144; tou 900*(0.4*0.28+0.6*0.10) = 154.8; p2 = 0.3; shifted 900*(0.084+0.07) = 138.6; saving 5.4; year 64.8; break-even 0.06/0.18
    { values: { flat: 0.16, peak: 0.28, off: 0.10, kwh: 900, share: 40, shift: 25 }, expect: { flatBill: 144, touBill: 154.8, shiftedBill: 138.6, savingMonth: 5.4, savingYear: 64.8, breakEven: 1 / 3 }, tolerance: 1e-6 },
  ],
});
