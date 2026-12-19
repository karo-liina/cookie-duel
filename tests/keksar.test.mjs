// Keksář (cookie book) behaviour. Run: node tests/keksar.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

const ok = (cond, msg = 'expected true') => assert(cond, msg);
const noErrors = page => eq(page.errors, [], 'page errors');
const open = (o = {}) => launch({ viewport: { width: 390, height: 700 }, ...o });
const hash = page => new URL(page.url()).hash;
const active = page => page.$eval('.screen.active', el => el.id);

// Vote all 21 duels as "Ondra" (always the top card), ending on the results.
async function vote(page, url) {
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  for (let i = 0; i < 21; i++) {
    const before = await page.textContent('#count');
    await page.click('#cardA');
    await page.waitForFunction(prev => document.querySelector('#count').textContent !== prev
      || document.querySelector('#s-results').classList.contains('active'), before);
    await page.waitForTimeout(280);
  }
  await page.waitForSelector('#s-results.active');
}
// Pretend the owner has checked every cookie: Amaretti and Išlské dortíčky contain alcohol.
const withTags = page => page.evaluate(() => {
  COOKIES.forEach(c => c.tags = []); COOKIES[2].tags = ['alkohol', 'orechy']; COOKIES[6].tags = ['alkohol']; renderKeksar();
});

// ---- Task 1: the screen, the welcome link, the #keksar link, back ----

test('welcome link opens Keksář with 14 alphabetical entries', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem');
  eq(await page.isVisible('#s-keksar'), true, 'Keksář visible');
  eq(await page.$$eval('#kxList article h3', h => h.map(x => x.textContent)), [
    'Amaretti', 'Išlské dortíčky', 'Kokosové stromečky', 'Kompostové kuličky', 'Linecké arašídové',
    'Makové formičkové cukroví', 'Ořechové košíčky', 'Ořechové rožky', 'Pařížské cinnamon latté',
    'Perníčky s povidlím', 'Pistáciové bliss balls', 'Rozhodně-ne-linecké hvězdičky', 'Štoličky', 'Vanilkové rohlíčky'], 'order');
  eq(await page.textContent('#s-keksar h1'), 'Keksář', 'title');
  const text = await page.textContent('#s-keksar');
  ok(text.includes('Všech 14 cukroví: jak vznikají a co v nich je.'), 'lead');
  ok(text.includes('Všechno je pečené z bezlepkové mouky.'), 'gluten line');
  ok((await page.textContent('#k-vanil')).includes('Popis brzy doplním.'), 'placeholder text');
  eq(hash(page), '#keksar', 'hash');
  noErrors(page);
});

test('welcome link is quiet: Start is the only big button on welcome', async url => {
  const { page } = await open();
  await page.goto(url);
  eq(await page.$$eval('#s-welcome .btn:not([hidden])', b => b.filter(x => !x.closest('[hidden]')).length), 1, 'big buttons');
  const h = await page.$eval('#welcomeKeksar', e => e.getBoundingClientRect().height);
  ok(h >= 44, 'link tap height ' + h);
  noErrors(page);
});

test('Zpět returns to welcome', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem'); await page.click('#kxBack');
  eq(await page.isVisible('#s-welcome'), true, 'welcome visible');
  eq(hash(page), '', 'hash');
  noErrors(page);
});

test('#keksar link opens it; Zpět then voting works and the hash is gone', async url => {
  const { page } = await open();
  await page.goto(url + '#keksar');
  eq(await page.isVisible('#s-keksar'), true, 'opened from the link');
  await page.click('#kxBack');
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(hash(page), '', 'hash');
  noErrors(page);
});

test('#keksar link on a phone that already voted: Zpět goes to its results', async url => {
  const { page } = await open();
  await vote(page, url);
  await page.goto('about:blank'); await page.goto(url + '#keksar'); await page.waitForSelector('#s-keksar.active');
  await page.click('#kxBack');
  eq(await active(page), 's-results', 'back to results');
  noErrors(page);
});

run();
