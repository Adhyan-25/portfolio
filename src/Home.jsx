import { memo } from 'react';
import './styles/home.css';
import './styles/phone.css';
import About from './components/sections/About.jsx';
import Contact from './components/sections/Contact.jsx';
import Education from './components/sections/Education.jsx';
import Ribbon from './components/sections/Ribbon.jsx';
import Hero from './components/sections/Hero.jsx';
import Skills from './components/sections/Skills.jsx';
import Work from './components/sections/Work.jsx';

// The whole page is prerendered, so it reads without JavaScript.
const HomeChapters = memo(function HomeChapters() {
  return (
    <>
      <Ribbon />
      <Work />
      <Skills />
      <About />
      <Education />
      <Ribbon reverse />
      <Contact />
    </>
  );
});

export default function Home({ introReady, mounted }) {
  return (
    <>
      <Hero introReady={introReady} mounted={mounted} />
      <HomeChapters />
    </>
  );
}
