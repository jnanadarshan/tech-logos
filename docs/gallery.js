// The gallery reads the main branch so it shows the latest logos.
const base = 'https://cdn.jsdelivr.net/gh/jnanadarshan/tech-logos@main';
const $ = (id) => document.getElementById(id);

async function load() {
  const res = await fetch(`${base}/dist/index.json`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { logos } = await res.json();

  for (const category of [...new Set(logos.map((l) => l.category))].sort()) {
    $('category').add(new Option(category, category));
  }

  const items = logos
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((logo) => {
      const url = `${base}/logos/${encodeURIComponent(logo.id)}/color.svg`;
      const li = document.createElement('li');
      const a = Object.assign(document.createElement('a'), { href: url });
      const img = Object.assign(document.createElement('img'), { src: url, alt: '', loading: 'lazy' });
      const label = document.createElement('span');
      const category = Object.assign(document.createElement('small'), { textContent: logo.category });
      label.append(logo.name, category);
      a.append(img, label);
      li.append(a);
      return { logo, li };
    });
  $('gallery').append(...items.map((i) => i.li));

  const filter = () => {
    const query = $('search').value.trim().toLowerCase();
    const category = $('category').value;
    let shown = 0;
    for (const { logo, li } of items) {
      li.hidden = !(logo.name.toLowerCase().includes(query) && (!category || logo.category === category));
      if (!li.hidden) shown++;
    }
    $('status').textContent = `${shown} of ${items.length} logos`;
  };
  $('search').addEventListener('input', filter);
  $('category').addEventListener('change', filter);
  filter();
}

load().catch((error) => {
  $('status').textContent = `Could not load the logo index (${error.message}).`;
});
