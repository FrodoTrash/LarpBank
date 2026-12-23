// Dashboard notice stack (swipe sideways or ✕ to dismiss) and promo carousel (native scroll-snap).
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

// ---------- promo carousel ----------
const slidesEl = document.querySelector('#banner .slides');
function renderDots(){
  const n = slidesEl.children.length, cur = Math.round(slidesEl.scrollLeft / (slidesEl.clientWidth || 1));
  document.querySelector('#banner .pg').innerHTML = n > 1 ? Array.from({length: n}, (_, i) => `<i${i === cur ? ' class="on"' : ''}></i>`).join('') : '';
}
slidesEl.addEventListener('scroll', renderDots, {passive: true});
function dropSlide(btn){
  btn.closest('.slide').remove();
  if(slidesEl.children.length) renderDots(); else document.getElementById('banner').remove();
}
renderDots();

// ---------- notices ----------
const noticeEl = document.getElementById('notice');
let noticeBusy = false;
function renderNotice(){ noticeEl.classList.toggle('more', noticeEl.children.length > 1); }
function dropNotice(dir){
  const top = noticeEl.firstElementChild;
  if(noticeBusy || !top) return;
  noticeBusy = true;
  top.style.transform = `translateX(${dir * 115}%)`; top.style.opacity = 0;
  setTimeout(() => {
    noticeBusy = false; top.remove();
    if(noticeEl.children.length) renderNotice(); else noticeEl.remove();
  }, 220);
}
(function(){
  let x0 = null, dx = 0, card = null;
  noticeEl.addEventListener('pointerdown', e => {
    if(noticeBusy || e.target.closest('.x')) return;
    card = e.target.closest('.in'); if(!card) return;
    x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.style.transition = 'none';
  });
  noticeEl.addEventListener('pointermove', e => { if(x0 === null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px)`; });
  const end = (e) => {
    if(x0 === null) return;
    x0 = null; card.style.transition = '';
    if(e.type === 'pointerup' && Math.abs(dx) > 80) dropNotice(Math.sign(dx)); else card.style.transform = '';
  };
  noticeEl.addEventListener('pointerup', end);
  noticeEl.addEventListener('pointercancel', end);   // vertical page scroll took over
})();
renderNotice();
