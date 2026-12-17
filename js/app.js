/* App: storage, routing, views */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>ymd(new Date());
const parseD=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
const monthsSince=s=>s?Math.max(0,(Date.now()-parseD(s).getTime())/(30.44*864e5)):null;
const daysSince=s=>s?Math.floor((Date.now()-parseD(s).getTime())/864e5):null;
const fmt=n=>Number(n||0).toLocaleString('ko-KR');
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const won=a=>a[0]===0?`${a[1]}만 원 이하`:`${a[0]}~${a[1]}만 원`;
const {P,PI,CARDS,CI,SV,LIGHTS,LEAKS,SELF,KB,DX,ACT,GLOSS,LESSONS,SYS}=JK;
let tt=0;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const plain=v=>JSON.parse(JSON.stringify(v));

/* ================= storage ================= */
const Store={mode:'local',db:null,uid:null,q:{},
  async init(){
    if(!(window.claude&&window.claude.use))return;
    try{
      const res=await Promise.race([Promise.all([window.claude.use('db'),window.claude.use('user')]),new Promise(r=>setTimeout(()=>r(null),10000))]);
      if(res&&res[0]&&res[1]){const id=await res[1].id();if(id){this.db=res[0];this.uid=id;this.mode='cloud'}}
    }catch(e){}
  },
  path(k){return 'data/users/'+this.uid+'/'+k},
  chain(key,fn){const p=(this.q[key]||Promise.resolve()).then(fn).catch(()=>toast('저장하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.'));this.q[key]=p;return p},
  async getDoc(k){if(this.mode!=='cloud')return lsGet('jk.'+k);const s=await this.db.doc(this.path(k)).get();return s.exists?plain(s.data()):null},
  setDoc(k,v){if(this.mode!=='cloud'){lsSet('jk.'+k,v);return Promise.resolve()}const d=plain(v);return this.chain(k,()=>this.db.doc(this.path(k)).set(d))},
  async list(n){if(this.mode!=='cloud')return Object.values(lsGet('jk.l.'+n)||{});const q=await this.db.collection(this.path('lists/'+n)).get();return q.docs.map(d=>plain(d.data()))},
  put(n,o){if(this.mode!=='cloud'){const m=lsGet('jk.l.'+n)||{};m[o.id]=o;lsSet('jk.l.'+n,m);return Promise.resolve()}const d=plain(o);return this.chain(n+'/'+o.id,()=>this.db.doc(this.path('lists/'+n+'/'+o.id)).set(d))},
  del(n,id){if(this.mode!=='cloud'){const m=lsGet('jk.l.'+n)||{};delete m[id];lsSet('jk.l.'+n,m);return Promise.resolve()}return this.chain(n+'/'+id,()=>this.db.doc(this.path('lists/'+n+'/'+id)).delete())}
};
/* 다른 탭 모듈(shops.js)이 같은 저장소를 쓰도록 공개 */
let storeRes;JK.storeReady=new Promise(r=>storeRes=r);JK.Store=Store;JK.toast=toast;
const timers={};
const saveSoon=(k,getter)=>{clearTimeout(timers[k]);timers[k]=setTimeout(()=>Store.setDoc(k,getter()),700)};

/* state */
let PROF={nick:'',km:null,kmAt:null,mods:'',use:{off:false,dust:false,tow:false,short:false}};
let SVC={items:{}};
let PROG={lessons:{},quiz:{},review:{},trail:{}};
let LOG=[],CHECKS=[],CONS=[];
let loaded=false;

/* ================= glossary terms ================= */
const TERMS=GLOSS.map(g=>g[0]).sort((a,b)=>b.length-a.length);
const GI=Object.fromEntries(GLOSS.map(g=>[g[0],g]));
const reT=new RegExp(TERMS.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
const lt=text=>{const seen=new Set();return esc(text).replace(reT,m=>{if(seen.has(m))return m;seen.add(m);return `<button type="button" class="term" data-t="${m}">${m}</button>`})};
const pop=$('#pop');
document.addEventListener('click',e=>{
  const t=e.target.closest('.term');
  if(t){const g=GI[t.dataset.t];if(!g)return;pop.innerHTML=`<b>${esc(g[0])}</b>${esc(g[1])}${g[2]?`<div><button class="lnk" data-part="${g[2]}">3D에서 보기</button></div>`:''}`;pop.hidden=false;const r=t.getBoundingClientRect();const w=Math.min(320,innerWidth-24);pop.style.left=Math.max(12,Math.min(r.left,innerWidth-w-12))+'px';const below=r.bottom+8+pop.offsetHeight<innerHeight;pop.style.top=(below?r.bottom+8:Math.max(8,r.top-8-pop.offsetHeight))+'px';e.stopPropagation();return}
  const pb=e.target.closest('[data-part]');if(pb&&PI[pb.dataset.part]){pop.hidden=true;closeModal();go('learn');setFilt('all');showPart(PI[pb.dataset.part].i,true);return}
  const cb=e.target.closest('[data-card]');if(cb&&CI[cb.dataset.card]){pop.hidden=true;openCard(cb.dataset.card);return}
  const gb=e.target.closest('[data-go]');if(gb){go(gb.dataset.go,gb.dataset.sub);return}
  if(!e.target.closest('.pop'))pop.hidden=true;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){pop.hidden=true;closeModal()}});

