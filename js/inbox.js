// Nabiralnik screen: generated messages, push notifications from transactions, search and date filter.
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

const READ_KEY = 'larpbank_read';
let inTab = 'msg', unreadOnly = false, openMsg = null;
let readIds = new Set((()=>{ try{ return JSON.parse(localStorage.getItem(READ_KEY)) || []; }catch(e){ return []; } })());

const isoDay = (back) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const ENV = '<svg class="env" viewBox="0 0 22 18" fill="currentColor"><rect y="1" width="22" height="16" rx="1"/><path d="M1 2l10 8 10-8M1 16.5l7.5-8M21 16.5l-7.5-8" fill="none" stroke="#2b2d32" stroke-width="1.5"/></svg>';
const CLIP = '<svg viewBox="0 0 11 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 4v6.5a2.5 2.5 0 01-5 0V3.500a1.700 1.700 0 013.400 0V10"/><path d="M10 4v6.500a4.500 4.500 0 01-9 0V4a3 3 0 013-3h3a3 3 0 013 3"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l6 6-6 6"/></svg>';

function inboxItems(){
  if(inTab === 'push') return sorted().map(t => ({
    id: 'p' + t.id, date: t.date, title: `${t.amt > 0 ? 'Priliv' : 'Odliv'} ${fmt(Math.abs(t.amt))} EUR`,
    body: `${t.name}\nRačun: ${D.iban}`
  }));
  const list = [], iban = (D.iban || '').replace(/\s/g, '');
  for(let i = 1; i <= 90; i++){
    const date = isoDay(i);
    if(i === 5) list.push(
      {id: 'n1' + date, date, imp: true, title: 'Varno spletno nakupovanje', body: 'PIN-a in gesel nikoli ne delite z drugimi. Pred plačilom preverite naslov spletne trgovine.'},
      {id: 'n2' + date, date, title: 'Redna vzdrževalna dela', body: 'V noči na nedeljo bodo nekatere storitve LarpBank začasno nedosegljive.'});
    if(new Date(date + 'T12:00').getDay() !== 0) list.push(
      {id: 's' + date, date, clip: true, title: `Izpisek za poslovni račun v domači valuti ${iban}`, body: `Izpisek prometa za dan ${fdate(date)} je pripravljen.`});
  }
  return list;
}

function renderInbox(){
  const from = $('in-from').value, to = $('in-to').value, q = $('in-q').value.trim().toLowerCase();
  const label = (v) => v ? v.split('-').reverse().join('. ') : '–';
  $('in-from-l').textContent = label(from); $('in-to-l').textContent = label(to);
  const list = inboxItems().filter(m => (!from || m.date >= from) && (!to || m.date <= to)
    && (!q || (m.title + ' ' + m.body).toLowerCase().includes(q)) && (!unreadOnly || !readIds.has(m.id)));
  $('in-list').innerHTML = list.map(m => {
    const read = readIds.has(m.id), state = read ? 'Prebrano' : m.imp ? 'Pomembno' : 'Neprebrano';
    return `<button class="msg${read ? ' read' : ''}${m.imp && !read ? ' imp' : ''}${openMsg === m.id ? ' open' : ''}" onclick="tapMsg('${m.id}')">${m.imp ? '' : ENV}<div class="mt"><div class="mn">${esc(m.title)}</div><div class="ms">${state} - ${fdate(m.date)}${m.clip ? CLIP : ''}</div><div class="mb">${esc(m.body).replace(/\n/g, '<br>')}</div></div>${CHEV}</button>`;
  }).join('') || '<div class="empty">Ni sporočil</div>';
}
function tapMsg(id){
  openMsg = openMsg === id ? null : id;
  readIds.add(id);
  try{ localStorage.setItem(READ_KEY, JSON.stringify([...readIds])); }catch(e){}
  renderInbox();
}
function setInTab(t){
  inTab = t; openMsg = null;
  document.querySelectorAll('.inpill[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  renderInbox();
}
function toggleUnread(){
  unreadOnly = !unreadOnly; $('in-unread').classList.toggle('on', unreadOnly);
  renderInbox(); toast(unreadOnly ? 'Samo neprebrana' : 'Vsa sporočila');
}
function resetInDates(){ $('in-from').value = isoDay(90); $('in-to').value = isoDay(0); renderInbox(); }
function openInbox(){ openMsg = null; $('in-q').value = ''; resetInDates(); show('inbox'); }
