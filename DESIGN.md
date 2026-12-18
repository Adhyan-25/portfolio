---
name: Adhyan Negi Portfolio
description: A developer portfolio with an editorial index and blueprint details.
colors:
  ochre: "#86651f"
  ochre-ink: "#fffaf0"
  amber: "#e4ba65"
  amber-ink: "#292215"
  amber-focus: "#f0c96f"
  deep-surface: "#33291d"
  deep-surface-ink: "#f7f1e2"
  deep-surface-line: "rgb(201 162 74 / 38%)"
  warm-paper: "#f0e8d6"
  warm-surface: "#f7f1e2"
  warm-inset: "#d6c8a6"
  warm-rule: "#c9bea3"
  ink: "#24241d"
  muted-ink: "#5d5545"
  umber: "#1d1811"
  umber-surface: "#282118"
  umber-inset: "#352b1f"
  umber-rule: "#514331"
  light-ink: "#f2ead8"
  muted-light-ink: "#c3b99f"
  warning-ochre: "#86651f"
  warning-amber: "#efbf6b"
typography:
  display:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontWeight: 800
    lineHeight: 0.99
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  project-title:
    fontFamily: "Manrope, system-ui, sans-serif"
    lineHeight: 1.13
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.65
  action:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "0.91rem"
    fontWeight: 800
  terminal:
    fontFamily: "ui-monospace, 'Cascadia Mono', 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.9rem"
    lineHeight: 1.6
  key:
    fontFamily: "ui-monospace, 'Cascadia Mono', 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.78rem"
rounded:
  radius: "0.35rem"
spacing:
  grid-gap: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.ochre}"
    textColor: "{colors.ochre-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.radius}"
    padding: "0.45rem 0.9rem"
  button-primary-dark:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.radius}"
    padding: "0.45rem 0.9rem"
  navigation:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.muted-ink}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ochre}"
    rounded: "{rounded.radius}"
    padding: "0.15rem 0.65rem"
  palette-input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    padding: "0.6rem 0.9rem"
  work-card:
    textColor: "{colors.ink}"
    typography: "{typography.project-title}"
  featured-project-preview:
    backgroundColor: "#f8f5ee"
  terminal:
    backgroundColor: "{colors.warm-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.terminal}"
---

# Design System: Adhyan Negi Portfolio

## Overview

**Creative North Star** · The Blueprint Portfolio

The portfolio is designed in Experience mode. The homepage introduces Adhyan with interactive previews of published projects and leads directly to the work. The project interfaces supply the color and detail in the gallery and case studies.

The hero and Selected Work use standalone Mac-style windows with no surrounding mat. Contact uses a deep warm surface. Search and terminal controls stay in the header.

**Key Characteristics**

- Manrope headlines and generous reading space
- Parchment and ink in light mode, umber and amber in dark mode
- Shared grid, fine rules, and squared-off frames
- Actual project interfaces in the gallery and case studies

### Asset sources

