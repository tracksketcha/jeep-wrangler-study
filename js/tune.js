/* Tuning tab: popular JK mods, 3D preview on the simplified model, average prices */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>`${n.toLocaleString('ko-KR')}만 원`;
const rng=r=>`${r[0].toLocaleString('ko-KR')}~${r[1].toLocaleString('ko-KR')}만 원`;
const AP={yes:['구조변경 필요','u2'],chk:['경우에 따라 승인','u1']};
const GR=[['susp','서스펜션'],['tire','타이어 · 휠'],['drive','구동계'],['armor','범퍼 · 보호'],['ext','외관 · 장비'],['light','조명']];
/* avg/range: 만 원, 부품 + 장착 공임 기준 대략치 */
const T=[
 {id:'lift25',g:'susp',x:'lift',name:'2.5인치 리프트',short:'가장 많이 하는 높이',avg:280,r:[150,450],ap:'yes',lift:2.5,cam:[0.15,1.45,7.2],
  what:'스프링 · 쇼크를 바꿔 차체를 약 64mm 올립니다. 대부분의 JK에서 35인치 타이어까지 들어가는 높이라 가장 인기가 많습니다.',
  good:['지상고와 진입각이 늘어 하부가 덜 긁힘','33~35인치 타이어 장착 공간 확보'],
  bad:['무게중심이 올라가 코너에서 더 기울어짐','휠 얼라인먼트 · 캐스터 보정 필요, 트랙바 조정 권장','타이어와 함께 연비가 15~20% 나빠질 수 있음'],
  tip:'스페이서만 넣는 값싼 킷은 승차감이 나빠지기 쉽습니다. 쇼크 포함 킷인지 견적서에서 확인하세요.'},
 {id:'lift4',g:'susp',x:'lift',name:'4인치 리프트',short:'롱암 · 본격 오프로드',avg:750,r:[450,1200],ap:'yes',lift:4,cam:[0.15,1.45,7.4],
  what:'차체를 약 100mm 올립니다. 컨트롤 암을 길게 바꾸는 롱암 구성이 많아 비용 폭이 큽니다.',
  good:['37인치급 타이어까지 여유','바퀴가 위아래로 크게 움직여 험로 접지 유지'],
  bad:['프로펠러 샤프트 각도가 커져 진동 · 조인트 마모','브레이크 라인 · 트랙바 · 스티어링 보강이 함께 필요','고속 안정성 저하, 디젤 CRD는 기어비 변경 거의 필수'],
  tip:'승인 서류에 들어갈 최종 높이를 미리 정해 두고 작업하는 업체를 고르세요.'},
 {id:'t33',g:'tire',x:'tire',name:'33인치 AT 타이어+휠',short:'순정 높이 그대로 가능',avg:340,r:[250,450],ap:'chk',tire:33,cam:[0.55,1.35,5.6],
  what:'순정 32인치(255/70R18)보다 약 1인치 큰 285/70R17 등. 17인치 휠로 바꿔 사이드월을 두껍게 하는 구성이 흔합니다.',
  good:['리프트 없이도 대개 장착','사이드월이 두꺼워 공기압을 낮춰 험로 주행 가능'],
  bad:['속도계가 약 3% 느리게 표시','타이어 무게로 출발 · 제동이 조금 둔해짐'],
  tip:'외경 · 너비가 바뀌어 차 높이나 너비가 달라지면 승인 대상입니다. 예비 타이어도 같은 크기로 맞추세요.'},
 {id:'t35',g:'tire',x:'tire',name:'35인치 MT 타이어+휠',short:'리프트와 짝',avg:520,r:[400,700],ap:'yes',tire:35,cam:[0.55,1.35,5.8],
  what:'35x12.50R17처럼 지름 35인치, 너비 12.5인치의 진흙용 타이어. JK 튜닝의 상징 같은 조합입니다.',
  good:['접지 면적 · 지상고가 크게 늘어 험로 통과력 향상','차축 아래 높이도 함께 올라감'],
  bad:['리프트 · 펜더 교체 없이는 핸들을 끝까지 꺾을 때 닿음','기어비가 그대로면 출발이 무겁고 변속이 잦아짐','도로 소음 · 진동 증가, 타이어 한 짝 30kg 안팎'],
  tip:'2.5인치 이상 리프트, 하이라인 펜더, 4.56 기어비를 함께 계획하면 시행착오가 줄어듭니다.'},
 {id:'regear',g:'drive',name:'액슬 기어비 변경 (4.56)',short:'큰 타이어의 힘 되찾기',avg:350,r:[250,500],ap:'yes',cam:[0.6,2.35,6.8],
  what:'앞뒤 디퍼렌셜의 링 · 피니언 기어를 바꿔 감속비를 키웁니다. 큰 타이어 때문에 줄어든 바퀴 힘을 되돌립니다.',
  good:['출발 · 언덕 · 견인 힘 회복','변속 빈도가 줄어 미션 부담 감소'],
  bad:['작업 난이도가 높아 숙련 업체 필요','속도계 보정(프로그래머) 따로 필요'],
  tip:'배우기 탭의 동력 흐름 실험실에서 타이어 · 기어비를 바꿔 차이를 미리 볼 수 있습니다.'},
 {id:'fbump',g:'armor',name:'철제 앞 범퍼',short:'윈치 마운트 포함',avg:150,r:[80,250],ap:'chk',cam:[1.15,1.3,5.4],
  what:'플라스틱 순정 범퍼를 두꺼운 철판 범퍼로 바꿉니다. 대부분 윈치 자리와 D링 고리가 있습니다.',
  good:['바위 · 둔덕에 부딪혀도 차체 보호','견인 고리 확보'],
  bad:['20~40kg 늘어 앞 서스펜션이 내려앉을 수 있음','에어백 센서 · 안개등 이식 확인 필요'],
  tip:'범퍼 외관 변경 자체는 승인에서 빠지지만, 차 길이가 늘면 승인 대상이 됩니다.'},
 {id:'winch',g:'armor',name:'윈치 (9,500~12,000lb)',short:'혼자서 빠져나오기',avg:160,r:[100,250],ap:'chk',cam:[1.25,1.2,4.8],
  what:'앞 범퍼에 다는 전동 견인 장치. 빠진 차를 나무나 다른 차에 걸어 스스로 끌어냅니다.',
  good:['혼자 다닐 때 가장 확실한 구난 장비'],
  bad:['30~40kg 추가 · 배터리 부담','잘못 쓰면 케이블이 튀어 크게 다칠 수 있음'],
  tip:'차 무게의 1.5배 이상 견인력을 고르고, 합성 로프 · 장갑 · 담요(케이블 댐퍼)를 같이 준비하세요.'},
 {id:'rbump',g:'armor',name:'뒤 범퍼 + 타이어 캐리어',short:'큰 예비 타이어 지지',avg:170,r:[120,260],ap:'chk',cam:[-0.95,1.3,5.6],
  what:'철제 뒤 범퍼에 예비 타이어를 따로 거는 캐리어를 답니다. 35인치 예비 타이어 무게를 테일게이트에서 덜어 줍니다.',
  good:['테일게이트 경첩 처짐 방지','후방 보호 · 견인 고리'],
  bad:['차 길이가 늘어날 수 있음','캐리어를 열고 닫는 동작이 하나 더 생김'],
  tip:'후방 카메라 · 번호판 등 위치가 가려지지 않는지 확인하세요.'},
 {id:'slider',g:'armor',name:'락 슬라이더',short:'문 아래 보호 파이프',avg:90,r:[50,150],ap:'chk',cam:[0.1,1.42,6.2],
  what:'문 아래 프레임에 볼트로 고정하는 철 파이프. 바위를 넘을 때 차체 대신 닿습니다.',
  good:['문턱(락커 패널) 찌그러짐 방지','승하차 발판 겸용 제품 많음'],
  bad:['차체 밑 높이가 약간 줄어듦'],
  tip:'차체가 아니라 프레임에 고정하는 제품이어야 실제로 보호가 됩니다.'},
 {id:'fender',g:'ext',name:'하이라인 펜더',short:'큰 타이어 공간',avg:130,r:[80,220],ap:'chk',cam:[0.6,1.25,5.8],
  what:'순정 플라스틱 펜더를 높게 잘린 철 · 알루미늄 펜더로 바꿉니다. 타이어가 위로 올라갈 공간이 생깁니다.',
  good:['리프트를 덜 하고도 35인치 사용','오프로드에서 펜더 파손 감소'],
  bad:['흙 · 돌이 더 튀어 차체 오염','너비 기준(타이어가 펜더 밖으로 나오지 않게) 확인 필요'],
  tip:'펜더 LED 등이 포함된 제품은 등화장치 기준도 같이 확인하세요.'},
 {id:'snork',g:'ext',name:'스노클',short:'높은 공기 흡입구',avg:80,r:[50,120],ap:'chk',cam:[0.75,1.15,5.4],
  what:'엔진 공기 흡입구를 지붕 높이로 올립니다. 물 건너기 때 물을 빨아들일 위험을 줄이고, 먼지 적은 공기를 마십니다.',
  good:['도하 중 엔진 물 흡입 위험 감소','흙먼지 길에서 에어필터 수명 연장'],
  bad:['펜더에 구멍을 뚫어야 함','도하 한계는 다른 부품(차축 브리더 · 전기 장치)이 정함'],
  tip:'스노클을 달아도 브리더 호스를 높이지 않으면 디퍼렌셜에 물이 들어갑니다.'},
 {id:'rack',g:'ext',name:'루프랙 (플랫 랙)',short:'캠핑 · 짐 싣기',avg:150,r:[80,250],ap:'chk',cam:[0.9,0.72,6.6],
  what:'하드탑 위에 평평한 짐받이를 얹습니다. 루프탑 텐트 · 캠핑 장비 · 보조등 장착대로 씁니다.',
  good:['실내 공간 확보','라이트바 · 안테나 등 장착 자리'],
  bad:['무게중심 상승 · 바람 소리 · 연비 저하','차 높이가 늘면 승인 대상'],
  tip:'달리는 중 지붕 하중(동적 하중) 한계를 확인하고 무거운 짐은 낮게 싣습니다.'},
 {id:'lbar',g:'light',name:'LED 라이트바',short:'지붕 앞 보조등',avg:60,r:[30,120],ap:'yes',cam:[1.0,0.85,6.0],
  what:'지붕 앞쪽이나 범퍼에 다는 막대형 고휘도 보조등. 밤 임도에서 넓게 비춥니다.',
  good:['야간 오프로드 시야 크게 개선'],
  bad:['공도에서 켜면 단속 · 사고 위험(마주 오는 차 눈부심)','등화장치는 승인 대상, 인증 · 커버 필요'],
  tip:'공도 주행 중에는 꺼 두고, 커버를 씌우는 습관을 들이세요.'},
 {id:'lhead',g:'light',name:'LED 헤드램프',short:'순정 할로겐 교체',avg:80,r:[40,130],ap:'chk',cam:[1.4,1.35,5.0],
  what:'할로겐 전조등을 LED 일체형 램프로 바꿉니다. JK 차주가 가장 먼저 바꾸는 부품 중 하나입니다.',
  good:['밤길 밝기 · 색온도 개선, 전력 소모 감소'],
  bad:['인증품이 아니면 검사 불합격 · 승인 대상','빛 퍼짐(컷오프)이 나쁘면 상대 운전자 눈부심'],
  tip:'튜닝 인증 부품 또는 E-mark 등 인증이 있는 제품인지 확인하세요.'}
];
const TI=Object.fromEntries(T.map(t=>[t.id,t]));
JK.TUNE=T;
const KEY='jk-tune-v1';
let sel=new Set();try{(JSON.parse(localStorage.getItem(KEY))||[]).forEach(id=>TI[id]&&sel.add(id))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...sel]))}catch(e){}};
let cur=null,cmp=false,V=null,M=null,inited=false;
const liftIn=s=>{for(const id of s)if(TI[id].lift)return TI[id].lift;return 0};
const tireIn=s=>{for(const id of s)if(TI[id].tire)return TI[id].tire;return 32};
const hMM=s=>Math.round(liftIn(s)*25.4+(tireIn(s)-32)*25.4/2);

