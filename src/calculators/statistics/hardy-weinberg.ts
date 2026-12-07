import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'hardy-weinberg',
  title: 'Hardy-Weinberg Equilibrium Calculator',
  category: 'statistics',
  description: 'Find genotype frequencies (AA, Aa, aa), carrier frequency and expected counts from an allele frequency or a recessive phenotype frequency, using Hardy-Weinberg.',
  keywords: ['hardy weinberg calculator', 'hardy-weinberg equilibrium', 'p and q allele frequency', 'carrier frequency calculator', 'genotype frequency calculator'],
  updated: '2026-12-05',
  inputs: [
    { id: 'mode', label: 'I know the', type: 'select', default: 'p', info: 'Start from the dominant allele frequency p, or from the share of the population showing the recessive trait (q²).', options: [{ value: 'p', label: 'Dominant allele frequency (p)' }, { value: 'q2', label: 'Recessive phenotype frequency (q²)' }] },
    { id: 'value', label: 'Frequency (0 to 1)', type: 'number', default: 0.3, min: 0, max: 1, step: 0.01, info: 'A decimal from 0 to 1. For p = 30% enter 0.3. For q² = 49% enter 0.49.' },
    { id: 'n', label: 'Population size', type: 'number', default: 1000, min: 1, step: 1, info: 'Used to turn frequencies into expected head counts.' },
  ],
  outputs: [
    { id: 'carriers', label: 'Carriers (Aa, 2pq)', format: 'number', precision: 4, primary: true, info: 'Frequency of heterozygotes, who carry the recessive allele without showing the trait.' },
    { id: 'p', label: 'Dominant allele p', format: 'number', precision: 4, info: 'Frequency of allele A.' },
    { id: 'q', label: 'Recessive allele q', format: 'number', precision: 4, info: 'Frequency of allele a, equal to 1 − p.' },
    { id: 'AA', label: 'Homozygous dominant (AA, p²)', format: 'number', precision: 4, info: 'Frequency of AA, which is p multiplied by itself.' },
    { id: 'aa', label: 'Homozygous recessive (aa, q²)', format: 'number', precision: 4, info: 'Frequency of aa, which is q multiplied by itself.' },
    { id: 'nAA', label: 'Expected AA', format: 'number', precision: 1, info: 'p² × population size.' },
    { id: 'nAa', label: 'Expected Aa', format: 'number', precision: 1, info: '2pq × population size.' },
    { id: 'naa', label: 'Expected aa', format: 'number', precision: 1, info: 'q² × population size.' },
  ],
  compute: (v) => {
    const x = num(v.value), n = num(v.n);
    if (x === null || n === null) return { carriers: null };
    if (x < 0 || x > 1) return { carriers: null, error: 'Enter a frequency between 0 and 1.' };
    if (n < 1) return { carriers: null, error: 'Enter a population of at least 1.' };
    const fromQ2 = v.mode === 'q2';
    const q = fromQ2 ? Math.sqrt(x) : 1 - x;
    const p = 1 - q;
    const AA = p * p, Aa = 2 * p * q, aa = q * q;
    return {
      carriers: Aa, p, q, AA, aa, nAA: AA * n, nAa: Aa * n, naa: aa * n,
      badge: `${fmt(Aa * 100, 1)}% carriers`,
      chart: { type: 'bar' as const, title: 'Genotype frequencies (%)', categories: ['AA', 'Aa', 'aa'], series: [{ name: 'Frequency', values: [+(AA * 100).toFixed(2), +(Aa * 100).toFixed(2), +(aa * 100).toFixed(2)] }] },
      note: 'Hardy-Weinberg assumes a large population with random mating and no selection, mutation, migration or drift. Real populations only approximate it.',
      steps: [
        fromQ2 ? `q = √${fmt(x)} = ${fmt(q, 4)}, so p = 1 − q = ${fmt(p, 4)}` : `p = ${fmt(p, 4)}, so q = 1 − p = ${fmt(q, 4)}`,
        `AA = p² = ${fmt(AA, 4)}`,
        `Aa = 2pq = ${fmt(Aa, 4)}`,
        `aa = q² = ${fmt(aa, 4)}`,
      ],
    };
  },
  content: {
    formula: [
      'p + q = 1',
      'p² + 2pq + q² = 1  (AA + Aa + aa)',
      'If starting from the recessive phenotype: q = √(q²), p = 1 − q',
    ],
    body: [
      'The Hardy-Weinberg principle, published independently by G. H. Hardy and Wilhelm Weinberg in 1908, says allele and genotype frequencies stay constant from one generation to the next when mating is random and nothing pushes the population around. With two alleles, p is the frequency of the dominant allele and q is the frequency of the recessive one.',
      'Because only aa individuals show a recessive trait, the share of people with the trait is q². Take its square root to get q, then p and the carrier frequency 2pq. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What are the genotype frequencies when p is 0.3?', a: 'q = 0.7, so AA = 0.09, Aa = 0.42 and aa = 0.49. They add up to 1. In a population of 1,000 that is 90, 420 and 490 people.' },
      { q: 'How do I find carriers from a recessive trait frequency?', a: 'If 49% of people show the trait, q² = 0.49, so q = 0.7 and p = 0.3. Carriers are 2pq = 2 × 0.3 × 0.7 = 0.42, or 42%.' },
      { q: 'What does it mean if a population is not in equilibrium?', a: 'Something is changing allele frequencies: selection, mutation, migration, non-random mating or genetic drift in a small population.' },
      { q: 'Does it work for more than two alleles?', a: 'No. This calculator handles one gene with two alleles. More alleles need an extended form of the equation.' },
    ],
    sources: [{ label: 'Hardy (1908), Mendelian Proportions in a Mixed Population, Science 28', url: 'https://doi.org/10.1126/science.28.706.49' }],
  },
  related: ['probability', 'binomial-probability', 'bayes-theorem', 'rule-of-three'],
  examples: [
    { values: { mode: 'p', value: 0.3, n: 1000 }, expect: { carriers: 0.42, p: 0.3, q: 0.7, AA: 0.09, aa: 0.49, nAA: 90, nAa: 420, naa: 490 }, tolerance: 1e-9 },
    { values: { mode: 'q2', value: 0.49, n: 1000 }, expect: { carriers: 0.42, p: 0.3, q: 0.7 }, tolerance: 1e-9 },
    // p = 0.5: 0.25 / 0.5 / 0.25
    { values: { mode: 'p', value: 0.5, n: 200 }, expect: { AA: 0.25, carriers: 0.5, aa: 0.25, nAa: 100 }, tolerance: 1e-9 },
  ],
});