/* ================= router ================= */
const VIEWS=['home','learn','check','fix','tune','trouble','shops','practice'];
const onShow={};
function route(){
  const h=location.hash.slice(1);const v=VIEWS.includes(h)?h:'home';
  $$('.view').forEach(s=>s.classList.toggle('on',s.dataset.view===v));
  $$('#nav a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v)||a.removeAttribute('aria-current'));
  $$('#nav a').forEach(a=>{if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  onShow[v]&&onShow[v]();
}
function go(v,sub){
  if(location.hash.slice(1)!==v)location.hash=v;else route();
  setTimeout(()=>{if(sub){const el=$('#sub-'+sub);el&&el.scrollIntoView({behavior:reduce?'auto':'smooth'})}else window.scrollTo(0,0)},60);
}
addEventListener('hashchange',route);

/* ================= modal ================= */
const modal=$('#modal');
function openModal(html){$('#mbody').innerHTML=html;modal.classList.add('on');$('#mx').focus()}
function closeModal(){modal.classList.remove('on')}
$('#mx').onclick=closeModal;
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});

/* ================= service calc ================= */
const sevOn=()=>PROF.use.off||PROF.use.dust||PROF.use.tow||PROF.use.short;
function lastDone(id){
  let best=null;const m=SVC.items[id];
  if(m&&(m.km!=null||m.date))best={km:m.km??null,date:m.date||null,src:'직접 입력'};
  LOG.forEach(l=>{if((l.items||[]).includes(id)){if(!best||(l.km??-1)>(best.km??-1)||((l.km??-1)===(best.km??-1)&&(l.date||'')>(best.date||'')))best={km:l.km??null,date:l.date||null,src:'정비 기록'}}});
  return best;
}
function svStatus(x){
  const km=PROF.km,sev=sevOn();const kint=x.k?x.k[sev?1:0]:null;const ld=lastDone(x.id);
  if(!ld){
    if(km==null)return {cls:'unk',r:0.9,txt:'기록 없음',kint,ld};
    const r=kint?km/kint:0.9;
    return {cls:r>=0.8?'unk':'ok',r:Math.max(r,0.5),txt:r>=0.8?'기록 없음 · 점검 권장':'기록 없음',kint,ld};
  }
  const used=(kint&&km!=null&&ld.km!=null)?Math.max(0,km-ld.km):null;
  const mo=ld.date?monthsSince(ld.date):null;
  const r=Math.max(used!=null?used/kint:0,(x.mo&&mo!=null)?mo/x.mo:0);
  const cls=r>=1?'now':r>=0.8?'soon':'ok';
  const parts=[];
  if(used!=null)parts.push(kint-used>=0?fmt(kint-used)+' km 남음':fmt(used-kint)+' km 초과');
  if(x.mo&&mo!=null)parts.push(x.mo-mo>=0?Math.round(x.mo-mo)+'개월 남음':Math.round(mo-x.mo)+'개월 초과');
  return {cls,r,txt:parts.join(', ')||'기록 있음',kint,ld};
}
const COLV={now:'bad',soon:'warn',ok:'ok',unk:'warn'};

/* ================= HOME ================= */
function renderHome(){
  $('#h-nick').textContent=PROF.nick||'내 JK';
  $('#h-km').textContent=PROF.km!=null?fmt(PROF.km):'입력 필요';
  $('#h-kmin').value=PROF.km??'';
  $('#h-nickin').value=PROF.nick||'';$('#h-mods').value=PROF.mods||'';
  ['off','dust','tow','short'].forEach(k=>$('#u-'+k).checked=!!PROF.use[k]);
  $('#h-spec').innerHTML=JK.CAR.spec.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('');
  if(PROF.km==null){$('#h-todo-sub').textContent='먼저 왼쪽에 현재 주행거리를 입력하면 정비 시기를 계산해 드려요.';}
  else $('#h-todo-sub').textContent=`${sevOn()?'가혹 조건':'일반 조건'} 주기 기준 · 기록이 없는 항목은 점검을 권합니다`;
  const rows=SV.map(x=>({x,s:svStatus(x)})).filter(o=>o.s.cls!=='ok').sort((a,b)=>({now:0,soon:1,unk:2}[a.s.cls]-{now:0,soon:1,unk:2}[b.s.cls])||b.s.r-a.s.r).slice(0,6);
  $('#h-todo').innerHTML=rows.length?rows.map(({x,s})=>`<div class="trow"><div><b>${esc(x.n)}</b><small>${esc(CI[x.card]?won(CI[x.card].cost):'')}</small></div><div class="bar"><i style="width:${Math.min(100,s.r*100)}%;background:var(--${COLV[s.cls]})"></i></div><div><span class="st ${s.cls==='unk'?'soon':s.cls}">${esc(s.txt)}</span><br><button class="lnk" data-card="${x.card}">정비 카드</button></div></div>`).join(''):'<p style="margin-top:10px">지금 급한 정비는 없습니다.</p>';
  const lc=CHECKS.slice().sort((a,b)=>b.at-a.at)[0];
  const dd=lc?daysSince(lc.date):null;
  const bad=lc?Object.values(lc.res||{}).filter(v=>v==='bad').length:0;
  $('#h-check').innerHTML=`<h3>셀프 점검</h3>${lc?`<div class="big">${dd===0?'오늘':dd+'일 전'}</div><p class="muted" style="margin:0">${esc(lc.date)} · 이상 ${bad}개</p>`:'<div class="big">아직</div><p class="muted" style="margin:0">일주일에 한 번, 10분이면 됩니다.</p>'}<button class="btn pri" data-go="check" data-sub="self" style="margin-top:auto">${lc&&dd<7?'다시 점검하기':'지금 점검하기'}</button>`;
  const ll=LOG.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
  $('#h-log').innerHTML=`<h3>최근 정비</h3>${ll?`<div class="big" style="font-size:30px">${esc(ll.date)}</div><p style="margin:0">${esc((ll.items||[]).map(i=>(SV.find(s=>s.id===i)||{n:i}).n).join(', ')||ll.memo||'')}</p><p class="muted" style="margin:0">${ll.km!=null?fmt(ll.km)+' km':''}${ll.cost?' · '+fmt(ll.cost)+'원':''}</p>`:'<p class="muted">정비소에 다녀오면 기록해 두세요. 다음 정비 시기가 자동으로 맞춰집니다.</p>'}<button class="btn" data-go="fix" style="margin-top:auto" onclick="setTimeout(()=>document.getElementById('logband').scrollIntoView(),80)">정비 기록장</button>`;
  const ld=LESSONS.filter(l=>PROG.lessons[l.id]).length;
  const qs=Object.values(PROG.quiz);const acc=qs.length?Math.round(qs.reduce((a,q)=>a+q.ok,0)/qs.reduce((a,q)=>a+q.n,0)*100):null;
  const due=Object.values(PROG.review).filter(r=>r.due<=today()).length;
  $('#h-learn').innerHTML=`<h3>학습 진도</h3><div class="big">${ld} / ${LESSONS.length}</div><p class="muted" style="margin:0">레슨 완료${acc!=null?` · 퀴즈 정답률 ${acc}%`:''}${due?` · 복습 ${due}문제 대기`:''}</p><div class="row" style="margin-top:auto"><button class="btn pri" data-go="learn">${ld?'이어서 배우기':'첫 레슨 시작'}</button><button class="btn" data-go="practice">연습</button></div>`;
}
$('#h-kmsave').onclick=()=>{const v=Math.round(+$('#h-kmin').value);if(!(v>=0)||$('#h-kmin').value===''){toast('주행거리를 숫자로 입력해 주세요.');return}PROF.km=v;PROF.kmAt=today();Store.setDoc('profile',PROF);renderHome();toast('주행거리를 저장했습니다.')};
$('#h-profsave').onclick=()=>{PROF.nick=$('#h-nickin').value.trim();PROF.mods=$('#h-mods').value.trim();['off','dust','tow','short'].forEach(k=>PROF.use[k]=$('#u-'+k).checked);Store.setDoc('profile',PROF);renderHome();toast('차 정보를 저장했습니다.')};
onShow.home=renderHome;

/* ================= LEARN: explorer ================= */
let cur=0,filt='all',bodyMode='x',V1=null,animType=null,lastTs=0,lastOcc=0;
$('#chips').innerHTML=Object.entries(SYS).map(([k,v])=>`<button class="chip" data-s="${k}" aria-pressed="${k==='all'}">${v}</button>`).join('');
$('#plist').innerHTML=P.map((p,i)=>`<button data-i="${i}"><b>${p.k}</b>${esc(p.n)}</button>`).join('');
$('#lbls').innerHTML=P.map((p,i)=>`<button class="lb" data-i="${i}" aria-label="${p.k}. ${esc(p.n)}">${p.k}</button>`).join('');
const LB=$$('#lbls .lb');
function paint(){
  if(!V1)return;const M=V1.model,sel=P[cur].id;
  for(const id in M.parts){const inF=filt==='all'||(PI[id]&&PI[id].s===filt);M.parts[id].forEach(m=>{const mt=m.material;mt.emissive.set(id===sel?0xff5a00:0x000000);mt.emissiveIntensity=id===sel?0.65:0;mt.transparent=!inF;mt.opacity=inF?1:0.12;mt.depthWrite=inF})}
  M.body.visible=bodyMode!=='o';
  const topSel=sel==='top';
  M.bodyM.forEach((m,i)=>{const mt=m.material;if(m.userData.o==null)m.userData.o=mt.opacity;if(i===0){mt.opacity=bodyMode==='s'?0.96:(topSel?0.22:0.1);mt.depthWrite=bodyMode==='s';mt.emissive.set(topSel?0x803000:0x000000)}else mt.opacity=bodyMode==='s'?1:m.userData.o});
  M.bodyE.forEach(e=>{e.material.color.set(topSel?0xff7a2b:0xeadfc2);e.material.opacity=topSel?0.95:0.55});
  $('#lbls').classList.toggle('solid',bodyMode==='s');
  V1.req();
}
function placeLabels(){
  if(!V1)return;const t={},now=performance.now(),occ=now-lastOcc>160;if(occ)lastOcc=now;
  P.forEach((p,i)=>{const a=V1.model.anchors[p.id],el=LB[i];if(!a){el.style.display='none';return}V1.proj(a,t);el.style.visibility=t.vis?'':'hidden';el.style.left=t.x+'px';el.style.top=t.y+'px';if(occ)el.classList.toggle('occ',bodyMode==='s'||V1.occluded(a,p.id))});
}
function sheetHTML(p){
  return `<span class="sys">${p.k}. ${SYS[p.s]}</span><h3>${esc(p.n)}</h3><p class="easy">${lt(p.e)}</p><p>${lt(p.what)}</p>
  <details class="more"><summary>어떻게 작동하나요?</summary><p>${lt(p.how)}</p></details>
  <div class="jl"><b>JK 사하라 포인트</b> ${lt(p.jk)}</div>
  <h4>점검 포인트</h4><ul>${p.check.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
  <h4>이런 신호가 오면 의심</h4><ul>${p.signs.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
  <div class="when"><b>주기</b> ${esc(p.when)}</div>
  <div class="row" style="margin-top:10px">${p.card?`<button class="btn sm pri" data-card="${p.card}">정비 카드 보기</button>`:''}<button class="btn sm" data-go="trouble">이 부분이 이상해요</button></div>
  <div class="pn"><button class="btn" id="pv">← 이전 부품</button><button class="btn" id="nx">다음 부품 →</button></div>`;
}
function showPart(i,scroll){
  cur=(i+P.length)%P.length;const p=P[cur];
  stopAnim();
  LB.forEach((b,j)=>b.classList.toggle('on',j===cur));
  $$('#plist button').forEach(b=>b.classList.toggle('on',+b.dataset.i===cur));
  if(p.id==='top'&&bodyMode==='o')setBody('x');
  $('#sheet').innerHTML=sheetHTML(p);
  $('#pv').onclick=()=>showPart(cur-1);$('#nx').onclick=()=>showPart(cur+1);
  const ab=$('#anim');ab.disabled=!p.anim;ab.title=p.anim?'':'이 부품은 작동 애니메이션이 없습니다';
  paint();
  if(scroll)setTimeout(()=>$('#stage').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'}),80);
}
function setFilt(s){
  filt=s;$$('#chips .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.s===s));
  P.forEach((p,i)=>{const inf=s==='all'||p.s===s;LB[i].classList.toggle('dim',!inf);$('#plist').children[i].classList.toggle('dim',!inf)});
  if(s!=='all'&&P[cur].s!==s)showPart(P.findIndex(p=>p.s===s));else paint();
}
function setBody(m){bodyMode=m;$$('#bodym [data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===m));paint()}
function startAnim(type){
  if(!V1||!type)return;const M=V1.model;animType=type;lastTs=0;
  V1.setAnim(ts=>{const dt=lastTs?Math.min(0.05,(ts-lastTs)/1000):0;lastTs=ts;const t=ts/1000;
    if(type==='drive'){['fl','fr','rl','rr'].forEach(k=>M.wheels[k].g.rotateY(-3*dt));M.shF.rotateY(9*dt);M.shR.rotateY(9*dt)}
    else if(type==='steer')M.steer(0.42*Math.sin(t*1.6));
    else if(type==='flex'){const a=0.13*Math.sin(t*1.3);M.artic(a,-a)}});
  const ab=$('#anim');ab.setAttribute('aria-pressed','true');ab.textContent='멈춤';
}
function stopAnim(){const ab=$('#anim');ab.setAttribute('aria-pressed','false');ab.textContent='작동 보기';if(!V1||!animType)return;V1.setAnim(null);V1.model.reset();animType=null;V1.req()}
const VIEWP={q:[0.75,1.15,6.4],s:[0,1.45,6.6],f:[Math.PI/2,1.35,6],u:[0.6,2.55,6],t:[0.001,0.14,7]};
if(JK.hasGL){try{V1=JK.makeView($('#stage'),{body:true,th:0.75,ph:1.15,r:6.4,bg:['#3a4628','#1f2716'],gnd:['#2f3a20','#171e10'],after:placeLabels,pick:e=>{const id=V1.hit(e);if(id&&PI[id])showPart(PI[id].i)}})}catch(e){V1=null}}
if(!V1){$('#nogl').style.display='grid';$$('#stage .tools,#stage .zoom,#stage .hint').forEach(x=>x.style.display='none')}
$('#lbls').addEventListener('click',e=>{const b=e.target.closest('.lb');if(b)showPart(+b.dataset.i)});
$('#plist').addEventListener('click',e=>{const b=e.target.closest('button');if(b)showPart(+b.dataset.i)});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)setFilt(b.dataset.s)});
$('#views').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||!V1)return;const v=VIEWP[b.dataset.v];V1.tween({th:v[0],ph:v[1],r:v[2],tx:0,ty:0.85,tz:0})});
$('#bodym').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)setBody(b.dataset.b)});
$('#nums').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);$('#lbls').classList.toggle('hide',!on)});
$('#anim').onclick=()=>{if(animType)stopAnim();else startAnim(P[cur].anim)};
$('#zin').onclick=()=>{if(V1){V1.o.r=Math.max(2.4,V1.o.r*0.85);V1.req()}};
$('#zout').onclick=()=>{if(V1){V1.o.r=Math.min(14,V1.o.r*1.18);V1.req()}};

/* lessons */
let LS=null;
function renderLessons(){
  $('#lessons').innerHTML=LESSONS.map((l,i)=>`<button data-l="${i}" class="${PROG.lessons[l.id]?'done':''} ${LS&&LS.l===i?'cur':''}"><b>${i+1}. ${esc(l.t)}</b><small>${esc(l.d)}${PROG.lessons[l.id]?' · 완료':''}</small></button>`).join('');
}
function lessonStep(){
  const l=LESSONS[LS.l],s=l.steps[LS.i],last=LS.i===l.steps.length-1;
  const pl=$('#lplayer');pl.classList.add('on');
  pl.innerHTML=`<span class="stepn">레슨 ${LS.l+1} · ${LS.i+1} / ${l.steps.length}</span><h3>${esc(s.h)}</h3><p style="margin-top:6px">${lt(s.p)}</p><div class="pn"><button class="btn" id="lp-prev" ${LS.i===0?'disabled':''}>← 이전</button><button class="btn" id="lp-close">닫기</button><button class="btn pri" id="lp-next">${last?'레슨 완료':'다음 →'}</button></div>`;
  showPart(PI[s.part].i);setBody(s.body||'x');
  if(V1)V1.tween({th:s.v[0],ph:s.v[1],r:s.v[2],tx:0,ty:0.85,tz:0},900);
  if(s.anim)startAnim(s.anim);
  $('#lp-prev').onclick=()=>{LS.i--;lessonStep()};
  $('#lp-close').onclick=()=>{LS=null;pl.classList.remove('on');stopAnim();renderLessons()};
  $('#lp-next').onclick=()=>{if(last){PROG.lessons[l.id]=today();saveSoon('progress',()=>PROG);toast('레슨을 마쳤습니다.');const nx=LESSONS[LS.l+1];LS=null;pl.classList.remove('on');stopAnim();renderLessons();if(nx){pl.classList.add('on');pl.innerHTML=`<h3>다음 레슨: ${esc(nx.t)}</h3><p>${esc(nx.d)}</p><div class="pn"><button class="btn" id="lp-x">나중에</button><button class="btn pri" id="lp-go">시작</button></div>`;$('#lp-x').onclick=()=>pl.classList.remove('on');$('#lp-go').onclick=()=>{LS={l:LESSONS.indexOf(nx),i:0};renderLessons();lessonStep()}}}else{LS.i++;lessonStep()}};
}
$('#lessons').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;LS={l:+b.dataset.l,i:0};renderLessons();lessonStep();$('#lplayer').scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})});

