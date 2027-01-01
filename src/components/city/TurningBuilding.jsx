import { Building } from './City.jsx';

// The building rendered in Blender (scripts/blender) as a strip of 12 views, a
// little further round in each. effects.css moves the strip. Phones get a smaller one.
export default function TurningBuilding({ project }) {
  if (!project.featured) return <Building slug={project.slug} />;
  const strip = `/images/buildings/${project.slug}`;
  return (
    <picture className="turning">
      <source media="(max-width: 60rem)" srcSet={`${strip}-small.webp`} width="2160" height="204" />
      <img src={`${strip}.webp`} width="3600" height="340" alt="" loading="lazy" decoding="async" draggable={false} />
    </picture>
  );
}
