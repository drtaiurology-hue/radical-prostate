/* Ghi mã SHA-256 của các tệp vào sw.js. Chạy: node sw-hash.mjs */
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
const at = f => new URL(f, import.meta.url);
export const NAMES = ['index.html', 'engine.js', 'pwa.js', 'luu.js', 'rieng-tu.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
export const line = () => 'const FILES = ' + JSON.stringify(Object.fromEntries(NAMES.map(n => [n, createHash('sha256').update(readFileSync(at(n))).digest('hex')]))) + ';';
if (process.argv[1]?.endsWith('sw-hash.mjs')) {
  const s = readFileSync(at('sw.js'), 'utf8');
  writeFileSync(at('sw.js'), s.replace(/^const FILES = .*$/m, () => line()));
  console.log('Đã ghi mã của', NAMES.length, 'tệp vào sw.js');
}
