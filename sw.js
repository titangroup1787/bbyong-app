const CACHE = 'byong-v1';
const ASSETS = [
  './', './index.html', './manifest.json', './byong_venues.json', './jua.ttf',
  './byong.png', './byong_pop.png', './byong_annae.png', './byong_sinnam.png',
  './byong_cool.png', './byong_heart.png', './yaong.png', './byeong.png', './dalto.png',
  './byong_song.mp3', './icon-192.png', './icon-512.png'
];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS.map(function(u){return new Request(u,{cache:'reload'});})); }).catch(function(){}).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function(r){
      return r || fetch(e.request).then(function(resp){
        try { var cp = resp.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cp); }); } catch(_){}
        return resp;
      }).catch(function(){ return caches.match('./index.html'); });
    })
  );
});
