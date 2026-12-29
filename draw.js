// Puts a picture from line.js on a canvas, with a hand that is never perfectly still.
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const nz=(i,s)=>{const v=sin(i*12.9898+s*78.233)*43758.5453;return(v-Math.floor(v))*2-1};
const wob=(p,sd)=>{const a=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return nz(i,s)*(1-u)+nz(i+1,s)*u};let d=0;
 return p.map((q,i)=>{if(i)d+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);return[q[0]+a(d/22,sd)*.75,q[1]+a(d/22,sd+9)*.75,.86+.2*(a(d/60,sd%2+4)+.6)]})};
function stroke(c,p,w,to=1){const e=Math.max(1,Math.floor((p.length-1)*to));c.lineCap=c.lineJoin='round';let i=0;
 while(i<e){c.beginPath();c.moveTo(p[i][0],p[i][1]);const j=Math.min(e,i+5);let s=0;for(let q=i+1;q<=j;q++){c.lineTo(p[q][0],p[q][1]);s+=p[q][2]||1}c.lineWidth=3.1*w*s/(j-i);c.stroke();i=j}}
const fillPath=(c,s,col)=>{c.fillStyle=col;c.beginPath();s.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.fill()};
// o: ink, paper, to (how much of the main line is drawn), ex (how much of the small strokes)
function paint(c,pic,t,o){const sd=calm?1:Math.floor(t*6.5)%7,ex=o.ex??1;c.strokeStyle=o.ink;
 const seg=list=>list.forEach((e,i)=>{if(!e.p||e.p.length<2)return;const v=cl01(ex*1.6-(i/list.length)*.6);if(v<=0)return;const s=wob(smooth(e.p),sd+i%5);
  if(e.f){c.globalAlpha=v;fillPath(c,s,e.f===2?o.ink:o.paper);c.globalAlpha=1}stroke(c,s,(e.w||1)*.92,v)});
 seg(pic.b||[]);if(ex>.4)for(const f of pic.f||[])fillPath(c,smooth(f),o.paper);
 stroke(c,wob(resample(smooth(pic.m),900),sd),1.08,o.to??1);seg(pic.x||[]);
 if(ex>.55)for(const a of pic.tx||[]){c.globalAlpha=cl01((ex-.55)*3);c.fillStyle=o.ink;c.textAlign='center';c.font=(a.i?'italic ':'')+a.z+'px Baskervville,Baskerville,serif';c.fillText(a.s,a.x,a.y);c.globalAlpha=1}}
// Gives a canvas the size of its box and returns its drawing context.
function sized(cv){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);return{c,w:r.width,h:r.height}}

// ---------- the three pictures of the first page: one line that runs through all of them ----------
const PICS={
spoken(t){const b=t*4.6,sb=sin(b),lA=Math.max(0,sb),lB=Math.max(0,-sb),up=.5+.5*sb,dn=1-up; // a man dancing to the sound: knees up in turn, arms pumping, head swaying
  const p=person({x:-92,hair:'tuft',mouth:sin(t*2.3)>0?'open':'smile',legs:[-.2+lA*1.05,-.2+lA*.15,.2+lB*1.05,.12+lB*.1],up:Math.abs(sb)*3,
   arms:[-(.9+.9*dn),-(1.4+1*dn),1.2+.9*up,1.7+.8*up],tilt:sb*.16,lean:sin(b/2)*.07},t),wave=[];
 for(let x=-34;x<=250;x+=5){const u=(x+34)/284,env=sin(PI*u)**.8*(.62+.38*sin(x/31-t*2.2));wave.push([x,-env*(24+44*sin(x/5.2-t*7))])}
 const s=scene([p,{m:wave,x:[],b:[]}]);return s},
grammar(t){const p=person({x:-104+sin(t*26)*.5,hair:'bald',brow:1,mouth:'sad',arms:[-.2,.1,1.9,2.35],tilt:-.12,lean:.06},t), // an angry man: frown, lowered brow, a slight tremble and marks of temper over his head
  hd=p.head,pu=1+.25*sin(t*6),mad=[-.55,-.15,.25].map(a=>{a-=PI/2;const r0=p.R*1.55,r1=p.R*(1.55+.45*pu);return st([[hd[0]+cos(a)*r0,hd[1]+sin(a)*r0],[hd[0]+cos(a)*r1,hd[1]+sin(a)*r1]],{w:.9})}),w=k=>sin(t*1.1+k)*2.2,S=[34+w(0),-232],N=[-22+w(.5),-184],V=[92+w(.8),-184],a=[-46+w(1),-134],b=[4+w(1.3),-134],v=[64+w(1.6),-134],o=[122+w(1.8),-134];
 const dn=q=>[q[0],q[1]+7],up=q=>[q[0],q[1]-15],br=(q,r)=>st([dn(q),up(r)],{w:.85}),T=(q,s)=>({s,x:q[0],y:q[1]+2,z:17}),L=(q,s)=>({s,x:q[0],y:q[1]+30,z:19,i:1});
 return{...scene([p]),x:[...scene([p]).x,...mad,st([p.hand,[p.hand[0]+1,p.hand[1]-52],[S[0]-74,S[1]+20],[S[0]-46,S[1]-5],[S[0]-12,S[1]-6]],{w:.7}),br(S,N),br(S,V),br(N,a),br(N,b),br(V,v),br(V,o)],tx:[T(S,'S'),T(N,'NP'),T(V,'VP'),T(a,'Det'),T(b,'N'),T(v,'V'),T(o,'NP'),L(a,'The'),L(b,'girl'),L(v,'holds'),L(o,'it')]}},
research(t){const g=x=>x<-30?0:-(x+30)*.52-6*(1-Math.exp(-(x+30)/20)),p=person({x:-96,kid:1,hair:'tuft',arms:[-.2,.15,1.1,1.75],lean:.05},t),h=p.hand,D=[[4,-62],[22,-16],[40,-74],[58,-30],[66,-92],[88,-52],[96,-118],[112,-70],[124,-136],[142,-92],[150,-152],[168,-108],[30,-104],[80,-140],[128,-186]];
 return{...scene([p],{g}),x:[...scene([p],{g}).x,st([[h[0]+2,h[1]+1],[h[0]+12,h[1]-9]],{w:1.4}),st(circle(h[0]+22,h[1]-19,14),{w:.9}),...D.map((d,i)=>st(circle(d[0]+sin(t*.9+i)*1.2,d[1]+sin(t*1.2+i*2)*1.6,4.4),{w:.85,f:i%3?1:2}))]}}};