/* glossary */
function renderGloss(){const q=$('#gq').value.trim();$('#gloss').innerHTML=GLOSS.filter(g=>!q||g[0].includes(q)||g[1].includes(q)).map(g=>`<div><b>${esc(g[0])}</b>${esc(g[1])}${g[2]?` <button class="lnk" data-part="${g[2]}">3D</button>`:''}</div>`).join('')||'<p class="muted">찾는 단어가 없습니다.</p>'}
$('#gq').addEventListener('input',renderGloss);

/* driveline lab */
const MODES=[['2H','2H'],['4H','4H'],['N','N'],['4L','4L']];
const SCN=[['flat','평지 직진'],['turn','포장도로 급회전'],['mud','뒤 왼쪽 바퀴 진흙'],['rock','대각선 바위 (앞 오른 · 뒤 왼 들림)']];
const D={mode:'2H',scn:'mud',btc:true};
$('#mode').innerHTML=MODES.map(([k,v])=>`<button data-k="${k}">${v}</button>`).join('');
$('#scn').innerHTML=SCN.map(([k,v])=>`<button data-k="${k}">${v}</button>`).join('');
const WN={fl:'앞 왼쪽',fr:'앞 오른쪽',rl:'뒤 왼쪽',rr:'뒤 오른쪽'};
const WS={drive:'구동 중 (힘 전달)',spin:'헛돎, 힘이 여기로 새어 나감',brk:'헛돌다 브레이크가 잡힘 → 힘이 반대쪽으로',free:'공중에 떠 있음',idle:'땅에 닿았지만 힘 거의 0',off:'굴러가기만 함 (구동 안 됨)',stop:'정지'};
const WT={drive:'구동',spin:'헛돎',brk:'BTC 제동',free:'들림',idle:'힘 0',off:'굴러감',stop:'정지'};
function drive(){
  const m=D.mode,msgs=[];const rearOn=m!=='N',frontOn=m==='4H'||m==='4L';
  const noT=new Set();if(D.scn==='mud')noT.add('rl');if(D.scn==='rock'){noT.add('rl');noT.add('fr')}
  const st={};let usedBTC=false;
  const axle=(a,b,on)=>{
    const na=noT.has(a),nb=noT.has(b);
    if(!on){st[a]=na&&D.scn==='rock'?'free':'off';st[b]=nb&&D.scn==='rock'?'free':'off';return 0}
    if(na||nb){if(D.btc){usedBTC=true;st[a]=na?'brk':'drive';st[b]=nb?'brk':'drive';return 1}st[a]=na?'spin':'idle';st[b]=nb?'spin':'idle';return 0}
    st[a]=st[b]='drive';return 2;
  };
  const r=axle('rl','rr',rearOn),f=axle('fl','fr',frontOn);
  if(m==='N')['fl','fr','rl','rr'].forEach(w=>st[w]='stop');
  const moves=m!=='N'&&(r+f)>0;
  if(m==='N')msgs.push(['','트랜스퍼 중립: 엔진은 돌아도 바퀴와 끊겨 있습니다. 다른 차 뒤에 끌려갈 때 쓰는 자리입니다.']);
  if(m==='2H'&&D.scn==='flat')msgs.push(['','2H: 뒤 샤프트만 힘을 받습니다. 평상시 기본 모드입니다.']);
  if(m==='4H'&&D.scn!=='turn')msgs.push(['','4H: 앞뒤 샤프트가 묶여 같은 속도로 돕니다. 눈길 · 흙길 · 모래용입니다.']);
  if(m==='4L')msgs.push(['','4L: 힘이 2.72배 커지고 속도는 느려집니다. 바위 · 급경사용입니다.']);
  if(D.scn==='turn'&&(m==='4H'||m==='4L'))msgs.push(['w','바인딩: 회전할 때 앞바퀴가 더 긴 원을 도는데, 앞뒤가 묶여 있어 차이가 빠져나갈 곳이 없습니다. 마른 포장도로에서는 2H로 바꾸세요.']);
  if(usedBTC)msgs.push(['i','브레이크 트랙션 컨트롤이 헛도는 바퀴에 브레이크를 걸어, 열린 디퍼렌셜이 반대쪽 바퀴로 힘을 보내게 했습니다. 로커보다 반응이 조금 늦고, 오래 쓰면 브레이크가 뜨거워집니다. 가속 페달을 일정하게 유지하면 잘 작동합니다.']);
  if(m!=='N'&&!moves)msgs.push(['w','열린 디퍼렌셜은 저항이 가장 적은 바퀴로 힘을 보냅니다. 한쪽이 헛돌면 반대쪽에도 그만큼의 작은 힘밖에 가지 않아 차가 섭니다.'+(D.btc?'':' ESC를 켜 두면 브레이크 트랙션 컨트롤이 도와줍니다.')+(frontOn?'':' 4H로 바꾸면 앞바퀴도 힘을 받습니다.')]);
  return {st,moves,frontOn,rearOn,msgs,noT};
}
let V2=null,R=null;
$('#dlbls').innerHTML=['fl','fr','rl','rr'].map(k=>`<span class="wtag" id="tg-${k}"></span>`).join('');
function placeTags(){if(!V2||!R)return;const M=V2.model,t={},w=new THREE.Vector3();['fl','fr','rl','rr'].forEach(k=>{M.wheels[k].p.getWorldPosition(w);w.y+=0.55;V2.proj(w,t);const el=$('#tg-'+k);el.style.left=t.x+'px';el.style.top=t.y+'px';el.textContent=WT[R.st[k]];el.className='wtag '+(R.st[k]==='drive'?'drive':R.st[k]==='spin'?'spin':R.st[k]==='brk'?'brk':'')})}
const stripes=[];
if(JK.hasGL){try{
  V2=JK.makeView($('#dstage'),{body:false,th:0.95,ph:0.9,r:8.4,bg:['#ffffff','#10130c'],gnd:['#eae5d6','#161b10'],after:placeTags});
  const sm=new THREE.MeshStandardMaterial({color:0x9a9480,roughness:1});
  for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.005,2.6),sm);s.position.set(-4.2+i*0.6,0.003,0);V2.sc.add(s);stripes.push(s)}
  const mud=new THREE.Mesh(new THREE.CircleGeometry(0.55,24),new THREE.MeshStandardMaterial({color:0x5a4630,roughness:.3}));mud.rotation.x=-Math.PI/2;mud.position.set(JK.G.XR,0.006,-JK.G.TZ);mud.name='mud';V2.sc.add(mud);
}catch(e){V2=null}}
if(!V2)$('#dnogl').style.display='grid';
function paintDrive(){
  if(!V2)return;const M=V2.model,on=0xff5a00,red=0xd02a10,amb=0xd9a000;
  const set=(arr,c,k)=>arr.forEach(m=>{m.material.emissive.set(c);m.material.emissiveIntensity=k});
  set(M.parts.fshaft,R.frontOn?on:0,R.frontOn?0.6:0);set(M.parts.rshaft,R.rearOn?on:0,R.rearOn?0.6:0);
  set(M.parts.tcase,D.mode!=='N'?on:0,D.mode!=='N'?0.35:0);set(M.parts.trans,on,0.25);
  const rock=D.scn==='rock';
  ['fl','fr','rl','rr'].forEach(k=>{const s=R.st[k];M.wheels[k].p.position.y=rock&&R.noT.has(k)?0.16:0;M.wheels[k].g.children.forEach(c=>{c.material.emissive.set(s==='drive'?on:s==='spin'?red:s==='brk'?amb:0);c.material.emissiveIntensity=(s==='drive'||s==='spin'||s==='brk')?0.6:0})});
  V2.sc.getObjectByName('mud').visible=D.scn==='mud';V2.req();
}
function renderDrive(){
  R=drive();const m=D.mode;
  $$('#mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===m));
  $$('#scn button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===D.scn));
  $('#verdict').textContent=m==='N'?'바퀴에 힘이 가지 않는다':R.moves?'차가 앞으로 나간다':'제자리에서 바퀴만 헛돈다';
  $('#wst').innerHTML=['fl','fr','rl','rr'].map(w=>`<div><b>${WN[w]}</b>${WS[R.st[w]]}</div>`).join('');
  $('#msgs').innerHTML=R.msgs.map(([c,t])=>`<li class="${c}">${lt(t)}</li>`).join('');
  const ax=+$('#ax').value,tire=+$('#tire').value,tot=3.59*(m==='4L'?2.72:1)*ax;
  $('#r-all').textContent=tot.toFixed(1)+':1';
  $('#r-lbl').textContent=m==='4L'?'크롤비 (4L 1단 전체 기어비)':'1단 전체 기어비'+(m==='N'?' (N에선 구동 안 됨)':'');
  $('#r-tq').textContent=fmt(Math.round(460*tot))+' Nm';
  $('#r-spd').textContent=(1000/tot*(tire*0.0254*Math.PI)*60/1000).toFixed(1)+' km/h';
  paintDrive();
}
let lastD=0,visD=false;
function spin(ts){
  if(!V2||!R)return;const dt=Math.min(0.05,(ts-lastD)/1000||0);lastD=ts;
  if(!reduce){const M=V2.model,base=R.moves?3.2:0,ws={};
    ['fl','fr','rl','rr'].forEach(k=>{const s=R.st[k];ws[k]=s==='spin'?9:s==='stop'?0:s==='brk'?0.4:(s==='idle'||s==='off'||s==='free')&&!R.moves?0:base});
    ['fl','fr','rl','rr'].forEach(k=>M.wheels[k].g.rotateY(-ws[k]*dt));
    M.shR.rotateY((R.rearOn?Math.max(ws.rl,ws.rr):0)*dt*3);M.shF.rotateY((R.frontOn?Math.max(ws.fl,ws.fr):0)*dt*3);
    if(R.moves)stripes.forEach(s=>{s.position.x-=1.3*dt;if(s.position.x<-4.2)s.position.x+=8.4});
    V2.draw();}
  if(visD)requestAnimationFrame(spin);
}
if(V2){new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!visD){visD=true;lastD=performance.now();requestAnimationFrame(spin)}else if(!v)visD=false}).observe($('#dstage'))}
$('#dreset').onclick=()=>{if(V2)V2.tween({...V2.home})};
$('#mode').addEventListener('click',e=>{const b=e.target.closest('button');if(b){D.mode=b.dataset.k;renderDrive()}});
$('#scn').addEventListener('click',e=>{const b=e.target.closest('button');if(b){D.scn=b.dataset.k;renderDrive()}});
$('#btc').addEventListener('change',e=>{D.btc=e.target.checked;renderDrive()});
['#ax','#tire'].forEach(s=>$(s).addEventListener('change',renderDrive));
onShow.learn=()=>{renderLessons()};
const thm=()=>{V1&&V1.theme();V2&&V2.theme()};
new MutationObserver(thm).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',thm);

