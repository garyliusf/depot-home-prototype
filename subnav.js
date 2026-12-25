/* Section bar for product pages:
   a second bar under the nav names the product and links to the page's sections.
   Scrolling down slides the main nav away and the section bar takes the top; scrolling up brings the nav back.
   The current section carries the travelling light: violet static wash rising from the bottom edge with a static line. */
(function(){
  if(window.__subnav) return; window.__subnav=true;
  const page=(location.pathname.split('/').pop()||'').replace('.html','');
  const PAGES={
    'ci':{stage:'CI',name:'Depot CI',items:[['compare','Compare'],['loop','Agents'],['engine','Engine'],['cli','CLI'],['pricing','Pricing']]},
    'code':{stage:'Commit',name:'Depot Code',items:[['why','Why Depot Code'],['ways','Setup'],['arch','Architecture'],['onpush','CI on push'],['faq','FAQ']]},
    'container-builds':{stage:'CI',name:'Container Builds',items:[['why','Why'],['ways','Setup'],['arch','Architecture'],['onpush','Integrations'],['faq','FAQ']]},
    'actions':{stage:'CI',name:'Actions Runners',items:[['why','Why'],['ways','Setup'],['pricing','Pricing'],['bench','Benchmarks'],['faq','FAQ']]},
    'cache':{stage:'CI',name:'Depot Cache',items:[['why','Why'],['steps','How it works'],['ways','Setup'],['faq','FAQ']]},
    'packages':{stage:'Deploy',name:'Depot Packages',items:[['repos','Repositories'],['ways','Setup'],['policy','Policies'],['publish','Publishing'],['migrate','Migrate'],['pricing','Pricing'],['faq','FAQ']]},
    'registry':{stage:'Deploy',name:'Depot Registry',items:[['flow','How it works'],['ways','Setup'],['explore','Explore'],['pricing','Pricing'],['faq','FAQ']]},
    'managed-agents':{stage:'Write',name:'Managed Agents',items:[['flow','How it works'],['ways','Setup'],['settings','Settings'],['runs','Runs'],['pricing','Pricing'],['faq','FAQ']]}
  };
  const cfg=PAGES[page]; const nav=document.querySelector('body>nav'); if(!cfg||!nav) return;
  const items=[['top','Overview']].concat(cfg.items.filter(([id])=>document.getElementById(id)));

  const css=`
.subnav{position:sticky;top:69px;z-index:19;height:46px;margin-bottom:-47px;background:rgba(8,8,8,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line,#1f1f23);opacity:0;visibility:hidden;transform:translateY(-12px);transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .3s ease,visibility 0s linear .35s}
.subnav .wrap{display:flex;align-items:stretch;gap:28px;height:100%}
/* the product name in our mono label style */
.subnav .sn-name{align-self:center;flex:none;display:flex;align-items:center;gap:10px;font-family:var(--mono,ui-monospace,monospace);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink,#ededf0);line-height:1;white-space:nowrap}
.subnav .sn-name em{font-style:normal;color:var(--grey,#6b6b73)}
.subnav .sn-name i{width:5px;height:5px;flex:none;background-color:var(--violet,#a033ff);background-image:var(--grain),var(--streak);background-size:180px 180px,320px 320px;animation:vstatic .5s steps(1,end) infinite}
/* entrance: the bar arrives as 3px scan lines that close to solid, like the logo */
@property --sng{syntax:'<length>';inherits:false;initial-value:0px}
.subnav::after{content:"";position:absolute;inset:0;pointer-events:none;--sng:0px;background:repeating-linear-gradient(180deg,transparent 0 3px,#08080a 3px calc(3px + var(--sng)),transparent calc(3px + var(--sng)) 6px)}
.subnav.scan::after{animation:snscan .55s cubic-bezier(.3,.6,.2,1) both}
@keyframes snscan{0%{--sng:3px}100%{--sng:0px}}
.subnav ul{position:relative;display:flex;list-style:none;margin:0;padding:0;overflow-x:auto;scrollbar-width:none}
.subnav ul::-webkit-scrollbar{display:none}
.subnav li{display:flex}
.subnav a{position:relative;z-index:1;display:flex;align-items:center;padding:0 14px;font-size:14px;color:var(--grey,#6b6b73);white-space:nowrap;transition:color .2s}
.subnav a:hover,.subnav a.on{color:var(--ink,#ededf0)}
.subnav a:focus{outline:none}.subnav a:focus-visible{color:var(--ink,#ededf0)}
.subnav .sn-glow{position:absolute;left:0;top:0;height:100%;width:0;pointer-events:none;opacity:0;transition:transform .45s cubic-bezier(.2,.7,.2,1),width .45s cubic-bezier(.2,.7,.2,1),opacity .3s ease}
.subnav .sn-glow.now{transition:opacity .3s ease}
.subnav .sn-glow::before{content:"";position:absolute;inset:0;background-color:var(--violet,#a033ff);background-image:var(--grain),var(--streak);background-size:180px 180px,320px 320px;animation:vstatic .5s steps(1,end) infinite;opacity:.13;-webkit-mask:linear-gradient(0deg,#000 0,rgba(0,0,0,.4) 35%,rgba(0,0,0,.06) 80%,transparent 100%);mask:linear-gradient(0deg,#000 0,rgba(0,0,0,.4) 35%,rgba(0,0,0,.06) 80%,transparent 100%)}
.subnav .sn-glow::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background-color:var(--violet,#a033ff);background-image:var(--grain),var(--streak);background-size:180px 180px,320px 320px;animation:vstatic .5s steps(1,end) infinite}
body>nav{transition:transform .35s cubic-bezier(.2,.7,.2,1)}
body.navhid>nav{transform:translateY(-100%)}
/* one bar at a time: scrolling down shows the section bar in the nav's place; scrolling up brings the nav back and hides it */
body.snshow.navhid .subnav{opacity:1;visibility:visible;transform:translateY(-69px);transition:transform .35s cubic-bezier(.2,.7,.2,1),opacity .3s ease,visibility 0s}
main section[id]{scroll-margin-top:46px}
.subnav .sn-cta{align-self:center;margin-left:auto;flex:none;height:32px;min-width:0;padding:0 14px;font-size:11px}
.subnav ul{min-width:0}
.subnav a.sn-cta,.subnav a.sn-cta:hover{color:#fff;padding:0 14px}   /* the bar's grey link colour must not reach the button */
@media (max-width:700px){.subnav .sn-name{display:none}.subnav .sn-cta{margin-left:8px;padding:0 10px}.subnav .wrap{gap:0}.subnav a{padding:0 12px;font-size:13px}}
@media (prefers-reduced-motion:reduce){body>nav,.subnav{transition:none}.subnav .sn-glow::before,.subnav .sn-glow::after,.subnav .sn-name i,.subnav.scan::after{animation:none}}`;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  const bar=document.createElement('div'); bar.className='subnav'; bar.setAttribute('aria-label',cfg.name+' sections');
  bar.innerHTML='<div class="wrap"><span class="sn-name">'+cfg.name+'</span><ul>'+items.map(([id,t])=>'<li><a href="#'+id+'" data-id="'+id+'">'+t+'</a></li>').join('')+'<li class="sn-glow" aria-hidden="true"></li></ul></div>';
  nav.insertAdjacentElement('afterend',bar);
  /* Get started stays one click away while the main nav is hidden: a compact copy of the nav's own button, at the bar's right end */
  const navCta=nav.querySelector('.right .btn');
  if(navCta){ const cta=navCta.cloneNode(true); cta.classList.add('sn-cta'); cta.removeAttribute('id');
    cta.classList.remove('btn-ghost'); cta.classList.add('btn-primary');   /* solid violet, like the hero's primary button, so it stands out */
    const hero=document.querySelector('main .btn-primary[href]'); if(hero) cta.href=hero.href;   /* same sign-up link as the page's own primary button */
    bar.querySelector('.wrap').appendChild(cta) }
  const ul=bar.querySelector('ul'), glow=bar.querySelector('.sn-glow'), links=[...bar.querySelectorAll('a')];
  let active=links[0], hov=null;

  const place=a=>{ a=a||active; if(!a) return; const r=a.getBoundingClientRect(), u=ul.getBoundingClientRect(), jump=glow.style.opacity!=='1';
    glow.classList.toggle('now',jump); glow.style.transform='translateX('+(r.left-u.left+ul.scrollLeft)+'px)'; glow.style.width=r.width+'px';
    if(jump) glow.offsetHeight; glow.classList.remove('now'); glow.style.opacity=1 };
  links.forEach(a=>{
    a.addEventListener('mouseenter',()=>{ hov=a; place(a) });
    a.addEventListener('focus',()=>place(a));
    a.addEventListener('click',e=>{ e.preventDefault(); const id=a.dataset.id;
      if(id==='top') scrollTo({top:0,behavior:'smooth'}); else document.getElementById(id).scrollIntoView({behavior:'smooth',block:'start'});
      setActive(a); history.replaceState(null,'','#'+id) }) });
  ul.addEventListener('mouseleave',()=>{ hov=null; place(active) });

  const setActive=a=>{ if(a===active) return; active&&active.classList.remove('on'); active=a; a.classList.add('on'); if(!hov) place(a);
    const r=a.getBoundingClientRect(), u=ul.getBoundingClientRect(); if(r.left<u.left||r.right>u.right) ul.scrollTo({left:a.offsetLeft-24,behavior:'smooth'}) };
  active.classList.add('on');

  /* which section is under the bar */
  const secs=items.slice(1).map(([id])=>[id,document.getElementById(id)]);
  const spy=()=>{ const line=bar.getBoundingClientRect().bottom+90;   /* a section counts once its top is just under the bar */ let cur='top';
    secs.forEach(([id,el])=>{ if(el.getBoundingClientRect().top<=line) cur=id });
    setActive(links.find(a=>a.dataset.id===cur)) };

  /* hide the main nav going down, bring it back going up */
  let lastY=scrollY, tick=false, shown=false;
  const REVEAL=340;   /* the bar only appears once the reader has scrolled into the page */
  const onScroll=()=>{ const y=scrollY, dy=y-lastY, megaOpen=!!nav.querySelector('[aria-expanded="true"]');
    document.body.classList.toggle('snshow',y>REVEAL);
    if(y<120||megaOpen) document.body.classList.remove('navhid');
    else if(dy>6) document.body.classList.add('navhid');
    else if(dy<-6) document.body.classList.remove('navhid');
    if(Math.abs(dy)>6||y<120) lastY=y;
    const showing=document.body.classList.contains('snshow')&&document.body.classList.contains('navhid');
    if(showing&&!shown){ bar.classList.remove('scan'); bar.offsetWidth; bar.classList.add('scan') } shown=showing;   /* each time the bar arrives, it scans in */
    spy(); tick=false };
  addEventListener('scroll',()=>{ if(!tick){ tick=true; requestAnimationFrame(onScroll) } },{passive:true});
  addEventListener('resize',()=>place(hov));
  addEventListener('load',()=>{ spy(); place(hov) });
  document.body.classList.toggle('snshow',scrollY>REVEAL); onScroll(); requestAnimationFrame(()=>place());
})();
