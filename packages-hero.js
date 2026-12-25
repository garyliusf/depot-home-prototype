/* Packages page hero: a ringed planet. The planet and its ring are drawn in Script (rows of small type that lift over the form);
   the thirteen package formats orbit it as small labels, passing behind the planet and in front of it.
   Kept in its own file so the hero can be worked on apart from packages.html (which Home 1's build generates).
   packages.html only holds <div id="pkghero" class="cicube portal"> and the <script src> that loads this. */
(function(){
  const st=document.createElement('style'); st.textContent=`#pkghero .pstage{position:absolute;inset:-140px -70px -110px -120px;pointer-events:none}
#pkghero canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
@media(max-width:980px){#pkghero .pstage{inset:-60px -16px -60px -16px}}`; document.head.appendChild(st);
  const sec=document.querySelector('#pkghero'); if(!sec) return;
  const cv=sec.querySelector('canvas'), ctx=cv.getContext('2d'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FORMATS=['npm','PyPI','Cargo','Maven','NuGet','RubyGems','Composer','Conda','Debian','Alpine','RPM','Helm','Terraform'];
  const TXT='all your packages in one registry. private and public behind one endpoint. npm pypi cargo maven nuget rubygems composer conda debian alpine rpm helm terraform. ';
  const BLUE=getComputedStyle(document.documentElement).getPropertyValue('--blue').trim()||'#00aaff';   // each format's dot is the site's blue
  const INK=[234,236,240], MONO=getComputedStyle(document.documentElement).getPropertyValue('--mono').trim()||'ui-monospace,SFMono-Regular,Menlo,monospace';
  const CW=3.5, RS=9, F=5.6, NB=16, TILT=-.26, ORBIT=70;   // Script grid as on the other heroes; the ring leans down to the left; one lap of the ring takes 70 s
  const ramp=t=>{ const s=[[0,[124,66,226]],[.45,[158,92,240]],[.75,[190,160,232]],[1,[206,204,216]]]; let k=0; while(k<s.length-2&&t>s[k+1][0]) k++; const [t0,c0]=s[k],[t1,c1]=s[k+1], u=Math.max(0,Math.min(1,(t-t0)/(t1-t0))); return c0.map((v,j)=>Math.round(v+(c1[j]-v)*u)) };
  const COL=Array.from({length:NB},(_,i)=>'rgba('+ramp(i/(NB-1)).join(',')+','+(.16+.84*Math.pow(i/(NB-1),1.2)).toFixed(3)+')');
  const ease=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3);
  const layer=document.createElement('canvas'), lx=layer.getContext('2d');                       // the Script text, redrawn only when the picture changes
  const sl=document.createElement('canvas'), sx=sl.getContext('2d');   // the planet's letters with the site's moving static on them
  const grain=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);   // violet flecks and short streaks, pale specks, as on the Cache hero
    for(let y=0;y<128;y++){ const band=Math.random()<.12?.35:0; let run=0; for(let x=0;x<128;x++){ const o=(y*128+x)*4; if(!run&&Math.random()<.02) run=3+(Math.random()*7|0);
      if(run||Math.random()<.08){ if(run) run--; im.data[o]=160; im.data[o+1]=51; im.data[o+2]=255; im.data[o+3]=(Math.random()*.4+.6)*255; continue }
      const a=Math.random()<.28+band*.6?Math.random()*.6+.2:0; im.data[o]=im.data[o+1]=im.data[o+2]=0; im.data[o+3]=a*255 } }
    g.putImageData(im,0,0); return c })();
  const holes=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);   // random pixel dropout for the shooting star
    for(let k=0;k<128*128;k++){ im.data[k*4+3]=Math.random()<.34?255:Math.random()<.2?120:0 } g.putImageData(im,0,0); return c })();
  const skc=document.createElement('canvas'), stx=skc.getContext('2d'); let HPAT=null, SPAT=null;
  let GPAT=null, W=0, H=0, D=1, geo=null, t0=null, seen=false, gOx=0, gOy=0, gT=0;

  function size(){ const r=cv.getBoundingClientRect(), w=Math.round(r.width), h=Math.round(r.height); if(!w||!h) return false;
    if(w===W&&h===H) return true; W=w; H=h; D=Math.min(2,devicePixelRatio||1);
    cv.width=layer.width=sl.width=skc.width=W*D; cv.height=layer.height=sl.height=skc.height=H*D; HPAT=SPAT=null;
    const R=Math.min(W*.235,H*.34); geo={cx:W*.52,cy:H*.555,R,rx:R*1.78,ry:R*.44};   if(innerWidth<=980){ const k=innerWidth<600?1.6:1.78, r2=Math.min(H*.36,(W/2-38)/k); geo={cx:W/2,cy:H*.5,R:r2,rx:r2*k,ry:r2*.44} }   /* stacked layouts: the whole ring and its labels fit the screen */   /* larger, and level with the middle of the headline-to-buttons block */ return true }

  /* the planet: rows of type along its lines of latitude, seen from slightly above like the ring, so they bow round the front and
     close up towards the poles. The words stay whole: letters keep an even step, only the rows curve. Light comes from the upper left */
  const HOLD=+(location.search.match(/hold=([\d.]+)/)||[])[1]||0;   // ?hold=5 freezes the hero for checking
  const SPEED=7, DIP=.25, ROLL=TILT, LT=(()=>{ const v=[-.56,-.52,.65], c=Math.cos(ROLL), q=Math.sin(ROLL); return [v[0]*c+v[1]*q,-v[0]*q+v[1]*c,v[2]] })();   // px per second; the viewing angle; the lean; the light, in the planet's own frame
  function script(T,a){ const {cx,cy,R}=geo, B=Array.from({length:NB},()=>[]), ln=TXT.length, d=still?0:T*SPEED, sh=Math.floor(d/CW), off=d-sh*CW, sb=DIP, cb=Math.sqrt(1-sb*sb), be=Math.asin(sb);
    let r=0; for(let f=Math.PI/2-.09;f>-(Math.PI/2-be)+.03;r++){ const sf=Math.sin(f), cf=Math.cos(f), tb=sf>0?1:cb,   // rows are laid from the top down; on the upper half they run right out to the outline, so the top closes into a full round
      rr=R*cf, st=r*53, n=Math.ceil(rr/CW);
      for(let c=-n;c<=n;c++){ const x=c*CW-off; if(Math.abs(x)>=rr) continue; const cl=Math.sqrt(1-(x/rr)**2); if(cl<.2) continue; const z=sf*sb+cf*cl*cb; if(z<=.03) continue;
        const y=-R*(sf*tb-cf*cl*sb), ch=TXT[((st+c+sh)%ln+ln)%ln]; if(ch===' ') continue;
        const lit=Math.max(0,x/R*LT[0]+y/R*LT[1]+z*LT[2]), rim=.12*Math.pow(1-z,3), l=a*Math.min(1,.1+rim+.9*Math.pow(lit,1.25));
        B[Math.min(NB-1,(l*(NB-1)+.5)|0)].push(ch,x,y) }
      f-=sf>0?Math.max(RS*1.05/R,5.8/(R*(cf+sb*sf))):Math.max(RS*1.05/R,5.8/(R*Math.max(.2,Math.cos(f-be)))) }
    lx.setTransform(D,0,0,D,0,0); lx.clearRect(0,0,W,H); lx.translate(cx,cy); lx.rotate(ROLL); lx.font=F+'px '+MONO; lx.textBaseline='middle';
    for(let i=0;i<NB;i++){ const q=B[i]; if(!q.length) continue; lx.fillStyle=COL[i]; for(let u=0;u<q.length;u+=3) lx.fillText(q[u],q[u+1],q[u+2]) } }
  // the small type dims behind each label in front of the planet, so a name is never read through other words
  function clearing(T){ sx.setTransform(D,0,0,D,0,0); sx.globalCompositeOperation='destination-out'; ctx.font='500 10.5px '+MONO; ctx.letterSpacing='1.1px';
    FORMATS.forEach((f,i)=>{ const p0=i/FORMATS.length, arrive=still?1:Math.max(0,Math.min(1,(sweep(T)-p0)/.05)), [x,y,z]=onRing(p0*Math.PI*2+spin(T)+.35,1); if(arrive<=0||z<=0) return;
      const w=ctx.measureText(f.toUpperCase()).width/2+26; sx.save(); sx.translate(x-6,y); sx.scale(w,15); const g=sx.createRadialGradient(0,0,0,0,0,1); g.addColorStop(0,'rgba(0,0,0,.95)'); g.addColorStop(.6,'rgba(0,0,0,.85)'); g.addColorStop(1,'rgba(0,0,0,0)');
      sx.globalAlpha=arrive*Math.min(1,z/.2); sx.fillStyle=g; sx.fillRect(-1,-1,2,2); sx.restore() }); ctx.letterSpacing='0px'; sx.globalCompositeOperation='source-over' }

  // the ring: three fine violet lines with a soft glow; the back half passes behind the planet, the front half over it
    // the ring as space dust: fine violet and pale specks in two soft bands with a gap, turning with the labels and flickering like the page's static
  const hsh=n=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v) };
  const DUST=Array.from({length:2600},(_,i)=>{ const b=hsh(i*3.1)<.62, u=(hsh(i*7.7)+hsh(i*5.3)+hsh(i*2.9))/3-.5, r=b?.93+u*.12:.79+u*.1;   /* two narrow bands, the outer one denser, with a clear dark gap between them */   // the gap between the bands is nearly empty; the outer edge thins out
    const c=hsh(i*9.1), col=c<.55?[160,51,255]:c<.85?[200,160,255]:[234,236,240];
    return {r:r+(hsh(i*2.3)-.5)*.02, th:hsh(i*4.9)*Math.PI*2, s:.6+hsh(i*6.7)*.9, a:.18+hsh(i*8.3)*.45, col} });
  function orbit(front,a,T){ const {cx,cy,rx,ry,R}=geo, co=Math.cos(TILT), si=Math.sin(TILT), sp=spin(T), step=still?0:Math.floor(T*14);
    for(let i=0;i<DUST.length;i++){ const d=DUST[i], th=d.th+sp, z=Math.sin(th); if((z>0)!==front) continue;
      const ex=Math.cos(th)*rx*d.r, ey=z*ry*d.r, x=cx+ex*co-ey*si, y=cy+ex*si+ey*co; if(!front&&(x-cx)*(x-cx)+(y-cy)*(y-cy)<R*R) continue;   // round the back, the planet covers the dust
      const f=hsh(i*1.37+step*.731); if(f<.08) continue;   // a few specks drop out each step, so the ring flickers like the static
      ctx.globalAlpha=a*d.a*(.55+.45*f)*(front?1:.7); ctx.fillStyle='rgb('+d.col+')'; ctx.fillRect(x,y,d.s,d.s) }
    ctx.globalAlpha=1 }
  // a label's place on the ring's outer band: angle th, depth > 0 in front of the planet
  function onRing(th,k){ const {cx,cy,rx,ry}=geo, ex=Math.cos(th)*rx*.9*k, ey=Math.sin(th)*ry*.9*k, c=Math.cos(TILT), s=Math.sin(TILT); return [cx+ex*c-ey*s, cy+ex*s+ey*c, Math.sin(th)] }
  // one spark runs once round the ring and lights each format as it passes; the ring then turns slowly
  const S0=1, SD=2.6, spin=T=>still?0:T*Math.PI*2/ORBIT, sweep=T=>{ const u=Math.max(0,Math.min(1,(T-S0)/SD)); return u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2 };
  function spark(T,front){ const p=sweep(T); if(still||T<S0||T>S0+SD+.5) return; const {cx,cy,R}=geo, fade=T>S0+SD?1-(T-S0-SD)/.5:Math.min(1,(T-S0)/.2);
    /* a tapered streak, not a string of beads: a thin line that is widest and brightest at the head and fades along a long tail,
       a soft violet glow under it, and one small white tip. Its length follows its speed, so it stretches mid-run and draws in at the ends */
    const sp=Math.sin(Math.min(1,Math.max(0,(T-S0)/SD))*Math.PI), TL=.035+.09*sp, N=40, pts=[];
    for(let k=0;k<=N;k++){ const q=p-TL*k/N; if(q<0) break; const th=q*Math.PI*2+spin(T)+.35, [x,y,z]=onRing(th,1); pts.push([x,y,z,k/N]) }
    if(pts.length<2) return;
    const c=stx; c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,skc.width,skc.height); c.setTransform(D,0,0,D,0,0);
    const hide=(x,y,z)=>(z>0)!==front||(!front&&Math.hypot(x-cx,y-cy)<R*1.02);
    c.save(); c.lineCap='round';
    for(let pass=0;pass<2;pass++){   // pass 0: the soft glow underneath; pass 1: the bright core
      for(let k=1;k<pts.length;k++){ const [x0,y0,z0,u0]=pts[k-1], [x1,y1,z1]=pts[k]; if(hide(x0,y0,z0)||hide(x1,y1,z1)) continue;
        const t=1-u0, e=t*t;   // eased: falls away quickly behind the head
        c.globalAlpha=fade*(pass?.8*e:.34*e);
        c.strokeStyle=pass?`rgb(${Math.round(196+59*e)},${Math.round(160+95*e)},255)`:'rgb(160,51,255)';
        c.lineWidth=pass?.5+1.6*e:3+5*e;
        c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.stroke() } }
    const [hx,hy,hz]=pts[0];
    if(!hide(hx,hy,hz)){ const g=c.createRadialGradient(hx,hy,0,hx,hy,9); g.addColorStop(0,'rgba(200,150,255,.55)'); g.addColorStop(1,'rgba(160,51,255,0)');
      c.globalAlpha=fade; c.fillStyle=g; c.beginPath(); c.arc(hx,hy,9,0,Math.PI*2); c.fill();
      c.fillStyle='rgb(232,214,255)'; c.globalAlpha=fade*.8; c.beginPath(); c.arc(hx,hy,1.5,0,Math.PI*2); c.fill() }
    c.restore();
    /* break it into the site's moving static: knock out about a third of its pixels, then lay the violet/pink flecks over what is left */
    c.save(); c.setTransform(D,0,0,D,0,0); c.translate(-gOx,-gOy);
    c.globalCompositeOperation='destination-out'; c.fillStyle=HPAT||(HPAT=c.createPattern(holes,'repeat')); c.fillRect(0,0,W+128,H+128);
    c.globalCompositeOperation='source-atop'; c.fillStyle=SPAT||(SPAT=c.createPattern(grain,'repeat')); c.fillRect(0,0,W+128,H+128);
    c.restore(); ctx.drawImage(skc,0,0,W,H) }
  /* the glow: first NPM, as the star fades at the end of its lap; after that, now and then one other format glows the same way,
     one at a time, with a quiet gap between. Each turn picks a format on the visible front of the ring, never the one just lit */
  const GL=1.15, G0=S0+SD-.15, G1=G0+GL+1.6, GP=4.2, bell=u=>u<=0||u>=1?0:Math.sin(u*Math.PI)**2, hsh2=n=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v) };
  const pick=k=>{ const t=G1+k*GP, n=FORMATS.length, prev=k>0?pickC(k-1):0, front=[];
    for(let j=0;j<n;j++){ const z=Math.sin(j/n*Math.PI*2+spin(t)+.35); if(z>.15&&j!==prev) front.push(j) }
    return front.length?front[Math.floor(hsh2(k+1)*front.length)]:(prev+5)%n };
  const PK=[]; const pickC=k=>PK[k]!==undefined?PK[k]:(PK[k]=pick(k));
  function glowOf(i,T){ if(still) return 0; if(T<G1) return i===0?bell((T-G0)/GL):0;
    const k=Math.floor((T-G1)/GP); return pickC(k)===i?bell((T-G1-k*GP)/GL):0 }
  function labels(T,front){ const {cx,cy,R}=geo; ctx.font='500 10.5px '+MONO; ctx.textAlign='center'; ctx.textBaseline='middle';
    FORMATS.forEach((f,i)=>{ const p0=i/FORMATS.length, arrive=still?1:Math.max(0,Math.min(1,(sweep(T)-p0)/.05)); if(arrive<=0) return;   // each label lights where it sits, as the spark passes it
      const th=p0*Math.PI*2+spin(T)+.35, [x,y,z]=onRing(th,1); if((z>0)!==front) return;
      const a=arrive*.95, txt=f.toUpperCase();   // full brightness all the way round: no fading
      /* the star finishes its lap at NPM: as it fades, NPM and its dot light up for about a second, then settle */
      const pu=glowOf(i,T);
      ctx.save(); if(!front){ ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(cx,cy,R,0,Math.PI*2,true); ctx.clip('evenodd') }   /* round the back, the planet's edge simply covers the label, as it covers the ring */ ctx.globalAlpha=a; ctx.letterSpacing='1.1px'; ctx.shadowColor='#000'; ctx.shadowBlur=7;   /* a soft dark halo instead of a box, so a label never cuts a hard block out of the planet */
      if(pu>0){ ctx.globalAlpha=Math.max(a,pu); ctx.shadowColor='rgba(0,170,255,'+(.55*pu).toFixed(3)+')'; ctx.shadowBlur=10*pu }
      ctx.fillStyle=pu>0?`rgb(${Math.round(150+100*pu)},${Math.round(150+100*pu)},${Math.round(158+97*pu)})`:'rgb(150,150,158)'; ctx.fillText(txt,x,y);   /* the site's grey, drawn once: the labels sit back behind the headline */ ctx.shadowBlur=0;
      const bx=Math.round(x-ctx.measureText(txt).width/2-11), by=Math.round(y-3); if(pu>0){ const gl=ctx.createRadialGradient(bx+3,by+3,0,bx+3,by+3,12); gl.addColorStop(0,'rgba(0,170,255,'+(.6*pu).toFixed(3)+')'); gl.addColorStop(1,'rgba(0,170,255,0)'); ctx.globalAlpha=1; ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(bx+3,by+3,12,0,Math.PI*2); ctx.fill() }   /* NPM's dot blooms blue */
      ctx.globalAlpha=1; ctx.beginPath(); ctx.arc(bx+3,by+3,3+.8*pu,0,Math.PI*2); ctx.fillStyle=BLUE; ctx.fill();   /* a small blue dot, at full strength, with the moving static */ ctx.save(); ctx.clip(); ctx.translate(-gOx,-gOy); ctx.fillStyle=GPAT||(GPAT=ctx.createPattern(grain,'repeat')); ctx.fillRect(bx+gOx,by+gOy,6,6); ctx.restore(); ctx.restore() }) }

  function frame(now){ if(!seen||document.hidden||!size()){ if(!still) requestAnimationFrame(frame); return }
    if(t0===null) t0=now; const T=still?99:HOLD||(now-t0)/1000, a=still?1:ease(T/1.2);
    script(T,a);   // fades in over the first second and turns slowly, always
    ctx.setTransform(D,0,0,D,0,0); ctx.clearRect(0,0,W,H);
    orbit(false,a,T); labels(T,false); spark(T,false); if(!still&&now-gT>70){ gT=now; gOx=Math.random()*128|0; gOy=Math.random()*128|0 }   // the static jumps in steps, like the page's vstatic
    sx.setTransform(1,0,0,1,0,0); sx.globalCompositeOperation='source-over'; sx.clearRect(0,0,sl.width,sl.height); sx.drawImage(layer,0,0);
    sx.globalCompositeOperation='source-atop'; sx.setTransform(D,0,0,D,0,0); sx.translate(-gOx,-gOy); sx.fillStyle=sx.createPattern(grain,'repeat'); sx.globalAlpha=1; sx.fillRect(0,0,W+128,H+128); sx.globalAlpha=1;
    clearing(T); ctx.drawImage(sl,0,0,W,H); orbit(true,a,T); labels(T,true); spark(T,true);
    if(!still) requestAnimationFrame(frame) }

  new IntersectionObserver(es=>{ const v=es[0].isIntersecting; if(v&&!seen){ seen=true; requestAnimationFrame(frame) } else seen=v||seen },{threshold:.15}).observe(sec);
  new ResizeObserver(()=>{ if(still&&seen) requestAnimationFrame(frame) }).observe(cv);
})();
