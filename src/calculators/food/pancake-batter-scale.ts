import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'pancake-batter-scale',
  title: 'Pancake Batter Scaler for a Crowd',
  category: 'food',
  description: 'Scale a pancake recipe for any crowd: flour, milk, eggs, butter and baking powder, plus how many rounds and minutes at the pan.',
  keywords: ['pancake recipe for a crowd', 'pancake batter for 6', 'how many pancakes per person', 'shrove tuesday pancakes', 'scale pancake recipe'],
  updated: '2026-12-01',
  inputs: [
    { id: 'people', label: 'People', type: 'number', default: 6, min: 1, step: 1, info: 'How many people are eating.' },
    { id: 'each', label: 'Pancakes per person', type: 'number', default: 3, min: 1, step: 1, info: 'Pancakes each person will eat.' },
    { id: 'base', label: 'Base recipe makes', type: 'number', suffix: 'pancakes', default: 8, min: 1, step: 1, info: 'How many pancakes your recipe makes as written.' },
    { id: 'flour', label: 'Flour in base recipe', type: 'number', suffix: 'cups', default: 1.5, min: 0, step: 0.25, info: 'Edit to match your recipe.' },
    { id: 'milk', label: 'Milk in base recipe', type: 'number', suffix: 'cups', default: 1.25, min: 0, step: 0.25, info: 'Edit to match your recipe.' },
    { id: 'eggs', label: 'Eggs in base recipe', type: 'number', default: 1, min: 0, step: 1, info: 'Edit to match your recipe.' },
    { id: 'butter', label: 'Butter in base recipe', type: 'number', suffix: 'tbsp', default: 3, min: 0, step: 0.5, info: 'Edit to match your recipe.' },
    { id: 'bp', label: 'Baking powder in base recipe', type: 'number', suffix: 'tsp', default: 3.5, min: 0, step: 0.25, info: 'Edit to match your recipe.' },
    { id: 'pan', label: 'Pancakes the pan holds', type: 'number', default: 2, min: 1, step: 1, info: 'How many fit in the pan at once.' },
    { id: 'mins', label: 'Minutes per round', type: 'number', suffix: 'min', default: 4, min: 1, step: 0.5, info: 'Time to cook one batch in the pan.' },
  ],
  outputs: [
    { id: 'pancakes', label: 'Pancakes to make', format: 'integer', primary: true, info: 'People × pancakes each.' },
    { id: 'factor', label: 'Recipe multiplier', format: 'number', precision: 3, suffix: '×', info: 'Pancakes needed ÷ base recipe yield.' },
    { id: 'flourN', label: 'Flour', format: 'number', precision: 2, suffix: 'cups', info: 'Base flour × multiplier.' },
    { id: 'milkN', label: 'Milk', format: 'number', precision: 2, suffix: 'cups', info: 'Base milk × multiplier.' },
    { id: 'eggsN', label: 'Eggs (rounded up)', format: 'integer', info: 'Base eggs × multiplier, rounded up to whole eggs.' },
    { id: 'butterN', label: 'Butter', format: 'number', precision: 2, suffix: 'tbsp', info: 'Base butter × multiplier.' },
    { id: 'bpN', label: 'Baking powder', format: 'number', precision: 2, suffix: 'tsp', info: 'Base baking powder × multiplier.' },
    { id: 'rounds', label: 'Rounds at the pan', format: 'integer', info: 'Pancakes ÷ pan size, rounded up.' },
    { id: 'minutes', label: 'Cooking time', format: 'number', precision: 0, suffix: 'min', info: 'Rounds × minutes per round.' },
  ],
  compute: (v) => {
    const p = num(v.people), e = num(v.each), base = num(v.base), f = num(v.flour), m = num(v.milk), eg = num(v.eggs), bu = num(v.butter), bp = num(v.bp), pan = num(v.pan), mi = num(v.mins);
    if ([p, e, base, f, m, eg, bu, bp, pan, mi].some((x) => x === null)) return { pancakes: null };
    if (p! < 1 || e! < 1 || base! < 1 || pan! < 1 || mi! <= 0 || f! < 0 || m! < 0 || eg! < 0 || bu! < 0 || bp! < 0) {
      return { pancakes: null, error: 'Enter people, pancakes, yield and pan size of at least 1, a time above 0, and ingredients of 0 or more.' };
    }
    const pancakes = p! * e!;
    const factor = pancakes / base!;
    const eggsExact = eg! * factor;
    const eggsN = Math.ceil(eggsExact - 1e-9);
    const rounds = Math.ceil(pancakes / pan! - 1e-9);
    const minutes = rounds * mi!;
    return {
      pancakes,
      factor,
      flourN: f! * factor,
      milkN: m! * factor,
      eggsN,
      butterN: bu! * factor,
      bpN: bp! * factor,
      rounds,
      minutes,
      tone: 'ok',
      badge: `${fmt(pancakes)} pancakes in ${fmt(minutes)} min`,
      chart: {
        type: 'donut',
        title: 'Pancakes per person vs the whole batch',
        slices: [
          { label: 'Per person', value: e! },
          { label: 'Everyone else', value: pancakes - e! },
        ],
        format: { format: 'integer' },
      },
      steps: [
        `Pancakes = ${fmt(p!)} × ${fmt(e!)} = ${fmt(pancakes)}`,
        `Multiplier = ${fmt(pancakes)} ÷ ${fmt(base!)} = ${fmt(+factor.toFixed(4))}`,
        `Flour = ${fmt(f!)} × ${fmt(+factor.toFixed(4))} = ${fmt(+(f! * factor).toFixed(3))} cups`,
        `Eggs = ${fmt(eg!)} × ${fmt(+factor.toFixed(4))} = ${fmt(+eggsExact.toFixed(3))}, so ${fmt(eggsN)}`,
        `Rounds = ${fmt(pancakes)} ÷ ${fmt(pan!)} = ${fmt(+(pancakes / pan!).toFixed(2))}, rounded up to ${fmt(rounds)}; ${fmt(rounds)} × ${fmt(mi!)} = ${fmt(minutes)} min`,
      ],
      note: 'Rounded-up eggs mean the batter runs a touch richer than the base recipe. Edit the base amounts to match your own recipe.',
    };
  },
  content: {
    formula: [
      'Pancakes = people × pancakes each',
      'Multiplier = pancakes ÷ base recipe yield',
      'Each ingredient = base amount × multiplier (eggs rounded up)',
      'Rounds = ceil(pancakes ÷ pancakes per pan); minutes = rounds × minutes per round',
    ],
    body: [
      'Scaling a pancake recipe is a multiplication, but the pan is the real limit. This tool scales every ingredient and then tells you how long you will be standing at the stove.',
      'The defaults are a simple recipe that makes 8 pancakes. Replace the base amounts with your own recipe and the results follow.',
      'Everything runs in your browser and nothing is stored. For other recipes, see the recipe scaler.',
    ],
    sections: [],
    faq: [
      { q: 'How many pancakes for 6 people?', a: '6 people × 3 pancakes is 18 pancakes, a multiplier of 2.25 on an 8-pancake recipe.' },
      { q: 'How much flour and milk is that?', a: '1.5 cups × 2.25 is 3.375 cups of flour, and 1.25 cups × 2.25 is 2.8125 cups of milk.' },
      { q: 'How many eggs?', a: '1 egg × 2.25 is 2.25, so use 3 eggs.' },
      { q: 'How long will cooking take?', a: '18 pancakes in a pan that holds 2 is 9 rounds, and 9 × 4 minutes is 36 minutes.' },
    ],
    sources: [],
  },
  related: ['recipe-scaler', 'cooking-converter', 'party-food-quantity'],
  examples: [
    // 18; 2.25; 3.375; 2.8125; eggs 2.25->3; 6.75; 7.875; 9 rounds; 36
    { values: { people: 6, each: 3, base: 8, flour: 1.5, milk: 1.25, eggs: 1, butter: 3, bp: 3.5, pan: 2, mins: 4 }, expect: { pancakes: 18, factor: 2.25, flourN: 3.375, milkN: 2.8125, eggsN: 3, butterN: 6.75, bpN: 7.875, rounds: 9, minutes: 36 }, tolerance: 1e-6 },
    // 4*2=8; factor 1; same amounts; eggs 2; rounds ceil(8/3)=3; 3*5=15
    { values: { people: 4, each: 2, base: 8, flour: 2, milk: 1.5, eggs: 2, butter: 2, bp: 2, pan: 3, mins: 5 }, expect: { pancakes: 8, factor: 1, flourN: 2, milkN: 1.5, eggsN: 2, butterN: 2, bpN: 2, rounds: 3, minutes: 15 }, tolerance: 1e-6 },
  ],
});
