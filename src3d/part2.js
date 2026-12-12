/* ---------- recorded sounds (Kenney RPG Audio, CC0) ---------- */
const SNL=['step1','step2','step3','step4','step5','step6','chop','slice1','slice2','draw1','draw2','clang1','clang2','clang3','click','latch','creak','cloth1','cloth2','thud','metal1','metal2','metal3','wood1','wood2','wood3','plate1','plate2','stone1','stone2','punch1','punch2','soft1','soft2','bell','glass','mstep1','mstep2','mstep3','mstep4','mstep5'];
const SN={};let sndLoading=false,SKIP=false;
function loadSnd(){const a=AC();if(!a||sndLoading)return;sndLoading=true;for(const n of SNL)fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{SN[n]=buf}).catch(()=>{})}
function smp(n,vol=.6,rate=1,dl=0){if(SKIP)return;const a=AC();if(!a)return;loadSnd();if(!SN[n])return;const s=a.createBufferSource(),g=a.createGain();s.buffer=SN[n];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(master);s.start(a.currentTime+dl)}
const rnd=a=>a[Math.random()*a.length|0];
const STEPS=['step1','step2','step3','step4','step5','step6'];
function footstep(f){if(f.t=='N'){if(!SKIP&&!muted){tone(140,0,.07,'sine',.32,60);tone(120,.06,.07,'sine',.26,55)}smp(rnd(STEPS),.25,1.6)}
 else if(f.t=='R'){if(!SKIP&&!muted){tone(140,0,.07,'sine',.28,60);tone(120,.06,.07,'sine',.22,55)}smp(rnd(['wood1','wood2','wood3']),.14,.6+Math.random()*.1)}
 else{smp(rnd(STEPS),f.t=='K'?.5:.32,(f.t=='K'?.8:1)+Math.random()*.12);if(f.t=='K'||f.t=='Q'||f.t=='B')smp(rnd(['mstep1','mstep2','mstep3','mstep4','mstep5']),.22,.9+Math.random()*.15)}}
/* ---------- tweens (tap to skip finishes them all at once) ---------- */
const TW=new Set();let skipFn=null;
const EA={lin:k=>k,io:k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,out:k=>1-Math.pow(1-k,3),in:k=>k*k*k};
function tw(ms,fn,e=EA.io){return new Promise(res=>{if(SKIP){fn(e(1));res();return}TW.add({t:0,d:Math.max(1,ms)/1000,fn,e,res})})}
const W=ms=>SKIP?Promise.resolve():new Promise(r=>TW.add({t:0,d:ms/1000,fn:()=>{},e:EA.lin,res:r}));
function skipAll(){SKIP=true;for(const t of [...TW]){TW.delete(t);try{t.fn(t.e(1))}catch(e){}t.res()}}
const lerp=(a,b,k)=>a+(b-a)*k;
/* ---------- effects ---------- */
const FX=[];let camShake=0;
function addFX(o,opt){if(!o.parent)scene.add(o);FX.push(Object.assign({o,v:new THREE.Vector3(),age:0,life:1,g:0},opt))}
function spr(tex,color,size,add=true,op=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color,transparent:true,opacity:op,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.scale.setScalar(size);s.renderOrder=5;return s}
function sparks(p,n,color='#ffd36a',spd=3){for(let i=0;i<n;i++){const hot=i%3==0,s=spr(GLOW,hot?'#fff6d8':color,(hot?.05:.08)+Math.random()*.08);s.position.copy(p);addFX(s,{v:new THREE.Vector3((Math.random()-.5)*2*spd,Math.random()*spd*1.2,(Math.random()-.5)*2*spd),g:7,life:.45+Math.random()*.4,fade:1,own:1})}
 /* slow embers drifting up after the burst */
 for(let i=0;i<Math.ceil(n/3);i++){const e=spr(GLOW,rnd(['#ffb04a','#ff7a3a',color]),.04+Math.random()*.04);e.position.copy(p);addFX(e,{v:new THREE.Vector3((Math.random()-.5)*.8,.4+Math.random()*.9,(Math.random()-.5)*.8),g:-.3,life:.9+Math.random()*.8,fade:1,own:1})}}
