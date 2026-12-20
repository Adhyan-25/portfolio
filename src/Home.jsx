import { memo } from 'react';
import './styles/home.css';
import FeaturedProjects from './components/projects/FeaturedProjects.jsx';
import About from './components/sections/About.jsx';
import Contact from './components/sections/Contact.jsx';
import Education from './components/sections/Education.jsx';
import Hero from './components/sections/Hero.jsx';
import Skills from './components/sections/Skills.jsx';

// The server renders the first screen. The browser picks the correct notebook
// and sticky chapters for its viewport and motion preferences.
const HomeChapters = memo(function HomeChapters() {
  return (
    <>
      <FeaturedProjects />
      <Skills />
      <About />
      <Education />
      <Contact />
    </>
  );
});

export default function Home({ introReady, mounted }) {
  return (
    <>
      <Hero introReady={introReady} mounted={mounted} />
      {mounted && <HomeChapters />}
    </>
  );
}
