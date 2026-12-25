/* Managed Agents hero: a jellyfish. One agent session, alive in its own dark water: a glowing bell of fine lines pulses slowly and its threads trail behind.
   It is made of sand. A thin bed of glowing grains lies below; a slow current starts to turn in it, draws the sand in and carries it up in a widening spiral, and where the water slows the grains settle into its lines. It lives its session, then it falls back as sand,
   thread tips first, and piles up in a mound. The next one is drawn from that same sand, never quite the same: a fresh sandbox for every agent session.
   Every line is a real position around the bell, so the far side is dim and violet and the near side pale, with the site's grain and a soft glow on top, like the Registry dandelion.
   Kept in its own file; managed-agents.html only holds #mahero and the script tag. The Etch A Sketch versions are saved as managed-agents-hero-*.js. */
(function(){
  const box=document.getElementById('mahero'); if(!box) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches, hold=new URLSearchParams(location.search).get('hold');   // ?hold=6 freezes the hero at that second, for checking
  const stage=document.createElement('div'); stage.style.cssText='position:absolute;inset:-130px -90px -130px -150px;pointer-events:none';
  const cv=document.createElement('canvas'); cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  box.querySelectorAll('canvas').forEach(c=>c.remove()); stage.appendChild(cv); box.appendChild(stage);
  const ctx=cv.getContext('2d'), hd=document.createElement('canvas'), c=hd.getContext('2d'), gl=document.createElement('canvas'), gc=gl.getContext('2d'), md=document.createElement('canvas'), mc=md.getContext('2d');
  let W=0,H=0,D=1,R=100,cx=0,cy=0,FA=0,FB=0,BY=0,vis=false,raf=0,T0=0,last=0,gT=-1e9,gx=0,gy=0,SP=null,HP=null;
  const cl=v=>Math.max(0,Math.min(1,v)), ease=v=>{ v=cl(v); return v*v*(3-2*v) }, mix=(a,b,t)=>a+(b-a)*t, hash=n=>{ const s=Math.sin(n*127.1+311.7)*43758.5453; return s-Math.floor(s) };
  const tile=f=>{ const t=document.createElement('canvas'); t.width=t.height=128; const g=t.getContext('2d'), im=g.createImageData(128,128); for(let k=0;k<16384;k++) im.data.set(f(k),k*4); g.putImageData(im,0,0); return t };
  const VIO=[[122,60,255],[160,51,255],[150,90,240]], grain=tile(()=>Math.random()<.24?[...VIO[Math.random()*3|0],150+Math.random()*105]:[0,0,0,Math.random()<.3?Math.random()*120:0]), holes=tile(()=>[0,0,0,Math.random()<.34?255:Math.random()<.2?120:0]);

  const LIFE=9, EVERY=9.4, BORN=4.6, GONE=3.2, WAIT=.3;   // seconds: how long one lives, how often a new one starts, and how long it takes to gather and to come apart
  let PH=0; const beat=t=>{ const u=((t/3.6)%1+1)%1; return u<.32?ease(u/.32):1-ease((u-.32)/.68) };   // the bell squeezes, then opens slowly
  const lift=t=>.13*beat(t-.45);

  /* lines are collected by colour, strength and weight, then stroked in one go */
  const COL=['120,72,236','168,122,255','236,226,255'], NA=9; let B=[], DOT=[];
  const put=(x0,y0,x1,y1,a,k,w)=>{ const i=Math.min(NA-1,a*NA|0); if(a<.02) return; const q=B[w*100+k*10+i]||(B[w*100+k*10+i]=[]); q.push(x0,y0,x1,y1) };
  const dot=(x,y,a,k)=>{ const i=Math.min(NA-1,a*NA|0); if(a<.03) return; (DOT[k*10+i]||(DOT[k*10+i]=[])).push(x,y) };
  /* the bed: a thin round layer that is always there, and a mound of loose sand on it. The mound is the jellyfish's own sand: it drains away as the current lifts it, piles up again where it lands,
     slumps a little, and stays there until the next one is drawn from it. Nothing fades in or resets, so the sand always adds up. */
  const spot=(a,b)=>{ const r=Math.pow(a,.58), f=b*Math.PI*2; return [cx+Math.cos(f)*r*R*1.3,BY+Math.sin(f)*r*R*.17,r] };
  let MASS=1, STEEP=4.2, PEAK=.23; const mound=(x,y)=>{ const X=(x-cx)/R/1.3, Z=(y-BY)/R/.17; return MASS*PEAK*R*Math.exp(-(X*X*(1+.25*Math.sin(X*4+1))+Z*Z)*STEEP)*(1+.07*Math.sin(X*13+Z*4)+.05*Math.sin(X*23-Z*7+2)) };
  function sand(age){ const back=age-(LIFE-GONE), slump=back>0?ease((age-LIFE+1.3)/(EVERY-LIFE+1.3)):1; MASS=back>0?ease((back-.3)/2.5):1-ease((age-.2)/(BORN*.72)); STEEP=mix(6,4.2,slump); PEAK=mix(.3,.23,slump) }
  function bed(age,T,n0){ const tk=still?0:Math.floor(T*4), glow=.55*(1-MASS)*beat(T+PH), turn=5.5*(n0+ease(age/BORN)), dish=Math.sin(cl(age/(BORN*1.05))*Math.PI);
    for(let n=0;n<9000;n++){ const loose=n>=3000; if(loose&&hash(n*5.1)>MASS) continue; const a=hash(n*1.7), b=hash(n*2.9), h=hash(n*6.7), r=Math.pow(a,loose?.62:.56)*(loose?.86:1), f=b*Math.PI*2+turn*Math.exp(-r*2.4), pull=1-.16*dish*Math.exp(-r*1.5), S=Math.sin(f), x=cx+Math.cos(f)*r*pull*R*1.3, y=BY+S*r*pull*R*.17;
      const up=mound(x,y), top=y-up, Z=(y-BY)/R/.17, face=cl(1+2*STEEP*Z*up/(R*.17)); if(face<=.04) continue;   // turned away from us, over the crest
      if(Z<0&&MASS>.05){ let hid=false; for(let q=1;q<5&&!hid;q++){ const y2=y+(BY-y)*q/4; hid=y2-mound(x,y2)<top-.6 } if(hid) continue }   // behind the mound
      const near=(S*r+1)/2;
      dot(x,top+.05*R*dish*Math.exp(-r*r*14)+(hash(n*4.3)-.7)*R*.035*Math.min(1,up/(R*.06)),face*(1-Math.pow(r,2.2))*mix(.16,.6,hash(n*8.9))*mix(.65,1.15,near)*(1+glow*Math.exp(-r*r*4))*(1+.2*up/(PEAK*R))*(hash(n*3.1+tk)<.012?1.8:1),h>.82?2:h>.36?1:0) } }
  function flush(){ B.forEach((q,key)=>{ const w=key/100|0, k=(key%100)/10|0, i=key%10; c.strokeStyle=`rgba(${COL[k]},${(i+.6)/NA})`; c.lineWidth=[.65,1,1.5][w]; c.beginPath(); for(let j=0;j<q.length;j+=4){ c.moveTo(q[j],q[j+1]); c.lineTo(q[j+2],q[j+3]) } c.stroke() }); B=[] }

  /* four of a family, taking turns, so each session is clearly another agent. ribs and threads are counts; curl is how far the bell closes under itself */
  const KINDS=[
    {wide:1.02,tall:.88,curl:1.72,ribs:96,lobes:8,scal:.035,threads:74,long:1,arms:6,armL:1,armW:1},          // the round one
    {wide:1.27,tall:.6,curl:1.6,ribs:112,lobes:18,scal:.045,threads:112,long:.74,arms:5,armL:.62,armW:.8},    // a wide, flat saucer with a curtain of short fine threads
    {wide:.76,tall:1,curl:1.95,ribs:64,lobes:4,scal:.07,threads:36,long:1.4,arms:3,armL:1.15,armW:.7},        // a tall, narrow lantern trailing a few long threads
    {wide:1.02,tall:.72,curl:1.8,ribs:80,lobes:12,scal:.05,threads:34,long:1.05,arms:8,armL:1.2,armW:1.55}];  // a low dome, mostly thick ruffled arms

  /* one jellyfish. age in seconds, seed for its shape, size s, strength A, detail 0..1 */
  function jelly(age,T,seed,ox,oy,s,A,det,K){
    const h=n=>hash(seed*17.3+n), born=cl(age/BORN), gone=cl((age-(LIFE-GONE))/GONE); if(age<0||age>LIFE) return;
    const wide=K.wide*mix(.96,1.04,h(1)), tall=K.tall*mix(.96,1.04,h(2)), long=K.long*mix(.93,1.07,h(3)), deep=tall*(1-Math.cos(K.curl)), ph=PH=h(4)*20, t=T+ph, lean=(h(5)<.5?-1:1)*mix(.1,.2,h(6))+.05*Math.sin(t*.4), ca=Math.cos(lean), sa=Math.sin(lean), r0=R*s*mix(.72,1,ease(born));
    const top=oy-R*s*(.32*age/LIFE);   // it climbs slowly all its life
    const P=(x,y,z)=>{ y+=z*.24; const X=x*ca-(y-.5)*sa, Y=x*sa+(y-.5)*ca+.5; return [ox+X*r0,top+Y*r0,x,z] };   // seen from a little above
    /* every bit of line has its own moment to gather and to let go; before and after it is a spark, adrift */
    let id=0; const seg=(p,q,a,k,w,s01)=>{ const n=++id, e=hash(n*1.31+seed), e2=hash(n*2.7), e3=hash(n*3.9), len=mix(.34,.5,e2)*mix(.7,1,cl(s01*3)), b=(born-len-.05-(.93-len)*mix(e,s01,.74))/len, g=(gone-.5*mix(e,1-s01,.45))*GONE; if(b<=-1) return;
      if(b>0&&g<=0){ put(p[0],p[1],q[0],q[1],a*A*cl(b*len*9),k,w); return }
      if(e*7%1>.62) return; let [bx,by]=spot(e2,e3); if(g>0){ by=BY+Math.abs(by-BY)*.9; by-=mound(p[0]+(bx-p[0])*.1,by) }   // lands on the side we can see
      if(g<=0){ const t=1+b, up=Math.pow(t,1.7)*(1.62-.62*t), r1=Math.hypot(p[2],p[3]), a1=Math.atan2(p[3],p[2]), rb=.25+.95*Math.sqrt(e3), waist=(.1+.7*Math.sqrt(hash(n*8.3)))*mix(.6,1.45,hash(n*9.7));   // loose, with no clear edge, so it never reads as a pillar   // drawn in along the bed, round and up, opening out as the current slows
        const rr=t<.32?mix(rb,waist,ease(t/.32)):mix(waist,r1,ease((t-.32)/.68)), th=a1-Math.pow(1-t,1.35)*mix(5.2,7.4,e2), x=Math.cos(th)*rr, z=Math.sin(th)*rr, wob=(1-t)*t*R*.2;
        dot(mix(cx,p[0]-p[2]*r0,up)+x*r0+wob*Math.sin(t*11+e2*40),mix(BY-mound(cx+x*r0,BY+z*.14*r0),Math.min(BY-R*.05,p[1]-p[3]*.24*r0),up)+z*mix(.14,.24,up)*r0+wob*Math.cos(t*9+e3*40),mix(.2,1,(z/(rr||1)+1)/2)*mix(.45,.95,e3)*A*cl(t*5),z>0?(e3>.55?2:1):e3>.5?1:0); return }
      if(p[1]>=by) return; const fall=.5*R*mix(2.6,3.8,e3)*g*g, f=cl(fall/(by-p[1]||1)), x=p[0]+(bx-p[0])*.1*f+Math.sin(g*2.2+e2*6.28)*R*.05*f; if(f<1) dot(x,p[1]+fall,(.3+a*.7)*A,k); else dot(x,by,(.3+a*.7)*A*cl(1-(g-Math.sqrt((by-p[1])/(.5*R*mix(2.6,3.8,e3))))/.7),k) };   // down it comes, onto the mound, which grows by as much
    const prof=(v,b)=>{ const a=v*K.curl; return [Math.sin(a)*wide*(1-.24*b*v*v),(1-Math.cos(a))*tall*(1+.14*b)] };

    /* the bell: ribs from the crown to the rim, a few rings, and a fine fringe */
    const NR=K.ribs, NV=12, b0=beat(t), up=-lift(t);
    for(let i=0;i<NR;i++){ const f=i/NR*Math.PI*2+.05*Math.sin(i*7), z=Math.sin(f), near=(z+1)/2, lobe=1+K.scal*Math.cos(f*K.lobes), k=near>.62?2:near>.3?1:0; let p=null;
      for(let j=0;j<=NV;j++){ const v=.03+.97*j/NV, [r,y]=prof(v,b0), q=P(Math.cos(f)*r*(j===NV?lobe:1),y*(j===NV?lobe:1)+up,z*r); if(p) seg(p,q,mix(.12,.5,near)*mix(.5,1.15,v*v)*(i%3?.75:1.1),k,0,v*.25); p=q }
      const [r,y]=prof(1,b0); for(let m=0;m<3;m++){ const e=hash(i*5.3+m*1.9), g=f+(e-.5)*.09+.02*Math.sin(t*1.3+i), v=.03+.1*e*hash(i*2.2+m); seg(p,P(Math.cos(g)*r*(1-.03*b0),y+up+v,Math.sin(g)*r),mix(.14,.55,near)*mix(.5,1.1,e),k,0,.3) } }
    for(const v of [.8,.92,1]){ const [r,y]=prof(v,b0); let p=null; const M=K.lobes*10; for(let i=0;i<=M;i++){ const f=i/M*Math.PI*2, near=(Math.sin(f)+1)/2, l=v===1?1+K.scal*Math.cos(f*K.lobes):1, q=P(Math.cos(f)*r*l,y*l+up,Math.sin(f)*r); if(p) seg(p,q,mix(.08,v===1?.72:.2,near),near>.5?2:1,0,v*.25); p=q } }

    /* the long threads: each point is where the rim was a moment ago, so every beat runs down them as a slow wave */
    const NT=K.threads, NS=det>.5?26:14;
    for(let i=0;i<NT;i++){ const f=(i+.7*h(i+20))/NT*Math.PI*2, z=Math.sin(f), near=(z+1)/2, L=long*mix(1,2.5,Math.pow(h(i+60),1.2)), w=h(i+130)*6.28, k=near>.7?2:near>.3?1:0; let p=null;
      for(let j=0;j<=NS;j++){ const v=j/NS, tt=t-v*2.3*L/2, [r,y]=prof(1,beat(tt)), d=v*L, x=Math.cos(f)*r*(1-.42*ease(v))+.10*d*Math.sin(tt*.8+w)+.13*d*Math.sin(t*.42-d*1.1)+.025*d*Math.sin(d*7-t*1.5+w), q=P(x,y-lift(tt)+.05+d*(1-.03*Math.sin(w)),z*r*(1-.4*v)); if(p) seg(p,q,mix(.2,.72,near)*Math.pow(1-v,.8),k,0,.3+.7*v); p=q } }

    /* the arms in the middle: soft ruffled ribbons, each a sheaf of fine strands */
    const NK=K.arms, ST=Math.round(mix(3,13,det));
    for(let n=0;n<NK;n++){ const f=n/NK*Math.PI*2+h(9)*3, L=K.armL*mix(1.35,2.1,h(n+200)), w=h(n+210)*6.28, near=(Math.sin(f)+1)/2;
      for(let m=0;m<ST;m++){ const o=m/(ST-1)-.5; let p=null; for(let j=0;j<=56;j++){ const v=j/56, d=v*L, tt=t-d*.95, wd=.27*K.armW*Math.sin(Math.PI*Math.min(1,v*1.25+.12))*(1-v*.55), fr=4*o*o, ruf=fr*(.05*Math.sin(d*7+w+o*3-t*.9)+.016*Math.sin(d*15-w*2-t*1.4));
          const x=Math.cos(f)*.13*(1+v)+o*wd*(1+.5*Math.sin(d*5-t*.7+w))+ruf+.12*d*Math.sin(tt*.7+w*.3)+.12*d*Math.sin(t*.42-d*1.1), q=P(x,.34*deep-lift(tt)+d+.012*fr*Math.cos(d*15-w*2-t*1.4),Math.sin(f)*.13+ruf); if(p) seg(p,q,mix(.3,.62,near)*(Math.abs(o)>.4?1:.62)*Math.pow(1-v,.65),Math.abs(o)>.4?2:1,0,.15+.75*v); p=q } } }

    /* grains too heavy for the current: they go round a little way up, then drop back */
    if(age<BORN) for(let n=0;n<700;n++){ const e=hash(n*1.9+seed), u=age-.5-(BORN-2.6)*hash(n*2.3+seed), d=mix(1.1,2,e); if(u<0||u>d) continue; const t=u/d, th=e*50+u*mix(3.4,2.2,t), rr=mix(.24,.62,hash(n*4.7))*(1+.5*t), z=Math.sin(th), hgt=mix(.25,1.5,Math.pow(hash(n*6.1),2))*(t<.55?ease(t/.55):1-Math.pow((t-.55)/.45,2)); dot(cx+Math.cos(th)*rr*R,BY+z*rr*R*.15-hgt*R,mix(.25,.8,(z+1)/2)*cl(t*6)*cl((1-t)*7),e>.6?2:1) }

    /* light inside the bell; it brightens as the bell squeezes */
    const on=ease((born-.2)/.65)*(1-ease(gone*1.7)), m=P(0,.5*deep+up,0), g=c.createRadialGradient(m[0],m[1],0,m[0],m[1],r0*Math.min(1.05,.35+.63*deep)), I=A*on*mix(.75,1.1,b0); g.addColorStop(0,`rgba(214,186,255,${.42*I})`); g.addColorStop(.18,`rgba(160,88,255,${.3*I})`); g.addColorStop(.55,`rgba(122,50,235,${.12*I})`); g.addColorStop(1,'rgba(110,40,220,0)'); c.fillStyle=g; c.fillRect(m[0]-r0*1.1,m[1]-r0*1.1,r0*2.2,r0*2.2) }

  function size(){ const r=stage.getBoundingClientRect(), b=box.getBoundingClientRect(); W=r.width; H=r.height;
    if(b.left<innerWidth*.25){ R=Math.min(b.width*.27,b.height*.25); cx=b.left-r.left+b.width/2; cy=b.top-r.top+b.height*.08 } else { R=Math.min(W*.2,H*.21); cx=W*.63; cy=H*.17 }   // on small screens it sits centred under the text
    BY=Math.round(b.bottom-r.top+(b.left<innerWidth*.25?-24:2)); FB=BY-R*.14; FA=FB-R*1.4;
    D=Math.min(2,devicePixelRatio||1); cv.width=hd.width=Math.round(W*D); cv.height=hd.height=Math.round(H*D); md.width=Math.ceil(W/1.6); md.height=Math.ceil(H/1.6); gl.width=Math.ceil(W/5); gl.height=Math.ceil(H/5); SP=HP=null }

  function draw(T,now){ if(now-gT>70){ gT=now; gx=Math.random()*128; gy=Math.random()*128 }
    c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.clearRect(0,0,hd.width,hd.height); c.setTransform(D,0,0,D,0,0); c.lineCap='butt'; DOT=[];
    const t=T-WAIT, n=Math.max(0,Math.floor(t/EVERY)), age=t-n*EVERY; sand(age); jelly(age,T,n+3,cx,cy+R*.2,1,1,1,KINDS[n%4]); flush();
    c.save(); c.translate(-gx,-gy); c.globalCompositeOperation='destination-out'; c.globalAlpha=.5; c.fillStyle=HP||(HP=c.createPattern(holes,'repeat')); c.fillRect(0,0,W+128,H+128); c.globalCompositeOperation='source-atop'; c.globalAlpha=.42; c.fillStyle=SP||(SP=c.createPattern(grain,'repeat')); c.fillRect(0,0,W+128,H+128); c.restore();
    c.globalCompositeOperation='destination-in'; { const m=c.createLinearGradient(0,FA,0,FB); m.addColorStop(0,'#000'); m.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=m; c.fillRect(0,0,W,H) }
    c.globalCompositeOperation='source-over'; bed(age,T,n); DOT.forEach((q,key)=>{ c.fillStyle=`rgba(${COL[key/10|0]},${(key%10+.7)/NA})`; for(let j=0;j<q.length;j+=2) c.fillRect(q[j]-.6,q[j+1]-.6,1.25,1.25) });
    mc.clearRect(0,0,md.width,md.height); mc.imageSmoothingQuality='high'; mc.drawImage(hd,0,0,md.width,md.height); gc.clearRect(0,0,gl.width,gl.height); gc.imageSmoothingQuality='high'; gc.drawImage(md,0,0,gl.width,gl.height);
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.5; ctx.imageSmoothingQuality='high'; ctx.drawImage(gl,0,0,cv.width,cv.height); ctx.globalAlpha=1; ctx.drawImage(hd,0,0); ctx.globalCompositeOperation='source-over' }

  new ResizeObserver(()=>{ size(); if(still) draw(5.5,0) }).observe(stage); size();
  function frame(now){ raf=0; if(!vis) return; raf=requestAnimationFrame(frame); if(now-last<15) return; last=now; draw(hold?+hold:Math.max(0,now-T0)/1000,now) }
  if(still){ draw(5.5,0); return }
  new IntersectionObserver(es=>{ vis=es[0].isIntersecting; if(vis&&!raf){ if(!T0) T0=performance.now(); raf=requestAnimationFrame(frame) } }).observe(box);
})();