function flashAt(p,color,size){const s=spr(GLOW,color,size*.3);s.position.copy(p);addFX(s,{life:.35,grow:size,fade:1,own:1});const h=spr(GLOW,color,size*.5,true,.45);h.position.copy(p);addFX(h,{life:.6,grow:size*1.7,fade:1,own:1});const w=spr(GLOW,'#ffffff',size*.12);w.position.copy(p);addFX(w,{life:.18,grow:size*.45,fade:1,own:1});const l=new THREE.PointLight(color,30,6,1.6);l.position.copy(p);scene.add(l);tw(500,k=>l.intensity=30*(1-k),EA.out).then(()=>scene.remove(l))}
function ringAt(p,color,size=2.4){const m=new THREE.Mesh(G('ring',()=>new THREE.RingGeometry(.42,.5,40).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(p.x,.03,p.z);m.scale.setScalar(.2);addFX(m,{life:.6,grow:size,fade:1,own:1});
 /* second, wider shockwave and a brief glow on the ground */
 tw(110,()=>{}).then(()=>{const r2=new THREE.Mesh(m.geometry,m.material.clone());r2.position.copy(m.position);r2.scale.setScalar(.3);addFX(r2,{life:.75,grow:size*1.45,fade:1,own:1})});
 const gd=new THREE.Mesh(G('gpl',()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:GLOW,color,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));gd.position.set(p.x,.025,p.z);gd.scale.setScalar(.4);addFX(gd,{life:.5,grow:size*.9,fade:1,own:1})}
function smokeAt(p,n,color='#cfc8bc',up=.5,spread=.4,size=.5){for(let i=0;i<n;i++){const s=spr(SMOKE,color,size*(.6+Math.random()*.5),false,.75);s.position.set(p.x+(Math.random()-.5)*spread,p.y+Math.random()*.15,p.z+(Math.random()-.5)*spread);addFX(s,{v:new THREE.Vector3((Math.random()-.5)*.5,up*(.5+Math.random()),(Math.random()-.5)*.5),life:1.1+Math.random()*.7,grow:size*2.2,fade:1,own:1})}}
const shake=a=>camShake=Math.max(camShake,a);
const DEBRIS=[];
function clearDebris(){for(const d of DEBRIS)scene.remove(d);DEBRIS.length=0;for(let i=FX.length-1;i>=0;i--)if(FX[i].stay){scene.remove(FX[i].o);FX.splice(i,1)}}
function shatter(f,dir){if(f.mix&&f.acts.death)hdDie(f);
 /* a still (unanimated) model tumbles away whole: its parts are clothes and body, so splitting it would undress it */
 if(f.hdStill){const m=f.hdStill;f.hdStill=null;scene.attach(m);addFX(m,{v:new THREE.Vector3(dir.x*2.2,2.6,dir.z*2.2),g:9.5,life:1.6,bounce:.02,spin:new THREE.Vector3((Math.random()-.5)*6,(Math.random()-.5)*4,(Math.random()-.5)*6),shrink:1,s0:m.scale.clone()})}
 const ms=[];if(f.blob){f.blob.removeFromParent();f.blob=null}f.root.updateMatrixWorld(true);f.root.traverse(o=>{if(o.isMesh&&o.visible)ms.push(o)});
 const keep=new Set(ms.slice().sort(()=>Math.random()-.5).slice(0,5));
 for(const m of ms){scene.attach(m);const st=keep.has(m);addFX(m,{stay:st,v:new THREE.Vector3(dir.x*(1+Math.random()*2.2)+(Math.random()-.5)*2.6,1.4+Math.random()*2.6,dir.z*(1+Math.random()*2.2)+(Math.random()-.5)*2.6),g:9.5,life:1.5+Math.random()*.6,bounce:.02,spin:new THREE.Vector3((Math.random()-.5)*16,(Math.random()-.5)*16,(Math.random()-.5)*16),shrink:!st,s0:m.scale.clone()})}
 scene.remove(f.root)}
function stepFX(dt){for(let i=FX.length-1;i>=0;i--){const x=FX[i],o=x.o;x.age+=dt;const k=Math.min(1,x.age/x.life);
  if(x.g)x.v.y-=x.g*dt;o.position.addScaledVector(x.v,dt);
  if(x.bounce!=null&&o.position.y<x.bounce){o.position.y=x.bounce;x.v.y=Math.abs(x.v.y)*.3;x.v.x*=.55;x.v.z*=.55;if(x.spin)x.spin.multiplyScalar(.5)}
  if(x.spin){o.rotation.x+=x.spin.x*dt;o.rotation.y+=x.spin.y*dt;o.rotation.z+=x.spin.z*dt}
  if(x.grow)o.scale.setScalar(lerp(x.s1||(x.s1=o.scale.x),x.grow,EA.out(k)));
  if(x.fade&&o.material)o.material.opacity=(x.op0??(x.op0=o.material.opacity))*(1-k);
  if(x.shrink&&k>.72)o.scale.copy(x.s0).multiplyScalar(Math.max(.001,1-(k-.72)/.28));
  if(k>=1){if(x.stay){o.castShadow=false;o.position.y=Math.max(.02,o.position.y);DEBRIS.push(o);if(DEBRIS.length>60)scene.remove(DEBRIS.shift());FX.splice(i,1);continue}
   scene.remove(o);if(x.own&&o.material)o.material.dispose();FX.splice(i,1)}}}
/* ---------- figures on the board ---------- */
const sqPos=s=>new THREE.Vector3((s&7)-3.5,0,(s>>3)-3.5);
const homeRot=c=>c=='w'?Math.PI:0;
let figs={};
function makeFig(p,sq){const c=p[0],k=H[c],t=p[1],A=ARMIES[k],b=BUILD[t](A,k);
 /* realistic model: the code figure stays (hidden) so every recipe keeps its rig; the model rides on R.body */
 const hd=HDG[k+':'+t];let hdm=null;if(hd){b.root.traverse(o=>{if(o.isMesh)o.visible=false});hdm=SkeletonUtils.clone(hd);b.R.body.add(hdm);
  /* hand the code figure's own sword and shield to the model's bones, so recipes that touch R.propR / R.shield still work */
  const pr=HDM[k+':'+t].props;if(pr){b.root.scale.setScalar(b.sc*1.5);b.root.updateMatrixWorld(true);const rs=b.root.getWorldScale(new THREE.Vector3()).x;
   for(const [key,obj] of [['R',b.R.propR],['sh',b.R.shield]]){const q=pr[key],bone=q&&obj&&hdm.getObjectByName(q.bone);if(!bone)continue;
    const hold=new THREE.Group();bone.add(hold);hold.scale.setScalar(rs/bone.getWorldScale(new THREE.Vector3()).x);if(q.at)hold.position.set(...q.at);
    hold.add(obj);obj.position.set(...q.pos);obj.rotation.set(...q.rot);obj.traverse(o=>{if(o.isMesh)o.visible=true})}}}
 const f={p,c,t,army:k,sq,root:b.root,R:b.R,Hs:b.Hs,ph:Math.random()*20,walk:0,s0:b.sc*1.5};
 f.meshes=[];b.root.scale.setScalar(f.s0);b.root.userData.fig=f;b.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;f.meshes.push(o)}});
 /* soft contact shadow under the base; kept on the floor in the render loop */
 const bl=new THREE.Mesh(BLOBG,BLOBM);bl.renderOrder=1;if(t=='R'||t=='N')bl.scale.set(1,1,1.5);b.root.add(bl);f.blob=bl;
 /* animated models get their own mixer: idle/walk/attack/victory follow the game, death plays when captured */
 if(hdm&&!HDA[k+':'+t].length)f.hdStill=hdm;
 if(hdm&&HDA[k+':'+t].length){hdm.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false});f.hd=hdm;f.mix=new THREE.AnimationMixer(hdm);f.acts={};for(const c of HDA[k+':'+t])f.acts[c.name]=f.mix.clipAction(c);f.cur=null}
 b.root.position.copy(sqPos(sq));b.root.rotation.y=homeRot(c);scene.add(b.root);return f}
