import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

// 1 oz (28,350 mg) of pure chlorine in 10,000 US gal (37,854 L) = 0.749 ppm
const PPM_PER_OZ_PER_10K_GAL = 0.749;

export default defineCalculator({
  slug: 'pool-shock-dose',
  title: 'Pool Shock Calculator: How Much Shock to Add',
  category: 'everyday',
  description: 'Find how many ounces and pounds of pool shock raise your chlorine by a set ppm, from pool gallons and the shock strength on the label (cal-hypo is often 65%).',
  keywords: ['how much shock for my pool', 'pool shock calculator', 'pool shock dosage', 'raise chlorine ppm calculator', 'cal hypo shock amount'],
  updated: '2026-12-01',
  inputs: [
    { id: 'gallons', label: 'Pool volume', type: 'number', suffix: 'gal', default: 15000, min: 0, step: 500, info: 'US gallons of water in the pool. If you do not know it, use the pool volume calculator.' },
    { id: 'ppm', label: 'Chlorine to add', type: 'number', suffix: 'ppm', default: 10, min: 0, step: 1, info: 'How many ppm you want to raise the chlorine by. The default is an example; follow your product label or pool professional for your target.' },
    { id: 'strength', label: 'Shock strength', type: 'number', suffix: '%', default: 65, min: 0, max: 100, step: 1, info: 'Percent available chlorine printed on the shock label. Calcium hypochlorite is often about 65%; check your product.' },
  ],
  outputs: [
    { id: 'oz', label: 'Shock needed', format: 'number', precision: 1, suffix: 'oz', primary: true, info: 'Ounces by weight of shock product: ppm × gallons ÷ 10,000 ÷ 0.749 ÷ strength.' },
    { id: 'lb', label: 'Shock needed in pounds', format: 'number', precision: 2, suffix: 'lb', info: 'Ounces ÷ 16.' },
    { id: 'pure', label: 'Pure chlorine needed', format: 'number', precision: 1, suffix: 'oz', info: 'The active chlorine alone, before adjusting for product strength.' },
  ],
  compute: (v) => {
    const g = num(v.gallons), p = num(v.ppm), s = num(v.strength);
    if ([g, p, s].some((x) => x === null)) return { oz: null };
    if (g! < 0 || p! < 0 || s! <= 0 || s! > 100) return { oz: null, error: 'Enter gallons and ppm of 0 or more, and a strength above 0 and up to 100.' };
    const pure = (p! * g!) / 10000 / PPM_PER_OZ_PER_10K_GAL;
    const oz = pure / (s! / 100);
    const lb = oz / 16;
    return {
      oz, lb, pure,
      tone: 'ok',
      badge: `${fmt(+lb.toFixed(2))} lb of shock`,
      note: 'Pool shock is a strong oxidizer. Add it as the label directs, never mix products, and wait for chlorine to fall to a safe level before swimming.',
      chart: {
        type: 'bar',
        title: 'Chlorine and shock needed (oz)',
        categories: ['Pure chlorine', 'Shock product'],
        series: [{ name: 'oz', values: [+pure.toFixed(2), +oz.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `Pure chlorine = ${fmt(p!)} ppm × ${fmt(g!)} gal ÷ 10,000 ÷ 0.749 = ${fmt(+pure.toFixed(2))} oz`,
        `Shock product = ${fmt(+pure.toFixed(2))} ÷ ${fmt(s! / 100)} = ${fmt(+oz.toFixed(2))} oz`,
        `Pounds = ${fmt(+oz.toFixed(2))} ÷ 16 = ${fmt(+lb.toFixed(2))} lb`,
      ],
    };
  },
  content: {
    formula: [
      'Pure chlorine (oz) = ppm × gallons ÷ 10,000 ÷ 0.749',
      'Shock needed (oz) = pure chlorine ÷ (strength % ÷ 100)',
      'Pounds = ounces ÷ 16',
    ],
    body: [
      'One ounce of pure chlorine raises the free chlorine in 10,000 US gallons by about 0.749 ppm. That comes from 28,350 mg in an ounce spread over 37,854 litres. Scale it to your pool, then divide by the shock strength because the product is only partly chlorine.',
      'For a 15,000 gallon pool raised by 10 ppm with 65% shock, you need 20 oz of pure chlorine, which is 30.8 oz of product, or about 1.93 lb. Shock strength varies, so read the label. Unstabilized and stabilized products can differ.',
      'This estimates the dose only. Follow the product label for how to add it and how long to wait before swimming. If you need your volume, try the pool volume calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much shock do I need for a 15,000 gallon pool?', a: 'To raise chlorine by 10 ppm with 65% shock, about 30.8 oz, or 1.93 lb. Change the ppm and strength to match your product.' },
      { q: 'Where does 0.749 ppm come from?', a: 'One ounce of pure chlorine is 28,350 mg. In 10,000 US gallons (37,854 L) that is 28,350 ÷ 37,854 = 0.749 mg/L, or 0.749 ppm.' },
      { q: 'What strength should I enter?', a: 'Enter the available chlorine percentage on the label. Calcium hypochlorite is often 65%, but products differ. A stronger product means less is needed.' },
      { q: 'How many ppm should I raise?', a: 'That depends on your pool and product. The 10 ppm default is only an example. Check the label or a pool professional for a target.' },
    ],
    sources: [
      { label: 'CDC Healthy Swimming', url: 'https://www.cdc.gov/healthy-swimming/' },
    ],
  },
  related: ['pool-volume', 'aquarium-water-change', 'office-lottery-pool-share'],
  examples: [
    // 10*15000/10000 = 15 / 0.749 = 20.0267 oz pure; /0.65 = 30.8103; /16 = 1.92564
    { values: { gallons: 15000, ppm: 10, strength: 65 }, expect: { pure: 20.026702, oz: 30.810311, lb: 1.925644 }, tolerance: 1e-4 },
    // 20000 gal, 5 ppm, 100%: 5*2 = 10 / 0.749 = 13.351135 oz; /16 = 0.834446
    { values: { gallons: 20000, ppm: 5, strength: 100 }, expect: { pure: 13.351135, oz: 13.351135, lb: 0.834446 }, tolerance: 1e-4 },
  ],
});
