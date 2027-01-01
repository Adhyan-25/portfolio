export default {
  slug: 'magicmarket',
  hue: '#f5ae98',
  coverHeight: 978,
  coverAlt: 'MagicMarket search page with natural-language query and API filters',
  preview: { kind: 'recording', src: '/images/projects/magicmarket-inline.gif', width: 520, height: 325, alt: 'MagicMarket opens an API listing from its marketplace' },
  title: 'MagicMarket',
  subtitle: 'Semantic API discovery and MCP server',
  status: 'Live preview',
  featured: true,
  categories: ['AI', 'Search', 'Developer tools'],
  description:
    'Find APIs on API.market by describing a task in plain English. MagicMarket ranks results by relevance, usage, and health, and exposes the same search through an MCP server for AI agents.',
  disclaimer:
    'The hosted app needs DATABASE_URL for search results. API_MARKET_KEY enables API.market-backed enrichment; without it, full-text search remains available once the database is connected.',
  technologies: ['Next.js', 'TypeScript', 'Postgres', 'pgvector', 'MCP'],
  links: {
    repo: 'https://github.com/Adhyan-25/magicmarket',
    demo: 'https://magicmarket-app.vercel.app',
  },
  features: [
    { name: 'Natural-language API search', plain: 'Describe the integration you need and get ranked API options.' },
    { name: 'Usage and health signals', plain: 'Compare results using usage data and hourly health checks.' },
    { name: 'MCP server', plain: 'Let compatible AI agents search and inspect API listings.' },
  ],
};
