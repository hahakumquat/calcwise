import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

type Level = 'raid0' | 'raid1' | 'raid5' | 'raid6' | 'raid10';

interface Result { usable: number; failures: string }

const NAMES: Record<Level, string> = { raid0: 'RAID 0', raid1: 'RAID 1', raid5: 'RAID 5', raid6: 'RAID 6', raid10: 'RAID 10' };
const ORDER: Level[] = ['raid0', 'raid1', 'raid5', 'raid6', 'raid10'];
const TIB_PER_TB = 1e12 / 2 ** 40;

/** Returns null when the level cannot be built with n drives. */
function level(l: Level, n: number, s: number): Result | null {
  switch (l) {
    case 'raid0': return n >= 2 ? { usable: n * s, failures: 'none: one failed drive loses everything' } : null;
    case 'raid1': return n >= 2 ? { usable: s, failures: `${n - 1} (every drive is a copy)` } : null;
    case 'raid5': return n >= 3 ? { usable: (n - 1) * s, failures: '1' } : null;
    case 'raid6': return n >= 4 ? { usable: (n - 2) * s, failures: '2' } : null;
    case 'raid10': return n >= 4 && n % 2 === 0 ? { usable: (n / 2) * s, failures: 'at least 1, up to 1 per mirrored pair' } : null;
  }
}

function need(l: Level): string {
  return l === 'raid10' ? 'an even number of drives, 4 or more' : l === 'raid6' ? '4 or more drives' : l === 'raid5' ? '3 or more drives' : '2 or more drives';
}