/* ================= CHECK ================= */
$$('[data-view=check] .subnav [data-sub]').forEach(b=>b.onclick=()=>$('#sub-'+b.dataset.sub).scrollIntoView({behavior:reduce?'auto':'smooth'}));
/* self check */
const SC={i:0,res:{}};
function renderSelf(){
  const s=SELF[SC.i],r=SC.res[s.id];
  $('#selfcard').innerHTML=`<span class="muted">${SC.i+1} / ${SELF.length}</span><h3>${esc(s.t)}</h3><ol>${s.how.map(h=>`<li>${lt(h)}</li>`).join('')}</ol><div class="okline"><b>정상이면</b> ${esc(s.ok)}</div>
  <div class="resbtn"><button class="r-ok" data-r="ok" aria-pressed="${r==='ok'}">정상</button><button class="r-bad" data-r="bad" aria-pressed="${r==='bad'}">이상 있음</button><button class="r-skip" data-r="skip" aria-pressed="${r==='skip'}">모르겠음 · 건너뜀</button></div>
  ${r==='bad'?`<div class="exp"><b>이렇게 해 보세요</b><div class="row" style="margin-top:6px">${s.leak?'<button class="btn sm pri" data-go="check" data-sub="leak">누유 색 가이드</button>':''}<button class="btn sm pri" data-go="trouble">증상 상담</button><button class="btn sm" data-part="${s.part}">3D에서 위치 보기</button>${PI[s.part].card?`<button class="btn sm" data-card="${PI[s.part].card}">정비 카드</button>`:''}</div></div>`:''}
  <div class="pn"><button class="btn" id="sc-prev" ${SC.i===0?'disabled':''}>← 이전</button><button class="btn" data-part="${s.part}">어디 있나요? (3D)</button><button class="btn pri" id="sc-next">${SC.i===SELF.length-1?'마지막 단계':'다음 →'}</button></div>`;
  $('#selfsteps').innerHTML=SELF.map((x,i)=>`<li><button data-i="${i}" class="${i===SC.i?'cur':''}"><span>${i+1}. ${esc(x.t)}</span><span class="dot ${SC.res[x.id]||''}"></span></button></li>`).join('');
  $('#sc-prev').onclick=()=>{SC.i--;renderSelf()};
  $('#sc-next').onclick=()=>{if(SC.i<SELF.length-1){SC.i++;renderSelf()}else $('#self-save').focus()};
  const lc=CHECKS.slice().sort((a,b)=>b.at-a.at);
  $('#self-sub').textContent=lc[0]?`마지막 점검 ${lc[0].date} (${daysSince(lc[0].date)}일 전)`:'아직 점검 기록이 없습니다.';
  $('#self-hist').innerHTML=lc.slice(0,5).map(c=>{const bad=SELF.filter(x=>c.res[x.id]==='bad');return `<div class="loge" style="grid-template-columns:6.5em minmax(0,1fr)"><div class="d">${esc(c.date.slice(5))}<small>${c.km!=null?fmt(c.km)+' km':''}</small></div><div>${bad.length?'이상: '+bad.map(x=>esc(x.t)).join(', '):'모두 정상 또는 건너뜀'}</div></div>`}).join('');
}
$('#selfcard').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;SC.res[SELF[SC.i].id]=b.dataset.r;if(b.dataset.r!=='bad'&&SC.i<SELF.length-1){SC.i++}renderSelf()});
$('#selfsteps').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){SC.i=+b.dataset.i;renderSelf()}});
$('#self-reset').onclick=()=>{SC.i=0;SC.res={};renderSelf()};
$('#self-save').onclick=()=>{if(!Object.keys(SC.res).length){toast('한 단계 이상 결과를 고른 뒤 저장해 주세요.');return}const rec={id:newId(),date:today(),km:PROF.km,res:{...SC.res},at:Date.now()};CHECKS.push(rec);Store.put('checks',rec);const bad=Object.values(rec.res).filter(v=>v==='bad').length;toast(bad?`저장했습니다. 이상 ${bad}개는 상담이나 정비 카드로 확인해 보세요.`:'점검 기록을 저장했습니다.');SC.i=0;SC.res={};renderSelf()};
/* lights */
let LF='all',LSel=null;
$('#lfilt').innerHTML=[['all','전체'],['red','빨강 · 즉시'],['amber','노랑 · 곧 점검'],['green','초록 · 작동 표시']].map(([k,v])=>`<button class="chip" data-f="${k}" aria-pressed="${k==='all'}">${v}</button>`).join('');
const icon=(id,c)=>`<svg viewBox="0 0 24 24" class="lc-${c}" aria-hidden="true">${JK.LIGHT_ICON[id]||''}</svg>`;
function renderLights(){
  $$('#lfilt .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.f===LF));
  $('#lights').innerHTML=LIGHTS.filter(l=>LF==='all'||l.c===LF).map(l=>`<button data-l="${l.id}" class="${LSel===l.id?'on':''}">${icon(l.ic,l.c)}<span>${esc(l.n)}</span></button>`).join('');
  const l=LIGHTS.find(x=>x.id===LSel);
  $('#ldet').innerHTML=l?`${icon(l.ic,l.c)}<h3>${esc(l.n)}</h3><span class="bd u${l.u}">${['운행 가능 · 정상 표시일 수 있음','곧 점검','즉시 조치'][l.u]}</span><p style="margin-top:8px"><b>뜻</b> ${lt(l.m)}</p><p><b>지금 할 일</b> ${lt(l.a)}</p>${l.blink?`<p class="muted">${esc(l.blink)}</p>`:''}<div class="row" style="clear:both">${l.card?`<button class="btn sm pri" data-card="${l.card}">관련 정비 카드</button>`:''}<button class="btn sm" data-go="trouble">이 경고등으로 상담하기</button></div>`:'<p class="muted" style="margin:0">위에서 계기판에 켜진 경고등을 눌러 보세요.</p>';
}
$('#lfilt').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){LF=b.dataset.f;renderLights()}});
$('#lights').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){LSel=b.dataset.l;renderLights();$('#ldet').scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})}});
/* leaks */
const LK={col:null,loc:null,sm:null};
const LOCPOS={ff:[50,9],fc:[50,26],fl:[50,40],mc:[50,55],rc:[50,74],rw:[50,88]};
$('#lk-col').innerHTML=JK.LEAK_COL.map(([k,n,c])=>`<button data-c="${k}"><i style="background:${c}"></i>${n}</button>`).join('');
$('#lk-loc').innerHTML='<span class="fr">▲ 차 앞쪽</span>'+[[8,18],[76,18],[8,70],[76,70]].map(([x,y])=>`<i class="wl" style="left:${x}%;top:${y}%"></i>`).join('')+JK.LEAK_LOC.map(([k,n])=>`<button data-l="${k}" style="left:${LOCPOS[k][0]}%;top:${LOCPOS[k][1]}%">${n}</button>`).join('');
$('#lk-sm').innerHTML=JK.LEAK_SM.map(([k,n])=>`<button class="chip" data-s="${k}">${n}</button>`).join('');
function renderLeak(){
  $$('#lk-col button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===LK.col));
  $$('#lk-loc button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===LK.loc));
  $$('#lk-sm button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===LK.sm));
  if(!LK.col&&!LK.loc&&!LK.sm){$('#lk-res').innerHTML='<p class="muted">색, 위치, 냄새 중 아는 것부터 골라 보세요. 하나만 골라도 후보를 보여 드립니다.</p>';return}
  const sc=LEAKS.map(l=>({l,s:(LK.col&&l.col.includes(LK.col)?3:0)+(LK.loc&&l.loc.includes(LK.loc)?2:0)+(LK.sm&&l.sm.includes(LK.sm)?2:0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3);
  $('#lk-res').innerHTML=sc.length?'<h3>가능성 높은 순서</h3>'+sc.map(({l},i)=>`<div class="cz"><h4>${i+1}. ${esc(l.n)}</h4><span class="bd u${l.u}">${['급하지 않음','곧 점검','즉시 조치'][l.u]}</span><p>${lt(l.t)}</p><p><b>할 일</b> ${lt(l.a)}</p>${l.card?`<button class="lnk" data-card="${l.card}">정비 카드 보기</button>`:''}</div>`).join(''):'<p>고른 조합과 맞는 후보가 없습니다. 색을 다시 확인하거나 증상 상담에 사진을 올려 보세요.</p><button class="btn sm pri" data-go="trouble">사진으로 상담</button>';
}
$('#lk-col').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){LK.col=LK.col===b.dataset.c?null:b.dataset.c;renderLeak()}});
$('#lk-loc').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){LK.loc=LK.loc===b.dataset.l?null:b.dataset.l;renderLeak()}});
$('#lk-sm').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){LK.sm=LK.sm===b.dataset.s?null:b.dataset.s;renderLeak()}});
/* trail checklists */
function renderTrail(){
  $('#chk').innerHTML=JK.CHECKLISTS.map(g=>`<div><div class="hd"><h3>${esc(g.t)}</h3><span class="prog" id="pg-${g.id}"></span></div><ul>${g.it.map((x,j)=>`<li><label><input type="checkbox" id="ck-${g.id}-${j}"${PROG.trail[g.id+j]?' checked':''}><span>${lt(x[0])}${x[1]?`<small>${esc(x[1])}</small>`:''}</span></label></li>`).join('')}</ul><button class="btn" data-clr="${g.id}" style="margin-top:12px">체크 모두 해제</button></div>`).join('');
  trailProg();
}
function trailProg(){JK.CHECKLISTS.forEach(g=>{const n=g.it.filter((x,j)=>PROG.trail[g.id+j]).length;const el=$('#pg-'+g.id);if(el)el.textContent=n+' / '+g.it.length})}
$('#chk').addEventListener('change',e=>{const m=e.target.id.match(/^ck-(\w+)-(\d+)$/);if(m){PROG.trail[m[1]+m[2]]=e.target.checked;trailProg();saveSoon('progress',()=>PROG)}});
$('#chk').addEventListener('click',e=>{const b=e.target.closest('[data-clr]');if(!b)return;const g=JK.CHECKLISTS.find(x=>x.id===b.dataset.clr);g.it.forEach((x,j)=>{PROG.trail[g.id+j]=false;$(`#ck-${g.id}-${j}`).checked=false});trailProg();saveSoon('progress',()=>PROG)});
onShow.check=()=>{renderSelf();renderLights();renderLeak();renderTrail()};

