// PIN pad on the login screen.
// Classic script: shares globals with the other js/*.js files (load order in index.html matters).

const PIN = "848484";
let pin = "", reveal = false, busy = false;

const dots = document.querySelectorAll('#dots .dot');
const hint = document.getElementById('hint');
const loadbtn = document.getElementById('loadbtn');


function render(){
  dots.forEach((d,i)=>{
    d.classList.toggle('fill', i<pin.length);
    d.textContent = (reveal && i<pin.length) ? pin[i] : '';
  });
}
function tap(n){
  if(busy || pin.length>=PIN.length) return;
  hint.classList.remove('bad'); document.getElementById('dots').classList.remove('err');
  pin += n; render();
  if(pin.length===PIN.length) setTimeout(submitPin, 180);
}
function del(){ if(busy) return; pin = pin.slice(0,-1); render(); }
function toggleShow(){ reveal=!reveal; document.querySelector('#showbtn span').textContent = reveal?'SKRIJ':'PRIKAŽI'; render(); }

function submitPin(){
  if(busy || pin.length<PIN.length) return;
  busy = true; loadbtn.classList.add('loading');
  setTimeout(()=>{
    loadbtn.classList.remove('loading'); busy = false;
    if(pin === PIN){ goDash(900); }
    else{
      const dw = document.getElementById('dots');
      dw.classList.add('err','shake');
      hint.textContent = 'Napačen PIN. Poskusite znova.'; hint.classList.add('bad');
      setTimeout(()=>dw.classList.remove('shake'), 420);
      pin = ''; render();
    }
  }, 650);
}
