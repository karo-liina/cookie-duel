// Step 6 (real votes) behaviour. Run: node tests/votes.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

const count = page => page.textContent('#count');
const names = page => page.$$eval('#cardA .name, #cardB .name', els => els.map(e => e.textContent));
const active = page => page.$eval('.screen.active', el => el.id);
const local = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);

async function begin(page, url, name = 'Testík') {
  await page.goto(url);
  await page.fill('#name', name);
  await page.click('#start');
  await page.waitForSelector('#s-duel.active');
  await page.waitForTimeout(280); // the first pair ignores taps for 250 ms
}
// Tap the top card n times, each time waiting for the next pair (or the results).
async function vote(page, n) {
  for (let i = 0; i < n; i++) {
    const before = await count(page);
    await page.click('#cardA');
    await page.waitForFunction(prev => document.querySelector('#count').textContent !== prev
      || document.querySelector('#s-results').classList.contains('active'), before);
    await page.waitForTimeout(280);
  }
}
const noErrors = page => eq(page.errors, [], 'page errors');

// ---- Task 1: device memory, tap guard, transition ----

test('resumes after reload', async url => {
  const { page } = await launch();
  await begin(page, url); await vote(page, 5);
  const pair = await names(page);
  await page.reload(); await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(await count(page), 'Souboj 6 z 21', 'count after reload');
  eq(await names(page), pair, 'same pair after reload');
  noErrors(page);
});

test('undo then reload', async url => {
  const { page } = await launch();
  await begin(page, url); await vote(page, 3);
  await page.click('#undo'); await page.waitForTimeout(300);
  await page.reload(); await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(await count(page), 'Souboj 3 z 21', 'count after undo + reload');
  eq((await local(page, 'cd.progress')).votes.length, 2, 'stored votes');
  noErrors(page);
});

test('double tap casts one vote', async url => {
  const { page } = await launch();
  await begin(page, url);
  await page.waitForTimeout(300);
  // two quick taps, then one more tap 100 ms after the next pair appears
  await page.evaluate(() => new Promise(done => {
    const a = document.querySelector('#cardA'), c = document.querySelector('#count');
    new MutationObserver((_, obs) => { obs.disconnect(); setTimeout(() => { a.click(); done(); }, 100); })
      .observe(c, { childList: true, characterData: true, subtree: true });
    a.click(); setTimeout(() => a.click(), 50);
  }));
  await page.waitForTimeout(800);
  eq(await count(page), 'Souboj 2 z 21', 'only one vote counted');
  noErrors(page);
});

test('storage blocked', async url => {
  const { page } = await launch({ initScript: () => {
    Storage.prototype.setItem = () => { throw new DOMException('blocked', 'QuotaExceededError'); };
  } });
  await begin(page, url); await vote(page, 21);
  eq(await active(page), 's-results', 'results shown');
  noErrors(page);
});

test('finishing stores the ballot', async url => {
  const { page } = await launch(); // fake server is down
  await begin(page, url); await vote(page, 21);
  const b = await local(page, 'cd.ballot');
  assert(b, 'cd.ballot saved');
  eq(b.votes.length, 21, 'pairs');
  const ids = await page.evaluate(() => COOKIES.map(c => c.id));
  assert(b.votes.every(p => p.length === 2 && ids.includes(p[0]) && ids.includes(p[1])), 'pairs use known cookie ids');
  assert(/^[0-9a-f-]{36}$/.test(b.client_id), 'uuid client_id');
  eq(b.sent, false, 'not sent while offline');
  eq(b.name, 'Testík', 'name');
  eq(await local(page, 'cd.progress'), null, 'progress cleared');
  noErrors(page);
});

run();
