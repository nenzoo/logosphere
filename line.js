// One line. A picture is a main line (m) that runs from the left edge to the right edge, with a few extra strokes (x).
// Points are [x, y] or [x, y, 1] for a corner; y grows downwards and the ground is y = 0.
const sin=Math.sin,cos=Math.cos,PI=Math.PI,cl01=v=>v<0?0:v>1?1:v,ease=v=>{v=cl01(v);return v*v*(3-2*v)};
const smooth=pts=>{const out=[];let run=[];const flush=()=>{if(run.length<2){run.forEach(p=>out.push([p[0],p[1]]));return}for(let i=0;i<run.length-1;i++){const a=run[i-1]||run[i],b=run[i],c=run[i+1],d=run[i+2]||c,n=Math.max(2,Math.min(24,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/3.5)));for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);out.push([f(0),f(1)])}}};
 for(const p of pts){run.push(p);if(p[2]){flush();run=[p]}}flush();const l=pts[pts.length-1];out.push([l[0],l[1]]);return out};
const lens=p=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L};
const resample=(p,n)=>{const L=lens(p),T=L[L.length-1]||1,o=[];let j=0;for(let i=0;i<n;i++){const d=T*i/(n-1);while(j<L.length-2&&L[j+1]<d)j++;const u=(d-L[j])/((L[j+1]-L[j])||1);o.push([p[j][0]+(p[j+1][0]-p[j][0])*u,p[j][1]+(p[j+1][1]-p[j][1])*u])}return o};
const mv=(pts,x,y=0,s=1,fl=0)=>pts.map(p=>[x+p[0]*s*(fl?-1:1),y+p[1]*s,p[2]]);
const P3=(x,y,k)=>k?[x,y,k]:[x,y];
const circle=(x,y,r,ry=r,a0=0)=>Array.from({length:13},(_,i)=>[x+r*cos(a0+i/12*2*PI),y+ry*sin(a0+i/12*2*PI)]);
const st=(p,o)=>({p,...o});
// ---------- people ----------
const HAIR={
 tuft:[[-.3,-.95],[-.42,-1.35],[-.2,-1.72],[.16,-1.7],[.24,-1.4],[.02,-1.28],[-.06,-1.46],[.1,-1.5],[.14,-1.2],[.2,-.98]],
 bun:[[-.2,-1],[-.35,-1.2],[-.3,-1.55],[.02,-1.68],[.3,-1.5],[.28,-1.18],[.15,-1.0]],
 bald:[[-.1,-1.02],[-.02,-1.3],[.04,-1.02],[.1,-1.26],[.16,-1]],
 hood:[[-.4,-1.02],[-.72,-1.5],[-1.0,-1.75,1],[-.3,-1.42],[.25,-1.12]],
 cap:[[-.5,-.9],[-.45,-1.22],[0,-1.38],[.55,-1.2],[.72,-.82],[1.4,-.66],[1.38,-.56],[.8,-.6]],
 veil:[[-.3,-1.02],[-.2,-1.25],[-.05,-1.05],[.05,-1.3],[.2,-1.05],[.32,-1.25],[.42,-.98]],
 sail:[[-.62,-.84],[-.86,-1.06],[-.62,-1.34],[-.05,-1.42],[.46,-1.3],[.6,-1.0],[1.22,-.84],[1.16,-.72],[.68,-.74]]};
// head outline from the back of the neck to the front of the neck, looking right
const headPts=(cx,cy,R,tilt,o)=>{const back=o.long?[[-.42,.98],[-.95,1.55],[-1.3,1.35],[-1.12,.5],[-1.02,-.2],[-.72,-.72]]:o.veil?[[-.3,1],[-1.2,2.1],[-1.75,2.5],[-1.3,1],[-1.05,-.2],[-.7,-.75]]:[[-.36,.98],[-.82,.62],[-1.0,.05],[-.92,-.45],[-.62,-.82]];
 const face=[[.6,-.8],[.9,-.36],[.93,-.02],[1.2,.24],[1.16,.4],[.93,.4],[.92,.52],[.84,.76]],beard=o.beard?[[.9,1.1],[.62,1.62],[.34,1.1]]:[[.62,.95]];
 const c=cos(tilt),s=sin(tilt);return [...back,...(HAIR[o.hair]||[]),...(o.hair==='cap'?face.slice(1):face),...beard,[.26,1.02]].map(([x,y,k])=>[cx+R*(x*c-y*s),cy+R*(x*s+y*c),k])};