/* ================= TROUBLE ================= */
const CATS=[['sound','소리'],['vib','진동 · 떨림'],['smell','냄새'],['light','경고등'],['leak','액체가 샘'],['feel','핸들 · 브레이크 느낌'],['power','힘 · 시동 · 연기'],['etc','기타']];
const WHEN=['시동 걸 때','추운 아침','출발할 때','시내 저속','고속 (80km/h 이상)','가속할 때','감속 · 브레이크 밟을 때','회전할 때','요철 · 과속방지턱','4WD 쓸 때','정차 · 공회전','항상'];
const WHERE=['앞쪽','뒤쪽','핸들','바닥 · 차 밑','엔진룸','바퀴 쪽','계기판','잘 모르겠음'];
const DET={sound:['웅 · 윙 (낮게 울림)','끼익 (높은 쇳소리)','덜컥 · 쿵 (한 번)','딸깍 · 똑딱 (반복)','쉭 (바람 새는 소리)','달그락 (금속 떨림)','갈리는 소리'],vib:['핸들이 떨림','차 전체가 떨림','브레이크 밟을 때 떨림','속도 따라 커짐','엔진 회전수 따라 커짐','격렬하게 흔들림'],smell:['단 냄새','탄 냄새','경유 냄새','썩은 달걀 냄새','고무 타는 냄새'],light:LIGHTS.map(l=>l.n).concat(['깜빡임','계속 켜짐']),leak:JK.LEAK_COL.map(c=>c[1]),feel:['핸들이 무거움','핸들 가운데가 헐렁함','한쪽으로 쏠림','페달이 깊고 물렁함','페달이 딱딱함','제동할 때 쏠림'],power:['힘이 갑자기 빠짐','서서히 힘이 약해짐','시동이 오래 걸림','시동이 안 걸림','주행 중 시동 꺼짐','검은 연기','흰 연기','변속이 이상함'],etc:[]};
const T={step:0,cat:null,when:[],where:[],det:[],text:'',img:null,imgURL:null,conv:null,rec:null};
let sample=null,sampleImg=false,busy=null;
function intakeSummary(){const c=(CATS.find(x=>x[0]===T.cat)||[0,''])[1];return [`분류: ${c}`,T.when.length?`언제: ${T.when.join(', ')}`:'',T.where.length?`어디: ${T.where.join(', ')}`:'',T.det.length?`특징: ${T.det.join(', ')}`:'',T.text?`설명: ${T.text}`:''].filter(Boolean).join('\n')}
function chipList(arr,sel,multi,key){return `<div class="chips" data-key="${key}" data-multi="${multi?1:0}">${arr.map(v=>`<button type="button" class="chip" data-v="${esc(v)}" aria-pressed="${multi?sel.includes(v):sel===v}">${esc(v)}</button>`).join('')}</div>`}
function renderIntake(){
  const n=5,s=T.step;let h=`<div class="wiz">${Array.from({length:n},(_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>`;
  if(s===0)h+=`<h4>어떤 느낌이었나요?</h4>${chipList(CATS.map(c=>c[1]),(CATS.find(c=>c[0]===T.cat)||[])[1],false,'cat')}`;
  if(s===1)h+=`<h4>언제 그런가요? (여러 개)</h4>${chipList(WHEN,T.when,true,'when')}`;
  if(s===2)h+=`<h4>어디쯤에서 느껴지나요? (여러 개)</h4>${chipList(WHERE,T.where,true,'where')}`;
  if(s===3)h+=DET[T.cat]&&DET[T.cat].length?`<h4>가장 비슷한 것은? (여러 개)</h4>${chipList(DET[T.cat],T.det,true,'det')}`:'<h4>특징</h4><p class="muted">다음 단계에서 자유롭게 적어 주세요.</p>';
  if(s===4)h+=`<h4>덧붙일 말과 사진</h4><label class="f" for="t-text">생각나는 대로 적어 주세요 (선택)<textarea id="t-text" placeholder="예: 지난주 계곡을 건넌 뒤부터 그래요. 아침에 더 심해요.">${esc(T.text)}</textarea></label>
    <div class="photo">${T.imgURL?`<img src="${T.imgURL}" alt="첨부한 사진">`:''}<label class="btn sm" style="display:inline-flex;align-items:center;gap:6px">${T.img?'사진 바꾸기':'사진 올리기'}<input type="file" id="t-img" accept="image/*" hidden></label>${T.img?'<button type="button" class="btn sm" id="t-imgx">사진 빼기</button>':''}</div>
    <p class="muted" style="margin-top:6px">${sample?(sampleImg?'경고등, 누유 자국, 부품 사진을 올리면 판독해 드려요. 사진은 저장하지 않습니다.':'이 환경에서는 사진 판독을 쓸 수 없어 글로만 분석합니다.'):'Claude 연결이 없으면 학습 자료 속 사례로만 맞춰 봅니다.'}</p>
    <div class="exp" style="font-size:14px"><b>지금까지 답한 내용</b><pre style="white-space:pre-wrap;font:inherit;margin:4px 0 0">${esc(intakeSummary())}</pre></div>`;
  h+=`<div class="pn"><button type="button" class="btn" id="t-prev" ${s===0?'disabled':''}>← 이전</button><button type="button" class="btn" id="t-new">처음부터</button>${s<4?`<button type="button" class="btn pri" id="t-next" ${s===0&&!T.cat?'disabled':''}>다음 →</button>`:'<button type="button" class="btn pri" id="t-go">원인 짚어 보기</button>'}</div>`;
  $('#intake').innerHTML=h;
  $('#t-prev').onclick=()=>{keepText();T.step--;renderIntake()};
  $('#t-new').onclick=()=>{Object.assign(T,{step:0,cat:null,when:[],where:[],det:[],text:'',img:null,imgURL:null,conv:null,rec:null});renderIntake();$('#ans').innerHTML='<p class="muted">왼쪽 질문에 답하면 여기에 결과가 나옵니다.</p>'};
  if($('#t-next'))$('#t-next').onclick=()=>{T.step++;renderIntake()};
  if($('#t-go'))$('#t-go').onclick=()=>{keepText();consult()};
  const fi=$('#t-img');if(fi)fi.onchange=async()=>{const f=fi.files[0];if(!f)return;try{const b=await shrink(f);T.img=b;if(T.imgURL)URL.revokeObjectURL(T.imgURL);T.imgURL=URL.createObjectURL(b);keepText();renderIntake()}catch(e){toast('사진을 읽지 못했습니다. 다른 사진을 골라 주세요.')}};
  const ix=$('#t-imgx');if(ix)ix.onclick=()=>{keepText();T.img=null;if(T.imgURL)URL.revokeObjectURL(T.imgURL);T.imgURL=null;renderIntake()};
}
function keepText(){const t=$('#t-text');if(t)T.text=t.value.trim().slice(0,1500)}
$('#intake').addEventListener('click',e=>{const b=e.target.closest('.chips[data-key] .chip');if(!b)return;const box=b.parentElement,key=box.dataset.key,v=b.dataset.v;
  if(key==='cat'){T.cat=CATS.find(c=>c[1]===v)[0];T.det=[];T.step=1;renderIntake();return}
  const arr=T[key];const i=arr.indexOf(v);if(i>=0)arr.splice(i,1);else arr.push(v);b.setAttribute('aria-pressed',i<0)});
