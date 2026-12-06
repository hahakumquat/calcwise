import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 3) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'voltage-divider',
  title: 'Voltage Divider Calculator',
  category: 'construction',
  description: 'Find the output voltage of a two-resistor voltage divider, plus the current drawn and the power in each resistor.',
  keywords: ['voltage divider calculator', 'resistor divider', 'vout calculator', 'two resistor voltage divider', 'potential divider'],
  updated: '2026-12-06',
  inputs: [
    { id: 'vin', label: 'Input voltage', type: 'number', default: 12, min: 0, max: 100000, step: 0.1, suffix: 'V', info: 'The voltage applied across both resistors in series.' },
    { id: 'r1', label: 'R1 (top resistor)', type: 'number', default: 10000, min: 0.001, max: 1e9, step: 100, suffix: 'Ω', info: 'The resistor between the input and the output tap.' },
    { id: 'r2', label: 'R2 (bottom resistor)', type: 'number', default: 4700, min: 0.001, max: 1e9, step: 100, suffix: 'Ω', info: 'The resistor between the output tap and ground. The output is measured across it.' },
  ],
  outputs: [
    { id: 'vout', label: 'Output voltage', format: 'number', precision: 3, suffix: ' V', primary: true, info: 'Vout = Vin × R2 ÷ (R1 + R2), with nothing connected to the output.' },
    { id: 'i', label: 'Current through the divider', format: 'number', precision: 4, suffix: ' mA', info: 'Vin ÷ (R1 + R2), in milliamps.' },
    { id: 'p', label: 'Total power', format: 'number', precision: 4, suffix: ' mW', info: 'Vin² ÷ (R1 + R2), in milliwatts.' },
  ],
  compute: (x) => {
    const vin = num(x.vin), r1 = num(x.r1), r2 = num(x.r2);
    if (vin === null || r1 === null || r2 === null) return { vout: null };
    if (vin < 0) return { vout: null, error: 'Enter an input voltage of 0 or more.' };
    if (r1 <= 0 || r2 <= 0) return { vout: null, error: 'Both resistors must be above 0 Ω.' };
    const rt = r1 + r2;
    const vout = (vin * r2) / rt;
    const i = vin / rt;
    return {
      vout, i: i * 1000, p: vin * i * 1000,
      chart: {
        type: 'bar' as const,
        title: 'Voltage across each resistor',
        categories: ['R1', 'R2 (output)'],
        format: { format: 'number' as const, suffix: ' V' },
        highlight: 1,
        series: [{ name: 'Volts', values: [vin - vout, vout] }],
      },
      steps: [`Vout = ${fmt(vin, 2)} V × ${fmt(r2, 0)} ÷ (${fmt(r1, 0)} + ${fmt(r2, 0)}) = ${fmt(vout)} V`, `I = ${fmt(vin, 2)} V ÷ ${fmt(rt, 0)} Ω = ${fmt(i * 1000, 4)} mA`],
      note: 'Valid with no load. Anything connected to the output sits in parallel with R2 and pulls Vout down, so keep the load much larger than R2.',
    };
  },
  content: {
    formula: ['Vout = Vin × R2 ÷ (R1 + R2)', 'I = Vin ÷ (R1 + R2), P = Vin² ÷ (R1 + R2)'],
    body: [
      'A voltage divider uses two resistors in series to produce a lower voltage. The voltage splits in proportion to the resistances, and the output is taken across the bottom resistor.',
      'Equal resistors give exactly half the input. Dividers suit signal levels, such as scaling a sensor voltage down for a microcontroller input, but not powering loads, because the output sags as soon as current is drawn. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is Vout for 12 V, R1 = 10 kΩ and R2 = 4.7 kΩ?', a: '12 × 4,700 ÷ 14,700 = 3.837 V, with 0.816 mA flowing.' },
      { q: 'What happens when I connect a load?', a: 'The load is in parallel with R2, which lowers the bottom resistance and pulls Vout down. Use a load much larger than R2.' },
      { q: 'How do I get exactly half the voltage?', a: 'Use two equal resistors.' },
      { q: 'Can I power a device from a divider?', a: 'Rarely. The output voltage changes with the current drawn, so a regulator is the better choice.' },
    ],
    sources: [{ label: 'Wikipedia, Voltage divider', url: 'https://en.wikipedia.org/wiki/Voltage_divider' }],
  },
  related: ['ohms-law', 'resistor-series-parallel', 'led-resistor-value'],
  examples: [
    // 12*4700/14700 = 3.836735; 12/14700 = 0.8163 mA; P = 144/14700 = 9.796 mW
    { values: { vin: 12, r1: 10000, r2: 4700 }, expect: { vout: 3.836735, i: 0.816327, p: 9.795918 }, tolerance: 1e-5 },
    { values: { vin: 5, r1: 1000, r2: 1000 }, expect: { vout: 2.5 }, tolerance: 1e-9 },
  ],
});
