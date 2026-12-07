import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'number-needed-to-treat',
  title: 'Number Needed to Treat (NNT) Calculator',
  category: 'health',
  description: 'Calculate number needed to treat, absolute risk reduction and relative risk reduction from control and treatment event rates. A study aid, not medical advice.',
  keywords: ['number needed to treat calculator', 'nnt calculator', 'absolute risk reduction', 'relative risk reduction', 'number needed to harm', 'arr calculator'],
  updated: '2026-12-06',
  inputs: [
    { id: 'cer', label: 'Control group event rate', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 0.5, info: 'Share of people in the control (or untreated) group who had the event, in percent.' },
    { id: 'eer', label: 'Treatment group event rate', type: 'number', suffix: '%', default: 15, min: 0, max: 100, step: 0.5, info: 'Share of people in the treatment group who had the event, in percent.' },
  ],
  outputs: [
    { id: 'nnt', label: 'Number needed to treat', precision: 1, primary: true, info: '1 ÷ absolute risk reduction. If the treatment raised risk, this is the number needed to harm.' },
    { id: 'arr', label: 'Absolute risk reduction', format: 'percent', precision: 2, info: 'Control event rate minus treatment event rate. Negative means risk went up.' },
    { id: 'rrr', label: 'Relative risk reduction', format: 'percent', precision: 1, info: 'Absolute risk reduction divided by the control event rate.' },
  ],
  compute: (v) => {
    const c = num(v.cer), e = num(v.eer);
    if (c === null || e === null) return { nnt: null };
    if (c <= 0 || c > 100 || e < 0 || e > 100) return { nnt: null, error: 'The control rate must be above 0 and rates must be between 0 and 100%.' };
    const arr = (c - e) / 100;
    if (arr === 0) return { nnt: null, arr: 0, rrr: 0, error: 'The two rates are equal, so there is no effect and NNT is undefined.' };
    const nnt = Math.abs(1 / arr);
    const harm = arr < 0;
    return {
      nnt,
      arr,
      rrr: arr / (c / 100),
      tone: harm ? 'warn' : 'ok',
      badge: harm ? 'Number needed to harm' : 'Number needed to treat',
      note: 'Study aid only, not medical advice. NNT depends on the time period and the people studied, and by convention is rounded up to a whole number.',
      chart: {
        type: 'bar',
        title: 'Event rate (%)',
        categories: ['Control', 'Treatment'],
        series: [{ name: 'Event rate', values: [c, e] }],
        format: { format: 'number' },
      },
      steps: [
        `ARR = ${c}% − ${e}% = ${(arr * 100).toFixed(2)}%`,
        `NNT = 1 ÷ ${Math.abs(arr).toFixed(4)} = ${nnt.toFixed(1)}`,
        `RRR = ${(arr * 100).toFixed(2)} ÷ ${c} = ${((arr / (c / 100)) * 100).toFixed(1)}%`,
      ],
    };
  },
  content: {
    formula: ['ARR = control event rate − treatment event rate', 'NNT = 1 ÷ ARR', 'RRR = ARR ÷ control event rate'],
    body: [
      'The number needed to treat is how many people must receive a treatment for one of them to avoid the event, compared with the control group. It is the reciprocal of the absolute risk reduction, so a bigger absolute benefit means a smaller NNT.',
      'Enter the event rate in the control group and in the treatment group, as percentages. If the treatment group had more events, the result is the number needed to harm instead.',
      'This is a study aid, not medical advice. NNT depends on the follow-up period and on who was studied, so it cannot be compared between trials without that context.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Control rate 20% and treatment rate 15%: ARR = 5%, so NNT = 1 ÷ 0.05 = 20. The relative risk reduction is 5 ÷ 20 = 25%. Treat 20 people and, on average, one avoids the event.'] },
    ],
    faq: [
      { q: 'How do you calculate number needed to treat?', a: 'Divide 1 by the absolute risk reduction, which is the control event rate minus the treatment event rate. For 20% versus 15%, NNT = 1 ÷ 0.05 = 20.' },
      { q: 'What is the difference between ARR and RRR?', a: 'ARR is the plain difference in rates (5 points for 20% to 15%). RRR scales it by the control rate (5 ÷ 20 = 25%). RRR sounds bigger, which is why NNT is preferred.' },
      { q: 'What is number needed to harm?', a: 'The same calculation when the treatment group has more events. For 5% versus 8%, ARR is −3 points and the number needed to harm is 33.3.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Ask a clinician to interpret any trial result.' },
    ],
    sources: [
      { label: 'Laupacis A, Sackett DL, Roberts RS (1988). An assessment of clinically useful measures of the consequences of treatment. N Engl J Med 318:1728-1733' },
    ],
  },
  related: ['body-surface-area', 'mean-arterial-pressure', 'anion-gap', 'cold-plunge-ice-needed'],
  examples: [
    // ARR 0.05, NNT 20, RRR 0.25
    { values: { cer: 20, eer: 15 }, expect: { nnt: 20, arr: 0.05, rrr: 0.25 }, tolerance: 1e-9 },
    // ARR 0.02, NNT 50, RRR 0.2
    { values: { cer: 10, eer: 8 }, expect: { nnt: 50, arr: 0.02, rrr: 0.2 }, tolerance: 1e-9 },
    // harm: ARR -0.03, |1/0.03| = 33.3333
    { values: { cer: 5, eer: 8 }, expect: { nnt: 33.333333, arr: -0.03 }, tolerance: 1e-5 },
  ],
});
