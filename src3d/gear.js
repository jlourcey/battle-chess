/* ---------- shields: painted from each army's face data ---------- */
const SHM={};
function shieldFace(k){if(SHM[k])return SHM[k];const A=ARMIES[k],F=A.face||{pat:'plain',bg:A.m,fg:A.trim};
 const t=canvasTex(256,256,(g,w)=>{const c=w/2;g.fillStyle=F.bg;g.fillRect(0,0,w,w);g.fillStyle=F.fg;g.strokeStyle=F.fg;
  const P=F.pat;
  if(P=='lambda'){g.fillStyle=A.cloth2;g.beginPath();g.arc(c,c,96,0,7);g.fill();g.fillStyle=F.fg;g.font='bold 120px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Λ',c,c+8);g.lineWidth=10;g.beginPath();g.arc(c,c,112,0,7);g.stroke()}
  else if(P=='wings'){g.lineWidth=12;g.strokeRect(12,12,w-24,w-24);g.beginPath();g.arc(c,c,30,0,7);g.fill();g.lineWidth=8;for(const s of[-1,1]){g.beginPath();g.moveTo(c+s*36,c);g.quadraticCurveTo(c+s*90,c-70,c+s*110,c-20);g.stroke();g.beginPath();g.moveTo(c+s*36,c+10);g.quadraticCurveTo(c+s*90,c+70,c+s*110,c+30);g.stroke()}}
  else if(P=='spots'){for(let i=0;i<9;i++){g.beginPath();g.ellipse(30+Math.random()*196,30+Math.random()*196,14+Math.random()*24,10+Math.random()*18,Math.random()*3,0,7);g.fill()}}
  else if(P=='quarters'){for(let i=0;i<4;i++){g.fillStyle=i%2?F.fg:F.bg;g.beginPath();g.moveTo(c,c);g.arc(c,c,140,i*Math.PI/2,(i+1)*Math.PI/2);g.fill()}g.strokeStyle=F.rim;g.lineWidth=12;g.beginPath();g.arc(c,c,118,0,7);g.stroke()}
  else if(P=='cross'){g.fillRect(c-22,20,44,w-40);g.fillRect(20,c-30,w-40,44);g.lineWidth=10;g.strokeStyle=A.trim;g.strokeRect(8,8,w-16,w-16)}
  else if(P=='sun'){g.beginPath();g.arc(c,c,54,0,7);g.fill();g.lineWidth=12;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.moveTo(c+Math.cos(a)*70,c+Math.sin(a)*70);g.lineTo(c+Math.cos(a)*112,c+Math.sin(a)*112);g.stroke()}}
  else if(P=='studs'){g.lineWidth=10;for(const r of[60,100]){g.beginPath();g.arc(c,c,r,0,7);g.stroke()}for(let i=0;i<16;i++){const a=i/16*Math.PI*2;for(const r of[80,112]){g.beginPath();g.arc(c+Math.cos(a)*r,c+Math.sin(a)*r,7,0,7);g.fill()}}g.beginPath();g.arc(c,c,26,0,7);g.fill()}
  else if(P=='wicker'){g.lineWidth=7;for(let y=6;y<w;y+=16){g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+((x/16)%2?5:-5));g.stroke()}}
  else if(P=='skull'){g.fillStyle=F.fg;g.beginPath();g.arc(c,c-16,56,0,7);g.fill();g.fillRect(c-34,c+20,68,36);g.fillStyle=F.bg;for(const s of[-1,1]){g.beginPath();g.arc(c+s*22,c-18,15,0,7);g.fill()}g.strokeStyle=F.fg;g.lineWidth=16;g.beginPath();g.moveTo(30,200);g.lineTo(226,90);g.moveTo(30,90);g.lineTo(226,200);g.stroke()}});
 return SHM[k]=new THREE.MeshStandardMaterial({map:t,roughness:.5,metalness:F.metal||.05})}
/* raised metal edge so shields read as bevelled, not flat cards */
function rimBox(g,w,h,m,y=0){for(const [x,yy,a,b] of [[0,h/2,w+.014,.014],[0,-h/2,w+.014,.014],[w/2,0,.014,h],[-w/2,0,.014,h]])M(box(a,b,.03),m,x,y+yy,0,g);return g}
const SHIELD={
 round:(k,r=.14)=>{const A=ARMIES[k],g=Gp(),f=shieldFace(k),d=new THREE.Mesh(G('sh'+r,()=>new THREE.CylinderGeometry(r,r,.02,26)),[mat(A.metal,'metal'),f,f]);d.rotation.x=Math.PI/2;d.castShadow=true;g.add(d);M(tor(r,.011,Math.PI*2,28),mat(A.trim,'gold'),0,0,.004,g);M(tor(r*.6,.004,Math.PI*2,24),mat(A.trim,'gold'),0,0,.011,g);M(sph(.028,10,8),mat(A.trim,'gold'),0,0,.012,g).scale.z=.6;return g},
 scutum:k=>{const g=Gp(),f=shieldFace(k),dm=mat('#7a1820'),b=new THREE.Mesh(box(.2,.3,.025),[dm,dm,dm,dm,f,dm]);b.castShadow=true;g.add(b);return rimBox(g,.2,.3,mat(ARMIES[k].trim,'gold'))},
 hide:k=>{const g=Gp(),f=shieldFace(k),dm=mat('#5a3418','wood'),b=new THREE.Mesh(box(.17,.25,.02),[dm,dm,dm,dm,f,dm]);b.castShadow=true;g.add(b);M(cyl(.085,.085,.02,16),f,0,.125,0,g).rotation.x=Math.PI/2;return g},
 kite:k=>{const A=ARMIES[k],g=Gp(),f=shieldFace(k),dm=mat(A.metal,'metal'),b=new THREE.Mesh(box(.19,.2,.022),[dm,dm,dm,dm,f,dm]);b.castShadow=true;b.position.y=.04;g.add(b);M(box(.204,.014,.03),mat(A.trim,'gold'),0,.14,0,g);const tip=M(cone(.095,.14,4),f,0,-.13,0,g);tip.rotation.set(Math.PI,Math.PI/4,0);tip.scale.z=.16;return g},
 targe:k=>SHIELD.round(k,.15),
 chimalli:k=>{const g=SHIELD.round(k,.14);for(let i=0;i<7;i++){const a=Math.PI*.15+i/6*Math.PI*.7,fe=M(box(.03,.12,.006),mat(i%2?'#1fb59a':'#c8302a','shiny'),Math.cos(a+Math.PI)*.16,Math.sin(a+Math.PI)*.16-.0,0,g);fe.rotation.z=a+Math.PI/2}return g},
 wicker:k=>{const g=Gp(),f=shieldFace(k),dm=mat('#8a6a3a','wood'),b=new THREE.Mesh(box(.2,.32,.02),[dm,dm,dm,dm,f,dm]);b.castShadow=true;g.add(b);return rimBox(g,.2,.32,mat('#5a3a1e','wood'))}
};
/* ---------- weapons ---------- */
function blade(A,l,curve,w=.026,col='#dfe4ea'){const g=Gp(),n=curve?3:1;let y=.045,x=0,a=0;for(let i=0;i<n;i++){const L=l/n,ww=w*(1-i*.12),b=M(box(ww,L,.008),mat(col,'metal'),x,y+L/2,0,g);a=-curve*i*.35;b.rotation.z=a;M(box(ww*.22,L*.9,.0095),mat('#9aa3ad','metal'),0,0,0,b);x+=Math.sin(curve*i*.35)*L*.9;y+=L*.98}
 /* flattened 4-sided cone gives the point */const tp=M(cone(w*.62,w*2.2,4),mat(col,'metal'),x-Math.sin(a)*w*.9,y+w*.9,0,g);tp.rotation.set(0,Math.PI/4,a);tp.scale.z=.18;return g}
