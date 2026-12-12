import Interests from './Interests.jsx';
import Section from './Section.jsx';
import '../../styles/about-mobile-story.css';

export default function About() {
  return (
    <Section id="about" title="Outside work" tabIndex={-1}>
      <div className="about">
        <div className="prose">
          <p>Away from my computer, I like to run, lift, and read philosophy and classic novels. When I put on music, Jagjit Singh is a favorite.</p>
        </div>
      </div>
      <Interests />
    </Section>
  );
}
