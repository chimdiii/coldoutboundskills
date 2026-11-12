import { readdirSync, existsSync, mkdirSync, symlinkSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const flag = process.argv.find(x => x.startsWith('--dest='));
const dest = flag ? resolve(flag.slice(7)) : join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills');
const skills = readdirSync(join(root, 'skills')).filter(n => existsSync(join(root, 'skills', n, 'SKILL.md')));
// Preflight all conflicts before changing anything. Never overwrite an existing skill.
for (const name of skills) {
  const target = join(dest, name), source = join(root, 'skills', name);
  let stat;
  try { stat = lstatSync(target); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  if (stat && (!stat.isSymbolicLink() || realpathSync(target) !== realpathSync(source))) throw new Error(`Existing skill conflict: ${target}`);
}
mkdirSync(dest, {recursive: true});
for (const name of skills) {
  const target = join(dest, name);
  if (!existsSync(target)) symlinkSync(join(root, 'skills', name), target, 'dir');
  if (!existsSync(join(target, 'SKILL.md'))) throw new Error(`Invalid installed skill: ${name}`);
}
console.log(JSON.stringify({installed: skills.length, destination: dest, names: skills}, null, 2));
