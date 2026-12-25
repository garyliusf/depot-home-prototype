/* Actions page hero: a jet engine, seen three-quarter on, drawn in Script. The small type lies on the engine's real surfaces:
   it runs front to back along the body, round the rim of the intake, and out along every fan blade, so the letters turn with the blades.
   It idles, then spools up as a job starts and coasts down when the job is done.
   Kept in its own file; actions.html only holds <div id="octo" class="cicube portal"> and the <script src> that loads this. */
(function(){
  const st=document.createElement('style'); st.textContent=`.portal .pstage{position:absolute;inset:-90px -70px -90px -120px;pointer-events:none}
.portal canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
@media(max-width:980px){.portal .pstage{inset:-40px -16px -40px -16px}}`; document.head.appendChild(st);
  const box=document.querySelector('#octo'); if(!box) return;
  const cv=box.querySelector('canvas'), ctx=cv.getContext('2d'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOLD=+(location.search.match(/hold=([\d.]+)/)||[])[1]||0;   // ?hold=6 freezes the hero for checking
  const TXT='switch one line in your workflow and the same jobs finish sooner. linux windows and macos on intel and arm. every job gets its own fresh runner on a single tenant machine with fast disks and a warm cache. ', LN=TXT.length;
  const MONO='ui-monospace,SFMono-Regular,Menlo,monospace', CW=3.5, F=5.6, NB=16;
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{ const t=cl((v-a)/(b-a)); return t*t*(3-2*t) }, ease=t=>1-Math.pow(1-cl(t),3), hash=n=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v) };
  const ramp=t=>{ const s=[[0,[124,66,226]],[.45,[168,96,255]],[.75,[210,176,250]],[1,[234,236,240]]]; let k=0; while(k<s.length-2&&t>s[k+1][0]) k++; const [t0,c0]=s[k],[t1,c1]=s[k+1], u=cl((t-t0)/(t1-t0)); return c0.map((v,j)=>Math.round(v+(c1[j]-v)*u)) };
  const COL=Array.from({length:NB},(_,i)=>'rgba('+ramp(i/(NB-1)).join(',')+','+(.14+.86*Math.pow(i/(NB-1),1.2)).toFixed(3)+')');
  // vectors: x right, y down, z towards the viewer
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], nrm=a=>{ const l=Math.hypot(...a)||1; return [a[0]/l,a[1]/l,a[2]/l] }, crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const YAW=.64, A=nrm([Math.sin(YAW),-.13,-Math.cos(YAW)]), E1=nrm(crs(A,[0,1,0])), E2=crs(A,E1), LT=nrm([-.5,-.62,.6]);   // A runs from the intake back to the tail; the light comes from the upper left
  const rad=f=>[E1[0]*Math.cos(f)+E2[0]*Math.sin(f),E1[1]*Math.cos(f)+E2[1]*Math.sin(f),E1[2]*Math.cos(f)+E2[2]*Math.sin(f)], tan=f=>rad(f+Math.PI/2);
  /* the engine's outline, in radii: [distance back from the intake, radius]. One clean tube that swells a little and narrows to a plain open end: no panels, no separate core or tail */
  const END=1.75, NAC=[[.02,1.03],[.2,1.085],[.55,1.1],[.95,1.05],[1.28,.97],[END,.84]];
  const at=(P,s)=>{ let k=0; while(k<P.length-2&&s>P[k+1][0]) k++; const u=cl((s-P[k][0])/(P[k+1][0]-P[k][0])), p0=P[Math.max(0,k-1)][1], p1=P[k][1], p2=P[k+1][1], p3=k+2<P.length?P[k+2][1]:2*p2-p1; return .5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u) };
  let W=0,H=0,D=1,R=1,CX=0,CY=0,body=null,B=[],seen=false,t0=null,GP=null,gx=0,gy=0,gT=0;
  const prj=p=>{ const k=11/(11-p[2]); return [CX+p[0]*k*R,CY+p[1]*k*R] };
  // one letter lying on a surface at p, reading along u, its feet towards v; l is its light
  const put=(ch,p,u,v,l)=>{ if(ch===' ') return; const [x,y]=prj(p), e=.02, [ux,uy]=prj(add(p,u,e)), [vx,vy]=prj(add(p,v,e)), m=1/(e*R); let a=(ux-x)*m,b=(uy-y)*m,c=(vx-x)*m,d=(vy-y)*m; if(a*d-b*c<0){ c=-c; d=-d } B[Math.min(NB-1,(cl(l)*(NB-1)+.5)|0)].push(ch,a,b,c,d,x,y) };
  const flush=(g,a=1)=>{ g.font=F+'px '+MONO; g.textBaseline='middle'; g.textAlign='center'; g.globalAlpha=a;
    for(let i=0;i<NB;i++){ const q=B[i]; for(let k=0;k<q.length;k+=7){ g.fillStyle=i>4&&hash(k*.37+i)<.05?'rgba(0,170,255,'+(.3+.65*i/NB)+')':COL[i]; g.setTransform(q[k+1]*D,q[k+2]*D,q[k+3]*D,q[k+4]*D,q[k+5]*D,q[k+6]*D); g.fillText(q[k],0,0) } B[i]=[] } g.setTransform(D,0,0,D,0,0); g.globalAlpha=1 };
  const WD=TXT.trim().split(' ');
  const round=(n,i)=>{ const w=[]; let len=0; for(;;i++){ const q=WD[i%WD.length]; if(len+q.length+1>n) break; w.push(q); len+=q.length+1 } let o='', sp=n-len; w.forEach((q,k)=>{ const x=Math.round(sp*(k+1)/w.length)-Math.round(sp*k/w.length); o+=q+' '.repeat(1+x) }); return o.padEnd(n) };   // whole words that close up exactly round a hoop of n letters, so none is cut where the hoop meets itself
  const hoop=(s,r,g)=>{ g.beginPath(); for(let k=0;k<=72;k++){ const [x,y]=prj(add([A[0]*s,A[1]*s,A[2]*s],rad(k/72*Math.PI*2),r)); k?g.lineTo(x,y):g.moveTo(x,y) } g.closePath() };
  const clear=(g,f)=>{ g.globalCompositeOperation='destination-out'; g.fillStyle='#000'; f(); g.globalCompositeOperation='source-over' };   // a solid shape hides what is behind it by wiping it, so the static only ever sits on the letters
  // the type on one part of the body, in rows running front to back
  const part=(g,P,s0,s1,dim)=>{ clear(g,()=>{ for(let s=s0;s<=s1+1e-6;s+=.04){ hoop(Math.min(s,s1),at(P,Math.min(s,s1)),g); g.fill() } });
    const rm=Math.max(...P.map(p=>p[1])), n=Math.round(Math.PI*2*rm*R/10.5);
    // drawn, not modelled: the lines lean round the body like wind, waver a little, and lose more and more words towards the tail and the shadow, so it has no hard end
    const TW=.42; for(let r=0;r<n;r++){ const ph=hash(r*7.3)*6.28, f0=(r+(hash(r*3.1)-.5)*.55)/n*Math.PI*2; let c=r*53, wi=0, keep=true, nw=true, s=s0+.02+hash(r*5.7)*.05;
      while(s<s1){ const f=f0+TW*s+.022*Math.sin(s*4.2+ph), tf=TW+.0924*Math.cos(s*4.2+ph), q=rad(f), w=tan(f), rr=at(P,s), dr=(at(P,s+.02)-at(P,s-.02))/.04, u=nrm(add(add(A,q,dr),w,rr*tf)), nn=nrm(add(q,A,-dr)), fc=nn[2], ch=TXT[c%LN]; c++;
        const lit=Math.max(0,dot(nn,LT)), far=ss(s0+(s1-s0)*.2,s1,s);
        if(ch===' '){ nw=true } else if(nw){ nw=false; wi++; keep=hash(r*31.7+wi*17.3)>.72*far+.55*(1-Math.min(1,lit*1.9)) }
        s+=CW/R/Math.hypot(1,dr,rr*tf); if(!keep||fc<.05) continue;
        put(ch,add([A[0]*s,A[1]*s,A[2]*s],q,rr),u,w,(.16+.84*Math.pow(lit,1.05)+Math.pow(lit,7)*.35)*(1-.4*far)*dim) } }
    flush(g) };
  const FD=.42, HUB=.07, TIP=.87, NBL=11;   // how deep the fan sits inside the intake, and its hub, tip and number of blades
  function build(){ body=document.createElement('canvas'); body.width=W*D; body.height=H*D; const g=body.getContext('2d'); g.setTransform(D,0,0,D,0,0); B=Array.from({length:NB},()=>[]);
    part(g,NAC,.02,END,1);
    // the intake: a dark mouth with its inner wall in hoops of type, falling away into shadow
    g.save(); hoop(0,.93,g); clear(g,()=>g.fill()); g.clip();
    for(let s=.05;s<=FD;s+=12/R){ const r=.9, n=Math.floor(Math.PI*2*r*R/CW), tx=round(n,(s*R)|0); let kw=false; for(let k=0;k<n;k++){ const f=k/n*Math.PI*2, q=rad(f), nz=-q[2]; if(nz<.03) continue; const lit=Math.max(0,-dot(q,LT)); if(tx[k]===' ') kw=hash(s*91+k)<.34+1.1*lit; if(!kw) continue; put(tx[k],add([A[0]*s,A[1]*s,A[2]*s],q,r),tan(f),A,(.1+.5*lit)*(1-.55*s/FD)) } }
    flush(g); g.restore() }
  // the rim: a thick rounded lip, the brightest part of the engine, drawn over the fan
  function lip(g){ const T0=.955, TR=.08, n0=Math.max(4,Math.round(2.75*TR*R/5.6));
    for(let j=0;j<=n0;j++){ const w=.15+2.75*j/n0, cw=Math.cos(w), sw=Math.sin(w), r0=T0+TR*cw, s=-TR*sw, n=Math.floor(Math.PI*2*r0*R/CW), tx=round(n,j*11), mid=1-Math.abs(j/n0-.5)*2; let wi=0, keep=true;   // w runs over the lip from its outer edge, round the front, to its inner edge
      for(let k=0;k<n;k++){ const f=k/n*Math.PI*2, r=r0+.007*Math.sin(f*3+j*1.9)+.004*Math.sin(f*7+j), q=rad(f), nn=add([q[0]*cw,q[1]*cw,q[2]*cw],A,-sw), lit=Math.max(0,dot(nn,LT)); if(tx[k]===' '){ wi++; keep=hash(j*41.3+wi*13.7)>(1-mid)*.4+1.05*(1-Math.min(1,lit*1.5+.18)) } if(nn[2]<.06||!keep) continue;   // the outer and inner strokes break up, the middle one holds the circle
        put(tx[k],add([A[0]*s,A[1]*s,A[2]*s],q,r),tan(f),add([-q[0]*sw,-q[1]*sw,-q[2]*sw],A,-cw),.18+.9*Math.pow(lit,1.3)) } } flush(g) }
  /* The turning parts are drawn once, flat, with their letters already on them, and then turned and tipped into place each frame:
     thousands of slanted letters are far too slow to set one by one sixty times a second. */
  let FANI=null, front=null, fl=null, fx=null; const SG=Math.sign(E1[0]*E2[1]-E1[1]*E2[0])||1, SS=1.3;
  const flat=(rad0,fn)=>{ const c=document.createElement('canvas'), hw=Math.ceil(rad0*R+6), k=D*SS; c.width=c.height=2*hw*k; const g=c.getContext('2d');
    // a letter at radius r and angle f, reading along direction t, in the disc's own plane
    const L=(ch,r,f,t,l)=>{ if(ch===' ') return; const a=Math.cos(t), b=Math.sin(t); B[Math.min(NB-1,(cl(l)*(NB-1)+.5)|0)].push(ch,a*SS,b*SS,-b*SG*SS,a*SG*SS,(hw+Math.cos(f)*r*R)*SS,(hw+Math.sin(f)*r*R)*SS) };
    fn(L); flush(g); return {c,hw} };
  const place=(g,o,depth,ang,al)=>{ const p=[A[0]*depth,A[1]*depth,A[2]*depth], [X,Y]=prj(p), k=11/(11-p[2]); g.setTransform(E1[0]*k*D,E1[1]*k*D,E2[0]*k*D,E2[1]*k*D,X*D,Y*D); g.rotate(ang); g.globalAlpha=al; g.drawImage(o.c,-o.hw,-o.hw,2*o.hw,2*o.hw); g.globalAlpha=1; g.setTransform(D,0,0,D,0,0) };
  function buildFan(){ const PIT=Math.PI*2/NBL, lead=r=>-.95*Math.pow(r,1.25), dlead=r=>-1.19*Math.pow(r,.25), wide=r=>r*PIT*.9*ss(0,.45,r+.14);   // blades that meet at an open centre, sweep back and widen outwards
    FANI=flat(TIP,L=>{ for(let b=0;b<NBL;b++) for(let j=0;j<40;j++){ const o=j*8.6/R; let n=b*43+j*67, w=[], whole=false;   // each line keeps an even distance from the leading edge; only whole words are set
      for(let r=HUB;r<TIP;){ const f=b*PIT+lead(r)-o/r, sl=r*dlead(r)+o/r, u=o/(wide(r)*r+1e-6), ch=TXT[++n%LN];
        if(ch===' '){ if(whole) for(const q of w) L(...q); w=[]; whole=true } else if(u<=1) w.push([ch,r,f,f+Math.atan(sl),.24+.95*Math.pow(1-u,1.2)*(.55+.45*ss(HUB,.5,r))]); else whole=false;
        r+=CW/R/Math.hypot(1,sl) } } });
    front=document.createElement('canvas'); front.width=W*D; front.height=H*D; const g=front.getContext('2d'); g.setTransform(D,0,0,D,0,0); lip(g);
    fl=document.createElement('canvas'); fl.width=W*D; fl.height=H*D; fx=fl.getContext('2d') }
  function fan(g,ang,S){ const [X,Y]=prj([A[0]*FD,A[1]*FD,A[2]*FD]); fx.setTransform(D,0,0,D,0,0); fx.clearRect(0,0,W,H);
    const gh=S>.15?3:0; for(let k=gh;k>0;k--) place(fx,FANI,FD,ang-k*.045*S,.3*S*(1-k/5)); place(fx,FANI,FD,ang,1-.08*S);   // at speed each blade trails a soft blur of itself
    fx.globalCompositeOperation='source-atop'; let q=fx.createLinearGradient(X-R*.42,Y-R*.7,X+R*.3,Y+R*.5); q.addColorStop(0,'rgba(0,0,0,.3)'); q.addColorStop(.5,'rgba(0,0,0,.12)'); q.addColorStop(1,'rgba(0,0,0,0)'); fx.fillStyle=q; fx.fillRect(0,0,W,H); fx.globalCompositeOperation='source-over';   // the rim throws a soft shadow on the side nearest the light
    g.save(); hoop(0,.9,g); g.clip(); g.drawImage(fl,0,0,W,H); g.restore() }
  function size(){ const r=cv.getBoundingClientRect(), w=Math.round(r.width), h=Math.round(r.height); if(!w||!h) return false; if(w===W&&h===H&&body) return true; W=w; H=h; D=Math.min(2,devicePixelRatio||1); cv.width=W*D; cv.height=H*D; GP=null;
    /* fit the whole engine: measure its outline at size 1, then scale and place it, its tail reaching the page's right edge */
    const sm=innerWidth<=980, L=sm?14:128, RT=sm?W-14:W-66, TP=H*.13, BT=H*.95; R=1; CX=CY=0; let x0=9,x1=-9,y0=9,y1=-9;
    for(const [P,a,b] of [[NAC,.02,END]]) for(let s=a;s<=b;s+=.1) for(let k=0;k<40;k++){ const [x,y]=prj(add([A[0]*s,A[1]*s,A[2]*s],rad(k/40*Math.PI*2),at(P,s))); x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y) }
    const z=Math.min((RT-L)/(x1-x0),(BT-TP)/(y1-y0),sm?1e9:H*.68/(y1-y0)); R=z; CX=(sm?(L+RT)/2+(x1-x0)*z/2:RT)-x1*z; CY=(sm?H*.5:H*.555)-(y0+y1)/2*z; build(); buildFan(); return true }
  const grain=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);   // the page's moving static
    for(let y=0;y<128;y++){ let run=0; for(let x=0;x<128;x++){ const o=(y*128+x)*4; if(!run&&Math.random()<.014) run=3+(Math.random()*6|0); if(run||Math.random()<.05){ if(run) run--; im.data[o]=160; im.data[o+1]=51; im.data[o+2]=255; im.data[o+3]=(Math.random()*.4+.5)*255; continue } im.data[o+3]=(Math.random()<.24?Math.random()*.5+.15:0)*255 } } g.putImageData(im,0,0); return c })();
  // momentum: speed eases in from rest, builds and settles, both spooling up and coasting down
  let ang=0,spd=0,vel=0,last=0; const jobOn=T=>{ const u=T%15; return u>1.6&&u<9 };
  const step=(T,dt)=>{ const tg=jobOn(T)?1:0, w=tg>spd||vel>0?1/.95:1/1.5, n=Math.max(1,Math.ceil(dt*120)), h=dt/n; for(let i=0;i<n;i++){ vel+=(w*w*(tg-spd)-2*w*vel)*h; spd+=vel*h } spd=cl(spd); ang+=dt*(.05+.42*spd)*Math.PI*2 };
  function frame(now){ if(!seen||document.hidden||!size()){ last=0; if(!still) requestAnimationFrame(frame); return }
    if(t0===null){ t0=now; if(HOLD) for(let T=0;T<HOLD;T+=1/60) step(T,1/60) } const T=still?99:HOLD||(now-t0)/1000; if(!still&&!HOLD) step(T,last?Math.min(.05,(now-last)/1000):0); last=now;
    const a=still?1:ease(T/1.2); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); ctx.drawImage(body,0,0); ctx.setTransform(D,0,0,D,0,0); fan(ctx,ang,spd); ctx.drawImage(front,0,0,W,H);
    if(!still&&now-gT>70){ gT=now; gx=Math.random()*128|0; gy=Math.random()*128|0 } ctx.globalCompositeOperation='source-atop'; ctx.save(); ctx.translate(-gx,-gy); ctx.fillStyle=GP||(GP=ctx.createPattern(grain,'repeat')); ctx.fillRect(0,0,W+128,H+128); ctx.restore(); ctx.globalCompositeOperation='source-over';
    cv.style.opacity=a; if(!still) requestAnimationFrame(frame) }
  new IntersectionObserver(es=>{ const v=es[0].isIntersecting; if(v&&!seen){ seen=true; requestAnimationFrame(frame) } else seen=v||seen },{threshold:.15}).observe(box);
  new ResizeObserver(()=>{ if(still&&seen) requestAnimationFrame(frame) }).observe(cv);
})();
