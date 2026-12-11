import { profile } from '../../data/profile.js';
import Section from './Section.jsx';

export default function Education() {
  return (
    <Section id="education" title="Education" tone="alt" story storySymbol="education">
      <ol className="story-stack education-timeline" role="list" aria-label="Education, most recent first">
        {profile.education.map(({ degree, institution, university }) => {
          return (
            <li key={degree} className="education-timeline__step">
              <article className="education-timeline__entry">
                <div className="story-card__heading">
                  <h3>{degree}</h3>
                </div>
                <div className="story-card__school">
                  <p>{institution}</p>
                  {university && <p className="dim">{university}</p>}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
