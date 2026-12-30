/* Cache page hero object, kept in its own file so the hero can be worked on apart from the rest of cache.html (which Home 1's build generates).
   cache.html only holds <div id="cachehero" class="cicube portal"> and the <script src> that loads this.
   The renderer below is the CI page's Script renderer (the cheetah's), printing the home page's cube. */
(function(){ const st=document.createElement('style'); st.textContent=`@media(max-width:980px){.cihero{overflow-x:clip}}   /* phones: trim the graphic at the screen edge, so the page cannot slide sideways */
#cachehero .pstage{position:absolute;inset:-170px -70px -90px -120px;pointer-events:none}
#cachehero canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#cachehero .chcap{position:absolute;left:0;right:0;top:0;display:flex;justify-content:flex-end;gap:14px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--grey);margin:0}
#cachehero .chcap b{font-weight:400;color:var(--body);transition:color .3s}
.chcap .spin{display:none;position:relative;align-self:center;width:10px;height:10px;margin-right:-6px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.14);animation:chspin .8s linear infinite}
.chcap .spin::after{content:'';position:absolute;inset:0;border-radius:50%;background-color:var(--violet,#a033ff);background-image:var(--grain),var(--streak);background-size:180px 180px,320px 320px;animation:vstatic .5s steps(1,end) infinite;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 1.6px),#000 calc(100% - 1.5px)),conic-gradient(#000 0 30%,transparent 30%);-webkit-mask-composite:source-in;mask:radial-gradient(farthest-side,transparent calc(100% - 1.6px),#000 calc(100% - 1.5px)),conic-gradient(#000 0 30%,transparent 30%);mask-composite:intersect}   /* the arc carries the site's moving static, like the rails and scanners */
.chcap.busy .spin{display:block}
@keyframes chspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.chcap .spin,.chcap .spin::after{animation:none}}
#cachehero .chcap b.hit{color:var(--ink)}
`; document.head.appendChild(st);
  const box=document.querySelector('#cachehero'); if(!box) return;
  box.dataset.zoom='1.55'; box.dataset.cx='.52'; box.dataset.cy='.5306'; box.dataset.dy='25'   /* 25 px lower, at Gary's request */;
  box.insertAdjacentHTML('beforeend','<ul class="advlist" hidden><li><button type="button" class="advi" tabindex="-1">Cube</button></li></ul><i class="advfill" hidden></i>') })();
