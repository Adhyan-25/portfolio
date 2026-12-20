// Every entry here is shown automatically by the project explorer and the
// `projects` terminal command. To add a project, append an object with the
// same shape. Omit `links.repo` / `links.demo` if you don't have real URLs.
// Set featured: true with coverAlt to include a project in the homepage previews.
// Mark one featured preview initialPreview: true to open it first in the hero. Projects with
// a demo URL also get a live preview card; CLI tools can be featured without one.
//
// Optional per-feature field: status: 'implemented' | 'planned'
// (a badge is shown only when this is set).

export const projects = [
  {
    slug: 'divagram',
    coverHeight: 720,
    coverAlt: 'Divagram finance overview with monthly income, expenses, and savings goals',
    coverSrc: '/images/projects/divagram.webp',
    title: 'Divagram',
    subtitle: 'Explainable financial decisions and relocation planning',
    status: 'Live demo',
    featured: false,
    categories: ['Full-stack', 'Finance', 'Decision systems'],
    description:
      'A personal finance and relocation platform that compares purchases, job offers, and moves against one consistent budget, savings plan, and set of goals.',
    highlight:
      'Try the synthetic demo profile to compare a job move and relocation options with transparent costs, trade-offs, and explainable calculations.',
    technologies: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Vercel'],
    links: {
      repo: 'https://github.com/Adhyan-25/Divagram',
      demo: 'https://divagram.vercel.app',
    },
    features: [
      { name: 'Scenario comparison', plain: 'Compare a purchase, job offer, or move against the same personal budget and goals.' },
      { name: 'Explainable financial model', plain: 'Trace each recommendation to visible calculations and stated assumptions.' },
      { name: 'Relocation planning', plain: 'Compare rent, travel time, upfront costs, and the effect on savings goals.' },
    ],
  },
  {
    slug: 'upi-fraud-mern',
    coverAlt: 'Illustrated UPI Watch workspace for reviewing synthetic transaction patterns',
    coverSrc: '/images/projects/upi-fraud-mern.svg',
    title: 'UPI Fraud Pattern Detector',
    subtitle: 'MERN dashboard with Python detection engine',
    status: 'Live UI preview',
    featured: false,
    categories: ['Full-stack', 'Backend', 'Data visualization'],
    description:
      'A prototype dashboard for exploring suspicious transaction patterns in synthetic UPI-style data, reviewing flagged cases, and comparing detector results.',
    disclaimer:
      'The Vercel link currently serves the interface only. Analysis and case workflows need the Express API, MongoDB and Python detection service, which are not connected yet. The project is a prototype for synthetic data, not a real-world fraud enforcement system.',
    technologies: ['React', 'Vite', 'Node.js', 'Express', 'MongoDB', 'Python', 'Flask', 'scikit-learn'],
    links: {
      repo: 'https://github.com/Adhyan-25/upi-fraud-mern',
      demo: 'https://upi-fraud-mern.vercel.app',
    },
    features: [
      { name: 'Pattern-based risk review', plain: 'Surfaces suspicious transfer patterns with human-readable reasons for analyst review.' },
      { name: 'Synthetic data experiments', plain: 'Generates made-up transaction data so the detection workflow can be explored safely.' },
      { name: 'Case workflow', plain: 'Designed for analysts to inspect flagged transfers, update status and add notes.' },
    ],
  },
  {
    slug: 'smart-search-engine',
    coverHeight: 720,
    coverAlt: 'Smart Search Engine interface with query field, category filters, and result list',
    coverSrc: '/images/projects/smart-search-engine.webp',
    title: 'Smart Search Engine',
    subtitle: 'Scalable Search & Autocomplete Platform',
    status: 'Experimental',
    featured: false,
    categories: ['Backend', 'Distributed systems', 'Full-stack'],
    description:
      'An experimental backend-focused search platform built to explore autocomplete, caching, rate limiting, background processing, and horizontally scaled Node.js services.',
    disclaimer:
      'The live link is a frontend preview. Search and autocomplete need the API, MongoDB and Redis, which are not connected to this Vercel deployment yet.',
    technologies: [
      'React',
      'JavaScript',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Mongoose',
      'Redis',
      'BullMQ',
      'Nginx',
      'Docker',
      'Docker Compose',
    ],
    links: {
      repo: 'https://github.com/Adhyan-25/smart-search-engine',
      demo: 'https://smart-search-engine-adhyan-25.vercel.app',
    },
    demo: 'autocomplete',

    features: [
      {
        name: 'Trie-based prefix autocomplete',
        plain: 'As you type, the search box suggests words that start with what you have typed so far.',
        how: 'A trie stores words as paths of characters, one node per character. To answer a prefix, the code walks down the path for the prefix (cost proportional to the prefix length) and then collects words below that node, optionally ranked.',
        why: 'Lookup time depends on the prefix, not on how many words are stored. Trade-offs: a trie uses more memory than a sorted array with binary search, it needs rebuilding or careful updates when data changes, and it does not tolerate typos on its own.',
      },
      {
        name: 'Bounded LRU cache',
        plain: 'Keeps recent answers close by and throws away the least recently used one when the cache is full.',
        how: 'A hash map finds an entry by key in constant time. A doubly linked list orders entries by recency: a read moves the entry to the front, an insert goes to the front, and when capacity is exceeded the entry at the back is evicted. Both operations stay O(1).',
        why: 'It bounds memory while favouring hot queries. Trade-offs: the cache lives inside one process, so separate instances do not share it; it tracks recency rather than frequency, so a burst of one-off queries can push out useful entries; capacity needs tuning.',
      },
      {
        name: 'Bloom filter membership checks',
        plain: 'A fast pre-check that answers "definitely not here" or "maybe here" before a more expensive lookup.',
        how: 'A bit array plus several hash functions. Adding an item sets one bit per hash function; checking an item looks at the same bits. If any bit is 0 the item was never added. If all are 1 it might have been added, because other items can set the same bits.',
        why: 'It is compact and cheap, and it saves lookups for items that do not exist. Trade-offs: false positives are possible (false negatives are not), a standard Bloom filter cannot delete items, and its size must be chosen up front to control the false-positive rate. A "maybe" still needs the real lookup.',
      },
      {
        name: 'Consistent hashing',
        plain: 'A way to decide which node stores a key so that adding or removing a node moves only a small share of keys.',
        how: 'Nodes and keys are hashed onto the same circular space (a ring). A key belongs to the first node found going clockwise. Each node is usually placed at several points (virtual nodes) to even out the load. When a node leaves, only the keys in its arcs move to neighbours.',
        why: 'Simple modulo hashing reshuffles almost every key when the node count changes; a ring avoids that. Trade-offs: with few virtual nodes the load can be uneven, virtual nodes add memory and bookkeeping, and the ring alone does not provide replication or failure detection.',
      },
      {
        name: 'Redis token-bucket rate limiting (atomic Lua script)',
        plain: 'Limits how often one client can call the API, while still allowing short bursts.',
        how: 'Each client has a bucket with a maximum number of tokens that refills at a steady rate. Every request spends a token; with no tokens left the request is rejected. The bucket state (token count and last refill time) lives in Redis, and a Lua script performs read, refill, spend and write as one atomic step, so several Node.js instances cannot race each other.',
        why: 'Sharing the state in Redis makes the limit consistent across instances. Trade-offs: every request pays an extra Redis round trip, Redis becomes a dependency for the API, and you must decide whether to allow or block requests when Redis is unreachable.',
      },
      {
        name: 'Background analytics with a job queue',
        plain: 'Slow bookkeeping, such as recording searches, happens after the response has been sent.',
        how: 'The API adds a small job to a BullMQ queue (stored in Redis) and responds immediately. A separate worker process takes jobs from the queue, retries failures, and writes the results to MongoDB.',
        why: 'It keeps request latency low and isolates slow work. Trade-offs: analytics become eventually consistent, there is one more process to run and monitor, and retries mean a job can run more than once, so handlers should be safe to repeat.',
      },
      {
        name: 'Multiple Node.js instances behind a load balancer',
        plain: 'Several copies of the server share the incoming traffic, so one copy is not a bottleneck or a single point of failure.',
        how: 'Nginx acts as a reverse proxy and spreads requests across an upstream group of Express instances (round robin by default). Docker Compose starts the instances. Because shared state lives in Redis and MongoDB, any instance can serve any request.',
        why: 'It scales horizontally and survives an instance restart. Trade-offs: in-process state (such as the LRU cache) is not shared, there are more moving parts to configure, and the load balancer itself needs redundancy to avoid becoming the single point of failure.',
      },
      {
        name: 'Pagination, client-side caching and benchmarking',
        plain: 'Results arrive in pages, the browser remembers answers it already fetched, and the system is measured rather than guessed about.',
        how: 'The API returns a limited slice per request. The React client keeps previous responses keyed by query and page, so repeating a query does not hit the network. Benchmarking means running a load tool against the service with and without a feature to compare behaviour.',
        why: 'Pages keep responses small and the client cache makes repeated typing feel instant. Trade-offs: offset pagination gets slower on deep pages and can shift when data changes, a client cache can show stale results, and benchmark results depend on the machine, so no numbers are published here.',
      },
    ],

    architecture: {
      title: 'Architecture as designed',
      summary:
        'Client, then Nginx, then multiple Node.js/Express instances, which share Redis and MongoDB. A BullMQ worker handles background jobs.',
      note: 'This diagram shows the intended design of an experimental project. It is not verified production infrastructure.',
      layers: [
        { id: 'client', nodes: [{ name: 'Client', role: 'React app: search box, client-side cache' }] },
        { id: 'proxy', via: 'HTTP requests', nodes: [{ name: 'Nginx', role: 'Reverse proxy and load balancer' }] },
        {
          id: 'api',
          via: 'Requests spread across instances',
          nodes: [
            { name: 'Node.js / Express #1', role: 'API instance' },
            { name: 'Node.js / Express #2', role: 'API instance' },
            { name: 'Node.js / Express #N', role: 'API instance' },
          ],
        },
        {
          id: 'state',
          via: 'Shared state and data',
          nodes: [
            { name: 'Redis', role: 'Shared cache, rate-limit state, job queue' },
            { name: 'MongoDB', role: 'Persistent data (via Mongoose)' },
          ],
        },
        {
          id: 'worker',
          async: true,
          via: 'Background path: jobs queued in Redis',
          nodes: [{ name: 'BullMQ worker', role: 'Processes analytics jobs, writes results to MongoDB' }],
        },
      ],
      components: [
        { name: 'Client', description: 'The React front end. Sends search requests and keeps earlier responses so repeated queries need no network call.' },
        { name: 'Nginx', description: 'Receives every request and forwards it to one of the API instances, so no single instance carries all the traffic.' },
        { name: 'Node.js / Express instances', description: 'Identical API servers. They run the search logic (trie, LRU cache, Bloom filter) and check the rate limit before answering.' },
        { name: 'Redis', description: 'Shared in-memory store used for the cache, the token-bucket state, and the BullMQ queue.' },
        { name: 'MongoDB', description: 'The persistent database, accessed through Mongoose.' },
        { name: 'BullMQ worker', description: 'A separate process that takes analytics jobs from the queue and stores the results, away from the request path.' },
      ],
    },
  },
  {
    slug: 'halodive',
    coverSrc: '/images/projects/halodive.gif',
    coverWidth: 928,
    coverHeight: 672,
    coverAlt: 'Halodive answering a spoken question about which team had the largest gain on screen',
    title: 'Halodive',
    subtitle: 'Voice and screen assistant for Windows',
    status: 'Desktop app',
    featured: true,
    categories: ['AI', 'Desktop', 'Accessibility'],
    description:
      'Ask questions about the active window or control Windows by voice. Halodive handles shortcuts like “next tab” locally and lets you choose a local or cloud model for screen questions.',
    technologies: ['Python', 'Rust', 'Whisper', 'Ollama', 'Windows'],
    links: {
      repo: 'https://github.com/Adhyan-25/halodive',
    },
    features: [
      { name: 'Screen questions', plain: 'Ask about a chart or document while keeping the window in focus.' },
      { name: 'Local shortcuts', plain: 'Scroll or switch tabs by voice without an API key or a call to a language model.' },
      { name: 'Voice interruption', plain: 'Say “cancel task” to stop a response and keep the microphone ready for your next request.' },
    ],
  },
  {
    slug: 'halo',
    coverAlt: 'Halo landing page with a link to its AI workbench',
    title: 'Halo',
    subtitle: 'Local-first adaptive AI model routing workbench',
    status: 'Live demo',
    featured: true,
    notebookMotif: 'halo',
    categories: ['AI', 'Developer tools', 'Full-stack'],
    description:
      'A local-first workbench that routes each workflow step between models, validates cited results, and retries when an output fails its checks. Compare adaptive, local-only, and cloud-only policies on the same task.',
    highlight:
      'Try the hosted workbench in demo mode, compare routing policies, and inspect the citations, validation checks, and routing decisions behind each run.',
    technologies: ['Python', 'JavaScript', 'Vercel', 'SQLite', 'Ollama', 'LLM routing'],
    links: {
      repo: 'https://github.com/Adhyan-25/HALO',
      demo: 'https://halo-adhyan-25.vercel.app',
    },
    terminalGuide: {
      title: 'HALO CLI',
      summary: 'Run HALO’s model router from your terminal. Use Smart routing to choose models by stage, or pin one for the run.',
      commands: ['npm install -g halo-workbench', 'halo run "Draft a study plan"'],
      requirements: 'Requires Node.js 22+ and Ollama with a local model for local runs. The Windows x64 download bundles Node.js.',
      features: [
        'List installed Ollama models with halo models. Run locally without opening HALO Desktop.',
        'Switch models with /model during an interactive Smart run. The switch takes effect at the next stage.',
        'Opt in to exact source excerpts for citation checks. Read routing decisions and usage in the terminal or as JSON.',
        'Hosted cloud models require explicit approval. The CLI does not give models shell access or write to your repository.',
      ],
      docs: 'https://github.com/Adhyan-25/HALO/blob/main/docs/HALO_CLI.md',
    },
    features: [
      { name: 'Adaptive model routing', plain: 'Choose a model for each workflow stage and escalate when a result fails validation.' },
      { name: 'Cited briefs', plain: 'Turn source notes into short briefs with citations checked against the original text.' },
      { name: 'Compare routing policies', plain: 'Run the same task with adaptive, selected-model-only, and fallback-model-only policies.' },
    ],
  },
  {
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
    links: {
      repo: 'https://github.com/Soul-Ninja/APIGuard',
      demo: 'https://apiguard-adhyan-25.vercel.app/?theme=light',
    },
    features: [
      { name: 'Authorization checks', plain: 'Compares two identities to find unauthorized access to another user’s data.' },
      { name: 'Dependency graph', plain: 'Follows resource IDs across API operations to plan meaningful checks.' },
      { name: 'CI reporting', plain: 'Publishes findings as SARIF and pull request summaries.' },
    ],
  },
  {
    slug: 'magicmarket',
    coverHeight: 978,
    coverAlt: 'MagicMarket search page with natural-language query and API filters',
    title: 'MagicMarket',
    subtitle: 'Semantic API discovery and MCP server',
    status: 'Live preview',
    featured: true,
    notebookMotif: 'market',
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
  },
  {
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
    links: {
      repo: 'https://github.com/Adhyan-25/guidehub',
      demo: 'https://guidehub-app.vercel.app',
    },
    features: [
      { name: 'Cited repository overview', plain: 'Every guide claim links back to the files and lines it came from.' },
      { name: 'Reading path and architecture map', plain: 'See what to read first and how modules connect.' },
      { name: 'Codebase Q&A', plain: 'Ask questions and check the answer against cited source lines.' },
    ],
  },
  {
    slug: 'apilimiter',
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
  },
];

export const featuredPreviewProjects = projects.filter(
  ({ featured, coverAlt }) => featured === true && typeof coverAlt === 'string' && coverAlt.trim().length > 0,
);

export const archiveProjects = projects.filter((project) => !featuredPreviewProjects.includes(project));

export const initialPreviewProject = featuredPreviewProjects.find((project) => project.initialPreview === true)
  ?? featuredPreviewProjects[0]
  ?? null;
