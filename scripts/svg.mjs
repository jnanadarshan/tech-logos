import { optimize } from 'svgo';

export const MAX_BYTES = 100_000;

export const optimizeSvg = (svg) =>
  optimize(svg, {
    multipass: true,
    plugins: ['preset-default', 'removeScripts', 'removeTitle', 'removeDimensions'],
  }).data;

/** Reasons an optimised SVG must not be published. */
export function problems(svg) {
  const checks = [
    [!/^<svg[\s>]/.test(svg), 'not an SVG'],
    [!/<svg[^>]*\sviewBox=/.test(svg), 'no viewBox'],
    [/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg), 'active content'],
    [/<!ENTITY/i.test(svg), 'XML entity'],
    [/<image[\s>]|data:image/i.test(svg), 'embedded raster'],
    [/<text[\s>]/i.test(svg), 'live text'],
    [/(?:href\s*=\s*["']|url\(\s*["']?|@import\s+["']?)\s*(?!#)[^"')\s]/i.test(svg), 'external reference'],
    [Buffer.byteLength(svg) > MAX_BYTES, `over ${MAX_BYTES / 1000} kB`],
  ];
  return checks.filter(([failed]) => failed).map(([, why]) => why);
}
