import { test } from 'node:test';
import assert from 'node:assert/strict';
import { optimizeSvg, problems } from './svg.mjs';

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">${body}</svg>`;

test('accepts a plain logo with internal references', () => {
  assert.deepEqual(problems(svg('<path fill="url(#a)" d="M0 0h1v1z"/><use href="#a"/>')), []);
});

for (const [name, body] of [
  ['script', '<script>alert(1)</script>'],
  ['event handler', '<path onload="x()" d="M0 0"/>'],
  ['external link', '<use href="https://example.com/a.svg#x"/>'],
  ['external css', '<path style="fill:url(https://example.com/a)" d="M0 0"/>'],
  ['raster', '<image href="data:image/png;base64,AA"/>'],
  ['text', '<text>ACME</text>'],
])
  test(`rejects ${name}`, () => assert.notDeepEqual(problems(svg(body)), []));

test('optimiser strips scripts and keeps a viewBox', () => {
  const out = optimizeSvg(
    '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>x</script><path d="M0 0h5v5z"/></svg>'
  );
  assert.deepEqual(problems(out), []);
});
