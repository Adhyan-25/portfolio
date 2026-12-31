# Adhyan Negi portfolio

The portfolio of Adhyan Negi, Software Developer, built with Preact, Vite, CSS, and Lucide. The homepage is a pixel-art street where every building is a project, linked to case studies, source code, demos, and documentation.

<p align="center">
  <img src="docs/media/home.webp" width="880" alt="The portfolio homepage: Adhyan Negi’s name above a pixel-art street with one building for each project.">
</p>

## Install and run

Use Node.js 20 or newer with npm.

```bash
npm ci
npm run dev
npm test         # validate project content and run the regression tests
npm run build    # run the checks and build the production site into dist/
npm run preview  # serve the production build locally
```

Open the URL Vite prints (usually http://localhost:5173).

## Edit the portfolio

| To change | Edit |
| --- | --- |
| Name, role, About, education, or contact details | `src/data/profile.js` |
| One project’s description, cover, links or features | `src/data/projects/<slug>.js` |
| Project order | `src/data/projects.js` |
| Skills or interests | `src/data/skills.js` or `src/data/interests.js` |
| Section links and header navigation | `src/data/sections.js` and `src/components/layout/Navigation.jsx` |
| Terminal typing speed | `src/config.js` |
| Terminal help, shortcuts and command output | `src/utils/terminal/catalog.js` and `src/utils/terminal/responses.js` |
| Terminal dispatch and navigation | `src/utils/commands.js` and `src/hooks/useSiteActions.js` |
| Styles and colors | `src/styles/index.css` and `src/styles/tokens.css` |

### Add or replace a project

For an existing project, edit its file in [src/data/projects](src/data/projects). To add a project, copy [halodive.js](src/data/projects/halodive.js), rename it to match the new slug, then import it in [projects.js](src/data/projects.js) and place it in the `projects` array. The homepage, case study route and terminal all read this list.

1. **Add an entry or update the existing one.** Include a unique lowercase, hyphenated `slug`, `title`, `description`, and a `technologies` array. A `subtitle`, `status`, and `categories` can add context. Keep the existing slug when refreshing the same project: it is part of its public `/projects/<slug>` URL and terminal command. Renaming a slug changes the URL; the old case URL is not redirected automatically.
2. **Set placement.** `featured: true` with non-empty `coverAlt` puts the entry in both the hero tour and the Work panels. Other entries appear under More projects. Array order controls the sequence within each group. If replacing a featured slot, update the old entry in place or demote it and put the new entry in the intended position. Set `initialPreview: true` on at most one featured entry to choose the opening hero slide; if none is marked, it opens on the first featured cover. Set `hue` to a light six-digit hex colour for the project’s panel. Every project gets a building on the street: draw one under its slug in [buildings.js](src/components/city/buildings.js), or leave it out to use the plain one.
3. **Add real links.** Use `links.repo` for the GitHub repository and `links.demo` for the actual live or preview URL. Leave absent links out, rather than using placeholders. A demo link adds the case page’s opt-in embed button; if the host blocks embedding, the direct link still works. A GitHub repo link adds the README panel, which currently looks for `main/README.md`. Use `disclaimer` to explain a preview that does not have a connected backend.
4. **Add the cover.** Write `coverAlt` to describe what the screenshot visibly shows. For responsive WebP covers, add `<slug>-480.webp`, `<slug>-800.webp`, and `<slug>.webp` under `public/images/projects/`, at actual widths 480, 800, and 1280 pixels with the same aspect ratio. The default dimensions are 1280×800; set `coverHeight` if the largest asset differs. For a single WebP, PNG, or SVG, use `coverSrc: '/images/projects/your-file.ext'` and set `coverWidth`/`coverHeight` if its intrinsic proportions differ. Omit cover fields for projects with no image.

**Previews:** `links.demo` is a direct link, never an iframe. Optional `preview: { kind: "recording", src: "/images/projects/example-inline.gif" }` enables one short inline animation when visible, with a static cover for reduced motion or data saving. Run `node scripts/gif-preview.mjs original.gif example-inline.gif` to remove looping and cap its duration. Use a still `coverSrc` and keep the recording below 120 KiB. Remove the preview field to keep the project still.

**Optional case study sections:** `highlight`, `disclaimer`, and `notes` add supporting prose. `features` takes objects with `name` and `plain`; add `how` or `why` for an expandable feature, and optionally `status: 'implemented'` or `'planned'`. An array of `steps` adds a short walkthrough. Only add `architecture` or `terminalGuide` when the project needs those specialized sections; use the existing data entries as shape references. The built-in `demo: 'autocomplete'` is the bespoke local search component, separate from `links.demo`.

**Design exceptions:** Building artwork and the social share image are not generated from project data.

Run `npm run build` to check project data, local covers and tests. Run `npm run preview` to check the homepage, More projects and the direct case URL at phone and desktop widths. The checks validate URL syntax. Open external links to verify their destinations.

### Where the UI lives

- [main.jsx](src/main.jsx) loads the route, [App.jsx](src/App.jsx) owns the shared navigation and terminal, and [Home.jsx](src/Home.jsx) arranges the homepage. [urls.js](src/utils/urls.js) builds and parses project paths.
- [Work.jsx](src/components/sections/Work.jsx) renders the featured panels and the More projects cards. [Hero.jsx](src/components/sections/Hero.jsx) and [useHeroStreet.js](src/components/sections/useHeroStreet.js) run the street and its preview. Homepage styles are in [home.css](src/styles/home.css).
- [The city folder](src/components/city) holds the pixel buildings, sky and knight. Their colours are in [city.css](src/styles/city.css).
- [ProjectPage.jsx](src/components/projects/ProjectPage.jsx) lays out the case study. [ProjectDetail.jsx](src/components/projects/ProjectDetail.jsx) renders its features and optional sections.
- [Skills.jsx](src/components/sections/Skills.jsx) lights up the projects that use a skill. `projectsUsing` in [skills.js](src/data/skills.js) does the matching.
- [BootScreen.jsx](src/components/ui/BootScreen.jsx) handles intro timing and skipping. Its [boot folder](src/components/ui/boot) contains the progress bar and pixel artwork.
- [Tests](tests) use Node’s built-in test runner. Run a single file with `node --test tests/projects.test.js`.

### Check scrolling after a change

Run `npm run build`, start `npm run preview`, then use Playwright CLI in a second terminal. Substitute the preview address if Vite picked a different port.

```bash
playwright-cli open http://127.0.0.1:4173/ --browser chrome
playwright-cli run-code --filename scripts/measure-scroll.js
playwright-cli close
```

The script skips the intro and scrolls through 185 positions in Chrome. It compares a 390 px touch viewport at 4× CPU slowdown with a 1440 px desktop viewport at normal speed. Run several passes on the same machine with similar background load. Lower frame intervals and fewer frames over 50 ms indicate smoother scrolling. Treat these as local comparisons. For real touch latency, test on a phone.

Use `worstFrame.scrollY` to locate a hitch. The trace counts paint events and elements restyled across all frames, including repeat visits to the same element. A large `largestRestyle` after changing an icon can point to a selector that affects its ancestors. Compare `longestGpuMs` on a fresh browser launch and a second run in the same browser. New tabs share the GPU process, and tracing itself adds overhead.

The pixel headings use a single SVG path per word. [pixelBrush.js](src/components/sections/pixelBrush.js) adjusts the squares in that path during interaction. The intro uses a canvas for the computer sprite. Scroll-linked movement is CSS only.

### Add skills or interests

In `src/data/skills.js`, add or remove an item in a group. The Skills section and terminal share this list. A skill lights up projects whose `technologies` contain its name; add `tech: ['Other spelling']` when they differ. To update the GitHub profile summary, run `node scripts/render-profile-skills.mjs` and replace the marked skills block in the profile README. Interests in `src/data/interests.js` sit on the shelf with their details; the matching objects are in `src/components/sections/glyphs.js`.

## Design and navigation

- The hero shows one project at a time. Point at or tab to a building to preview it, and select it to open its case study. The tour stops on interaction and has a pause button.
- Work stacks full-width project panels on larger screens and lets them flow on smaller ones.
- See [DESIGN.md](DESIGN.md) for colour, type and motion rules.
- The header highlights the current section and opens a menu on phones.
- The terminal is a separate dialog: use the header Terminal button or press `/` when not typing in a field.
- The pixel-computer intro plays on a fresh homepage visit and on a true reload. Refreshing the homepage or a case study returns to the top of the homepage. Use **Skip intro** to bypass the animation. Reduced motion skips the intro and disables the preview tour.

## Social share card

The live share card is the 1200×630 pixel-street PNG at `public/social-preview-street-v14.png`. Open Graph and X use the same asset. Use a new filename when updating the design so old image caches cannot reuse the replacement URL. The retired pixel-card generator outputs to a temporary file by default.

## Terminal commands

`help`, `whoami`, `about`, `interests`, `skills`, `projects [slug]`, `education`, `contact`, `ls`, `cat <file>`, `neofetch`, `clear`, `date`, `sudo hire-me`, and `exit`.

The terminal simulates a shell. Inputs only match an explicit allowlist; nothing is executed. `ls` lists the available content files and `cat about.md` opens one. Arrow keys browse command history, Tab completes inputs where available, and Ctrl+L clears the terminal.

## Deploy

Build with `npm run build` and publish `dist/`. Vite maps React imports to Preact's compatibility layer. [prerender.mjs](scripts/prerender.mjs) renders the whole homepage and each case study at build time with the same components the browser uses. Project READMEs still load from GitHub so documentation can change independently.

Vercel maps `/projects/<slug>` to `dist/projects/<slug>.html`. Other static hosts need the same extensionless HTML lookup, root base (`/`) and homepage fallback for unknown routes.

Clipboard access may require HTTPS or localhost.
