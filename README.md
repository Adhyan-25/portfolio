# Adhyan Negi | Software Developer

A mobile-first portfolio built with React, Vite, plain CSS and Lucide icons. It opens with an editorial introduction and featured project, followed by a scroll-linked project stack, a project explorer, and a small local autocomplete demo. No paid service or animation framework is required.

## Tech stack

- React 18 + JavaScript (no TypeScript)
- Vite 5
- Plain CSS (`src/styles.css`)
- Lucide React icons

## Install and run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

Requires Node.js 18 or newer.

## Project layout (code map)

Content, settings, logic and presentation are kept apart, so most edits touch one small file.

```
public/
  images/profile.jpg      <- optional small photo (you add this)
src/
  config.js               <- shared settings and storage keys
  App.jsx                 <- owns shared state and wires everything together
  data/                   <- CONTENT: edit these to change what the site says
    profile.js            name, contact details, about text, and education
    projects.js           projects (add new ones here)
    skills.js             skill groups
    interests.js          hobbies/interests and the details shown when you click them
    sections.js           sections in the nav, scroll tracking and palette
    themes.js             colour themes (colours live in styles/tokens.css)
  components/
    layout/               Navigation, SocialLinks, Footer, ThemeSwitcher, Toast
    sections/             Section, About, Skills, Education, Interests, Contact
    projects/             ProjectExplorer, ProjectDetail, ArchitectureDiagram, AutocompleteDemo
    ui/                   CommandPalette, CopyButton, Avatar
  hooks/                  small reusable behaviours (theme, toast, shortcuts, typing...)
  utils/                  plain functions with no React: commands.js, urls.js, trie.js, palette.js ...
  styles/                 one CSS file per area; index.css sets the import order
```

Where to change things:

| I want to... | Edit |
| --- | --- |
| Change text, contact details or education | `src/data/profile.js` |
| Add a project or skill | `src/data/projects.js`, `src/data/skills.js` |
| Add or change interests and their details | `src/data/interests.js` |
| Add a command-palette action | `src/utils/palette.js` (and a new action type in `src/hooks/useSiteActions.js` if needed) |
| Change colours | `src/styles/tokens.css` |
| Add a nav section | create a component in `components/sections/`, render it in `App.jsx`, add it to `src/data/sections.js` |

## Edit profile and contact information

Everything lives in `src/data/profile.js`: name, intro lines, about paragraphs, focus areas, education (newest first, including school) and the `contact` object (email, phone, GitHub, LinkedIn, Instagram). Each contact entry has a `value` (shown and copied) and an `href` (the link). Components read these values, so you only change them in one place.

## Add a project

Append an object to the array in `src/data/projects.js`, copying the shape of the existing entry:

```js
{
  slug: 'my-new-project',          // used by the project detail URL
  title: 'My New Project',
  subtitle: 'One-line description',
  status: 'Experimental',          // optional badge
  categories: ['Backend'],         // category filters appear once there are 5+ projects (config.js)
  description: '...',
  technologies: ['Node.js', 'PostgreSQL'],
  links: { repo: 'https://github.com/...', demo: 'https://...' }, // omit what you don't have
  features: [{ name: '...', plain: '...', how: '...', why: '...' }], // optional
}
```

The project explorer picks it up automatically. Optional fields: `highlight` (what makes it stand out), `steps` (ordered "How it works" list), `notes`, `disclaimer`, `architecture` (same shape as the existing one), `demo: 'autocomplete'` and per-feature `status: 'implemented' | 'planned'` (shows a badge).

## Interests and their details

Edit `src/data/interests.js`. Each interest with a non-empty `details` list becomes a chip you can click to expand. Interests with no details are shown as plain labels. Interests behave like tabs: click a chip to see its details (the first is open by default). A detail can have an `href` to become a link, as with the YouTube Music row. Entries marked `SAMPLE` in the file are placeholder wording: replace them, and add your half marathon best and the workout split you follow.

## Add skills

Edit `src/data/skills.js`. Add `{ name: 'PostgreSQL' }` to a group's `items`, or add a whole new group.

## Social preview

Edit `scripts/social-preview.svg` in Inkscape with Playfair Display and DM Sans installed. Run `pwsh -File scripts/generate-social-preview.ps1` (requires Python with Pillow) to regenerate `public/social-preview-textured.jpg`; bump the image version in `index.html` when replacing the public card.

## Profile photo (optional)

Put a small square image at `public/images/profile.jpg`. If the file does not exist, the photo is hidden with no broken-image icon and no empty frame.

## Design and motion

The introduction pairs an editorial headline with a single featured project. A subtle background parallax, layered card entrance and the scroll-linked project stack use CSS transforms, not an animation framework. Narrow and touch layouts scroll normally with smaller movements; reduced motion disables the effects.

Use Search or **Ctrl+K / Cmd+K** to jump to a section or project. The header theme toggle preserves the selected light or dark theme.

## Deploy

The build uses relative asset paths (`base: './'`), so it works on a root domain and on a GitHub Pages project site.

### GitHub Pages (included workflow)

1. Push this project to a GitHub repository whose default branch is `main`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes `dist/`.

Your site appears at `https://<username>.github.io/<repository>/`.

### Other static hosts (Netlify, Vercel, Cloudflare Pages)

Use build command `npm run build` and publish directory `dist`.

## Troubleshooting

- **`npm run dev` fails or shows a blank page:** use Node.js 18+, delete `node_modules`, and run `npm install` again. Check the browser console for errors.
- **Photo does not appear:** the file must be exactly `public/images/profile.jpg`.
- **GitHub Pages shows a 404 or old content:** confirm Pages source is set to GitHub Actions, wait for the workflow run to finish, and hard-refresh.
- **Copy buttons do nothing:** clipboard access needs HTTPS or localhost. The app falls back to an older copy method when possible and shows "Copy failed" otherwise.
