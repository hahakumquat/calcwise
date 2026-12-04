import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'cold-wash-savings',
  title: 'Cold Water Laundry Savings Calculator',
  category: 'everyday',
  description: 'See how much electricity you save in a year by washing in cold water instead of warm, using your loads per week and your electricity rate.',
  keywords: ['does washing cold save money', 'cold water laundry savings', 'warm vs cold wash cost', 'laundry temperature energy'],
  updated: '2026-12-04',
  inputs: [
    { id: 'loads', label: 'Loads per week', type: 'number', default: 6, min: 0, step: 1, info: 'How many loads you wash in a normal week.' },
    { id: 'warm', label: 'Energy of a warm load', type: 'number', default: 0.9, min: 0, step: 0.1, suffix: 'kWh', info: 'A rough assumption. It varies by machine, so check your label or meter.' },
    { id: 'cold', label: 'Energy of a cold load', type: 'number', default: 0.1, min: 0, step: 0.1, suffix: 'kWh', info: 'A rough assumption for the motor and controls alone.' },
    { id: 'rate', label: 'Electricity rate', type: 'number', prefix: '$', default: 0.17, min: 0, step: 0.01, suffix: '/kWh', info: 'From your bill.' },
  ],
  outputs: [
    { id: 'saving', label: 'Saving per year', format: 'currency', primary: true, info: 'kWh saved × rate.' },
    { id: 'kwh', label: 'Energy saved per year', format: 'number', precision: 2, suffix: 'kWh', info: 'Loads per year × (warm − cold).' },
    { id: 'loadsYear', label: 'Loads per year', format: 'integer', info: '52 × loads per week.' },
  ],
  compute: (v) => {
    const l = num(v.loads), w = num(v.warm), c = num(v.cold), r = num(v.rate);
    if ([l, w, c, r].some((x) => x === null)) return { saving: null };
    if ((l as number) < 0 || (w as number) < 0 || (c as number) < 0 || (r as number) < 0) return { saving: null, error: 'Values cannot be negative.' };
    const L = (l as number) * 52, W = w as number, C = c as number, R = r as number;
    const kwh = L * (W - C);
    const saving = kwh * R;
    const warmCost = L * W * R, coldCost = L * C * R;
    return {
      saving, kwh, loadsYear: L,
      tone: saving > 0 ? 'good' : 'warn',
      badge: saving > 0 ? `Saves $${fmt(saving)} a year` : 'No saving at these numbers',
      note: `Warm washing costs about $${fmt(warmCost)} a year and cold about $${fmt(coldCost)}. Energy per load is an estimate, so use your own figures if you know them.`,
      chart: { type: 'bar' as const, title: 'Laundry energy cost per year', categories: ['Warm', 'Cold'], series: [{ name: 'Per year', values: [warmCost, coldCost] }], format: { format: 'currency' as const }, highlight: 1 },
      steps: [
        `Loads per year = 52 × ${fmt(l as number, 0)} = ${fmt(L, 0)}`,
        `Energy saved = ${fmt(L, 0)} × (${fmt(W, 2)} − ${fmt(C, 2)}) = ${fmt(kwh)} kWh`,
        `Saving = ${fmt(kwh)} × $${fmt(R)} = $${fmt(saving)}`,
      ],
    };
  },
  content: {
    formula: ['Loads per year = 52 × loads per week', 'kWh saved = loads per year × (warm − cold kWh)', 'Saving = kWh saved × rate'],
    body: [
      'Most of the energy a washing machine uses goes into heating the water. Switching a load from warm to cold removes that heating, so the saving scales with how many loads you wash.',
      'The kWh per load figures are assumptions you can change. They vary by machine and by how warm "warm" is, so check your machine label or a plug-in meter if you want a sharper answer. Some stains and heavily soiled items still wash better warm.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Does washing in cold water save money?', a: 'Yes, because heating water is most of a wash cycle energy. With the defaults, 312 loads a year at 0.9 kWh warm versus 0.1 kWh cold saves 249.6 kWh.' },
      { q: 'How much is that in dollars?', a: '249.6 kWh × $0.17 = $42.43 a year at the default rate.' },
      { q: 'Are the kWh per load numbers exact?', a: 'No. They are editable assumptions. Use your own machine and water heater figures if you know them.' },
      { q: 'Does it count water heated by gas?', a: 'Only through the rate. Enter an equivalent price per kWh for your fuel.' },
    ],
  },
  related: ['laundry-cost', 'dryer-balls-vs-sheets', 'laundromat-vs-own-washer', 'energy-upgrade-payback'],
  examples: [
    // loads 312; kWh 312*0.8=249.6; $ 249.6*0.17=42.432
    { values: { loads: 6, warm: 0.9, cold: 0.1, rate: 0.17 }, expect: { loadsYear: 312, kwh: 249.6, saving: 42.432 }, tolerance: 1e-3 },
  ],
});
