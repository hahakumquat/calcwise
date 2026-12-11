const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const sc = (set) => ({ path: '/finance/savings-challenge/', set: { start: 1, step: 1, weeks: 52, direction: 'increase', ...set } });
const rev = { start: 52, step: 1, direction: 'decrease' };
const esc = { path: '/finance/savings-rate-escalator/', set: { income: 60000, start: 5, step: 1, cap: 15, years: 10, growth: 0, ret: 0 } };
const ef = { path: '/finance/emergency-fund/', set: { expenses: 3000, months: '6', current: 6000, monthly: 500, apy: 4 } };

await frames(dir, [
  { caption: 'new year resolution: save *$1* this week. that\'s it. that\'s the plan' },
  { ...sc(), focus: 'form', caption: 'the *52 week challenge*', sub: '$1 in week 1, plus $1 more every week' },
  { ...sc(), focus: 'stage', caption: 'that ends at *$1,378*', sub: 'and my last week is $52. i can do $52. probably' },
  { ...sc({ start: 5, step: 5 }), focus: 'stage', caption: 'start at $5, add $5: *$6,890*', sub: 'week 52 is $260. i am no longer a fan' },
  { ...sc(rev), focus: 'dl.rows', caption: 'flip it: first 13 weeks are *$598*', sub: 'same total as the classic. the hard part is just earlier' },
  { caption: 'plug in *your* numbers', sub: 'cappycalc.com/finance/savings-challenge' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'new year money resolutions, but *make it math* T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...sc(), focus: 'stage', caption: 'the classic 52 week challenge ends at *$1,378*', sub: 'last week is $52, average $26.50 a week' });
await slide(out('carousel-3.png'), { ...sc(rev), focus: 'dl.rows', caption: 'count down instead: first 13 weeks are *$598*', sub: 'same total, hard weeks first, while the resolution energy is alive' });
await slide(out('carousel-4.png'), { ...esc, focus: 'stage', caption: '5% then +1 point a year is *$57,000* in 10 years', sub: 'a flat 5% is $30,000. no interest counted, flat pay' });
await slide(out('carousel-5.png'), { ...ef, focus: 'stage', caption: '6 months of $3,000 bills is *$18,000*', sub: 'i have $6,000 so 2 months. 23 more months at $500 and a 4% APY' });
await slide(out('x-1.png'), { ...esc, focus: 'stage', caption: 'a 5% start, +1 point a year: *$57,000*', sub: 'a flat 5% is $30,000. same $60k salary, 10 years', size: [1600, 900] });
await done();
