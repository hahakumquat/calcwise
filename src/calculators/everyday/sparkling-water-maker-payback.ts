import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sparkling-water-maker-payback',
  title: 'Sparkling Water Maker Payback Calculator',
  category: 'everyday',
  description: 'Sparkling water maker vs cans: see your cost per litre at home, weeks until the maker pays for itself and your first-year saving, using your own prices.',
  keywords: ['sparkling water maker payback', 'is a sodastream worth it', 'soda maker vs cans', 'seltzer maker cost per litre', 'sparkling water savings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'cans', label: 'Cans a week', type: 'number', default: 14, min: 0, step: 1, info: 'How many cans of sparkling water or soda you drink each week.' },
    { id: 'canPrice', label: 'Price per can', type: 'number', prefix: '$', default: 0.75, min: 0, step: 0.05, info: 'What one can costs you.' },
    { id: 'canMl', label: 'Can size', type: 'number', suffix: 'ml', default: 355, min: 1, step: 5, info: 'Volume of one can in millilitres.' },
    { id: 'maker', label: 'Maker price', type: 'number', prefix: '$', default: 90, min: 0, step: 5, info: 'What the sparkling water maker costs.' },
    { id: 'cylinder', label: 'CO2 cylinder price', type: 'number', prefix: '$', default: 18, min: 0, step: 1, info: 'What a refill or exchange of the CO2 cylinder costs.' },
    { id: 'litres', label: 'Litres per cylinder', type: 'number', suffix: 'L', default: 60, min: 1, step: 5, info: 'Take this from the maker or cylinder pack. Yours may differ.' },
    { id: 'flavour', label: 'Flavour cost per litre', type: 'number', prefix: '$', default: 0.15, min: 0, step: 0.05, info: 'Syrup, drops or fruit you add. Use 0 for plain.' },
  ],
  outputs: [
    { id: 'payWeeks', label: 'Weeks to pay back', format: 'number', precision: 1, suffix: 'weeks', primary: true, info: 'Maker price ÷ saving per week.' },
    { id: 'perLitre', label: 'Home cost per litre', format: 'currency', precision: 2, info: 'Cylinder ÷ litres per cylinder + flavour.' },
    { id: 'savingWeek', label: 'Saving a week', format: 'currency', info: 'Cans cost a week − home cost a week.' },
    { id: 'savingYear', label: 'Saving a year', format: 'currency', info: 'Saving a week × 52.' },
    { id: 'net1', label: 'First-year net saving', format: 'currency', info: 'Saving a year − maker price.' },
  ],
  compute: (v) => {
    const c = num(v.cans), cp = num(v.canPrice), ml = num(v.canMl), m = num(v.maker), cy = num(v.cylinder), l = num(v.litres), f = num(v.flavour);
    if ([c, cp, ml, m, cy, l, f].some((x) => x === null)) return { payWeeks: null };
    if (c! < 0 || cp! < 0 || ml! <= 0 || m! < 0 || cy! < 0 || l! <= 0 || f! < 0) return { payWeeks: null, error: 'Enter can size and litres per cylinder above 0, and everything else as 0 or more.' };
    const litresWeek = c! * ml! / 1000;
    const perLitre = cy! / l! + f!;
    const homeWeek = litresWeek * perLitre;
    const cansWeek = c! * cp!;
    const savingWeek = cansWeek - homeWeek;
    if (savingWeek <= 0) return { payWeeks: null, error: `Never pays back: making it at home costs $${fmt(+homeWeek.toFixed(2))} a week, no less than cans at $${fmt(+cansWeek.toFixed(2))}.` };
    const payWeeks = m! / savingWeek;
    const savingYear = savingWeek * 52;
    const net1 = savingYear - m!;
    return {
      payWeeks,
      perLitre,
      savingWeek,
      savingYear,
      net1,
      tone: net1 >= 0 ? 'good' : 'warn',
      badge: net1 >= 0 ? `Saves $${fmt(+net1.toFixed(2))} in year one` : `Not paid back in year one`,
      chart: {
        type: 'bar',
        title: 'First-year cost',
        categories: ['Cans', 'Maker at home'],
        series: [{ name: 'Dollars', values: [+(cansWeek * 52).toFixed(2), +(homeWeek * 52 + m!).toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Litres a week = ${fmt(c!)} × ${fmt(ml!)} ml ÷ 1000 = ${fmt(+litresWeek.toFixed(2))} L`,
        `Home cost per litre = $${fmt(cy!)} ÷ ${fmt(l!)} + $${fmt(f!)} = $${fmt(+perLitre.toFixed(4))}`,
        `Home a week = ${fmt(+litresWeek.toFixed(2))} × $${fmt(+perLitre.toFixed(4))} = $${fmt(+homeWeek.toFixed(2))}`,
        `Cans a week = ${fmt(c!)} × $${fmt(cp!)} = $${fmt(+cansWeek.toFixed(2))}`,
        `Weeks to pay back = $${fmt(m!)} ÷ $${fmt(+savingWeek.toFixed(2))} = ${fmt(+payWeeks.toFixed(1))}`,
      ],
      note: 'Litres per cylinder varies with the maker and how fizzy you like it, so check the pack. Tap water and electricity are ignored, and refills may not be sold near you.',
    };
  },
  content: {
    formula: [
      'Litres a week = cans a week × can size in ml ÷ 1000',
      'Home cost per litre = cylinder price ÷ litres per cylinder + flavour cost per litre',
      'Saving a week = cans cost a week − home cost a week',
      'Weeks to pay back = maker price ÷ saving a week',
    ],
    body: [
      'A sparkling water maker costs more up front, then makes fizzy water for a few cents a litre plus any flavour. This calculator converts your weekly cans into litres, prices the same volume at home and shows when the maker pays for itself.',
      'It is a handy check if you are trying to cut back on soda, as in a dry month. The cylinder size is the biggest unknown, so take it from the pack.',
      'Everything runs in your browser and nothing is stored. See also the dry January and sugary drink swap calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much water is 14 cans a week?', a: '14 cans of 355 ml is 4.97 litres a week.' },
      { q: 'What does a litre cost at home?', a: 'An $18 cylinder that makes 60 litres is $0.30 a litre, plus $0.15 of flavour, so $0.45.' },
      { q: 'How much do I save a week?', a: 'Home costs about $2.24 a week against $10.50 for cans, so you save about $8.26.' },
      { q: 'How long until a $90 maker pays for itself?', a: 'About 10.9 weeks. That is $429.70 saved over a year, or $339.70 after paying for the maker.' },
    ],
    sources: [],
  },
  related: ['dry-january', 'sugary-drink-swap', 'bottled-water-vs-filter', 'vegetable-garden-payback'],
  examples: [
    // litres 14*355/1000 = 4.97; perLitre 18/60+0.15 = 0.45; home 2.2365; cans 10.5; saving 8.2635; 90/8.2635 = 10.8913; year 429.702; net 339.702
    { values: { cans: 14, canPrice: 0.75, canMl: 355, maker: 90, cylinder: 18, litres: 60, flavour: 0.15 }, expect: { perLitre: 0.45, savingWeek: 8.2635, payWeeks: 10.891268832819023, savingYear: 429.702, net1: 339.702 }, tolerance: 1e-6 },
    // litres 10*500/1000 = 5; perLitre 20/50+0 = 0.4; home 2; cans 10*1 = 10; saving 8; 80/8 = 10; year 416; net 336
    { values: { cans: 10, canPrice: 1, canMl: 500, maker: 80, cylinder: 20, litres: 50, flavour: 0 }, expect: { perLitre: 0.4, savingWeek: 8, payWeeks: 10, savingYear: 416, net1: 336 }, tolerance: 1e-6 },
  ],
});