const face=(cx,cy,R,tilt,o)=>{const c=cos(tilt),s=sin(tilt),q=(x,y)=>[cx+R*(x*c-y*s),cy+R*(x*s+y*c)],r=[];const ex=.5,ey=-.02;
 if(o.eye==='shut'||o.blink)r.push(st([q(ex-.2,ey),q(ex,ey+(o.sad?.12:-.13)),q(ex+.2,ey)]));else if(o.eye==='big')r.push(st(circle(...q(ex,ey),R*.21),{w:.75}),st(circle(...q(ex+.06,ey),R*.035),{w:1.1}));else r.push(st([q(ex,ey-.09),q(ex+.02,ey+.09)],{w:1.35}));
 const m={smile:[[.42,.5],[.62,.66],[.88,.55]],sad:[[.46,.68],[.64,.54],[.86,.6]],open:null,flat:[[.55,.6],[.86,.57]]}[o.mouth||'smile'];
 if(m)r.push(st(m.map(a=>q(...a))));else r.push(st(circle(...q(.66,.62),R*.12,R*.16),{w:.8}));
 if(o.glasses)r.push(st(circle(...q(ex+.05,ey),R*.27)),st([q(ex-.22,ey),q(-.4,-.12)]));if(o.brow)r.push(st([q(ex-.22,ey-.42),q(ex+.2,ey-(o.brow>0?.28:.5))]));return r};
const limb=(a,b,c,w,ext)=>{const n=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/d*w,(q[0]-p[0])/d*w]},n1=n(a,b),n2=n(b,c),nm=[(n1[0]+n2[0])/2,(n1[1]+n2[1])/2];const dx=(c[0]-b[0]),dy=(c[1]-b[1]),l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
 return [[a[0]+n1[0],a[1]+n1[1]],[b[0]+nm[0],b[1]+nm[1]],[c[0]+n2[0],c[1]+n2[1]],[c[0]+n2[0]*1.25+ux*ext*.6,c[1]+n2[1]*1.25+uy*ext*.6],[c[0]+ux*ext*1.1,c[1]+uy*ext*1.1],[c[0]-n2[0]*1.25+ux*ext*.6,c[1]-n2[1]*1.25+uy*ext*.6],[c[0]-n2[0],c[1]-n2[1]],[b[0]-nm[0],b[1]-nm[1]],[a[0]-n1[0],a[1]-n1[1]]]};
