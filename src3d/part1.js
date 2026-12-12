/* ---------- 3D world ---------- */
const view=$('#view'),canvas=$('#cv');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new THREE.Scene();scene.background=new THREE.Color('#0b0d1a');scene.fog=new THREE.Fog('#0b0d1a',16,34);
{const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55}
const camera=new THREE.PerspectiveCamera(34,1,.1,120);
scene.add(new THREE.HemisphereLight('#c9d4ff','#2a1e14',.7));
const keyL=new THREE.DirectionalLight('#fff0d8',2.3);keyL.position.set(-4.5,11,6);keyL.castShadow=true;keyL.shadow.mapSize.set(2048,2048);
Object.assign(keyL.shadow.camera,{left:-6.5,right:6.5,top:6.5,bottom:-6.5,near:1,far:32});keyL.shadow.bias=-.0004;keyL.shadow.normalBias=.025;scene.add(keyL);
const rimL=new THREE.DirectionalLight('#8fb0ff',.9);rimL.position.set(5,6,-8);scene.add(rimL);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function radTex(stops){return canvasTex(128,128,g=>{const gr=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(([o,c])=>gr.addColorStop(o,c));g.fillStyle=gr;g.fillRect(0,0,128,128)})}
const GLOW=radTex([[0,'rgba(255,255,255,1)'],[.22,'rgba(255,255,255,.65)'],[.5,'rgba(255,255,255,.18)'],[1,'rgba(255,255,255,0)']]);
const SMOKE=canvasTex(128,128,g=>{for(let i=0;i<14;i++){const x=34+Math.random()*60,y=34+Math.random()*60,r=18+Math.random()*26,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}});
/* board: polished marble squares in a carved frame */
/* board: polished ivory and slate-blue marble with bevelled grout; colour, roughness and bump are drawn together so veins line up */
function boardTex(){const N=1024,q=N/8,C=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=c.height=N;return c}),[g,r,b]=C.map(c=>c.getContext('2d')),X=[g,r,b];
 for(let R=0;R<8;R++)for(let F=0;F<8;F++){const d=(R+F)%2,x0=F*q,y0=R*q;
  g.fillStyle=d?'#2b3552':'#efe7d2';g.fillRect(x0,y0,q,q);r.fillStyle='#3a3a3a';r.fillRect(x0,y0,q,q);b.fillStyle='#c0c0c0';b.fillRect(x0,y0,q,q);
  X.forEach(x=>{x.save();x.beginPath();x.rect(x0,y0,q,q);x.clip()});
  for(let i=0;i<5;i++){const cx=x0+Math.random()*q,cy=y0+Math.random()*q,rr=q*(.3+Math.random()*.4),gr=g.createRadialGradient(cx,cy,0,cx,cy,rr);gr.addColorStop(0,d?'rgba(95,115,170,.2)':'rgba(200,184,150,.24)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x0,y0,q,q)}
  for(let i=0;i<7;i++){const P=[];let x=x0+Math.random()*q,y=y0-6;P.push([x,y]);for(let k=0;k<7;k++){x+=(Math.random()-.5)*q*.5;y+=q/6;P.push([x,y])}
   const w=.5+Math.random()*(i<2?3:1.4),a=.14+Math.random()*.24,path=c=>{c.beginPath();c.moveTo(...P[0]);for(const p of P.slice(1))c.lineTo(...p);c.stroke()};
   g.strokeStyle=d?(i<2?`rgba(214,190,120,${a*.8})`:`rgba(150,170,215,${a*.55})`):`rgba(105,92,74,${a})`;g.lineWidth=w;path(g);r.strokeStyle='rgba(130,130,130,.7)';r.lineWidth=w+1;path(r);b.strokeStyle='rgba(150,150,150,.6)';b.lineWidth=w;path(b)}
  const gr=g.createLinearGradient(x0,y0,x0+q,y0+q);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.14)');g.fillStyle=gr;g.fillRect(x0,y0,q,q);
  const e=6;g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x0,y0,q,e);g.fillRect(x0,y0,e,q);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x0,y0+q-e,q,e);g.fillRect(x0+q-e,y0,e,q);
  for(let i=0;i<e;i++){b.strokeStyle=`rgb(${100+i*15},${100+i*15},${100+i*15})`;b.lineWidth=1;b.strokeRect(x0+i+.5,y0+i+.5,q-2*i-1,q-2*i-1)}
  X.forEach(x=>x.restore())}
 const grid=(c,st,w)=>{c.strokeStyle=st;c.lineWidth=w;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*q,0);c.lineTo(i*q,N);c.stroke();c.beginPath();c.moveTo(0,i*q);c.lineTo(N,i*q);c.stroke()}};
 grid(g,'rgba(18,14,10,.9)',4);grid(g,'rgba(214,170,80,.45)',1.2);grid(r,'#e0e0e0',5);grid(b,'#1e1e1e',5);
 return C.map((c,i)=>{const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=i?THREE.NoColorSpace:THREE.SRGBColorSpace;return t})}
