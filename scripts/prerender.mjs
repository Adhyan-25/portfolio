import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { projects } from '../src/data/projects.js';
import { profile } from '../src/data/profile.js';

// Compile the same JSX and aliases as the browser, outside the publish folder.
const output = resolve('node_modules/.vite/portfolio-ssr');
await build({
  logLevel: 'warn',
  build: {
    ssr: 'scripts/render-page.jsx',
    outDir: output,
    manifest: false,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: '[name].mjs' } },
  },
});
const { renderPage } = await import(pathToFileURL(resolve(output, 'render-page.mjs')));
const template = await readFile('dist/index.html', 'utf8');
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

async function emitPage(project) {
  const slug = project?.slug;
  const entry = manifest[slug ? 'src/components/projects/ProjectPage.jsx' : 'src/Home.jsx'];
  const styles = (entry.css ?? []).map(file => `<link rel="stylesheet" href="/${file}">`).join('');
  const chunks = [entry, ...(entry.imports ?? []).map(key => manifest[key]).filter(chunk => !chunk.isEntry)];
  const preload = chunks.map(chunk => `<link rel="modulepreload" href="/${chunk.file}">`).join('');
  const title = project ? project.title + ' | ' + profile.name : profile.name + ' | ' + profile.role;
  const url = 'https://adhyan-25.vercel.app/' + (slug ? 'projects/' + slug : '');
  const markup = renderPage(slug);
  const html = template
    .replace('</head>', () => `${preload}${styles}</head>`)
    .replaceAll('https://adhyan-25.vercel.app/"', url + '"')
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace('<div id="root"></div>', () => `<div id="root" data-route="${slug ?? 'home'}">${markup}</div>`);
  if (!html.includes(`data-route="${slug ?? 'home'}"`) || !markup.includes('<h1')) {
    throw new Error(`Missing prerendered content for ${url}`);
  }
  await writeFile(slug ? `dist/projects/${slug}.html` : 'dist/index.html', html);
}

await mkdir('dist/projects', { recursive: true });
await emitPage();
for (const project of projects) await emitPage(project);
console.log(`Prerendered the homepage and ${projects.length} project pages.`);
