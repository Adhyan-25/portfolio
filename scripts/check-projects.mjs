import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/data/projects.js';
import { inspectGif } from './gif-preview.mjs';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const errors = [];
const slugs = new Set();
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

  if (project.hue !== undefined && !/^#[0-9a-f]{6}$/i.test(project.hue)) error('hue must be a six-digit hex colour, or be omitted');
  if (project.featured === true) {
    for (const suffix of ['', '-small']) checkAsset('/images/buildings/' + slug + suffix + '.webp', error);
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
    const { kind, src } = project.preview ?? {};
    if (kind !== 'recording') error('preview.kind must be recording');
    const recordingPath = checkAsset(src, error);
    if (src === project.coverSrc) error('recordings need a separate still cover');
    if (recordingPath) {
      if (statSync(recordingPath).size > 120 * 1024) error('recording exceeds 120 KiB');
      try {
        const { frames, looping, durationMs, timedFrames } = inspectGif(readFileSync(recordingPath));
        if (looping || frames<2 || frames!==timedFrames || durationMs<100 || durationMs>4700) {
          error('inline recordings must be one timed pass of at most 4.7 seconds');
        }
      } catch { error('recording is not a supported GIF'); }
    }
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