- The WebP covers capture the deployed interfaces for [Halo](https://halo-adhyan-25.vercel.app), [APIGuard](https://apiguard-adhyan-25.vercel.app/?theme=light), [MagicMarket](https://magicmarket-app.vercel.app), and [GuideHub](https://guidehub-app.vercel.app). The demo links and cover descriptions are also recorded in [the project data](src/data/projects.js).
- The 1200 × 630 [social preview](public/social-preview-projects-v13.png) uses the warm illustrated design with a pixel knight, golden halo, and project cards.
- Manrope is [self-hosted](public/fonts/manrope.woff2) under the [SIL Open Font License](public/fonts/OFL-Manrope.txt).

## Colors

Warm parchment and ochre lead in light mode. Deep umber and amber carry the same hierarchy in dark mode.

### Primary

- **Ochre** and **Amber** mark links, primary actions, and current navigation in light and dark mode. Light mode shares its accent with focus; dark mode uses a brighter amber focus color.
- **Deep Surface**, **Deep Surface Ink**, and **Deep Surface Line** give Contact its own warm contrast.

### Secondary

- Standalone project windows add only a neutral titlebar and border; the screenshots keep their original colors.
- **Warning Ochre** and **Warning Amber** color terminal errors in their respective themes.

### Neutral

- **Warm Paper** and **Deep Umber** set the page and header ground. The corresponding surface values distinguish the project gallery and alternate sections, while the inset values mark the case-study lead and selected controls.
- **Ink** and **Light Ink** carry titles and essential content. Muted inks carry summaries, descriptions, and inactive navigation. The theme's rule color separates sections and rows.

**The Blueprint Rule.** Let project screenshots supply their own color and use the theme accent for shared controls and links.

## Typography

Manrope covers headings, copy, navigation, and actions. The hero name is the exception: a crisp seven-row pixel lettering with its full accessible name preserved. The system monospace stack covers terminal output and keycaps.

- **Display** sets the homepage name (weight 800, line height 0.99, tracking −0.04em). At wide sizes it follows `clamp(4.6rem, 8.2vw, 6rem)` and wraps within a 7.4ch measure. At 42rem and below it follows `clamp(2.85rem, 12vw, 5rem)` with a line height of 1 and fills the column.
- **Headline** sets gallery and editorial section headings (`clamp(2.6rem, 6.1vw, 6rem)`, weight 800, line height 1, tracking −0.04em).
- **Project title** uses a compact line height of 1.13 and tracking of −0.04em on gallery cards. In the wide story, chapter titles scale to 4.75rem. Inline cards scale to 2.5rem.
- **Body** defaults to 1rem with a line height of 1.65. Editorial prose caps at 67ch, and project introductions cap at 68ch.
- **Actions** use 0.91rem at weight 800. Terminal output uses 0.9rem with a line height of 1.6. Keycaps use the same monospace family at 0.78rem.

## Layout

The shared container caps at 100rem. Its inline gutter scales with `clamp(1.25rem, 5vw, 5.5rem)`. Twelve-column groups use a 1.5rem column gap, and section padding scales with `clamp(4rem, 8vw, 8rem)`.

At wide sizes the hero splits 6/6 between the introduction and project previews. Editorial sections split 5/7 between a heading and its content. On wide, motion-enabled screens, the project story pairs four consecutive chapters with a pinned preview that changes at the reading line. Smaller screens and reduced-motion mode keep the covers in the document flow. The archive opens beneath the story. A reading rail, sticky at desktop sizes, tracks progress through six homepage chapters: Intro, Work, About, Skills, Education, and Contact.

At 53rem the header switches to its menu treatment and editorial sections and case-study leads stack. The hero also stacks in portrait orientation through that range. Below 61rem, the story uses inline covers, and at 42rem the hero stacks in either orientation. At 48rem the sticky header height drops from 4.5rem to 4rem. Skills and Education use scroll-reveal cards, with card content stacked at narrow widths.

## Elevation & Depth

Paper tones, inset surfaces, and one-pixel rules establish most of the hierarchy. Project screenshots sit inside lightly elevated Mac-style windows, without a second frame or colored mat.

- **Selected Work window shadow** `0 0.75rem 1.6rem rgb(29 22 14 / 18%)` adds definition around the window frame.
- **Case-study cover shadow** `0 0.75rem 1.75rem rgb(19 25 33 / 10%)` separates the introductory screenshot from the inset surface.
- **Terminal input focus** `0 1px 0 var(--green-bright)` reinforces the accent rule under the active field. The terminal's accent alias tracks the theme.

## Shapes

Controls and case-study media frames share the subtle 0.35rem radius. Keycaps use a smaller 0.2rem radius. The palette and terminal inputs have square corners. The featured preview has a softly rounded window frame and shows each full screenshot without a crop.

## Components

### Actions and chips

The prominent action uses a filled accent and the companion action uses a transparent surface with a fine border. Buttons have a 3rem minimum height and 0.45rem by 0.9rem base padding. Hover changes the border or fill and lifts by 2px. Pressing moves the control down by 1px. Small buttons and chips have a 2.75rem minimum height. A chip's hover and pressed states use the inset tone and accent border.

### Navigation

The sticky header shares the page background and ends in a one-pixel rule. The desktop header centers section links between the shared loading-screen pixel computer and utility actions. The computer screen lights on hover or keyboard focus without moving the logo. The current section gains an accent underline. The narrow menu places those links in a stacked list. Project pages use an All projects link in place of the section links. Utility controls have at least 2.75rem of width and height and use the inset tone on hover.

### Project cards and archive

A single case-study link covers the screenshot, title, and visual Case study label. The Live demo link remains a separate control. Screenshots stay fully visible inside their Mac windows. Hover and focus emphasize the chapter title and labels rather than zooming or cropping the screenshot. The archive uses a native disclosure with ruled rows and a chevron that rotates on open.

### Command palette and terminal

The search palette uses a ruled, square field with a 3rem minimum height and 1rem text. Its active result fills with the theme accent. The terminal uses monospace text, a lightly dotted surface, and a single underline for the prompt field. Both fields switch their underlines to the theme accent on keyboard focus. Elsewhere, the visible focus outline is 2px with a 4px offset. Contact uses its light surface ink for focus.

### Featured project previews and motion

The inline hero and sticky Selected Work previews slide and fade between decoded screenshots without remounting their Mac window or shifting the caption. The hero advances every 2.5 seconds after loading while visible and idle. A 380ms intentional mouse hover previews a project; choosing a project name by click, tap, or keyboard stops automatic rotation. There is no separate transport row. Pixel details stay concentrated in the hero name, shared computer mark, and segmented progress. The loader hands the computer off to the header, then gathers the hero text. Editorial text and cards reveal on scroll in both directions. Reduced motion keeps content visible and disables autoplay and nonessential transitions.

## Do's and Don'ts

### Do

- **Do** align section edges with the shared page gutter and use the 1.5rem grid gap.
- **Do** show full project screenshots from the linked deployments; fixed preview viewports contain the image without cropping it.
- **Do** use the theme accent for action and focus states, with Deep Surface Ink for focus on the contact surface.

### Don't

- **Don't** put a second mat around the project window or crop an interface to fill the frame.
- **Don't** add the project screenshot shadows to ordinary text rows and section wrappers.
- **Don't** animate the hero entrance under reduced motion.
