import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const LB_PER_TON = 2000;

export default defineCalculator({
  slug: 'pellet-stove-cost',
  title: 'Pellet Stove Cost Calculator',
  category: 'everyday',
  description: 'Work out what a pellet stove costs to run per day, week and heating season from the bags you burn and the price per bag, plus the tons of pellets you will need.',
  keywords: ['pellet stove cost calculator', 'how many bags of pellets per season', 'pellet stove cost per day', 'wood pellet cost per ton', 'how many pellets does a stove use'],
  updated: '2026-11-30',
  inputs: [
    { id: 'bags', label: 'Bags burned per day', type: 'number', default: 2, min: 0, step: 0.25, suffix: 'bags', info: 'Average bags burned on a heating day. Many stoves use 1 to 3 bags on a cold day; check your own use.' },
    { id: 'price', label: 'Price per bag', type: 'number', prefix: '$', default: 7.5, min: 0, step: 0.25, info: 'What you pay for one bag of pellets.' },
    { id: 'bagLb', label: 'Bag size', type: 'number', default: 40, min: 1, step: 1, suffix: 'lb', info: 'Weight of one bag. 40 lb is the usual size.' },
    { id: 'days', label: 'Heating days per season', type: 'number', default: 90, min: 0, max: 366, step: 1, suffix: 'days', info: 'Days you run the stove each winter.' },
  ],
  outputs: [
    { id: 'season', label: 'Cost per season', format: 'currency', primary: true, info: 'Bags per day × price per bag × heating days.' },
    { id: 'perDay', label: 'Cost per day', format: 'currency', info: 'Bags per day × price per bag.' },
    { id: 'bagsTotal', label: 'Bags per season', format: 'number', precision: 0, suffix: 'bags', info: 'Bags per day × heating days, rounded up to whole bags.' },
    { id: 'tons', label: 'Pellets per season', format: 'number', precision: 2, suffix: 'tons', info: 'Bags per day × days × bag size ÷ 2,000 lb.' },
    { id: 'perTon', label: 'Price per ton', format: 'currency', info: 'Price per bag ÷ bag size × 2,000 lb. Handy for comparing with a bulk delivery quote.' },
  ],
  compute: (v) => {
    const b = num(v.bags), p = num(v.price), lb = num(v.bagLb), d = num(v.days);
    if ([b, p, lb, d].some((x) => x === null)) return { season: null };
    if (b! < 0 || p! < 0 || lb! <= 0 || d! < 0) return { season: null, error: 'Enter amounts of 0 or more, and a bag size above 0.' };
    const perDay = b! * p!;
    const season = perDay * d!;
    const bagsRaw = b! * d!;
    const bagsTotal = Math.ceil(bagsRaw - 1e-9);
    const tons = (bagsRaw * lb!) / LB_PER_TON;
    const perTon = (p! / lb!) * LB_PER_TON;
    return {
      season, perDay, bagsTotal, tons, perTon,
      tone: 'ok',
      badge: `${money(perDay)} per heating day`,
      note: `Burning ${fmt(b!, 2)} bags a day at ${money(p!)} a bag costs ${money(perDay)} a day. Over ${fmt(d!, 0)} days that is ${money(season)} and about ${fmt(tons, 2)} tons of pellets.`,
      chart: {
        type: 'bar',
        title: 'Cost by period',
        categories: ['Day', 'Week', '30 days'],
        series: [{ name: 'Cost', values: [perDay, perDay * 7, perDay * 30] }],
        format: { format: 'currency' },
      },
      steps: [
        `Per day = ${fmt(b!, 2)} bags × ${money(p!)} = ${money(perDay)}`,
        `Season = ${money(perDay)} × ${fmt(d!, 0)} days = ${money(season)}`,
        `Tons = ${fmt(bagsRaw, 1)} bags × ${fmt(lb!, 0)} lb ÷ 2,000 = ${fmt(tons, 2)}`,
        `Per ton = ${money(p!)} ÷ ${fmt(lb!, 0)} lb × 2,000 = ${money(perTon)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per day = bags per day × price per bag',
      'Cost per season = cost per day × heating days',
      'Tons = bags per day × days × bag size (lb) ÷ 2,000',
      'Price per ton = price per bag ÷ bag size (lb) × 2,000',
    ],
    body: [
      'A pellet stove burns a fairly steady number of bags on a cold day, so the running cost is simple multiplication. Enter the bags you burn, what a bag costs and how many days you run the stove, and you get the cost per day and per season, plus the tons you would need to buy.',
      'Example: 2 bags a day at $7.50 a bag is $15 a day. Over 90 heating days that is $1,350, which is 180 bags or 3.6 tons of pellets. The same bag price works out to $375 a ton, which you can compare with a bulk delivery quote.',
      'Real use swings with the weather, the stove setting and how well the house holds heat, so treat the season figure as an estimate. It leaves out electricity for the stove fan and auger, and upkeep. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does it cost to run a pellet stove for a season?', a: 'With 2 bags a day at $7.50 and 90 heating days, it is 2 × $7.50 × 90 = $1,350. Change the inputs to match your own use.' },
      { q: 'How many bags of pellets is that?', a: '2 bags a day over 90 days is 180 bags. At 40 lb a bag that is 7,200 lb, or 3.6 tons.' },
      { q: 'What is the price per ton?', a: 'A $7.50 bag of 40 lb is $0.1875 a pound, which is $375 a ton at 2,000 lb.' },
      { q: 'Does this include electricity?', a: 'No. It covers pellets only, not the small amount of power the stove uses.' },
    ],
  },
  related: ['heating-fuel-cost', 'fireplace-cost-per-hour', 'heating-cost', 'firewood-cord'],
  examples: [
    // 2*7.5 = 15/day; *90 = 1350; bags 180; lb 7200 / 2000 = 3.6 t; 7.5/40*2000 = 375
    { values: { bags: 2, price: 7.5, bagLb: 40, days: 90 }, expect: { perDay: 15, season: 1350, bagsTotal: 180, tons: 3.6, perTon: 375 }, tolerance: 1e-9 },
    // 1.5*6 = 9/day; *60 = 540; bags 90; 90*50 = 4500 lb = 2.25 t; 6/50*2000 = 240
    { values: { bags: 1.5, price: 6, bagLb: 50, days: 60 }, expect: { perDay: 9, season: 540, bagsTotal: 90, tons: 2.25, perTon: 240 }, tolerance: 1e-9 },
  ],
});
