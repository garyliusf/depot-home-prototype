/* Code page hero, sketches to compare: ?hero=falls (a waterfall, the default), ?hero=flock (a murmuration), ?hero=lanes (a light-trail interchange), ?hero=bird (the hummingbird).
   Hummingbird: side on, hovering. Drawn in Script (rows of small type that lift over the form), like the CI cheetah.
   Throughput as an animal: wings a constant soft blur, the body steady; every few seconds it darts to a new spot and settles again, with no wait.
   Kept in its own file so the hero can be worked on apart from code.html.
   code.html holds <div id="codehero" class="cicube portal"> and the <script src> that loads this; the old push-traffic panel is hidden here. */
(function(){
  const st=document.createElement('style'); st.textContent=`.cihero .ptraffic{display:none}
@media(max-width:980px){.cihero{overflow-x:clip}}   /* phones: trim the graphic at the screen edge, so the page cannot slide sideways */
#codehero .pstage{position:absolute;inset:-140px -70px -110px -120px;pointer-events:none}
#codehero canvas{position:absolute;inset:0;width:100%;height:100%;display:block}`; document.head.appendChild(st);
  const sec=document.querySelector('#codehero'); if(!sec) return;
  const cv=sec.querySelector('canvas'), ctx=cv.getContext('2d'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TXT='git push origin main. teams and agents shipping more code. no push queue. diskless git servers right next to depot ci. clone fetch push merge. ';
  const MONO=getComputedStyle(document.documentElement).getPropertyValue('--mono').trim()||'ui-monospace,SFMono-Regular,Menlo,monospace';
  const CW=3.5, RS=9, F=5.6, NB=16;   // Script grid as on the other heroes
  const ramp=t=>{ const s=[[0,[124,66,226]],[.45,[158,92,240]],[.75,[190,160,232]],[1,[206,204,216]]]; let k=0; while(k<s.length-2&&t>s[k+1][0]) k++; const [t0,c0]=s[k],[t1,c1]=s[k+1], u=Math.max(0,Math.min(1,(t-t0)/(t1-t0))); return c0.map((v,j)=>Math.round(v+(c1[j]-v)*u)) };
  const COL=Array.from({length:NB},(_,i)=>'rgba('+ramp(i/(NB-1)).join(',')+','+(.16+.84*Math.pow(i/(NB-1),1.2)).toFixed(3)+')');
  const ease=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3), inout=t=>t<=0?0:t>=1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const g=document.createElement('canvas'), gx=g.getContext('2d',{willReadFrequently:true});   // the bird in greys, at screen size
  const layer=document.createElement('canvas'), lx=layer.getContext('2d');                       // the Script text
  const sl=document.createElement('canvas'), sx=sl.getContext('2d');                             // the letters with the site's moving static on them
  const grain=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);   // violet flecks and short streaks, pale specks, as on the other heroes
    for(let y=0;y<128;y++){ const band=Math.random()<.12?.35:0; let run=0; for(let x=0;x<128;x++){ const o=(y*128+x)*4; if(!run&&Math.random()<.02) run=3+(Math.random()*7|0);
      if(run||Math.random()<.08){ if(run) run--; im.data[o]=160; im.data[o+1]=51; im.data[o+2]=255; im.data[o+3]=(Math.random()*.4+.6)*255; continue }
      const a=Math.random()<.28+band*.6?Math.random()*.6+.2:0; im.data[o]=im.data[o+1]=im.data[o+2]=0; im.data[o+3]=a*255 } }
    g.putImageData(im,0,0); return c })();
  const MODE=(new URLSearchParams(location.search).get('hero')||'falls').toLowerCase();
  let W=0, H=0, D=1, S=0, CX=0, CY=0, t0=null, seen=false, gOx=0, gOy=0, gT=0, wT=0, wph=[0,0];

  function size(){ const r=cv.getBoundingClientRect(), w=Math.round(r.width), h=Math.round(r.height); if(!w||!h) return false;
    if(w===W&&h===H) return true; W=w; H=h; D=Math.min(2,devicePixelRatio||1);
    cv.width=layer.width=sl.width=W*D; cv.height=layer.height=sl.height=H*D; g.width=W; g.height=H;
    S=Math.min(W*.6,H*.74); CX=W*.6; CY=H*.68; if(skc){ skc.width=W*D; skc.height=H*D; HPAT=SPAT=GPAT=null } return true }

  const hsh=n=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v) };
  const holes=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);   // random pixel dropout, so streaks read as grain
    for(let k=0;k<128*128;k++){ im.data[k*4+3]=Math.random()<.34?255:Math.random()<.2?120:0 } g.putImageData(im,0,0); return c })();
  const skc=document.createElement('canvas'), stx=skc.getContext('2d'); let HPAT=null, SPAT=null, GPAT=null;

  /* ---- sketch 1: a murmuration. Thousands of agents moving as one calm cloud: no bird waits, none collides.
     Each speck has a fixed place in a thin, folded sheet; the sheet turns and twists slowly, so it thickens and thins like a real flock.
     Specks stream in from the right at the start and join without the cloud slowing. */
  const NF=4200;
  const FLOCK=Array.from({length:NF},(_,i)=>{ const a=hsh(i*1.3)*Math.PI*2, r=Math.pow(hsh(i*2.7),.8), c=hsh(i*9.1);
    return {u:Math.cos(a)*r, v:Math.sin(a)*r*.62, w:(hsh(i*3.9)-.5)*.1, s:.7+hsh(i*6.1)*.9, j:.3+hsh(i*4.4)*2.2+(i%3===0?hsh(i*7.3)*1.5:0),
      ey:hsh(i*5.5), col:c<.55?[160,51,255]:c<.85?[200,160,255]:[234,236,240]} });
  function flock(T,a){ const cx=W*.57, cy=H*.53, RX=Math.min(W*.3,H*.4), RY=RX*.7, step=still?0:Math.floor(T*14);
    const tw=still?.6:.4+T*.28, bend=1.4+Math.sin(T*.17)*1.2, dx=Math.sin(T*.21)*RX*.1, dy=Math.sin(T*.29+1)*RY*.08;
    for(let i=0;i<NF;i++){ const b=FLOCK[i];
      // fold the sheet: it turns about its long axis, more at one end than the other, and bows in the middle
      const ang=tw+b.u*bend, ca=Math.cos(ang), sa=Math.sin(ang);
      let x=b.u*(1+.18*Math.sin(T*.4+b.v*3)), y=b.v*ca-b.w*sa, z=b.v*sa+b.w*ca;
      y+=.22*Math.sin(b.u*2.3+T*.5); x+=.08*Math.sin(b.v*4+T*.6);
      let px=cx+dx+x*RX, py=cy+dy+y*RY;
      const jn=still?1:ease((T-b.j)/1.6); if(jn<=0) continue;   // joins: flies in from the right edge to its place
      if(jn<1){ const sx0=W+20, sy0=H*(.2+.6*b.ey); px=sx0+(px-sx0)*jn; py=sy0+(py-sy0)*jn }
      const f=hsh(i*1.37+step*.731); if(f<.07) continue;   // a few specks drop out each step, like the page's static
      ctx.globalAlpha=a*(.35+.65*(z+.5))*(.6+.4*f)*Math.min(1,jn*1.5); ctx.fillStyle='rgb('+b.col+')'; ctx.fillRect(px,py,b.s,b.s) }
    ctx.globalAlpha=1 }

  /* ---- sketch 2: a light-trail interchange, seen from above at night. Pushes are grainy streaks flowing left to right on separate lanes into a column of
     Git servers; as load rises, new lanes and servers fade in, so nothing ever queues; as it falls, they fade out again. */
  const SLOT=[0,1,-1,2,-2,3,-3,4], LCYC=26;
  function load(T){ if(still) return 5; const u=(T%LCYC)/LCYC, e=.5-.5*Math.cos(u*Math.PI*2); return 3+5*e }   // 3 lanes at rest, up to 8 at peak, and back
  function laneOn(k,T){ return Math.max(0,Math.min(1,load(T)-k)) }
  function lanePath(k){ const off=SLOT[k]-.5, x0=W*.08, x1=W-96, cy=H*.54, y0=cy+off*Math.min(54,H*.075), y1=cy+off*Math.min(36,H*.052);
    return u=>{ const m=1-u, X=[x0,x0+(x1-x0)*.45,x0+(x1-x0)*.55,x1], Y=[y0,y0,y1,y1];
      return [m*m*m*X[0]+3*m*m*u*X[1]+3*m*u*u*X[2]+u*u*u*X[3], m*m*m*Y[0]+3*m*m*u*Y[1]+3*m*u*u*Y[2]+u*u*u*Y[3]] } }
  const FLY=1.7;
  function trips(T){ const out=[]; for(let k=0;k<8;k++){ const P=.42+hsh(k*3.3)*.4, ph=hsh(k*7.1)*P; const j1=Math.floor((T-ph)/P);
      for(let j=j1-2;j<=j1;j++){ const s=ph+j*P; if(s<0||T<s||T>s+FLY+.3) continue; if(laneOn(k,s)<.5) continue; out.push([k,s]) } } return out }
  /* the lanes are thick tracks of the site's violet static, like the home hero's: a faint steady band with a soft glow, and pushes as brighter, thicker
     stretches sliding along it, bright at the head and fading behind */
  const LW=10;
  function lanes(T,a){ const L=[...Array(8)].map((_,k)=>lanePath(k)), x1=W-96, NP=90;
    const c=stx; c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,skc.width,skc.height); c.setTransform(D,0,0,D,0,0); c.lineCap='butt'; c.lineJoin='round';
    const seg=(k,u0,u1)=>{ c.beginPath(); for(let q=0;q<=24;q++){ const [x,y]=L[k](u0+(u1-u0)*q/24); q?c.lineTo(x,y):c.moveTo(x,y) } };
    for(let k=0;k<8;k++){ const on=laneOn(k,T); if(on<=0) continue;
      c.globalAlpha=a*on*.13; c.strokeStyle='rgb(160,51,255)'; c.lineWidth=LW; seg(k,0,1); c.stroke() }   // the track itself
    trips(T).forEach(([k,s0])=>{ const q=(T-s0)/FLY, p=Math.min(1,q), fade=q>1?Math.max(0,1-(q-1)/.3):Math.min(1,q/.1), TL=.3, N=20;
      for(let n=0;n<N;n++){ const ua=p-TL*(n+1)/N, ub=p-TL*n/N; if(ub<=0) break; const e=Math.pow(1-n/N,1.8);
        c.globalAlpha=a*fade*(.08+.92*e); c.strokeStyle=n===0?'rgb(238,228,255)':n<4?'rgb(205,170,255)':'rgb(160,51,255)'; c.lineWidth=LW; seg(k,Math.max(0,ua),ub); c.stroke() } });
    // the tracks fade in from nothing on the left, so they arrive rather than start at a hard edge
    { const x0=W*.08, gr=c.createLinearGradient(x0,0,x0+W*.2,0); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)');
      c.save(); c.globalAlpha=1; c.globalCompositeOperation='destination-out'; c.fillStyle=gr; c.fillRect(0,0,x0+W*.2,H); c.restore() }
    // break it all into the moving static, the same grain as the rest of the page
    c.save(); c.globalAlpha=1; c.setTransform(D,0,0,D,0,0); c.translate(-gOx,-gOy);
    c.globalCompositeOperation='destination-out'; c.fillStyle=HPAT||(HPAT=c.createPattern(holes,'repeat')); c.fillRect(0,0,W+128,H+128);
    c.globalCompositeOperation='source-atop'; c.fillStyle=SPAT||(SPAT=c.createPattern(grain,'repeat')); c.globalAlpha=.55; c.fillRect(0,0,W+128,H+128);
    c.restore();
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='lighter';
    ctx.filter='blur('+Math.round(9*D)+'px)'; ctx.globalAlpha=.55; ctx.drawImage(skc,0,0);   // the soft glow round each track
    ctx.filter='none'; ctx.globalAlpha=1; ctx.drawImage(skc,0,0); ctx.restore(); ctx.setTransform(D,0,0,D,0,0);
    // the Git servers: one blue static square per lane, lighting as a push lands on it
    const hit=k=>{ let p=0; trips(T).forEach(([kk,s])=>{ if(kk===k){ const u=(T-s-FLY*.92)/.5; if(u>0&&u<1) p=Math.max(p,Math.sin(u*Math.PI)) } }); return p };
    ctx.save(); ctx.font='500 10.5px '+MONO; ctx.letterSpacing='1.1px'; ctx.textBaseline='middle';
    for(let k=0;k<8;k++){ const on=laneOn(k,T); if(on<=0) continue; const [, y]=L[k](1), bx=x1+8, by=Math.round(y)-5, pu=hit(k);
      if(pu>0){ const gl=ctx.createRadialGradient(bx+5,by+5,0,bx+5,by+5,14); gl.addColorStop(0,'rgba(0,170,255,'+(.5*pu).toFixed(3)+')'); gl.addColorStop(1,'rgba(0,170,255,0)'); ctx.globalAlpha=a*on; ctx.fillStyle=gl; ctx.fillRect(bx-9,by-9,28,28) }
      ctx.globalAlpha=a*on; ctx.fillStyle='#00aaff'; ctx.fillRect(bx,by,10,10); ctx.save(); ctx.beginPath(); ctx.rect(bx,by,10,10); ctx.clip(); ctx.translate(-gOx,-gOy); ctx.fillStyle=GPAT||(GPAT=ctx.createPattern(grain,'repeat')); ctx.fillRect(bx+gOx,by+gOy,10,10); ctx.restore() }
    const n=Math.ceil(load(T)-.01);
    ctx.globalAlpha=a*.95; ctx.fillStyle='rgb(150,150,158)'; ctx.textAlign='right'; const top=Math.min(...[...Array(8)].map((_,k)=>laneOn(k,T)>0?L[k](1)[1]:1e9));
    ctx.fillText('GIT SERVERS · '+n,x1+14,top-34); ctx.restore() }


  /* where the bird is: a soft hover bob, and every few seconds a quick dart to the next spot, pitching forward as it goes, then settling */
  const SPOTS=[[0,0],[-.07,-.05],[.05,.03],[-.03,.05]], DART=.5, EVERY=5.2, FIRST=3;
  function pose(T){ if(still) return {x:CX,y:CY,r:0,lean:0};
    let k=-1, u=1; if(T>FIRST){ k=Math.floor((T-FIRST)/EVERY); u=Math.min(1,(T-FIRST-k*EVERY)/DART) }
    const a=SPOTS[((k)%SPOTS.length+SPOTS.length)%SPOTS.length], b=SPOTS[((k+1)%SPOTS.length+SPOTS.length)%SPOTS.length], e=inout(u);
    const from=k<0?SPOTS[0]:a, to=k<0?SPOTS[0]:b, lean=k<0?0:Math.sin(Math.min(1,u)*Math.PI)*.16;   // pitches forward mid-dart, then sits back up
    const enter=1-ease(T/1.6);   // glides in from the right as it fades in
    return {x:CX+(from[0]+(to[0]-from[0])*e)*S+enter*S*.12, y:CY+(from[1]+(to[1]-from[1])*e)*S+Math.sin(T*2.3)*S*.008, r:-lean+Math.sin(T*1.1)*.02, lean} }

  // the bird, facing left in a hover: body hanging tail-down, head up, beak level; drawn in local units of S
  const smooth=(x,pts)=>{ const n=pts.length, m=k=>[(pts[k%n][0]+pts[(k+1)%n][0])/2,(pts[k%n][1]+pts[(k+1)%n][1])/2]; let s0=m(n-1); x.beginPath(); x.moveTo(s0[0],s0[1]);
    for(let k=0;k<n;k++){ const e=m(k); x.quadraticCurveTo(pts[k][0],pts[k][1],e[0],e[1]) } x.closePath() };
  const BODY=[[-.205,-.165],[-.18,-.235],[-.115,-.25],[-.06,-.215],[.03,-.15],[.13,-.06],[.2,.06],[.16,.13],[.06,.11],[-.05,.03],[-.14,-.07],[-.2,-.115]];
  function bird(x,p,a,T){ x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.scale(S,S); x.globalAlpha=a;
    const v=n=>'rgb('+n+','+n+','+n+')', sh=still?0:Math.sin(T*17)*.04+(wph[0]-.5)*.05;
    // a wing: a long blade, curved along its leading edge, broad near the shoulder and narrowing to the tip
    const wing=(ox,oy,t,R,w,br)=>{ const c=Math.cos(t), s=Math.sin(t), nx=-s, ny=c;   // along the wing, and across it
      x.fillStyle=v(br); x.beginPath(); x.moveTo(ox,oy);
      x.bezierCurveTo(ox+c*R*.3-nx*w*.9,oy+s*R*.3-ny*w*.9, ox+c*R*.75-nx*w*.6,oy+s*R*.75-ny*w*.6, ox+c*R,oy+s*R);   // leading edge, bowed forward
      x.bezierCurveTo(ox+c*R*.8+nx*w*.5,oy+s*R*.8+ny*w*.5, ox+c*R*.35+nx*w*1.1,oy+s*R*.35+ny*w*1.1, ox+nx*w*.4,oy+ny*w*.4);   // trailing edge
      x.closePath(); x.fill() };
    // the beat: a soft fan of dim light where the wings sweep, so the letters there read as a blur, with the wings themselves clear on top
    const fan=(ox,oy,t,R,br)=>{ const gr=x.createRadialGradient(ox,oy,R*.15,ox,oy,R); gr.addColorStop(0,v(Math.round(br*.9))); gr.addColorStop(1,v(Math.round(br*.3)));
      x.fillStyle=gr; x.beginPath(); x.moveTo(ox,oy); x.arc(ox,oy,R,t-.5,t+.45); x.closePath(); x.fill() };
    const SX=-.03, SY=-.16;   // the shoulder
    fan(SX,SY,-1.6,.6,62);
    wing(SX+.03,SY+.01,-1.3+sh*.7,.5,.07,105);   // the far wing, dimmer, reaching forward
    // tail: a forked fan off the lower end of the body, pointing down and back
    x.fillStyle=v(140); x.beginPath(); x.moveTo(.14,.08); x.lineTo(.3,.33); x.lineTo(.245,.3); x.lineTo(.2,.38); x.lineTo(.08,.12); x.closePath(); x.fill();
    // body and head as one smooth form, lit from the top left
    const gr=x.createRadialGradient(-.14,-.2,.01,.05,.0,.32); gr.addColorStop(0,v(255)); gr.addColorStop(.5,v(195)); gr.addColorStop(1,v(95)); x.fillStyle=gr; smooth(x,BODY); x.fill();
    // the near wing, raised up and back, over the body
    wing(SX,SY,-1.9+sh,.64,.085,225);
    // the beak: long, thin and level, a touch down-curved at the tip
    x.fillStyle=v(215); x.beginPath(); x.moveTo(-.19,-.185); x.quadraticCurveTo(-.42,-.19,-.66,-.16); x.quadraticCurveTo(-.42,-.155,-.19,-.145); x.closePath(); x.fill();
    // the eye: a small dark spot
    x.fillStyle='#000'; x.beginPath(); x.arc(-.15,-.2,.015,0,Math.PI*2); x.fill();
    x.restore() }

  // greys -> rows of type: the brighter the form, the brighter the letter and the more the row lifts
  const SPEED=5;
  function script(G,T){ const B=Array.from({length:NB},()=>[]), ln=TXT.length, d=still?0:T*SPEED, sh=Math.floor(d/CW), off=d-sh*CW;
    for(let r=0;r*RS<H;r++){ const y0=r*RS+RS/2, py=Math.min(H-1,y0|0), sr=r*53;
      for(let c=-1;c*CW<W;c++){ const x=c*CW-off, px=Math.max(0,Math.min(W-1,(x+CW/2)|0)), v=G[(py*W+px)*4]; if(v<18) continue; const ch=TXT[((sr+c+sh)%ln+ln)%ln]; if(ch===' ') continue;
        const l=v/255; B[Math.min(NB-1,(l*(NB-1)+.5)|0)].push(ch,x,y0-l*RS*.45) } }
    lx.setTransform(D,0,0,D,0,0); lx.clearRect(0,0,W,H); lx.font=F+'px '+MONO; lx.textBaseline='middle';
    for(let i=0;i<NB;i++){ const q=B[i]; if(!q.length) continue; lx.fillStyle=COL[i]; for(let u=0;u<q.length;u+=3) lx.fillText(q[u],q[u+1],q[u+2]) } }

  /* ---- sketch 3: a waterfall. A broad rock ledge in Script; over its front edge pours one wide, calm sheet of water made of grainy streaks.
     Huge volume, steady flow, nothing ever backs up: throughput as flow. */
  let LIPY=null;   // the lip lines up with the top of the eyebrow (DEPOT CODE) at the left of the hero
  function lipY(){ const pn=document.querySelector('.cihero .pname'), cr=cv.getBoundingClientRect(); return pn&&cr.height?Math.round(pn.getBoundingClientRect().top-cr.top+6):H*.33 }
  function fgeo(){ if(LIPY===null||LIPY._w!==W){ LIPY=new Number(lipY()); LIPY._w=W } const xl=W*.1, xr=W-60, ye=H*.33-90,   /* 50 px higher than where Gary first liked it, a third of the way down (lining up with the eyebrow sat too high) */ dep=Math.min(46,H*.07), th=Math.min(34,H*.05), wl=W*.3, wr=W-150;   /* a little narrower */ return {xl,xr,ye,dep,th,wl,wr,yb:H*.98}   /* a longer drop before the mist */ }
  /* the rock: a shelf across the top, and a cliff wall either side of the falls dropping away into the dark, in layers like real strata.
     The water pours through the notch between the two walls. */
  function ledge(x,a){ const {xl,xr,ye,dep,th,wl,wr,yb}=fgeo(), sk=dep*.7; x.save(); x.globalAlpha=a;
    const top=x.createLinearGradient(0,ye-dep,0,ye); top.addColorStop(0,'rgb(110,110,110)'); top.addColorStop(1,'rgb(235,235,235)');   // the top of the shelf, brightest at the lip
    x.fillStyle=top; x.beginPath(); x.moveTo(xl,ye); x.lineTo(xl+sk,ye-dep); x.lineTo(xr+sk,ye-dep); x.lineTo(xr,ye); x.closePath(); x.fill();
    // the two cliff walls: lit faces that darken as they drop, with uneven inner edges where the water has cut the notch
    const wall=(x0,x1,inner,dir)=>{ const g=x.createLinearGradient(0,ye,0,yb); g.addColorStop(0,'rgb(175,175,175)'); g.addColorStop(.55,'rgb(95,95,95)'); g.addColorStop(1,'rgb(30,30,30)');
      x.fillStyle=g; x.beginPath(); x.moveTo(x0,ye); x.lineTo(inner,ye);
      for(let k=1;k<=8;k++){ const yy=ye+(yb-ye)*k/8; x.lineTo(inner+dir*(k*5+(hsh(k*3.1+dir)*18-9)),yy) }   // the notch widens a little as it drops, with a ragged edge
      x.lineTo(x0,yb); x.closePath(); x.fill() };
    wall(xl,xr,wr-4,1); wall(xr,xl,wl+4,-1);   // right wall drawn from the far side in, then the left
    // strata: darker bands across both walls, a little uneven, so they read as rock
    x.fillStyle='#000'; for(let k=0;k<7;k++){ const yy=ye+th+(yb-ye-th)*(k+.3+hsh(k*5.5)*.4)/7, hh=3+hsh(k*2.2)*5; x.globalAlpha=a*.5; x.fillRect(xl,yy,wl-xl+4,hh); x.fillRect(wr-4,yy+(hsh(k*7.7)-.5)*8,xr-wr+8,hh) }
    x.globalAlpha=a;
    const fr=x.createLinearGradient(0,ye,0,ye+th); fr.addColorStop(0,'rgb(150,150,150)'); fr.addColorStop(1,'rgb(80,80,80)'); x.fillStyle=fr; x.fillRect(wl,ye,wr-wl,th);   // the lip's face, behind the water
    x.globalCompositeOperation='destination-out'; for(const [x0,x1] of [[xl-2,xl+W*.12],[xr+sk+2,xr+sk-W*.06]]){ const g=x.createLinearGradient(x0,0,x1,0); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(Math.min(x0,x1),ye-dep-2,Math.abs(x1-x0),yb-ye+dep+4) }   // the rock fades away at both outer ends
    const gb=x.createLinearGradient(0,yb-(yb-ye)*.35,0,yb); gb.addColorStop(0,'rgba(0,0,0,0)'); gb.addColorStop(1,'rgba(0,0,0,1)'); x.fillStyle=gb; x.fillRect(0,yb-(yb-ye)*.35,W,H);   // and into the dark at the bottom
    x.restore() }
  const FALL=2.1, NCOL=145;
  function falls(T,a){ const {ye,th,wl,wr,yb,dep}=fgeo(), Hf=yb-ye, c=stx, sk=dep*.7;
    c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,skc.width,skc.height); c.setTransform(D,0,0,D,0,0); c.lineCap='round';
    const start=-99;   /* the water is already flowing when the page opens and simply fades up: switching it on drew ragged icicle fronts that didn't feel like water */
    // the sheet underneath: a faint, even veil, so the water reads as one unbroken sheet rather than separate drops
    const lead=1;
    /* no veil behind the water: a flat block behind the streaks read as a background, not water. The sheet is made only of the falling streaks themselves */
    // the brink: where the water bends over the lip it catches the light, a smooth bright band along the edge
    if(lead>0){ const g=c.createLinearGradient(0,ye-6,0,ye+64); g.addColorStop(0,'rgba(230,215,255,0)'); g.addColorStop(.12,'rgba(230,215,255,.6)'); g.addColorStop(.45,'rgba(190,150,255,.2)'); g.addColorStop(1,'rgba(160,51,255,0)'); c.globalAlpha=a*Math.min(1,lead*3); c.fillStyle=g; c.fillRect(wl,ye-6,wr-wl,70)   /* glassy water curling over the lip, before it breaks into streaks */ }
    // the lip: one thin, crisp line of light the water spills over, running a little past the sheet and fading out at both ends
    { const ext=36, g=c.createLinearGradient(wl-ext,0,wr+ext,0); g.addColorStop(0,'rgba(238,228,255,0)'); g.addColorStop(ext/(wr-wl+2*ext),'rgba(238,228,255,.95)'); g.addColorStop(1-ext/(wr-wl+2*ext),'rgba(238,228,255,.95)'); g.addColorStop(1,'rgba(238,228,255,0)');
      c.globalAlpha=a; c.fillStyle=g; c.fillRect(wl-ext,ye-1,wr-wl+2*ext,2) }
    // the falling streaks: each column carries a steady run of drops that leave the lip, curve out a little and fall faster and faster
    /* real falls are uneven: heavier and lighter patches that drift slowly across the sheet, and now and then a surge
       (a burst of pushes) that leaves the lip as one brighter band and rolls down the sheet, speeding up as it falls */
    const dens=(xn,t)=>.55+.45*(.5*Math.sin(xn*7.1+t*.23)+.3*Math.sin(xn*15.3-t*.37+1.7)+.2*Math.sin(xn*29.0+t*.61+4.1));
    const SURGE=7.5, surge=s0=>{ const d=((s0%SURGE)+SURGE)%SURGE; return Math.exp(-Math.pow((d-1)/.45,2)) };
    for(let i=0;i<NCOL;i++){ const xn=(i+hsh(i*3.7))/NCOL, x0=wl+(wr-wl)*xn, P=FALL/(2+hsh(i*1.9)*1.2), ph=hsh(i*6.6)*P, out=4+hsh(i*8.8)*10, w0=1+hsh(i*4.2)*1.3, sway=hsh(i*2.9)*6.28;
      const kk=Math.floor((T-ph)/P);
      for(let k=kk-Math.ceil(FALL/P)-1;k<=kk;k++){ const s0=ph+k*P; if(!still&&s0<start) continue; const q=(T-s0)/FALL; if(q<0||q>1.12) continue;
        const dn=Math.max(.15,dens(xn,s0)), sg=surge(s0), br=dn*(1+.9*sg);
        if(hsh(i*7.3+k*1.7)>dn+.35) continue;   // thin patches carry fewer drops
        const TL=.42+.18*hsh(i*9.9+k), N=12,
          pos=u=>{ const br2=u*u; return [x0+out*u+Math.sin(sway+k*1.3+u*5)*br2*7, ye+Hf*(.15*u+.85*u*u)] };   // straight off the lip, wandering as it breaks up lower down
        for(let n=0;n<N;n++){ const ub=q-TL*n/N, ua=q-TL*(n+1)/N; if(ub<=0) break; const e=Math.pow(1-n/N,1.6), [xa,ya]=pos(Math.max(0,ua)), [xb,yb2]=pos(Math.min(1.12,ub));
          c.globalAlpha=Math.min(1,a*(.08+.42*e)*br); c.strokeStyle=n<3||sg>.5?'rgb(215,192,255)':'rgb(160,51,255)'; c.lineWidth=w0*(1.25-.5*ub);   // thick and joined near the lip, thinner as it breaks up
          c.beginPath(); c.moveTo(xa,ya); c.lineTo(xb,yb2); c.stroke() } } }
    // it dissolves into mist at the bottom instead of hitting a floor
    { const g=c.createLinearGradient(0,ye+Hf*.6,0,yb+20); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,1)'); c.save(); c.globalAlpha=1; c.globalCompositeOperation='destination-out'; c.fillStyle=g; c.fillRect(0,ye+Hf*.6,W,H); c.restore() }
    // spray: fine specks thrown up where the water vanishes into the mist, drifting up and sideways and fading
    for(let i=0;i<150;i++){ const L=1.6+hsh(i*4.4)*1.8, ph=hsh(i*8.1)*L, u=(((T-ph)%L)+L)%L/L, x0=wl+(wr-wl)*hsh(i*2.3), dir=hsh(i*6.7)-.5;
      const x=Math.max(wl+8,Math.min(wr-8,x0+dir*60*u)), y=yb-Hf*.12-Hf*.16*Math.sin(u*Math.PI*.9)-hsh(i*9.1)*Hf*.06;
      c.globalAlpha=a*.42*Math.sin(u*Math.PI)*(.6+.4*dens((x0-wl)/(wr-wl),T)); c.fillStyle=hsh(i*3.3)<.3?'rgb(225,210,255)':'rgb(170,110,255)'; const r=.8+hsh(i*5.5)*1.4; c.fillRect(x,y,r,r) }
    /* no mist cloud: a soft fill read as a flat box behind the water, like the old veil; the spray specks carry the mist */
    // and fades in softly at its two sides
    for(const [x0,x1] of [[wl,wl+40],[wr,wr-40]]){ const g=c.createLinearGradient(x0,0,x1,0); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation='destination-out'; c.fillStyle=g; c.fillRect(Math.min(x0,x1)-1,0,41,H); c.restore() }
    c.save(); c.globalAlpha=1; c.setTransform(D,0,0,D,0,0); c.translate(-gOx,-gOy);
    c.globalCompositeOperation='destination-out'; c.fillStyle=HPAT||(HPAT=c.createPattern(holes,'repeat')); c.fillRect(0,0,W+128,H+128);
    c.globalCompositeOperation='source-atop'; c.fillStyle=SPAT||(SPAT=c.createPattern(grain,'repeat')); c.globalAlpha=.5; c.fillRect(0,0,W+128,H+128);
    c.restore();
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='lighter';
    ctx.filter='blur('+Math.round(8*D)+'px)'; ctx.globalAlpha=.45; ctx.drawImage(skc,0,0); ctx.filter='none'; ctx.globalAlpha=1; ctx.drawImage(skc,0,0); ctx.restore() }

  function frame(now){ if(!seen||document.hidden||!size()){ if(!still) requestAnimationFrame(frame); return }
    if(t0===null) t0=now; const T=still?99:(now-t0)/1000, a=still?1:ease(T/1.2);
    if(MODE==='falls'){ if(!still&&now-gT>70){ gT=now; gOx=Math.random()*128|0; gOy=Math.random()*128|0 }
      ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); ctx.setTransform(D,0,0,D,0,0); falls(T,a);   /* no rock: the water pours from a clean edge of light (the Script ledge read as a block of text) */
      if(!still) requestAnimationFrame(frame); return }
    if(MODE!=='bird'){ if(!still&&now-gT>70){ gT=now; gOx=Math.random()*128|0; gOy=Math.random()*128|0 }
      ctx.setTransform(D,0,0,D,0,0); ctx.clearRect(0,0,W,H); if(MODE==='lanes') lanes(T,a); else flock(T,a);
      if(!still) requestAnimationFrame(frame); return }
    if(!still&&now-wT>45){ wT=now; wph=[Math.random(),Math.random()] }   // the wing blades jump to a new place in the beat every few frames: too fast to follow, as it should be
    if(!still&&now-gT>70){ gT=now; gOx=Math.random()*128|0; gOy=Math.random()*128|0 }   // the static jumps in steps, like the page's vstatic
    gx.setTransform(1,0,0,1,0,0); gx.globalAlpha=1; gx.fillStyle='#000'; gx.fillRect(0,0,W,H); bird(gx,pose(T),a,T);
    script(gx.getImageData(0,0,W,H).data,T);
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height);
    sx.setTransform(1,0,0,1,0,0); sx.globalCompositeOperation='source-over'; sx.clearRect(0,0,sl.width,sl.height); sx.drawImage(layer,0,0);
    sx.globalCompositeOperation='source-atop'; sx.setTransform(D,0,0,D,0,0); sx.translate(-gOx,-gOy); sx.fillStyle=sx.createPattern(grain,'repeat'); sx.fillRect(0,0,W+128,H+128);
    ctx.drawImage(sl,0,0);
    if(!still) requestAnimationFrame(frame) }

  new IntersectionObserver(es=>{ const v=es[0].isIntersecting; if(v&&!seen){ seen=true; requestAnimationFrame(frame) } else seen=v||seen },{threshold:.15}).observe(sec);
  new ResizeObserver(()=>{ if(still&&seen) requestAnimationFrame(frame) }).observe(cv);
})();
