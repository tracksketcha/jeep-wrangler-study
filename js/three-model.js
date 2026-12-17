/* 3D model of the JK Unlimited Sahara 2.8 CRD (simplified) + view helper */
window.JK = window.JK || {};
JK.hasGL = (()=>{try{if(typeof THREE==='undefined')return false;const c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return false}})();
JK.G = {XF:1.47,XR:-1.47,WR:0.41,TZ:0.78,FY:0.72};
JK.buildModel = function(withBody){
  const {XF,XR,WR,TZ,FY}=JK.G;
  const COL={frame:'#2b2e27',metal:'#8d9088',alu:'#b9bbb2',dark:'#3a3d35',rub:'#1d1d1b',lug:'#2b2b28',rotor:'#a2a19b',tank:'#33362f',exh:'#7d7063',rad:'#5d6157',bat:'#30343a',spr:'#c9a227',shock:'#d8d4c8',diff:'#5a5f54',red:'#a8432a',blk:'#22252a',turbo:'#9c8f7a'};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const root=new THREE.Group(),parts={},pick=[],springs=[];
  const mk=(g,c,o)=>{o=o||{};const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,metalness:o.m??0.35,roughness:o.r??0.6}));m.castShadow=true;m.receiveShadow=true;return m};
  const add=(id,m,par)=>{(par||root).add(m);m.traverse(o=>{if(o.isMesh){o.userData.part=id;(parts[id]=parts[id]||[]).push(o);pick.push(o)}});return m};
  const box=(id,c,s,p,par,o)=>{const m=mk(new THREE.BoxGeometry(s[0],s[1],s[2]),c,o);m.position.set(p[0],p[1],p[2]);return add(id,m,par)};
  const cyl=(id,c,a,b,r,r2,par,o)=>{const d=new THREE.Vector3().subVectors(b,a),len=d.length();const m=mk(new THREE.CylinderGeometry(r2??r,r,len,16),c,o);m.position.copy(a).addScaledVector(d,0.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.userData.len=len;return add(id,m,par)};
  const tube=(id,c,pts,r,par,o)=>add(id,mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),64,r,8,false),c,o),par);
  const helix=(id,ax,x,z,y0,y1)=>{const h=y1-y0,pts=[];for(let i=0;i<=90;i++){const t=i/90,a=t*6.5*Math.PI*2;pts.push(V(x+0.085*Math.cos(a),t*h,z+0.085*Math.sin(a)))}const m=tube(id,COL.spr,pts,0.013,null,{m:.5,r:.4});m.position.y=y0;springs.push({m,ax,z,y0,top:y1});return m};
  /* frame */
  box('frame',COL.frame,[4.45,0.16,0.08],[0.05,FY,0.46]);
  box('frame',COL.frame,[4.45,0.16,0.08],[0.05,FY,-0.46]);
  [2.05,1.0,0.0,-0.95,-2.0].forEach(x=>box('frame',COL.frame,[0.08,0.1,0.92],[x,FY,0]));
  box('frame',COL.dark,[0.18,0.2,1.72],[2.36,0.78,0]);
  box('frame',COL.dark,[0.16,0.18,1.6],[-2.3,0.78,0]);
  /* engine: inline-4 diesel */
  box('engine',COL.alu,[0.62,0.5,0.42],[1.25,1.0,0],null,{m:.6,r:.45});
  box('engine',COL.dark,[0.6,0.08,0.3],[1.25,1.29,-0.02]);
  box('engine',COL.dark,[0.55,0.14,0.36],[1.25,0.71,0]);
  cyl('engine',COL.metal,V(1.56,1.0,0),V(1.62,1.0,0),0.1);
  /* glow plugs */
  [1.04,1.18,1.32,1.46].forEach(x=>cyl('glow','#d9b44a',V(x,1.27,0.15),V(x,1.36,0.17),0.016));
  /* turbo + intercooler */
  const tb=mk(new THREE.TorusGeometry(0.085,0.05,10,20),COL.turbo,{m:.7,r:.35});tb.position.set(1.12,0.96,0.34);add('turbo',tb);
  cyl('turbo',COL.turbo,V(1.12,0.96,0.28),V(1.12,0.96,0.42),0.06);
  box('turbo','#4c5148',[0.04,0.42,0.72],[2.0,0.94,0]);
  tube('turbo',COL.blk,[V(1.18,1.04,0.38),V(1.6,1.1,0.45),V(1.96,1.05,0.3)],0.035);
  tube('turbo',COL.blk,[V(1.96,0.85,-0.3),V(1.7,0.95,-0.32),V(1.45,1.18,-0.25)],0.035);
  /* EGR */
  box('egr','#6f6a5e',[0.12,0.1,0.12],[1.5,1.24,-0.18]);
  tube('egr','#8a7e6d',[V(1.5,1.2,-0.12),V(1.4,1.05,0.15),V(1.2,0.92,0.3)],0.018);
  /* fuel filter */
  cyl('fuelf','#2f5d8a',V(1.68,1.0,0.56),V(1.68,1.18,0.56),0.055);
  /* cooling */
  box('cooling',COL.rad,[0.06,0.56,0.76],[1.93,1.0,0]);
  cyl('cooling',COL.dark,V(1.8,1.0,0),V(1.84,1.0,0),0.24);
  tube('cooling',COL.red,[V(1.9,1.22,0.2),V(1.75,1.25,0.2),V(1.58,1.18,0.12)],0.025);
  tube('cooling',COL.red,[V(1.9,0.78,-0.2),V(1.75,0.8,-0.2),V(1.56,0.86,-0.1)],0.025);
  /* battery + tipm */
  box('battery',COL.bat,[0.28,0.2,0.18],[1.7,1.18,-0.58]);
  box('tipm',COL.blk,[0.24,0.09,0.16],[1.4,1.2,-0.6]);
  /* breather */
  tube('breather','#b8b2a0',[V(XF-0.05,0.58,0.15),V(1.2,0.7,0.3),V(0.95,1.05,0.36),V(0.86,1.36,0.3)],0.012);
  /* trans + tcase */
  cyl('trans',COL.alu,V(0.94,0.92,0),V(0.25,0.8,0),0.2,0.13,null,{m:.6,r:.45});
  box('tcase',COL.alu,[0.3,0.32,0.32],[0.08,0.72,0.06],null,{m:.6,r:.45});
  /* shafts */
  const shaft=(id,a,b,r)=>{const m=cyl(id,COL.metal,a,b,r,null,null,{m:.7,r:.35});const L=m.userData.len;[-1,1].forEach(s=>{const j=mk(new THREE.BoxGeometry(r*3.2,0.07,r*3.2),COL.dark);j.position.y=s*L/2;m.add(j);j.userData.part=id;parts[id].push(j);pick.push(j)});return m};
  const fs=shaft('fshaft',V(0.2,0.62,0.16),V(XF-0.17,WR+0.04,0.16),0.03);
  const rs=shaft('rshaft',V(-0.1,0.66,0.02),V(XR+0.17,WR+0.04,0),0.036);
  /* axles + wheels */
  const wheels={};
  const axle=(X,id,dz,keyL,keyR)=>{
    const g=new THREE.Group();g.position.set(X,WR,0);root.add(g);
    cyl(id,COL.metal,V(0,0,-0.72),V(0,0,0.72),0.048,null,g);
    const d=mk(new THREE.SphereGeometry(0.15,24,16),COL.diff);d.scale.set(1.05,0.95,0.8);d.position.set(X>0?-0.02:0.02,0,dz);add(id,d,g);
    const cv=mk(new THREE.CylinderGeometry(0.12,0.12,0.03,24),COL.dark);cv.rotation.z=Math.PI/2;cv.position.set(X>0?0.12:-0.12,0,dz);add(id,cv,g);
    if(X>0)[-1,1].forEach(s=>box(id,COL.dark,[0.14,0.22,0.1],[0,0,0.66*s],g));
    [[-1,keyL],[1,keyR]].forEach(([s,k])=>{
      const p=new THREE.Group();p.position.set(0,0,TZ*s);g.add(p);
      const w=new THREE.Group();w.rotation.x=Math.PI/2;p.add(w);
      const t=mk(new THREE.CylinderGeometry(0.41,0.41,0.29,32),COL.rub,{m:0,r:.95});add('tire',t,w);
      add('tire',mk(new THREE.CylinderGeometry(0.22,0.22,0.3,24),COL.alu,{m:.7,r:.35}),w);
      for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const l=mk(new THREE.BoxGeometry(0.06,0.3,0.07),COL.lug,{m:0,r:1});l.position.set(Math.cos(a)*0.405,0,Math.sin(a)*0.405);l.rotation.y=-a;add('tire',l,w)}
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const sp=mk(new THREE.BoxGeometry(0.17,0.305,0.05),COL.dark);sp.position.set(Math.cos(a)*0.11,0,Math.sin(a)*0.11);sp.rotation.y=-a;add('tire',sp,w)}
      const ro=mk(new THREE.CylinderGeometry(0.16,0.16,0.03,24),COL.rotor,{m:.8,r:.4});ro.rotation.x=Math.PI/2;ro.position.set(0,0,-0.2*s);add('brake',ro,p);
      box('brake',COL.red,[0.12,0.1,0.07],[-0.1,0.12,-0.2*s],p);
      wheels[k]={p,g:w,tire:t};
    });
    return {g,diff:d};
  };
  const aF=axle(XF,'faxle',0.16,'fl','fr');
  const aR=axle(XR,'raxle',0,'rl','rr');
  [1,-1].forEach(s=>{helix('spring','F',XF-0.04,0.46*s,0.48,FY-0.06);helix('spring','R',XR+0.02,0.47*s,0.48,FY-0.06)});
  [1,-1].forEach(s=>{cyl('spring',COL.shock,V(XF+0.12,0.45,0.56*s),V(XF+0.2,0.95,0.5*s),0.03);cyl('spring',COL.shock,V(XR-0.14,0.45,0.56*s),V(XR-0.22,0.92,0.5*s),0.03)});
  [1,-1].forEach(s=>{
    cyl('arms',COL.dark,V(XF-0.05,0.33,0.44*s),V(XF-0.95,0.62,0.44*s),0.03);
    cyl('arms',COL.dark,V(XF-0.05,0.55,0.36*s),V(XF-0.62,0.7,0.38*s),0.025);
    cyl('arms',COL.dark,V(XR+0.05,0.33,0.48*s),V(XR+1.0,0.62,0.44*s),0.03);
    cyl('arms',COL.dark,V(XR+0.08,0.57,0.26*s),V(XR+0.62,0.72,0.3*s),0.025);
  });
  cyl('trackbar','#c45b2a',V(XF+0.08,0.47,0.62),V(XF+0.1,0.7,-0.44),0.028);
  cyl('trackbar','#c45b2a',V(XR-0.06,0.5,-0.6),V(XR-0.1,0.72,0.44),0.028);
  box('steer',COL.dark,[0.18,0.18,0.14],[2.06,0.76,-0.46]);
  cyl('steer',COL.metal,V(2.0,0.62,-0.5),V(XF+0.2,0.5,0.66),0.022);
  cyl('steer',COL.metal,V(XF+0.24,0.42,-0.7),V(XF+0.24,0.42,0.7),0.022);
  cyl('steer',COL.shock,V(XF+0.18,0.47,-0.42),V(XF+0.18,0.47,0.3),0.03);
  cyl('steer',COL.metal,V(2.0,0.84,-0.46),V(0.55,1.28,-0.4),0.02);
  cyl('steer',COL.dark,V(1.62,1.1,0.3),V(1.68,1.1,0.3),0.07);
  const sw=mk(new THREE.TorusGeometry(0.19,0.022,10,32),COL.dark);sw.position.set(0.42,1.33,-0.4);sw.rotation.y=Math.PI/2;sw.rotation.x=-0.45;add('clock',sw);
  const cs=mk(new THREE.CylinderGeometry(0.07,0.07,0.05,20),'#d1c7a6');cs.position.set(0.47,1.31,-0.4);cs.rotation.z=Math.PI/2+0.45;add('clock',cs);
  tube('sway','#4a4f44',[V(XF+0.02,0.6,-0.52),V(XF+0.3,0.62,-0.48),V(XF+0.34,0.62,0),V(XF+0.3,0.62,0.48),V(XF+0.02,0.6,0.52)],0.022);
  [1,-1].forEach(s=>cyl('sway','#4a4f44',V(XF+0.02,0.6,0.52*s),V(XF+0.02,0.44,0.52*s),0.015));
  box('tank',COL.tank,[0.72,0.28,0.56],[-0.7,0.6,-0.2]);
  box('tank',COL.metal,[0.84,0.03,0.7],[-0.7,0.44,-0.2]);
  box('tank',COL.metal,[0.5,0.03,0.6],[0.1,0.5,0.03]);
  /* exhaust with DPF */
  cyl('exhaust',COL.exh,V(0.62,0.6,0.32),V(0.0,0.6,0.32),0.1,0.1,null,{m:.6,r:.4});
  tube('exhaust',COL.exh,[V(1.12,0.9,0.36),V(0.95,0.68,0.34),V(0.66,0.6,0.32)],0.03);
  tube('exhaust',COL.exh,[V(0.0,0.6,0.32),V(-0.3,0.58,0.32)],0.03);
  cyl('exhaust',COL.exh,V(-0.3,0.58,0.3),V(-0.9,0.58,0.3),0.1);
  tube('exhaust',COL.exh,[V(-0.9,0.58,0.3),V(-1.3,0.62,0.32),V(-1.47,0.78,0.34),V(-1.7,0.66,0.36),V(-2.25,0.62,0.38)],0.026);
  [[0.4,0.3],[0.4,-0.3],[-0.4,0.3],[-0.4,-0.3]].forEach(([x,z])=>{const m=mk(new THREE.CylinderGeometry(0.035,0.035,0.03,16),'#d2b450');m.position.set(x,0.83,z);add('drain',m)});
  /* body */
  const body=new THREE.Group(),bodyM=[],bodyE=[];
  if(withBody){
    const sh=new THREE.Shape();
    sh.moveTo(2.24,0.66);sh.lineTo(2.24,1.36);sh.lineTo(1.0,1.42);sh.lineTo(0.62,1.95);sh.lineTo(-2.05,1.95);sh.lineTo(-2.13,1.88);sh.lineTo(-2.13,0.66);
    sh.lineTo(XR-0.5,0.66);sh.absarc(XR,0.66,0.5,Math.PI,0,true);sh.lineTo(XF-0.5,0.66);sh.absarc(XF,0.66,0.5,Math.PI,0,true);sh.lineTo(2.24,0.66);
    const g=new THREE.ExtrudeGeometry(sh,{depth:1.62,bevelEnabled:false,curveSegments:20});g.translate(0,0,-0.81);
    const shell=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#c9b98c',metalness:.2,roughness:.55,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide}));body.add(shell);bodyM.push(shell);
    const ed=new THREE.LineSegments(new THREE.EdgesGeometry(g,25),new THREE.LineBasicMaterial({color:'#eadfc2',transparent:true,opacity:.55}));body.add(ed);bodyE.push(ed);
    const glass=new THREE.MeshStandardMaterial({color:'#bcd3d6',transparent:true,opacity:.18,depthWrite:false,metalness:.1,roughness:.1});
    const ws=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.62,1.46),glass);ws.position.set(0.81,1.685,0);ws.rotation.z=0.62;body.add(ws);
    [[0.25,0.62],[-0.6,0.8],[-1.55,0.8]].forEach(([x,w])=>[0.815,-0.815].forEach(z=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,0.4,0.01),glass);m.position.set(x,1.64,z);body.add(m)}));
    const fm=new THREE.MeshStandardMaterial({color:'#1f211c',roughness:.8,transparent:true,opacity:.85});
    [XF,XR].forEach(x=>[0.83,-0.83].forEach(z=>{const f=new THREE.Mesh(new THREE.TorusGeometry(0.52,0.05,6,24,Math.PI),fm.clone());f.position.set(x,0.66,z);f.scale.z=2.2;body.add(f);bodyM.push(f)}));
    const sp=new THREE.Mesh(new THREE.CylinderGeometry(0.38,0.38,0.24,28),new THREE.MeshStandardMaterial({color:COL.rub,roughness:.95,transparent:true,opacity:.85}));sp.rotation.z=Math.PI/2;sp.position.set(-2.27,1.28,0);body.add(sp);bodyM.push(sp);
    [0.56,-0.56].forEach(z=>{const h=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.05,20),new THREE.MeshStandardMaterial({color:'#f3ecd4',emissive:'#6b5e3a',transparent:true,opacity:.9}));h.rotation.z=Math.PI/2;h.position.set(2.25,1.2,z);body.add(h);bodyM.push(h)});
    const fl=new THREE.Mesh(new THREE.BoxGeometry(3.3,0.02,1.5),new THREE.MeshStandardMaterial({color:'#c9b98c',transparent:true,opacity:.08,depthWrite:false}));fl.position.set(-0.45,0.82,0);body.add(fl);bodyM.push(fl);
    root.add(body);
  }
  root.updateMatrixWorld(true);
  const anchors={};
  for(const id in parts){const b=new THREE.Box3().setFromObject(parts[id][0]);anchors[id]=b.getCenter(new THREE.Vector3())}
  Object.assign(anchors,{top:V(-0.7,1.98,0),frame:V(-1.9,FY,0.46),tire:V(XF+0.2,WR+0.2,TZ+0.16),brake:V(XF-0.1,WR+0.14,TZ-0.2),turbo:V(1.12,0.96,0.4),exhaust:V(0.31,0.6,0.42),glow:V(1.25,1.36,0.17)});
  const M={root,parts,pick,anchors,wheels,springs,axF:aF.g,axR:aR.g,diffF:aF.diff,diffR:aR.diff,shF:fs,shR:rs,body,bodyM,bodyE};
  M.artic=(thF,thR)=>{M.axF.rotation.x=thF;M.axR.rotation.x=thR;springs.forEach(s=>{const th=s.ax==='F'?thF:thR;const yb=WR+0.07*Math.cos(th)-s.z*Math.sin(th);s.m.position.y=yb;s.m.scale.y=(s.top-yb)/(s.top-s.y0)})};
  M.steer=a=>{wheels.fl.p.rotation.y=a;wheels.fr.p.rotation.y=a};
  M.reset=()=>{M.artic(0,0);M.steer(0);['fl','fr','rl','rr'].forEach(k=>wheels[k].p.position.y=0)};
  return M;
};
JK.isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
JK.makeView = function(el,opt){
  const r=new THREE.WebGLRenderer({antialias:true});
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  el.prepend(r.domElement);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,0.1,100);
  sc.add(new THREE.HemisphereLight(0xfff6e0,0x404830,0.95));
  const sun=new THREE.DirectionalLight(0xffffff,1.15);sun.position.set(4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});sc.add(sun);
  const fill=new THREE.DirectionalLight(0xdde6ff,0.35);fill.position.set(-4,3,-3);sc.add(fill);
  const gm=new THREE.MeshStandardMaterial({color:0x2f3a20,roughness:1});
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(7,48),gm);gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;sc.add(gnd);
  const model=JK.buildModel(opt.body);sc.add(model.root);
  const home={th:opt.th,ph:opt.ph,r:opt.r,tx:0,ty:0.85,tz:0};
  const o={...home};
  let pend=false,anim=null,tw=null;
  const draw=()=>{const a=cam.aspect;const rr=o.r*(a<1?1.35:1);cam.position.set(o.tx+rr*Math.sin(o.ph)*Math.sin(o.th),o.ty+rr*Math.cos(o.ph),o.tz+rr*Math.sin(o.ph)*Math.cos(o.th));cam.lookAt(o.tx,o.ty,o.tz);r.render(sc,cam);opt.after&&opt.after()};
  const loop=ts=>{pend=false;if(tw){const k=Math.min(1,(ts-tw.t0)/tw.ms),e=k<.5?2*k*k:1-((-2*k+2)**2)/2;for(const f in tw.to)o[f]=tw.from[f]+(tw.to[f]-tw.from[f])*e;if(k>=1)tw=null}if(anim)anim(ts);draw();if(tw||anim){pend=true;requestAnimationFrame(loop)}};
  function req(){if(!pend){pend=true;requestAnimationFrame(loop)}}
  const theme=()=>{const d=JK.isDark();sc.background=new THREE.Color(opt.bg[d?1:0]);gm.color.set(opt.gnd[d?1:0]);req()};
  const ro=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();req()});ro.observe(el);
  const pts=new Map();let moved=0,pinch=0;const cv=r.domElement;
  cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
  cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);tw=null;
    if(pts.size===2){const[a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)o.r=Math.min(14,Math.max(2.4,o.r*pinch/d));pinch=d}
    else{o.th-=dx*0.008;if(e.pointerType!=='touch'||opt.free)o.ph=Math.min(2.75,Math.max(0.12,o.ph-dy*0.008))}
    req()});
  cv.addEventListener('pointerup',e=>{if(pts.has(e.pointerId)&&pts.size===1&&moved<6&&opt.pick)opt.pick(e);pts.delete(e.pointerId);if(pts.size<2)pinch=0});
  cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=0});
  cv.addEventListener('wheel',e=>{e.preventDefault();tw=null;o.r=Math.min(14,Math.max(2.4,o.r*(1+Math.sign(e.deltaY)*0.08)));req()},{passive:false});
  const ray=new THREE.Raycaster();
  const hit=e=>{const b=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),cam);const h=ray.intersectObjects(model.pick,false).find(x=>x.object.material.opacity>0.3);return h?h.object.userData.part:null};
  const proj=(v,out)=>{const p=v.clone().project(cam);out.x=(p.x+1)/2*el.clientWidth;out.y=(1-p.y)/2*el.clientHeight;out.vis=p.z<1;return out};
  const dir=new THREE.Vector3();
  const occluded=(v,id)=>{dir.subVectors(v,cam.position);const dist=dir.length();ray.set(cam.position,dir.normalize());ray.far=dist;const h=ray.intersectObjects(model.pick,false).find(x=>x.object.material.opacity>0.3);ray.far=Infinity;return !!(h&&h.object.userData.part!==id&&h.distance<dist-0.06)};
  const tween=(to,ms)=>{tw={from:{...o},to,t0:performance.now(),ms:ms||700};req()};
  const setAnim=f=>{anim=f;req()};
  theme();
  return {r,sc,cam,o,home,model,req,draw,hit,proj,occluded,tween,setAnim,theme,el};
};
