const CACHE = 'byong-v3';
const ASSETS = [
  './', './index.html', './manifest.json', './byong_venues.json', './jua.ttf',
  './byong.png', './byong_pop.png', './byong_annae.png', './byong_sinnam.png',
  './byong_cool.png', './byong_heart.png', './yaong.png', './byeong.png', './dalto.png',
  './byong_song.mp3', './icon-192.png', './icon-512.png'
];
// 데이터·코드는 항상 최신으로(네트워크 우선), 나머지 정적 자원은 캐시 우선
const FRESH = ['byong_venues.json', 'index.html', 'sw.js'];
function isFresh(url){ return FRESH.some(function(f){ return url.indexOf(f) !== -1; }) || url.endsWith('/'); }

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return c.addAll(ASSETS.map(function(u){ return new Request(u, {cache:'reload'}); }));
    }).catch(function(){}).then(function(){ return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ if(k !== CACHE) return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var url = e.request.url;
  if(isFresh(url)){
    // 네트워크 우선: 최신을 받아 캐시에 갱신, 실패 시 캐시
    e.respondWith(
      fetch(e.request).then(function(resp){
        try { var cp = resp.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cp); }); } catch(_){}
        return resp;
      }).catch(function(){ return caches.match(e.request).then(function(r){ return r || caches.match('./index.html'); }); })
    );
    return;
  }
  // 캐시 우선(이미지·폰트·음원)
  e.respondWith(
    caches.match(e.request).then(function(r){
      return r || fetch(e.request).then(function(resp){
        try { var cp = resp.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cp); }); } catch(_){}
        return resp;
      }).catch(function(){ return caches.match('./index.html'); });
    })
  );
});
