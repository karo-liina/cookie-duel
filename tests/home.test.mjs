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

run();
