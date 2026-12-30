/* Registry page hero: a dandelion clock. One seed head in Script (rows of small type that lift over the form) on a swaying stem;
   now and then a seed lets go and drifts out on a grainy violet trail to one of three places, local dev, CI or production, which
   lights up blue as it lands. The head never runs out: one image, carried everywhere, landing right next to where it is used.
   Kept in its own file so the hero can be worked on apart from registry.html (which Home 1's build generates).
   registry.html only holds <div id="reghero" class="cicube portal"> and the <script src> that loads this.
   The previous hero (a stack of layer plates) is saved as registry-hero-layers.js. */
(function(){
  const st=document.createElement('style'); st.textContent=`@media(max-width:980px){.cihero{overflow-x:clip}}   /* phones: trim the graphic at the screen edge, so the page cannot slide sideways */
#reghero .pstage{position:absolute;inset:-140px -70px -110px -120px;pointer-events:none}
#reghero canvas{position:absolute;inset:0;width:100%;height:100%;display:block}`; document.head.appendChild(st);
  const sec=document.querySelector('#reghero'); if(!sec) return;
  const cv=sec.querySelector('canvas'), ctx=cv.getContext('2d'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEST=['LOCAL DEV','CI','PRODUCTION'];
  const TXT='one image every environment. container images helm charts ai models ci snapshots. sha256 layer manifest index. pushed once pulled everywhere. ';
  const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const BLUE=css('--blue')||'#00aaff', MONO=css('--mono')||'ui-monospace,SFMono-Regular,Menlo,monospace';
  const CW=3.5, RS=9, F=5.6, NB=16, NSP=150;   // the seed head has 150 seeds
  const ramp=t=>{ const s=[[0,[124,66,226]],[.45,[158,92,240]],[.75,[190,160,232]],[1,[206,204,216]]]; let k=0; while(k<s.length-2&&t>s[k+1][0]) k++; const [t0,c0]=s[k],[t1,c1]=s[k+1], u=Math.max(0,Math.min(1,(t-t0)/(t1-t0))); return c0.map((v,j)=>Math.round(v+(c1[j]-v)*u)) };
  const COL=Array.from({length:NB},(_,i)=>'rgba('+ramp(i/(NB-1)).join(',')+','+(.16+.84*Math.pow(i/(NB-1),1.2)).toFixed(3)+')');
  const ease=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3), inout=t=>t<=0?0:t>=1?1:t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const g=document.createElement('canvas'), gx=g.getContext('2d',{willReadFrequently:true});   // the stack in greys, at screen size
  const layer=document.createElement('canvas'), lx=layer.getContext('2d');                       // the Script text
  const sl=document.createElement('canvas'), sx=sl.getContext('2d');                             // the letters with the site's moving static on them
  const grain=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);   // violet flecks and short streaks, pale specks, as on the other heroes
    for(let y=0;y<128;y++){ const band=Math.random()<.12?.35:0; let run=0; for(let x=0;x<128;x++){ const o=(y*128+x)*4; if(!run&&Math.random()<.02) run=3+(Math.random()*7|0);
      if(run||Math.random()<.08){ if(run) run--; im.data[o]=160; im.data[o+1]=51; im.data[o+2]=255; im.data[o+3]=(Math.random()*.4+.6)*255; continue }
      const a=Math.random()<.28+band*.6?Math.random()*.6+.2:0; im.data[o]=im.data[o+1]=im.data[o+2]=0; im.data[o+3]=a*255 } }
    g.putImageData(im,0,0); return c })();
  const holes=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), im=g.createImageData(128,128);   // random pixel dropout, so streaks read as grain, not clean lines
    for(let k=0;k<128*128;k++){ im.data[k*4+3]=Math.random()<.34?255:Math.random()<.2?120:0 } g.putImageData(im,0,0); return c })();
  const skc=document.createElement('canvas'), stx=skc.getContext('2d'), hdc=document.createElement('canvas'), hdx=hdc.getContext('2d'); let HPAT=null, SPAT=null, GPAT=null, LPAT=null;
  let W=0, H=0, D=1, geo=null, t0=null, seen=false, lastKey='', gOx=0, gOy=0, gT=0;

  function size(){ const r=cv.getBoundingClientRect(), w=Math.round(r.width), h=Math.round(r.height); if(!w||!h) return false;
    if(w===W&&h===H) return true; W=w; H=h; D=Math.min(2,devicePixelRatio||1);
    cv.width=layer.width=sl.width=skc.width=hdc.width=W*D; cv.height=layer.height=sl.height=skc.height=hdc.height=H*D; HPAT=SPAT=GPAT=LPAT=null; g.width=W; g.height=H; lastKey='';
    const R=Math.min(W*.17,H*.25), cx=W*.47, cy=H*.3, bx0=cx-R*.35, by0=H+30;   // the head, left of centre and a little high; its stem runs off the bottom
    ctx.font='500 10.5px '+MONO; ctx.letterSpacing='1.1px'; const tw=Math.max(...DEST.map(d=>ctx.measureText(d).width));
    const dx=Math.round(W-70-tw-14), span=Math.min(H*.2,R*1.2);   // the labels end at the content edge; their blue dots line up on the left
    const gy=Math.round(H-118), MX=[0,1,2].map(i=>Math.round(W-70-46-(2-i)*104));   /* the three places stand side by side in the lower right corner, like a row of sprouts, the last one ending at the content edge */
    geo={R,cx,cy,bx0,by0,dx,MX,dest:[gy,gy,gy]}; return true }

  const hsh0=n=>{ const v=Math.sin(n*91.7+17.3)*43758.5453; return v-Math.floor(v) };
  const SEEDS=Array.from({length:NSP},(_,k)=>{ const ang=k*2.39996323, z=1-2*(k+.5)/NSP;   // seeds spread evenly over a sphere (a golden spiral), seen from the front
    return {ang, r:Math.sqrt(1-z*z), z, len:.9+.1*hsh0(k), gap:hsh0(k+40)<.1} });
  // the head at time T: it sways on its stem, very gently, like a breath of wind
  function headAt(T){ const {cx,cy,bx0,by0}=geo, s0=still?0:.028*Math.sin(T*.55)+.012*Math.sin(T*1.3+1);
    const dx0=cx-bx0, dy0=cy-by0; return [bx0+dx0*Math.cos(s0)-dy0*Math.sin(s0), by0+dx0*Math.sin(s0)+dy0*Math.cos(s0), s0] }
  function greys(T){ const {R,bx0,by0}=geo, [hx,hy,s0]=headAt(T); gx.setTransform(1,0,0,1,0,0); gx.globalAlpha=1; gx.fillStyle='#000'; gx.fillRect(0,0,W,H);
    // the stem: a long soft curve, lit on its left
    gx.lineCap='round'; const sx1=hx-R*.05, sy1=hy+R*.25, qx=bx0+(sx1-bx0)*.2+R*.25, qy=(sy1+by0)/2;
    gx.strokeStyle='rgb(70,70,70)'; gx.lineWidth=RS*1.5; gx.beginPath(); gx.moveTo(bx0,by0); gx.quadraticCurveTo(qx,qy,sx1,sy1); gx.stroke();
    gx.strokeStyle='rgb(140,140,140)'; gx.lineWidth=RS*.55; gx.beginPath(); gx.moveTo(bx0-RS*.35,by0); gx.quadraticCurveTo(qx-RS*.35,qy,sx1-RS*.3,sy1); gx.stroke();
    // the fluff: a soft sphere, lit from the top left
    const gr=gx.createRadialGradient(hx-R*.35,hy-R*.4,R*.05,hx,hy,R*.95); gr.addColorStop(0,'rgb(150,150,150)'); gr.addColorStop(.75,'rgb(78,78,78)'); gr.addColorStop(1,'rgb(40,40,40)');
    gx.fillStyle=gr; gx.beginPath(); gx.arc(hx,hy,R*.9,0,Math.PI*2); gx.fill();
    // the seeds: a thin stalk from the centre and a bright tuft at its tip; front seeds brighter, a few already gone, and the ones that just left still missing
    SEEDS.forEach((sd,k)=>{ if(sd.gap) return; const a0=sd.ang+s0, ex=Math.cos(a0)*sd.r, ey=Math.sin(a0)*sd.r, front=.55+.45*sd.z, gone=missing(k,T); if(gone>=1) return;
      const lit=Math.max(0,Math.min(1,.6-.5*ex-.6*ey)), v=Math.round((120+135*lit)*front*(1-gone)), L=R*sd.len;
      const tx=hx+ex*L, ty=hy+ey*L; gx.strokeStyle=`rgb(${v*.75|0},${v*.75|0},${v*.75|0})`; gx.lineWidth=1.4; gx.beginPath(); gx.moveTo(hx+ex*R*.12,hy+ey*R*.12); gx.lineTo(tx,ty); gx.stroke();
      gx.fillStyle=`rgb(${v},${v},${v})`; gx.beginPath(); gx.arc(tx,ty,RS*(.55+.3*sd.z),0,Math.PI*2); gx.fill() });
    gx.fillStyle='rgb(200,200,200)'; gx.beginPath(); gx.arc(hx,hy,RS*.7,0,Math.PI*2); gx.fill();   // the little bright core where the seeds meet
    return gx.getImageData(0,0,W,H).data }
  /* the head, drawn in fine lines rather than Script, since a dandelion is all filaments: every seed is a stalk from the centre and a
     small fan of hairs at its tip, the far ones dim and violet, the near ones pale; then the site's grain and a soft glow */
  function head(T){ const {R,bx0,by0}=geo, [hx,hy,s0]=headAt(T), c=hdx;
    c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.clearRect(0,0,hdc.width,hdc.height); c.setTransform(D,0,0,D,0,0); c.lineCap='round';
    // the stem, a long soft curve off the bottom
    const sx1=hx-R*.03, sy1=hy+R*.1, qx=bx0+(sx1-bx0)*.2+R*.25, qy=(sy1+by0)/2;
    const fy0=sy1+R*1.1, fy1=Math.min(by0,geo.dest[0]-6), sf=(r,g,b,a)=>{ const gr=c.createLinearGradient(0,fy0,0,fy1); gr.addColorStop(0,`rgba(${r},${g},${b},${a})`); gr.addColorStop(1,`rgba(${r},${g},${b},0)`); return gr };   // the stem fades out on its way down, gone before the ground
    c.strokeStyle=sf(150,110,235,.55); c.lineWidth=2.2; c.beginPath(); c.moveTo(bx0,by0); c.quadraticCurveTo(qx,qy,sx1,sy1); c.stroke();
    c.strokeStyle=sf(225,210,255,.35); c.lineWidth=.8; c.beginPath(); c.moveTo(bx0-1,by0); c.quadraticCurveTo(qx-1,qy,sx1-.8,sy1); c.stroke();
    const order=SEEDS.map((sd,k)=>k).sort((a,b)=>SEEDS[a].z-SEEDS[b].z);   // far seeds first
    for(const k of order){ const sd=SEEDS[k]; if(sd.gap) continue; const gone=missing(k,T); if(gone>=1) continue;
      const a0=sd.ang+s0, ux=Math.cos(a0), uy=Math.sin(a0), d=(sd.z+1)/2, L=R*sd.len*sd.r, tx=hx+ux*L, ty=hy+uy*L, al=(.18+.82*d)*(1-gone);
      const pale=Math.round(150+90*d), col=`${pale},${Math.round(110+120*d)},255`;
      c.globalAlpha=al*.55; c.strokeStyle=`rgb(${col})`; c.lineWidth=.7; c.beginPath(); c.moveTo(hx+ux*R*.06,hy+uy*R*.06); c.lineTo(tx,ty); c.stroke();   // the stalk
      const fl=R*.15*(.55+.45*sd.r), spread=.95*(.6+.4*sd.r);   // the fan of hairs, foreshortened towards the middle of the head
      c.globalAlpha=al*.8; c.lineWidth=.6; c.beginPath();
      for(let h=-4;h<=4;h++){ const ha=a0+h*spread/4; c.moveTo(tx,ty); c.lineTo(tx+Math.cos(ha)*fl,ty+Math.sin(ha)*fl) } c.stroke() }
    const cg=c.createRadialGradient(hx,hy,0,hx,hy,R*.22); cg.addColorStop(0,'rgba(230,215,255,.9)'); cg.addColorStop(.25,'rgba(170,110,255,.35)'); cg.addColorStop(1,'rgba(160,51,255,0)');   // the core where the seeds meet
    c.globalAlpha=1; c.fillStyle=cg; c.beginPath(); c.arc(hx,hy,R*.22,0,Math.PI*2); c.fill();
    // the site's grain on it, lighter than on the streaks so the fine hairs survive
    c.save(); c.setTransform(D,0,0,D,0,0); c.translate(-gOx,-gOy);
    c.globalCompositeOperation='destination-out'; c.globalAlpha=.6; c.fillStyle=HPAT||(HPAT=c.createPattern(holes,'repeat')); c.fillRect(0,0,W+128,H+128);
    c.globalAlpha=.5; c.globalCompositeOperation='source-atop'; c.fillStyle=SPAT||(SPAT=c.createPattern(grain,'repeat')); c.fillRect(0,0,W+128,H+128); c.restore() }

  // the seed that flies to each place is the one on the head's rim facing it; it is missing while it flies, then grows back
  const SEEDFOR=[0,1,2].map(i=>-1);
  function seedFor(i){ if(SEEDFOR[i]>=0) return SEEDFOR[i]; const {cx,cy,dest,MX}=geo, want=Math.atan2(dest[i]-cy,MX[i]-cx); let best=0,bd=9;
    SEEDS.forEach((sd,k)=>{ if(sd.gap||sd.r<.8||sd.z<0) return; let d=Math.abs(((sd.ang-want)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI); if(d<bd){ bd=d; best=k } }); return SEEDFOR[i]=best }
  function missing(k,T){ if(still) return 0; let m=0; trips(T,true).forEach(([i,s])=>{ if(seedFor(i)!==k) return; const u=T-s; m=Math.max(m,u<0?0:u<FLY+.4?1:Math.max(0,1-(u-FLY-.4)/2.2)) }); return m }

  // greys -> rows of type: the brighter the form, the brighter the letter and the more the row lifts
  const SPEED=4;
  function script(G,T){ const B=Array.from({length:NB},()=>[]), ln=TXT.length, d=still?0:T*SPEED, sh=Math.floor(d/CW), off=d-sh*CW;
    for(let r=0;r*RS<H;r++){ const y0=r*RS+RS/2, py=Math.min(H-1,y0|0), sr=r*53;
      for(let c=-1;c*CW<W;c++){ const x=c*CW-off, px=Math.max(0,Math.min(W-1,(x+CW/2)|0)), v=G[(py*W+px)*4]; if(v<18) continue; const ch=TXT[((sr+c+sh)%ln+ln)%ln]; if(ch===' ') continue;
        const l=v/255; B[Math.min(NB-1,(l*(NB-1)+.5)|0)].push(ch,x,y0-l*RS*.45) } }
    lx.setTransform(D,0,0,D,0,0); lx.clearRect(0,0,W,H); lx.font=F+'px '+MONO; lx.textBaseline='middle';
    for(let i=0;i<NB;i++){ const q=B[i]; if(!q.length) continue; lx.fillStyle=COL[i]; for(let u=0;u<q.length;u+=3) lx.fillText(q[u],q[u+1],q[u+2]) } }

  /* deliveries: first one to each environment, a beat apart; then now and then one more, to one environment at a time, never the same twice */
  const FLY=2.6, W0=.7, WG=.35, R0=W0+2*WG+FLY+2.2, RP=5.2;   // the first three set off together, a beat apart, each to its own place; after that, one now and then
  const hsh=n=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v) };
  const PK=[]; const pickC=k=>{ if(PK[k]!==undefined) return PK[k]; const prev=k>0?pickC(k-1):2; let j=Math.floor(hsh(k+1)*2); if(j>=prev) j++; return PK[k]=j };
  function trips(T,all){ if(still) return []; const out=[]; for(let i=0;i<3;i++) out.push([i,W0+i*WG]);
    if(T>R0){ const k=Math.floor((T-R0)/RP); for(let j=Math.max(0,k-1);j<=k;j++) out.push([pickC(j),R0+j*RP]) }
    return all?out:out.filter(([,s])=>T>=s&&T<=s+FLY+.4) }
  const bell=u=>u<=0||u>=1?0:Math.sin(u*Math.PI)**2;
  function arrival(i,T){ if(still) return 0; let p=0; const k=T>R0?Math.floor((T-R0)/RP):-1;
    const starts=[W0+i*WG]; for(let j=Math.max(0,k-1);j<=k;j++) if(pickC(j)===i) starts.push(R0+j*RP);
    starts.forEach(s=>{ p=Math.max(p,bell((T-s-FLY*.93)/1.7)) }); return p }   // the place lights up as the seed touches down
  function pulse(T){ if(still) return 0; let p=0; const k=T>R0?Math.floor((T-R0)/RP):-1, starts=[W0,W0+WG,W0+2*WG];   // the top layer brightens a touch as each delivery leaves it
    for(let j=Math.max(0,k-1);j<=k;j++) starts.push(R0+j*RP); starts.forEach(s=>{ p=Math.max(p,bell((T-s+.15)/.7)) }); return p }

  // a delivery's path: off the top layer's right face, arcing out to the destination's dot
  function route(i,T,slot=0){ const {R,MX,dest}=geo, [hx,hy,s0]=headAt(T), sd=SEEDS[seedFor(i)], a0=sd.ang+s0, sx0=hx+Math.cos(a0)*sd.r*R*sd.len, sy0=hy+Math.sin(a0)*sd.r*R*sd.len, ex=MX[i]+OFF[slot%OFF.length][0], ey=dest[i]-5;   // it comes down onto the top of its little mound
    const c1x=sx0+(ex-sx0)*.4, c1y=Math.min(sy0,ey)-40-Math.abs(ey-sy0)*.2;   // it lifts first, as a seed does, then drifts down onto its place
    return u=>{ const m=1-u, w=Math.sin(u*Math.PI), bob=Math.sin(u*Math.PI*2.5+i)*9*w; return [m*m*sx0+2*m*u*c1x+u*u*ex-Math.cos(u*Math.PI*2+i)*5*w, m*m*sy0+2*m*u*c1y+u*u*ey+bob] } }
  // faint guides, so the three destinations read as places even between deliveries
  function guides(T,a){ ctx.save(); ctx.fillStyle='rgb(150,150,158)'; for(let i=0;i<3;i++){ const r=route(i,T);
      for(let k=2;k<44;k++){ const [x,y]=r(k/46); ctx.globalAlpha=a*.13*Math.min(1,k/8); ctx.fillRect(x,y,1,1) } } ctx.restore() }
  // a seed, upright: an umbrella of fine hairs, a stalk, and the small seed hanging below at (hx,hy)
  function drawSeed(c,hx,hy,tilt,al){ const up=-Math.PI/2+tilt, ux=hx+Math.cos(up)*15, uy=hy+Math.sin(up)*15;
    c.globalAlpha=al*.22; const hg=c.createRadialGradient(ux,uy,0,ux,uy,16); hg.addColorStop(0,'rgba(200,170,255,1)'); hg.addColorStop(1,'rgba(160,51,255,0)'); c.fillStyle=hg; c.beginPath(); c.arc(ux,uy,16,0,Math.PI*2); c.fill();
    c.strokeStyle='rgb(238,228,255)'; c.lineWidth=1.1; c.globalAlpha=al*.85; c.beginPath(); c.moveTo(hx,hy); c.lineTo(ux,uy); c.stroke();
    c.lineWidth=.8; for(let h=-6;h<=6;h++){ const k=h/6, ha=up+k*1.35, L=11+2*(1-Math.abs(k)), droop=k*k*2.2;
      c.globalAlpha=al*(.85-.25*Math.abs(k)); c.beginPath(); c.moveTo(ux,uy); c.quadraticCurveTo(ux+Math.cos(ha)*L*.6,uy+Math.sin(ha)*L*.6,ux+Math.cos(ha)*L,uy+Math.sin(ha)*L+droop); c.stroke() }
    c.globalAlpha=al; c.fillStyle='rgb(240,232,255)'; c.beginPath(); c.ellipse(hx,hy+1.5,1.4,2.8,tilt,0,Math.PI*2); c.fill() }
  const landed=(i,T)=>still?1:ease((T-(W0+i*WG+FLY))/.3);   // once the first seed reaches a place, it stays planted there
  // a tiny dandelion: a thin stem and a small puff of seeds, grown by g (0..1), swaying a little
  const GND=document.createElement('canvas');
  const MINI=Array.from({length:30},(_,k)=>{ const z=1-2*(k+.5)/30; return {ang:k*2.39996323, r:Math.sqrt(1-z*z), z} });
  function sprout(c,x0,y0,g,T,i){ const h=30*g, sw=1.6*Math.sin(T*1.1+i*1.7)*g, hx=x0+sw, hy=y0-h, R=9*Math.min(1,g*1.3);
    c.globalAlpha=.85; c.strokeStyle='rgb(175,135,245)'; c.lineWidth=1.1; c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo(x0-1.5,y0-h*.5,hx,hy); c.stroke();
    if(R<1) return;
    for(const m of MINI){ const ux=Math.cos(m.ang), uy=Math.sin(m.ang), d=(m.z+1)/2, L=R*m.r, tx=hx+ux*L, ty=hy+uy*L;
      c.globalAlpha=(.25+.6*d)*Math.min(1,g*1.5); c.strokeStyle=`rgb(${Math.round(160+80*d)},${Math.round(120+110*d)},255)`; c.lineWidth=.6;
      c.beginPath(); c.moveTo(hx,hy); c.lineTo(tx,ty); for(let hh=-1;hh<=1;hh++){ const ha=m.ang+hh*.5; c.moveTo(tx,ty); c.lineTo(tx+Math.cos(ha)*2.6,ty+Math.sin(ha)*2.6) } c.stroke() }
    c.globalAlpha=Math.min(1,g*1.5); c.fillStyle='rgb(230,215,255)'; c.beginPath(); c.arc(hx,hy,1.3,0,Math.PI*2); c.fill() }
  /* every seed that reaches a place stays there, so each place slowly gathers a small cluster: one seed, then two, up to six */
  const OFF=[[0,1],[-11,.85],[11,.9],[-21,.75],[21,.8],[-5,.7]];
  function deliveries(i,T){ const out=[W0+i*WG]; if(!still&&T>R0){ const k=Math.floor((T-R0)/RP); for(let j=0;j<=k;j++) if(pickC(j)===i) out.push(R0+j*RP) } return out }
  const slotOf=(i,s)=>Math.max(0,deliveries(i,s+.001).indexOf(s));
  function streaks(T){ const list=trips(T);
    const c=stx; c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,skc.width,skc.height); c.setTransform(D,0,0,D,0,0); c.lineCap='round';
    list.forEach(([i,s])=>{ const r=route(i,T,slotOf(i,s)), q=(T-s)/FLY, qq=Math.min(1,q), p=.5-.5*Math.cos(Math.PI*qq), fade=q>1?Math.max(0,1-(q-1)/.4):Math.min(1,q/.1);
      /* a real seed: it floats upright, the fluffy top above and the seed hanging below, drifting on a wavering breeze with no trail,
         and slows to settle by its place */
      if(q>=1) return;   // it has landed: the resting seed carries on from here
      const [hx,hy0]=r(p), [px0]=r(Math.max(0,p-.01)), vx=hx-px0, sway=Math.sin(T*1.7+i*2.1)*(1-qq*.6), hy=hy0+Math.sin(T*2.3+i)*2.5*(1-qq);
      drawSeed(c,hx,hy,Math.max(-.45,Math.min(.45,vx*.12))+.18*sway*(1-qq),q>1?1:fade) });
    /* each place: a small soft mound of earth. The seed settles on top of it, sinks in, and a tiny dandelion grows up in its place
       and stays: the image now lives there */
    const {MX,dest}=geo;
    /* the ground: one fine line of the site's violet under the three places, fading out at both ends. Each seed settles onto it,
       stands there with a soft glow at its foot, and stays: the image has arrived */
    { const la=still?1:ease((T-.8)/.8), gy=dest[0]+.5, x0=MX[0]-46, x1=MX[2]+46; if(la>0){
      const gl=c.createLinearGradient(x0,0,x1,0); gl.addColorStop(0,'rgba(170,130,255,0)'); gl.addColorStop(.15,'rgba(170,130,255,.55)'); gl.addColorStop(.85,'rgba(170,130,255,.55)'); gl.addColorStop(1,'rgba(170,130,255,0)');
      c.globalAlpha=la; c.fillStyle=gl; c.fillRect(x0,gy-.5,x1-x0,1) } }
    [0,1,2].forEach(i=>{ const mx=MX[i], my=dest[i], ds=deliveries(i,T).filter(t0=>still||T>=t0+FLY); if(!ds.length) return; const pu=arrival(i,T), n=Math.min(ds.length,OFF.length);
      const r0=12+5*n+10*pu, hg=c.createRadialGradient(mx,my,0,mx,my,r0); hg.addColorStop(0,`rgba(205,175,255,${.42+.4*pu})`); hg.addColorStop(1,'rgba(160,51,255,0)');   // the glow where they rest, wider as more gather
      c.globalAlpha=1; c.fillStyle=hg; c.beginPath(); c.ellipse(mx,my,r0,r0*.4,0,0,Math.PI*2); c.fill();
      for(let k=n-1;k>=0;k--){ const [ox,sc]=OFF[k]; c.save(); c.translate(mx+ox,my-4*sc); c.scale(sc,sc); drawSeed(c,0,0,.06*Math.sin(T*1.1+i*1.7+k),1); c.restore() } });
    /* break them into the site's moving static: knock out about a third of their pixels, then lay the violet/pink flecks over what is left */
    c.save(); c.globalAlpha=1; c.setTransform(D,0,0,D,0,0); c.translate(-gOx,-gOy);
    c.globalCompositeOperation='destination-out'; c.fillStyle=HPAT||(HPAT=c.createPattern(holes,'repeat')); c.fillRect(0,0,W+128,H+128);
    c.globalCompositeOperation='source-atop'; c.fillStyle=SPAT||(SPAT=c.createPattern(grain,'repeat')); c.fillRect(0,0,W+128,H+128);
    c.restore(); ctx.drawImage(skc,0,0,W,H) }
  // the destinations: grey mono labels with the site's blue static dots; a dot blooms blue for about a second when a delivery lands
  /* the places: each is a short patch of ground, a hairline of the site's violet static running to the content edge, with its name
     under it. A seed lands and stays planted on it; when one lands, the ground glows blue and "✓ pulled" shows beside the name */
  function labels(T,a){ const {MX,dest}=geo; ctx.save(); ctx.font='500 10.5px '+MONO; ctx.letterSpacing='1.1px'; ctx.textAlign='center'; ctx.textBaseline='middle';
    DEST.forEach((d,i)=>{ const y=Math.round(dest[i])+.5, la=still?1:ease((T-.9-i*.15)/.8)*a; if(la<=0) return; const pu=arrival(i,T);
      if(pu>0){ const gl=ctx.createRadialGradient(MX[i],y-10,0,MX[i],y-10,44); gl.addColorStop(0,'rgba(0,170,255,'+(.45*pu).toFixed(3)+')'); gl.addColorStop(1,'rgba(0,170,255,0)'); ctx.globalAlpha=1; ctx.fillStyle=gl; ctx.fillRect(MX[i]-44,y-54,88,88) }
      ctx.globalAlpha=Math.max(la*.95,pu); ctx.fillStyle=`rgb(${Math.round(150+100*pu)},${Math.round(150+100*pu)},${Math.round(158+97*pu)})`; ctx.fillText(d,MX[i],y+19);
      /* no label under the name: the seed settling and the glow say it arrived */ });
    ctx.restore() }

  let G=null;
  function frame(now){ if(!seen||document.hidden||!size()){ if(!still) requestAnimationFrame(frame); return }
    if(t0===null) t0=now; const T=still?99:(now-t0)/1000, a=still?1:ease(T/1.2);
    if(!still&&now-gT>70){ gT=now; gOx=Math.random()*128|0; gOy=Math.random()*128|0 }   // the static jumps in steps, like the page's vstatic
    ctx.setTransform(D,0,0,D,0,0); ctx.clearRect(0,0,W,H); guides(T,a); head(T);
    ctx.save(); ctx.globalAlpha=a*.5; ctx.filter='blur(6px)'; ctx.drawImage(hdc,0,0,W,H); ctx.restore();   // a soft glow
    ctx.globalAlpha=a; ctx.drawImage(hdc,0,0,W,H); ctx.globalAlpha=1; streaks(T); labels(T,a);
    if(!still) requestAnimationFrame(frame) }

  new IntersectionObserver(es=>{ const v=es[0].isIntersecting; if(v&&!seen){ seen=true; requestAnimationFrame(frame) } else seen=v||seen },{threshold:.15}).observe(sec);
  new ResizeObserver(()=>{ if(still&&seen) requestAnimationFrame(frame) }).observe(cv);
})();