// o: x, y (feet), s scale, kid, lean, legs [back thigh, back shin, front thigh, front shin], arms [back upper, lower, front upper, lower], robe, tilt, hair, eye, mouth, flip
function person(o,t=0){const k=o.s||1,kid=o.kid,TH=(kid?15:24)*k,SH=(kid?15:24)*k,TO=(kid?33:43)*k,R=(kid?18.5:17)*k,AR=(kid?14:20)*k,bw=(kid?8:9.5)*k*(o.fat||1),lw=(kid?3.6:4.4)*k;const d=(a,l)=>[sin(a)*l,cos(a)*l],add=(p,q)=>[p[0]+q[0],p[1]+q[1]];
 const lg=o.legs||[-.05,-.05,.12,.08];let B=[lg[0],lg[1]],F=[lg[2],lg[3]];if(sin(B[0])*TH+sin(B[1])*SH>sin(F[0])*TH+sin(F[1])*SH)[B,F]=[F,B];
 const reach=a=>cos(a[0])*TH+cos(a[1])*SH,hipY=-(o.sit?31*k:o.robe?TH+SH-2*k:Math.max(reach(B),reach(F)))-(o.up||0),hip=[0,hipY],lean=o.lean||0,br=sin(t*1.7)*.6*k,ch=add(hip,[sin(lean)*TO,-cos(lean)*TO-br]);
 const nx=cos(lean),ny=sin(lean),bk=(p,w)=>[p[0]-nx*w,p[1]-ny*w],fr=(p,w)=>[p[0]+nx*w,p[1]+ny*w];const tilt=(o.tilt||0)+lean*.4,hc=[ch[0]+sin(tilt)*R*1.25,ch[1]-cos(tilt)*R*1.2];const hp=headPts(hc[0],hc[1],R,tilt,o);
 const mid=[(hip[0]+ch[0])/2,(hip[1]+ch[1])/2];let m,x=[],kn,an;const foot=(kn,an,toe)=>toe;
 const torsoB=[bk(hip,bw),bk(mid,bw*(o.robe?1.05:.95)),bk(ch,bw*.95),bk(ch,bw*.5)],torsoF=[fr(ch,bw*.55),fr(add(ch,[0,5*k]),bw*.95),fr(mid,bw*(o.fat?1.25:.95))];
 if(o.sit){m=[[9*k,0,1],[7*k,hipY*.62],[-bw*.9,hipY*.72],...torsoB,...hp,...torsoF,[bw*1.15,hipY-9*k],[25*k,hipY-6*k],[31*k,hipY*.6],[30*k,0,1]]}
 else if(o.robe){const H=bw*(o.robe>1?o.robe:1.55),sw=sin(t*1.3)*1*k;m=[[-H-2*k+sw,0,1],[-H*.9,hipY*.45],...torsoB.slice(1),...hp,...torsoF,[H*.92,hipY*.45],[H+sw,0,1]]}
 else{const kb=d(B[0],TH),kf=d(F[0],TH);const ab=add(hip,add(kb,d(B[1],SH))),af=add(hip,add(kf,d(F[1],SH)));const K1=add(hip,kb),K2=add(hip,kf);const nr=(a)=>[-cos(a),sin(a)];const o1=nr(B[0]),o1b=nr(B[1]),o2=nr(F[0]),o2b=nr(F[1]);const ft=8.5*k,q=(p,n,w)=>[p[0]+n[0]*w,p[1]+n[1]*w];const rb=(o.foot||0),fa=B[1]<-.7?B[1]+1.2:0;
  const toeB=[ab[0]+cos(fa)*ft,ab[1]-sin(fa)*ft*-1*(fa?1:0)],toeF=[af[0]+ft+2*k,af[1]];
  m=[[ab[0]+o1b[0]*lw*1.2,ab[1]+o1b[1]*lw],q(K1,[(o1[0]+o1b[0])/2,(o1[1]+o1b[1])/2],lw),...torsoB,...hp,...torsoF,fr(hip,bw*.85),q(K2,[-(o2[0]+o2b[0])/2,-(o2[1]+o2b[1])/2],lw*1.1),[af[0]-o2b[0]*lw,af[1]-4*k-o2b[1]*lw],[toeF[0],toeF[1]-1.5*k],[toeF[0]-1,toeF[1],1]];
  const cr=[hip[0]+bw*.05,hip[1]+3*k];x.push(st([[ab[0]+o1b[0]*lw*1.2,ab[1]+o1b[1]*lw],toeB,[ab[0]-o1b[0]*lw,ab[1]-3*k-o1b[1]*lw],q(K1,[-(o1[0]+o1b[0])/2,-(o1[1]+o1b[1])/2],lw),cr,q(K2,[(o2[0]+o2b[0])/2,(o2[1]+o2b[1])/2],lw),[af[0]+o2b[0]*lw,af[1]-1*k+o2b[1]*lw],[toeF[0],af[1]]]))}
 const ar=o.arms||[-.12,.1,.1,.3],aw=(kid?3.1:3.7)*k,arm=(sh,a)=>{const e=add(sh,d(a[0],AR)),w=add(e,d(a[1],AR));return{p:limb(sh,e,w,aw,4*k),h:add(w,d(a[1],3*k))}};const A1=arm(bk(add(ch,[0,8*k]),bw*.35),[ar[0],ar[1]]),A2=arm(fr(add(ch,[0,8*k]),bw*.1),[ar[2],ar[3]]);
 const fx=face(hc[0],hc[1],R,tilt,{...o,blink:(t*1000%4300)<130});const behind=o.noback?[]:[st(A1.p,{f:1})];if(o.belt)x.push(st([bk(mid,bw),fr(mid,bw)]));
 if(!o.noarm)x.push(st(A2.p,{f:1}));x.push(...fx);if(o.scarf)x.push(st([bk(ch,bw*.6),[ch[0]-bw*1.6,ch[1]+4*k+sin(t*5)*3*k],[ch[0]-bw*3,ch[1]+2*k+sin(t*5-1)*5*k]]));
 const X=o.x||0,Y=o.y||0,T=p=>mv(p,X,Y,1,o.flip),TS=a=>a.map(s=>({...s,p:T(s.p)})),h=q=>{const r=T([q]);return[r[0][0],r[0][1]]};let M=T(m);if(o.flip)M=M.reverse().map((p,i,a)=>[p[0],p[1],p[2]]);
 return{m:M,x:TS(x),b:TS(behind),f:[M],hand:h(A2.h),hand1:h(A1.h),head:h(hc),R,x0:M[0][0],x1:M[M.length-1][0]}}
