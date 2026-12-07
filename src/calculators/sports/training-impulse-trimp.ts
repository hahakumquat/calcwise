import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const trimp = (min: number, hrr: number, male: boolean) => min * hrr * (male ? 0.64 * Math.exp(1.92 * hrr) : 0.86 * Math.exp(1.67 * hrr));

export default defineCalculator({
  slug: 'training-impulse-trimp',
  title: 'Training Impulse (TRIMP) Calculator',
  category: 'sports',
  description: "Score a workout with Banister's training impulse (TRIMP) from duration and heart rate, to compare your own sessions in simple training-load units.",
  keywords: ['trimp calculator', 'training impulse calculator', 'banister trimp', 'heart rate training load', 'workout load score', 'heart rate reserve'],
  updated: '2026-12-07',
  inputs: [
    { id: 'min', label: 'Session length', type: 'number', suffix: 'min', default: 45, min: 1, step: 1, info: 'Duration of the workout in minutes.' },
    { id: 'avg', label: 'Average heart rate', type: 'number', suffix: 'bpm', default: 150, min: 1, step: 1, info: 'Average heart rate over the session, from a watch or chest strap.' },
    { id: 'rest', label: 'Resting heart rate', type: 'number', suffix: 'bpm', default: 60, min: 1, step: 1, info: 'Your heart rate at rest, best measured on waking.' },
    { id: 'max', label: 'Maximum heart rate', type: 'number', suffix: 'bpm', default: 190, min: 1, step: 1, info: 'Your highest heart rate, measured in a hard effort or estimated.' },
    { id: 'sex', label: 'Sex', type: 'select', default: 'male', segmented: true, options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], info: 'Banister weights intensity with a different curve for men and women.' },
  ],
  outputs: [
    { id: 'trimp', label: 'TRIMP', suffix: 'units', precision: 1, primary: true, info: 'Minutes × heart rate reserve fraction × weighting factor. Arbitrary load units for comparing your own sessions.' },
    { id: 'hrr', label: 'Heart rate reserve used', format: 'percent', precision: 1, info: '(average − resting) ÷ (maximum − resting).' },
    { id: 'perMin', label: 'Load per minute', suffix: 'units/min', precision: 2, info: 'TRIMP divided by session length.' },
  ],
  compute: (v) => {
    const min = num(v.min), avg = num(v.avg), rest = num(v.rest), max = num(v.max);
    if (min === null || avg === null || rest === null || max === null) return { trimp: null };
    if (min <= 0 || avg <= 0 || rest <= 0 || max <= 0) return { trimp: null, error: 'All values must be above 0.' };
    if (rest >= avg) return { trimp: null, error: 'Average heart rate must be above resting heart rate.' };
    if (avg > max) return { trimp: null, error: 'Average heart rate cannot be above maximum heart rate.' };
    const male = v.sex !== 'female';
    const hrr = (avg - rest) / (max - rest);
    const t = trimp(min, hrr, male);
    const perMin = t / min;
    const lengths = [15, 30, 45, 60, 90, 120];
    return {
      trimp: t,
      hrr,
      perMin,
      tone: hrr < 0.6 ? 'good' : hrr < 0.8 ? 'ok' : 'warn',
      badge: hrr < 0.5 ? 'Easy effort' : hrr < 0.7 ? 'Moderate effort' : hrr < 0.85 ? 'Hard effort' : 'Very hard effort',
      note: 'TRIMP is in arbitrary units for comparing your own sessions over time. It is not a medical measure.',
      chart: {
        type: 'bar',
        title: 'TRIMP at this intensity by session length',
        categories: lengths.map((l) => `${l} min`),
        series: [{ name: 'TRIMP', values: lengths.map((l) => trimp(l, hrr, male)) }],
        format: { format: 'number' },
      },
      steps: [
        `Heart rate reserve = (${avg} − ${rest}) ÷ (${max} − ${rest}) = ${hrr.toFixed(4)}`,
        `TRIMP = ${min} × ${hrr.toFixed(4)} × ${male ? '0.64' : '0.86'} × e^(${male ? '1.92' : '1.67'} × ${hrr.toFixed(4)}) = ${t.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['HRr = (HR avg − HR rest) ÷ (HR max − HR rest)', 'TRIMP = minutes × HRr × y', 'y = 0.64 × e^(1.92 × HRr) for men, 0.86 × e^(1.67 × HRr) for women'],
    body: [
      "The training impulse (TRIMP) is a way to turn a workout into one number that blends how long you trained with how hard. It was proposed by Eric Banister in the 1990s. Harder effort is weighted up exponentially, so 30 minutes at a high heart rate scores far more than 30 easy minutes.",
      'Enter the session length, your average heart rate, resting heart rate and maximum heart rate. The calculator finds the share of your heart rate reserve you used, then applies the men or women weighting curve.',
      'The units are arbitrary. Use TRIMP to compare your own sessions or weeks with each other, not with other people, and not as a health or medical measure. Heart rate readings from wrist watches can be off.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A 45-minute session at an average of 150 bpm, with resting 60 and maximum 190: heart rate reserve = 90 ÷ 130 = 0.692. For a man, y = 0.64 × e^(1.92 × 0.692) = 2.418, so TRIMP = 45 × 0.692 × 2.418 = 75.3.'],
      },
    ],
    faq: [
      { q: 'What is TRIMP?', a: 'A training load score from Banister: session minutes × heart rate reserve fraction × an exponential intensity weighting.' },
      { q: 'What TRIMP do I get for 45 minutes at 150 bpm (rest 60, max 190, male)?', a: 'About 75.3 units, with a heart rate reserve of 69.2%.' },
      { q: 'What about a woman, 60 minutes at 160 bpm, rest 65, max 185?', a: 'The heart rate reserve is 79.2% and TRIMP is about 153.2 units.' },
      { q: 'Is a higher TRIMP better?', a: 'Not by itself. It only measures load. Use it to plan and compare your own sessions.' },
      { q: 'Is this medical advice?', a: 'No. TRIMP units are arbitrary and make no health claims.' },
    ],
    sources: [
      { label: 'Banister, E. W. (1991). Modeling elite athletic performance. In Physiological Testing of Elite Athletes, Human Kinetics, 403-424' },
      { label: 'Morton, R. H., Fitz-Clarke, J. R. and Banister, E. W. (1990). Modeling human performance in running. Journal of Applied Physiology 69(3):1171-1177' },
    ],
  },
  related: ['heart-rate-zones', 'acute-chronic-workload-ratio', 'cycling-power-zones', 'calories-burned', 'vo2max-estimate'],
  examples: [
    // hrr = 90/130 = 0.6923077; y = 0.64*e^(1.92*0.6923077) = 2.41568; trimp = 45*0.6923077*2.41568 = 75.33022
    { values: { min: 45, avg: 150, rest: 60, max: 190, sex: 'male' }, expect: { hrr: 0.6923077, trimp: 75.3302195 }, tolerance: 1e-6 },
    // female: hrr = 95/120 = 0.7916667; trimp = 60*0.7916667*0.86*e^(1.67*0.7916667) = 153.2376761
    { values: { min: 60, avg: 160, rest: 65, max: 185, sex: 'female' }, expect: { hrr: 0.7916667, trimp: 153.2376761 }, tolerance: 1e-6 },
  ],
});
