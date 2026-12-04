// Service worker Aldebaran (Aventurier + Maître du destin) : l'appli s'ouvre hors ligne,
// mais va toujours chercher la dernière version sur le réseau quand il y en a un.
const CACHE='aldebaran-v657';
const FILES=['./','./res/gps/ringfull.png','./res/gps/sat.png','./res/gps/ring.png','./res/map/aldebaran.svg','./res/lib/fonts.css','./res/lib/peerjs.min.js','./res/lib/qrcode.min.js','./res/lib/fonts/comfortaa-latin-700-normal.woff2','./res/lib/fonts/comfortaa-latin-ext-700-normal.woff2','./res/lib/fonts/josefin-sans-latin-300-normal.woff2','./res/lib/fonts/josefin-sans-latin-400-normal.woff2','./res/lib/fonts/josefin-sans-latin-600-normal.woff2','./res/lib/fonts/josefin-sans-latin-ext-300-normal.woff2','./res/lib/fonts/josefin-sans-latin-ext-400-normal.woff2','./res/lib/fonts/josefin-sans-latin-ext-600-normal.woff2','./res/lib/fonts/quicksand-latin-400-normal.woff2','./res/lib/fonts/quicksand-latin-500-normal.woff2','./res/lib/fonts/quicksand-latin-600-normal.woff2','./res/lib/fonts/quicksand-latin-700-normal.woff2','./res/lib/fonts/quicksand-latin-ext-400-normal.woff2','./res/lib/fonts/quicksand-latin-ext-500-normal.woff2','./res/lib/fonts/quicksand-latin-ext-600-normal.woff2','./res/lib/fonts/quicksand-latin-ext-700-normal.woff2','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./favicon.png','./res/couverture.webp','./res/mains/humain.webp','./res/mains/troll.webp','./res/mains/demon.webp','./res/mains/trifide.webp','./res/mains/droide.webp','./res/sprites/coffre.png','./res/sprites/caisse.png','./res/sprites/tech.png','./res/sprites/jarre.png','./res/sprites/viande.png','./res/nahrraps.html','./app-ply.html','./app-mj.html'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())); });
self.addEventListener('message',e=>{ if(e.data==='skipWaiting') self.skipWaiting(); });
// Réseau d'abord, sans cache HTTP (« no-store ») pour la page elle-même ; cache en secours hors ligne.
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url), same=url.origin===location.origin;
  if(!same) return;                                   // polices, PeerJS… : le navigateur s'en charge
  if(url.pathname.includes('/fonds/')||url.pathname.endsWith('.exe')||req.headers.has('range')) return;   // serveur local (.exe) : téléchargé directement, jamais mis en cache   // fonds de carte (vidéos lourdes) : chargés directement
  const nav=req.mode==='navigate';
  const net=fetch(nav?new Request(url.origin+url.pathname,{cache:'no-store',credentials:'same-origin'}):new Request(req.url,{cache:'no-cache'}));
  e.respondWith(net.then(r=>{ if(r.ok){ const c=r.clone(); caches.open(CACHE).then(x=>x.put(nav?url.origin+url.pathname:req,c)); } return r; })
    .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(nav?caches.match('./index.html'):undefined))));
});
