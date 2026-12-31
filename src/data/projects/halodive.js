export default {
  slug: 'halodive',
  hue: '#cdbfea',
  coverSrc: '/images/projects/halodive-poster.webp',
  preview: { kind: 'recording', src: '/images/projects/halodive-inline.gif' },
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
};
