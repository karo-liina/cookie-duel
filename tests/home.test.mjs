// Keksář as the home page: the book, the Souboj popup, tabs, banner. Run: node tests/home.test.mjs [name filter]
import { launch, test, run, assert, eq, tapTop, voteAll } from './harness.mjs';

const active = page => page.$eval('.screen.active', el => el.id);
// checkVisibility, not offsetParent: the popup is position: fixed, which has no offsetParent
const visible = (page, sel) => page.$eval(sel, el => el.checkVisibility()).catch(() => false);
const local = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
const noErrors = page => eq(page.errors, [], 'page errors');
const text = (page, sel) => page.$eval(sel, el => el.textContent.trim());

// ---- Task 1: the book is home, Souboj cukroví opens as a popup over it ----

test('first visit lands on the book with the popup open', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await active(page), 's-keksar', 'book is the screen underneath');
  eq(await visible(page, '#pop'), true, 'popup open');
  eq(await text(page, '#pop h1'), 'Souboj cukroví 2026', 'popup heading');
  eq(await page.title(), 'Keksář · Souboj cukroví 2026', 'tab title');
  eq(await text(page, '#pop p.lead'), 'Které cukroví vzejde ze série duelů jako vítěz?', 'intro');
  eq(await text(page, '#pop p.sub'), 'Žádné „obě jsou dobré“ – musíš si vybrat!', 'quiet line');
  noErrors(page);
});

test('✕ closes the popup and it stays closed after reload', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await page.getAttribute('#popX', 'aria-label'), 'Zavřít', '✕ label');
  await page.click('#popX');
  eq(await visible(page, '#pop'), false, 'closed');
  eq(await active(page), 's-keksar', 'book');
  await page.reload();
  await page.waitForTimeout(300);
  eq(await visible(page, '#pop'), false, 'stays closed on the next visit');
  noErrors(page);
});

test('the quiet link closes it too', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await text(page, '#welcomeKeksar'), 'Zatím jen listovat Keksářem', 'link text');
  await page.click('#welcomeKeksar');
  eq(await visible(page, '#pop'), false, 'closed');
  noErrors(page);
});

test('tapping the dimmed book does nothing', async url => {
  const { page } = await launch();
  await page.goto(url);
  await page.mouse.click(195, 30);
  await page.waitForTimeout(200);
  eq(await visible(page, '#pop'), true, 'still open');
  noErrors(page);
});

test('phone back closes the popup and stays in the app', async url => {
  const { page } = await launch();
  await page.goto(url);
  await page.goBack();
  await page.waitForTimeout(200);
  eq(await visible(page, '#pop'), false, 'closed');
  assert(page.url().startsWith(url), 'still in the app: ' + page.url());
  eq(await active(page), 's-keksar', 'book');
  noErrors(page);
});

test('a #keksar link opens the book without the popup', async url => {
  const { page } = await launch();
  await page.goto(url + '#keksar');
  await page.waitForTimeout(200);
  eq(await visible(page, '#pop'), false, 'no popup');
  eq(await active(page), 's-keksar', 'book');
  eq(new URL(page.url()).hash, '', 'hash cleared');
  noErrors(page);
});

test('closing the popup while Start waits does not start voting', async url => {
  const { page } = await launch({ state: { delay: 1500 } });
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.click('#popX');
  await page.waitForTimeout(2000);
  eq(await active(page), 's-keksar', 'still the book');
  eq(await local(page, 'cd.progress'), null, 'no ballot started');
  noErrors(page);
});

test('storage blocked: popup works, voting works', async url => {
  const { page } = await launch({ initScript: () => {
    Storage.prototype.setItem = () => { throw new DOMException('blocked', 'QuotaExceededError'); };
  } });
  await page.goto(url);
  eq(await visible(page, '#pop'), true, 'popup open');
  await page.click('#popX');
  eq(await visible(page, '#pop'), false, 'closed');
  await page.evaluate(() => openPop());
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  await tapTop(page);
  eq(await page.textContent('#count'), 'Souboj 2 z 21', 'voting works');
  noErrors(page);
});

test('the book has no Zpět and no big Keksář heading', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await page.$$eval('#kxBack, #kxBack2', e => e.length), 0, 'no Zpět');
  eq(await page.$$eval('#s-keksar h1', e => e.length), 0, 'no h1 in the book');
  noErrors(page);
});

// ---- Task 2: Keksář · Výsledky tabs, results only for people who voted ----

// This phone has a finished ballot (sent unless told otherwise); reloads so the app starts with it.
async function withBallot(page, url, { sent = true, name = 'Jana' } = {}) {
  await page.goto(url);
  await page.evaluate(([n, s]) => localStorage.setItem('cd.ballot', JSON.stringify({
    client_id: crypto.randomUUID(), name: n, sent: s,
    votes: makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id]) })), [name, sent]);
  await page.reload(); await page.waitForTimeout(300);
}
const tab = (page, which) => page.click(`#pnav [data-page=${which}]`);
const current = page => page.$eval('#pnav [aria-current=page]', a => a.dataset.page).catch(() => null);

