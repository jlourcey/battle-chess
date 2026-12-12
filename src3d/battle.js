/* ---------- overlays on the board: health bars, speech bubbles, big announcements ---------- */
const OV=$('#ov'),OVL=new Set(),_v=new THREE.Vector3();
const topH=f=>f.t=='R'?(ARMIES[f.army].R&&ARMIES[f.army].R.boat?.78:.95):f.Hs?1.02:f.t=='K'?.9:.8;
function ovAdd(el,a){OV.appendChild(el);const o={el,a};OVL.add(o);updOV();return o}
function ovDel(o){if(!o)return;OVL.delete(o);o.el.remove()}
function updOV(){if(!OVL.size)return;const w=view.clientWidth,h=view.clientHeight;
 for(const o of OVL){const a=o.a;if(a.f){_v.copy(a.f.root.position);_v.y+=a.h*a.f.s0}else _v.copy(a.p);_v.project(camera);
  o.el.style.transform=`translate(${((_v.x+1)/2*w).toFixed(1)}px,${((1-_v.y)/2*h).toFixed(1)}px) translate(-50%,-100%)`}}
function hpBar(f){const el=document.createElement('div');el.className='hp';el.innerHTML='<i></i>';const o=ovAdd(el,{f,h:topH(f)});o.v=1;
 o.set=v=>{o.v=Math.max(0,Math.min(1,v));el.firstChild.style.width=(o.v*100)+'%';el.classList.toggle('lo',o.v<.35)};return o}
function say(a,text,ms=1500,cls=''){if(SKIP||!text)return null;const el=document.createElement('div');el.className='bub '+cls;el.textContent=text;const o=ovAdd(el,a);setTimeout(()=>ovDel(o),ms);return o}
function clearOV(){for(const o of[...OVL])ovDel(o)}
function announce(text,cls='',ms=1700){const a=$('#ann');a.innerHTML='';const s=document.createElement('span');s.className=cls;s.textContent=text;s.style.animationDuration=ms+'ms';a.appendChild(s);setTimeout(()=>s.remove(),ms+60)}
/* hit flash: swap a figure's materials for plain white for a blink */
const FLASHM=new THREE.MeshBasicMaterial({color:'#ffffff'});
function flashFig(f,ms=90){if(!f.meshes||SKIP)return;for(const m of f.meshes){if(!m.userData.om)m.userData.om=m.material;m.material=FLASHM}
 setTimeout(()=>{for(const m of f.meshes)if(m.userData.om){m.material=m.userData.om;delete m.userData.om}},ms)}
/* ---------- one battle = a context the moves share ---------- */
function mkCtx(m,A,V,vi){const p0=A.root.position.clone(),pv=sqPos(vi),dir=pv.clone().sub(p0);dir.y=0;const dist=dir.length();dir.normalize();
 const c={m,A,V,vi,R:A.R,VR:V.R,p0,pv,pe:sqPos(m.to),dir,dist,side:v3(dir.z,0,-dir.x),ang:faceAng(dir.x,dir.z),AR:ARMIES[A.army],hits:0,dead:false,
  so:g=>pv.clone().addScaledVector(dir,-g)};
 c.hit=(p=.3)=>hitV(c,p);c.kill=()=>killV(c);return c}
function hitV(c,p){if(c.dead)return;c.hits++;const V=c.V;flashFig(V);sparks(chestOf(V,.42),10,'#fff0b0',2.2);shake(.04);
 smp(rnd(['clang1','clang2','clang3']),.6,1+Math.random()*.2);smp(rnd(['soft1','soft2','punch1']),.45,1.1);
 if(c.vb)c.vb.set(Math.max(.12,c.vb.v-p*(.8+Math.random()*.5)));
 if(c.hits==1)counter(c)}
/* the defender swings back once, so the attacker's bar drains a little too */
function counter(c){const V=c.V,VR=c.VR,A=c.A;
 const strike=()=>{if(c.dead)return;flashFig(A);smp(rnd(['metal1','metal2','metal3']),.45,1.2);sparks(chestOf(A,.45),6,'#ffe0a0',1.5);if(c.ab)c.ab.set(c.ab.v-(.1+Math.random()*.2))};
 if(VR&&VR.shR){const a=VR.shR.rotation.x;V.lockR=1;tw(160,k=>VR.shR.rotation.x=lerp(a,-1.7,k),EA.out).then(()=>{strike();return tw(200,k=>VR.shR.rotation.x=lerp(-1.7,a,k))}).then(()=>V.lockR=0)}
 else if(VR&&VR.body)tw(240,k=>VR.body.rotation.x=-.15*Math.sin(k*Math.PI)).then(strike)}
async function killV(c){if(c.dead)return;c.dead=true;const V=c.V,A=c.A,pv=c.pv;
 sfx.boom();impactSnd(A,V,A.t);
 const ch=chestOf(V,.4);flashAt(ch,'#fff2c0',2.2);ringAt(pv,'#ffe08a');sparks(ch,26);smokeAt(pv,5,'#b8ad98',.35,.5,.45);shake(.22);
 if(c.vb){c.vb.set(0);const b=c.vb;setTimeout(()=>ovDel(b),650);c.vb=null}
 say({p:v3(pv.x,topH(V)*V.s0,pv.z)},rnd(ARMIES[V.army].say.def),1800,'def');
 shatter(V,c.dir)}
