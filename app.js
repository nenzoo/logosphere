// Fall Term Review: home page, lessons, exercises, review tests and progress.
const MOD=[
 {id:'spoken',name:'Spoken English',bg:'#f2a516',ink:'#3a0d16',mark:'#d98b00',ex:'#a34e00',pr:'#7d2440'},
 {id:'grammar',name:'Grammar III',bg:'#123b30',ink:'#a4e3b0',mark:'#2f7d63',ex:'#1a7a50',pr:'#14596e'},
 {id:'research',name:'Research',bg:'#33203f',ink:'#ffb38a',mark:'#8a4f9e',ex:'#85459c',pr:'#a0472a'}];
const PASS=.8,KEY='inside-english-1',$=s=>document.querySelector(s),main=$('#main'),head=$('#top');

// ---------- progress, kept on the student's own device ----------
// R holds every student who has used this device; S is the one who is studying now.
let R={who:'',all:{}},S={};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.all){R=x;S=R.all[R.who]||{}}else if(x){S=x;if(S.name)R.who='n:'+S.name.trim().toLowerCase()}}catch(e){}
const save=()=>{R.all[R.who]=S;try{localStorage.setItem(KEY,JSON.stringify(R))}catch(e){}};
function setName(n,fix){const k='n:'+n.toLowerCase();if(k!==R.who){if(fix&&R.all[k])return false;if(fix||!S.name&&!R.all[k])delete R.all[R.who];else{if(!S.name)delete R.all[R.who];S=R.all[k]||{}}R.who=k}S.name=n;save();return true}
const st8=id=>S[id]=S[id]||{done:{},max:{},step:{},last:0};
const L=id=>LESSONS[id].lessons,passed=id=>L(id).filter((_,i)=>st8(id).done[i]).length;
const isOpen=(id,i)=>S.open||i===0||!!st8(id).done[i-1]||!!st8(id).done[i];
const current=id=>{const s=st8(id);if(!s.done[s.last]&&isOpen(id,s.last))return s.last;const n=L(id).findIndex((_,i)=>!s.done[i]);return n};

// ---------- text ----------
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=s=>esc(s).replace(/(^|[\s(\[*:;,“])(\/(?=[^\s\/])[^\/\n]{1,70}?\/)(?![a-z])/g,'$1<span class="ipa">$2</span>')
 .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/~([^~]+)~/g,'<s>$1</s>').replace(/_{3,}/g,'<span class="gap" role="img" aria-label="blank"></span>').replace(/<\/span>(?=[<\w])/g,m=>m);
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// A new order every time: the first question changes, and the right answer never stays in the same place twice running.
const was=new WeakMap(),remix=(o,a,first)=>{let m,n=0,at;do{m=mix(a);at=first?a.indexOf(m[0]):m.indexOf(a[0])}while(a.length>1&&at===was.get(o)&&n++<60);was.set(o,at);return m};
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const btn=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
const TICK='<svg class="tick" viewBox="0 0 26 26" role="img" aria-label="right"><path d="M3 14C6 16 8 19 10 22 13 14 17 8 24 3" fill="none" stroke="#1b1a17" stroke-width="2.6" stroke-linecap="round"/></svg>';
// Draws a sentence tree from [S [NP The cat] [VP slept]]
// With blank, every label except the top S is an empty box to fill in.
function treeOf(s,blank){let i=0,id=0;const node=()=>{i++;let w='';while(!/[\s\]]/.test(s[i]))w+=s[i++];const n={w,k:[],t:''};while(s[i]!==']'){if(s[i]==='[')n.k.push(node());else n.t+=s[i++]}i++;n.t=n.t.trim();return n},R=node();let x=0,deep=0;
 const lay=(n,d)=>{n.y=d*(blank?70:62)+24;deep=Math.max(deep,n.y+(n.t?50:0));if(!n.k.length){const w=Math.max(46,n.t.length*9.5+18);n.x=x+w/2;n.hw=w/2-8;x+=w;return}n.k.forEach(q=>lay(q,d+1));n.x=(n.k[0].x+n.k[n.k.length-1].x)/2};lay(R,0);let o='';
 const dr=n=>{const me=id++;o+=blank&&me?`<g class="slot" data-i="${me-1}" tabindex="0" role="button"><rect x="${n.x-22}" y="${n.y-22}" width="44" height="31"/><text x="${n.x}" y="${n.y}"></text></g>`:`<text x="${n.x}" y="${n.y}">${esc(n.w)}</text>`;if(n.t)o+=(n.t.includes(' ')?`<path d="M${n.x} ${n.y+7}L${n.x-n.hw} ${n.y+33}L${n.x+n.hw} ${n.y+32}Z"/>`:`<path d="M${n.x} ${n.y+(blank?11:8)}L${n.x+1} ${n.y+27}"/>`)+`<text class="w" x="${n.x}" y="${n.y+48}">${esc(n.t)}</text>`;n.k.forEach(q=>{const mx=(n.x+q.x)/2,my=(n.y+q.y)/2-4;o+=`<path d="M${n.x} ${n.y+(blank?10:7)}Q${mx+2} ${my-2} ${q.x} ${q.y-(blank?23:17)}"/>`;dr(q)})};dr(R);
 return `<svg class="tree" style="max-width:${Math.round(x*1.15)}px" viewBox="0 0 ${x} ${deep+8}" ${blank?'role="group" aria-label="A tree to complete"':`role="img" aria-label="Tree: ${esc(s)}"`}>${o}</svg>`}