export default defineCalculator({
  slug: 'raid-usable-capacity',
  title: 'RAID Usable Capacity Calculator',
  seoTitle: 'RAID Usable Capacity Calculator',
  category: 'developer',
  description: 'Find usable storage and how many drive failures survive for RAID 0, 1, 5, 6 and 10 from your drive count and drive size.',
  metaDescription: 'Enter your number of drives and size per drive to see usable capacity in TB and TiB, and fault tolerance, for RAID 0, 1, 5, 6 and 10. RAID is not a backup.',
  keywords: ['raid calculator', 'raid usable capacity', 'raid 5 capacity', 'raid 6 capacity', 'raid 10 capacity', 'nas storage calculator', 'how much space with raid'],
  inputs: [
    { id: 'drives', label: 'Number of drives', type: 'number', default: 4, min: 2, step: 1, info: 'How many identical drives are in the array. Real arrays use the smallest drive size for every drive, so use the same size throughout.' },
    { id: 'size', label: 'Size per drive', type: 'number', suffix: 'TB', default: 4, min: 0, step: 0.5, info: 'The advertised drive size in decimal terabytes (1 TB = 1,000,000,000,000 bytes), as printed on the label.' },
    {
      id: 'level', label: 'Highlight RAID level', type: 'select', default: 'raid5',
      options: ORDER.map((v) => ({ value: v, label: NAMES[v] })),
      info: 'The level shown as the headline result. All five levels are listed below it for comparison.',
    },
  ],
  outputs: [
    { id: 'usable', label: 'Usable capacity', suffix: 'TB', precision: 3, primary: true, info: 'Storage you can fill for the highlighted level, in decimal TB, before file system overhead.' },
    { id: 'tib', label: 'Usable capacity in TiB', suffix: 'TiB', precision: 3, info: 'The same space in binary units (1 TiB = 2^40 bytes). Operating systems often show this figure and label it TB.' },
    { id: 'failures', label: 'Drive failures survived', format: 'text', info: 'How many drives can fail at once, with the data still intact, for the highlighted level.' },
    { id: 'efficiency', label: 'Share of raw space usable', format: 'percent', precision: 1, info: 'Usable capacity divided by the total of all drives.' },
    { id: 'raid0', label: 'RAID 0 (striping)', format: 'text', info: 'Usable TB with the drives striped for speed. No redundancy at all.' },
    { id: 'raid1', label: 'RAID 1 (mirror)', format: 'text', info: 'Usable TB when every drive holds a full copy of the data.' },
    { id: 'raid5', label: 'RAID 5 (one parity)', format: 'text', info: 'Usable TB with one drive of parity spread across the array.' },
    { id: 'raid6', label: 'RAID 6 (two parity)', format: 'text', info: 'Usable TB with two drives of parity spread across the array.' },
    { id: 'raid10', label: 'RAID 10 (mirrored stripes)', format: 'text', info: 'Usable TB with drives in mirrored pairs that are then striped. Needs an even number of drives.' },
  ],
  compute: (v) => {
    const n = num(v.drives);
    const s = num(v.size);
    const sel = (typeof v.level === 'string' && v.level in NAMES ? v.level : 'raid5') as Level;
    if (n === null || s === null) return { usable: null };
    if (!Number.isInteger(n) || n < 2) return { usable: null, error: 'Enter a whole number of drives, at least 2.' };
    if (s <= 0) return { usable: null, error: 'Drive size must be above zero.' };
    const out: Record<string, string> = {};
    const bars: number[] = [];
    for (const l of ORDER) {
      const r = level(l, n, s);
      out[l] = r ? `${fmt(r.usable, 6)} TB` : `Not valid with ${n} drives (needs ${need(l)})`;
      bars.push(r ? r.usable : 0);
    }
    const chosen = level(sel, n, s);
    const chart = {
      type: 'bar' as const,
      title: `Usable TB with ${n} × ${fmt(s)} TB drives`,
      categories: ORDER.map((l) => NAMES[l]),
      series: [{ name: 'Usable TB', values: bars }],
      format: { suffix: ' TB' },
      highlight: ORDER.indexOf(sel),
    };
    if (!chosen) {
      return {
        usable: null,
        ...out,
        chart,
        error: `${NAMES[sel]} needs ${need(sel)}. The other levels are listed below.`,
      };
    }
    const raw = n * s;
    return {
      usable: chosen.usable,
      tib: chosen.usable * TIB_PER_TB,
      failures: chosen.failures,
      efficiency: chosen.usable / raw,
      ...out,
      tone: sel === 'raid0' ? 'warn' : 'ok',
      badge: `${NAMES[sel]}: ${fmt(chosen.usable, 6)} TB`,
      note: 'RAID is not a backup. It keeps the array running through a drive failure but does not protect against deletion, ransomware, fire or theft.',
      chart,
      steps: [
        `Raw space = ${n} × ${fmt(s)} TB = ${fmt(raw)} TB`,
        `${NAMES[sel]} usable = ${fmt(chosen.usable, 6)} TB (${fmt((chosen.usable / raw) * 100, 4)}% of raw)`,
        `TiB = ${fmt(chosen.usable, 6)} × 10^12 ÷ 2^40 = ${fmt(chosen.usable * TIB_PER_TB, 6)} TiB`,
      ],
    };
  },
  content: {
    formula: [
      'RAID 0 = n × s   |   RAID 1 = s   |   RAID 5 = (n − 1) × s',
      'RAID 6 = (n − 2) × s   |   RAID 10 = (n ÷ 2) × s',
      'TiB = TB × 10^12 ÷ 2^40',
    ],
    body: [
      'RAID combines several drives into one volume. With n drives of size s each, the usable space depends on how much is spent on redundancy. RAID 0 spends none, RAID 1 keeps a full copy on every drive, RAID 5 spends one drive on parity, RAID 6 spends two, and RAID 10 mirrors drives in pairs.',
      'The results use advertised decimal terabytes. A computer that reports space in binary units shows a smaller number, so 16 TB appears as about 14.55 TiB. File system overhead takes a little more.',
      'RAID is not a backup. It lets an array keep running when a drive fails, but deleted files, ransomware, a failed controller, fire or theft can still destroy everything. Keep a separate copy elsewhere.',
    ],
    faq: [
      { q: 'How much usable space do 4 drives of 4 TB give?', a: 'RAID 0 gives 16 TB (14.55 TiB), RAID 1 gives 4 TB, RAID 5 gives 12 TB, RAID 6 gives 8 TB and RAID 10 gives 8 TB.' },
      { q: 'How many drives can fail in each level?', a: 'RAID 0 none, RAID 1 all but one, RAID 5 one, RAID 6 two. RAID 10 survives at least one, and more only if the failed drives are in different mirrored pairs.' },
      { q: 'Why does my computer show less space than the total?', a: 'Drive makers count in decimal terabytes (10^12 bytes), while many systems report binary tebibytes (2^40 bytes). One TB is about 0.909 TiB.' },
      { q: 'Is RAID a backup?', a: 'No. RAID protects against a drive failing, not against deletion, corruption, malware or disaster. Keep a separate backup.' },
      { q: 'Why is a level marked not valid?', a: 'Each level needs a minimum number of drives: 2 for RAID 0 and 1, 3 for RAID 5, 4 for RAID 6, and an even number of at least 4 for RAID 10.' },
    ],
    sources: [{ label: 'Standard RAID capacity arithmetic (n drives of size s); actual arrays also lose a little space to metadata and the file system' }],
  },
  related: ['data-storage-converter', 'download-time'],
  examples: [
    // 4 x 4 TB RAID 5: (4 - 1) x 4 = 12 TB; 12e12 / 2^40 = 10.9139 TiB; 12 / 16 = 0.75
    { values: { drives: 4, size: 4, level: 'raid5' }, expect: { usable: 12, tib: 10.9139364, efficiency: 0.75, failures: '1', raid0: '16 TB', raid1: '4 TB', raid5: '12 TB', raid6: '8 TB', raid10: '8 TB' }, tolerance: 1e-6 },
    // 3 x 8 TB RAID 5 = 16 TB; RAID 6 and 10 need more drives
    { values: { drives: 3, size: 8, level: 'raid5' }, expect: { usable: 16, raid6: 'Not valid with 3 drives (needs 4 or more drives)', raid10: 'Not valid with 3 drives (needs an even number of drives, 4 or more)' } },
    // 6 x 10 TB RAID 10 = 3 x 10 = 30 TB; RAID 6 = 4 x 10 = 40 TB
    { values: { drives: 6, size: 10, level: 'raid10' }, expect: { usable: 30, raid6: '40 TB', raid1: '10 TB' } },
  ],
});