/* ---------- building blocks for moves ---------- */
const all=(...p)=>Promise.all(p);
const armTo=(R,s,sh,el,ms,e=EA.out)=>{const S0=R&&R['sh'+s],E0=R&&R['el'+s];if(!S0)return W(ms);const a=S0.rotation.x,b=E0.rotation.x;return tw(ms,k=>{S0.rotation.x=lerp(a,sh,k);if(el!=null)E0.rotation.x=lerp(b,el,k)},e)};
const armZ=(R,s,z,ms,e=EA.out)=>{const S0=R&&R['sh'+s];if(!S0)return W(ms);const a=S0.rotation.z;return tw(ms,k=>S0.rotation.z=lerp(a,z,k),e)};
const twist=(R,y,ms,e=EA.out)=>{if(!R.torso)return W(ms);const a=R.torso.rotation.y;return tw(ms,k=>R.torso.rotation.y=lerp(a,y,k),e)};
const lean=(R,x,ms,e=EA.out)=>{if(!R.torso)return W(ms);const a=R.torso.rotation.x;return tw(ms,k=>R.torso.rotation.x=lerp(a,x,k),e)};
const lunge=(c,d,ms,e=EA.out)=>{const a=c.A.root.position.clone();return tw(ms,k=>{c.A.root.position.x=a.x+c.dir.x*d*k;c.A.root.position.z=a.z+c.dir.z*d*k},e)};
const lock=c=>{c.A.lockR=c.A.lockL=1};
const slice=(r=1)=>smp(rnd(['slice1','slice2']),.75,r);
async function goNear(c,g=.62){const t=c.so(g);if(c.A.root.position.distanceTo(t)>.08)await walkTo(c.A,t.x,t.z);await turnTo(c.A,c.ang)}
async function sOver(c,s='R',o={}){const R=c.R,w=o.w||300,d=o.d||160;lock(c);smp(rnd(['draw1','draw2']),.45);
 await all(armTo(R,s,-2.8,-.25,w),lean(R,-.22,w));await W(o.p??70);slice(.95);
 await all(armTo(R,s,.35,-.1,d,EA.in),lean(R,.3,d,EA.in),lunge(c,o.l??.14,d,EA.in))}
async function sSide(c,s='R',o={}){const R=c.R,g=s=='R'?1:-1,w=o.w||240,d=o.d||150;lock(c);
 await all(armTo(R,s,-1.55,-.35,w),twist(R,.85*g,w));slice(1.1);
 await all(armTo(R,s,-1.25,-.05,d,EA.in),twist(R,-.85*g,d,EA.in),lunge(c,o.l??.1,d,EA.in))}
async function sThrust(c,s='R',o={}){const R=c.R,w=o.w||220,d=o.d||130;lock(c);
 await all(armTo(R,s,-.6,-1.7,w),lunge(c,-.07,w));slice(1.3);
 await all(armTo(R,s,-1.55,0,d,EA.in),lunge(c,o.l??.24,d,EA.in),lean(R,.15,d,EA.in))}
async function sBash(c){const R=c.R;smp('cloth1',.5);await all(lunge(c,-.08,170),lean(R,-.12,170));
 await all(lunge(c,.27,130,EA.in),lean(R,.22,130,EA.in));smp('thud',.7);smp(rnd(['wood1','wood2','plate1']),.7)}
async function sSpin(c,turns=2,o={}){const A=c.A,R=c.R,ms=o.ms||420*turns;lock(c);sfx.whoosh();
 await all(armTo(R,'R',-1.6,-.1,180),(R.wL||o.both)?armTo(R,'L',-1.6,-.1,180):W(180));
 const a=A.root.position.clone(),t=c.so(o.g??.5),r0=c.ang;let hit=0,sp=0;
 await tw(ms,k=>{A.root.rotation.y=r0+k*turns*Math.PI*2;A.root.position.lerpVectors(a,t,k);if(o.hits!==0&&!hit&&k>.55){hit=1;c.hit(.3)}const n=Math.floor(k*turns*2);if(n>sp){sp=n;if(!SKIP&&!muted)noise(0,.18,.25,2500,900)}},EA.io);A.root.rotation.y=r0}
async function leapTo(c,t,h,ms){const A=c.A,a=A.root.position.clone();await tw(ms,k=>{A.root.position.lerpVectors(a,t,k);A.root.position.y=a.y*(1-k)+h*4*k*(1-k)},EA.lin);A.root.position.y=0}
async function rear(c,a=.42,ms=380){const H2=c.A.Hs;if(!H2)return W(ms);sfx.neigh();await tw(ms,k=>H2.pivot.rotation.x=-a*Math.sin(k*Math.PI/2),EA.out)}
function unrear(c,ms=300){const H2=c.A.Hs;if(!H2)return;const a=H2.pivot.rotation.x;tw(ms,k=>H2.pivot.rotation.x=a*(1-k))}
function glowOn(c,col,side='R'){const p=c.R['prop'+side]||c.R['hn'+side];const g=spr(GLOW,col,.2);g.position.y=.35;p.add(g);const l=new THREE.PointLight(col,0,3,1.6);l.position.y=.3;p.add(l);
 tw(400,k=>{l.intensity=k*8;g.scale.setScalar(.2+k*.6)});return()=>{p.remove(g);p.remove(l);g.material.dispose()}}
async function raiseUp(c,col){lock(c);sfx.swell();const off=glowOn(c,col);await all(armTo(c.R,'R',-3.0,-.05,520),lean(c.R,-.12,520));return off}
async function cry(c){const A=c.A,R=c.R;lock(c);sfx.warcry();await all(armTo(R,'R',-2.9,-.3,260),armTo(R,'L',-2.9,-.3,260),lean(R,-.25,260));ringAt(A.root.position,c.AR.glow,2);shake(.07);
 const s0=A.s0;await tw(380,k=>A.root.scale.setScalar(s0*(1+.12*Math.sin(k*Math.PI))));await all(armTo(R,'L',R.rest.shL||0,R.rest.elL??0,200),lean(R,0,200))}
