import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
let count = 0;
for (const name of readdirSync(`${root}/skills`)) {
 const file = `${root}/skills/${name}/SKILL.md`;
 if (!existsSync(file)) continue;
 const content = readFileSync(file, 'utf8');
 const front = content.match(/^---\n([\s\S]*?)\n---/);
 if (!front) throw new Error(`Missing frontmatter: ${name}`);
 const metadata = parse(front[1]);
 if (metadata.name !== name || typeof metadata.description !== 'string') throw new Error(`Invalid metadata: ${name}`);
 count++;
}
console.log(`Validated ${count} skill definitions.`);
