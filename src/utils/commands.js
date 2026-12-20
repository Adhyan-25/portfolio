// Terminal command engine.
//
// Nothing here runs shell commands or evaluates input. Input is matched against
// an explicit allowlist, and every result is plain data (text, links, buttons)
// that React renders as escaped text.
import { FILES } from './terminal/catalog.js';
import { closestCommand, normalizeInput } from './terminal/input.js';
import { chips, handlers, sudoResult, text } from './terminal/responses.js';

export { COMMANDS, PRIMARY_COMMANDS } from './terminal/catalog.js';
export { complete, normalizeInput } from './terminal/input.js';

// `cat about.md`, `cat projects/`, `cat skills` ... all map to the matching command.
function catResult(args, ctx) {
  const arg = args[0];
  if (!arg) {
    return { lines: [text('usage: cat <file>', 'error'), text("Run 'ls' to see the files.", 'dim'), chips(['ls'])] };
  }
  const base = arg.replace(/\/+$/, '').replace(/\.[a-z]+$/, '');
  const match = FILES.find((f) => f.file.replace(/\/+$/, '').replace(/\.[a-z]+$/, '') === base);
  if (!match) {
    return {
      lines: [text(`cat: ${arg.slice(0, 40)}: No such file or directory`, 'error'), chips(['ls'])],
    };
  }
  return runCommand(match.command, ctx);
}

// Returns { lines, action? }. action: 'clear' | a navigation or link action.
export function runCommand(raw, ctx = {}) {
  const input = normalizeInput(raw);
  if (!input) return { lines: [] };

  const tokens = input.toLowerCase().split(' ');
  const [name, ...args] = tokens;

  if (name === 'clear') return { lines: [], action: 'clear' };
  if (name === 'sudo') return sudoResult(args);
  if (name === 'cat') return catResult(args, ctx);

  const handler = Object.prototype.hasOwnProperty.call(handlers, name) ? handlers[name] : null;
  if (handler) return { lines: handler(args, ctx) };

  const shown = name.slice(0, 40);
  const suggestion = closestCommand(name);
  return {
    lines: [
      text(`command not found: ${shown}`, 'error'),
      ...(suggestion ? [text(`Did you mean '${suggestion}'?`, 'dim')] : []),
      text("Type 'help' to see available commands.", 'dim'),
      chips(suggestion ? ['help', suggestion] : ['help']),
    ],
  };
}