const hand=(c,s='R')=>{const h=c.R['hn'+s];return h?h.getWorldPosition(v3()):chestOf(c.A,.5)};
async function aimBow(c){const R=c.R;lock(c);smp('creak',.6);await all(armTo(R,'L',-1.45,0,380),armTo(R,'R',-1.5,-1.9,380),lean(R,.15,380))}
async function loose(c,off){const R=c.R;if(!SKIP&&!muted){tone(200,0,.25,'triangle',.25,95);noise(0,.18,.3,2600,700)}tw(240,k=>R.elR.rotation.x=lerp(-1.9,-1,k),EA.out);
 const a=hand(c,'L'),b=chestOf(c.V,.42);if(off)b.add(off);const ar=arrowMesh(c.AR);scene.add(ar);
 await arcTo(ar,a,b,Math.min(.9,.15+c.dist*.08),Math.min(520,180+c.dist*65),1);smp('chop',.9);addFX(ar,{life:.6,fade:0})}
async function aimGun(c,s='R'){lock(c);smp('latch',.6);await armTo(c.R,s,-1.5,0,300)}
async function bang(c,o={}){const R=c.R,s=o.s||'R',p=R['prop'+s]||R['hn'+s],tip=p.localToWorld(v3(0,o.big?.46:.24,0));
 o.big?sfx.blast():sfx.gun();flashAt(tip,'#ffcf6a',o.big?1.6:.9);smokeAt(tip,o.big?8:4,'#d8d4cc',.3,.2,o.big?.5:.32);shake(o.big?.12:.05);
 tw(200,k=>R['sh'+s].rotation.x=-1.5-.5*Math.sin(k*Math.PI));
 const b=chestOf(c.V,.42),n=o.big?7:1,ps=[];
 for(let i=0;i<n;i++){const t=spr(GLOW,'#ffe7a0',o.big?.12:.16),e=b.clone().add(n>1?v3((Math.random()-.5)*.35,(Math.random()-.5)*.35,(Math.random()-.5)*.35):v3(0,0,0));t.position.copy(tip);scene.add(t);
  ps.push(tw(o.big?160:110,k=>t.position.lerpVectors(tip,e,k),EA.lin).then(()=>{scene.remove(t);t.material.dispose()}))}
 await Promise.all(ps)}
async function rookSlide(c,t,ms,tilt=.2){const A=c.A,a=A.root.position.clone(),b=A.R.body;let st=0;
 await tw(ms,k=>{A.root.position.lerpVectors(a,t,k);b.rotation.x=tilt*Math.sin(Math.min(1,k*1.4)*Math.PI/2);const n=Math.floor(k*6);if(n>st){st=n;smp('thud',.3,.8)}},EA.in)}
async function wobble(c){sfx.rumble();const b=c.A.R.body;await tw(360,k=>b.rotation.z=Math.sin(k*Math.PI*6)*.05*(1-k))}
const grow=(o,ms=240)=>{o.scale.setScalar(.01);return tw(ms,k=>o.scale.setScalar(.01+k*.99),EA.out)};
const drop=(c,o,par)=>{c.after=()=>tw(260,k=>o.scale.setScalar(Math.max(.01,1-k)),EA.in).then(()=>par.remove(o))};
async function cannonShot(c,o={}){const A=c.A,R=c.R;await turnTo(A,c.ang);await wobble(c);
 const bar=Gp(R.body,0,o.y||.42,.2),bm=M(cyl(.06,.075,.5,14),mat('#2b2b33','metal'),0,0,.25,bar);bm.rotation.x=Math.PI/2;const rg=M(tor(.07,.018,Math.PI*2,16),mat(c.AR.trim,'gold'),0,0,.47,bar);
 M(sph(.08,12,8),mat('#2b2b33','metal'),0,0,0,bar);bar.scale.set(1,1,.01);smp('latch',.7);
 await tw(380,k=>bar.scale.z=Math.max(.01,k*1.05),EA.out);bar.rotation.x=-.12;await W(220);
 sfx.cannon();shake(.12);const tip=rg.getWorldPosition(v3());flashAt(tip,'#ffb04a',1.4);smokeAt(tip,o.recoil?11:6,'#d8d4cc',.4,.25,.45);
 if(o.recoil){const a=A.root.position.clone();tw(460,k=>{const q=Math.sin(Math.min(1,k*2.4)*Math.PI/2)*(1-k);A.root.position.copy(a).addScaledVector(c.dir,-.32*q)},EA.lin)}
 tw(380,k=>{bm.position.z=.25-.1*Math.sin(k*Math.PI);R.body.rotation.x=-.12*Math.sin(k*Math.PI)},EA.out);
 const ball=M(sph(.075,14,10),mat('#1c1c22','metal'));scene.add(ball);const b=chestOf(c.V,.4);
 if(!SKIP&&!muted)tone(1500,0,Math.min(.65,.25+c.dist*.06),'sine',.035,500);
 await arcTo(ball,tip,b,.4+c.dist*.1,Math.min(650,240+c.dist*70));scene.remove(ball);
 c.after=()=>tw(300,k=>bar.scale.z=Math.max(.01,1.05*(1-k)),EA.in).then(()=>R.body.remove(bar))}
/* a giant prop on top of a tower that swings forward onto the target (club or caber log) */
async function towerSwing(c,mk,gap,from,to,ms){const A=c.A,R=c.R;await turnTo(A,c.ang);const t=c.so(gap);if(A.root.position.distanceTo(t)>.1)await walkTo(A,t.x,t.z);await turnTo(A,c.ang);
 const piv=Gp(R.body,0,.84,0);mk(piv);piv.rotation.x=0;smp('creak',.7);await grow(piv,280);
 await tw(360,k=>piv.rotation.x=lerp(0,from,k),EA.out);await W(90);sfx.whoosh();
 await tw(ms,k=>piv.rotation.x=lerp(from,to,k),EA.in);shake(.14);drop(c,piv,R.body)}
