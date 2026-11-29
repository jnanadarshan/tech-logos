# Contributing

1. Add the company to `scripts/companies.tsv` and `data/companies.json`.
2. Put the official SVG in `logos/<id>/color.svg` (optional: `mono.svg`, `wordmark.svg`).
3. Record `logo.source` (an https page the file came from) and `logo.retrieved`.
4. Set `logo.verified` to `true` only after comparing with the company's brand or press page.
5. Run `npm test && npm run build`.

Not accepted: traced, redrawn or AI-generated logos, embedded raster images, live text, scripts, external
references, files over 100 kB, or logos whose brand terms forbid redistribution.
