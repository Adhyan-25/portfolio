import { PixelHeadingText } from './PixelTitle.jsx';
import SectionStorySymbol from './SectionStorySymbol.jsx';

export default function Section({ id, title, tone, story = false, storySymbol, tabIndex, children }) {
  return (
    <section id={id} tabIndex={tabIndex} className={`section${tone === 'alt' ? ' section--alt' : ''}${story ? ' section--story' : ''}`} aria-labelledby={`${id}-title`}>
      <div className="container wrap section__layout">
        <h2 id={`${id}-title`} className={storySymbol ? "section__title section__title--symbol" : "section__title"}>
          <PixelHeadingText text={title} className="section-title-text" />
          {storySymbol && <SectionStorySymbol name={storySymbol} title={title} />}
        </h2>
        <div className="section__body">{children}</div>
      </div>
    </section>
  );
}
