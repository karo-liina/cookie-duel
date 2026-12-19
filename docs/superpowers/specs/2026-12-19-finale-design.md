# Finále (podium duels) and open ties — design

**Status:** approved by the owner 2026-12-19 (Finále settles the whole podium, as a surprise; ties shown openly with no family tie-break; "your own picks first" kept).

## Why

Research on 2026-12-19 (simulation using the app's own `makeSchedule()` and
`scores()`) showed that 21 duels give a fair overall picture and a solid
family ranking, but not a settled personal podium. Each cookie plays only 3
duels, so the top two or three cookies have usually never met. Even for a
voter whose taste never wavers:

| | Favourite 1st | Top 3 in the right order |
|---|---|---|
| 21 duels (now) | 46 % | 6 % |
| 28 fixed duels | 53 % | 10 % |
| **21 + Finále (this design)** | **100 %** | **93 %** |

For a voter who sometimes wavers, the favourite comes 1st 40 % of the time
now and 75 % with the Finále. Ties: about 4 % of personal rankings contain an
exact tie, which today is settled silently by the order of `COOKIES`
(so Vanilkové rohlíčky, first in the list, wins every tie it's in).

## What the owner decided (2026-12-19)

- The first 21 duels stay exactly as they are.
- After them comes a **Finále**, a **surprise**: nobody is told about it in
  advance. It is visually a bit different, and the heading tells the voter
  this is the finish line, where the most important duels decide the ranking.
- The Finále is for rankings that **need** it, and settles the **whole
  podium** (top 3), not just the winner.
- **Ties are shown openly** in the results, never settled by list order.

## Goals

- After duel 21, the phone asks extra duels only while the voter's podium is
  still open, picked live from the answers so far.
- At most **7** Finále duels (hard limit). A ballot has 21–28 duels.
- The same pair is **never** asked twice in one ballot. No endless loops, no
  re-asking because of a tie.
- Results show tied cookies with the same place number.

## Non-goals

- No change to the first 21 duels (schedule, look, count "Souboj X z 21").
- No "both are good" or skip, in the Finále either.
- No extra duels asked *for the family ranking's sake* (it is already solid
  with 21; the Finále's duels still count toward it, see Results).
- No tie-break duel (ties are shown, not resolved).

## Must not happen

- Saying in advance that there will be a Finále, or showing "z 28".
- An endless Finále, or the same two cookies twice.
- A ballot the database refuses (more than 28 duels, or fewer than 21).
- Breaking a phone that is in the middle of voting, or a ballot already saved
  with 21 duels.
- An extra screen or tap before the Finále (it must stay grandma-simple).
- The page needing to scroll on a phone (tested sizes: iPhone SE/14,
  Messenger, Android, desktop, 130 % text).

## How the Finále picks duels

After every Finále answer (and once right after duel 21):

1. Compute the voter's scores from all their duels so far.
2. Take the current **top 5** cookies.
3. A pair is **open** when one of the two is in the **top 3**, the other is in
   the top 5, they have **never met** in this ballot, and the voter's wins
   don't already place one above the other through a chain (A beat B, B beat
   C → A is above C). If the chains point both ways (the voter contradicted
   themselves), the pair counts as open only if it has never met.
4. If there is no open pair, or 7 Finále duels have been asked, the ballot
   is finished → results. Otherwise ask the open pair whose scores are
   closest.

Why this ends: every Finále duel uses a pair that has never met, and there
are only 91 pairs; on top of that the 7-duel limit stops it in every case.
Ties play no part in the rule.

In the simulation the Finále had 4–7 duels for most voters (about 5–6 on
average). In about 1 ballot in 5 it hit the 7-duel limit; then the podium is
almost, but not fully, settled. Skipping the Finále completely (podium
already settled after 21) is rare but must work: straight to the results.

## Look and words

```
        Finále · o stupně vítězů
   ●●●○○○○   ← chrome berries, one per duel (7 places)
        Které ti chutná víc?
   [ card ]   nebo   [ card ]
        ↩ Vrátit poslední volbu
```

- The count line ("Souboj 21 z 21") becomes **"Finále · o stupně vítězů"**.
  No total, because the length varies.
