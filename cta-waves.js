/* Closing background: glittering violet scan lines that begin below the "Learn more" cards, crest over "Start building" and fade out above the footer line.
   Load it at the end of the page. It finds the sections itself (#resources and section.end); without #resources, as on the home page, it starts below whatever comes before section.end.
   It also centres the glistening line above the footer, on pages that load this file. */
(function(){
  const cl=v=>Math.max(0,Math.min(1,v)), ease=v=>{ v=cl(v); return v*v*(3-2*v) }, mix=(a,b,t)=>a+(b-a)*t, hash=n=>{ const s=Math.sin(n*127.1+311.7)*43758.5453; return s-Math.floor(s) };
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches, hold=new URLSearchParams(location.search).get('hold');
  const grain=(()=>{ const t=document.createElement('canvas'); t.width=t.height=128; const g=t.getContext('2d'), im=g.createImageData(128,128), V=[[122,60,255],[160,51,255],[150,90,240]]; for(let k=0;k<16384;k++) im.data.set(Math.random()<.24?[...V[Math.random()*3|0],150+Math.random()*105]:[0,0,0,Math.random()<.3?Math.random()*130:0],k*4); g.putImageData(im,0,0); return t })();


  const O={bright:1,glitter:1,height:1,lines:1,speed:1,cursor:true};   // the Options panel (cta-tool.js) can change these; at 1 it is the approved look
  function start(cards,cta){
    const host=cta.parentElement, stage=document.createElement('div'), cv=document.createElement('canvas'), c=cv.getContext('2d');
    host.style.position='relative'; for(const e of [cards,cta]){ e.style.position='relative'; e.style.zIndex=1 }
    stage.setAttribute('aria-hidden','true'); stage.style.cssText='position:absolute;left:0;right:0;overflow:hidden;pointer-events:none;z-index:0'; cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block'; stage.appendChild(cv); host.insertBefore(stage,cards);
    let W=0,H=0,D=1,raf=0,vis=false,last=0,age=0,clock=0,gT=0,gx=0,gy=0,pat=null,cb=0,tx=0,ty=0,rx=1,ry=1,rise=0;
    const mp={x:0,y:0,tx:0,ty:0,a:0,ta:0};
    const move=e=>{ if(e.pointerType==='touch') return; const r=stage.getBoundingClientRect(); mp.tx=e.clientX-r.left; mp.ty=e.clientY-r.top; if(mp.a<.05){ mp.x=mp.tx; mp.y=mp.ty } mp.ta=mp.ty>0&&mp.ty<H?1:0 }, leave=()=>{ mp.ta=0 };
    if(!still){ addEventListener('pointermove',move,{passive:true}); document.addEventListener('pointerleave',leave) }

    function size(){ const h0=host.getBoundingClientRect(), a=cards.getBoundingClientRect(), b=cta.getBoundingClientRect(); stage.style.top=(a.top-h0.top)+'px'; stage.style.height=(b.bottom-a.top)+'px';
      W=stage.clientWidth; H=b.bottom-a.top; D=Math.min(W>1000?1.5:2,devicePixelRatio||1); cv.width=Math.round(W*D); cv.height=Math.round(H*D); pat=null;
      const L=h0.left, Y=a.top, rc=[...cards.querySelectorAll('.rc')].map(e=>e.getBoundingClientRect());  cb=Math.max(...rc.map(r=>r.bottom))-Y;
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; const rg=document.createRange(); cta.querySelectorAll('h2,.btn,.endnote').forEach(e=>{ rg.selectNodeContents(e); for(const r of e.matches('.btn')?[e.getBoundingClientRect()]:rg.getClientRects()){ x0=Math.min(x0,r.left-L); x1=Math.max(x1,r.right-L); y0=Math.min(y0,r.top-Y); y1=Math.max(y1,r.bottom-Y) } });
      tx=(x0+x1)/2; ty=(y0+y1)/2; rx=(x1-x0)/2; ry=(y1-y0)/2 }

    const GLT=[0,1,2].map(()=>{ const N=256, e=document.createElement('canvas'); e.width=e.height=N; const g=e.getContext('2d'), im=g.createImageData(N,N), C=[[255,255,255],[246,214,255],[214,140,255],[176,84,255],[120,170,255]]; for(let i=0;i<N*N;i++) if(Math.random()<.3){ const r=Math.random(); im.data.set([...C[r<.16?0:r<.42?1:r<.7?2:r<.9?3:4],110+145*Math.random()],i*4) } g.putImageData(im,0,0); return e });
    const GC=document.createElement('canvas'), gc=GC.getContext('2d'), GM=document.createElement('canvas'), gm=GM.getContext('2d'); GM.width=GM.height=256;

    /* level scan lines that swell where something seems to pass beneath them; near lines hide the ones behind, so the swells have real height */
    /* below the headline the lines come and go: soft patches of light drift through them, each line breaks up a little differently, and the lower left stays the quietest */
    const veil=(x,y,j,t)=>{ const k=ease((y-ty+ry*.75)/(ry*1.5)); if(k<=0) return 1; const u=x/W*6.2832, n=.5+.27*Math.sin(u*1.15-t*.16+y*.012)+.23*Math.sin(u*2.6+t*.11-y*.019+1.7), f=.5+.5*Math.sin(u*mix(3,5.5,hash(j+.4))+t*mix(-.35,.35,hash(j+.7))+hash(j)*6.28), left=ease((tx-x)/(W*.42));
      return mix(1,(.08+1.15*Math.pow(ease((n-.18)/.62),1.3))*mix(.45,1.1,f)*(1-.6*left),k) };
    const west=x=>ease((tx-rx*.8-x)/(W*.2));   // how far into the left side: the lines are dimmer there and barely glitter, so nothing beside the words competes with them
    const waves=t=>{ const big=W>1000, GP=y=>mix(big?4:3.9,big?7.9:6.2,Math.pow(cl(y/H),1.25))/O.lines, SX=big?16:9, ga=c.globalAlpha, sr=stage.getBoundingClientRect(); if(sr.top+ty-ry<innerHeight*.85) rise+=1/33; const grow=still||hold?1:ease(rise/1.7)   /* a 1.7 s rise: half-way up 0.15 s sooner than at 2 s, and still from a standstill */, amp=(big?96:44)*grow*O.height; mp.x+=(mp.tx-mp.x)*.08; mp.y+=(mp.ty-mp.y)*.08; mp.a+=((O.cursor?mp.ta:0)-mp.a)*.05;   // the lines are level until the headline comes into view, then the swell rises
      /* one broad swell rises behind the headline, a little off centre and slowly shifting; two low ones keep the sides alive without lighting them up */
      const hs=[[tx+W*(.025+.03*Math.sin(t*.12)),ty-ry*.5,big?W*.21:W*.42,ry*.56,1],[W*(.13+.03*Math.sin(t*.13+1)),ty+ry*1.05,W*.16,ry*.6,.17],[W*(.88+.03*Math.sin(t*.11+2)),ty+ry*.75,W*.15,ry*.7,.36],[W*(.44+.04*Math.sin(t*.1+4)),ty+ry*1.75,W*.24,ry*.42,.26]];
      if(GC.width!==cv.width||GC.height!==cv.height){ GC.width=cv.width; GC.height=cv.height } gc.setTransform(1,0,0,1,0,0); gc.globalCompositeOperation='source-over'; gc.clearRect(0,0,GC.width,GC.height); gc.setTransform(D,0,0,D,0,0);
      c.save(); c.lineJoin='round'; let j=0; for(let y0=GP(0);y0<H+amp;y0+=GP(y0)){ j++; if(y0<cb) continue;   // the cards sit on plain dark: the waves only begin below them
        if(!still&&!hold){ if(sr.top+y0<-140) continue; if(sr.top+y0-amp*1.4>innerHeight+140) break }   // lines scrolled out of view are not drawn
        const gap=GP(y0), near=cl(y0/H), g=c.createLinearGradient(0,0,W,0), gg=gc.createLinearGradient(0,0,W,0), pts=[], ed=ease(y0/(H*.14))*ease((H-y0)/(big?190:110)), base=mix(.2,big?.3:.36,ease((y0-cb*.7)/(ty-cb*.7)));
        let pv=0; for(let x=0;x<=W+SX;x+=SX){ let h=0; for(const [a,b,w,v,s] of hs) h+=s*Math.exp(-(((x-a)/w)**2)-((y0-b)/v)**2); h*=.9+.1*Math.sin(x*.009+y0*.016+t*.35); if(mp.a>.01) h+=mp.a*.3*Math.exp(-(((x-mp.x)/190)**2)-(((y0-mp.y)/70)**2)); const q=1-.9*Math.exp(-Math.pow(Math.abs(x-tx)/(rx*1.55),2.6)-Math.pow(Math.abs(y0-amp*h-ty)/(ry*1.5),2.6)); const y=y0-amp*h+1.2*Math.sin(x*.008+t*.3+j); pts.push([x,y,h,q]) }
        const ln=new Path2D(); pts.forEach((p,i)=>ln[i?'lineTo':'moveTo'](p[0],p[1])); const ar=new Path2D(ln); ar.lineTo(W+SX,y0+gap); ar.lineTo(0,y0+gap); ar.closePath(); c.globalCompositeOperation=gc.globalCompositeOperation='destination-out'; c.globalAlpha=1; c.fillStyle=gc.fillStyle='#000'; c.fill(ar); gc.fill(ar);
        const n=big?22:16; for(let i=0;i<=n;i++){ const p=pts[Math.min(pts.length-1,Math.round(i/n*W/SX))], fo=Math.exp(-(((p[0]-tx)/(big?W*.27:W*.5))**2)-(((p[1]-ty+ry*.55)/(ry*1.35))**2)), run=.6+.4*Math.sin(p[0]*.011*mix(.6,1.5,hash(j))-t*.5+j*2.1), lo=cl((p[1]-ty)/(H-ty)), a=cl((base*run*mix(.62,1.3,fo)*mix(1.12,.5,lo)+fo*(.4+1.15*Math.pow(cl(p[2]),2.2)))*ed*ease((p[1]-cb-10)/((ty-ry-cb)*.8+60))*p[3]*(1-.6*Math.exp(-(((p[0]-tx)/(rx*.8))**4)-(((p[1]-ty-ry+8)/20)**2)))*ease(p[0]/(W*.1))*ease((W-p[0])/(W*.1))*.95*O.bright*veil(p[0],p[1],j,t)*(1-.5*west(p[0]))), w=fo; g.addColorStop(i/n,`rgba(${Math.round(mix(128,182,w))},${Math.round(mix(56,92,w))},255,${a.toFixed(3)})`);
          const glint=Math.pow(.5+.5*Math.sin(p[0]*.0052-t*.62+j*.11+hash(j)*1.1),5);   // one soft sheen crosses all the lines together
          gg.addColorStop(i/n,`rgba(0,0,0,${cl(a*p[3]*(.6+2.8*glint)*mix(.35,1.5,w)*(1-ease(lo*1.7))*(1-.75*west(p[0]))*O.glitter).toFixed(3)})`) }
        const lw=big?mix(1.1,3.1,near):mix(1.1,2.4,near); c.globalCompositeOperation='source-over'; c.strokeStyle=g; c.lineWidth=lw; c.stroke(ln);
        gc.globalCompositeOperation='source-over'; gc.strokeStyle=gg; gc.lineWidth=lw+.4; gc.stroke(ln) }
      gm.clearRect(0,0,256,256); GLT.forEach((e,i)=>{ gm.globalAlpha=cl(.5+.6*Math.sin(t*2.1+i*2.094)); gm.drawImage(e,0,0) });
      gc.globalCompositeOperation='source-in'; gc.fillStyle=gc.createPattern(GM,'repeat'); gc.fillRect(0,0,W,H); c.globalCompositeOperation='lighter'; c.globalAlpha=1; c.setTransform(1,0,0,1,0,0); c.drawImage(GC,0,0);
      c.restore(); c.globalAlpha=ga };   // nothing is cut out: the lines carry on behind the words and only get quieter there, so no dark shape outlines them

    function draw(now){ if(!W) return; const t=still?4:hold?+hold:clock; if(now-gT>90){ gT=now; gx=Math.random()*128; gy=Math.random()*128 }
      c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.clearRect(0,0,cv.width,cv.height); c.setTransform(D,0,0,D,0,0); c.globalAlpha=still||hold?1:ease(age/1.2); waves(t+3); c.globalAlpha=1;
      c.save(); c.translate(-gx,-gy); c.globalCompositeOperation='source-atop'; c.globalAlpha=.4; c.fillStyle=pat||(pat=c.createPattern(grain,'repeat')); c.fillRect(0,0,W+128,H+128); c.restore() }
    const frame=now=>{ raf=0; if(!vis) return; raf=requestAnimationFrame(frame); if(now-last<30) return; const dt=Math.min(.1,(now-last)/1000); last=now; age+=dt; clock+=dt*O.speed; draw(now) };
    const ro=new ResizeObserver(()=>{ size(); draw(0) }); ro.observe(cards); ro.observe(cta); const po=new ResizeObserver(()=>{ stage.style.top=(cards.getBoundingClientRect().top-host.getBoundingClientRect().top)+'px' }); po.observe(host);   // if anything above changes height, the drawing moves with the sections
    size();
    const io=new IntersectionObserver(es=>{ vis=es[es.length-1].isIntersecting; if(still){ draw(0); return } if(vis&&!raf){ raf=requestAnimationFrame(frame) } }); io.observe(stage);
    window.CTAWAVES={opt:O,cards,cta,show:on=>{ stage.style.display=on?'':'none'; if(on){ size(); draw(0) } },redraw:()=>{ if(stage.style.display!=='none') draw(performance.now()) }} }
  const cta=document.querySelector('section.end'); let cards=document.querySelector('#resources');
  /* the home page has no cards: an empty, invisible stand-in takes their place just above the ending. It adds no height, and its bottom marks where the content above stops */
  if(!cards&&cta&&cta.previousElementSibling){ const above=cta.previousElementSibling; cards=document.createElement('div'); cards.setAttribute('aria-hidden','true'); cards.innerHTML='<div class="wrap"><h2 style="position:absolute;top:0;margin:0"></h2></div><div class="rc" style="position:absolute;left:0;right:0;top:0"></div>';
    const fit=()=>{ const h=innerWidth>760?600:1100, pb=parseFloat(getComputedStyle(above).paddingBottom)||0; cards.style.height=h+'px'; cards.style.marginTop=-h+'px'; cards.lastElementChild.style.height=(h-pb)+'px' }; cards.style.cssText='visibility:hidden;pointer-events:none'; fit(); addEventListener('resize',fit); if(getComputedStyle(above).position==='static') above.style.position='relative'; above.style.zIndex=1; cta.parentElement.insertBefore(cards,cta) }
  if(cards&&cta&&cards.querySelector('.rc')&&cards.querySelector('h2')&&cards.parentElement===cta.parentElement){ const st=document.createElement('style'); st.textContent=`footer .fline{-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,1) 30%,rgba(0,0,0,1) 70%,transparent 100%),linear-gradient(90deg,transparent 8%,rgba(0,0,0,0.72) 38%,rgba(0,0,0,0.72) 62%,transparent 92%),linear-gradient(90deg,transparent 18%,rgba(0,0,0,0.5) 44%,rgba(0,0,0,0.5) 56%,transparent 82%),linear-gradient(90deg,transparent 28%,rgba(0,0,0,0.3) 48%,rgba(0,0,0,0.3) 52%,transparent 72%);mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,1) 30%,rgba(0,0,0,1) 70%,transparent 100%),linear-gradient(90deg,transparent 8%,rgba(0,0,0,0.72) 38%,rgba(0,0,0,0.72) 62%,transparent 92%),linear-gradient(90deg,transparent 18%,rgba(0,0,0,0.5) 44%,rgba(0,0,0,0.5) 56%,transparent 82%),linear-gradient(90deg,transparent 28%,rgba(0,0,0,0.3) 48%,rgba(0,0,0,0.3) 52%,transparent 72%)}`; document.head.appendChild(st); start(cards,cta) } })();
