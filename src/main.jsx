import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';
import { blockCopying } from './utils/copyProtection.js';

if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
window.scrollTo(0, 0);
blockCopying();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
