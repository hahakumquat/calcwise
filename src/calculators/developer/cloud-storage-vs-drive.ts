import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'cloud-storage-vs-drive',
  title: 'Cloud Storage vs Buying Drives Cost',
  category: 'developer',
  description: 'Compare a monthly cloud storage plan with buying backup drives. See the total cost over your chosen years, the saving and the month the drives break even.',
  keywords: ['cloud storage vs external drive cost', 'icloud vs hard drive cost', 'cloud backup break even', 'cost of cloud storage over 5 years', 'buy drives or pay monthly'],
  updated: '2026-11-30',
  inputs: [
    { id: 'monthly', label: 'Cloud plan per month', type: 'number', prefix: '$', default: 2.99, min: 0, step: 0.01, info: 'Monthly price of the cloud storage plan.' },
    { id: 'drive', label: 'Drive price', type: 'number', prefix: '$', default: 75, min: 0, step: 5, info: 'Price of one drive of the size you need.' },
    { id: 'drives', label: 'Number of drives', type: 'number', default: 2, min: 1, step: 1, info: 'Drives bought, for example one working copy and one backup.' },
    { id: 'years', label: 'Years', type: 'number', suffix: 'years', default: 5, min: 0, step: 1, info: 'How long you compare over.' },
  ],
  outputs: [
    { id: 'saveDrives', label: 'Saving by buying drives', format: 'currency', primary: true, info: 'Cloud total − drive total. Negative means the cloud plan is cheaper.' },
    { id: 'cloudTotal', label: 'Cloud total', format: 'currency', info: 'Monthly price × 12 × years.' },
    { id: 'driveTotal', label: 'Drive total', format: 'currency', info: 'Drive price × number of drives.' },
    { id: 'breakEven', label: 'Break-even month', format: 'number', precision: 1, suffix: 'months', info: 'Drive total ÷ monthly price. After this month the drives are cheaper.' },
  ],
  compute: (v) => {
    const m = num(v.monthly), d = num(v.drive), n = num(v.drives), y = num(v.years);
    if ([m, d, n, y].some((x) => x === null)) return { saveDrives: null };
    if (m! <= 0 || d! < 0 || n! < 1 || y! < 0) return { saveDrives: null, error: 'Enter a monthly price above 0, at least 1 drive, and a drive price and years of 0 or more.' };
    const cloudTotal = m! * 12 * y!;
    const driveTotal = d! * n!;
    const saveDrives = cloudTotal - driveTotal;
    const breakEven = driveTotal / m!;
    return {
      saveDrives,
      cloudTotal,
      driveTotal,
      breakEven,
      tone: saveDrives >= 0 ? 'good' : 'warn',
      badge: saveDrives >= 0 ? `Drives save $${fmt(+saveDrives.toFixed(2))}` : `Cloud is $${fmt(+(-saveDrives).toFixed(2))} cheaper`,
      chart: {
        type: 'bar',
        title: `Total cost over ${fmt(y!)} years`,
        categories: ['Cloud plan', 'Drives'],
        series: [{ name: 'Dollars', values: [+cloudTotal.toFixed(2), +driveTotal.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Cloud total = $${fmt(m!)} × 12 × ${fmt(y!)} = $${fmt(+cloudTotal.toFixed(2))}`,
        `Drive total = $${fmt(d!)} × ${fmt(n!)} = $${fmt(+driveTotal.toFixed(2))}`,
        `Saving by drives = $${fmt(+cloudTotal.toFixed(2))} − $${fmt(+driveTotal.toFixed(2))} = $${fmt(+saveDrives.toFixed(2))}`,
        `Break-even month = $${fmt(+driveTotal.toFixed(2))} ÷ $${fmt(m!)} = ${fmt(+breakEven.toFixed(1))}`,
      ],
      note: 'Plan size and drive size can differ, so check you are comparing the same capacity. Drives need your own backup and replacement, and the cloud plan may include extras. This is a cost comparison only.',
    };
  },
  content: {
    formula: [
      'Cloud total = monthly price × 12 × years',
      'Drive total = drive price × number of drives',
      'Saving by drives = cloud total − drive total (negative means the cloud is cheaper)',
      'Break-even month = drive total ÷ monthly price',
    ],
    body: [
      'A cloud plan is a small monthly cost that never ends. Drives are a one-off cost that you may need to replace. This calculator lines the two up over the years you choose.',
      'The break-even month is when the total you have paid the cloud passes the cost of the drives. Keeping the files for longer than that favours drives on price alone.',
      'Check that the plan and the drives hold the same amount of data, and remember drives need replacing and a copy elsewhere. Everything runs in your browser and nothing is stored. See the RAID usable capacity and data storage converter for sizing.',
    ],
    sections: [],
    faq: [
      { q: 'What does a $2.99 cloud plan cost over 5 years?', a: '$2.99 × 12 × 5 is $179.40.' },
      { q: 'What do two $75 drives cost?', a: 'Two drives at $75 cost $150.00 once.' },
      { q: 'How much do the drives save?', a: 'Over 5 years the drives save $29.40 against the cloud plan at the default inputs.' },
      { q: 'When do the drives break even?', a: '$150 ÷ $2.99 is 50.2, so the drives pay off around month 51.' },
    ],
    sources: [],
  },
  related: ['raid-usable-capacity', 'data-storage-converter', 'annual-vs-monthly-plan', 'log-storage-retention'],
  examples: [
    // cloud 2.99*12*5 = 179.4; drives 75*2 = 150; save 29.4; 150/2.99 = 50.167224
    { values: { monthly: 2.99, drive: 75, drives: 2, years: 5 }, expect: { cloudTotal: 179.4, driveTotal: 150, saveDrives: 29.4, breakEven: 50.167224 }, tolerance: 1e-4 },
    // cloud 10*12*2 = 240; drives 100*3 = 300; save -60; 300/10 = 30
    { values: { monthly: 10, drive: 100, drives: 3, years: 2 }, expect: { cloudTotal: 240, driveTotal: 300, saveDrives: -60, breakEven: 30 }, tolerance: 1e-6 },
  ],
});
