// Ranking core: scores, the Finále pair picker, own picks first, shared places.
// Pure functions, run inside the page. Run: node tests/ranking.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

// Votes are written as [winnerIndex, loserIndex] here and turned into {winner, loser} in the page.
async function page0(url) { const { page } = await launch(); await page.goto(url); return page; }
const V = pairs => pairs.map(([winner, loser]) => ({ winner, loser }));
// Task values from the plan
const CHAIN = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],
               [0,5],[1,6],[2,7],[3,8],[4,9],[5,10],[6,11],[7,12]];
const FLIP = [[13,9],[4,0],[13,3],[6,10],[13,11],[0,10],[5,12],[2,3],[1,12],[7,2],[11,8],[3,9],[5,11],[8,1],[7,10],[6,0],[5,4],[6,12],[2,9],[7,1],[8,4]];
const H = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[0,3],[2,5],[1,6],[0,6]];
const HALVES = [...H, ...H.map(([a, b]) => [a + 7, b + 7])];

test('scores settle', async url => {
  const page = await page0(url);
  const bad = await page.evaluate(() => {
    // the same update run for 5000 rounds: the reference order
    const ref = (votes, rounds = 5000) => { let s = Array(COOKIES.length).fill(1);
      for (let it = 0; it < rounds; it++) s = s.map((si, i) => { let w = 0.5, d = 1 / (si + 1);
        votes.forEach(({ winner: a, loser: b }) => { if (a === i) { w++; d += 1 / (si + s[b]); } if (b === i) d += 1 / (si + s[a]); }); return w / d; });
      return s; };
    let bad = 0;
    // consistent voters with a Finále: the long, one-sided ballots where 100 rounds were not enough
    for (let r = 0; r < 400; r++) {
      const t = COOKIES.map(() => Math.random()), win = (a, b) => t[a] > t[b] ? { winner: a, loser: b } : { winner: b, loser: a };
      const v = makeSchedule().map(([a, b]) => win(a, b));
      let p; while ((p = nextFinalePair(v))) v.push(win(p[0], p[1]));
      // every neighbour in our order must also be in order in the reference (equal scores are a tie, any order)
      const o = order(scores(v)), R = ref(v);
      if (o.some((c, k) => k > 0 && R[o[k - 1]] < R[c] && !near(R[o[k - 1]], R[c]))) bad++;
    }
    return bad;
  });
  eq(bad, 0, 'ballots whose order differs from the fully settled one');
});

test('Finále never runs long or repeats', async url => {
  const page = await page0(url);
  const res = await page.evaluate(() => {
    const out = { maxLen: 0, repeats: 0, finales: 0 };
    for (const kind of ['coin', 'consistent']) for (let r = 0; r < 300; r++) {
      const taste = COOKIES.map(() => Math.random());
      const win = (a, b) => (kind === 'coin' ? Math.random() < .5 : taste[a] > taste[b]) ? { winner: a, loser: b } : { winner: b, loser: a };
      const v = makeSchedule().map(([a, b]) => win(a, b));
      let p; while ((p = nextFinalePair(v))) { v.push(win(p[0], p[1])); out.finales++; }
      out.maxLen = Math.max(out.maxLen, v.length);
      const keys = v.map(x => Math.min(x.winner, x.loser) + '-' + Math.max(x.winner, x.loser));
      if (new Set(keys).size !== keys.length) out.repeats++;
    }
    return out;
  });
  assert(res.maxLen <= 28, `a ballot reached ${res.maxLen} duels`);
  eq(res.repeats, 0, 'ballots with a pair asked twice');
  assert(res.finales > 600, `the Finále asked only ${res.finales} duels in 600 ballots`);
});

test('settled podium asks nothing', async url => {
  const page = await page0(url);
  eq(await page.evaluate(v => nextFinalePair(v), V(CHAIN)), null, 'pair for a fully settled ballot');
});

