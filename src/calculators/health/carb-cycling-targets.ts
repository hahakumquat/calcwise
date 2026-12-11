import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'carb-cycling-targets',
  title: 'Carb Cycling Calculator',
  category: 'health',
  description: 'Split a weekly carb total into high and low carb days. Enter your average carbs, high days and protein and fat to see low-day carbs and calories.',
  keywords: ['carb cycling calculator', 'carb cycling macros', 'high carb low carb days', 'carb cycling plan', 'low day carbs calculator'],
  updated: '2026-12-11',
  inputs: [
    { id: 'avg', label: 'Average carbs per day', type: 'number', suffix: 'g', default: 250, min: 0, max: 1500, step: 5, info: 'Your usual daily carbs. The weekly total stays the same.' },
    { id: 'highDays', label: 'High-carb days per week', type: 'number', default: 3, min: 1, max: 6, step: 1, info: 'Often training days. Between 1 and 6.' },
    { id: 'highCarbs', label: 'Carbs on a high day', type: 'number', suffix: 'g', default: 350, min: 0, max: 1500, step: 5, info: 'Carbs you plan to eat on each high day.' },
    { id: 'protein', label: 'Protein per day', type: 'number', suffix: 'g', default: 150, min: 0, max: 600, step: 5, info: 'Held the same every day.' },
    { id: 'fat', label: 'Fat per day', type: 'number', suffix: 'g', default: 70, min: 0, max: 400, step: 5, info: 'Held the same every day.' },
  ],
  outputs: [
    { id: 'low', label: 'Carbs on a low day', format: 'number', precision: 0, suffix: 'g', primary: true, info: '(Average × 7 − high days × high carbs) ÷ low days.' },
    { id: 'highKcal', label: 'Calories on a high day', format: 'integer', suffix: 'kcal', info: 'Protein × 4 + fat × 9 + carbs × 4.' },
    { id: 'lowKcal', label: 'Calories on a low day', format: 'integer', suffix: 'kcal', info: 'Same formula with low-day carbs.' },
    { id: 'avgKcal', label: 'Average calories per day', format: 'integer', suffix: 'kcal', info: 'Weekly calories ÷ 7.' },
    { id: 'weekly', label: 'Weekly carb total', format: 'integer', suffix: 'g', info: 'Average carbs × 7.' },
  ],
  compute: (v) => {
    const a = [v.avg, v.highDays, v.highCarbs, v.protein, v.fat].map(num);
    if (a.some((x) => x === null)) return { low: null };
    const [avg, hdRaw, highCarbs, protein, fat] = a as number[];
    const hd = Math.round(hdRaw);
    if (hd < 1 || hd > 6) return { low: null, error: 'Choose between 1 and 6 high-carb days.' };
    if (avg < 0 || highCarbs < 0 || protein < 0 || fat < 0) return { low: null, error: 'Enter amounts of 0 or more.' };
    const weekly = avg * 7;
    const ld = 7 - hd;
    const low = (weekly - hd * highCarbs) / ld;
    if (low < 0) return { low: null, error: 'Your high days already use more than the weekly carb total. Lower the high-day carbs or high days, or raise the average.' };
    const base = protein * 4 + fat * 9;
    const highKcal = base + highCarbs * 4;
    const lowKcal = base + low * 4;
    const avgKcal = (hd * highKcal + ld * lowKcal) / 7;
    return {
      low, highKcal, lowKcal, avgKcal, weekly,
      tone: 'ok',
      badge: `${fmt(low)} g low days`,
      chart: {
        type: 'bar',
        title: 'Carbs each day of the week (g)',
        categories: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
        series: [{ name: 'Carbs', values: Array.from({ length: 7 }, (_, i) => +(i < hd ? highCarbs : low).toFixed(1)) }],
        format: { format: 'number' },
      },
      steps: [
        `Weekly carbs = ${fmt(avg)} × 7 = ${fmt(weekly)} g`,
        `Low-day carbs = (${fmt(weekly)} − ${hd} × ${fmt(highCarbs)}) ÷ ${ld} = ${fmt(low, 1)} g`,
        `High day = ${fmt(protein)} × 4 + ${fmt(fat)} × 9 + ${fmt(highCarbs)} × 4 = ${fmt(highKcal)} kcal`,
        `Low day = ${fmt(protein)} × 4 + ${fmt(fat)} × 9 + ${fmt(low, 1)} × 4 = ${fmt(lowKcal)} kcal`,
        `Average = (${hd} × ${fmt(highKcal)} + ${ld} × ${fmt(lowKcal)}) ÷ 7 = ${fmt(avgKcal)} kcal`,
      ],
      note: `High days are ${fmt(highCarbs - low)} g above low days. The weekly carb total stays ${fmt(weekly)} g, the same as eating ${fmt(avg)} g every day. Calories use 4 kcal per gram of carbs and protein and 9 per gram of fat. This is planning arithmetic, not medical advice.`,
    };
  },
  content: {
    formula: [
      'Weekly carbs = average carbs × 7',
      'Low-day carbs = (weekly carbs − high days × high-day carbs) ÷ (7 − high days)',
      'Calories = protein × 4 + fat × 9 + carbs × 4',
      'Average calories = (high days × high-day calories + low days × low-day calories) ÷ 7',
    ],
    body: [
      'Carb cycling means eating more carbohydrate on some days and less on others. This calculator keeps your weekly carb total the same as a steady plan, so you can see exactly how low the low days must be for the high days you want.',
      'Protein and fat stay the same every day, so only carbs move. Calories use the standard energy factors of 4 kcal per gram for carbs and protein and 9 kcal per gram for fat.',
      'This is arithmetic on your own numbers, not medical or dietary advice. Everything runs in your browser and nothing is stored.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'At 250 g average carbs, the week totals 1,750 g. Three high days at 350 g use 1,050 g, leaving 700 g across four low days, which is 175 g each.',
          'With 150 g protein and 70 g fat, a high day is 600 + 630 + 1,400 = 2,630 kcal and a low day is 600 + 630 + 700 = 1,930 kcal. The week averages 2,230 kcal a day.',
        ],
      },
    ],
    faq: [
      { q: 'Does carb cycling beat steady intake?', a: 'We make no claim either way. With the defaults the weekly carb total is 1,750 g in both cases, and this tool only shows how to split it.' },
      { q: 'How do I pick high-carb days?', a: 'Many people choose their hardest training days. It is your call, and this calculator only needs how many there are.' },
      { q: 'Why 4, 4 and 9 for calories?', a: 'They are the standard energy factors: 4 kcal per gram of carbohydrate or protein and 9 kcal per gram of fat. Labels can differ slightly.' },
      { q: 'What do I get with the defaults?', a: 'Low days are 175 g carbs and 1,930 kcal, high days are 2,630 kcal, and the average is 2,230 kcal a day. This is not medical advice.' },
    ],
    sources: [],
  },
  related: ['macro', 'tdee', 'weekly-calorie-budget', 'weekly-activity-minutes'],
  examples: [
    // weekly 1750; low (1750-1050)/4 = 175; high kcal 600+630+1400 = 2630; low 600+630+700 = 1930; avg (3*2630+4*1930)/7 = 15610/7 = 2230
    { values: { avg: 250, highDays: 3, highCarbs: 350, protein: 150, fat: 70 }, expect: { low: 175, highKcal: 2630, lowKcal: 1930, avgKcal: 2230, weekly: 1750 }, tolerance: 0.001 },
    // weekly 1400; 2 high days at 300 = 600; low 800/5 = 160; high kcal 500+450+1200 = 2150; low 500+450+640 = 1590; avg (4300+7950)/7 = 1750
    { values: { avg: 200, highDays: 2, highCarbs: 300, protein: 125, fat: 50 }, expect: { low: 160, highKcal: 2150, lowKcal: 1590, avgKcal: 1750, weekly: 1400 }, tolerance: 0.001 },
  ],
});
