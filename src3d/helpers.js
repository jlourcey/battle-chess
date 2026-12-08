/* ---------- battles on the board ---------- */
const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
const chestOf=(f,h=.45)=>{const p=f.root.position.clone();p.y+=h*f.s0;return p};
function lightning(a,b,w){const pts=[a.clone()];for(let i=1;i<9;i++){const k=i/9;pts.push(v3(lerp(a.x,b.x,k)+(Math.random()-.5)*.35,lerp(a.y,b.y,k)+(Math.random()-.5)*.35,lerp(a.z,b.z,k)+(Math.random()-.5)*.35))}pts.push(b.clone());
 const cv=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.1),g=new THREE.Group();
 g.add(new THREE.Mesh(new THREE.TubeGeometry(cv,40,w*.35,5),new THREE.MeshBasicMaterial({color:'#ffffff'})));
 g.add(new THREE.Mesh(new THREE.TubeGeometry(cv,40,w,6),new THREE.MeshBasicMaterial({color:'#7fc4ff',transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false})));
 scene.add(g);return g}
function arcTo(o,a,b,h,ms,orient){const up=v3(0,0,1),d=new THREE.Vector3();return tw(ms,k=>{o.position.lerpVectors(a,b,k);o.position.y+=h*4*k*(1-k);if(orient){d.set(b.x-a.x,(b.y-a.y)+h*4*(1-2*k),b.z-a.z).normalize();o.quaternion.setFromUnitVectors(up,d)}},EA.lin)}
function arrowMesh(A){const g=new THREE.Group();M(cyl(.008,.008,.5,6),mat('#6b4220','wood'),0,0,0,g).rotation.x=Math.PI/2;const h=M(cone(.022,.07,8),mat('#dfe5ee','metal'),0,0,.28,g);h.rotation.x=Math.PI/2;
 for(let i=0;i<3;i++){const f=M(box(.004,.04,.08),mat(A.cloth2),0,0,-.22,g);f.rotation.z=i*Math.PI*2/3}return g}
function impactSnd(A,V,t){const r=()=>.9+Math.random()*.2;
 if(V.t=='R'){smp(rnd(['stone1','stone2']),1,.8);smp(rnd(V.army=='norse'?['wood1','wood2','wood3']:['stone1','stone2']),.8,.6,.08);smp('thud',.7,.6);return}
 if(t=='Q'){smp('glass',.55,r());smp(rnd(['metal1','metal2','metal3']),.6,r())}
 else if(t=='K'||t=='R'){smp(rnd(['punch1','punch2']),.9,.8);smp('thud',.7)}
 else smp(rnd(['clang1','clang2','clang3']),.7,r());
 if(V.army=='norse')smp(rnd(['wood1','wood2','wood3']),.85,r());
 else if(V.army=='roman'||V.t=='K')smp(rnd(['plate1','plate2']),.85,r());
 else smp(rnd(['metal1','metal2','metal3']),.8,r());
 smp(rnd(['soft1','soft2']),.6,.9,.12)}
