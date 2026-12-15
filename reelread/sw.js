var SHELL = "reelread-v2", IMG = "reelread-img";
var FILES = ["./index.html","./manifest.json","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(SHELL).then(function(c){ return Promise.all(FILES.map(function(f){ return c.add(f).catch(function(){}); })); }));
  self.skipWaiting();
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k !== SHELL && k !== IMG) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  // Cover art: cache first, so your shelves show offline.
  if (req.destination === "image" && url.origin !== location.origin) {
    e.respondWith(caches.open(IMG).then(function(c){
      return c.match(req).then(function(hit){
        return hit || fetch(req).then(function(res){ if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; });
      });
    }));
    return;
  }
  // App shell: network first, fall back to cache.
  if (url.origin === location.origin) {
    var key = url.pathname.endsWith("/") ? new Request("./index.html") : req;
    e.respondWith(fetch(req).then(function(res){
      if (res.ok) { var copy = res.clone(); caches.open(SHELL).then(function(c){ c.put(key, copy); }); }
      return res;
    }).catch(function(){ return caches.match(key).then(function(r){ return r || caches.match("./index.html"); }); }));
  }
});
