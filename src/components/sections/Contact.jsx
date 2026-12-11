import { ArrowUpRight } from 'lucide-react';
import { profile } from '../../data/profile.js';
import CopyButton from '../ui/CopyButton.jsx';
import Section from './Section.jsx';

export default function Contact() {
  const { email, ...socials } = profile.contact;
  return (
    <Section id="contact" title="Get in touch">
      <div className="contact__primary">
        <a className="contact__email" href={email.href}>{email.value} <ArrowUpRight size={21} aria-hidden="true" /></a>
        <CopyButton value={email.value} what="email address" />
      </div>
      <ul className="contact__social">
        {Object.values(socials).map((item) => (
          <li key={item.label}>
            <a href={item.href} target="_blank" rel="noopener noreferrer">{item.label} <ArrowUpRight size={15} aria-hidden="true" /></a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
