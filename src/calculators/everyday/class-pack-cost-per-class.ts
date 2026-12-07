import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'class-pack-cost-per-class',
  title: 'Class Pack Cost Per Class Calculator',
  category: 'everyday',
  description: 'Find what a fitness class pack really costs per class if it expires: classes you will use, money wasted, saving versus drop-in and break-even classes.',
  keywords: ['class pack cost per class', 'is a 10 class pack worth it', 'class pack expiry', 'fitness class pack vs drop in', 'studio class pack break even'],
  updated: '2026-12-01',
  inputs: [
    { id: 'price', label: 'Pack price', type: 'number', prefix: '$', default: 120, min: 0, step: 1, info: 'What the whole pack costs.' },
    { id: 'classes', label: 'Classes in the pack', type: 'number', default: 10, min: 1, step: 1, info: 'How many classes the pack includes.' },
    { id: 'days', label: 'Days until the pack expires', type: 'number', default: 30, min: 1, step: 1, info: 'Look at the expiry on the offer.' },
    { id: 'perWeek', label: 'Classes you will attend a week', type: 'number', default: 2, min: 0, step: 0.5, info: 'Your own honest estimate.' },
    { id: 'drop', label: 'Drop-in price per class', type: 'number', prefix: '$', default: 25, min: 0.01, step: 1, info: 'What one class costs without a pack.' },
  ],
  outputs: [
    { id: 'effective', label: 'Effective cost per class', format: 'currency', primary: true, info: 'Pack price ÷ classes you will really use.' },
    { id: 'listed', label: 'Listed cost per class', format: 'currency', info: 'Pack price ÷ classes in the pack.' },
    { id: 'used', label: 'Classes you will use', format: 'integer', info: 'The smaller of the pack size and whole classes you attend before it expires.' },
    { id: 'unused', label: 'Unused classes', format: 'integer', info: 'Classes in the pack minus classes used.' },
    { id: 'wasted', label: 'Money wasted on unused classes', format: 'currency', info: 'Unused classes × listed cost per class.' },
    { id: 'saving', label: 'Saving versus drop-in', format: 'currency', info: 'Classes used × drop-in price − pack price. Negative means the pack costs more.' },
    { id: 'breakEven', label: 'Break-even classes', format: 'integer', info: 'Pack price ÷ drop-in price, rounded up.' },
  ],
  compute: (v) => {
    const p = num(v.price), n = num(v.classes), d = num(v.days), w = num(v.perWeek), dr = num(v.drop);
    if ([p, n, d, w, dr].some((x) => x === null)) return { effective: null };
    if (p! < 0 || n! < 1 || d! < 1 || w! < 0 || dr! <= 0) {
      return { effective: null, error: 'Enter classes and days of 1 or more, a drop-in price above 0 and a price of 0 or more.' };
    }
    const used = Math.min(n!, Math.floor((d! / 7) * w!));
    if (used <= 0) return { effective: null, error: 'At that pace you would not attend a class before the pack expires, so every class is wasted.' };
    const listed = p! / n!;
    const unused = n! - used;
    const effective = p! / used;
    const wasted = unused * listed;
    const saving = used * dr! - p!;
    const breakEven = Math.ceil(p! / dr!);
    return {
      effective,
      listed,
      used,
      unused,
      wasted,
      saving,
      breakEven,
      tone: saving >= 0 ? 'good' : 'warn',
      badge: saving >= 0 ? `Saves $${fmt(+saving.toFixed(2))} versus drop-in` : `Costs $${fmt(+(-saving).toFixed(2))} more than drop-in`,
      chart: {
        type: 'bar',
        title: 'Cost per class',
        categories: ['Listed', 'Effective', 'Drop-in'],
        series: [{ name: 'Dollars', values: [+listed.toFixed(2), +effective.toFixed(2), dr!] }],
        format: { format: 'currency' },
      },
      steps: [
        `Listed per class = $${fmt(p!)} ÷ ${fmt(n!)} = $${fmt(+listed.toFixed(2))}`,
        `Classes used = smaller of ${fmt(n!)} and floor(${fmt(d!)} ÷ 7 × ${fmt(w!)}) = ${fmt(used)}`,
        `Effective per class = $${fmt(p!)} ÷ ${fmt(used)} = $${fmt(+effective.toFixed(2))}`,
        `Wasted = ${fmt(unused)} × $${fmt(+listed.toFixed(2))} = $${fmt(+wasted.toFixed(2))}`,
        `Saving = ${fmt(used)} × $${fmt(dr!)} − $${fmt(p!)} = $${fmt(+saving.toFixed(2))}`,
        `Break-even = $${fmt(p!)} ÷ $${fmt(dr!)} = ${fmt(breakEven)} classes (rounded up)`,
      ],
      note: 'Only whole classes you attend before expiry count. Check the pack terms for freezes or extensions.',
    };
  },
  content: {
    formula: [
      'Listed per class = pack price ÷ classes in the pack',
      'Classes used = smaller of the pack size and floor(days ÷ 7 × classes per week)',
      'Effective per class = pack price ÷ classes used',
      'Wasted money = unused classes × listed per class',
      'Saving versus drop-in = classes used × drop-in price − pack price',
      'Break-even classes = pack price ÷ drop-in price, rounded up',
    ],
    body: [
      'A class pack looks cheap per class, but only when you use every class. If it expires first, the unused classes still cost you, and your real price per class goes up.',
      'The calculator takes the days until expiry and your honest weekly pace, counts the whole classes you can fit in, and compares the result with paying drop-in each time. The break-even figure shows how many classes you must attend before the pack beats drop-in.',
      'Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'What is the listed cost per class?', a: '$120 ÷ 10 classes is $12.00 a class.' },
      { q: 'How many classes will I use?', a: '30 days is 4.29 weeks, and 4.29 × 2 a week is 8.57, so 8 whole classes.' },
      { q: 'What is my effective cost per class?', a: '$120 ÷ 8 classes is $15.00 a class.' },
      { q: 'How much money is wasted?', a: '2 unused classes × $12.00 is $24.00.' },
      { q: 'Do I save versus drop-in?', a: '8 × $25 is $200, minus the $120 pack, so you save $80.00.' },
      { q: 'How many classes to break even?', a: '$120 ÷ $25 is 4.8, so 5 classes.' },
    ],
    sources: [],
  },
  related: ['gym-cost-per-visit', 'cost-per-use', 'date-night-budget', 'dishwasher-detergent-cost-per-load'],
  examples: [
    // 12; 30/7*2=8.57 floor 8; unused 2; 120/8=15; 24; 200-120=80; ceil(4.8)=5
    { values: { price: 120, classes: 10, days: 30, perWeek: 2, drop: 25 }, expect: { listed: 12, used: 8, unused: 2, effective: 15, wasted: 24, saving: 80, breakEven: 5 }, tolerance: 1e-6 },
    // 16; 60/7*1=8.57 floor 8, min(5,8)=5; unused 0; 16; 0; 100-80=20; ceil(4)=4
    { values: { price: 80, classes: 5, days: 60, perWeek: 1, drop: 20 }, expect: { listed: 16, used: 5, unused: 0, effective: 16, wasted: 0, saving: 20, breakEven: 4 }, tolerance: 1e-6 },
  ],
});