const WPN={
 spear:(A,long)=>spear(A,long?1:.85),
 sword:(A,l=.3)=>sword(A,l),axe,hammer,bolt:()=>bolt(),crook,lotus,bow,
 staff:A=>staff(A),
 scepter:(A,eagle)=>{const g=Gp();M(cyl(.012,.012,.5,8),mat(A.trim,'gold'),0,.18,0,g);M(sph(.04,12,8),mat(A.trim,'gold'),0,.45,0,g);if(eagle)for(const s of[1,-1]){const w=M(box(.09,.025,.01),mat(A.trim,'gold'),s*.05,.49,0,g);w.rotation.z=s*.5}return g},
 khopesh:A=>{const g=Gp();M(cyl(.012,.012,.12,8),mat('#4a2e18','wood'),0,0,0,g);M(box(.022,.14,.008),mat(A.metal,'gold'),0,.13,0,g);const h=M(tor(.07,.014,Math.PI*1.1,14),mat(A.metal,'gold'),.05,.24,0,g);h.rotation.z=-.4;return g},
 katana:(A,l=.32)=>{const g=blade(A,l,.25,.02);M(cyl(.03,.03,.008,12),mat(A.trim,'gold'),0,.04,0,g).rotation.x=0;M(cyl(.011,.011,.1,8),mat('#1a1a22'),0,-.01,0,g);return g},
 naginata:A=>{const g=Gp();M(cyl(.012,.012,.9,8),mat('#3a2418','wood'),0,.25,0,g);const b=blade(A,.2,.4,.026);b.position.y=.66;g.add(b);return g},
 mace:A=>{const g=Gp();M(cyl(.012,.012,.36,8),mat('#5a3a22','wood'),0,.1,0,g);M(sph(.045,10,8),mat(A.metal,'metal'),0,.3,0,g);for(let i=0;i<6;i++){const a=i/6*Math.PI*2,f=M(box(.02,.07,.06),mat(A.metal,'metal'),Math.cos(a)*.04,.3,Math.sin(a)*.04,g);f.rotation.y=-a}return g},
 lance:A=>{const g=Gp();M(cone(.03,1.1,10),mat('#e8e2d2','wood'),0,.55,0,g);M(cone(.07,.1,12),mat(A.metal,'metal'),0,.1,0,g).rotation.x=Math.PI;M(box(.004,.12,.08),mat(A.cloth2),0,.95,.04,g);return g},
 macuahuitl:A=>{const g=Gp();M(cyl(.012,.012,.12,8),mat('#5a3a22','wood'),0,0,0,g);M(box(.06,.32,.016),mat('#7a5230','wood'),0,.21,0,g);for(let i=0;i<6;i++)for(const s of[1,-1])M(box(.016,.035,.01),mat('#16161c','shiny'),s*.036,.09+i*.048,0,g).rotation.z=s*.5;return g},
 club:A=>{const g=Gp();M(cone(.08,.6,10),mat('#6a4428','wood'),0,.3,0,g).rotation.x=Math.PI;return g},
 saber:(A,big)=>{const g=blade(A,big?.34:.28,.55,.026);M(box(.08,.016,.02),mat(A.trim,'gold'),0,.04,0,g);M(cyl(.011,.011,.08,8),mat('#3a2418','wood'),0,0,0,g);return g},
 dirk:A=>{const g=Gp();M(cone(.018,.18,6),mat('#e8ecf0','metal'),0,.15,0,g);M(box(.05,.014,.02),mat(A.trim,'gold'),0,.05,0,g);M(cyl(.012,.012,.08,8),mat('#2a1a10','wood'),0,0,0,g);return g},
 claymore:A=>{const g=Gp();M(box(.032,.48,.01),mat('#e8ecf0','metal'),0,.33,0,g);const q=M(box(.18,.02,.03),mat(A.metal,'metal'),0,.09,0,g);for(const s of[1,-1]){const e=M(box(.02,.05,.02),mat(A.metal,'metal'),s*.09,.11,0,g);e.rotation.z=s*.4}M(cyl(.013,.013,.14,8),mat('#2a1a10','wood'),0,.01,0,g);return g},
 goldSpear:A=>{const g=Gp();M(cyl(.013,.013,1,8),mat(A.trim,'gold'),0,.25,0,g);M(cone(.035,.14,8),mat(A.trim,'gold'),0,.82,0,g);M(sph(.03,10,8),mat(A.trim,'gold'),0,-.25,0,g);return g},
 cutlass:A=>{const g=blade(A,.24,.45,.03);M(tor(.04,.008,Math.PI,10),mat(A.trim,'gold'),0,.03,0,g).rotation.y=Math.PI/2;M(cyl(.011,.011,.08,8),mat('#2a1a10','wood'),0,0,0,g);return g},
 pistol:A=>{const g=Gp();M(cyl(.014,.016,.2,8),mat('#3a3a40','metal'),0,.12,0,g);M(box(.03,.09,.04),mat('#5a3a22','wood'),0,0,-.02,g).rotation.x=-.5;M(sph(.012,6,4),mat(A.trim,'gold'),0,.02,.02,g);return g},
 blunderbuss:A=>{const g=Gp();M(cyl(.018,.02,.36,8),mat('#6a5a3a','metal'),0,.22,0,g);M(cone(.05,.09,10),mat('#8a7a4a','metal'),0,.42,0,g).rotation.x=Math.PI;M(box(.04,.16,.05),mat('#5a3a22','wood'),0,-.02,-.02,g);return g}
};
const WSTY={spear:'spear',goldSpear:'spear',lance:'spear',naginata:'staff',staff:'staff',scepter:'staff',crook:'staff',lotus:'staff',hammer:'staff',bow:'bow'};
/* ---------- headgear (all take the army, the rig, then options) ---------- */
const HEAD={
 corinth:(A,R,raised)=>corinth(A,R.head,raised),galea:(A,R)=>galea(A,R.head),nemes:(A,R,royal)=>nemes(A,R.head,royal),vhelm:(A,R,h,c)=>vhelm(A,R.head,h,c),
 laurel:(A,R,c)=>laurel(R.head,c),hood:(A,R,c)=>hood(R.head,c),hoodCone:(A,R,c)=>hoodCone(R.head,c),diadem:(A,R)=>diadem(A,R.head),veil:(A,R,c)=>veil(R.head,c),
 vulture:(A,R)=>vultureCrown(A,R.head),valk:(A,R)=>valkHelm(A,R.head),wig:(A,R,c)=>wig(R.head,c),
 tallcap:(A,R)=>M(cyl(.06,.075,.14,14),mat('#f5f0e0','shiny'),0,.19,0,R.head),
 kabuto:(A,R,big)=>{const hd=R.head,h=new THREE.Mesh(G('kab',()=>new THREE.SphereGeometry(.086,16,10,0,Math.PI*2,0,Math.PI*.5)),mat(A.metal,'metal'));h.position.y=.08;h.castShadow=true;hd.add(h);
  const ng=M(cyl(.1,.135,.06,16,1),mat(A.metal,'metal'),0,.06,-.02,hd);ng.scale.z=.9;M(tor(.088,.008),mat(A.trim,'gold'),0,.085,0,hd).rotation.x=Math.PI/2;
  for(const s of[1,-1]){const c=M(box(.014,big?.16:.11,.01),mat(A.trim,'gold'),s*.04,.2,.06,hd);c.rotation.z=-s*.45}if(big)M(sph(.022,8,6),mat(A.plume,'shiny'),0,.16,.08,hd)},
 jingasa:(A,R,c)=>{M(cone(.15,.07,16),mat(c,'shiny'),0,.16,0,R.head);M(sph(.012,6,4),mat(A.trim,'gold'),0,.2,0,R.head)},
 turban:(A,R,c,jewel)=>{const hd=R.head,m=mat(c);const t=M(sph(.092,14,10),m,0,.1,-.005,hd);t.scale.set(1,.72,1.02);for(const[y,r]of[[.06,.086],[.11,.083]])M(tor(r,.018,Math.PI*2,18),m,0,y,0,hd).rotation.x=Math.PI/2+.12;
  if(jewel){M(sph(.018,8,6),glowMat('#ff3a4a'),0,.11,.092,hd);const p=M(box(.02,.09,.006),mat('#f4ecd8','shiny'),0,.18,.07,hd);p.rotation.x=-.3}},
 hachimaki:(A,R,c)=>{M(tor(.078,.012),mat(c),0,.1,0,R.head).rotation.x=Math.PI/2;M(box(.04,.06,.01),mat(c),0,.08,-.085,R.head)},
 kettle:(A,R)=>{M(cyl(.14,.14,.012,18),mat(A.metal,'metal'),0,.1,0,R.head);const h=new THREE.Mesh(G('ket',()=>new THREE.SphereGeometry(.082,14,8,0,Math.PI*2,0,Math.PI*.5)),mat(A.metal,'metal'));h.position.y=.1;h.castShadow=true;R.head.add(h)},
 greathelm:(A,R)=>{const hd=R.head;M(cyl(.088,.09,.18,16),mat(A.metal,'metal'),0,.08,0,hd);M(cyl(.088,.088,.02,16),mat(A.metal,'metal'),0,.17,0,hd);M(box(.11,.012,.02),mat('#111'),0,.1,.085,hd);M(box(.012,.09,.02),mat(A.trim,'gold'),0,.06,.088,hd);M(cone(.03,.12,8),mat(A.plume),0,.23,0,hd)},
 mitre:(A,R,c)=>{const g=Gp(R.head,0,.12,0);const a=M(cone(.075,.2,4),mat(c),0,.1,0,g);a.scale.z=.45;a.rotation.y=Math.PI/4;M(box(.014,.17,.04),mat(A.trim,'gold'),0,.09,.015,g)},
 crown:(A,R,big)=>{const hd=R.head;M(cyl(.08,.08,.04,16),mat(A.trim,'gold'),0,.12,0,hd);const n=big?8:6;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;M(cone(.016,big?.07:.05,6),mat(A.trim,'gold'),Math.sin(a)*.078,big?.17:.16,Math.cos(a)*.078,hd)}M(sph(.016,8,6),glowMat(big?'#ff3a4a':'#4a8aff'),0,.13,.08,hd)},
 featherBand:(A,R,cols)=>{const hd=R.head;M(tor(.08,.012),mat(A.trim,'gold'),0,.1,0,hd).rotation.x=Math.PI/2;cols.forEach((c,i)=>{const n=cols.length,a=(i-(n-1)/2)*.4,f=M(box(.03,.16,.006),mat(c,'shiny'),Math.sin(a)*.07,.19,-Math.cos(a)*.04,hd);f.rotation.z=-a*.6})},
 penacho:(A,R,cols)=>{const hd=R.head,g=Gp(hd,0,.12,-.03);M(tor(.08,.014),mat(A.trim,'gold'),0,-.02,.03,g).rotation.x=Math.PI/2;for(let i=0;i<13;i++){const a=-1.25+i/12*2.5,f=M(box(.035,.26,.006),mat(cols[i%cols.length],'shiny'),Math.sin(a)*.13,.14+Math.cos(a)*.1,-.02,g);f.rotation.z=-a}},
 jaguarHelm:(A,R)=>{const hd=R.head,h=new THREE.Mesh(G('jag',()=>new THREE.SphereGeometry(.095,16,10,0,Math.PI*2,0,Math.PI*.55)),mat('tex:jaguar','skin'));h.position.y=.07;h.castShadow=true;hd.add(h);M(box(.11,.03,.05),mat('tex:jaguar','skin'),0,.1,.08,hd);for(const s of[1,-1])M(sph(.024,8,6),mat('tex:jaguar','skin'),s*.06,.15,0,hd);for(const s of[1,-1])M(cone(.008,.03,5),mat('#f2efe6','shiny'),s*.03,.08,.1,hd).rotation.x=Math.PI},
 eagleHelm:(A,R)=>{const hd=R.head,h=new THREE.Mesh(G('egl',()=>new THREE.SphereGeometry(.09,16,10,0,Math.PI*2,0,Math.PI*.5)),mat('#6a4a2a','hair'));h.position.y=.08;h.castShadow=true;hd.add(h);const b=M(cone(.04,.11,8),mat('#e8b23a','shiny'),0,.13,.1,hd);b.rotation.x=Math.PI/2+.4;for(let i=0;i<5;i++){const f=M(box(.025,.14,.006),mat('#f2ead8','shiny'),(i-2)*.03,.2,-.05,hd);f.rotation.z=(i-2)*-.2}},
 furHat:(A,R,c,royal)=>{const hd=R.head;M(cone(.07,.14,12),mat(c),0,.18,0,hd);M(tor(.075,.026,Math.PI*2,16),mat('#5a4030','hair'),0,.11,0,hd).rotation.x=Math.PI/2;if(royal){M(sph(.02,8,6),mat(A.trim,'gold'),0,.26,0,hd);M(cone(.006,.08,4),mat('#f2efe6'),0,.3,0,hd)}},
 spireHelm:(A,R)=>{const hd=R.head;M(cone(.088,.17,14),mat(A.metal,'metal'),0,.18,0,hd);M(tor(.084,.012),mat('#5a4030','hair'),0,.1,0,hd).rotation.x=Math.PI/2;M(cone(.015,.1,6),mat(A.plume),0,.3,0,hd)},
 bonnet:(A,R,c,feather)=>{const hd=R.head;M(cyl(.1,.085,.035,16),mat(c),0,.14,-.01,hd);M(sph(.018,8,6),mat('#c8302a'),0,.165,-.01,hd);M(tor(.08,.008),mat('tex:tartan'),0,.12,0,hd).rotation.x=Math.PI/2;if(feather){const f=M(box(.012,.16,.03),mat('#f2efe6','shiny'),.07,.22,-.02,hd);f.rotation.z=-.4}},
 softcap:(A,R,c)=>{const hd=R.head;const h=M(cyl(.065,.085,.13,14),mat(c),0,.16,-.01,hd);h.rotation.x=-.15;M(box(.15,.12,.02),mat(c),0,0,-.07,hd)},
 tallcrown:(A,R)=>{const hd=R.head;M(cyl(.08,.075,.15,14),mat(A.trim,'gold'),0,.18,0,hd);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;M(box(.024,.04,.012),mat(A.trim,'gold'),Math.sin(a)*.08,.27,Math.cos(a)*.08,hd).rotation.y=a}M(sph(.016,8,6),glowMat('#4ac8ff'),0,.18,.08,hd)},
 bandana:(A,R,c)=>{const hd=R.head,h=new THREE.Mesh(G('ban',()=>new THREE.SphereGeometry(.081,14,8,0,Math.PI*2,0,Math.PI*.45)),mat(c));h.position.y=.08;h.castShadow=true;hd.add(h);M(sph(.02,8,6),mat(c),.03,.08,-.08,hd);for(const s of[1,-1])M(box(.02,.06,.01),mat(c),.03+s*.02,.04,-.085,hd).rotation.z=s*.4},
 tricorn:(A,R,c)=>{const hd=R.head,g=Gp(hd,0,.13,0);M(cyl(.07,.08,.06,12),mat(c),0,.03,0,g);for(let i=0;i<3;i++){const a=i/3*Math.PI*2,b=M(box(.16,.05,.012),mat(c),Math.sin(a)*.08,.02,Math.cos(a)*.08,g);b.rotation.y=a;b.rotation.x=-.5}M(tor(.08,.006),mat(A.trim,'gold'),0,.005,0,g).rotation.x=Math.PI/2},
 captainHat:(A,R)=>{HEAD.tricorn(A,R,'#1a1a1e');const hd=R.head;const f=M(box(.016,.2,.06),mat('#f2efe6','shiny'),.06,.25,-.02,hd);f.rotation.z=-.5;M(sph(.022,8,6),mat('#f2efe6','shiny'),0,.16,.09,hd)},
 eyepatch:(A,R)=>{const hd=R.head;M(cyl(.016,.016,.008,10),mat('#111'),.027,.086,.071,hd).rotation.x=Math.PI/2;M(tor(.077,.004,Math.PI*2,20),mat('#111'),0,.09,0,hd).rotation.set(Math.PI/2,0,.25)},
 parrot:(A,R)=>{const g=Gp(R.torso,.11,.235,0);M(sph(.03,10,8),mat('#2fb84a','shiny'),0,.02,0,g).scale.set(.8,1.2,.9);M(sph(.022,10,8),mat('#2fb84a','shiny'),0,.065,.006,g);M(cone(.01,.03,6),mat('#e8b23a','shiny'),0,.06,.03,g).rotation.x=Math.PI/2+.4;M(box(.02,.05,.01),mat('#e8302a','shiny'),0,-.01,-.03,g).rotation.x=-.5}
};
/* resolve @colour references in a piece's data */
const res=(A,v)=>typeof v=='string'&&v[0]=='@'?A[v.slice(1)]:Array.isArray(v)?v.map(x=>res(A,x)):v;
const resO=(A,o)=>{const r={};for(const k in o)r[k]=res(A,o[k]);return r};
function gear(R,A,k,cfg){for(const [n,...a] of cfg.hd||[])HEAD[n](A,R,...a.map(x=>res(A,x)));
 for(const s of['r','l']){const w=cfg[s];if(!w)continue;const side=s=='r'?'R':'L',o=WPN[w[0]](A,...w.slice(1)),sty=cfg[s+'s']||WSTY[w[0]]||'blade';
  const prop=o.g||o;hold(R,side,prop,sty);if(o.gem)R.gem=o.gem;R['w'+side]=w[0]}
 if(cfg.sh)shield(R,SHIELD[cfg.sh[0]](k,...cfg.sh.slice(1)));
 if(cfg.l&&cfg.l[0]=='bow'){R.rest.elR=-.5;R.elR.rotation.x=-.5}}
