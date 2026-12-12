import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'smoke-alarm-count',
  title: 'Smoke Alarm Count and Cost Calculator',
  category: 'everyday',
  description: 'How many smoke alarms does a home need? Count one per bedroom, one outside each sleeping area and one per level, then see the cost now and per year.',
  keywords: ['how many smoke detectors do i need', 'smoke alarm count', 'smoke detector placement', 'smoke alarm replacement cost', 'landlord smoke alarm checklist'],
  updated: '2026-12-12',
  inputs: [
    { id: 'bedrooms', label: 'Bedrooms', type: 'number', default: 3, min: 0, step: 1, info: 'Each bedroom or sleeping room gets its own alarm inside it.' },
    { id: 'halls', label: 'Separate sleeping areas (hallways)', type: 'number', default: 1, min: 0, step: 1, info: 'Count each hallway or area just outside a group of bedrooms. Each gets one alarm.' },
    { id: 'levels', label: 'Other levels with no alarm yet', type: 'number', default: 1, min: 0, step: 1, info: 'Levels with no bedroom and no hallway alarm, such as a basement or a living floor. Each gets one alarm.' },
    { id: 'price', label: 'Price per alarm', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'What one alarm costs you. Interconnected or combination smoke and carbon monoxide alarms cost more.' },
    { id: 'life', label: 'Alarm life', type: 'number', suffix: 'years', default: 10, min: 1, step: 1, info: 'Years before you replace an alarm. Many makers say about 10 years, so check the date printed on yours.' },
  ],
  outputs: [
    { id: 'count', label: 'Smoke alarms needed', format: 'integer', primary: true, info: 'Bedrooms + sleeping-area hallways + other levels.' },
    { id: 'cost', label: 'Cost to fit them now', format: 'currency', info: 'Alarms × price per alarm.' },
    { id: 'perYear', label: 'Cost per year of alarm life', format: 'currency', info: 'Cost now ÷ alarm life in years.' },
  ],
  compute: (v) => {
    const b = num(v.bedrooms), h = num(v.halls), l = num(v.levels), p = num(v.price), y = num(v.life);
    if ([b, h, l, p, y].some((x) => x === null)) return { count: null };
    if (b! < 0 || h! < 0 || l! < 0 || p! < 0 || y! < 1 || ![b!, h!, l!].every(Number.isInteger)) return { count: null, error: 'Enter whole numbers of 0 or more for rooms, hallways and levels, and an alarm life of at least 1 year.' };
    const count = b! + h! + l!;
    const cost = count * p!;
    const perYear = cost / y!;
    return {
      count, cost, perYear,
      tone: 'ok',
      badge: `${count} alarm${count === 1 ? '' : 's'}`,
      chart: {
        type: 'bar',
        title: 'Where the alarms go',
        categories: ['Inside bedrooms', 'Outside sleeping areas', 'Other levels'],
        series: [{ name: 'Alarms', values: [b!, h!, l!] }],
        format: { format: 'integer' },
      },
      steps: [
        `Alarms = ${fmt(b!)} bedrooms + ${fmt(h!)} hallways + ${fmt(l!)} levels = ${count}`,
        `Cost now = ${count} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
        `Per year = $${fmt(+cost.toFixed(2))} ÷ ${fmt(y!)} years = $${fmt(+perYear.toFixed(2))}`,
      ],
      note: 'This follows the layout commonly taken from NFPA 72: inside each sleeping room, outside each sleeping area and on every level. Local codes and landlord rules can ask for more, so check yours.',
    };
  },
  content: {
    formula: [
      'Alarms = bedrooms + sleeping-area hallways + other levels',
      'Cost now = alarms × price per alarm',
      'Cost per year = cost now ÷ alarm life in years',
    ],
    body: [
      'A widely used layout, taken from NFPA 72, puts a smoke alarm inside every sleeping room, outside each separate sleeping area (usually the hallway by the bedrooms) and on every level of the home, including the basement. This calculator adds those up.',
      'Alarms wear out, and many makers recommend replacing them about every 10 years, so the calculator also shows the cost spread over the alarm life. Check the date on the back of each alarm.',
      'Rules vary by place and by whether you rent or own, and some areas require interconnected alarms or carbon monoxide alarms too. Use this as a planning count and confirm with your local fire authority or landlord rules.',
    ],
    sections: [],
    faq: [
      { q: 'How many smoke alarms for 3 bedrooms?', a: 'With 3 bedrooms, 1 sleeping-area hallway and 1 other level, you need 3 + 1 + 1 = 5 alarms. At $25 each that is $125 now, or $12.50 a year over a 10-year life.' },
      { q: 'Do I need an alarm in every bedroom?', a: 'The common NFPA 72 layout says yes: one inside each sleeping room, one outside each sleeping area and one on each level. Your local code is what applies to you.' },
      { q: 'How often should smoke alarms be replaced?', a: 'Many manufacturers say about every 10 years. Check the manufacture date on the back of the alarm and follow the instructions for your model.' },
      { q: 'Does this include carbon monoxide alarms?', a: 'No. It counts smoke alarms only. Combination units cost more, so raise the price per alarm if you buy them.' },
    ],
    sources: [{ label: 'NFPA 72, National Fire Alarm and Signaling Code (household fire alarm layout)' }],
  },
  related: ['air-purifier-size', 'home-maintenance-budget', 'battery-runtime'],
  examples: [
    // 3 + 1 + 1 = 5; 5 * 25 = 125; 125 / 10 = 12.5
    { values: { bedrooms: 3, halls: 1, levels: 1, price: 25, life: 10 }, expect: { count: 5, cost: 125, perYear: 12.5 } },
    // 2 + 0 + 0 = 2; 2 * 30 = 60; 60 / 10 = 6
    { values: { bedrooms: 2, halls: 0, levels: 0, price: 30, life: 10 }, expect: { count: 2, cost: 60, perYear: 6 } },
    // 4 + 2 + 1 = 7; 7 * 20 = 140; 140 / 8 = 17.5
    { values: { bedrooms: 4, halls: 2, levels: 1, price: 20, life: 8 }, expect: { count: 7, cost: 140, perYear: 17.5 } },
  ],
});
