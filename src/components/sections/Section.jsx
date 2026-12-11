import { PixelHeadingText } from './PixelTitle.jsx';

export default function Section({ id, title, tone, story = false, children }) {
  return (
    <section id={id} className={`section${tone === 'alt' ? ' section--alt' : ''}${story ? ' section--story' : ''}`} aria-labelledby={`${id}-title`}>
      <div className="container wrap section__layout">
        <h2 id={`${id}-title`} className="section__title">
          <PixelHeadingText text={title} className="section-title-text" />
        </h2>
        <div className="section__body">{children}</div>
      </div>
    </section>
  );
}
