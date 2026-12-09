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
const BOARDTEX=canvasTex(1024,1024,(g,N)=>{const q=N/8;
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const d=(r+f)%2;g.fillStyle=d?'#3d4560':'#e7e0cd';g.fillRect(f*q,r*q,q,q);g.save();g.beginPath();g.rect(f*q,r*q,q,q);g.clip();
  for(let i=0;i<6;i++){g.strokeStyle=d?`rgba(175,185,220,${.06+Math.random()*.1})`:`rgba(120,108,92,${.07+Math.random()*.12})`;g.lineWidth=.6+Math.random()*2;g.beginPath();let x=f*q+Math.random()*q,y=r*q-5;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(Math.random()-.5)*q*.45;y+=q/5;g.lineTo(x,y)}g.stroke()}
  const gr=g.createRadialGradient(f*q+q*.3,r*q+q*.25,2,f*q+q/2,r*q+q/2,q*.85);gr.addColorStop(0,d?'rgba(255,255,255,.07)':'rgba(255,255,255,.2)');gr.addColorStop(1,'rgba(0,0,0,.1)');g.fillStyle=gr;g.fillRect(f*q,r*q,q,q);g.restore()}
 g.strokeStyle='rgba(200,160,70,.55)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*q,0);g.lineTo(i*q,N);g.stroke();g.beginPath();g.moveTo(0,i*q);g.lineTo(N,i*q);g.stroke()}});
{const top=new THREE.Mesh(new THREE.PlaneGeometry(8,8).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:BOARDTEX,roughness:.28,metalness:.05}));top.receiveShadow=true;scene.add(top);
 const fm=new THREE.MeshStandardMaterial({color:'#3b2a1d',roughness:.55,metalness:.1}),gm=new THREE.MeshStandardMaterial({color:'#e2b84a',roughness:.3,metalness:1});
 for(const [x,z,w,d] of [[0,-4.3,9.2,.6],[0,4.3,9.2,.6],[-4.3,0,.6,8],[4.3,0,.6,8]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.3,d),fm);b.position.set(x,-.1,z);b.receiveShadow=b.castShadow=true;scene.add(b)}
 for(const [x,z,w,d] of [[0,-4.04,8.1,.06],[0,4.04,8.1,.06],[-4.04,0,.06,8.1],[4.04,0,.06,8.1]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.05,d),gm);b.position.set(x,.03,z);scene.add(b)}
 const lab=canvasTex(1024,64,(g,w,h)=>{g.fillStyle='#e6c25a';g.font='bold 40px Cinzel, serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<8;i++)g.fillText('abcdefgh'[i],(i+.5)*w/8,h/2)});
 const lp=new THREE.Mesh(new THREE.PlaneGeometry(8,.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:lab,transparent:true,depthWrite:false}));lp.position.set(0,.055,4.3);scene.add(lp);
 const sl=new THREE.Mesh(new THREE.BoxGeometry(10,.5,10),new THREE.MeshStandardMaterial({color:'#1f1a2a',roughness:.8}));sl.position.y=-.5;sl.receiveShadow=true;scene.add(sl);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(40,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#141120',roughness:.95}));fl.position.y=-.75;fl.receiveShadow=true;scene.add(fl)}
/* braziers on the four corners */
const FIRES=[];
for(const [x,z] of [[-4.9,-4.9],[4.9,-4.9],[-4.9,4.9],[4.9,4.9]]){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const st=new THREE.MeshStandardMaterial({color:'#cdbf9f',roughness:.7}),gd=new THREE.MeshStandardMaterial({color:'#c9973a',roughness:.35,metalness:1});
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.42,12),st);c.position.y=-.06;c.castShadow=true;g.add(c);
 const bw=new THREE.Mesh(new THREE.CylinderGeometry(.3,.14,.16,16),gd);bw.position.y=.22;bw.castShadow=true;g.add(bw);
 const fs=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:'#ff9a3a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));fs.position.y=.45;fs.scale.set(.7,.95,1);g.add(fs);
 const fc=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:'#fff0b0',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));fc.position.y=.38;fc.scale.set(.32,.42,1);g.add(fc);
 const pl=new THREE.PointLight('#ff9a4a',6,8,1.6);pl.position.y=.7;g.add(pl);FIRES.push({fs,fc,pl,ph:Math.random()*9})}
const EMBERS=[];
/* ---------- geometry + material helpers ---------- */
const GC={};const G=(k,f)=>GC[k]||(GC[k]=f());
const sph=(r,a=16,b=12)=>G(`s${r}_${a}`,()=>new THREE.SphereGeometry(r,a,b));
const cap=(r,l)=>G(`c${r}_${l}`,()=>new THREE.CapsuleGeometry(r,l,4,10));
const cyl=(a,b,h,n=16)=>G(`y${a}_${b}_${h}_${n}`,()=>new THREE.CylinderGeometry(a,b,h,n));
const cone=(r,h,n=16)=>G(`k${r}_${h}_${n}`,()=>new THREE.ConeGeometry(r,h,n));
const box=(w,h,d)=>G(`b${w}_${h}_${d}`,()=>new THREE.BoxGeometry(w,h,d));
const tor=(R,r,arc=Math.PI*2,n=24)=>G(`t${R}_${r}_${arc}_${n}`,()=>new THREE.TorusGeometry(R,r,8,n,arc));
const MC={},KIND={cloth:[.85,0],metal:[.3,.9],gold:[.25,1],skin:[.55,0],stone:[.7,0],wood:[.75,0],shiny:[.35,.1],hair:[.7,0]};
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
 if(o.cape){const cp=Gp(to,0,.2,-.078);R.cape=cp;const L=o.capeLen||(o.robe?.42:.36);M(box(.23,L,.012),mat(o.cape),0,-L/2,0,cp);M(box(.25,.025,.03),mat(A.trim,'gold'),0,0,.01,cp)}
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
