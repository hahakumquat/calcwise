import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const BOTTLE_OZ = 25.36; // 750 mL in US fluid ounces

export default defineCalculator({
  slug: 'eggnog-servings',
  title: 'Eggnog Servings Calculator for a Party',
  category: 'food',
  description: 'How much eggnog should you buy for a holiday party? Enter guests, how many drink it and the glass size to get cartons, total cost and the spirits to add.',
  keywords: ['how much eggnog per person', 'how much eggnog for a party', 'eggnog servings per carton', 'how much rum for eggnog', 'eggnog quantity calculator'],
  updated: '2026-11-30',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 20, min: 1, step: 1, info: 'Total people at the party.' },
    { id: 'share', label: 'Share who will have eggnog', type: 'number', suffix: '%', default: 70, min: 0, max: 100, step: 5, info: 'Eggnog is not for everyone. 50 to 80 percent is common.' },
    { id: 'glasses', label: 'Glasses per drinker', type: 'number', default: 1.5, min: 0.5, step: 0.5, info: 'A short party is about 1, a long one 2 or more.' },
    { id: 'glassOz', label: 'Glass size', type: 'number', suffix: 'fl oz', default: 4, min: 1, step: 0.5, info: 'Eggnog is rich, so a 4 fl oz serving is typical.' },
    { id: 'cartonOz', label: 'Carton size', type: 'number', suffix: 'fl oz', default: 64, min: 8, step: 8, info: 'A half gallon is 64 fl oz, a quart is 32.' },
    { id: 'cartonPrice', label: 'Price per carton', type: 'number', prefix: '$', default: 5.5, min: 0, step: 0.25, info: 'Price of one carton.' },
    { id: 'spiritOz', label: 'Spirits added per glass', type: 'number', suffix: 'fl oz', default: 1, min: 0, step: 0.25, info: 'Optional. Rum, bourbon or brandy poured per glass, on top of the eggnog. Use 0 for none.' },
  ],
  outputs: [
    { id: 'cartons', label: 'Cartons to buy', format: 'integer', primary: true, info: 'Total eggnog ÷ carton size, rounded up.' },
    { id: 'glassesTotal', label: 'Glasses poured', format: 'number', precision: 1, info: 'Guests × share × glasses per drinker.' },
    { id: 'totalOz', label: 'Eggnog needed', format: 'number', precision: 1, suffix: 'fl oz', info: 'Glasses × glass size.' },
    { id: 'cost', label: 'Eggnog cost', format: 'currency', info: 'Cartons × price per carton.' },
    { id: 'spiritTotal', label: 'Spirits needed', format: 'number', precision: 1, suffix: 'fl oz', info: 'Glasses × spirits per glass.' },
    { id: 'bottles', label: '750 mL bottles of spirits', format: 'integer', info: 'Spirits needed ÷ 25.36 fl oz, rounded up.' },
  ],
  compute: (v) => {
    const g = num(v.guests), s = num(v.share), gl = num(v.glasses), oz = num(v.glassOz), c = num(v.cartonOz), p = num(v.cartonPrice), sp = num(v.spiritOz);
    if ([g, s, gl, oz, c, p, sp].some((x) => x === null)) return { cartons: null };
    if (g! < 1 || s! < 0 || s! > 100 || gl! <= 0 || oz! <= 0 || c! <= 0 || p! < 0 || sp! < 0) return { cartons: null, error: 'Enter at least 1 guest, a share from 0 to 100 and sizes above 0.' };
    const glassesTotal = g! * (s! / 100) * gl!;
    const totalOz = glassesTotal * oz!;
    const cartons = Math.ceil(totalOz / c! - 1e-9);
    const cost = cartons * p!;
    const spiritTotal = glassesTotal * sp!;
    const bottles = Math.ceil(spiritTotal / BOTTLE_OZ - 1e-9);
    return {
      cartons,
      glassesTotal,
      totalOz,
      cost,
      spiritTotal,
      bottles,
      tone: 'ok',
      badge: `${cartons} carton${cartons === 1 ? '' : 's'} of eggnog`,
      chart: {
        type: 'bar',
        title: 'Eggnog needed vs bought (fl oz)',
        categories: ['Needed', 'Bought'],
        series: [{ name: 'Fluid ounces', values: [+totalOz.toFixed(2), +(cartons * c!).toFixed(2)] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Glasses = ${fmt(g!)} guests × ${fmt(s!)}% × ${fmt(gl!)} = ${fmt(+glassesTotal.toFixed(3))}`,
        `Eggnog = ${fmt(+glassesTotal.toFixed(3))} × ${fmt(oz!)} fl oz = ${fmt(+totalOz.toFixed(2))} fl oz`,
        `Cartons = ${fmt(+totalOz.toFixed(2))} ÷ ${fmt(c!)} = ${fmt(+(totalOz / c!).toFixed(2))}, rounded up to ${cartons}`,
        `Cost = ${cartons} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
        `Spirits = ${fmt(+glassesTotal.toFixed(3))} × ${fmt(sp!)} fl oz = ${fmt(+spiritTotal.toFixed(2))} fl oz, which is ${bottles} bottle${bottles === 1 ? '' : 's'} of 25.36 fl oz`,
      ],
      note: 'Homemade or store-bought eggnog keeps only a few days in the fridge. If you serve spirits, offer a non-alcoholic option and plan rides home.',
    };
  },
  content: {
    formula: [
      'Glasses = guests × share who drink it × glasses each',
      'Eggnog = glasses × glass size',
      'Cartons = eggnog ÷ carton size, rounded up',
      'Spirits = glasses × spirits per glass; a 750 mL bottle is 25.36 fl oz',
    ],
    body: [
      'Eggnog is thick and sweet, so people pour small glasses and not everyone wants any. Start with how many guests will actually drink it, then how many glasses each, and the calculator turns that into cartons and cost.',
      'If you add rum, bourbon or brandy, set the amount per glass and it works out the spirits and how many 750 mL bottles that is. The spirits are added on top of the eggnog glass in this calculator.',
      'Everything runs in your browser and nothing is stored. For other party drinks see the hot chocolate batch calculator and the hot drinks for a crowd calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much eggnog for 20 guests?', a: 'If 70% drink it, 1.5 glasses each at 4 fl oz, you pour 21 glasses and need 84 fl oz. With 64 fl oz cartons that is 2 cartons, costing $11 at $5.50 each.' },
      { q: 'How much rum or bourbon do I need?', a: 'At 1 fl oz per glass, those 21 glasses use 21 fl oz of spirits. A 750 mL bottle holds 25.36 fl oz, so 1 bottle is enough.' },
      { q: 'How many servings are in a half gallon of eggnog?', a: 'A half gallon is 64 fl oz, so it makes 16 glasses at 4 fl oz.' },
      { q: 'Why round up to whole cartons?', a: 'Cartons are sold whole. 84 fl oz is 1.31 cartons of 64 fl oz, so you buy 2.' },
    ],
    sources: [],
  },
  related: ['hot-chocolate-batch', 'hot-drinks-crowd', 'party-drinks', 'champagne-toast-bottles', 'batch-drink-abv'],
  examples: [
    // glasses 20*0.7*1.5 = 21; oz 21*4 = 84; 84/64 = 1.31 -> 2 cartons; cost 2*5.5 = 11; spirits 21*1 = 21; 21/25.36 -> 1 bottle
    { values: { guests: 20, share: 70, glasses: 1.5, glassOz: 4, cartonOz: 64, cartonPrice: 5.5, spiritOz: 1 }, expect: { cartons: 2, glassesTotal: 21, totalOz: 84, cost: 11, spiritTotal: 21, bottles: 1 }, tolerance: 1e-6 },
    // 10*1.0*1 = 10 glasses; 10*6 = 60 oz; 60/32 = 1.875 -> 2; cost 2*4 = 8; no spirits -> 0 bottles
    { values: { guests: 10, share: 100, glasses: 1, glassOz: 6, cartonOz: 32, cartonPrice: 4, spiritOz: 0 }, expect: { cartons: 2, glassesTotal: 10, totalOz: 60, cost: 8, spiritTotal: 0, bottles: 0 }, tolerance: 1e-6 },
  ],
});
