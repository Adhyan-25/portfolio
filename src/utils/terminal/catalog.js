import { sections } from '../../data/sections.js';

// Shown as always-visible buttons under the terminal input.
export const PRIMARY_COMMANDS = [
  'help',
  'about',
  'projects',
  'skills',
  'interests',
  'education',
  'contact',
  'neofetch',
];

export const HELP_ROWS = [
  ['help', 'List available commands'],
  ['whoami', 'Short introduction'],
  ['about', 'More about me'],
  ['interests', 'Hobbies and details'],
  ['skills', 'Technologies I work with'],
  ['projects', 'List projects'],
  ['projects <slug>', 'Show one project'],
  ['education', 'Where I study'],
  ['contact', 'Email and social links'],
  ['ls', 'List the files on this site'],
  ['cat <file>', 'Open one of those files'],
  ['neofetch', 'Quick profile card'],
  ['clear', 'Clear the screen'],
  ['date', 'Show the current date'],
  ['sudo hire-me', 'Worth a try'],
  ['exit', 'Close the session (sort of)'],
];

// Completion offers each command once, even when help shows several argument forms.
export const COMMANDS = [...new Set(HELP_ROWS.map(([usage]) => usage.split(' <')[0]))];

// Files listed by `ls` and opened by `cat <file>`: one per section, plus interests.
export const FILES = [
  ...sections.map((s) => ({ file: s.file, label: s.label, command: s.id })),
  { file: 'interests.md', label: 'Interests', command: 'interests' },
];
