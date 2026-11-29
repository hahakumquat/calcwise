import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f = (n: number, d = 1) => n.toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'label-sodium-sugar-total',
  title: 'Label Sodium and Added Sugar Total',
  seoTitle: 'Sodium and Added Sugar Daily Limit Check',
  metaDescription: 'Enter servings eaten and the label sodium and added sugars per serving to see the total, the percent of your daily limits and servings left before them.',
  category: 'health',
  description: 'Add up sodium and added sugars from a nutrition label for the servings you eat, see the percent of each daily limit and how many more servings fit.',
  updated: '2026-11-29',
  keywords: ['sodium per serving calculator', 'added sugar daily limit', 'nutrition label sodium total', 'how much sodium did I eat', 'added sugars percent daily value', 'sodium limit 2300 mg'],
  inputs: [
    { id: 'servings', label: 'Servings eaten', type: 'number', default: 1.5, min: 0, step: 0.25, info: 'How many label servings you ate. Decimals are fine, for example 1.5.' },
    { id: 'sodium', label: 'Sodium per serving', type: 'number', suffix: 'mg', default: 480, min: 0, step: 5, info: 'Milligrams of sodium in one serving, from the Nutrition Facts label.' },
    { id: 'sugar', label: 'Added sugars per serving', type: 'number', suffix: 'g', default: 12, min: 0, step: 0.5, info: 'Grams listed under "Includes added sugars" on the label, per serving.' },
    { id: 'sodiumLimit', label: 'Daily sodium limit', type: 'number', suffix: 'mg', default: 2300, min: 1, step: 50, help: 'Default is the FDA Daily Value. Edit it if your clinician gave you a different target.', info: 'Your daily sodium limit in mg. The default of 2,300 mg is the FDA Daily Value used on labels.' },
    { id: 'sugarLimit', label: 'Daily added sugars limit', type: 'number', suffix: 'g', default: 50, min: 1, step: 1, help: 'Default is the FDA Daily Value. Edit it to use your own target.', info: 'Your daily added sugars limit in grams. The default of 50 g is the FDA Daily Value used on labels.' },
  ],
  outputs: [
    { id: 'sodiumPct', label: 'Share of daily sodium limit', format: 'percent', precision: 1, primary: true, info: 'Sodium eaten ÷ daily sodium limit.' },
    { id: 'sugarPct', label: 'Share of daily added sugars limit', format: 'percent', precision: 1, info: 'Added sugars eaten ÷ daily added sugars limit.' },
    { id: 'sodiumTotal', label: 'Sodium eaten', precision: 0, suffix: 'mg', info: 'Servings × sodium per serving.' },
    { id: 'sugarTotal', label: 'Added sugars eaten', precision: 1, suffix: 'g', info: 'Servings × added sugars per serving.' },
    { id: 'sodiumLeft', label: 'More servings before the sodium limit', format: 'integer', info: 'Whole servings that still fit: (limit − eaten) ÷ sodium per serving, rounded down. 0 if you are at or over.' },
    { id: 'sugarLeft', label: 'More servings before the sugar limit', format: 'integer', info: 'Whole servings that still fit: (limit − eaten) ÷ added sugars per serving, rounded down. 0 if you are at or over.' },
  ],
  compute: (v) => {
    const n = num(v.servings), na = num(v.sodium), su = num(v.sugar), nl = num(v.sodiumLimit), sl = num(v.sugarLimit);
    if (n === null || na === null || su === null || nl === null || sl === null) return { sodiumPct: null };
    if (n < 0 || na < 0 || su < 0) return { sodiumPct: null };
    if (nl <= 0 || sl <= 0) return { sodiumPct: null, error: 'Daily limits must be above 0.' };
    const sodiumTotal = n * na, sugarTotal = n * su;
    const sodiumPct = sodiumTotal / nl, sugarPct = sugarTotal / sl;
    // Small epsilon guards against float error such as 2.9999999 for an exact 3.
    const left = (limit: number, eaten: number, per: number) => (per > 0 ? Math.max(0, Math.floor((limit - eaten) / per + 1e-9)) : null);
    const sodiumLeft = left(nl, sodiumTotal, na);
    const sugarLeft = left(sl, sugarTotal, su);
    const worst = Math.max(sodiumPct, sugarPct);
    const tone = worst > 1 ? 'bad' : worst >= 0.5 ? 'ok' : 'good';
    const badge = worst > 1 ? 'Over a daily limit' : worst >= 0.5 ? 'Over half of a limit' : 'Well within limits';
    const out: Record<string, unknown> = {
      sodiumPct, sugarPct, sodiumTotal, sugarTotal, sodiumLeft, sugarLeft, tone, badge,
      chart: {
        type: 'bar',
        title: 'Share of each daily limit used (%)',
        categories: ['Sodium', 'Added sugars'],
        series: [{ name: 'Percent of limit', values: [sodiumPct * 100, sugarPct * 100] }],
        format: { format: 'number', suffix: '%' },
      },
      steps: [
        `Sodium = ${f(n, 2)} × ${f(na)} mg = ${f(sodiumTotal)} mg; ${f(sodiumTotal)} ÷ ${f(nl)} = ${f(sodiumPct * 100)}% of the limit`,
        `Added sugars = ${f(n, 2)} × ${f(su)} g = ${f(sugarTotal)} g; ${f(sugarTotal)} ÷ ${f(sl)} = ${f(sugarPct * 100)}% of the limit`,
        sodiumLeft === null ? 'No sodium per serving, so no servings are limited by sodium.' : `Servings left for sodium = (${f(nl)} − ${f(sodiumTotal)}) ÷ ${f(na)} = ${f(Math.max(0, (nl - sodiumTotal) / na), 2)}, rounded down to ${sodiumLeft}`,
        sugarLeft === null ? 'No added sugars per serving, so no servings are limited by sugar.' : `Servings left for added sugars = (${f(sl)} − ${f(sugarTotal)}) ÷ ${f(su)} = ${f(Math.max(0, (sl - sugarTotal) / su), 2)}, rounded down to ${sugarLeft}`,
      ],
      note: 'This counts one food only. Sodium and sugar from everything else you eat today also count toward the limit. General information, not medical advice.',
    };
    return out as ReturnType<Parameters<typeof defineCalculator>[0]['compute']>;
  },
  content: {
    formula: [
      'Eaten = servings × amount per serving',
      'Share of limit = eaten ÷ daily limit',
      'Servings left = round down((limit − eaten) ÷ amount per serving)',
    ],
    body: [
      'Nutrition labels list sodium and added sugars for one serving, but most people eat more or less than that. This calculator multiplies the label numbers by the servings you ate and compares the total with a daily limit.',
      'Assumption: the default limits are 2,300 mg of sodium and 50 g of added sugars, which are the FDA Daily Values used for the percent figures on US labels. We could not open the FDA page while building this tool, so treat both as editable assumptions and check them against the FDA source below. Change them if your clinician or health plan gives you a different target.',
      'The result covers a single food. Your day includes everything else you eat and drink, so a food that uses a third of your limit leaves less than two thirds for the rest of the day.',
      'Servings left are rounded down to whole servings, because half a serving past the limit is still past the limit.',
    ],
    faq: [
      { q: 'How much sodium and added sugar is 1.5 servings?', a: 'Multiply by 1.5. At 480 mg of sodium and 12 g of added sugars per serving, that is 720 mg of sodium and 18 g of added sugars.' },
      { q: 'What percent of the daily limit is that?', a: 'With the default limits, 720 mg ÷ 2,300 mg = 31.3% of sodium, and 18 g ÷ 50 g = 36% of added sugars.' },
      { q: 'How many more servings fit before the limit?', a: 'For sodium, (2,300 − 720) ÷ 480 = 3.29, so 3 more servings. For added sugars, (50 − 18) ÷ 12 = 2.67, so 2 more. Sugar is the tighter limit here.' },
      { q: 'Where do 2,300 mg and 50 g come from?', a: 'They are the FDA Daily Values for sodium and added sugars used on Nutrition Facts labels. They are editable here in case you follow a different target.' },
      { q: 'Is this medical advice?', a: 'No. It is simple arithmetic on label numbers. People with high blood pressure, kidney disease or diabetes should follow the targets their clinician gives them.' },
    ],
    sources: [
      { label: 'U.S. FDA: Daily Value on the Nutrition and Supplement Facts Labels (sodium 2,300 mg, added sugars 50 g; not opened while building, please verify)', url: 'https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels' },
    ],
  },
  related: ['macro-calories-check', 'fiber-intake', 'protein-cost', 'calories-per-dollar'],
  examples: [
    // 1.5 x 480 = 720 mg; 720 / 2300 = 0.3130435; (2300-720)/480 = 3.2917 -> 3
    // 1.5 x 12 = 18 g; 18 / 50 = 0.36; (50-18)/12 = 2.667 -> 2
    { values: { servings: 1.5, sodium: 480, sugar: 12, sodiumLimit: 2300, sugarLimit: 50 }, expect: { sodiumTotal: 720, sugarTotal: 18, sodiumPct: 720 / 2300, sugarPct: 0.36, sodiumLeft: 3, sugarLeft: 2 }, tolerance: 1e-6 },
    // 5 x 500 = 2500 mg > 2300 -> left 0; 5 x 10 = 50 g = exactly the limit -> 100%, left 0
    { values: { servings: 5, sodium: 500, sugar: 10, sodiumLimit: 2300, sugarLimit: 50 }, expect: { sodiumTotal: 2500, sodiumPct: 2500 / 2300, sugarPct: 1, sodiumLeft: 0, sugarLeft: 0 }, tolerance: 1e-6 },
  ],
});
