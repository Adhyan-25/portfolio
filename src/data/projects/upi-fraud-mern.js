export default {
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
  preview: { kind: 'embed', title: 'Frontend preview' },
  links: {
    repo: 'https://github.com/Adhyan-25/upi-fraud-mern',
    demo: 'https://upi-fraud-mern.vercel.app',
  },
  features: [
    { name: 'Pattern-based risk review', plain: 'Surfaces suspicious transfer patterns with human-readable reasons for analyst review.' },
    { name: 'Synthetic data experiments', plain: 'Generates made-up transaction data so the detection workflow can be explored safely.' },
    { name: 'Case workflow', plain: 'Designed for analysts to inspect flagged transfers, update status and add notes.' },
  ],
};