const walk=(p,a=.5)=>{const L=q=>{const th=a*sin(q);return[th,th-Math.max(0,cos(q))*a*1.5]};const l=L(p),r=L(p+PI);return[l[0],l[1],r[0],r[1]]};
const swing=(p,a=.5)=>[a*sin(p+PI)-.05,a*sin(p+PI)+.35,a*sin(p)-.05,a*sin(p)+.35];
// ---------- things ----------
function kite(x,y,a=.4,s=1,t=0,socks=0,o={}){a+=sin(t*1.6)*.07;y+=sin(t*1.3)*4;const c=cos(a),n=sin(a),q=(u,v)=>[x+s*(u*c-v*n),y+s*(u*n+v*c)],T=q(0,-30),L=q(-20,-6),Rr=q(20,-6),Bm=q(0,30),e=[];
 e.push(st([[...T,1],[...Rr,1],[...Bm,1],[...L,1],[...T,1]],{f:1}),st([T,q(2,-6),Bm]),st([L,q(-4,-8),q(6,-4),Rr]));const w=i=>sin(t*3-i*.9)*4;const tl=o.notail?[]:[Bm,q(12+w(1)*.6,38),q(17+w(2)*.6,50),q(29+w(3)*.7,56),q(34+w(4),69)];if(tl.length){e.push(st(tl));for(const i of[2,3]){const[bx,by]=tl[i];e.push(st([[bx,by],[bx-6,by-4],[bx-6,by+4],[bx,by],[bx+6,by-4],[bx+6,by+4],[bx,by]],{w:.8}))}}
 if(socks)for(const i of[-1,1]){const[bx,by]=q(i*9,34+(i>0?4:0));e.push(st([[bx,by-6,1],[bx+6,by-6,1],[bx+6,by+8],[bx+13,by+12],[bx+11,by+17],[bx+2,by+16],[bx,by+8],[bx,by-6,1]],{f:1,w:.8}))}
 if(o.letter){const[bx,by]=q(3,46);e.push(...envelope(bx,by,.6,a*.5))}return{x:e,tie:Bm}}
