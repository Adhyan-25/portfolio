import assert from 'node:assert/strict';
import test from 'node:test';
import { COMMANDS, PRIMARY_COMMANDS, complete, runCommand } from '../src/utils/commands.js';

test('every advertised terminal command is handled', () => {
  for (const shortcut of PRIMARY_COMMANDS) assert.ok(COMMANDS.includes(shortcut));
  for (const command of COMMANDS) {
    const { lines } = runCommand(command);
    assert.ok(!lines[0]?.text?.startsWith('command not found'), command);
  }
  assert.equal(runCommand(' clear ').action, 'clear');
  assert.deepEqual(runCommand('cat about.md'), runCommand('about'));
});

test('unknown input never dispatches inherited object methods', () => {
  for (const name of ['constructor', '__proto__']) {
    assert.deepEqual(complete(name + ' ').options, []);
    assert.match(runCommand(name).lines[0].text, /command not found/);
  }
});
