import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'pwm-average-voltage',
  title: 'PWM Average Voltage Calculator',
  category: 'construction',
  description: 'Find the average and RMS voltage of a PWM signal, plus its period and on-time, from the high level, duty cycle and frequency.',
  keywords: ['pwm average voltage calculator', 'pwm duty cycle to voltage', 'pwm rms voltage', 'pwm on time calculator', 'duty cycle average voltage'],
  updated: '2026-12-10',
  inputs: [
    { id: 'vhigh', label: 'High level voltage', type: 'number', default: 12, min: 0, step: 0.1, suffix: 'V', info: 'The voltage while the switch is on, such as 5 V, 3.3 V or a 12 V supply. The low level is taken as 0 V.' },
    { id: 'duty', label: 'Duty cycle', type: 'number', default: 25, min: 0, max: 100, step: 1, suffix: '%', info: 'The share of each period the signal spends high.' },
    { id: 'freq', label: 'Frequency', type: 'number', default: 1000, min: 0, step: 1, suffix: 'Hz', info: 'How many PWM cycles happen each second. Arduino pins default to about 490 Hz or 980 Hz.' },
  ],
  outputs: [
    { id: 'vavg', label: 'Average voltage', format: 'number', precision: 3, suffix: ' V', primary: true, info: 'High level × duty cycle. This is what a slow load such as an LED, motor or RC filter responds to.' },
    { id: 'vrms', label: 'RMS voltage', format: 'number', precision: 3, suffix: ' V', info: 'High level × √duty cycle. This sets the heating in a resistive load.' },
    { id: 'period', label: 'Period', format: 'number', precision: 4, suffix: ' ms', info: '1000 ÷ frequency in Hz.' },
    { id: 'ton', label: 'On-time per cycle', format: 'number', precision: 4, suffix: ' ms', info: 'Period × duty cycle.' },
  ],
  compute: (x) => {
    const vhigh = num(x.vhigh), duty = num(x.duty), freq = num(x.freq);
    if (vhigh === null || duty === null || freq === null) return { vavg: null };
    if (vhigh < 0) return { vavg: null, error: 'High level voltage cannot be negative.' };
    if (duty < 0 || duty > 100) return { vavg: null, error: 'Duty cycle must be between 0% and 100%.' };
    if (freq <= 0) return { vavg: null, error: 'Frequency must be above 0 Hz.' };
    const d = duty / 100;
    const vavg = vhigh * d;
    const vrms = vhigh * Math.sqrt(d);
    const period = 1000 / freq;
    const ton = period * d;
    return {
      vavg, vrms, period, ton,
      tone: 'good',
      badge: `${fmt(duty)}% of ${fmt(vhigh)} V`,
      note: 'Assumes an ideal square wave swinging between 0 V and the high level. Real switches drop a little voltage, and a load with inductance or capacitance smooths the signal.',
      chart: {
        type: 'bar',
        title: 'Voltage (V)',
        categories: ['High level', 'RMS', 'Average'],
        series: [{ name: 'V', values: [vhigh, vrms, vavg] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Average = ${fmt(vhigh)} V × ${fmt(duty)}% = ${fmt(vavg)} V`,
        `RMS = ${fmt(vhigh)} V × √${fmt(d)} = ${fmt(vrms)} V`,
        `Period = 1000 / ${fmt(freq)} Hz = ${fmt(period)} ms, on for ${fmt(ton)} ms`,
      ],
    };
  },
  content: {
    formula: ['Vavg = Vhigh × D', 'Vrms = Vhigh × √D', 'T = 1 ÷ f, ton = T × D'],
    body: [
      'Pulse-width modulation switches a signal fully on and fully off, many times a second. The share of each cycle spent on is the duty cycle. A load that reacts slowly, such as a motor, a dimmed LED or a low-pass filter, sees roughly the average voltage, which is the high level times the duty cycle.',
      'Example: a 12 V signal at 25% duty gives an average of 3 V. The RMS value is 12 × √0.25 = 6 V, which is higher because RMS weights the on-time more heavily. A resistive heater at 25% duty therefore gets a quarter of its full power, since power follows V² ÷ R.',
      'The frequency does not change the average. It sets how long each on and off stretch lasts, so it matters for audible whine, flicker and how well a filter smooths the ripple.',
    ],
    faq: [
      { q: 'Is average voltage the same as RMS voltage?', a: 'No. Average is high level × D, while RMS is high level × √D. For a heater use RMS or power, for a slow motor or an RC filter use the average.' },
      { q: 'Does PWM frequency change the average voltage?', a: 'No. At 1 kHz or 20 kHz, a 25% duty cycle gives the same 25% average. Frequency only changes the period and on-time.' },
      { q: 'What is the result with the default values?', a: 'A 12 V high level at 25% duty and 1 kHz gives 3 V average, 6 V RMS, a 1 ms period and 0.25 ms on-time.' },
      { q: 'How do I get a steady DC voltage from PWM?', a: 'Pass the signal through an RC low-pass filter with a cutoff well below the PWM frequency. The output settles near the average voltage with some ripple.' },
      { q: 'Does this work for 8-bit analogWrite values?', a: 'Yes. Divide the value by 255 to get the duty cycle, so 64 is about 25% and 128 is about 50%.' },
    ],
    sources: [
      { label: 'Pulse-width modulation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Pulse-width_modulation' },
      { label: 'Duty cycle (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Duty_cycle' },
    ],
  },
  related: ['rc-filter-cutoff', 'led-resistor-value', 'ohms-law', 'buck-converter-duty-cycle'],
  examples: [
    // avg 3, rms 12*0.5=6, period 1, ton 0.25
    { values: { vhigh: 12, duty: 25, freq: 1000 }, expect: { vavg: 3, vrms: 6, period: 1, ton: 0.25 }, tolerance: 1e-6 },
    // avg 2.5, rms 5*sqrt(.5)=3.535534, period 1000/500=2, ton 1
    { values: { vhigh: 5, duty: 50, freq: 500 }, expect: { vavg: 2.5, vrms: 3.535534, period: 2, ton: 1 }, tolerance: 1e-5 },
    // avg 2.64, rms 3.3*sqrt(.8)=2.951609, period 0.05, ton 0.04
    { values: { vhigh: 3.3, duty: 80, freq: 20000 }, expect: { vavg: 2.64, vrms: 2.951609, period: 0.05, ton: 0.04 }, tolerance: 1e-5 },
  ],
});