/* ---------- towers (rooks) ---------- */
const ROOK={
 temple(A,k,bd,st){M(cyl(.34,.36,.05,24),st,0,.025,0,bd);M(cyl(.31,.33,.05,24),st,0,.075,0,bd);M(cyl(.17,.17,.5,20),mat('#d8d1bf','stone'),0,.35,0,bd);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;M(cyl(.023,.027,.5,8),st,Math.cos(a)*.255,.35,Math.sin(a)*.255,bd)}
  M(cyl(.3,.3,.06,24),st,0,.63,0,bd);M(cyl(.31,.31,.03,24),mat(A.trim,'gold'),0,.67,0,bd);M(cone(.32,.22,24),mat(A.roof,'shiny'),0,.79,0,bd);M(sph(.035),mat(A.trim,'gold'),0,.92,0,bd)},
 fort(A,k,bd,st){M(cyl(.25,.29,.72,20),st,0,.36,0,bd);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.5,w=M(box(.08,.15,.02),mat('#2a2018','stone'),Math.sin(a)*.262,.47,Math.cos(a)*.262,bd);w.rotation.y=a}
  M(cyl(.28,.27,.05,20),st,0,.74,0,bd);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;M(box(.09,.09,.07),st,Math.sin(a)*.24,.8,Math.cos(a)*.24,bd).rotation.y=a}
  M(box(.13,.24,.012),mat(A.cloth),0,.4,.27,bd);M(sph(.035,10,8),mat(A.trim,'gold'),0,.5,.28,bd);M(box(.12,.1,.02),mat('#2a2018','stone'),0,.06,.27,bd)},
 pyramid(A,k,bd,st){M(cyl(.17,.26,.8,4),st,0,.4,0,bd).rotation.y=Math.PI/4;M(cyl(.21,.225,.06,4),mat(A.cloth2,'shiny'),0,.42,0,bd).rotation.y=Math.PI/4;M(cyl(.19,.2,.03,4),mat(A.metal,'gold'),0,.36,0,bd).rotation.y=Math.PI/4;
  M(cone(.17,.17,4),mat(A.metal,'gold'),0,.885,0,bd).rotation.y=Math.PI/4;M(box(.1,.16,.02),mat('#2a2018','stone'),0,.08,.205,bd);M(sph(.03,10,8),mat('#e2582a','gold'),0,.62,.16,bd)},
 longhouse(A,k,bd){M(cyl(.25,.27,.62,10),mat('#7a5430','wood'),0,.31,0,bd);for(const y of[.15,.31,.47]){const t=M(tor(.262,.008,Math.PI*2,20),mat('#3a2a1a','wood'),0,y,0,bd);t.rotation.x=Math.PI/2}
  M(cone(.35,.34,10),mat(A.roof,'wood'),0,.79,0,bd);const dh=M(cone(.035,.16,6),mat(A.trim,'gold'),0,.97,.02,bd);dh.rotation.x=.4;
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2+Math.PI/4,s=SHIELD.round(k,.09);s.position.set(Math.sin(a)*.27,.4,Math.cos(a)*.27);s.rotation.y=a;bd.add(s)}M(box(.1,.16,.02),mat('#2a1a10','wood'),0,.08,.265,bd)},
 pagoda(A,k,bd,st){const rf=mat(A.roof,'shiny');[[.22,0,.24],[.19,.3,.2],[.15,.55,.16]].forEach(([r,y,h])=>{M(box(r*1.5,h,r*1.5),st,0,y+h/2,0,bd);const c=M(cone(r*1.75,.14,4),rf,0,y+h+.06,0,bd);c.rotation.y=Math.PI/4;M(box(r*1.5+.02,.025,r*1.5+.02),mat(A.cloth2),0,y+h-.01,0,bd)});
  M(cyl(.012,.012,.2,6),mat(A.trim,'gold'),0,.88,0,bd);for(let i=0;i<3;i++)M(tor(.03-i*.006,.006),mat(A.trim,'gold'),0,.82+i*.04,0,bd).rotation.x=Math.PI/2;M(box(.1,.13,.02),mat('#2a1a10','wood'),0,.07,.17,bd)},
 castle(A,k,bd,st){M(cyl(.26,.29,.7,12),st,0,.35,0,bd);M(cyl(.29,.27,.06,12),st,0,.72,0,bd);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;M(box(.1,.1,.08),st,Math.sin(a)*.25,.8,Math.cos(a)*.25,bd).rotation.y=a}
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2;M(box(.03,.1,.02),mat('#2a2a30','stone'),Math.sin(a)*.27,.5,Math.cos(a)*.27,bd).rotation.y=a}
  M(cyl(.008,.008,.3,6),mat('#5a3a22','wood'),0,.95,0,bd);M(box(.16,.1,.004),mat(A.cloth),.08,1.04,0,bd);M(box(.13,.17,.02),mat('#3a2a1a','wood'),0,.085,.275,bd)},
 steppyramid(A,k,bd,st){for(let i=0;i<4;i++){const w=.6-i*.13;M(box(w,.16,w),st,0,.08+i*.16,0,bd)}M(box(.18,.16,.18),mat(A.roof),0,.72,0,bd);M(box(.2,.03,.2),mat(A.trim,'gold'),0,.81,0,bd);
  M(box(.12,.62,.06),mat('#b8a070','stone'),0,.31,.28,bd).rotation.x=-.42;for(let i=0;i<3;i++)M(box(.06,.02,.02),mat('#1fb59a','shiny'),(i-1)*.05,.86,0,bd)},
 ger(A,k,bd,st){M(cyl(.28,.28,.4,18),st,0,.26,0,bd);M(cone(.31,.24,18),st,0,.58,0,bd);for(const y of[.14,.38])M(tor(.282,.012,Math.PI*2,24),mat(A.roof),0,y,0,bd).rotation.x=Math.PI/2;
  M(box(.13,.2,.02),mat(A.roof,'wood'),0,.16,.28,bd);M(cyl(.04,.04,.04,10),mat('#5a4030','wood'),0,.71,0,bd);for(const s of[1,-1]){const wh=M(cyl(.08,.08,.03,12),mat('#5a3a22','wood'),s*.29,.08,0,bd);wh.rotation.z=Math.PI/2}},
 broch(A,k,bd,st){M(cyl(.21,.3,.78,14),st,0,.39,0,bd);for(let i=0;i<6;i++)M(tor(.3-i*.016,.01,Math.PI*2,18),mat('#6f6a60','stone'),0,.08+i*.13,0,bd).rotation.x=Math.PI/2;
  M(cyl(.215,.215,.04,14),mat('#6f6a60','stone'),0,.79,0,bd);M(box(.1,.15,.02),mat('#1a1a1a','stone'),0,.075,.29,bd);M(box(.12,.08,.012),mat('tex:tartan'),0,.55,.245,bd)},
 palace(A,k,bd,st){M(box(.46,.66,.46),st,0,.33,0,bd);M(box(.5,.05,.5),mat(A.roof,'shiny'),0,.67,0,bd);for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){const a=i*Math.PI/2,x=Math.sin(a)*.22+Math.cos(a)*j*.15,z=Math.cos(a)*.22-Math.sin(a)*j*.15;M(box(.08,.12,.05),st,x,.76,z,bd).rotation.y=a}
  M(box(.16,.26,.02),mat(A.roof,'shiny'),0,.2,.235,bd);M(box(.18,.05,.02),mat(A.trim,'gold'),0,.35,.236,bd);M(cyl(.04,.04,.02,12),mat(A.trim,'gold'),0,.5,.236,bd).rotation.x=Math.PI/2},
 ship(A,k,bd,st){const hull=M(box(.3,.22,.62),st,0,.16,0,bd);M(box(.32,.04,.64),mat('#3a2614','wood'),0,.28,0,bd);const bow=M(cone(.15,.22,4),st,0,.16,.4,bd);bow.rotation.set(Math.PI/2,Math.PI/4,0);bow.scale.set(1,1,.75);
  M(cyl(.016,.016,.9,8),mat('#5a3a22','wood'),0,.7,0,bd);M(box(.36,.32,.01),mat(A.roof),0,.72,.01,bd).rotation.y=0;M(box(.26,.06,.01),mat(A.roof),0,1.0,.01,bd);M(box(.14,.09,.004),mat('#111'),.07,1.12,0,bd);
  for(const s of[1,-1])for(const z of[-.15,.1])M(cyl(.025,.03,.08,8),mat('#1c1c22','metal'),s*.16,.2,z,bd).rotation.z=Math.PI/2}
};
function buildRook(A,k,cfg){const root=Gp(),bd=Gp(root),st=mat(A.stone,'stone'),R={body:bd,rest:{}};ROOK[cfg.rook](A,k,bd,st);return{root,R,sc:1}}
/* ---------- mounts (horse, jaguar) with a rider ---------- */
function buildMounted(A,k,cfg){const root=Gp(),piv=Gp(root,0,0,-.16),bd=Gp(piv,0,0,.16),cat=cfg.mount=='jaguar',hm=mat(cat?'tex:jaguar':cfg.coat||A.horse,'skin'),hair=mat(cfg.mane||'#1e1612','hair');
 const Hs={pivot:piv,body:bd,legs:[]},lh=cat?.8:1;
 const tb=M(cap(.1,.27),hm,0,.38*lh,0,bd);tb.rotation.x=Math.PI/2;
 const lz=cfg.legs8?[.18,.11,-.12,-.19]:[.15,-.15];
 for(const z of lz)for(const x of[.065,-.065]){const up=Gp(bd,x,.34*lh,z);M(cap(.03,.12*lh),hm,0,-.08*lh,0,up);const kn=Gp(up,0,-.16*lh,0);M(cap(.024,.11*lh),hm,0,-.07*lh,0,kn);M(cyl(.03,.033,.03,10),cat?hm:mat('#2a221c','wood'),0,-.145*lh,0,kn);Hs.legs.push({up,kn,front:z>0,x})}
 const nk=Gp(bd,0,.44*lh,.17);nk.rotation.x=cat?1.1:.55;Hs.neck=nk;M(cap(.055,cat?.06:.15),hm,0,.08,0,nk);if(!cat)M(box(.022,.2,.05),hair,0,.09,-.045,nk);
 const hd=Gp(nk,0,cat?.12:.18,0);hd.rotation.x=cat?.5:.95;
 if(cat){M(sph(.075,14,10),hm,0,.04,.02,hd);M(box(.07,.05,.06),hm,0,.0,.08,hd);for(const s of[1,-1]){M(sph(.022,8,6),hm,s*.05,.1,0,hd);M(sph(.01,6,4),mat('#f2c22a','shiny'),s*.03,.06,.08,hd)}}
 else{M(cap(.046,.12),hm,0,.06,0,hd);M(sph(.008,6,4),mat('#111','shiny'),.04,.08,.03,hd);M(sph(.008,6,4),mat('#111','shiny'),-.04,.08,.03,hd);for(const s of[1,-1])M(cone(.015,.05,6),hm,s*.025,-.02,-.02,hd).rotation.x=-.6}
 const tl=Gp(bd,0,.43*lh,-.25);tl.rotation.x=cat?-1.1:-.5;Hs.tail=tl;M(cap(cat?.018:.024,cat?.3:.17),cat?hm:hair,0,cat?-.17:-.1,0,tl);
 if(cfg.shaggy){for(const z of[.15,-.15])for(const x of[.07,-.07])M(cyl(.045,.04,.09,8),hair,x,.08,z,bd);M(box(.05,.08,.08),hair,0,.12,.03,hd)}
 if(!cat){M(box(.24,.16,.2),mat(A.cloth2),0,.43,-.01,bd);M(box(.25,.02,.21),mat(A.trim,'gold'),0,.36,-.01,bd)}
 else M(box(.22,.03,.18),mat(A.cloth2),0,.39*lh+.1,-.01,bd);
 if(cfg.drape){for(const s of[1,-1])M(box(.012,.22,.5),mat(A.cloth),s*.11,.3,0,bd);M(box(.2,.2,.012),mat(A.cloth),0,.3,.26,bd)}
 if(cfg.wings){Hs.wings=[];for(const s of[1,-1]){const w=Gp(bd,s*.1,.47,.04);for(let i=0;i<4;i++){const f=M(sph(.06,10,6),mat('#fbfbf6','shiny'),s*(.06+i*.05),.03+i*.035,-.02-i*.02,w);f.scale.set(1.1,.22,.55-i*.06);f.rotation.z=s*(.2+i*.12)}Hs.wings.push(w)}}
 if(cfg.hx=='plume')M(cone(.03,.1,8),mat(A.plume),0,.13,-.02,hd);
 if(cfg.hx=='nemes'){for(const s of[1,-1])M(box(.02,.12,.01),nemesMat,s*.02,.12,-.03,hd)}
 if(cfg.hx=='chanfron'){M(box(.07,.16,.05),mat(A.metal,'metal'),0,.06,.03,hd);M(cone(.012,.07,6),mat(A.trim,'gold'),0,.16,.04,hd)}
 if(cfg.noRider)return{root,R:{rest:{}},Hs,sc:1};
 const rd=Gp(bd,0,cat?.17:.2,-.02),rc=cfg.rider,R=human(rd,A,resO(A,rc.o));gear(R,A,k,rc);
 return{root,R,Hs,sc:1.08}}
