import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'rotisserie-chicken-value',
  title: 'Rotisserie Chicken vs Raw Calculator',
  category: 'food',
  description: 'Is a rotisserie chicken a good deal? Compare the cost per pound of edible meat with roasting a raw whole chicken, including energy and your time.',
  keywords: ['rotisserie chicken vs raw chicken', 'is rotisserie chicken a good deal', 'rotisserie chicken cost per pound of meat', 'cheaper to roast your own chicken', 'costco rotisserie chicken value'],
  updated: '2026-12-11',
  inputs: [
    { id: 'rotiPrice', label: 'Rotisserie chicken price', type: 'number', prefix: '$', default: 6.99, min: 0, step: 0.25, info: 'Shelf price of one cooked chicken.' },
    { id: 'rotiWeight', label: 'Rotisserie chicken weight', type: 'number', suffix: 'lb', default: 2, min: 0.1, step: 0.1, info: 'Weight of the cooked bird as sold.' },
    { id: 'rotiYield', label: 'Meat yield of the rotisserie chicken', type: 'number', suffix: '%', default: 55, min: 1, max: 100, step: 1, info: 'Share of that weight you actually eat as meat. Weigh the picked meat once to find your own figure.' },
    { id: 'rawPrice', label: 'Raw whole chicken price', type: 'number', prefix: '$', suffix: '/lb', default: 1.89, min: 0, step: 0.05, info: 'Price per pound of an uncooked whole chicken.' },
    { id: 'rawWeight', label: 'Raw chicken weight', type: 'number', suffix: 'lb', default: 5, min: 0.1, step: 0.1, info: 'Weight of the raw bird.' },
    { id: 'rawYield', label: 'Meat yield of the raw chicken', type: 'number', suffix: '%', default: 40, min: 1, max: 100, step: 1, info: 'Share of the raw weight left as cooked meat. Raw birds lose water and fat in the oven, so this is lower than for a cooked bird.' },
    { id: 'energy', label: 'Cooking energy', type: 'number', prefix: '$', default: 0.6, min: 0, step: 0.1, info: 'Cost of the electricity or gas to roast it.' },
    { id: 'minutes', label: 'Your cooking time', type: 'number', suffix: 'min', default: 20, min: 0, step: 5, info: 'Hands-on minutes to prep, roast-tend and clean up.' },
    { id: 'timeValue', label: 'Value of your time', type: 'number', prefix: '$', suffix: '/hour', default: 15, min: 0, step: 1, info: 'Set to 0 to compare food cost only.' },
  ],
  outputs: [
    { id: 'rotiPerLb', label: 'Rotisserie cost per lb of meat', format: 'currency', primary: true, info: 'Rotisserie price ÷ (weight × meat yield).' },
    { id: 'rawPerLb', label: 'Raw cost per lb of meat', format: 'currency', info: 'Raw chicken price + energy + your time, divided by the meat it yields.' },
    { id: 'saving', label: 'Saving per lb with the cheaper option', format: 'currency', info: 'The difference between the two cost-per-pound figures.' },
    { id: 'rawNoTime', label: 'Raw cost per lb without your time', format: 'currency', info: 'Raw chicken plus energy only, divided by the meat it yields.' },
    { id: 'rotiMeat', label: 'Meat from the rotisserie chicken', format: 'number', precision: 2, suffix: 'lb', info: 'Weight × meat yield.' },
    { id: 'rawMeat', label: 'Meat from the raw chicken', format: 'number', precision: 2, suffix: 'lb', info: 'Raw weight × meat yield.' },
  ],
  compute: (v) => {
    const rotiPrice = num(v.rotiPrice);
    const rotiWeight = num(v.rotiWeight);
    const rotiYield = num(v.rotiYield);
    const rawPrice = num(v.rawPrice);
    const rawWeight = num(v.rawWeight);
    const rawYield = num(v.rawYield);
    const energy = num(v.energy);
    const minutes = num(v.minutes);
    const timeValue = num(v.timeValue);
    if ([rotiPrice, rotiWeight, rotiYield, rawPrice, rawWeight, rawYield, energy, minutes, timeValue].some((x) => x === null)) return { rotiPerLb: null };
    if (rotiPrice! < 0 || rotiWeight! <= 0 || rotiYield! <= 0 || rotiYield! > 100 || rawPrice! < 0 || rawWeight! <= 0 || rawYield! <= 0 || rawYield! > 100 || energy! < 0 || minutes! < 0 || timeValue! < 0) {
      return { rotiPerLb: null, error: 'Enter weights and yields above 0 (yields up to 100%) and costs of 0 or more.' };
    }
    const rotiMeat = rotiWeight! * (rotiYield! / 100);
    const rotiPerLb = rotiPrice! / rotiMeat;
    const timeCost = (minutes! / 60) * timeValue!;
    const rawFood = rawWeight! * rawPrice! + energy!;
    const rawCost = rawFood + timeCost;
    const rawMeat = rawWeight! * (rawYield! / 100);
    const rawPerLb = rawCost / rawMeat;
    const rawNoTime = rawFood / rawMeat;
    const diff = rawPerLb - rotiPerLb;
    const tie = Math.abs(diff) < 0.005;
    const rotiWins = diff > 0;
    const saving = Math.abs(diff);
    return {
      rotiPerLb,
      rawPerLb,
      saving,
      rawNoTime,
      rotiMeat,
      rawMeat,
      tone: tie ? ('ok' as const) : rotiWins ? ('good' as const) : ('warn' as const),
      badge: tie ? 'About equal' : rotiWins ? 'Rotisserie is cheaper' : 'Raw is cheaper',
      note: tie
        ? `Both come to about $${fmt(rotiPerLb, 2)} per pound of meat.`
        : `${rotiWins ? 'The rotisserie chicken' : 'Roasting your own'} is cheaper by $${fmt(saving, 2)} per pound of meat: $${fmt(rotiPerLb, 2)} for rotisserie against $${fmt(rawPerLb, 2)} for raw. Without counting your time the raw bird is $${fmt(rawNoTime, 2)} per pound. Yields are your own assumptions.`,
      chart: {
        type: 'bar',
        title: 'Cost per pound of cooked meat',
        categories: ['Rotisserie', 'Raw, with time', 'Raw, no time'],
        series: [{ name: 'Per lb', values: [rotiPerLb, rawPerLb, rawNoTime] }],
        format: { format: 'currency' },
        highlight: rotiWins ? 0 : 2,
      },
      steps: [
        `Rotisserie meat = ${fmt(rotiWeight!, 2)} lb × ${fmt(rotiYield!, 1)}% = ${fmt(rotiMeat, 2)} lb`,
        `Rotisserie per lb = $${fmt(rotiPrice!, 2)} ÷ ${fmt(rotiMeat, 2)} = $${fmt(rotiPerLb, 2)}`,
        `Raw cost = ${fmt(rawWeight!, 2)} × $${fmt(rawPrice!, 2)} + $${fmt(energy!, 2)} + ${fmt(minutes!, 0)} ÷ 60 × $${fmt(timeValue!, 2)} = $${fmt(rawCost, 2)}`,
        `Raw meat = ${fmt(rawWeight!, 2)} lb × ${fmt(rawYield!, 1)}% = ${fmt(rawMeat, 2)} lb`,
        `Raw per lb = $${fmt(rawCost, 2)} ÷ ${fmt(rawMeat, 2)} = $${fmt(rawPerLb, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Rotisserie cost per lb = price ÷ (weight × meat yield)',
      'Raw cost = weight × price per lb + cooking energy + minutes ÷ 60 × value of your time',
      'Raw cost per lb = raw cost ÷ (raw weight × meat yield)',
    ],
    body: [
      'A rotisserie chicken often costs less than the sticker suggests, but you do not eat the whole bird. This calculator compares the cost per pound of edible meat from a rotisserie chicken with a raw whole chicken you roast yourself, so a heavy raw bird and a small cooked one can be compared fairly.',
      'Meat yield is the number to get right. A raw bird loses water and fat as it cooks, and bones and skin do not count as meat. The defaults of 55% for a cooked bird and 40% for a raw one are assumptions, so weigh your own picked meat once and replace them.',
      'Your time is optional. Set its value to 0 to compare food cost only, which is usually when roasting your own wins. Bones for stock are not valued here, and a loss-leader price on rotisserie chickens will change the answer, so edit the price to match your store.',
    ],
    faq: [
      { q: 'Where do the meat yields come from?', a: 'They are assumptions, not measured facts. Weigh a bird before cooking and the picked meat afterwards to find your own figure, then enter it.' },
      { q: 'Are bones for stock counted?', a: 'No. Bones and carcass for stock are not given a value here. If you always make stock, that is a small extra point in favour of either option.' },
      { q: 'Does a sale price change the answer?', a: 'Yes. Store loss-leader prices on either bird move the result, so enter the price you actually pay.' },
      { q: 'What do the default numbers give?', a: 'A $6.99 rotisserie chicken of 2 lb at 55% yields 1.10 lb of meat, or $6.35 per lb. A 5 lb raw bird at $1.89 per lb plus $0.60 energy and 20 minutes at $15 an hour costs $15.05 and yields 2.00 lb, or $7.53 per lb ($5.03 without your time). The rotisserie chicken is cheaper by about $1.17 per lb.' },
    ],
  },
  related: ['meal-prep-containers', 'eating-out-cost', 'roast-cooking-time'],
  examples: [
    // roti meat 2×0.55=1.1; 6.99÷1.1=6.354545; raw food 5×1.89+0.6=10.05; time 20÷60×15=5; raw cost 15.05; raw meat 5×0.4=2; 15.05÷2=7.525; no time 10.05÷2=5.025; saving 7.525−6.354545=1.170455
    { values: { rotiPrice: 6.99, rotiWeight: 2, rotiYield: 55, rawPrice: 1.89, rawWeight: 5, rawYield: 40, energy: 0.6, minutes: 20, timeValue: 15 }, expect: { rotiMeat: 1.1, rotiPerLb: 6.354545455, rawMeat: 2, rawPerLb: 7.525, rawNoTime: 5.025, saving: 1.170454545 }, tolerance: 1e-6 },
    // time value 0: raw 10.05÷2=5.025 beats 6.354545; saving 1.329545
    { values: { rotiPrice: 6.99, rotiWeight: 2, rotiYield: 55, rawPrice: 1.89, rawWeight: 5, rawYield: 40, energy: 0.6, minutes: 20, timeValue: 0 }, expect: { rawPerLb: 5.025, saving: 1.329545455 }, tolerance: 1e-6 },
    // free rotisserie: 0 per lb; raw 4×2=8+0+0=8; meat 4×0.5=2 → 4 per lb; saving 4
    { values: { rotiPrice: 0, rotiWeight: 3, rotiYield: 50, rawPrice: 2, rawWeight: 4, rawYield: 50, energy: 0, minutes: 0, timeValue: 0 }, expect: { rotiPerLb: 0, rawPerLb: 4, saving: 4 }, tolerance: 1e-6 },
  ],
});
