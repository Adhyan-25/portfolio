// Single source of truth for profile, contact and resume settings.
// Edit values here; nothing else in the code repeats them.

export const profile = {
  name: 'Adhyan Negi',
  role: 'Full stack developer',
  handle: 'adhyan',
  host: 'portfolio',
  version: 'PORTFOLIO v1.0',

  // Lines shown under the name in the terminal intro.
  intro: [
    'Building across AI, backend systems, and thoughtful frontend experiences.',
    'Learning by shipping products, APIs, and experiments end to end.',
  ],

  about: [
    "I'm a B.Tech student at Dronacharya College of Engineering (Gurugram University), building products across AI, backend engineering, and frontend development. I enjoy taking an idea from a clear, responsive interface through the APIs and data systems that make it work.",
    'My projects explore practical AI workflows, API security, search, and financial decision tools. I care about making the behavior understandable: showing how a system reached an answer, how data moves through it, and what happens when a dependency is unavailable.',
    'I keep learning by building and documenting complete systems, from accessible React interfaces to backend services, databases, and deployment. I am especially interested in reliable APIs, useful AI integrations, and the engineering choices that help a product scale.',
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

  education: [
    {
      degree: 'B.Tech',
      institution: 'Dronacharya College of Engineering',
      university: 'Gurugram University',
    },
    { degree: '12th', institution: 'OPG World School' },
    { degree: '10th', institution: 'RD Rajpal Public School' },
  ],

  // Optional small photo. If the file is missing, the photo is simply not shown.
  photo: '/images/profile.jpg',

  // Resume. The external URL wins if set; otherwise the local PDF is used.
  resume: {
    local: '/resume.pdf', // file lives at public/resume.pdf
    external: '', // e.g. 'https://drive.google.com/...' (leave empty to use the local file)
  },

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
  },
};
