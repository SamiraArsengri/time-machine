// Builds the single-file website (index.html) from the sources in src/.
// Usage: node build.mjs
// Fonts and the local photographs under assets/images/ are embedded as
// base64 so the page works as a single file; the other photographs load
// from images.unsplash.com.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url));
const b64 = (p) => read(p).toString('base64');

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

const face = (family, style, weight, file, range) =>
  `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64('assets/fonts/' + file)}) format("woff2");unicode-range:${range}}`;

const fonts = [
  face('EB Garamond', 'normal', '400 800', 'eb-garamond-latin-wght-normal.woff2', LATIN),
  face('EB Garamond', 'normal', '400 800', 'eb-garamond-latin-ext-wght-normal.woff2', LATIN_EXT),
  face('EB Garamond', 'italic', '400 800', 'eb-garamond-latin-wght-italic.woff2', LATIN),
  face('Jost', 'normal', '100 900', 'jost-latin-wght-normal.woff2', LATIN),
  face('Jost', 'normal', '100 900', 'jost-latin-ext-wght-normal.woff2', LATIN_EXT)
].join('\n');

let html = read('src/index.template.html').toString();
const put = (marker, content) => {
  if (!html.includes(marker)) throw new Error('Missing marker ' + marker);
  html = html.replace(marker, () => content);
};
put('/*FONTS*/', fonts);
put('/*STYLES*/', read('src/styles.css').toString() + '\n' + read('src/scroll.css').toString());
// Local photographs named in data.js travel inside the page as data URIs.
const data = read('src/data.js').toString();
const MIME = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', avif: 'image/avif' };
const local = {};
for (const [, path, ext] of data.matchAll(/"(assets\/images\/[^"]+\.(webp|jpe?g|png|avif))"/g)) {
  if (local[path]) continue;
  if (!existsSync(new URL(path, import.meta.url))) { console.warn('Not found, left as a path:', path); continue; }
  local[path] = `data:${MIME[ext]};base64,${b64(path)}`;
}
put('/*DATA*/', `window.TMIMG = ${JSON.stringify(local)};\n${data}`);
put('/*LIBS*/', ['gsap.min.js', 'ScrollTrigger.min.js', 'lenis.min.js'].map((f) => read('assets/vendor/' + f).toString()).join('\n'));
put('/*APP*/', read('src/app.js').toString());
put('/*SCROLL*/', read('src/scroll.js').toString());

writeFileSync(new URL('index.html', import.meta.url), html);
console.log('index.html written:', (Buffer.byteLength(html) / 1024).toFixed(0), 'KB');
