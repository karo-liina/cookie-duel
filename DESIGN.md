---
name: Souboj cukroví
description: A Czech Christmas table for a family cookie vote, betlém print colours on frost-blue paper with a cibulák plate rim.
colors:
  vermilion: "#c8402a"
  vermilion-deep: "#a3321f"
  prussian-ink: "#1c3557"
  slate-ink: "#3f5674"
  frost-paper: "#dde9f1"
  porcelain-white: "#ffffff"
  frost-line: "#c5d6e3"
  field-stroke: "#b4c8d8"
  frost-tint: "#eef4f8"
  cibulak-cobalt: "#2f5aa8"
  fir: "#2e6a4c"
  ochre: "#e3a234"
  medal-silver: "#d3dde6"
  medal-bronze: "#dca57e"
typography:
  display:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "36px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.01em"
    fontFeature: "lnum, tnum"
  headline:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1.15
    fontFeature: "lnum, tnum"
  title:
    fontFamily: "Vollkorn, Georgia, serif"
    fontSize: "24px"
    fontWeight: 800
    fontFeature: "lnum, tnum"
  body:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 700
rounded:
  thumb: "10px"
  row: "14px"
  field: "16px"
  button: "18px"
  card: "20px"
  pill: "99px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.porcelain-white}"
    rounded: "{rounded.button}"
    padding: "18px"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-deep}"
  button-secondary:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.prussian-ink}"
    rounded: "{rounded.button}"
    padding: "18px"
  input-name:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.prussian-ink}"
    rounded: "{rounded.field}"
    padding: "16px 18px"
  duel-card:
    backgroundColor: "{colors.porcelain-white}"
    rounded: "{rounded.card}"
  nebo-seal:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.porcelain-white}"
    size: "3.3em"
  novinka-badge:
    backgroundColor: "{colors.ochre}"
    textColor: "{colors.prussian-ink}"
    rounded: "{rounded.pill}"
    padding: "5px 11px"
  toggle-track:
    backgroundColor: "{colors.frost-line}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.row}"
    height: "48px"
  toggle-on:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.prussian-ink}"
  twin-card:
    backgroundColor: "{colors.fir}"
    textColor: "{colors.porcelain-white}"
    rounded: "{rounded.card}"
    padding: "18px 20px"
  rank-row:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.prussian-ink}"
    rounded: "{rounded.row}"
    height: "54px"
---

# Design System: Souboj cukroví

## Overview

**Creative North Star: "The Christmas Table"**

The app looks like a Czech family Christmas table: cookies served on a cibulák plate (the cobalt-blue onion porcelain), printed in the flat colours of a paper betlém, on cool frost-blue paper. It is deliberately not cream, not Georgia, not red-and-green festive. The cookies are the heroes; everything else is quiet paper and ink.

Colour is flat. One bright colour, vermilion, carries one meaning: your choice, and the thing to tap next. The porcelain rim is the signature, a thin white strip with a soft cobalt onion-and-flower repeat across the top of every screen. Type is a heavy, warm book serif for headings and a very legible sans for everything people read, sized for grandparents.

Confirmed rejections from the owner: too childish or kitsch, too dark or moody, and imported Christmas (Santa, reindeer, candy canes). This is a Czech Christmas.

**Key Characteristics:**
- Frost-blue paper ground, Prussian-blue ink, white porcelain surfaces.
- Vermilion only for choosing and acting.
- Cibulák plate rim along the top, repeated once as a divider on results.
- Photos sit inside a white die-cut rim with a soft paper shadow.
- Big type (body 19px, never under 15px) and tap targets of 44px or more.

## Colors

Betlém print colours on cold paper: one hot accent, two supporting folk colours, and blue-tinted neutrals.

### Primary
- **Vermilion**: the primary button, the "nebo" seal between duel cards, the border of the card you just picked, the text caret, and text selection. Its darker step (**Vermilion Deep**) is the button's hover.

### Secondary
- **Fir**: the taste-twin card only, with white text. Used sparingly.

### Tertiary
- **Ochre**: the "Letošní novinka" badge, the gold medal, and the falling stars in the results celebration. Always with Prussian-ink text, never white.
- **Medal Silver** and **Medal Bronze**: second and third place medals, nowhere else.
- **Cibulák Cobalt**: lives only inside the porcelain rim pattern, at reduced opacity (55%).

