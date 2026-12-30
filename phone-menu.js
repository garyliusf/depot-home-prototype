/* Phone menu.
   Below 981px the nav's links are hidden, so this adds a menu button beside "Get started". It opens a panel built from the
   nav's own links, so there is one list to maintain. Products and Resources open in place; one group at a time. */
(function(){
  if(window.__phoneMenu) return; window.__phoneMenu=true;
  const nav=document.querySelector('body>nav'), top=nav&&nav.querySelector('.wrap>ul'), right=nav&&nav.querySelector('.right');
  if(!top||!right) return;

  const st=document.createElement('style'); st.textContent=`
.pm-btn,.pm{display:none}
@media (max-width:980px){
.pm-btn{position:relative;display:block;flex:none;width:36px;height:36px;margin-right:-8px;padding:0;background:none;border:0;cursor:pointer}
.pm-btn i{position:absolute;left:8px;width:20px;height:1px;background:var(--ink,#ededf0);transition:transform .25s cubic-bezier(.2,.7,.2,1)}
.pm-btn i:first-child{top:14px}.pm-btn i:last-child{top:21px}
.pm-btn[aria-expanded=true] i:first-child{transform:translateY(3.5px) rotate(45deg)}
.pm-btn[aria-expanded=true] i:last-child{transform:translateY(-3.5px) rotate(-45deg)}
.pm-btn:focus-visible{outline:1px solid var(--violet,#a033ff);outline-offset:-2px}
.pm{position:fixed;left:0;right:0;bottom:0;z-index:60;display:block;overflow-y:auto;overscroll-behavior:contain;color-scheme:dark;background:#080808;padding:8px 24px 40px;opacity:0;visibility:hidden;transition:opacity .2s ease,visibility 0s .2s}
.pm.on{opacity:1;visibility:visible;transition:opacity .2s ease,visibility 0s}
.pm a,.pm button{display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;color:var(--body,#b4b4bc);text-decoration:none;background:none;border:0;cursor:pointer;font-family:inherit}
.pm .pm-row{min-height:60px;padding:0;font-size:20px;letter-spacing:-.01em;color:var(--ink,#ededf0);border-bottom:1px solid var(--line,#1f1f23)}
.pm .pm-row svg{width:12px;height:8px;fill:none;stroke:var(--grey,#6b6b73);stroke-width:1;transition:transform .25s ease}
.pm .pm-row[aria-expanded=true]{border-bottom-color:transparent}
.pm .pm-row[aria-expanded=true] svg{transform:rotate(180deg)}
.pm-sub{padding:0 0 20px;border-bottom:1px solid var(--line,#1f1f23)}
.pm-sub[hidden]{display:none}
.pm-sub p{margin:16px 0 4px;font-size:11px}
.pm-sub a{justify-content:flex-start;gap:10px;min-height:44px;font-size:16px}
.pm-sub a em{font-style:normal;font-family:var(--mono,monospace);font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--grey,#6b6b73);border:1px solid #2c2c31;border-radius:3px;padding:3px 5px 2px}
.pm a[aria-current]{color:var(--ink,#ededf0)}
.pm-sub a[aria-current]::before{content:"";flex:none;width:6px;height:6px;background-color:var(--blue,#00aaff);background-image:var(--grain),var(--streak);background-size:180px 180px,320px 320px;animation:vstatic .5s steps(1,end) infinite}
.pm a:focus-visible,.pm button:focus-visible{outline:1px solid var(--violet,#a033ff);outline-offset:-1px}
}
@media (max-width:480px){body>nav .right>a:first-child{display:none}body>nav .right{gap:12px}}
@media (min-width:481px) and (max-width:980px){.pm .pm-login{display:none}}
@media (prefers-reduced-motion:reduce){.pm,.pm-btn i,.pm .pm-row svg{transition:none}.pm-sub a::before{animation:none!important}}`;
  document.head.appendChild(st);

  const btn=document.createElement('button'); btn.type='button'; btn.className='pm-btn'; btn.innerHTML='<i></i><i></i>';
  btn.setAttribute('aria-label','Menu'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','phone-menu'); right.appendChild(btn);

  const pm=document.createElement('div'); pm.className='pm'; pm.id='phone-menu'; pm.setAttribute('role','navigation'); pm.setAttribute('aria-label','Menu');
  const link=(a,cls)=>{ const n=document.createElement('a'); n.href=a.getAttribute('href'); if(cls) n.className=cls; if(a.hasAttribute('aria-current')) n.setAttribute('aria-current','page'); const b=a.querySelector('b');
    if(b){ const c=b.cloneNode(true), em=c.querySelector('em'); if(em) em.remove(); n.append(c.textContent.trim()); if(em) n.append(em) } else n.textContent=a.textContent.trim(); return n };
  const groups=[];
  [...top.children].forEach((li,i)=>{
    const mb=li.querySelector('.megabtn');
    if(!mb){ const a=li.querySelector('a'); if(a) pm.append(link(a,'pm-row')); return }
    const b=document.createElement('button'), sub=document.createElement('div'); b.type='button'; b.className='pm-row'; b.textContent=mb.textContent.trim();
    b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5"/></svg>');
    sub.className='pm-sub'; sub.id='pm-sub-'+i; sub.hidden=true; b.setAttribute('aria-expanded','false'); b.setAttribute('aria-controls',sub.id);
    li.querySelectorAll('.stg').forEach(s=>{ const h=s.querySelector('.sh'); if(h){ const p=document.createElement('p'); p.className='mono'; p.textContent=h.textContent.trim(); sub.append(p) } s.querySelectorAll('a').forEach(a=>sub.append(link(a))) });
    groups.push([b,sub]); b.onclick=()=>{ const o=sub.hidden; groups.forEach(([x,y])=>{ y.hidden=true; x.setAttribute('aria-expanded','false') }); sub.hidden=!o; b.setAttribute('aria-expanded',o) };
    pm.append(b,sub);
  });
  const login=right.querySelector('a:not(.btn)'); if(login) pm.append(link(login,'pm-row pm-login'));
  nav.insertAdjacentElement('afterend',pm);

  let was='';
  const set=o=>{ if(o===pm.classList.contains('on')) return;
    if(o){ pm.style.top=Math.max(0,nav.getBoundingClientRect().bottom)+'px'; pm.style.paddingLeft=pm.style.paddingRight=nav.querySelector('.wrap>a').getBoundingClientRect().left+'px';   /* rows line up with the logo */
      pm.scrollTop=0; was=document.body.style.overflow; document.body.style.overflow='hidden' } else document.body.style.overflow=was;
    pm.classList.toggle('on',o); btn.setAttribute('aria-expanded',o); btn.setAttribute('aria-label',o?'Close menu':'Menu') };
  btn.onclick=()=>set(!pm.classList.contains('on'));
  pm.addEventListener('click',e=>{ if(e.target.closest('a')) set(false) });
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&pm.classList.contains('on')){ set(false); btn.focus() } });
  pm.addEventListener('focusout',e=>{ if(e.relatedTarget&&!pm.contains(e.relatedTarget)&&!nav.contains(e.relatedTarget)) set(false) });
  matchMedia('(min-width:981px)').addEventListener('change',e=>{ if(e.matches) set(false) });
})();
