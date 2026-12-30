
/* contents: one light glides along the rail to the hovered item, and settles on the section you're reading */
(()=>{ const ul=document.querySelector('.story .toc ul'); if(!ul) return; const L=[...ul.querySelectorAll('a')];
  const H=L.map(a=>document.getElementById(a.getAttribute('href').slice(1))), m=document.createElement('i'); m.className='tmark'; m.setAttribute('aria-hidden','true'); ul.prepend(m);
  let cur=0, hov=null;
  const place=a=>{ m.style.transform='translateY('+a.offsetTop+'px)'; m.style.height=a.offsetHeight+'px' };
  const show=()=>place(L[hov==null?cur:hov]);
  const spy=()=>{ let k=0; H.forEach((h,i)=>{ if(h.getBoundingClientRect().top<innerHeight*.35) k=i }); if(k!==cur||!m.style.height){ cur=k; L.forEach((a,i)=>a.classList.toggle('on',i===k)); show() } };
  L.forEach((a,i)=>{ a.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse'){ hov=i; show() } }); a.addEventListener('click',()=>a.blur()) });
  ul.addEventListener('pointerleave',()=>{ hov=null; show() });
  addEventListener('scroll',spy,{passive:true}); addEventListener('resize',show); spy(); show(); })();


/* article: copy code, enlarge images, lights on the FAQ and related posts, newsletter */
(()=>{ const $$=(q,r=document)=>[...r.querySelectorAll(q)], root=document.querySelector('main');
  $$('.cp').forEach(b=>{ let t; b.addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText(b.parentElement.querySelector('pre').textContent) }catch(e){ return } b.classList.add('ok'); b.setAttribute('aria-label','Copied'); clearTimeout(t); t=setTimeout(()=>{ b.classList.remove('ok'); b.setAttribute('aria-label','Copy code') },1600) }) });
  $$('.faqs,.rps,.lks').forEach(g=>{ let l=g.querySelector('.dg'); if(!l){ l=document.createElement('span'); l.className='dg'; g.append(l) } let lit=false;
    const to=a=>{ if(!lit) l.style.transition='opacity .25s'; l.style.width=a.offsetWidth+'px'; l.style.height=a.offsetHeight+'px'; l.style.transform='translate('+a.offsetLeft+'px,'+a.offsetTop+'px)'; l.offsetHeight; l.style.transition=''; l.style.opacity=1; lit=true }, off=()=>{ l.style.opacity=0; lit=false };
    $$(g.matches('.faqs')?'summary':'a',g).forEach(a=>{ a.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') to(a) }); a.addEventListener('focus',()=>{ if(a.matches(':focus-visible')) to(a) }); a.addEventListener('blur',off) }); g.addEventListener('pointerleave',off) });
  if(document.querySelector('.zm')){ const z=document.createElement('dialog'), im=new Image(); z.className='zoom'; z.setAttribute('aria-label','Enlarged image'); z.append(im); root.append(z); z.addEventListener('click',()=>z.close()); $$('.zm').forEach(b=>b.addEventListener('click',()=>{ const i=b.querySelector('img'); im.src=i.src; im.alt=i.alt; z.showModal() })) }
  $$('.otpm a').forEach(a=>a.addEventListener('click',()=>{ a.closest('details').open=false }));
  const f=document.querySelector('.news'); if(f) f.addEventListener('submit',e=>{ e.preventDefault(); const i=f.querySelector('input'); f.querySelector('.nmsg').textContent=i.value&&i.checkValidity()?'This is a prototype, so nothing was sent.':'Please enter a valid email address.' });
})();


/* charts and small demos */
(()=>{ const $$=(q,r=document)=>[...r.querySelectorAll(q)], calm=matchMedia('(prefers-reduced-motion:reduce)').matches, seen=(e,f)=>new IntersectionObserver((x,o)=>{ if(x[0].isIntersecting){ o.disconnect(); f() } },{threshold:.3}).observe(e);
  if(!calm) $$('.bars').forEach(e=>{ e.classList.add('wait'); seen(e,()=>e.classList.remove('wait')) });
  $$('.lines').forEach(e=>{ const S=JSON.parse(e.dataset.l), u=e.dataset.u, b=e.querySelector('.lnb'), t=document.createElement('div'), n=S[0][1].length, box=document.createElement('span'); t.className='lnt'; t.append(box); b.append(t);
    b.addEventListener('pointermove',v=>{ const r=b.getBoundingClientRect(), i=Math.max(0,Math.min(n-1,Math.round((v.clientX-r.left)/r.width*(n-1)))); t.style.left=i/(n-1)*100+'%'; t.classList.toggle('l',i>n/2); box.innerText=S.map(s=>s[0]+': '+s[1][i].toLocaleString('en-US')+u).join('\n'); t.style.opacity=1 }); b.addEventListener('pointerleave',()=>t.style.opacity=0) });
  $$('.pk').forEach(e=>{ const B=$$('button',e), on=b=>b.getAttribute('aria-pressed')==='true', full=()=>B.filter(on).length===3; B.forEach(b=>b.addEventListener('click',()=>{ if(!on(b)&&full()) return; b.setAttribute('aria-pressed',!on(b)); B.forEach(x=>x.setAttribute('aria-disabled',full()&&!on(x))) })) });
  $$('.simu').forEach(e=>{ const [a,b]=$$('select',e), o=e.querySelector('output'), f=()=>o.textContent='~'+(a.value/b.value).toFixed(2)+' seconds'; a.addEventListener('change',f); b.addEventListener('change',f); f() });
  $$('.dock').forEach(e=>{ let T=[]; const run=()=>{ T.forEach(clearTimeout); T=[]; if(calm) return; e.classList.add('run'); $$('li',e).forEach(l=>{ const d=+l.dataset.d, u=+l.dataset.u, m=l.querySelector('em'); m.dataset.t??=m.textContent; l.className=''; m.textContent=''; T.push(setTimeout(()=>{ l.className='go'; m.textContent=u>500?'Building':'' },d+100),setTimeout(()=>{ l.className='ok'; m.textContent=m.dataset.t },d+u+100)) }) }; seen(e,run); e.querySelector('button').addEventListener('click',run) });
})();
