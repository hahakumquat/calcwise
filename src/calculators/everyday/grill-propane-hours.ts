import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'grill-propane-hours',
  title: 'Grill Propane Cooking Hours Calculator',
  category: 'everyday',
  description: 'See how many hours of grilling a propane cylinder gives you from its weight, how full it is and your grill\'s BTU rating, plus cookouts left and cost per hour.',
  keywords: ['how long does a propane tank last on a grill', '20 lb propane tank hours', 'grill propane usage', 'bbq propane calculator', 'propane cylinder cooking time'],
  updated: '2026-11-30',
  inputs: [
    { id: 'lb', label: 'Propane in a full cylinder', type: 'number', default: 20, min: 0.1, step: 1, suffix: 'lb', info: 'Weight of the propane when full. A standard "20 lb" grill cylinder holds about 20 lb of propane.' },
    { id: 'level', label: 'How full it is now', type: 'number', default: 100, min: 0, max: 100, step: 5, suffix: '%', info: 'Share of the propane left. Use 100 for a fresh cylinder.' },
    { id: 'btu', label: 'Grill output at full power', type: 'number', default: 30000, min: 1, step: 1000, suffix: 'BTU/h', info: 'Total burner rating from the grill\'s nameplate or manual, with all burners on high.' },
    { id: 'setting', label: 'Average burner setting', type: 'number', default: 50, min: 1, max: 100, step: 5, suffix: '%', help: 'Low and medium cooking use far less than full power.', info: 'How hard the burners run on average over a cookout, as a share of full power. This is an estimate; your habits will vary.' },
    { id: 'session', label: 'Length of a cookout', type: 'number', default: 1.5, min: 0.1, step: 0.25, suffix: 'h', info: 'Hours the grill is lit in one typical cookout, including preheating.' },
    { id: 'price', label: 'Price of a full cylinder', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'What a refill or exchange costs. Used for the cost per hour.' },
    { id: 'btuLb', label: 'Energy per pound of propane', type: 'number', default: 21500, min: 1, step: 100, suffix: 'BTU', info: 'About 21,500 BTU per pound is a common approximate figure for propane (roughly 91,500 BTU per gallon).' },
  ],
  outputs: [
    { id: 'hours', label: 'Cooking hours left', format: 'number', precision: 1, suffix: 'h', primary: true, info: 'Propane left × BTU per pound ÷ (grill BTU per hour × average setting).' },
    { id: 'sessions', label: 'Cookouts left', format: 'number', precision: 0, info: 'Hours left ÷ cookout length, rounded down to whole cookouts.' },
    { id: 'lbHr', label: 'Propane used per hour', format: 'number', precision: 2, suffix: 'lb', info: 'Grill BTU per hour × setting ÷ BTU per pound.' },
    { id: 'costHr', label: 'Cost per cooking hour', format: 'currency', info: 'Price of a full cylinder ÷ hours that a full cylinder lasts.' },
  ],
  compute: (v) => {
    const lb = num(v.lb), level = num(v.level), btu = num(v.btu), set = num(v.setting), sess = num(v.session), price = num(v.price), btuLb = num(v.btuLb);
    if ([lb, level, btu, set, sess, price, btuLb].some((x) => x === null)) return { hours: null };
    if (lb! <= 0 || level! < 0 || level! > 100 || btu! <= 0 || set! <= 0 || set! > 100 || sess! <= 0 || price! < 0 || btuLb! <= 0) {
      return { hours: null, error: 'Check the inputs: sizes above 0, percentages between 0 and 100, and a price of 0 or more.' };
    }
    const burn = btu! * (set! / 100); // BTU per hour actually used
    const lbHr = burn / btuLb!;
    const left = lb! * (level! / 100);
    const hours = left / lbHr;
    const hoursFull = lb! / lbHr;
    const sessions = Math.floor(hours / sess! + 1e-9);
    const costHr = price! / hoursFull;
    return {
      hours, sessions, lbHr, costHr,
      tone: hours >= sess! ? 'ok' : 'warn',
      badge: sessions >= 1 ? `${sessions} cookout${sessions === 1 ? '' : 's'} left` : 'Less than one cookout',
      note: `At ${fmt(set!, 0)}% of ${fmt(btu!, 0)} BTU/h the grill burns about ${fmt(lbHr, 2)} lb of propane an hour, so ${fmt(left, 1)} lb lasts about ${fmt(hours, 1)} hours.`,
      chart: {
        type: 'bar',
        title: 'Hours from this cylinder at different settings',
        categories: ['25%', '50%', '75%', '100%'],
        series: [{ name: 'Hours', values: [25, 50, 75, 100].map((s) => left / ((btu! * s / 100) / btuLb!)) }],
        format: { format: 'number' },
      },
      steps: [
        `Propane left = ${fmt(lb!, 1)} lb × ${fmt(level!, 0)}% = ${fmt(left, 2)} lb`,
        `Burn rate = ${fmt(btu!, 0)} BTU/h × ${fmt(set!, 0)}% ÷ ${fmt(btuLb!, 0)} BTU/lb = ${fmt(lbHr, 3)} lb/h`,
        `Hours = ${fmt(left, 2)} ÷ ${fmt(lbHr, 3)} = ${fmt(hours, 1)} h`,
        `Cost per hour = ${money(price!)} ÷ ${fmt(hoursFull, 1)} h = ${money(costHr)}`,
      ],
    };
  },
  content: {
    formula: [
      'Burn rate (lb/h) = grill BTU/h × average setting ÷ BTU per pound',
      'Hours left = propane left (lb) ÷ burn rate',
      'Cost per hour = price of a full cylinder ÷ hours a full cylinder lasts',
    ],
    body: [
      'A propane cylinder is a fixed amount of energy, and a grill spends it at a rate set by its burners. Divide the energy in the cylinder by the energy the grill uses each hour and you get the cooking time. Enter the cylinder size, how full it is, the grill\'s BTU rating and how hard you usually run it.',
      'Example: a full 20 lb cylinder holds about 430,000 BTU (20 lb × 21,500). A 30,000 BTU/h grill run at an average of 50% burns 15,000 BTU an hour, which is about 0.70 lb of propane an hour. That gives about 28.7 hours, or 19 cookouts of 1.5 hours. At $25 for a full cylinder, the cost is about $0.87 per hour.',
      'The setting is the big unknown. Searing on high uses far more than low-and-slow cooking, and wind and cold weather push it up. Treat the answer as a guide and keep a spare cylinder if running out would be a problem. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How long does a 20 lb propane tank last on a grill?', a: 'With a 30,000 BTU/h grill at an average 50% setting, a full 20 lb cylinder lasts about 28.7 hours. At full power the same grill would use it in about 14.3 hours.' },
      { q: 'How many cookouts is that?', a: 'At 1.5 hours per cookout, 28.7 hours is 19 whole cookouts.' },
      { q: 'How much propane does the grill use per hour?', a: '30,000 BTU/h × 50% ÷ 21,500 BTU per pound is about 0.70 lb an hour.' },
      { q: 'What does it cost per hour?', a: 'A $25 cylinder that lasts 28.7 hours costs about $0.87 per hour of cooking.' },
    ],
  },
  related: ['fuel-tank-runtime', 'heating-fuel-cost', 'cook-appliance-cost', 'party-ice-needed'],
  examples: [
    // burn = 30000*0.5 = 15000 BTU/h; lb/h = 15000/21500 = 0.697674; hours = 20/0.697674 = 28.6667 (=430000/15000); sessions floor(28.667/1.5=19.11)=19; cost/h = 25/28.6667 = 0.872093
    { values: { lb: 20, level: 100, btu: 30000, setting: 50, session: 1.5, price: 25, btuLb: 21500 }, expect: { hours: 430000 / 15000, sessions: 19, lbHr: 15000 / 21500, costHr: 25 / (430000 / 15000) }, tolerance: 1e-9 },
    // 40% left: 8 lb*21500 = 172000; at 100% of 40000 BTU/h -> 4.3 h; sessions floor(4.3/2)=2
    { values: { lb: 20, level: 40, btu: 40000, setting: 100, session: 2, price: 20, btuLb: 21500 }, expect: { hours: 4.3, sessions: 2 }, tolerance: 1e-9 },
  ],
});
