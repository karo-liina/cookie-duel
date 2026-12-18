---
name: Souboj cukroví
description: A family cookie-duel vote dressed as the owner's own Christmas tree; eucalyptus, red berries, gloss chrome.
colors:
  eucalyptus-ground: "#e5ece7"
  porcelain-white: "#ffffff"
  eucalyptus-ink: "#24392f"
  sage-muted: "#46604f"
  berry-red: "#c41f2e"
  berry-red-deep: "#9c1623"
  eucalyptus-leaf: "#8fae9c"
  twig-brown: "#7b6a4f"
  glassor-mint: "#cfe6df"
  frost-line: "#d0dcd3"
typography:
  display:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.01em"
    fontFeature: "lnum, tnum"
  headline:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "27px"
    fontWeight: 700
    lineHeight: 1.15
    fontFeature: "lnum, tnum"
  name-display:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "24px"
    fontWeight: 700
  card-name:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.2
rounded:
  thumb: "10px"
  list: "14px"
  field: "16px"
  button: "18px"
  card: "20px"
  pill: "99px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "12px"
  page-x: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.berry-red}"
    textColor: "{colors.porcelain-white}"
    typography: "{typography.card-name}"
    rounded: "{rounded.button}"
    padding: "18px"
    width: "100%"
  button-primary-hover:
    backgroundColor: "{colors.berry-red-deep}"
  button-secondary:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.button}"
    padding: "18px"
  input-name:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.field}"
    padding: "16px 18px"
  duel-card:
    backgroundColor: "{colors.porcelain-white}"
    rounded: "{rounded.card}"
  toggle:
    backgroundColor: "{colors.frost-line}"
    textColor: "{colors.sage-muted}"
    rounded: "{rounded.list}"
    height: "48px"
  twin-card:
    backgroundColor: "{colors.glassor-mint}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.card}"
    padding: "18px 20px"
  novinka-pill:
    backgroundColor: "{colors.glassor-mint}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.pill}"
    padding: "5px 11px"
---

# Design System: Souboj cukroví

## Overview

