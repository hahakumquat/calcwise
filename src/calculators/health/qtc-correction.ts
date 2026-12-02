import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'qtc-correction',
  title: 'QTc Calculator (Bazett and Fridericia)',
  category: 'health',
  description: 'Correct a measured QT interval for heart rate with the Bazett, Fridericia, Framingham and Hodges formulas. For learning only; not medical advice.',
  keywords: ['qtc calculator', 'corrected qt interval', 'bazett formula', 'fridericia formula', 'qt interval heart rate correction', 'long qt calculator'],
  updated: '2026-12-02',
  inputs: [
    { id: 'qt', label: 'Measured QT interval', type: 'number', suffix: 'ms', default: 400, min: 200, max: 800, step: 1, info: 'QT interval from the ECG, in milliseconds (start of the QRS to the end of the T wave).' },
    { id: 'hr', label: 'Heart rate', type: 'number', suffix: 'bpm', default: 75, min: 30, max: 220, step: 1, info: 'Heart rate at the time of the ECG, in beats per minute. RR interval in seconds = 60 ÷ heart rate.' },
    { id: 'sex', label: 'Sex (for the reference limit)', type: 'select', segmented: true, default: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], info: 'Commonly used upper limits for a normal QTc are about 450 ms for men and 460 ms for women.' },
  ],
  outputs: [
    { id: 'bazett', label: 'QTc (Bazett)', suffix: 'ms', precision: 1, primary: true, info: 'QT ÷ √RR, with RR in seconds. The most widely used formula, but it overcorrects at fast heart rates.' },
    { id: 'frid', label: 'QTc (Fridericia)', suffix: 'ms', precision: 1, info: 'QT ÷ RR^(1/3). Often preferred when the heart rate is well above or below 60 bpm.' },
    { id: 'fram', label: 'QTc (Framingham)', suffix: 'ms', precision: 1, info: 'QT + 154 × (1 − RR), a linear correction.' },
    { id: 'hodges', label: 'QTc (Hodges)', suffix: 'ms', precision: 1, info: 'QT + 1.75 × (heart rate − 60), another linear correction.' },
    { id: 'rr', label: 'RR interval', suffix: 's', precision: 3, info: '60 ÷ heart rate, the time between two beats in seconds.' },
  ],
  compute: (v) => {
    const qt = num(v.qt), hr = num(v.hr);
    const sex = v.sex === 'female' ? 'female' : 'male';
    if (qt === null || hr === null) return { bazett: null };
    if (qt <= 0 || hr <= 0) return { bazett: null, error: 'QT interval and heart rate must be above 0.' };
    const rr = 60 / hr;
    const bazett = qt / Math.sqrt(rr);
    const frid = qt / Math.cbrt(rr);
    const fram = qt + 154 * (1 - rr);
    const hodges = qt + 1.75 * (hr - 60);
    const limit = sex === 'female' ? 460 : 450;
    const high = bazett > limit;
    return {
      bazett, frid, fram, hodges, rr,
      tone: high ? 'warn' : 'ok',
      badge: high ? `Above ${limit} ms` : `At or below ${limit} ms`,
      note: 'For learning only, not medical advice. Limits of about 450 ms (men) and 460 ms (women) are common conventions and the formulas disagree at fast or slow heart rates. A QT result needs a clinician to interpret it with the ECG and the person\'s history.',
      chart: {
        type: 'bar',
        title: 'QTc by formula (ms)',
        categories: ['Measured QT', 'Bazett', 'Fridericia', 'Framingham', 'Hodges'],
        series: [{ name: 'ms', values: [qt, bazett, frid, fram, hodges] }],
        format: { format: 'number' },
      },
      steps: [
        `RR = 60 ÷ ${hr} = ${rr.toFixed(3)} s`,
        `Bazett = ${qt} ÷ √${rr.toFixed(3)} = ${bazett.toFixed(1)} ms`,
        `Fridericia = ${qt} ÷ ${rr.toFixed(3)}^(1/3) = ${frid.toFixed(1)} ms`,
        `Framingham = ${qt} + 154 × (1 − ${rr.toFixed(3)}) = ${fram.toFixed(1)} ms`,
        `Hodges = ${qt} + 1.75 × (${hr} − 60) = ${hodges.toFixed(1)} ms`,
      ],
    };
  },
  content: {
    formula: ['RR = 60 ÷ heart rate', 'Bazett: QTc = QT ÷ √RR', 'Fridericia: QTc = QT ÷ RR^(1/3)', 'Framingham: QTc = QT + 154 × (1 − RR)', 'Hodges: QTc = QT + 1.75 × (HR − 60)'],
    body: [
      'The QT interval on an ECG gets shorter when the heart beats faster, so a raw QT is hard to compare between people or between readings. A corrected QT (QTc) estimates what the QT would be at a standard rate of 60 beats per minute.',
      'Bazett divides QT by the square root of the RR interval and is the most common formula. It overcorrects at fast heart rates, making QTc look longer than it is. Fridericia uses the cube root and tends to behave better away from 60 bpm. Framingham and Hodges add a linear correction instead.',
      'This is an educational calculator, not medical advice, and it does not diagnose anything. Limits differ between guidelines, and a QTc only means something alongside the full ECG and the clinical picture.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['QT 400 ms at 75 bpm gives RR = 60 ÷ 75 = 0.8 s. Bazett: 400 ÷ √0.8 = 447.2 ms. Fridericia: 400 ÷ 0.8^(1/3) = 430.9 ms. Framingham: 400 + 154 × 0.2 = 430.8 ms. Hodges: 400 + 1.75 × 15 = 426.3 ms.'] },
    ],
    faq: [
      { q: 'What is the QTc for QT 400 ms at 75 bpm?', a: 'Bazett gives 447.2 ms and Fridericia 430.9 ms. Framingham gives 430.8 ms and Hodges 426.3 ms (426.25 before rounding).' },
      { q: 'Should I use Bazett or Fridericia?', a: 'Bazett is the most widely quoted, but it overcorrects at fast rates and undercorrects at slow ones. Fridericia is often preferred away from 60 bpm. Comparing both shows how much the choice matters.' },
      { q: 'What is a normal QTc?', a: 'Common conventions treat up to about 450 ms in men and 460 ms in women as normal. This calculator compares the Bazett result with that limit.' },
      { q: 'How do I get the RR interval?', a: 'Divide 60 by the heart rate. At 75 bpm the RR interval is 0.8 seconds.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Ask a clinician to interpret any ECG measurement.' },
    ],
    sources: [
      { label: 'Bazett HC (1920), An analysis of the time-relations of electrocardiograms, Heart 7:353-370' },
      { label: 'Fridericia LS (1920), Die Systolendauer im Elektrokardiogramm bei normalen Menschen und bei Herzkranken, Acta Med Scand 53:469-486' },
      { label: 'Corrected QT interval (Wikipedia)', url: 'https://en.wikipedia.org/wiki/QT_interval' },
    ],
  },
  related: ['mean-arterial-pressure', 'anion-gap', 'corrected-calcium'],
  examples: [
    // RR=60/75=0.8; Bazett=400/sqrt(.8)=447.2136; Frid=400/.8^(1/3)=430.8869; Fram=400+154*.2=430.8; Hodges=400+1.75*15=426.25
    { values: { qt: 400, hr: 75 }, expect: { bazett: 447.2136, frid: 430.8869, fram: 430.8, hodges: 426.25, rr: 0.8 }, tolerance: 1e-3 },
    // RR=60/60=1; all formulas return QT
    { values: { qt: 420, hr: 60, sex: 'female' }, expect: { bazett: 420, frid: 420, fram: 420, hodges: 420 }, tolerance: 1e-9 },
  ],
});
