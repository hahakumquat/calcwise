import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'camping-water-needed',
  title: 'Camping Water Calculator: Litres and Gallons',
  category: 'everyday',
  description: 'Work out how much water to bring camping from people, days, and drinking, cooking and cleaning use, in litres, gallons and 20 L jugs. Runs in your browser.',
  keywords: ['camping water calculator', 'how much water per person per day camping', 'camping water needed', 'water for camping trip', 'water jugs for camping'],
  updated: '2026-12-08',
  inputs: [
    { id: 'people', label: 'People', type: 'number', default: 4, min: 1, step: 1, info: 'Everyone drinking and cooking from the supply, including children.' },
    { id: 'days', label: 'Days', type: 'number', default: 3, min: 1, step: 1, info: 'Full days away from a water source.' },
    { id: 'drink', label: 'Drinking per person per day', type: 'number', suffix: 'L', default: 2, min: 0, step: 0.5, info: 'A common planning figure is about 2 litres. Hot weather and hiking need more.' },
    { id: 'cook', label: 'Cooking and cleaning per person per day', type: 'number', suffix: 'L', default: 2, min: 0, step: 0.5, info: 'Cooking, washing dishes and hands, and brushing teeth. This is a rough planning figure you can change.' },
    { id: 'spare', label: 'Spare', type: 'number', suffix: '%', default: 0, min: 0, step: 5, info: 'Extra water as a safety margin, on top of the total.' },
  ],
  outputs: [
    { id: 'litres', label: 'Water to bring', format: 'number', precision: 1, suffix: ' L', primary: true, info: 'People × days × (drinking + cooking) plus the spare.' },
    { id: 'gallons', label: 'US gallons', format: 'number', precision: 2, suffix: ' gal', info: 'Litres ÷ 3.785411784.' },
    { id: 'jugs', label: '20 L jugs', format: 'number', precision: 0, info: 'Litres ÷ 20, rounded up.' },
    { id: 'perDay', label: 'Per person per day', format: 'number', precision: 1, suffix: ' L', info: 'Drinking plus cooking, before the spare.' },
  ],
  compute: (x) => {
    const people = num(x.people);
    const days = num(x.days);
    const drink = num(x.drink);
    const cook = num(x.cook);
    const spare = num(x.spare) ?? 0;
    if (people === null || days === null || drink === null || cook === null) return { litres: null };
    if (people < 1 || days < 1) return { litres: null, error: 'Enter at least 1 person and 1 day.' };
    if (drink < 0 || cook < 0 || spare < 0) return { litres: null, error: 'Amounts cannot be negative.' };
    const base = people * days * (drink + cook);
    const litres = base * (1 + spare / 100);
    const gallons = litres / 3.785411784;
    const jugs = Math.ceil(litres / 20 - 1e-9);
    return {
      litres,
      gallons,
      jugs,
      perDay: drink + cook,
      tone: 'ok',
      badge: `${jugs} jug${jugs === 1 ? '' : 's'} of 20 L`,
      chart: {
        type: 'bar',
        title: 'Water by use (L)',
        categories: ['Drinking', 'Cooking and cleaning', 'Spare'],
        series: [{ name: 'litres', values: [people * days * drink, people * days * cook, litres - base] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `${people} people × ${days} days × (${drink} + ${cook}) L = ${base.toFixed(1)} L`,
        `Plus ${spare}% spare = ${litres.toFixed(1)} L = ${gallons.toFixed(2)} US gal`,
        `Jugs of 20 L = ${litres.toFixed(1)} ÷ 20, rounded up = ${jugs}`,
      ],
      note: 'These are planning figures, not medical advice. Add more for hot weather, strenuous hiking or children, and know where you can refill.',
    };
  },
  content: {
    formula: [
      'Litres = people × days × (drinking + cooking and cleaning) × (1 + spare %)',
      'US gallons = litres ÷ 3.785411784',
      'Jugs = litres ÷ jug size, rounded up',
    ],
    body: [
      'Running short of water on a camping trip is a real problem, and carrying too much is heavy. This calculator turns your group size and trip length into a total, so you can decide how many containers to pack.',
      'The defaults assume about 2 litres a day to drink and 2 litres for cooking and cleaning per person, which is a rough rule of thumb. Your own needs depend on the weather, how active you are and how much you cook, so change the figures to suit.',
      'If there is a tap, stream or refill point at the site, you need much less. Treat the result as the amount to carry when you cannot count on a refill, and add a spare margin if conditions are hot or remote.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Four people for three days at 2 L drinking and 2 L cooking each: 4 × 3 × 4 = 48 L. That is 48 ÷ 3.785411784 = 12.68 US gallons, or 48 ÷ 20 = 2.4, so 3 jugs of 20 L.',
        ],
      },
    ],
    faq: [
      { q: 'How much water per person per day for camping?', a: 'A common planning figure is about 4 litres: around 2 L to drink and 2 L for cooking and cleaning. Hot weather and hard hiking need more.' },
      { q: 'How many gallons is 48 litres?', a: '48 ÷ 3.785411784 = 12.68 US gallons.' },
      { q: 'Should I add a spare margin?', a: 'If you cannot refill, a margin of 10 to 25 percent is sensible. Enter it in the spare field.' },
      { q: 'Does this count water for showers?', a: 'No. Add it to the cooking and cleaning figure if you plan to wash with the carried water.' },
      { q: 'Is this medical advice?', a: 'No. It is an arithmetic planning aid based on figures you can change. Follow local guidance for hydration in extreme conditions.' },
    ],
    sources: [
      { label: 'US customary gallon: 3.785411784 litres (NIST Handbook 44 and 130)' },
    ],
  },
  related: ['hiking-pack-weight', 'trip-budget', 'unit-price'],
  examples: [
    // 4*3*(2+2)=48 L; 48/3.785411784 = 12.6802 gal; ceil(2.4)=3
    { values: { people: 4, days: 3, drink: 2, cook: 2, spare: 0 }, expect: { litres: 48, gallons: 12.6802, jugs: 3, perDay: 4 }, tolerance: 0.001 },
    // 2*2*(3+1)=16; *1.25 = 20 L; exactly 1 jug
    { values: { people: 2, days: 2, drink: 3, cook: 1, spare: 25 }, expect: { litres: 20, jugs: 1 }, tolerance: 1e-9 },
  ],
});