/* ---------- the Rook is a chariot (the old "rukh"): two of the army's mounts pull a wheeled car with a driver ---------- */
function buildChariot(A,k){const root=Gp(),bd=Gp(root),N=A.chariot||A.pc.N,P=A.pc.P,wood=mat('#5a3a22','wood'),gold=mat(A.trim,'gold'),panel=mat(A.cloth2),dark=mat('#2a1c12','wood');
 const team=Gp(bd,0,0,.15),Hs={pivot:team,body:team,legs:[],wheels:[]};
 for(const x of[.085,-.085]){const h=buildMounted(A,k,Object.assign({},N,{noRider:1,rider:null,legs8:0}));h.root.position.x=x;h.root.scale.setScalar(.58);team.add(h.root);
  Hs.legs.push(...h.Hs.legs);Hs.tail=Hs.tail||h.Hs.tail;Hs.neck=Hs.neck||h.Hs.neck;if(h.Hs.wings)(Hs.wings=Hs.wings||[]).push(...h.Hs.wings)}
 M(box(.2,.025,.04),wood,0,.25,.24,bd);M(box(.025,.025,.34),wood,0,.18,.0,bd);
 const car=Gp(bd,0,0,-.13);M(box(.27,.025,.2),wood,0,.13,0,car);M(box(.27,.17,.025),panel,0,.22,.1,car);for(const s of[1,-1])M(box(.025,.13,.2),panel,s*.135,.2,0,car);
 M(box(.29,.02,.03),gold,0,.31,.1,car);for(const s of[1,-1])M(box(.03,.02,.22),gold,s*.135,.27,0,car);
 const em=M(box(.11,.11,.006),[mat(A.m),mat(A.m),mat(A.m),mat(A.m),shieldFace(k),mat(A.m)],0,.22,.115,car);for(const s of[1,-1])M(box(.006,.11,.11),shieldFace(k),s*.149,.2,0,car).rotation.y=s*Math.PI/2;
 /* banner on a pole at the back of the car */const bp=Gp(car,.11,.14,-.09);M(cyl(.007,.007,.42,6),dark,0,.21,0,bp);M(sph(.016,8,6),gold,0,.43,0,bp);M(box(.14,.1,.004),shieldFace(k),-.075,.36,0,bp);M(box(.14,.012,.006),gold,-.075,.305,0,bp);M(cyl(.012,.012,.32,8),dark,0,.1,0,car).rotation.z=Math.PI/2;
 for(const s of[1,-1]){const w=Gp(car,s*.165,.1,0);const rim=M(tor(.095,.014,Math.PI*2,22),wood,0,0,0,w);rim.rotation.y=Math.PI/2;M(tor(.1,.006,Math.PI*2,22),gold,0,0,0,w).rotation.y=Math.PI/2;
  M(cyl(.026,.026,.05,10),gold,0,0,0,w).rotation.z=Math.PI/2;for(let i=0;i<6;i++){const sp=M(box(.01,.185,.01),dark,0,0,0,w);sp.rotation.x=i*Math.PI/6}Hs.wheels.push(w)}
 const dv=Gp(car,0,.14,-.01);dv.scale.setScalar(.7);const dc=Object.assign({},P,{sh:null});const R=human(dv,A,resO(A,dc.o||{}));gear(R,A,k,dc);
 R.driver=R.body;R.body=bd;return{root,R,Hs,sc:1.3}}