**Creative North Star: "Eukalyptus a jeřabiny" (the owner's own Christmas tree)**

The app is dressed like the owner's Christmas tree: a pale eucalyptus-grey room, sprigs of eucalyptus, red berries, a few pieces of gloss chrome and matte mint glass. Taken from the owner's own moodboard, it replaces both the earlier cream-and-Georgia look and the cibulák look.

The cookies stay the heroes. Photos sit in thick white porcelain rims and take most of the screen. The decoration is a small set of drawn objects that each carry meaning: the berry twig shows progress, the berry "nebo" divides the two choices, the medals and striped bow crown the winners. Everything is light, calm and legible for a grandmother on a phone in a chat app's browser. The owner rejected kitsch, dark and moody screens, and Santa, reindeer and candy canes.

**Key Characteristics:**
- Pale eucalyptus ground, deep eucalyptus ink, berry red used rarely and always meaningfully.
- Ripening berry twig: 21 berries, one turns red with each vote.
- White porcelain rims around every picture, with soft eucalyptus-tinted shadows.
- Gloss on berries and chrome only, never glitter; mint is matte.
- Brygada 1918 serif headings over Atkinson Hyperlegible Next text, large sizes throughout.

## Colors

Cool eucalyptus neutrals with one warm voice (berry red) and two quiet ornaments (chrome and mint).

### Primary
- **Berry Red** (berry-red): the only call to action and the only "you chose this" signal: the main button, the picked card's rim, the "nebo" berry, ripe berries on the twig, the #1 medal, the stripes on the #1 bow, falling berries in the celebration. Also the text caret.
- **Deep Berry** (berry-red-deep): button hover, berry and bow outlines.

### Secondary
- **Eucalyptus Leaf** (eucalyptus-leaf): twig leaves and the two leaves on the "nebo" berry.
- **Twig Brown** (twig-brown): the twig stem only.

### Tertiary
- **Glassor Mint** (glassor-mint): matte. Taste-twin card, "Letošní novinka" pill, #3 medal.
- **Gloss Chrome** (gradient, see sidecar): #2 medal and the 6-point stars in the celebration. A light silver gradient with a highlight band, never a flat grey.

### Neutral
- **Eucalyptus Ground** (eucalyptus-ground): the page.
- **Porcelain White** (porcelain-white): picture rims, input, list rows, opposite card, active toggle half.
- **Eucalyptus Ink** (eucalyptus-ink): all main text and the focus outline.
- **Sage Muted** (sage-muted): secondary text, undo link, list positions; at least 5:1 on ground, white and the toggle track.
- **Frost Line** (frost-line): the toggle track.

### Named Rules
**The One Berry Rule.** Red means "choice or action" (or a ripe berry, which is a choice made). Nothing decorative or informational turns red.

**The Gloss Not Glitter Rule.** Shine is a smooth highlight (a gradient or an inset light), as on a glass bauble or a polished berry. No sparkle textures, no glitter, no shimmer animation.

## Typography

**Display Font:** Brygada 1918 (with Georgia), weights 500–700, self-hosted
**Body Font:** Atkinson Hyperlegible Next (with the system sans), weights 400–700, self-hosted

**Character:** a warm, slightly old-fashioned Czech-friendly serif for the few big words, and a very legible sans built for low vision for everything people read or tap. Both are loaded with Czech accents (latin-ext).

### Hierarchy
- **Display** (700, 36px, 1.08): screen titles ("Souboj cukroví 2026", "Hotovo!"), centred and balanced.
- **Headline** (700, 27px, 1.15): the duel question.
- **Name display** (700, 32px, 1.15): a person's name on the twin and opposite cards, standing alone on its own line.
- **Title** (700, 24px): section heading ("Další místa").
- **Card name** (700, 21px, 1.2, sans): cookie names on pictures and button labels.
- **Body** (400, 19px, 1.5): intro text. Fields use 20px; secondary notes 15–17px. Nothing below 15px.
- **Label** (700, 17px): duel count, toggle, card labels.

### Named Rules
**The Lining Figures Rule.** Numbers are always regular lining and equal-width (counts, medals, places, percentages). Brygada defaults to old-style figures, so this setting has to come after any font shorthand that would reset it.

**The Names Stand Alone Rule.** A person's name always gets its own line, never sits inside a sentence (Czech grammar would change its ending).

## Layout

One column, at most 520px wide on phones, padded 16px at the sides (14px at the top), with the safe area added at the bottom. Every screen is a single vertical stack, with no navigation.

- **Duel:** count, full-width twig, question, then two picture cards that split the remaining height. A card is never flatter than about 1.8:1; if that won't fit, the page scrolls a little rather than squashing the photo. The "nebo" berry overlaps both cards; the undo link sits below them, where the thumb reaches.
- **Results:** ripe twig, title, toggle, podium (#1 full width at 16:9, #2 and #3 side by side as squares, with smaller 15px names so the picture stays visible), twin card, opposite card, places 4–14 as compact rows.
- **Short screens** (height up to 620px): smaller question, rims and "nebo", tighter top padding, so the cards keep their space.
- **Wide screens** (from 700px): the column widens to 860px, the cards sit side by side at 4:3, and the count and twig are centred at 560px.

## Elevation & Depth

Light and physical: objects sit on a table. Shadows are soft, double-layered and tinted eucalyptus (never black), and red objects get a red-tinted shadow. Depth only ever says "this is a thing you can hold or tap".

### Shadow Vocabulary
- **Porcelain card** (`0 2px 3px rgba(30,52,40,.14), 0 10px 22px rgba(30,52,40,.12)`): duel cards; the podium uses a slightly lighter version.
- **Berry lift** (`0 2px 3px rgba(110,15,25,.25), 0 8px 18px rgba(196,31,46,.22)`): the main button; the picked card gets a stronger version.
- **Small object** (`0 2px 5px rgba(30,52,40,.2–.28)`): medals, novinka pill, bow (as a drop shadow).
- **Dropdown** (`0 2px 4px rgba(30,52,40,.1), 0 10px 26px rgba(30,52,40,.16)`): name suggestions.
- **Berry gloss** (inset white highlight on the upper left): the "nebo" berry and the #1 medal.

### Named Rules
**The Tinted Shadow Rule.** Shadows take the colour of what casts them (eucalyptus or berry), never neutral black or grey.

## Shapes

Soft, rounded and object-like. Containers have generous rounded corners (20px for cards, 18px for buttons and podium, 16px for the field, 14px for list rows and the toggle, 10px for thumbnails). Pictures sit inside a 6px white rim (5px on podium and short screens), with the photo's own corner 6px tighter so the rim looks even. Berries, medals and the "nebo" are perfect circles; leaves are small ellipses. The novinka pill is fully round.

## Components

### Buttons
- **Primary:** full-width berry-red slab, white 21px bold label, 18px padding, berry lift shadow. Hover darkens to deep berry; press shrinks to 98%. Disabled: frost green-grey with muted text, no shadow.
- **Secondary:** white with a 2px ink inset outline; hover goes faintly green.
- **Undo link:** muted bold text with a soft underline and a drawn back-arrow, at least 44px tall, hidden (keeps its space) when there is nothing to undo.

### Inputs / Fields
- **Name field:** white, 16px radius, 2px sage border `#789482` (3.3:1 on white, enough for a field outline), 20px text, red caret. Focus turns the border ink. Suggestions open in a white floating list with 19px rows.

### Toggle
A two-way switch on a frost-line track; the active half is a raised white pill with ink text, the other half muted.

### Cards / Containers
- **Duel card:** the whole card is the photo in a porcelain rim; the cookie name sits at the bottom in white over a dark eucalyptus fade. Picked: red rim, grows to 102%, berry shadow. The other card fades to 40%.
- **Twin card:** matte mint, centred: label, big serif name, "shoda X %". **Opposite card:** the same in white.
- **Rank row:** white, 54px minimum, position number in serif, 42px thumbnail, bold name.

### Ripening Twig (signature)
A drawn eucalyptus twig with one berry per duel: unripe berries are white with a sage outline, ripe ones berry red with a white highlight. Each vote pops the next berry (scales up and settles, 0.5s). The twig is as wide as its berry count. Welcome shows a short fully ripe sprig (9 berries); results are crowned by the full ripe twig of 21.

### "Nebo" Berry
A glossy red berry (radial gradient plus inset highlight) with "nebo" in white serif and two leaves on top, ringed by the ground colour so it reads as sitting between the cards. Its size is set by its text size, so berry, leaves and ring scale together.

### Medals and Bow
Round medals on the podium: #1 glossy berry red with white numeral, #2 gloss chrome, #3 matte mint, ink numerals. #1 is larger (44px vs 36px) and wears a red-and-white striped bow (owner's moodboard stripes) in its top corner.

### Celebration
On reaching results, about 32 small gloss-chrome six-point stars and red berries drift down behind the content (never over it), then remove themselves.

### Motion
Calm and quick, easing `cubic-bezier(.2,.8,.2,1)`: screens fade up 6px, the berry pops, cards press and grow, and switching "Moje / Rodinné" slides each cookie to its new place. With reduced motion turned on, the celebration, screen fade, berry pop and reranking slide are all switched off.

## Do's and Don'ts

### Do:
- **Do** keep berry red for choice and action only (One Berry Rule).
- **Do** put every cookie picture in a white porcelain rim with a tinted soft shadow.
- **Do** show progress and completion with the berry twig, not bars or percentages.
- **Do** use chrome as a smooth silver gradient with a highlight band, and mint as a flat matte fill.
- **Do** keep text at 15px or larger (most 17–21px), tap targets at 44px or larger, and figures lining.
- **Do** keep decorations behind content and out of the photos' way.

### Don't:
- **Don't** use glitter, sparkle textures or shimmer; gloss only.
- **Don't** use Santa, reindeer or candy canes; red-and-white stripes stay a small accent (like the bow), never a large fill or a cane.
- **Don't** go dark or moody, or childish and kitsch.
- **Don't** use neutral black or grey shadows.
- **Don't** put a person's name inside a sentence.
