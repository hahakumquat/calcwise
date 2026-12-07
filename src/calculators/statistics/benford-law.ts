import { defineCalculator } from '../../lib/types';

const expected = (d: number) => Math.log10(1 + 1 / d);
// Chi-square critical value, 8 degrees of freedom, 5% significance.
const CRIT = 15.507;

export default defineCalculator({
  slug: 'benford-law',
  title: "Benford's Law Calculator",
  category: 'statistics',
  description: "Check a list of numbers against Benford's law: see the expected first-digit percentages, your observed ones, and a chi-square test, charted side by side.",
  keywords: ["benford's law calculator", 'benford law first digit', 'benford distribution', 'first digit law', 'benford law fraud detection', 'leading digit frequency'],
  inputs: [
    { id: 'data', label: 'Your numbers', type: 'list', default: '1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072, 262144, 524288', placeholder: 'Numbers separated by commas, spaces or new lines', info: 'Paste your data, separated by commas, spaces or new lines. Only the first non-zero digit of each number is used. Zeros are skipped and signs are ignored.' },
  ],
  outputs: [
    { id: 'verdict', label: 'Fits Benford’s law?', primary: true, format: 'text', info: 'Whether the chi-square statistic is below 15.507, the 5% critical value for 8 degrees of freedom. Small lists rarely show strong evidence either way.' },
    { id: 'count', label: 'Numbers used', format: 'integer', info: 'How many non-zero numbers were counted.' },
    { id: 'ones', label: 'Share starting with 1', suffix: '%', precision: 1, info: 'The percentage of your numbers that start with 1. Benford’s law expects 30.1%.' },
    { id: 'chi', label: 'Chi-square statistic', precision: 3, info: 'The sum of (observed − expected)² ÷ expected over digits 1 to 9, using counts. Larger means a worse fit.' },
    { id: 'mad', label: 'Mean absolute deviation', precision: 4, info: 'The average gap between the observed and expected proportions across the nine digits. Nigrini’s rule of thumb: under 0.006 is close, over 0.015 is non-conforming (for large samples).' },
  ],
  compute: (v) => {
    const raw = Array.isArray(v.data) ? (v.data as number[]) : [];
    const nums = raw.filter((x) => typeof x === 'number' && Number.isFinite(x) && x !== 0);
    if (nums.length === 0) return { verdict: null, note: 'Enter at least one non-zero number.' };
    const counts = Array(10).fill(0);
    for (const x of nums) counts[Number(Math.abs(x).toExponential()[0])]++;
    const n = nums.length;
    let chi = 0, madSum = 0;
    for (let d = 1; d <= 9; d++) {
      const e = n * expected(d);
      chi += (counts[d] - e) ** 2 / e;
      madSum += Math.abs(counts[d] / n - expected(d));
    }
    const mad = madSum / 9;
    const fits = chi < CRIT;
    const cats = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    return {
      verdict: fits ? 'Consistent with Benford’s law' : 'Does not fit Benford’s law',
      count: n,
      ones: (counts[1] / n) * 100,
      chi,
      mad,
      tone: fits ? 'good' : 'warn',
      chart: {
        type: 'bar',
        title: 'First-digit share: expected vs observed (%)',
        categories: cats,
        series: [
          { name: 'Expected (Benford)', values: cats.map((_, i) => Math.round(expected(i + 1) * 1000) / 10) },
          { name: 'Observed', values: cats.map((_, i) => Math.round((counts[i + 1] / n) * 1000) / 10) },
        ],
        format: { suffix: '%' },
      },
      steps: [
        `Counted ${n} non-zero numbers by first digit: ${cats.map((c, i) => `${c}: ${counts[i + 1]}`).join(', ')}`,
        `Expected share of digit d = log₁₀(1 + 1/d): 1 → 30.1%, 2 → 17.6%, 9 → 4.6%`,
        `χ² = Σ (observed − expected)² ÷ expected = ${chi.toFixed(3)} against the 5% critical value ${CRIT} (8 degrees of freedom)`,
      ],
    };
  },
  content: {
    formula: ['P(d) = log₁₀(1 + 1/d), for d = 1 to 9', 'χ² = Σ (observed − expected)² ÷ expected, 8 degrees of freedom'],
    body: [
      'Benford’s law says that in many real-world data sets, the first digit is not spread evenly. Around 30.1% of numbers start with 1, 17.6% with 2, and only 4.6% with 9. The expected share of digit d is log₁₀(1 + 1/d). The nine shares add up to 100%.',
      'It works best on data that spans several orders of magnitude and grows multiplicatively: populations, invoice totals, river lengths, powers of 2. It fails for data with a narrow range, such as adult heights, or with assigned numbers such as phone numbers.',
      'The calculator takes the first non-zero digit of every number you paste, compares the counts with the expected counts, and runs a chi-square test. A fit is not proof of honesty and a misfit is not proof of fraud: auditors use it only to decide where to look more closely. The test needs a decent sample, and a few hundred numbers is better than twenty.',
    ],
    faq: [
      { q: 'What are the Benford percentages for digits 1 to 9?', a: '30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1 and 4.6 percent. They come from log₁₀(1 + 1/d) and sum to 100%.' },
      { q: 'Do the powers of 2 follow Benford’s law?', a: 'Yes, in the long run. The default list is 2⁰ to 2¹⁹ (20 numbers): 6 start with 1, which is 30%, and the chi-square is 3.610, below 15.507, so it fits.' },
      { q: 'How is the chi-square test decided?', a: 'We add up (observed − expected)² ÷ expected for the nine digits. With 8 degrees of freedom, a value above 15.507 means the fit is rejected at the 5% level.' },
      { q: 'Can Benford’s law prove fraud?', a: 'No. It only flags data worth a closer look. Many honest data sets do not follow it, and some falsified ones do.' },
    ],
    sources: [
      { label: 'Wikipedia: Benford’s law', url: 'https://en.wikipedia.org/wiki/Benford%27s_law' },
      { label: 'Wolfram MathWorld: Benford’s Law', url: 'https://mathworld.wolfram.com/BenfordsLaw.html' },
    ],
  },
  related: ['chi-square-test', 'coefficient-of-variation', 'bayes-theorem', 'cronbach-alpha'],
  examples: [
    // counts 1:6 2:4 3:2 4:2 5:2 6:2 8:2 of 20; chi 3.6103, MAD 0.02883
    { values: { data: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072, 262144, 524288] }, expect: { count: 20, ones: 30, chi: 3.6102977, mad: 0.02882626, verdict: 'Consistent with Benford’s law' } },
    // all start with 9: chi huge
    { values: { data: [9, 90, 900, 9000, 95, 98, 91, 97, 93, 99] }, expect: { count: 10, ones: 0, verdict: 'Does not fit Benford’s law' } },
  ],
});