/* ---------- a war elephant with a rider in a howdah ---------- */
function buildElephant(A,k,cfg){const root=Gp(),piv=Gp(root,0,0,-.1),bd=Gp(piv,0,0,.1),sk=mat(cfg.coat||'#8a8f96','skin'),ivory=mat('#f2ece0','shiny');
 const Hs={pivot:piv,body:bd,legs:[],tail:Gp(bd,0,.46,-.25),neck:Gp(bd)};
 const tb=M(sph(.19,18,14),sk,0,.44,0,bd);tb.scale.set(.95,.9,1.3);
 for(const z of[.13,-.13])for(const x of[.09,-.09]){const up=Gp(bd,x,.36,z);M(cyl(.055,.05,.2,12),sk,0,-.1,0,up);const kn=Gp(up,0,-.2,0);M(cyl(.05,.058,.16,12),sk,0,-.08,0,kn);M(cyl(.06,.06,.02,12),ivory,0,-.155,0,kn);Hs.legs.push({up,kn,front:z>0,x})}
 const hd=Gp(bd,0,.5,.25);M(sph(.13,16,12),sk,0,0,.02,hd);
 for(const s of[1,-1]){const e=M(sph(.12,14,10),sk,s*.12,.0,-.03,hd);e.scale.set(.18,1,.85);M(sph(.016,8,6),mat('#111','shiny'),s*.07,.03,.11,hd);
  const t=M(cone(.022,.17,8),ivory,s*.06,-.08,.13,hd);t.rotation.x=1.9}
 let seg=Gp(hd,0,-.02,.12);for(let i=0;i<4;i++){M(cyl(.045-i*.008,.04-i*.008,.09,10),sk,0,-.04,0,seg);const n=Gp(seg,0,-.085,0);n.rotation.x=i<2?.25:-.35;seg=n}
 M(cap(.012,.12),sk,0,-.06,0,Hs.tail);Hs.tail.rotation.x=-.3;
 M(box(.3,.03,.34),mat(A.cloth2),0,.62,0,bd);for(const s of[1,-1])M(box(.012,.16,.3),mat(A.cloth2),s*.16,.53,0,bd);M(box(.32,.02,.36),mat(A.trim,'gold'),0,.605,0,bd);
 const how=Gp(bd,0,.63,-.02);M(box(.22,.08,.2),mat(A.m),0,.05,0,how);M(box(.24,.015,.22),mat(A.trim,'gold'),0,.095,0,how);
 const rd=Gp(bd,0,.55,-.02),rc=cfg.rider,R=human(rd,A,resO(A,rc.o));gear(R,A,k,rc);
 return{root,R,Hs,sc:1.05}}
