// Colour modes offered by the header switcher, the command palette and the
// `theme` terminal command. The actual colours live in src/styles/tokens.css
// under :root[data-theme='<id>'].
//
// To add a theme: add an entry here and a matching CSS block in tokens.css.

export const DEFAULT_THEME = 'light';

export const themes = [
  { id: 'light', label: 'Light', description: 'Warm paper with green and lime accents' },
  { id: 'dark', label: 'Dark', description: 'Deep charcoal with the same green and lime accents' },
];
