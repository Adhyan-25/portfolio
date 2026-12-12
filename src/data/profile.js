// Single source of truth for profile and contact settings.
// Edit values here; nothing else in the code repeats them.

// Ordered most-recent first; work milestones use kind: 'work'.
const journey = [
  {
    id: 'btech',
    kind: 'education',
    title: 'B.Tech',
    organization: 'Dronacharya College of Engineering',
    detail: 'Gurugram University',
  },
  { id: '12th', kind: 'education', title: '12th', organization: 'OPG World School' },
  { id: '10th', kind: 'education', title: '10th', organization: 'RD Rajpal Public School' },
];

export const profile = {
  name: 'Adhyan Negi',
  role: 'Software Developer',
  handle: 'adhyan',
  host: 'portfolio',
  version: 'PORTFOLIO v1.0',

  // Lines shown under the name in the terminal intro.
  intro: [
    'Building across AI, backend systems, and thoughtful frontend experiences.',
    'Learning by shipping products, APIs, and experiments end to end.',
  ],

  about: [
    "I'm a B.Tech student and software developer. I build AI tools, APIs, and web apps, and I care about making it clear how they work.",
  ],

  focusAreas: [
    'AI-powered product workflows',
    'Frontend development and responsive UI',
    'Backend engineering and API design',
    'Data modeling and databases',
    'API security and rate limiting',
    'Search and caching',
    'Distributed systems concepts',
    'Data structures and algorithms',
  ],

  journey,
  // Keep the terminal's education command limited to school milestones.
  education: journey.filter(({ kind }) => kind === 'education').map(({ title, organization, detail }) => ({
    degree: title,
    institution: organization,
    university: detail,
  })),

  contact: {
    email: {
      label: 'Email',
      value: 'adhyannegi81@gmail.com',
      href: 'mailto:adhyannegi81@gmail.com',
    },
    github: {
      label: 'GitHub',
      value: 'github.com/Adhyan-25',
      href: 'https://github.com/Adhyan-25',
    },
    linkedin: {
      label: 'LinkedIn',
      value: 'linkedin.com/in/Adhyan-Negi',
      href: 'https://www.linkedin.com/in/Adhyan-Negi',
    },
    instagram: {
      label: 'Instagram',
      value: '@adhyannegi_',
      href: 'https://www.instagram.com/adhyannegi_/',
    },
    x: {
      label: 'X',
      value: '@Df3lt_',
      href: 'https://x.com/Df3lt_',
    },
  },
};
