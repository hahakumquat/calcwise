const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const ss = (set) => ({ path: '/finance/social-security-claiming-adjustment/', set: { pia: 2500, fra: 804, claimYears: 62, claimMonths: 0, ...set } });
const mp = (set) => ({ path: '/finance/medicare-part-b-annual-cost/', set: { premium: 209.4, surcharge: 0, deductible: 292, spending: 3000, coinsurance: 20, ...set } });
const tr = (set) => ({ path: '/finance/trump-account-growth/', set: { seed: 1000, contrib: 2000, rate: 7, years: 18, infl: 0, ...set } });

await frames(dir, [
  { caption: "me at 62: *'free money??'* the calculator: *-30%*" },
  { ...ss(), focus: 'form', caption: 'example: a *$2,500* check at full age', sub: 'say i start at 62' },
  { ...ss(), focus: 'stage', caption: "that's *$1,750* a month", sub: "-30%. and it stays that way. i'm cooked T_T" },
  { ...ss({ claimYears: 70 }), focus: 'stage', caption: 'wait until 70: *$3,100* a month', sub: '+24%. same person, same job, different birthday party' },
  { ...mp(), focus: 'stage', caption: 'and medicare part b is *$3,346.40* a year', sub: '$209.40 a month before i even see a doctor' },
  { caption: 'plug in *your* numbers', sub: 'cappycalc.com/finance/social-security-claiming-adjustment' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'three money numbers nobody explained to me *properly* T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...mp(), focus: 'stage', caption: 'medicare part b: *$3,346.40* a year', sub: '$2,512.80 premiums, $292 deductible, $541.60 coinsurance (2027 CMS numbers)' });
await slide(out('carousel-3.png'), { ...mp({ spending: 0 }), focus: 'stage', caption: 'zero doctor visits and it is still *$2,512.80*', sub: "that's just the $209.40 a month premium. yours may differ" });
await slide(out('carousel-4.png'), { ...ss(), focus: 'stage', caption: 'claim at 62: *$1,750* a month. at 70: *$3,100*', sub: '-30% vs +24% against full age (67). the math, not the answer' });
await slide(out('carousel-5.png'), { ...tr(), focus: 'stage', caption: '$1,000 start + $2,000 a year, 18 years, 7%: *$71,378*', sub: 'you put in $37,000. the rest, $34,378, is growth. 7% is an assumption, not a promise' });
await slide(out('carousel-6.png'), { ...tr({ contrib: 0 }), focus: 'stage', caption: '$1,000 left alone for 18 years at 7% is *$3,380*', sub: 'the yearly top-ups did most of the work. check trumpaccounts.gov for the real rules' });
await slide(out('x-1.png'), { ...tr(), focus: 'stage', caption: '$1,000 + $2,000 a year, 18 yrs, 7%: *$71,378*', sub: '$37,000 is what you put in. an assumed 7% is a guess, not a promise', size: [1600, 900] });
await done();