test('tabs on the book and the results, current one marked', async url => {
  const { page } = await launch();
  await withBallot(page, url);
  eq(await visible(page, '#pnav'), true, 'tabs on the book');
  eq(await page.$$eval('#pnav a', a => a.map(x => x.textContent.trim())), ['Keksář', 'Výsledky'], 'tab names');
  eq(await current(page), 'keksar', 'Keksář marked');
  await tab(page, 'results');
  eq(await active(page), 's-results', 'results');
  eq(new URL(page.url()).hash, '#vysledky', 'hash');
  eq(await current(page), 'results', 'Výsledky marked');
  await tab(page, 'keksar');
  eq([await active(page), new URL(page.url()).hash], ['s-keksar', ''], 'back on the book');
  noErrors(page);
});

test('no tabs during a duel', async url => {
  const { page } = await launch();
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active');
  eq(await visible(page, '#pnav'), false, 'tabs hidden');
  noErrors(page);
});

test('not voted: Výsledky shows the empty state and fetches nothing', async url => {
  const { page, state } = await launch({ state: { rows: [] } });
  await page.goto(url); await page.click('#popX'); await page.waitForTimeout(300);
  const before = state.gets || 0;
  await tab(page, 'results'); await page.waitForTimeout(600);
  eq((state.gets || 0) - before, 0, 'nothing fetched');
  eq(await visible(page, '#resEmpty'), true, 'empty state');
  const t = await text(page, '#resEmpty');
  assert(t.includes('Tvoje pořadí se ukáže, až odhlasuješ.'), 'first line: ' + t);
  assert(t.includes('Celkové pořadí vidí jen ti, kdo hlasovali.'), 'second line: ' + t);
  eq(await text(page, '#resEmpty h1'), 'Výsledky', 'heading');
  eq(await page.$eval('#podium', e => e.innerHTML), '', 'no podium');
  eq(await page.$$eval('#rank li', l => l.length), 0, 'no list');
  for (const sel of ['.tabs', '#voters', '#twin', '#opp', '#moreHead'])
    eq(await visible(page, sel), false, sel + ' hidden');
  eq(await text(page, '#resEmptyBtn'), 'Zapojit se', 'button');
  await page.click('#resEmptyBtn');
  eq(await visible(page, '#pop'), true, 'popup opens');
  noErrors(page);
});

test('returning voter lands on the book; Výsledky has no Hotovo', async url => {
  const { page } = await launch({ state: { rows: [] } });
  await withBallot(page, url);
  eq(await active(page), 's-keksar', 'book');
  eq(await visible(page, '#pop'), false, 'no popup');
  eq(await page.$$eval('.snow', f => f.length), 0, 'no falling stars');
  await tab(page, 'results');
  eq(await page.$$eval('#podium .pod', p => p.length), 3, 'podium');
  eq(await visible(page, '#doneHead'), false, 'no Hotovo');
  eq(await visible(page, '#thanks'), false, 'no thanks');
  eq(await visible(page, '#resEmpty'), false, 'no empty state');
  noErrors(page);
});

test('Hotovo and falling stars only right after voting', async url => {
  const { page } = await launch({ state: { rows: [] } });
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  await voteAll(page);
  eq(await text(page, '#doneHead'), 'Hotovo!', 'Hotovo');
  assert(await page.$$eval('.snow', f => f.length) > 0, 'stars fall');
  await tab(page, 'keksar'); await tab(page, 'results');
  eq(await visible(page, '#doneHead'), true, 'Hotovo stays during this visit (the page doesn\'t jump)');
  eq(await page.$$eval('.snow', f => f.length), 0, 'no new stars');
  await page.reload(); await page.waitForTimeout(300);
  if (await active(page) !== 's-results') await tab(page, 'results');
  eq(await visible(page, '#doneHead'), false, 'no Hotovo on a later visit');
  noErrors(page);
});

test('phone back from Výsledky returns to the book', async url => {
  const { page } = await launch();
  await withBallot(page, url);
  await tab(page, 'results');
  await page.goBack(); await page.waitForTimeout(200);
  eq(await active(page), 's-keksar', 'book');
  assert(page.url().startsWith(url), 'still in the app: ' + page.url());
  eq(await current(page), 'keksar', 'Keksář marked');
  noErrors(page);
});

test('no Listovat Keksářem button under the results', async url => {
  const { page } = await launch();
  await withBallot(page, url);
  eq(await page.$$eval('#toKeksar', e => e.length), 0, 'gone');
  noErrors(page);
});


run();
