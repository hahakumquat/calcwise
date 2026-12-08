import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** Nominal bare diameter in inches for an AWG number (36 AWG = 0.005 in, exact by definition). */
function diameterIn(n: number): number {
  return 0.005 * 92 ** ((36 - n) / 39);
}

export default defineCalculator({
  slug: 'awg-wire-gauge',
  title: 'AWG Wire Gauge Calculator: Diameter and Area',
  category: 'construction',
  description: 'Convert an AWG wire size to diameter in mm, inches and mils, plus circular mils and cross-section area. Covers 4/0 to 40 AWG. Runs in your browser.',
  keywords: ['awg wire gauge calculator', 'awg to mm', 'wire gauge diameter', 'awg chart', 'circular mils', 'wire size calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'gauge', label: 'AWG size', type: 'number', default: 14, min: -3, max: 40, step: 1, info: 'American Wire Gauge number: 14 for common house wire, 12 for heavier circuits. Larger numbers are thinner. Use -3 for 4/0, -2 for 3/0, -1 for 2/0 and 0 for 1/0.' },
  ],
  outputs: [
    { id: 'diameter', label: 'Diameter', format: 'number', precision: 4, suffix: ' mm', primary: true, info: 'Nominal bare diameter of solid round wire, in millimetres.' },
    { id: 'inches', label: 'Diameter in inches', format: 'number', precision: 5, suffix: ' in', info: 'The same diameter in inches. 36 AWG is exactly 0.005 in.' },
    { id: 'mils', label: 'Diameter in mils', format: 'number', precision: 2, suffix: ' mil', info: 'Thousandths of an inch. Wire tables often list this figure.' },
    { id: 'cmil', label: 'Circular mils', format: 'integer', info: 'Diameter in mils squared. A common way to size conductors.' },
    { id: 'area', label: 'Cross-section area', format: 'number', precision: 4, suffix: ' mm²', info: 'Area of the bare round conductor, π × (diameter ÷ 2)².' },
  ],
  compute: (x) => {
    const n = num(x.gauge);
    if (n === null) return { diameter: null };
    if (!Number.isInteger(n) || n < -3 || n > 40) {
      return { diameter: null, error: 'Enter a whole-number AWG size from -3 (4/0) to 40.' };
    }
    const dIn = diameterIn(n);
    const dMm = dIn * 25.4;
    const mils = dIn * 1000;
    const cmil = mils * mils;
    const area = Math.PI * (dMm / 2) ** 2;
    const label = n <= 0 ? `${[ '4/0', '3/0', '2/0', '1/0' ][n + 3]} AWG` : `${n} AWG`;
    return {
      diameter: dMm,
      inches: dIn,
      mils,
      cmil,
      area,
      tone: 'ok',
      badge: label,
      chart: {
        type: 'bar',
        title: 'Diameter (mm): 36 AWG, this size, 0 AWG',
        categories: ['36 AWG', label, '0 AWG'],
        series: [{ name: 'Diameter (mm)', values: [+(0.127).toFixed(4), +dMm.toFixed(4), +(diameterIn(0) * 25.4).toFixed(4)] }],
        format: { format: 'number' },
      },
      steps: [
        `Diameter (in) = 0.005 × 92^((36 − ${n}) / 39) = ${dIn.toFixed(5)} in`,
        `Diameter (mm) = ${dIn.toFixed(5)} × 25.4 = ${dMm.toFixed(4)} mm`,
        `Circular mils = (${mils.toFixed(2)} mil)² = ${Math.round(cmil)}`,
      ],
      note: 'Nominal bare-wire diameter. Stranded wire, insulation thickness and temperature rating are not included, so check the listing or code tables for ampacity.',
    };
  },
  content: {
    formula: [
      'Diameter (in) = 0.005 × 92^((36 − n) / 39), where n is the AWG number',
      'Diameter (mil) = 1000 × diameter (in); circular mils = mil²',
      'Area (mm²) = π × (diameter (mm) ÷ 2)²',
    ],
    body: [
      'The American Wire Gauge (AWG) system numbers solid round copper and aluminium wire so that a higher number means a thinner wire. The sizes come from a geometric series: neighbouring sizes differ in diameter by a factor of 92^(1/39), about 1.123, so each step up in number is roughly 11 percent thinner.',
      'The series is anchored at 36 AWG, which is exactly 0.005 inch (5 mil), and 0 AWG, which is about 0.325 inch. The sizes 4/0, 3/0, 2/0 and 1/0 are the thick end of the scale and are written as -3, -2, -1 and 0 in the formula.',
      'Because each three steps roughly doubles the cross-section, a 12 AWG conductor has about twice the area of a 15 AWG, and about four times the area of an 18 AWG.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For 14 AWG: 36 − 14 = 22, and 22 / 39 = 0.5641. Then 92^0.5641 ≈ 12.816, and 0.005 × 12.816 ≈ 0.06408 inch, which is 1.6277 mm or 64.08 mils. Squared, that is 4,107 circular mils, and the bare cross-section is π × (0.8139 mm)² ≈ 2.081 mm².',
        ],
      },
    ],
    faq: [
      { q: 'What diameter is 14 AWG wire?', a: 'About 0.0641 inch, or 1.628 mm. The cross-section is about 2.08 mm², which is the bare copper area, not including insulation.' },
      { q: 'Is a bigger AWG number thicker or thinner?', a: 'Thinner. 4 AWG is about 5.19 mm across, and 20 AWG is about 0.81 mm. Going from 4/0 down to 40 AWG the number rises as the wire gets smaller.' },
      { q: 'Why do sizes like 4/0 have a slash?', a: 'Sizes 1/0 to 4/0 are the thick end of the scale, read as "one aught" to "four aught". The calculator treats 4/0 as -3, 3/0 as -2, 2/0 as -1 and 1/0 as 0, which keeps the formula continuous.' },
      { q: 'Does this tell me the safe current for a wire?', a: 'No. Ampacity depends on insulation, bundling, temperature and installation method, and it comes from code tables such as the NEC. This page only gives the conductor size.' },
      { q: 'What are circular mils used for?', a: 'Circular mils are the area of a circle one mil across, so they are the diameter in mils squared. Cable specifications often give conductor area in circular mils.' },
    ],
    sources: [
      { label: 'ASTM B258: Standard Specification for Standard Nominal Diameters and Cross-Sectional Areas of AWG Sizes of Solid Round Wires Used as Electrical Conductors' },
      { label: 'Brown & Sharpe Manufacturing Company, original American wire gauge table (origin of the AWG series)' },
    ],
  },
  related: ['extension-cord-voltage-drop', 'ohms-law', 'led-resistor-value', 'resistor-series-parallel'],
  examples: [
    // 22/39 exponent; 0.005 * 92^(22/39) = 0.0640837 in = 1.6277 mm; 64.08 mil; 4106.72 cmil
    { values: { gauge: 14 }, expect: { diameter: 1.6277266337915048, inches: 0.06408372573982303, mils: 64.08372573982303, cmil: 4106.723904696856, area: 2.0809077170983765 }, tolerance: 1e-6 },
    // 36 AWG is exactly 0.005 in = 0.127 mm
    { values: { gauge: 36 }, expect: { diameter: 0.127, inches: 0.005, mils: 5, cmil: 25 }, tolerance: 1e-9 },
    // 0 AWG (the 1/0 size) = 0.3248607 in = 8.2515 mm
    { values: { gauge: 0 }, expect: { diameter: 8.251462802171464, inches: 0.324860740242971, cmil: 105534.5005512111 }, tolerance: 1e-6 },
    // 4/0 is -3: 0.46 in exactly by the formula (92^1 = 92)
    { values: { gauge: -3 }, expect: { inches: 0.46, mils: 460, cmil: 211600 }, tolerance: 1e-9 },
  ],
});