const BLOBG=new THREE.PlaneGeometry(.62,.62).rotateX(-Math.PI/2),BLOBM=new THREE.MeshBasicMaterial({map:radTex([[0,'rgba(0,0,0,.5)'],[.55,'rgba(0,0,0,.22)'],[1,'rgba(0,0,0,0)']]),transparent:true,depthWrite:false});
/* realistic models, test only: ?hd=1 swaps these in once loaded. h = height in figure units, rot = turn to face forward, by = credit line
   shortcut: one model per army+piece, add entries here as more models arrive */
const HDM={'greek:P':{url:'models/greek_pawn_anim.glb',h:.82,rot:0,/* no finger bones and the palm faces back, so the spear is aimed (measured) to point forward and a little up at rest and in the stab */
  props:{R:{bone:'mixamorigRightHand',at:[0,.09,.03],pos:[0,0,0],rot:[1.235,.149,.21]},sh:{bone:'mixamorigLeftForeArm',at:[0,.12,-.07],pos:[0,0,0],rot:[0,Math.PI,0]}},by:'Hoplite Warrior by Casey DeDore, CC BY 4.0 (recoloured; animations: Mixamo)',src:'https://sketchfab.com/3d-models/hoplite-warrior-62d5291dd0454cb28a29a37056a59013'},
 'aztec:P':{url:'models/aztec_pawn_anim.glb',h:1,rot:0,by:'Jaguar Warrior of the Temple by Ognomdrol, CC BY 4.0 (animations: Mixamo)',src:'https://sketchfab.com/3d-models/jaguar-warrior-of-the-temple-b11887dcc58942b3a329bbbbd6863ed9'},
 'aztec:B':{url:'models/aztec_bishop_anim.glb',h:1,rot:0,by:'Aztec Eagle Knight by Pigcraft, CC BY 4.0 (recoloured, head turned; animations: Mixamo)',src:'https://sketchfab.com/3d-models/aztec-eagle-knight-7c09cd90834d4f7c95568a18d76c05a9'},
 'roman:P':{url:'models/roman_pawn.glb',h:.82,rot:0,/* at = bone units. Sword: inside the curled fingers (fingers run +Y, curl to +Z, index finger on +X), blade out past the index finger.
     Shield: forearm runs +Y and the body lies toward +Z, so it sits on the -Z side facing out */
  props:{R:{bone:'mixamorigRightHand',at:[0,.15,.03],pos:[0,0,0],rot:[0,0,-Math.PI/2]},sh:{bone:'mixamorigLeftForeArm',at:[0,.12,-.065],pos:[0,0,0],rot:[0,Math.PI,0]}},by:'Roman Centurion Soldier by matoutou, CC BY 4.0 (animations: Mixamo)',src:'https://sketchfab.com/3d-models/roman-centurion-soldier-12a71507d7c94d2682ec7d5c74407a32'}},HDG={},HDA={},HD=/[?&]hd=1/.test(location.search);
