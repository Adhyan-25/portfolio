import { projects } from '../../data/projects.js';
import { COMMANDS, FILES } from './catalog.js';

export function normalizeInput(raw) {
  return String(raw ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

function distance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

export function closestCommand(word) {
  let best = null;
  let bestScore = 3;
  COMMANDS.forEach((cmd) => {
    const score = distance(word, cmd.split(' ')[0]);
    if (score < bestScore) {
      best = cmd;
      bestScore = score;
    }
  });
  return best;
}

// ---- tab completion ----
function commonPrefix(list) {
  if (!list.length) return '';
  let prefix = list[0];
  for (const item of list) {
    while (!item.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

// Commands whose argument can be tab-completed, and where the choices come from.
const ARGUMENT_CHOICES = {
  projects: () => projects.map((p) => p.slug),
  cat: () => FILES.map((f) => f.file),
};

export function complete(rawValue) {
  const value = String(rawValue ?? '').replace(/^\s+/, '').toLowerCase();
  if (!value) return { value: '', options: [] };

  const space = value.indexOf(' ');
  const name = space === -1 ? '' : value.slice(0, space);

  let candidates;
  let head = '';
  if (Object.hasOwn(ARGUMENT_CHOICES, name)) {
    head = `${name} `;
    const partial = value.slice(head.length);
    candidates = ARGUMENT_CHOICES[name]().filter((c) => c.startsWith(partial));
  } else {
    candidates = COMMANDS.filter((c) => c.startsWith(value));
  }
  if (!candidates.length) return { value, options: [] };

  return { value: head + commonPrefix(candidates), options: candidates };
}
