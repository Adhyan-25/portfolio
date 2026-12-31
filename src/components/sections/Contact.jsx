import { ArrowUpRight } from 'lucide-react';
import { profile } from '../../data/profile.js';
import { projects } from '../../data/projects.js';
import { Building, Sky } from '../city/City.jsx';
import CopyButton from '../ui/CopyButton.jsx';
import { PixelHeadingText } from './PixelTitle.jsx';

export default function Contact() {
  const { email, ...socials } = profile.contact;
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title" tabIndex={-1}>
      <Sky night />
      <div className="container contact__copy">
        <h2 id="contact-title" data-reveal="left"><PixelHeadingText text="Get in touch" className="section-title-text" /></h2>
        <div className="contact__primary">
          <a className="contact__email" href={email.href}>{email.value}</a>
          <CopyButton value={email.value} what="Email address" />
        </div>
        <ul className="contact__social">
          {Object.values(socials).map((item) => (
            <li key={item.label}>
              <a href={item.href} target="_blank" rel="noopener noreferrer">{item.label} <ArrowUpRight size={16} aria-hidden="true" /></a>
            </li>
          ))}
        </ul>
      </div>
      <div className="street street--night" aria-hidden="true">
        <div className="street__row">{projects.map(({ slug }) => <span key={slug} data-lit><Building slug={slug} /></span>)}</div>
      </div>
      <div className="pavement" aria-hidden="true" />
    </section>
  );
}
