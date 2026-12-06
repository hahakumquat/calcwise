import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'vertical-jump-power',
  title: 'Vertical Jump Power Calculator (Sayers)',
  category: 'sports',
  description: 'Estimate peak power in watts from your vertical jump height and body mass with the Sayers equation. Also shows watts per kilogram. An estimate only.',
  keywords: ['vertical jump power calculator', 'sayers equation', 'peak power vertical jump', 'jump height to watts', 'lewis formula alternative', 'watts per kg jump'],
  updated: '2026-12-06',
  inputs: [
    { id: 'height', label: 'Vertical jump height', type: 'number', unit: 'length', units: ['cm', 'in'], defaultUnit: 'cm', default: 50, min: 0, info: 'How high you raised your reach in a countermovement jump (standing reach to jump touch). Switch to inches if you prefer.' },
    { id: 'mass', label: 'Body mass', type: 'number', unit: 'mass', units: ['kg', 'lb'], defaultUnit: 'kg', default: 75, min: 1, info: 'Your body weight. Switch to pounds if you prefer; it is converted to kilograms.' },
  ],
  outputs: [
    { id: 'power', label: 'Estimated peak power', suffix: 'W', precision: 0, primary: true, info: '60.7 × jump height (cm) + 45.3 × body mass (kg) − 2055.' },
    { id: 'wkg', label: 'Power per kilogram', suffix: 'W/kg', precision: 1, info: 'Peak power divided by body mass.' },
  ],
  compute: (v) => {
    const hm = num(v.height), kg = num(v.mass);
    if (hm === null || kg === null) return { power: null };
    if (hm <= 0 || kg <= 0) return { power: null, error: 'Enter a jump height and body mass above 0.' };
    const cm = hm * 100;
    const power = 60.7 * cm + 45.3 * kg - 2055;
    if (power <= 0) return { power: null, error: 'These values fall outside the range the equation was fitted to (it needs a jump of roughly 20 cm or more).' };
    return {
      power,
      wkg: power / kg,
      note: 'An estimate from a regression fitted to young athletes, not a lab measurement. Treat it as a rough guide to compare with yourself over time.',
      chart: {
        type: 'bar',
        title: 'Estimated peak power at other jump heights (W)',
        categories: [-10, -5, 0, 5, 10].map((d) => `${Math.round(cm + d)} cm`),
        series: [{ name: 'Peak power', values: [-10, -5, 0, 5, 10].map((d) => 60.7 * (cm + d) + 45.3 * kg - 2055) }],
        highlight: 2,
        format: { format: 'integer' },
      },
      steps: [
        `Height = ${cm.toFixed(1)} cm, mass = ${kg.toFixed(1)} kg`,
        `Power = 60.7 × ${cm.toFixed(1)} + 45.3 × ${kg.toFixed(1)} − 2055 = ${power.toFixed(0)} W`,
        `Per kg = ${power.toFixed(0)} ÷ ${kg.toFixed(1)} = ${(power / kg).toFixed(1)} W/kg`,
      ],
    };
  },
  content: {
    formula: ['Peak power (W) = 60.7 × jump height (cm) + 45.3 × body mass (kg) − 2055'],
    body: [
      'The Sayers equation estimates the peak power produced in a countermovement vertical jump from just two numbers: jump height and body mass. It was fitted to measurements on a force platform, so it avoids needing lab equipment.',
      'Enter your jump height and body mass. Heavier athletes who jump the same height produce more power, and the same body mass with a higher jump gives more power too.',
      'The result is an estimate fitted to young active people, so use it to compare yourself over time or with similar athletes, not as a precise measurement.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A 75 kg athlete who jumps 50 cm: 60.7 × 50 + 45.3 × 75 − 2055 = 3,035 + 3,397.5 − 2,055 = 4,377.5 W, which is 58.4 W/kg.'] },
    ],
    faq: [
      { q: 'What is the Sayers equation?', a: 'Peak power in watts = 60.7 × jump height in cm + 45.3 × body mass in kg − 2055.' },
      { q: 'What power does a 50 cm jump at 75 kg give?', a: 'About 4,378 W, or 58.4 W/kg.' },
      { q: 'How should I measure my vertical jump?', a: 'Stand next to a wall and mark your standing reach. Jump with a countermovement and touch the wall as high as you can. Subtract the standing reach from the jump touch.' },
      { q: 'How accurate is it?', a: 'It is a regression estimate with a typical error of a few hundred watts. Use it for comparing over time, not as an exact number.' },
    ],
    sources: [
      { label: 'Sayers SP, Harackiewicz DV, Harman EA, Frykman PN, Rosenstein MT (1999). Cross-validation of three jump power equations. Med Sci Sports Exerc 31(4):572-577' },
    ],
  },
  related: ['one-rep-max', 'cycling-power-to-weight'],
  examples: [
    // 60.7 × 50 = 3035; 45.3 × 75 = 3397.5; − 2055 = 4377.5; /75 = 58.3667
    { values: { height: 0.5, mass: 75 }, expect: { power: 4377.5, wkg: 58.366667 }, tolerance: 1e-5 },
    // 60.7 × 40 = 2428; 45.3 × 60 = 2718; − 2055 = 3091; /60 = 51.5167
    { values: { height: 0.4, mass: 60 }, expect: { power: 3091, wkg: 51.516667 }, tolerance: 1e-5 },
  ],
});