(function(){
  const sec=document.querySelector('#cachehero'); if(!sec) return;
  const items=[...sec.querySelectorAll('.advi')], list=sec.querySelector('.advlist'), fill=sec.querySelector('.advfill'), cv=sec.querySelector('canvas'), ctx=cv.getContext('2d');
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches, STEP=7000, SKY=[0,170,255], INK=[234,236,240], P2=[130,87,255], KX=-.3, KY=.8;
  const MARK=new Path2D('M102.049 87.748H72.8916C69.3494 87.7482 66.2008 89.4396 64.2012 92.0596C64.1963 92.0717 64.1884 92.0821 64.1787 92.0918C64.1448 92.1356 64.1106 92.1798 64.0791 92.2236L64.0674 92.2305C60.1458 97.4149 54.3046 101.059 47.5986 102.08C46.3401 102.273 45.0498 102.373 43.7354 102.373H0V87.9922H36.4463C37.7729 87.9922 39.0752 87.8907 40.3457 87.6963L40.6631 87.6465C47.2837 86.553 53.0453 82.9224 56.9414 77.792L56.957 77.7832L56.9873 77.7412C57.0144 77.7035 57.0443 77.6652 57.0762 77.624C57.089 77.6096 57.1024 77.5912 57.1152 77.5693C59.0715 75.0149 62.1456 73.3673 65.6025 73.3672H102.049V87.748ZM34.3057 58.7422C39.5613 58.7422 44.1555 61.5809 46.6504 65.8115C44.1554 70.0418 39.5611 72.8799 34.3057 72.8799H0V58.7422H34.3057ZM43.7354 29.4932C45.0375 29.4932 46.316 29.5925 47.5625 29.7832L47.873 29.832C54.3838 30.9074 60.0491 34.4838 63.873 39.5391L63.9033 39.5781L63.915 39.585C63.9386 39.6166 63.9625 39.6483 63.9854 39.6777L63.9883 39.6836L64.0078 39.71C66.0513 42.3877 69.2702 44.118 72.8916 44.1182H102.049V58.2549H65.6025C62.1455 58.2548 59.0715 56.6072 57.1152 54.0527C57.1024 54.0308 57.089 54.0124 57.0762 53.998C57.0443 53.9569 57.0144 53.9185 56.9873 53.8809L56.957 53.8389L56.9414 53.8291C53.0453 48.6989 47.2836 45.0691 40.6631 43.9756L40.3457 43.9258C39.0752 43.7314 37.7729 43.6299 36.4463 43.6299H0V29.4932H43.7354ZM58.3135 0C59.6279 0 60.9182 0.100423 62.1768 0.292969C68.8828 1.31428 74.7239 4.95816 78.6455 10.1426L78.6582 10.1494C78.6897 10.1932 78.7229 10.2375 78.7568 10.2812C78.7665 10.2909 78.7744 10.3004 78.7793 10.3125C80.779 12.9328 83.9282 14.625 87.4707 14.625H102.049V29.0059H80.1816C76.7246 29.0059 73.6506 27.3581 71.6943 24.8037C71.6814 24.7817 71.6672 24.7635 71.6543 24.749C71.6224 24.7078 71.5926 24.6686 71.5654 24.6309L71.5352 24.5889L71.5195 24.5801C67.6234 19.4498 61.8618 15.82 55.2412 14.7266L54.9238 14.6768C53.6533 14.4824 52.351 14.3809 51.0244 14.3809H0V0H58.3135Z');
  let step=0, t0=performance.now(), seen=false, w=0, h=0, V=[160,51,255], MONO='monospace';
  const rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+Math.max(0,Math.min(1,a))+')';
  const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x)};
  function readStyle(){const cs=getComputedStyle(document.documentElement), m=/^#([0-9a-f]{6})$/i.exec(cs.getPropertyValue('--violet').trim()); if(m){const n=parseInt(m[1],16);V=[n>>16,(n>>8)&255,n&255]} MONO=cs.getPropertyValue('--mono').trim()||'monospace'}
  function fit(){const d=Math.min(2,devicePixelRatio||1), cw=cv.clientWidth, ch=cv.clientHeight; if(!cw||!ch) return false; if(cw!==w||ch!==h){w=cw;h=ch;cv.width=Math.round(w*d);cv.height=Math.round(h*d)} ctx.setTransform(d,0,0,d,0,0); return true}
  // the slanted plane: flat scene coordinates -> screen
  const S=(x,y)=>[w/2+(x-w/2)+KX*(y-h/2), h/2+KY*(y-h/2)];
  const plane=()=>{ctx.translate(w/2,h/2);ctx.transform(1,0,KX,KY,0,0);ctx.translate(-w/2,-h/2)};
  const label=(txt,x,y,a,align,big)=>{const q=S(x,y); ctx.font='500 '+Math.max(9,Math.min(big?12:11,w/(big?52:60)))+'px '+MONO; ctx.textAlign=align||'left'; ctx.textBaseline='middle'; ctx.fillStyle=rgba(big?INK:[160,160,170],a); try{ctx.letterSpacing='1.6px'}catch(e){} ctx.fillText(txt,q[0],q[1])};
  const pin=(x,y,a,col)=>{const q=S(x,y); ctx.save(); ctx.shadowColor=rgba(col||V,.9*a); ctx.shadowBlur=14; ctx.fillStyle=rgba(col||V,.35*a); ctx.beginPath(); ctx.ellipse(q[0],q[1],9,6.5,0,0,7); ctx.fill(); ctx.restore(); ctx.fillStyle=rgba(INK,a); ctx.beginPath(); ctx.ellipse(q[0],q[1],4,3,0,0,7); ctx.fill()};
  const bez=(p,t)=>{const u=1-t;return [u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6], u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]]};
  const curve=(x0,y0,x1,y1)=>{const k=(x1-x0)*.55, a=S(x0,y0), b=S(x0+k,y0), c=S(x1-k,y1), d=S(x1,y1); return [a[0],a[1],b[0],b[1],c[0],c[1],d[0],d[1]]};
  const path=(p,dy)=>{ctx.beginPath();ctx.moveTo(p[0],p[1]+dy);ctx.bezierCurveTo(p[2],p[3]+dy,p[4],p[5]+dy,p[6],p[7]+dy)};
  // a cable: a soft glow, then a stack of fine strands, brightest in the middle
  function cable(p,col,a,n){n=n||5; ctx.save(); ctx.lineCap='round'; ctx.shadowColor=rgba(col,.8*a); ctx.shadowBlur=16; ctx.strokeStyle=rgba(col,.12*a); ctx.lineWidth=n*2.4; path(p,0); ctx.stroke(); ctx.restore();
    for(let k=0;k<n;k++){const m=k-(n-1)/2, f=1-Math.abs(m)/((n+1)/2); ctx.strokeStyle=rgba(col,(.16+.5*f)*a); ctx.lineWidth=1.1; path(p,m*2.4); ctx.stroke()} }
  // a packet running along a cable: bright head, fading tail, glow
  function comet(p,t,col,a){ if(t<=0||t>=1) return; ctx.save(); ctx.lineCap='round';
    for(let k=14;k>=1;k--){const q0=bez(p,Math.max(0,t-k*.012)), q1=bez(p,Math.max(0,t-(k-1)*.012)); ctx.strokeStyle=rgba(col,a*.8*(1-k/15)); ctx.lineWidth=3.4*(1-k/20); ctx.beginPath(); ctx.moveTo(q0[0],q0[1]); ctx.lineTo(q1[0],q1[1]); ctx.stroke()}
    const q=bez(p,t); ctx.shadowColor=rgba(col,a); ctx.shadowBlur=18; ctx.fillStyle=rgba(INK,a); ctx.beginPath(); ctx.ellipse(q[0],q[1],4.2,3,0,0,7); ctx.fill(); ctx.restore() }
  // the Depot mark as a floating scan-line object: a dim side face swept below, a bright top face, a pool of light under it
  function mark(x,y,size,a,T,boost){const q=S(x,y), sc=size/102, bob=still?0:Math.sin(T*1.25)*4, depth=Math.round(size*.2);
    let g=ctx.createRadialGradient(q[0]+6,q[1]+depth+10,0,q[0]+6,q[1]+depth+10,size*1.25); g.addColorStop(0,rgba(V,(.3+.3*boost)*a)); g.addColorStop(1,rgba(V,0)); ctx.save(); ctx.translate(0,0); ctx.scale(1,.55); ctx.translate(0,(q[1]+depth+10)*(1/.55-1)); ctx.fillStyle=g; ctx.fillRect(q[0]-size*1.5,q[1]+depth+10-size*1.5,size*3,size*3); ctx.restore();
    const face=(dx,dy)=>{ctx.save(); ctx.translate(q[0]+dx,q[1]+dy-bob); ctx.transform(1,0,KX,KY,0,0); ctx.scale(sc,sc); ctx.translate(-51,-55)};
    for(let d=depth;d>=1;d--){face(d*.3,d); ctx.fillStyle=rgba([V[0]*.5|0,V[1]*.5|0,V[2]*.5|0],(.5+.3*(1-d/depth))*a); ctx.fill(MARK); ctx.restore()}
    face(0,0); ctx.shadowColor=rgba(V,a); ctx.shadowBlur=22+26*boost; ctx.fillStyle=rgba(INK,a); ctx.fill(MARK); ctx.restore();
    return [q[0],q[1]-bob] }
  function floor(a){ctx.save(); plane(); ctx.strokeStyle=rgba([255,255,255],.035*a); ctx.lineWidth=1; const st=Math.max(28,w/22); for(let x=-w;x<2*w;x+=st){ctx.beginPath();ctx.moveTo(x,-h);ctx.lineTo(x,2*h);ctx.stroke()} for(let y=-h;y<2*h;y+=st){ctx.beginPath();ctx.moveTo(-w,y);ctx.lineTo(2*w,y);ctx.stroke()} ctx.restore()}

  // 01 — performance: slow, stuttering work on the left; through the mark it stretches into fast streaks
  function perf(T,A){const gx=w*.42, y0=h*.14, y1=h*.86, gap=Math.max(11,h/22), n=Math.floor((y1-y0)/gap), ms=Math.min(h*.36,w*.2);
    ctx.save(); plane();
    for(let i=0;i<=n;i++){const y=Math.round(y0+i*gap)+.5, col=i%4===2?SKY:i%3===1?P2:V, rate=.09+.1*hash(i), near=1-Math.abs((y-h/2)/(h*.4));
      ctx.fillStyle=rgba([255,255,255],.04*A);ctx.fillRect(-w,y,3*w,1);
      for(let k=0;k<3;k++){const u=((T*rate+hash(i*7+k)+k/3)%1+1)%1;
        if(u<.5){const q=u/.5, st=Math.floor(q*7)/7, e=Math.min(1,(q*7%1)*3.2), x=-w*.1+(gx+w*.1)*(st+e/7); ctx.fillStyle=rgba([130,130,142],(.3+.5*q)*A); ctx.fillRect(x-9,y-1.25,9,2.5)}
        else{const q=(u-.5)/.5, x=gx+(w*1.2-gx+360)*Math.pow(q,1.9), len=18+340*Math.pow(q,1.15);
          const gr=ctx.createLinearGradient(x-len,0,x,0); gr.addColorStop(0,rgba(col,0)); gr.addColorStop(1,rgba(col,(1-.45*q)*A)); ctx.fillStyle=gr; ctx.fillRect(x-len,y-1.5,len,3);
          ctx.save(); ctx.shadowColor=rgba(col,A); ctx.shadowBlur=12; ctx.fillStyle=rgba(INK,(1-.6*q)*A); ctx.fillRect(x-7,y-1.5,7,3); ctx.restore()}}}
    ctx.restore();
    mark(gx,h/2,ms,A,T,.35+.25*Math.sin(T*5));
    label('QUEUED',w*.1,h*.06,.8*A); label('SHIPPED',w*.86,h*.06,.8*A,'right') }

  // 02 — integration: five tools plug into the mark and fan back out
  const TOOLS=['GITHUB ACTIONS','DOCKER','BAZEL','GRADLE','TURBOREPO'], COLS=()=>[V,SKY,P2,SKY,V];
  function integ(T,A){const cy=h*.5, lx=w*.27, rx=w*.86, mx=w*.565, ms=Math.min(h*.34,w*.19), ys=TOOLS.map((_,i)=>h*(.14+.18*i)), C=COLS();
    const L=ys.map((y,i)=>curve(lx,y,mx-ms*.42,cy+(i-2)*ms*.1)), R=ys.map((y,i)=>curve(mx+ms*.42,cy+(i-2)*ms*.1,rx,y));
    ys.forEach((y,i)=>{cable(L[i],C[i],A); cable(R[i],C[i],A)});
    let boost=0;
    ys.forEach((y,i)=>{const ph=T*.24+i*.2+hash(i)*.07, u=(ph%1+1)%1, o=((i*2+Math.floor(ph))%5+5)%5;
      if(u<.46) comet(L[i],u/.46,C[i],A); else if(u<.54) boost=Math.max(boost,1-Math.abs(u-.5)/.04); else comet(R[o],(u-.54)/.46,C[o],A)});
    mark(mx,cy,ms,A,T,boost);
    ys.forEach((y,i)=>{pin(lx,y,A,C[i]); pin(rx,y,A,C[i]); label(TOOLS[i],lx-18,y,A,'right')});
    label('YOUR TOOLS',lx-18,h*.98,.6*A,'right'); label('YOUR COMPUTE',rx,h*.98,.6*A,'center') }

  // 03 — API-first: an engineer and an agent call the very same primitives
  const PRIMS=['BUILD','CACHE','TEST','SANDBOX','REGISTRY'], WHO=['ENGINEER','AGENT'];
  function api(T,A){const cx=w*.2, bx=w*.52, bw=w*.33, ys=PRIMS.map((_,i)=>h*(.16+.17*i)), cys=[h*.32,h*.68], beat=.6, n=Math.floor(T/beat), WC=[INK,SKY];
    const heat=PRIMS.map(()=>0), by=PRIMS.map(()=>0), live=[];
    for(let k=n-5;k<=n;k++){ if(k<0) continue; const row=(k*3)%5, who=k%2, age=T-k*beat;
      if(age<.6) live.push([who,row,age/.6]); else{const g=Math.max(0,1-(age-.6)/1.6); if(g>heat[row]){heat[row]=g;by[row]=who}} }
    WHO.forEach((_,i)=>PRIMS.forEach((_,r)=>cable(curve(cx,cys[i],bx,ys[r]),i?SKY:V,.42*A,3)));
    live.forEach(l=>comet(curve(cx,cys[l[0]],bx,ys[l[1]]),l[2],WC[l[0]],A));
    ctx.save(); plane();
    PRIMS.forEach((nm,r)=>{const y=ys[r], g=heat[r], col=by[r]?SKY:V, bh=Math.min(30,h*.09);
      ctx.fillStyle=rgba([255,255,255],.045*A); ctx.fillRect(bx,y-bh/2,bw,bh);
      for(let d=8;d>=1;d--){ctx.fillStyle=rgba([V[0]*.5|0,V[1]*.5|0,V[2]*.5|0],.1*A); ctx.fillRect(bx+d*.3,y-bh/2+d,bw,bh)}
      if(g>0){ctx.save(); ctx.shadowColor=rgba(col,g*A); ctx.shadowBlur=22; ctx.fillStyle=rgba(col,(.75*g)*A); ctx.fillRect(bx,y-bh/2,bw*Math.min(1,(1-g)*7+.12),bh); ctx.restore()}
      ctx.fillStyle=rgba(INK,(.55+.45*g)*A); ctx.fillRect(bx-4,y-bh/2,3,bh) });
    ctx.restore();
    PRIMS.forEach((nm,r)=>label(nm,bx+18,ys[r],(.6+.4*heat[r])*A,'left',true));
    WHO.forEach((nm,i)=>{pin(cx,cys[i],A,i?SKY:V); label(nm,cx,cys[i]-30,A,'center')});
    label('ONE API',bx,h*.02,.8*A) }

  const SCENES=[perf,integ,api];
  /* Contour stage, after the reference clip. Nothing here is an outline drawing: each frame a shaded greyscale picture of the object is
     painted off screen (lit faces as gradients, a soft halo behind, the next object cross-faded over the last), slow noise and a floor band
     are added to its brightness, and a pixel is lit wherever that brightness steps from one level to the next. Smooth shading turns into
     packed parallel lines that follow each face, flat areas stay empty, and the slow noise leaves a few wide rings in the background.
     The objects follow the current site: a chip carrying the Depot mark, the mark wired out to the tools around it, a cube of blocks. */
  const SL=-.32, SQ=.78, MORPH=950, LEVELS=34;
  const cHash=n=>{const x=Math.sin(n*12.9898)*43758.5453; return x-Math.floor(x)};
  function cTile(seed,r,passes){ let a=new Float32Array(65536); for(let i=0;i<65536;i++) a[i]=cHash(i+seed*7919.3);
    for(let p=0;p<passes*2;p++){ const b=new Float32Array(65536), hz=p%2===0; for(let y=0;y<256;y++) for(let x=0;x<256;x++){ let q=0; for(let k=-r;k<=r;k++) q+=hz?a[(y<<8)|((x+k)&255)]:a[(((y+k)&255)<<8)|x]; b[(y<<8)|x]=q/(2*r+1) } a=b }
    let lo=1,hi=0; for(let i=0;i<65536;i++){ if(a[i]<lo) lo=a[i]; if(a[i]>hi) hi=a[i] } for(let i=0;i<65536;i++) a[i]=(a[i]-lo)/(hi-lo); return a }
  const N1=cTile(1,11,2), N2=cTile(2,3,1);
  const cGrey=v=>{v=Math.max(0,Math.min(255,v|0));return 'rgb('+v+','+v+','+v+')'};
  const cLin=(x,x0,y0,x1,y1,a,b)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,cGrey(a));g.addColorStop(1,cGrey(b));return g};
  const cRad=(x,cx,cy,r,a,b)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,cGrey(a));g.addColorStop(1,cGrey(b));return g};
  const cGlow=(x,cx,cy,r)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');return g};
  const cRR=(x,a,b,ww,hh,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+ww,b,a+ww,b+hh,r);x.arcTo(a+ww,b+hh,a,b+hh,r);x.arcTo(a,b+hh,a,b,r);x.arcTo(a,b,a+ww,b,r);x.closePath()};
  const cMark=(x,size)=>{x.save();x.scale(size/102,size/102);x.translate(-51,-51);x.fill(MARK);x.restore()};
  const CWIRES=[]; for(const k of [-1,1]) for(const yy of [-44,-16,16,44]) CWIRES.push([[k*34,yy*.3],[k*62,yy*.3],[k*(62+Math.abs(yy)*.7),yy],[k*138,yy]]);   // straight runs with one 45-degree step, like lines on a transit map
  const cPoly=(x,p)=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1])}, cAlong=(p,u)=>{const L=[];let t=0;for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);L.push(l);t+=l} let d=u*t;for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1){const f=Math.min(1,d/L[i]);return [p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f]} d-=L[i]}};
  const cBez=(p,t)=>{const m=1-t;return [m*m*m*p[0][0]+3*m*m*t*p[1][0]+3*m*t*t*p[2][0]+t*t*t*p[3][0],m*m*m*p[0][1]+3*m*m*t*p[1][1]+3*m*t*t*p[2][1]+t*t*t*p[3][1]]};
  const cQuad=(x,p)=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<4;i++)x.lineTo(p[i][0],p[i][1]);x.closePath()};
  const CS=60, CT=20, CFX=-46, CFY=-14, CDX=33, CDY=-28;
  const cTop=(i,j)=>[CFX+i*CT+(3-j)*CDX/3,CFY+(3-j)*CDY/3], cRight=(j,k)=>[CFX+CS+j*CDX/3,CFY+k*CT+j*CDY/3], cFront=(i,j)=>[CFX+i*CT,CFY+j*CT];
  const CUBIES=[]; for(let a=0;a<3;a++) for(let b=0;b<3;b++) for(let c=0;c<3;c++) if(c===0||b===0||a===2) CUBIES.push([a,b,c]);   /* the small cubes you can see: column, row from the top, depth from the front */
  const tileQ=(f,i,j)=>[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)], faceQ=f=>[f(0,0),f(3,0),f(3,3),f(0,3)];
  const COBJ=[
    (x,P,T)=>{ /* every couple of seconds the chip is pressed like a key, and one side's pins push out and back in a quick ripple: work going out over the API */
      const TC=1.9, n=Math.floor(T/TC), u=(T%TC)/TC, side=Math.floor(hash(n*4.1+2)*4), rev=hash(n*2.3+9)<.5, ez=t=>t<0||t>1?0:Math.sin(Math.PI*t);
      const ext=(sd,i)=>sd!==side?0:7*ez((u-.08-(rev?5-i:i)*.07)/.42), pr=1.4*ez(u/.3);
      const pins=()=>{for(let i=0;i<6;i++){const o=-22.5+i*9-1.9, e0=ext(0,i), e1=ext(1,i), e2=ext(2,i), e3=ext(3,i); x.fillRect(o,-43-e0,3.8,14+e0);x.fillRect(o,29,3.8,14+e1);x.fillRect(-43-e2,o,14+e2,3.8);x.fillRect(29,o,14+e3,3.8)}};
      const a=0, pl=d=>{ P.plane(d); x.rotate(a) };
      for(let d=12;d>=1;d--){ if(d<=pr) continue; pl(d); x.fillStyle=cGrey(28+(12-d)*5); pins(); cRR(x,-30,-30,60,60,8); x.fill() }                         // the thickness of the chip
      pl(pr); x.fillStyle=cLin(x,-43,0,43,0,165,95); pins();
      x.fillStyle=cLin(x,-30,-30,30,30,95,205); cRR(x,-30,-30,60,60,8); x.fill();
      x.fillStyle=cLin(x,-21,21,21,-21,120,60); cRR(x,-21,-21,42,42,4); x.fill();
      const MS=document.documentElement.dataset.stage==='text'?42:29;   /* in Script the mark is larger, so each bar is three lines of text */ x.fillStyle=cGrey(226); cMark(x,MS);   /* lower than the lit cube tiles, so Signal shows the mark as a light lilac, not white */ x.globalCompositeOperation='darken'; x.fillStyle='rgb(255,255,70)'; cMark(x,MS); x.save(); x.scale(MS/102,MS/102); x.translate(-51,-51); x.beginPath(); x.rect(-2,55,52,21); x.clip(); x.fillStyle='rgb(255,255,40)'; x.fill(MARK); x.restore(); x.globalCompositeOperation='source-over';   /* tag the mark for Script: blue 70 on the long bars, 40 on the short one */
      },
    (x,P,T)=>{ P.plane(5,.8); x.lineCap='butt'; x.lineJoin='round'; x.strokeStyle=cGrey(78); x.lineWidth=2.2; for(const p of CWIRES){ cPoly(x,p); x.stroke() }   // flat tracks, no tubes
      x.strokeStyle=cGrey(255); x.lineWidth=2.6; CWIRES.forEach((p,k)=>{ const f=(T*.3+k*.37)%1, u=(k+(k>3?1:0))%2?f:1-f,   /* half the tracks carry work in, half carry results back out */ a=cAlong(p,Math.max(0,u-.035)), m=cAlong(p,u), b=cAlong(p,Math.min(1,u+.035)); x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(m[0],m[1]); x.lineTo(b[0],b[1]); x.stroke() });   /* a lit stretch of the line itself, running in or out */
      x.fillStyle=cGrey(150); for(const p of CWIRES) x.fillRect(p[3][0]-2.6,p[3][1]-2.6,5.2,5.2);   // square stops, like the markers elsewhere on the page
      x.globalCompositeOperation='darken'; x.lineCap='square'; x.lineWidth=12; x.strokeStyle='rgb(255,255,8)'; for(const p of CWIRES){ cPoly(x,p); x.stroke() }   // tag the connectors (blue channel 8) so Signal colours them grey, apart from the mark
      x.lineCap='butt'; x.globalCompositeOperation='source-over';
      for(let d=5;d>=-5;d--){ P.plane(d,.8); x.fillStyle=cGrey(30+(5-d)*5.4); cMark(x,66) }   // a tall mark: the tracks meet it at its base
      P.plane(-6,.8); x.fillStyle=cGrey(226); cMark(x,66) },   /* light lilac in Signal, not white, with the grain coming through */
    (x,P,T)=>{ P.flat();   /* the cube as 27 small cubes; every couple of seconds one layer turns a quarter, like a Rubik's cube */
      const pr=(X,Y,Z)=>[CFX+X*CT+Z*CDX/3, CFY+Y*CT+Z*CDY/3], V=[.55,-.467,-1], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
      const TC=2.3, tn=Math.floor(T/TC), tu=Math.min(1,(T/TC%1)/.42), ease=tu<.5?4*tu*tu*tu:1-Math.pow(-2*tu+2,3)/2;
      const ax=Math.floor(hash(tn*5.3+1)*3), ly=Math.floor(hash(tn*2.9+7)*3), th=(hash(tn*1.7+3)<.5?1:-1)*Math.PI/2*ease, co=Math.cos(th), si=Math.sin(th);
      const rot=p=>{ const q=[p[0]-1.5,p[1]-1.5,p[2]-1.5], i=(ax+1)%3, j=(ax+2)%3, r=q.slice(); r[i]=q[i]*co-q[j]*si; r[j]=q[i]*si+q[j]*co; return [r[0]+1.5,r[1]+1.5,r[2]+1.5] };
      const rotN=n=>{ const i=(ax+1)%3, j=(ax+2)%3, r=n.slice(); r[i]=n[i]*co-n[j]*si; r[j]=n[i]*si+n[j]*co; return r };
      const ga=x.globalAlpha, pn=Math.floor(T/1.15), pulse=Math.sin(Math.PI*((T/1.15)%1));
      const k1=Math.floor(hash(pn*3.7+5)*CUBIES.length), k2=(k1+1+Math.floor(hash(pn*3.7+2)*(CUBIES.length-1)))%CUBIES.length, lit=[CUBIES[k1].join(),CUBIES[k2].join()];   /* two small cubes light in turn, on every face, and turn with their layer */
      const FACES=[[[0,0,-1],[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]],[[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[[0,1,0],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],[[-1,0,0],[[0,0,0],[0,1,0],[0,1,1],[0,0,1]]],[[1,0,0],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]]];
      const groups=[[],[],[]]; for(let X=0;X<3;X++) for(let Y=0;Y<3;Y++) for(let Z=0;Z<3;Z++){ const c=[X,Y,Z]; groups[c[ax]===ly?1:c[ax]<ly?0:2].push(c) }
      const order=V[ax]>0?[0,1,2]:[2,1,0];   /* draw the slabs from the far side to the near side */
      x.strokeStyle=cGrey(0); x.lineWidth=1.3; x.lineJoin='round';
      for(const g of order){ const turning=g===1, cs=groups[g].map(c=>{ const m=turning?rot([c[0]+.5,c[1]+.5,c[2]+.5]):[c[0]+.5,c[1]+.5,c[2]+.5]; return [c,dot(m,V)] }).sort((a,b)=>a[1]-b[1]);
        for(const [c] of cs){ const on=lit.includes(c.join());
          for(const [n0,vs] of FACES){ const n=turning?rotN(n0):n0; if(dot(n,V)<=.02) continue;
            const inner=(c[0]+n0[0]>=0&&c[0]+n0[0]<3&&c[1]+n0[1]>=0&&c[1]+n0[1]<3&&c[2]+n0[2]>=0&&c[2]+n0[2]<3);   /* a face that sits inside the cube: dark, like a real cube's core */
            const pts=vs.map(o=>{ let q=[c[0]+o[0],c[1]+o[1],c[2]+o[2]]; if(turning) q=rot(q); return q }), mc=pts.reduce((a,q)=>[a[0]+q[0]/4,a[1]+q[1]/4,a[2]+q[2]/4],[0,0,0]);
            let v; if(inner) v=0; else { const wt=Math.max(0,-n[1]), wf=Math.max(0,-n[2]), wr=Math.max(0,n[0]), ws=wt+wf+wr, yy=Math.max(0,Math.min(1,mc[1]/3));
              const sh=ws?(wt*(140+60*(mc[0]+mc[2])/6)+wf*(185-115*yy)+wr*(120-85*yy))/ws:60; v=sh*Math.min(1,ws)+60*(1-Math.min(1,ws)); if(on) v+=(241-v)*pulse }
            x.fillStyle=cGrey(v); cQuad(x,pts.map(q=>pr(q[0],q[1],q[2]))); x.fill(); x.stroke() } } }
      x.globalAlpha=ga }
  ];
  const mDur=()=>MORPH;
  /* The cheetah: a side view at full gallop, drawn in greys so Script fills it with text. The spine gathers and stretches once a stride;
     the legs swing in pairs, the near pair lighter than the far pair; spots and the tail tip are darker, so their letters go dim. */
  const CHEETAH=(x,P,T)=>{ const ph=(T/.56)%1, A0=ph*Math.PI*2, A=A0+.28*Math.sin(A0*2), f=Math.cos(A);   // f = 1 gathered, -1 stretched out; the stride eases, lingering at the two extremes like a real gallop
    const bob=3.6*Math.pow(Math.abs(Math.cos(A)),1.4);                                                      // highest in the two flights (gathered and stretched), lowest as the feet strike
    P.flat(); x.scale(.83,.83); x.translate(14,-10-bob); x.rotate(-.05*Math.sin(A));                       // the body pitches: nose down as it lands on the front feet, up as the hind legs drive x.lineCap='round'; x.lineJoin='round';
    const hip=[-30+11*f,-4-5*f], sh=[26-7*f,-3-1.5*f], lg=(j,a1,a2,l1,l2,w1,w2,g)=>{ const k=[j[0]+l1*Math.sin(a1),j[1]+l1*Math.cos(a1)], e=[k[0]+l2*Math.sin(a2),k[1]+l2*Math.cos(a2)];
      x.strokeStyle=cGrey(g); x.lineWidth=w1; x.beginPath(); x.moveTo(j[0],j[1]); x.lineTo(k[0],k[1]); x.stroke(); x.lineWidth=w2; x.beginPath(); x.moveTo(k[0],k[1]); x.lineTo(e[0],e[1]); x.stroke();
      x.lineWidth=w2*1.25; x.beginPath(); x.moveTo(e[0],e[1]); x.lineTo(e[0]+3.4,e[1]+.4); x.stroke() };
    const legs=(o,g)=>{ const af=-1.05*Math.cos(A+o)-.15, bf=Math.max(0,Math.sin(A+o))*1.5, ah=1.0*Math.cos(A+o+.5)+.1, bh=Math.max(0,-Math.sin(A+o+.5))*1.3;
      lg([sh[0]-2,sh[1]+6],af,af-bf,17,18,7.5,3.6,g);                                                      // front: the wrist folds back as the leg comes forward
      lg([hip[0]+3,hip[1]+6],ah,ah+.55+bh,20,20,10,3.8,g) };                                               // hind: thigh, then the long shin below the hock
    legs(.45,92);                                                                                           // far legs first, in shadow
    x.strokeStyle=cGrey(150); x.lineWidth=3.2; x.beginPath(); x.moveTo(hip[0]-4,hip[1]-2);                 // the long tail, swinging, darker at the tip
    x.bezierCurveTo(hip[0]-24,hip[1]+2+5*f,hip[0]-42,hip[1]+10*Math.sin(A+1),hip[0]-58,hip[1]-6+8*Math.sin(A+1.6)); x.stroke();
    const g=x.createLinearGradient(0,-24,0,16); g.addColorStop(0,cGrey(236)); g.addColorStop(1,cGrey(118)); x.fillStyle=g;
    x.beginPath(); x.moveTo(hip[0]-6,hip[1]); x.bezierCurveTo(hip[0]-2,hip[1]-14-9*f,sh[0]-14,sh[1]-16+1*f,sh[0]+2,sh[1]-12);   // the back, arching as it gathers
    x.bezierCurveTo(sh[0]+12,sh[1]-10,sh[0]+12,sh[1]+12,sh[0]+2,sh[1]+16);                                  // deep chest
    x.bezierCurveTo(sh[0]-14,sh[1]+15,hip[0]+18,hip[1]+8,hip[0]+8,hip[1]+11);                               // tucked waist
    x.bezierCurveTo(hip[0]-4,hip[1]+12,hip[0]-10,hip[1]+6,hip[0]-6,hip[1]); x.fill();
    x.save(); x.translate(0,bob*.7); x.rotate(.05*Math.sin(A)*.8);                                         // the head stays almost level while the body pitches and bounces under it
    x.fillStyle=cGrey(225); x.beginPath(); x.moveTo(sh[0]-2,sh[1]-8); x.quadraticCurveTo(sh[0]+12,sh[1]-20,sh[0]+22,sh[1]-17); x.lineTo(sh[0]+20,sh[1]-7); x.quadraticCurveTo(sh[0]+10,sh[1]-1,sh[0]+4,sh[1]+4); x.fill();   // neck, low and forward
    x.beginPath(); x.ellipse(sh[0]+26,sh[1]-15,8.5,6.6,-.15,0,Math.PI*2); x.fill(); x.beginPath(); x.ellipse(sh[0]+32,sh[1]-12,4.6,3.6,0,0,Math.PI*2); x.fill();   // small round head and muzzle
    x.beginPath(); x.ellipse(sh[0]+21,sh[1]-21.5,2.4,2,0,0,Math.PI*2); x.fill();                           // ear
    x.strokeStyle=cGrey(60); x.lineWidth=1.1; x.beginPath(); x.moveTo(sh[0]+25,sh[1]-13); x.quadraticCurveTo(sh[0]+27,sh[1]-8,sh[0]+31,sh[1]-8); x.stroke(); x.restore();
    x.fillStyle=cGrey(70); for(let i=0;i<26;i++){ const u=hash(i*3.1+1), v=hash(i*7.7+2); const px=hip[0]+2+u*(sh[0]-hip[0]+4), py=hip[1]-8+v*16-(f*3)*(1-Math.abs(u-.5)*2); x.beginPath(); x.ellipse(px,py,1.5,1.3,0,0,Math.PI*2); x.fill() }   // spots

    legs(0,200);                                                                                            // near legs, in light
    x.strokeStyle=cGrey(64); x.lineWidth=1.4; for(let i=0;i<5;i++){ const y=26+i*5.5, o=((T*1.8+i*.37)%1)*200; x.beginPath(); x.moveTo(110-o,y); x.lineTo(110-o-22-i*6,y); x.stroke() }   // the ground running past
  };

  /* Build it once, never again. Run 1: the cube is printed slowly, layer by layer, from the bottom up, under a bright print head,
     with the rest of it a faint ghost. Run 2: the same cube, straight from the cache, appears whole at once. A caption says which run. */
  const PCYC=8.0, P_BUILD=2.4, P_HOLD1=4.7, P_OUT1=5.3, P_HIT=5.0, P_HOLD2=7.2, P_CHG=1.0,   /* print 25% faster again (3.2 s -> 2.4 s); everything after it moves up by the same 0.8 s */ P_CS=P_BUILD-.4;   // the charge-up starts 0.4 s before the last row prints   // a 5 s print, between the first 6 s and the 3.8 s that felt rushed
  // a smooth pyramid with a sharp tip, seen a little off-centre: a lit left face and a shadowed right face.
  // The layers come from the printing itself, not from steps, which Script turned into a layered cake.
  const PA=[0,-54], PL=[-72.9,16.4], PF=[-12.9,53.5], PR=[72.9,27.6];   /* turned 10° to the left: the front corner slides left, the lit face narrows and the shadowed face widens */   // seen from its front corner and from above: the corner is the lowest point, and the base edges climb steeply enough that each row of text only steps in a little   // a flat base: Script ends every row on a letter, so a shallow slanted base turns into big steps; the front corner shows through the shading split instead
  const HEX=[PL,PF,PR,PA], Y0=54, Y1=-54, NL=30, NLY=20;   // NLY: how many layers the print visibly pauses on
  const hexPath=x=>{ x.beginPath(); HEX.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath() };
  let capRun=null, capState=null, capPhase='';
  const EXT=y=>{ let lo=1e9, hi=-1e9; for(let i=0;i<HEX.length;i++){ const [ax,ay]=HEX[i], [bx,by]=HEX[(i+1)%HEX.length]; if((y-ay)*(y-by)>0||ay===by) continue; const xx=ax+(bx-ax)*(y-ay)/(by-ay); lo=Math.min(lo,xx); hi=Math.max(hi,xx) } return lo<hi?[lo,hi]:[0,0] };
  const PG={U:1,oy:0,rs:9,cx:0,sc:1}, BEAM={I:0,e:0}, BEAMC={c:document.createElement('canvas')}; BEAMC.x=BEAMC.c.getContext('2d');
  // the beam: when the last row prints, a shaft of smooth light shoots from the tip into the sky, with fine static in its glow, like a light over the scan lines
  const drawBeam=c=>{ if(!BEAM.I) return; const sx=Math.round(BEAM.tx!=null?BEAM.tx:(PG.cx+PG.U*PA[0])/PG.sc), sy=(PG.oy+PG.U*PA[1])/PG.sc+5, top=sy-BEAM.e*sy, H=sy-top, I=BEAM.I; if(H<2) return;
    // the site's laser, stood upright: a violet line with grain and static, a soft violet glow, and three fainter lines beside it, fading as it climbs
    c.save(); c.globalCompositeOperation='lighter';
    const fadeAt=y=>Math.pow(Math.min(1,Math.max(0,(y/sy-.42)/.4)),1.3);   // gone well before the top of the stage, so the nav never cuts it off   // fades to nothing at the top of the stage, so it never ends on a hard edge
    { const bw=24, bh=Math.ceil(sy), bc=BEAMC.c, bx=BEAMC.x; if(bc.width!==bw||bc.height!==bh){ bc.width=bw; bc.height=bh }   // its glow, made off screen so it fades smoothly upward with no bands
      bx.globalCompositeOperation='source-over'; bx.clearRect(0,0,bw,bh); let g=bx.createLinearGradient(0,0,bw,0); g.addColorStop(0,'rgba(160,51,255,0)'); g.addColorStop(.5,'rgba(160,51,255,.34)'); g.addColorStop(1,'rgba(160,51,255,0)'); bx.fillStyle=g; bx.fillRect(0,top,bw,sy-top);
      bx.globalCompositeOperation='destination-in'; g=bx.createLinearGradient(0,0,0,bh); g.addColorStop(.42,'rgba(0,0,0,0)'); g.addColorStop(.85,'rgba(0,0,0,1)'); bx.fillStyle=g; bx.fillRect(0,0,bw,bh);
      c.globalAlpha=I; c.drawImage(bc,sx-bw/2,0) }
    const LINES=[[-5,1,.35],[0,2,1],[6,1,.35]];   // centred on the tip: the main line with one faint echo on each side   // [offset, width, strength]: the main line and its fainter echoes
    for(const [ox,wd,st] of LINES) for(let y=Math.floor(top);y<sy;y++){ const f=fadeAt(y)*st*I*Math.min(1,(sy-y)/10), n=Math.random(); if(n<.03) continue;   /* and it rises out of the tip's glow, not from a hard start */   // grain: every two pixels a new brightness, a few dropped out
      const v=.55+.45*n; c.globalAlpha=Math.min(1,f*(n>.93?1.6:1)); const m=(v-.55)/.45; c.fillStyle='rgb('+Math.round(160+54*m)+','+Math.round(51+125*m)+',255)';   /* the site's violet, #a033ff, lifting to lilac on the brightest grains */ c.fillRect(sx-1+ox,y,wd,1) }
    c.globalAlpha=1; const fy=sy-6, r=c.createRadialGradient(sx,fy,0,sx,fy,26); r.addColorStop(0,'rgba(225,205,255,'+(.6*I)+')'); r.addColorStop(.35,'rgba(170,90,255,'+(.28*I)+')'); r.addColorStop(1,'rgba(160,51,255,0)'); c.fillStyle=r; c.beginPath(); c.arc(sx,fy,26,0,Math.PI*2); c.fill();   // a small flare where it leaves the tip
    c.restore() };   // set by draw each frame: units per pixel and where the rows of text fall, so each printed layer is exactly one row of text
  const layers=()=>{ const h=PG.rs/PG.U, out=[]; for(let r=Math.floor((Y1*PG.U+PG.oy)/PG.rs)-1;r<=Math.ceil((Y0*PG.U+PG.oy)/PG.rs)+1;r++){ const y=(r*PG.rs-PG.oy)/PG.U; const [l,rr]=EXT(Math.max(Y1+.01,Math.min(Y0-.01,y))); if(y<Y1-h*.5||y>Y0+h*.5||rr-l<.5) continue; out.push([y-h/2,y+h/2,l-2,rr+2]) } return out.reverse() };   // bottom row first: [top, bottom, left, right]
  let PSTART=null; const PRINT=(x,P,T,CUBE)=>{ if(PSTART===null||T<PSTART) PSTART=T; const u=still?P_HOLD2-.01:Math.min(T-PSTART,P_HOLD2-.01), ga=x.globalAlpha;   // plays once, from when the hero is first drawn, then holds on the finished pyramid with its beam lit
    let phase, a=1, lf=0, li=0; const LY=layers(), NL2=LY.length, CUM=[0]; LY.forEach((q,i)=>CUM.push(CUM[i]+(q[3]-q[2])*.5+45));   /* each row's time is mostly fixed, a little longer for wider rows, so the climb keeps an even pace instead of rushing at the narrow top */
    if(u<P_BUILD){ phase='build'; const sd=u/P_BUILD*CUM[NL2]; while(li<NL2-1&&CUM[li+1]<=sd) li++; lf=Math.min(1,(sd-CUM[li])/(CUM[li+1]-CUM[li])) }   // one row of text per pass: the nozzle lays each row in a single sweep, back and forth, at one steady speed
    else if(u<P_HIT){ phase='built' }                                                                      // the finished pyramid stays: it never vanishes after printing
    else if(u<P_HOLD2){ phase='hit' }                                                                      // run 2: served from cache, shown by a quick flash across the whole pyramid at once
    else { phase='hit'; a=Math.max(0,1-(u-P_HOLD2)/(PCYC-P_HOLD2)) }
    if(phase!==capPhase){ capPhase=phase; setCap(phase) }
    if(a<=0) return;
    if(phase==='build'&&NL2){
      const [yt,ybb,ll,lr]=LY[li], dir=li%2, hx=dir?lr-(lr-ll)*lf:ll+(lr-ll)*lf;   // the row being laid, and where the nozzle is on it
      const done=(xx)=>{ if(dir) xx.rect(hx,yt,120-hx,ybb-yt); else xx.rect(-120,yt,hx+120,ybb-yt) };
      x.save(); P.flat(); x.beginPath(); x.rect(-120,ybb,240,200); done(x); x.clip(); x.globalAlpha=ga*a; CUBE(x,P,0); x.restore();   // what is printed so far: the rows below, and this row up to the nozzle; nothing shows ahead of it
      x.save(); P.flat(); x.beginPath(); x.moveTo(PA[0],PA[1]); x.lineTo(PL[0],PL[1]); x.lineTo(PF[0],PF[1]); x.closePath(); x.clip(); x.beginPath(); done(x); x.clip();   // on the lit face only, the freshly laid stretch glows hot just behind the nozzle
      { const g=x.createLinearGradient(hx,0,hx+(dir?40:-40),0); g.addColorStop(0,'rgba(255,255,255,.5)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.globalAlpha=ga*a; x.fillStyle=g; x.fillRect(-120,yt,240,ybb-yt) } x.restore();
      x.save(); P.flat(); hexPath(x); x.clip(); x.globalAlpha=ga*a; x.fillStyle=cGrey(255); x.fillRect(hx-2,yt,4,ybb-yt); x.restore() }   // the nozzle: one bright point on that row
    else { x.save(); P.flat(); x.globalAlpha=ga*a; CUBE(x,P,0);
      x.restore() }
    { const c=(u-P_CS)/P_CHG; if(c>=0&&c<1.3){ x.save(); P.flat(); const e=Math.min(1,c), ef=.75*e+.25*e*e*(3-2*e), yf=Y0+6-(Y0-Y1+10)*ef, fade=c<1?1:1-(c-1)/.3;   // the charge-up: one even wave of light climbs from base to tip at a steady pace, then fires the beam
      hexPath(x); x.clip(); x.globalAlpha=ga*a*fade; const T2=24, g=x.createLinearGradient(0,yf-3,0,yf+T2); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(3/(T2+3),'rgba(255,255,255,.7)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(-120,yf-3,240,T2+3); x.restore() } }   // a bright front with a soft tail of fixed length, so every row lights and settles the same way   // the flash: all of it at once, fading in 0.7 s
    BEAM.I=0; if(u>=P_CS+P_CHG*.92){ const k=Math.min(1,Math.max(0,u-P_CS-P_CHG)/.6), pulse=phase==='hit'?Math.max(0,1-(u-P_HIT)/.8):0; BEAM.e=1-Math.pow(1-k,3); BEAM.I=a*(.8+.2*Math.max(1-k,pulse)) }   // the beam is drawn as real light over the text, not as text: see drawBeam
    x.globalAlpha=ga };
  let capBox=null;
  function setCap(phase){ if(!capRun) return; capBox.classList.toggle('busy',phase==='build');   // the spinner turns only while it builds
    if(phase==='build'){ capRun.textContent='Run 1'; capState.textContent='Building, layer by layer'; capState.className='' }
    else if(phase==='built'){ capRun.textContent='Run 1'; capState.textContent='Built · cached'; capState.className='' }
    else if(phase==='hit'){ capRun.textContent='Run 2'; capState.textContent='From cache · instant'; capState.className='hit' } }
  { const c=document.createElement('p'); c.className='chcap mono'; c.innerHTML='<span></span><i class="spin" aria-hidden="true"></i><b></b>'; sec.appendChild(c); capBox=c; capRun=c.firstChild; capState=c.lastChild; setCap('build') }
  { const PYR=(x,P)=>{ P.flat();
      const F=(pts,g)=>{ x.fillStyle=g; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill() };
      F([PA,PL,PF],cLin(x,0,-54,0,54,236,214));     // the left face, in the light: a flat face under one light is nearly even, so only a faint falloff toward the ground
      F([PA,PF,PR],cLin(x,0,-54,0,54,128,112));     // the right face, in shadow, just as even, but bright enough to read as half of the same pyramid
      // fade each face into the dark along its base edge, so the row ends there (where Script steps) melt away instead of showing as a staircase
      const fadeEdge=(face,p,q)=>{ const dx=q[0]-p[0], dy=q[1]-p[1], L=Math.hypot(dx,dy); let nx=-dy/L, ny=dx/L; if(ny>0){ nx=-nx; ny=-ny }   // the normal pointing up, into the face
        const mx=(p[0]+q[0])/2, my=(p[1]+q[1])/2, W=7, g=x.createLinearGradient(mx,my,mx+nx*W,my+ny*W);
        g.addColorStop(0,'rgba(0,0,0,.7)'); g.addColorStop(.5,'rgba(0,0,0,.25)'); g.addColorStop(1,'rgba(0,0,0,0)');
        x.save(); x.beginPath(); face.forEach((pt,i)=>i?x.lineTo(pt[0],pt[1]):x.moveTo(pt[0],pt[1])); x.closePath(); x.clip(); x.fillStyle=g; x.fillRect(-90,-70,180,140); x.restore() };
      /* edge fade turned off at Gary's request: fadeEdge([PA,PL,PF],PL,PF); fadeEdge([PA,PF,PR],PF,PR) */ };       // the right face, in shadow
  COBJ[2]=(x,P,T)=>PRINT(x,P,T,(xx,PP)=>PYR(xx,PP)) }   // the Cache hero prints a stepped pyramid: built once, still standing

  const TXT='build it once and never again. every target is stored by its inputs so the next run on any machine pulls it straight from the cache. bazel go gradle turborepo nx sccache pants moonrepo maven. '; 
  const WORDS=[...new Set(TXT.replace(/[.,]/g,'').split(' ').filter(Boolean))];   /* the words of the text, for the thin parts */
  const cEase=t=>1-Math.pow(1-t,3);   // starts at once, settles softly
  const lc=document.createElement('canvas'), lx=lc.getContext('2d',{willReadFrequently:true}), off=document.createElement('canvas'), octx=off.getContext('2d');
  let RW=0, RH=0, img=null, qb=null, lastD=0, prev=0, grainT=null, hotI=null;
  function draw(now){ if(!still&&now-lastD<(prev!==step&&now-t0<mDur()?15:document.documentElement.dataset.stage==='text'?24:48)) return; /* every frame while one object turns into the next */ lastD=now; if(!fit()) return;
    const sc=w>1280?1280/w:1, rw=Math.max(2,Math.round(w*sc)), rh=Math.max(2,Math.round(h*sc));
    if(rw!==RW||rh!==RH){ RW=rw; RH=rh; lc.width=off.width=RW; lc.height=off.height=RH; img=octx.createImageData(RW,RH); hotI=null; qb=new Int16Array(RW*RH) }
    const T=still?3.1:now/1000, mr=still||prev===step?1:Math.min(1,(now-t0)/mDur()), m=cEase(mr), tr=document.documentElement.dataset.morph||'wipe', tb=tr==='fade'?Math.sin(Math.PI*m):0;
    const Z=+(sec.dataset.zoom||1), U=Math.min(RH*.92,RW*.36)/100*.9*Z, cx=RW*(+(sec.dataset.cx||.5)), cy=RH*(+(sec.dataset.cy||.5))+(+(sec.dataset.dy||0))*sc;
    { const cp=sec.querySelector('.chcap'), cv=sec.querySelector('canvas'); if(cp&&cv){ const cr=cv.getBoundingClientRect(), br=sec.getBoundingClientRect(), S=([px,py])=>[(cx+U*px)/sc+cr.left-br.left,(cy+U*2+U*py)/sc+cr.top-br.top], [fx,fy]=S(PF), [rx,ry]=S(PR), h=cp.offsetHeight, k=cp.children;
      if(k.length){ const w=k[k.length-1].getBoundingClientRect().right-k[0].getBoundingClientRect().left; cp._w=Math.max(cp._w||0,w) }   // sized for the longest caption, so it never jumps between runs
      const xl=br.width-(cp._w||0), GAP=80, room=xl-GAP-fx, yMin=room<=0?fy+14:fy-room*(fy-ry)/(rx-fx), yt=Math.max(fy-h,yMin);   // keep 80 px clear of the right face edge: the faint row ends run past it
      cp.style.transform='translateY('+yt.toFixed(1)+'px)' } }   /* tucked under the right face: the caption's bottom sits level with the pyramid's bottom corner, right-aligned in the empty space below the sloping edge */ PG.U=U; PG.oy=cy+U*2; PG.rs=9*sc; PG.cx=cx; PG.sc=sc;   /* the CI hero shows the cube larger, set a little left and up */
    const mkP=s=>({plane(d,k){k=(k||1)*s;lx.setTransform(1,0,0,1,0,0);lx.translate(cx,cy+d*U*k);lx.transform(1,0,SL,SQ,0,0);lx.scale(U*k,U*k)}, flat(){lx.setTransform(U*s,0,0,U*s,cx,cy+U*2*s)}}), P=mkP(1);
    lx.setTransform(1,0,0,1,0,0); lx.globalAlpha=1; lx.globalCompositeOperation='source-over'; lx.fillStyle='#000'; lx.fillRect(0,0,RW,RH);
    const grab=()=>lx.getImageData(0,0,RW,RH).data, blank=()=>{ lx.setTransform(1,0,0,1,0,0); lx.globalAlpha=1; lx.globalCompositeOperation='source-over'; lx.fillStyle='#000'; lx.fillRect(0,0,RW,RH) }; let L;
    if(mr<1&&tr==='wipe'){                                                                                                                 // wipe through static: a band of noise crosses the stage; behind it the next object, ahead of it the last
      COBJ[2-prev](lx,P,T); L=grab(); blank(); COBJ[2-step](lx,P,T); const N=grab(), B=.11, e=mr*(1+2*B)-B;
      for(let y=0;y<RH;y++){ const jr=(Math.random()-.5)*RW*.035, o0=y*RW*4;                                                               // each row slips sideways by its own amount inside the band
        for(let x=0;x<RW;x++){ const sg=e-x/RW, o=o0+x*4; if(sg<=-B) break; if(sg>=B){ L[o]=N[o]; L[o+2]=N[o+2]; continue }
          const t=(sg+B)/(2*B), k=Math.sin(Math.PI*t), xs=Math.max(0,Math.min(RW-1,(x+jr*k)|0)), q=o0+xs*4, S=Math.random()<t?N:L; let v=S[q], g=S[q+2];
          if(Math.random()<.45*k){ if(v>18) v*=Math.random(); else if(Math.random()<.05){ v=90+Math.random()*120; g=255 } }                // the picture breaks up, and a few specks fly loose
          L[o]=v; L[o+2]=g } } }
    else { if(m<1){ lx.globalAlpha=1-Math.min(1,m*1.5); COBJ[2-prev](lx,mkP(1+.12*m),T) } lx.globalAlpha=m; COBJ[2-step](lx,m<1?mkP(.86+.14*m):P,T); L=grab() }   // fade: the old one swells and clears early, the new one grows into place. Reasons run cube, wires, chip
    const fl=RH*.9, a1=T*2.2, a2=T*1.3, c1=T*4, c2=T*2.5, gr=still?0:1;
    const mode=document.documentElement.dataset.stage;
    if(mode==='type'||mode==='static'){                                                                                                    // the same shaded picture, set as characters: the brighter the face, the heavier the glyph
      const CW=6.6, CH=11, RAMP=" .·:-=+*x#%@", n=RAMP.length-1, stat=mode==='static', hot=[], cut=[]; ctx.clearRect(0,0,w,h); ctx.font='11px ui-monospace,SFMono-Regular,Menlo,monospace'; ctx.textBaseline='top';
      if(stat){ const d=img.data, e=(hotI||(hotI=octx.createImageData(RW,RH))).data;                                                       // static: the object itself, smooth, as a mask for the purple static; its brightest parts go to a white layer
        const hx=c=>{octx.fillStyle='#000'; octx.fillStyle=c; const n=parseInt(octx.fillStyle.slice(1),16); return [n>>16,n>>8&255,n&255]}, cs=getComputedStyle(document.documentElement), VI=hx(cs.getPropertyValue('--violet').trim()||'#a033ff'), BL=hx(cs.getPropertyValue('--blue').trim()||'#00aaff'), SV=[107,107,115], IN=hx(cs.getPropertyValue('--btn').trim()||'#6e3ff2');   // connectors: brand blue, soft violet, CTA indigo
        for(let i=0,j=0;i<RW*RH;i++,j+=4){ const v=L[j], t=L[j+2], c=v<24||t>19?BL:SV;   /* the objects themselves in Depot blue; the plain tracks stay grey */ d[j]=c[0]; d[j+1]=c[1]; d[j+2]=c[2]; d[j+3]=v<18?0:Math.min(255,95+v*.62); e[j]=INK[0]; e[j+1]=INK[1]; e[j+2]=INK[2]; e[j+3]=v<=212?0:Math.min(255,(v-212)*7) }   // white fades in over the purple, so a lit block fills whole and edges stay soft
        octx.putImageData(img,0,0); ctx.imageSmoothingEnabled=true; ctx.drawImage(off,0,0,w,h) }
      for(let gy=0;gy*CH<h;gy++){ const jolt=stat&&gr&&Math.random()<.035?((Math.random()*5|0)-2)*CW:0;                                    // static: now and then a whole row slips sideways
        for(let gx=0;gx*CW<w;gx++){ const px=Math.min(RW-1,((gx+.5)*CW*sc)|0), py=Math.min(RH-1,((gy+.5)*CH*sc)|0); let l=L[(py*RW+px)*4]/255; if(l<.07) continue;
          l+=.07*Math.sin((px*.9+py*1.7)*.021-T*1.9)+(Math.random()-.5)*gr*(.05+tb*.3+(stat?.1:0)); l=Math.max(0,Math.min(1,l)); let k=Math.round(l*n); if(!k) continue;
          if(stat&&gr&&Math.random()<.05) k=1+(Math.random()*n|0);                                                                          // and a few characters are always wrong
          if(stat){             if(l<.5&&n-k>0) cut.push(RAMP[n-k],gx*CW+jolt,gy*CH); continue }                                                        // static: characters only eat into the shadow sides
          ctx.fillStyle='rgba('+INK[0]+','+INK[1]+','+INK[2]+','+(stat?.55+.45*l:.38+.62*l).toFixed(2)+')'; ctx.fillText(RAMP[k],gx*CW+jolt,gy*CH) } }
      if(stat){ if(!grainT){ grainT=document.createElement('canvas'); grainT.width=grainT.height=128; const g=grainT.getContext('2d'), im=g.createImageData(128,128);            // the page's static: brand purple under a pale speckle that jumps every frame
          for(let y=0;y<128;y++){ const band=Math.random()<.12?.35:0; let run=0; for(let x=0;x<128;x++){ const o=(y*128+x)*4; if(!run&&Math.random()<.006) run=3+(Math.random()*7|0);   /* purple sprinkles on the blue: single flecks plus short horizontal streaks, like the blue progress bar */ if(run||Math.random()<.018){ if(run) run--; im.data[o]=160; im.data[o+1]=51; im.data[o+2]=255; im.data[o+3]=(Math.random()*.4+.6)*255; continue } const a=Math.random()<.22+band*.6?Math.random()*.6+.12:0; im.data[o]=232; im.data[o+1]=246; im.data[o+2]=255; im.data[o+3]=a*255 } } g.putImageData(im,0,0) }
        ctx.globalCompositeOperation='source-atop';
        const ox=gr?Math.random()*128|0:0, oy=gr?Math.random()*128|0:0; ctx.save(); ctx.translate(-ox,-oy); ctx.fillStyle=ctx.createPattern(grainT,'repeat'); ctx.globalAlpha=.8; ctx.fillRect(0,0,w+128,h+128); ctx.restore();
        ctx.globalCompositeOperation='destination-out'; ctx.fillStyle='rgba(0,0,0,.75)'; for(let q=0;q<cut.length;q+=3) ctx.fillText(cut[q],cut[q+1],cut[q+2]);
        ctx.globalCompositeOperation='source-over'; ctx.fillStyle='rgb('+INK+')';         octx.putImageData(hotI,0,0); ctx.drawImage(off,0,0,w,h) }                // the brightest points are solid white
      return }
    if(mode==='text'){                                                                                                                     // text: the object drawn as rows of small type, like contour lines; each row lifts where the face is bright, so the rows bend over the form
      const CW=3.5, RS=9, F=5.6; ctx.clearRect(0,0,w,h); ctx.font=F+'px ui-monospace,SFMono-Regular,Menlo,monospace'; ctx.textBaseline='middle';
      const NB=16, B=Array.from({length:NB},()=>[]), al=B.map((_,i)=>.16+.84*Math.pow(i/(NB-1),1.2)),   /* sixteen even steps of brightness, so the light changes smoothly */ ip=0, fp=0, cyc=(T/7)%1, wy=gr?(cyc*cyc*(3-2*cyc))*(w+h+600)-300:-1e4;   /* the text stays put; a broad, soft light drifts diagonally across the form, easing in and out, every seven seconds */
      const isMk=k=>L[k]>150&&L[k+2]>=30&&L[k+2]<=80, BARS=[];   /* per text column: the centre of each bar of the Depot mark, and whether it is the short bar */
      for(let c=0;c*CW<w;c++){ const px=Math.min(RW-1,(c*CW*sc)|0), runs=[]; let t=-1, sh=0; for(let y=0;y<=RH;y++){ const k=(y*RW+px)*4, on=y<RH&&isMk(k); if(on){ if(t<0){t=y;sh=0} if(L[k+2]<55) sh++ } else if(t>=0){ runs.push([(t+y-1)/2/sc, sh>(y-t)/2]); t=-1 } } BARS.push(runs) }
      const RX={}; for(let r=0;r*RS<h+RS*2;r++){ const y0=r*RS, ln=TXT.length, st=r*53+ip; let lastLift=0, lastB=0; const cells=[];
        for(let c=0;c*CW<w;c++){ const x=c*CW-fp; if(x<0) continue; const px=Math.min(RW-1,(x*sc)|0), py=Math.min(RH-1,(y0*sc)|0); let l0=L[(py*RW+px)*4]/255, edge=false; const ea=L[(py*RW+Math.max(0,px-2))*4], eb=L[(py*RW+Math.min(RW-1,px+2))*4]; if(l0>=.07&&Math.min(ea,eb)<18&&l0*255<Math.max(ea,eb)*.9){ l0=Math.max(ea,eb)/255; edge=true }   /* a letter on the soft outer edge takes the light and lift of its face, so no dim letter hangs off the outline */ let vy=py, vm=l0*255; if(l0<.07){ let up=0, dn=0; for(let d=-7;d<=7;d++){ const q=Math.min(RH-1,Math.max(0,py+d)), v=L[(q*RW+px)*4]; if(d<0) up=Math.max(up,v); if(d>0) dn=Math.max(dn,v); if(v>vm){vm=v;vy=q} } if(Math.min(up,dn)<18) vm=0 }   /* a row that lands on a thin seam between faces borrows the face just beside it, so no row goes missing and the gaps stay even */
          const ix=st+c, ch=TXT[ix%ln], ok=vm>=18, seam=l0<.07, l=seam?vm/255*.12:l0,   /* a row on a gap between faces is kept but very faint, so the gaps read as even dark lines; upright gaps stay empty columns */ o=vy*RW*4, ls=edge?l0:(L[o+Math.max(0,px-3)*4]+L[o+px*4]*2+L[o+Math.min(RW-1,px+3)*4])/1020, gl=0;   /* no drifting light on this hero: it brightened the shadowed face as it passed, so each face now keeps one steady shade */
          const mk=ok&&BARS[c]&&BARS[c].some(([yc,sh])=>{ const q=yc/RS; return sh?(r===Math.floor(q-.5)||r===Math.floor(q-.5)+1):Math.abs(r-Math.round(q))<=1 }), inMk=ok&&isMk((py*RW+px)*4);   /* long bars: three bright lines, the short bar: two; inside the mark letters keep the line of the text beside them */
          cells.push({x,ch,ix,ok,seam,v:Math.min(1,l*.92+gl),f:l,lift:ls*RS*.6,mk,inMk}) }
        const runs=[]; for(let i=0;i<cells.length;){ if(!cells[i].ok){ i++; continue } let j=i; while(j<cells.length&&cells[j].ok) j++; for(let k=i;k<j;k++) cells[k].run=j-i; if(j-i>2){ for(const [e,n] of [[i,i+1],[j-1,j-2]]){ cells[e].lift=cells[n].lift; cells[e].v=Math.max(cells[e].v,cells[n].v) } }   /* the first and last letter of a row sit on the same line as their neighbours */ runs.push([i,j]); i=j }   /* how wide the object is where each letter sits */
        // Words, not letters, for the light: no letter is ever dropped, and each stretch of a word on one face takes one brightness
        for(let i=0;i<cells.length;){ if(cells[i].ch===' '){ i++; continue } let j=i; while(j<cells.length&&cells[j].ch!==' ') j++; let wd=cells.slice(i,j); i=j;
          const inn=wd.reduce((n,q)=>n+(q.ok?1:0),0); if(!inn) continue; wd=wd.filter(q=>q.ok); for(const q of wd){ const a=RX[y0]; if(a){ a[0]=Math.min(a[0],q.x); a[1]=Math.max(a[1],q.x) } else RX[y0]=[q.x,q.x] }   /* the outline stays exact: only letters on the object are set, so the shape stays clean */
          if((((wd[0].ix*2654435761+r*40503)>>>0)%1000)/1000<tb*.3) continue;   /* while one object changes into the next, whole words drop out, never single letters */
          /* letters on a gap between faces keep their own faint light, so every gap shows */
          // one brightness per stretch of a word; a word only splits where it crosses a real edge between faces, so faces stay crisp but the light stops flickering letter by letter
          let s0=0; const seg=(a,b)=>{ let m=0, n=0; for(let k=a;k<b;k++) if(!wd[k].mk&&!wd[k].inMk){ m+=wd[k].v; n++ } const lv=n?Math.min(NB-1,(m/n*(NB-1)+.5)|0):0;
              for(let k=a;k<b;k++){ const q=wd[k]; if(q.mk){ B[NB-1].push(q.ch,q.x,y0-lastLift); continue } if(q.inMk){ B[lastB].push(q.ch,q.x,y0-lastLift); continue } lastLift=q.lift; lastB=lv; B[lv].push(q.ch,q.x,y0-q.lift) } };
          for(let k=1;k<=wd.length;k++){ if(k===wd.length||Math.abs(wd[k].f-wd[k-1].f)>.1||(wd[k].mk||wd[k].inMk)!==(wd[k-1].mk||wd[k-1].inMk)){ seg(s0,k); s0=k } } } }
      /* Colour, as on the home page: violet in the shadows, lilac in the mid tones, white only on the brightest letters, and a few fixed sky letters on the lit faces */
      const SKY=[0,170,255], fk=(x,y)=>{ const n=Math.sin(Math.round(x/3.5)*12.9898+Math.round(y/9)*78.233)*43758.5453; return n-Math.floor(n) };
      const ramp=t=>{ const st=[[0,[124,66,226]],[.45,[168,96,255]],[.75,[214,176,255]],[1,INK]];   /* violet in the shadows, lilac in the mid tones, white on the brightest letters */ let k=0; while(k<st.length-2&&t>st[k+1][0]) k++; const [t0,c0]=st[k], [t1,c1]=st[k+1], u=Math.max(0,Math.min(1,(t-t0)/(t1-t0))); return c0.map((v,j)=>Math.round(v+(c1[j]-v)*u)) };
      for(let i=0;i<NB;i++){ const q=B[i]; if(!q.length) continue; const base='rgba('+ramp(i/(NB-1)).join(',')+','+al[i]+')', sky='rgba('+SKY.join(',')+','+Math.min(1,al[i]*1.15)+')';
        for(let u=0;u<q.length;u+=3){ ctx.fillStyle=(i>=5&&fk(q[u+1],q[u+2])<.07)?sky:base; ctx.fillText(q[u],q[u+1],q[u+2]) } }
      { const ks=Object.keys(RX).map(Number).sort((a,b)=>a-b).slice(0,2); BEAM.tx=ks.length?ks.reduce((m,k)=>m+(RX[k][0]+RX[k][1]+CW)/2,0)/ks.length:null }   // the tip as it is actually drawn: the middle of the top two rows of letters
      drawBeam(ctx);
      return }
    for(let y=0;y<RH;y++){ const o=y*RW;
      for(let x=0;x<RW;x++){ const l=L[(o+x)*4]/255, lit=l>.24?1:0;
        const bg=N1[(((y*.2+a2)&255)<<8)|((x*.2+a1)&255)], tx=N2[(((y*.5+c2)&255)<<8)|((x*.3-c1)&255)]-.5, rnd=(Math.random()-.5)*gr;
        let V=l*LEVELS+lit*(bg*3+tx*(.75+tb*5)+rnd*(.13+tb*.6))+lit*.9*Math.sin((x*.9+y*1.7)*.021-T*1.9);                        // the last term keeps the lines on the object slowly travelling
        qb[o+x]=Math.floor(V) } }
    const d=img.data;
    for(let y=0;y<RH;y++) for(let x=0;x<RW;x++){ const i=y*RW+x, q=qb[i], on=(y>0&&q!==qb[i-RW])||(x>0&&q!==qb[i-1]), j=i*4; d[j]=INK[0]; d[j+1]=INK[1]; d[j+2]=INK[2]; d[j+3]=on?238:0 }
    octx.putImageData(img,0,0); ctx.clearRect(0,0,w,h); ctx.imageSmoothingEnabled=sc<1; ctx.drawImage(off,0,0,w,h) }
  function rail(p){const li=items[step].parentNode; fill.style.left=li.offsetLeft+'px'; fill.style.top=li.offsetTop+'px'; fill.style.width=(p*li.offsetWidth)+'px'}
  function show(i){ prev=step;
    step=i; t0=performance.now(); items.forEach((b,j)=>{b.classList.toggle('on',j===i); b.setAttribute('aria-pressed',j===i)}); rail(still?1:0)}
  items.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  function tick(now){ if(seen&&!document.hidden){ const p=(now-t0)/STEP; if(!still&&p>=1) show((step+1)%items.length); else {if(!still) rail(Math.min(1,p)); draw(now)} } if(!still) requestAnimationFrame(tick) }
  if('IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>{const v=e.isIntersecting; if(v&&!seen) t0=performance.now(); seen=v; if(still&&v) draw(performance.now())}),{threshold:.15}).observe(sec); else seen=true;
  addEventListener('resize',()=>{rail(still?1:Math.min(1,(performance.now()-t0)/STEP)); if(still) draw(performance.now())});
  show(0); if(still){items.forEach((b,i)=>b.addEventListener('click',()=>draw(performance.now())))} else requestAnimationFrame(tick);
})();
