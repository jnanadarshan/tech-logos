# tech-logos

SVG logos of technology companies, starting with semiconductors, served as static files. No API key, no server.

Documentation: <https://jnanadarshan.github.io/tech-logos/>

## Use

Index of every logo, with URLs:

    https://cdn.jsdelivr.net/gh/jnanadarshan/tech-logos@0.1.0/dist/index.json

A single logo:

    https://cdn.jsdelivr.net/gh/jnanadarshan/tech-logos@0.1.0/logos/asml/color.svg

Pin a version in production. Categories: `fabless`, `ip`, `idm`, `memory`, `foundry`, `equipment`, `eda`, `materials`, `osat`.

## Status

Early release. Logos were collected from Wikimedia Commons through Wikidata and are marked `"verified": false`
until checked against the company's own brand or press page.

**Read [TRADEMARKS.md](TRADEMARKS.md) before using any logo.**

## Develop

    npm ci
    npm run fetch      # download missing logos
    npm run build      # validate and write dist/index.json
    npm test

## Licence

Code: [MIT](LICENSE). Metadata in `data/` and `dist/`: CC0 1.0. Logos: not licensed by this project.
