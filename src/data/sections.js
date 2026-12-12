// Sections used by navigation, scroll tracking, and the terminal.
//   id      must match the id on the section element (components/sections/Section.jsx)
//   label   shown in the navigation
//   prompt  the "command" drawn as the section heading, e.g. `$ cat about.md`
//   file    the file name `ls` lists (and `cat <file>` opens)

export const sections = [
  { id: 'projects', label: 'Projects', prompt: 'ls projects/', file: 'projects/' },
  { id: 'skills', label: 'Skills', prompt: 'cat skills.json', file: 'skills.json' },
  { id: 'about', label: 'About', prompt: 'cat about.md', file: 'about.md' },
  { id: 'education', label: 'My Journey', prompt: 'cat education.txt', file: 'education.txt' },
  { id: 'contact', label: 'Contact', prompt: './contact.sh', file: 'contact.sh' },
];
