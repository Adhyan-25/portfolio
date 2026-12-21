export default {
  slug: 'guidehub',
  coverAlt: 'GuideHub repository import and guided navigation',
  title: 'GuideHub',
  subtitle: 'Source-cited onboarding guides for GitHub repositories',
  status: 'Live preview',
  featured: true,
  notebookMotif: 'guide',
  initialPreview: true,
  categories: ['Developer tools', 'AI', 'Open source'],
  description:
    'Turn a public GitHub repository into a newcomer guide with an overview, reading path, architecture map, searchable files, and codebase Q&A backed by citations to exact source lines.',
  disclaimer:
    'The hosted Vercel demo can run without model or GitHub tokens, but imports may be interrupted by serverless time limits. Add Postgres for persistent saved guides; model-written answers and higher GitHub limits need their optional keys.',
  technologies: ['Next.js', 'TypeScript', 'Postgres', 'GitHub API', 'Anthropic API'],
  preview: { kind: 'recording', src: '/images/projects/guidehub-walkthrough.gif', width: 568, height: 375, alt: 'GuideHub follows a sample answer to seven highlighted lines of source code' },
  links: {
    repo: 'https://github.com/Adhyan-25/guidehub',
    demo: 'https://guidehub-app.vercel.app',
  },
  features: [
    { name: 'Cited repository overview', plain: 'Every guide claim links back to the files and lines it came from.' },
    { name: 'Reading path and architecture map', plain: 'See what to read first and how modules connect.' },
    { name: 'Codebase Q&A', plain: 'Ask questions and check the answer against cited source lines.' },
  ],
};
