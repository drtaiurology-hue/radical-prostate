/* Giữ sẵn các tệp của trang để chạy khi không có mạng. Chỉ lưu tệp của trang và phông chữ.
   Mỗi tệp phải khớp mã SHA-256 dưới đây mới được dùng, để giao diện và hệ số luôn cùng một bản.
   Sửa tệp nào thì chạy `node sw-hash.mjs` để ghi lại mã; `node test.mjs` sẽ báo nếu quên. */
const FILES = {"index.html":"e6a503d5730dbd2a58a6bd20d34a4335e325d089c0bb304fc0694c8ab2a0e86e","engine.js":"1aa2cdd296aa0f859799880c1c9b08b4a849aa34ad64c8ba283e4f23173ef9c5","pwa.js":"1d5519a9de89ec010b46cf77f40bb8c99c57fb2ae7aedb064567a464db0154f2","luu.js":"08d4e415f62d580defa3d6b638ed5bed05bb805718762458dea7a1324e9a2e0b","rieng-tu.html":"1bb002e7e906714a3e882285aeea443e8359a59814f730d74148c6cd67c43fb8","manifest.webmanifest":"e17d154d6639e08ee9b08a44f3599c70a06c8ad2c11639c47cfa06b9509451f4","icon-180.png":"5a3c03c7c28a4b13efcc2118a9f718169a8506bd3e3443660e71f6e48c87165f","icon-192.png":"dca54aa8398ecefae5459ba6e461308430a16e34a521e3f4ea83f69368670df2","icon-512.png":"94e019d148b089d81c8f1b06d77d40858cb9a3392313e5fd5c205d25a493a9df"};
const CACHE = 'radical-prostate-' + Object.values(FILES).map(h => h.slice(0, 6)).join(''), FONT = 'radical-prostate-font';
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Literata:opsz,wght@7..72,600&display=swap';
const ROOT = new URL('./', self.location).href;

const hex = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');

async function core() {
  const got = await Promise.all(Object.entries(FILES).map(async ([name, want]) => {
    const res = await fetch(new Request(ROOT + name, {cache: 'reload'}));
    if (!res.ok || await hex(await res.clone().arrayBuffer()) !== want) throw new Error('Tệp chưa đúng bản: ' + name);
    return [ROOT + name, res];
  }));
  const c = await caches.open(CACHE);
  await Promise.all(got.map(([url, res]) => c.put(url, res)));
}
/* Phông chữ có thì tốt, thiếu thì dùng phông của máy */
async function fonts() {
  const c = await caches.open(FONT), stop = AbortSignal.timeout(8000), css = await fetch(FONT_CSS, {signal: stop});
  if (!css.ok) return;
  const text = await css.clone().text(), urls = new Set();
  for (const m of text.matchAll(/\/\* (?:vietnamese|latin) \*\/[^}]*?url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)) urls.add(m[1]);
  await Promise.all([...urls].map(async u => { if (!await c.match(u)) { const r = await fetch(u, {signal: stop}); if (r.ok) await c.put(u, r); } }));
  await c.put(FONT_CSS, css);
}
const font = async req => {
  const c = await caches.open(FONT), hit = await c.match(req.url, {ignoreVary: true});
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await c.put(req.url, res.clone());
  return res;
};

self.addEventListener('install', e => e.waitUntil(core().then(() => fonts().catch(() => {}))));
/* Tên miền github.io dùng chung cho mọi kho của chủ tài khoản, nên chỉ dọn bộ nhớ đệm của trang này */
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('radical-prostate-') && k !== CACHE && k !== FONT) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'dung-ban-moi') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const {request: req} = e, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(font(req));
  const at = url.origin + url.pathname, name = at === ROOT ? 'index.html' : at.startsWith(ROOT) ? at.slice(ROOT.length) : '';
  if (!Object.hasOwn(FILES, name)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(ROOT + name)).then(hit => hit || fetch(req)));
});
