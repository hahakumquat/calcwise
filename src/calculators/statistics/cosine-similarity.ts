import { defineCalculator } from '../../lib/types';
import { nums, fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'cosine-similarity',
  title: 'Cosine Similarity Calculator',
  category: 'statistics',
  description: 'Enter two number vectors to get their cosine similarity, angle in degrees, Euclidean distance and Manhattan distance, with the dot product and each length.',
  keywords: ['cosine similarity calculator', 'cosine similarity of two vectors', 'angle between two vectors', 'euclidean distance calculator', 'manhattan distance calculator', 'vector similarity'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a', label: 'Vector A', type: 'list', default: '1, 2, 3', placeholder: 'e.g. 1, 2, 3', info: 'The numbers of the first vector. Separate values with commas, spaces or new lines.' },
    { id: 'b', label: 'Vector B', type: 'list', default: '4, 5, 6', placeholder: 'same count as A', info: 'The numbers of the second vector, in the same order and with the same count as A.' },
  ],
  outputs: [
    { id: 'cos', label: 'Cosine similarity', precision: 5, primary: true, info: 'A · B ÷ (|A| × |B|). It is 1 when the vectors point the same way, 0 when they are at right angles and −1 when they point opposite ways.' },
    { id: 'angle', label: 'Angle between vectors', suffix: '°', precision: 3, info: 'The angle in degrees whose cosine is the similarity, from 0° to 180°.' },
    { id: 'euclid', label: 'Euclidean distance', precision: 5, info: '√Σ(aᵢ − bᵢ)². The straight-line distance between the two points.' },
    { id: 'manhattan', label: 'Manhattan distance', precision: 5, info: 'Σ|aᵢ − bᵢ|. The distance if you can only move along the axes.' },
    { id: 'dot', label: 'Dot product A · B', precision: 5, info: 'Σ aᵢbᵢ, the numerator of the cosine similarity.' },
    { id: 'na', label: 'Length |A|', precision: 5, info: '√Σaᵢ², the length of vector A.' },
    { id: 'nb', label: 'Length |B|', precision: 5, info: '√Σbᵢ², the length of vector B.' },
  ],
  compute: (v) => {
    const a = nums(v.a), b = nums(v.b);
    if (!a.length || !b.length) return { cos: null };
    if (a.length !== b.length) return { cos: null, error: `A has ${a.length} values but B has ${b.length}. The vectors must be the same length.` };
    const dot = a.reduce((s, x, i) => s + x * b[i], 0);
    const na = Math.sqrt(a.reduce((s, x) => s + x * x, 0));
    const nb = Math.sqrt(b.reduce((s, x) => s + x * x, 0));
    if (na === 0 || nb === 0) return { cos: null, error: 'Cosine similarity is undefined when a vector is all zeros, because it has no direction.' };
    const cos = Math.max(-1, Math.min(1, dot / (na * nb)));
    const angle = (Math.acos(cos) * 180) / Math.PI;
    const euclid = Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
    const manhattan = a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0);
    const badge = cos >= 0.9 ? 'Very similar direction' : cos >= 0.5 ? 'Similar direction' : cos > -0.5 ? 'Weak or no similarity' : 'Mostly opposite';
    const n = a.length;
    return {
      cos, angle, euclid, manhattan, dot, na, nb,
      tone: 'ok',
      badge,
      note: `The vectors are ${fmt(angle, 4)}° apart. Cosine similarity compares direction only, so scaling a vector does not change it, but the distances do change.`,
      chart:
        n <= 20
          ? {
              type: 'bar',
              title: 'Components of A and B',
              categories: a.map((_, i) => `#${i + 1}`),
              series: [{ name: 'A', values: a }, { name: 'B', values: b }],
            }
          : { type: 'scatter', title: 'Paired components (A, B)', points: a.map((x, i): [number, number] => [x, b[i]]), xLabel: 'A', yLabel: 'B' },
      steps: [
        `A · B = ${a.slice(0, 6).map((x, i) => `${fmt(x)}×${fmt(b[i])}`).join(' + ')}${n > 6 ? ' + …' : ''} = ${fmt(dot)}`,
        `|A| = ${fmt(na, 6)} and |B| = ${fmt(nb, 6)}`,
        `cos θ = ${fmt(dot)} ÷ (${fmt(na, 6)} × ${fmt(nb, 6)}) = ${fmt(cos, 6)}`,
        `θ = arccos(${fmt(cos, 6)}) = ${fmt(angle, 6)}°`,
        `Euclidean distance = ${fmt(euclid, 6)}; Manhattan distance = ${fmt(manhattan, 6)}`,
      ],
    };
  },
  content: {
    formula: ['cos θ = (A · B) ÷ (|A| × |B|)', 'A · B = Σ aᵢbᵢ; |A| = √Σ aᵢ²', 'Euclidean distance = √Σ(aᵢ − bᵢ)²', 'Manhattan distance = Σ|aᵢ − bᵢ|'],
    body: [
      'Cosine similarity measures how closely two vectors point in the same direction. It is the cosine of the angle between them: 1 means the same direction, 0 means they are perpendicular and −1 means they point in opposite directions. It ignores the lengths of the vectors, which is why it is popular for comparing documents or word counts of different sizes.',
      'Euclidean distance is the straight-line gap between the two points, and Manhattan distance adds up the absolute differences along each axis. Unlike cosine similarity, both change if you scale a vector, so they answer a different question: how far apart are the values, not whether they point the same way.',
      'Enter the two vectors with the same number of values. The calculator returns an error if the lengths differ, or if either vector is all zeros, because a zero vector has no direction and the cosine would divide by zero.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Take A = (1, 2, 3) and B = (4, 5, 6). The dot product is 1×4 + 2×5 + 3×6 = 32. The lengths are |A| = √14 ≈ 3.7417 and |B| = √77 ≈ 8.7750, so cos θ = 32 ÷ 32.8329 ≈ 0.97463 and θ ≈ 12.933°. The Euclidean distance is √(9 + 9 + 9) = √27 ≈ 5.19615 and the Manhattan distance is 3 + 3 + 3 = 9.',
        ],
      },
    ],
    faq: [
      { q: 'What is the cosine similarity of (1, 2, 3) and (4, 5, 6)?', a: 'About 0.97463, which is an angle of about 12.933°. The dot product is 32, and the lengths are √14 and √77.' },
      { q: 'What do the values 1, 0 and −1 mean?', a: '1 means the vectors point the same way, 0 means they are at right angles, and −1 means they point in opposite directions.' },
      { q: 'Does scaling a vector change the cosine similarity?', a: 'No. (1, 2) and (2, 4) have cosine similarity 1 because they point the same way, even though the Euclidean distance between them is √5 ≈ 2.236.' },
      { q: 'Why do I get an error for a zero vector?', a: 'A vector of all zeros has length 0 and no direction, so the formula would divide by zero.' },
      { q: 'Is this the same as correlation?', a: 'Not quite. Pearson correlation is the cosine similarity of the two vectors after subtracting each one\'s mean, so the two agree only when both means are zero.' },
    ],
    sources: [
      { label: 'Cosine similarity (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cosine_similarity' },
      { label: 'Euclidean distance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Euclidean_distance' },
      { label: 'Taxicab geometry (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Taxicab_geometry' },
    ],
  },
  related: ['vector-calculator', 'correlation', 'covariance-calculator', 'distance-midpoint'],
  examples: [
    // dot 32; |A|=sqrt14, |B|=sqrt77; cos .97463185; angle 12.9331545; euclid sqrt27=5.19615242; manhattan 9
    { values: { a: [1, 2, 3], b: [4, 5, 6] }, expect: { cos: 0.97463185, angle: 12.93315449, euclid: 5.19615242, manhattan: 9, dot: 32 }, tolerance: 1e-6 },
    // orthogonal: cos 0, angle 90, euclid sqrt2, manhattan 2
    { values: { a: [1, 0], b: [0, 1] }, expect: { cos: 0, angle: 90, euclid: 1.41421356, manhattan: 2 }, tolerance: 1e-6 },
    // parallel: cos 1, angle 0 (within float noise), euclid sqrt5, manhattan 3
    { values: { a: [1, 2], b: [2, 4] }, expect: { cos: 1, angle: 0, euclid: 2.23606798, manhattan: 3 }, tolerance: 1e-4 },
    { values: { a: [1, 2, 3], b: [4, 5] }, expect: { error: 'A has 3 values but B has 2. The vectors must be the same length.' } },
    { values: { a: [0, 0], b: [1, 2] }, expect: { error: 'Cosine similarity is undefined when a vector is all zeros, because it has no direction.' } },
  ],
});