const [BOARDTEX,BOARDROUGH,BOARDBUMP]=boardTex();
/* carved walnut for the frame: grain plus a row of carved lozenges, with a matching bump map */
function woodTex(rot){return [0,1].map(i=>{const t=canvasTex(512,64,(g,w,h)=>{g.fillStyle=i?'#808080':'#46301f';g.fillRect(0,0,w,h);
  for(let k=0;k<40;k++){g.strokeStyle=i?`rgba(60,60,60,${.2+Math.random()*.3})`:`rgba(${20+Math.random()*30},${12+Math.random()*16},6,${.25+Math.random()*.35})`;g.lineWidth=.6+Math.random()*1.6;g.beginPath();let y=Math.random()*h;g.moveTo(0,y);for(let x=0;x<=w;x+=32){y+=(Math.random()-.5)*3;g.lineTo(x,y)}g.stroke()}
  for(let x=32;x<w;x+=64){g.beginPath();g.moveTo(x,10);g.lineTo(x+22,32);g.lineTo(x,54);g.lineTo(x-22,32);g.closePath();g.lineWidth=4;g.strokeStyle=i?'#202020':'rgba(20,12,6,.75)';g.stroke();g.lineWidth=1.6;g.strokeStyle=i?'#f0f0f0':'rgba(232,184,74,.55)';g.beginPath();g.arc(x,32,5,0,7);g.stroke()}
  for(const y of[4,h-4]){g.strokeStyle=i?'#303030':'rgba(10,6,2,.7)';g.lineWidth=3;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
 if(i)t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,1);if(rot){t.center.set(.5,.5);t.rotation=Math.PI/2}return t})}
{const top=new THREE.Mesh(new THREE.PlaneGeometry(8,8).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:BOARDTEX,roughnessMap:BOARDROUGH,bumpMap:BOARDBUMP,bumpScale:2,roughness:1,metalness:.05}));top.receiveShadow=true;scene.add(top);
 const wood=rot=>{const[m,b]=woodTex(rot);return new THREE.MeshStandardMaterial({map:m,bumpMap:b,bumpScale:3,roughness:.5,metalness:.08})},fmH=wood(0),fmV=wood(1),gm=new THREE.MeshStandardMaterial({color:'#e2b84a',roughness:.22,metalness:1}),dk=new THREE.MeshStandardMaterial({color:'#2a1c12',roughness:.6,metalness:.05});
 for(const [x,z,w,d] of [[0,-4.3,9.2,.6],[0,4.3,9.2,.6],[-4.3,0,.6,8],[4.3,0,.6,8]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.3,d),w>d?fmH:fmV);b.position.set(x,-.1,z);b.receiveShadow=b.castShadow=true;scene.add(b)}
 for(const [x,z,w,d] of [[0,-4.75,10.1,.36],[0,4.75,10.1,.36],[-4.75,0,.36,9.4],[4.75,0,.36,9.4]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.2,d),dk);b.position.set(x,-.26,z);b.receiveShadow=b.castShadow=true;scene.add(b)}
 for(const [x,z,w,d,y] of [[0,-4.04,8.1,.06,.03],[0,4.04,8.1,.06,.03],[-4.04,0,.06,8.1,.03],[4.04,0,.06,8.1,.03],[0,-4.59,9.2,.04,.06],[0,4.59,9.2,.04,.06],[-4.59,0,.04,9.2,.06],[4.59,0,.04,9.2,.06],[0,-4.92,10.1,.04,-.155],[0,4.92,10.1,.04,-.155],[-4.92,0,.04,9.9,-.155],[4.92,0,.04,9.9,-.155]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.05,d),gm);b.position.set(x,y,z);scene.add(b)}
 const lab=canvasTex(1024,64,(g,w,h)=>{g.fillStyle='#e6c25a';g.font='bold 40px Cinzel, serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<8;i++)g.fillText('abcdefgh'[i],(i+.5)*w/8,h/2)});
 const lp=new THREE.Mesh(new THREE.PlaneGeometry(8,.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:lab,transparent:true,depthWrite:false}));lp.position.set(0,.055,4.3);scene.add(lp);
 const sl=new THREE.Mesh(new THREE.BoxGeometry(10,.5,10),new THREE.MeshStandardMaterial({color:'#1f1a2a',roughness:.8}));sl.position.y=-.5;sl.receiveShadow=true;scene.add(sl);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(40,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#141120',roughness:.95}));fl.position.y=-.75;fl.receiveShadow=true;scene.add(fl)}
/* braziers on the four corners: stone pedestal, bronze bowl, layered flames */
const FIRES=[];
for(const [x,z] of [[-4.9,-4.9],[4.9,-4.9],[-4.9,4.9],[4.9,4.9]]){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const st=new THREE.MeshStandardMaterial({color:'#bfb193',roughness:.75}),gd=new THREE.MeshStandardMaterial({color:'#b8863a',roughness:.28,metalness:1}),add=(geo,m,y)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;o.castShadow=o.receiveShadow=true;g.add(o);return o};
 add(new THREE.BoxGeometry(.52,.1,.52),st,-.1);add(new THREE.CylinderGeometry(.14,.17,.34,12),st,.12);add(new THREE.BoxGeometry(.4,.06,.4),st,.32);
 add(new THREE.CylinderGeometry(.32,.15,.18,20),gd,.44);add(new THREE.TorusGeometry(.31,.022,8,28).rotateX(Math.PI/2),gd,.53);add(new THREE.CylinderGeometry(.27,.27,.02,20),new THREE.MeshStandardMaterial({color:'#2a1408',emissive:'#ff5a1a',emissiveIntensity:1.2,roughness:1}),.52);
 const fl=(c,y,sx,sy)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.position.y=y;s.scale.set(sx,sy,1);g.add(s);return s};
 const fs=fl('#ff8a2a',.74,.75,1),fc=fl('#fff0b0',.64,.34,.44),tg=[fl('#ff5a1a',.8,.3,.6),fl('#ffb04a',.82,.26,.55)];
 const pl=new THREE.PointLight('#ff9a4a',6,8,1.6);pl.position.y=.95;g.add(pl);FIRES.push({fs,fc,tg,pl,ph:Math.random()*9})}
