import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'linear-regulator-heat',
  title: 'Linear Regulator Heat and Temperature Calculator',
  category: 'construction',
  description: 'Find the power a linear regulator (7805, LM1117, LDO) turns into heat, its efficiency and the junction temperature for your load.',
  keywords: ['linear regulator power dissipation', '7805 heat calculator', 'ldo power dissipation', 'regulator junction temperature', 'linear regulator efficiency'],
  updated: '2026-12-09',
  inputs: [
    { id: 'vin', label: 'Input voltage', type: 'number', default: 12, min: 0, step: 0.1, suffix: 'V', info: 'The voltage going into the regulator.' },
    { id: 'vout', label: 'Output voltage', type: 'number', default: 5, min: 0, step: 0.1, suffix: 'V', info: 'The regulated voltage, such as 5 V for a 7805.' },
    { id: 'il', label: 'Load current', type: 'number', default: 200, min: 0, step: 10, suffix: 'mA', info: 'The current your circuit draws from the output.' },
    { id: 'iq', label: 'Quiescent current', type: 'number', default: 5, min: 0, step: 0.5, suffix: 'mA', info: 'Current the regulator itself uses, from its datasheet. About 5 mA for a 7805.' },
    { id: 'theta', label: 'Thermal resistance (junction to air)', type: 'number', default: 65, min: 0, step: 1, suffix: '°C/W', info: 'θJA from the datasheet. About 65 °C/W for a TO-220 with no heat sink.' },
    { id: 'ta', label: 'Ambient temperature', type: 'number', default: 25, step: 1, suffix: '°C', info: 'The air temperature around the part.' },
  ],
  outputs: [
    { id: 'p', label: 'Heat produced', format: 'number', precision: 3, suffix: ' W', primary: true, info: 'P = (Vin − Vout) × IL + Vin × Iq.' },
    { id: 'tj', label: 'Junction temperature', format: 'number', precision: 1, suffix: ' °C', info: 'Tj = Ta + P × θJA. Keep it well under the datasheet maximum, often 125 °C.' },
    { id: 'eff', label: 'Efficiency', format: 'percent', precision: 2, info: 'Output power divided by input power.' },
  ],
  compute: (v) => {
    const vin = num(v.vin), vout = num(v.vout), ilMa = num(v.il), iqMa = num(v.iq), theta = num(v.theta), ta = num(v.ta);
    if (vin === null || vout === null || ilMa === null || iqMa === null || theta === null || ta === null) return { p: null };
    if (vout <= 0) return { p: null, error: 'Output voltage must be above 0.' };
    if (vin <= vout) return { p: null, error: 'Input voltage must be higher than the output voltage.' };
    if (ilMa < 0 || iqMa < 0 || ilMa + iqMa <= 0) return { p: null, error: 'Load and quiescent current cannot both be 0.' };
    if (theta < 0) return { p: null, error: 'Thermal resistance cannot be negative.' };
    const il = ilMa / 1000, iq = iqMa / 1000;
    const pPass = (vin - vout) * il;
    const pQ = vin * iq;
    const p = pPass + pQ;
    const tj = ta + p * theta;
    const eff = (vout * il) / (vin * (il + iq));
    return {
      p, tj, eff,
      note: tj > 125 ? 'This is above the usual 125 °C limit. Add a heat sink, lower the input voltage or use a switching regulator.' : 'This is under the usual 125 °C limit, but check your part’s datasheet.',
      chart: {
        type: 'bar',
        title: 'Where the heat comes from (W)',
        categories: ['Voltage drop × load', 'Input × quiescent'],
        series: [{ name: 'Watts', values: [pPass, pQ] }],
        format: { format: 'number' },
      },
      steps: [
        `Drop heat = (${fmt(vin)} − ${fmt(vout)}) × ${fmt(il, 4)} = ${fmt(pPass, 3)} W`,
        `Quiescent heat = ${fmt(vin)} × ${fmt(iq, 4)} = ${fmt(pQ, 3)} W`,
        `Total heat = ${fmt(p, 3)} W`,
        `Tj = ${fmt(ta)} + ${fmt(p, 3)} × ${fmt(theta)} = ${fmt(tj, 1)} °C`,
        `Efficiency = ${fmt(vout * il, 3)} / ${fmt(vin * (il + iq), 3)} = ${fmt(eff * 100, 2)}%`,
      ],
    };
  },
  content: {
    formula: ['P = (Vin − Vout) × IL + Vin × Iq', 'Tj = Ta + P × θJA', 'Efficiency = Vout × IL / (Vin × (IL + Iq))'],
    body: [
      'A linear regulator holds its output steady by burning the extra voltage as heat. Every volt it drops, multiplied by the load current, becomes watts in the part.',
      'The regulator also draws a small quiescent current from the input. That adds Vin × Iq to the heat, which matters most at light loads.',
      'The part warms up by its heat times its thermal resistance, so junction temperature is the ambient temperature plus P × θJA. A heat sink lowers θJA.',
      'This is a steady-state estimate. Real thermal resistance depends on board copper, airflow and heat sink, so use the datasheet figure for your package as a starting point.',
    ],
    faq: [
      { q: 'How hot does a 7805 get from 12 V at 200 mA?', a: 'Heat is (12 − 5) × 0.2 + 12 × 0.005 = 1.46 W. At 65 °C/W in 25 °C air, the junction reaches about 119.9 °C.' },
      { q: 'What is the efficiency in that case?', a: 'Output power is 5 × 0.2 = 1 W and input power is 12 × 0.205 = 2.46 W, so about 40.65%.' },
      { q: 'What can I do if it runs too hot?', a: 'Lower the input voltage, add a heat sink, split the load across two regulators or switch to a buck converter.' },
      { q: 'Why does input voltage matter so much?', a: 'The heat grows with the voltage dropped across the regulator, so a 9 V input makes far less heat than 12 V for the same output.' },
      { q: 'Is the quiescent current important?', a: 'At light loads it can be a large share of the input current, which lowers efficiency, especially on battery power.' },
    ],
    sources: [
      { label: 'Linear regulator (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Linear_regulator' },
      { label: 'Thermal resistance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Thermal_resistance' },
    ],
  },
  related: ['lm317-output-voltage', 'buck-converter-duty-cycle', 'zener-series-resistor', 'ohms-law'],
  examples: [
    // P=7*0.2+12*0.005=1.46; Tj=25+1.46*65=119.9; eff=1/2.46=0.406504
    { values: { vin: 12, vout: 5, il: 200, iq: 5, theta: 65, ta: 25 }, expect: { p: 1.46, tj: 119.9, eff: 0.4065041 }, tolerance: 1e-4 },
    // P=4*0.1+9*0.005=0.445; Tj=40+0.445*50=62.25; eff=0.5/0.945=0.529101
    { values: { vin: 9, vout: 5, il: 100, iq: 5, theta: 50, ta: 40 }, expect: { p: 0.445, tj: 62.25, eff: 0.5291005 }, tolerance: 1e-4 },
    // P=1.7*1+5*0.01=1.75; Tj=25+1.75*30=77.5; eff=3.3/5.05=0.653465
    { values: { vin: 5, vout: 3.3, il: 1000, iq: 10, theta: 30, ta: 25 }, expect: { p: 1.75, tj: 77.5, eff: 0.6534653 }, tolerance: 1e-4 },
  ],
});
