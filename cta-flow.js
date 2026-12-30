/* One drawing behind the last two sections, so the "Learn more" cards and "Start building" read as a single ending.
   CTAFLOW.start(kind, cards, cta) draws it and returns a function that removes it. Kinds: contours, tracks, scan, threads, tide, lanes, mark. */
window.CTAFLOW=(function(){
  const cl=v=>Math.max(0,Math.min(1,v)), ease=v=>{ v=cl(v); return v*v*(3-2*v) }, mix=(a,b,t)=>a+(b-a)*t, hash=n=>{ const s=Math.sin(n*127.1+311.7)*43758.5453; return s-Math.floor(s) };
  const COL=['120,72,236','160,90,255','226,214,255','0,166,248','150,46,255'], NA=12;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches, hold=new URLSearchParams(location.search).get('hold');
  const grain=(()=>{ const t=document.createElement('canvas'); t.width=t.height=128; const g=t.getContext('2d'), im=g.createImageData(128,128), V=[[122,60,255],[160,51,255],[150,90,240]]; for(let k=0;k<16384;k++) im.data.set(Math.random()<.24?[...V[Math.random()*3|0],150+Math.random()*105]:[0,0,0,Math.random()<.3?Math.random()*130:0],k*4); g.putImageData(im,0,0); return t })();

  /* live settings, 1 = as designed. The CTA BG controls in the Options panel change these. */
  const opt={bright:1,lines:1,speed:1,cursor:true}; let redraw=null;
  function start(kind,cards,cta){
    const host=cta.parentElement, stage=document.createElement('div'), cv=document.createElement('canvas'), c=cv.getContext('2d'), keep=[host,cards,cta].map(e=>e.style.cssText);
    host.style.position='relative'; for(const e of [cards,cta]){ e.style.position='relative'; e.style.zIndex=1 }
    if(kind==='lanes') cta.style.setProperty('padding-top',(innerWidth>1000?104:innerWidth>600?84:66)+'px','important');   // more room above the headline, so the lanes run deeper
    stage.setAttribute('aria-hidden','true'); stage.style.cssText='position:absolute;left:0;right:0;overflow:hidden;pointer-events:none;z-index:0'; cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block'; stage.appendChild(cv); host.insertBefore(stage,cards);
    let rise=0,W=0,H=0,D=1,raf=0,vis=false,last=0,age=0,clock=0,gT=0,gx=0,gy=0,pat=null,wr={l:0,r:0},cb=0,ct=0,cr=[],lab=null,tx=0,ty=0,rx=1,ry=1,B=[];
    const mp={x:0,y:0,tx:0,ty:0,a:0,ta:0};
    const move=e=>{ if(e.pointerType==='touch') return; const r=stage.getBoundingClientRect(); mp.tx=e.clientX-r.left; mp.ty=e.clientY-r.top; if(mp.a<.05){ mp.x=mp.tx; mp.y=mp.ty } mp.ta=mp.ty>0&&mp.ty<H?1:0 }, leave=()=>{ mp.ta=0 };
    if((kind==='contours'||kind==='lanes'||kind==='scan')&&!still){ addEventListener('pointermove',move,{passive:true}); document.addEventListener('pointerleave',leave) }
    const put=(x1,y1,x2,y2,a,k,w)=>{ a=Math.min(1,a*opt.bright); if(a<.025) return; const key=(w||0)*100+k*NA+Math.min(NA-1,a*NA|0); (B[key]||(B[key]=[])).push(x1,y1,x2,y2) };
    const flush=()=>{ B.forEach((q,k0)=>{ const key=k0%100; c.lineWidth=k0>=100?1.5:.9; c.strokeStyle=`rgba(${COL[key/NA|0]},${(key%NA+.5)/NA})`; c.beginPath(); for(let j=0;j<q.length;j+=4){ c.moveTo(q[j],q[j+1]); c.lineTo(q[j+2],q[j+3]) } c.stroke() }); B=[] };
    /* light keeps passing down from the cards to the call to action */
    const pass=(y,t)=>{ const p=((t/7.5)%1)*1.7-.35; return Math.exp(-Math.pow((y/H-p)/.13,2)) };

    function size(){ const h0=host.getBoundingClientRect(), a=cards.getBoundingClientRect(), b=cta.getBoundingClientRect(); let low=0; if(kind==='scan'){ const fl=document.querySelector('footer .fline'), lg=document.querySelector('footer .flogo'); if(lg&&(!fl||getComputedStyle(fl).visibility==='hidden')) low=Math.max(0,lg.getBoundingClientRect().top-b.bottom-26) }   // with no divider, the lines run on into the space above the footer
      stage.style.top=(a.top-h0.top)+'px'; stage.style.height=(b.bottom-a.top+low)+'px';
      W=stage.clientWidth; H=b.bottom-a.top+low; D=kind==='tracks'?Math.min(2,devicePixelRatio||1,Math.max(1,Math.sqrt(7e6/(W*H)))):Math.min(W>1000?1.5:2,devicePixelRatio||1); cv.width=Math.round(W*D); cv.height=Math.round(H*D); pat=null;
      const L=h0.left, Y=a.top, rc=[...cards.querySelectorAll('.rc')].map(e=>e.getBoundingClientRect()), w=cards.querySelector('.wrap'), ws=getComputedStyle(w), wb=w.getBoundingClientRect(); wr={l:wb.left-L+parseFloat(ws.paddingLeft),r:wb.right-L-parseFloat(ws.paddingRight)}; ct=Math.min(...rc.map(r=>r.top))-Y; cb=Math.max(...rc.map(r=>r.bottom))-Y; cr=rc.map(r=>[r.left-L,r.right-L]);
      if(cr.length<3||cr.some(r=>Math.abs(r[0]-cr[0][0])<4&&r!==cr[0])){ const w3=(wr.r-wr.l)/3; cr=[0,1,2].map(i=>[wr.l+i*w3+3,wr.l+(i+1)*w3-3]) }   // stacked cards: share the width between the three lanes
      const lb=cards.querySelector('h2').getBoundingClientRect(); lab=[lb.left-L,lb.top-Y,Math.min(lb.width,420),lb.height];
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; const rg=document.createRange(); cta.querySelectorAll('h2,.btn,.endnote').forEach(e=>{ rg.selectNodeContents(e); for(const r of e.matches('.btn')?[e.getBoundingClientRect()]:rg.getClientRects()){ x0=Math.min(x0,r.left-L); x1=Math.max(x1,r.right-L); y0=Math.min(y0,r.top-Y); y1=Math.max(y1,r.bottom-Y) } });
      tx=(x0+x1)/2; ty=(y0+y1)/2; rx=(x1-x0)/2; ry=(y1-y0)/2 }

    const DRAW={
      /* a map of one landscape: long lines come down past the cards and close into rings around the headline */
      contours(t){ const big1=W>1000, G=big1?11:8, nx=Math.ceil(W/G)+1, ny=Math.ceil(H/G)+1, F=new Float32Array(nx*ny), wx=Math.min(rx*2.1,W*.46), wy=ry*1.75, s=big1?1:.62;
        mp.x+=(mp.tx-mp.x)*.09; mp.y+=(mp.ty-mp.y)*.09; mp.a+=((opt.cursor?mp.ta:0)-mp.a)*.06;
        for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const x=i*G, y=j*G, d2=((x-tx)/wx)**2+((y-ty)/wy)**2;
          let f=y/H*3.2+6.4*Math.exp(-d2*.7)+.85*Math.sin(x*.0042/s+1.3+t*.05)*Math.cos(y*.0051-t*.07)+.5*Math.sin(x*.0093/s-y*.006+t*.09)+.22*Math.sin(x*.019/s+y*.014-t*.12)-t*.11
            +(big1?3.6*Math.exp(-(((x-W*.08)/(W*.14))**2)-((y-H*.74)/(H*.2))**2)+4.2*Math.exp(-(((x-W*.92)/(W*.15))**2)-((y-H*.6)/(H*.23))**2):0);   // low, uneven rises on either side of the words, only where there is room
          if(mp.a>.01) f+=mp.a*1.5*Math.exp(-((x-mp.x)**2+(y-mp.y)**2)/24000);   // the ground lifts a little under the cursor
          F[j*nx+i]=f }
        /* the lines are drawn in from the cards down to the words */
        const ST=(big1?.27:.34)/opt.lines, front=still||hold?9:age/2.2*1.35;
        for(let j=0;j<ny-1;j++){ const y=j*G, li=pass(y,t), base=mix(.3,.62,ease((y-cb*.6)/(ty-cb*.6)))*ease(y/(H*.13))*ease((H-y)/(H*.14))*ease((front-y/H)/.3); if(base<.02) continue;
          for(let i=0;i<nx-1;i++){ const a=F[j*nx+i], b=F[j*nx+i+1], d=F[(j+1)*nx+i], e=F[(j+1)*nx+i+1], lo=Math.min(a,b,d,e), hi=Math.max(a,b,d,e), x=i*G, n0=Math.ceil(lo/ST); if(n0*ST>=hi) continue;
            const sd=ease(x/(W*.1))*ease((W-x)/(W*.1)), sx=(b+e-a-d)/2, sy=(d+e-a-b)/2, sl=Math.hypot(sx,sy)||1, lit=cl(.5+.5*(sx*.55+sy*.83)/sl), shade=mix(.62,1.2,lit);   // light from the upper left: slopes facing it are bright, the far side falls into shadow
            for(let n=n0;n*ST<hi;n++){ const v=n*ST, P=[]; if((a<v)!==(b<v)) P.push(x+G*(v-a)/(b-a),y); if((b<v)!==(e<v)) P.push(x+G,y+G*(v-b)/(e-b)); if((d<v)!==(e<v)) P.push(x+G*(v-d)/(e-d),y+G); if((a<v)!==(d<v)) P.push(x,y+G*(v-a)/(d-a));
              const A=sd*base*shade*mix(.6,1,hash(n))*(1+.45*li), k=lit>.5?1:0; if(P.length>=4) put(P[0],P[1],P[2],P[3],cl(A),k,0); if(P.length===8) put(P[4],P[5],P[6],P[7],cl(A),k,0) } } }
        flush(); pocket(1.16,1.22,.72) },

      /* fine threads hang from the cards, draw together, and open around the headline like a curtain */
      threads(t){ const N=Math.round((W>1000?168:84)*opt.lines), half=(wr.r-wr.l)/2, mid=(wr.l+wr.r)/2, open=y=>Math.exp(-Math.pow((y-ty)/(ry*1.9),2)); 
        for(let i=0;i<N;i++){ const u=((i+.5+(hash(i*3.1)-.5)*.8)/N)*2-1, s=u<0?-1:1, a=Math.abs(u), str=mix(.45,1,hash(i*7.7)), big=hash(i*5.3)>.93, blue=hash(i*9.1)>.95, f=mix(.7,1.4,hash(i*2.9)), ph=hash(i*4.7)*6.28; let px=0,py=0;
          for(let y=0;y<=H;y+=12){ K=rx*1.14+14, sway=Math.sin(y*.006-t*.5+ph*.35+u*2)*mix(1,9,ease((y-cb)/160)), x=mid+s*mix(a*half,K+a*Math.max(half*1.04-K,46),open(y))+sway;
            if(y){ const run=.6+.4*Math.sin(y*.016*f-t*1.25*f+ph), A=str*run*mix(.2,.46,ease((y-cb*.7)/(H*.3)))*ease(y/(H*.12))*ease((H-y)/(H*.09))*(1+1.3*pass(y,t)); put(px,py,x,y,cl(A),big?2:blue?3:hash(i*1.3)>.5?1:0,big?1:0) } px=x; py=y } }
        flush() },

      /* scan lines: level behind the cards, then the tide lifts and they part around the headline */
      tide(t){ const GAP=(W>1000?11:10)/opt.lines, R=Math.ceil(H/GAP);
        for(let j=0;j<=R;j++){ const y0=j*GAP, d=y0-ty, amp=mix(1,W>1000?15:9,ease((y0-cb*.75)/(ty-cb*.75))), n=j, big=j%7===0; let px=0,py=0;
          for(let x=0;x<=W+14;x+=14){ const e=Math.exp(-Math.pow((x-tx)/(rx*1.75),4)), h=(ry*1.2+10)*e, r=ry*1.55, k=Math.exp(-(d/r)*(d/r)), y=y0+(d<0?-1:1)*h*k+amp*(Math.sin(x*.0062+t*.42+y0*.011)*.6+Math.sin(x*.0131-t*.33+y0*.017)*.4)*(1-.75*k*e);
            if(x){ const lift=ease((.5+.5*Math.sin(x*.012*mix(.6,1.5,hash(n*1.7))-t*.35+n*2.3)-.12)/.4), A=mix(.16,.42,ease((y0-cb*.6)/(ty-cb*.6)))*(big?1.45:mix(.6,1,hash(n)))*mix(.35,1,lift)*ease(x/(W*.14))*ease((W-x)/(W*.14))*ease(y0/(H*.12))*ease((H-y0)/(H*.1))*(1+1.3*pass(y0,t)); put(px,py,x,y,cl(A),big?2:j%3?0:1,0) } px=x; py=y } }
        flush() } };

    /* three lanes, one from each card: a loose sheet of threads that gathers, bends and runs away to one point above the headline.
       Each sheet is curved like a roof tile, so its threads crowd and brighten at the edges and it has a real front and back. */
    DRAW.lanes=t=>{ const big=W>1000, y0=cb-14, vy=ty-ry-(big?30:18), grow=still||hold?1:ease(age/2.2), M=big?46:30; mp.x+=(mp.tx-mp.x)*.05; mp.a+=((opt.cursor?mp.ta:0)-mp.a)*.05; const vx=tx+(mp.x-tx)*.03*mp.a;
      const path=(cx,q)=>[mix(cx,vx,Math.pow(ease(q),1.12)),y0+(vy-y0)*(1-Math.pow(1-q,1.6))];
      cr.slice(0,3).forEach((r,b)=>{ const cx=(r[0]+r[1])/2, half=(r[1]-r[0])/2*.93, N=Math.round((big?74:40)*opt.lines), col=b===2?3:4;
        const spine=[]; for(let m=0;m<=M;m++){ const q=m/M, a=path(cx,q), e=path(cx,Math.min(1,q+.01)), z=path(cx,Math.max(0,q-.01)), dx=e[0]-z[0], dy=e[1]-z[1], l=Math.hypot(dx,dy)||1; spine.push([a[0],a[1],-dy/l,dx/l]) }
        for(let n=0;n<N;n++){ const id=b*311+n, u=((n+.5+(hash(id*3.1)-.5)*.9)/N)*2-1, str=mix(.32,1,Math.pow(hash(id*7.7),1.5)), wh=hash(id*5.3)>.93, ph=hash(id*4.7)*6.28, f=mix(.6,1.3,hash(id*2.9)), lim=grow*1.6-hash(id*6.1)*.42; let P=null;   // every thread arrives at its own pace
          for(let m=0;m<=M;m++){ const q=m/M; if(q>lim) break; const [sx,sy,nx,ny]=spine[m], k=mix(.014,1,Math.pow(1-q,2.15)), roll=.5*Math.sin(q*3.1+b*1.9+t*.22), ang=u*1.32+roll*q*(1-q)*2.4, off=-(mix(u,Math.sin(ang)/.97,ease(q*3))*half+Math.sin(q*7*f+ph-t*.5)*half*.035*(1-q))*k, face=.5+.5*Math.cos(ang*1.5-.7), X=sx+nx*off, Y=sy+ny*off;
            if(P){ const run=.5+.5*Math.sin(q*9*f-t*.9*f+ph), glow=Math.exp(-Math.pow((((t*.13+b*.33)%1)*1.5-.25-q)/.16,2)), A=str*mix(.26,.95,ease(q*1.7))*mix(.4,1,face)*mix(.45,1,run)*(1+.55*glow)*ease(q/.1)*ease((1-q)/.09)*ease((lim-q)/.18); put(P[0],P[1],X,Y,cl(A),wh?2:col,wh&&k>.3?1:0) } P=[X,Y] } } });
      flush() };

    /* the Depot mark, huge and cropped, in scan lines. It is scaled so the words sit in the opening beside its short middle bar; the other bars run on past both edges of the page.
       Each bar is brightest along its top edge and thins out below, like the lines on our cards. */
    const MARK='M102.049 87.748H72.8916C69.3494 87.7482 66.2008 89.4396 64.2012 92.0596C64.1963 92.0717 64.1884 92.0821 64.1787 92.0918C64.1448 92.1356 64.1106 92.1798 64.0791 92.2236L64.0674 92.2305C60.1458 97.4149 54.3046 101.059 47.5986 102.08C46.3401 102.273 45.0498 102.373 43.7354 102.373H0V87.9922H36.4463C37.7729 87.9922 39.0752 87.8907 40.3457 87.6963L40.6631 87.6465C47.2837 86.553 53.0453 82.9224 56.9414 77.792L56.957 77.7832L56.9873 77.7412C57.0144 77.7035 57.0443 77.6652 57.0762 77.624C57.089 77.6096 57.1024 77.5912 57.1152 77.5693C59.0715 75.0149 62.1456 73.3673 65.6025 73.3672H102.049V87.748Z M34.3057 58.7422C39.5613 58.7422 44.1555 61.5809 46.6504 65.8115C44.1554 70.0418 39.5611 72.8799 34.3057 72.8799H0V58.7422H34.3057Z M43.7354 29.4932C45.0375 29.4932 46.316 29.5925 47.5625 29.7832L47.873 29.832C54.3838 30.9074 60.0491 34.4838 63.873 39.5391L63.9033 39.5781L63.915 39.585C63.9386 39.6166 63.9625 39.6483 63.9854 39.6777L63.9883 39.6836L64.0078 39.71C66.0513 42.3877 69.2702 44.118 72.8916 44.1182H102.049V58.2549H65.6025C62.1455 58.2548 59.0715 56.6072 57.1152 54.0527C57.1024 54.0308 57.089 54.0124 57.0762 53.998C57.0443 53.9569 57.0144 53.9185 56.9873 53.8809L56.957 53.8389L56.9414 53.8291C53.0453 48.6989 47.2836 45.0691 40.6631 43.9756L40.3457 43.9258C39.0752 43.7314 37.7729 43.6299 36.4463 43.6299H0V29.4932H43.7354Z M58.3135 0C59.6279 0 60.9182 0.100423 62.1768 0.292969C68.8828 1.31428 74.7239 4.95816 78.6455 10.1426L78.6582 10.1494C78.6897 10.1932 78.7229 10.2375 78.7568 10.2812C78.7665 10.2909 78.7744 10.3004 78.7793 10.3125C80.779 12.9328 83.9282 14.625 87.4707 14.625H102.049V29.0059H80.1816C76.7246 29.0059 73.6506 27.3581 71.6943 24.8037C71.6814 24.7817 71.6672 24.7635 71.6543 24.749C71.6224 24.7078 71.5926 24.6686 71.5654 24.6309L71.5352 24.5889L71.5195 24.5801C67.6234 19.4498 61.8618 15.82 55.2412 14.7266L54.9238 14.6768C53.6533 14.4824 52.351 14.3809 51.0244 14.3809H0V0H58.3135Z', EXT=[[-400,0,401,14.381],[-400,29.493,401,14.137],[-400,58.742,401,14.138],[-400,87.992,401,14.381],[101,14.625,400,14.381],[101,44.118,400,14.137],[101,73.367,400,14.381]];
    let MC=null; DRAW.mark=t=>{ const big=W>1000, s=(2*ry+(big?96:56))/15.1, ox=tx-rx-(big?58:16)-46.65*s, oy=ty-65.81*s, grow=still||hold?1:ease(age/1.8), G=big?6:5, SG=big?34:22, rows=Math.ceil(H/G*opt.lines), gap=G/opt.lines;
      const m=new DOMMatrix([s,0,0,s,ox,oy]), path=new Path2D(); path.addPath(new Path2D(MARK),m); for(const [x,y,w,hh] of EXT) path.rect(ox+x*s,oy+y*s,w*s,hh*s);
      const cols=Math.ceil(W/SG), key=[W,H,rows,s,ox,oy].join(); if(!MC||MC.key!==key){ const D2=new Float32Array(cols*rows).fill(-1); c.save(); c.setTransform(1,0,0,1,0,0);   // how far each point sits below the top edge of its own bar, traced once from the real outline
        for(let i=0;i<cols;i++){ const x=i*SG+SG/2; let top=null, prev=false; for(let y=-14.4*s;y<H;y+=3){ const on=c.isPointInPath(path,x,y); if(on&&!prev) top=y; prev=on; if(y>=0&&on){ const j=Math.floor(y/gap); if(j<rows) D2[j*cols+i]=cl((y-top)/(14.4*s)) } } } c.restore(); MC={key,D2} }
      c.save(); c.clip(path);
      for(let j=0;j<rows;j++){ const y=(j+.5)*gap, V=(y-oy)/s, r1=hash(j*3.7), r2=hash(j*7.1), wh=hash(j*5.9)>.94, sp=mix(26,70,r1), len=mix(260,720,r2), edge=ease(y/(H*.1))*ease((H-y)/(H*.1)); if(edge<.02) continue;
        for(let i=0;i<cols;i++){ const x=i*SG, v0=MC.D2[j*cols+i], v=v0<0?(MC.D2[j*cols+i-1]>=0&&i?MC.D2[j*cols+i-1]:i+1<cols?MC.D2[j*cols+i+1]:-1):v0; if(v<0) continue;
          const f=x/len-t*sp/len+r1*9, run=Math.pow(.5+.5*Math.sin(f*6.283),2.2), A=mix(.95,.17,Math.pow(v,.62))*mix(.42,1,run)*edge*ease((grow*1.5-x/W-r2*.4)/.12); put(x,y,x+SG,y,cl(A),wh&&run>.4?2:4,v<.03?1:0) } }
      flush(); c.restore(); pocket(1.0,1.0,.7) };

    /* the home hero's own tracks, stepping down from the cards, past the words and out of the page: solid grainy lanes with quiet strands around them */
    const TRK=(()=>{ let q=7; const r=()=>(q=(q*16807)%2147483647)/2147483647, L=[{o:0,w:13,pk:.85,sky:0,cr:[-5,0,5]},{o:22,w:11,pk:.7,sky:1,cr:[-4,4]},{o:44,w:11,pk:.14,sky:0,cr:[]},{o:66,w:26,pk:.1,sky:0,cr:[]},{o:88,w:12,pk:.6,sky:0,cr:[-4,3]},{o:110,w:24,pk:.1,sky:0,cr:[]}], bands=[], cre=[], fine=[], cut=[];
      for(const l of L){ let x=-l.w/2; while(x<l.w/2){ const w=Math.min(l.w*(.1+.2*r()),l.w/2-x), m=(x+w/2)/l.w+.5; bands.push({o:l.o+x+w/2,w:w+.3,a:l.pk*(.5+.5*r())*Math.pow(Math.sin(Math.PI*m),.45),sky:l.sky,pk:r()>.55,ph:r()*6.28}); x+=w } l.cr.forEach(o=>cre.push({o:l.o+o,a:l.o===0&&!o?.9:.2+.35*r()})) }
      for(let i=0;i<54;i++){ const u=(i+r())/54, o=-70+270*u, v=r(), far=Math.max(0,Math.max(-o,o-122))/80; fine.push({o,sky:r()<.1,a:(.07+.3*v*v*v)*(1-.72*cl(far)),am:3+16*cl(far),ph:r()*6.28,f:.6+.8*r()}) }
      for(const l of L) if(l.pk>.5) for(let o=-l.w/2-.5;o<l.w/2+.5;o+=.8){ const d=[]; for(let j=0;j<30;j++) d.push(.8+11*Math.pow(r(),2.2),.8+7*r()*r()); cut.push({o:l.o+o,d,v:7+14*r(),a:.3+.6*r(),ph:r()*900}) }
      return {L,bands,cre,fine,cut} })();
    const SPK=document.createElement('canvas'); SPK.width=SPK.height=256; { const g=SPK.getContext('2d'); let q=41; const R=()=>(q=(q*16807)%2147483647)/2147483647; for(let i=0;i<9000;i++){ g.globalAlpha=.35+.65*R()*R(); g.fillStyle=R()<.3?'#c9dcff':'#f3e8ff'; const x=Math.floor(256*R()), y=Math.floor(256*R()); g.fillRect(x,y,R()<.25?2:1,1) } }
    let TP=null; DRAW.tracks=t=>{ const big=W>1000, k=big?.86:W>600?.62:.44, bw=122*k, key=[W,H,cb,ct,tx,ty].join();
      if(!TP||TP.key!==key){ /* two gentle steps down: behind the cards, along above the words, then down beside them */
        const top=ty-ry, y1=cb+Math.max(8,(top-cb-bw)*(big?.36:.4))+6*k, y0=big?ct+(cb-ct)*.3:y1, x1=big?W*.1:0, clear=tx+rx+(big?64:26)+bw, run=big?W*.4:W*.9, y2=big?H-ry*.16-bw:H+60;
        let x2=tx-rx*.6; const f=x=>{ const a=ease(x/(W*.27)), b=ease((x-x2)/run); return mix(y0,y1,big?a:1)+(y2-y1)*b }, P=[], room=big?44:16;   // the second step starts only as far right as it must for every lane to stay clear of the words
        const hits=()=>{ for(let x=tx-rx;x<=W+60;x+=8){ const d=(f(x+1)-f(x-1))/2, l=Math.hypot(1,d), X=x-d/l*128*k, Y=f(x)+128*k/l; if(X>tx-rx&&X<tx+rx+room&&Y>top-room*.4) return true } return false }; if(W<=600) x2=W*3; else while(x2<W&&hits()) x2+=8;   // phones have no room beside the words: the lanes run level between the cards and the headline
        for(let x=-60;x<=W+60;x+=big?12:7){ const d=(f(x+1)-f(x-1))/2, l=Math.hypot(1,d); P.push([x,f(x),-d/l,1/l]) } TP={key,P} }
      const P=TP.P, sway=P.map(q=>(big?5:2.5)*Math.sin(q[0]*.0042-t*.32)+(big?3:1.5)*Math.sin(q[0]*.0091+t*.21)), path=(o,fn)=>{ const g=new Path2D(); for(let i=0;i<P.length;i++){ const q=P[i], d=o*k+sway[i]+(fn?fn(q[0]):0); g[i?'lineTo':'moveTo'](q[0]+q[2]*d,q[1]+q[3]*d) } return g }, ga=c.globalAlpha, V='rgb(160,51,255)', SK='rgb(0,170,255)', PL='rgb(238,228,255)';
      c.save(); c.globalCompositeOperation='lighter'; c.lineJoin='round';
      const br=opt.bright; for(const F of TRK.fine){ c.strokeStyle=F.sky?SK:V; c.lineWidth=.8; c.globalAlpha=cl(F.a*br*(.8+.2*Math.sin(t*.35+F.ph))); c.stroke(path(F.o,x=>F.am*k*Math.sin(x*.0055*F.f+t*.3*F.f+F.ph))) }
      for(const B of TRK.bands){ c.strokeStyle=B.sky?SK:V; c.lineWidth=B.w*k; c.globalAlpha=cl(B.a*2.1*br*(.86+.14*Math.sin(B.ph-t*.3))); c.stroke(path(B.o)) }
      c.strokeStyle=PL; c.lineWidth=.8*Math.max(.7,k); for(const C of TRK.cre){ c.globalAlpha=cl(C.a*.5*br); c.stroke(path(C.o)) }
      /* now and then a soft light runs down one track */
      for(const [o,w,sky,d] of [[0,13,0,0],[22,11,1,2.3],[88,12,0,4.6]]){ const u=((t+d)%7.5)/4.2; if(u>1) continue; const sx=-160+(W+320)*u, a=.75*Math.sin(Math.PI*u), g=c.createLinearGradient(sx-150,0,sx+150,0), K=sky?'150,215,255':'244,205,255'; g.addColorStop(0,`rgba(${K},0)`); g.addColorStop(.5,`rgba(${K},${a})`); g.addColorStop(1,`rgba(${K},0)`); c.strokeStyle=g; c.lineWidth=w*k; c.globalAlpha=1; c.stroke(path(o)) }
      c.globalCompositeOperation='destination-out'; c.strokeStyle='#000'; c.lineWidth=.85; for(const G of TRK.cut){ c.setLineDash(G.d2||(G.d2=G.d.map((v,i)=>i%2?v*2.2+3:v*4.5+6))); c.lineDashOffset=G.ph-t*G.v*2.2; c.globalAlpha=G.a*.2; c.stroke(path(G.o)) } c.setLineDash([]);
      c.globalCompositeOperation='destination-in'; c.globalAlpha=1; const m=c.createLinearGradient(0,0,W,0), e=still||hold?2:ease(age/2.8)*1.25; m.addColorStop(0,'rgba(0,0,0,0)'); m.addColorStop(.1,'#000'); m.addColorStop(.9,'#000'); m.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=m; c.fillRect(0,0,W,H);
      if(e<1.2){ const r=c.createLinearGradient(W*(e-.2),0,W*e,0); r.addColorStop(0,'#000'); r.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=r; c.fillRect(0,0,W,H) } c.restore(); pocket(1.0,1.0,.7); c.globalAlpha=ga };

    /* glitter for the scan lines: three sets of violet, pink, white and blue specks that fade in and out of step, so each speck twinkles where it is, like the line above the footer */
    const GLT=[0,1,2].map(()=>{ const N=256, e=document.createElement('canvas'); e.width=e.height=N; const g=e.getContext('2d'), im=g.createImageData(N,N), C=[[255,255,255],[246,214,255],[214,140,255],[176,84,255],[120,170,255]]; for(let i=0;i<N*N;i++) if(Math.random()<.3){ const r=Math.random(); im.data.set([...C[r<.16?0:r<.42?1:r<.7?2:r<.9?3:4],110+145*Math.random()],i*4) } g.putImageData(im,0,0); return e });
    const GC=document.createElement('canvas'), gc=GC.getContext('2d'), GM=document.createElement('canvas'), gm=GM.getContext('2d'); GM.width=GM.height=256;

    /* level scan lines that swell where something seems to pass beneath them; near lines hide the ones behind, so the swells have real height */
    DRAW.scan=t=>{ const big=W>1000, GP=y=>mix(big?4:3.9,big?7.9:6.2,Math.pow(cl(y/H),1.25))/opt.lines, SX=big?16:9, ga=c.globalAlpha, sr=stage.getBoundingClientRect(); if(sr.top+ty-ry<innerHeight*.85) rise+=1/33; const grow=still||hold?1:ease(rise/2), amp=(big?96:44)*grow; mp.x+=(mp.tx-mp.x)*.08; mp.y+=(mp.ty-mp.y)*.08; mp.a+=((opt.cursor?mp.ta:0)-mp.a)*.05;   // the lines are level until the headline comes into view, then the swell rises
      /* one broad swell rises behind the headline, a little off centre and slowly shifting; two low ones keep the sides alive without lighting them up */
      const hs=[[tx+W*(.025+.03*Math.sin(t*.12)),ty-ry*.5,big?W*.21:W*.42,ry*.56,1],[W*(.13+.03*Math.sin(t*.13+1)),ty+ry*1.05,W*.16,ry*.6,.3],[W*(.88+.03*Math.sin(t*.11+2)),ty+ry*.75,W*.15,ry*.7,.36],[W*(.44+.04*Math.sin(t*.1+4)),ty+ry*1.75,W*.24,ry*.42,.26]];
      if(GC.width!==cv.width||GC.height!==cv.height){ GC.width=cv.width; GC.height=cv.height } gc.setTransform(1,0,0,1,0,0); gc.globalCompositeOperation='source-over'; gc.clearRect(0,0,GC.width,GC.height); gc.setTransform(D,0,0,D,0,0);
      c.save(); c.lineJoin='round'; let j=0; for(let y0=GP(0);y0<H+amp;y0+=GP(y0)){ j++; if(y0<cb) continue;   // the cards sit on plain dark: the waves only begin below them
        if(!still&&!hold){ if(sr.top+y0<-140) continue; if(sr.top+y0-amp*1.4>innerHeight+140) break }   // lines scrolled out of view are not drawn
        const gap=GP(y0), near=cl(y0/H), g=c.createLinearGradient(0,0,W,0), gg=gc.createLinearGradient(0,0,W,0), pts=[], ed=ease(y0/(H*.14))*ease((H-y0)/(big?190:110)), base=mix(.2,big?.3:.36,ease((y0-cb*.7)/(ty-cb*.7)));
        let pv=0; for(let x=0;x<=W+SX;x+=SX){ let h=0; for(const [a,b,w,v,s] of hs) h+=s*Math.exp(-(((x-a)/w)**2)-((y0-b)/v)**2); h*=.9+.1*Math.sin(x*.009+y0*.016+t*.35); if(mp.a>.01) h+=mp.a*.3*Math.exp(-(((x-mp.x)/190)**2)-(((y0-mp.y)/70)**2)); const q=1-.9*Math.exp(-Math.pow(Math.abs(x-tx)/(rx*1.55),2.6)-Math.pow(Math.abs(y0-amp*h-ty)/(ry*1.5),2.6)); const y=y0-amp*h+1.2*Math.sin(x*.008+t*.3+j); pts.push([x,y,h,q]) }
        const ln=new Path2D(); pts.forEach((p,i)=>ln[i?'lineTo':'moveTo'](p[0],p[1])); const ar=new Path2D(ln); ar.lineTo(W+SX,y0+gap); ar.lineTo(0,y0+gap); ar.closePath(); c.globalCompositeOperation=gc.globalCompositeOperation='destination-out'; c.globalAlpha=1; c.fillStyle=gc.fillStyle='#000'; c.fill(ar); gc.fill(ar);
        const n=big?22:16; for(let i=0;i<=n;i++){ const p=pts[Math.min(pts.length-1,Math.round(i/n*W/SX))], fo=Math.exp(-(((p[0]-tx)/(big?W*.27:W*.5))**2)-(((p[1]-ty+ry*.55)/(ry*1.35))**2)), run=.6+.4*Math.sin(p[0]*.011*mix(.6,1.5,hash(j))-t*.5+j*2.1), lo=cl((p[1]-ty)/(H-ty)), a=cl((base*run*mix(.62,1.3,fo)*mix(1.12,.5,lo)+fo*(.4+1.15*Math.pow(cl(p[2]),2.2)))*ed*ease((p[1]-cb-10)/((ty-ry-cb)*.8+60))*p[3]*(1-.6*Math.exp(-(((p[0]-tx)/(rx*.8))**4)-(((p[1]-ty-ry+8)/20)**2)))*ease(p[0]/(W*.1))*ease((W-p[0])/(W*.1))*.95*opt.bright), w=fo; g.addColorStop(i/n,`rgba(${Math.round(mix(128,182,w))},${Math.round(mix(56,92,w))},255,${a.toFixed(3)})`);
          const glint=Math.pow(.5+.5*Math.sin(p[0]*.0052-t*.62+j*.11+hash(j)*1.1),5);   // one soft sheen crosses all the lines together
          gg.addColorStop(i/n,`rgba(0,0,0,${cl(a*p[3]*(.6+2.8*glint)*mix(.35,1.5,w)*(1-ease(lo*1.7))).toFixed(3)})`) }
        const lw=big?mix(1.1,3.1,near):mix(1.1,2.4,near); c.globalCompositeOperation='source-over'; c.strokeStyle=g; c.lineWidth=lw; c.stroke(ln);
        gc.globalCompositeOperation='source-over'; gc.strokeStyle=gg; gc.lineWidth=lw+.4; gc.stroke(ln) }
      gm.clearRect(0,0,256,256); GLT.forEach((e,i)=>{ gm.globalAlpha=cl(.5+.6*Math.sin(t*2.1+i*2.094)); gm.drawImage(e,0,0) });
      gc.globalCompositeOperation='source-in'; gc.fillStyle=gc.createPattern(GM,'repeat'); gc.fillRect(0,0,W,H); c.globalCompositeOperation='lighter'; c.globalAlpha=1; c.setTransform(1,0,0,1,0,0); c.drawImage(GC,0,0);
      c.restore(); c.globalAlpha=ga };   // nothing is cut out: the lines carry on behind the words and only get quieter there, so no dark shape outlines them

    /* a calm space behind the words */
    function pocket(sx,sy,soft){ c.save(); c.globalCompositeOperation='destination-out'; c.translate(tx,ty); c.scale(rx*sx*1.3,ry*sy*1.3); const g=c.createRadialGradient(0,0,soft,0,0,1.12); g.addColorStop(0,'#000'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(-2,-2,4,4); c.restore() }
    function draw(now){ if(!W) return; const t=still?4:hold?+hold:clock; if(now-gT>90){ gT=now; gx=Math.random()*128; gy=Math.random()*128 }
      c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.clearRect(0,0,cv.width,cv.height); c.setTransform(D,0,0,D,0,0); c.globalAlpha=still||hold?1:ease(age/1.2); DRAW[kind](t+3); c.globalAlpha=1;
      c.save(); c.globalCompositeOperation='destination-out'; c.filter='blur(14px)'; c.fillStyle='rgba(0,0,0,.92)'; c.fillRect(lab[0]-14,lab[1]-8,lab[2]+28,lab[3]+16); c.restore();
      if(kind==='tracks'){ c.save(); c.setTransform(1,0,0,1,-Math.floor(gx*2),-Math.floor(gy*2)); c.globalCompositeOperation='source-atop'; c.globalAlpha=.85; c.fillStyle=pat||(pat=c.createPattern(SPK,'repeat')); c.fillRect(0,0,cv.width+256,cv.height+256); c.restore(); return }   // the home hero's fill: solid colour with fine bright specks, one or two screen pixels each
      c.save(); c.translate(-gx,-gy); c.globalCompositeOperation='source-atop'; c.globalAlpha=.4; c.fillStyle=pat||(pat=c.createPattern(grain,'repeat')); c.fillRect(0,0,W+128,H+128); c.restore() }
    const frame=now=>{ raf=0; if(!vis) return; raf=requestAnimationFrame(frame); if(now-last<30) return; const dt=Math.min(.1,(now-last)/1000); last=now; age+=dt; clock+=dt*opt.speed; draw(now) };
    redraw=()=>{ size(); draw(0) };
    const ro=new ResizeObserver(()=>{ size(); draw(0) }); ro.observe(cards); ro.observe(cta); const po=new ResizeObserver(()=>{ stage.style.top=(cards.getBoundingClientRect().top-host.getBoundingClientRect().top)+'px' }); po.observe(host);   // if anything above changes height, the drawing moves with the sections
    size();
    const io=new IntersectionObserver(es=>{ vis=es[es.length-1].isIntersecting; if(still){ draw(0); return } if(vis&&!raf){ raf=requestAnimationFrame(frame) } }); io.observe(stage);
    return ()=>{ redraw=null; cancelAnimationFrame(raf); vis=false; ro.disconnect(); po.disconnect(); io.disconnect(); removeEventListener('pointermove',move); document.removeEventListener('pointerleave',leave); stage.remove(); [host,cards,cta].forEach((e,i)=>e.style.cssText=keep[i]) } }
  return {start,opt,redraw:()=>redraw&&redraw()} })();
