export default {
  slug: 'level-up',
  hue: '#c9ee6a',
  coverAlt: 'Level Up homepage comparing two builds of a camera store from the same prompt',
  preview: { kind: 'recording', src: '/images/projects/level-up-inline.gif', width: 480, height: 300, alt: 'Level Up switches between skills and shows how each build scored' },
  title: 'Level Up',
  subtitle: 'AI coding skills, compared on the same task',
  status: 'Live site',
  featured: true,
  initialPreview: true,
  categories: ['AI', 'Developer tools', 'Open source'],
  description:
    'A lab website that puts AI coding skills, rules, prompts and plugins side by side on the same task, with live previews of what each one built and the evidence behind the results.',
  highlight:
    'Compare two builds from the same prompt, browse the published test records, and download the Level Up Coach skill file.',
  technologies: ['JavaScript', 'Python', 'Playwright', 'GitHub Actions', 'Vercel'],
  links: {
    repo: 'https://github.com/Adhyan-25/Level-Up',
    demo: 'https://level-up-lab-red.vercel.app',
  },
  features: [
    { name: 'Side-by-side builds', plain: 'See the same task built with and without a skill, in paired live previews.' },
    { name: 'Published evidence', plain: 'Open the test records and download the results behind each comparison.' },
    { name: 'Level Up Coach', plain: 'A downloadable skill file you can give to your own coding agent.' },
  ],
};
