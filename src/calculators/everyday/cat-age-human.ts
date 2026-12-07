import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const n1 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

// Year 1 = 15 human years, year 2 adds 9 (24 total), each later year adds 4.
const human = (a: number) => (a <= 1 ? 15 * a : a <= 2 ? 15 + 9 * (a - 1) : 24 + 4 * (a - 2));

const stage = (a: number) => (a < 0.5 ? 'Kitten' : a < 3 ? 'Junior' : a < 7 ? 'Prime adult' : a < 11 ? 'Mature adult' : a < 15 ? 'Senior' : 'Super senior');

export default defineCalculator({
  slug: 'cat-age-human',
  title: 'Cat Age in Human Years Calculator',
  category: 'everyday',
  description: 'Convert your cat\'s age to human years with the standard 15, 24, then plus 4 per year rule, and see how your cat compares at every age up to 25.',
  keywords: ['cat age in human years', 'cat years to human years', 'cat age calculator', 'how old is my cat in human years', 'cat years calculator', 'cat age chart'],
  updated: '2026-11-29',
  inputs: [
    { id: 'age', label: 'Your cat\'s age', type: 'number', default: 5, min: 0.1, max: 30, step: 0.5, suffix: 'years', info: 'Age in years. Use decimals for part years, for example 1.5 for eighteen months.' },
  ],
  outputs: [
    { id: 'humanAge', label: 'Equivalent human age', format: 'number', precision: 1, primary: true, info: 'Year 1 counts as 15, year 2 adds 9, and every later year adds 4.' },
    { id: 'stage', label: 'Typical life stage', format: 'text', info: 'A rough label: kitten, junior, prime adult, mature adult, senior or super senior.' },
  ],
  compute: (v) => {
    const age = num(v.age);
    if (age === null) return { humanAge: null, note: 'Enter your cat\'s age in years.' };
    if (age <= 0) return { humanAge: null, error: 'Enter an age above 0 years.' };
    if (age > 30) return { humanAge: null, error: 'Use an age of 30 years or less.' };
    const h = human(age);
    const xs: number[] = [];
    for (let a = 1; a <= 25; a++) xs.push(a);
    const steps = age <= 1
      ? [`${n1(age)} × 15 = ${n1(h)} human years`]
      : age <= 2
        ? [`15 + 9 × (${n1(age)} − 1) = ${n1(h)} human years`]
        : [`24 + 4 × (${n1(age)} − 2) = ${n1(h)} human years`];
    return {
      humanAge: h,
      stage: stage(age),
      tone: 'ok',
      badge: `About ${Math.round(h)} in human years`,
      chart: {
        type: 'line',
        title: 'Cat age vs human age (years)',
        x: xs,
        xLabel: 'Cat age',
        yLabel: 'Human age',
        yFormat: { format: 'integer' },
        series: [{ name: 'Human years', values: xs.map(human) }],
        markers: age >= 1 && age <= 25 ? [{ x: Math.round(age), label: 'Your cat' }] : undefined,
      },
      steps,
      note: 'This is a fun approximation. Cats age differently by breed, health and lifestyle, so ask your vet about age-appropriate care.',
    };
  },
  content: {
    formula: ['Age 1 or under: human age = 15 × cat age', 'Age 1 to 2: human age = 15 + 9 × (cat age − 1)', 'Over 2: human age = 24 + 4 × (cat age − 2)'],
    body: [
      'A cat\'s first two years pack in as much growing up as a human\'s first two decades. The commonly used rule counts the first year as 15 human years, the second year as another 9 (so 24 at age two), and every year after that as 4.',
      'By that rule a 5-year-old cat is 24 + 12 = 36, a 10-year-old is 24 + 32 = 56, and an 18-month-old is 15 + 4.5 = 19.5. The old rule of multiplying by seven overstates the age of young cats and understates the age of old ones.',
      'It is an approximation, not a medical measure. Indoor cats often live longer than outdoor cats, and breed and health matter. The life stage label is a rough guide only.',
    ],
    faq: [
      { q: 'How old is a 5-year-old cat in human years?', a: 'About 36 human years: 24 for the first two years plus 4 for each of the next three.' },
      { q: 'How old is a 10-year-old cat in human years?', a: 'About 56 human years: 24 + 4 × 8 = 56.' },
      { q: 'How do I convert 1.5 cat years?', a: '15 + 9 × 0.5 = 19.5 human years, since the second year adds 9 human years.' },
      { q: 'Is a cat year really 7 human years?', a: 'No, that is a myth. Cats mature very quickly in the first two years, then age at about 4 human years per year.' },
      { q: 'Is this exact?', a: 'No. It is a common rule of thumb in the style used by veterinary groups. Individual cats vary, so use it for fun rather than for health decisions.' },
    ],
    sources: [],
  },
  related: ['dog-age-human', 'pet-lifetime-cost', 'cat-litter-cost', 'half-age-plus-seven'],
  examples: [
    // 24 + 4 x (5 - 2) = 36
    { values: { age: 5 }, expect: { humanAge: 36 } },
    // 24 + 4 x 8 = 56
    { values: { age: 10 }, expect: { humanAge: 56 } },
    // 15 + 9 x 0.5 = 19.5
    { values: { age: 1.5 }, expect: { humanAge: 19.5 } },
    { values: { age: 2 }, expect: { humanAge: 24 } },
    { values: { age: 0.5 }, expect: { humanAge: 7.5 } },
  ],
});
