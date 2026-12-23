// Plačaj screen (bottom nav), Možnosti bottom sheet, toast.
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

// Other screens reuse the dashboard's bottom nav (cloned once, active tab swapped).
(function(){
  const src = document.querySelector('#dash .navbar');
  document.querySelectorAll('.navbar[data-clone]').forEach(dst => {
    dst.innerHTML = src.innerHTML;
    dst.querySelectorAll('.navitem').forEach(n => n.classList.toggle('on', n.dataset.nav === dst.dataset.clone));
  });
})();

function navTo(id){
  if(id === 'pay') openPay();
  else if(id === 'inbox') openInbox();
  else { show('dash'); }
}
function openPay(){ show('pay'); }

function tapTile(){ /* decorative: real app opens a form here */ }

let toastT = 0;
function toast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(()=> t.classList.remove('on'), 1800);
}

// ---------- Možnosti sheet (tap backdrop, ✕, or drag down to close) ----------
const sheetWrap = document.getElementById('sheet'), sheetEl = sheetWrap.querySelector('.sheet');
function openSheet(){ sheetEl.style.transform = ''; sheetWrap.classList.add('on'); }
function closeSheet(){ sheetEl.style.transform = ''; sheetWrap.classList.remove('on'); }
function copyIban(){
  const iban = (D.iban || '').replace(/\s/g, '');
  (navigator.clipboard ? navigator.clipboard.writeText(iban) : Promise.reject()).catch(()=>{});
  closeSheet(); setTimeout(()=> toast('IBAN kopiran'), 200);
}
(function(){
  let y0 = null, dy = 0;
  sheetEl.addEventListener('touchstart', e => { if(e.target.closest('.srowbtn,.sx')) return; y0 = e.touches[0].clientY; dy = 0; sheetEl.classList.add('drag'); }, {passive:true});
  sheetEl.addEventListener('touchmove', e => { if(y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); sheetEl.style.transform = `translateY(${dy}px)`; }, {passive:true});
  sheetEl.addEventListener('touchend', () => { if(y0 === null) return; sheetEl.classList.remove('drag'); y0 = null; if(dy > 90) closeSheet(); else sheetEl.style.transform = ''; });
})();
