import { skillGroups } from '../src/data/skills.js';

console.log('<!-- portfolio-skills:start -->');
for (const { label, items } of skillGroups) {
  console.log('- **' + label + ':** ' + items.map(({ name }) => name).join(', '));
}
console.log('<!-- portfolio-skills:end -->');
