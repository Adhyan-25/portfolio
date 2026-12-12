import Interests from './Interests.jsx';
import Section from './Section.jsx';
import '../../styles/about-mobile-story.css';
import '../../styles/about-interest-reel.css';

export default function About() {
  return (
    <Section id="about" title="Outside work" tabIndex={-1}>
      <div className="about">
        <div className="prose">
          <p>A few things I do for fun.</p>
        </div>
      </div>
      <Interests />
    </Section>
  );
}
