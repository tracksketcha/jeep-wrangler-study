/* 정비소 찾기: 브이월드 지도 + 정비소 목록 편집기 */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=encodeURIComponent;
const newId=()=>'u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const toast=m=>JK.toast?JK.toast(m):console.log(m);
const KEY=(window.JK_CFG&&window.JK_CFG.vworldKey)||'';
const API='https://api.vworld.kr';
const PAGES='https://tracksketcha.github.io/jeep-wrangler-study/';

const KINDS=[['official','지프 공식 서비스센터','#d9530a'],['jeep','지프 · 수입차 정비','#3a4628'],['tune','튜닝 · 오프로드','#7a4fb0'],['body','휠 · 도장 · 외관','#1f78b4'],['parts','부품 · 용품','#8a6d1e']];
const KN=Object.fromEntries(KINDS.map(k=>[k[0],k]));

/* 초안: 2026-12-17 웹 기사 · 업체 페이지 · 브이월드 장소 검색으로 모음. 좌표는 브이월드 지오코더. 방문 전 전화로 확인 필요. */
const SEED=[
 {id:'s-seongdong',kind:'official',name:'지프 성동 서비스센터 (KCC모빌리티)',addr:'서울특별시 성동구 왕십리로 130',tel:'1588-1543',lat:37.549218,lng:127.044752,note:'2026년 7월 운영 시작. 워크베이 28개, 일반정비 · 사고수리 · 판금도장. 전화는 KCC모빌리티 통합 서비스 번호.',src:'https://www.autoview.co.kr/ko-kr/articles/101183'},
 {id:'s-anyang',kind:'official',name:'지프 안양 서비스센터',addr:'경기도 안양시 동안구 흥안대로427번길 57',tel:'',lat:37.392057,lng:126.971295,note:'2022년 개소 기사 기준. 보증수리부터 판금 · 도장까지.',src:'https://www.gpkorea.com/news/articleView.html?idxno=91070'},
 {id:'s-guri',kind:'official',name:'지프 구리 서비스센터',addr:'경기도 구리시 벌말로 94',tel:'031-523-2796',lat:37.584980,lng:127.147780,note:'개소 기사는 오래된 자료. 전화번호는 2차 출처.',src:'https://motoya.co.kr/news/articleView.html?idxno=38136'},
 {id:'s-cheonan',kind:'official',name:'지프 천안 서비스센터',addr:'충청남도 천안시 서북구 백석3로 13-6',tel:'041-523-2211',lat:36.822116,lng:127.113298,note:'',src:'https://partslink.co.kr/bbs/board.php?bo_table=ascenter&wr_id=257'},
 {id:'s-busan',kind:'official',name:'지프 부산 서비스센터 (연산)',addr:'부산광역시 연제구 과정로 197',tel:'051-704-0065',lat:35.187604,lng:129.105612,note:'2023년 연산동으로 확장 이전. 출처마다 전화번호가 달라 확인 필요.',src:'https://www.cnet.co.kr/view/?no=20230201094915'},
 {id:'s-namcheon',kind:'official',name:'지프 부산 남천 서비스센터',addr:'부산광역시 수영구 광남로 4-2',tel:'1551-2027',lat:35.143431,lng:129.109788,note:'브이월드 장소 데이터에 등록된 곳. 전화번호는 2차 출처.',src:'https://xn--bj1b4tz3lmwqbnfu6g.kr/24/?bmode=view&idx=67193711'},
 {id:'s-daejeon',kind:'official',name:'지프 대전 서비스센터 (비전오토모빌)',addr:'대전광역시 동구 한밭대로 1265',tel:'042-637-8000',lat:36.355441,lng:127.437455,note:'전시장과 함께 개소한 기사 기준. 오래된 자료라 운영 여부 확인 필요.',src:'https://www.autodaily.co.kr/news/articleView.html?idxno=405039'},
 {id:'s-incheon',kind:'official',name:'지프 인천 서비스',addr:'인천광역시 제물포구 신흥동3가 60-15',tel:'',lat:37.437242,lng:126.619466,note:'브이월드 장소 데이터의 위치에서 주소를 거꾸로 찾음. 공식 센터인지 확인 필요.',src:''},
 {id:'s-wranglermotors',kind:'jeep',name:'랭글러모터스',addr:'인천광역시 서구 검단로326번길 35-88',tel:'',lat:37.590652,lng:126.645338,note:'브이월드에 자동차 정비로 등록. 랭글러 전문인지 확인 필요.',src:''},
 {id:'s-oxk',kind:'tune',name:'OXK 튜닝센터',addr:'경기도 화성시 경기동로 470-28',tel:'',lat:37.150659,lng:127.122051,note:'지프 기어비 작업, 대형 타이어, 구조변경.',src:'https://m.cafe.daum.net/ultrawrangler/_rec'},
 {id:'s-garcia',kind:'tune',name:'가르시아 팩토리',addr:'경기도 화성시 반정로 12',tel:'',lat:37.228618,lng:127.025247,note:'랭글러 배기 튜닝, 구조변경 대행. 게시물 본문에는 수원으로 적혀 있어 위치 확인 필요.',src:'https://www.garcia.kr/14/?bmode=view&idx=164263461'},
 {id:'s-azit',kind:'tune',name:'아지트 (AZIT)',addr:'경기도 용인시 기흥구 지삼로 74',tel:'',lat:37.250552,lng:127.129060,note:'오토캠핑 장비 장착 위주. 랭글러 ARB 어닝 장착 사례.',src:'https://m.oh-car.co.kr/goods/goods_view.php?goodsNo=1000581913'},
 {id:'s-autolife',kind:'body',name:'아우토라이프',addr:'서울특별시 광진구 자양로41길 10',tel:'',lat:37.549939,lng:127.089933,note:'랭글러 휠 도색 사례.',src:'https://m.oh-car.co.kr/goods/goods_view.php?goodsNo=1000008862'},
 {id:'s-seodaemun',kind:'parts',name:'서대문지프전문점',addr:'경기도 고양시 덕양구 통일로 95',tel:'',lat:37.646887,lng:126.904575,note:'브이월드에 쇼핑으로 등록. 부품 · 용품점인지, 정비도 하는지 확인 필요.',src:''}
];
const seedCopy=s=>({...s,seed:true,chk:false});