test('open podium asks a never-met pair', async url => {
  const page = await page0(url);
  const problems = await page.evaluate(() => {
    const out = [];
    for (let r = 0; r < 50; r++) {
      const v = makeSchedule().map(([a, b]) => Math.random() < .5 ? { winner: a, loser: b } : { winner: b, loser: a });
      const p = nextFinalePair(v); if (!p) continue;
      const [a, b] = p, top = order(scores(v));
      if (v.some(x => (x.winner === a && x.loser === b) || (x.winner === b && x.loser === a))) out.push('met before');
      if (!(top.indexOf(a) < 3 || top.indexOf(b) < 3)) out.push('neither on the podium');
      if (!(top.indexOf(a) < 5 && top.indexOf(b) < 5)) out.push('outside the top 5');
    }
    return out;
  });
  eq(problems, [], 'Finále pair problems');
});

test('own pick beats the score', async url => {
  const page = await page0(url);
  const r = await page.evaluate(v => { const s = scores(v), o = order(s), p = personalOrder(v, s);
    return { score: o.indexOf(8) < o.indexOf(11), picks: p.indexOf(11) < p.indexOf(8) }; }, V(FLIP));
  assert(r.score, 'score order alone puts 8 above 11 (the case this rule is for)');
  assert(r.picks, 'personal order puts 11 (it beat 8) above 8');
});

test('ties share a place', async url => {
  const page = await page0(url);
  const r = await page.evaluate(v => { const s = scores(v);
    return { mine: placeNumbers(personalOrder(v, s), s, v), family: placeNumbers(order(s), s) }; }, V(HALVES));
  const want = [1, 1, 3, 3, 5, 5, 7, 7, 9, 9, 11, 11, 13, 13];
  eq(r.mine, want, 'personal places');
  eq(r.family, want, 'family places');
});

test('a pick splits equal scores', async url => {
  const page = await page0(url);
  const r = await page.evaluate(v => { const s = scores(v), o = personalOrder(v, s), pl = placeNumbers(o, s, v);
    return { equal: near(s[0], s[1]), zeroFirst: o.indexOf(0) < o.indexOf(1), p0: pl[o.indexOf(0)], p1: pl[o.indexOf(1)] }; },
    V([[0,1],[1,2],[1,3],[4,0],[5,0]]));
  assert(r.equal, 'cookies 0 and 1 have equal scores');
  assert(r.zeroFirst, '0 (it beat 1) comes first');
  assert(r.p0 !== r.p1, `0 and 1 got the same place ${r.p0}`);
});

test('Finále cards are not always leader on top', async url => {
  const page = await page0(url);
  const r = await page.evaluate(() => {
    let top = 0, n = 0;
    for (let i = 0; i < 400; i++) {
      const t = COOKIES.map(() => Math.random());
      const v = makeSchedule().map(([a, b]) => t[a] > t[b] ? { winner: a, loser: b } : { winner: b, loser: a });
      const d = nextFinaleDuel(v); if (!d) continue;
      const s = scores(v); n++; if (s[d[0]] >= s[d[1]]) top++;
    }
    return { share: top / n, n };
  });
  assert(r.n > 300, `only ${r.n} Finále duels`);
  assert(r.share > .35 && r.share < .65, `higher-scored cookie on the top card in ${Math.round(r.share * 100)} % of duels`);
});

test('family-sized scores are quick', async url => {
  const page = await page0(url);
  const ms = await page.evaluate(() => {
    // 30 voters who largely agree, 28 duels each: the slow case (the scores take long to settle)
    const t = COOKIES.map(() => Math.random()), all = [];
    for (let k = 0; k < 30; k++) {
      const v = makeSchedule().map(([a, b]) => t[a] + Math.random() * .2 > t[b] + Math.random() * .2 ? { winner: a, loser: b } : { winner: b, loser: a });
      let p; while ((p = nextFinalePair(v))) v.push(t[p[0]] > t[p[1]] ? { winner: p[0], loser: p[1] } : { winner: p[1], loser: p[0] });
      all.push(...v);
    }
    scores(all); const t0 = performance.now(); scores(all); return performance.now() - t0;
  });
  assert(ms < 100, `family scores took ${Math.round(ms)} ms`);
});

run();