if(HD){const ld=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const key in HDM){const d=HDM[key];ld.load(d.url,g=>{const o=g.scene,b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),w=new THREE.Group();
  o.position.set(-c.x,-b.min.y,-c.z);w.add(o);w.scale.setScalar(d.h/(b.max.y-b.min.y));w.rotation.y=d.rot;HDG[key]=w;HDA[key]=g.animations;
  const swap=()=>{if(busy)return setTimeout(swap,400);for(const q in figs){const f=figs[q];if(f.army+':'+f.t==key){removeFig(f);delete figs[q]}}syncFigs()};swap();
  const cr=document.querySelector('.hint');if(cr){const a=document.createElement('a');a.href=d.src;a.target='_blank';a.rel='noopener';a.textContent=d.by;cr.append(' Model: ',a,'.')}},undefined,e=>console.error('hd model',key,e))}}
/* pick the clip that matches what the figure is doing; crossfade on change */
function hdTick(f,dt){const an=f.anim,want=f.walk?((an=='attack'||an=='charge')&&f.acts.run?'run':'walk'):(an=='charge'?'idle':an||'idle'),a=f.acts[want]; /* charging at an enemy runs; the attack plays once he stands in front of it */
 if(a&&f.cur!==want){a.reset().setEffectiveWeight(1).fadeIn(.2).play();if(f.acts[f.cur])f.acts[f.cur].fadeOut(.2);f.cur=want}f.mix.update(dt)}