### Neutral
- **Prussian Ink**: all text, headings, the progress fill, focus rings, the secondary button outline.
- **Slate Ink**: secondary text (hints, notes, rank numbers, undo link, inactive toggle). At least 5:1 on frost paper, white and the toggle track.
- **Frost Paper**: the page ground, and the gap ring around the "nebo" seal.
- **Porcelain White**: cards, rows, the input, the rim strip.
- **Frost Line**: toggle track and progress outline. **Field Stroke**: the input's resting border. **Frost Tint**: hover wash on white rows and the secondary button.

### Named Rules
**The One Meaning Rule.** Vermilion means "your choice / tap here". Never use it for decoration, headings, badges or warnings.

**The Flat Print Rule.** Colours are flat fills. The only gradient is the dark fade behind cookie names on photos, there for legibility.

## Typography

**Display Font:** Vollkorn, weights 700 to 900 (with Georgia)
**Body Font:** Atkinson Hyperlegible Next, weights 400 to 700 (with the system sans)

Both are self-hosted (latin and latin-ext, so Czech letters render in the real font).

**Character:** Vollkorn heavy is warm and bookish, like a printed Christmas card; Atkinson is plain and extremely readable for older eyes.

### Hierarchy
- **Display** (Vollkorn 800, 36px, 1.08): screen titles ("Souboj cukroví 2026", "Hotovo!"), centred, balanced.
- **Headline** (Vollkorn 800, 26px, 1.15): the duel question. 22px on short screens.
- **Title** (Vollkorn 800, 24px): section headings on results. The twin's name uses Vollkorn 800 at 32px; medals, rank numbers and the "nebo" seal also use Vollkorn.
- **Body** (Atkinson 400, 19px, 1.5): lead text. Inputs and suggestions 19 to 20px.
- **Label** (Atkinson 700, 17px): counter, toggle, twin labels. Cookie names on photos are Atkinson 700 at 21px (17px on small podium cards, 23px for first place). Smallest text is 15px (badge, demo note).

### Named Rules
**The Lining Figures Rule.** Vollkorn defaults to old-style numbers (its 1 looks like an I). Every Vollkorn element must force lining, tabular figures, set after any `font:` shorthand that would reset it.

