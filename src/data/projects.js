import levelUp from './projects/level-up.js';
import divagram from './projects/divagram.js';
import upiFraudMern from './projects/upi-fraud-mern.js';
import smartSearchEngine from './projects/smart-search-engine.js';
import halodive from './projects/halodive.js';
import halo from './projects/halo.js';
import apiguard from './projects/apiguard.js';
import magicmarket from './projects/magicmarket.js';
import guidehub from './projects/guidehub.js';
import apilimiter from './projects/apilimiter.js';

// Edit individual entries in projects/<slug>.js. This order is preserved within each group.
export const projects = [
  levelUp,
  divagram,
  upiFraudMern,
  smartSearchEngine,
  halodive,
  halo,
  apiguard,
  magicmarket,
  guidehub,
  apilimiter,
];

export const featuredPreviewProjects = projects.filter(
  ({ featured, coverAlt }) => featured === true && typeof coverAlt === 'string' && coverAlt.trim().length > 0,
);

export const archiveProjects = projects.filter((project) => !featuredPreviewProjects.includes(project));

export const initialPreviewProject = featuredPreviewProjects.find((project) => project.initialPreview === true)
  ?? featuredPreviewProjects[0]
  ?? null;
