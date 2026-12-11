import { BookOpen, GraduationCap } from 'lucide-react';
import { profile } from '../../data/profile.js';
import Section from './Section.jsx';

export default function Education() {
  return (
    <Section id="education" title="Education" tone="alt" story>
      <ol className="story-stack education-timeline" role="list" aria-label="Education, most recent first">
        {profile.education.map(({ degree, institution, university }, index) => {
          const Icon = index === 0 ? GraduationCap : BookOpen;
          return (
            <li key={degree} className="education-timeline__step">
              <article className={index === 0 ? 'story-card story-card--milestone' : 'story-card'}>
                <div className="story-card__heading">
                  <Icon size={20} strokeWidth={1.65} aria-hidden="true" />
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
