import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'alveolar-arterial-gradient',
  title: 'A-a Gradient Calculator (Alveolar-Arterial)',
  category: 'health',
  description: 'Calculate the alveolar-arterial oxygen gradient, expected value for age and PaO2/FiO2 ratio from blood gas values. Learning only; not medical advice.',
  keywords: ['a-a gradient calculator', 'alveolar arterial gradient', 'aa gradient', 'alveolar gas equation', 'pao2 fio2 ratio', 'expected a-a gradient by age'],
  updated: '2026-12-02',
  inputs: [
    { id: 'pao2', label: 'Arterial oxygen (PaO₂)', type: 'number', suffix: 'mmHg', default: 90, min: 10, max: 700, step: 1, info: 'Partial pressure of oxygen from the arterial blood gas, in mmHg.' },
    { id: 'paco2', label: 'Arterial carbon dioxide (PaCO₂)', type: 'number', suffix: 'mmHg', default: 40, min: 5, max: 150, step: 1, info: 'Partial pressure of carbon dioxide from the same blood gas, in mmHg.' },
    { id: 'fio2', label: 'Inspired oxygen (FiO₂)', type: 'number', suffix: '%', default: 21, min: 21, max: 100, step: 1, info: 'Fraction of inspired oxygen as a percentage. Room air is 21%.' },
    { id: 'age', label: 'Age', type: 'number', suffix: 'years', default: 40, min: 0, max: 120, step: 1, info: 'Used only for the expected gradient, age ÷ 4 + 4.' },
    { id: 'patm', label: 'Barometric pressure', type: 'number', suffix: 'mmHg', default: 760, min: 300, max: 800, step: 1, info: 'Air pressure where the sample was taken. Sea level is 760 mmHg; it is lower at altitude.' },
    { id: 'rq', label: 'Respiratory quotient (R)', type: 'number', default: 0.8, min: 0.5, max: 1.2, step: 0.05, info: 'CO₂ produced ÷ O₂ used. 0.8 is the usual assumed value.' },
  ],
  outputs: [
    { id: 'aa', label: 'A-a gradient', suffix: 'mmHg', precision: 1, primary: true, info: 'Alveolar PAO₂ minus arterial PaO₂.' },
    { id: 'pao2Alv', label: 'Alveolar oxygen (PAO₂)', suffix: 'mmHg', precision: 1, info: 'FiO₂ × (barometric pressure − 47) − PaCO₂ ÷ R. 47 mmHg is water vapour pressure at body temperature.' },
    { id: 'expected', label: 'Expected gradient for age', suffix: 'mmHg', precision: 1, info: 'Age ÷ 4 + 4, a common rule of thumb for people breathing room air.' },
    { id: 'pf', label: 'PaO₂/FiO₂ ratio', precision: 0, info: 'PaO₂ ÷ FiO₂ as a fraction. Lower values mean poorer oxygen transfer.' },
  ],
  compute: (v) => {
    const pao2 = num(v.pao2), paco2 = num(v.paco2), fio2p = num(v.fio2), age = num(v.age), patm = num(v.patm), rq = num(v.rq);
    if ([pao2, paco2, fio2p, age, patm, rq].some((x) => x === null)) return { aa: null };
    if (pao2! <= 0 || paco2! <= 0 || fio2p! < 21 || fio2p! > 100 || patm! <= 47 || rq! <= 0 || age! < 0) {
      return { aa: null, error: 'PaO₂, PaCO₂, pressure and R must be above 0, FiO₂ must be 21 to 100%, and pressure must exceed 47 mmHg.' };
    }
    const fio2 = fio2p! / 100;
    const alv = fio2 * (patm! - 47) - paco2! / rq!;
    const aa = alv - pao2!;
    const expected = age! / 4 + 4;
    const pf = pao2! / fio2;
    const high = aa > expected;
    return {
      aa, pao2Alv: alv, expected, pf,
      tone: high ? 'warn' : 'ok',
      badge: high ? 'Above the expected gradient for age' : 'At or below the expected gradient for age',
      note: 'For learning only, not medical advice. The age rule of thumb applies to people breathing room air; the gradient normally rises with FiO₂, so it is harder to judge on supplemental oxygen. Ask a clinician to interpret blood gas results.',
      chart: {
        type: 'bar',
        title: 'Oxygen pressures (mmHg)',
        categories: ['Alveolar PAO₂', 'Arterial PaO₂', 'A-a gradient'],
        series: [{ name: 'mmHg', values: [+alv.toFixed(2), pao2!, +aa.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `PAO₂ = ${fio2.toFixed(2)} × (${patm} − 47) − ${paco2} ÷ ${rq} = ${alv.toFixed(2)} mmHg`,
        `A-a gradient = ${alv.toFixed(2)} − ${pao2} = ${aa.toFixed(2)} mmHg`,
        `Expected = ${age} ÷ 4 + 4 = ${expected.toFixed(1)} mmHg`,
        `PaO₂/FiO₂ = ${pao2} ÷ ${fio2.toFixed(2)} = ${pf.toFixed(0)}`,
      ],
    };
  },
  content: {
    formula: ['PAO₂ = FiO₂ × (Patm − 47) − PaCO₂ ÷ R', 'A-a gradient = PAO₂ − PaO₂', 'Expected gradient ≈ age ÷ 4 + 4', 'P/F ratio = PaO₂ ÷ FiO₂'],
    body: [
      'The alveolar-arterial (A-a) gradient compares the oxygen pressure that should be in the air sacs of the lungs, found with the alveolar gas equation, with the oxygen pressure actually measured in arterial blood. A bigger gap points to a problem moving oxygen across the lungs, such as a ventilation-perfusion mismatch or a shunt.',
      'A low PaO₂ with a normal gradient fits low ventilation (high PaCO₂) or low inspired oxygen, such as altitude. A low PaO₂ with a raised gradient fits a problem in the lung itself. The rule of thumb age ÷ 4 + 4 estimates the upper normal limit for room air.',
      'This is an educational calculator, not medical advice, and it does not diagnose anything. It assumes a steady state, standard water vapour pressure of 47 mmHg and the R value you enter.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Room air at sea level, PaO₂ 90, PaCO₂ 40, age 40: PAO₂ = 0.21 × (760 − 47) − 40 ÷ 0.8 = 149.73 − 50 = 99.73 mmHg. The gradient is 99.73 − 90 = 9.73 mmHg, under the expected 40 ÷ 4 + 4 = 14.'] },
    ],
    faq: [
      { q: 'What is the A-a gradient for PaO2 90, PaCO2 40 on room air?', a: 'At sea level it is about 9.7 mmHg: PAO₂ = 0.21 × 713 − 40 ÷ 0.8 = 99.73, minus 90.' },
      { q: 'What is the expected A-a gradient for age?', a: 'About age ÷ 4 + 4 mmHg. For a 40-year-old that is 14 mmHg; for a 70-year-old it is 21.5 mmHg.' },
      { q: 'Why subtract 47 from the barometric pressure?', a: 'Inhaled air is humidified in the airways. Water vapour takes up 47 mmHg at body temperature, which leaves less pressure for gases.' },
      { q: 'What is the PaO2/FiO2 ratio?', a: 'PaO₂ divided by FiO₂ as a fraction. PaO₂ 80 on 40% oxygen gives 80 ÷ 0.40 = 200.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. A clinician must interpret blood gases.' },
    ],
    sources: [
      { label: 'Alveolar-arterial gradient (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Alveolar%E2%80%93arterial_gradient' },
      { label: 'Hantzidiamantis PJ, Amaro E, Physiology, Alveolar to Arterial Oxygen Gradient, StatPearls' },
    ],
  },
  related: ['mean-arterial-pressure', 'body-surface-area', 'anion-gap'],
  examples: [
    // PAO2 = .21*713 - 40/.8 = 149.73 - 50 = 99.73; gradient 9.73; expected 14; P/F 90/.21=428.57
    { values: { pao2: 90, paco2: 40, fio2: 21, age: 40, patm: 760, rq: 0.8 }, expect: { aa: 9.73, pao2Alv: 99.73, expected: 14, pf: 428.5714286 }, tolerance: 1e-6 },
    // PAO2 = .4*713 - 50 = 235.2; gradient 155.2; expected 70/4+4=21.5; P/F 200
    { values: { pao2: 80, paco2: 40, fio2: 40, age: 70, patm: 760, rq: 0.8 }, expect: { aa: 155.2, expected: 21.5, pf: 200 }, tolerance: 1e-6 },
  ],
});
