import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'diagnostic-test-metrics',
  title: 'Sensitivity, Specificity and Youden Index Calculator',
  seoTitle: 'Sensitivity & Specificity Calculator (Youden J)',
  category: 'statistics',
  description: 'Enter true and false positives and negatives to get sensitivity, specificity, PPV, NPV, accuracy, likelihood ratios and the Youden index.',
  keywords: ['sensitivity specificity calculator', 'ppv npv calculator', 'youden index calculator', 'diagnostic test accuracy', 'likelihood ratio calculator', '2x2 table calculator'],
  updated: '2026-12-02',
  inputs: [
    { id: 'tp', label: 'True positives (TP)', type: 'number', default: 90, min: 0, step: 1, info: 'Have the condition and the test is positive.' },
    { id: 'fp', label: 'False positives (FP)', type: 'number', default: 30, min: 0, step: 1, info: 'Do not have the condition but the test is positive.' },
    { id: 'fn', label: 'False negatives (FN)', type: 'number', default: 10, min: 0, step: 1, info: 'Have the condition but the test is negative.' },
    { id: 'tn', label: 'True negatives (TN)', type: 'number', default: 170, min: 0, step: 1, info: 'Do not have the condition and the test is negative.' },
  ],
  outputs: [
    { id: 'j', label: 'Youden index (J)', format: 'number', precision: 3, primary: true, info: 'Sensitivity + specificity − 1. 0 is no better than chance, 1 is a perfect test.' },
    { id: 'sens', label: 'Sensitivity', format: 'percent', precision: 1, info: 'TP ÷ (TP + FN): the share of people with the condition the test catches.' },
    { id: 'spec', label: 'Specificity', format: 'percent', precision: 1, info: 'TN ÷ (TN + FP): the share of people without the condition the test clears.' },
    { id: 'ppv', label: 'Positive predictive value', format: 'percent', precision: 1, info: 'TP ÷ (TP + FP): the chance a positive result is correct, in this sample.' },
    { id: 'npv', label: 'Negative predictive value', format: 'percent', precision: 1, info: 'TN ÷ (TN + FN): the chance a negative result is correct, in this sample.' },
    { id: 'acc', label: 'Accuracy', format: 'percent', precision: 1, info: '(TP + TN) ÷ total.' },
    { id: 'prev', label: 'Prevalence in sample', format: 'percent', precision: 1, info: '(TP + FN) ÷ total.' },
    { id: 'lrp', label: 'Positive likelihood ratio', format: 'number', precision: 2, info: 'Sensitivity ÷ (1 − specificity). Higher means a positive result is stronger evidence.' },
    { id: 'lrn', label: 'Negative likelihood ratio', format: 'number', precision: 3, info: '(1 − sensitivity) ÷ specificity. Lower means a negative result is stronger evidence.' },
  ],
  compute: (v) => {
    const tp = num(v.tp), fp = num(v.fp), fn = num(v.fn), tn = num(v.tn);
    if (tp === null || fp === null || fn === null || tn === null) return { j: null };
    if (tp < 0 || fp < 0 || fn < 0 || tn < 0) return { j: null, error: 'Counts cannot be negative.' };
    const pos = tp + fn, neg = tn + fp, n = pos + neg;
    if (pos === 0 || neg === 0) return { j: null, error: 'You need at least one person with the condition (TP or FN) and one without (TN or FP).' };
    const sens = tp / pos, spec = tn / neg;
    const j = sens + spec - 1;
    const ppv = tp + fp > 0 ? tp / (tp + fp) : null;
    const npv = tn + fn > 0 ? tn / (tn + fn) : null;
    const lrp = spec < 1 ? sens / (1 - spec) : null;
    const lrn = spec > 0 ? (1 - sens) / spec : null;
    return {
      j, sens, spec, ppv, npv, acc: (tp + tn) / n, prev: pos / n, lrp, lrn,
      tone: j >= 0.7 ? 'good' : j >= 0.4 ? 'ok' : 'warn',
      badge: j >= 0.7 ? 'Strong separation' : j >= 0.4 ? 'Moderate separation' : j > 0 ? 'Weak separation' : 'No better than chance',
      note: 'Predictive values depend on how common the condition is in the group tested. PPV and NPV here describe this sample only; for a different prevalence use the Bayes theorem calculator. The badge bands are a rough convention.',
      chart: {
        type: 'bar',
        title: 'Test performance',
        categories: ['Sensitivity', 'Specificity', 'PPV', 'NPV', 'Accuracy'],
        series: [{ name: 'Share', values: [sens, spec, ppv ?? 0, npv ?? 0, (tp + tn) / n] }],
        format: { format: 'percent', precision: 1 },
      },
      steps: [
        `Sensitivity = ${tp} ÷ (${tp} + ${fn}) = ${(sens * 100).toFixed(1)}%`,
        `Specificity = ${tn} ÷ (${tn} + ${fp}) = ${(spec * 100).toFixed(1)}%`,
        `Youden J = ${sens.toFixed(4)} + ${spec.toFixed(4)} − 1 = ${j.toFixed(3)}`,
        ...(ppv === null ? [] : [`PPV = ${tp} ÷ (${tp} + ${fp}) = ${(ppv * 100).toFixed(1)}%`]),
        ...(npv === null ? [] : [`NPV = ${tn} ÷ (${tn} + ${fn}) = ${(npv * 100).toFixed(1)}%`]),
      ],
    };
  },
  content: {
    formula: ['Sensitivity = TP ÷ (TP + FN)', 'Specificity = TN ÷ (TN + FP)', 'PPV = TP ÷ (TP + FP); NPV = TN ÷ (TN + FN)', 'Youden J = sensitivity + specificity − 1', 'LR+ = sens ÷ (1 − spec); LR− = (1 − sens) ÷ spec'],
    body: [
      'When a test is compared with a known truth, every result falls into one of four cells: true positive, false positive, false negative or true negative. From those four counts you can describe how well the test works.',
      'Sensitivity is how many people with the condition the test catches. Specificity is how many people without it the test clears. The Youden index combines the two into one number from 0 to 1 and is often used to pick the best cut-off on a continuous test.',
      'Predictive values answer a different question: given a result, how likely is it to be right? They depend on how common the condition is in the group tested, so they do not carry over to a group with a different prevalence.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['TP 90, FP 30, FN 10, TN 170 (300 people). Sensitivity = 90 ÷ 100 = 90%. Specificity = 170 ÷ 200 = 85%. Youden J = 0.90 + 0.85 − 1 = 0.75. PPV = 90 ÷ 120 = 75%, NPV = 170 ÷ 180 = 94.4%.'] },
    ],
    faq: [
      { q: 'What are the metrics for TP 90, FP 30, FN 10, TN 170?', a: 'Sensitivity 90.0%, specificity 85.0%, PPV 75.0%, NPV 94.4%, accuracy 86.7%, prevalence 33.3%, Youden J 0.750, LR+ 6.00 and LR− 0.118.' },
      { q: 'What is the Youden index?', a: 'Sensitivity plus specificity minus 1. It runs from 0 (no better than chance) to 1 (perfect), and the cut-off that maximises it is a common choice for a threshold.' },
      { q: 'Why do PPV and NPV change with prevalence?', a: 'A positive result is more likely to be right when the condition is common. The same test has a lower PPV in a low-prevalence group. Use the Bayes theorem calculator to see this.' },
      { q: 'What are likelihood ratios?', a: 'LR+ says how much more likely a positive result is in people with the condition than without. LR− does the same for a negative result. They do not depend on prevalence.' },
      { q: 'What if a count is zero?', a: 'Metrics that would divide by zero are left blank or shown as undefined. You need at least one person with and one without the condition.' },
    ],
    sources: [
      { label: 'Youden WJ (1950), Index for rating diagnostic tests, Cancer 3(1):32-35' },
      { label: 'Altman DG, Bland JM (1994), Diagnostic tests 1: sensitivity and specificity, BMJ 308:1552' },
      { label: 'Sensitivity and specificity (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Sensitivity_and_specificity' },
    ],
  },
  related: ['bayes-theorem', 'cohens-kappa', 'relative-risk', 'forecast-error-metrics'],
  examples: [
    // pos=100, neg=200, n=300; sens=.9, spec=.85, J=.75, ppv=90/120=.75, npv=170/180=.944444, acc=260/300=.866667, prev=1/3, LR+=.9/.15=6, LR-=.1/.85=.117647
    { values: { tp: 90, fp: 30, fn: 10, tn: 170 }, expect: { j: 0.75, sens: 0.9, spec: 0.85, ppv: 0.75, npv: 0.944444, acc: 0.866667, prev: 0.333333, lrp: 6, lrn: 0.117647 }, tolerance: 1e-5 },
    // sens=40/50=.8, spec=45/50=.9, J=.7, ppv=40/45=.888889, npv=45/55=.818182
    { values: { tp: 40, fp: 5, fn: 10, tn: 45 }, expect: { j: 0.7, sens: 0.8, spec: 0.9, ppv: 0.888889, npv: 0.818182 }, tolerance: 1e-5 },
  ],
});
