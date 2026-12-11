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
| Terminal or command palette actions | `src/utils/commands.js` or `src/utils/palette.js`; new shared actions go in `src/hooks/useSiteActions.js` |
| Styles and colors | `src/styles/index.css` and `src/styles/tokens.css` |

### Add a project

Copy an existing entry in `src/data/projects.js`, choose a unique `slug`, and include the title, subtitle, description, and any relevant live demo, source, or documentation links. For screenshots, add `coverAlt`. The responsive WebP filenames in `public/images/projects/` are `<slug>-480.webp`, `<slug>-800.webp`, and `<slug>.webp` (1280px wide). Set `coverSrc` when using a custom image instead. Keep screenshots at their intrinsic aspect ratio and set `coverHeight` when a 1280px-wide cover is not 800px tall. Set `featured: true` for a project with a cover to appear in the homepage previews.

### Add skills or interests

In `src/data/skills.js`, add an item to a skill group or add a new group. Interests in `src/data/interests.js` with details become expandable chips; other interests remain plain labels.

## Design and navigation

- The hero combines a pixel-lettered name with a project slideshow. Mac-style windows show the full screenshots, and choosing a named project pins it instead of continuing automatic playback.
- Selected Work pairs its chapters with a sticky preview on larger screens and inline windows on smaller screens or with reduced motion. Skills and Education use cards that reveal as you scroll.
- The six-chapter reading rail highlights the current section. The header menu provides navigation on phones.
- Open the command palette with Ctrl+K (Cmd+K on Mac) or the Search button. Use the arrow keys to choose an action, Enter to open it, and Esc to close.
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