/* ---------- the capture moves (each army's pieces point at one of these by name) ---------- */
/* animated models with a run clip charge in (run while walking up), then their own attack clip lands the blows */
async function hdCharge(c){c.A.anim='charge';await goNear(c,.6);c.A.anim='attack';const d=c.A.acts.attack.getClip().duration*1000;await W(d*.35);c.hit(.5);await W(d*.3);c.hit(.5);await W(d*.2)}
const RECIPES={
 /* the original mythic moves */
 arrowMount:async c=>{const A=c.A,R=c.R;await turnTo(A,c.ang);await rear(c);await aimBow(c);await W(150);await loose(c);unrear(c)},
 orb:async c=>{const A=c.A,R=c.R,AR=c.AR;A.lockR=1;await turnTo(A,c.ang);sfx.charge();A.gemBoost=1;const gm=R.gem.material,pl=new THREE.PointLight(AR.glow,0,3,1.6);R.gem.add(pl);
  await tw(600,k=>{R.shR.rotation.x=lerp(R.rest.shR||0,-2.3,k);gm.emissiveIntensity=1.3+k*5;pl.intensity=k*6},EA.out);
  const a=R.gem.getWorldPosition(v3()),b=chestOf(c.V,.42),orb=spr(GLOW,AR.glow,.5),core=spr(GLOW,'#ffffff',.22);orb.add(core);orb.position.copy(a);scene.add(orb);
  for(let i=0;i<10;i++){const s=spr(GLOW,AR.glow,.1);const q=a.clone().add(v3((Math.random()-.5)*.9,(Math.random()-.5)*.9,(Math.random()-.5)*.9));s.position.copy(q);scene.add(s);tw(450,k=>s.position.lerpVectors(q,a,k),EA.in).then(()=>{scene.remove(s);s.material.dispose()})}
  await W(450);sfx.zap();const trail=setInterval(()=>{const s=spr(GLOW,AR.glow,.22,true,.6);s.position.copy(orb.position);addFX(s,{life:.35,fade:1,own:1})},30);
  await arcTo(orb,a,b,.35,Math.min(600,200+c.dist*60));clearInterval(trail);scene.remove(orb);
  A.gemBoost=0;tw(400,k=>{pl.intensity=6*(1-k);gm.emissiveIntensity=6.3-5*k}).then(()=>R.gem.remove(pl))},
 cannon:c=>cannonShot(c),
 lightning:async c=>{const A=c.A,R=c.R;await turnTo(A,c.ang);sfx.swell();A.lockR=1;const halo=spr(GLOW,'#fff2b0',.2);halo.position.y=.7;A.root.add(halo);
  await tw(650,k=>{A.root.position.y=.35*k;R.shR.rotation.x=lerp(R.rest.shR||0,-2.4,k);halo.scale.setScalar(.2+k*1.4)},EA.out);
  for(let i=0;i<3;i++){sfx.zap();const a=R.hnR.getWorldPosition(v3()),b=chestOf(c.V,.42).add(v3((Math.random()-.5)*.25,(Math.random()-.5)*.25,(Math.random()-.5)*.25));const L=lightning(a,b,i==2?.05:.03);flashAt(b,'#bfe2ff',.8);if(i<2)c.hit(.25);await W(130);scene.remove(L);await W(90)}
  sfx.thunder();const sky=lightning(chestOf(c.V,.42).add(v3(.4,4,.2)),chestOf(c.V,.42),.06);await W(160);scene.remove(sky);
  tw(450,k=>{A.root.position.y=.35*(1-k);halo.scale.setScalar(1.6*(1-k)+.01)}).then(()=>A.root.remove(halo))},
 slam:async c=>{const A=c.A,R=c.R,mid=c.so(.62).addScaledVector(c.dir,-Math.min(.6,Math.max(0,c.dist-1.2)));if(c.dist>1.3)await walkTo(A,mid.x,mid.z);await turnTo(A,c.ang);
  for(let i=0;i<2;i++){sfx.stomp();smp('thud',.6,.7);shake(.06);await tw(260,k=>A.root.position.y=Math.sin(k*Math.PI)*.1)}
  sfx.whoosh();A.lockR=1;const s0=A.root.position.clone();
  await tw(560,k=>{A.root.position.lerpVectors(s0,c.pv,k);A.root.position.y=1.1*4*k*(1-k);A.root.rotation.x=-.25*Math.sin(k*Math.PI);R.shR.rotation.x=lerp(0,-2.6,Math.min(1,k*2))},EA.io);A.root.rotation.x=0},
 /* Greek, Roman, Egyptian, Norse foot soldiers */
 hoplite:async c=>{await goNear(c,.7);await sBash(c);c.hit();await sThrust(c)},
 bashStab:async c=>{await goNear(c,.6);await sBash(c);c.hit();await sThrust(c,'R',{l:.2})},
 khopesh:async c=>{await goNear(c,.6);await sSide(c);c.hit();await sOver(c)},
 berserk:async c=>{await goNear(c,.7);sfx.warcry();const red=spr(GLOW,'#ff3a2a',.2);red.position.y=.45;c.A.root.add(red);tw(300,k=>red.scale.setScalar(.2+k*.9));shake(.07);
  await sOver(c,'R',{w:240,d:140});c.hit(.35);await sOver(c,'R',{w:180,d:120});c.after=()=>{c.A.root.remove(red);red.material.dispose()}},
 /* Samurai */
 quickSlash:async c=>{await goNear(c,.6);await sSide(c,'R',{w:170,d:110});c.hit();await sSide(c,'R',{w:150,d:100})},
 leapCut:async c=>{const R=c.R;await turnTo(c.A,c.ang);await rear(c,.35,320);smp(rnd(['draw1','draw2']),.5);
  await all(leapTo(c,c.so(.78),.5,460),armTo(R,'R',-1.55,-.35,300),twist(R,.85,300));lock(c);unrear(c);slice(1.1);c.hit(.25);
  await all(armTo(R,'R',-1.25,-.05,150,EA.in),twist(R,-.85,150,EA.in));await W(120);await sOver(c,'R',{w:220,d:130,l:0})},
 naginataSpin:async c=>{await goNear(c,.8);await sSpin(c,2,{g:.6});await sOver(c)},
 shoulderCharge:async c=>{const A=c.A;await turnTo(A,c.ang);await wobble(c);await rookSlide(c,A.root.position.clone().addScaledVector(c.dir,-.18),220,-.12);sfx.whoosh();
  await rookSlide(c,c.so(.45),Math.min(700,220+c.dist*70),.3);shake(.12)},
 flurry:async c=>{await goNear(c,.6);for(let i=0;i<4;i++){await sSide(c,i%2&&c.R.wL?'L':'R',{w:120,d:90,l:.04});c.hit(.17)}await sOver(c,'R',{w:170,d:110})},
 ceremonial:async c=>{const R=c.R;await goNear(c,.72);lock(c);await lean(R,.45,420);await lean(R,0,300);const off=await raiseUp(c,'#ffd6e0');await W(320);slice(.9);
  await all(armTo(R,'R',.35,-.1,140,EA.in),lean(R,.3,140,EA.in),lunge(c,.2,140,EA.in));c.after=off},
 /* Medieval Knights */
 shieldBash:async c=>{await goNear(c,.62);await sBash(c);c.hit();await sOver(c)},
 cleave:async c=>{await goNear(c,.78);await sSide(c);c.hit();await rear(c,.3,280);await sOver(c,'R',{w:260,d:150,l:0});unrear(c)},
 maceFlash:async c=>{await goNear(c,.62);await sSide(c);c.hit();await sOver(c);flashAt(chestOf(c.V,.45),'#fff6c8',1.8);sfx.zap()},
 shieldWall:async c=>{const A=c.A,R=c.R;await turnTo(A,c.ang);const f=shieldFace(A.army),dm=mat(c.AR.metal,'metal'),wall=new THREE.Mesh(box(.62,.5,.04),[dm,dm,dm,dm,f,dm]);wall.castShadow=true;
  const g=Gp(R.body,0,.3,.36);g.add(wall);smp('latch',.7);await grow(g,260);await wobble(c);sfx.whoosh();await rookSlide(c,c.so(.5),Math.min(700,220+c.dist*70),.18);shake(.14);drop(c,g,R.body)},
 lanceCharge:async c=>{const A=c.A,R=c.R;await turnTo(A,c.ang);lock(c);await all(lunge(c,-.25,280),armTo(R,'R',-1.5,0,260));sfx.whoosh();
  const a=A.root.position.clone(),t=c.so(.42);await tw(Math.min(700,240+c.dist*70),k=>{A.root.position.lerpVectors(a,t,k);pose(A,k*16,1)},EA.in);pose(A,0,0);shake(.1)},
 glowFinisher:async c=>{const R=c.R;await goNear(c,.7);const off=await raiseUp(c,'#fff2b0');await W(260);slice(.9);
  await all(armTo(R,'R',.35,-.1,170,EA.in),lean(R,.3,170,EA.in),lunge(c,.18,170,EA.in));flashAt(chestOf(c.V,.5),'#fff6d0',1.8);c.after=off},
 /* Aztec */
 macuahuitl:async c=>{await goNear(c,.62);await sSide(c);c.hit();await sOver(c,'R',{w:320,d:170})},
 /* the Aztec chariot driver hurls two darts with an atlatl (spear-thrower) */
 atlatl:async c=>{const A=c.A,R=c.R;await turnTo(A,c.ang);
  for(let i=0;i<2;i++){const d=Gp(),sh=M(cyl(.008,.008,.42,6),mat('#7a5230','wood'),0,0,0,d);sh.rotation.x=Math.PI/2;M(cone(.022,.07,6),c.AR===ARMIES.aztec?mat('#16161c','shiny'):mat(c.AR===ARMIES.norse?'#9aa3ad':'#c08a3e','metal'),0,0,.24,d).rotation.x=Math.PI/2;for(const s of[1,-1])M(box(.004,.035,.07),mat(c.AR.plume,'shiny'),s*.012,0,-.19,d);
   const st=A.root.position.clone();st.y+=.45*A.s0;d.position.copy(st);scene.add(d);
   await armTo(R,'R',-2.8,-.3,220);armTo(R,'R',-.3,-.1,120);sfx.whoosh();
   const tg=chestOf(c.V,.35).add(v3((i-.5)*.1,0,0)),prev=st.clone(),ms=Math.min(560,240+c.dist*60);
   tw(ms,()=>{if(d.position.distanceTo(prev)>1e-4){d.lookAt(d.position.clone().multiplyScalar(2).sub(prev));prev.copy(d.position)}},EA.lin);
   await arcTo(d,st,tg,.3+c.dist*.06,ms);smp(rnd(['wood1','wood2']),.8);c.hit(.3);W(250).then(()=>scene.remove(d))}},
 /* the pirate in the rowboat lobs a flaming bottle that bursts into a fireball */
 fireBottle:async c=>{const A=c.A,R=c.R;await turnTo(A,c.ang);const g='#2f8a4a';
  const bt=Gp();M(cyl(.035,.04,.11,10),mat(g,'shiny'),0,0,0,bt);M(cyl(.013,.018,.06,8),mat(g,'shiny'),0,.08,0,bt);M(box(.02,.04,.02),mat('#e8e2d2'),0,.12,0,bt);const fl=spr(GLOW,'#ff8a2a',.16);fl.position.y=.15;bt.add(fl);
  const st=A.root.position.clone();st.y+=.42*A.s0;bt.position.copy(st);scene.add(bt);smp('click',.5);
  await armTo(R,'R',-2.6,-.4,260);await W(90);armTo(R,'R',-.5,-.2,140);sfx.whoosh();
  const tg=chestOf(c.V,.35),ms=Math.min(720,320+c.dist*80);tw(ms,k=>{bt.rotation.x=k*9;bt.rotation.z=k*4},EA.lin);await arcTo(bt,st,tg,.6+c.dist*.12,ms);scene.remove(bt);
  smp('glass',.9);sfx.fire();flashAt(tg,'#ff7a1a',2.4);sparks(tg,30,'#ffb04a',2.4);smokeAt(tg,10,'#3a3030',.5,.3,.5);shake(.12);c.hit(.4);
  for(let i=0;i<3;i++){await W(150);const q=tg.clone().add(v3((Math.random()-.5)*.3,(Math.random()-.5)*.1,(Math.random()-.5)*.3));flashAt(q,'#ff9a3a',1.3);sparks(q,8,'#ff6a1a',1.2)}},
 tusks:async c=>{const A=c.A,H2=A.Hs;await turnTo(A,c.ang);sfx.trumpet();await tw(420,k=>H2.pivot.rotation.x=-.42*EA.out(k));
  await all(leapTo(c,c.so(.45),.12,480),tw(480,k=>H2.pivot.rotation.x=lerp(-.42,.12,k)));smp('thud',1,.6);shake(.2);c.hit(.35);
  await tw(220,k=>H2.pivot.rotation.x=lerp(.12,-.3,k));sfx.trumpet();await tw(160,k=>H2.pivot.rotation.x=lerp(-.3,.15,k),EA.in);smp('thud',1,.5);shake(.22);c.hit(.3);await tw(240,k=>H2.pivot.rotation.x=lerp(.15,0,k))},
 pounce:async c=>{const A=c.A,H2=A.Hs;await turnTo(A,c.ang);sfx.growl();await tw(300,k=>H2.pivot.rotation.x=.18*k);
  await all(leapTo(c,c.so(.4),.7,460),tw(460,k=>H2.pivot.rotation.x=lerp(.18,-.35,Math.sin(k*Math.PI/2))));
  for(let i=0;i<2;i++){await tw(110,k=>H2.pivot.rotation.x=lerp(-.1,.22,k));smp(rnd(['punch1','punch2']),.7);c.hit(.25);await tw(110,k=>H2.pivot.rotation.x=lerp(.22,-.1,k))}
  /* the jaguar itself finishes the fight: it rears up and swats down with a roar */
  sfx.growl();await tw(300,k=>H2.pivot.rotation.x=lerp(-.1,-.6,EA.out(k)));await W(80);sfx.roar();
  await tw(150,k=>H2.pivot.rotation.x=lerp(-.6,.28,k),EA.in);smp(rnd(['punch1','punch2']),.9);shake(.14);c.hit(.3);await tw(240,k=>H2.pivot.rotation.x=lerp(.28,0,k))},
 swoop:async c=>{const A=c.A,R=c.R;lock(c);await turnTo(A,c.ang);sfx.whoosh();await all(armZ(R,'L',1.4,260),armZ(R,'R',-1.4,260),armTo(R,'L',0,0,260),armTo(R,'R',0,0,260));
  const a=A.root.position.clone(),up=c.so(1.05);await tw(520,k=>{A.root.position.lerpVectors(a,up,k);A.root.position.y=1.5*Math.sin(k*Math.PI/2)},EA.out);
  await tw(320,k=>{const f=Math.sin(k*Math.PI*4)*.35;R.shL.rotation.z=1.4+f;R.shR.rotation.z=-1.4-f});
  const t=c.so(.35);await all(tw(240,k=>{A.root.position.lerpVectors(up,t,k);A.root.position.y=1.5*(1-k)},EA.in),lean(R,.5,240),armZ(R,'L',.1,240),armZ(R,'R',-.1,240));A.root.position.y=0;
  await sOver(c,'R',{w:140,d:110,p:0,l:.06})},
 clubSlam:c=>towerSwing(c,p=>{M(cyl(.07,.13,.72,10),mat('#6a4428','wood'),0,.4,0,p);for(let i=0;i<5;i++)for(const s of[1,-1])M(box(.02,.06,.02),mat('#16161c','shiny'),s*.1,.25+i*.11,0,p)},1.02,-.6,2.05,200),
 doubleSpin:async c=>{await goNear(c,.85);await sSpin(c,3,{both:1,ms:1050});await all(sOver(c),armTo(c.R,'L',.35,-.1,460))},
 ritual:async c=>{const R=c.R,A=c.A;await goNear(c,.75);lock(c);sfx.drum();await all(armTo(R,'R',-3,-.2,380),armTo(R,'L',-3,-.2,380),lean(R,-.2,380));
  const hd=R.head.getWorldPosition(v3());for(const col of[c.AR.plume,c.AR.trim,c.AR.cloth2])sparks(hd,10,col,2);ringAt(A.root.position,c.AR.plume,2.2);sfx.drum();await W(220);
  await all(armTo(R,'L',0,0,200),lean(R,0,200));await sOver(c,'R',{w:200,d:150})},
 /* Mongols */
 passBy:async c=>{const A=c.A,R=c.R,L=1.05,off=c.side.clone().multiplyScalar(.42),P1=c.pv.clone().addScaledVector(c.dir,-L).add(off),P2=c.pv.clone().addScaledVector(c.dir,L).add(off);
  if(A.root.position.distanceTo(P1)>.1)await walkTo(A,P1.x,P1.z);await turnTo(A,c.ang);sfx.gallop();lock(c);
  const run=walkTo(A,P2.x,P2.z,{fast:1});await all(armTo(R,'R',-1.55,-.35,160),twist(R,-.85,160));await W(40);slice(1.1);
  await all(armTo(R,'R',-1.2,-.05,110,EA.in),twist(R,.85,110,EA.in));c.kill();await run},
 bowShot:async c=>{await turnTo(c.A,c.ang);await aimBow(c);await W(180);await loose(c)},
 trample:async c=>{const A=c.A,b=A.R.body;await turnTo(A,c.ang);await wobble(c);await leapTo(c,c.so(1),.25,260);sfx.whoosh();
  await leapTo(c,c.pv.clone(),.9,520);shake(.18);await tw(260,k=>b.scale.set(1,1-.25*Math.sin(k*Math.PI),1))},
 whirlwind:async c=>{await goNear(c,.9);await sSpin(c,3,{ms:900});await sSide(c,'R',{w:140,d:100})},
 tripleArrow:async c=>{await turnTo(c.A,c.ang);await aimBow(c);for(let i=0;i<3;i++){if(i)await armTo(c.R,'R',-1.5,-1.9,170);await W(90);await loose(c,v3((i-1)*.08,(i-1)*.05,0));if(i<2)c.hit(.3)}},
 /* Highlanders */
 dirkJab:async c=>{await goNear(c,.52);await sThrust(c,'R',{w:150,d:100,l:.12});c.hit(.25);await sThrust(c,'R',{w:140,d:100,l:.12})},
 targeCombo:async c=>{await goNear(c,.62);await sBash(c);c.hit();await sSide(c)},
 logSlam:c=>towerSwing(c,p=>{M(cyl(.07,.08,1.0,10),mat('#7a5634','wood'),0,.5,0,p);M(cyl(.07,.07,.01,10),mat('#c8a070','wood'),0,1.0,0,p)},1.3,-.25,1.95,440),
 spinSweep:async c=>{await goNear(c,.85);await sSpin(c,2);await sSide(c)},
 warcryCleave:async c=>{await goNear(c,.75);await cry(c);await sOver(c,'R',{w:260,d:150})},
 /* Persians */
 spearThrust:async c=>{await goNear(c,.72);await sThrust(c,'R',{l:.15});c.hit();await sThrust(c)},
 scimitar:async c=>{await goNear(c,.78);await sSide(c);c.hit();await rear(c,.25,260);await sSide(c,'R',{w:180,d:120,l:0});unrear(c)},
 doubleSpear:async c=>{await goNear(c,.72);await sSpin(c,2,{both:1});await all(sThrust(c),armTo(c.R,'L',-1.55,0,350))},
 wickerSpear:async c=>{const A=c.A,R=c.R;await turnTo(A,c.ang);const t=c.so(.85);if(A.root.position.distanceTo(t)>.1)await walkTo(A,t.x,t.z);await turnTo(A,c.ang);
  const f=shieldFace(A.army),dm=mat('#8a6a3a','wood'),w=new THREE.Mesh(box(.42,.46,.03),[dm,dm,dm,dm,f,dm]),g=Gp(R.body,0,.32,.33);g.add(w);smp('latch',.6);await grow(g,240);
  await rookSlide(c,A.root.position.clone().addScaledVector(c.dir,.22),150,.15);smp('thud',.7);smp(rnd(['wood1','wood2']),.8);c.hit();await rookSlide(c,A.root.position.clone().addScaledVector(c.dir,-.1),200,0);
  const sp=Gp(R.body,0,.42,.3),sh=M(cyl(.014,.014,.8,8),mat('#6b4a2a','wood'),0,0,.4,sp);sh.rotation.x=Math.PI/2;const tp=M(cone(.03,.1,8),mat(c.AR.metal,'metal'),0,0,.84,sp);tp.rotation.x=Math.PI/2;
  sp.scale.set(1,1,.01);slice(1.2);await tw(150,k=>sp.scale.z=.01+k,EA.in);
  c.after=()=>tw(240,k=>{sp.scale.z=Math.max(.01,1-k);g.scale.setScalar(Math.max(.01,1-k))}).then(()=>{R.body.remove(sp);R.body.remove(g)})},
 twinDance:async c=>{await goNear(c,.7);await sSide(c,'R');c.hit(.22);await sSpin(c,1,{ms:420,hits:0,g:.6});await sSide(c,'L',{w:180});c.hit(.22);await sOver(c,'R',{w:200,d:130})},
 goldenSpear:async c=>{await goNear(c,.75);const off=await raiseUp(c,'#ffe08a');await W(220);await sThrust(c,'R',{l:.3});flashAt(chestOf(c.V,.45),'#ffe08a',1.8);c.after=off},
 /* Pirates */
 ropeSwing:async c=>{const A=c.A,R=c.R,L=Math.min(Math.max(c.dist,.8),1.3),off=c.side.clone().multiplyScalar(.4),S0=c.pv.clone().addScaledVector(c.dir,-L).add(off),E=c.pv.clone().addScaledVector(c.dir,L).add(off),anc=c.pv.clone().add(off);anc.y=3.4;
  if(A.root.position.distanceTo(S0)>.1)await walkTo(A,S0.x,S0.z);await turnTo(A,c.ang);lock(c);
  const rope=new THREE.Mesh(cyl(.01,.01,1,5),mat('#b8a070','wood'));scene.add(rope);const up=v3(0,1,0),d=v3();
  const upd=()=>{const h=hand(c,'L');d.copy(anc).sub(h);rope.position.copy(h).addScaledVector(d,.5);rope.scale.set(1,d.length(),1);rope.quaternion.setFromUnitVectors(up,d.normalize())};
  await armTo(R,'L',-3.0,0,220);upd();sfx.whoosh();let cut=0;
  await tw(820,k=>{A.root.position.lerpVectors(S0,E,k);A.root.position.y=.05+.6*(2*k-1)**2;upd();
   if(!cut&&k>.38){cut=1;all(armTo(R,'R',-1.55,-.35,90),twist(R,-.85,90)).then(()=>{slice(1.1);return all(armTo(R,'R',-1.2,-.05,90),twist(R,.85,90))})}
   if(cut==1&&k>.5){cut=2;c.kill()}},EA.io);
  scene.remove(rope);await tw(160,k=>A.root.position.y=.05*(1-k));A.root.position.y=0;await turnTo(A,c.ang+Math.PI)},
 pistol:async c=>{await turnTo(c.A,c.ang);await aimGun(c);await W(120);await bang(c);c.hit(.35);await W(260);await bang(c)},
 shipCannon:c=>cannonShot(c,{recoil:1,y:.24}),
 flurryPistol:async c=>{const R=c.R;await goNear(c,.6);for(let i=0;i<3;i++){await sSide(c,i%2?'L':'R',{w:130,d:90,l:.04});c.hit(.18)}
  await lunge(c,-.3,220);const cut=R.propL,gun=WPN.pistol(c.AR);if(cut)cut.visible=false;gun.rotation.x=1.45;R.hnL.add(gun);R.propL=gun;
  await aimGun(c,'L');await W(100);await bang(c,{s:'L'});c.after=()=>{R.hnL.remove(gun);R.propL=cut;if(cut)cut.visible=true}},
 blunderbuss:async c=>{const A=c.A;await turnTo(A,c.ang);await all(aimGun(c),armTo(c.R,'L',-1.25,-.3,300));await W(220);await bang(c,{big:1});
  c.after=async()=>{say({f:A,h:topH(A)+.18},'Har har HAR!',1300);sfx.laugh();for(let i=0;i<3;i++)await tw(180,k=>A.root.position.y=Math.sin(k*Math.PI)*.07)}}
};
const RV={hoplite:'skewers',bashStab:'stabs',khopesh:'slashes',berserk:'chops down',arrowMount:'shoots down',orb:'blasts',cannon:'blasts',lightning:'zaps',slam:'crushes',
 quickSlash:'slices down',leapCut:'cuts down',naginataSpin:'sweeps away',shoulderCharge:'barges over',flurry:'out-slashes',ceremonial:'honorably defeats',
 shieldBash:'bashes down',cleave:'cleaves',maceFlash:'bonks',shieldWall:'flattens',lanceCharge:'lances',glowFinisher:'strikes down',
 macuahuitl:'whacks',pounce:'pounces on',tusks:'tramples',fireBottle:'firebombs',atlatl:'spears',swoop:'swoops down on',clubSlam:'clobbers',doubleSpin:'spins past',ritual:'strikes down',
 passBy:'rides down',bowShot:'shoots down',trample:'tramples',whirlwind:'whirls through',tripleArrow:'pins down',
 dirkJab:'jabs down',targeCombo:'outfights',logSlam:'flattens',spinSweep:'sweeps away',warcryCleave:'cleaves',
 spearThrust:'skewers',scimitar:'slashes',doubleSpear:'spins past',wickerSpear:'pokes down',twinDance:'dances past',goldenSpear:'strikes down',
 ropeSwing:'swings in on',pistol:'blasts',shipCannon:'blasts',flurryPistol:'outduels',blunderbuss:'blasts'};
