export default {
  slug: 'apilimiter',
  hue: '#efc4c4',
  coverWidth: 1600,
  coverHeight: 540,
  coverAlt: 'APILimiter CLI output reviewing authorization and rate-limit findings',
  coverSrc: '/images/projects/apilimiter-audit.png',
  title: 'APILimiter',
  subtitle: 'Express rate-limiting middleware and route-audit CLI',
  featured: false,
  categories: ['Backend', 'Security', 'Developer tools'],
  description:
    'A TypeScript monorepo with Redis-backed atomic rate-limiting middleware and a CLI that audits Express routes, adds missing protections, and load-tests the result.',
  highlight:
    'This is a developer tool rather than a hosted website. Its README preview shows the CLI auditing an unprotected app and then verifying the fix.',
  technologies: ['TypeScript', 'Node.js', 'Express', 'Redis', 'Lua'],
  links: {
    repo: 'https://github.com/Adhyan-25/apilimiter',
  },
  features: [
    { name: 'Atomic token-bucket limiter', plain: 'Shares request limits across server instances with Redis and a Lua script.' },
    { name: 'Route audit and safe edits', plain: 'Finds unprotected routes and inserts only the missing middleware.' },
    { name: 'Load-test evidence', plain: 'Benchmarks the middleware so its overhead can be measured.' },
  ],
};
