// Skill groups shown in the Skills section and the `skills` terminal command.
// No proficiency scores: this is a list of what I work with and study.
// Add an item: { name: 'Name', note: 'optional short note' }

export const skillGroups = [
  {
    id: 'languages',
    label: 'Languages',
    items: [
      { name: 'JavaScript' },
      { name: 'TypeScript' },
      { name: 'Python' },
      { name: 'Lua', note: 'Redis scripts' },
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend and visualization',
    items: [
      { name: 'React' },
      { name: 'Next.js' },
      { name: 'Responsive UI and accessibility' },
      { name: 'Tailwind CSS' },
      { name: 'shadcn/ui' },
      { name: 'D3.js' },
      { name: 'TanStack Query' },
      { name: 'React Router' },
      { name: 'React Hook Form' },
      { name: 'Zod' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    items: [
      { name: 'Node.js' },
      { name: 'Express.js' },
      { name: 'FastAPI and Flask' },
      { name: 'REST APIs' },
      { name: 'API security and authorization' },
      { name: 'BullMQ', note: 'job queues' },
    ],
  },
  {
    id: 'ai',
    label: 'AI and model workflows',
    items: [
      { name: 'LLM integration and model routing' },
      { name: 'Ollama', note: 'local models' },
      { name: 'Cited output and validation workflows' },
    ],
  },
  {
    id: 'data',
    label: 'Databases and caching',
    items: [{ name: 'PostgreSQL' }, { name: 'MongoDB' }, { name: 'Mongoose' }, { name: 'Redis' }, { name: 'pgvector' }],
  },
  {
    id: 'infra',
    label: 'Infrastructure and tooling',
    items: [
      { name: 'Docker' },
      { name: 'Docker Compose' },
      { name: 'Nginx' },
      { name: 'Vercel' },
      { name: 'Git' },
      { name: 'GitHub' },
    ],
  },
  {
    id: 'cs',
    label: 'Computer science fundamentals',
    items: [
      { name: 'Data structures and algorithms' },
      { name: 'Tries' },
      { name: 'LRU caches' },
      { name: 'Hashing and Bloom filters' },
      { name: 'Rate limiting' },
      { name: 'Distributed systems concepts' },
    ],
  },
];
