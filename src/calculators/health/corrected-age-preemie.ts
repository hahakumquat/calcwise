import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const WEEKS_PER_MONTH = 30.4375 / 7;

export default defineCalculator({
  slug: 'corrected-age-preemie',
  title: 'Corrected Age Calculator for Premature Babies',
  category: 'health',
  description: 'Find your premature baby\'s corrected (adjusted) age in weeks and months from the gestational age at birth and the baby\'s age today.',
  keywords: ['corrected age calculator', 'adjusted age calculator', 'premature baby age', 'preemie corrected age', 'corrected age for preemies', 'adjusted age premature'],
  updated: '2026-12-10',
  inputs: [
    { id: 'ga', label: 'Gestational age at birth', type: 'number', default: 32, min: 22, max: 45, step: 1, suffix: 'weeks', info: 'How many weeks pregnant the mother was when the baby was born. Full term is 40 weeks.' },
    { id: 'age', label: "Baby's age now (since birth)", type: 'number', default: 20, min: 0, step: 1, suffix: 'weeks', info: 'How many weeks old the baby is, counting from the birth date.' },
  ],
  outputs: [
    { id: 'corrected', label: 'Corrected age', primary: true, format: 'number', precision: 0, suffix: 'weeks', info: 'Age since birth minus the weeks the baby was early. Never below 0.' },
    { id: 'months', label: 'Corrected age in months', format: 'number', precision: 1, info: 'Corrected weeks x 7 / 30.4375 days per month.' },
    { id: 'early', label: 'Weeks born early', format: 'number', precision: 0, info: '40 minus the gestational age, only if the baby was born before 37 weeks.' },
  ],
  compute: (v) => {
    const ga = num(v.ga);
    const age = num(v.age);
    if (ga === null || age === null) return { corrected: null };
    if (ga < 22 || ga > 45) return { corrected: null, error: 'Enter a gestational age between 22 and 45 weeks.' };
    if (age < 0) return { corrected: null, error: "Baby's age cannot be negative." };
    const premature = ga < 37;
    const early = premature ? 40 - ga : 0;
    const corrected = Math.max(0, age - early);
    const months = (corrected * 7) / 30.4375;
    return {
      corrected,
      months,
      early,
      chart: {
        type: 'bar' as const,
        title: 'Age since birth vs corrected age (weeks)',
        categories: ['Age since birth', 'Weeks born early', 'Corrected age'],
        series: [{ name: 'Weeks', values: [age, early, corrected] }],
        format: { format: 'number' as const, precision: 0 },
        highlight: 2,
      },
      tone: 'ok',
      badge: premature ? `Born ${early} weeks early` : 'Born at or near term',
      steps: premature
        ? [
            `Weeks early = 40 - ${ga} = ${early}.`,
            `Corrected age = ${age} - ${early} = ${corrected} weeks.`,
            `In months: ${corrected} x 7 / 30.4375 = ${months.toFixed(1)}.`,
          ]
        : [`Born at ${ga} weeks, which is not premature (before 37 weeks), so no correction is needed.`, `Corrected age = ${age} weeks.`],
      note: 'Doctors usually stop correcting for prematurity around age 2. This is information only; your pediatrician decides how to track your baby\'s development.',
    };
  },
  content: {
    formula: [
      'Weeks early = 40 - gestational age at birth (only if born before 37 weeks)',
      'Corrected age = age since birth - weeks early (minimum 0)',
      'Months = corrected weeks x 7 / 30.4375',
    ],
    body: [
      'A premature baby has had less time to develop than the birth date suggests. Corrected age (also called adjusted age) subtracts the weeks the baby was early, so milestones such as smiling, rolling and sitting are judged against the age the baby would be if born on the due date.',
      'Enter the gestational age at birth and the baby\'s age in weeks since birth. The calculator treats babies born before 37 weeks as premature and counts from a 40-week due date.',
      'Pediatricians generally correct for prematurity until about age 2, then use the actual age.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'Born at 32 weeks and now 20 weeks old: the baby was 8 weeks early, so the corrected age is 20 - 8 = 12 weeks, about 2.8 months.',
          'Born at 28 weeks and now 30 weeks old: 12 weeks early, so the corrected age is 18 weeks.',
        ],
      },
    ],
    faq: [
      { q: 'How do you calculate corrected age?', a: 'Subtract the number of weeks the baby was born early (40 minus gestational age) from the age since birth. Born at 32 weeks and 20 weeks old, the corrected age is 12 weeks.' },
      { q: 'Until what age do you correct for prematurity?', a: 'Doctors usually correct until about age 2, then use the actual age. Your pediatrician can advise for your child.' },
      { q: 'Is a baby born at 37 weeks premature?', a: 'No. Babies born before 37 weeks are premature. At 37 weeks or later this calculator makes no correction.' },
      { q: 'Should I use corrected age for vaccines?', a: 'Vaccines are normally given by age since birth, not corrected age. Follow your pediatrician\'s schedule.' },
    ],
    sources: [
      { label: 'American Academy of Pediatrics, HealthyChildren.org: guidance on adjusted (corrected) age for premature babies.' },
    ],
  },
  related: ['due-date', 'ovulation', 'age', 'pregnancy-weight-gain'],
  examples: [
    { values: { ga: 32, age: 20 }, expect: { corrected: 12, early: 8, months: 2.7598 }, tolerance: 0.001 },
    { values: { ga: 28, age: 30 }, expect: { corrected: 18, early: 12 }, tolerance: 0.001 },
    { values: { ga: 39, age: 10 }, expect: { corrected: 10, early: 0 }, tolerance: 0.001 },
  ],
});
