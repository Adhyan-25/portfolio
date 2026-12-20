import assert from 'node:assert/strict';
import test from 'node:test';
import { archiveProjects, featuredPreviewProjects, initialPreviewProject, projects } from '../src/data/projects.js';
import { projectSlugFromPath, projectUrl } from '../src/utils/urls.js';
import { complete, runCommand } from '../src/utils/commands.js';

test('each project appears once, in the right section and in display order', () => {
  assert.deepEqual(featuredPreviewProjects, projects.filter(project => project.featured));
  assert.deepEqual(archiveProjects, projects.filter(project => !project.featured));
  const opening = projects.find(project => project.initialPreview) ?? featuredPreviewProjects[0] ?? null;
  assert.equal(initialPreviewProject, opening);
});

test('links, routes and terminal actions agree on each project slug', () => {
  for (const { slug, links } of projects) {
    const path = projectUrl(slug);
    assert.equal(projectSlugFromPath(path), slug);
    assert.equal(projectSlugFromPath(path + '/'), slug);
    const { lines } = runCommand('projects ' + slug);
    assert.deepEqual(lines.at(-1).action, { type: 'open-project', slug });
    assert.equal(lines.find(line => line.label === 'Demo')?.href, links?.demo);
    assert.ok(complete('projects ' + slug).options.includes(slug));
  }
});

test('unrelated routes stay on the homepage and malformed escapes do not throw', () => {
  assert.equal(projectSlugFromPath('/'), null);
  assert.equal(projectSlugFromPath('/projects/a/b'), null);
  assert.equal(projectSlugFromPath('/projects/%zz'), '%zz');
});
