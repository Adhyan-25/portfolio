import { projects } from '../../data/projects.js';

// A strip of tools from the projects that slides sideways as the page scrolls. Decoration only.
const words = [...new Set(projects.flatMap(({ technologies }) => technologies))].slice(0, 18);

export default function Ribbon({ reverse = false }) {
  return (
    <div className={`ribbon${reverse ? ' ribbon--reverse' : ''}`} aria-hidden="true">
      <p>{[...words, ...words].map((word, index) => <span key={index}>{word}</span>)}</p>
    </div>
  );
}
