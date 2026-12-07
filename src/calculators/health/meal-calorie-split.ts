import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const KCAL_PER_G_PROTEIN = 4;

export default defineCalculator({
  slug: 'meal-calorie-split',
  title: 'Meal Calorie and Protein Split Calculator',
  category: 'health',
  description: 'Split your daily calories and protein across meals: get calories and grams of protein per meal, with an optional share of calories kept for snacks.',
  keywords: ['protein per meal calculator', 'calories per meal', 'calories per meal for 2400 calories', 'meal calorie split', 'divide calories across meals', 'macros per meal'],
  updated: '2026-11-29',
  inputs: [
    { id: 'calories', label: 'Daily calories', type: 'number', default: 2400, min: 0, step: 50, suffix: 'kcal', info: 'Your daily calorie target. Use the TDEE calculator if you do not have one.' },
    { id: 'protein', label: 'Daily protein', type: 'number', default: 150, min: 0, step: 5, suffix: 'g', info: 'Your daily protein goal in grams. The protein calculator can suggest one.' },
    { id: 'meals', label: 'Meals per day', type: 'select', default: '4', segmented: true, options: ['2', '3', '4', '5', '6'].map((m) => ({ value: m, label: m })), info: 'How many main meals you eat, from 2 to 6.' },
    { id: 'snacks', label: 'Snack share of calories (optional)', type: 'number', default: 0, min: 0, max: 90, step: 5, suffix: '%', info: 'Share of daily calories you keep aside for snacks. 0 means all calories go into meals. Protein is still split evenly across meals.' },
  ],
  outputs: [
    { id: 'perMeal', label: 'Calories per meal', format: 'number', precision: 0, suffix: 'kcal', primary: true, info: 'Daily calories × (1 − snack share) ÷ meals.' },
    { id: 'proteinPerMeal', label: 'Protein per meal', format: 'number', precision: 1, suffix: 'g', info: 'Daily protein ÷ meals.' },
    { id: 'mealCalories', label: 'Calories in meals', format: 'number', precision: 0, suffix: 'kcal', info: 'Daily calories after setting snacks aside.' },
    { id: 'snackCalories', label: 'Calories for snacks', format: 'number', precision: 0, suffix: 'kcal', info: 'Daily calories × snack share.' },
    { id: 'proteinCalories', label: 'Calories from protein', format: 'number', precision: 0, suffix: 'kcal', info: 'Protein grams × 4 kcal per gram.' },
    { id: 'proteinShare', label: 'Protein share of the day', format: 'percent', precision: 1, info: 'Protein calories divided by daily calories.' },
  ],
  compute: (v) => {
    const cal = num(v.calories);
    const protein = num(v.protein);
    const meals = Number.parseInt(String(v.meals ?? '4'), 10);
    const snacks = num(v.snacks) ?? 0;
    if (cal === null || protein === null || Number.isNaN(meals)) return { perMeal: null };
    if (cal <= 0) return { perMeal: null, error: 'Enter daily calories above 0.' };
    if (protein < 0) return { perMeal: null, error: 'Protein cannot be negative.' };
    if (meals < 2 || meals > 6) return { perMeal: null, error: 'Choose between 2 and 6 meals.' };
    if (snacks < 0 || snacks >= 100) return { perMeal: null, error: 'Snack share must be between 0% and 99%.' };
    const proteinCalories = protein * KCAL_PER_G_PROTEIN;
    if (proteinCalories > cal) return { perMeal: null, error: 'Your protein calories are higher than your daily calories. Lower the protein or raise the calories.' };

    const mealCalories = cal * (1 - snacks / 100);
    const snackCalories = cal - mealCalories;
    const perMeal = mealCalories / meals;
    const proteinPerMeal = protein / meals;
    const share = proteinCalories / cal;
    const cats = Array.from({ length: meals }, (_, i) => `Meal ${i + 1}`);
    const vals = Array(meals).fill(perMeal) as number[];
    if (snackCalories > 0) {
      cats.push('Snacks');
      vals.push(snackCalories);
    }
    return {
      perMeal,
      proteinPerMeal,
      mealCalories,
      snackCalories,
      proteinCalories,
      proteinShare: share,
      tone: 'good',
      badge: `${fmt(perMeal)} kcal, ${fmt(proteinPerMeal, 1)} g protein`,
      chart: {
        type: 'bar',
        title: 'Calories across the day',
        categories: cats,
        series: [{ name: 'Calories', values: vals }],
        format: { format: 'integer', suffix: 'kcal' },
      },
      steps: [
        `Calories for meals = ${fmt(cal)} × (1 − ${snacks / 100}) = ${fmt(mealCalories)} kcal`,
        `Calories per meal = ${fmt(mealCalories)} ÷ ${meals} = ${fmt(perMeal, 1)} kcal`,
        `Protein per meal = ${fmt(protein)} g ÷ ${meals} = ${fmt(proteinPerMeal, 1)} g`,
        `Protein calories = ${fmt(protein)} × 4 = ${fmt(proteinCalories)} kcal = ${fmt(share * 100, 1)}% of ${fmt(cal)} kcal`,
      ],
      note: 'This is simple arithmetic, not medical advice. Your best targets depend on your health, goals and activity, so talk to a doctor or registered dietitian if you are unsure.',
    };
  },
  content: {
    formula: [
      'Calories for meals = daily calories × (1 − snack share)',
      'Calories per meal = calories for meals ÷ meals',
      'Protein per meal = daily protein ÷ meals',
      'Protein share = protein grams × 4 ÷ daily calories',
    ],
    body: [
      'Once you know your daily calories and protein, the next question is what that looks like on a plate. This calculator divides both evenly across your meals so you can plan or prep each one.',
      'If you snack, set aside a share of the day first. The rest is split across meals. Protein is divided evenly across meals, since a steady spread of protein across the day is a common approach, but it is a planning convenience and not a requirement.',
      'The tool also shows what share of your day comes from protein, using 4 kcal per gram. This is arithmetic only and is not medical advice. Talk to a doctor or registered dietitian if you are unsure what targets suit you.',
    ],
    faq: [
      { q: 'How many calories per meal for 2,400 calories?', a: 'With 4 meals and no snacks, 2,400 ÷ 4 is 600 kcal per meal. With 3 meals it is 800 kcal.' },
      { q: 'How much protein per meal for 150 g a day?', a: 'Over 4 meals that is 37.5 g of protein per meal. Over 3 meals it is 50 g.' },
      { q: 'What share of 2,400 kcal is 150 g of protein?', a: '150 g × 4 = 600 kcal, which is 25.0% of 2,400 kcal.' },
      { q: 'How do snacks change the split?', a: 'A 10% snack share sets aside 240 kcal, leaving 2,160 kcal for 4 meals, or 540 kcal per meal. Protein per meal stays 37.5 g because protein is split across meals only.' },
    ],
  },
  related: ['protein', 'macro-calories-check', 'weekly-calorie-budget', 'calorie-surplus-bulk'],
  examples: [
    // 2400 / 4 = 600; 150 / 4 = 37.5; protein kcal 150 x 4 = 600; 600 / 2400 = 0.25.
    { values: { calories: 2400, protein: 150, meals: '4', snacks: 0 }, expect: { perMeal: 600, proteinPerMeal: 37.5, proteinCalories: 600, proteinShare: 0.25, snackCalories: 0 } },
    // 10% snacks: 2400 x 0.9 = 2160; 2160 / 4 = 540; snacks 240.
    { values: { calories: 2400, protein: 150, meals: '4', snacks: 10 }, expect: { perMeal: 540, mealCalories: 2160, snackCalories: 240, proteinPerMeal: 37.5 } },
  ],
});
