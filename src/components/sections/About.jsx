import { profile } from '../../data/profile.js';
import Interests from './Interests.jsx';
import Section from './Section.jsx';

export default function About() {
  return (
    <Section id="about" title="About">
      <div className="about">
        <div className="prose">
          {profile.about.map((p) => <p key={p}>{p}</p>)}
        </div>
      </div>
      <div className="about__interests">
        <Interests />
      </div>
    </Section>
  );
}
