import ScrollReveal from '../projects/ScrollReveal.jsx';

// Section wrapper with an editorial layout: on wide screens the heading sits in
// a sticky left column and the content in the right one; on phones they stack.
//   tone="alt"  draws the section on a slightly lighter band for visual rhythm.
export default function Section({ id, title, tone, reveal = false, children }) {
  const content = (
    <>
      <header className="section__head">
        <h2 id={`${id}-title`} className="section__title">
          {title}
        </h2>
      </header>
      <div className="section__body">{children}</div>
    </>
  );

  return (
    <section id={id} className={`section${tone === 'alt' ? ' section--alt' : ''}`} aria-labelledby={`${id}-title`}>
      {reveal ? (
        <ScrollReveal className="container section__layout">{content}</ScrollReveal>
      ) : (
        <div className="container section__layout">{content}</div>
      )}
    </section>
  );
}
