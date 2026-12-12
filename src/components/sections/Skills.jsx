import { Braces, Container, Database, Layers, Network, Server, Workflow } from 'lucide-react';
import { skillGroups } from '../../data/skills.js';
import Section from './Section.jsx';
import '../../styles/skills-circuit.css';

const icons = {
  languages: Braces,
  frontend: Layers,
  backend: Server,
  ai: Workflow,
  data: Database,
  infra: Container,
  cs: Network,
};

export default function Skills() {
  return (
    <Section id="skills" title="Skills" story storySymbol="skills" tabIndex={-1}>
      <ul className="story-stack skills-circuit" aria-label="Skill groups">
        {skillGroups.map(({ id, label, items }) => {
          const Icon = icons[id];
          return (
            <li key={id} className="story-card" data-skill-group={id}>
              <div className="story-card__heading">
                {Icon && <Icon size={20} strokeWidth={1.65} aria-hidden="true" />}
                <h3>{label}</h3>
              </div>
              <ul className="story-card__skills" aria-label={label}>
                {items.map(({ name, note }) => (
                  <li key={name}>
                    {name}{note && <span className="dim"> ({note})</span>}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
