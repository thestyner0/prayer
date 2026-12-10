// 오프라인 캐시 — 항상 서버에서 최신본을 먼저 확인(HTTP 캐시 우회)하고, 오프라인일 때만 캐시를 씁니다.
const V="prayer-v153.4";
const FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"}))))); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  const sameOrigin=new URL(e.request.url).origin===location.origin;
  const req=sameOrigin?new Request(e.request,{cache:"no-cache"}):e.request;
  e.respondWith(fetch(req).then(r=>{ if(sameOrigin&&r.ok){ const cp=r.clone(); caches.open(V).then(c=>c.put(e.request,cp)); } return r; })
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))));
});