- The 21-berry twig is replaced by a short **chrome** twig (the existing
  chrome gradient, as on the #2 medal) with 7 places; each Finále answer
  ripens one chrome berry. Berry red stays reserved for "your choice".
- The change happens with a soft fade on the first Finále duel; no extra
  screen and no extra tap. Cards, "nebo", question and undo stay the same.
- The exact wording, the twig's look and the fade are a first proposal; the
  owner fine-tunes them on their phone.
- Results: the hero twig shows the 21 red berries plus the chrome berries of
  the Finále the voter actually played.

## Undo, reload, saving

- **Undo** works as today, across the boundary too: undoing the first Finále
  duel goes back to duel 21 with the normal look. Undoing a Finále duel
  recomputes the next pair from the remaining answers.
- **Reload mid-Finále** continues where the voter left off. The number of
  Finále duels played comes from the number of saved answers (never a
  separate counter that could reset).
- A phone that was in the middle of the 21 duels when this version ships
  continues normally and then gets the Finále.
- **Saved ballots** (`votes`) simply get longer: 21–28 `[winnerId, loserId]`
  pairs. Ballots already saved with 21 duels keep working everywhere.

## Database (owner does this once, before the new version goes live)

The `ballots` table only accepts exactly 21 duels. The owner pastes one
change in Supabase → SQL Editor so it accepts 21 to 28; Claude writes the
line and click-by-click steps, and updates `supabase/schema.sql` to match.
The app's public key stays read-and-add only. Order matters: database first,
then push the new version (an older phone still sending 21 duels stays
valid).

## Results and ties

- Scores are computed until they settle (today the calculation stops after
  100 rounds, which in about 1 ballot in 100 leaves two neighbours in the
  wrong order and would hide true ties).
- Two cookies whose scores are equal (within a tiny rounding margin) share a
  place: same number on the medal or in the list, and the next place is
  skipped (4, 4, 6), like in sport.
- **No secondary tie-break rule (owner, 2026-12-19).** A true tie means both
  cookies have exactly the same record (same wins and losses against equally
  strong opponents), so no count of wins, losses or win share can separate
  them (checked: 0 of ~700 simulated ties). Breaking ties with the family's
  taste was offered and **rejected by the owner**: tastes in the family
  differ a lot, and a personal ranking must stay that person's own. Ties stay
  honest and visible.
- On the podium, the Finále is the voter's own tie-breaker: two tied podium
  cookies that never met form an open pair, so the Finále asks that duel. A
  podium tie can only survive when the 7-duel limit is reached first.
- **Shared 3rd place (Claude's call, very rare):** the podium stays three
  scraps; the other cookie on 3rd place opens the list with the number 3,
  then the list goes on with 5. More than three cookies sharing the top
  places spill into the list the same way.
- Shared places can also happen in the family ranking (very rarely) and are
  shown the same way.
- If two cookies share 1st place, both show medal 1. The striped bow stays on
  the first scrap only (builder's call on anything finer).
- **Your own picks come first (Claude's call, after the builder check).** The
  score alone could put B above A right after the voter picked A over B (it
  happened in about 1 ballot in 100–200 in the simulation). The personal
  ranking therefore respects every pick that is unambiguous, directly or
  through a chain of wins (A beat B, B beat C → A above C). The score only
  orders cookies the picks don't decide, and contradicting picks (cycles)
  are left to the score. In practice: repeatedly take the highest-scored
  cookie that no remaining cookie is unambiguously above. A shared place
  needs equal scores **and** no pick between the two. This changes nothing
  in the accuracy figures; it only removes "but I just chose A!". The family
  ranking stays plain score order (many people's picks contradict each other).
- **Finále duels count everywhere (Claude's call, after the builder check):**
  personal ranking, family ranking, taste twin and opposite. In the
  simulation (12 voters), counting them lifted the family's true favourite
  from 78 % to 86 % first. Weighing stays fair because every voter gets a
  Finále, and the scoring copes with duels picked from earlier answers. Only
  test ballots exist with 21 duels, and those are cleared before launch.
  (The raw duels are stored, so this can change later.)

## Approaches considered

1. **Picked live on the phone after duel 21 (chosen).** The only way the
   Finále can react to the voter's own answers.
2. Plan all extra duels in advance (e.g. 28 fixed duels). Rejected: in the
   simulation 7 fixed extra duels only lifted the favourite from 46 % to 53 %.
3. Settle only the winner (1–5 duels, ~2.5 on average). Rejected by the owner:
   the podium is the centrepiece of the results screen.

## Left to the builder

Code structure, test names, the exact rounding margin for ties, animation
timing, how the chrome twig is drawn (reusing `twigSVG()` is expected), and
keeping the tests' fake Supabase in line with the 21–28 rule.

## Tests

- The Finále starts after duel 21 with the new heading and chrome twig, and
  the count never shows "z 28" or another total.
- The most contradictory voter possible never passes 28 duels in total, and
  no pair is ever asked twice.
- A ballot whose podium is already settled after 21 duels goes straight to
  the results.
- Undo across the boundary, and reload mid-Finále.
- Ties: equal scores share a place number, and the next number is skipped;
  a shared 3rd place puts a "3" at the top of the list.
- Your own picks first: a cookie the voter clearly placed above another (by a
  direct pick or a chain) is never shown below it.
- Existing tests keep passing (adjusted where they assumed exactly 21 duels).
