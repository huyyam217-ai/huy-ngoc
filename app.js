// Params: only 'guest' and 'fs'
const params = new URLSearchParams(location.search);
const guest = (params.get('guest')||'').trim();
const fs = (params.get('fs')||'').trim();
const nameEl = document.getElementById('guestName');
if(guest){ nameEl.textContent = guest; }
if(fs){ nameEl.style.fontSize = fs; } // e.g. '36px' or '3vw'

// Music
const audio = document.getElementById('bgm');
const btn = document.getElementById('musicBtn');
function setBtn(){ btn.classList.toggle('off', audio.paused); btn.textContent = audio.paused ? '🔈' : '🔊'; }
(async()=>{
  try{ await audio.play(); }catch(e){}
  ['pointerdown','touchstart','keydown','visibilitychange'].forEach(ev=>{
    window.addEventListener(ev, async function once(){ if(audio.paused){ try{ await audio.play(); }catch{} } setBtn(); window.removeEventListener(ev, once); }, {once:true, passive:true});
  });
  setBtn();
})();
btn.addEventListener('click', async ()=>{ if(audio.paused){ try{await audio.play();}catch{} } else { audio.pause(); } setBtn(); });

// Petals: slower (~50%)
const canvas = document.getElementById('petals');
const ctx = canvas.getContext('2d');
let W,H,DPR;
function resize(){
  DPR = Math.min(2, window.devicePixelRatio||1);
  W = canvas.width = Math.floor(innerWidth*DPR);
  H = canvas.height = Math.floor(innerHeight*DPR);
  canvas.style.width = innerWidth+'px';
  canvas.style.height = innerHeight+'px';
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
resize(); addEventListener('resize', resize);

const petals=[];
const petalImg = new Image();
petalImg.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><path d="M30 6c5 7 12 12 12 22 0 9-6 16-12 26-6-10-12-17-12-26 0-10 7-15 12-22z" fill="rgba(255,182,193,0.85)"/></svg>`);

function makePetal(){
  const desktop = innerWidth>=992;
  const base = desktop? 22: 16;
  return {
    x: Math.random()*innerWidth,
    y: -40 - Math.random()*innerHeight,
    r: base + Math.random()*base,
    vx: (-0.12 + Math.random()*0.24),
    vy: (0.28 + Math.random()*0.44),
    rot: Math.random()*Math.PI*2,
    vr: (-0.004 + Math.random()*0.008)
  };
}
const count = innerWidth>=992 ? 28 : 18;
for(let i=0;i<count;i++) petals.push(makePetal());

let last=0;
function loop(t){
  requestAnimationFrame(loop);
  if(!last) last=t; const dt=Math.min(33, t-last); last=t;
  ctx.clearRect(0,0,innerWidth,innerHeight);
  for(const p of petals){
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    if(p.y > innerHeight+60){ Object.assign(p, makePetal()); p.y = -40; }
    if(petalImg.complete){
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const s=p.r;
      ctx.drawImage(petalImg, -s/2, -s/2, s, s);
      ctx.restore();
    }
  }
}
requestAnimationFrame(loop);