**The Two Voices Rule.** Vollkorn speaks (titles, question, seal, numbers, the twin's name); Atkinson does all the reading and all the buttons.

## Layout

One centred column, 520px max on phones, with 16px side padding and the safe-area inset at the bottom. One thing per screen, no navigation.

On the duel screen the two cards share the leftover height, stacked, but never get flatter than about 1.8:1; if a small phone with big text cannot fit that, the page scrolls a little rather than squashing the photo. From 700px wide the column grows to 860px and the cards sit side by side at 4:3 with the seal between them.

A short-screen rule (height 620px or less, e.g. iPhone SE with Safari bars) thins the rim to 26px, shrinks the question to 22px and the seal to 15px base, and tightens margins so the cards keep their space.

Spacing is loose and generous: 6 and 10px inside lists and grids, 16px page padding, 24px between form blocks, 32px before a new section.

## Elevation & Depth

Paper on paper. Depth comes from soft, two-layer shadows tinted with Prussian ink, like cut paper lifted slightly off a table. Nothing floats high; nothing has a hard offset.

### Shadow Vocabulary
- **Rim** (`0 1px 2px rgba(28,53,87,.12), 0 3px 8px rgba(28,53,87,.08)`): the porcelain strip and the active toggle.
- **Card** (`0 2px 3px rgba(28,53,87,.14), 0 10px 22px rgba(28,53,87,.12)`): duel cards; podium cards slightly lighter.
- **Picked** (`0 3px 5px rgba(120,30,15,.2), 0 14px 28px rgba(200,64,42,.24)`): the chosen card, warmed with vermilion.
- **Action** (`0 2px 3px rgba(120,30,15,.25), 0 8px 18px rgba(200,64,42,.22)`): the primary button.
- **Pop** (`0 2px 4px rgba(28,53,87,.1), 0 10px 26px rgba(28,53,87,.16)`): the name suggestion list, the highest thing in the app.

### Named Rules
**The Paper Shadow Rule.** Shadows are soft, blurred and ink-tinted. Warm (vermilion-tinted) shadows only under vermilion things.

## Shapes

Generously rounded, friendly but not bubbly: 20px on cards, 18px on buttons, 16px on the input, 14px on rows and the toggle, 10px on thumbnails. Badges and progress are full pills; the "nebo" seal and medals are circles.

Photos are "die-cut": a white porcelain border (6px, 5px on podium and short screens) around an inner photo with a slightly smaller radius (14px), so every picture looks set into a white plate.

## Components

### Buttons
Big, full-width and unmistakable.
- **Shape:** gently rounded (18px), full width, 21px bold Atkinson, 18px padding.
- **Primary:** vermilion with white text and the Action shadow. One per screen.
- **Hover / Focus / Active:** hover darkens to Vermilion Deep; press shrinks to 98%; focus is a 3px Prussian-ink outline, 3px offset (used everywhere).
- **Disabled:** pale blue-grey fill with slate text, no shadow.
- **Secondary:** white with a 2px inset Prussian-ink outline; hover washes to frost tint.
- **Undo link:** slate, bold 18px, underlined, with a drawn return-arrow icon; at least 44px tall, placed under the cards for thumb reach; hidden on the first duel.

### Inputs / Fields
- **Style:** white, 2px field-stroke border, 16px radius, 20px text, vermilion caret.
- **Focus:** border turns Prussian ink.
- **Suggestions:** a white list (14px radius, Pop shadow) under the field; rows 19px, frost-tint on hover.

### Toggle (Moje / Rodinné pořadí)
A two-way switch, not tabs: a frost-line track holding two 48px buttons; the active one is white with the Rim shadow and ink text. Switching slides every podium card and list row from its old place to its new one (520ms, ease-out), so people can watch cookies change rank.

### Duel card (signature)
The whole card is the cookie photo (object-fit: cover) inside the white die-cut rim. The cookie name sits on the photo, white bold over a dark Prussian fade. Press shrinks to 98%; when picked, the rim turns vermilion and the card grows to 102% while the other fades to 40%, then the next duel arrives after about 0.4s.

### "Nebo" seal (signature)
A round vermilion seal with "nebo" in white Vollkorn 800, pressed between the two cards and overlapping both, with a frost-paper ring so it reads as cut out. Sized in em (3.3em on an 18px base) so it scales with the text setting.

### Cibulák rim (signature)
A white porcelain strip, 36px tall, across the top of the app, carrying a cobalt onion, flower and tendril repeat at 55% opacity between thin double lines. It is a drawn SVG tile repeated to fit. On results it appears once more as a rounded divider before "Další místa".

### Badges and medals
- **Letošní novinka:** ochre pill, ink text, 15px bold, top-left of the photo.
- **Medals:** circles (36px, 44px for first) in ochre, silver and bronze, with Vollkorn numbers in ink.

### Cards / Containers
- **Podium:** first place full width at 16:9, second and third side by side at 4:3, all die-cut.
- **Twin cards:** taste twin on fir with white text; taste opposite on white with ink text. Label on one line, the name alone in large Vollkorn on its own line (Czech names are never placed inside a sentence), match percentage below.
- **Rank rows:** white, 14px radius, at least 54px tall: Vollkorn place number, 42px thumbnail, bold name.

### Motion
Screens fade up 6px over 0.35s; the progress bar eases to its new width. Results open with a short shower of drawn white snowflakes and small ochre stars. With reduced motion on, the snow, screen fade and rank sliding are all switched off.

## Do's and Don'ts

### Do:
- **Do** keep vermilion for the choice and the action: primary button, "nebo" seal, picked card.
- **Do** put every photo inside the white die-cut rim (6px border, 20px outer, 14px inner radius).
- **Do** force lining figures on anything set in Vollkorn.
- **Do** keep text at 15px or larger (body 19px) and tap targets at 44px or larger.
- **Do** use the cibulák rim as the one ornament: top of the screen, plus at most one divider.
- **Do** keep shadows soft and ink-tinted.

### Don't:
- **Don't** add gradients other than the name fade on photos.
- **Don't** go back to cream backgrounds or Georgia headings; that look was rejected as generic.
- **Don't** use Santa, reindeer, candy canes or other imported Christmas imagery; the owner rejected it.
- **Don't** make it childish or kitsch, or dark and moody.
- **Don't** use vermilion for headings, decoration, badges or warnings.
- **Don't** put a person's name inside a sentence; it always stands alone on its own line.
