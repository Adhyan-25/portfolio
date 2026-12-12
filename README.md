# Adhyan Negi portfolio

The portfolio of Adhyan Negi, Software Developer, built with React 18, Vite 5, CSS, and Lucide. Selected Work links to case studies, source code, demos, and documentation.

## Install and run

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
npm run build    # build the production site into dist/
npm run preview  # serve the production build locally
```

Open the URL Vite prints (usually http://localhost:5173).

## Edit the portfolio

| To change | Edit |
| --- | --- |
| Name, role, About, education, or contact details | `src/data/profile.js` |
| Projects, skills, or interests | `src/data/projects.js`, `src/data/skills.js`, or `src/data/interests.js` |
| Section links and the homepage chapter rail | `src/data/sections.js` and `src/components/sections/HomeStoryNav.jsx` |
| Terminal typing speed | `src/config.js` |
| Terminal actions | `src/utils/commands.js`; shared actions go in `src/hooks/useSiteActions.js` |
| Styles and colors | `src/styles/index.css` and `src/styles/tokens.css` |

### Add or replace a project

Edit the `projects` array in `src/data/projects.js`. You don't need to add a route or edit a carousel component for an ordinary project.

1. **Add an entry or update the existing one.** Include a unique lowercase, hyphenated `slug`, `title`, `description`, and a `technologies` array. A `subtitle`, `status`, and `categories` can add context. Keep the existing slug when refreshing the same project: it is part of its public `/projects/<slug>` URL and terminal command. Renaming a slug changes the URL; the old case URL is not redirected automatically.
2. **Set placement.** `featured: true` with non-empty `coverAlt` puts the entry in both the hero previews and the Highlights notebook. Other entries appear under More projects. Array order controls the sequence within each group. If replacing a featured slot, update the old entry in place or demote it and put the new entry in the intended position. Set `initialPreview: true` on at most one featured entry to choose the opening hero slide; if none is marked, it opens on the first featured cover. Optional `notebookMotif` selects existing embroidery (`halo`, `knight`, `market`, or `guide`). Leave it out when there is no matching artwork.
3. **Add real links.** Use `links.repo` for the GitHub repository and `links.demo` for the actual live or preview URL. Leave absent links out, rather than using placeholders. A demo link adds the case page’s opt-in embed button; if the host blocks embedding, the direct link still works. A GitHub repo link adds the README panel, which currently looks for `main/README.md`. Use `disclaimer` to explain a preview that does not have a connected backend.
4. **Add the cover.** Write `coverAlt` to describe what the screenshot visibly shows. For responsive WebP covers, add `<slug>-480.webp`, `<slug>-800.webp`, and `<slug>.webp` under `public/images/projects/`, at actual widths 480, 800, and 1280 pixels with the same aspect ratio. The default dimensions are 1280×800; set `coverHeight` if the largest asset differs. For a single WebP, PNG, or SVG, use `coverSrc: '/images/projects/your-file.ext'` and set `coverWidth`/`coverHeight` if its intrinsic proportions differ. Omit cover fields for projects with no image.

**Optional case study sections:** `highlight`, `disclaimer`, and `notes` add supporting prose. `features` takes objects with `name` and `plain`; add `how` or `why` for an expandable feature, and optionally `status: 'implemented'` or `'planned'`. An array of `steps` adds a short walkthrough. Only add `architecture` or `terminalGuide` when the project needs those specialized sections; use the existing data entries as shape references. The built-in `demo: 'autocomplete'` is the bespoke local search component, separate from `links.demo`.

**Design exceptions:** The available notebook motifs, project-specific preview tints, and social share image are existing artwork, not automatically regenerated from project data. Change these only when the design needs to change; normal additions still use the shared layout.

Before publishing, run `node scripts/check-projects.mjs` to validate project data and locate missing cover files. Then run `npm run build` and check the homepage, More projects, and the direct case URL locally. Check the title and cover at phone and desktop widths; if you provided demo or repo links, verify the actual destination and that any stated preview limitations are accurate.

### Add skills or interests

In `src/data/skills.js`, add an item to a skill group or add a new group. Interests in `src/data/interests.js` with details become expandable chips; other interests remain plain labels.

## Design and navigation

- The hero combines a pixel-lettered name with a project slideshow. Mac-style windows show the full screenshots, and choosing a named project pins it instead of continuing automatic playback.
- Selected Work pairs its chapters with a sticky preview on larger screens and inline windows on smaller screens or with reduced motion. Skills and Education use cards that reveal as you scroll.
- The six-chapter reading rail highlights the current section. The header menu provides navigation on phones.
- The terminal is a separate dialog: use the header Terminal button or press `/` when not typing in a field.
- The pixel-computer intro plays on a fresh homepage visit and on a true reload. Refreshing the homepage or a case study returns to the top of the homepage. Use **Skip intro** to bypass the animation. Reduced motion skips the intro and disables slideshow autoplay.

## Social share card

The checked-in `public/social-preview.png` is the 1200×630 share image. Its template is `scripts/social-preview.html`; the artwork lives in `scripts/social-projects-background.webp`. On Windows with Microsoft Edge installed, regenerate the image from the repository root:

```powershell
pwsh -File scripts/generate-social-preview.ps1
```

## Terminal commands

`help`, `whoami`, `about`, `interests`, `skills`, `projects [slug]`, `education`, `contact`, `ls`, `cat <file>`, `neofetch`, `clear`, `date`, `sudo hire-me`, and `exit`.

The terminal simulates a shell. Inputs only match an explicit allowlist; nothing is executed. `ls` lists the available content files and `cat about.md` opens one. Arrow keys browse command history, Tab completes inputs where available, and Ctrl+L clears the terminal.

## Deploy

On Vercel, build with `npm run build` and publish `dist/`. `vercel.json` routes direct case-study links to the React app. Other static hosts need the same root base (`/`) and SPA fallback.

Clipboard access may require HTTPS or localhost.
