import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile())
  .map(
    (x) => "./" + (x.parentPath + "/" + x.name).slice(5).replaceAll("\\", "/"),
  )
  .sort();
const hash = createHash("sha256");
for (const file of files)
  hash.update(file).update(readFileSync("dist/" + file));
const version = hash.digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `
const cacheName='mada-fitness-${version}'
const files=${JSON.stringify(files)}
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(f=>new Request(f,{cache:'reload'}))))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const k of await caches.keys()) if(k.startsWith('mada-fitness-')&&k!==cacheName) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
  const key=req.mode==='navigate'?'./index.html':req
  event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(key,{ignoreVary:true}))||fetch(req)))
})
`,
);