/* ---------- a battle, start to finish, all on the board ---------- */
async function fight(m,A,V,vi){SKIP=false;skipFn=skipAll;const c=mkCtx(m,A,V,vi),key=c.AR.cap[A.t]||'quickSlash';
 c.ab=hpBar(A);c.vb=hpBar(V);
 setStatus(`${cap1(nameAt(m.from))} attacks!`);
 say({f:A,h:topH(A)+.2},rnd(c.AR.say.atk),1500);
 turnTo(V,faceAng(-c.dir.x,-c.dir.z),400);
 A.anim='attack';
 try{await (A.acts&&A.acts.run?hdCharge:RECIPES[key]||RECIPES.quickSlash)(c)}catch(e){console.error(e)}
 await c.kill();A.anim=A.acts&&A.acts.victory?'victory':null;setTimeout(()=>{if(A.anim=='victory')A.anim=null},1700);
 setStatus(m.ep?`En passant! ${cap1(nameAt(m.from))} catches ${theNameAt(vi)} as it rushes past!`:`${cap1(nameAt(m.from))} ${RV[key]||'defeats'} ${theNameAt(vi)}!`);
 await W(450);if(c.after){try{await c.after()}catch(e){console.error(e)}}
 A.lockR=A.lockL=0;if(A.Hs)A.Hs.pivot.rotation.x=0;A.root.scale.setScalar(A.s0);if(A.R.body&&A.t=='R')A.R.body.scale.set(1,1,1);await tw(300,k=>restArms(A,k));
 if(A.root.position.distanceTo(c.pe)>.05){A.root.position.y=0;await walkTo(A,c.pe.x,c.pe.z,{fast:1,hop:A.t=='N'&&A.Hs&&c.p0.distanceTo(c.pe)>1.5?.4:0})}
 A.root.position.y=0;await turnTo(A,homeRot(A.c));
 smp('cloth1',.5);sfx.sting();await tw(380,k=>A.root.position.y=Math.sin(k*Math.PI)*.2,EA.out);sparks(chestOf(A,.6),12,'#fff2b0',1.6);
 ovDel(c.ab);await W(300);clearOV();SKIP=false;skipFn=null}
