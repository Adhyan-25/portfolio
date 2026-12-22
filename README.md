# Adhyan Negi portfolio

The portfolio of Adhyan Negi, Software Developer, built with Preact, Vite, CSS, and Lucide. Selected Work links to case studies, source code, demos, and documentation.

<p align="center">
  <img src="docs/media/demo.gif" width="880" alt="Switching project previews and themes, then listing projects in the portfolio terminal.">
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
2. **Set placement.** `featured: true` with non-empty `coverAlt` puts the entry in both the hero previews and the Highlights notebook. Other entries appear under More projects. Array order controls the sequence within each group. If replacing a featured slot, update the old entry in place or demote it and put the new entry in the intended position. Set `initialPreview: true` on at most one featured entry to choose the opening hero slide; if none is marked, it opens on the first featured cover. Optional `notebookMotif` selects existing embroidery (`halo`, `knight`, `market`, or `guide`). Leave it out when there is no matching artwork.
3. **Add real links.** Use `links.repo` for the GitHub repository and `links.demo` for the actual live or preview URL. Leave absent links out, rather than using placeholders. A demo link adds the case page’s opt-in embed button; if the host blocks embedding, the direct link still works. A GitHub repo link adds the README panel, which currently looks for `main/README.md`. Use `disclaimer` to explain a preview that does not have a connected backend.
4. **Add the cover.** Write `coverAlt` to describe what the screenshot visibly shows. For responsive WebP covers, add `<slug>-480.webp`, `<slug>-800.webp`, and `<slug>.webp` under `public/images/projects/`, at actual widths 480, 800, and 1280 pixels with the same aspect ratio. The default dimensions are 1280×800; set `coverHeight` if the largest asset differs. For a single WebP, PNG, or SVG, use `coverSrc: '/images/projects/your-file.ext'` and set `coverWidth`/`coverHeight` if its intrinsic proportions differ. Omit cover fields for projects with no image.

**Previews:** `links.demo` is a direct link, never an iframe. Optional `preview: { kind: "recording", src: "/images/projects/example-inline.gif" }` enables one short inline animation when visible, with a static cover for reduced motion or data saving. Run `node scripts/gif-preview.mjs original.gif example-inline.gif` to remove looping and cap its duration. Use a still `coverSrc` and keep the recording below 120 KiB. Remove the preview field to keep the project still.

**Optional case study sections:** `highlight`, `disclaimer`, and `notes` add supporting prose. `features` takes objects with `name` and `plain`; add `how` or `why` for an expandable feature, and optionally `status: 'implemented'` or `'planned'`. An array of `steps` adds a short walkthrough. Only add `architecture` or `terminalGuide` when the project needs those specialized sections; use the existing data entries as shape references. The built-in `demo: 'autocomplete'` is the bespoke local search component, separate from `links.demo`.

**Design exceptions:** The available notebook motifs, project-specific preview tints, and social share image are existing artwork, not automatically regenerated from project data. Change these only when the design needs to change; normal additions still use the shared layout.

Run `npm run build` to check project data, local covers and tests. Run `npm run preview` to check the homepage, More projects and the direct case URL at phone and desktop widths. The checks validate URL syntax. Open external links to verify their destinations.

### Where the UI lives

- [main.jsx](src/main.jsx) loads the route, [App.jsx](src/App.jsx) owns the shared navigation and terminal, and [Home.jsx](src/Home.jsx) arranges the homepage. [urls.js](src/utils/urls.js) builds and parses project paths.
- [FeaturedProjects.jsx](src/components/projects/FeaturedProjects.jsx) chooses a layout. The [highlights folder](src/components/projects/highlights) separates the desktop and mobile notebooks, page turns, artwork, preview window and archive. Their styles are in [styles/highlights](src/styles/highlights) and [project-story.css](src/styles/project-story.css).
- [ProjectPage.jsx](src/components/projects/ProjectPage.jsx) lays out the case study. [ProjectDetail.jsx](src/components/projects/ProjectDetail.jsx) renders its features and optional sections.
- [Skills animation](src/components/sections/skills) starts in `useSkillsCircuit.js`. It measures the layout on resize, computes visible cards in `circuitFrame.js` and updates CSS properties in `paintCircuit.js`.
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

The pixel headings use a single SVG path per word. [pixelBrush.js](src/components/sections/pixelBrush.js) adjusts the squares in that path during interaction. The intro uses a canvas for the computer sprite. The notebook and skills hooks update moving elements directly during a scroll. Keep layout reads in their measurement functions.

### Add skills or interests

In `src/data/skills.js`, add or remove an item in a group. The Skills section and terminal share this list. To update the GitHub profile summary, run `node scripts/render-profile-skills.mjs` and replace the marked skills block in the profile README. Interests in `src/data/interests.js` with details become expandable chips; other interests remain plain labels.

## Design and navigation

- The hero combines a pixel-lettered name with a project slideshow. Mac-style windows show the full screenshots, and choosing a named project pins it instead of continuing automatic playback.
- Selected Work pairs its chapters with a sticky preview on larger screens and inline windows on smaller screens or with reduced motion. Skills and Education use cards that reveal as you scroll.
- The header highlights the current section and opens a menu on phones.
- The terminal is a separate dialog: use the header Terminal button or press `/` when not typing in a field.
- The pixel-computer intro plays on a fresh homepage visit and on a true reload. Refreshing the homepage or a case study returns to the top of the homepage. Use **Skip intro** to bypass the animation. Reduced motion skips the intro and disables slideshow autoplay.

## Social share card

The live share card is the 1200×630 illustrated PNG at `public/social-preview-projects-v13.png`. Open Graph and X use the same asset. Use a new filename when updating the design so old image caches cannot reuse the replacement URL. The retired pixel-card generator outputs to a temporary file by default.

## Terminal commands

`help`, `whoami`, `about`, `interests`, `skills`, `projects [slug]`, `education`, `contact`, `ls`, `cat <file>`, `neofetch`, `clear`, `date`, `sudo hire-me`, and `exit`.

The terminal simulates a shell. Inputs only match an explicit allowlist; nothing is executed. `ls` lists the available content files and `cat about.md` opens one. Arrow keys browse command history, Tab completes inputs where available, and Ctrl+L clears the terminal.

## Deploy

Build with `npm run build` and publish `dist/`. Vite maps React imports to Preact's compatibility layer. [prerender.mjs](scripts/prerender.mjs) renders the first screen and each case study at build time with the same components the browser uses. Browser-only features such as the notebook layout start after hydration. Project READMEs still load from GitHub so documentation can change independently.

Vercel maps `/projects/<slug>` to `dist/projects/<slug>.html`. Other static hosts need the same extensionless HTML lookup, root base (`/`) and homepage fallback for unknown routes.

Clipboard access may require HTTPS or localhost.
