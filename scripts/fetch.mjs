// Finds each company's logo through Wikidata (property P154) and downloads SVGs from Wikimedia Commons.
// Usage: node scripts/fetch.mjs   (existing logos are kept; delete a folder to fetch it again)
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { optimizeSvg, problems } from './svg.mjs';

const UA = { 'User-Agent': 'tech-logos-fetch/0.1' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: UA });
    if (res.status !== 429) {
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return res;
    }
    await sleep(1000 * (Number(res.headers.get('retry-after')) || 10));
  }
  throw new Error(`rate limited ${url}`);
}
const api = async (host, params) =>
  (await get(`https://${host}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`)).json();

const rows = (await readFile('scripts/companies.tsv', 'utf8')).trim().split('\n').map((l) => l.split('\t'));
const old = await readFile('data/companies.json', 'utf8').then(JSON.parse, () => []);
const out = [];
for (const [id, name, category, title] of rows) {
  const prior = old.find((c) => c.id === id);
  if (prior?.note?.startsWith('rejected:')) {
    out.push(prior);
    continue;
  }
  if (prior?.logo && (await access(`logos/${id}/color.svg`).then(() => true, () => false))) {
    out.push(prior);
    continue;
  }
  const entry = { id, name, category, wikidata: null, website: null, logo: null, note: null };
  out.push(entry);
  try {
    const page = (await api('en.wikipedia.org', { action: 'query', prop: 'pageprops', redirects: '1', titles: title })).query.pages[0];
    const qid = page.pageprops?.wikibase_item;
    if (!qid) throw new Error('no Wikidata item');
    entry.wikidata = qid;
    const claims = (await api('www.wikidata.org', { action: 'wbgetentities', ids: qid, props: 'claims' })).entities[qid].claims;
    const current = (list = []) => {
      const live = list.filter((c) => c.rank !== 'deprecated' && !c.qualifiers?.P582);
      return (live.find((c) => c.rank === 'preferred') ?? live.at(-1))?.mainsnak.datavalue?.value;
    };
    entry.website = current(claims.P856) ?? null;
    const file = current(claims.P154);
    if (!file) throw new Error('no logo on Wikidata');
    if (!/\.svg$/i.test(file)) throw new Error(`logo is not SVG: ${file}`);
    const info = (await api('commons.wikimedia.org', { action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', titles: `File:${file}` })).query.pages[0].imageinfo?.[0];
    if (!info) throw new Error(`file not on Commons: ${file}`);
    const svg = optimizeSvg(await (await get(info.url)).text());
    const bad = problems(svg);
    if (bad.length) throw new Error(`rejected ${file}: ${bad.join(', ')}`);
    await mkdir(`logos/${id}`, { recursive: true });
    await writeFile(`logos/${id}/color.svg`, svg);
    entry.logo = {
      file,
      source: info.descriptionurl,
      commonsLicense: info.extmetadata?.LicenseShortName?.value ?? null,
      retrieved: new Date().toISOString().slice(0, 10),
      verified: false,
    };
  } catch (e) {
    entry.note = e.message;
  }
  console.log(id, entry.logo ? `ok  ${entry.logo.file} [${entry.logo.commonsLicense}]` : `--  ${entry.note}`);
  await sleep(1500);
}
await writeFile('data/companies.json', JSON.stringify(out, null, 2) + '\n');
console.log(`${out.filter((c) => c.logo).length}/${out.length} logos`);
