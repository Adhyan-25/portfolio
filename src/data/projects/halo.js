export default {
  slug: 'halo',
  hue: '#f7cd6b',
  coverAlt: 'Halo landing page with a link to its AI workbench',
  title: 'Halo',
  subtitle: 'Local-first adaptive AI model routing workbench',
  status: 'Live demo',
  featured: true,
  categories: ['AI', 'Developer tools', 'Full-stack'],
  description:
    'A local-first workbench that routes each workflow step between models, validates cited results, and retries when an output fails its checks. Compare adaptive, local-only, and cloud-only policies on the same task.',
  highlight:
    'Try the hosted workbench in demo mode, compare routing policies, and inspect the citations, validation checks, and routing decisions behind each run.',
  technologies: ['Python', 'JavaScript', 'Vercel', 'SQLite', 'Ollama', 'LLM routing'],
  preview: { kind: 'recording', src: '/images/projects/halo-inline.gif', width: 520, height: 325, alt: 'HALO attaches a note and answers a question by quoting the matching line' },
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
};
