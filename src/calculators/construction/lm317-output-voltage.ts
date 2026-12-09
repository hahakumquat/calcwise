import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const VREF = 1.25;
const IADJ = 50e-6;
const DROPOUT = 2;

export default defineCalculator({
  slug: 'lm317-output-voltage',
  title: 'LM317 Output Voltage Calculator',
  category: 'construction',
  description: 'Find the output voltage, minimum input voltage and heat dissipated by an LM317 adjustable regulator from its two resistors, input voltage and load current.',
  keywords: ['lm317 calculator', 'lm317 output voltage', 'lm317 resistor calculator', 'adjustable voltage regulator calculator', 'lm317 power dissipation'],
  updated: '2026-12-09',
  inputs: [
    { id: 'r1', label: 'R1 (output to adjust pin)', type: 'number', default: 240, min: 0, step: 1, suffix: 'Ω', info: 'The resistor between the output and the adjust pin. 120 to 240 Ω is typical.' },
    { id: 'r2', label: 'R2 (adjust pin to ground)', type: 'number', default: 2400, min: 0, step: 10, suffix: 'Ω', info: 'The resistor from the adjust pin to ground. A larger R2 gives a higher output.' },
    { id: 'vin', label: 'Input voltage', type: 'number', default: 18, min: 0, step: 0.1, suffix: 'V', info: 'The unregulated DC voltage feeding the regulator.' },
    { id: 'iload', label: 'Load current', type: 'number', default: 0.5, min: 0, step: 0.05, suffix: 'A', info: 'The current drawn by whatever the regulator powers.' },
  ],
  outputs: [
    { id: 'vout', label: 'Output voltage', format: 'number', precision: 2, suffix: ' V', primary: true, info: 'Vout = 1.25 V × (1 + R2 / R1) + 50 µA × R2.' },
    { id: 'vminin', label: 'Minimum input voltage', format: 'number', precision: 2, suffix: ' V', info: 'Output plus a typical 2 V dropout. Check the datasheet for your part.' },
    { id: 'power', label: 'Heat in the regulator', format: 'number', precision: 2, suffix: ' W', info: '(Vin − Vout) × load current. Add a heatsink if this is more than about 1 W.' },
    { id: 'ir1', label: 'Current through R1', format: 'number', precision: 2, suffix: ' mA', info: '1.25 V / R1. The LM317 needs a minimum load, often about 10 mA, to regulate.' },
  ],
  compute: (v) => {
    const r1 = num(v.r1), r2 = num(v.r2), vin = num(v.vin), iload = num(v.iload);
    if (r1 === null || r2 === null || vin === null || iload === null) return { vout: null };
    if (r1 <= 0) return { vout: null, error: 'R1 must be above 0 Ω.' };
    if (r2 < 0 || vin < 0 || iload < 0) return { vout: null, error: 'R2, input voltage and load current cannot be negative.' };
    const vout = VREF * (1 + r2 / r1) + IADJ * r2;
    const vminin = vout + DROPOUT;
    const drop = vin - vout;
    const power = Math.max(0, drop) * iload;
    const ir1 = (VREF / r1) * 1000;
    const note = drop < DROPOUT
      ? `The input is only ${fmt(Math.max(0, drop), 2)} V above the output. The LM317 typically needs about 2 V of headroom, so the output may sag below ${fmt(vout, 2)} V.`
      : 'The input has enough headroom for the regulator to hold this output.';
    return {
      vout, vminin, power, ir1, note,
      chart: {
        type: 'bar',
        title: 'Voltages (V)',
        categories: ['Output', 'Minimum input', 'Your input'],
        series: [{ name: 'Volts', values: [vout, vminin, vin] }],
        format: { format: 'number' },
      },
      steps: [
        `Vout = 1.25 × (1 + ${fmt(r2)} / ${fmt(r1)}) + 50 µA × ${fmt(r2)} Ω = ${fmt(vout, 4)} V`,
        `Minimum input = ${fmt(vout, 4)} + 2 = ${fmt(vminin, 4)} V`,
        `Heat = (${fmt(vin)} − ${fmt(vout, 4)}) × ${fmt(iload)} = ${fmt(power, 4)} W`,
        `Current through R1 = 1.25 / ${fmt(r1)} = ${fmt(ir1, 3)} mA`,
      ],
    };
  },
  content: {
    formula: ['Vout = 1.25 × (1 + R2 / R1) + Iadj × R2', 'P = (Vin − Vout) × Iload'],
    body: [
      'The LM317 is a classic adjustable linear regulator. It keeps 1.25 V between its output and adjust pins, so two resistors set the output voltage: R1 from output to adjust, R2 from adjust to ground.',
      'The first term is the voltage divider: 1.25 V × (1 + R2 / R1). The second is the small adjust-pin current, about 50 µA, flowing through R2. It adds a few tens of millivolts at most with typical values.',
      'A linear regulator turns the difference between input and output into heat. At 18 V in, 13.87 V out and 0.5 A, that is about 2 W, which needs a heatsink. Keep the input only as high as the dropout allows.',
      'This is the datasheet typical formula. Real parts vary by a few percent, so check the output with a meter if the voltage matters.',
    ],
    faq: [
      { q: 'What output do 240 Ω and 2.4 kΩ give?', a: '1.25 × (1 + 2400 / 240) + 50 µA × 2400 = 13.75 + 0.12 = 13.87 V.' },
      { q: 'How much input voltage does an LM317 need?', a: 'Typically about 2 V more than the output, so 15.87 V for a 13.87 V output.' },
      { q: 'How much heat does it make at 18 V in and 0.5 A?', a: '(18 − 13.87) × 0.5 = 2.07 W, enough to need a heatsink.' },
      { q: 'Why is R1 usually 120 to 240 Ω?', a: 'At 240 Ω, R1 carries 1.25 / 240 = 5.2 mA, which helps keep the regulator stable under light loads.' },
      { q: 'What is the lowest output the LM317 can make?', a: 'With R2 at 0 Ω the output is the 1.25 V reference.' },
    ],
    sources: [
      { label: 'LM317 (Wikipedia)', url: 'https://en.wikipedia.org/wiki/LM317' },
    ],
  },
  related: ['voltage-divider', 'zener-series-resistor', 'buck-converter-duty-cycle', 'ohms-law'],
  examples: [
    // 1.25*(1+10)=13.75 + 0.12 = 13.87; min 15.87; P=(18-13.87)*0.5=2.065; Ir1=1.25/240=5.2083 mA
    { values: { r1: 240, r2: 2400, vin: 18, iload: 0.5 }, expect: { vout: 13.87, vminin: 15.87, power: 2.065, ir1: 5.208333 }, tolerance: 1e-4 },
    // 1.25*4=5 + 0.036 = 5.036; min 7.036; P=3.964*0.1=0.3964
    { values: { r1: 240, r2: 720, vin: 9, iload: 0.1 }, expect: { vout: 5.036, vminin: 7.036, power: 0.3964, ir1: 5.208333 }, tolerance: 1e-4 },
    // 1.25*(1+8.3333)=11.666667+0.05=11.716667; min 13.716667; P=3.283333; Ir1=10.416667
    { values: { r1: 120, r2: 1000, vin: 15, iload: 1 }, expect: { vout: 11.716667, vminin: 13.716667, power: 3.283333, ir1: 10.416667 }, tolerance: 1e-4 },
  ],
});
