import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'profitability-index',
  title: 'Profitability Index Calculator',
  category: 'finance',
  description: 'Find the profitability index of a project from its initial investment, discount rate and equal annual cash inflows, with present value and NPV shown too.',
  keywords: ['profitability index calculator', 'profitability index formula', 'pi vs npv', 'benefit cost ratio', 'capital budgeting', 'present value of cash flows'],
  updated: '2026-12-07',
  inputs: [
    { id: 'init', label: 'Initial investment', type: 'number', default: 1000, min: 0, step: 100, prefix: '$', info: 'Cash paid up front at time zero.' },
    { id: 'rate', label: 'Discount rate', type: 'number', default: 10, min: 0, max: 100, step: 0.5, suffix: '%', info: 'Required annual return, used to discount future cash inflows.' },
    { id: 'cf', label: 'Annual cash inflow', type: 'number', default: 400, min: 0, step: 50, prefix: '$', info: 'Equal cash received at the end of each year.' },
    { id: 'years', label: 'Years', type: 'number', default: 4, min: 1, max: 100, step: 1, suffix: 'years', info: 'Number of years the inflows last.' },
  ],
  outputs: [
    { id: 'pi', label: 'Profitability index', format: 'number', precision: 3, primary: true, info: 'Present value of future inflows ÷ initial investment. 1 or more means the project earns at least the discount rate.' },
    { id: 'pv', label: 'Present value of inflows', format: 'currency', precision: 2, info: 'Sum of each year\'s inflow divided by (1 + rate)^year.' },
    { id: 'npv', label: 'Net present value', format: 'currency', precision: 2, info: 'Present value of inflows minus the initial investment.' },
  ],
  compute: (v) => {
    const i0 = num(v.init), r = num(v.rate), cf = num(v.cf), n = num(v.years);
    if (i0 === null || r === null || cf === null || n === null) return { pi: null };
    if (i0 <= 0) return { pi: null, error: 'Initial investment must be above 0.' };
    if (r < 0 || r > 100) return { pi: null, error: 'Discount rate must be between 0% and 100%.' };
    if (cf < 0) return { pi: null, error: 'Annual cash inflow cannot be negative.' };
    if (n < 1 || n > 100 || !Number.isInteger(n)) return { pi: null, error: 'Years must be a whole number from 1 to 100.' };
    const pvAt = (rate: number) => {
      let s = 0;
      for (let t = 1; t <= n; t++) s += cf / Math.pow(1 + rate / 100, t);
      return s;
    };
    const pv = pvAt(r);
    const pi = pv / i0;
    const xs: number[] = [];
    const ys: number[] = [];
    const top = Math.max(20, r * 2);
    for (let i = 0; i <= 20; i++) {
      const rr = (top * i) / 20;
      xs.push(+rr.toFixed(2));
      ys.push(+(pvAt(rr) / i0).toFixed(6));
    }
    return {
      pi,
      pv,
      npv: pv - i0,
      tone: pi >= 1 ? 'good' : pi >= 0.9 ? 'warn' : 'bad',
      badge: pi >= 1 ? 'Accept: PI at or above 1' : 'Reject: PI below 1',
      note: `Inflows are worth ${fmt(+pv.toFixed(2))} today against ${fmt(i0)} invested, so each dollar invested returns ${fmt(+pi.toFixed(3))} in present value.`,
      chart: {
        type: 'line',
        title: 'Profitability index at different discount rates',
        x: xs,
        xLabel: 'Discount rate (%)',
        yLabel: 'Profitability index',
        yFormat: { format: 'number' },
        series: [{ name: 'Profitability index', values: ys }],
        markers: [{ x: +r.toFixed(2), label: 'You' }],
      },
      steps: [
        `PV = ${fmt(cf)} × [1 − (1 + ${fmt(r)}%)^−${n}] ÷ ${fmt(r)}% = ${fmt(+pv.toFixed(4))}`,
        `PI = ${fmt(+pv.toFixed(4))} ÷ ${fmt(i0)} = ${fmt(+pi.toFixed(6))}`,
        `NPV = ${fmt(+pv.toFixed(4))} − ${fmt(i0)} = ${fmt(+(pv - i0).toFixed(4))}`,
      ],
    };
  },
  content: {
    formula: ['PI = PV of future cash inflows ÷ initial investment', 'PV = Σ cash inflow ÷ (1 + r)^t'],
    body: [
      'The profitability index (PI) tells you how much present value a project creates for each unit invested. A PI of 1 means the project exactly earns your discount rate. Above 1 it earns more, below 1 it earns less.',
      'Enter the initial investment, the discount rate, the equal annual cash inflow and how many years it lasts. The calculator discounts each inflow, adds them up and divides by the investment. Net present value is shown too.',
      'PI is handy when money is limited, because it ranks projects by value per dollar. It assumes the inflows are certain and the discount rate is right, so it is a decision aid, not advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Invest 1,000 for 400 a year over 4 years at 10%. PV = 400 × (1 − 1.1^−4) ÷ 0.10 = 1,267.95. PI = 1,267.95 ÷ 1,000 = 1.268 and NPV = 267.95. At 8% with 300 a year over 5 years, PV = 1,197.81, PI = 1.198 and NPV = 197.81.'],
      },
    ],
    faq: [
      { q: 'What is the profitability index for 1,000 invested and 400 a year for 4 years at 10%?', a: 'About 1.268. The present value of the inflows is 1,267.95, divided by 1,000.' },
      { q: 'What PI means accept the project?', a: 'A PI of 1 or more means NPV is zero or positive, so the project is accepted. Below 1 it is rejected.' },
      { q: 'How is PI related to NPV?', a: 'PI = (NPV + investment) ÷ investment. NPV is positive exactly when PI is above 1. In the example NPV is 267.95.' },
      { q: 'When is PI better than NPV?', a: 'When capital is rationed, PI ranks projects by value per dollar invested, while NPV favours larger projects.' },
      { q: 'Does this handle uneven cash flows?', a: 'No. It assumes the same inflow at the end of every year. For uneven flows use an NPV calculator.' },
    ],
    sources: [
      { label: 'Brealey, R., Myers, S. and Allen, F. Principles of Corporate Finance, capital budgeting chapters' },
      { label: 'Profitability index (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Profitability_index' },
    ],
  },
  related: ['npv-irr-calculator', 'present-value', 'payback-period', 'roi'],
  examples: [
    // PV = 400 * (1 - 1.1^-4)/0.1 = 1267.946178539717
    { values: { init: 1000, rate: 10, cf: 400, years: 4 }, expect: { pi: 1.267946178539717, pv: 1267.946178539717, npv: 267.94617853971704 }, tolerance: 1e-6 },
    // PV = 300 * (1 - 1.08^-5)/0.08 = 1197.8130111234254
    { values: { init: 1000, rate: 8, cf: 300, years: 5 }, expect: { pi: 1.1978130111234255, npv: 197.81301112342544 }, tolerance: 1e-6 },
  ],
});
