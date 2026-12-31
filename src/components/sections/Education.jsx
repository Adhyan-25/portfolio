import { profile } from '../../data/profile.js';
import { Knight } from '../city/City.jsx';
import { PixelHeadingText } from './PixelTitle.jsx';

// Data is newest first; a walk goes the other way.
const stops = [...profile.journey].reverse();

export default function Education() {
  return (
    <section id="education" className="journey" aria-labelledby="education-title" tabIndex={-1}>
      <div className="container">
        <h2 id="education-title" data-reveal="right"><PixelHeadingText text="My journey" className="section-title-text" /></h2>
        <div className="trail" style={{ '--stops': stops.length }}>
          <Knight />
          <ol>
            {stops.map(({ id, title, organization, detail }) => (
              <li key={id} className="trail__stop">
                <i className="trail__flag" aria-hidden="true" />
                <h3>{title}</h3>
                <p>{organization}</p>
                {detail && <p className="trail__detail">{detail}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
