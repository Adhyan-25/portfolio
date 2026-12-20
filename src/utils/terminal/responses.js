import { profile } from '../../data/profile.js';
import { projects } from '../../data/projects.js';
import { skillGroups } from '../../data/skills.js';
import { interests } from '../../data/interests.js';
import { FILES, HELP_ROWS, PRIMARY_COMMANDS } from './catalog.js';

// ---- output line builders ----
export const text = (value, tone) => ({ kind: 'text', text: value, tone });
const row = (term, desc) => ({ kind: 'row', term, desc });
const link = (label, value, href, external = false) => ({ kind: 'link', label, text: value, href, external });
export const chips = (commands) => ({ kind: 'suggest', commands });
const button = (label, action) => ({ kind: 'button', label, action });

const SOCIAL_KEYS = ['github', 'linkedin', 'instagram'];

function projectsInPortfolioOrder() {
  return [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

function contactLines() {
  const c = profile.contact;
  return [
    link(c.email.label, c.email.value, c.email.href),
    ...SOCIAL_KEYS.map((k) => link(c[k].label, c[k].value, c[k].href, true)),
  ];
}

function nameLines() {
  return [text(profile.name, 'strong'), ...profile.intro.map((l) => text(l))];
}

function projectLines(arg) {
  if (!projects.length) return [text('No projects added yet.', 'dim')];
  const orderedProjects = projectsInPortfolioOrder();
  if (!arg) {
    return [
      text('Projects:', 'accent'),
      ...orderedProjects.map((p) => row(p.slug, `${p.title}: ${p.subtitle}`)),
      chips(orderedProjects.map((p) => `projects ${p.slug}`)),
    ];
  }
  const project = projects.find((p) => p.slug === arg);
  if (!project) {
    return [
      text(`No project named "${arg.slice(0, 40)}".`, 'error'),
      text(`Available: ${orderedProjects.map((p) => p.slug).join(', ')}`, 'dim'),
    ];
  }
  const lines = [
    text(`${project.title}: ${project.subtitle}`, 'strong'),
    text(project.description),
    row('Stack', project.technologies.join(', ')),
  ];
  if (project.highlight) lines.push(text(project.highlight));
  if (project.features?.length) lines.push(row('Features', project.features.map((f) => f.name).join('; ')));
  if (project.disclaimer) lines.push(text(project.disclaimer, 'dim'));
  if (project.links?.repo) lines.push(link('Repository', project.links.repo, project.links.repo, true));
  if (project.links?.demo) lines.push(link('Demo', project.links.demo, project.links.demo, true));
  lines.push(button('Open project page', { type: 'open-project', slug: project.slug }));
  return lines;
}

function interestLines() {
  return [
    ...interests.flatMap((i) => [
      row(
        i.name,
        (i.details || [])
          .filter((d) => !d.href)
          .map((d) => `${d.label}: ${d.value}`)
          .join('; '),
      ),
      ...(i.details || []).filter((d) => d.href).map((d) => link(d.label, d.value, d.href, true)),
    ]),
    button('Go to About', { type: 'goto', id: 'about' }),
  ];
}

function neofetchLines() {
  const id = `${profile.handle}@${profile.host}`;
  const school = profile.education[0];
  return [
    text(id, 'strong'),
    text('-'.repeat(id.length), 'dim'),
    row('Name', profile.name),
    ...(profile.role ? [row('Role', profile.role)] : []),
    ...(school ? [row('Studying', `${school.degree}, ${school.institution}`)] : []),
    row('Focus', profile.focusAreas.slice(0, 4).join(', ')),
    row('Projects', projectsInPortfolioOrder().map((p) => p.title).join(', ')),
    row('Interests', interests.map((i) => i.name).join(', ')),
    link(profile.contact.email.label, profile.contact.email.value, profile.contact.email.href),
    chips(['about', 'projects', 'contact']),
  ];
}

export const handlers = {
  help: () => [
    text('Available commands:', 'accent'),
    ...HELP_ROWS.map(([term, desc]) => row(term, desc)),
    text('Tab completes commands. Arrow up/down browse history.', 'dim'),
    chips(PRIMARY_COMMANDS),
  ],
  whoami: () => nameLines(),
  about: () => [
    ...profile.about.map((p) => text(p)),
    row('Interests', interests.map((i) => i.name).join(', ')),
    button('Go to About', { type: 'goto', id: 'about' }),
  ],
  interests: () => interestLines(),
  skills: () => [
    ...skillGroups.map((g) => row(g.label, g.items.map((i) => i.name).join(', '))),
    button('Go to Skills', { type: 'goto', id: 'skills' }),
  ],
  projects: (args) => projectLines(args[0]),
  education: () =>
    profile.education.flatMap((e) => [
      text(e.degree, 'strong'),
      text(e.institution),
      ...(e.university ? [text(e.university, 'dim')] : []),
    ]),
  contact: () => [...contactLines(), button('Go to Contact', { type: 'goto', id: 'contact' })],
  ls: () => [...FILES.map((f) => row(f.file, f.label)), chips(FILES.map((f) => f.command))],
  neofetch: () => neofetchLines(),
  date: (_args, ctx) => [text((ctx.now || new Date()).toString())],
  exit: () => [
    text('logout'),
    text("There is no session to close here, so the page stays open. Type 'help' to keep exploring.", 'dim'),
    chips(['help']),
  ],
};

export function sudoResult(args) {
  if (args.join(' ') === 'hire-me') {
    return {
      lines: [
        text('[sudo] password for recruiter: ********', 'dim'),
        text('Access granted. Hiring pipeline unlocked.', 'accent'),
        text('Side effects may include well-commented code and more questions about caching than anyone asked for.'),
        ...contactLines().slice(0, 2),
        link(profile.contact.linkedin.label, profile.contact.linkedin.value, profile.contact.linkedin.href, true),
        button('Go to Contact', { type: 'goto', id: 'contact' }),
      ],
    };
  }
  return {
    lines: [
      text(`${profile.handle} is not in the sudoers file for that. This incident will be reported to nobody.`, 'error'),
      text("Try 'sudo hire-me'.", 'dim'),
      chips(['sudo hire-me']),
    ],
  };
}