const textOf=d=>d.text.map(([k,t])=>k==='t'?treeOf(t):`<p class="${k}">${fmt(t)}</p>`).join('');
const plain=s=>s.toLowerCase().replace(/[’‘`]/g,"'").replace(/[.,;:!?"“”()]/g,' ').replace(/\s+/g,' ').trim();

// ---------- one question ----------
// instant: the answer is marked at once. Otherwise the exercise marks all its questions together.
function ask(q,o={}){const box=el('fieldset','q'),why=el('p','why');why.setAttribute('role','status');if(o.tag)box.append(el('p','where',o.tag));box.append(el('legend','',(o.n?o.n+'. ':'')+fmt(q.q)));let val=null;const api={box,q,given:()=>val!==null,right:()=>false};
 const verdict=(ok,show)=>{why.innerHTML=(ok?'<b>Right.</b> ':'<b class="n">Not quite.</b> ')+fmt(q.why)+(show||'')};
 if(q.k==='?'){const list=el('div','opts');box.append(list);api.right=()=>val===q.a[0];
  remix(q,q.a).forEach(a=>{const b=btn('',fmt(a),()=>{val=a;list.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(o.instant)api.mark(true);o.change&&o.change()});b.setAttribute('aria-pressed',false);b.v=a;list.append(b)});
  api.mark=tell=>{const ok=api.right();list.querySelectorAll('button').forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed',false);if(b.v===val&&!ok)b.classList.add('no');else if(b.v===q.a[0]&&(ok||tell))b.insertAdjacentHTML('beforeend',TICK);else b.classList.add('dim')});verdict(ok);o.done&&o.done(ok)}}
 if('twi'.includes(q.k)){const ipa=q.k==='i',i=el('input',ipa?'ipa':'');i.setAttribute('aria-label',ipa?'Your answer in phonetic symbols':'Your answer');i.autocomplete='off';i.spellcheck=false;i.autocapitalize='off';i.setAttribute('autocorrect','off');i.oninput=()=>{val=i.value.trim()?i.value:null;o.change&&o.change()};box.append(i);
  const same={t:plain,w:marks,i:sounds}[q.k];api.right=()=>val!==null&&q.a.some(a=>same(a)===same(val));
  if(ipa){i.inputMode='none';i.placeholder='Tap here for the symbols';i.onfocus=()=>keys(i);i.onclick=()=>keys(i)}else i.onfocus=()=>KEYS&&KEYS.remove();
  if(o.instant)i.onkeydown=e=>{if(e.key==='Enter'&&val!==null)api.mark(true)};
  api.mark=tell=>{const ok=api.right();if(KEYS&&KEYS.at===i)KEYS.remove();i.disabled=true;i.classList.toggle('no',!ok);const near=q.k==='w'&&!ok&&val!==null&&q.a.some(a=>plain(a)===plain(val))?' <em>The words are right. Look at the punctuation.</em>':ipa&&!ok?start(val,q.a):'';
   verdict(ok,near+(!ok&&tell?' <em>Answer:</em> '+(ipa?`<span class="ipa">/${q.a[0]}/</span>`:esc(q.a[0])):''));o.done&&o.done(ok)}}
 if(q.k==='b'){const want=[...q.a[0].matchAll(/\[(\w+)/g)].slice(1).map(x=>x[1]),put=want.map(()=>''),pic=el('div','grow',treeOf(q.a[0],1)),pad=el('div','labels'),G=[...pic.querySelectorAll('.slot')];let at=0,over=false;box.append(el('p','where','Tap a box, then tap its label.'),pic,pad);
  const draw=()=>G.forEach((g,j)=>{g.lastChild.textContent=put[j];g.classList.toggle('on',!over&&j===at);g.setAttribute('aria-label',`Label ${j+1}: ${put[j]||'empty'}`)});
  G.forEach((g,j)=>{g.onclick=()=>{if(!over){at=j;draw()}};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}});
  ['S','NP','VP','AP','PP','CP','Det','N','V','Adj','P','C'].forEach(t=>pad.append(btn('',t,()=>{put[at]=t;G[at].classList.remove('bad');for(let j=1;j<=want.length;j++){const k=(at+j)%want.length;if(!put[k]||G[k].classList.contains('bad')){at=k;break}}val=put.every(Boolean)?put:null;o.change&&o.change();draw()})));draw();
  api.right=()=>put.every((x,j)=>x===want[j]);
  // First check of a wrong tree: the wrong labels turn red and can be changed.
  api.hint=()=>{const n=put.filter((x,j)=>x===want[j]).length;G.forEach((g,j)=>g.classList.toggle('bad',put[j]!==want[j]));at=put.findIndex((x,j)=>x!==want[j]);draw();why.innerHTML=`<b class="n">Not yet.</b> ${n} of ${want.length} labels ${n===1?'is':'are'} right. Correct the red ones, then check again.`};
  api.mark=tell=>{const ok=api.right(),n=put.filter((x,j)=>x===want[j]).length;over=true;G.forEach((g,j)=>{g.classList.remove('bad');if(put[j]!==want[j]){g.classList.add('bad');if(tell)put[j]=want[j]}g.removeAttribute('tabindex')});draw();pad.remove();verdict(ok,ok?'':` <em>${n} of ${want.length} labels ${n===1?'is':'are'} right.</em>`+(tell?' The right labels are now in the tree, and the ones you missed are in red.':' The wrong ones are in red.'));o.done&&o.done(ok)}}
 if(q.k==='m'){const row=el('div','tap'),on=new Set;box.append(row);q.a.forEach((w,j)=>{const b=btn('',fmt(w),()=>{on.has(j)?on.delete(j):on.add(j);b.setAttribute('aria-pressed',on.has(j));val=on.size?on:null;o.change&&o.change()});b.setAttribute('aria-pressed',false);row.append(b)});
  api.right=()=>on.size===q.r.length&&q.r.every(j=>on.has(j));
  api.mark=tell=>{const ok=api.right();[...row.children].forEach((b,j)=>{b.disabled=true;if(on.has(j)&&!q.r.includes(j)&&tell)b.classList.add('no');if(tell||ok)b.setAttribute('aria-pressed',q.r.includes(j))});row.classList.toggle('miss',!ok&&!tell);verdict(ok);o.done&&o.done(ok)}}
 if(q.k==='o'){const row=el('div','ord'),pool=el('div','pool');box.append(el('p','quiet','Tap the pieces in order. Tap one again to take it back.'),row,pool);box.children[1].style.textDecoration='none';let put=[],rest=mix(q.a.map((s,i)=>[s,i]));if(rest.every((x,i)=>x[1]===i))rest.reverse();
  const draw=()=>{row.innerHTML='';pool.innerHTML='';put.forEach(x=>row.append(btn('',fmt(x[0]),()=>{put=put.filter(y=>y!==x);rest.push(x);draw()})));rest.forEach(x=>pool.append(btn('',fmt(x[0]),()=>{rest=rest.filter(y=>y!==x);put.push(x);draw()})));val=rest.length?null:put;o.change&&o.change()};draw();
  api.right=()=>val&&val.every((x,i)=>x[0]===q.a[i]);api.mark=()=>{const ok=api.right();row.querySelectorAll('button').forEach(b=>b.disabled=true);row.classList.toggle('no',!ok);verdict(ok,ok?'':' <em>Compare:</em> '+q.a.map(fmt).join(', ')+'.');o.done&&o.done(ok)}}
 if(o.instant&&q.k!=='?'){const c=btn('go','Check',()=>{if(val===null)return why.textContent=q.k==='o'?'Use all the pieces first.':'Give an answer first.';api.mark(true)}),mk=api.mark;api.mark=t=>{c.remove();mk(t)};const r=el('div','row');r.append(c);box.append(r)}
 box.append(why);return api}

// ---------- written answers ----------
// Punctuation counts here; capitals, kinds of quotation mark and the last full stop do not.
const marks=s=>s.toLowerCase().replace(/[’‘`]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').replace(/ ([,;:.!?])/g,'$1').trim().replace(/\.$/,'').replace(/\.(['"])$/,'$1');
// Slashes, stress marks and dots are optional in a transcription.
const sounds=s=>s.toLowerCase().replace(/[\/\[\]ˈˌ'’.\s‿()\u0329]/g,'').replace(/:/g,'ː').replace(/g/g,'ɡ').replace(/ɹ/g,'r').replace(/ɛ/g,'e');
const SOUND=/tʃ|dʒ|eɪ|aɪ|ɔɪ|əʊ|aʊ|ɪə|eə|ʊə|.ː|./gu,split=s=>s.match(SOUND)||[];
const start=(val,a)=>{if(val===null)return '';const v=split(sounds(val)),n=Math.max(...a.map(x=>{const t=split(x);let k=0;while(k<v.length&&k<t.length&&v[k]===t[k])k++;return k}));return n?` <em>${n===1?'The first sound is':`The first ${n} sounds are`} right.</em>`:''};
// The keyboard of symbols appears under the answer that the student is writing.
let KEYS=null;const SYM=['p b t d k ɡ f v θ ð s z ʃ ʒ tʃ dʒ h m n ŋ l r w j','iː ɪ e æ ʌ ə ɜː ɑː ɒ ɔː ʊ uː','eɪ aɪ ɔɪ əʊ aʊ ɪə eə ʊə'];
const NAME={'ɡ':'g','θ':'th, as in thin','ð':'th, as in this','ʃ':'sh','ʒ':'the middle of vision','tʃ':'ch','dʒ':'j, as in juice','ŋ':'ng','j':'y, as in yes','iː':'as in see','ɪ':'as in sit','e':'as in ten','æ':'as in cat','ʌ':'as in cup','ə':'schwa','ɜː':'as in girl','ɑː':'as in car','ɒ':'as in dog','ɔː':'as in door','ʊ':'as in good','uː':'as in food','eɪ':'as in day','aɪ':'as in my','ɔɪ':'as in boy','əʊ':'as in go','aʊ':'as in now','ɪə':'as in near','eə':'as in hair','ʊə':'as in tour'};
function keys(i){if(i.disabled)return;if(!KEYS){KEYS=el('div','keyb');KEYS.setAttribute('role','group');KEYS.setAttribute('aria-label','Phonetic symbols');
  const put=t=>{const i=KEYS.at,a=i.selectionStart??i.value.length,b=i.selectionEnd??a;if(t===null){let from=a;if(a===b&&a){const p=split(i.value.slice(0,a));from=a-(p.pop()||'').length}i.setRangeText('',from,b,'end')}else i.setRangeText(t,a,b,'end');i.oninput()};
  SYM.forEach(line=>{const d=el('div');line.split(' ').forEach(s=>{const b=btn('ipa',s,()=>put(s));if(NAME[s]){b.title=NAME[s];b.setAttribute('aria-label',s+', '+NAME[s])}d.append(b)});KEYS.append(d)});KEYS.lastChild.append(btn('del','Delete',()=>put(null)));KEYS.onpointerdown=e=>e.preventDefault();KEYS.onmousedown=e=>e.preventDefault()}
 KEYS.at=i;if(i.nextSibling!==KEYS)i.after(KEYS)}

// ---------- the student's small figure on the line at the top of a lesson ----------
let stop=()=>{};
function road(cv,marks){let x=0,to=0,mood='',until=0,t0=performance.now(),raf,lastF=0,px=0;const ink='#1b1a17',paper='#fbf8f0';
 const frame=now=>{raf=calm?0:requestAnimationFrame(frame);if(!calm&&now-lastF<33)return;const dt=Math.min(.1,(now-lastF)/1000);lastF=now;const t=calm?1:(now-t0)/1000,{c,w,h}=sized(cv);if(!w)return;
  const go=Math.abs(to-x)>.002;if(calm)x=to;else if(go){x+=Math.sign(to-x)*Math.min(Math.abs(to-x),dt*.16);px+=dt*8}
  const k=h/150,W=w/k,A=34,B=W-42,at=u=>A+(B-A)*u,m=now<until?mood:'';c.setTransform(c.getTransform().scale(k,k));c.translate(0,136);
  const jump=m==='yes'&&!calm?Math.abs(sin(t*7))*9:0;
  const p=person({x:at(x),s:.92,hair:'tuft',kid:1,up:0,flip:to<x-.002,legs:go&&!calm?walk(px,.5):undefined,arms:m==='yes'?[-2.6,-2.8,2.6,2.8]:go?swing(px,.5):undefined,mouth:m==='no'?'sad':m==='yes'?'open':'smile',tilt:m==='no'?.2:0},t);
  const lift=q=>q.map(s=>[s[0],s[1]-jump,s[2]]),x0=p.x0,x1=p.x1,X=[];
  marks.forEach(([u,done],i)=>{const a=at(u)+17;if(i===marks.length-1)X.push(st([[a,0],[a,-62]],{w:.9}),st([[a,-62,1],[a+24,-54,1],[a,-44,1]],{w:.9,f:done?2:1}));else X.push(st([[a,0],[a,-26]],{w:.8}),st([[a,-26,1],[a+11,-21,1],[a,-16,1]],{w:.7,f:done?2:1}))});
  c.strokeStyle=ink;X.forEach((e,i)=>{const s=wob(smooth(e.p),i);if(e.f)fillPath(c,s,e.f===2?ink:paper);stroke(c,s,e.w)});
  stroke(c,wob(resample([[x1,0],[W,0]],80),2),.42);
  paint(c,{m:[[0,0],[Math.max(1,x0-1),0,1],...lift(p.m)],f:[lift(p.f[0])],b:p.b.map(e=>({...e,p:lift(e.p)})),x:p.x.map(e=>({...e,p:lift(e.p)}))},t,{ink,paper});
  if(calm&&!raf)return};
 const kick=()=>{if(calm)requestAnimationFrame(frame)};raf=requestAnimationFrame(frame);if(calm)addEventListener('resize',kick);document.fonts&&document.fonts.ready.then(kick);
 stop=()=>{cancelAnimationFrame(raf);removeEventListener('resize',kick);raf=0;stop=()=>{}};
 return{go(u,now){to=u;if(now)x=u;kick()},mood(m,ms=2200){mood=m;until=performance.now()+ms;kick()},mark(i){marks[i][1]=1;kick()}}}

// ---------- first page ----------
function home(){document.body.className='home';document.title='Fall Term Review';document.body.style.removeProperty('--m');
 head.innerHTML='<img src="logo.png" width="341" height="322" alt="École Normale Supérieure"><div><h1>Fall Term Review</h1><p>Prof. Anass Ajouaou</p></div>';
 main.innerHTML=MOD.map(m=>{const n=L(m.id).length,d=passed(m.id),c=current(m.id),s=st8(m.id),fresh=!d&&!s.max[0];const nx=c<0?(s.review?'You have finished this course.':'All lessons passed. The review test is open.'):`${fresh?'Begin with':'Go on with'} lesson ${c+1}, ${esc(L(m.id)[c].title)}`;
  return `<section class="panel" style="--b:${m.bg};--i:${m.ink}"><div class="pic"><canvas data-m="${m.id}" aria-hidden="true"></canvas></div><div class="in"><h2><a href="#${m.id}">${m.name}</a></h2><p class="next">${nx}</p>
  <svg viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="${d} of ${n} lessons passed"><path d="M0 5C16 2 30 8 50 5S84 3 100 5" fill="none" stroke="${m.ink}" stroke-opacity=".45" stroke-width="1.5" vector-effect="non-scaling-stroke"/>${d?`<path d="M0 5C16 2 30 8 50 5S84 3 100 5" fill="none" stroke="${m.ink}" stroke-width="6" vector-effect="non-scaling-stroke" clip-path="inset(-20px ${100-d/n*100}% -20px 0)" />`:''}</svg>
  <small>${d} of ${n} lessons passed</small><br><a class="all" href="#${m.id}-contents">Contents</a></div></section>`}).join('');
 const cvs=[...main.querySelectorAll('canvas')],t0=performance.now();let raf,last=0;
 const draw=now=>{if(!calm)raf=requestAnimationFrame(draw);if(!calm&&now-last<33)return;last=now;const t=calm?1.3:(now-t0)/1000;
  cvs.forEach((cv,i)=>{const m=MOD[i],{c,w,h}=sized(cv);if(!w||!h)return;const wide=innerWidth>820,D=wide?innerWidth*.15:0,k=Math.min(wide?innerWidth/3/360:w/300,h/(wide?300:290)),u=calm?1:cl01((t-i*.75)/1.1);if(u<=0)return;
   c.setTransform(c.getTransform().scale(k,k));c.translate(((i?D*.36:0)+w-(i<2?D*.64:0))/2/k+(i===1?(wide?12:-14):i?-14:-10),(h-(wide?34:i<2?44:26))/k);const pic=PICS[m.id](t),W=w/k/2+30;
   pic.m=pic.m.filter(q=>q[0]>-W-60&&q[0]<W+60);paint(c,pic,t,{ink:m.ink,paper:m.bg,to:ease(u),ex:calm?1:cl01((t-i*.75-.7)/.9)})})};
 raf=requestAnimationFrame(draw);const re=()=>calm&&requestAnimationFrame(draw);addEventListener('resize',re);document.fonts&&document.fonts.ready.then(re);stop=()=>{cancelAnimationFrame(raf);removeEventListener('resize',re);stop=()=>{}}}

// ---------- pages of a course ----------
function page(m,title){document.body.className='page';for(const [k,v] of [['--m',m.mark],['--ex',m.ex],['--pr',m.pr]])document.body.style.setProperty(k,v);document.title=title+' · Fall Term Review';
 head.innerHTML=`<a href="#home" aria-label="Fall Term Review, first page"><img src="logo.png" width="341" height="322" alt="École Normale Supérieure"></a><a class="wide" href="#home">Fall Term Review</a><a href="#${m.id}-contents">${m.name}, contents</a>`;main.innerHTML=''}
function contents(m){page(m,m.name);const s=st8(m.id),all=L(m.id),d=passed(m.id);main.append(el('h1','',m.name),el('p','',`${d} of ${all.length} lessons passed. A lesson opens when you have passed the one before it.${d?` Your score so far is ${score(m.id).now}%.`:''}`),el('p','who',`You are studying as ${esc(S.name)}. <a href="#name">Not you?</a>`));
 const ul=el('ol','list');all.forEach((l,i)=>{const ok=s.done[i],op=isOpen(m.id,i),b=`<span>${i+1}</span><span><b>${esc(l.title)}</b><i>${op?esc(l.goal):'Pass lesson '+i+' first.'}</i></span>${ok?TICK.replace('class="tick"','').replace('"right"','"passed"'):''}`;ul.append(el('li','',op?`<a href="#${m.id}-${i+1}">${b}</a>`:`<span class="l">${b}</span>`))});
 const cm=canMix(m.id),mp=`<span></span><span><b>Mixed practice</b><i>${cm?'Ten questions from the lessons you have passed.':'Opens when you have passed two lessons.'}</i></span>`;ul.append(el('li','',cm?`<a href="#${m.id}-practice">${mp}</a>`:`<span class="l">${mp}</span>`));
 const P=LESSONS[m.id].paras;if(P){const op=P.some(p=>paraOpen(m.id,p)),k=Object.keys(s.para||{}).length,b=`<span></span><span><b>Correct the paragraph</b><i>${op?`Find five mistakes in a short text. ${k} of ${P.length} corrected.`:`Opens when you have passed lesson ${P[0].at}.`}</i></span>`;ul.append(el('li','',op?`<a href="#${m.id}-paragraphs">${b}</a>`:`<span class="l">${b}</span>`))}
 const rv=S.open||d===all.length,b=`<span></span><span><b>Review test</b><i>${s.review?'Passed. See your badge.':rv?'The whole course in one test.':'Opens when all the lessons are passed.'}</i></span>${s.review?TICK.replace('class="tick"',''):''}`;ul.append(el('li','',rv?`<a href="#${m.id}-review">${b}</a>`:`<span class="l">${b}</span>`));main.append(ul)}

function lesson(m,i){const l=L(m.id)[i],s=st8(m.id);if(!isOpen(m.id,i))return contents(m);page(m,l.title);s.last=i;
 const N=l.ideas.length,steps=N+4,E1=N+1;if(s.max[i]==null)s.max[i]=0;let step=s.done[i]&&s.step[i]===steps-1?0:Math.min(s.step[i]||0,s.max[i]);save();
 const cv=el('canvas');cv.id='road';cv.setAttribute('aria-hidden','true');const where=el('p','where'),body=el('div');main.append(cv,where,body);const pos=k=>k/(steps-1);
 const R=road(cv,[[pos(E1),s.max[i]>E1],[pos(E1+1),s.max[i]>E1+1],[1,!!s.done[i]]]);
 const show=(k,first)=>{step=k;s.step[i]=k;s.max[i]=Math.max(s.max[i],k);save();R.go(pos(k),first);body.innerHTML='';where.textContent=`Lesson ${i+1}, part ${k+1} of ${steps}`;
  (k===0?warm:k<=N?idea:k<=N+1+1?drill:finish)(k);if(!first){scrollTo(0,0);const h=body.querySelector('h1,h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});h.style.outline='none'}}};
 const next=(k,text='Go on',on=true)=>{const r=el('div','row'),b=btn('go',text,()=>show(k+1));b.hidden=!on;r.append(b);if(k)r.append(btn('quiet','Back',()=>show(k-1)));body.append(r);return b};
 const mood=ok=>R.mood(ok?'yes':'no',ok?1500:2600);
 function warm(k){body.append(el('h1','',esc(l.title)),el('p','','Two questions first. You have not studied this yet, so just choose what seems right to you.'));let go;const b=ask(l.warm[1],{instant:1,done:ok=>{mood(ok);go.hidden=false}});const a=ask(l.warm[0],{instant:1,done:ok=>{mood(ok);b.box.hidden=false}});b.box.hidden=true;body.append(a.box,b.box);go=next(k,'Begin the lesson',s.max[i]>0)}
 function more(d){const b=btn('quiet','Explain it another way',()=>{const x=el('div','more',`<p>${fmt(d.more)}</p>`);b.replaceWith(x)});return b}
 function idea(k){const d=l.ideas[k-1];body.append(el('h2','',fmt(d.title)),el('div','',textOf(d)),more(d));let go;const q=ask(d.ask,{instant:1,done:ok=>{mood(ok);if(!ok)missed(m.id,[d.ask]);go.hidden=false}});body.append(q.box);go=next(k,k===N?'To the exercises':'Go on',s.max[i]>k)}
 function drill(k){const n=k-N,x=l.ex[n-1];body.append(el('h2','',`Exercise ${n}. ${fmt(x.title)}`),el('p','',x.q.every(q=>q.k==='b')?`Build ${NUM[x.q.length].toLowerCase()} trees, one at a time. If a tree is not right, you can correct it once. You need ${NUM[Math.ceil(x.q.length*PASS-1e-9)].toLowerCase()} to pass the lesson. You can stop and go on later.`:`Answer all five. You need four to ${n===1?'open the next exercise':'pass the lesson'}.`));
  test(x.q,body,{keep:s,pass:()=>{R.mark(n-1);R.mood('yes',4000);if(n===2){s.done[i]=1}s.max[i]=Math.max(s.max[i],k+1);save()},fail:()=>R.mood('no',5000),
   after:(ok,sc,foot,wrong)=>{missed(m.id,wrong);if(ok)foot.append(btn('go',n===1?'To exercise 2':'Finish the lesson',()=>show(k+1)));else{foot.before(el('p','','Would you like to see the explanation again?'));foot.append(btn('go','Yes, show me',()=>again(k,wrong)),btn('go','No, I will try again',()=>show(k)))}}});
  const r=el('div','row');r.append(btn('quiet','Back to the lesson',()=>show(k===N+1?N:1)));body.append(r)}
 function again(k,wrong){body.innerHTML='';const ids=[...new Set(wrong.map(q=>q.at))].sort();body.append(el('h1','','Once more, in other words'));ids.forEach(a=>{const d=l.ideas[a-1];body.append(el('h2','',fmt(d.title)),el('div','',textOf(d)),el('div','more',`<p>${fmt(d.more)}</p>`))});const r=el('div','row');r.append(btn('go','Try the exercise again',()=>show(k)));body.append(r);scrollTo(0,0)}
 function finish(k){R.mark(2);R.mood('yes',5000);const last=i===L(m.id).length-1;body.append(el('h1','','You passed lesson '+(i+1)),el('h2','','Key terms'),el('dl','keys',l.key.map(([a,b])=>`<dt>${fmt(a)}</dt><dd>${fmt(b)}</dd>`).join('')));
  const r=el('div','row'),a=el('a','go',last?'To the review test':`Lesson ${i+2}, ${esc(L(m.id)[i+1].title)}`);a.href='#'+m.id+(last?(passed(m.id)===L(m.id).length||S.open?'-review':'-contents'):'-'+(i+2));r.append(a,btn('quiet','Read this lesson again',()=>show(1)));body.append(r);const pn=(LESSONS[m.id].paras||[]).findIndex(p=>p.at===i+1);if(pn>=0)body.append(el('p','',`A new paragraph is open: <a href="#${m.id}-paragraphs-${pn+1}">${esc(LESSONS[m.id].paras[pn].title)}</a>. Can you find its five mistakes?`));if(canMix(m.id))body.append(el('p','',`Before you go on, you can also do ten questions from all the lessons you have passed: <a href="#${m.id}-practice">mixed practice</a>.`))}
 show(step,true)}

// A set of questions marked together. Four out of five (80%) are needed.
// Trees come one at a time, from easy to hard the first time. Each tree has two chances.
const NTH=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'],NUM=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'];
// Finished trees are saved, so a student can stop and go on later.
function grove(qs,into,o){const kp=o.keep||{},old=kp.grove&&kp.grove.of===qs.length&&kp.grove.r.length<qs.length?kp.grove:null,T=old?old.o.map(i=>qs[i]):was.has(qs)?remix(qs,qs,1):qs.slice(),need=Math.ceil(T.length*PASS-1e-9),res=old?old.r.slice():[],row=el('div','grove'),count=el('p','where'),body=el('div');if(!was.has(qs))was.set(qs,0);into.append(row,count,body);
 const bar=n=>{row.innerHTML=T.map((_,j)=>`<svg viewBox="0 0 44 46" role="img" aria-label="Tree ${j+1}: ${res[j]===1?'done':res[j]===0?'not right':j===n?'now':'to do'}" class="${res[j]===1?'yes':res[j]===0?'not':j===n?'now':''}"><path d="M22 45C23 38 21 32 22 26M22 36C18 33 15 31 13 27M22 33C26 31 29 28 31 25"/><path class="top" d="M22 27C12 31 4 25 7 18 2 11 10 4 16 6 20 0 29 1 31 7 39 7 42 15 37 20 38 27 29 30 22 27Z"/>${res[j]===1?'<path d="M14 16C17 18 18 20 20 22 23 17 26 13 31 9"/>':''}</svg>`).join('')};
 const one=n=>{body.innerHTML='';bar(n);count.textContent=`Tree ${n+1} of ${T.length}`+(n===T.length-1?', the last one':'');let tried=0;
  const a=ask(T[n],{change:()=>{if(!tried)msg.textContent=''}}),msg=el('p','why'),foot=el('div','row');msg.setAttribute('role','status');a.box.style.marginTop='14px';
  const c=btn('go','Check this tree',()=>{if(!a.given())return msg.textContent='Fill every box first.';msg.textContent='';if(!a.right()&&!tried){tried=1;a.hint();return}const ok=a.right();a.mark(true);res[n]=ok?1:0;if(res.length<T.length)kp.grove={of:qs.length,o:T.map(q=>qs.indexOf(q)),r:res};else delete kp.grove;save();c.remove();bar(n+1);
   const done=res.length===T.length,l=T.length-n-1;msg.textContent=(ok?`The ${NTH[n]} tree is done.`:`The ${NTH[n]} tree was not right this time.`)+(done?'':l===1?' One more to go.':` ${NUM[l]} to go.`);
   if(!done){const b=btn('go','Next tree',()=>{one(n+1);into.scrollIntoView();const lg=body.querySelector('legend');lg.tabIndex=-1;lg.style.outline='none';lg.focus({preventScroll:true})});foot.append(b);return}
   const sc=res.filter(Boolean).length,pass=sc>=need,h=el('h2','',`${sc} out of ${T.length} trees. `+(pass?'Passed.':`You need ${need}.`));count.textContent='';foot.before(h);pass?o.pass(sc):o.fail(sc);o.after(pass,sc,foot,T.filter((_,j)=>!res[j]))});
  foot.append(c);body.append(a.box,msg,foot)};one(res.length)}
function test(qs,into,o){if(!o.free&&qs.every(q=>q.k==='b'))return grove(qs,into,o);const need=Math.ceil(qs.length*PASS-1e-9),msg=el('p','why');msg.setAttribute('role','status');const Q=remix(qs,qs,1).map((q,j)=>ask(q,{n:j+1,tag:o.tag&&o.tag(q),change:()=>msg.textContent=''}));Q.forEach(a=>into.append(a.box));const foot=el('div','row');
 const b=btn('go','Check my answers',()=>{const miss=Q.findIndex(a=>!a.given());if(miss>=0){msg.textContent=`Question ${miss+1} has no answer yet.`;return}const wrong=Q.filter(a=>!a.right()).map(a=>a.q),sc=qs.length-wrong.length,ok=sc>=need;Q.forEach(a=>a.mark(ok||o.free));b.remove();
  const h=el('h2','',o.free?`${sc} out of ${qs.length}`:ok?`${sc} out of ${qs.length}. Passed.`:`${sc} out of ${qs.length}. You need ${need}.`);h.tabIndex=-1;h.style.outline='none';msg.before(h);msg.textContent=wrong.length?'Look above to see why '+(wrong.length>1?'some answers were':'one answer was')+' wrong.':'';ok?o.pass(sc):o.fail(sc);o.after(ok,sc,foot,wrong);h.focus({preventScroll:true});h.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})});
 foot.append(b);into.append(msg,foot)}

// ---------- mixed practice: ten questions from the lessons already passed. Questions missed before come back first ----------
const canMix=id=>!!S.open||passed(id)>1;
const BANK={},bank=id=>BANK[id]=BANK[id]||L(id).flatMap((l,i)=>[...l.ideas.map((d,j)=>({q:d.ask,i,key:i+'.a'+j,t:''})),...l.ex.flatMap((e,x)=>e.q.map((q,j)=>({q,i,key:i+'.'+x+j,t:e.title})))]).concat((LESSONS[id].extra||[]).map((q,j)=>({q,i:q.at-1,key:'x'+j,t:'',x:1})),LESSONS[id].review.map((q,j)=>({q,i:q.at-1,key:'r'+j,t:'',r:1})));
const missed=(id,qs)=>{const s=st8(id);s.miss=s.miss||{};bank(id).forEach(b=>{if(qs.includes(b.q))s.miss[b.key]=1});save()};
const used=new Set();
function pick(id){const s=st8(id),ms=s.miss||{},from=bank(id).filter(b=>(S.open||s.done[b.i])&&(!b.r||ms[b.key])),out=mix(from.filter(b=>ms[b.key])).slice(0,5),by={};
 let rest=from.filter(b=>!out.includes(b)&&!used.has(b));if(rest.length<10){from.forEach(b=>used.delete(b));rest=from.filter(b=>!out.includes(b))}
 let tree=out.some(b=>b.q.k==='b');rest=mix(rest).filter(b=>b.q.k!=='b'||(!tree&&(tree=true)));out.push(...rest.filter(b=>b.x).slice(0,3)); // one tree at most
 rest=rest.filter(b=>!b.x); // up to three extra words to transcribe or trees to build, when the student has reached them
 const w=new Map(rest.map(b=>[b,Math.random()+(b.q.k==='?'?0:.6)]));rest.sort((a,b)=>w.get(a)-w.get(b)).forEach(b=>(by[b.i]=by[b.i]||[]).push(b)); // written answers come up more often than choices
 while(out.length<10&&Object.keys(by).length)for(const k of mix(Object.keys(by))){if(out.length>9)break;out.push(by[k].pop());if(!by[k].length)delete by[k]}
 out.forEach(b=>used.add(b));return out}
function practice(m){if(!canMix(m.id))return contents(m);page(m,'Mixed practice');const s=st8(m.id),set=pick(m.id),of=q=>set.find(b=>b.q===q);
 main.append(el('h1','','Mixed practice'),el('p','','Ten questions from the lessons you have passed. There is no pass mark. A question you miss will come back another time.'));
 test(set.map(b=>b.q),main,{free:1,tag:q=>{const b=of(q);return `Lesson ${b.i+1}${b.t?'. '+fmt(b.t):''}`},pass:()=>{},fail:()=>{},after:(ok,sc,foot,wrong)=>{s.miss=s.miss||{};set.forEach(b=>{if(wrong.includes(b.q))s.miss[b.key]=1;else delete s.miss[b.key]});save();
  const ids=[...new Set(wrong.map(q=>of(q).i))].sort((a,b)=>a-b);if(ids.length)foot.before(el('p','','You may want to read these lessons again:'),el('ul','list',ids.map(a=>`<li><a href="#${m.id}-${a+1}"><span>${a+1}</span><b>${esc(L(m.id)[a].title)}</b></a></li>`).join('')));
  const a=el('a','quiet','Contents');a.href=`#${m.id}-contents`;foot.append(btn('go','Ten more questions',()=>{practice(m);scrollTo(0,0)}),a)}})}

// ---------- correct the paragraph: five mistakes in a short text. Tap a word and write it again ----------
const tidy=s=>s.replace(/[’‘`´]/g,"'").replace(/[“”«»]/g,'"').replace(/\s+/g,' ').replace(/ ([,.;:!?])/g,'$1').trim();
const paraOpen=(id,p)=>!!S.open||!!st8(id).done[p.at-1];
function paragraphs(m){const P=LESSONS[m.id].paras,s=st8(m.id),d=s.para||{};if(!P)return contents(m);page(m,'Correct the paragraph');
 main.append(el('h1','','Correct the paragraph'),el('p','','Each paragraph has five mistakes. Find them and correct them. The mistakes come from lessons you have passed.'),
 el('ol','list',P.map((p,i)=>{const op=paraOpen(m.id,p),b=`<span>${i+1}</span><span><b>${esc(p.title)}</b><i>${op?d[i]?'Corrected.':'Five mistakes.':`Pass lesson ${p.at} first.`}</i></span>${d[i]?TICK.replace('class="tick"','').replace('"right"','"corrected"'):''}`;return `<li>${op?`<a href="#${m.id}-paragraphs-${i+1}">${b}</a>`:`<span class="l">${b}</span>`}</li>`}).join('')))}
function paragraph(m,n){const P=LESSONS[m.id].paras||[],p=P[n];if(!p||!paraOpen(m.id,p))return paragraphs(m);page(m,'Correct the paragraph');const s=st8(m.id),W=[],box=el('p','para'),msg=el('p','why'),foot=el('div','row'),out=el('div');msg.setAttribute('role','status');let over=false,k=-1,shutOpen=null;const close=()=>shutOpen&&shutOpen();
 p.text.forEach(x=>{const f=x.w!=null;if(f)k++;(f?x.w:x).split(' ').forEach(w=>W.push({w,now:w,k:f?k:-1}))});const M=p.text.filter(x=>x.w!=null);
 W.forEach(o=>{const b=o.b=el('button');b.type='button';const draw=()=>{const gone=!o.now;b.textContent=gone?o.w:o.now;b.className=gone?'gone':o.now!==o.w?'new':'';b.setAttribute('aria-label',gone?o.w+', taken out':o.now)};o.draw=draw;draw();
  b.onclick=()=>{if(over)return;close();const i=el('input');i.value=o.now||o.w;i.autocomplete='off';i.spellcheck=false;i.autocapitalize='off';i.setAttribute('autocorrect','off');i.setAttribute('aria-label','Change the word '+o.w);const size=()=>i.style.width=Math.max(3,i.value.length+2)+'ch';i.oninput=size;size();let shut=false;
   const end=back=>{if(shut)return;shut=true;shutOpen=null;o.now=tidy(i.value);draw();msg.textContent='';i.replaceWith(b);if(back)b.focus()};shutOpen=end;i.onblur=()=>setTimeout(end,200); // wait a little, so that the text does not move under the finger
   i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();end(true)}else if(e.key==='Escape'){i.value=o.now;end(true)}};b.replaceWith(i);i.focus();i.setSelectionRange(i.value.length,i.value.length)};box.append(b,' ')});
 const said=L=>tidy(L.map(o=>o.now).filter(Boolean).join(' ')),re=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const whole=new RegExp('^'+p.text.map(x=>x.w==null?re(x):'(?:'+x.r.map(re).join('|')+')').join(' ')+'$');
 const judge=()=>{const all=whole.test(said(W)),ok=M.map((x,j)=>all||x.r.includes(said(W.filter(o=>o.k===j)))),harm=all?[]:W.filter(o=>o.k<0&&o.now!==o.w);return{ok,harm,n:ok.filter(Boolean).length}};
 const finish=(r,won)=>{over=true;W.forEach(o=>{o.b.disabled=true;o.b.classList.remove('bad')});r.harm.forEach(o=>{o.now=o.w;o.draw()});
  M.forEach((x,j)=>{if(!r.ok[j]){const g=W.filter(o=>o.k===j);g[0].b.before(el('del','',esc(x.w)),' ',el('ins','',esc(x.r[0])),' ');g.forEach(o=>o.b.remove())}else W.filter(o=>o.k===j&&o.now!==o.w).forEach(o=>o.b.classList.add('ok'))});
  if(won){s.para=s.para||{};s.para[n]=1;save()}out.append(el('h2','',won?'All five are corrected.':`You corrected ${r.n} of 5.`),el('ol','fixes',M.map((x,j)=>`<li><del>${esc(x.w)}</del> <ins>${esc(r.ok[j]&&said(W.filter(o=>o.k===j))||x.r[0])}</ins><br>${fmt(p.why[j][1])} <a href="#${m.id}-${p.why[j][0]}">Lesson ${p.why[j][0]}</a></li>`).join('')));
  foot.innerHTML='';msg.textContent='';const nx=P[n+1];if(!won)foot.append(btn('go','Try again',()=>{paragraph(m,n);scrollTo(0,0)}));if(nx&&paraOpen(m.id,nx)){const a=el('a',won?'go':'quiet','Next paragraph');a.href=`#${m.id}-paragraphs-${n+2}`;foot.append(a)}const a=el('a','quiet','All the paragraphs');a.href=`#${m.id}-paragraphs`;foot.append(a)};
 const see=btn('quiet','Show me the answers',()=>{close();finish(judge(),false)});see.hidden=true;
 foot.append(btn('go','Check the paragraph',()=>{close();const r=judge();if(r.n===5&&!r.harm.length)return finish(r,true);if(W.every(o=>o.now===o.w))return msg.textContent='Nothing has changed yet. Tap a word to change it.';
  W.forEach(o=>o.b.classList.toggle('bad',o.now!==o.w&&(o.k<0||!r.ok[o.k])));const h=r.harm.length;msg.innerHTML=`<b class="n">Not yet.</b> ${NUM[r.n]} of the five mistakes ${r.n===1?'is':'are'} corrected.`+(h?` ${h===1?'One word was':NUM[h]?NUM[h]+' words were':h+' words were'} right before you changed ${h===1?'it':'them'}.`:'')+(W.some(o=>o.b.classList.contains('bad'))?' Look at the red words again.':'');see.hidden=false}),see);
 main.append(el('p','where',`Paragraph ${n+1} of ${P.length}`),el('h1','',esc(p.title)),el('p','','There are five mistakes. Tap a word to change it. You can add a word or a comma in the same box, or empty the box to take the word out.'),box,msg,out,foot)}

function review(m){const s=st8(m.id),all=L(m.id);if(!S.open&&passed(m.id)<all.length)return contents(m);if(s.review)return result(m);page(m,'Review test');const qs=LESSONS[m.id].review,need=Math.ceil(qs.length*PASS-1e-9);
 main.append(el('h1','','Review test'),el('p','',`${qs.length} questions from the whole of ${m.name}. You need ${need} for your badge.`));
 test(qs,main,{pass:sc=>{s.review={score:sc,of:qs.length,date:new Date().toLocaleDateString('en-CA')};save()},fail:()=>{},after:(ok,sc,foot,wrong)=>{const ms=s.miss||{};for(const k in ms)if(k[0]==='r')delete ms[k];missed(m.id,wrong);if(ok)foot.append(btn('go','See your badge',()=>{location.hash=m.id+'-badge'}));else{const ids=[...new Set(wrong.map(q=>q.at))].sort((a,b)=>a-b);foot.before(el('p','','Would you like to read these lessons again first?'),el('ul','list',ids.map(a=>`<li><a href="#${m.id}-${a}"><span>${a}</span><b>${esc(all[a-1].title)}</b></a></li>`).join('')));foot.append(btn('go','No, I will try again',()=>{stop();review(m);scrollTo(0,0)}))}}})}
// ---------- the score: every question of the course, except the two that open each lesson ----------
// A question that was missed counts as wrong until the student gets it right in the mixed practice.
const READY=.8;
function score(id){const s=st8(id),ms=s.miss||{},all=bank(id).filter(b=>!b.x),seen=all.filter(b=>b.r?s.review:s.done[b.i]),right=seen.filter(b=>!ms[b.key]).length;
 return{right,seen:seen.length,total:all.length,pc:Math.floor(right/all.length*100),now:seen.length?Math.floor(right/seen.length*100):0,ready:right>=all.length*READY,more:Math.max(0,Math.ceil(all.length*READY-1e-9)-right)}}

// The ranks, from low to high. B means ready for the exam.
const RANKS=[['F',0],['D',60],['C',70],['B',80],['A',90],['S',95]];
const rank=pc=>{const i=RANKS.filter(x=>pc>=x[1]).length-1,n=RANKS[i+1]||[];return{i,name:RANKS[i][0],next:n[0],at:n[1]}};

// ---------- the badge: one picture, to keep or to share ----------
// W and H are the size of the picture. A wide screen has the shape on the left and the name on the right.
async function drawBadge(cv,m,W=1080,H=1350){const s=st8(m.id).review,r=score(m.id),c=cv.getContext('2d'),k='#1b1a17',paper='#fbf8f0',F="Baskervville,Baskerville,'Times New Roman',serif",logo=new Image;logo.src='logo.png';
 try{await Promise.all([document.fonts.load('40px Baskervville'),document.fonts.load('italic 40px Baskervville'),logo.decode()])}catch(e){}
 const fill=r.ready?m.bg:paper,ink=r.ready?m.ink:k,rk=rank(r.pc);
 cv.width=W;cv.height=H;c.fillStyle=paper;c.fillRect(0,0,W,H);c.textAlign='center';c.lineJoin=c.lineCap='round';
 const text=(t,y,size,it,max=900,col=k,x=540)=>{c.fillStyle=col;do{c.font=(it?'italic ':'')+size+'px '+F;size-=2}while(c.measureText(t).width>max&&size>20);c.fillText(t,x,y)};
 const shape=(d,w=7,f=fill)=>{const q=new Path2D(d);if(f){c.fillStyle=f;c.fill(q)}c.strokeStyle=k;c.lineWidth=w;c.stroke(q)};
 // z = size, x and y = where the top left corner of the 1080 wide drawing goes. at(...) moves the next group there
 const wide=W>H*1.15,z=wide?Math.min(W/2/1000,H/760):Math.min(W/1080,H/1350),ox=(W-1080*z)/2,gap=wide?0:(H-1350*z)/4,at=(x,y,q)=>c.setTransform(q,0,0,q,x,y);
 const zt=wide?Math.min(W/2/820,H/800):z,rx=W*.735-540*zt,ry=(H-690*zt)/2;
 if(wide)at(rx,ry-38*zt,zt);else at(ox,gap,z);
 if(logo.naturalWidth)c.drawImage(logo,472,40,136,128);text('Fall Term Review',212,36,1);text(m.name,284,60);
 if(wide)at(W*.27-540*z,H/2-600*z,z);else at(ox,gap*2,z);
 // each course has its own shape: a voice, a tree, a magnifying glass
 let cx=540,cy=600;
 if(m.id==='spoken'){shape('M540 372C742 366 838 452 836 574 834 700 726 772 548 770 500 770 462 765 426 754 392 800 344 836 288 850 318 812 330 770 326 716 268 680 242 630 244 570 248 446 354 376 540 372Z');for(const [x,h] of [[70,34],[116,78],[162,120],[208,62]])for(const X of [x,1080-x])shape(`M${X} ${572-h}C${X+5} ${572-h/3} ${X-5} ${572+h/3} ${X} ${572+h}`,9,null);cy=590}
 else if(m.id==='grammar'){shape('M540 900C548 830 534 780 540 700M540 836C480 812 440 790 414 752M540 806C600 786 640 764 664 726',9,null);shape('M540 742C404 794 292 716 336 622 262 530 372 436 458 464 512 372 640 386 668 470 778 468 822 580 750 648 766 744 638 786 540 742Z');cy=606}
 else{shape('M676 728L700 704 884 876C904 898 872 934 848 914Z',7);shape('M520 336C666 334 762 440 760 576 758 712 660 812 518 810 376 808 280 706 282 572 284 436 378 338 520 336Z');shape('M520 366C648 364 732 456 730 576 728 694 642 782 518 780 396 778 310 690 312 572 314 452 396 368 520 366Z',3,null);cx=520;cy=584}
 text(r.pc+'%',cy+36,140,0,380,ink,cx);text(`${r.right} of ${r.total} right`,cy+92,34,1,360,ink,cx);
 if(wide)at(rx,ry-622*zt,zt);else at(ox,gap*3,z);
 text(S.name||'',986,76,0,wide?760:960);text('Rank '+rk.name,1062,62);
 RANKS.forEach(([t],i)=>{const x=540+(i-2.5)*62;if(i===rk.i){c.beginPath();c.arc(x,1112,25,0,2*PI);c.fillStyle=fill;c.fill();c.strokeStyle=k;c.lineWidth=3;c.stroke()}text(t,1123,32,0,60,i===rk.i?ink:'#8a8478',x)});
 text(r.ready?'Ready for the exam':'Not ready for the exam yet',1198,50);
 text(`Review test ${s.score} out of ${s.of}, ${new Date(s.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`,1246,30,0,960,'#5f5a50');text('Prof. Anass Ajouaou',1306,30,1,900,'#5f5a50');c.setTransform(1,0,0,1,0,0);
 cv.setAttribute('aria-label',`Badge of ${S.name||'the student'}: ${m.name}, rank ${rk.name}, ${r.pc} percent, ${r.right} of ${r.total} questions right. ${r.ready?'Ready for the exam':'Not ready yet'}.`)}
// The picture that is saved or shared always has the same size, 1080 by 1350.
async function savePicture(m,msg){const cv=el('canvas');await drawBadge(cv,m);cv.toBlob(async b=>{const f=new File([b],`${m.name} badge.png`,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')msg.textContent='Sharing did not work here. Take a screenshot.'}return}
  const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);msg.textContent='The picture is in your downloads.'})}
// The badge alone, on the whole screen. The two buttons fade after some seconds, so a screenshot is clean. A tap brings them back.
let refit=null;
function badge(m){if(!st8(m.id).review)return review(m);page(m,'Your badge');document.body.className='page alone';const cv=el('canvas'),bar=el('div','bar'),msg=el('span');cv.setAttribute('role','img');msg.setAttribute('role','status');
 const on=el('a','quiet','Go on');on.href=`#${m.id}-review`;bar.append(btn('quiet','Save or share',()=>{show();savePicture(m,msg)}),on,msg);main.append(cv,bar);
 let t;const show=()=>{bar.classList.remove('off');clearTimeout(t);t=setTimeout(()=>bar.classList.add('off'),6000)};main.onpointermove=main.onpointerdown=()=>{if(cv.isConnected)show()};show();
 const fit=()=>{if(!cv.isConnected)return;const d=Math.min(3,Math.max(2,devicePixelRatio||1));drawBadge(cv,m,Math.round(cv.clientWidth*d),Math.round(cv.clientHeight*d))};if(refit)removeEventListener('resize',refit);let w;refit=()=>{clearTimeout(w);w=setTimeout(fit,120)};addEventListener('resize',refit);fit()}
function result(m){page(m,'Your result');const r=score(m.id),rk=rank(r.pc),msg=el('p','why'),row=el('div','row'),b=el('a','go','See your badge');msg.setAttribute('role','status');b.href=`#${m.id}-badge`;row.append(b);
 main.append(el('h1','','You have finished '+m.name),el('p','',`${r.right} of ${r.total} questions right, ${r.pc}%. Your rank is <b>${rk.name}</b>.`+(rk.next?` The next rank is ${rk.next}, at ${rk.at}%.`:' It is the highest rank.')),el('p','',r.ready?'You are ready for the exam. Keep your badge, or share it with your class.':`You passed the review test, but you are not ready for the exam yet. Get ${r.more} more question${r.more===1?'':'s'} right in the mixed practice, and your badge will change.`));
 if(!r.ready){const p=el('a','go','Mixed practice');p.href=`#${m.id}-practice`;row.append(p)}row.append(btn('go','Save or share the picture',()=>savePicture(m,msg)));main.append(row,msg);
 const row2=el('div','row'),a=el('a','quiet','To the first page');a.href='#home';row2.append(a,btn('quiet','Take the review test again',()=>{delete st8(m.id).review;save();review(m);scrollTo(0,0)}));main.append(row2,el('p','small','The percentage counts every question in the lessons, the exercises and the review test. A question you missed counts as wrong until you get it right in the mixed practice. If you take the review test again, your new answers count.'))}

// ---------- the student's name. Each name on a device has its own progress ----------
function naming(m,after){const had=S.name;document.body.className='page';document.title='Your name · Fall Term Review';if(m)for(const [k,v] of [['--m',m.mark],['--ex',m.ex],['--pr',m.pr]])document.body.style.setProperty(k,v);
 head.innerHTML='<a href="#home" aria-label="Fall Term Review, first page"><img src="logo.png" width="341" height="322" alt="École Normale Supérieure"></a><a href="#home">Fall Term Review</a>';main.innerHTML='';
 const i=el('input'),msg=el('p','why'),lb=el('label','','Your name');lb.htmlFor=i.id='nm';lb.className='sr';msg.setAttribute('role','status');i.maxLength=26;i.autocomplete='name';i.placeholder='Your name';
 const go=fix=>{const n=i.value.replace(/\s+/g,' ').trim();if(!n)return msg.textContent='Kteb Smitek o Baraka mn lbssala.';if(!setName(n,fix))return msg.textContent='Someone already uses this name on this device. Write another one.';after()};i.onkeydown=e=>{if(e.key==='Enter')go()};
 main.append(el('h1','',had?'Who is studying now?':'Chno smit zin ?'),el('p','','Your progress is saved under your name, and your name will be on your badge at the end. If you have studied on this device before, write the same name.'),lb,i,msg);
 const row=el('div','row');row.append(btn('go',had?'Go on':'Begin',()=>go()));if(had)row.append(btn('quiet',`I am ${esc(had)}, and I want to correct my name`,()=>go(true)));main.append(row,el('p','small','Your name and your answers stay on this phone or computer. Nobody else can see them.'))}

// ---------- addresses: #name, #spoken, #spoken-3, #spoken-contents, #spoken-review ----------
function route(){stop();const h=location.hash.slice(1);if(h==='teacher'||h==='student'){S.open=h==='teacher'?1:0;save();return home()}
 const [id,x,y]=h.split('-'),m=MOD.find(q=>q.id===id);if(h==='name')return naming(null,()=>{location.hash='home'});if(!m)return home();if(!S.name)return naming(m,()=>{route();scrollTo(0,0)});if(x==='contents')return contents(m);if(x==='review')return review(m);if(x==='badge')return badge(m);if(x==='paragraphs')return y?paragraph(m,y-1):paragraphs(m);if(x==='practice')return practice(m);
 if(x)return L(id)[x-1]?lesson(m,x-1):contents(m);const c=current(id);if(c<0)return st8(id).review?contents(m):review(m);lesson(m,c)}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});route();
