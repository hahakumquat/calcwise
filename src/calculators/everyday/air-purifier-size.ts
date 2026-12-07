import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'air-purifier-size',
  title: 'Air Purifier Size Calculator (CADR Needed)',
  category: 'everyday',
  description: 'Find the CADR in cfm an air purifier needs for your room from floor area, ceiling height and air changes per hour. Includes the common two-thirds rule check.',
  keywords: ['what CADR for a 300 sq ft room', 'air purifier size calculator', 'CADR calculator', 'air purifier for room size', 'air changes per hour purifier'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Floor area', type: 'number', suffix: 'sq ft', default: 300, min: 0, step: 10, info: 'Room length times width, in square feet.' },
    { id: 'height', label: 'Ceiling height', type: 'number', suffix: 'ft', default: 8, min: 0, step: 0.5, info: 'Height of the ceiling in feet.' },
    { id: 'ach', label: 'Air changes per hour', type: 'number', default: 4.8, min: 0, step: 0.1, info: 'How many times per hour the purifier should clean all the room air. 4.8 is an example that gives roughly the common two-thirds of floor area rule at 8 ft; use more for smoke or heavy allergies.' },
  ],
  outputs: [
    { id: 'cadr', label: 'CADR needed', format: 'number', precision: 1, suffix: 'cfm', primary: true, info: 'Room volume × air changes per hour ÷ 60.' },
    { id: 'volume', label: 'Room volume', format: 'number', precision: 0, suffix: 'ft³', info: 'Floor area × ceiling height.' },
  ],
  compute: (v) => {
    const a = num(v.area), h = num(v.height), n = num(v.ach);
    if ([a, h, n].some((x) => x === null)) return { cadr: null };
    if (a! < 0 || h! < 0 || n! < 0) return { cadr: null, error: 'Enter values of 0 or more.' };
    const volume = a! * h!;
    const cadr = (volume * n!) / 60;
    return {
      cadr, volume,
      tone: 'ok',
      badge: `${fmt(+cadr.toFixed(1))} cfm CADR`,
      note: `A ${fmt(a!)} sq ft room with ${fmt(h!)} ft ceilings holds ${fmt(+volume.toFixed(0))} ft³. Cleaning it ${fmt(n!)} times an hour needs a CADR of about ${fmt(+cadr.toFixed(1))} cfm. Look for the smoke or particle CADR on the box.`,
      chart: {
        type: 'bar',
        title: 'CADR needed by air changes per hour (cfm)',
        categories: ['2 ACH', '4 ACH', '5 ACH', '6 ACH'],
        series: [{ name: 'cfm', values: [2, 4, 5, 6].map((x) => +((volume * x) / 60).toFixed(1)) }],
        format: { format: 'number' },
      },
      steps: [
        `Volume = ${fmt(a!)} × ${fmt(h!)} = ${fmt(+volume.toFixed(0))} ft³`,
        `CADR = ${fmt(+volume.toFixed(0))} × ${fmt(n!)} ÷ 60 = ${fmt(+cadr.toFixed(1))} cfm`,
      ],
    };
  },
  content: {
    formula: ['Room volume = floor area × ceiling height', 'CADR (cfm) = volume × air changes per hour ÷ 60'],
    body: [
      'CADR is the clean air delivery rate, in cubic feet per minute. To clean a room a set number of times per hour, multiply its volume by that number and divide by 60 minutes. A 300 sq ft room with 8 ft ceilings is 2,400 cubic feet, so 4.8 changes an hour needs 192 cfm.',
      'The 4.8 default is an example. At an 8 ft ceiling it works out to a CADR of 0.64 times the floor area, close to the common two-thirds of floor area rule of thumb. For smoke, pets or allergies you may want more air changes. Higher ceilings need more CADR.',
      'Check the CADR on the box for the pollutant you care about, because smoke, dust and pollen ratings differ. The result does not account for open doors or the room layout.',
    ],
    sections: [],
    faq: [
      { q: 'What CADR do I need for a 300 sq ft room?', a: 'With 8 ft ceilings and 4.8 air changes an hour, 192 cfm. The room holds 2,400 cubic feet.' },
      { q: 'What does CADR mean?', a: 'Clean air delivery rate, the volume of filtered air a purifier delivers per minute, in cubic feet per minute (cfm).' },
      { q: 'What is the two-thirds rule?', a: 'It says the CADR should be about two-thirds of the floor area, so 200 cfm for 300 sq ft. At an 8 ft ceiling, 4.8 air changes an hour gives 0.64 times the area, or 192 cfm, which is close.' },
      { q: 'How many air changes per hour should I use?', a: 'It depends on the pollutant and your needs. 4.8 is an example; enter a higher number for smoke or heavy allergies.' },
    ],
    sources: [
      { label: 'U.S. EPA: Guide to air cleaners in the home', url: 'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home' },
    ],
  },
  related: ['room-lumens-needed', 'humidifier-runtime', 'furnace-filter-cost', 'rug-size-guide'],
  examples: [
    // 300*8 = 2400; *4.8 = 11520; /60 = 192
    { values: { area: 300, height: 8, ach: 4.8 }, expect: { volume: 2400, cadr: 192 }, tolerance: 1e-9 },
    // 450*9 = 4050; *5 = 20250; /60 = 337.5
    { values: { area: 450, height: 9, ach: 5 }, expect: { volume: 4050, cadr: 337.5 }, tolerance: 1e-9 },
  ],
});
