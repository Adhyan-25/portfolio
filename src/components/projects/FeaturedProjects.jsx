import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projects.js';
import ScrollReveal from './ScrollReveal.jsx';

const previewProjects = new Set(['halo', 'apiguard', 'magicmarket', 'guidehub']);

// Read only the non-sticky slots so the transforms don't feed back into the
// scroll measurements. One passive listener, and only while the deck is nearby.
function useProjectDepth(deckRef) {
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const stacked = window.matchMedia('(min-width: 48rem) and (min-height: 38rem) and (pointer: fine)');
    const slots = [...deck.children];
    const clamp = (value) => Math.max(0, Math.min(value, 1));
    let frame = 0;
    let nearby = !('IntersectionObserver' in window);
    let listening = false;

    const draw = () => {
      frame = 0;
      const height = window.innerHeight;
      const tops = slots.map((slot) => slot.getBoundingClientRect().top);
      const desktop = stacked.matches;
      const progress = (top) => clamp((height * 0.94 - top) / (height * 0.57));
      slots.forEach((slot, index) => {
        const arriving = 1 - progress(tops[index]);
        const leaving = desktop && index < slots.length - 1 ? progress(tops[index + 1]) : 0;
        slot.style.setProperty('--project-scale', (1 - arriving * (desktop ? 0.10 : 0.035) - leaving * 0.045).toFixed(4));
        slot.style.setProperty('--project-tilt', `${(arriving * (desktop ? 9 : 3)).toFixed(2)}deg`);
        slot.style.setProperty('--project-slide', `${(arriving * (desktop ? 34 : 9)).toFixed(2)}px`);
        slot.style.setProperty('--project-lift', `${(arriving * (desktop ? 24 : 10) - leaving * 9).toFixed(2)}px`);
      });
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(draw); };
    const sync = () => {
      if (nearby && motion.matches && !listening) {
        listening = true;
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        schedule();
      } else if ((!nearby || !motion.matches) && listening) {
        listening = false;
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (listening) schedule();
    };
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      sync();
    }, { rootMargin: '160px' }) : null;
    observer?.observe(deck);
    motion.addEventListener('change', sync);
    stacked.addEventListener('change', sync);
    sync();
    return () => {
      observer?.disconnect();
      motion.removeEventListener('change', sync);
      stacked.removeEventListener('change', sync);
      nearby = false;
      sync();
    };
  }, [deckRef]);
}

function ProjectPreview({ project }) {
  const [imageFailed, setImageFailed] = useState(false);
  const screenshot = previewProjects.has(project.slug) ? `/project-previews/${project.slug}.webp` : null;
  return (
    <div className="home-project__screen">
      {screenshot && !imageFailed ? (
        <img
          className="home-project__screenshot"
          src={screenshot}
          width={960}
          height={600}
          loading="lazy"
          decoding="async"
          draggable={false}
          alt=""
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="home-project__preview-fallback">
          <span>Landing preview unavailable</span>
          <strong>{project.title}</strong>
          <span>Open the project to see it live.</span>
        </div>
      )}
    </div>
  );
}

export default function FeaturedProjects({ onOpenProject }) {
  const featured = projects.filter((project) => project.featured && project.links?.demo);
  const deckRef = useRef(null);
  useProjectDepth(deckRef);

  if (!featured.length) return null;

  return (
    <section className="home-projects" aria-labelledby="home-projects-title">
      <div className="container">
        <ScrollReveal className="home-projects__heading">
          <div>
            <p className="section__prompt"><span className="section__sigil">$</span> open live demos</p>
            <h2 id="home-projects-title">Live projects</h2>
          </div>
          <a className="home-projects__all" href="#projects">Explore project details <ArrowUpRight size={15} aria-hidden="true" /></a>
        </ScrollReveal>
        <nav className="home-projects__index" aria-label="Jump to a live project">
          {featured.map((project) => (
            <a href={`#live-${project.slug}`} key={project.slug}>{project.slug === 'halo' ? 'HALO' : project.title}</a>
          ))}
        </nav>
        <ol className="home-projects__grid" ref={deckRef} style={{ '--deck-count': featured.length }} aria-label="Live projects">
          {featured.map((project, index) => (
            <li className="home-project-reveal" id={`live-${project.slug}`} key={project.slug} style={{ '--deck-row': index + 1 }}>
              <div className="home-project__pin">
                <article className="home-project">
                  <div className="home-project__copy">
                    <p className="home-project__number" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}
                    </p>
                    <h3 className="home-project__title">{project.slug === 'halo' ? 'HALO' : project.title}</h3>
                    <p className="home-project__subtitle">{project.subtitle}</p>
                    <p className="home-project__summary">{project.description}</p>
                    <div className="home-project__links">
                      <a
                        className="home-project__open"
                        href={project.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title} website in a new tab`}
                      >
                        Open live project <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        className="home-project__details"
                        onClick={() => onOpenProject(project.slug)}
                        aria-label={`View project details: ${project.title}`}
                      >
                        Details <ArrowUpRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="home-project__window" aria-hidden="true">
                    <div className="home-project__bar">
                      <span className="home-project__lights"><i /><i /><i /></span>
                      <span className="home-project__address">{new URL(project.links.demo).hostname}</span>
                      <ArrowUpRight size={14} />
                    </div>
                    <ProjectPreview project={project} />
                  </div>
                </article>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