let D=null;            /* {v:1,items:[]} */
let filt='all',q='',sel=null,myPos=null,ED=null,picking=false;
let mode='plain';      /* 'map' | 'plain' */
let L_=null,map=null,layers={},markers={},pickMk=null,inited=false;

/* ---------- 저장 ---------- */
async function load(){
  try{await JK.storeReady}catch(e){}
  let d=null;try{d=JK.Store?await JK.Store.getDoc('shops'):null}catch(e){}
  D=d&&Array.isArray(d.items)?d:{v:1,items:SEED.map(seedCopy)};
  fillDatalist();
}
const save=()=>{fillDatalist();try{JK.Store&&JK.Store.setDoc('shops',D)}catch(e){toast('저장하지 못했습니다.')}};
function fillDatalist(){const dl=$('#shopnames');if(dl&&D)dl.innerHTML=D.items.map(s=>`<option value="${esc(s.name)}">`).join('')}
const ready=load();

/* ---------- 브이월드 (JSONP: 브이월드는 CORS 헤더가 없어 script 태그로 부른다) ---------- */
function jsonp(url){return new Promise((res,rej)=>{
  const cb='vw'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),s=document.createElement('script');
  const done=()=>{clearTimeout(t);delete window[cb];s.remove()};
  const t=setTimeout(()=>{done();rej(new Error('timeout'))},9000);
  window[cb]=d=>{done();res(d)};s.onerror=()=>{done();rej(new Error('load'))};
  s.src=url+'&callback='+cb;document.head.appendChild(s)})}
