import { copyFile, readFile, readdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
async function list(dir) {
  const paths = await readdir(dir, { withFileTypes: true })
  return (
    await Promise.all(paths.map((p) => (p.isDirectory() ? list(join(dir, p.name)) : join(dir, p.name))))
  ).flat()
}
const trial = process.argv[2] === 'teste'
const dir = trial ? 'dist-teste' : 'dist'
await copyFile('AVISOS.txt', join(dir, 'AVISOS.txt'))
if (trial) {
  const manifest = join(dir, 'app.webmanifest')
  const app = JSON.parse(await readFile(manifest, 'utf8'))
  app.name = 'Eixo 3D · Versão de teste'
  app.short_name = 'Eixo 3D Teste'
  app.description = 'Experimente três casos simulados e explore peças de caminhões em 3D.'
  await writeFile(manifest, JSON.stringify(app))
  const index = join(dir, 'index.html')
  await writeFile(
    index,
    (await readFile(index, 'utf8')).replace(/<title>.*?<\/title>/, '<title>' + app.name + '</title>'),
  )
}
const entries = (await list(dir)).filter((p) => !p.endsWith('/sw.js')).sort()
const h = createHash('sha256')
for (const p of entries) h.update(await readFile(p))
const name = 'eixo-v1-' + h.digest('hex').slice(0, 12)
const urls = entries.map((p) => '/' + p.slice(dir.length + 1))
await writeFile(
  join(dir, 'sw.js'),
  `const CACHE='${name}',FILES=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(CACHE);
 await store.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k.startsWith('eixo-v1-')&&k!==CACHE);
 await Promise.all(old.map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 const path=u.pathname==='/'?'/index.html':u.pathname
 if(!FILES.includes(path))return
 e.respondWith(caches.open(CACHE).then(s=>s.match(path)).then(c=>c||fetch(e.request)))
})
`,
)
