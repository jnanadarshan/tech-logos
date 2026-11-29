// Validates data and logos, then writes dist/index.json.  --check fails if dist is out of date.
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { problems } from './svg.mjs';

const REPO = 'jnanadarshan/tech-logos';
const CATEGORIES = ['fabless', 'ip', 'idm', 'memory', 'foundry', 'equipment', 'eda', 'materials', 'osat'];
const { version } = JSON.parse(await readFile('package.json', 'utf8'));
const companies = JSON.parse(await readFile('data/companies.json', 'utf8'));
const base = `https://cdn.jsdelivr.net/gh/${REPO}@${version}`;
const errors = [];
const seen = new Set();
const logos = [];

for (const c of companies) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id)) errors.push(`${c.id}: bad id`);
  if (seen.has(c.id)) errors.push(`${c.id}: duplicate id`);
  seen.add(c.id);
  if (!CATEGORIES.includes(c.category)) errors.push(`${c.id}: unknown category ${c.category}`);
  const files = await readdir(`logos/${c.id}`).catch(() => []);
  if (!c.logo) {
    if (files.length) errors.push(`${c.id}: has files but no source record`);
    continue;
  }
  if (!c.logo.source?.startsWith('https://')) errors.push(`${c.id}: missing source URL`);
  if (!files.includes('color.svg')) errors.push(`${c.id}: missing color.svg`);
  const variants = {};
  for (const file of files.sort()) {
    if (!['color.svg', 'mono.svg', 'wordmark.svg'].includes(file)) {
      errors.push(`${c.id}: unexpected file ${file}`);
      continue;
    }
    for (const p of problems(await readFile(`logos/${c.id}/${file}`, 'utf8'))) errors.push(`${c.id}/${file}: ${p}`);
    variants[file.replace('.svg', '')] = `${base}/logos/${c.id}/${file}`;
  }
  const { name, category, website, wikidata, logo } = c;
  logos.push({ id: c.id, name, category, website, wikidata, variants, source: logo.source, verified: logo.verified });
}
for (const dir of await readdir('logos')) if (!seen.has(dir) && !dir.startsWith('.')) errors.push(`logos/${dir}: no company entry`);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const index =
  JSON.stringify(
    { version, notice: 'Logos are trademarks of their owners. See TRADEMARKS.md.', count: logos.length, logos },
    null,
    2
  ) + '\n';
if (process.argv.includes('--check')) {
  if ((await readFile('dist/index.json', 'utf8').catch(() => '')) !== index) {
    console.error('dist/index.json is out of date: run npm run build');
    process.exit(1);
  }
} else {
  await mkdir('dist', { recursive: true });
  await writeFile('dist/index.json', index);
}
console.log(`ok: ${logos.length} logos, ${companies.length - logos.length} companies without one`);
