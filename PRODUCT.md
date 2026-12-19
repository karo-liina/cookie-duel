# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

About 12 family members and friends of the owner, aged from teens to grandparents.
They use it on their own phones (mostly opened from the family group chat:
Messenger or WhatsApp in-app browser), over the Christmas holidays, often at the
table or on the sofa while tasting the cookies the owner baked and gifted them.
The least technical user is a grandmother at "smartphone + Facebook" level.
Their job: tap the better of two cookies 21 times, then see their own ranking and
how the family ranks them.

## Product Purpose

"Souboj cukroví" turns the owner's yearly gift of ~14 kinds of Christmas cookies
into a playful family vote. It replaces a clumsy generic ranking tool used in
previous years. Success = everyone finishes the 21 duels without help, and the
results spark conversation on the spot ("you liked the amaretti more than the
rohlíčky?!").

## Positioning

It is about *these* cookies, baked by one person, tasted by one family, this
year. Forced head-to-head choices (no skipping, no ties) make it a game, not a
survey. Results are personal (my ranking, my taste twin) and collective (the
family ranking, updated live).

## Operating Context

- Opened from a link in a family group chat, on a phone, in an in-app browser.
- Used once per person, during family visits spread over the holidays, so
  results must appear immediately after voting.
- Played next to the actual cookie boxes; people taste, then tap.

## Capabilities and Constraints

- Czech only UI. Names must never be inflected inside sentences (Czech declines
  names; free nicknames make that impossible): a name always stands alone.
- Three screens: welcome/name → 21 duels → results (my / family toggle, podium,
  taste twin, taste opposite, the full ranking of all 14).
- Every duel is a forced choice; undo of the last choice exists for mis-taps.
- Single static `index.html`, no build step, deployed on Vercel; votes will be
  stored in Supabase (free tier). Must load fast on mobile data.
- Real cookie photos (owner's, ~3:2) replace placeholders; 3 cookies are new
  this year and get a "Letošní novinka" badge.
- Deadline: shareable before Christmas 2026 (Dec 22–23).

## Brand Commitments

- Christmassy and homemade; personal, non-commercial, family humour.
- The owner is a designer and makes the visual decisions.
- Visual foundation (owner's decision, 2026-12-18): the owner's own Christmas-tree
  moodboard: red-and-white stripes as an accent, gloss chrome/silver (never glitter),
  red berries, eucalyptus leaves, matte mint glass (Glassor).

## Evidence on Hand

- The 14 cookie names for 2026 (in CLAUDE.md).
- Owner's own cookie photos from previous years (to be added to `photos/`).
- Last year's family results (2025) for fun comparisons.
- No real voter data yet; the family ranking is demo data until Supabase.

## Product Principles

1. Grandma-simple: big tap targets, one thing per screen, no navigation.
2. The cookies are the heroes: photos get the space, chrome stays out of the way.
3. Forced choice is the fun: never offer an escape hatch from a duel.
4. Results are a conversation starter, not a report: no decimals, no tables.

## Accessibility & Inclusion

Older users: text ≥ 16px (most 18–20px), contrast ≥ 4.5:1, tap targets ≥ 44px,
works with enlarged system text, respects reduced motion.
