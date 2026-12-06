import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];

function nextE24(r: number): number {
  const dec = Math.floor(Math.log10(r));
  for (const d of [dec, dec + 1]) {
    for (const m of E24) {
      const v = Math.round(m * 10 ** d * 1e6) / 1e6;
      if (v >= r * (1 - 1e-9)) return v;
    }
  }
  return r;
}

export default defineCalculator({
  slug: 'led-resistor-value',
  title: 'LED Resistor Calculator',
  category: 'construction',
  description: 'Find the series resistor an LED needs from supply voltage, forward voltage and current, with the next standard E24 value and its power rating.',
  keywords: ['led resistor calculator', 'led current limiting resistor', 'resistor for led', 'series resistor led', 'e24 resistor'],
  updated: '2026-12-06',
  inputs: [
    { id: 'vs', label: 'Supply voltage', type: 'number', default: 9, min: 0, max: 1000, step: 0.1, suffix: 'V', info: 'The voltage of your battery or supply.' },
    { id: 'vf', label: 'LED forward voltage', type: 'number', default: 2, min: 0, max: 100, step: 0.1, suffix: 'V', info: 'Check the LED datasheet. Red is about 2 V, white and blue about 3 to 3.3 V.' },
    { id: 'i', label: 'LED current', type: 'number', default: 20, min: 0.01, max: 10000, step: 1, suffix: 'mA', info: 'The current you want through the LED, in milliamps. Never exceed its rating.' },
  ],
  outputs: [
    { id: 'r', label: 'Exact resistor', format: 'number', precision: 1, suffix: ' Ω', primary: true, info: 'R = (supply − forward voltage) ÷ current.' },
    { id: 'std', label: 'Next standard value (E24)', format: 'number', precision: 1, suffix: ' Ω', info: 'The nearest E24 resistor at or above the exact value, which keeps current at or under your target.' },
    { id: 'real', label: 'Real LED current with it', format: 'number', precision: 2, suffix: ' mA', info: 'Current when the standard resistor is used.' },
    { id: 'p', label: 'Resistor power', format: 'number', precision: 3, suffix: ' W', info: 'Power the standard resistor dissipates. Choose a rating of about double.' },
  ],
  compute: (x) => {
    const vs = num(x.vs), vf = num(x.vf), ma = num(x.i);
    if (vs === null || vf === null || ma === null) return { r: null };
    if (ma <= 0) return { r: null, error: 'Enter a current above 0 mA.' };
    if (vs <= vf) return { r: null, error: 'The supply voltage must be higher than the LED forward voltage.' };
    const i = ma / 1000;
    const r = (vs - vf) / i;
    const std = nextE24(r);
    const realA = (vs - vf) / std;
    return {
      r, std, real: realA * 1000, p: (vs - vf) * realA,
      chart: {
        type: 'bar' as const,
        title: 'Where the voltage goes',
        categories: ['LED', 'Resistor'],
        format: { format: 'number' as const, suffix: ' V' },
        highlight: 1,
        series: [{ name: 'Volts', values: [vf, vs - vf] }],
      },
      steps: [`R = (${fmt(vs)} − ${fmt(vf)}) V ÷ ${fmt(i, 3)} A = ${fmt(r, 1)} Ω`, `Next E24 value: ${fmt(std, 1)} Ω → ${fmt(realA * 1000)} mA`],
      note: 'For a single LED in series. Check the LED’s maximum current, and pick a resistor rated for about twice the power shown.',
    };
  },
  content: {
    formula: ['R = (Vsupply − Vf) ÷ I', 'P = (Vsupply − Vf) × I'],
    body: [
      'An LED has almost no resistance once it conducts, so it needs a resistor in series to set the current. The resistor drops whatever voltage the LED does not use.',
      'Real resistors come in standard values. This calculator rounds up to the next E24 value so the current is never above your target, then shows the actual current and heat. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What resistor for a 2 V LED at 20 mA on 9 V?', a: '(9 − 2) ÷ 0.020 = 350 Ω. The next E24 value is 360 Ω, which gives about 19.44 mA and 0.136 W.' },
      { q: 'What about 5 V, 2 V and 15 mA?', a: '(5 − 2) ÷ 0.015 = 200 Ω, which is an E24 value, with 0.045 W.' },
      { q: 'Why round up and not down?', a: 'A larger resistor means a little less current, which is the safe side for the LED.' },
      { q: 'What if supply voltage is below the forward voltage?', a: 'The LED will not light properly and the formula gives no answer, so the calculator asks for a higher supply.' },
    ],
    sources: [{ label: 'Wikipedia, Preferred number (E series)', url: 'https://en.wikipedia.org/wiki/E_series_of_preferred_numbers' }],
  },
  related: ['ohms-law', 'resistor-series-parallel', 'voltage-divider'],
  examples: [
    // 7/0.02 = 350; E24 -> 360; real 7/360 = 19.4444 mA; P = 7*0.0194444 = 0.136111
    { values: { vs: 9, vf: 2, i: 20 }, expect: { r: 350, std: 360, real: 19.444444, p: 0.136111 }, tolerance: 1e-4 },
    // 3/0.015 = 200 (E24 exact), P = 0.045
    { values: { vs: 5, vf: 2, i: 15 }, expect: { r: 200, std: 200, p: 0.045 }, tolerance: 1e-6 },
  ],
});