const string=(a,b,sag=14,t=0)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2+sag+sin(t*2)*2];return st([a,[(a[0]*.6+m[0]*.4),(a[1]*.55+m[1]*.45)+sag*.3],m,[(b[0]*.6+m[0]*.4),(b[1]*.6+m[1]*.4)],b],{w:.7})};
const envelope=(x,y,s=1,a=0)=>{const c=cos(a),n=sin(a),q=(u,v,k)=>[x+s*(u*c-v*n),y+s*(u*n+v*c),k];return[st([q(-16,-10,1),q(16,-10,1),q(16,10,1),q(-16,10,1),q(-16,-10,1)],{f:1,w:.85}),st([q(-16,-10,1),q(0,3,1),q(16,-10,1)],{w:.85})]};
const paper=(x,y,w,h,a=0,n=0)=>{const c=cos(a),s=sin(a),q=(u,v,k)=>[x+u*c-v*s,y+u*s+v*c,k];const r=[st([q(-w/2,-h/2,1),q(w/2,-h/2,1),q(w/2,h/2,1),q(-w/2,h/2,1),q(-w/2,-h/2,1)],{f:1})];for(let i=0;i<n;i++){const v=-h/2+h*(i+1)/(n+1);r.push(st([q(-w*.36,v),q(-w*.1,v-1.5),q(w*.1,v+1.2),q(w*(i===n-1?.05:.34),v)],{w:.6}))}return r};
const moon=(x,y,r,mood='flat',t=0)=>[st(circle(x,y,r),{f:1}),st([[x-r*.42,y-r*.12],[x-r*.3,y-r*.02],[x-r*.16,y-r*.12]],{w:.8}),st([[x+r*.16,y-r*.12],[x+r*.3,y-r*.02],[x+r*.42,y-r*.12]],{w:.8}),st(mood==='smile'?[[x-r*.3,y+r*.3],[x,y+r*.48],[x+r*.3,y+r*.3]]:[[x-r*.24,y+r*.48],[x,y+r*.36],[x+r*.24,y+r*.48]],{w:.8})];
const star=(x,y,s=4)=>[st([[x-s,y],[x+s,y]],{w:.6}),st([[x,y-s],[x,y+s]],{w:.6})];
const sun=(x,y,r)=>[st(circle(x,y,r)),...Array.from({length:8},(_,i)=>{const a=i*PI/4;return st([[x+cos(a)*r*1.4,y+sin(a)*r*1.4],[x+cos(a)*r*1.8,y+sin(a)*r*1.8]],{w:.8})})];
const house=(x,w,h,o={},y=0)=>{const m=[[x,y,1],[x,y-h,1],[x-4,y-h,1],[x-4,y-h-7,1],...(o.dome?[[x+w*.3,y-h-7,1],[x+w*.34,y-h-22],[x+w*.5,y-h-30],[x+w*.66,y-h-22],[x+w*.7,y-h-7,1]]:[]),[x+w+4,y-h-7,1],[x+w+4,y-h,1],[x+w,y-h,1],[x+w,y,1]],e=[];const dx=x+w*(o.d??.5);
 if(!o.nodoor)e.push(st([[dx-9,y,1],[dx-9,y-24],[dx,y-34],[dx+9,y-24],[dx+9,y,1]]),st([[dx+4,y-15],[dx+5,y-14]],{w:1.2}));for(const u of o.win||[])e.push(st([[x+w*u-7,y-h*.86,1],[x+w*u+7,y-h*.86,1],[x+w*u+7,y-h*.86+15,1],[x+w*u-7,y-h*.86+15,1],[x+w*u-7,y-h*.86,1]],{w:.85}),st([[x+w*u,y-h*.86],[x+w*u,y-h*.86+15]],{w:.7}));return{m,x:e,b:[],f:[m]}};