/* a captured animated figure falls over where it stood instead of shattering, then sinks away */
const CORPSES=[];
function hdDie(f){const m=f.hd;scene.attach(m);m.traverse(o=>{if(o.isMesh)o.visible=true});f.mix.stopAllAction();
 const a=f.acts.death;a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=1.5;a.reset().play();f.hd=null;
 const cp={m,mix:f.mix,age:0};CORPSES.push(cp);
 const y0=m.position.y;tw(3200,()=>{}).then(()=>tw(700,k=>m.position.y=y0-.4*k)).then(()=>{scene.remove(m);CORPSES.splice(CORPSES.indexOf(cp),1)})}
function removeFig(f){scene.remove(f.root);if(f.R.gem)f.R.gem.material.dispose()}
function syncFigs(){for(let s=0;s<64;s++){const p=S.b[s],f=figs[s];if(f&&(f.p!==p||f.army!==H[f.c])){removeFig(f);delete figs[s]}if(p&&!figs[s])figs[s]=makeFig(p,s)}
 for(const s in figs){const f=figs[s],q=sqPos(+s);f.sq=+s;f.root.position.set(q.x,0,q.z);f.root.rotation.set(0,homeRot(f.c),0);f.root.scale.setScalar(f.s0);f.walk=0;f.lockR=f.lockL=0;pose(f,0,0);restArms(f,1)}}
/* ---------- safeguard: the figures on the board must always match the game ---------- */
const SQN=s=>'abcdefgh'[s&7]+(8-(s>>3));
function checkBoard(where,fix=true){const bad=[];
 for(let s=0;s<64;s++){const p=S.b[s],f=figs[s];if(!p&&!f)continue;
  if(!p||!f||f.p!==p){bad.push(`${SQN(s)}: game has ${p||'nothing'}, board shows ${f?f.p:'nothing'}`);continue}
  const q=sqPos(s),d=Math.hypot(f.root.position.x-q.x,f.root.position.z-q.z);
  if(d>.1||f.sq!==s)bad.push(`${SQN(s)}: ${p} is drawn ${d.toFixed(2)} squares away from its square`)}
 const live=new Set(Object.values(figs).map(f=>f.root));
 for(const o of scene.children)if(o.userData.fig&&!live.has(o))bad.push(`a stray ${o.userData.fig.p} figure is still on the board`);
 if(bad.length){console.warn(`Board check after ${where}: `+bad.join(' | '));
  if(fix){for(const o of[...scene.children])if(o.userData.fig&&!live.has(o))scene.remove(o);syncFigs()}}
 return bad}
let chkT=0;
function settle(where){if(busy)return;checkBoard(where);clearTimeout(chkT);const n=moves.length;chkT=setTimeout(()=>{if(!busy&&moves.length==n)checkBoard(where+' (a moment later)')},2600)}
function restArms(f,k){const R=f.R;for(const s of['L','R']){if(R['sh'+s])R['sh'+s].rotation.x=lerp(R['sh'+s].rotation.x,R.rest['sh'+s]||0,k);if(R['el'+s])R['el'+s].rotation.x=lerp(R['el'+s].rotation.x,R.rest['el'+s]||0,k)}for(const s of['L','R'])if(R['sh'+s]&&R.rest['z'+s]!=null)R['sh'+s].rotation.z=lerp(R['sh'+s].rotation.z,R.rest['z'+s],k);
 if(R.torso){R.torso.rotation.x=lerp(R.torso.rotation.x,0,k);R.torso.rotation.y=lerp(R.torso.rotation.y,0,k)}if(R.body&&f.t=='R'){R.body.rotation.x=lerp(R.body.rotation.x,0,k);R.body.rotation.z=lerp(R.body.rotation.z,0,k)}}
