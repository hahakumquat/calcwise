import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { money, pct } from '../../lib/helpers/finance';

const YEARS = 25;

export default defineCalculator({
  slug: 'solar-payback',
  title: 'Solar Panel Payback Calculator',
  category: 'finance',
  description: 'Estimate how many years solar panels take to pay for themselves, with sunshine, losses, rising power prices and panel aging, plus a 25-year savings chart.',
  keywords: ['solar panel payback calculator', 'solar payback period', 'solar break even', 'how long do solar panels take to pay off', 'solar savings calculator', 'solar roi'],
  updated: '2026-11-29',
  popular: false,
  inputs: [
    { id: 'kw', label: 'System size', type: 'number', suffix: 'kW', default: 8, min: 0, step: 0.5, help: 'Rated DC size from your quote.', info: 'Total panel capacity in kilowatts.' },
    { id: 'sun', label: 'Peak sun hours per day', type: 'number', suffix: 'h', default: 4.5, min: 0, max: 12, step: 0.1, help: 'A typical value, not yours. Look up a local figure with NREL PVWatts (pvwatts.nrel.gov).', info: 'Average full-sun hours per day over the year.' },
    { id: 'losses', label: 'System losses', type: 'number', suffix: '%', default: 14, min: 0, max: 99, step: 1, help: 'Wiring, inverter, dirt and heat. 14% is the PVWatts default.', info: 'Share of the ideal output you do not get.' },
    { id: 'cost', label: 'Net system cost', type: 'number', prefix: '$', default: 24000, min: 0, step: 500, help: 'What you pay after any incentives that apply to you.', info: 'Installed cost minus incentives you type in yourself.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, help: 'Your all-in rate from the bill.', info: 'Value of each kWh the panels make.' },
    { id: 'rise', label: 'Price rise per year', type: 'number', suffix: '%', default: 2, min: -20, max: 50, step: 0.5, help: 'Assumed yearly change in your electricity price.', info: 'Compounds every year.' },
    { id: 'deg', label: 'Panel degradation per year', type: 'number', suffix: '%', default: 0.5, min: 0, max: 20, step: 0.1, help: 'Output lost each year as panels age.', info: 'Compounds every year.' },
  ],
  outputs: [
    { id: 'payback', label: 'Payback with rising prices', format: 'number', suffix: 'years', precision: 1, primary: true, info: 'Years until total savings equal the net cost.' },
    { id: 'simple', label: 'Simple payback (flat)', format: 'number', suffix: 'years', precision: 1, info: 'Net cost ÷ year-1 savings.' },
    { id: 'kwh1', label: 'Year-1 energy', format: 'number', suffix: 'kWh', precision: 0, info: 'kW × sun hours × 365 × (1 − losses).' },
    { id: 'savings1', label: 'Year-1 savings', format: 'currency', info: 'Year-1 kWh × electricity price.' },
    { id: 'net25', label: '25-year net savings', format: 'currency', info: 'Total savings over 25 years minus net cost.' },
  ],
  compute: (v) => {
    const kw = num(v.kw), sun = num(v.sun), losses = num(v.losses), cost = num(v.cost);
    const price = num(v.price), rise = num(v.rise), deg = num(v.deg);
    if (kw === null || sun === null || losses === null || cost === null || price === null || rise === null || deg === null) return { payback: null };
    if (kw < 0 || sun < 0 || losses < 0 || losses >= 100 || cost < 0 || price < 0 || deg < 0 || deg >= 100 || rise <= -100) return { payback: null };

    const kwh1 = kw * sun * 365 * (1 - losses / 100);
    const s1 = kwh1 * price;
    const f = (1 - deg / 100) * (1 + rise / 100);
    const flat = Math.abs(f - 1) < 1e-12;

    // Savings in year t = S1 × f^(t-1). Solve S1 × (f^n − 1)/(f − 1) = cost for n.
    let payback: number | null = null;
    if (cost === 0) payback = 0;
    else if (s1 > 0) {
      if (flat) payback = cost / s1;
      else {
        const arg = 1 + (cost * (f - 1)) / s1;
        payback = arg > 0 ? Math.log(arg) / Math.log(f) : null; // arg <= 0: savings shrink too fast to ever repay
      }
    }
    const simple = cost === 0 ? 0 : s1 > 0 ? cost / s1 : null;

    const x: number[] = [];
    const cum: number[] = [];
    let running = -cost;
    x.push(0);
    cum.push(running);
    let total = 0;
    for (let t = 1; t <= YEARS; t++) {
      const sv = s1 * f ** (t - 1);
      total += sv;
      running += sv;
      x.push(t);
      cum.push(Math.round(running * 100) / 100);
    }
    const net25 = total - cost;

    const yrs = (n: number | null) => (n === null ? 'never' : `${n.toFixed(1)} years`);
    const within = payback !== null && payback <= YEARS;
    const charts: ChartSpec[] = [
      {
        type: 'line',
        title: 'Cumulative net savings by year (above zero = paid back)',
        x,
        xLabel: 'Year',
        yFormat: { format: 'currency' },
        series: [{ name: 'Net savings', values: cum }],
        markers: within && payback! > 0 ? [{ x: Math.round(payback! * 10) / 10, label: 'Break even' }] : undefined,
      },
    ];

    return {
      payback, simple, kwh1, savings1: s1, net25,
      tone: payback === null || payback > YEARS ? 'bad' : payback <= 10 ? 'good' : 'ok',
      badge: payback === null ? 'Does not pay back' : payback > YEARS ? 'Pays back after 25 years' : `${money(net25, 0)} ahead after 25 years`,
      chart: charts,
      steps: [
        `Year-1 energy = ${kw} kW × ${sun} h × 365 × (1 − ${pct(losses / 100, 1)}) = ${Math.round(kwh1).toLocaleString('en-US')} kWh`,
        `Year-1 savings = ${Math.round(kwh1).toLocaleString('en-US')} kWh × $${price} = ${money(s1)}`,
        `Simple payback = ${money(cost, 0)} ÷ ${money(s1)} = ${yrs(simple)}`,
        `Yearly change factor f = (1 − ${pct(deg / 100, 1)}) × (1 + ${pct(rise / 100, 1)}) = ${f.toFixed(4)}`,
        `Payback with price rise and aging = ${yrs(payback)}; 25-year net = ${money(total)} saved − ${money(cost, 0)} cost = ${money(net25)}`,
      ],
      note: 'An estimate, not a quote. It values every kWh at your electricity price and ignores export rates, battery storage, financing, maintenance, inverter replacement and roof work. Enter the net cost you expect to pay after any incentives that apply to you.',
    };
  },
  content: {
    formula: [
      'Year-1 kWh = kW × peak sun hours × 365 × (1 − losses)',
      'Year-t savings = year-1 savings × f^(t−1), where f = (1 − degradation) × (1 + price rise)',
      'Simple payback = net cost ÷ year-1 savings',
      'Payback with changes = ln(1 + cost × (f − 1) ÷ year-1 savings) ÷ ln f (cost ÷ year-1 savings if f = 1)',
      '25-year net = sum of 25 years of savings − net cost',
    ],
    body: [
      'Solar payback is the number of years of electricity savings it takes to cover what you paid for the system. This calculator estimates the energy your panels make in a year, prices it at your electricity rate, and counts forward until the savings add up to the net cost.',
      'Two things move the answer over time. Electricity prices usually rise, which makes later years worth more. Panels slowly lose output, which makes them worth less. The calculator combines both into one yearly factor, so you can see a simple flat payback next to a more realistic one.',
      'Peak sun hours are the biggest unknown. 4.5 is only a typical value. Sunnier places have more and cloudy ones have fewer, so look up your own figure before you trust the result.',
    ],
    sections: [
      {
        heading: 'What this does not model',
        paragraphs: ['Net metering or export rates, time-of-use pricing, batteries, financing interest, maintenance, inverter replacement, roof shading and tilt are not included. Every kWh is valued at the price you type. Incentives are not looked up: enter the net cost you expect to pay after any that apply to you.'],
      },
    ],
    faq: [
      { q: 'How long does it take for solar panels to pay for themselves?', a: 'For an 8 kW system with 4.5 peak sun hours, 14% losses, a $24,000 net cost and power at $0.16/kWh, year-1 output is 11,300 kWh worth $1,808. Simple payback is 13.3 years. With prices rising 2% a year and panels losing 0.5% a year, payback is 12.2 years.' },
      { q: 'What happens if electricity prices and panel aging cancel out?', a: 'When the yearly factor f equals 1, savings stay flat, so payback is just the net cost divided by year-1 savings. For a 6 kW system at 5 sun hours, 14% losses, $12,000 cost and $0.20/kWh with 0% rise and 0% degradation, that is 6.4 years.' },
      { q: 'What are peak sun hours?', a: 'The average number of hours per day when sunlight is strong enough to count as full strength, which turns panel rating into daily energy. 4.5 is a typical value, not a measure of your roof. NREL PVWatts at pvwatts.nrel.gov gives a local estimate.' },
      { q: 'Why 14% system losses?', a: '14% is the PVWatts default allowance for wiring, inverter, soiling, shading and heat. Your own system may differ, so you can edit it.' },
      { q: 'Does this include tax credits or rebates?', a: 'No. Type the net cost you expect to pay after any incentives that apply to you.' },
    ],
    sources: [
      { label: 'NREL PVWatts Calculator', url: 'https://pvwatts.nrel.gov/' },
    ],
  },
  related: ['home-energy-credit-payback', 'electricity-cost', 'heating-cost'],
  examples: [
    {
      // kWh = 8 × 4.5 × 365 × 0.86 = 11,300.4; S1 = 11,300.4 × 0.16 = 1,808.064; simple = 24,000 / 1,808.064 = 13.2739
      // f = 0.995 × 1.02 = 1.0149; n = ln(1 + 24,000 × 0.0149 / 1,808.064) / ln 1.0149 = ln(1.197776) / 0.014790 = 12.2021
      // 25-year savings = S1 × (f^25 − 1)/(f − 1) = 54,287.52 (year-by-year sum checked); net = 30,287.52
      values: { kw: 8, sun: 4.5, losses: 14, cost: 24000, price: 0.16, rise: 2, deg: 0.5 },
      expect: { kwh1: 11300.4, savings1: 1808.064, simple: 13.273866, payback: 12.202117, net25: 30287.5244 },
      tolerance: 1e-3,
    },
    {
      // f = 1 (no rise, no degradation): kWh = 6 × 5 × 365 × 0.86 = 9,417; S1 = 9,417 × 0.20 = 1,883.40; payback = simple = 12,000 / 1,883.4 = 6.3715
      // 25-year net = 25 × 1,883.40 − 12,000 = 35,085
      values: { kw: 6, sun: 5, losses: 14, cost: 12000, price: 0.2, rise: 0, deg: 0 },
      expect: { kwh1: 9417, savings1: 1883.4, simple: 6.371456, payback: 6.371456, net25: 35085 },
      tolerance: 1e-3,
    },
  ],
});