const tree=(x,h=70,t=0,y=0)=>{const w=sin(t*1.1)*2;return{m:[[x-4,y],[x-3,y-h*.45],[x-18+w,y-h*.44],[x-27+w,y-h*.62],[x-18+w,y-h*.8],[x-14+w,y-h],[x+3+w,y-h*1.08],[x+17+w,y-h*.95],[x+25+w,y-h*.74],[x+20+w,y-h*.5],[x+4,y-h*.45],[x+5,y]],x:[],b:[]}};
const table=(x,w,h)=>({m:[[x,0,1],[x+3,-h+4,1],[x-6,-h+4,1],[x-6,-h,1],[x+w+6,-h,1],[x+w+6,-h+4,1],[x+w-3,-h+4,1],[x+w,0,1]],x:[],b:[]});
const drawers=(x,w,h,open=0)=>{const m=[[x,0,1],[x,-h,1],[x-5,-h,1],[x-5,-h-5,1],[x+w+5,-h-5,1],[x+w+5,-h,1],[x+w,-h,1],[x+w,0,1]],e=[];for(let i=0;i<3;i++){const y=-h+6+i*(h-6)/3,hh=(h-6)/3-5;if(i===open-1){e.push(st([[x-10,y+6,1],[x+w+10,y+6,1],[x+w+10,y+hh+10,1],[x-10,y+hh+10,1],[x-10,y+6,1]],{f:1}),st([[x-10,y+6,1],[x+4,y,1],[x+w-4,y,1],[x+w+10,y+6,1]],{w:.8}))}else e.push(st([[x+5,y,1],[x+w-5,y,1],[x+w-5,y+hh,1],[x+5,y+hh,1],[x+5,y,1]],{w:.85}));const yy=i===open-1?y+hh*.5+8:y+hh/2;e.push(st(circle(x+w/2,yy,2.4),{w:.8}))}return{m,x:e,b:[],f:[m]}};
const bench=(x,w)=>({m:[[x,0,1],[x+4,-24,1],[x-4,-24,1],[x-4,-28,1],[x+w+4,-28,1],[x+w+4,-24,1],[x+w-4,-24,1],[x+w,0,1]],x:[],b:[st([[x+2,-28],[x-3,-58,1],[x+w+3,-58,1],[x+w-2,-28]]),st([[x-1,-44],[x+w+1,-44]],{w:.8})]});
const benchBack=(x,w)=>[st([[x,0,1],[x+4,-24,1],[x-4,-24,1],[x-4,-28,1],[x+w+4,-28,1],[x+w+4,-24,1],[x+w-4,-24,1],[x+w,0,1]]),...bench(x,w).b];
const lighthouse=(x,s=1,t=0,o={})=>{const q=(u,v,k)=>P3(x+u*s,(o.y||0)+v*s,k);const L=[[-62,0],[-48,-13],[-31,-11],[-23,-15,1],[-14,-128,1],[-22,-128,1],[-22,-134,1],[-11,-134,1],[-11,-156,1],[-15,-156,1],[-8,-168],[0,-174,1]],m=[...L.map(p=>q(...p)),...L.slice(0,-1).reverse().map(p=>q(-p[0],p[1],p[2]))],e=[st([q(-10,-14,1),q(-10,-36),q(0,-45),q(10,-36),q(10,-14,1)]),st([q(-19,-62),q(0,-58),q(19,-62)],{w:.7}),st([q(-16.5,-95),q(0,-91),q(16.5,-95)],{w:.7}),st(circle(...q(0,-78),4*s,5*s),{w:.8})],b=[];const lit=o.lit??1;
 if(lit>.05){e.push(st(circle(...q(0,-145),5*s*lit),{w:1.2}));const a=o.a??(sin(t*.7)*.12),D=o.dir||1,len=(o.len||150)*lit;for(const g of[-.13,.13])b.push(st([q(D*14,-145+g*30),[x+D*(14*s+len*cos(a+g*1.2)),(o.y||0)-145*s+len*sin(a+g*1.2)]],{w:.7,dash:1}))}else e.push(st([q(-3,-141),q(3,-149)],{w:.7}));return{m,x:e,b,f:[m],lamp:q(0,-145)}};
