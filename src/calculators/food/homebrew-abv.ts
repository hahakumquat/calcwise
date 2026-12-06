import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'homebrew-abv',
  title: 'Homebrew ABV Calculator (OG and FG)',
  category: 'food',
  description: 'Calculate the alcohol by volume of homebrewed beer or cider from original and final gravity, plus apparent attenuation. Includes the high-gravity formula.',
  keywords: ['homebrew abv calculator', 'abv from og and fg', 'original gravity final gravity', 'beer abv calculator', 'apparent attenuation', 'hydrometer abv'],
  updated: '2026-12-06',
  inputs: [
    { id: 'og', label: 'Original gravity (OG)', type: 'number', default: 1.05, min: 1, max: 1.2, step: 0.001, info: 'Hydrometer reading before fermentation, such as 1.050. Use a reading corrected for temperature.' },
    { id: 'fg', label: 'Final gravity (FG)', type: 'number', default: 1.01, min: 0.98, max: 1.2, step: 0.001, info: 'Hydrometer reading when fermentation has finished, such as 1.010. Use a reading corrected for temperature.' },
  ],
  outputs: [
    { id: 'abv', label: 'ABV (simple formula)', suffix: '%', precision: 2, primary: true, info: '(OG − FG) × 131.25. Accurate enough for most beers.' },
    { id: 'abv2', label: 'ABV (high-gravity formula)', suffix: '%', precision: 2, info: '76.08 × (OG − FG) ÷ (1.775 − OG) × (FG ÷ 0.794). Better for strong beers above about 1.070.' },
    { id: 'att', label: 'Apparent attenuation', format: 'percent', precision: 1, info: 'The share of the sugars in the wort that the yeast fermented: (OG − FG) ÷ (OG − 1).' },
  ],
  compute: (v) => {
    const og = num(v.og), fg = num(v.fg);
    if (og === null || fg === null) return { abv: null };
    if (og <= 1) return { abv: null, error: 'Original gravity must be above 1.000.' };
    if (fg > og) return { abv: null, error: 'Final gravity cannot be higher than original gravity.' };
    return {
      abv: (og - fg) * 131.25,
      abv2: (76.08 * (og - fg) / (1.775 - og)) * (fg / 0.794),
      att: (og - fg) / (og - 1),
      note: 'Readings should be corrected for temperature. Both formulas are estimates, and the true value can differ by a few tenths.',
      chart: {
        type: 'bar',
        title: 'ABV by formula (%)',
        categories: ['Simple', 'High-gravity'],
        series: [{ name: 'ABV', values: [(og - fg) * 131.25, (76.08 * (og - fg) / (1.775 - og)) * (fg / 0.794)] }],
        format: { format: 'number' },
      },
      steps: [
        `Simple: (${og} − ${fg}) × 131.25 = ${((og - fg) * 131.25).toFixed(2)}%`,
        `Attenuation: (${og} − ${fg}) ÷ (${og} − 1) = ${(((og - fg) / (og - 1)) * 100).toFixed(1)}%`,
      ],
    };
  },
  content: {
    formula: ['ABV = (OG − FG) × 131.25', 'High-gravity: ABV = 76.08 × (OG − FG) ÷ (1.775 − OG) × (FG ÷ 0.794)', 'Apparent attenuation = (OG − FG) ÷ (OG − 1)'],
    body: [
      'Brewers measure the density of the wort before and after fermentation with a hydrometer. Yeast turns sugar into alcohol and carbon dioxide, so the density falls, and the drop tells you how much alcohol was made.',
      'Enter the original gravity (before fermentation) and the final gravity (after). The simple formula multiplies the drop by 131.25 and is accurate for typical beers. The high-gravity formula is a better fit for strong beers.',
      'For consistent results, correct both readings for temperature, since a hydrometer is calibrated for one temperature, often 20 °C (68 °F).',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['OG 1.050 and FG 1.010: simple ABV = 0.040 × 131.25 = 5.25%. The high-gravity formula gives 5.34%, and the apparent attenuation is 0.040 ÷ 0.050 = 80%.'] },
    ],
    faq: [
      { q: 'How do you calculate ABV from OG and FG?', a: 'Subtract FG from OG and multiply by 131.25. For 1.050 and 1.010 that is 0.040 × 131.25 = 5.25%.' },
      { q: 'Which formula should I use?', a: 'The simple one is fine for most beers. For strong beers above about 1.070 original gravity, the high-gravity formula is closer.' },
      { q: 'What is apparent attenuation?', a: 'The share of the original sugars that fermented: (OG − FG) ÷ (OG − 1). 80% is typical for many ales.' },
      { q: 'Does temperature matter?', a: 'Yes. Hydrometers are calibrated at one temperature, so correct warm or cold readings first.' },
    ],
    sources: [
      { label: 'Palmer, J. How to Brew, chapter on measuring gravity and ABV' },
    ],
  },
  related: ['batch-drink-abv', 'alcohol-units', 'keg-servings'],
  examples: [
    // 0.040 × 131.25 = 5.25; alt 5.3394111; att 0.8
    { values: { og: 1.05, fg: 1.01 }, expect: { abv: 5.25, abv2: 5.3394111, att: 0.8 }, tolerance: 1e-5 },
    // 0.045 × 131.25 = 5.90625; alt 6.1210019; att 0.75
    { values: { og: 1.06, fg: 1.015 }, expect: { abv: 5.90625, abv2: 6.1210019, att: 0.75 }, tolerance: 1e-5 },
  ],
});
