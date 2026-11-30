import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const FT_PER_MILE = 5280;

export default defineCalculator({
  slug: 'snow-blower-time-fuel',
  title: 'Snow Blower Time and Fuel Calculator',
  category: 'everyday',
  description: 'How long will clearing your driveway with a snow blower take, and how much gas will it burn? Enter driveway size, blower width and speed for time and fuel cost.',
  keywords: ['how long to snow blow a driveway', 'snow blower fuel use', 'snow blower gas per hour', 'driveway snow blowing time', 'snow blower passes needed'],
  updated: '2026-11-30',
  inputs: [
    { id: 'length', label: 'Driveway length', type: 'number', suffix: 'ft', default: 80, min: 1, step: 1, info: 'The direction you push the blower.' },
    { id: 'width', label: 'Driveway width', type: 'number', suffix: 'ft', default: 16, min: 1, step: 1, info: 'Include any walkway you will clear in the same pass pattern.' },
    { id: 'swath', label: 'Blower clearing width', type: 'number', suffix: 'in', default: 24, min: 6, step: 1, info: 'Printed on the blower, often 21 to 30 inches for a single or two-stage machine.' },
    { id: 'speed', label: 'Walking speed', type: 'number', suffix: 'mph', default: 1.5, min: 0.1, step: 0.1, info: 'Deep or wet snow means a slower pace. About 1 to 2 mph is typical.' },
    { id: 'turnSec', label: 'Time to turn at each end', type: 'number', suffix: 'sec', default: 15, min: 0, step: 5, info: 'Turning and repositioning for each pass.' },
    { id: 'gph', label: 'Fuel use', type: 'number', suffix: 'gal/hr', default: 0.4, min: 0, step: 0.05, info: 'Check the manual. Small gas blowers often burn roughly 0.3 to 0.6 gallons per hour under load.' },
    { id: 'gasPrice', label: 'Gas price', type: 'number', prefix: '$', suffix: '/gal', default: 3.5, min: 0, step: 0.05, info: 'Price per gallon.' },
    { id: 'storms', label: 'Storms to clear this winter', type: 'number', default: 8, min: 0, step: 1, info: 'Used for the season totals.' },
  ],
  outputs: [
    { id: 'minutes', label: 'Time per storm', format: 'number', precision: 1, suffix: 'min', primary: true, info: 'Walking time plus turning time.' },
    { id: 'passes', label: 'Passes needed', format: 'integer', info: 'Width ÷ clearing width, rounded up.' },
    { id: 'distance', label: 'Distance walked', format: 'integer', suffix: 'ft', info: 'Passes × driveway length.' },
    { id: 'fuelStorm', label: 'Fuel per storm', format: 'number', precision: 3, suffix: 'gal', info: 'Hours × gallons per hour.' },
    { id: 'costStorm', label: 'Fuel cost per storm', format: 'currency', info: 'Fuel × gas price.' },
    { id: 'costSeason', label: 'Fuel cost for the season', format: 'currency', info: 'Cost per storm × number of storms.' },
  ],
  compute: (v) => {
    const L = num(v.length), W = num(v.width), sw = num(v.swath), sp = num(v.speed), t = num(v.turnSec), g = num(v.gph), gp = num(v.gasPrice), n = num(v.storms);
    if ([L, W, sw, sp, t, g, gp, n].some((x) => x === null)) return { minutes: null };
    if (L! <= 0 || W! <= 0 || sw! <= 0 || sp! <= 0 || t! < 0 || g! < 0 || gp! < 0 || n! < 0) return { minutes: null, error: 'Enter sizes and a walking speed above 0.' };
    const passes = Math.ceil((W! * 12) / sw! - 1e-9);
    const distance = passes * L!;
    const walkMin = distance / ((sp! * FT_PER_MILE) / 60);
    const turnMin = (passes * t!) / 60;
    const minutes = walkMin + turnMin;
    const fuelStorm = (minutes / 60) * g!;
    const costStorm = fuelStorm * gp!;
    const costSeason = costStorm * n!;
    return {
      minutes,
      passes,
      distance,
      fuelStorm,
      costStorm,
      costSeason,
      tone: 'ok',
      badge: `About ${Math.round(minutes)} min per storm`,
      chart: {
        type: 'bar',
        title: 'Where the time goes (minutes)',
        categories: ['Walking', 'Turning'],
        series: [{ name: 'Minutes', values: [+walkMin.toFixed(2), +turnMin.toFixed(2)] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Passes = ${fmt(W!)} ft × 12 ÷ ${fmt(sw!)} in = ${fmt(+((W! * 12) / sw!).toFixed(2))}, rounded up to ${passes}`,
        `Distance = ${passes} × ${fmt(L!)} ft = ${fmt(distance)} ft`,
        `Walking = ${fmt(distance)} ft ÷ (${fmt(sp!)} mph × 5,280 ÷ 60) = ${fmt(+walkMin.toFixed(2))} min`,
        `Turning = ${passes} × ${fmt(t!)} s ÷ 60 = ${fmt(+turnMin.toFixed(2))} min`,
        `Fuel = ${fmt(+minutes.toFixed(2))} min ÷ 60 × ${fmt(g!)} gal/hr = ${fmt(+fuelStorm.toFixed(3))} gal, costing $${fmt(+costStorm.toFixed(2))}`,
      ],
      note: 'Passes assume no overlap, so real clearing usually takes a bit longer. Deep drifts, plow banks and wet snow slow you down. Never clear a jam with your hand, and keep the blower off while you check it.',
    };
  },
  content: {
    formula: [
      'Passes = driveway width × 12 ÷ clearing width in inches, rounded up',
      'Distance = passes × driveway length',
      'Walking minutes = distance ÷ (speed in mph × 5,280 ÷ 60)',
      'Total minutes = walking minutes + passes × turn seconds ÷ 60',
      'Fuel = total minutes ÷ 60 × gallons per hour',
    ],
    body: [
      'A snow blower clears a strip as wide as its housing, so the job is a matter of how many strips fit across the driveway and how far you walk along each one. Add the time to turn at the end of each pass and you have a realistic estimate for a typical storm.',
      'Fuel use is small per storm but it is worth knowing for the season, and the time estimate helps you decide whether to go out before work. Heavy, wet snow slows the pace, so lower the walking speed for those days.',
      'Everything runs in your browser and nothing is stored. To see whether a blower beats other options, try the snow removal payback calculator, and for the workout see the snow shoveling calories calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How long to snow blow an 80 by 16 ft driveway?', a: 'With a 24 inch blower you need 8 passes, which is 640 ft of walking. At 1.5 mph that is about 4.85 minutes, plus 2 minutes of turning at 15 seconds a pass, for about 6.85 minutes.' },
      { q: 'How much gas does that use?', a: 'At 0.4 gallons per hour, 6.85 minutes burns about 0.046 gallons. At $3.50 a gallon that is about $0.16 per storm.' },
      { q: 'How many passes will I need?', a: 'Divide the driveway width in inches by the blower width and round up. 16 ft is 192 inches, and 192 ÷ 24 gives 8 passes.' },
      { q: 'Why might it take longer in real life?', a: 'This assumes no overlap between passes and steady walking. Deep, wet or drifted snow slows you down, so lower the speed to match.' },
    ],
    sources: [],
  },
  related: ['snow-removal-payback', 'snow-shoveling-calories', 'ice-melt-coverage', 'snow-water-equivalent', 'gas-cost'],
  examples: [
    // passes ceil(192/24) = 8; distance 640 ft; walk 640/132 = 4.848485 min; turn 8*15/60 = 2; total 6.848485
    // fuel 6.848485/60*0.4 = 0.045657 gal; cost*3.5 = 0.159798; season *8 = 1.278384
    { values: { length: 80, width: 16, swath: 24, speed: 1.5, turnSec: 15, gph: 0.4, gasPrice: 3.5, storms: 8 }, expect: { minutes: 6.848485, passes: 8, distance: 640, fuelStorm: 0.045657, costStorm: 0.159798, costSeason: 1.278384 }, tolerance: 1e-4 },
    // width 10 ft = 120 in; 120/30 = 4 passes; distance 4*50 = 200; 200/(2*88) = 1.136364 min; no turn; fuel 1.136364/60*0.5 = 0.009470; cost*4 = 0.037879; season *10 = 0.378788
    { values: { length: 50, width: 10, swath: 30, speed: 2, turnSec: 0, gph: 0.5, gasPrice: 4, storms: 10 }, expect: { minutes: 1.136364, passes: 4, distance: 200, fuelStorm: 0.00947, costStorm: 0.037879, costSeason: 0.378788 }, tolerance: 1e-4 },
  ],
});