// boat on the water with somebody in it
const boat=(x,y,s,t,o={})=>{const r=sin(t*1.4)*.05,c=cos(r),n=sin(r),q=(u,v,k)=>[x+s*(u*c-v*n),y+s*(u*n+v*c),k];const pp=person({...o,x:0,y:0},t),up=p=>p.map(a=>q(a[0]*.86,a[1]*.86-4,a[2]));return{m:[q(-50,6),q(-66,-27,1),q(-30,-21),...up(pp.m.slice(2,-3)),q(32,-21),q(72,-31,1),q(52,6)],x:[...pp.x.slice(1).map(e=>({...e,p:up(e.p)})),st([q(-60,-14),q(-20,-9),q(20,-9),q(64,-17)],{w:.7})],b:[],hand:q(...pp.hand),f:[]}};
const goatHead=(cx,cy,R,t=0,o={})=>{const q=(x,y,k)=>P3(cx+R*x*(o.fl?-1:1),cy+R*y,k),ch=o.chew?sin(t*9)*.07:0;const m=[q(-.6,1.25),q(-.62,.4),q(-.55,-.15),q(-1.25,-.12),q(-1.3,.12),q(-.62,.06),q(-.45,-.35),q(0,-.62),q(.45,-.4),q(1.05,.12),q(1.38,.38),q(1.36,.62),q(1.12,.72+ch),q(1.05,.9+ch),q(.7,.92+ch),q(.62,1.0),q(.5,1.62,1),q(.3,.98),q(.15,1.3)];
 const x=[st([q(-.22,-.55),q(-.4,-1.1),q(-.85,-1.4),q(-.72,-.95),q(-.42,-.45)],{f:1}),st([q(.1,-.6),q(.05,-1.2),q(-.35,-1.6),q(-.25,-1.1),q(-.08,-.58)],{f:1}),st([q(1.14,.42),q(1.2,.46)],{w:1.1}),st(o.smile?[q(.55,.55),q(.8,.76+ch),q(1.12,.7+ch)]:[q(.62,.66+ch),q(1.12,.7+ch)]),o.shut?st([q(.12,-.08),q(.28,-.18),q(.44,-.08)]):st(circle(...q(.3,-.08).slice(0,2),R*.12),{w:.9}),o.shut?st([]):st([q(.24,-.08),q(.38,-.08)],{w:1.3})];
 if(o.cap)x.push(st([q(-.5,-.42),q(-.5,-.95),q(.05,-1.2),q(.62,-.9),q(.66,-.42),q(1.15,-.28),q(1.1,-.18),q(.5,-.34),q(-.5,-.42)],{f:1}),st([q(-.48,-.62),q(.1,-.72),q(.62,-.58)],{w:.8}));return{m,x}};
