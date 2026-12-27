/* "Closing CTA" in the Options panel (temporary): play with the background behind "Start building". Load it after cta-waves.js.
   The settings are remembered in the browser and shared by every page; Reset returns to the approved look. Remove this script tag to take the controls out. */
(function(){
  const A=window.CTAWAVES, panel=document.querySelector('.pick'); if(!A||!panel) return;
  const KINDS=[['scan','Scan lines'],['tracks','Tracks'],['none','None']], KEY='pick-closing-cta', DEF={kind:'scan',bright:100,glitter:100,height:100,lines:100,speed:100,cursor:true,fline:true};
  const RANGES=[['bright','Brightness',40,200],['glitter','Glitter',0,250],['height','Height',0,200],['lines','Lines',50,150],['speed','Speed',0,300]], TRACKS=['bright','lines','speed'];
  let S={...DEF}; try{ const v=JSON.parse(localStorage.getItem(KEY)||'{}'); for(const k in DEF) if(typeof v[k]===typeof DEF[k]) S[k]=v[k] }catch(e){}
  if(!KINDS.some(k=>k[0]===S.kind)) S.kind='scan'; for(const [k,,a,b] of RANGES) S[k]=Math.max(a,Math.min(b,S[k]||0));

  const st=document.createElement('style'); st.textContent=`
    .pick .bgrow{display:flex;flex-wrap:wrap;gap:6px}
    .pick .bgrow button{padding:0 10px;letter-spacing:.08em}
    .pick .bgset{display:grid;grid-template-columns:92px 1fr 44px;align-items:center;gap:10px;height:26px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--grey)}
    .pick .bgset output{text-align:right;letter-spacing:0;color:var(--ink)}
    .pick .bgset input{width:100%;min-width:0;height:18px;margin:0;appearance:none;-webkit-appearance:none;background:linear-gradient(#34343a,#34343a) center/100% 2px no-repeat;cursor:pointer}
    .pick .bgset input::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:var(--ink);border:0}
    .pick .bgset input::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--ink);border:0}
    .pick .bgset input:focus-visible{outline:1px solid var(--violet);outline-offset:2px}
    .pick .bgfoot{display:flex;flex-wrap:wrap;gap:8px}
    .pick .bgoff{opacity:.35;pointer-events:none}
    html.no-fline footer .fline{visibility:hidden;animation:none}`; document.head.appendChild(st);

  const d=document.createElement('details'); d.setAttribute('name','pick'); d.className='closingcta';
  d.innerHTML=`<summary class="mono">Closing CTA<b></b><i></i></summary>
    <div class="herorow bgrow" role="group" aria-label="Background">${KINDS.map(([k,n])=>`<button type="button" data-ck="${k}">${n}</button>`).join('')}</div>
    <div class="bgtune">${RANGES.map(([k,n,a,b])=>`<label class="bgset mono"><span style="min-width:0">${n}</span><input type="range" autocomplete="off" min="${a}" max="${b}" step="5" data-cr="${k}"><output></output></label>`).join('')}</div>
    <div class="herorow bgfoot"><button type="button" class="bgcur">Follow cursor</button><button type="button" class="bgfl">Footer line</button><button type="button" class="bgreset">Reset</button></div>`;
  panel.appendChild(d);
  const $=s=>d.querySelector(s), $$=s=>[...d.querySelectorAll(s)]; let stop=null, load=null, shown='scan';

  // Tracks lives in cta-flow.js, which is only fetched when Tracks is chosen
  const flow=()=>load||(load=new Promise((ok,no)=>{ if(window.CTAFLOW) return ok(); const e=document.createElement('script'); e.src='cta-flow.js'; e.onload=ok; e.onerror=()=>{ load=null; no() }; document.head.appendChild(e) }));
  function tracks(){ const F=window.CTAFLOW; if(S.kind!=='tracks'||!F) return; F.opt.bright=S.bright/100; F.opt.lines=S.lines/100; F.opt.speed=S.speed/100; F.opt.cursor=S.cursor; if(!stop) stop=F.start('tracks',A.cards,A.cta); else F.redraw() }
  function apply(){
    document.documentElement.classList.toggle('no-fline',!S.fline);
    for(const [k] of RANGES) A.opt[k]=S[k]/100; A.opt.cursor=S.cursor;
    if(S.kind!=='tracks'&&stop){ stop(); stop=null }
    if(shown!==S.kind){ shown=S.kind; A.show(S.kind==='scan') } else A.redraw();
    if(S.kind==='tracks') flow().then(tracks,()=>{ S.kind='scan'; apply() });
    $$('[data-ck]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ck===S.kind)); $('summary b').textContent=KINDS.find(k=>k[0]===S.kind)[1];
    $$('[data-cr]').forEach(i=>{ const k=i.dataset.cr, off=S.kind==='none'||(S.kind==='tracks'&&!TRACKS.includes(k)); i.value=S[k]; i.nextElementSibling.textContent=S[k]+'%'; i.parentElement.classList.toggle('bgoff',off); i.disabled=off });
    $('.bgcur').setAttribute('aria-pressed',S.cursor); $('.bgcur').classList.toggle('bgoff',S.kind!=='scan'); $('.bgfl').setAttribute('aria-pressed',S.fline);
    try{ localStorage.setItem(KEY,JSON.stringify(S)) }catch(e){} }
  d.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; if(b.dataset.ck) S.kind=b.dataset.ck; else if(b.matches('.bgcur')) S.cursor=!S.cursor; else if(b.matches('.bgfl')) S.fline=!S.fline; else S={...DEF}; apply() });
  d.addEventListener('input',e=>{ const k=e.target.dataset.cr; if(k){ S[k]=+e.target.value; apply() } });

  // opening the group goes to the ending, so the changes can be seen
  d.addEventListener('toggle',()=>{ if(!d.open) return; const r=A.cta.getBoundingClientRect(); if(r.top>innerHeight*.5||r.bottom<innerHeight*.4) scrollTo({top:r.top+scrollY-Math.max(90,(innerHeight-r.height)/2),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}) });
  // if the panel was dragged low, lift it so the whole group can be reached
  const fit=()=>{ if(!panel.style.top||panel.classList.contains('min')) return; const r=panel.getBoundingClientRect(), over=r.bottom-(innerHeight-12); if(over>0) panel.style.top=Math.max(8,r.top-over)+'px' };
  new ResizeObserver(fit).observe(panel);
  apply();
})();
