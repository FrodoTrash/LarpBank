// "Prilagodi domačo stran" screen (#settings), opened from the Nastavitve menu (#prefs): edit account fields and transactions.
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

// ---------- settings ----------
let dir = -1, editId = null;
const $ = (id) => document.getElementById(id);
function show(id){ document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('on', x.id===id)); window.scrollTo(0,0); }
function openSettings(){
  $('f-name').value = D.name; $('f-iban').value = D.iban; $('f-type').value = D.type; $('f-greet').value = D.greet || ''; $('f-limit').value = D.limit ? fmt(D.limit) : '';
  resetForm(); renderSet(); show('settings');
}
function closeSettings(){ readAcct(); renderBal(); show('prefs'); }
function readAcct(){
  D.name = $('f-name').value.trim() || DEFAULTS.name;
  D.iban = $('f-iban').value.trim();
  D.type = $('f-type').value.trim();
  D.greet = $('f-greet').value.trim();
  const l = parseAmt($('f-limit').value); D.limit = isFinite(l) ? Math.abs(l) : 0;
  save();
}
['f-name','f-iban','f-type','f-greet','f-limit'].forEach(id => $(id).addEventListener('change', ()=>{ readAcct(); renderSet(); }));
function setDir(d){ dir = d; $('t-in').classList.toggle('on', d>0); $('t-out').classList.toggle('on', d<0); }
function resetForm(){
  editId = null; $('t-name').value = ''; $('t-amt').value = ''; $('t-date').value = new Date().toISOString().slice(0,10);
  setDir(-1); $('t-save').textContent = 'DODAJ'; $('t-cancel').style.display = 'none';
}
function saveTx(){
  const name = $('t-name').value.trim().toUpperCase(), amt = parseAmt($('t-amt').value), date = $('t-date').value;
  if(!name){ $('t-name').focus(); return; }
  if(!isFinite(amt) || amt===0){ $('t-amt').focus(); return; }
  if(!date){ $('t-date').focus(); return; }
  const v = Math.round(Math.abs(amt)*100)/100 * dir;
  if(editId!==null){ const t = D.tx.find(t=>t.id===editId); Object.assign(t,{name,date,amt:v}); }
  else D.tx.push({id: Date.now(), name, date, amt: v});
  save(); resetForm(); renderSet();
}
function editTx(id){
  const t = D.tx.find(t=>t.id===id); if(!t) return;
  editId = id; $('t-name').value = t.name; $('t-date').value = t.date; $('t-amt').value = fmt(Math.abs(t.amt)); setDir(t.amt>0?1:-1);
  $('t-save').textContent = 'SHRANI'; $('t-cancel').style.display = 'block';
  $('t-name').scrollIntoView({behavior:'smooth', block:'center'});
}
function delTx(id){ if(!confirm('Izbrišem transakcijo?')) return; D.tx = D.tx.filter(t=>t.id!==id); if(editId===id) resetForm(); save(); renderSet(); }
function renderSet(){
  $('s-bal').textContent = fmt(total()) + ' EUR';
  const l = sorted();
  $('s-list').innerHTML = l.length ? l.map(t=>`<div class="srow"><div class="i"><div class="nm">${esc(t.name)}</div><div class="dt">${fdate(t.date)}</div></div><div class="amt${t.amt>0?' plus':''}">${t.amt>0?'+':''}${fmt(t.amt)}</div><button onclick="editTx(${t.id})">✎</button><button onclick="delTx(${t.id})">✕</button></div>`).join('') : '<div class="empty">Ni transakcij</div>';
}
function resetAll(){ if(!confirm('Ponastavim vse na privzete vrednosti?')) return; D = JSON.parse(JSON.stringify(DEFAULTS)); save(); openSettings(); }