const EMBERS=[];
/* ---------- geometry + material helpers ---------- */
const GC={};const G=(k,f)=>GC[k]||(GC[k]=f());
const sph=(r,a=16,b=12)=>G(`s${r}_${a}`,()=>new THREE.SphereGeometry(r,a,b));
const cap=(r,l)=>G(`c${r}_${l}`,()=>new THREE.CapsuleGeometry(r,l,4,10));
const cyl=(a,b,h,n=16)=>G(`y${a}_${b}_${h}_${n}`,()=>new THREE.CylinderGeometry(a,b,h,n));
const cone=(r,h,n=16)=>G(`k${r}_${h}_${n}`,()=>new THREE.ConeGeometry(r,h,n));
const box=(w,h,d)=>G(`b${w}_${h}_${d}`,()=>new THREE.BoxGeometry(w,h,d));
const tor=(R,r,arc=Math.PI*2,n=24)=>G(`t${R}_${r}_${arc}_${n}`,()=>new THREE.TorusGeometry(R,r,8,n,arc));
const MC={},KIND={cloth:[.85,0],metal:[.24,.95],gold:[.2,1],skin:[.5,0],stone:[.62,0],wood:[.7,0],shiny:[.3,.12],hair:[.7,0]};
const TEXF={};
function mat(c,k='cloth'){const key=c+k;if(MC[key])return MC[key];const [r,m]=KIND[k];
 if(c.startsWith('tex:'))return MC[key]=new THREE.MeshStandardMaterial({map:TEXF[c.slice(4)](),roughness:r,metalness:m});
 return MC[key]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m})}
