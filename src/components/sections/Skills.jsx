import { useState } from 'react';
import { projects } from '../../data/projects.js';
import { projectsUsing, skillGroups } from '../../data/skills.js';
import { projectUrl } from '../../utils/urls.js';
import { Building, PixelGlyph } from '../city/City.jsx';
import { skillGlyphs } from './glyphs.js';
import { PixelHeadingText } from './PixelTitle.jsx';

const groups = skillGroups.map((group) => ({
  ...group,
  items: group.items.map((item) => ({ ...item, used: projectsUsing(item, projects) })),
}));
const everyItem = groups.flatMap(({ items }) => items);
const opening = everyItem.find(({ name }) => name === 'TypeScript' ) ?? everyItem.find(({ used }) => used.length);

export default function Skills() {
  const [picked, setPicked] = useState(opening?.name);
  const [pointed, setPointed] = useState(null);
  const current = everyItem.find(({ name }) => name === (pointed ?? picked)) ?? opening;
  const lit = new Set(current?.used.map(({ slug }) => slug));

  return (
    <section id="skills" className="skills" aria-labelledby="skills-title" tabIndex={-1}>
      <div className="container skills__layout">
        <div className="skills__board">
          <h2 id="skills-title" data-reveal="left"><PixelHeadingText text="Skills" className="section-title-text" /></h2>
          <p className="skills__hint">Pick an underlined skill to see the projects that use it.</p>
          <div className="skills__panel">
            <div className="skills__street" aria-hidden="true">
              {projects.map(({ slug }) => <span key={slug} data-lit={lit.has(slug) || undefined}><Building slug={slug} /></span>)}
            </div>
            {current && (
              <p className="skills__answer" role="status">
                <strong>{current.name}</strong>
                <span>{current.used.map(({ slug, title }, index) => (
                  <span key={slug}>{index > 0 && ', '}<a href={projectUrl(slug)}>{title}</a></span>
                ))}</span>
              </p>
            )}
          </div>
        </div>

        <ul className="skills__groups">
          {groups.map(({ id, label, items }) => (
            <li key={id} className="skill-row" data-reveal="right">
              {skillGlyphs[id] && <PixelGlyph rows={skillGlyphs[id]} />}
              <h3>{label}</h3>
              <ul aria-label={label}>
                {items.map(({ name, note, used }) => (
                  <li key={name}>
                    {used.length ? (
                      <button type="button" className="skill" aria-pressed={picked === name}
                        onClick={() => setPicked(name)}
                        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setPointed(name); }}
                        onPointerLeave={() => setPointed(null)}>{name}</button>
                    ) : <span className="skill skill--plain">{name}</span>}
                    {note && <span className="skill__note"> ({note})</span>}
                  </li>
                ))}
              </ul>
              {/* Phones only: phone.css hides the side panel and shows this instead. */}
              {items.includes(current) && (
                <p className="skill-row__answer" role="status">
                  <span className="sr-only">{current.name} is used in </span>
                  {current.used.map(({ slug, title }) => <a key={slug} href={projectUrl(slug)}><Building slug={slug} />{title}</a>)}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
