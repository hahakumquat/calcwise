import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'grocery-delivery-vs-driving',
  title: 'Grocery Delivery vs Driving Calculator',
  category: 'finance',
  description: 'Is grocery delivery worth it? Compare delivery fees and tip with the mileage and time cost of driving to the store yourself, and see which is cheaper.',
  keywords: ['grocery delivery vs driving', 'is grocery pickup worth it', 'is grocery delivery worth it', 'instacart fees vs going to the store', 'grocery delivery cost'],
  updated: '2026-12-02',
  inputs: [
    { id: 'fee', label: 'Delivery fee', type: 'number', prefix: '$', default: 5.99, min: 0, step: 0.01, info: 'Delivery fee per order.' },
    { id: 'service', label: 'Service fee', type: 'number', prefix: '$', default: 3, min: 0, step: 0.01, info: 'Service fee per order.' },
    { id: 'tip', label: 'Tip', type: 'number', prefix: '$', default: 4, min: 0, step: 0.5, info: 'Tip per order.' },
    { id: 'miles', label: 'Round-trip miles', type: 'number', default: 12, min: 0, step: 1, suffix: 'mi', info: 'Distance driven for one shopping trip, there and back.' },
    { id: 'rate', label: 'Cost per mile', type: 'number', prefix: '$', default: 0.25, min: 0, step: 0.01, info: 'Your estimate of fuel and wear per mile.' },
    { id: 'minutes', label: 'Shopping trip time', type: 'number', default: 50, min: 0, step: 5, suffix: 'min', info: 'Total minutes for the trip, including driving and shopping.' },
    { id: 'hourly', label: 'Value of your time', type: 'number', prefix: '$', default: 20, min: 0, step: 1, suffix: '/hr', info: 'What an hour of your time is worth to you. Use 0 to ignore time.' },
  ],
  outputs: [
    { id: 'diff', label: 'Delivery cheaper by', format: 'currency', precision: 2, primary: true, info: 'Driving cost − delivery cost. Negative means driving is cheaper.' },
    { id: 'delivery', label: 'Delivery cost per order', format: 'currency', precision: 2, info: 'Delivery fee + service fee + tip.' },
    { id: 'drive', label: 'Driving cost per trip', format: 'currency', precision: 2, info: 'Miles × cost per mile + minutes ÷ 60 × value of time.' },
    { id: 'mileCost', label: 'Mileage part', format: 'currency', precision: 2, info: 'Miles × cost per mile.' },
    { id: 'timeCost', label: 'Time part', format: 'currency', precision: 2, info: 'Minutes ÷ 60 × value of time.' },
  ],
  compute: (v) => {
    const a = [v.fee, v.service, v.tip, v.miles, v.rate, v.minutes, v.hourly].map(num);
    if (a.some((x) => x === null)) return { diff: null };
    if (a.some((x) => x! < 0)) return { diff: null, error: 'Enter values of 0 or more.' };
    const [fee, service, tip, miles, rate, minutes, hourly] = a as number[];
    const delivery = fee + service + tip;
    const mileCost = miles * rate;
    const timeCost = (minutes / 60) * hourly;
    const drive = mileCost + timeCost;
    const diff = drive - delivery;
    return {
      diff, delivery, drive, mileCost, timeCost,
      tone: diff > 0 ? 'good' : diff < 0 ? 'warn' : undefined,
      badge: diff > 0 ? 'Delivery is cheaper' : diff < 0 ? 'Driving is cheaper' : 'Even',
      chart: {
        type: 'bar',
        title: 'Cost per order',
        categories: ['Delivery', 'Driving'],
        series: [{ name: 'Dollars', values: [+delivery.toFixed(2), +drive.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Delivery = ${money(fee)} + ${money(service)} + ${money(tip)} = ${money(delivery)}`,
        `Driving = ${miles} mi × ${money(rate)} + ${minutes} ÷ 60 × ${money(hourly)} = ${money(mileCost)} + ${money(timeCost)} = ${money(drive)}`,
        `Difference = ${money(drive)} − ${money(delivery)} = ${money(diff)}`,
      ],
      note: 'This does not model item price markups, which some delivery services add. If your delivery prices are higher, subtract that from the difference.',
    };
  },
  content: {
    formula: [
      'Delivery cost = delivery fee + service fee + tip',
      'Driving cost = round-trip miles × cost per mile + minutes ÷ 60 × value of your time',
      'Difference = driving cost − delivery cost',
    ],
    body: [
      'Delivery looks expensive because the fees are visible, while the cost of driving is not. Put both on the same scale by pricing your mileage and your time.',
      'With a 5.99 dollar delivery fee, 3 dollar service fee and 4 dollar tip, delivery is 12.99 dollars. A 12 mile round trip at 0.25 dollars a mile is 3.00 dollars, and 50 minutes at 20 dollars an hour is 16.67 dollars, so driving is 19.67 dollars. Delivery is cheaper by 6.68 dollars.',
      'The value of your time is personal. Set it to 0 and driving costs only 3.00 dollars, so driving wins. Item markups and membership fees are not modelled, so add them yourself if your service charges them.',
    ],
    sections: [],
    faq: [
      { q: 'Is grocery delivery cheaper than driving with the default numbers?', a: 'Yes. Delivery is $12.99 and driving is $19.67, so delivery is cheaper by $6.68.' },
      { q: 'How is the driving cost worked out?', a: '12 miles at $0.25 is $3.00, plus 50 minutes at $20 an hour, which is $16.67. The total is $19.67.' },
      { q: 'What if my time has no value?', a: 'Set the hourly value to 0. Driving then costs only the mileage, $3.00 with the defaults, which is less than delivery.' },
      { q: 'Does this include higher item prices on delivery?', a: 'No. Markups are not modelled, so subtract them from the difference yourself.' },
    ],
    sources: [],
  },
  related: ['delivery-app-true-cost', 'grocery-cost-per-meal', 'meal-kit-vs-groceries', 'business-mileage-deduction'],
  examples: [
    // delivery 5.99+3+4 = 12.99; mileage 12*0.25 = 3; time 50/60*20 = 16.666667; drive 19.666667; diff 6.676667
    { values: { fee: 5.99, service: 3, tip: 4, miles: 12, rate: 0.25, minutes: 50, hourly: 20 }, expect: { delivery: 12.99, mileCost: 3, timeCost: 16.666667, drive: 19.666667, diff: 6.676667 }, tolerance: 1e-4 },
    // delivery 10; drive 10*0.5 = 5 + 0 = 5; diff -5
    { values: { fee: 5, service: 3, tip: 2, miles: 10, rate: 0.5, minutes: 60, hourly: 0 }, expect: { delivery: 10, drive: 5, diff: -5 }, tolerance: 1e-6 },
  ],
});
