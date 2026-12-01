import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
/** A full cord is 4 x 4 x 8 ft = 128 cubic feet of stacked wood. */
const CORD = 128;

export default defineCalculator({
  slug: 'firewood-burn-nights',
  title: 'Firewood Burn Nights Calculator',
  category: 'everyday',
  description: 'See how many evenings your firewood will last from cords on hand and cubic feet burned a night, and how many cords your whole winter needs.',
  keywords: ['how long will a cord of wood last', 'firewood burn nights', 'how much firewood for winter', 'wood stove firewood per night', 'cords of wood per season', 'firewood usage calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'cords', label: 'Cords on hand', type: 'number', default: 1, min: 0, step: 0.25, suffix: 'cords', info: 'A full cord is a stack 4 ft high, 4 ft deep and 8 ft long, or 128 cubic feet.' },
    { id: 'perNight', label: 'Wood burned per night', type: 'number', default: 4, min: 0.1, step: 0.5, suffix: 'cu ft', info: 'Stacked wood burned in an evening, in cubic feet. A loaded 18 inch wheelbarrow of split logs is roughly 4 to 6 cubic feet.' },
    { id: 'perWeek', label: 'Nights burned per week', type: 'number', default: 4, min: 1, max: 7, step: 1, info: 'How many evenings a week you run the stove or fireplace.' },
    { id: 'weeks', label: 'Winter weeks', type: 'number', default: 16, min: 1, step: 1, info: 'How many weeks you burn wood this winter.' },
  ],
  outputs: [
    { id: 'nights', label: 'Nights your wood lasts', format: 'number', precision: 1, primary: true, info: 'Cords × 128 cubic feet ÷ cubic feet burned per night.' },
    { id: 'lastWeeks', label: 'Weeks your wood lasts', format: 'number', precision: 1, suffix: 'weeks', info: 'Nights of wood ÷ nights burned per week.' },
    { id: 'seasonCords', label: 'Cords needed for the season', format: 'number', precision: 2, suffix: 'cords', info: 'Cubic feet per night × nights per week × winter weeks ÷ 128.' },
    { id: 'shortCords', label: 'Cords still to buy', format: 'number', precision: 2, suffix: 'cords', info: 'Season need minus cords on hand, never below zero.' },
  ],
  compute: (v) => {
    const cords = num(v.cords), per = num(v.perNight), pw = num(v.perWeek), weeks = num(v.weeks);
    if (cords === null || per === null || pw === null || weeks === null || cords < 0 || per <= 0 || pw <= 0 || weeks <= 0) return { nights: null };
    const nights = (cords * CORD) / per;
    const lastWeeks = nights / pw;
    const seasonCords = (per * pw * weeks) / CORD;
    const shortCords = Math.max(0, seasonCords - cords);
    const covered = lastWeeks >= weeks;
    return {
      nights, lastWeeks, seasonCords, shortCords,
      tone: covered ? 'good' : 'warn',
      badge: covered ? 'Enough for winter' : `${fmt(shortCords, 2)} cords short`,
      note: 'Wood type, stove efficiency and the weather all change how fast you burn. Dense hardwoods last longer than softwoods. To size a purchase, see the firewood cord calculator.',
      chart: {
        type: 'bar',
        title: 'Cords: on hand vs needed',
        categories: ['On hand', 'Season need'],
        series: [{ name: 'Cords', values: [+cords.toFixed(2), +seasonCords.toFixed(2)] }],
        format: { format: 'number', suffix: 'cords' },
        highlight: 1,
      },
      steps: [
        `Nights = ${fmt(cords, 2)} × 128 ÷ ${fmt(per)} = ${fmt(nights)}`,
        `Weeks = ${fmt(nights)} ÷ ${fmt(pw, 0)} = ${fmt(lastWeeks)}`,
        `Season need = ${fmt(per)} × ${fmt(pw, 0)} × ${fmt(weeks, 0)} ÷ 128 = ${fmt(seasonCords, 2)} cords`,
      ],
    };
  },
  content: {
    formula: ['Nights = cords × 128 ÷ cubic feet per night', 'Weeks = nights ÷ nights per week', 'Season cords = cubic feet per night × nights per week × weeks ÷ 128'],
    body: [
      'A full cord is 128 cubic feet of stacked wood. Divide that by how much you burn in an evening and you get the number of nights it lasts. With 4 cubic feet a night, one cord covers 32 nights, which is 8 weeks at 4 nights a week.',
      'To plan for the winter, run it the other way. 4 cubic feet × 4 nights × 16 weeks = 256 cubic feet, which is 2 cords.',
      'Your real burn rate depends on the wood type, the stove and the weather, so track a week or two and adjust the number. If you are buying, see the firewood cord calculator, and for a comparison with pellets see the pellet stove cost calculator.',
    ],
    faq: [
      { q: 'How long will a cord of wood last?', a: 'At 4 cubic feet a night, one cord lasts 32 nights, or 8 weeks at 4 nights a week.' },
      { q: 'How many cords for a winter?', a: 'At 4 cubic feet a night, 4 nights a week for 16 weeks, you need 256 cubic feet, which is 2 cords.' },
      { q: 'What affects burn rate?', a: 'Wood species and dryness, stove efficiency, outdoor temperature and how hot you run it. Edit the cubic feet per night to match.' },
    ],
  },
  related: ['firewood-cord', 'pellet-stove-cost', 'draft-sealing-payback'],
  examples: [
    // 128 / 4 = 32 nights; / 4 = 8 weeks; 4 x 4 x 16 / 128 = 2 cords; short 1
    { values: { cords: 1, perNight: 4, perWeek: 4, weeks: 16 }, expect: { nights: 32, lastWeeks: 8, seasonCords: 2, shortCords: 1 }, tolerance: 1e-9 },
    // 2 x 128 / 8 = 32 nights; 32 / 3 = 10.6667 weeks; 8 x 3 x 20 / 128 = 3.75; short 1.75
    { values: { cords: 2, perNight: 8, perWeek: 3, weeks: 20 }, expect: { nights: 32, lastWeeks: 10.6667, seasonCords: 3.75, shortCords: 1.75 }, tolerance: 0.001 },
  ],
});