const goat=(x,s,t,o={})=>{const h=goatHead(44,-62,16,t,o),k=.6*sin(t*2);const M=[[-34,0,1],[-36,-20],[-33,-34],[-37,-46],[-47,-56+k],[-41,-58+k],[-31,-52],[0,-54],[20,-56],...h.m,[33,-38],[31,-22],[32,0,1]];const q=p=>mv(p,x,0,s,o.fl);let m=q(M);if(o.fl)m=m.reverse();return{m,x:[st(q([[-34,0],[-28,0],[-28,-20],[-20,-28],[0,-25],[20,-28],[25,-20],[25,0],[32,0]])),st(q([[-20,-28],[-19,0],[-13,0],[-14,-26]]),{w:.9}),st(q([[12,-26],[12,0],[18,0],[20,-28]]),{w:.9}),...h.x.map(e=>({...e,p:q(e.p)}))],b:[],f:[m]}};
// a bus of five windows; heads: list of small people
const bus=(x,s,t,heads=[],o={})=>{const j=(o.go?sin(t*17)*.7:0),q=(u,v,k)=>P3(x+u*s,(v+(v<-8?j:0))*s,k);const m=[q(-128,0),q(-122,-6),q(-128,-16,1),q(-128,-78),q(-120,-92),q(-60,-95),q(80,-95),q(108,-92),q(120,-62),q(128,-48),q(130,-16,1),q(124,-6),q(132,0)],e=[],a=(o.go?t*7:0);
 for(const u of[-80,82])e.push(st(circle(...q(u,-13),14*s),{f:1}),st(circle(...q(u,-13),4*s),{w:.8}),st([q(u+cos(a)*4,-13+sin(a)*4),q(u+cos(a)*13,-13+sin(a)*13)],{w:.7}));
 for(let i=0;i<4;i++){const u=-112+i*47;e.push(st([q(u,-50,1),q(u,-82,1),q(u+39,-82,1),q(u+39,-50,1),q(u,-50,1)],{w:.9}));const h=heads[i];if(h){const g=h.goat?goatHead(0,0,9.5,t+i,h):null;const cx=u+19,cy=-61+(h.dy||0),R=h.R||9.5;if(g)e.push(st(g.m.slice(1,-2).map(p=>q(cx+p[0],cy+p[1]-2,p[2])),{w:.85}),...g.x.map(z=>({...z,w:(z.w||1)*.8,p:z.p.map(p=>q(cx+p[0],cy+p[1]-2,p[2]))})));else{const hp=headPts(cx,cy,R,h.tilt||0,h).filter(p=>p[1]<-51);e.push(st(hp.map(p=>q(...p)),{w:.85}),...face(cx,cy,R,h.tilt||0,h).map(z=>({...z,w:(z.w||1)*.8,p:z.p.map(p=>q(...p))})))}}}
 e.push(st([q(82,-50,1),q(82,-82,1),q(104,-82,1),q(115,-56),q(116,-50,1),q(82,-50,1)],{w:.9}));if(o.drv){const g=goatHead(0,0,9,t,{cap:1,smile:1});e.push(st(g.m.slice(1,-2).map(p=>q(93+p[0]*.9,-60+p[1]*.8,p[2])),{w:.8}),...g.x.map(z=>({...z,w:(z.w||1)*.7,p:z.p.map(p=>q(93+p[0]*.9,-60+p[1]*.8,p[2]))})))}
 e.push(st([q(-128,-36),q(128,-36)],{w:.7}),st([q(121,-26),q(127,-26)],{w:1.4}));if(o.lamp)e.push(st([q(134,-30),q(190,-40)],{w:.6,dash:1}),st([q(134,-24),q(192,-14)],{w:.6,dash:1}));return{m,x:e,b:[],f:[m]}};
const hills=(t,sp,y,a,sd=0,w=.7)=>st(Array.from({length:34},(_,i)=>{const u=-660+i*40,v=(u+t*sp)/90+sd;return[u,y-a*(sin(v)+.6*sin(v*1.7+1)+.5*sin(v*.5))]}),{w});
const wheel=(x,y,r,t=0,a=0)=>[st(circle(x,y,r*.42,r)),st([[x-r*.38,y+sin(a)*r*.3],[x+r*.38,y-sin(a)*r*.3]],{w:.8}),st([[x,y],[x+22,y+34]])];
// joins the pieces from left to right with ground, a hill or water between them
const GR={flat:()=>0,hill:x=>-58*Math.exp(-(x*x)/(2*85*85)),sea:t=>x=>sin(x/17+t*1.6)*3.2+sin(x/41-t)*2.4};
const scene=(pcs,o={})=>{const g=o.g||GR.flat,m=[],W=680;let X=-W;const fill=to=>{const n=Math.max(1,Math.round((to-X)/(o.g?11:60)));for(let i=0;i<n;i++){const u=X+(to-X)*i/n;m.push([u,g(u)])}};const P=pcs.filter(Boolean),L=P.filter(p=>p.m).sort((a,b)=>a.m[0][0]-b.m[0][0]);for(const p of L){const a=p.m[0][0];if(a>X)fill(a);if(m.length)m[m.length-1][2]=m[m.length-1][2]||0;m.push(...p.m);X=p.m[p.m.length-1][0]}fill(W);m.push([W,g(W)]);
 return{m,b:[...(o.back||[]),...P.flatMap(p=>p.b||[])],f:P.flatMap(p=>p.f||[]),x:[...P.flatMap(p=>p.x||[]),...(o.x||[])],tx:o.tx||[],top:o.top}};
