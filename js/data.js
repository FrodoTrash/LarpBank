// Account data (localStorage), formatting helpers and dashboard rendering.
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

// ---------- data (saved on this device) ----------
const DATA_KEY = "larpbank_data";
const DEFAULTS = {
  name: "TRR PO/SP (EUR)", iban: "SI56 1234 5678 9012 345", type: "POSLOVNI RAČUN", limit: 0,
  tx: [
    {id:1, name:"PRENOS Z VARČEVALNEGA RAČUNA", date:"2026-12-10", amt:10000},
    {id:2, name:"PLAČA DECEMBER", date:"2026-12-15", amt:2450},
    {id:3, name:"BENCINSKI SERVIS", date:"2026-12-18", amt:-62.15},
    {id:4, name:"TRGOVINA DEMO", date:"2026-12-18", amt:-36.90},
    {id:5, name:"KAVARNA CENTRAL", date:"2026-12-18", amt:-4.20}
  ]
};
function load(){ try{ const d = JSON.parse(localStorage.getItem(DATA_KEY)); if(d && Array.isArray(d.tx)) return d; }catch(e){} return JSON.parse(JSON.stringify(DEFAULTS)); }
function save(){ try{ localStorage.setItem(DATA_KEY, JSON.stringify(D)); }catch(e){} }
let D = load();

const esc = (t) => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (n) => { const s = Math.abs(n).toFixed(2).split('.'); return (n<0?'-':'') + s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.') + ',' + s[1]; };
const fdate = (iso) => { const [y,m,d] = iso.split('-'); return `${+d}. ${+m}. ${y}`; };
const parseAmt = (v) => { v = String(v).trim().replace(/\s/g,''); if(v.includes(',')) v = v.replace(/\./g,'').replace(',','.'); else if((v.match(/\./g)||[]).length>1) v = v.replace(/\./g,''); return parseFloat(v); };
const total = () => Math.round(D.tx.reduce((a,t)=>a+t.amt,0)*100)/100;
const sorted = () => [...D.tx].sort((a,b)=> b.date.localeCompare(a.date) || b.id-a.id);

let hidden = false, showAll = false;
const EYE_OPEN = '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11.2a4.2 4.2 0 110-8.4 4.2 4.2 0 010 8.4z"/><circle cx="12" cy="12" r="2"/></svg>';
const EYE_SHUT = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6" fill="#fff" stroke="none"/><path d="M4 20L20 4" stroke="#3c3e44" stroke-width="4.5"/><path d="M4 20L20 4"/></svg>';
function txRow(t){ return `<div class="txrow"><div><div class="nm">${esc(t.name)}</div><div class="dt">${fdate(t.date)}</div></div><div class="amt${t.amt>0?' plus':''}">${t.amt>0?'+':''}${fmt(t.amt)} EUR</div></div>`; }
function renderBal(){
  const bal = total(), av = bal + (+D.limit||0);
  document.getElementById('aname').textContent = D.name;
  document.getElementById('iban').textContent = D.iban;
  document.getElementById('atype').textContent = D.type;
  const balEl = document.getElementById('bal');
  balEl.classList.toggle('hid', hidden);
  balEl.innerHTML = hidden ? '****' : fmt(bal) + ' <small>EUR</small>';
  document.getElementById('eye').innerHTML = hidden ? EYE_OPEN : EYE_SHUT;
  document.getElementById('welcome').textContent = D.greet ? `Dobrodošli, ${D.greet}!` : 'Dobrodošli, !';
  document.getElementById('avail').textContent = hidden ? '****' : fmt(av) + ' EUR';
  const list = sorted();
  document.getElementById('txlist').innerHTML = (showAll ? list : list.slice(0,3)).map(txRow).join('');
  document.getElementById('showlbl').textContent = showAll ? 'PRIKAŽI MANJ' : 'PRIKAŽI VSE TRANSAKCIJE';
}
function toggleBal(){ hidden = !hidden; renderBal(); }
function toggleAll(){ showAll = !showAll; renderBal(); }
renderBal();
