import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'adc-resolution',
  title: 'ADC Resolution and LSB Calculator',
  category: 'construction',
  description: 'Find the step size (LSB), number of codes and ADC output code for a given bit depth, reference voltage and input voltage.',
  keywords: ['adc resolution calculator', 'lsb calculator', 'adc step size', 'adc bits to voltage', 'adc code calculator', 'quantization step'],
  updated: '2026-12-09',
  inputs: [
    { id: 'bits', label: 'Resolution', type: 'number', default: 10, min: 1, max: 32, step: 1, suffix: 'bits', info: 'ADC bit depth. An Arduino Uno has 10 bits.' },
    { id: 'vref', label: 'Reference voltage', type: 'number', default: 5, min: 0, step: 0.1, suffix: 'V', info: 'Full-scale voltage of the ADC. Must be above 0.' },
    { id: 'vin', label: 'Input voltage', type: 'number', default: 1.65, min: 0, step: 0.01, suffix: 'V', info: 'The voltage you want to convert, from 0 to the reference voltage.' },
  ],
  outputs: [
    { id: 'lsb', label: 'Step size (1 LSB)', format: 'number', precision: 4, suffix: ' mV', primary: true, info: 'LSB = Vref / 2^bits, shown in millivolts.' },
    { id: 'codes', label: 'Number of codes', format: 'number', precision: 0, info: '2^bits distinct output values.' },
    { id: 'code', label: 'Output code', format: 'number', precision: 0, info: 'floor(Vin / LSB), capped at the top code.' },
    { id: 'err', label: 'Max quantization error (±½ LSB)', format: 'number', precision: 4, suffix: ' mV', info: 'Half a step, in millivolts.' },
  ],
  compute: (v) => {
    const bits = num(v.bits), vref = num(v.vref), vin = num(v.vin);
    if (bits === null || vref === null || vin === null) return { lsb: null };
    if (!Number.isInteger(bits) || bits < 1 || bits > 32) return { lsb: null, error: 'Resolution must be a whole number from 1 to 32 bits.' };
    if (vref <= 0) return { lsb: null, error: 'Reference voltage must be above 0.' };
    if (vin < 0 || vin > vref) return { lsb: null, error: 'Input voltage must be between 0 and the reference voltage.' };
    const codes = Math.pow(2, bits);
    const lsbV = vref / codes;
    const code = Math.min(Math.floor(vin / lsbV), codes - 1);
    const lsb = lsbV * 1000;
    const bitsToShow = [8, 10, 12, 16];
    return {
      lsb, codes, code, err: lsb / 2,
      note: `Code ${fmt(code)} of ${fmt(codes - 1)}, which reads back as ${fmt(code * lsbV, 4)} V.`,
      chart: {
        type: 'bar',
        title: 'Step size (mV) at common bit depths, same reference',
        categories: bitsToShow.map((b) => `${b}-bit`),
        series: [{ name: 'LSB (mV)', values: bitsToShow.map((b) => (vref / Math.pow(2, b)) * 1000) }],
        format: { format: 'number' },
      },
      steps: [
        `Codes = 2^${fmt(bits)} = ${fmt(codes)}`,
        `LSB = ${fmt(vref)} V / ${fmt(codes)} = ${fmt(lsb, 4)} mV`,
        `Code = floor(${fmt(vin)} V / ${fmt(lsbV, 6)} V) = ${fmt(code)}`,
      ],
    };
  },
  content: {
    formula: ['LSB = Vref / 2^N', 'Code = floor(Vin / LSB)', 'Max error = ±½ LSB'],
    body: [
      'An analog-to-digital converter turns a voltage into a whole-number code. With N bits it has 2^N codes, and each code covers a slice of the input range called one LSB (least significant bit).',
      'More bits or a lower reference voltage gives a smaller step. A 10-bit ADC with a 5 V reference has a step of about 4.88 mV; at 12 bits it is about 1.22 mV.',
      'This is the ideal step size. Real converters also have offset, gain and noise errors that can add several LSBs, so check the datasheet for effective resolution.',
    ],
    faq: [
      { q: 'What is the LSB of a 10-bit ADC with a 5 V reference?', a: '5 V / 1,024 ≈ 4.8828 mV.' },
      { q: 'What code does 1.65 V give on that ADC?', a: 'floor(1.65 / 0.0048828) = floor(337.92) = 337.' },
      { q: 'How many codes does a 12-bit ADC have?', a: '2^12 = 4,096 codes, numbered 0 to 4,095.' },
      { q: 'Why is the top code 2^N − 1 and not 2^N?', a: 'Codes start at 0, so N bits give 2^N codes ending at 2^N − 1. An input equal to Vref is capped at that top code.' },
      { q: 'What is quantization error?', a: 'The difference between the real input and the voltage the code represents. With rounding to the nearest code it is at most half an LSB.' },
    ],
    sources: [
      { label: 'Analog-to-digital converter (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Analog-to-digital_converter' },
      { label: 'Least significant bit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Bit_numbering#Least_significant_bit' },
    ],
  },
  related: ['voltage-divider', 'ohms-law', 'rc-filter-cutoff', 'decibel-sum'],
  examples: [
    // 5/1024=4.8828125 mV; 1.65/0.0048828125=337.92 -> 337; half=2.44140625
    { values: { bits: 10, vref: 5, vin: 1.65 }, expect: { lsb: 4.8828125, codes: 1024, code: 337, err: 2.44140625 }, tolerance: 1e-6 },
    // 3.3/4096=0.8056640625 mV; 2.5/0.0008056640625=3103.03 -> 3103
    { values: { bits: 12, vref: 3.3, vin: 2.5 }, expect: { lsb: 0.8056640625, codes: 4096, code: 3103, err: 0.40283203125 }, tolerance: 1e-6 },
    // 8-bit, 2.56 V ref: 10 mV LSB; 1.28 V -> 128
    { values: { bits: 8, vref: 2.56, vin: 1.28 }, expect: { lsb: 10, codes: 256, code: 128, err: 5 }, tolerance: 1e-6 },
  ],
});
