import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'gravy-amount-needed',
  title: 'Gravy Amount Calculator',
  category: 'food',
  description: 'How much gravy to make for your guests, plus the flour, fat and stock needed for a thin, medium or thick roux gravy. Built for Thanksgiving and Christmas.',
  keywords: ['how much gravy per person', 'gravy for a crowd', 'thanksgiving gravy amount', 'how much flour for gravy', 'roux gravy ratio'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'People eating', type: 'number', default: 10, min: 1, step: 1, info: 'Everyone who will be at the table.' },
    { id: 'cup', label: 'Gravy per person', type: 'number', suffix: 'cups', default: 0.33, min: 0.05, step: 0.05, info: 'About 1/3 cup (0.33) is a common serving. Use 0.5 if your crowd drowns the potatoes.' },
    { id: 'thick', label: 'Thickness', type: 'select', default: '2', options: [
      { value: '1', label: 'Thin (1 tbsp each per cup)' },
      { value: '2', label: 'Medium (2 tbsp each per cup)' },
      { value: '3', label: 'Thick (3 tbsp each per cup)' },
    ], info: 'A roux uses equal parts fat and flour. A common ratio is 1 tablespoon each per cup of liquid for thin, 2 for medium and 3 for thick gravy.' },
  ],
  outputs: [
    { id: 'cups', label: 'Gravy to make', format: 'number', precision: 1, suffix: 'cups', primary: true, info: 'People × cups per person.' },
    { id: 'flour', label: 'Flour', format: 'number', precision: 1, suffix: 'tbsp', info: 'Cups of gravy × tablespoons per cup.' },
    { id: 'fat', label: 'Fat (drippings or butter)', format: 'number', precision: 1, suffix: 'tbsp', info: 'Same amount as the flour.' },
    { id: 'stock', label: 'Stock or broth', format: 'number', precision: 1, suffix: 'cups', info: 'About one cup of liquid per cup of gravy. Drippings count toward it.' },
  ],
  compute: (v) => {
    const g = num(v.guests), c = num(v.cup), t = Number(v.thick);
    if (g === null || c === null || !Number.isFinite(t)) return { cups: null };
    if (g < 1 || c <= 0 || ![1, 2, 3].includes(t)) return { cups: null, error: 'Enter at least 1 person, a serving above 0 and pick a thickness.' };
    const cups = g * c;
    const flour = cups * t;
    const fat = flour;
    const stock = cups;
    return {
      cups, flour, fat, stock,
      tone: 'ok',
      badge: `${fmt(cups, 1)} cups of gravy`,
      note: `${fmt(g, 0)} people at ${fmt(c)} cups each need ${fmt(cups, 1)} cups of gravy: ${fmt(flour, 1)} tbsp each of flour and fat whisked into ${fmt(stock, 1)} cups of stock. Round up if you want leftovers.`,
      chart: {
        type: 'bar' as const,
        title: 'Roux and stock',
        categories: ['Flour (tbsp)', 'Fat (tbsp)', 'Stock (cups)'],
        series: [{ name: 'Amount', values: [flour, fat, stock] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Gravy: ${fmt(g, 0)} × ${fmt(c)} cups = ${fmt(cups, 2)} cups`,
        `Flour: ${fmt(cups, 2)} × ${t} tbsp = ${fmt(flour, 2)} tbsp`,
        `Fat: the same, ${fmt(fat, 2)} tbsp`,
        `Stock: about ${fmt(stock, 2)} cups`,
      ],
    };
  },
  content: {
    formula: [
      'Gravy (cups) = people × cups per person',
      'Flour (tbsp) = fat (tbsp) = gravy (cups) × tablespoons per cup',
      'Stock (cups) ≈ gravy (cups)',
    ],
    body: [
      'Gravy runs out faster than almost anything else on the table. Pick a serving per person, multiply by your guest count, then scale a simple roux to match: equal parts fat and flour cooked together, then whisked into hot stock.',
      'The serving size and the roux ratios are common kitchen rules of thumb rather than official standards, so adjust them to your family. A cup of liquid reduces slightly while it simmers, so a little extra stock is a safe buffer.',
      'For the rest of the meal see the holiday sides portions and turkey size calculators.',
    ],
    faq: [
      { q: 'How much gravy per person?', a: 'The default is 0.33 cup, about a third of a cup. For 10 people that is 3.3 cups of gravy.' },
      { q: 'How much flour and fat for 10 people?', a: 'For medium gravy you use 2 tbsp of each per cup, so 3.3 cups needs 6.6 tbsp of flour and 6.6 tbsp of fat.' },
      { q: 'What about a big crowd who love gravy?', a: '24 people at 0.5 cup each is 12 cups. Thick gravy at 3 tbsp per cup needs 36 tbsp of flour and 36 tbsp of fat.' },
      { q: 'How much stock do I need?', a: 'About one cup of stock per cup of gravy. Pan drippings from the turkey count toward that liquid.' },
    ],
    sources: [],
  },
  related: ['holiday-sides-portions', 'turkey-size', 'turkey-cooking-time'],
  examples: [
    // 10*0.33 = 3.3 cups; medium 2 tbsp/cup -> 6.6 tbsp flour and fat; stock 3.3
    { values: { guests: 10, cup: 0.33, thick: '2' }, expect: { cups: 3.3, flour: 6.6, fat: 6.6, stock: 3.3 }, tolerance: 1e-9 },
    // 24*0.5 = 12 cups; thick 3 -> 36 tbsp
    { values: { guests: 24, cup: 0.5, thick: '3' }, expect: { cups: 12, flour: 36, fat: 36, stock: 12 }, tolerance: 1e-9 },
  ],
});
