// Family score (% of duels) and the full comparison list.
// Run: node tests/score.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

// A phone that has voted, plus `n` other voters with random ballots. Opens the results.
async function results(url, n, state = { rows: [] }) {
  const { page } = await launch({ state, reducedMotion: 'reduce', viewport: { width: 320, height: 568 } });
  await page.goto(url);
  state.rows = await page.evaluate(n => {
    const ballot = name => ({ client_id: crypto.randomUUID(), name, votes: makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id]) });
    localStorage.setItem('cd.ballot', JSON.stringify({ ...ballot('Testík'), sent: true }));
    history.replaceState(null, '', '#vysledky');
    return Array.from({ length: n }, (_, i) => ballot(i ? `Host ${i}` : '<b>Host</b>'));
  }, n);
  await page.reload();
  await page.waitForSelector('#s-results.active');
  await page.waitForSelector('#twin:not([hidden])');
  return { page, state };
}

test('score: average is 50, same order as the ranking, and shown only in the family view', async url => {
  const { page } = await results(url, 6);
  eq(await page.$$eval('.score', l => l.length), 0, 'no score in Moje pořadí');
  assert(!await page.isVisible('#howto'), 'no explanation in Moje pořadí');
  await page.click('[data-tab=family]');
  const r = await page.evaluate(() => {
    const w = family.map((x, i) => winShare(family, i));
    return { avg: w.reduce((a, b) => a + b) / w.length, sorted: order(family).map(i => w[i]), shown: [...document.querySelectorAll('.score .val')].map(e => parseInt(e.textContent)) };
  });
  assert(Math.abs(r.avg - 50) < 1e-9, `average ${r.avg}`);
  assert(r.sorted.every((x, k) => !k || x <= r.sorted[k - 1] + 1e-9), 'never rises down the list');
  eq(r.shown, r.sorted.map(Math.round), 'shown percentages');
  eq(await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth), 0, 'no sideways scroll');
  await page.click('#howto summary');
  assert(await page.isVisible('#howto details p'), 'explanation unfolds');
  eq(page.errors, [], 'page errors');
});

test('score: two equal cookies win half of their duels', async url => {
  const { page } = await results(url, 1);
  eq(await page.evaluate(() => [winShare([2, 2], 0), winShare([3, 1], 0)]), [50, 75], 'known values');
});

test('comparison: unfolds everyone, matches the twin and opposite cards, folds back', async url => {
  const { page } = await results(url, 5);
  assert(!await page.isVisible('#sims'), 'closed at first');
  await page.click('#simBtn');
  const l = await page.$$eval('#sims li', l => l.map(e => ({ who: e.querySelector('.who').textContent, pc: parseInt(e.querySelector('.pc').textContent.slice(6)) })));
  eq(l.length, 5, 'everyone but me');
  assert(l.every((x, k) => !k || x.pc <= l[k - 1].pc), 'most similar first');
  eq([l[0].who, l[4].who], [await page.textContent('#twin .big'), await page.textContent('#opp .big')], 'ends match the cards');
  assert(l.some(x => x.who === '<b>Host</b>'), 'names are shown as text, never as HTML');
  await page.evaluate(() => refreshFamily());
  assert(await page.isVisible('#sims'), 'stays open when votes refresh');
  await page.click('[data-tab=family]');
  assert(!await page.isVisible('#sims') && !await page.isVisible('#simBtn'), 'Moje pořadí only');
  await page.click('[data-tab=mine]');
  await page.click('#simBtn');
  assert(!await page.isVisible('#sims'), 'folds back');
  eq(page.errors, [], 'page errors');
});

test('comparison: no button with two other voters (the cards show both)', async url => {
  const { page } = await results(url, 2);
  assert(!await page.isVisible('#simBtn'), 'button hidden');
});

test('family ranking not loaded: no score explanation or switch left hanging', async url => {
  const { page, state } = await results(url, 3);
  state.getDown = true;
  await page.reload();
  await page.click('[data-tab=family]');
  await page.waitForSelector('#famRetry', { state: 'visible' });
  assert(!await page.isVisible('#howto') && !await page.isVisible('#cmpWrap'), 'hidden');
});

run();
