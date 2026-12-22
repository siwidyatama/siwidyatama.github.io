// Dibuat otomatis oleh build.py
const C="si-widyatama-106ba76dd5",F=["./", "calon-mahasiswa/", "calon-mahasiswa/kelas-karyawan/", "calon-mahasiswa/sistem-informasi-atau-informatika/", "kurikulum/", "mahasiswa/", "perwalian-semester-genap-2026-2027/", "akreditasi/", "kontak/", "kontak/pelindungan-data-pribadi/", "404.html", "assets/style.css", "assets/app.js", "assets/pjs.woff2", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
const B=new URL("./",self.location).pathname;
const OWN=new Set(F.map(f=>new URL(f,self.location).pathname));
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("si-widyatama-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==location.origin)return;
 if(!OWN.has(u.pathname)){ // aplikasi lain di alamat yang sama (mis. /kurikulum-si/) tidak disentuh
  if(e.request.mode==="navigate"&&!u.pathname.startsWith(B+"kurikulum-si"))e.respondWith(fetch(e.request).catch(()=>caches.match(new URL("404.html",self.location).href)));return}
 if(e.request.mode==="navigate")e.respondWith(Promise.race([fetch(e.request),new Promise((_,r)=>setTimeout(r,4000))]).then(r=>{if(!r.ok)throw 0;const k=r.clone();caches.open(C).then(c=>c.put(u.pathname,k));return r}).catch(()=>caches.match(u.pathname).then(r=>r||fetch(e.request))));
 else e.respondWith(caches.match(u.pathname).then(r=>r||fetch(e.request)))});
