
/* docs: sidebar light, page tracking, tabs, copy, search */
(()=>{
  const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)], root=$('.docs'); if(!root) return;
  const copy=async t=>{ try{ await navigator.clipboard.writeText(t); return true }catch(e){ return false } };
  // run f for the pointer or the keyboard arriving on a, and off when the keyboard leaves
  const near=(a,f,off)=>{ a.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') f() }); a.addEventListener('focus',()=>{ if(a.matches(':focus-visible')) f() }); a.addEventListener('blur',off) };

  // sidebar: the light sits on this page's link and follows the pointer
  const tree=$('.dtree'), light=$('.dlight'), cur=$('[aria-current]',tree), sc=$('.dscroll'), side=$('.dside'); let hov=null;
  const links=$$('a',tree), lay=()=>{ const a=hov||cur; links.forEach(x=>x.classList.toggle('lit',x===a));
    if(!a||!a.offsetHeight||a.closest('details:not([open])')){ light.style.opacity=0; return }
    const r=a.getBoundingClientRect(), t=tree.getBoundingClientRect(); light.style.opacity=1; light.style.height=r.height+'px'; light.style.transform='translateY('+(r.top-t.top)+'px)' };
  const instant=()=>{ light.style.transition='none'; lay(); light.offsetHeight; light.style.transition='' };
  links.forEach(a=>near(a,()=>{ hov=a; lay() },()=>{ hov=null; lay() }));
  tree.addEventListener('pointerleave',()=>{ hov=null; lay() });
  $$('details',tree).forEach(d=>d.addEventListener('toggle',()=>{ const t0=performance.now(); (function f(){ instant(); if(performance.now()-t0<380) requestAnimationFrame(f) })() }));
  const see=()=>{ if(!cur) return; const r=cur.getBoundingClientRect(), s=sc.getBoundingClientRect(); if(r.bottom>s.bottom-80||r.top<s.top) sc.scrollTop+=r.top-s.top-s.height*.4 };
  const settle=()=>{ instant(); see() }; settle(); addEventListener('load',settle); addEventListener('resize',instant);

  // phone: the sidebar opens under the bar
  const bar=$('.dmenu');
  const menu=o=>{ side.classList.toggle('open',o); bar.setAttribute('aria-expanded',o); document.body.style.overflow=o?'hidden':''; side.style.top=o?$('.dbar').getBoundingClientRect().bottom+'px':''; if(o) settle() };
  bar.addEventListener('click',()=>menu(!side.classList.contains('open')));
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&side.classList.contains('open')){ menu(false); bar.focus() } });
  matchMedia('(min-width:981px)').addEventListener('change',e=>{ if(e.matches) menu(false) });

  // on this page
  const otp=$('.otp');
  if(otp){ const L=$$('a',otp), H=L.map(a=>document.getElementById(a.getAttribute('href').slice(1))), m=$('.tmark',otp), end=$('.steps')||$('.prose'); let on=0, h=-1;
    const long=otp.classList.contains('long'), rail=$('.drail'), par=[]; L.forEach((a,i)=>par.push(a.parentElement.classList.contains('d2')?i:par[i-1]??0));
    const show=()=>{ if(long) L.forEach((x,i)=>x.parentElement.classList.toggle('sh',par[i]===par[on]));
      const k=h<0?on:h, a=L[k]; if(h<0){ const r=a.getBoundingClientRect(), R=rail.getBoundingClientRect(); if(r.top<R.top+60||r.bottom>R.bottom-60) rail.scrollTop+=r.top-R.top-R.height/2 }
      m.style.height=a.offsetHeight+'px'; m.style.transform='translateY('+a.offsetTop+'px)'; L.forEach((x,i)=>x.classList.toggle('on',i===k)) };
    const spy=()=>{ let k=0; H.forEach((x,i)=>{ if(x&&!x.closest('details:not([open])')&&x.getBoundingClientRect().top<180) k=i }); if(end.getBoundingClientRect().bottom<innerHeight) k=L.length-1; if(k!==on){ on=k; show() } };
    L.forEach((a,i)=>near(a,()=>{ h=i; show() },()=>{ h=-1; show() })); otp.addEventListener('pointerleave',()=>{ h=-1; show() });
    addEventListener('scroll',spy,{passive:true}); addEventListener('resize',show); addEventListener('load',show); show(); spy() }
  $$('.otpm a').forEach(a=>a.addEventListener('click',()=>{ a.closest('details').open=false }));

  // a link to a heading inside a closed section opens that section first
  const reveal=()=>{ let e=null; try{ e=document.getElementById(decodeURIComponent(location.hash.slice(1))) }catch(x){} const d=e&&e.closest('.fold'); if(d){ d.classList.add('now'); d.open=true; const go=()=>e.scrollIntoView({behavior:'instant'}); requestAnimationFrame(()=>{ go(); requestAnimationFrame(()=>{ go(); d.classList.remove('now') }) }) } };
  addEventListener('hashchange',reveal); reveal();

  // copy
  $$('.cp').forEach(b=>{ let t; b.addEventListener('click',async()=>{ if(!await copy($('pre',b.parentElement).textContent)) return; b.classList.add('ok'); b.setAttribute('aria-label','Copied'); clearTimeout(t); t=setTimeout(()=>{ b.classList.remove('ok'); b.setAttribute('aria-label','Copy code') },1600) }) });
  const cm=$('.cmd'); if(cm) cm.addEventListener('click',async()=>{ const s=$('span',cm); if(await copy($('#mdsrc').content.textContent)){ s.textContent='Copied'; setTimeout(()=>{ s.textContent='Copy markdown' },1600) } });

  // tabs. Picking Node or Go in one code sample picks it everywhere, and on the next page too
  const sdk=[], lang=(l,from)=>{ const y=from&&from.getBoundingClientRect().top; try{ localStorage.setItem('depot-docs-sdk',l) }catch(e){} sdk.forEach(([T,f])=>{ if(T!==from) f(l) }); if(from) scrollBy({top:from.getBoundingClientRect().top-y,behavior:'instant'}) };
  $$('.tabs').forEach(T=>{ const R=$('.tbs',T), B=$$('button',R), l=document.createElement('span'); l.className='tbl'; R.append(l); let sel=0, h=-1;
    const show=()=>{ const k=h<0?sel:h; l.style.width=B[k].offsetWidth+'px'; l.style.transform='translateX('+B[k].offsetLeft+'px)'; B.forEach((b,i)=>b.classList.toggle('lit',i===k)) };
    const pick=(i,f,q)=>{ sel=i; if(!q&&B[i].dataset.l) lang(B[i].dataset.l,T); B.forEach((b,j)=>{ b.setAttribute('aria-selected',j===i); b.tabIndex=j===i?0:-1; document.getElementById(b.getAttribute('aria-controls')).hidden=j!==i }); if(f) B[i].focus(); show() };
    B.forEach((b,i)=>{ b.addEventListener('click',()=>pick(i)); b.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse'){ h=i; show() } });
      b.addEventListener('keydown',e=>{ const d={ArrowRight:1,ArrowLeft:-1}[e.key]; if(d){ e.preventDefault(); h=-1; pick((i+d+B.length)%B.length,true) } }) });
    R.addEventListener('pointerleave',()=>{ h=-1; show() }); addEventListener('resize',show); addEventListener('load',show);
    if(T.matches('.sdk')){ const f=l=>{ const i=B.findIndex(b=>b.dataset.l===l); if(i>=0&&i!==sel) pick(i,false,true) }; sdk.push([T,f]); try{ f(localStorage.getItem('depot-docs-sdk')) }catch(e){} }
    show() });

  // one light for each link grid and for previous / next
  $$('.lks,.steps,.pcs,.cells,.faqs').forEach(g=>{ const l=document.createElement('span'); l.className='dg'; g.append(l); let lit=false;
    const to=a=>{ if(!lit) l.style.transition='opacity .25s'; l.style.width=a.offsetWidth+'px'; l.style.height=a.offsetHeight+'px'; l.style.transform='translate('+a.offsetLeft+'px,'+a.offsetTop+'px)'; l.offsetHeight; l.style.transition=''; l.style.opacity=1; lit=true };
    const off=()=>{ l.style.opacity=0; lit=false }; $$(g.matches('.pcs')?'.pc':g.matches('.faqs')?'summary':'a',g).forEach(a=>{ near(a,()=>to(a),off); if(a.matches('.pc')){ a.addEventListener('focusin',()=>{ if($(':focus-visible',a)) to(a) }); a.addEventListener('focusout',off) } }); g.addEventListener('pointerleave',off) });

  // images open full size
  if($('.zm')){ const z=document.createElement('dialog'), im=new Image(); z.className='zoom'; z.setAttribute('aria-label','Enlarged image'); z.tabIndex=-1; z.append(im); root.append(z); z.addEventListener('click',()=>z.close());
    $$('.zm').forEach(b=>b.addEventListener('click',()=>{ const i=$('img',b); im.src=i.src; im.alt=i.alt; z.showModal() })) }

  // did this help? A no offers Sherlock and the team
  $$('.fbk').forEach(f=>f.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; if(b.dataset.s){ $('.askb').click(); return }
    f.innerHTML=b.dataset.v==='1'?'<span role="status">Thank you! Your feedback helps us improve the docs.</span>':'<span role="status">Sorry about that.</span><button type="button" data-s="1">Ask Sherlock</button><a href="help.html">Get help</a>' }));

  // search: looks inside every public page. The index loads the first time you reach for it
  const dlg=$('.dfd'), inp=$('input',dlg), out=$('.fr',dlg), chips=$('.fc',dlg), ask=$('.fask',dlg), say=$('[role=status]',dlg);
  const low=t=>t.toLowerCase(), E=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  let IDX=null, wait=null, k=0, only='';
  const load=()=>wait||(wait=fetch('docs-search.json').then(r=>r.json()).then(P=>{ IDX=P.map(([t,h,g,sub,S,nav])=>({t,h,g,sub,nav,lt:low(t+' '+nav),lg:low(g+' '+sub),S:S.map(([s,id,x])=>({s,id,x,ls:low(s),lx:low(x)}))})) }).catch(()=>{ wait=null }));
  const words=q=>low(q).split(/\s+/).filter(Boolean);
  // how well one word sits in a line: whole word, start of a word, or anywhere
  const fit=(line,w)=>{ const i=line.indexOf(w); if(i<0) return 0; for(let j=i;j>=0;j=line.indexOf(w,j+1)){ if(!j||/[^a-z0-9]/.test(line[j-1])) return /[a-z0-9]/.test(line[j+w.length]||' ')?2:3 } return 1 };
  const find=q=>{ const W=words(q), ph=W.join(' '), R=[]; if(!IDX||!W.length) return R;
    IDX.forEach(p=>{ const tw=W.map(w=>fit(p.lt,w)), gw=W.map(w=>fit(p.lg,w)), hits=[];
      p.S.forEach((s,i)=>{ let n=0, own=0; for(let j=0;j<W.length;j++){ const a=i?fit(s.ls,W[j]):0, b=fit(s.lx,W[j]); if(!a&&!b&&!tw[j]&&!gw[j]) return; if(a||b) own++; n+=a*14+tw[j]*10+gw[j]*4+b*2 }
        if(i&&!own) return; if(i&&s.ls===ph) n+=40; if(!i&&(low(p.t)===ph||low(p.nav)===ph)) n+=50; if(!i) n+=tw.every(Boolean)?26:0; if(s.lx.includes(ph)&&W.length>1) n+=12;
        hits.push({p,s:i?s:null,x:s.x,n}) });
      if(!hits.length&&tw.every((v,j)=>v||gw[j])) hits.push({p,s:null,x:'',n:tw.reduce((a,v)=>a+v*10,0)});
      hits.sort((a,b)=>b.n-a.n); const had=new Set(); R.push(...hits.filter(h=>{ const t=h.s?h.s.s:''; return !had.has(t)&&had.add(t) }).slice(0,3)) });
    return R.sort((a,b)=>b.n-a.n) };
  const paint=(t,W)=>{ if(!W.length) return E(t); const re=new RegExp('('+W.map(w=>w.replace(/[^\w\s]/g,'\\$&')).join('|')+')','ig'); return t.split(re).map((p,i)=>i%2?'<mark>'+E(p)+'</mark>':E(p)).join('') };
  const snip=(h,W)=>{ const lx=low(h.x); let i=Math.min(...W.map(w=>lx.indexOf(w)).filter(x=>x>=0)); if(!isFinite(i)) i=0; let a=0; if(i>50){ a=h.x.indexOf(' ',i-40)+1; if(a>i||!a) a=i } return (a?'… ':'')+h.x.slice(a,a+150) };
  const all=()=>[...$$('a',out),ask];
  const mark=(i,see)=>{ const A=all(); k=(i+A.length)%A.length; A.forEach((a,j)=>a.classList.toggle('on',j===k)); if(see) A[k].scrollIntoView({block:'nearest'}) };
  const draw=()=>{ const q=inp.value.trim(), W=words(q); $('span',ask).innerHTML=q?'Ask Sherlock “<b>'+E(q)+'</b>”':'Ask Sherlock a question';
    if(!q){ only=''; chips.hidden=true; say.textContent=''; const Q=(IDX||[]).filter(p=>p.nav==='Quickstart');
      out.innerHTML=Q.map(p=>'<a class="qs" href="'+E(p.h)+'"><b>'+E(p.g)+'</b><span>Quickstart</span></a>').join('') }
    else if(!IDX){ out.innerHTML='<p>Loading…</p>' }
    else { const R=find(q), C=new Map(); R.forEach(h=>C.set(h.p.g,(C.get(h.p.g)||0)+1)); if(only&&!C.has(only)) only='';
      const L=[...C].sort((a,b)=>b[1]-a[1]), keep=chips.scrollLeft; chips.hidden=L.length<2;
      chips.innerHTML='<div>'+[['',R.length],...L].map(([g,n])=>'<button type="button" data-g="'+E(g)+'" aria-pressed="'+(g===only)+'">'+E(g||'All')+' <i>'+n+'</i></button>').join('')+'</div>'; chips.scrollLeft=keep; edge();
      const r=(only?R.filter(h=>h.p.g===only):R); say.textContent=r.length+(r.length===1?' result':' results');
      out.innerHTML=r.length?r.slice(0,40).map(h=>'<a href="'+E(h.p.h+(h.s?'#'+h.s.id:''))+'"><b>'+paint(h.p.t,W)+(h.s?' <i>›</i> '+paint(h.s.s,W):'')+'</b><span>'+E(h.p.g)+'</span><em>'+paint(snip(h,W),W)+'</em></a>').join(''):'<p>Nothing in the docs matches “'+E(q)+'”.</p>' }
    out.scrollTop=0; mark(0) };
  const edge=()=>{ const m=chips.scrollWidth-chips.clientWidth; chips.style.setProperty('--l',chips.scrollLeft>4?'48px':'0px'); chips.style.setProperty('--r',chips.scrollLeft<m-4?'48px':'0px') };
  chips.addEventListener('scroll',edge,{passive:true});
  { let x=null, s=0, moved=false; chips.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'){ x=e.clientX; s=chips.scrollLeft; moved=false } });
    addEventListener('pointermove',e=>{ if(x===null) return; if(Math.abs(e.clientX-x)>4) moved=true; if(moved) chips.scrollLeft=s-(e.clientX-x) }); addEventListener('pointerup',()=>{ x=null });
    chips.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||moved) return; only=b.dataset.g; draw(); inp.focus() }) }
  const open=()=>{ if(dlg.open) return; inp.value=''; draw(); dlg.showModal(); inp.focus(); load().then(()=>{ if(dlg.open) draw() }) };
  $$('[data-find]').forEach(b=>{ b.addEventListener('click',open); b.addEventListener('pointerenter',load) }); if(!/Mac|iPhone|iPad/.test(navigator.platform)) $('.dsearch kbd').textContent='Ctrl K';
  addEventListener('keydown',e=>{ if((e.metaKey||e.ctrlKey)&&low(e.key)==='k'){ e.preventDefault(); dlg.open?dlg.close():open() } });
  inp.addEventListener('input',draw);
  inp.addEventListener('keydown',e=>{ if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); mark(k+(e.key==='ArrowDown'?1:-1),true) } else if(e.key==='Enter'&&!e.isComposing){ e.preventDefault(); all()[k].click() } });
  dlg.addEventListener('pointermove',e=>{ const a=e.target.closest('.fr a,.fask'); if(a&&!a.classList.contains('on')) mark(all().indexOf(a)) });
  dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); else if(e.target.closest('.fr a')) dlg.close() });

  // Sherlock. The prototype has no AI behind it, so it says so and points to the closest pages
  const box=$('.ask'), btn=$('.askb'), log=$('.am'), q=$('.af input'), send=$('.af button'), cc=$('.ac'), talk=[];
  const chat=(o,text)=>{ if(o){ box.hidden=false; box.offsetHeight; load(); setTimeout(()=>q.focus({preventScroll:true}),30) } box.classList.toggle('open',o); btn.classList.toggle('away',o); btn.setAttribute('aria-expanded',o); if(!o){ btn.focus({preventScroll:true}); setTimeout(()=>{ if(!box.classList.contains('open')) box.hidden=true },240) } if(text) put(text) };
  const put=async text=>{ const u=document.createElement('p'); u.className='au'; u.textContent=text; const r=document.createElement('div'); r.className='ar'; r.innerHTML='<p class="fetch">Fetching…</p>'; log.append(u,r); log.scrollTop=log.scrollHeight;
    await load(); await new Promise(f=>setTimeout(f,500));
    const stop=new Set('a an and are can do does for how i in is it my of on or the to what when where why with you your should'.split(' ')), W=words(text.replace(/[?!.,]/g,' ')).filter(w=>!stop.has(w)); let R=find(W.join(' '));
    if(!R.length&&W.length>1){ const m=new Map(); W.forEach(w=>find(w).slice(0,40).forEach(h=>{ const o=m.get(h.p)||{p:h.p,s:null,n:0}; o.n+=100+h.n; m.set(h.p,o) })); R=[...m.values()].sort((a,b)=>b.n-a.n) }
    const seen=new Set(), T=R.filter(h=>!seen.has(h.p)&&seen.add(h.p)).slice(0,3);
    r.innerHTML='<p>I can\'t answer in this prototype yet.'+(T.length?' These pages look closest to your question:':' I couldn\'t find a page about that either.')+'</p>'+T.map(h=>'<a href="'+E(h.p.h+(h.s?'#'+h.s.id:''))+'">'+E(h.p.t)+'<span>'+E(h.p.g)+'</span></a>').join('');
    talk.push('You: '+text,'Sherlock: '+r.innerText); cc.disabled=false; log.scrollTop=log.scrollHeight };
  btn.addEventListener('click',()=>chat(true)); $('.ax').addEventListener('click',()=>chat(false));
  $('.ae').addEventListener('click',e=>{ const w=box.classList.toggle('big'), b=e.currentTarget; b.setAttribute('aria-pressed',w); b.setAttribute('aria-label',w?'Shrink chat':'Expand chat') });
  cc.addEventListener('click',async()=>{ if(await copy(talk.join('\n\n'))){ cc.classList.add('ok'); setTimeout(()=>cc.classList.remove('ok'),1400) } });
  q.addEventListener('input',()=>{ send.disabled=!q.value.trim() });
  $('.af').addEventListener('submit',e=>{ e.preventDefault(); const t=q.value.trim(); if(!t) return; q.value=''; send.disabled=true; put(t) });
  box.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.stopPropagation(); chat(false) } });
  ask.addEventListener('click',()=>{ const t=inp.value.trim(); dlg.close(); chat(true,t) });
})();
