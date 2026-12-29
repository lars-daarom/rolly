import { defineConfig } from 'vite';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'fs';
import { createHash } from 'crypto';
// Writes the offline worker after the build, with a version that changes only when a file changes.
const sw = () => ({ name: 'sw', closeBundle() {
  const out = 'docs', walk = d => readdirSync(d).flatMap(f => statSync(`${d}/${f}`).isDirectory() ? walk(`${d}/${f}`) : [`${d}/${f}`]);
  const files = walk(out).map(f => f.slice(out.length + 1)).filter(f => f !== 'sw.js' && f !== '.nojekyll' && !f.endsWith('.map')), h = createHash('sha1'); files.forEach(f => h.update(f).update(readFileSync(`${out}/${f}`)));
  writeFileSync(`${out}/sw.js`, `const V='rolly-${h.digest('hex').slice(0, 10)}',F=${JSON.stringify(['./', ...files])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rolly-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?c.match('./'):Response.error()))));});
`); writeFileSync(`${out}/.nojekyll`, ''); } });
export default defineConfig({ base: './', build: { outDir: 'docs', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 3000 }, plugins: [sw()] });
