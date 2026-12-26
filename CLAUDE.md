# Souboj cukroví (Cookie Duel)

A small, Christmassy web app where family members vote on which Christmas cookie
is the best through a series of head-to-head duels. The owner bakes ~14 kinds of
cookies every year and gifts them to family and friends; this app replaces a
clumsy generic ranking tool used in previous years.

Personal, non-commercial project. Repo: `karo-liina/cookie-duel` (personal GitHub).
Vercel and Supabase accounts are registered on the owner's personal email.

## Local setup (owner's Mac)

- Local copy: `/Users/karolina/cookie-duel` (open this folder in VS Code so the
  session reads this file, not the owner's work repo).
- The Mac's GitHub CLI has two accounts: the work account is **active** and the
  personal `karo-liina` account is secondary. This repo is pinned to the personal
  one via `git config credential.username karo-liina` — so pull/push here just
  work; never run `gh auth switch` for this project.
- From Claude's shell, plain `git push`/`fetch` fails ("could not read
  Password") because the keychain isn't reachable. Use the personal account's
  gh token for that one command instead (no account switch):
  `git -c credential.helper= -c credential.helper='!f() { echo username=karo-liina; echo "password=$(gh auth token --user karo-liina)"; }; f' push origin main`

## Working with the owner

- The owner is a **designer, not a programmer**. They make the product/UX
  decisions; Claude writes all the code. Explain technical steps in plain
  language, give click-by-click instructions for anything they must do in a web
  dashboard (Vercel, Supabase, GitHub), and avoid jargon.
- They are happy to give design feedback and provide inspiration/screenshots.
- This is also a learning project — short explanations of *why* are welcome.

## Deadline

Must be shareable with family **before Christmas 2026** (target: Dec 22–23).
Voting happens over the holidays as people taste the cookies, so polish can
continue after launch.

## Product decisions (already agreed)

1. **Czech only** UI.
2. **No skipping, no "both are good", no "haven't tried it".** Every duel is a
   forced choice — tough cookie decisions are the point. Everyone tastes
   everything (or downvotes what they dislike).
3. **Results shown immediately** after voting (family visits happen at
   different times; people discuss results on the spot). Family ranking updates
   live as more people vote.
4. **Name entry with a hidden list**: user types a name, autocomplete suggests
   from a background list (e.g. "On…" → "Ondra"); free nicknames are allowed.
   Prevent double voting softly: remember on the device (localStorage) that this
   person already voted → send them straight to results. Optionally warn if a
   name that already voted is typed again ("Ondra už hlasoval, jsi to ty?").
   Accept that a second device could vote again — it's family.
5. **Fun extras**: "chuťové dvojče" (taste twin = voter with most similar
   personal ranking) and "chuťový protipól" (taste opposite). **Both stay**
   (owner confirmed 2026-12-18: the taste opposite is fun).
6. Must be **dead simple for grandma** (smartphone + Facebook level). Big tap
   targets, nothing extra on screen, no navigation tabs.

## Voting method

- 14 cookies → 91 possible pairs; each voter gets **21 duels** so that **every
  cookie appears exactly 3 times**, no pair repeats, and no cookie appears in
  two consecutive duels (`makeSchedule()` in `index.html`).
- **Finále (built 2026-12-19, owner's design):** after the 21 duels, a
  *surprise* run of at most **7** extra duels (`FINALE_MAX`) that settles the
  voter's **podium**. `nextFinalePair()` picks, live, two of the current top 5
  (at least one in the top 3) that never met and whose order the voter's picks
  (direct or through a chain) don't decide — closest scores first; none left →
  results. Never repeats a pair. Heading "Finále · o stupně vítězů", no total,
  a short chrome twig. A ballot is therefore **21–28 duels**. Why: with 21
  duels the true favourite came 1st only ~46% of the time (simulation);
  with the Finále ~100% (consistent taster) / ~75% (wavering).
  Spec/plan: `docs/superpowers/specs|plans/2026-12-19-finale*`.
- Ranking: **Bradley–Terry** scores with a light prior (half a virtual win vs.
  an average cookie) — used for both personal and family rankings; computed
  until the scores settle (a fixed 100 rounds got ~1 Finále ballot in 100
  wrong). All duels count everywhere, Finále included.
- **Personal ranking keeps the voter's own clear picks** (`personalOrder()`):
  a cookie the voter put above another (directly or by a chain, with nothing
  contradicting it) is never shown below it; the score orders the rest.
- **Ties are shown, never hidden** (`placeNumbers()`): equal scores share a
  place, sport style (4, 4, 6); medals too. A shared 3rd place puts the other
  "3" at the top of the list. **No tie-break by the family's taste** — the
  owner rejected it (tastes differ a lot; a personal ranking stays personal).
- Taste twin: **Spearman correlation** between personal score vectors, shown
  as "shoda X %" ((r+1)*50).

## Current state

- `index.html` — single self-contained file (HTML+CSS+JS, no build step, no
  dependencies). Three screens: welcome/name → duels → results.
- **Real votes (step 6, 2026-12-19):** finished ballots (21 duels + the Finále, 21–28) are
  saved to **Supabase** (owner's personal account, project `cookie-duel`,
  region Central EU / Frankfurt). Called with plain `fetch` to the REST API;
  `SUPA_URL` + the **publishable** key sit in `index.html` (public by design).
  Table `ballots` (`client_id` uuid unique, `name`, `votes` = 21
  `[winnerId, loserId]` cookie-id pairs) — schema in `supabase/schema.sql`;
  the public key may only **read and insert** (update/delete refused, checked
  on the real DB). Family ranking, voter count, twin/opposite come from all
  ballots. Too few voters → the same-size card waits with a "?" for the name
  (owner 2026-12-22: 0 others → both wait, 1 other → twin + waiting opposite;
  placement stays between the podium and the list, no third tab). Twin and
  opposite show under **Moje pořadí only** (owner 2026-12-22). Podium cookies are
  sized by visible area so 1st always looks biggest (`sizePodium()`, 1 / .8 / .72).
  The phone keeps `cd.progress` (unfinished ballot → resumes at the same duel)
  and `cd.ballot` (finished; unsent ones retry on load / `online`, a 409
  duplicate counts as sent). Returning phone → straight to results. Typing a
  name that already voted asks "Tohle jméno už hlasovalo. Jsi to ty?"
  (Ano → that person's results, also from a 2nd device). Results end with
  "Hlasuje někdo další?" (shared phone; hidden until the vote is sent).
  Tap guard: taps are ignored for 250 ms after a new pair appears.
  Design/plan: `docs/superpowers/specs|plans/2026-12-19-real-votes*`.
- **Keksář (cookie book, built 2026-12-19):** 4th screen in `index.html`
  (`#s-keksar`, link `cookie-duel.vercel.app/#keksar`). Reached from a quiet
  link on the welcome screen, a button under the results list, and by tapping
  any cookie in the results (jumps to its entry). Back / "Zpět" returns to
  where you came from. Entries are alphabetical (a sorted *copy* — never
  reorder `COOKIES` itself while voting is live, saved progress depends on it).
  **Texts come from the owner**, per cookie in `COOKIES`: `about` (how it's
  made, 1–2 sentences in the owner's own words; naming the alcohol is enough,
  the owner finds an extra "how much" sentence redundant), `ingredients: [...]`,
  `tags: [...]` from `TAGS` (`alkohol`, `bezmouky`, `cokolada`; a 4th filter "Novinky" comes from `isNew`, not tags;
  `[]` = checked, no marks). Owner's rules (2026-12-19): no nuts mark or
  filter — every cookie has nuts, so one line at the top says "Všechno
  cukroví obsahuje ořechy." (peanuts count as nuts); `cokolada` only for real chocolate, not cocoa
  (exception: Kompostové kuličky, very chocolatey — owner's call); any alcohol at all gets
  marked; ingredient lists skip xanthan, salt, water, raising agents, cocoa
  butter. Ingredients come from the owner's `Cukroví (1).xlsx` (Downloads),
  tab "Suroviny 2026"; the description is asked one cookie at a time in chat.
  Missing text shows "Popis brzy doplním." The
  filter chips stay **hidden until every cookie has `tags`** (so an alcohol
  cookie can never go unmarked). Tests: `node tests/keksar.test.mjs`.
  **Secret:** the jam in Rozhodně-ne-linecké hvězdičky is a guessing game —
  always "ovocný džem", never name the fruit anywhere (app, notes, commits:
  this repo and these notes are public).
- **Clearing test votes:** Supabase dashboard → Table Editor → `ballots` →
  tick the rows → Delete. (Not possible from the app, on purpose.)
- **Tests:** `node tests/votes.test.mjs`, `node tests/ranking.test.mjs`,
  `node tests/keksar.test.mjs`, `node tests/podium.test.mjs`
  (Playwright, fakes Supabase — never touches the real DB; the fake refuses
  ballots outside 21–28 like the real table; `tests/harness.mjs` is shared,
  `voteAll(page)` votes through the Finále). Another session running tests at
  the same time? Use `TEST_PORT=8823 node tests/…` (a busy port is refused,
  never silently reused). `.vercelignore` keeps
  `tests/`, `docs/`, `supabase/` off the live site.
- Free Supabase projects pause after ~1 week without visits → dashboard →
  Restore (votes wait on the phones meanwhile).
- **Family names (step 7, 2026-12-19):** `FAMILY` = Bára, Honza, Františka,
  Jana, Zdeněk, Karel, Svatava, Jirka, Ondra, Iva, Ivka, Petra, Lukáš (from the
  owner). Suggestions ignore case and accents ("lukas" → Lukáš).
- **Photos are cut-outs** (WebP with a transparent background) in `photos/`, set
  per cookie with `photo: 'photos/…'`. **All 14 in (2026-12-22)**, from the
  owner's PNGs in `~/Desktop/cukrovi`: trimmed to the cookie (+3 % air), at most
  800px on the long side, WebP (≈800 KB for all 14 instead of ≈8 MB); loose
  crumbs removed from the pistachio one. Amaretti, Hvězdičky and Ořechové rožky
  are still the owner's first small cut-outs (≈165–290px, a bit soft) — a
  bigger version would help. Cookies without a photo would show a drawn SVG star cookie (`starCookie()`; emoji
  were dropped — they mislabelled the food). `tone: [hue, sat]` tints each
  cookie's paper scrap (`scrap()`). `isNew: true` shows an ochre
  "Letošní novinka" badge — set on the 3 new cookies confirmed by the owner
  (2026-12-18): Rozhodně-ne-linecké hvězdičky, Štoličky, Pařížské cinnamon latté.
- **Duel layout** (collage, 2026-12-18, owner picked "Lepené lístky"): each
  card is a paper scrap tinted from the cookie's colour, slightly crooked
  (CSS `rotate`, so `transform` stays free), held by red/white striped washi
  tape; the cut-out sits whole on it (`object-fit: contain`) and the name is
  written in ink underneath (no dark scrim). Picked card straightens up and
  gets a berry-red outline. **"nebo" is just the word in italic Brygada** —
  the owner rejected the red berry (looked like a no-entry sign) and any
  decoration around it. Undo is a 44px link *below* the cards (thumb reach). Cards share the
  screen height but never get flatter than ~1.8:1 (`min-height: 100cqi/1.8`);
  2:1 on short screens (≤620px tall). Tested 2026-12-18: no page scroll on
  iPhone SE/14, Messenger, Android or desktop, even with 130% text.
- **Results layout**: toggle → podium (owner's request 2026-12-19: a real
  three-tier podium 2 | 1 | 3, each cut-out standing on its tier, names under it;
  the tiers hold the medals and never move, only the cookies slide when switching
  views; drawn as a scrapbook ink sketch with gold/silver/bronze washes and
  drawn numbers, ta-da strokes above #1 — owner 2026-12-19; no bow, no medal
  discs) → taste
  twin + opposite cards → "Celkové pořadí": all 14 (podium three
  included, their numbers on gold/silver/bronze circles) as one white sheet with
  hairlines between rows (owner 2026-12-19: a list, not stacked buttons).
  **Family view extras (2026-12-20):** a "Srovnání s loňskem" switch (off by
  default) shows chart marks against last year's family ranking (`LAST_YEAR`
  in `index.html`): green ▲ +2, red ▼ −1, "=" or "novinka", plain places like
  music charts. The last family place (ties included) is tinted pale berry with
  a bitten-cookie icon + "Hrozí vyřazení": the last cookie is dropped next year
  and replaced by a new one (that is why Rozhodně-ne-linecké hvězdičky exist:
  last year's Linecké cukroví came last). Old → new names: Lískooříškové rožky
  → Ořechové rožky, Pistáciové plněné kuličky → bliss balls, Arašídové oválky →
  Linecké arašídové, Kakaové kuličky s whiskey a višněmi → Kompostové kuličky,
  Košíčky s ořechy a rumem → Ořechové košíčky, Makové s citronovou polevou →
  Makové formičkové (owner confirmed). Family view shows
  "Počet hlasujících: N".
- **Family score + full comparison (2026-12-26, asked for by the family after 12 votes):**
  Celkové pořadí shows a bar + whole % per cookie = `winShare()`: the share of duels it
  would win if it met every other cookie equally often (from the Bradley–Terry scores, so
  it always matches the ranking; average exactly 50). Not raw wins (they contradict the
  order), not Pub Meeple points (winner always 100). Never call it "šance" (reads as the
  chance of winning the contest). "Jak se to počítá?" unfolds the explanation, with links to
  English Wikipedia (Bradley–Terry; no credible Czech page found) and Czech Wikipedia (Elo).
  Moje pořadí: "Zobrazit kompletní srovnání" under the twin/opposite cards unfolds everyone's
  "shoda X %", most similar first (only with 3+ other voters). A chevron marks anything that
  unfolds on the page (owner), a plain underline is a link. Tests: `node tests/score.test.mjs`.
- **Voice: neutral (owner, 2026-12-20).** The app never speaks as "I" (no
  "ukážu", "zkusím", "doplním"): it sounded odd to the owner. It still
  addresses the visitor informally as "ty". All visible texts are listed in
  `docs/copy.md` (copy sheet, numbered, for the owner's review).
- **Czech grammar rule**: never put a name inside a sentence (Czech declines
  names: "Díky, Ondro", "s Luckou" — impossible for free nicknames). Names
  always stand alone, e.g. label "Tvoje chuťové dvojče" + name on its own line.
- **Visual style (2026-12-18, owner's own Christmas-tree moodboard):** the
  first look (cream + Georgia) read "AI-generic"; a Czech cibulák version was
  shipped briefly, then the owner brought their tree moodboard (red-and-white
  stripes as accent, gloss chrome/silver — never glitter, red berries,
  eucalyptus, matte mint Glassor glass) and picked **"Eukalyptus a jeřabiny"**:
  pale eucalyptus-grey background `#e5ece7`, deep eucalyptus ink `#24392f`
  for text, muted `#46604f` (≥4.8:1 everywhere), **berry red `#c41f2e` only
  for "your choice / the action"** (button, picked rim, "nebo" berry, ripe
  berries), leaf `#8fae9c`, Glassor mint `#cfe6df` (taste-twin card),
  chrome gradient (Finále berries). **Signature:** the duel progress is a
  eucalyptus twig with 21 berries (`twigSVG()`); each vote ripens the next
  berry (it pops in); the fully ripe twig crowns the results. Cookies are
  a paper collage (see Duel layout). Fonts are **self-hosted** in `fonts/`:
  **Brygada 1918** (headings; an italic file only for "nebo") + **Atkinson
  Hyperlegible Next** (everything else, made for low vision). Results rows slide to their new place when
  switching Moje/Rodinné. No emoji as icons (drawn SVG instead). The welcome
  screen opens with a ripe berry sprig; the podium is a hand-drawn sketch
  with gold/silver/bronze washes (bow removed 2026-12-19); the
  results celebration is small gloss-chrome stars + berries falling *behind*
  the content. Avoid: kitsch,
  dark/moody, Santa/reindeer/candy canes. Design notes: `PRODUCT.md` (who it
  is for) and `DESIGN.md` (colours, fonts, rules); direction contract in
  `.impeccable/surfaces/` (git-ignored).
- **Tested 2026-12-18** (headless Chromium via Playwright, iPhone 14 / iPhone SE
  / desktop sizes): full flow name → 21 duels → results, undo, results toggle,
  no JS errors; schedule verified (21 duels, each cookie 3×, no repeated pair,
  no cookie twice in a row); both cards fit on phone without scrolling.
  Fixed in that pass: photo area was shrunk into the card's top-left corner and
  names weren't centred (flex children of `<button>` weren't stretching); taste
  twin could be yourself if your name is in the list; typed names were inserted
  as raw HTML (now escaped via `esc()`); Enter key now starts; suggestions close
  on outside tap. Owner checked the restyle on a Samsung S24 FE (Android) —
  looks good; not yet checked on a real iPhone.
- Local preview: `python3 -m http.server 8765` in the repo folder, then open
  http://127.0.0.1:8765/.
- **Decided 2026-12-18 (owner):** keep the results screen's "Moje / Rodinné
  pořadí" toggle (a simple 2-way switch is fine despite the "no tabs" rule) and
  keep the "↩ Vrátit poslední volbu" undo link (for mis-taps).

## This year's cookies (2026)

1. Vanilkové rohlíčky
2. Makové formičkové cukroví
3. Amaretti
4. Perníčky s povidlím
5. Ořechové rožky
6. Rozhodně-ne-linecké hvězdičky
7. Išlské dortíčky
8. Pařížské cinnamon latté
9. Linecké arašídové
10. Štoličky
11. Ořechové košíčky
12. Pistáciové bliss balls
13. Kokosové stromečky
14. Kompostové kuličky

All 14 have photos (2026-12-22). The 3 new ones (confirmed 2026-12-18): Rozhodně-ne-linecké hvězdičky,
Štoličky, Pařížské cinnamon latté.
**No** one-line description under cookie names in the duels (owner, 2026-12-18).
Instead, a separate **cookie atlas** feature is planned, named **"Keksář"**
(owner's word: "keks" + -ář, like herbář/bestiář): every cookie with a
description of how it's made and what it contains — no recipes for now.
Opened **after voting, from the results screen** ("learn more about the
individual cookies", e.g. to find out what that interesting flavour in the
amaretti is). Owner picked layout **A "one long book"** (2026-12-18): one
scrolling page with all 14 cookies (photo scrap, how it's made, ingredients),
ordered **alphabetically**, with **filters by ingredient/characteristic tags**
the owner will assign (e.g. nuts, alcohol, chocolate, naturally gluten-free).
Tapping a cookie in the results jumps to its entry. Also a link to the
Keksář on the **welcome screen**, to read up before voting. Filter use cases
(owner): a parent checking **which cookies contain alcohol** (fine for kids /
try with caution) — so that tag must be complete; curiosity about which are
**naturally flourless**. **Everything is baked with gluten-free flour**, so
no gluten filter (say it once at the top instead). **Design approved
2026-12-18:** `docs/superpowers/specs/2026-12-18-keksar-design.md` (approach:
a 4th screen inside `index.html`, `#keksar` link). **Built 2026-12-19** (first
rough version, to fine-tune with the owner). **All 14 texts, ingredients and
marks filled in 2026-12-19** (descriptions in the owner's words), so the
filters are now visible.

## ▶ Resume here (updated 2026-12-26: family score + full comparison live; 12 real votes in, 2–3 more expected)

**Keksář home live (2026-12-22):** `keksar-home` merged into `main` (the book is the
landing page, Souboj cukroví a popup over it, Keksář · Výsledky tabs; plan/spec
`docs/superpowers/*/2026-12-20-keksar-home*`), together with the results polish
(waiting twin cards, twins with Moje pořadí only, podium sized by area). Owner
chose to stop this iteration there and ship it; next adjustments go in a new round.

**Finále live (2026-12-19):** the owner ran the Supabase ALTER (checked from the
app's key: 21–28 duels accepted, 20 and 29 refused), then `finale` was merged
into `main` and pushed; owner checked it on their phone (looks good). Open with the owner: re-confirm "own picks first" with
the real rate (changes the list in 5–25 % of ballots, the podium in 0.5–2.4 %).

Owner's 8-step session plan: 1 git pull ✅ · 2 browser test + fixes ✅ ·
3 Vercel ✅ · 4 phone design review ✅ · 5 photos ✅ (2026-12-22, all 14) · 6 Supabase ✅ (2026-12-19: real votes, real family
ranking + twin, soft "already voted", progress on device, tap guard) ·
Keksář ✅ v1 + all texts (2026-12-19; fine-tune with the owner) · 7 real family names ✅ ·
8 final phone test + owner view to see results / clear test votes.
Check in with the owner between steps; after each step update this file, commit
and push to `main`.

- **Live site: https://cookie-duel.vercel.app** (Vercel account "kerolajna",
  Hobby/free plan; project `cookie-duel` imported from `karo-liina/cookie-duel`,
  preset "Other", no build). Every push to `main` redeploys automatically in
  ~1 min — no Vercel action needed. Verified 2026-12-18: public (no login
  wall), serves the same `index.html` as the repo.
- Vercel's "onboard your agent" prompt (install Vercel CLI + plugin + MCP
  globally) was deliberately **skipped**: this Mac is also the owner's work
  machine and it isn't needed for git-push deploys. If the new-project screen
  says "Cloning from GitHub", that's the wrong flow (makes a copy repo) — use
  vercel.com/new → GitHub → Import.
- **Step 4 done (2026-12-18):** Impeccable critique run (25/36; archive in
  `.impeccable/critique/`, git-ignored). Owner chose: keep cards stacked and
  protect the photo; fix all 5 issues. Done: photo space, results podium +
  twin up top, grammar-safe copy, darker muted text + 44px undo, SVG
  placeholders + "Letošní novinka" badge, background discs removed, visible
  snow. Then a full restyle from the owner's tree moodboard (see Visual style
  above). Owner checked it on their own phone (Samsung S24 FE): "looks nice,
  a good base to build further on". **Step 5 (photos) done 2026-12-22:** all 14
  cut-outs in the collage look.
- Open questions to remind the owner of when relevant: bigger cut-outs
  of Amaretti, Hvězdičky and Ořechové rožky (~800px). Keksář fine-tuning with the owner.

## Plan / next steps

1. ✅ Vercel connected (2026-12-18): https://cookie-duel.vercel.app, `main` is
   the production branch.
2. Owner reviews prototype on phone → design iteration.
3. Add real photos (owner uploads to repo, e.g. `photos/`; Claude optimises,
   renames, wires them in). Use compressed images (~800px wide, WebP/JPEG) so
   it loads fast on mobile data.
4. ✅ Supabase (2026-12-19) — see "Real votes" above. Still open (step 8):
   an owner-only way to see/clear results (for now: the dashboard).
5. ✅ Real name list for autocomplete (2026-12-19, 13 names).
6. Test run with 1–2 family members, then share the link (family group chat).

## Inspiration / references

- iRozhlas data team "Cukroví, or not?" — https://data.irozhlas.cz/cukrovi-or-not/
  (simple pairwise duel voting; the original inspiration).
- Pub Meeple Ranking Engine — https://www.pubmeeple.com/ranking-engine (tool
  used in previous years). Problems to avoid: no images (just a plate icon),
  confusing extra buttons (delete icons, Undo/Save), floating side buttons
  covering a duel card on mobile, tabbed navigation, results as a utilitarian
  table with decimal scores.
- Last year's (2025) results from Pub Meeple, 12 voters, for fun comparisons:
  1 Lískooříškové rožky, 2 Amaretti, 3 Pistáciové plněné kuličky,
  4 Kokosové stromečky, 5 Arašídové oválky, 6 Vanilkové rohlíčky,
  7 Išlské dortíčky, 8 Kakaové kuličky s whiskey a višněmi, 9 Perníky s povidlím,
  10 Košíčky s vlašskými ořechy a rumem, 11 Makové cukroví s citronovou polevou,
  12 Linecké cukroví.
