import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';
import { FIRE_UPDATED, fireNumber, IN, SOURCES } from '../../lib/helpers/fire';

export default defineCalculator({
  slug: 'inflation-adjusted-fire-number',
  title: 'Inflation-Adjusted FIRE Number Calculator',
  seoTitle: 'Inflation-Adjusted FIRE Number Calculator',
  metaDescription: 'Find your FIRE number in future dollars: grow today\'s spending by inflation until you retire, then divide by your withdrawal rate. Compare with today\'s dollars.',
  updated: FIRE_UPDATED,
  category: 'fire',
  description: 'See how much you will need invested on retirement day once inflation has pushed up your spending, in future dollars and in today\'s dollars.',
  keywords: ['inflation adjusted FIRE number', 'FIRE number in future dollars', 'FIRE number with inflation', 'future dollars retirement number', '4% rule inflation'],
  inputs: [
    IN.spending(48000, 'Annual spending today'),
    { id: 'years', label: 'Years until retirement', type: 'number', suffix: 'years', default: 20, min: 0, max: 80, step: 1, info: 'How many years from now you plan to stop working.' },
    IN.inflation(3),
    IN.swr(4),
  ],
  outputs: [
    { id: 'futureNumber', label: 'FIRE number in future dollars', primary: true, format: 'currency', precision: 0, info: 'The portfolio you need on retirement day, in the money of that year: future spending ÷ withdrawal rate.' },
    { id: 'futureSpending', label: 'Yearly spending at retirement', format: 'currency', precision: 0, info: 'Today\'s spending grown by inflation: spending × (1 + inflation) ^ years.' },
    { id: 'todayNumber', label: 'FIRE number in today\'s dollars', format: 'currency', precision: 0, info: 'Today\'s spending ÷ withdrawal rate. The same purchasing power as the future figure.' },
    { id: 'multiplier', label: 'Price level at retirement', precision: 2, suffix: '× today', info: '(1 + inflation) ^ years: how many times higher prices are by then.' },
    { id: 'extra', label: 'Extra needed because of inflation', format: 'currency', precision: 0, info: 'Future-dollar FIRE number minus the today\'s-dollar number.' },
  ],
  compute: (v) => {
    const spending = num(v.spending);
    const years = num(v.years);
    const infl = num(v.inflation);
    const swr = num(v.swr);
    if (spending === null || years === null || infl === null || swr === null || swr <= 0 || spending < 0 || years < 0) return { futureNumber: null };
    const mult = (1 + infl / 100) ** years;
    const futureSpending = spending * mult;
    const future = fireNumber(futureSpending, swr);
    const today = fireNumber(spending, swr);
    return {
      futureNumber: future,
      futureSpending,
      todayNumber: today,
      multiplier: mult,
      extra: future - today,
      tone: 'ok',
      badge: `${mult.toFixed(2)}× today's prices`,
      chart: {
        type: 'bar',
        title: 'Same lifestyle, two price tags',
        categories: ['Today\'s dollars', 'Future dollars'],
        series: [{ name: 'FIRE number', values: [today, future] }],
        format: CURRENCY,
        highlight: 1,
      },
      steps: [
        `Price level = (1 + ${infl}%) ^ ${years} = ${mult.toFixed(4)}`,
        `Future spending = ${money(spending, 0)} × ${mult.toFixed(4)} = ${money(futureSpending, 0)} a year`,
        `FIRE number = ${money(futureSpending, 0)} ÷ ${swr}% = ${money(future, 0)} (today's dollars: ${money(today, 0)})`,
      ],
      note: 'The two numbers describe the same lifestyle. If you invest and plan in real (after-inflation) terms, use the today\'s-dollar figure.',
    };
  },
  content: {
    formula: ['Future spending = spending today × (1 + inflation) ^ years', 'FIRE number (future dollars) = future spending ÷ withdrawal rate', 'FIRE number (today\'s dollars) = spending today ÷ withdrawal rate'],
    body: [
      'A FIRE number is usually quoted in today\'s dollars, but your portfolio will be measured in the dollars of the year you retire. Prices rise in between, so the same lifestyle costs more and the number on your brokerage statement has to be bigger.',
      'With $48,000 of spending, 3% inflation and 20 years to go, prices end up 1.806 times higher. Spending becomes about $86,693 a year, and at a 4% withdrawal rate the FIRE number is about $2,167,333 in future dollars. In today\'s dollars it is still $1,200,000.',
      'Neither figure is wrong. The future-dollar number is the one to compare with a nominal account balance; the today\'s-dollar number is the one to compare with a projection that already removes inflation. Do not mix the two.',
    ],
    sections: [
      {
        heading: 'Inflation after you retire',
        paragraphs: ['The withdrawal rate is applied to your portfolio in the first year of retirement. After that the 4% rule raises each year\'s withdrawal with inflation, so the future-dollar number already covers that.'],
      },
    ],
    faq: [
      { q: 'What is $48,000 of spending worth in 20 years at 3% inflation?', a: 'About $86,693 a year, because prices are 1.806 times higher. At a 4% withdrawal rate that means a FIRE number of about $2,167,333 in future dollars.' },
      { q: 'Is the today\'s-dollar FIRE number wrong?', a: 'No. $1,200,000 in today\'s dollars buys the same life as $2,167,333 will in 20 years. It is simply measured in different money.' },
      { q: 'Which inflation rate should I use?', a: 'Long-run US inflation has averaged roughly 3%. Use a lower figure if you expect calmer prices, or a higher one to be cautious.' },
      { q: 'Does this include investment returns?', a: 'No. It only sizes the target. Use the FIRE calculator to see when your savings and returns reach it.' },
    ],
    sources: [SOURCES.bengen, SOURCES.trinity, { label: 'US Bureau of Labor Statistics — CPI inflation calculator', url: 'https://www.bls.gov/data/inflation_calculator.htm' }],
  },
  related: ['fire-number', 'fire-calculator', 'coast-fire', 'lean-fire'],
  examples: [
    // 1.03^20 = 1.8061112; 48,000 x 1.8061112 = 86,693.34; / 0.04 = 2,167,333.5; today 48,000 / 0.04 = 1,200,000
    { values: { spending: 48000, years: 20, inflation: 3, swr: 4 }, expect: { futureNumber: 2167333.5, futureSpending: 86693.34, todayNumber: 1200000, multiplier: 1.8061 }, tolerance: 0.5 },
    // 0 years: no growth, so both numbers equal 1,200,000
    { values: { spending: 48000, years: 0, inflation: 3, swr: 4 }, expect: { futureNumber: 1200000, extra: 0 } },
  ],
});
