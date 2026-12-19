// Native-app behaviour (no zoom/selection) and service-worker auto-update. VERSION shown in Nastavitve.
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

// ---------- app behaviour ----------
const VERSION = "v11";
document.getElementById('ver').textContent = VERSION;
// block pinch / double-tap zoom (iOS ignores user-scalable=no)
['gesturestart','gesturechange','gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
let lastTouch = 0;
document.addEventListener('touchend', e => { const n = Date.now(); if(n - lastTouch < 320 && !e.target.closest('input')) e.preventDefault(); lastTouch = n; }, {passive:false});
document.addEventListener('contextmenu', e => { if(!e.target.closest('input')) e.preventDefault(); });

// ---------- auto-update ----------
// iOS resumes home-screen apps instead of relaunching them, so check for a
// new version on every resume and reload as soon as one takes over.
if('serviceWorker' in navigator){
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if(!reloading){ reloading = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(reg => {
    const check = () => reg.update().catch(()=>{});
    document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') check(); });
    window.addEventListener('focus', check);
    check();
  }).catch(()=>{});
}
