import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'laundromat-vs-own-washer',
  title: 'Laundromat vs Own Washer Calculator',
  category: 'everyday',
  description: 'Should you buy a washer and dryer or keep using the laundromat? See the yearly cost of each, the payback time in months and your five-year net saving.',
  keywords: ['laundromat vs own washer', 'is it worth buying a washer and dryer', 'laundromat cost per year', 'washer dryer payback', 'laundromat vs home laundry'],
  updated: '2026-12-01',
  inputs: [
    { id: 'loads', label: 'Loads a week', type: 'number', default: 5, min: 0, step: 1, info: 'Washer loads you do in a typical week.' },
    { id: 'wash', label: 'Laundromat wash price per load', type: 'number', prefix: '$', default: 3.5, min: 0, step: 0.25, info: 'What one wash costs at your laundromat.' },
    { id: 'dry', label: 'Laundromat dry price per load', type: 'number', prefix: '$', default: 2, min: 0, step: 0.25, info: 'What one dry costs at your laundromat.' },
    { id: 'price', label: 'Washer and dryer price', type: 'number', prefix: '$', default: 900, min: 0, step: 50, info: 'Include delivery and any hookup costs.' },
    { id: 'home', label: 'Home cost per load', type: 'number', prefix: '$', default: 0.75, min: 0, step: 0.05, info: 'Your own estimate for power, water and detergent. The laundry cost calculator can help.' },
  ],
  outputs: [
    { id: 'saveYear', label: 'Saving a year', format: 'currency', primary: true, info: 'Laundromat a year − home a year.' },
    { id: 'perLoad', label: 'Laundromat per load', format: 'currency', info: 'Wash price + dry price.' },
    { id: 'laundromatYear', label: 'Laundromat a year', format: 'currency', info: 'Per load × loads × 52.' },
    { id: 'homeYear', label: 'Own machines a year', format: 'currency', info: 'Home cost per load × loads × 52.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 1, suffix: 'months', info: 'Machine price ÷ monthly saving.' },
    { id: 'net5', label: 'Five-year net', format: 'currency', info: 'Saving a year × 5 − machine price.' },
  ],
  compute: (v) => {
    const l = num(v.loads), w = num(v.wash), d = num(v.dry), p = num(v.price), h = num(v.home);
    if ([l, w, d, p, h].some((x) => x === null)) return { saveYear: null };
    if (l! < 0 || w! < 0 || d! < 0 || p! < 0 || h! < 0) {
      return { saveYear: null, error: 'Enter values of 0 or more.' };
    }
    const perLoad = w! + d!;
    const laundromatYear = perLoad * l! * 52;
    const homeYear = h! * l! * 52;
    const saveYear = laundromatYear - homeYear;
    if (saveYear <= 0) {
      return { saveYear: null, error: 'Owning never pays back here: your home cost per load is as high as the laundromat price, or you do no loads. Check your loads and prices.' };
    }
    const payback = p! / (saveYear / 12);
    const net5 = saveYear * 5 - p!;
    return {
      saveYear,
      perLoad,
      laundromatYear,
      homeYear,
      payback,
      net5,
      tone: net5 >= 0 ? 'good' : 'warn',
      badge: net5 >= 0 ? `Pays back in ${fmt(+payback.toFixed(1))} months` : `Takes ${fmt(+payback.toFixed(1))} months to pay back`,
      chart: {
        type: 'bar',
        title: 'Cost a year',
        categories: ['Laundromat', 'Own machines'],
        series: [{ name: 'Dollars', values: [+laundromatYear.toFixed(2), +homeYear.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Laundromat per load = $${fmt(w!)} + $${fmt(d!)} = $${fmt(+perLoad.toFixed(2))}`,
        `Laundromat a year = $${fmt(+perLoad.toFixed(2))} × ${fmt(l!)} × 52 = $${fmt(+laundromatYear.toFixed(2))}`,
        `Own machines a year = $${fmt(h!)} × ${fmt(l!)} × 52 = $${fmt(+homeYear.toFixed(2))}`,
        `Saving a year = $${fmt(+laundromatYear.toFixed(2))} − $${fmt(+homeYear.toFixed(2))} = $${fmt(+saveYear.toFixed(2))}`,
        `Payback = $${fmt(p!)} ÷ ($${fmt(+saveYear.toFixed(2))} ÷ 12) = ${fmt(+payback.toFixed(1))} months`,
        `Five-year net = $${fmt(+saveYear.toFixed(2))} × 5 − $${fmt(p!)} = $${fmt(+net5.toFixed(2))}`,
      ],
      note: 'Trip time and repairs are not included, and machines wear out eventually. Your home cost per load is an estimate.',
    };
  },
  content: {
    formula: [
      'Laundromat per load = wash price + dry price',
      'Laundromat a year = per load × loads a week × 52',
      'Own machines a year = home cost per load × loads a week × 52',
      'Saving a year = laundromat a year − own machines a year',
      'Payback months = machine price ÷ (saving a year ÷ 12)',
      'Five-year net = saving a year × 5 − machine price',
    ],
    body: [
      'Laundromat prices add up quickly, but a washer and dryer is a large one-off cost. This calculator compares your yearly spend and shows how many months the machines take to pay for themselves.',
      'The home cost per load is your own estimate of power, water and detergent. It does not include the time you spend travelling to a laundromat, or repairs and replacement, so treat the payback as a best case.',
      'Everything runs in your browser and nothing is stored. To work out your home cost per load, see the laundry cost calculator.',
    ],
    sections: [],
    faq: [
      { q: 'What does the laundromat cost per load?', a: '$3.50 to wash plus $2.00 to dry is $5.50 a load.' },
      { q: 'What does that come to over a year?', a: '$5.50 × 5 loads × 52 weeks is $1,430 a year at the laundromat, against $195 a year at home with $0.75 per load.' },
      { q: 'How much would I save a year?', a: '$1,430 − $195 is $1,235 a year.' },
      { q: 'How long would $900 of machines take to pay back?', a: '$900 ÷ ($1,235 ÷ 12) is about 8.7 months.' },
      { q: 'What is the five-year net saving?', a: '$1,235 × 5 − $900 is $5,275.' },
    ],
    sources: [],
  },
  related: ['laundry-cost', 'paper-towel-vs-cloth'],
  examples: [
    // 5.5; 5.5*5*52=1430; .75*5*52=195; 1235; 900/(1235/12)=8.7449; 1235*5-900=5275
    { values: { loads: 5, wash: 3.5, dry: 2, price: 900, home: 0.75 }, expect: { perLoad: 5.5, laundromatYear: 1430, homeYear: 195, saveYear: 1235, payback: 8.744939271255061, net5: 5275 }, tolerance: 1e-6 },
    // 6.5; 6.5*3*52=1014; 1*3*52=156; 858; 1200/(858/12)=16.7832; 858*5-1200=3090
    { values: { loads: 3, wash: 4, dry: 2.5, price: 1200, home: 1 }, expect: { perLoad: 6.5, laundromatYear: 1014, homeYear: 156, saveYear: 858, payback: 16.783216783216783, net5: 3090 }, tolerance: 1e-6 },
  ],
});