async function geocode(addr){
  for(const type of ['road','parcel']){
    const d=await jsonp(`${API}/req/address?service=address&request=getcoord&version=2.0&crs=epsg:4326&address=${enc(addr)}&refine=true&simple=false&format=json&type=${type}&key=${KEY}`);
    const r=d&&d.response;if(r&&r.status==='OK')return {lat:+r.result.point.y,lng:+r.result.point.x,text:r.refined&&r.refined.text||addr};
  }
  return null;
}
async function vsearch(query,bbox){
  const d=await jsonp(`${API}/req/search?service=search&request=search&version=2.0&crs=EPSG:4326&size=30&page=1&query=${enc(query)}&type=place&format=json&errorformat=json&key=${KEY}${bbox?'&bbox='+bbox:''}`);
  const r=d&&d.response;if(!r)throw new Error('no');if(r.status==='NOT_FOUND')return [];if(r.status!=='OK')throw new Error(r.error&&r.error.text||r.status);
  return (r.result.items||[]).map(i=>({name:i.title,addr:(i.address&&(i.address.road||i.address.parcel)||'').trim(),cat:i.category||'',lat:+i.point.y,lng:+i.point.x}));
}

/* ---------- 지도 준비: 키가 있고 타일 이미지가 실제로 뜨면 지도, 아니면 위치 그림 ---------- */
const loadCSS=h=>new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href=h;l.onload=l.onerror=r;document.head.appendChild(l)});
const loadJS=h=>new Promise((r,j)=>{const s=document.createElement('script');s.src=h;s.onload=r;s.onerror=j;document.head.appendChild(s)});
const tileOK=()=>new Promise(r=>{if(!KEY)return r(false);const i=new Image();const t=setTimeout(()=>r(false),5000);i.onload=()=>{clearTimeout(t);r(true)};i.onerror=()=>{clearTimeout(t);r(false)};i.src=`${API}/req/wmts/1.0.0/${KEY}/Base/7/49/109.png`});
async function initMap(){
  $('#smsg').textContent='지도를 불러오는 중…';
  let ok=await tileOK();
  if(ok){try{await loadCSS('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css');await loadJS('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js');L_=window.L}catch(e){ok=false}}
  if(!ok||!L_){mode='plain';$('#smap').classList.add('plain');$('#smsg').innerHTML=`${KEY?'이 화면에서는 브이월드 지도를 쓸 수 없어':'이 판에서는 지도를 띄울 수 없어'} 간단한 위치 그림으로 보여 드립니다. <a href="${PAGES}#shops" target="_blank" rel="noopener" style="color:#ffb27a;font-weight:700">진짜 지도로 보기 (GitHub 판)</a>`;$$('.maponly').forEach(e=>e.hidden=true);drawPlain();renderList();return}
  mode='map';$('#smap').classList.remove('plain');$('#smsg').textContent='';$$('.maponly').forEach(e=>e.hidden=false);
  const att='<a href="https://www.vworld.kr" target="_blank" rel="noopener">브이월드</a>';
  layers.base=L_.tileLayer(`${API}/req/wmts/1.0.0/${KEY}/Base/{z}/{y}/{x}.png`,{minZoom:6,maxZoom:19,attribution:att});
  layers.sat=L_.layerGroup([L_.tileLayer(`${API}/req/wmts/1.0.0/${KEY}/Satellite/{z}/{y}/{x}.jpeg`,{minZoom:6,maxZoom:19,attribution:att}),L_.tileLayer(`${API}/req/wmts/1.0.0/${KEY}/Hybrid/{z}/{y}/{x}.png`,{minZoom:6,maxZoom:19})]);
  map=L_.map('smapgl',{zoomControl:true,attributionControl:true,minZoom:6,maxZoom:19,maxBounds:[[32,123],[39.5,132.5]]}).setView([36.4,127.8],7);
  layers.base.addTo(map);
  map.on('click',e=>{if(!picking)return;setPick(e.latlng.lat,e.latlng.lng);picking=false;$('#smapgl').classList.remove('picking');$('#s-pos').textContent=`지도에서 찍은 위치: ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`});
  drawMarkers(true);renderList();
}
function setBase(b){if(!map)return;Object.values(layers).forEach(l=>map.removeLayer(l));layers[b].addTo(map);$$('#sbase [data-b]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===b))}

/* ---------- 목록 ---------- */
const visible=()=>D.items.filter(s=>(filt==='all'||s.kind===filt)&&(!q||(s.name+' '+s.addr+' '+(s.note||'')).toLowerCase().includes(q)));
const hasPos=s=>typeof s.lat==='number'&&typeof s.lng==='number'&&!isNaN(s.lat);
function km(a,b){const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lng-a.lng);const h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
const ord=Object.fromEntries(KINDS.map((k,i)=>[k[0],i]));
function sorted(){const l=visible();if(myPos)return l.sort((a,b)=>(hasPos(a)?km(myPos,a):1e9)-(hasPos(b)?km(myPos,b):1e9));return l.sort((a,b)=>ord[a.kind]-ord[b.kind]||a.name.localeCompare(b.name,'ko'))}
const naver=s=>`https://map.naver.com/p/search/${enc(s.name+' '+s.addr)}`;
const kakao=s=>hasPos(s)?`https://map.kakao.com/link/map/${enc(s.name)},${s.lat},${s.lng}`:`https://map.kakao.com/link/search/${enc(s.addr||s.name)}`;
const kakaoTo=s=>`https://map.kakao.com/link/to/${enc(s.name)},${s.lat},${s.lng}`;
function itemHTML(s){
  const k=KN[s.kind]||KN.jeep,d=myPos&&hasPos(s)?km(myPos,s):null;
  return `<article class="sitem${sel===s.id?' on':''}" data-id="${esc(s.id)}">
  <div class="sh"><span class="sdot" style="background:${k[2]}"></span><h4>${esc(s.name)}</h4>${d!=null?`<span class="sdist">${d<10?d.toFixed(1):Math.round(d)}km</span>`:''}</div>
  <div class="sbd"><span class="bd">${esc(k[1])}</span><span class="bd ${s.chk?'ok':'unk'}">${s.chk?'직접 확인함':'확인 전'}</span>${hasPos(s)?'':'<span class="bd unk">지도 위치 없음</span>'}</div>
  <p class="saddr">${esc(s.addr||'주소 없음')}</p>
  ${s.tel?`<p class="stel">전화 <a href="tel:${esc(s.tel.replace(/[^0-9+]/g,''))}">${esc(s.tel)}</a></p>`:''}
  ${s.note?`<p class="snote">${esc(s.note)}</p>`:''}
  <div class="sact">${mode==='map'&&hasPos(s)?`<button class="btn sm" data-a="fly">지도에서 보기</button>`:''}<a class="btn sm" href="${naver(s)}" target="_blank" rel="noopener">네이버 지도</a><a class="btn sm" href="${kakao(s)}" target="_blank" rel="noopener">카카오맵</a>${hasPos(s)?`<a class="btn sm" href="${kakaoTo(s)}" target="_blank" rel="noopener">길찾기</a>`:''}<button class="btn sm" data-a="edit">편집</button></div>
  ${s.src?`<p class="ssrc">출처 <a href="${esc(s.src)}" target="_blank" rel="noopener">${esc(s.src.replace(/^https?:\/\/(www\.|m\.)?/,'').split('/')[0])}</a></p>`:s.seed?'<p class="ssrc">출처 브이월드 장소 데이터</p>':''}
</article>`}
function renderList(){
  const l=sorted();
  $('#slist').innerHTML=l.length?l.map(itemHTML).join(''):'<p class="muted">조건에 맞는 정비소가 없습니다.</p>';
  const n=D.items.length,c=D.items.filter(s=>s.chk).length;
  $('#scount').textContent=`${l.length}곳 표시 · 전체 ${n}곳 중 ${c}곳 직접 확인함${myPos?' · 가까운 순':''}`;
  const miss=SEED.filter(s=>!D.items.some(x=>x.id===s.id)).length;$('#s-restore').hidden=!miss;$('#s-restore').textContent=`지운 초안 ${miss}곳 다시 넣기`;
}
function renderFilt(){$('#sfilt').innerHTML=[['all','전체','']].concat(KINDS).map(k=>`<button class="chip" data-k="${k[0]}" aria-pressed="${filt===k[0]}">${k[2]?`<span class="sdot" style="background:${k[2]}"></span>`:''}${esc(k[1])}</button>`).join('')}

/* ---------- 지도 표시 ---------- */
function drawMarkers(fit){
  if(mode==='plain'){drawPlain();return}
  Object.values(markers).forEach(m=>map.removeLayer(m));markers={};
  const l=visible().filter(hasPos);
  l.forEach(s=>{const k=KN[s.kind]||KN.jeep;
    const ic=L_.divIcon({className:'',html:`<span class="spin${sel===s.id?' on':''}" style="--c:${k[2]}"></span>`,iconSize:[26,26],iconAnchor:[13,26],popupAnchor:[0,-24]});
    const m=L_.marker([s.lat,s.lng],{icon:ic,title:s.name,keyboard:true}).addTo(map);
    m.bindPopup(`<b>${esc(s.name)}</b><br>${esc(s.addr)}${s.tel?`<br>${esc(s.tel)}`:''}<br><a href="${kakaoTo(s)}" target="_blank" rel="noopener">길찾기</a> · <a href="${naver(s)}" target="_blank" rel="noopener">네이버 지도</a>`);
    m.on('click',()=>{select(s.id,false)});markers[s.id]=m});
  if(myPos)markers._me=L_.circleMarker([myPos.lat,myPos.lng],{radius:8,color:'#fff',weight:3,fillColor:'#1f78b4',fillOpacity:1}).addTo(map).bindPopup('내 위치');
  if(fit&&l.length)map.fitBounds(L_.latLngBounds(l.map(s=>[s.lat,s.lng])),{padding:[30,30],maxZoom:13});
}
function select(id,fly){
  sel=id;renderList();if(mode==='map')drawMarkers(false);else drawPlain();
  const s=D.items.find(x=>x.id===id);if(!s)return;
  if(mode==='map'&&fly&&hasPos(s)){map.flyTo([s.lat,s.lng],15,{duration:.6});setTimeout(()=>markers[id]&&markers[id].openPopup(),650);$('#smap').scrollIntoView({block:'nearest',behavior:'smooth'})}
  if(!fly){const el=$(`.sitem[data-id="${CSS.escape(id)}"]`);el&&el.scrollIntoView({block:'nearest',behavior:'smooth'})}
}
/* 지도를 못 쓸 때: 위경도를 그대로 펼친 간단한 위치 그림 */
const CITIES=[['서울',37.5665,126.978],['인천',37.456,126.705],['수원',37.263,127.028],['대전',36.350,127.385],['대구',35.871,128.601],['광주',35.160,126.853],['부산',35.180,129.076],['강릉',37.752,128.876],['전주',35.824,127.148],['제주',33.500,126.531]];
function drawPlain(){
  const el=$('#smapsvg');if(!el)return;const W=el.clientWidth||600,H=el.clientHeight||420;
  const pts=visible().filter(hasPos);const all=pts.length?pts:[{lat:33.5,lng:126.3},{lat:38.3,lng:129.4}];
  let la0=Math.min(...all.map(p=>p.lat)),la1=Math.max(...all.map(p=>p.lat)),ln0=Math.min(...all.map(p=>p.lng)),ln1=Math.max(...all.map(p=>p.lng));
  const pad=Math.max(.25,(la1-la0)*.15);la0-=pad;la1+=pad;ln0-=pad;ln1+=pad;
  const cx=Math.cos((la0+la1)/2*Math.PI/180),sx=(ln1-ln0)*cx,sy=la1-la0,k=Math.min((W-40)/sx,(H-40)/sy);
  const ox=(W-sx*k)/2,oy=(H-sy*k)/2,P=(la,ln)=>[ox+(ln-ln0)*cx*k,oy+(la1-la)*k];
  const cities=CITIES.filter(c=>c[1]>la0&&c[1]<la1&&c[2]>ln0&&c[2]<ln1).map(c=>{const [x,y]=P(c[1],c[2]);return `<circle cx="${x}" cy="${y}" r="3" class="cty"/><text x="${x+6}" y="${y+4}" class="ctyt">${c[0]}</text>`}).join('');
  const dots=pts.map(s=>{const [x,y]=P(s.lat,s.lng),k2=KN[s.kind]||KN.jeep,on=sel===s.id;return `<g class="pd" data-id="${esc(s.id)}" tabindex="0" role="button" aria-label="${esc(s.name)}"><circle cx="${x}" cy="${y}" r="${on?10:7}" fill="${k2[2]}" stroke="#fff" stroke-width="2"/>${on?`<text x="${x+13}" y="${y+5}" class="pdt">${esc(s.name)}</text>`:''}</g>`}).join('');
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-label="정비소 위치 그림">${cities}${dots}</svg>`;
}

/* ---------- 편집기 ---------- */
function openEdit(id){
  const s=id?D.items.find(x=>x.id===id):null;
  ED={id:s?s.id:null,lat:s&&hasPos(s)?s.lat:null,lng:s&&hasPos(s)?s.lng:null};
  $('#s-name').value=s?s.name:'';$('#s-kind').value=s?s.kind:'jeep';$('#s-addr').value=s?s.addr:'';$('#s-tel').value=s?s.tel||'':'';$('#s-note').value=s?s.note||'':'';$('#s-chk').checked=!!(s&&s.chk);
  $('#s-etitle').textContent=s?'정비소 편집':'정비소 추가';$('#s-del').hidden=!s;$('#s-del').textContent='삭제';$('#s-del').dataset.sure='';
  $('#s-pos').textContent=ED.lat!=null?`지도 위치: ${ED.lat.toFixed(5)}, ${ED.lng.toFixed(5)}`:(mode==='map'?'아직 지도 위치가 없습니다. 주소로 찾거나 지도에서 찍어 주세요.':'지도 위치는 GitHub Pages 판에서 주소로 찾을 수 있습니다.');
  $('#sedit').hidden=false;$('#sedit').scrollIntoView({block:'nearest',behavior:'smooth'});$('#s-name').focus();
  if(mode==='map'&&ED.lat!=null)setPick(ED.lat,ED.lng);
}
function closeEdit(){ED=null;picking=false;$('#sedit').hidden=true;if(pickMk&&map){map.removeLayer(pickMk);pickMk=null}$('#smapgl')&&$('#smapgl').classList.remove('picking')}
function setPick(lat,lng){if(!ED)return;ED.lat=lat;ED.lng=lng;if(mode!=='map')return;if(pickMk)map.removeLayer(pickMk);pickMk=L_.marker([lat,lng],{icon:L_.divIcon({className:'',html:'<span class="spin pick"></span>',iconSize:[26,26],iconAnchor:[13,26]})}).addTo(map);map.setView([lat,lng],Math.max(map.getZoom(),15))}
async function doGeo(){
  const a=$('#s-addr').value.trim();if(!a){toast('주소를 먼저 입력해 주세요.');return}
  if(mode!=='map'){toast('주소로 위치 찾기는 GitHub Pages 판에서 됩니다.');return}
  $('#s-pos').textContent='주소를 찾는 중…';
  try{const r=await geocode(a);if(!r){$('#s-pos').textContent='주소를 찾지 못했습니다. 도로명 주소로 다시 적거나 지도에서 직접 찍어 주세요.';return}
    setPick(r.lat,r.lng);$('#s-pos').textContent=`찾은 위치: ${r.text} (${r.lat.toFixed(5)}, ${r.lng.toFixed(5)})`}
  catch(e){$('#s-pos').textContent='브이월드에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'}
}
function saveEdit(e){
  e.preventDefault();const name=$('#s-name').value.trim();if(!name){toast('이름을 입력해 주세요.');$('#s-name').focus();return}
  const o={name,kind:$('#s-kind').value,addr:$('#s-addr').value.trim(),tel:$('#s-tel').value.trim(),note:$('#s-note').value.trim(),chk:$('#s-chk').checked,lat:ED.lat,lng:ED.lng,at:Date.now()};
  if(ED.id){const s=D.items.find(x=>x.id===ED.id);Object.assign(s,o)}else D.items.push({id:newId(),src:'',...o});
  const id=ED.id;save();closeEdit();renderList();drawMarkers(!id);toast(id?'정비소 정보를 고쳤습니다.':'정비소를 추가했습니다.');
}
function delEdit(){const b=$('#s-del');if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='정말 삭제';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='삭제'}},3000);return}
  D.items=D.items.filter(x=>x.id!==ED.id);if(sel===ED.id)sel=null;save();closeEdit();renderList();drawMarkers(false);toast('정비소를 목록에서 지웠습니다.')}

/* ---------- 브이월드 장소 검색 ---------- */
let found=[];
async function doSearch(e){
  e.preventDefault();const qq=$('#vq').value.trim();if(!qq)return;
  const box=$('#vres');box.innerHTML='<p class="muted">찾는 중…</p>';
  let bbox='';if($('#vin').checked&&map){const b=map.getBounds();bbox=[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()].map(n=>n.toFixed(5)).join(',')}
  try{found=await vsearch(qq,bbox)}catch(err){box.innerHTML='<p class="muted">브이월드 검색에 실패했습니다. 잠시 뒤 다시 시도해 주세요.</p>';return}
  box.innerHTML=found.length?found.map((r,i)=>{const dup=D.items.some(s=>s.name===r.name);return `<div class="vrow"><div><b>${esc(r.name)}</b><small>${esc(r.addr)}${r.cat?' · '+esc(r.cat.split('>').pop().trim()):''}</small></div><div class="row"><button class="btn sm" data-vf="${i}">위치 보기</button><button class="btn sm pri" data-va="${i}" ${dup?'disabled':''}>${dup?'목록에 있음':'목록에 추가'}</button></div></div>`}).join(''):'<p class="muted">검색 결과가 없습니다. "지프", "수입차 정비", "오프로드"처럼 다른 단어로 찾아보세요.</p>';
}

/* ---------- 복사 · 가져오기 (GitHub 판과 아티팩트 판은 저장소가 달라서) ---------- */
async function copyAll(){const t=JSON.stringify(D.items);try{await navigator.clipboard.writeText(t);toast('목록을 복사했습니다. 다른 판의 가져오기 칸에 붙여 넣으세요.')}catch(e){$('#s-io').value=t;$('#s-io').select();toast('아래 칸의 글자를 직접 복사해 주세요.')}}
function importAll(){let a;try{a=JSON.parse($('#s-io').value)}catch(e){toast('붙여 넣은 내용을 읽지 못했습니다.');return}
  if(!Array.isArray(a)||!a.every(x=>x&&typeof x.name==='string')){toast('정비소 목록 형식이 아닙니다.');return}
  let add=0,upd=0;a.forEach(x=>{const o={id:String(x.id||newId()),kind:KN[x.kind]?x.kind:'jeep',name:String(x.name).slice(0,80),addr:String(x.addr||'').slice(0,200),tel:String(x.tel||'').slice(0,40),note:String(x.note||'').slice(0,500),src:/^https?:\/\//.test(x.src||'')?String(x.src):'',chk:!!x.chk,seed:!!x.seed,lat:typeof x.lat==='number'?x.lat:null,lng:typeof x.lng==='number'?x.lng:null,at:+x.at||0};
    const i=D.items.findIndex(s=>s.id===o.id);if(i<0){D.items.push(o);add++}else if((o.at||0)>=(D.items[i].at||0)){D.items[i]=o;upd++}});
  save();renderList();drawMarkers(true);$('#s-io').value='';toast(`가져왔습니다: 새로 ${add}곳, 갱신 ${upd}곳`)}

/* ---------- 이벤트 ---------- */
function init(){
  inited=true;renderFilt();
  $('#s-kind').innerHTML=KINDS.map(k=>`<option value="${k[0]}">${esc(k[1])}</option>`).join('');
  $('#sfilt').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;filt=b.dataset.k;renderFilt();renderList();drawMarkers(true)});
  $('#sq').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();renderList();drawMarkers(false)});
  $('#slist').addEventListener('click',e=>{const it=e.target.closest('.sitem');if(!it)return;const a=e.target.closest('[data-a]');if(a&&a.dataset.a==='edit'){openEdit(it.dataset.id);return}if(a&&a.dataset.a==='fly'){select(it.dataset.id,true);return}});
  $('#smapsvg').addEventListener('click',e=>{const g=e.target.closest('.pd');if(g)select(g.dataset.id,false)});
  $('#smapsvg').addEventListener('keydown',e=>{const g=e.target.closest('.pd');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(g.dataset.id,false)}});
  $('#s-add').onclick=()=>openEdit(null);
  $('#sedit').addEventListener('submit',saveEdit);
  $('#s-cancel').onclick=closeEdit;$('#s-del').onclick=delEdit;$('#s-geo').onclick=doGeo;
  $('#s-pick').onclick=()=>{if(mode!=='map')return;picking=true;$('#smapgl').classList.add('picking');$('#s-pos').textContent='지도에서 정비소 위치를 눌러 주세요.';$('#smap').scrollIntoView({block:'nearest',behavior:'smooth'})};
  $('#s-restore').onclick=()=>{SEED.forEach(s=>{if(!D.items.some(x=>x.id===s.id))D.items.push(seedCopy(s))});save();renderList();drawMarkers(true);toast('초안을 다시 넣었습니다.')};
  $('#sbase').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)setBase(b.dataset.b)});
  $('#s-me').onclick=()=>{if(!navigator.geolocation){toast('이 브라우저는 위치를 알려 주지 않습니다.');return}$('#s-me').disabled=true;
    navigator.geolocation.getCurrentPosition(p=>{$('#s-me').disabled=false;myPos={lat:p.coords.latitude,lng:p.coords.longitude};renderList();drawMarkers(false);map&&map.setView([myPos.lat,myPos.lng],11)},()=>{$('#s-me').disabled=false;toast('위치를 가져오지 못했습니다. 브라우저의 위치 권한을 확인해 주세요.')},{enableHighAccuracy:false,timeout:10000,maximumAge:300000})};
  $('#vform').addEventListener('submit',doSearch);
  $('#vres').addEventListener('click',e=>{const f=e.target.closest('[data-vf]'),a=e.target.closest('[data-va]');
    if(f){const r=found[+f.dataset.vf];map.flyTo([r.lat,r.lng],16,{duration:.6});L_.popup().setLatLng([r.lat,r.lng]).setContent(`<b>${esc(r.name)}</b><br>${esc(r.addr)}`).openOn(map);$('#smap').scrollIntoView({block:'nearest',behavior:'smooth'})}
    if(a){const r=found[+a.dataset.va];const o={id:newId(),kind:'jeep',name:r.name,addr:r.addr,tel:'',note:r.cat?`브이월드 분류: ${r.cat}`:'',src:'',chk:false,lat:r.lat,lng:r.lng,at:Date.now()};D.items.push(o);save();renderList();drawMarkers(false);a.disabled=true;a.textContent='목록에 있음';toast('목록에 추가했습니다. 분류와 전화번호는 편집에서 고쳐 주세요.')}});
  $('#s-copy').onclick=copyAll;$('#s-imp').onclick=importAll;
  new ResizeObserver(()=>{if(mode==='plain')drawPlain();else map&&map.invalidateSize()}).observe($('#smap'));
  initMap();
}
JK.shopsShow=async()=>{await ready;if(!inited)init();renderList();if(mode==='map'){setTimeout(()=>map&&map.invalidateSize(),50);drawMarkers(false)}else drawPlain()};
/* app.js의 첫 라우팅이 이 파일보다 먼저 끝나므로, #shops로 열렸으면 직접 띄운다 */
if(location.hash==='#shops')JK.shopsShow();
}
