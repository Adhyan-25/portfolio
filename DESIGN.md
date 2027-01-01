---
name: Adhyan Negi Portfolio
description: A developer portfolio drawn as one pixel-art street, where every building is a project.
colors:
  paper: "#fbf0d3"
  surface: "#fff8e4"
  sand: "#f2dfac"
  ink: "#2a1a2e"
  muted-ink: "#5d4a5c"
  pine: "#17615b"
  gold: "#f6bf45"
  sky: ["#8ccabd", "#b9d9b4", "#ecdf9f", "#fbcb6a", "#f7a968"]
  evening: "#f0a79a"
  night: "#1d1431"
  night-ink: "#fbeecb"
typography:
  bitmap: "seven-row alphabet in src/components/sections/pixelFont.js"
  pixel: "'Jersey 15', Manrope, system-ui, sans-serif"
  body: "Manrope, system-ui, sans-serif"
  terminal: "ui-monospace, 'Cascadia Mono', 'SF Mono', Menlo, Consolas, monospace"
---

# Design system: Adhyan Negi portfolio

## The idea

The homepage is one street over one day. It opens in the morning light, with golden rooftops, and ends at night on the contact section. Each project has its own building, drawn from what the project does: APIGuard is a keep with a knight on watch, Halo is a hall under a ring of light, Halodive is a studio with an antenna, GuideHub is a library, MagicMarket is a market stall. The hero street is the navigation for the featured projects as well as the picture; the others are listed under More projects, as a short list without buildings on phones.

Spend decoration on the street. Keep text blocks, lists and case studies plain.

## Colour

All tokens live in [tokens.css](src/styles/tokens.css).

- **Paper, surface, sand** carry reading. **Ink** is a dark aubergine and draws every outline.
- **Gold** means "act here": primary buttons, the current nav item, a picked skill. Text on gold is always ink.
- **Pine** is the link and focus colour on paper. On pine, evening and night grounds, links and focus turn gold.
- **Sky** is five flat bands joined by a checkerboard dither, never a smooth gradient.
- Each project has a `hue` in its data file. It fills that project's panel, card and case-study header.
- Dark mode is the same street at night. `--dusk` mixes buildings into the night. Project panels turn night purple and the project's `hue` moves to its title.

## Type

- **Bitmap lettering** sets the name, section titles and project titles. Each word is one SVG path whose squares move away from the pointer. The real text stays available to assistive technology.
- **Jersey 15** ([OFL](public/fonts/OFL-Jersey-15.txt)) sets subheads, buttons, navigation and short facts, at about 1rem and up. It has one weight.
- **Manrope** ([OFL](public/fonts/OFL-Manrope.txt)) sets everything meant to be read. Prose caps near 60 characters.
- The system monospace stack belongs to the terminal and code.

Use sentence case. The bitmap alphabet is the only place for capitals.

## Shape

- No rounded corners and no soft shadows. Outlines are 4px ink (3px on phones) with one pixel missing at each corner: `box-shadow: var(--notch)`.
- Building art is measured in art pixels. Scale it only through `--px`.
- Section boundaries are a single ink line.

## Layout

- **Hero:** name, role, one sentence and two actions on the left; a preview window on the right; the street across the full width. On phones these stack and the street scrolls sideways.
- **Work:** the featured projects are full-width panels in their own colour. From 60rem wide and 42rem tall they stick and stack over each other; otherwise they flow normally. The other projects follow as cards.
- **Skills:** the list stays beside a small night street. Picking an underlined skill lights the projects whose `technologies` include it. Skills with no match are plain text.
- **Outside work:** five objects on one shelf.
- **My journey:** school to B.Tech, left to right, with the knight walking as the page scrolls.
- **Contact:** the street at night, all windows lit.
- **Phones (up to 48rem):** one centred column in [phone.css](src/styles/phone.css). Nothing is pinned over the text, tags are plain text, smaller projects drop their description, and a picked skill opens its projects inside its own group. Only the README and the journey path stay left-aligned.
- **Case study:** project colour and building in the header, then overview, README and the two neighbouring projects.

## Motion

- The loader is the night before: the pixel computer builds in 3D on a canvas while one building lights per 10%, then it flies into the header and night opens in a stepped circle. It plays once per session, and on reload.
- Changing theme is a sunset or sunrise: daylight is a stepped circle that closes onto the sun or opens from it, then the street's windows come on in turn.
- Featured buildings are 12-view Blender strips (`scripts/blender`). They turn with the scroll, and with the pointer on desktop.
- Ribbons, tilts, the running knight and other small effects live in `effects.css`. Phones skip the per-skill timelines.
- On arrival the name types on, copy comes from the left, the preview from the right, the sun rises and the buildings go up one by one.
- Lower blocks marked `data-reveal="left | right | drop"` slide in once, the first time they are reached. Nothing already on screen is hidden.
- Sprites and hovers use `steps()`. Large blocks use one short ease-out.
- The preview tour runs once through the featured projects, stops on any interaction, and has a pause button.
- Opening a project carries its screenshot into the case study with a view transition.
- With reduced motion there is no loader, tour, slide-in or scroll-linked movement, and all content is visible.

## Do

- Show screenshots whole.
- Give a new featured project a building in [buildings.js](src/components/city/buildings.js), its two rendered strips, and a light `hue` that ink text can sit on.
- Keep every visible focus outline: 3px, offset from the control.

## Don't

- Don't add a second decorative scene that competes with the street.
- Don't use Jersey 15 for paragraphs.
- Don't put facts on the page that are not in `src/data`.
