// Screen flow: launch splash -> login loading -> Face ID -> dashboard; re-lock on resume.
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

let dashTimer = 0;
function goDash(loadMs){
  document.body.classList.add('in-dash');
  renderBal(); show('dash');
  window.scrollTo(0,0);
  const d = document.querySelector('#dash .dash');
  clearTimeout(dashTimer);
  if(loadMs){ d.classList.add('loading'); dashTimer = setTimeout(()=> d.classList.remove('loading'), loadMs); }
  else d.classList.remove('loading');
}
function logout(){
  pin=''; render();
  document.body.classList.remove('in-dash');
  hint.textContent = 'Vnesite vaš 6-mestni prijavni PIN'; hint.classList.remove('bad');
  show('login');
}

// ---------- Face ID (every open) ----------
let fidBusy = false;
// Dynamic Island geometry (pt): iPhone 16 Pro / Pro Max sit lower than 14/15 Pro.
(function(){
  const w = Math.min(screen.width, screen.height), f = document.getElementById('fid').style;
  if(w === 402 || w === 440) f.setProperty('--iy','14px');
})();
// The animation art (assets/faceid.svg, ~77 KB) is loaded at runtime and inlined,
// because SMIL timing can only be driven (setCurrentTime) on an inline <svg>.
const fidReady = fetch('assets/faceid.svg').then(r => r.text()).then(txt => {
  const lot = document.getElementById('fidlot');
  lot.innerHTML = txt;
  const svg = lot.querySelector('svg');
  svg.id = 'fidsvg';
  try{ svg.pauseAnimations(); svg.setCurrentTime(0.2); }catch(e){}
}).catch(()=>{});
// Timing taken from a screen recording of a real banking app opening:
// logo splash -> login already "loading" -> Face ID at ~1.4s (~1.35s long)
// -> ~2.5s more loading -> dashboard shell with spinner -> content.
let runId = 0;
const wait = (ms) => new Promise(r => setTimeout(r, ms));
function setBusy(on){ loadbtn.classList.toggle('loading', on); document.querySelector('.login').classList.toggle('busy', on); }
async function playFaceId(){
  await fidReady;
  const f = document.getElementById('fid'), svg = document.getElementById('fidsvg');
  const T0 = 0.2, T1 = 2.08, RATE = 1.4;           // island-sized section of the source art, played faster
  return new Promise(done => {
    try{ svg.pauseAnimations(); svg.setCurrentTime(T0); }catch(e){}
    f.className = 'on play';
    const start = performance.now();
    const tick = (now) => {
      const t = T0 + (now - start) / 1000 * RATE;
      try{ svg.setCurrentTime(Math.min(t, T1)); }catch(e){}
      if(t >= T1 - 0.12 && !f.classList.contains('fade')) f.classList.add('fade');
      if(t < T1) requestAnimationFrame(tick);
      else setTimeout(()=>{ f.className = ''; try{ svg.setCurrentTime(T0); }catch(e){} done(); }, 140);
    };
    requestAnimationFrame(tick);
  });
}
async function faceId(){
  if(fidBusy || busy) return;
  fidBusy = true; const id = ++runId;
  setBusy(true);
  await playFaceId();
  if(id !== runId){ fidBusy = false; return; }
  dots.forEach(d=>d.classList.add('fill'));
  await wait(2500);
  if(id !== runId){ fidBusy = false; return; }
  fidBusy = false; setBusy(false);
  dots.forEach(d=>d.classList.remove('fill'));
  goDash(900);
}
async function lock(fromLaunch){
  runId++; fidBusy = false;
  pin=''; render(); hidden = false; showAll = false;
  closeSheet();
  hint.textContent = 'Vnesite vaš 6-mestni prijavni PIN'; hint.classList.remove('bad');
  document.body.classList.remove('in-dash'); show('login');
  setBusy(true);
  const sp = document.getElementById('splash');
  if(fromLaunch){ await wait(450); sp.classList.add('out'); await wait(900); }
  else await wait(1200);
  setBusy(false);
  faceId();
}
// ---------- Re-lock: only after more than 30s in the background ----------
// The timestamp lives in sessionStorage so a page reload (app update, or iOS
// dropping the page) resumes too; force-closing the app starts at login.
const LOCK_AFTER = 30000, AWAY_KEY = 'larpbank_away';
function markAway(){
  const cur = document.querySelector('.screen.on');
  try{ sessionStorage.setItem(AWAY_KEY, JSON.stringify({t: Date.now(), screen: cur ? cur.id : 'login'})); }catch(e){}
}
function takeAway(){
  try{ const a = JSON.parse(sessionStorage.getItem(AWAY_KEY)); sessionStorage.removeItem(AWAY_KEY); return a; }catch(e){ return null; }
}
function comeBack(){
  const a = takeAway();
  if(a && a.screen !== 'login' && Date.now() - a.t > LOCK_AFTER) lock();
}
document.addEventListener('visibilitychange', ()=> document.visibilityState === 'hidden' ? markAway() : comeBack());
window.addEventListener('pagehide', markAway);
window.addEventListener('pageshow', e => { if(e.persisted) comeBack(); });

(function launch(){
  const a = takeAway();
  if(a && a.screen !== 'login' && Date.now() - a.t <= LOCK_AFTER){
    document.getElementById('splash').classList.add('out');
    goDash();
    if(a.screen === 'settings') openSettings(); else if(a.screen === 'inbox') openInbox(); else show(a.screen);
  } else lock(true);
})();
