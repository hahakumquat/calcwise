import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'tankless-vs-tank-water-heater',
  title: 'Tankless vs Tank Water Heater Cost Calculator',
  category: 'everyday',
  description: 'Compare tankless and tank water heater lifetime cost from your own install prices, yearly energy costs and lifespans, and see the payback in years.',
  keywords: ['tankless vs tank water heater cost', 'tankless water heater payback', 'water heater lifetime cost', 'is a tankless water heater worth it', 'tank vs tankless calculator'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'tankInstall', label: 'Tank heater installed price', type: 'number', prefix: '$', default: 1200, min: 0, step: 50, info: 'Your quote for the tank heater, installed.' },
    { id: 'tankYearly', label: 'Tank heater energy cost per year', type: 'number', prefix: '$', default: 480, min: 0, step: 10, info: 'Your estimate of the yearly fuel or electric bill for hot water with a tank.' },
    { id: 'tankLife', label: 'Tank heater lifespan', type: 'number', suffix: 'years', default: 12, min: 1, step: 1, info: 'How many years you expect it to last.' },
    { id: 'tanklessInstall', label: 'Tankless heater installed price', type: 'number', prefix: '$', default: 2800, min: 0, step: 50, info: 'Your quote for the tankless heater, installed, including any venting or electrical work.' },
    { id: 'tanklessYearly', label: 'Tankless energy cost per year', type: 'number', prefix: '$', default: 360, min: 0, step: 10, info: 'Your estimate of the yearly energy bill with tankless.' },
    { id: 'tanklessLife', label: 'Tankless heater lifespan', type: 'number', suffix: 'years', default: 20, min: 1, step: 1, info: 'How many years you expect it to last.' },
  ],
  outputs: [
    { id: 'payback', label: 'Payback on the extra upfront cost', format: 'number', precision: 2, suffix: 'years', primary: true, info: 'Extra upfront cost ÷ yearly energy saving.' },
    { id: 'tankLifetime', label: 'Tank lifetime cost', format: 'currency', precision: 0, info: 'Install + yearly energy × lifespan.' },
    { id: 'tanklessLifetime', label: 'Tankless lifetime cost', format: 'currency', precision: 0, info: 'Install + yearly energy × lifespan.' },
    { id: 'tankPerYear', label: 'Tank cost per year of life', format: 'currency', precision: 2, info: 'Lifetime cost ÷ lifespan.' },
    { id: 'tanklessPerYear', label: 'Tankless cost per year of life', format: 'currency', precision: 2, info: 'Lifetime cost ÷ lifespan.' },
    { id: 'yearlySaving', label: 'Yearly energy saving', format: 'currency', precision: 0, info: 'Tank yearly energy − tankless yearly energy.' },
    { id: 'extraUpfront', label: 'Extra upfront cost of tankless', format: 'currency', precision: 0, info: 'Tankless install − tank install.' },
  ],
  compute: (v) => {
    const ti = num(v.tankInstall), ty = num(v.tankYearly), tl = num(v.tankLife);
    const li = num(v.tanklessInstall), ly = num(v.tanklessYearly), ll = num(v.tanklessLife);
    if (ti === null || ty === null || tl === null || li === null || ly === null || ll === null) return { payback: null };
    if (ti < 0 || ty < 0 || li < 0 || ly < 0 || tl <= 0 || ll <= 0) return { payback: null };
    const tankLifetime = ti + ty * tl;
    const tanklessLifetime = li + ly * ll;
    const tankPerYear = tankLifetime / tl;
    const tanklessPerYear = tanklessLifetime / ll;
    const yearlySaving = ty - ly;
    const extraUpfront = li - ti;
    let payback: number | null = null;
    let msg: string;
    let tone: 'good' | 'ok' | 'warn' = 'ok';
    let badge: string;
    if (extraUpfront <= 0) {
      msg = `Tankless costs ${money(Math.abs(extraUpfront))} ${extraUpfront === 0 ? 'the same' : 'less'} upfront, so there is nothing to pay back.`;
      badge = 'No extra upfront cost';
      tone = 'good';
    } else if (yearlySaving <= 0) {
      msg = `Tankless costs ${money(extraUpfront)} more upfront and saves nothing a year on energy (${money(yearlySaving)}), so it never pays back on energy alone.`;
      badge = 'Never pays back';
      tone = 'warn';
    } else {
      payback = extraUpfront / yearlySaving;
      msg = `Tankless costs ${money(extraUpfront)} more upfront and saves ${money(yearlySaving)} a year, so it pays back in ${fmt(payback)} years.`;
      badge = `${fmt(payback)} years`;
      tone = payback <= Math.min(tl, ll) ? 'good' : 'ok';
    }
    const cheaper = tanklessPerYear < tankPerYear ? 'Tankless' : tanklessPerYear > tankPerYear ? 'Tank' : 'Neither';
    return {
      payback,
      tankLifetime,
      tanklessLifetime,
      tankPerYear,
      tanklessPerYear,
      yearlySaving,
      extraUpfront,
      tone,
      badge,
      note: `${msg} Per year of life, the tank heater costs ${money(tankPerYear)} and tankless costs ${money(tanklessPerYear)}${cheaper === 'Neither' ? ', the same' : `, so ${cheaper.toLowerCase()} is cheaper per year`}. Prices are the ones you entered; this ignores repairs, maintenance and price changes.`,
      chart: {
        type: 'bar' as const,
        title: 'Cost per year of life',
        categories: ['Tank', 'Tankless'],
        series: [{ name: 'Cost per year', values: [tankPerYear, tanklessPerYear] }],
        format: CURRENCY,
        highlight: tanklessPerYear < tankPerYear ? 1 : 0,
      },
      steps: [
        `Tank lifetime = ${money(ti)} + ${money(ty)} × ${fmt(tl, 1)} = ${money(tankLifetime)} (${money(tankPerYear)} a year)`,
        `Tankless lifetime = ${money(li)} + ${money(ly)} × ${fmt(ll, 1)} = ${money(tanklessLifetime)} (${money(tanklessPerYear)} a year)`,
        `Yearly saving = ${money(ty)} − ${money(ly)} = ${money(yearlySaving)}; extra upfront = ${money(li)} − ${money(ti)} = ${money(extraUpfront)}`,
        payback === null ? msg : `Payback = ${money(extraUpfront)} ÷ ${money(yearlySaving)} = ${fmt(payback)} years`,
      ],
    };
  },
  content: {
    formula: [
      'Lifetime cost = install price + yearly energy cost × lifespan',
      'Cost per year = lifetime cost ÷ lifespan',
      'Payback (years) = (tankless install − tank install) ÷ (tank yearly energy − tankless yearly energy)',
    ],
    body: [
      'A tankless heater usually costs more to buy and install, and may save on energy and last longer. This tool does not assume any of that. You enter your own quotes, energy estimates and lifespans, and it does the arithmetic.',
      'Two views help. Payback asks how many years of energy savings cover the extra upfront cost. Cost per year spreads each heater’s total cost over its own lifespan, which matters when the two last different lengths of time.',
      'Example with the defaults: the tank costs 1,200 + 480 × 12 = 6,960 over 12 years, which is 580.00 a year. The tankless costs 2,800 + 360 × 20 = 10,000 over 20 years, which is 500.00 a year. It saves 120 a year on energy and costs 1,600 more upfront, so payback is 1,600 ÷ 120 = 13.33 years.',
      'If tankless does not save on energy, or does not cost more upfront, payback is not a meaningful number, and the tool says so instead. It ignores repairs, maintenance, financing, rebates and changing energy prices. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the payback with the default numbers?', a: 'The extra upfront cost is 1,600 and the yearly energy saving is 120, so payback is 1,600 ÷ 120 = 13.33 years.' },
      { q: 'Which is cheaper per year of life with the defaults?', a: 'The tank heater works out to 580.00 a year and the tankless to 500.00 a year, so tankless is cheaper per year by 80.00.' },
      { q: 'What if the tankless saves no energy?', a: 'Then the extra upfront cost is never earned back through energy, and the tool shows "Never pays back" instead of a number of years.' },
      { q: 'Why compare cost per year instead of total cost?', a: 'The heaters last different lengths of time. Dividing by lifespan puts them on the same footing.' },
      { q: 'Where do I get the numbers?', a: 'Use installer quotes for the prices and your own bills for the energy costs. The tool makes no claim about typical costs.' },
    ],
    sources: [],
  },
  related: ['water-heater-cost', 'payback-period', 'energy-upgrade-payback', 'hybrid-vs-gas-payback'],
  examples: [
    // tank 1200+480*12=6960 (580/yr); tankless 2800+360*20=10000 (500/yr); saving 120; extra 1600; payback 1600/120=13.3333
    { values: { tankInstall: 1200, tankYearly: 480, tankLife: 12, tanklessInstall: 2800, tanklessYearly: 360, tanklessLife: 20 }, expect: { tankLifetime: 6960, tanklessLifetime: 10000, tankPerYear: 580, tanklessPerYear: 500, yearlySaving: 120, extraUpfront: 1600, payback: 13.3333 }, tolerance: 0.01 },
    // edge: tankless saves nothing (400 vs 400): payback null, saving 0, extra 1000; tank 1000+400*10=5000 (500/yr), tankless 2000+400*10=6000 (600/yr)
    { values: { tankInstall: 1000, tankYearly: 400, tankLife: 10, tanklessInstall: 2000, tanklessYearly: 400, tanklessLife: 10 }, expect: { tankLifetime: 5000, tanklessLifetime: 6000, tankPerYear: 500, tanklessPerYear: 600, yearlySaving: 0, extraUpfront: 1000 }, tolerance: 0.01 },
  ],
});
