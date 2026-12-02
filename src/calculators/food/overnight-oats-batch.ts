import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'overnight-oats-batch',
  title: 'Overnight Oats Batch Calculator',
  category: 'food',
  description: 'Scale overnight oats for any number of jars. Enter per-jar oats, milk, yogurt and chia to get the total amounts for your shopping list or prep session.',
  keywords: ['overnight oats batch', 'overnight oats recipe for 5 days', 'overnight oats meal prep', 'overnight oats quantities', 'how much oats for a week'],
  updated: '2026-12-02',
  inputs: [
    { id: 'jars', label: 'Jars', type: 'number', default: 5, min: 1, max: 100, step: 1, info: 'How many jars or servings to make.' },
    { id: 'oats', label: 'Oats per jar', type: 'number', suffix: 'g', default: 50, min: 0, step: 5, info: 'Rolled oats per jar.' },
    { id: 'milk', label: 'Milk per jar', type: 'number', suffix: 'ml', default: 120, min: 0, step: 10, info: 'Milk or plant milk per jar.' },
    { id: 'yogurt', label: 'Yogurt per jar', type: 'number', suffix: 'g', default: 60, min: 0, step: 5, info: 'Use 0 to skip.' },
    { id: 'chia', label: 'Chia per jar', type: 'number', suffix: 'g', default: 10, min: 0, step: 1, info: 'Use 0 to skip.' },
  ],
  outputs: [
    { id: 'oatsTotal', label: 'Oats', format: 'number', precision: 1, suffix: 'g', primary: true, info: 'Jars × oats per jar.' },
    { id: 'milkTotal', label: 'Milk', format: 'number', precision: 1, suffix: 'ml', info: 'Jars × milk per jar.' },
    { id: 'yogurtTotal', label: 'Yogurt', format: 'number', precision: 1, suffix: 'g', info: 'Jars × yogurt per jar.' },
    { id: 'chiaTotal', label: 'Chia', format: 'number', precision: 1, suffix: 'g', info: 'Jars × chia per jar.' },
    { id: 'solids', label: 'Total solids', format: 'number', precision: 1, suffix: 'g', info: 'Oats, yogurt and chia added together, in grams.' },
    { id: 'liquids', label: 'Total liquids', format: 'number', precision: 1, suffix: 'ml', info: 'Total milk for all jars. Only the milk counts as liquid here.' },
  ],
  compute: (v) => {
    const a = [v.jars, v.oats, v.milk, v.yogurt, v.chia].map(num);
    if (a.some((x) => x === null)) return { oatsTotal: null };
    const [jars, oats, milk, yogurt, chia] = a as number[];
    if (jars < 1 || jars > 100 || oats < 0 || milk < 0 || yogurt < 0 || chia < 0) return { oatsTotal: null, error: 'Enter at least 1 jar and amounts of 0 or more.' };
    const oatsTotal = jars * oats;
    const milkTotal = jars * milk;
    const yogurtTotal = jars * yogurt;
    const chiaTotal = jars * chia;
    const solids = oatsTotal + yogurtTotal + chiaTotal;
    return {
      oatsTotal, milkTotal, yogurtTotal, chiaTotal, solids, liquids: milkTotal,
      badge: `${fmt(jars)} jars`,
      chart: {
        type: 'bar',
        title: 'Total per ingredient (g or ml)',
        categories: ['Oats', 'Milk', 'Yogurt', 'Chia'],
        series: [{ name: 'Amount', values: [oatsTotal, milkTotal, yogurtTotal, chiaTotal] }],
        format: { format: 'number' },
      },
      steps: [
        `Oats = ${fmt(jars)} × ${fmt(oats)} g = ${fmt(oatsTotal)} g`,
        `Milk = ${fmt(jars)} × ${fmt(milk)} ml = ${fmt(milkTotal)} ml`,
        `Yogurt = ${fmt(jars)} × ${fmt(yogurt)} g = ${fmt(yogurtTotal)} g`,
        `Chia = ${fmt(jars)} × ${fmt(chia)} g = ${fmt(chiaTotal)} g`,
      ],
      note: 'Amounts are the ones you enter, multiplied by the number of jars. No nutrition values are calculated.',
    };
  },
  content: {
    formula: ['Total of each ingredient = jars × amount per jar', 'Total solids = oats + yogurt + chia', 'Total liquids = milk'],
    body: [
      'Overnight oats is easy to batch. Decide what goes in one jar, then multiply by the number of jars you want for the week.',
      'For 5 jars with 50 g oats, 120 ml milk, 60 g yogurt and 10 g chia each, you need 250 g oats, 600 ml milk, 300 g yogurt and 50 g chia.',
      'The per-jar amounts are your own recipe, so change them to taste. Everything runs in your browser.',
    ],
    sections: [],
    faq: [
      { q: 'How much oats do I need for 5 jars?', a: 'At 50 g per jar you need 250 g of oats.' },
      { q: 'How much milk and yogurt for 5 jars?', a: 'At 120 ml of milk and 60 g of yogurt per jar, that is 600 ml of milk and 300 g of yogurt.' },
      { q: 'How much chia for 5 jars?', a: 'At 10 g per jar you need 50 g of chia.' },
      { q: 'Does it give calories or nutrition?', a: 'No. It only multiplies the amounts you enter.' },
    ],
    sources: [],
  },
  related: ['meal-prep-containers', 'oatmeal-vs-cereal-cost', 'recipe-scaler', 'recipe-cost'],
  examples: [
    // 5*50=250; 5*120=600; 5*60=300; 5*10=50; solids 250+300+50=600; liquids 600
    { values: { jars: 5, oats: 50, milk: 120, yogurt: 60, chia: 10 }, expect: { oatsTotal: 250, milkTotal: 600, yogurtTotal: 300, chiaTotal: 50, solids: 600, liquids: 600 }, tolerance: 1e-6 },
    // 7*40=280; 7*100=700; yogurt 0; chia 7*5=35; solids 315
    { values: { jars: 7, oats: 40, milk: 100, yogurt: 0, chia: 5 }, expect: { oatsTotal: 280, milkTotal: 700, yogurtTotal: 0, chiaTotal: 35, solids: 315 }, tolerance: 1e-6 },
  ],
});
