// Tiny test kit: a local web server, a Playwright browser, and a fake Supabase.
// No test ever talks to the real database: every *.supabase.co request is
// intercepted, and the votes table is answered from `state` instead.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? '/Users/karolina/.npm/_npx/bbb8a2c4738e2b0c/node_modules/playwright');
const ROOT = fileURLToPath(new URL('..', import.meta.url));

// TEST_PORT picks another port when a second copy of the project runs its tests at the same time.
export async function startServer(port = +process.env.TEST_PORT || 8790) {
  const url0 = `http://127.0.0.1:${port}/`;
  // Someone else's server on this port would serve a different folder: refuse instead of testing the wrong code.
  if (await fetch(url0).then(() => true, () => false)) throw new Error(`port ${port} is busy; run with TEST_PORT=<free port>`);
  const proc = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  const url = `http://127.0.0.1:${port}/`;
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(url)).ok) break; } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  return { url, stop: () => proc.kill() };
}

// state: { rows: [...ballots], down: bool, delay: ms }. Records POST bodies in state.posts.
export async function fakeSupabase(page, state) {
  state.rows ??= []; state.posts ??= [];
  await page.route(/supabase\.co/, route => route.abort()); // anything else: never reach the real server
  await page.route(/supabase\.co\/rest\/v1\/ballots/, async route => {
    if (state.down || (state.getDown && route.request().method() === 'GET')) return route.abort('internetdisconnected'); // getDown: reading fails, sending works
    const req = route.request();
    if (state.delay) await new Promise(r => setTimeout(r, state.delay));
    if (req.method() === 'GET') { state.gets = (state.gets || 0) + 1; return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(state.rows) }); }
    if (req.method() === 'POST') {
      const b = JSON.parse(req.postData());
      state.posts.push(b);
      // like the real table: a ballot has the 21 duels plus at most 7 Finále duels
      if (!Array.isArray(b.votes) || b.votes.length < 21 || b.votes.length > 28) return route.fulfill({ status: 400, contentType: 'application/json', body: '{"code":"23514"}' });
      if (state.rows.some(r => r.client_id === b.client_id)) return route.fulfill({ status: 409, contentType: 'application/json', body: '{"code":"23505"}' });
      state.rows.push(b);
      return route.fulfill({ status: 201, body: '' });
    }
    return route.fulfill({ status: 405, body: '' });
  });
}

let browser;
export async function launch({ viewport = { width: 390, height: 664 }, reducedMotion = 'no-preference', initScript, state = { down: true } } = {}) {
  browser ??= await chromium.launch();
  const ctx = await browser.newContext({ viewport, reducedMotion });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  if (initScript) await page.addInitScript(initScript);
  await fakeSupabase(page, state);
  return { ctx, page, state };
}

// Tap the top card once and wait for the next duel (or the results). Finále duels keep the same
// heading, so the answer count on #s-duel (data-step) is watched too.
export async function tapTop(page) {
  const sig = () => page.evaluate(() => [document.querySelector('#count').textContent, document.querySelector('#s-duel').dataset.step ?? ''].join('|'));
  const before = await sig();
  await page.click('#cardA');
  await page.waitForFunction(prev => [document.querySelector('#count').textContent, document.querySelector('#s-duel').dataset.step ?? ''].join('|') !== prev
    || document.querySelector('#s-results').classList.contains('active'), before);
  await page.waitForTimeout(280);
}
// Tap the top card until the results show (21 duels plus the Finále). Returns the number of taps.
export async function voteAll(page) {
  let taps = 0;
  while (!(await page.$('#s-results.active'))) {
    if (++taps > 40) throw new Error('still voting after 40 taps');
    await tapTop(page);
  }
  return taps;
}

const tests = [];
export const test = (name, fn) => tests.push({ name, fn });
export function assert(cond, msg) { if (!cond) throw new Error(msg); }
export function eq(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg}: expected ${e}, got ${a}`);
}

export async function run() {
  // TEST_PORT=8791 lets two copies of the project (e.g. a worktree) run their tests at the same time
  const server = await startServer(Number(process.env.TEST_PORT) || 8790);
  const only = process.argv[2];
  let failed = 0;
  for (const t of tests) {
    if (only && !t.name.includes(only)) continue;
    try { await t.fn(server.url); console.log('PASS', t.name); }
    catch (e) { failed++; console.log('FAIL', t.name, '—', e.message.split('\n')[0]); }
  }
  await browser?.close(); server.stop();
  console.log(failed ? `${failed} failed` : 'all passed');
  process.exit(failed ? 1 : 0);
}
