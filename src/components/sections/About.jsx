import { interests } from '../../data/interests.js';
import { PixelGlyph } from '../city/City.jsx';
import { interestGlyphs } from './glyphs.js';
import { PixelHeadingText } from './PixelTitle.jsx';

export default function About() {
  return (
    <section id="about" className="outside" aria-labelledby="about-title" tabIndex={-1}>
      <div className="container">
        <div className="outside__head">
          <h2 id="about-title" data-reveal="left"><PixelHeadingText text="Outside work" className="section-title-text" /></h2>
          <p>A few things I do for fun.</p>
        </div>
        <ul className="shelf">
          {interests.map(({ id, name, details }, index) => (
            <li key={id} className="shelf__item" data-reveal="drop" style={{ '--i': index }} data-card>
              <div className="shelf__object">{interestGlyphs[id] && <PixelGlyph rows={interestGlyphs[id]} />}</div>
              <div className="shelf__label">
                <h3>{name}</h3>
                {details?.length > 0 && (
                  <dl>
                    {details.map(({ label, value, href }) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{href
                          ? <a href={href} target="_blank" rel="noopener noreferrer">{value}<span className="sr-only"> (opens in a new tab)</span></a>
                          : value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