/* ---------- 3D ---------- */
const add={};
function prep(){
  M=V.model;const R=M.root,XF=JK.G.XF,XR=JK.G.XR;
  const shell=M.bodyM[0];Object.assign(shell.material,{opacity:1,transparent:false,depthWrite:true,color:new THREE.Color('#b9a979')});shell.material.needsUpdate=true;shell.castShadow=true;
  M.bodyE.forEach(e=>e.material.opacity=0.22);
  M.stockF=M.bodyM.filter(m=>m.geometry.type==='TorusGeometry');
  M.spare=M.bodyM.find(m=>m.geometry.type==='CylinderGeometry'&&m.geometry.parameters.radiusTop>0.3);
  M.heads=M.bodyM.filter(m=>m.geometry.type==='CylinderGeometry'&&m.geometry.parameters.radiusTop<0.1);
  R.children.forEach(c=>c.userData.y0=c.position.y);
  const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,metalness:.45,roughness:.55},o||{}));
  const stl=mat('#23261f'),red=mat('#c4381a'),alu=mat('#a9aba3',{metalness:.7,roughness:.35}),glow=mat('#ffffff',{emissive:'#fff6d8',emissiveIntensity:1.4});
  const B=(g,s,p,m)=>{const x=new THREE.Mesh(new THREE.BoxGeometry(s[0],s[1],s[2]),m);x.position.set(p[0],p[1],p[2]);x.castShadow=true;g.add(x);return x};
  const C=(g,a,b,r,m)=>{const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b),d=Bv.clone().sub(A);const x=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),14),m);x.position.copy(A).addScaledVector(d,.5);x.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());x.castShadow=true;g.add(x);return x};
  const G=id=>{const g=new THREE.Group();g.visible=false;g.userData.y0=0;R.add(g);add[id]=g;return g};
  let g=G('fbump');B(g,[0.24,0.22,1.94],[2.4,0.74,0],stl);B(g,[0.3,0.06,0.5],[2.44,0.62,0],stl);
  C(g,[2.5,0.84,0.38],[2.62,1.18,0.12],0.025,stl);C(g,[2.5,0.84,-0.38],[2.62,1.18,-0.12],0.025,stl);C(g,[2.62,1.18,0.13],[2.62,1.18,-0.13],0.025,stl);
  [0.62,-0.62].forEach(z=>{const d=new THREE.Mesh(new THREE.TorusGeometry(0.05,0.016,8,16),red);d.position.set(2.54,0.8,z);d.rotation.y=Math.PI/2;g.add(d)});
  g=G('winch');C(g,[2.5,0.92,-0.24],[2.5,0.92,0.24],0.075,stl);B(g,[0.14,0.14,0.16],[2.5,0.92,-0.33],stl);B(g,[0.14,0.14,0.12],[2.5,0.92,0.31],red);B(g,[0.05,0.07,0.2],[2.6,0.9,0],alu);
  const hk=new THREE.Mesh(new THREE.TorusGeometry(0.035,0.012,8,14,Math.PI*1.4),red);hk.position.set(2.66,0.86,0);hk.rotation.y=Math.PI/2;g.add(hk);
  g=G('rbump');B(g,[0.22,0.22,1.84],[-2.26,0.74,0],stl);C(g,[-2.33,0.84,0.62],[-2.42,1.5,0.4],0.03,stl);C(g,[-2.42,1.5,0.4],[-2.42,1.5,-0.1],0.03,stl);B(g,[0.06,0.18,0.18],[-2.44,1.28,0],stl);
  [0.68,-0.68].forEach(z=>{const d=new THREE.Mesh(new THREE.TorusGeometry(0.05,0.016,8,16),red);d.position.set(-2.38,0.8,z);d.rotation.y=Math.PI/2;g.add(d)});
  g=G('slider');[1,-1].forEach(s=>{C(g,[0.95,0.6,0.88*s],[-0.95,0.6,0.88*s],0.04,stl);C(g,[0.95,0.6,0.88*s],[1.05,0.6,0.74*s],0.04,stl);C(g,[-0.95,0.6,0.88*s],[-1.05,0.6,0.74*s],0.04,stl);[0.5,0,-0.5].forEach(x=>C(g,[x,0.6,0.88*s],[x,0.66,0.62*s],0.025,stl))});
  g=G('fender');[XF,XR].forEach(x=>[1,-1].forEach(s=>{const f=new THREE.Mesh(new THREE.TorusGeometry(0.6,0.035,6,28,Math.PI),mat('#1f211c',{metalness:.3,roughness:.7}));f.position.set(x,0.7,0.83*s);f.scale.z=2.6;f.castShadow=true;g.add(f);B(g,[0.5,0.03,0.2],[x+(x>0?-0.5:0.5),0.98,0.83*s],stl)}));
  g=G('snork');C(g,[1.62,1.02,0.86],[1.02,1.1,0.86],0.045,stl);C(g,[1.02,1.1,0.86],[0.66,1.92,0.86],0.045,stl);C(g,[0.66,1.92,0.86],[0.66,2.12,0.86],0.045,stl);B(g,[0.18,0.1,0.13],[0.72,2.16,0.86],stl);
  g=G('rack');[0.74,-0.74].forEach(z=>B(g,[2.5,0.04,0.04],[-0.75,2.06,z],stl));[0.48,-1.98].forEach(x=>B(g,[0.04,0.04,1.52],[x,2.06,0],stl));for(let x=0.2;x>-1.9;x-=0.3)B(g,[0.03,0.025,1.48],[x,2.06,0],stl);[[0.45,0.74],[0.45,-0.74],[-1.95,0.74],[-1.95,-0.74],[-0.75,0.74],[-0.75,-0.74]].forEach(([x,z])=>B(g,[0.06,0.1,0.06],[x,2.0,z],stl));
  g=G('lbar');B(g,[0.1,0.1,1.24],[0.62,2.08,0],stl);B(g,[0.012,0.06,1.18],[0.68,2.08,0],glow);[0.66,-0.66].forEach(z=>B(g,[0.06,0.14,0.04],[0.62,2.0,z],stl));
  g=G('lhead');M.heads.forEach(h=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(0.075,0.012,8,24),glow);ring.position.copy(h.position);ring.position.x+=0.03;ring.rotation.y=Math.PI/2;g.add(ring)});
  M.headMat=M.heads.map(h=>h.material);
  M.bodyM.forEach(m=>m.userData.op=m.material.opacity);
  setBody(bmode);
}
let bmode='s';try{bmode=localStorage.getItem('jk-tune-body')||'s'}catch(e){}
function setBody(b){
  bmode=b;try{localStorage.setItem('jk-tune-body',b)}catch(e){}
  $$('#tbody [data-b]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===b));
  if(!M)return;
  M.body.visible=b!=='o';
  const sh=M.bodyM[0],solid=b==='s';
  Object.assign(sh.material,{transparent:!solid,opacity:solid?1:0.12,depthWrite:solid});sh.material.needsUpdate=true;sh.castShadow=solid;
  M.bodyM.slice(1).forEach(m=>{m.material.opacity=solid?m.userData.op:Math.min(m.userData.op,0.35);m.material.transparent=true;m.material.needsUpdate=true});
  M.bodyE.forEach(e=>e.material.opacity=solid?0.22:0.6);
  V.req();
}
function apply(){
  if(!M)return;const s=cmp?new Set():sel;
  const WR=JK.G.WR,tin=tireIn(s),k=tin/32,wf=tin===35?1.25:tin===33?1.08:1,tdy=WR*(k-1),lift=liftIn(s)*0.0254,dy=tdy+lift;
  M.root.children.forEach(c=>{if(c===M.axF||c===M.axR||M.springs.some(x=>x.m===c))return;c.position.y=(c.userData.y0||0)+dy});
  M.axF.position.y=M.axR.position.y=WR+tdy;
  ['fl','fr','rl','rr'].forEach(w=>M.wheels[w].g.scale.set(k,wf,k));
  M.springs.forEach(x=>{x.m.position.y=x.y0+tdy;x.m.scale.y=(x.top-x.y0+lift)/(x.top-x.y0)});
  if(M.spare)M.spare.scale.set(k,wf,k);
  Object.keys(add).forEach(id=>add[id].visible=s.has(id));
  M.stockF.forEach(f=>f.visible=!s.has('fender'));
  M.headMat.forEach(m=>{m.emissive.set(s.has('lhead')?'#ffffff':'#6b5e3a')});
  V.req();
  const h=hMM(s);$('#thgt').innerHTML=cmp?'<b>순정</b> 비교 중':h?`<b>+${h}mm</b> 차체 높이 (순정 대비)`:'<b>순정 높이</b>';
}
const VIEWS={q:[0.85,1.2,7.4],s:[0,1.45,7.6],f:[Math.PI/2,1.4,6.6],r:[-0.85,1.2,7.4],t:[0.6,0.35,8]};
const cam=c=>{if(V)V.tween({th:c[0],ph:c[1],r:c[2]},800)};
function init(){
  inited=true;
  if(JK.hasGL){try{V=JK.makeView($('#tstage'),{body:true,free:true,th:0.85,ph:1.2,r:7.4,bg:['#e8e2d0','#151a10'],gnd:['#cdc3a6','#1d2415']});prep()}catch(e){V=null;M=null}}
  if(!V){$('#tnogl').style.display='grid';$$('#tstage .tools,#tstage .zoom,#tstage .hint').forEach(x=>x.style.display='none')}
  else new MutationObserver(()=>V.theme()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  $$('#tviews [data-v]').forEach(b=>b.onclick=()=>cam(VIEWS[b.dataset.v]));
  $('#tzin').onclick=()=>V&&V.tween({r:Math.max(2.4,V.o.r*0.8)},300);
  $('#tzout').onclick=()=>V&&V.tween({r:Math.min(14,V.o.r*1.25)},300);
  $$('#tbody [data-b]').forEach(b=>b.onclick=()=>setBody(b.dataset.b));
  $('#tcmp').onclick=e=>{cmp=!cmp;e.currentTarget.setAttribute('aria-pressed',cmp);apply()};
  $('#tlist').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;pick(b.dataset.t)});
  $('#tsum').addEventListener('click',e=>{
    if(e.target.closest('#treset')){sel.clear();save();render();return}
    if(e.target.closest('#tcopy')){const txt=summaryText();(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>flash('복사했습니다')).catch(()=>flash('복사가 막혀 있습니다'))}
    const r=e.target.closest('[data-r]');if(r)pick(r.dataset.r,true);
  });
  renderTable();
}
let ft=0;function flash(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(ft);ft=setTimeout(()=>t.classList.remove('on'),2200)}
function pick(id,only){
  const t=TI[id];if(!t)return;
  if(!only){
    if(sel.has(id))sel.delete(id);
    else{if(t.x)T.filter(o=>o.x===t.x).forEach(o=>sel.delete(o.id));sel.add(id)}
    save();
  }
  cur=id;if(cmp){cmp=false;$('#tcmp').setAttribute('aria-pressed','false')}
  render();cam(t.cam);
}
function badge(t){const a=AP[t.ap];return `<span class="bd ${a[1]}">${a[0]}</span>`}
function render(){
  $('#tlist').innerHTML=GR.map(([g,gn])=>{const its=T.filter(t=>t.g===g);if(!its.length)return'';
    const ex=its[0].x;
    return `<div class="tg2"><h4>${gn}${ex?' <small>하나만 선택</small>':''}</h4><div class="topts">${its.map(t=>`<button class="topt${cur===t.id?' cur':''}" data-t="${t.id}" aria-pressed="${sel.has(t.id)}"><span class="tck" aria-hidden="true"></span><span class="tn"><b>${esc(t.name)}</b><small>${esc(t.short)}</small></span><span class="tp">${won(t.avg)}</span></button>`).join('')}</div></div>`}).join('')+detail();
  renderSum();apply();
}
function detail(){
  const t=TI[cur];
  if(!t)return `<div class="tdet"><p class="muted" style="margin:0">항목을 누르면 3D 차에 적용되고, 여기에 설명이 나옵니다. 한 번 더 누르면 빠집니다.</p></div>`;
  return `<div class="tdet" aria-live="polite"><div class="row" style="justify-content:space-between"><h3>${esc(t.name)}</h3>${badge(t)}</div>
  <div class="tprice"><strong>${won(t.avg)}</strong><span>평균 · 범위 ${rng(t.r)} (부품+장착)</span></div>
  <p>${esc(t.what)}</p>
  <div class="tpc"><div><h5>좋아지는 점</h5><ul>${t.good.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h5>감수할 점</h5><ul>${t.bad.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>
  <p class="when">${esc(t.tip)}</p>${t.id==='regear'||t.tire?'<button class="lnk" data-go="learn">동력 흐름 실험실에서 기어비 · 타이어 비교 →</button>':''}</div>`;
}
function warns(){
  const w=[];
  if(sel.has('t35')&&!liftIn(sel))w.push('35인치는 리프트 없이 핸들을 꺾으면 펜더에 닿습니다. 2.5인치 이상 리프트나 하이라인 펜더를 함께 고르세요.');
  if(sel.has('t35')&&!sel.has('regear'))w.push('35인치에 순정 기어비면 2.8 디젤이라도 출발과 언덕이 눈에 띄게 무거워집니다. 4.56 기어비 변경을 권합니다.');
  if(sel.has('lift4')&&!sel.has('regear'))w.push('4인치 리프트는 보통 35~37인치 타이어와 함께 하므로 기어비 변경까지 예산에 넣으세요.');
  if(sel.has('winch')&&!sel.has('fbump'))w.push('순정 범퍼에는 윈치 자리가 없어 윈치 마운트가 있는 범퍼나 마운트 플레이트가 필요합니다.');
  if(sel.has('lbar'))w.push('라이트바는 공도에서 켜지 마세요. 눈부심 사고와 단속 대상입니다.');
  return w;
}
function renderSum(){
  const L=[...sel].map(id=>TI[id]);
  const sum=L.reduce((a,t)=>a+t.avg,0),lo=L.reduce((a,t)=>a+t.r[0],0),hi=L.reduce((a,t)=>a+t.r[1],0);
  const need=L.filter(t=>t.ap==='yes'),may=L.filter(t=>t.ap==='chk'),h=hMM(sel),w=warns();
  $('#tsum').innerHTML=!L.length?`<p style="margin:0">아직 고른 튜닝이 없습니다. 오른쪽 목록에서 골라 보세요. 위 3D 차는 지금 순정 상태입니다.</p>`:
  `<div class="tsg"><div><span class="muted">선택 ${L.length}개 · 평균 합계</span><div class="tbig">${won(sum)}</div><span class="muted">범위 ${rng([lo,hi])}</span></div>
   <div><span class="muted">차체 높이</span><div class="tbig">${h?'+'+h+'mm':'순정'}</div><span class="muted">리프트 ${liftIn(sel)||0}인치 · 타이어 ${tireIn(sel)}인치</span></div></div>
   <ul class="tchips">${L.map(t=>`<li><button class="chip" data-r="${t.id}">${esc(t.name)} · ${won(t.avg)}</button></li>`).join('')}</ul>
   ${need.length?`<p class="tap"><b>구조변경 승인 필요:</b> ${need.map(t=>esc(t.name)).join(', ')}</p>`:''}
   ${may.length?`<p class="tap"><b>차 길이 · 너비 · 높이가 바뀌면 승인:</b> ${may.map(t=>esc(t.name)).join(', ')}</p>`:''}
   ${w.length?`<ul class="msgs">${w.map(x=>`<li class="i">${esc(x)}</li>`).join('')}</ul>`:''}
   <div class="row" style="margin-top:10px"><button class="btn sm" id="tcopy">목록 복사</button><button class="btn sm" id="treset">모두 빼기</button></div>`;
}
function summaryText(){
  const L=[...sel].map(id=>TI[id]);
  return ['랭글러 JK 튜닝 계획',...L.map(t=>`- ${t.name}: 평균 ${won(t.avg)} (${rng(t.r)})${t.ap==='yes'?' · 구조변경':''}`),`평균 합계 ${won(L.reduce((a,t)=>a+t.avg,0))}`,`차체 높이 ${hMM(sel)?'+'+hMM(sel)+'mm':'순정'}`].join('\n');
}
function renderTable(){
  $('#tpb').innerHTML=GR.map(([g,gn])=>T.filter(t=>t.g===g).map(t=>`<tr><td class="n"><b>${esc(t.name)}</b><small>${gn}</small></td><td class="num"><b>${won(t.avg)}</b></td><td class="num">${rng(t.r)}</td><td>${badge(t)}</td><td><button class="lnk" data-tview="${t.id}">3D로 보기</button></td></tr>`).join('')).join('');
  $('#tpb').addEventListener('click',e=>{const b=e.target.closest('[data-tview]');if(!b)return;const id=b.dataset.tview;if(!sel.has(id))pick(id);else pick(id,true);$('#tstage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})});
}
JK.tuneShow=()=>{if(!inited)init();render()};
}