/* walking pose: legs stride, arms swing, body bobs; horses gallop, towers waddle */
function pose(f,ph,a){const R=f.R,s=Math.sin(ph);
 if(f.Hs){const H2=f.Hs;H2.legs.forEach(L=>{const o=(L.front?0:2.3)+(L.x>0?.45:0);L.up.rotation.x=Math.sin(ph+o)*.6*a;L.kn.rotation.x=Math.max(0,-Math.cos(ph+o))*.95*a});if(H2.wheels)for(const w of H2.wheels)w.rotation.x=ph*1.3;if(H2.oars)for(const{o,s}of H2.oars){o.rotation.y=-s*Math.sin(ph)*.6*a;o.rotation.z=s*Math.max(0,Math.cos(ph))*.25*a}
  H2.body.rotation.x=Math.sin(ph)*.07*a;H2.body.position.y=Math.abs(Math.sin(ph))*.05*a;if(R.body)R.body.position.y=Math.abs(Math.cos(ph))*.03*a;return}
 if(f.t=='R'){R.body.rotation.z=s*.13*a;R.body.position.y=Math.abs(s)*.08*a;return}
 if(R.hipL){R.hipL.rotation.x=s*.6*a;R.hipR.rotation.x=-s*.6*a;R.knL.rotation.x=Math.max(0,Math.sin(ph-1.3))*.9*a;R.knR.rotation.x=Math.max(0,Math.sin(ph-1.3+Math.PI))*.9*a}
 if(R.skirt){R.skirt.rotation.x=Math.sin(ph*2)*.04*a;R.skirt.rotation.z=s*.05*a}
 R.body.position.y=Math.abs(Math.cos(ph))*.025*a;R.body.rotation.z=s*.035*a;
 if(!f.lockR&&R.shR)R.shR.rotation.x=(R.rest.shR||0)+s*.35*a;if(!f.lockL&&R.shL&&!R.shield)R.shL.rotation.x=(R.rest.shL||0)-s*.35*a;
 if(R.cape)R.cape.rotation.x=(.1+Math.abs(s)*.1)*a}
function idle(f,t){const R=f.R,ph=f.ph+t;
 if(R.torso)R.torso.scale.y=1+Math.sin(ph*2.2)*.012;
 if(R.head&&!f.walk)R.head.rotation.y=Math.sin(ph*.37)*.3*Math.max(0,Math.sin(ph*.13));
 if(R.cape&&!f.walk)R.cape.rotation.x=.04+Math.sin(ph*1.3)*.03;
 if(f.Hs){const H2=f.Hs;H2.tail.rotation.z=Math.sin(ph*2.7)*.3;if(H2.wings)H2.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(.25+Math.sin(ph*(f.walk?11:1.6))*(f.walk?.55:.12)));if(!f.walk)H2.neck.rotation.x=.55+Math.sin(ph*.9)*.05}
 if(R.gem&&!f.gemBoost)R.gem.material.emissiveIntensity=1.1+Math.sin(ph*3)*.4}