function shrink(file){return new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const m=1280,k=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(),'image/jpeg',0.85)};img.onerror=()=>{URL.revokeObjectURL(u);rej()};img.src=u})}
function matchKB(q){const t=q.replace(/\s+/g,' ');return KB.map(e=>({e,s:e.k.reduce((a,k)=>a+(t.includes(k)?1:0),0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,4).map(x=>x.e)}
function kbHTML(list,title){if(!list.length)return '<p class="muted">학습 자료 속 사례와 바로 겹치는 단어가 없습니다. 특징과 설명을 조금 더 적어 보세요.</p>';return `<h3 style="margin:6px 0 4px">${title}</h3>`+list.map(e=>`<div class="cz"><h4>${esc(e.t)}</h4><span class="bd ${e.b==='own'?'own':'mech'}">${e.b==='own'?'JK 차주 사례':'구조 · 원리'}</span><p>${lt(e.d)}</p><ol>${e.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><div class="row"><button class="lnk" data-part="${e.p}">3D에서 보기</button>${e.card?`<button class="lnk" data-card="${e.card}">정비 카드</button>`:''}</div></div>`).join('')}
const UR=['계속 운행하며 지켜봐도 됩니다','가까운 시일에 정비하세요','운행을 멈추고 조치하세요'];
function aiHTML(a,follow){
  const u=[0,1,2].includes(+a.urgency)?+a.urgency:1;
  let h=`<div class="urg u${u}">${UR[u]}<span>${esc(a.urgency_reason||'')}</span></div>`;
  if(a.photo)h+=`<p><b>사진 판독</b> ${esc(a.photo)}</p>`;
  if(a.summary)h+=`<p>${esc(a.summary)}</p>`;
  if(a.next)h+=`<p><b>지금 할 일</b> ${esc(a.next)}</p>`;
  (Array.isArray(a.causes)?a.causes:[]).slice(0,6).forEach((c,i)=>{const own=c.basis==='owner_cases';h+=`<div class="cz"><h4>${i+1}. ${esc(c.title)}</h4><span class="bd">가능성 ${esc(c.likelihood||'')}</span><span class="bd ${own?'own':'mech'}">${own?'JK 차주 사례':'구조 · 원리'}</span><p>${esc(c.why)}</p>${Array.isArray(c.checks)&&c.checks.length?`<ol>${c.checks.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}<div class="row">${PI[c.part]?`<button class="lnk" data-part="${esc(c.part)}">3D에서 ${esc(PI[c.part].n)} 보기</button>`:''}${CI[c.card]?`<button class="lnk" data-card="${esc(c.card)}">정비 카드 · ${esc(won(CI[c.card].cost))}</button>`:''}</div></div>`});
  if(a.safety)h+=`<p class="muted">${esc(a.safety)}</p>`;
  if(follow){
    (T.conv&&T.conv.answers||[]).forEach(x=>h+=`<div class="bubble me">${esc(x)}</div>`);
    if(Array.isArray(a.ask)&&a.ask.length)h+=`<div class="cz"><h4>이걸 알려 주면 더 좁힐 수 있어요</h4><ul>${a.ask.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><label class="f" for="t-fu">답하기<textarea id="t-fu" style="min-height:80px" placeholder="예: 시속 100에서만 그래요. 브레이크 밟으면 줄어요."></textarea></label><div class="pn" style="justify-content:flex-end"><button class="btn pri" id="t-fugo">답하고 다시 분석</button></div></div>`;
  }
  return h;
}
function profileLine(){const u=PROF.use,uses=[u.off&&'오프로드',u.dust&&'흙먼지',u.tow&&'견인',u.short&&'짧은 거리 위주'].filter(Boolean).join(', ')||'일반';const logs=LOG.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,5).map(l=>`${l.date} ${l.km!=null?l.km+'km':''} ${(l.items||[]).map(i=>(SV.find(s=>s.id===i)||{n:i}).n).join('/')} ${l.memo||''}`.trim()).join('; ')||'없음';return `주행거리 ${PROF.km!=null?PROF.km+'km':'모름'}, 개조·특이사항 ${PROF.mods||'없음'}, 운행 조건 ${uses}. 최근 정비 기록: ${logs}.`}
function buildPrompt(summary,hasImg){
  return `너는 2015년형 지프 랭글러 JK 언리미티드 사하라 2.8 CRD 디젤(4도어)을 잘 아는 정비 교관이자, 자동차를 잘 모르는 차주를 돕는 코치다.
차량 사양: ${JK.CAR.spec.map(s=>s[0]+' '+s[1]).join('; ')}. 로커와 스웨이바 분리 장치 없음. ESC의 브레이크 트랙션 컨트롤 있음. 스타트-스톱 없음. 실내 에어필터 없음. DPF·EGR·예열플러그·연료 수분분리기 있음.
차주 정보: ${profileLine()}
차주가 답한 문진:
"""${summary.slice(0,2500)}"""
${hasImg?'사진이 첨부되어 있다. 사진에서 보이는 것(경고등 모양과 색, 누유 색과 위치, 부품 손상 등)을 먼저 판독해 photo에 쓴다. 판독이 어려우면 그렇게 말한다.':'사진 없음. photo는 빈 문자열.'}
참고: JK 차주들 사이에서 흔한 사례 제목들: ${KB.map(k=>k.t).join(', ')}.

할 일: 가능성이 높은 순서로 원인 후보 3~5개를 짚어라. basis는 "mechanism"(랭글러 구조·작동 원리로 설명) 또는 "owner_cases"(JK 또는 같은 계열 디젤 차주들 사이에서 널리 반복 보고되는 패턴). owner_cases는 실제로 널리 알려진 패턴일 때만 쓰고, 특정 게시글, 인용, 통계, 리콜·TSB 번호, URL은 절대 지어내지 마라. why에는 문진의 어떤 단서가 이 원인을 가리키는지와 원리를 2~3문장으로, 전문 용어는 괄호로 쉽게 풀어 쓴다. checks는 차주가 직접 또는 정비소에서 확인할 순서 2~4개. part는 다음 중 가장 관련 있는 id 하나 또는 null: ${P.map(p=>p.id).join(', ')}. card는 다음 정비 카드 id 중 하나 또는 null: ${CARDS.map(c=>c.id).join(', ')}.
urgency: 0=계속 운행하며 관찰, 1=가까운 시일 정비, 2=운행 중지 후 조치. 조향·제동·과열·연료 누설·연료 수분은 보수적으로 판단한다. next에는 차주가 지금 당장 할 일을 한두 문장으로. ask에는 원인을 좁히는 데 필요한 쉬운 질문 2~3개.
증상이 차량과 무관하면 causes는 빈 배열로 하고 summary에 이유를 쓴다. 모든 문장은 한국어 존댓말로 쉽게.

JSON만 출력: {"photo":"","summary":"","urgency":1,"urgency_reason":"","next":"","causes":[{"title":"","likelihood":"높음|중간|낮음","basis":"mechanism|owner_cases","why":"","checks":[""],"part":null,"card":null}],"ask":[""],"safety":""}`;
}
function showAns(a,local,err){
  let h=`<p class="muted" style="margin-bottom:8px;white-space:pre-wrap">${esc(intakeSummary())}</p>`;
  if(a)h+=aiHTML(a,true)+`<hr style="border:0;border-top:2px solid var(--ink);margin:18px 0 6px">`+kbHTML(local,'학습 자료 속 관련 사례');
  else h+=(err?`<p class="muted">${esc(err)}</p>`:'')+kbHTML(local,'학습 자료 속 JK 사례 매칭');
  $('#ans').innerHTML=h;
  const fb=$('#t-fugo');if(fb)fb.onclick=followUp;
}
async function askAI(msgs,withImg){
  if(busy)busy.abort();busy=new AbortController();
  const opts={signal:busy.signal,modelTier:'default'};if(withImg&&T.img&&sampleImg)opts.images=[T.img];
  return sample.json(msgs,opts);
}
async function consult(){
  const summary=intakeSummary();const local=matchKB(summary);
  if(!T.cat&&!T.text){toast('증상을 하나 이상 골라 주세요.');return}
  T.rec={id:newId(),at:Date.now(),date:today(),q:summary,result:null,follow:[]};
  if(!sample){showAns(null,local);saveConsult();return}
  const go=$('#t-go');if(go){go.disabled=true;go.textContent='분석 중…'}
  $('#ans').innerHTML='<p class="muted">문진 내용을 JK의 구조와 흔한 사례에 대조하는 중입니다…</p>'+kbHTML(local,'먼저, 학습 자료 속 관련 사례');
  const prompt=buildPrompt(summary,!!(T.img&&sampleImg));
  try{
    const a=await askAI(prompt,true);if(!a||typeof a!=='object')throw {message:'bad'};
    T.conv={msgs:[{role:'user',content:prompt},{role:'assistant',content:JSON.stringify(a)}],answers:[],last:a};
    T.rec.result=a;showAns(a,local);saveConsult();
  }catch(e){
    if(e&&e.name==='AbortError')return;
    if(e&&e.code==='not_granted'){sample=null}
    showAns(null,local,e&&e.code==='rate_limited'?'요청이 많아 잠시 후 다시 시도해 주세요. 우선 학습 자료 속 사례를 보여 드립니다.':'자세한 분석을 받지 못했습니다. 우선 학습 자료 속 사례를 보여 드립니다.');saveConsult();
  }finally{const g=$('#t-go');if(g){g.disabled=false;g.textContent='원인 짚어 보기'}}
}
async function followUp(){
  const ta=$('#t-fu');const ans=ta?ta.value.trim():'';if(!ans){toast('답을 적어 주세요.');return}
  if(!sample||!T.conv)return;
  const b=$('#t-fugo');b.disabled=true;b.textContent='다시 분석 중…';
  T.conv.answers.push(ans);
  T.conv.msgs.push({role:'user',content:`차주의 추가 답변: """${ans.slice(0,1000)}"""\n이 정보를 반영해 앞의 분석을 업데이트하고, 같은 JSON 형식으로만 답하라.`});
  try{const a=await askAI(T.conv.msgs,false);if(!a||typeof a!=='object')throw 0;T.conv.msgs.push({role:'assistant',content:JSON.stringify(a)});T.conv.last=a;T.rec.result=a;T.rec.follow=T.conv.answers.slice();showAns(a,matchKB(intakeSummary()+' '+T.conv.answers.join(' ')));saveConsult()}
  catch(e){T.conv.msgs.pop();T.conv.answers.pop();if(e&&e.name==='AbortError')return;toast('다시 분석하지 못했습니다. 잠시 후 다시 시도해 주세요.');b.disabled=false;b.textContent='답하고 다시 분석'}
}
function saveConsult(){if(!T.rec)return;const i=CONS.findIndex(c=>c.id===T.rec.id);if(i>=0)CONS[i]=plain(T.rec);else CONS.push(plain(T.rec));Store.put('consults',T.rec);renderHist()}
function renderHist(){const l=CONS.slice().sort((a,b)=>b.at-a.at).slice(0,8);$('#hist').innerHTML=l.length?'<p class="muted" style="margin:0 0 4px">지난 상담</p>'+l.map(c=>`<button data-h="${c.id}"><small>${esc(c.date)}</small>${esc(c.q.split('\n').slice(0,3).join(' · ').slice(0,80))}</button>`).join(''):''}
$('#hist').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const c=CONS.find(x=>x.id===b.dataset.h);if(!c)return;let h=`<p class="muted" style="white-space:pre-wrap">${esc(c.date)}\n${esc(c.q)}</p>`;(c.follow||[]).forEach(x=>h+=`<div class="bubble me">${esc(x)}</div>`);h+=c.result?aiHTML(c.result,false):'';h+=kbHTML(matchKB(c.q),'학습 자료 속 관련 사례');$('#ans').innerHTML=h;$('#ans').scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})});
onShow.trouble=()=>{renderIntake();renderHist()};

/* ================= FIX ================= */
function renderPlanner(){
  const sev=sevOn();const cnt={now:0,soon:0,unk:0,ok:0};
  $('#svb').innerHTML=SV.map(x=>{const s=svStatus(x);cnt[s.cls]++;const m=SVC.items[x.id]||{};const ld=s.ld;
    return `<tr><td class="n"><b>${esc(x.n)}</b><small>${[(s.kint?fmt(s.kint)+' km':'')+(s.kint&&x.mo?' 또는 ':'')+(x.mo?x.mo+'개월':'')+'마다',ld?`기준: ${ld.src}`:''].filter(Boolean).join(' · ')}</small></td>
    <td class="lk">${x.k?`<input type="number" inputmode="numeric" step="100" min="0" data-sv="${x.id}" data-f="km" value="${esc(m.km??(ld&&ld.km)??'')}" aria-label="${esc(x.n)} 마지막 정비 km" placeholder="km">`:''}<input type="date" data-sv="${x.id}" data-f="date" value="${esc(m.date||(ld&&ld.date)||'')}" aria-label="${esc(x.n)} 마지막 정비 날짜"></td>
    <td><div class="bar" style="min-width:90px"><i style="width:${Math.min(100,s.r*100)}%;background:var(--${COLV[s.cls]})"></i></div></td>
    <td><span class="st ${s.cls==='unk'?'soon':s.cls}">${esc(s.txt)}</span></td>
    <td><button class="btn sm" data-card="${x.card}">카드</button> <button class="btn sm" data-logit="${x.id}">기록</button></td></tr>`}).join('');
  $('#sum').innerHTML=`<span><b style="color:var(--bad)">${cnt.now}</b>지금 필요</span><span><b style="color:var(--warn)">${cnt.soon}</b>곧 할 것</span><span><b style="color:var(--warn)">${cnt.unk}</b>기록 없음</span><span><b style="color:var(--ok)">${cnt.ok}</b>여유</span><span class="muted">${PROF.km!=null?'현재 '+fmt(PROF.km)+' km · ':'주행거리 미입력 · '}${sev?'가혹 조건 주기':'일반 조건 주기'}</span>`;
}
$('#svb').addEventListener('change',e=>{const t=e.target.closest('[data-sv]');if(!t)return;const id=t.dataset.sv;const m=SVC.items[id]=SVC.items[id]||{};if(t.dataset.f==='km'){m.km=t.value===''?null:Math.max(0,Math.round(+t.value))}else m.date=t.value||null;saveSoon('svc',()=>SVC);renderPlanner();renderHome()});
$('#svb').addEventListener('click',e=>{const b=e.target.closest('[data-logit]');if(!b)return;resetLogForm();LGI.add(b.dataset.logit);renderLogItems();$('#logband').scrollIntoView({behavior:reduce?'auto':'smooth'})});
function renderCards(){$('#cards').innerHTML=CARDS.map(c=>`<button data-card="${c.id}"><b>${esc(c.n)}</b><small>${JK.DIY[c.diy]} · ${esc(won(c.cost))}</small></button>`).join('');$('#costnote').textContent=JK.COST_NOTE}
function openCard(id){
  const c=CI[id];if(!c)return;
  openModal(`<div class="cdet"><span class="bd">${JK.DIY[c.diy]}</span><h3>${esc(c.n)}</h3>
  <div class="kv"><div><b>대략 비용</b><span class="cost">${esc(won(c.cost))}</span></div><div><b>소요 시간</b>${esc(c.time)}</div><div><b>직접 할 수 있나</b>${JK.DIY[c.diy]}</div></div>
  <h4>왜 필요한가요?</h4><p>${lt(c.why)}</p><h4>미루면</h4><p>${lt(c.risk)}</p>
  ${c.diy?`<h4>직접 한다면</h4><p><b>공구</b> ${esc(c.tools)}</p>`:''}${c.safety?`<p><b>안전</b> ${esc(c.safety)}</p>`:''}
  <h4>정비소에서 이렇게 말하세요</h4><div class="say" id="saytxt">${esc(c.say)}</div><button class="btn sm" id="saycp" style="margin-top:6px">문장 복사</button>
  <h4>견적서에서 확인할 것</h4><ul>${c.est.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <p class="legend">${esc(JK.COST_NOTE)}${id==='dpf'?' DPF는 강제 재생 5~15만 원, 클리닝 30~60만 원, 교체는 150~300만 원 이상까지 단계별로 차이가 큽니다.':''}${id==='egr'?' 청소는 20~40만 원, 교체는 60~120만 원 정도로 차이가 납니다.':''}</p>
  <div class="row" style="margin-top:10px"><button class="btn pri" data-part="${c.part}">3D에서 위치 보기</button>${SV.some(s=>s.card===id)?`<button class="btn" id="cardlog">이 정비 기록하기</button>`:''}</div></div>`);
  $('#saycp').onclick=async()=>{try{await navigator.clipboard.writeText(c.say);toast('복사했습니다.')}catch(e){toast('복사할 수 없는 환경입니다. 문장을 길게 눌러 복사해 주세요.')}};
  const cl=$('#cardlog');if(cl)cl.onclick=()=>{closeModal();go('fix');resetLogForm();SV.filter(s=>s.card===id).forEach(s=>LGI.add(s.id));renderLogItems();setTimeout(()=>$('#logband').scrollIntoView({behavior:reduce?'auto':'smooth'}),100)};
}
/* log */
const LGI=new Set();let editing=null;
function renderLogItems(){$('#lg-items').innerHTML=SV.map(s=>`<button type="button" class="chip" data-i="${s.id}" aria-pressed="${LGI.has(s.id)}">${esc(s.n)}</button>`).join('')+`<button type="button" class="chip" data-i="etc" aria-pressed="${LGI.has('etc')}">기타 수리</button>`}
$('#lg-items').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=b.dataset.i;if(LGI.has(i))LGI.delete(i);else LGI.add(i);b.setAttribute('aria-pressed',LGI.has(i))});
function resetLogForm(){editing=null;LGI.clear();$('#lg-date').value=today();$('#lg-km').value=PROF.km??'';$('#lg-cost').value='';$('#lg-shop').value='';$('#lg-memo').value='';$('#lg-cancel').hidden=true;$('#lg-save').textContent='기록 저장';renderLogItems()}
$('#lg-cancel').onclick=resetLogForm;
$('#logf').addEventListener('submit',e=>{e.preventDefault();
  const date=$('#lg-date').value,km=$('#lg-km').value===''?null:Math.max(0,Math.round(+$('#lg-km').value));
  if(!date){toast('날짜를 입력해 주세요.');return}
  if(!LGI.size&&!$('#lg-memo').value.trim()){toast('한 작업을 고르거나 메모를 적어 주세요.');return}
  const rec={id:editing||newId(),date,km,cost:$('#lg-cost').value===''?null:Math.max(0,Math.round(+$('#lg-cost').value)),shop:$('#lg-shop').value.trim(),items:[...LGI],memo:$('#lg-memo').value.trim(),at:Date.now()};
  const i=LOG.findIndex(l=>l.id===rec.id);if(i>=0)LOG[i]=rec;else LOG.push(rec);
  Store.put('logs',rec);
  if(km!=null&&(PROF.km==null||km>PROF.km)){PROF.km=km;PROF.kmAt=date;Store.setDoc('profile',PROF)}
  toast(editing?'기록을 고쳤습니다.':'정비 기록을 저장했습니다.');resetLogForm();renderLog();renderPlanner();renderHome()});
function renderLog(){
  const l=LOG.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.at-a.at);
  const total=l.reduce((a,x)=>a+(x.cost||0),0);
  $('#logl').innerHTML=l.length?`<p class="muted">기록 ${l.length}건 · 합계 ${fmt(total)}원</p>`+l.map(x=>`<div class="loge"><div class="d">${esc(x.date)}<small>${x.km!=null?fmt(x.km)+' km':''}</small></div><div><b>${esc((x.items||[]).map(i=>i==='etc'?'기타 수리':(SV.find(s=>s.id===i)||{n:i}).n).join(', ')||'메모')}</b>${x.memo?`<br>${esc(x.memo)}`:''}<br><span class="muted">${[x.shop,x.cost!=null?fmt(x.cost)+'원':''].filter(Boolean).map(esc).join(' · ')}</span></div><div class="row"><button class="btn sm" data-ed="${x.id}">수정</button><button class="btn sm" data-del="${x.id}">삭제</button></div></div>`).join(''):'<p class="muted">아직 기록이 없습니다. 최근에 받은 정비부터 적어 보세요.</p>';
  refreshOpenLink();
}
$('#logl').addEventListener('click',e=>{
  const ed=e.target.closest('[data-ed]');if(ed){const x=LOG.find(l=>l.id===ed.dataset.ed);if(!x)return;editing=x.id;LGI.clear();(x.items||[]).forEach(i=>LGI.add(i));$('#lg-date').value=x.date||'';$('#lg-km').value=x.km??'';$('#lg-cost').value=x.cost??'';$('#lg-shop').value=x.shop||'';$('#lg-memo').value=x.memo||'';$('#lg-cancel').hidden=false;$('#lg-save').textContent='수정 저장';renderLogItems();$('#logf').scrollIntoView({behavior:reduce?'auto':'smooth'});return}
  const dl=e.target.closest('[data-del]');if(dl){const b=dl;if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='정말 삭제';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='삭제'}},3000);return}LOG=LOG.filter(l=>l.id!==b.dataset.del);Store.del('logs',b.dataset.del);toast('기록을 삭제했습니다.');renderLog();renderPlanner();renderHome()}
});
onShow.fix=()=>{renderPlanner();renderCards();renderLog();if(!editing&&!$('#lg-date').value)resetLogForm()};

/* ================= 기록 백업 · 옮기기 (claude.ai 판과 GitHub 판은 저장소가 달라서) ================= */
const PAGES_URL='https://tracksketcha.github.io/jeep-wrangler-study/';
const b64e=s=>{let t='';new TextEncoder().encode(s).forEach(c=>t+=String.fromCharCode(c));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const b64d=s=>{const t=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return new TextDecoder().decode(Uint8Array.from(t,c=>c.charCodeAt(0)))};
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const exportData=()=>plain({app:'jk',v:1,at:Date.now(),profile:PROF,svc:SVC,progress:PROG,logs:LOG,checks:CHECKS,consults:CONS});
function importData(d){
  if(!isObj(d)||d.app!=='jk')throw new Error('format');
  const n={logs:0,checks:0,consults:0};
  const merge=(arr,cur,name)=>{if(!Array.isArray(arr))return cur;arr.forEach(x=>{if(!isObj(x)||typeof x.id!=='string')return;const r=plain(x),i=cur.findIndex(c=>c.id===r.id);
    if(i<0){cur.push(r)}else if((r.at||0)>(cur[i].at||0)){cur[i]=r}else return;n[name]++;Store.put(name,r)});return cur};
  LOG=merge(d.logs,LOG,'logs');CHECKS=merge(d.checks,CHECKS,'checks');CONS=merge(d.consults,CONS,'consults');
  if(isObj(d.profile)){const p=d.profile;
    if(typeof p.km==='number'&&(PROF.km==null||p.km>PROF.km)){PROF.km=p.km;PROF.kmAt=p.kmAt||PROF.kmAt}
    if(!PROF.nick&&p.nick)PROF.nick=String(p.nick).slice(0,20);
    if(!PROF.mods&&p.mods)PROF.mods=String(p.mods).slice(0,200);
    if(isObj(p.use))Object.keys(PROF.use).forEach(k=>{if(p.use[k]===true)PROF.use[k]=true});
    Store.setDoc('profile',PROF)}
  if(isObj(d.svc)&&isObj(d.svc.items)){Object.entries(d.svc.items).forEach(([k,v])=>{if(isObj(v)&&!SVC.items[k])SVC.items[k]=plain(v)});Store.setDoc('svc',SVC)}
  if(isObj(d.progress)){['lessons','quiz','review','trail'].forEach(k=>{if(isObj(d.progress[k]))PROG[k]={...d.progress[k],...PROG[k]}});Store.setDoc('progress',PROG)}
  return n;
}
const importMsg=n=>`가져왔습니다: 정비 기록 ${n.logs}건, 점검 ${n.checks}건, 상담 ${n.consults}건`;
/* #jkimport= 링크: 처음 열 때(boot)와, 이미 열린 탭에서 주소만 바뀔 때(hashchange) 모두 처리 */
function tryImport(){
  if(!location.hash.startsWith('#jkimport='))return false;
  let raw=location.hash.slice(10);try{raw=decodeURIComponent(raw)}catch(e){}
  raw=raw.replace(/[^A-Za-z0-9_-]/g,'');/* 복사 중 끼어든 공백 · 줄바꿈 · 보이지 않는 문자 제거 */
  history.replaceState(null,'',location.pathname+location.search+'#fix');
  try{const n=importData(JSON.parse(b64d(raw)));renderLog();renderPlanner();renderHome();
    toast(n.logs+n.checks+n.consults?importMsg(n):'링크의 기록이 이미 모두 들어 있습니다.');setTimeout(()=>{const el=$('#logband');el&&el.scrollIntoView()},300)}
  catch(e){toast('링크에 담긴 기록을 읽지 못했습니다. 링크가 중간에 잘리지 않았는지 확인해 주세요.')}
  return true;
}
addEventListener('hashchange',()=>{if(loaded&&tryImport())route()});
async function copyText(t,okMsg){try{await navigator.clipboard.writeText(t);toast(okMsg)}catch(e){$('#bk-in').value=t;$('#bk-in').select();toast('아래 칸의 글자를 직접 복사해 주세요.')}}
$('#bk-copy').onclick=()=>copyText(JSON.stringify(exportData()),'전체 기록을 복사했습니다. 다른 판의 가져오기 칸에 붙여 넣으세요.');
/* GitHub 판이 아닌 곳(claude.ai 판)에서는 기록을 담은 GitHub 링크 버튼을 보여 준다: 누르면 이 기기의 브라우저에서 바로 열림 */
const onPages=location.hostname==='tracksketcha.github.io';
function refreshOpenLink(){const a=$('#bk-open');if(!a)return;a.hidden=onPages;if(!onPages)a.href=PAGES_URL+'#jkimport='+b64e(JSON.stringify(exportData()))}
$('#bk-link').onclick=()=>copyText(PAGES_URL+'#jkimport='+b64e(JSON.stringify(exportData())),'GitHub 판으로 옮기는 링크를 복사했습니다. 옮길 기기에서 열어 주세요.');
$('#bk-imp').onclick=()=>{let d;try{d=JSON.parse($('#bk-in').value)}catch(e){toast('붙여 넣은 내용을 읽지 못했습니다.');return}
  try{const n=importData(d);$('#bk-in').value='';renderLog();renderPlanner();renderHome();toast(importMsg(n))}catch(e){toast('이 앱의 백업 형식이 아닙니다.')}};

/* ================= PRACTICE ================= */
let QM='b',QS=null,mi=0;
$('#qmode').innerHTML=[['b','초급: 부품과 용어'],['m','중급: 증상 진단'],['r','복습함']].map(([k,v])=>`<button class="chip" data-m="${k}">${v}</button>`).join('');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function bq(key){
  const [,t,id]=key.split(':');
  if(t==='p'){const p=PI[id];const others=shuffle(P.filter(x=>x.id!==id)).slice(0,3);const o=shuffle([p,...others]);return {key,q:'다음 설명에 맞는 부품은?',d:p.e,o:o.map(x=>x.n),a:o.indexOf(p),exp:p.what,part:p.id}}
  const g=GI[id];const others=shuffle(GLOSS.filter(x=>x[0]!==id)).slice(0,3);const o=shuffle([g,...others]);return {key,q:'다음 뜻을 가진 용어는?',d:g[1],o:o.map(x=>x[0]),a:o.indexOf(g),exp:'',part:g[2]};
}
function randBKey(){return Math.random()<0.55?'b:p:'+P[Math.floor(Math.random()*P.length)].id:'b:g:'+GLOSS[Math.floor(Math.random()*GLOSS.length)][0]}
function record(key,ok){const q=PROG.quiz[key]=PROG.quiz[key]||{n:0,ok:0};q.n++;if(ok)q.ok++;
  const r=PROG.review[key];
  if(!ok)PROG.review[key]={due:addDays(today(),1),step:0};
  else if(r){const st=r.step+1;if(st>=3)delete PROG.review[key];else PROG.review[key]={due:addDays(today(),[1,3,7][st]),step:st}}
  saveSoon('progress',()=>PROG)}
function renderQuiz(){
  $$('#qmode .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.m===QM));
  if(QM==='r'){const due=Object.entries(PROG.review).filter(([k,r])=>r.due<=today()).map(([k])=>k);if(!QS||!QS.rev){if(!due.length){$('#qcard').innerHTML=`<p class="q">오늘 복습할 문제가 없습니다.</p><p class="ctx">틀린 문제는 다음 날부터 여기에 나옵니다. 앞으로 대기 중인 문제 ${Object.keys(PROG.review).length}개.</p>`;sideQ();return}QS={rev:true,key:due[0]}}}
  if(QM==='b'&&(!QS||QS.mode!=='b'))QS={mode:'b',...bq(randBKey())};
  if(QM==='m'&&(!QS||QS.mode!=='m'))QS={mode:'m',key:'m:'+mi};
  if(QS.rev&&!QS.q&&!QS.mode){const k=QS.key;QS=k.startsWith('b:')?{rev:true,mode:'b',...bq(k)}:{rev:true,mode:'m',key:k}}
  if(QS.mode==='b'){const s=QS;$('#qcard').innerHTML=`<p class="legend">${s.rev?'복습 · ':''}초급</p><div class="q">${esc(s.q)}</div><p style="font-size:18px">${esc(s.d)}</p><div class="opts">${s.o.map((x,j)=>`<button data-j="${j}" ${s.c!=null?'disabled':''} class="${s.c!=null?(j===s.a?'right':j===s.c?'wrong':''):''}">${esc(x)}</button>`).join('')}</div>${s.c!=null?`<div class="exp"><p>${s.c===s.a?'<b style="color:var(--ok)">맞았습니다.</b>':'<b style="color:var(--bad)">아쉽습니다.</b> 정답은 '+esc(s.o[s.a])+'입니다.'} ${s.exp?lt(s.exp):''}</p>${s.part?`<button class="lnk" data-part="${s.part}">3D에서 보기</button>`:''}</div>`:''}<div class="pn" style="justify-content:flex-end"><button class="btn pri" id="qnext">다음 문제 →</button></div>`}
  else{const i=+QS.key.split(':')[1],d=DX[i],r=QS;
    let h=`<p class="legend">${r.rev?'복습 · ':''}중급 ${i+1} / ${DX.length}</p><div class="q">${esc(d.q)}</div><p class="ctx">${esc(d.c)}</p><h4 style="margin:14px 0 0;font-size:16px">원인은?</h4><div class="opts" data-k="c">${d.o.map((o,j)=>`<button data-j="${j}" ${r.c!=null?'disabled':''} class="${r.c!=null?(j===d.a?'right':j===r.c?'wrong':''):''}">${esc(o)}</button>`).join('')}</div>`;
    if(r.c!=null){h+=`<div class="exp"><p>${r.c===d.a?'<b style="color:var(--ok)">맞았습니다.</b> ':'<b style="color:var(--bad)">아쉽습니다.</b> '}${lt(d.y)}</p><h4 style="font-size:16px">확인 순서</h4><ol>${d.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><h4 style="margin-top:14px;font-size:16px">지금 이 차는?</h4><div class="opts" data-k="a">${ACT.map((o,j)=>`<button data-j="${j}" ${r.a!=null?'disabled':''} class="${r.a!=null?(j===d.act?'right':j===r.a?'wrong':''):''}">${o}</button>`).join('')}</div>${r.a!=null?`<p style="margin-top:10px">${esc(d.ay)}</p><button class="lnk" data-card="${d.card}">정비 카드 보기</button>`:''}</div>`}
    h+=`<div class="pn">${r.rev?'<span></span>':`<button class="btn" id="qprev" ${i===0?'disabled':''}>← 이전</button>`}<button class="btn pri" id="qnext">다음 문제 →</button></div>`;$('#qcard').innerHTML=h;
    const qp=$('#qprev');if(qp)qp.onclick=()=>{mi=Math.max(0,mi-1);QS=null;renderQuiz()}}
  $('#qnext').onclick=()=>{if(QS.mode==='m'&&!QS.rev)mi=(mi+1)%DX.length;QS=null;renderQuiz()};
  sideQ();
}
function sideQ(){
  const st=(p)=>{const e=Object.entries(PROG.quiz).filter(([k])=>k.startsWith(p));const n=e.reduce((a,[,q])=>a+q.n,0),ok=e.reduce((a,[,q])=>a+q.ok,0);return n?Math.round(ok/n*100)+'%':'–'};
  const due=Object.values(PROG.review).filter(r=>r.due<=today()).length,wait=Object.keys(PROG.review).length;
  $('#qscore').textContent=QM==='m'?st('m:'):QM==='b'?st('b:'):due+'';
  $('#qstat').textContent=QM==='r'?`오늘 복습 ${due}문제 · 전체 대기 ${wait}문제`:`정답률 (지금까지) · 복습 대기 ${wait}문제`;
  $('#qside').innerHTML=QM==='m'?`<div class="row" style="flex-wrap:wrap;gap:5px;margin-top:10px">${DX.map((d,j)=>{const q=PROG.quiz['m:'+j];return `<button class="btn sm" data-mj="${j}" style="width:40px;padding:0;${q?`background:var(--${q.ok===q.n?'ok':q.ok?'warn':'bad'});color:#fff;border-color:transparent`:''}${j===mi?';outline:2px solid var(--ink)':''}">${j+1}</button>`}).join('')}</div>`:'';
}
$('#qside').addEventListener('click',e=>{const b=e.target.closest('[data-mj]');if(b){mi=+b.dataset.mj;QS=null;renderQuiz()}});
$('#qmode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){QM=b.dataset.m;QS=null;renderQuiz()}});
$('#qcard').addEventListener('click',e=>{const b=e.target.closest('.opts button');if(!b||b.disabled||!QS)return;const j=+b.dataset.j;
  if(QS.mode==='b'){QS.c=j;record(QS.key,j===QS.a);if(QS.rev){const k=QS.key;QS={...QS,rev:true};QS.done=true}renderQuiz();return}
  const k=b.parentElement.dataset.k,i=+QS.key.split(':')[1],d=DX[i];QS[k]=j;
  if(k==='a')record(QS.key,QS.c===d.a&&QS.a===d.act);
  renderQuiz()});
onShow.practice=renderQuiz;
onShow.tune=()=>{JK.tuneShow&&JK.tuneShow()};
onShow.shops=()=>{JK.shopsShow&&JK.shopsShow()};

/* ================= boot ================= */
async function boot(){
  route();
  renderGloss();renderLessons();showPart(PI.engine.i);setFilt('all');renderDrive();
  await Store.init();storeRes();
  const sy=$('#sync');sy.textContent=Store.mode==='cloud'?'기기 간 동기화됨':'이 브라우저에만 저장';sy.classList.toggle('on',Store.mode==='cloud');
  sy.title=Store.mode==='cloud'?'로그인한 계정에 저장되어 휴대폰과 PC에서 같은 기록이 보입니다. 다른 사람은 볼 수 없습니다.':'서버에 연결되지 않아 이 브라우저에만 저장합니다.';
  try{
    const [pf,sv,pg,lg,ck,cs]=await Promise.all([Store.getDoc('profile'),Store.getDoc('svc'),Store.getDoc('progress'),Store.list('logs'),Store.list('checks'),Store.list('consults')]);
    if(pf)PROF={...PROF,...pf,use:{...PROF.use,...(pf.use||{})}};
    if(sv)SVC={items:{},...sv};
    if(pg)PROG={lessons:{},quiz:{},review:{},trail:{},...pg};
    LOG=lg||[];CHECKS=ck||[];CONS=cs||[];
  }catch(e){toast('저장된 기록을 불러오지 못했습니다. 새로 고침해 보세요.')}
  loaded=true;
  tryImport();
  route();renderLessons();
  if(window.claude&&window.claude.use){window.claude.use('sample').then(async s=>{sample=s;if(s){try{const l=await s.limits();sampleImg=!!(l&&l.images)}catch(e){}}if(location.hash==='#trouble')renderIntake()}).catch(()=>{})}
}
boot();
}
