import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'gaming-pc-electricity-cost',
  title: 'Gaming PC Electricity Cost Calculator',
  category: 'everyday',
  description: 'Estimate what your gaming PC costs to run per month and year from its load wattage, hours played, optional idle power and your price per kWh.',
  keywords: ['gaming pc electricity cost', 'how much electricity does a gaming pc use', 'gaming pc cost per month', 'pc power consumption cost', 'gaming computer running cost per hour'],
  updated: '2026-12-01',
  inputs: [
    { id: 'load', label: 'Average power while gaming', type: 'number', suffix: 'W', default: 300, min: 1, step: 10, info: 'Whole-system draw at the wall while playing, not the power supply rating. Mid-range gaming PCs are often 200 to 500 W; this is a rough range, so a plug-in power meter is best.' },
    { id: 'hours', label: 'Gaming hours per day', type: 'number', suffix: 'h', default: 3, min: 0, max: 24, step: 0.5, info: 'Average hours per day under load.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your rate from the electric bill, in dollars per kWh.' },
    { id: 'idle', label: 'Idle power', type: 'number', suffix: 'W', min: 0, step: 5, optional: true, placeholder: '0', info: 'Optional. Draw when the PC is on but not gaming, such as browsing or left on. Leave blank to ignore.' },
    { id: 'idleHours', label: 'Idle hours per day', type: 'number', suffix: 'h', min: 0, max: 24, step: 0.5, optional: true, placeholder: '0', info: 'Optional. Hours per day the PC sits idle while switched on. Gaming plus idle hours cannot exceed 24.' },
  ],
  outputs: [
    { id: 'monthly', label: 'Cost per month', format: 'currency', primary: true, info: 'Yearly cost ÷ 12.' },
    { id: 'yearly', label: 'Cost per year', format: 'currency', info: 'Daily cost × 365.' },
    { id: 'daily', label: 'Cost per day', format: 'currency', precision: 3, info: 'kWh per day × price.' },
    { id: 'kwhDay', label: 'Energy per day', format: 'number', precision: 3, suffix: 'kWh', info: '(Load W × gaming h + idle W × idle h) ÷ 1,000.' },
  ],
  compute: (v) => {
    const load = num(v.load), h = num(v.hours), p = num(v.price);
    const idle = num(v.idle) ?? 0, ih = num(v.idleHours) ?? 0;
    if ([load, h, p].some((x) => x === null)) return { monthly: null };
    if (load! <= 0 || h! < 0 || p! < 0 || idle < 0 || ih < 0 || h! + ih > 24) return { monthly: null, error: 'Enter watts above 0, a price of 0 or more, and gaming plus idle hours of no more than 24 a day.' };
    const kwhGame = (load! * h!) / 1000;
    const kwhIdle = (idle * ih) / 1000;
    const kwhDay = kwhGame + kwhIdle;
    const daily = kwhDay * p!;
    const yearly = daily * 365;
    const monthly = yearly / 12;
    const hasIdle = idle > 0 && ih > 0;
    return {
      monthly, yearly, daily, kwhDay,
      tone: 'ok',
      badge: `${money(daily, 2)} a day`,
      note: `${fmt(load!, 0)} W for ${fmt(h!)} hours uses ${fmt(kwhGame, 3)} kWh${hasIdle ? `, plus ${fmt(kwhIdle, 3)} kWh idling` : ''}. At ${money(p!)} per kWh that is ${money(monthly)} a month and ${money(yearly)} a year. Monitor, speakers and router are not included.`,
      chart: {
        type: 'bar' as const,
        title: 'Gaming PC cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [monthly, yearly] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Gaming energy: ${fmt(load!, 0)} W × ${fmt(h!)} h ÷ 1,000 = ${fmt(kwhGame, 3)} kWh`,
        `Idle energy: ${fmt(idle, 0)} W × ${fmt(ih)} h ÷ 1,000 = ${fmt(kwhIdle, 3)} kWh`,
        `Cost per day: ${fmt(kwhDay, 3)} × ${money(p!)} = ${money(daily, 3)}`,
        `Per year: ${money(daily, 3)} × 365 = ${money(yearly)}`,
        `Per month: ${money(yearly)} ÷ 12 = ${money(monthly)}`,
      ],
    };
  },
  content: {
    formula: [
      'Energy per day (kWh) = (load watts × gaming hours + idle watts × idle hours) ÷ 1,000',
      'Cost per day = kWh × price per kWh',
      'Cost per year = cost per day × 365',
    ],
    body: [
      'A gaming PC does not draw its power supply rating all the time. A 750 W supply may only deliver 250 to 400 W during a game, and much less on the desktop. For a good estimate use the draw measured at the wall with a plug-in power meter, or use the average of your CPU and GPU load plus the rest of the system.',
      'This calculator adds gaming hours at load power to optional idle hours at idle power. Leave the idle fields blank if the PC is off when you are not playing. Sleep mode uses only a few watts and can be ignored.',
      'The result covers the PC only. A monitor typically adds another 20 to 60 W. For other devices use the electricity cost calculator.',
    ],
    faq: [
      { q: 'How much does a gaming PC cost to run per month?', a: 'A PC drawing 300 W for 3 hours a day uses 0.9 kWh. At $0.17 per kWh that is $0.153 a day, $4.65 a month with no idle time.' },
      { q: 'What if the PC also idles?', a: 'Add 60 W idle for 2 hours a day and daily use becomes 0.9 + 0.12 = 1.02 kWh. That costs $0.173 a day, $63.29 a year or $5.27 a month.' },
      { q: 'Is my power supply wattage the number to use?', a: 'No. The supply rating is the maximum it can deliver. Actual draw depends on the game and your parts, so a plug-in power meter gives the best number.' },
      { q: 'Does leaving the PC on all day matter?', a: 'It can. Even 60 W idle for 16 hours is about 0.96 kWh a day, as much as a few hours of gaming. Sleep or shutdown cuts it.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Estimating appliance and home electronic energy use', url: 'https://www.energy.gov/energysaver/estimating-appliance-and-home-electronic-energy-use' },
    ],
  },
  related: ['electricity-cost', 'electricity-rate-from-bill', 'led-bulb-savings'],
  examples: [
    // gaming 300*3/1000 = 0.9; idle 60*2/1000 = 0.12; total 1.02 kWh; *0.17 = 0.1734; *365 = 63.291; /12 = 5.27425
    { values: { load: 300, hours: 3, price: 0.17, idle: 60, idleHours: 2 }, expect: { kwhDay: 1.02, daily: 0.1734, yearly: 63.291, monthly: 5.27425 }, tolerance: 1e-9 },
    // no idle: 450*4/1000 = 1.8 kWh; *0.20 = 0.36; *365 = 131.4; /12 = 10.95
    { values: { load: 450, hours: 4, price: 0.2 }, expect: { kwhDay: 1.8, daily: 0.36, yearly: 131.4, monthly: 10.95 }, tolerance: 1e-9 },
  ],
});
