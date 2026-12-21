import { existsSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/data/projects.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const errors = [];
const slugs = new Set();
const motifs = new Set(['halo', 'knight', 'market', 'guide']);
let initialPreviews = 0;
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

function checkAsset(asset, error) {
  if (!hasText(asset) || !asset.startsWith('/') || asset.startsWith('//')) {
    error('cover paths must start at the local public root (for example /images/projects/…)');
    return;
  }
  const filename = resolve(publicDir, '.' + asset);
  const fromPublic = relative(publicDir, filename);
  if (!fromPublic || fromPublic === '..' || fromPublic.startsWith('..' + sep) || isAbsolute(fromPublic) || !existsSync(filename)) {
    error('missing public asset: ' + asset);
    return;
  }
  return filename;
}

for (const [index, project] of projects.entries()) {
  const slug = project?.slug;
  const error = (message) => errors.push((slug || 'Entry #' + (index + 1)) + ': ' + message);

  if (!hasText(slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) error('slug must be lowercase and hyphenated');
  else if (slugs.has(slug)) error('slug must be unique');
  else slugs.add(slug);

  if (!project || typeof project !== 'object') continue;
  for (const field of ['title', 'description']) {
    if (!hasText(project[field])) error(field + ' is required');
  }
  if (!Array.isArray(project.technologies) || project.technologies.length === 0 || !project.technologies.every(hasText)) {
    error('technologies must be a non-empty array of labels');
  }

  if (project.notebookMotif !== undefined && !motifs.has(project.notebookMotif)) {
    error('notebookMotif must be halo, knight, market, or guide, or be omitted');
  }
  if (project.initialPreview !== undefined && typeof project.initialPreview !== 'boolean') error('initialPreview must be a boolean');
  if (project.initialPreview === true) {
    initialPreviews += 1;
    if (project.featured !== true || !hasText(project.coverAlt)) error('initialPreview requires featured: true and coverAlt');
  }
  if (project.featured !== undefined && typeof project.featured !== 'boolean') error('featured must be a boolean');
  if ((project.featured || project.coverSrc || project.coverAlt !== undefined) && !hasText(project.coverAlt)) {
    error('coverAlt must describe the cover that renders');
  }
  for (const field of ['coverWidth', 'coverHeight']) {
    if (project[field] !== undefined && (!Number.isInteger(project[field]) || project[field] <= 0)) error(field + ' must be a positive integer');
  }
  if (hasText(project.coverAlt)) {
    if (project.coverSrc !== undefined) checkAsset(project.coverSrc, error);
    else if (slugs.has(slug)) {
      for (const suffix of ['-480', '-800', '']) checkAsset('/images/projects/' + slug + suffix + '.webp', error);
    }
  }

  if (project.preview !== undefined) {
    const { kind, src, title } = project.preview ?? {};
    if (!['recording', 'embed', 'link'].includes(kind)) error('preview.kind must be recording, embed, or link');
    if (kind === 'recording') {
      const recordingPath = checkAsset(src, error);
      for (const field of ["width", "height"]) {
        const value = project.preview[field];
        if (value !== undefined && (!Number.isInteger(value) || value <= 0)) error("preview." + field + " must be a positive integer");
      }
      if (recordingPath && statSync(recordingPath).size > 120 * 1024) error("recording exceeds the 120 KiB preview budget");
      if (src === project.coverSrc) error('recordings need a separate still cover');
    } else if (!project.links?.demo) error('embed and link previews need links.demo');
    if (title !== undefined && !hasText(title)) error('preview.title must be text');
  }

  if (project.links !== undefined) {
    if (!project.links || typeof project.links !== 'object' || Array.isArray(project.links)) error('links must be an object of URLs');
    else for (const [name, value] of Object.entries(project.links)) {
      try {
        if (typeof value !== 'string' || !['https:', 'http:'].includes(new URL(value).protocol)) throw new Error();
      } catch {
        error('links.' + name + ' must be a full http(s) URL');
      }
    }
  }
}

if (initialPreviews > 1) errors.push('Set initialPreview on at most one project.');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Checked ' + projects.length + ' projects: routes, links, and local cover files are valid.');
}
