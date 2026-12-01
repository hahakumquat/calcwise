import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

type Row = { name: string; perDay: number; lasts: number };

export default defineCalculator({
  slug: 'supplement-cost-per-day',
  title: 'Supplement Cost Per Day Calculator',
  category: 'health',
  description: 'Add up what your vitamins and supplements cost per day, per month and per year, and see how long each bottle lasts and which one costs the most.',
  keywords: ['supplement cost per day', 'vitamin cost per month', 'how much do my supplements cost', 'vitamin cost per year', 'cost per pill calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'name1', label: 'Supplement 1 name', type: 'text', default: 'Multivitamin', optional: true, info: 'A label for your own reference. It does not affect the maths.' },
    { id: 'price1', label: 'Supplement 1 bottle price', type: 'number', prefix: '$', default: 18, min: 0, step: 0.5, optional: true, info: 'Price of one bottle. Leave at 0 or blank to skip this row.' },
    { id: 'count1', label: 'Supplement 1 pills per bottle', type: 'number', default: 60, min: 1, step: 1, optional: true, info: 'Pills, capsules or servings in the bottle.' },
    { id: 'daily1', label: 'Supplement 1 pills a day', type: 'number', default: 1, min: 0.25, step: 0.25, optional: true, info: 'How many you take a day, as it says on your own label or plan.' },
    { id: 'name2', label: 'Supplement 2 name', type: 'text', default: 'Fish oil', optional: true, info: 'A label for your own reference. It does not affect the maths.' },
    { id: 'price2', label: 'Supplement 2 bottle price', type: 'number', prefix: '$', default: 12, min: 0, step: 0.5, optional: true, info: 'Price of one bottle. Leave at 0 or blank to skip this row.' },
    { id: 'count2', label: 'Supplement 2 pills per bottle', type: 'number', default: 120, min: 1, step: 1, optional: true, info: 'Pills, capsules or servings in the bottle.' },
    { id: 'daily2', label: 'Supplement 2 pills a day', type: 'number', default: 2, min: 0.25, step: 0.25, optional: true, info: 'How many you take a day, as it says on your own label or plan.' },
    { id: 'name3', label: 'Supplement 3 name', type: 'text', default: 'Vitamin D', optional: true, info: 'A label for your own reference. It does not affect the maths.' },
    { id: 'price3', label: 'Supplement 3 bottle price', type: 'number', prefix: '$', default: 25, min: 0, step: 0.5, optional: true, info: 'Price of one bottle. Leave at 0 or blank to skip this row.' },
    { id: 'count3', label: 'Supplement 3 pills per bottle', type: 'number', default: 90, min: 1, step: 1, optional: true, info: 'Pills, capsules or servings in the bottle.' },
    { id: 'daily3', label: 'Supplement 3 pills a day', type: 'number', default: 1, min: 0.25, step: 0.25, optional: true, info: 'How many you take a day, as it says on your own label or plan.' },
  ],
  outputs: [
    { id: 'perMonth', label: 'Cost per month', format: 'currency', primary: true, info: 'Total cost per day × 30.' },
    { id: 'perDay', label: 'Total cost per day', format: 'currency', precision: 2, info: 'Sum of each row: bottle price ÷ pills per bottle × pills a day.' },
    { id: 'perYear', label: 'Cost per year', format: 'currency', info: 'Total cost per day × 365.' },
    { id: 'top', label: 'Most expensive per day', format: 'text', info: 'The row with the highest cost per day.' },
  ],
  compute: (v) => {
    const rows: Row[] = [];
    for (const i of [1, 2, 3]) {
      const price = num(v[`price${i}`]);
      if (price === null || price === 0) continue;
      const count = num(v[`count${i}`]), daily = num(v[`daily${i}`]);
      if (count === null || daily === null) return { perMonth: null };
      if (price < 0 || count <= 0 || daily <= 0) {
        return { perMonth: null, error: `Supplement ${i}: enter pills per bottle and pills a day above 0, and a price of 0 or more.` };
      }
      const raw = String(v[`name${i}`] ?? '').trim();
      rows.push({ name: raw || `Supplement ${i}`, perDay: (price / count) * daily, lasts: count / daily });
    }
    if (rows.length === 0) return { perMonth: null, error: 'Enter a price for at least one supplement.' };
    const perDay = rows.reduce((a, r) => a + r.perDay, 0);
    const perMonth = perDay * 30;
    const perYear = perDay * 365;
    const top = rows.reduce((a, r) => (r.perDay > a.perDay ? r : a));
    return {
      perMonth,
      perDay,
      perYear,
      top: `${top.name} ($${fmt(+top.perDay.toFixed(2))} a day)`,
      tone: 'ok',
      badge: `$${fmt(+perYear.toFixed(0))} a year`,
      chart: {
        type: 'bar',
        title: 'Cost per day',
        categories: rows.map((r) => r.name),
        series: [{ name: 'Dollars a day', values: rows.map((r) => +r.perDay.toFixed(4)) }],
        format: { format: 'currency' },
      },
      steps: [
        ...rows.map((r) => `${r.name}: $${fmt(+r.perDay.toFixed(4))} a day, a bottle lasts ${fmt(+r.lasts.toFixed(1))} days`),
        `Total per day = $${fmt(+perDay.toFixed(4))}`,
        `Per month = $${fmt(+perDay.toFixed(4))} × 30 = $${fmt(+perMonth.toFixed(2))}`,
        `Per year = $${fmt(+perDay.toFixed(4))} × 365 = $${fmt(+perYear.toFixed(2))}`,
      ],
      note: 'This is a cost tool only. It gives no health claims and no dosing advice. Take supplements as your doctor or pharmacist tells you, and ask them before changing what you take.',
    };
  },
  content: {
    formula: [
      'Cost per pill = bottle price ÷ pills per bottle',
      'Cost per day = cost per pill × pills a day',
      'Days a bottle lasts = pills per bottle ÷ pills a day',
      'Total per day = sum of every row',
      'Per month = total per day × 30',
      'Per year = total per day × 365',
    ],
    body: [
      'A bottle price hides what a routine costs, because it depends on how many pills come in it and how many you take. This calculator turns each bottle into a cost per day, then adds them up.',
      'It is only about cost. It makes no health claims and gives no advice on what to take or how much. Use the pills a day from your own label or from your doctor or pharmacist, and ask them before you add or drop anything.',
      'Rows with a price of zero are skipped, so you can use one, two or three. Everything runs in your browser and nothing is stored. To compare one product by protein, try the protein cost calculator.',
    ],
    sections: [],
    faq: [
      { q: 'What does each supplement cost per day?', a: 'With the defaults: $18 ÷ 60 × 1 is $0.30, $12 ÷ 120 × 2 is $0.20, and $25 ÷ 90 × 1 is $0.28.' },
      { q: 'How long does each bottle last?', a: '60 pills at 1 a day lasts 60 days, 120 at 2 a day lasts 60 days, and 90 at 1 a day lasts 90 days.' },
      { q: 'What is the total per day?', a: '$0.30 + $0.20 + $0.2778 is about $0.78 a day.' },
      { q: 'What does it cost per month and per year?', a: '$0.7778 × 30 is $23.33 a month, and × 365 is $283.89 a year.' },
      { q: 'Does this tell me what to take?', a: 'No. It only adds up prices. It gives no medical advice, so ask your doctor or pharmacist about what is right for you.' },
    ],
    sources: [],
  },
  related: ['protein-cost', 'creatine-dose', 'subscription-cost'],
  examples: [
    // .3 + .2 + 25/90=.27778 = .77778; *30=23.333; *365=283.889
    { values: { name1: 'A', price1: 18, count1: 60, daily1: 1, name2: 'B', price2: 12, count2: 120, daily2: 2, name3: 'C', price3: 25, count3: 90, daily3: 1 }, expect: { perDay: 0.7777777777777778, perMonth: 23.333333333333332, perYear: 283.8888888888889, top: 'A ($0.3 a day)' }, tolerance: 1e-6 },
    // row1 10/100*1=.1; row2 30/60*2=1; row3 price 0 skipped; total 1.1; *30=33; *365=401.5
    { values: { name1: 'A', price1: 10, count1: 100, daily1: 1, name2: 'B', price2: 30, count2: 60, daily2: 2, name3: 'C', price3: 0, count3: 90, daily3: 1 }, expect: { perDay: 1.1, perMonth: 33, perYear: 401.5, top: 'B ($1 a day)' }, tolerance: 1e-6 },
  ],
});
