// Tunable settings in one place. Change a number here instead of hunting through components.

export const config = {
  // Typewriter effect in the terminal
  typing: {
    commandDelayMs: 80, // delay per character when the command itself is typed (intro only)
    outputDelayMs: 42, // slower output leaves time to read each part as it appears
    maxOutputTicks: 160, // cap React updates while keeping short output character-by-character
  },

  // The computer builds while the street lights up, then it flies into the navigation mark.
  boot: { showMs: 1600, exitMs: 620, skipMs: 340 },

  // Category filter buttons appear only once there are at least this many projects.
  projects: { filterMinCount: 5 },

  toastMs: 5000,
};

// localStorage / sessionStorage keys. The theme key is also read by the inline
// script in index.html, so keep the two in sync.
export const STORAGE_KEYS = {
  theme: 'portfolio-theme',
  introSeen: 'portfolio-intro-seen', // sessionStorage
};
