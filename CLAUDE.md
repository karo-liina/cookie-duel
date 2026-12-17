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
   personal ranking) and "chuťový protipól" (taste opposite). Owner has not yet
   confirmed whether the taste opposite stays (might be too cheeky).
6. Must be **dead simple for grandma** (smartphone + Facebook level). Big tap
   targets, nothing extra on screen, no navigation tabs.

## Voting method

- 14 cookies → 91 possible pairs; each voter gets **21 duels** so that **every
  cookie appears exactly 3 times**, no pair repeats, and no cookie appears in
  two consecutive duels (`makeSchedule()` in `index.html`).
- Optional "keep going / more duels" for enthusiasts — idea, not built.
- Ranking: **Bradley–Terry** scores with a light prior (half a virtual win vs.
  an average cookie) — used for both personal and family rankings.
- Taste twin: **Spearman correlation** between personal score vectors, shown
  as "shoda X %" ((r+1)*50).

## Current state (prototype)

- `index.html` — single self-contained file (HTML+CSS+JS, no build step, no
  dependencies). Three screens: welcome/name → duels → results.
- Works offline, **does not save votes yet**. Family ranking and taste twin use
  **fake demo voters** (`fakeVoters`), and the name list `FAMILY` is placeholder.
- Cookie images are placeholders: colour gradient + emoji per cookie
  ("fotka bude doplněna"). Cards use a 16:9 photo area on mobile, 4:3 on desktop.
- Visual style: cream background, Christmas red `#b3262d`, dark green
  `#2f5d3a`, gold accent, Georgia serif headings, snow animation on results.
  **Owner has not yet reviewed the prototype** (no browser was available in the
  first session) — get their feedback on look, card size on phone (both cards
  should fit without scrolling), and photo crop.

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

Owner has photos of most from previous years; **3 are new** and get
placeholders until the owner provides photos (**by Dec 21 at the latest**).
Not yet known which 3 are new (two rows in the owner's list were flagged:
Makové formičkové cukroví, Ořechové rožky — unconfirmed meaning).
Open question: add a one-line description under each name (e.g. ingredients)?

## Plan / next steps

1. Owner connects Vercel to this repo (dashboard → Add New → Project → Import
   `cookie-duel`, preset "Other", Deploy). `main` is the production branch.
2. Owner reviews prototype on phone → design iteration.
3. Add real photos (owner uploads to repo, e.g. `photos/`; Claude optimises,
   renames, wires them in). Use compressed images (~800px wide, WebP/JPEG) so
   it loads fast on mobile data.
4. Supabase (free tier, owner's personal account): table for voters and votes;
   save each duel result; compute family ranking + taste twin from real data.
   Keep it simple — the Supabase anon key in the frontend + row-level security
   allowing insert/select is fine for a family app. Consider an owner-only way
   to see/clear results.
5. Real name list for autocomplete (owner to provide; ~12 voters).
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
