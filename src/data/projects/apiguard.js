export default {
  slug: 'apiguard',
  coverHeight: 589,
  coverAlt: 'Current APIGuard dashboard after a demo audit, with the pixel-art banner, dependency graph, and populated event stream',
  title: 'APIGuard',
  subtitle: 'API authorization scanner and security dashboard',
  status: 'Live demo',
  featured: true,
  notebookMotif: 'knight',
  categories: ['Security', 'Backend', 'Developer tools'],
  description:
    'An API security scanner that checks authorization boundaries with two identities, maps resource relationships, and reports findings for local audits or pull requests.',
  highlight:
    'The hosted dashboard includes a replayable showcase, dependency graph, audit report, and benchmark panel.',
  technologies: ['Python', 'FastAPI', 'React', 'TypeScript', 'Vite', 'Tailwind CSS', 'GitHub Actions'],
  preview: { kind: 'link' },
  links: {
    repo: 'https://github.com/Soul-Ninja/APIGuard',
    demo: 'https://apiguard-adhyan-25.vercel.app/?theme=light',
  },
  features: [
    { name: 'Authorization checks', plain: 'Compares two identities to find unauthorized access to another user’s data.' },
    { name: 'Dependency graph', plain: 'Follows resource IDs across API operations to plan meaningful checks.' },
    { name: 'CI reporting', plain: 'Publishes findings as SARIF and pull request summaries.' },
  ],
};
