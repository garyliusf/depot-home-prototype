/* Container Builds hero: Depot's two lanes, violet for Intel and blue for Arm, carrying a whale. The lanes are the subject: they start as loose lines,
   open around the whale, close past its nose and run off the right edge of the screen, as on the home page. The whale is the Docker build they carry, so it stays
   smaller and quieter. Everything is fine, hand-drawn line with the site's grain and a soft glow. Kept in its own file; the page only holds #portal and the script tag. */
(function(){
  const box=document.getElementById('portal'); if(!box) return;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches, hold=new URLSearchParams(location.search).get('hold');   // ?hold=6 freezes the hero at that second, for checking
  const stage=document.createElement('div'); stage.style.cssText='position:absolute;inset:-130px -90px -130px -150px;pointer-events:none';
  const cv=document.createElement('canvas'); cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  box.replaceChildren(stage); stage.appendChild(cv);
  const ctx=cv.getContext('2d'), hd=document.createElement('canvas'), c=hd.getContext('2d'), gl=document.createElement('canvas'), gc=gl.getContext('2d'), md=document.createElement('canvas'), mc=md.getContext('2d');
  let W=0,H=0,D=1,R=100,cx=0,cy=0,vis=false,raf=0,T0=0,last=0,gT=-1e9,gx=0,gy=0,SP=null,HP=null;
  const cl=v=>Math.max(0,Math.min(1,v)), ease=v=>{ v=cl(v); return v*v*(3-2*v) }, mix=(a,b,t)=>a+(b-a)*t, hash=n=>{ const s=Math.sin(n*127.1+311.7)*43758.5453; return s-Math.floor(s) };
  const tile=f=>{ const t=document.createElement('canvas'); t.width=t.height=128; const g=t.getContext('2d'), im=g.createImageData(128,128); for(let k=0;k<16384;k++) im.data.set(f(k),k*4); g.putImageData(im,0,0); return t };
  const VIO=[[122,60,255],[160,51,255],[150,90,240]], grain=tile(()=>Math.random()<.24?[...VIO[Math.random()*3|0],150+Math.random()*105]:[0,0,0,Math.random()<.3?Math.random()*120:0]), holes=tile(()=>[0,0,0,Math.random()<.3?255:Math.random()<.2?120:0]);

  /* lines are collected by colour and strength, then stroked in one go */
  const COL=['120,72,236','168,122,255','236,226,255','60,176,255','160,51,255','0,166,248'], NA=10; let B=[], Q=1;
  const put=(p,q,a,k,w=0)=>{ a*=Q; if(a<.02) return; const key=w*100+k*NA+Math.min(NA-1,a*NA|0); (B[key]||(B[key]=[])).push(p[0],p[1],q[0],q[1]) };
  const flush=w=>{ B.forEach((q,k0)=>{ const key=k0%100; c.lineWidth=w*[1,.62,1.55][k0/100|0]; c.strokeStyle=`rgba(${COL[key/NA|0]},${(key%NA+.6)/NA})`; c.beginPath(); for(let j=0;j<q.length;j+=4){ c.moveTo(q[j],q[j+1]); c.lineTo(q[j+2],q[j+3]) } c.stroke() }); B=[] };
  /* a hand, not a plotter: each line wavers, presses harder and lighter, and lifts off the page now and then, more often in the shadow */
  const heft=n=>{ const h=hash(n*2.3+.7); return h<.45?1:h>.86?2:0 };
  const press=(n,s,off)=>{ const f=mix(7,19,hash(n*1.9)), v=.5+.32*Math.sin(s*f+n*1.7)+.18*Math.sin(s*f*2.3+n*4.1); return ease((v-off)/.22) };
  const tone=l=>l>.6?2:l>.27?1:0;

  /* the view: x runs forward to the nose, y up, z out of its near side. It is turned so the head comes towards us, seen from a little below, and climbing */
  const YAW=.64, TILT=.27, RISE=.27, cY=Math.cos(YAW), sY=Math.sin(YAW), cT=Math.cos(TILT), sT=Math.sin(TILT), cR=Math.cos(RISE), sR=Math.sin(RISE);
  let roll=0; const turn=(x,y,z)=>{ const y1=y*Math.cos(roll)-z*Math.sin(roll), z1=y*Math.sin(roll)+z*Math.cos(roll), X=x*cY-z1*sY, Z=x*sY+z1*cY, Y=y1*cT+Z*sT, Z2=Z*cT-y1*sT; return [X*cR-Y*sR,X*sR+Y*cR,Z2] };
  const prj=(x,y,z)=>{ const p=turn(x,y,z), k=8/(8-p[2]); return [cx+p[0]*k*R,cy-p[1]*k*R,p[2]] };
  const LT=(()=>{ const v=[-.22,.72,.66], l=Math.hypot(...v); return v.map(q=>q/l) })();   // light from the upper left, as on the other heroes

  /* the body, nose (0) to the root of the tail (1): how far it reaches up, down and out to each side */
  const LEN=3.5, UP=[[0,0],[.008,.045],[.04,.12],[.1,.2],[.2,.3],[.34,.4],[.48,.4],[.62,.32],[.78,.2],[.9,.115],[1,.045]], DN=[[0,0],[.008,.075],[.04,.19],[.1,.32],[.2,.46],[.34,.5],[.48,.43],[.62,.31],[.78,.18],[.9,.1],[1,.04]], WD=[[0,0],[.008,.08],[.04,.19],[.1,.29],[.2,.39],[.34,.45],[.48,.42],[.62,.31],[.78,.16],[.9,.085],[1,.055]];
  const at=(P,s)=>{ let k=0; while(k<P.length-2&&s>P[k+1][0]) k++; const u=(s-P[k][0])/(P[k+1][0]-P[k][0]), a=P[Math.max(0,k-1)][1], b=P[k][1], d=P[k+1][1], e=P[Math.min(P.length-1,k+2)][1]; return .5*(2*b+(d-a)*u+(2*a-5*b+4*d-e)*u*u+(3*b-a-3*d+e)*u*u*u) };
  const NS=68, SEC=Array.from({length:NS+1},(_,j)=>{ const s=Math.pow(j/NS,1.6); return [s,at(UP,s),at(DN,s),at(WD,s)] });
  const PER=5.2, w0=Math.PI*2/PER;   // one slow stroke of the tail
  const spine=(s,t)=>-.42*(s-.36)*(s-.36)+(.03+.3*Math.pow(Math.max(0,s),2.4))*Math.sin(w0*t-s*2.7);
  const dir=(s,t)=>Math.atan2(spine(s-.01,t)-spine(s+.01,t),.02*LEN);   // which way the body points here
  const skin=(q,a,t,o=0)=>{ const [s,u,d,w]=q, th=dir(s,t), sa=Math.sin(a), h=(sa>0?u:d)*sa*(1+o); return [LEN*(.44-s)-Math.sin(th)*h,spine(s,t)+Math.cos(th)*h,w*Math.cos(a)*(1+o)] };

  function body(t,on){
    // it is solid: wipe what lies behind it, then draw only the side that faces us
    c.globalCompositeOperation='destination-out'; c.fillStyle='#000'; const O=[];
    for(let j=0;j<=NS;j++){ c.beginPath(); for(let k=0;k<22;k++){ const p=prj(...skin(SEC[j],k/22*Math.PI*2,t)); k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]) } c.fill() } c.globalCompositeOperation='source-over';
    const NL=158; for(let i=0;i<NL;i++){ const a0=(i+(hash(i*4.9)-.5)*1.5)/NL*Math.PI*2, w1=hash(i*6.3)*6.28, from=.05*Math.pow(hash(i*8.3),2), loose=(hash(i*5.9)-.5)*.035, fray=hash(i*12.7)>.7?.15+.35*hash(i*3.3):0, hw=heft(i), blue=hash(i*3.7)>.95, wt=mix(.45,1.2,hash(i*9.1)); let p=null, P0=null;
      for(let j=0;j<=NS;j++){ const q=SEC[j], s=q[0], a=a0+(.03*Math.sin(s*8+w1)+.014*Math.sin(s*21+w1*3))*ease(s*7), sa=Math.sin(a), ca=Math.cos(a), pleat=sa<-.12, v=skin(q,a,t,loose+fray*Math.pow(cl((s-.68)/.32),2)), r=prj(...v);   // towards the tail some lines lift off the body and fray
        if(p){ const th=dir(s,t), h=sa>0?q[1]:q[2], g=SEC[j-1], sl=((sa>0?q[1]-g[1]:q[2]-g[2])*sa*sa+(q[3]-g[3])*ca*ca)/((s-g[0])*LEN); let nx=sl, ny=sa/h, nz=ca/q[3]; const m=Math.hypot(ny,nz); ny/=m; nz/=m; const n=turn(nx*Math.cos(th)-ny*Math.sin(th),nx*Math.sin(th)+ny*Math.cos(th),nz), l=Math.hypot(...n), f=n[2]/l;
          if(f>.015){ const lit=Math.max(0,(n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2])/l), rim=Math.pow(1-f,3), far=ease((s-.55)/.45), groove=pleat&&s<.5?(i%3?.5:1.75)*mix(1,.8,s):1;   // the throat is pleated: every third line stands out
            const L=(.17+.8*Math.pow(lit,1.35)+.3*rim+.12*Math.pow(1-cl(s/.09),2))*wt*groove*(1-.3*far)
            const A=L*ease((s-from)/.03)*press(i,s,mix(.08,.58,1-cl(lit*1.7+rim*.5))*ease((s-.03)/.25)+.12*far); put(p,r,A*on(s),blue&&A>.2?3:tone(A),hw) } }
        p=r } }
    flush(.8);
    // the mouth, and a small eye behind its corner
    let p=null; for(let j=0;j<=26;j++){ const u=j/26, s=.004+.2*u, a=mix(.12,-.2,ease(u))-.22*Math.pow(u,6), r=prj(...skin([s,at(UP,s),at(DN,s),at(WD,s)],a,t,.012)); if(p) put(p,r,.95*on(s)*(1-.35*u),2); p=r } flush(1.3);
    const eye=(ds,da)=>{ const s=.212+ds, q=[s,at(UP,s),at(DN,s),at(WD,s)]; return prj(...skin(q,-.06+da,t,.012)) };
    { let p=null; for(let k=0;k<=8;k++){ const u=k/8*2-1, r=eye(-u*.011,.05*(1-u*u)); if(p) put(p,r,.55*on(.21),1); p=r } p=null; for(let k=0;k<=6;k++){ const f=k/6*Math.PI*2, r=eye(.002*Math.cos(f),.009*Math.sin(f)); if(p) put(p,r,.98*on(.21),2); p=r } flush(1.1) } }

  /* a long humpback flipper: rooted low behind the head, swept back, rising and falling slowly */
  function fin(t,side,on){ const s=.285, q=[s,at(UP,s),at(DN,s),at(WD,s)], ro=skin(q,-.42,t), phi=.86+.2*Math.sin(w0*t*.5+.6+(side<0?.5:0)), F=1.42;
    const pos=(u,v)=>{ const bend=phi*(.75+.5*u), ch=.4*Math.pow(1-u,.55)*(.82+.5*u)+.012, out=F*u, lead=.018*Math.sin(u*31)*(1-v)*(1-u); return [ro[0]+.17-.62*Math.pow(u,1.5)*F*.72-ch*v+lead,ro[1]-Math.sin(bend)*out*.82-.05*Math.sin(Math.PI*v)*(1-u)*-1,side*(ro[2]*.86+Math.cos(bend)*out*.8)] };
    { c.globalCompositeOperation='destination-out'; c.beginPath(); for(let j=0;j<=24;j++){ const p=prj(...pos(j/24,0)); j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]) } for(let j=24;j>=0;j--){ const p=prj(...pos(j/24,1)); c.lineTo(p[0],p[1]) } c.closePath(); c.fill(); if(side<0){ c.lineWidth=R*.09; c.strokeStyle='#000'; c.lineJoin='round'; c.stroke() } c.globalCompositeOperation='source-over' }
    const N=26; for(let i=0;i<=N;i++){ const v0=cl((i+(hash(i*3.7+side)-.5)*1.3)/N), n=i+300+side*50, end=1-.22*Math.pow(hash(n*2.1),2); let p=null; for(let j=0;j<=26;j++){ const u=j/26*end, v=v0+.035*Math.sin(u*7+n), r=prj(...pos(u,v)); if(p){ const L=(side>0?1:.42)*(.16+.8*Math.pow(1-v,1.7)+(i===N?.25:0))*mix(.8,1.05,u)*mix(.7,1.15,hash(i*5.3))*ease(u*7+.35); const A=L*press(n,u*.8,.62*v)*ease((1.02-j/26)*6); put(p,r,A*on(.3+.25*u),tone(A),heft(n)) } p=r } } flush(.8) }

  /* the flukes, and the lines that stream off them: each point is where the tail was a moment ago, so every stroke runs back through the wake as a wave */
  const fluke=(u,v,side,t)=>{ const lx=.06-.64*Math.pow(u,1.45), tx=-.36-.22*u*u+.07*Math.sin(Math.PI*u), x=mix(lx,tx,v), e=ease(u*2.4+v*.6), th=dir(1,t)*mix(1,.3,e)+(.2*Math.cos(w0*t-3.1)+.72)*e   /* the flukes always hang down a little towards us, so both sides show through the whole beat and it never folds into a thin V */, z=side*1.01*u, y=.16*u*u; return [LEN*(.44-1)+x*Math.cos(th)-y*Math.sin(th),spine(1,t)+x*Math.sin(th)+y*Math.cos(th),z] };
  function tail(t,on){ const G=.42;
    for(const side of [-1,1]) for(let i=0;i<46;i++){ const u=(i+.7*hash(i*3.3+side))/46, L=mix(.3,1.25,Math.pow(hash(i*7.1+side*2),1.6)), w=hash(i*2.9+side)*6.28; let p=null;
      for(let j=0;j<=30;j++){ const v=j/30, d=v*L, q=fluke(u,1,side,t-d*G), r=prj(q[0]-d,q[1]+.06*d*Math.sin(t*.6-d*1.3+w)-.05*d*d*.3,q[2]*(1-.2*ease(v))+.07*d*Math.sin(t*.45-d+w)); if(p){ const a=mix(.3,.62,hash(i*1.7+side))*Math.pow(1-v,1.25); put(p,r,a*on(1+.4*v),hash(i*4.1+side)>.94?3:v<.22?2:v<.6?1:0) } p=r } }
    flush(.75);
    for(const side of [-1,1]){ const N=24; for(let i=0;i<=N;i++){ const v0=cl((i+(hash(i*2.7+side)-.5)*1.3)/N), n=i+500+side*50, end=1-.2*Math.pow(hash(n*2.1),2); let p=null; for(let j=0;j<=24;j++){ const u=j/24*end, v=v0+.04*Math.sin(u*6+n), r=prj(...fluke(u,v,side,t)); if(p){ const L=(.2+.62*Math.pow(1-v,1.5)+(i===N?.4:0))*mix(.7,1.1,hash(i*3.9+side)); const A=L*press(n,u*.8,.5*v); put(p,r,A*on(1+.12*u),tone(A),heft(n)) } p=r } } } flush(.8) }

  /* the current: two broad lanes, violet for Intel and blue for Arm, that run the whole width. They start as loose lines, open around the whale,
     close again past its nose and sweep up and away. The lanes are Depot; the whale is the build they carry. */
  let C0=0,GAP=8,LANE=30,LOOSE=90,XA=0,XB=0,XE=0,CLIMB=0,PC=0; const ST=4;
  const path=x=>C0-CLIMB*(ease((x-cx+R*4.6)/(XE-cx+R*4.6))-PC);   // one long climb, and the whale lies along it
  function outline(t){ const n=Math.ceil(W/ST)+1, up=new Array(n).fill(1e9), dn=new Array(n).fill(-1e9), mark=(x,y)=>{ const k=Math.round(x/ST); if(k<0||k>=n) return; if(y<up[k]) up[k]=y; if(y>dn[k]) dn[k]=y };
    for(let j=0;j<=NS;j+=2) for(let k=0;k<12;k++){ const p=prj(...skin(SEC[j],k/12*Math.PI*2,t)); mark(p[0],p[1]) }
    for(const side of [-1,1]) for(let j=0;j<=30;j++) for(const v of [0,.5,1]){ const p=prj(...fluke(j/30,v,side,t)); mark(p[0],p[1]) }
    let a=0,b=n-1; while(a<n&&up[a]>1e8) a++; while(b>0&&up[b]>1e8) b--; for(let k=a+1;k<b;k++) if(up[k]>1e8){ up[k]=up[k-1]; dn[k]=dn[k-1] }
    const clear=R*.13+5, U=[], L=[];
    for(let k=0;k<n;k++){ let u=1e9,d=-1e9; const q=Math.max(a,Math.min(b,k)), c1=path(q*ST); for(let m=-10;m<=10;m++){ const z=Math.max(a,Math.min(b,q+m)); u=Math.min(u,up[z]); d=Math.max(d,dn[z]) }
      const f=k<a?Math.exp(-Math.pow((a-k)*ST/(R*1.6),2)):k>b?Math.exp(-Math.pow((k-b)*ST/(R*1.9),2)):1; U[k]=(c1-(u-clear))*f; L[k]=((d+clear+R*.06)-c1)*f }
    const open=h=>{ const m=h-GAP, s=R*.12; return GAP+.5*(m+Math.hypot(m,s)) };
    const soft=A=>{ for(let p=0;p<3;p++){ const B2=A.slice(); for(let k=0;k<n;k++){ let s=0; for(let m=-9;m<=9;m++) s+=B2[Math.max(0,Math.min(n-1,k+m))]; A[k]=s/19 } } return A.map(open) }; return [soft(U),soft(L)] }
  let DASH=[];   // built once per size: about one thin row of dashes per pixel of lane, each drifting at its own slow speed
  function dashes(){ DASH=[]; const m=Math.round(LANE); for(const top of [true,false]) for(let i=0;i<m;i++){ const n=i*7.3+(top?0:900), d=[]; for(let j=0;j<46;j++) d.push(.8+11*Math.pow(hash(n+j*1.7),2.2),.8+7*hash(n+j*2.9)*hash(n+j*3.7)); DASH.push({top,fr:(i+.5+.4*(hash(n)-.5))/m,d,v:4+12*hash(n+.3),a:.3+.6*hash(n+.6),ph:hash(n+.9)*900}) } }
  function water(t,al){ const [U,L]=outline(t), N=44;
    const at=(fr,top,x,n)=>{ const k=Math.max(0,Math.min(U.length-1.001,x/ST)), i=k|0, A=top?U:L, h=A[i]+(A[i+1]-A[i])*(k-i), g=ease((x-XA*.2)/(XB-XA*.2)), wd=mix(LOOSE,LANE,Math.pow(g,.75)), wave=R*.05*Math.sin(t*.8+x*.011+n)*(1-g); return path(x)+(top?-1:1)*(h+fr*wd+wave*fr) };
    for(const top of [true,false]) for(let i=0;i<N;i++){ const n=i+700+(top?0:60), fr=Math.pow((i+.5+(hash(n)-.5)*.6)/N,1.12), w=hash(n*3.1)>.75?0:hash(n*3.1)<.08?2:1, crease=top?(i===7||i===22||i===37):(i===12||i===31), str=mix(.55,1,hash(n*6.1)); let p=null;
      for(let x=0;x<XE+10;x+=10){ const q=[x,at(fr,top,x,n)], g=ease((x-XA*.1)/(XB-XA*.1)); if(p){
        lift=press(n,x/W*2.4-t*.12,.42*(1-g));
        put(p,q,al*lift*cl(mix(.2*str,(crease?.95:.72+.28*str)*(.9+.1*Math.sin(n*.9-t*.3)),g)),crease&&g>.45?2:top?4:5,w) } p=q } }
    flush(1);
    /* the inside of the lanes moves as on the home page: the colour holds steady, a soft light runs along each lane every few seconds, and fine dark dashes drift slowly along it */
    c.save(); c.globalAlpha=1;
    for(const top of [true,false]){ const u=((t+(top?0:2.3))%7.5)/4.2, v=Math.sin(Math.PI*Math.min(1,u)), sx=-160+(XE+320)*u; if(u<1&&!still){
        const g=c.createLinearGradient(sx-150,0,sx+150,0), k=ease((sx-XA*.1)/(XB-XA*.1)), col=top?'244,205,255':'150,215,255'; g.addColorStop(0,`rgba(${col},0)`); g.addColorStop(.5,`rgba(${col},${(.75*v*mix(.35,1,k)*al).toFixed(3)})`); g.addColorStop(1,`rgba(${col},0)`);
        const b=new Path2D(), x0=Math.max(0,sx-160), x1=Math.min(XE+10,sx+160); if(x1>x0){ for(let x=x0;x<=x1;x+=10) b.lineTo(x,at(-.06,top,x,0)); for(let x=x1;x>=x0;x-=10) b.lineTo(x,at(1.06,top,x,0)); b.closePath(); c.globalCompositeOperation='source-atop'; c.fillStyle=g; c.fill(b) } } }
    const fd=c.createLinearGradient(XA*.1,0,XB,0); fd.addColorStop(0,'rgba(0,0,0,0)'); fd.addColorStop(1,'#000'); c.globalCompositeOperation='destination-out'; c.strokeStyle=fd; c.lineWidth=.85;
    for(const G of DASH){ c.setLineDash(G.d); c.lineDashOffset=G.ph-(still?0:t*G.v); c.globalAlpha=G.a*.62; c.beginPath(); for(let x=Math.max(0,XA*.1);x<XE+10;x+=12) c.lineTo(x,at(G.fr,G.top,x,0)); c.stroke() }
    c.restore() }

  /* it draws itself in once, from the nose back, then simply swims */
  function whale(T){ const t=T+1.2, d=T/2.6*1.75, on=still||T>4?()=>1:s=>ease((d-s)/.35); roll=.05*Math.sin(t*.37); const sway=cy; cy+=R*.05*Math.sin(w0*t-1.2);
    water(t,still?1:ease(T/1.6)); Q=.8; fin(t,-1,on); tail(t,on); body(t,on); fin(t,1,on); Q=1; cy=sway }

  function size(){ const b=box.getBoundingClientRect(), sm=b.left<innerWidth*.25, edge=Math.round(b.right-document.documentElement.clientWidth), ins=sm?`-60px ${edge}px -60px -16px`:`-150px ${edge}px -150px -170px`; if(stage.dataset.i!==ins){ stage.dataset.i=ins; stage.style.inset=ins } const r=stage.getBoundingClientRect(); W=r.width; H=r.height; if(!W||!H) return;   // the lanes run off the right edge of the screen, as on the home page
    R=Math.min(b.width/(sm?7:6.6),b.height/3.2); cx=b.left-r.left+b.width*(sm?.4:.36); cy=b.top-r.top+b.height*(sm?.45:.52); C0=cy+R*.05; GAP=Math.max(5,b.width*.012); LANE=b.width*(sm?.062:.068); LOOSE=LANE*3.4; XA=cx+R*1.1; XB=XA+R*2.6; XE=W; CLIMB=b.height*(sm?.56:.72); PC=ease(R*4.6/(XE-cx+R*4.6));
    D=Math.min(2,devicePixelRatio||1); cv.width=hd.width=Math.round(W*D); cv.height=hd.height=Math.round(H*D); dashes(); md.width=Math.ceil(W/1.6); md.height=Math.ceil(H/1.6); gl.width=Math.ceil(W/5); gl.height=Math.ceil(H/5); SP=HP=null }

  function draw(T,now){ if(!W) return; if(now-gT>70){ gT=now; gx=Math.random()*128; gy=Math.random()*128 }
    c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.clearRect(0,0,hd.width,hd.height); c.setTransform(D,0,0,D,0,0); c.lineCap='butt'; whale(T);
    c.save(); c.translate(-gx,-gy); c.globalCompositeOperation='destination-out'; c.globalAlpha=.4; c.fillStyle=HP||(HP=c.createPattern(holes,'repeat')); c.fillRect(0,0,W+128,H+128); c.globalCompositeOperation='source-atop'; c.globalAlpha=.4; c.fillStyle=SP||(SP=c.createPattern(grain,'repeat')); c.fillRect(0,0,W+128,H+128); c.restore();
    c.globalCompositeOperation='destination-in'; { const m=c.createLinearGradient(0,0,W*.2,0); m.addColorStop(0,'rgba(0,0,0,0)'); m.addColorStop(.35,'rgba(0,0,0,.05)'); m.addColorStop(1,'#000'); c.fillStyle=m; c.fillRect(0,0,W,H); const m3=c.createLinearGradient(0,H*.84,0,H); m3.addColorStop(0,'#000'); m3.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=m3; c.fillRect(0,0,W,H); } c.globalCompositeOperation='source-over';   // the wake is gone before it reaches the headline
    mc.clearRect(0,0,md.width,md.height); mc.imageSmoothingQuality='high'; mc.drawImage(hd,0,0,md.width,md.height); gc.clearRect(0,0,gl.width,gl.height); gc.imageSmoothingQuality='high'; gc.drawImage(md,0,0,gl.width,gl.height);
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=.55; ctx.imageSmoothingQuality='high'; ctx.drawImage(gl,0,0,cv.width,cv.height); ctx.globalAlpha=1; ctx.drawImage(hd,0,0); ctx.globalCompositeOperation='source-over' }

  new ResizeObserver(()=>{ size(); if(still) draw(6,0) }).observe(stage); size();
  function frame(now){ raf=0; if(!vis) return; raf=requestAnimationFrame(frame); if(now-last<15) return; last=now; draw(hold?+hold:Math.max(0,now-T0)/1000,now) }
  if(still){ draw(6,0); return }
  new IntersectionObserver(es=>{ vis=es[0].isIntersecting; if(vis&&!raf){ if(!T0) T0=performance.now(); raf=requestAnimationFrame(frame) } }).observe(box);
})();