function turnTo(f,ang,ms=230){const a0=f.root.rotation.y;let d=((ang-a0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(Math.abs(d)<.02)return Promise.resolve();return tw(ms*Math.min(1,Math.abs(d)/1.6+.3),k=>f.root.rotation.y=a0+d*k)}
const faceAng=(dx,dz)=>Math.atan2(dx,dz);
async function walkTo(f,x,z,o={}){const x0=f.root.position.x,z0=f.root.position.z,y0=f.root.position.y,dx=x-x0,dz=z-z0,d=Math.hypot(dx,dz);if(d<.02)return;
 await turnTo(f,faceAng(dx,dz));
 const t=f.t,sp=(o.fast?1.6:1)*(t=='N'?2.4:t=='K'?1.15:t=='R'?1.25:t=='Q'?1.5:1.45),dur=Math.min(2400,d/sp*1000),stride=t=='N'?.75:t=='R'?.5:.42,cyc=d/stride*Math.PI*2,hop=o.hop||0;
 let st=0;f.walk=1;
 await tw(dur,k=>{f.root.position.x=x0+dx*k;f.root.position.z=z0+dz*k;f.root.position.y=y0+hop*4*k*(1-k);const ph=k*cyc;pose(f,ph,Math.min(1,k*6,(1-k)*6+.25));const n=Math.floor(ph/Math.PI);if(n>st){st=n;footstep(f)}},EA.lin);
 f.walk=0;pose(f,0,0)}
/* ---------- highlights ---------- */
const HL=new THREE.Group();scene.add(HL);
const PLN=new THREE.PlaneGeometry(.98,.98).rotateX(-Math.PI/2),DOT=new THREE.CircleGeometry(.15,28).rotateX(-Math.PI/2),RNG=new THREE.RingGeometry(.37,.47,36).rotateX(-Math.PI/2);
const hm=(c,o,add,map)=>new THREE.MeshBasicMaterial({map,color:c,transparent:true,opacity:o,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
/* square highlight: bright glowing border fading into a soft inner halo */
const FRAMETEX=canvasTex(128,128,g=>{g.fillStyle='rgba(255,255,255,.1)';g.fillRect(6,6,116,116);for(let i=0;i<24;i++){g.strokeStyle=`rgba(255,255,255,${Math.pow(1-i/24,1.8)*.55})`;g.lineWidth=2;g.strokeRect(5+i,5+i,118-2*i,118-2*i)}g.strokeStyle='rgba(255,255,255,1)';g.lineWidth=3;g.strokeRect(5,5,118,118)}),hf=(c,o)=>hm(c,o,1,FRAMETEX);
const HM={last:hf('#f5d76e',.45),sel:hf('#ffd24a',1),bad:hf('#ff3a2a',1),dot:hm('#ffe7a0',.9,1,GLOW),capF:hf('#ff3a1f',.7),cap:hm('#ff3a1f',.9,1),thr:hm('#ff3b2f',.95,1),chk:new THREE.MeshBasicMaterial({map:GLOW,color:'#ff2a1a',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})};
const XG=new THREE.BoxGeometry(.7,.01,.1);
let thrRings=[],dotRings=[],chkMesh=null,hintMv=null;HM.hint=hf('#5cff8a',.9);HM.chkSq=hf('#ff2a1a',.9);const DOTP=new THREE.PlaneGeometry(.44,.44).rotateX(-Math.PI/2);
function hl(geo,mt,s,y=.006){const o=new THREE.Mesh(geo,mt);const q=sqPos(s);o.position.set(q.x,y,q.z);o.renderOrder=2;HL.add(o);return o}
function drawHL(){HL.clear();thrRings=[];dotRings=[];chkMesh=null;const chk=inCheck(S,S.turn)?S.b.indexOf(S.turn+'K'):-1;
 if(last){hl(PLN,HM.last,last.from);hl(PLN,HM.last,last.to)}
 if(sel>=0)hl(PLN,HM.sel,sel,.007);
 for(const m of targets){if(m.cap)hl(PLN,HM.capF,m.to,.008);dotRings.push(hl(m.cap?RNG:DOTP,m.cap?HM.cap:HM.dot,m.to,.009))}
 if(chk>=0&&!over){chkMesh=hl(PLN,HM.chk,chk,.008);chkMesh.scale.setScalar(1.5);hl(PLN,HM.chkSq,chk,.0075)}
 if(hintMv){hl(PLN,HM.hint,hintMv.from,.009);thrRings.push(hl(RNG,HM.hint,hintMv.to,.011))}
 if(bad){hl(PLN,HM.bad,bad.to,.01);for(const r of[.8,-.8]){const x=hl(XG,hm('#ffffff',.95),bad.to,.012);x.rotation.y=r}bad.att.forEach(a=>thrRings.push(hl(RNG,HM.thr,a,.011)))}}
/* ---------- camera ---------- */
const camBase=new THREE.Vector3(),camLook=new THREE.Vector3();let camSide=1,topView=false;
function fit(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 const el=(topView?80:54)*Math.PI/180,dir=new THREE.Vector3(0,Math.sin(el),Math.cos(el)*camSide);camLook.set(0,0,(topView?.05:.25)*camSide);let D=15;
 const E=topView?4.25:4.6,pts=[[-E,0,-E],[E,0,-E],[-E,0,E],[E,0,E],[-3.6,1.1,-3.6*camSide],[3.6,1.1,-3.6*camSide]].map(p=>new THREE.Vector3(...p));
 for(let i=0;i<8;i++){camera.position.copy(camLook).addScaledVector(dir,D);camera.lookAt(camLook);camera.updateMatrixWorld();let mx=0;for(const p of pts){const v=p.clone().project(camera);mx=Math.max(mx,Math.abs(v.x),Math.abs(v.y))}D*=Math.pow(mx/.97,.9)}
 camBase.copy(camera.position)}
addEventListener('resize',fit);new ResizeObserver(fit).observe(view);
/* ---------- render loop ---------- */
const clock=new THREE.Clock();let PAUSED=false,tt=0,FLARE=0;
function loop(){requestAnimationFrame(loop);const dt=PAUSED?(clock.getDelta(),0):Math.min(.05,clock.getDelta());tt+=dt;const t=tt;
 for(const x of [...TW]){x.t+=dt;const k=Math.min(1,x.t/x.d);try{x.fn(x.e(k))}catch(e){console.error(e)}if(k>=1){TW.delete(x);x.res()}}
 stepFX(dt);for(const c of CORPSES)c.mix.update(dt);for(const s in figs){const f=figs[s];idle(f,t);if(f.mix&&f.hd)hdTick(f,dt);if(f.blob)f.blob.position.y=(.004-f.root.position.y)/(f.root.scale.y||1)}
 FLARE=Math.max(0,FLARE-dt*.35);const fl=1+FLARE*2.2;for(const F of FIRES){const n=Math.sin(t*9+F.ph)*.5+Math.sin(t*23+F.ph*2)*.3;F.fs.scale.set((.7+n*.08)*fl,(.95+n*.14)*fl*1.2,1);F.fc.scale.set((.32+n*.04)*fl,(.42+n*.06)*fl,1);F.tg.forEach((s,i)=>{const m=Math.sin(t*(13+i*5)+F.ph*3+i);s.position.x=m*.06*(i?1:-1);s.scale.set((.26+m*.04)*fl,(.55+m*.18)*fl,1)});F.pl.intensity=(6+n*1.6)*(1+FLARE*4)}
 if(FLARE>.2&&Math.random()<dt*30){const F=rnd(FIRES),e=spr(GLOW,rnd(['#ffb04a','#ffd36a','#ff7a3a']),.1);e.position.copy(F.fs.getWorldPosition(new THREE.Vector3()));addFX(e,{v:new THREE.Vector3((Math.random()-.5)*1.4,1.5+Math.random()*2,(Math.random()-.5)*1.4),g:1,life:1.2,fade:1,own:1})}
 if(chkMesh){const q=.5+.5*Math.sin(t*6);chkMesh.scale.setScalar(1.25+.4*q);HM.chk.opacity=.55+.45*q}
 if(Math.random()<dt*3){const F=rnd(FIRES),e=spr(GLOW,'#ffb04a',.06);e.position.copy(F.fs.getWorldPosition(new THREE.Vector3()));addFX(e,{v:new THREE.Vector3((Math.random()-.5)*.3,.6+Math.random()*.6,(Math.random()-.5)*.3),life:1.6,fade:1,own:1})}
 const pu=.75+Math.sin(t*7)*.25;for(const r of thrRings)r.scale.setScalar(1+.08*Math.sin(t*7));HM.thr.opacity=pu;for(const r of dotRings)r.scale.setScalar(1+.06*Math.sin(t*4));
 camera.position.copy(camBase);camera.lookAt(camLook);if(camShake>.002){camera.position.x+=(Math.random()-.5)*camShake;camera.position.y+=(Math.random()-.5)*camShake;camShake*=Math.exp(-dt*7)}
 renderer.render(scene,camera);updOV()}