/* ---------- the Pirates' Rook: a rowboat with a pirate pulling the oars ---------- */
function buildRowboat(A,k){const root=Gp(),bd=Gp(root),wood=mat('#7a5230','wood'),dark=mat('#4a2e18','wood'),Hs={pivot:bd,body:bd,legs:[],oars:[],tail:Gp(bd),neck:Gp(bd)};
 const hm=wood.clone();hm.side=THREE.DoubleSide;const hull=M(G('hull',()=>new THREE.SphereGeometry(1,22,10,0,Math.PI*2,Math.PI/2,Math.PI/2)),hm,0,.2,.02,bd);hull.scale.set(.17,.17,.36);
 const rim=M(tor(1,.06,Math.PI*2,28),dark,0,.2,.02,bd);rim.rotation.x=Math.PI/2;rim.scale.set(.17,.36,.17);
 const st=M(tor(1,.05,Math.PI*2,28),mat(A.cloth2),0,.14,.02,bd);st.rotation.x=Math.PI/2;st.scale.set(.155,.33,.155);
 for(const z of[.17,-.14])M(box(.26,.02,.06),dark,0,.17,z,bd);M(box(.05,.05,.04),dark,0,.2,.38,bd);
 M(cyl(.008,.008,.32,6),dark,0,.34,-.28,bd);M(box(.004,.08,.12),mat('#111'),0,.45,-.34,bd);M(box(.005,.03,.03),mat('#f2efe6'),0,.45,-.32,bd);
 for(const s of[1,-1]){const o=Gp(bd,s*.16,.22,-.02);const sh=M(cyl(.008,.008,.42,6),dark,s*.13,0,0,o);sh.rotation.z=s*1.25;M(box(.012,.05,.09),dark,s*.31,-.07,0,o);Hs.oars.push({o,s})}
 const rd=Gp(bd,0,-.06,-.03);rd.rotation.y=Math.PI;const pc=Object.assign({},A.pc.P,{sh:null,r:null}),R=human(rd,A,resO(A,Object.assign({},pc.o||{},{seated:1})));gear(R,A,k,pc);
 R.driver=R.body;R.body=bd;return{root,R,Hs,sc:1}}
/* ---------- every piece is built from its army's data ---------- */
const SCALE={P:1,N:1.08,B:1.12,R:1,Q:1.2,K:1.3};
function buildPiece(t,A,k){const cfg=A.pc[t];
 if(t=='R')return cfg.boat?buildRowboat(A,k):buildChariot(A,k);
 if(cfg.mount=='elephant')return buildElephant(A,k,cfg);
 if(cfg.mount)return buildMounted(A,k,cfg);
 const root=Gp(),R=human(root,A,resO(A,cfg.o||{}));gear(R,A,k,cfg);return{root,R,sc:cfg.sc||SCALE[t]}}
const BUILD={};for(const t of 'PNBRQK')BUILD[t]=(A,k)=>buildPiece(t,A,k);