const glowMat=c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.3,roughness:.3});
function M(geo,mt,x=0,y=0,z=0,par){const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.castShadow=true;if(par)par.add(o);return o}
function Gp(par,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);if(par)par.add(g);return g}
const NEMES=canvasTex(64,64,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#e2b84a':'#1f4ea0';g.fillRect(0,i*8,64,8)}});
const nemesMat=new THREE.MeshStandardMaterial({map:NEMES,roughness:.5,metalness:.2});
const onceTex=f=>{let t;return()=>t||(t=f())};
TEXF.tartan=onceTex(()=>{const t=canvasTex(64,64,g=>{g.fillStyle='#1f5a36';g.fillRect(0,0,64,64);g.fillStyle='rgba(20,40,90,.75)';for(const p of[0,32]){g.fillRect(p,0,14,64);g.fillRect(0,p,64,14)}g.fillStyle='rgba(200,40,40,.85)';for(const p of[20,52]){g.fillRect(p,0,3,64);g.fillRect(0,p,64,3)}g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<64;i+=4)g.fillRect(i,0,1,64)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t});
TEXF.jaguar=onceTex(()=>{const t=canvasTex(128,128,g=>{g.fillStyle='#e0a43a';g.fillRect(0,0,128,128);for(let i=0;i<34;i++){const x=Math.random()*128,y=Math.random()*128,r=4+Math.random()*5;g.strokeStyle='#2a1a10';g.lineWidth=2.4;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.fillStyle='#b8742a';g.beginPath();g.arc(x,y,r*.5,0,7);g.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});
/* ---------- humanoid rig: legs, torso, head, two arms with hands ---------- */
function human(par,A,o={}){const R={rest:{}},body=Gp(par),skin=mat(A.skin,'skin'),cl=mat(o.cloth||A.cloth),arm=o.armor?mat(A.metal,'metal'):null;R.body=body;
 if(o.seated){for(const s of[1,-1]){const th=M(cap(.04,.1),mat(o.legs||A.cloth),s*.085,.27,.06,body);th.rotation.set(1.25,0,s*.25);const sh=M(cap(.035,.1),o.greaves?mat(A.metal,'metal'):skin,s*.11,.17,.13,body);sh.rotation.x=.15}
  M(cyl(.095,.12,.1),mat(o.kilt||A.cloth),0,.29,0,body)}
 else{for(const s of[1,-1]){const hip=Gp(body,s*.055,.3,0);M(cap(.04,.1),o.legs?mat(o.legs):skin,0,-.075,0,hip);const kn=Gp(hip,0,-.15,0);
   M(cap(.036,.09),o.greaves?mat(A.metal,'metal'):(o.legs?mat(o.legs):skin),0,-.06,0,kn);M(box(.07,.045,.12),mat(o.boot||'#4a3220','wood'),0,-.125,.025,kn);
   R[s>0?'hipL':'hipR']=hip;R[s>0?'knL':'knR']=kn}
  if(!o.robe)M(cyl(.095,.13,.14),mat(o.kilt||A.cloth),0,.275,0,body);
  /* robed warriors wear a knee-length robe over their legs, so they walk like everyone else */
  else{const sk=Gp(body,0,.34,0);R.skirt=sk;const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(new THREE.Vector2(.092+t*t*.06+t*.02,-t*.2))}
   M(G('robe2',()=>new THREE.LatheGeometry(pts.reverse(),22)),mat(o.robeC||A.cloth),0,0,0,sk);M(tor(.172,.01,Math.PI*2,24),mat(o.hem||A.trim,'gold'),0,-.196,0,sk).rotation.x=Math.PI/2}}
 const to=Gp(body,0,.33,0);R.torso=to;
 const ch=M(cyl(.1,.085,.2),o.bare?skin:(arm||cl),0,.1,0,to);ch.scale.z=.8;
 if(o.bands)for(let i=0;i<3;i++){const b=M(tor(.094,.008,Math.PI*2,20),mat(A.metal,'metal'),0,.05+i*.05,0,to);b.rotation.x=Math.PI/2;b.scale.y=.8}
 if(o.sash){const s=M(box(.05,.24,.2),mat(o.sash),0,.1,0,to);s.rotation.z=.6;s.scale.z=.8}
 if(o.collar){const c=M(cyl(.112,.1,.035),mat(o.collar,'gold'),0,.185,0,to);c.scale.z=.85}
 M(cyl(.093,.093,.03),mat(o.belt||'#5a3a1e','wood'),0,.005,0,to).scale.z=.82;
 M(cyl(.03,.036,.05),skin,0,.215,0,to);
 const hd=Gp(to,0,.245,0);R.head=hd;M(sph(.074),skin,0,.075,0,hd).scale.set(1,1.08,1);
 for(const s of[1,-1])M(sph(.011,8,6),mat('#1a1410','shiny'),s*.027,.085,.066,hd);
 M(sph(.014,8,6),skin,0,.07,.075,hd);
 if(!o.bald){const hm=new THREE.Mesh(G('hair',()=>new THREE.SphereGeometry(.079,16,10,0,Math.PI*2,0,Math.PI*.42)),mat(o.hairC||A.hair,'hair'));hm.position.set(0,.078,-.006);hm.castShadow=true;hd.add(hm)}
 if(o.longHair)M(box(.13,.2,.05),mat(o.hairC||A.hair,'hair'),0,-.01,-.06,hd);
 if(o.beard){const b=M(cone(.056,.13,12),mat(o.beard,'hair'),0,.012,.045,hd);b.rotation.x=Math.PI+.25}
 for(const s of[1,-1]){const sh=Gp(to,s*.125,.185,0);sh.rotation.z=s*.1;M(cap(.033,.08),o.bareArms?skin:cl,0,-.06,0,sh);
  if(o.pauldron)M(sph(.046,12,8),mat(A.metal,'metal'),0,0,0,sh).scale.set(1,.7,1);
  const el=Gp(sh,0,-.12,0);M(cap(.029,.07),skin,0,-.05,0,el);const hn=Gp(el,0,-.11,0);M(sph(.033,10,8),skin,0,0,0,hn);
  R[s>0?'shL':'shR']=sh;R.rest[s>0?'zL':'zR']=s*.1;R[s>0?'elL':'elR']=el;R[s>0?'hnL':'hnR']=hn}
 if(o.cape){const cp=Gp(to,0,.2,-.078);R.cape=cp;const L=o.capeLen||(o.robe?.42:.36);/* four pleats angled in a zigzag read as cloth folds */for(let i=0;i<4;i++){const pl=M(box(.064,L*(1-Math.abs(i-1.5)*.04),.012),mat(o.cape),-.087+i*.058,-L/2,(i%2)*.008,cp);pl.rotation.y=(i%2?-.3:.3)};M(box(.25,.025,.03),mat(A.trim,'gold'),0,0,.01,cp)}
 return R}
/* held props: the hand's +y points back up the arm, so props are tilted to stand upright or point forward */
function hold(R,side,prop,style){const h=R['hn'+side],el='el'+side;h.add(prop);
 if(style=='spear'){R.rest[el]=-.9;prop.rotation.x=.9}
 else if(style=='blade'){R.rest[el]=-1;prop.rotation.x=1.45}
 else if(style=='staff'){R.rest[el]=-.75;prop.rotation.x=.75}
 else if(style=='bow'){R.rest[el]=-1.1;prop.rotation.set(1.1,Math.PI/2,0)}
 R['prop'+side]=prop;R[el].rotation.x=R.rest[el];return prop}
function shield(R,sh){R.torso.add(sh);sh.position.set(.15,.08,.15);sh.rotation.y=.35;R.rest.elL=-1.25;R.elL.rotation.x=-1.25;R.shield=sh;return sh}
function spear(A,len=.85){const g=Gp();M(cyl(.011,.011,len,8),mat('#6b4a2a','wood'),0,len*.2,0,g);M(cone(.026,.1,8),mat(A.metal,'metal'),0,len*.7+.05,0,g);return g}
function sword(A,l=.3){const g=Gp();M(box(.03,l,.009),mat('#dfe4ea','metal'),0,.045+l/2,0,g);M(box(.11,.02,.03),mat(A.trim,'gold'),0,.04,0,g);M(cyl(.012,.012,.07,8),mat('#4a2e18','wood'),0,0,0,g);M(sph(.018,8,6),mat(A.trim,'gold'),0,-.045,0,g);return g}
function axe(A){const g=Gp();M(cyl(.012,.013,.5,8),mat('#6b4a2a','wood'),0,.15,0,g);M(box(.12,.1,.014),mat(A.metal,'metal'),.05,.37,0,g);M(box(.03,.13,.016),mat(A.metal,'metal'),.11,.37,0,g);return g}
function hammer(A){const g=Gp();M(cyl(.014,.014,.42,8),mat('#5a3a22','wood'),0,.12,0,g);M(box(.17,.09,.09),mat(A.metal,'metal'),0,.36,0,g);for(const s of[1,-1])M(box(.012,.1,.1),mat(A.trim,'gold'),s*.06,.36,0,g);return g}
function staff(A){const g=Gp();M(cyl(.014,.018,.95,8),mat('#6b4a2a','wood'),0,.3,0,g);const r=M(tor(.04,.008),mat(A.trim,'gold'),0,.8,0,g);r.rotation.x=Math.PI/2;const gem=M(sph(.042,14,10),glowMat(A.glow),0,.82,0,g);gem.castShadow=false;return{g,gem}}
function bolt(){const g=Gp(),m=glowMat('#ffd94a');m.emissiveIntensity=1.1;[[0,.05,.5],[.03,.15,-.5],[0,.25,.5],[.02,.33,-.4]].forEach(([x,y,r])=>{const b=M(box(.03,.12,.02),m,x,y,0,g);b.rotation.z=r;b.castShadow=false});return g}
function crook(A){const g=Gp();M(cyl(.013,.013,.42,8),nemesMat,0,.12,0,g);const h=M(tor(.04,.012,Math.PI,12),mat(A.metal,'gold'),-.04,.33,0,g);return g}
function lotus(A){const g=Gp();M(cyl(.011,.011,.6,8),mat('#3e8a4a','shiny'),0,.2,0,g);const f=M(cone(.06,.09,8),mat('#5aa0e8','shiny'),0,.55,0,g);f.rotation.x=Math.PI;return g}
function bow(A){const g=Gp();const a=M(tor(.2,.01,Math.PI*.9,20),mat('#6b4422','wood'),0,0,0,g);a.rotation.z=Math.PI/2+.16;M(cyl(.003,.003,.39,4),mat('#f0ead8'),-.02,0,0,g);return g}
/* headgear */
function corinth(A,hd,raised){const g=Gp(hd,0,raised?.13:0,raised?-.01:0);if(raised)g.rotation.x=-.45;
 const h=new THREE.Mesh(G('cor',()=>new THREE.SphereGeometry(.086,18,12,Math.PI/2+.55,Math.PI*2-1.1,0,Math.PI*.8)),mat(A.metal,'metal'));h.position.y=.075;h.castShadow=true;g.add(h);
 const c=M(tor(.095,.024,Math.PI,16),mat(A.plume),0,.11,0,g);c.rotation.y=Math.PI/2;M(box(.012,.03,.1),mat(A.trim,'gold'),0,.165,0,g);return g}
function galea(A,hd){const g=Gp(hd);const h=new THREE.Mesh(G('gal',()=>new THREE.SphereGeometry(.084,18,10,0,Math.PI*2,0,Math.PI*.5)),mat(A.metal,'metal'));h.position.y=.08;h.castShadow=true;g.add(h);
 for(const s of[1,-1])M(box(.012,.07,.06),mat(A.metal,'metal'),s*.078,.04,.02,g);M(box(.16,.02,.05),mat(A.metal,'metal'),0,.06,-.07,g).rotation.x=.5;
 const c=M(tor(.08,.026,Math.PI,16),mat(A.plume),0,.15,0,g);c.rotation.y=Math.PI/2;return g}
function nemes(A,hd,royal){const g=Gp(hd);const h=new THREE.Mesh(G('nem',()=>new THREE.SphereGeometry(.083,18,10,0,Math.PI*2,0,Math.PI*.55)),nemesMat);h.position.y=.08;h.castShadow=true;g.add(h);
 for(const s of[1,-1]){const l=M(box(.05,.16,.02),nemesMat,s*.075,-.02,.035,g);l.rotation.z=s*-.15}M(box(.15,.14,.03),nemesMat,0,.02,-.07,g).rotation.x=.25;
 if(royal){const u=M(cone(.012,.05,8),mat(A.metal,'gold'),0,.155,.08,g);u.rotation.x=.5;M(cyl(.008,.006,.07,6),mat(A.metal,'gold'),0,-.03,.075,g)}return g}
function vhelm(A,hd,horns,crown){const g=Gp(hd);M(cone(.088,.11,16),mat(A.metal,'metal'),0,.16,0,g);const b=M(tor(.084,.01),mat(crown?A.trim:A.metal,crown?'gold':'metal'),0,.11,0,g);b.rotation.x=Math.PI/2;
 M(box(.016,.06,.012),mat(A.metal,'metal'),0,.08,.083,g);
 if(horns)for(const s of[1,-1]){const h=M(cone(.022,.13,8),mat('#efe4c8','shiny'),s*.11,.16,0,g);h.rotation.z=-s*1.05}
 if(crown)for(let i=0;i<6;i++){const a=i/6*Math.PI*2;M(cone(.014,.05,6),mat(A.trim,'gold'),Math.sin(a)*.084,.15,Math.cos(a)*.084,g)}return g}
function laurel(hd,c){const g=Gp(hd);const t=M(tor(.08,.012,Math.PI*1.7,20),mat(c,c.startsWith('#e')?'gold':'shiny'),0,.11,0,g);t.rotation.set(Math.PI/2,0,Math.PI*.65);
 for(let i=0;i<10;i++){const a=Math.PI*.15+i/10*Math.PI*1.7,l=M(sph(.014,6,4),mat(c,c.startsWith('#e')?'gold':'shiny'),Math.cos(a+Math.PI/2)*.08,.115,Math.sin(a+Math.PI/2)*.08,g);l.scale.set(1,.6,1.8)}return g}
function hood(hd,c){const h=new THREE.Mesh(G('hood',()=>new THREE.SphereGeometry(.092,18,10,Math.PI/2+.7,Math.PI*2-1.4,0,Math.PI*.62)),mat(c));h.position.y=.07;h.castShadow=true;hd.add(h);return h}
function hoodCone(hd,c){hood(hd,c);M(cone(.06,.12,12),mat(c),0,.17,-.02,hd).rotation.x=-.3}
function diadem(A,hd){const t=M(tor(.08,.01),mat(A.trim,'gold'),0,.11,0,hd);t.rotation.x=Math.PI/2+.15;M(sph(.016,8,6),glowMat('#ff4a6a'),0,.13,.08,hd)}
function veil(hd,c){const v=new THREE.Mesh(G('veil',()=>new THREE.SphereGeometry(.09,16,10,Math.PI/2+1,Math.PI*2-2,0,Math.PI*.7)),mat(c));v.position.y=.07;v.castShadow=true;hd.add(v);M(box(.15,.22,.015),mat(c),0,-.04,-.075,hd)}
function vultureCrown(A,hd){M(cyl(.06,.07,.05,14),mat(A.metal,'gold'),0,.17,0,hd);for(const s of[1,-1])M(box(.035,.24,.012),mat('#f5f0e0','shiny'),s*.03,.31,0,hd);
 const d=M(cyl(.05,.05,.015,18),mat('#e2582a','gold'),0,.24,.02,hd);d.rotation.x=Math.PI/2}
function valkHelm(A,hd){const h=new THREE.Mesh(G('vk',()=>new THREE.SphereGeometry(.086,16,10,0,Math.PI*2,0,Math.PI*.5)),mat(A.metal,'metal'));h.position.y=.08;h.castShadow=true;hd.add(h);
 for(const s of[1,-1]){const w=Gp(hd,s*.08,.12,-.01);for(let i=0;i<3;i++){const f=M(sph(.05,10,6),mat('#f7f7f2','shiny'),s*(.02+i*.025),.02+i*.03,-.01-i*.01,w);f.scale.set(.25,.5+i*.15,1.1-i*.15);f.rotation.z=-s*(.5+i*.25)}}}
function wig(hd,c='#151210'){M(box(.17,.17,.12),mat(c,'hair'),0,.02,-.03,hd)}
