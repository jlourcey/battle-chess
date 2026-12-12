/* ---------- overlays on the board: health bars, speech bubbles, big announcements ---------- */
const OVL=new Set();let ovRaf=0;
function ovPos(o){let x,y;const q=fxl.getBoundingClientRect();
 if(o.src.nodeType){const r=o.src.getBoundingClientRect();x=r.left-q.left+r.width/2;y=r.top-q.top+r.height*o.dy}else{x=o.src.x;y=o.src.y}
 if(o.clamp){const w=o.el.offsetWidth/2+2;x=Math.max(w,Math.min(q.width-w,x))}
 o.el.style.left=x.toFixed(1)+'px';o.el.style.top=y.toFixed(1)+'px'}
function ovTick(){for(const o of OVL)ovPos(o);ovRaf=OVL.size?requestAnimationFrame(ovTick):0}
function ovAdd(el,src,dy=.1,clamp){OV.appendChild(el);const o={el,src,dy,clamp};OVL.add(o);ovPos(o);if(!ovRaf)ovRaf=requestAnimationFrame(ovTick);return o}
function ovDel(o){if(!o)return;OVL.delete(o);o.el.remove()}
function clearOV(){for(const o of[...OVL])ovDel(o)}
function hpBar(src){const el=document.createElement('div');el.className='hp';el.innerHTML='<i></i>';const o=ovAdd(el,src,.08);o.v=1;
 o.set=v=>{o.v=Math.max(0,Math.min(1,v));el.firstChild.style.width=(o.v*100)+'%';el.classList.toggle('lo',o.v<.35)};return o}
let lastBub=null;
function say(src,text,ms=1500,cls=''){if(SKIP||!text)return null;ovDel(lastBub);const el=document.createElement('div');el.className='bub '+cls;el.textContent=text;const o=ovAdd(el,src,-.04,true);lastBub=o;setTimeout(()=>ovDel(o),ms);return o}
function announce(text,cls='',ms=1700){const a=$('#ann');a.innerHTML='';const s=document.createElement('span');s.className=cls;s.textContent=text;s.style.animationDuration=ms+'ms';a.appendChild(s);setTimeout(()=>s.remove(),ms+60)}
/* ---------- walking a piece across the board after a quiet move ---------- */
function gait(t,x0,y0,x1,y1,s,fast){const dist=Math.hypot(x1-x0,y1-y0)/s;
 if(t=='N'){const h=s*(.55+dist*.18);return{k:[{transform:`translate(${x0}px,${y0}px)`},{transform:`translate(${x0}px,${y0}px) rotate(-20deg)`,offset:.22},{transform:`translate(${(x0+x1)/2}px,${(y0+y1)/2-h}px) rotate(-8deg)`,offset:.6,easing:'ease-in'},{transform:`translate(${x1}px,${y1}px) rotate(8deg)`,offset:.88},{transform:`translate(${x1}px,${y1}px)`}],d:fast?420:680,n:0}}
 const n=Math.max(2,Math.round(dist*1.6)),lift=s*(t=='K'?.07:t=='R'?.09:t=='Q'?.05:.12),tilt=t=='K'||t=='R'?9:t=='Q'?3:7,per=fast?95:t=='K'?190:t=='Q'?140:150,k=[];
 for(let i=0;i<=n*2;i++){const f=i/(n*2),odd=i%2;k.push({transform:`translate(${(x0+(x1-x0)*f).toFixed(1)}px,${(y0+(y1-y0)*f-(odd?lift:0)).toFixed(1)}px) rotate(${odd?((i>>1)%2?tilt:-tilt):0}deg)`,easing:odd?'ease-in':'ease-out'})}
 return{k,d:Math.min(1300,n*per),n}}
function feet(t,g){if(muted||SKIP)return;if(t=='N'){tone(130,g.d*.85/1000,.08,'sine',.35,60);tone(130,g.d*.85/1000+.07,.08,'sine',.3,60);return}
 for(let i=1;i<=g.n;i++)tone(t=='K'?80:105,i*g.d/g.n/1000-.02,.1,'sine',t=='K'?.4:.22,45)}
const pieceSvg=sq=>{const e=sqEl(sq);return e&&e.querySelector('svg:not(.deb)')};
function walk(m){let D=0;const go=(a,b,t)=>{const to=sqEl(b),fr=sqEl(a),pe=pieceSvg(b);if(!pe)return;
  const r1=fr.getBoundingClientRect(),r2=to.getBoundingClientRect(),g=gait(t,r1.left-r2.left,r1.top-r2.top,0,0,r2.width);
  to.style.zIndex=5;pe.style.transformOrigin='50% 92%';pe.animate(g.k,{duration:g.d}).finished.then(()=>to.style.zIndex='',()=>{});feet(t,g);D=Math.max(D,g.d)};
 go(m.from,m.to,m.piece[1]);if(m.castle=='K')go(m.from+3,m.from+1,'R');if(m.castle=='Q')go(m.from-4,m.from-1,'R');return D}
/* ---------- the verbs a battle report uses for each move ---------- */
const RV={hoplite:'skewers',bashStab:'stabs',khopesh:'slashes',berserk:'chops down',arrowMount:'shoots down',orb:'blasts',cannon:'blasts',lightning:'zaps',slam:'crushes',
 quickSlash:'slices down',leapCut:'cuts down',naginataSpin:'sweeps away',shoulderCharge:'barges over',flurry:'out-slashes',ceremonial:'honorably defeats',
 shieldBash:'bashes down',cleave:'cleaves',maceFlash:'bonks',shieldWall:'flattens',lanceCharge:'lances',glowFinisher:'strikes down',
 macuahuitl:'whacks',pounce:'pounces on',tusks:'tramples',fireBottle:'firebombs',atlatl:'spears',swoop:'swoops down on',clubSlam:'clobbers',doubleSpin:'spins past',ritual:'strikes down',
 passBy:'rides down',bowShot:'shoots down',trample:'tramples',whirlwind:'whirls through',tripleArrow:'pins down',
 dirkJab:'jabs down',targeCombo:'outfights',logSlam:'flattens',spinSweep:'sweeps away',warcryCleave:'cleaves',
 spearThrust:'skewers',scimitar:'slashes',doubleSpear:'spins past',wickerSpear:'pokes down',twinDance:'dances past',goldenSpear:'strikes down',
 ropeSwing:'swings in on',pistol:'blasts',shipCannon:'blasts',flurryPistol:'outduels',blunderbuss:'blasts'};
/* ---------- a battle: a context of building blocks that each army's moves are made from ---------- */
function fight(m){return new Promise(async res=>{const anims=[],waits=[];SKIP=false;
 const A_=(el,k,o)=>{const a=el.animate(k,Object.assign({fill:'forwards',easing:'ease-in-out'},typeof o=='number'?{duration:o}:o));anims.push(a);if(SKIP)a.finish();return a.finished.catch(()=>{})};
 const W=ms=>SKIP?Promise.resolve():new Promise(r=>{const t=setTimeout(r,ms);waits.push(()=>{clearTimeout(t);r()})});
 fSkip=()=>{SKIP=true;anims.forEach(a=>{try{a.finish()}catch(e){}});waits.forEach(f=>f())};
 const att=m.piece,vic=m.cap,t=att[1],vi=m.ep?((m.from&~7)|(m.to&7)):m.to,AR=ARMIES[H[att[0]]],key=AR.cap[t]||'quickSlash';
 const P0=sqPos(m.from),PV=sqPos(vi),PE=sqPos(m.to),s=P0.s,dx=PV.x-P0.x,dy=PV.y-P0.y,dist=Math.hypot(dx,dy),ux=dx/dist,uy=dy/dist;
 const fromSvg=pieceSvg(m.from),V=pieceSvg(vi),frame=board.parentNode;
 fromSvg.style.visibility='hidden';sqEl(vi).style.zIndex=4;V.style.transformOrigin='50% 92%';
 const flipA=ux<-.2,sx=flipA?-1:1;
 const A=mk('fa',`<div class="inn"${flipA?' style="transform:scaleX(-1)"':''}>${pc(att)}</div>`,fxl,{width:s+'px',height:s+'px',transformOrigin:'50% 92%',zIndex:3,transform:`translate(${P0.x}px,${P0.y}px)`});
 const inn=A.firstChild,innT=flipA?'scaleX(-1)':'',own=inn.querySelector('.wpn');
 const tr=(p,extra)=>`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)${extra?' '+extra:''}`;
 const fx=(cls,style,html)=>mk('fx '+cls,html||'',fxl,Object.assign({zIndex:5},style));
 const c={m,att,vic,t,vi,AR,VAR:ARMIES[H[vic[0]]],s,ux,uy,dist,P0,PV,PE,A,V,cur:{x:P0.x,y:P0.y},hits:0,dead:false,A_,W,fx,tr};
 const cV=()=>({x:PV.x+s/2,y:PV.y+s*.5}),cA=()=>({x:c.cur.x+s/2,y:c.cur.y+s*.45});
 const hand=()=>({x:c.cur.x+s*(flipA?.38:.62),y:c.cur.y+s*.5});
 const so=g=>({x:PV.x-ux*s*g,y:PV.y-uy*s*g});
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<2;
 const shake=(n=6,ms=300)=>A_(frame,Array.from({length:n},(_,i)=>({transform:`translate(${((Math.random()-.5)*2*(n-i)).toFixed(1)}px,${((Math.random()-.5)*2*(n-i)).toFixed(1)}px)`})).concat([{transform:'none'}]),ms);
 const sparks=(p,n,col)=>{for(let i=0;i<n;i++){const deg=Math.random()*360,r=s*(.3+Math.random()*.6),sp=fx('spark',{left:p.x+'px',top:p.y+'px',...(col?{background:`linear-gradient(#fff,${col} 50%,#0000)`}:{})});
  A_(sp,[{transform:`rotate(${deg}deg) translateY(0)`,opacity:1},{transform:`rotate(${deg}deg) translateY(${-r}px) scaleY(.3)`,opacity:0}],{duration:300+Math.random()*250,easing:'cubic-bezier(.1,.8,.3,1)'})}};
 const flashEl=(el,ms=150)=>A_(el,[{filter:'brightness(3.2)'},{filter:'brightness(1)'}],ms);
 const slash=(rot=0,col='#fff')=>{const p=cV(),sl=fx('',{left:p.x-s*.65+'px',top:p.y-s*.65+'px',zIndex:6},`<svg viewBox="0 0 120 120" width="${s*1.3}" height="${s*1.3}" style="display:block"><path d="M10 100Q40 10 115 20Q55 35 10 100z" fill="${col}" style="filter:drop-shadow(0 0 5px #bfe6ff)"/></svg>`);
  smp(rnd(['slice1','slice2','chop']),.55);A_(sl,[{transform:`rotate(${rot-30}deg) scale(.6)`,opacity:0},{transform:`rotate(${rot}deg)`,opacity:1,offset:.3},{transform:`rotate(${rot+15}deg) scale(1.1)`,opacity:0}],340)};
 /* moving about */
 c.moveTo=async(p,fast)=>{const g=gait(t,c.cur.x,c.cur.y,p.x,p.y,s,fast);feet(t,g);c.cur=p;await A_(A,g.k,{duration:g.d,easing:'linear'})};
 c.go=async g=>{const p=so(g);if(!near(c.cur,p))await c.moveTo(p)};
 c.dash=async(p,ms,extra)=>{const a=c.cur;c.cur=p;await A_(A,[{transform:tr(a)},{transform:tr(p,extra)}],{duration:ms,easing:'ease-in'})};
 c.leap=async(p,h,ms)=>{const a=c.cur,k=[];for(let i=0;i<=10;i++){const f=i/10;k.push({transform:tr({x:a.x+(p.x-a.x)*f,y:a.y+(p.y-a.y)*f-s*h*4*f*(1-f)},`rotate(${(sx*(f<.5?-12:10)).toFixed(0)}deg)`)})}
  k[10].transform=tr(p);c.cur=p;smp('cloth2',.5);await A_(A,k,{duration:ms,easing:'linear'});smp(rnd(['step1','step2']),.6)};
 c.lunge=(f,ms)=>A_(A,[{transform:tr(c.cur)},{transform:tr({x:c.cur.x+ux*s*f,y:c.cur.y+uy*s*f},`rotate(${8*sx*Math.sign(f)}deg)`)},{transform:tr(c.cur)}],{duration:ms*2,easing:'ease-out'});
 /* the weapon in hand */
 c.wp=null;
 c.arm=(kind)=>{if(c.wp)c.wp.remove();if(own)own.style.visibility='hidden';const wd=s*.16,ht=s*.7;
  c.wp=mk('wp',`<svg viewBox="-12 -100 24 115">${wpnSvg(kind||wKind(H[att[0]],t),AR)}</svg>`,inn,{width:wd+'px',height:ht+'px',left:s*.62-wd/2+'px',top:s*.52-ht*(100/115)+'px',transformOrigin:`50% ${100/115*100}%`,transform:'rotate(30deg)',zIndex:4});return c.wp};
 const wr=(a,extra='')=>`rotate(${a}deg)${extra}`;
 c.swing=async(type,o={})=>{if(!c.wp)c.arm();const w=o.w||280,d=o.d||150,wp=c.wp;
  if(type=='over'){await A_(wp,[{transform:wr(30)},{transform:wr(-80)}],{duration:w,easing:'ease-out'});smp(rnd(['draw1','draw2']),.35);
   await Promise.all([A_(wp,[{transform:wr(-80)},{transform:wr(140)}],{duration:d,easing:'cubic-bezier(.5,0,1,.8)'}),c.lunge(.14,d/2)]);slash(o.rot??20,o.col);}
  else if(type=='side'){await A_(wp,[{transform:wr(30)},{transform:wr(-30,' scaleY(.85)')}],{duration:w,easing:'ease-out'});
   await Promise.all([A_(wp,[{transform:wr(-30,' scaleY(.85)')},{transform:wr(120,' scaleY(.85)')}],{duration:d,easing:'cubic-bezier(.5,0,1,.8)'}),c.lunge(.12,d/2)]);slash(o.rot??-60,o.col)}
  else if(type=='thrust'){await A_(wp,[{transform:wr(30)},{transform:wr(90,` translateY(${s*.1}px)`)}],{duration:w,easing:'ease-out'});
   await Promise.all([A_(wp,[{transform:wr(90,` translateY(${s*.1}px)`)},{transform:wr(90,` translateY(${-s*.32}px)`)}],{duration:d,easing:'ease-in'}),c.lunge(.18,d/2)]);
   smp(rnd(['slice1','chop']),.5);sparks(cV(),6,o.col)}
  else if(type=='bash'){smp('cloth1',.5);await c.lunge(-.08,w/2);await A_(A,[{transform:tr(c.cur)},{transform:tr({x:c.cur.x+ux*s*.3,y:c.cur.y+uy*s*.3},`rotate(${10*sx}deg) scale(1.05)`)},{transform:tr(c.cur)}],{duration:d*2.4,easing:'ease-out'});smp('thud',.7);smp(rnd(['wood1','wood2','plate1']),.6);shake(4,200)}
  else if(type=='spin'){const n=o.n||2,ms=o.ms||420*n;sfx.whoosh();A_(wp,[{transform:wr(30)},{transform:wr(95)}],160);
   const ring=fx('wave',{left:cA().x-s*.7+'px',top:cA().y-s*.7+'px',width:s*1.4+'px',height:s*1.4+'px',borderWidth:'2px',opacity:.6});A_(ring,[{transform:'scale(.6)',opacity:.7},{transform:'scale(1.2)',opacity:0}],ms);
   const sp=A_(inn,[{transform:`${innT} rotateY(0deg)`},{transform:`${innT} rotateY(${360*n}deg)`}],{duration:ms,easing:'ease-in-out'});
   for(let i=0;i<n;i++){await W(ms/n*.6);if(o.hits!==0){slash(i%2?-40:40,o.col);c.hit(.2)}await W(ms/n*.4)}await sp;A_(wp,[{transform:wr(95)},{transform:wr(30)}],160)}
  if(type!='spin'&&type!='bash')A_(wp,[{transform:wr(30)}],{duration:240,delay:120})};
 /* glows, cries and the like */
 c.glow=(col)=>{const g=`drop-shadow(0 0 ${Math.round(s*.12)}px ${col})`;A_(inn,[{filter:'none'},{filter:g}],300);return()=>A_(inn,[{filter:g},{filter:'none'}],300)};
 c.rays=(col)=>{const p=cA(),r=fx('rays',{left:p.x-s+'px',top:p.y-s+'px',width:s*2+'px',height:s*2+'px',borderRadius:'50%',zIndex:2,background:`repeating-conic-gradient(${col}88 0 6deg,#0000 6deg 18deg)`,WebkitMask:'radial-gradient(#000 15%,#0000 70%)',mask:'radial-gradient(#000 15%,#0000 70%)'});
  A_(r,[{transform:'scale(.2) rotate(0)',opacity:0},{transform:'scale(1) rotate(60deg)',opacity:1,offset:.4},{transform:'scale(1.2) rotate(120deg)',opacity:0}],1100)};
 c.cry=async(text)=>{say(A,text||rnd(AR.say.atk),1200);sfx.warcry();shake(5,260);await W(520)};
 /* ranged: something flies from the attacker to the victim */
 c.shoot=async(kind,o={})=>{const a=o.from||hand(),b=o.to||{x:cV().x+(o.off||0),y:cV().y-s*.05},d=Math.hypot(b.x-a.x,b.y-a.y),arc=o.arc??Math.min(s*.6,d*.12),ms=o.ms||Math.min(560,160+d*.45);
  let el,L=s*.55,ah=s*.12,rotates=true;
  if(kind=='arrow')el=fx('',{left:0,top:0,transformOrigin:`${L}px 50%`,zIndex:6},`<svg viewBox="0 0 100 20" width="${L}" height="${ah}" style="display:block;overflow:visible"><path d="M10 10H88" stroke="#6b4220" stroke-width="3.2" stroke-linecap="round"/><path d="M84 3L100 10L84 17L88 10z" fill="#dfe5ee" stroke="#4a5160" stroke-width="1.4"/><path d="M0 3L16 10L0 17L6 10zM8 3L22 10L8 17" fill="${AR.m}" stroke="${AR.z}" stroke-width="1"/></svg>`);
  else if(kind=='spear'||kind=='gold'){L=s*.8;ah=s*.1;const col=kind=='gold'?'#ffd34a':'#6b4422';el=fx('',{left:0,top:0,transformOrigin:`${L}px 50%`,zIndex:6,filter:kind=='gold'?'drop-shadow(0 0 6px #ffe08a)':'none'},`<svg viewBox="0 0 100 12" width="${L}" height="${ah}" style="display:block;overflow:visible"><path d="M0 6H84" stroke="${col}" stroke-width="3" stroke-linecap="round"/><path d="M82 1L100 6L82 11z" fill="${kind=='gold'?'#fff2b0':solid(AR.metal)}" stroke="#333" stroke-width="1"/></svg>`)}
  else if(kind=='bullet'){L=s*.3;ah=s*.06;el=fx('',{left:0,top:0,transformOrigin:`${L}px 50%`,zIndex:6},`<svg viewBox="0 0 100 20" width="${L}" height="${ah}" style="display:block;overflow:visible"><path d="M0 10H80" stroke="#fff6c8" stroke-width="6" stroke-linecap="round" opacity=".6"/><circle cx="90" cy="10" r="9" fill="#333"/></svg>`)}
  else{rotates=false;const r=kind=='ball'?s*.11:s*.14;L=r;ah=r;el=fx(kind=='orb'?'orb':'',{left:0,top:0,width:r*2+'px',height:r*2+'px',margin:0,borderRadius:'50%',zIndex:6,...(kind=='ball'?{background:'radial-gradient(circle at 35% 30%,#9a9aa6,#2a2a30 55%,#0c0c10)',boxShadow:'0 3px 5px #0008'}:{background:`radial-gradient(#fff,${AR.glow} 40%,#0000 72%)`,boxShadow:`0 0 30px 10px ${AR.glow}88`})});L=r*2;ah=r*2}
  const k=[];for(let i=0;i<=12;i++){const f=i/12,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f-arc*4*f*(1-f),ang=Math.atan2((b.y-a.y)-arc*4*(1-2*f),b.x-a.x)*180/Math.PI;
   k.push({transform:rotates?`translate(${(x-L).toFixed(1)}px,${(y-ah/2).toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`:`translate(${(x-L/2).toFixed(1)}px,${(y-ah/2).toFixed(1)}px) scale(${(1+4*f*(1-f)*.4).toFixed(2)})`})}
  await A_(el,k,{duration:ms,easing:'linear'});
  if(kind=='arrow'||kind=='spear'||kind=='gold')A_(el,[{opacity:1},{opacity:0}],{duration:250,delay:300});else el.remove();smp(rnd(['wood1','wood2','punch1']),.55)};
 c.bow=async(n=1)=>{const sx0=hand().x,sy0=c.cur.y+s*.34,tgt=cV(),ang=Math.atan2(tgt.y-sy0,tgt.x-sx0)*180/Math.PI,bw=s*.2,bh=s*.46;
  const bow=fx('',{left:sx0+'px',top:sy0-bh/2+'px',transformOrigin:'0 50%',zIndex:5},`<svg viewBox="0 0 30 60" width="${bw}" height="${bh}" style="display:block;overflow:visible"><path d="M4 2Q36 30 4 58" fill="none" stroke="#5a3414" stroke-width="5" stroke-linecap="round"/><path d="M4 2Q36 30 4 58" fill="none" stroke="${AR.trim}" stroke-width="1.6"/><path d="M4 2L4 58" stroke="#f2f2f2" stroke-width="1.2"/></svg>`);
  await A_(bow,[{transform:`rotate(${ang}deg) scale(0)`,opacity:0},{transform:`rotate(${ang}deg) scale(1)`,opacity:1}],{duration:240,easing:'ease-out'});
  for(let i=0;i<n;i++){tone(320,0,.35,'triangle',.05,520);await A_(bow,[{transform:`rotate(${ang}deg) scaleX(1)`},{transform:`rotate(${ang}deg) scaleX(.8)`}],{duration:n>1?220:360,easing:'ease-out'});
   smp('draw1',.4,1.4);A_(bow,[{transform:`rotate(${ang}deg) scaleX(.8)`},{transform:`rotate(${ang}deg) scaleX(1)`}],160);
   await c.shoot('arrow',{from:{x:sx0,y:sy0},off:(i-(n-1)/2)*s*.12});if(i<n-1)c.hit(.25)}
  A_(bow,[{opacity:1},{opacity:0}],{duration:300,delay:200})};
 c.gun=async(big)=>{const a=hand(),tgt=cV(),ang=Math.atan2(tgt.y-a.y,tgt.x-a.x)*180/Math.PI,L=s*(big?.5:.36),hh=s*(big?.16:.11);if(c.wp)c.wp.style.visibility='hidden';
  const g=fx('',{left:a.x+'px',top:a.y-hh/2+'px',transformOrigin:'0 50%',zIndex:5},`<svg viewBox="0 0 60 16" width="${L}" height="${hh}" style="display:block;overflow:visible"><path d="M0 6h12l4 10H6z" fill="#6b4422" stroke="#20140a" stroke-width="1.2"/><path d="M10 3h${big?44:46}v7H10z" fill="#3a3a44" stroke="#111" stroke-width="1.2"/>${big?'<path d="M52 0l8-2v16l-8-2z" fill="#3a3a44" stroke="#111" stroke-width="1.2"/>':''}</svg>`);
  await A_(g,[{transform:`rotate(${ang}deg) scale(0)`},{transform:`rotate(${ang}deg) scale(1)`}],{duration:220,easing:'ease-out'});smp('click',.6);await W(260);
  const mx=a.x+Math.cos(ang*Math.PI/180)*L,my=a.y+Math.sin(ang*Math.PI/180)*L;
  if(big)sfx.blast();else sfx.gun();
  const mf=fx('',{left:mx-s*.2+'px',top:my-s*.2+'px',width:s*.4+'px',height:s*.4+'px',borderRadius:'50%',background:'radial-gradient(#fff,#ffd36a 35%,#ff7a1f 60%,#ff7a1f00 72%)',zIndex:6});
  A_(mf,[{transform:`scale(${big?.6:.3})`,opacity:1},{transform:`scale(${big?1.8:1.2})`,opacity:0}],{duration:260,easing:'ease-out'});
  A_(g,[{transform:`rotate(${ang}deg)`},{transform:`rotate(${ang-sx*14}deg) translateX(${-s*.08}px)`,offset:.25},{transform:`rotate(${ang}deg)`}],350);c.lunge(-.08,120);
  for(let i=0;i<4;i++){const sz=s*(.25+Math.random()*.3),sm=fx('du',{left:mx-sz/2+'px',top:my-sz/2+'px',width:sz+'px',height:sz+'px',background:'radial-gradient(#d9d6e0cc,#d9d6e000 70%)'});
   A_(sm,[{transform:'scale(.3)',opacity:.9},{transform:`translate(${(Math.random()-.5)*s*.5}px,${-Math.random()*s*.6}px) scale(2)`,opacity:0}],{duration:900,easing:'ease-out'})}
  if(big){await Promise.all(Array.from({length:6},(_,i)=>c.shoot('bullet',{from:{x:mx,y:my},off:(i-2.5)*s*.09,arc:0,ms:200})))}else await c.shoot('bullet',{from:{x:mx,y:my},arc:0,ms:180});
  A_(g,[{opacity:1},{opacity:0}],{duration:250,delay:500});if(c.wp)setTimeout(()=>c.wp&&(c.wp.style.visibility=''),700)};
 c.cannon=async(ship)=>{const ang=Math.atan2(dy,dx)*180/Math.PI,mx=c.cur.x+s/2,my=c.cur.y+s*(ship?.62:.5),L=s*.52,Hc=s*.21,ca=Math.cos(ang*Math.PI/180),sa=Math.sin(ang*Math.PI/180);
  sfx.rumble();await A_(A,Array.from({length:7},(_,i)=>({transform:tr(c.cur,`rotate(${i%2?-3:3}deg)`)})).concat([{transform:tr(c.cur)}]),420);
  const can=fx('',{left:mx+'px',top:my-Hc/2+'px',transformOrigin:'0 50%',zIndex:4},`<svg viewBox="0 0 50 20" width="${L}" height="${Hc}" style="display:block;overflow:visible"><rect x="0" y="4" width="43" height="12" rx="3" fill="#2d2d36" stroke="#0b0b10" stroke-width="1.5"/><rect x="40" y="2.2" width="9" height="15.6" rx="2" fill="#3b3b46" stroke="#0b0b10" stroke-width="1.5"/><rect x="13" y="2.8" width="4" height="14.4" rx="1" fill="${AR.trim}"/><circle cx="3" cy="10" r="5" fill="#2d2d36" stroke="#0b0b10" stroke-width="1.5"/></svg>`);
  sfx.whoosh();await A_(can,[{transform:`rotate(${ang}deg) scaleX(0)`},{transform:`rotate(${ang}deg) scaleX(1.08)`,offset:.8},{transform:`rotate(${ang}deg) scaleX(1)`}],{duration:380,easing:'ease-out'});
  if(ship)say(A,'FIRE!',900);await W(250);
  sfx.cannon();const bx=mx+ca*L,by=my+sa*L;
  A_(can,[{transform:`rotate(${ang}deg)`},{transform:`rotate(${ang}deg) translateX(${-s*.12}px)`,offset:.2},{transform:`rotate(${ang}deg)`}],{duration:420,easing:'ease-out'});
  A_(A,[{transform:tr(c.cur)},{transform:tr({x:c.cur.x-ca*s*(ship?.14:.06),y:c.cur.y-sa*s*(ship?.14:.06)},`rotate(${ship?-8:-3}deg)`),offset:.2},{transform:tr(c.cur)}],ship?700:420);shake(3,200);
  const mf=fx('',{left:bx-s*.22+'px',top:by-s*.22+'px',width:s*.44+'px',height:s*.44+'px',borderRadius:'50%',background:'radial-gradient(#fff,#ffd36a 35%,#ff7a1f 60%,#ff7a1f00 72%)',zIndex:6});
  A_(mf,[{transform:'scale(.3)',opacity:1},{transform:'scale(1.3)',opacity:0}],{duration:260,easing:'ease-out'});
  for(let i=0;i<5;i++){const sz=s*(.3+Math.random()*.3),sm=fx('du',{left:bx-sz/2+'px',top:by-sz/2+'px',width:sz+'px',height:sz+'px',background:'radial-gradient(#d9d6e0cc,#d9d6e000 70%)'});
   A_(sm,[{transform:'scale(.3)',opacity:.9},{transform:`translate(${ca*s*.4+(Math.random()-.5)*s*.5}px,${sa*s*.4-Math.random()*s*.5}px) scale(2)`,opacity:0}],{duration:900+Math.random()*500,easing:'ease-out'})}
  tone(1500,0,.5,'sine',.035,500);await c.shoot('ball',{from:{x:bx,y:by},arc:s*(.25+dist/s*.12),ms:Math.min(700,240+dist*.7)});
  A_(can,[{transform:`rotate(${ang}deg) scaleX(1)`},{transform:`rotate(${ang}deg) scaleX(0)`}],{duration:300,delay:700,easing:'ease-in'})};
 c.orb=async()=>{sfx.charge();const o0={x:c.cur.x+s*(flipA?.71:.29),y:c.cur.y+s*.1},glow=fx('orb',{left:o0.x+'px',top:o0.y+'px',width:'20px',height:'20px',margin:'-10px',background:`radial-gradient(#fff,${AR.glow} 40%,#0000 72%)`,boxShadow:`0 0 36px 12px ${AR.glow}aa`});
  await A_(A,[{transform:tr(c.cur),filter:'none'},{transform:tr(c.cur,`translateY(${-s*.12}px)`),filter:`drop-shadow(0 0 10px ${AR.glow})`}],500);
  await A_(glow,[{transform:'scale(0)'},{transform:'scale(1.6)'},{transform:'scale(1.1)'}],450);sfx.zap();
  const p=cV();await A_(glow,[{transform:`translate(0,${-s*.12}px) scale(1.1)`},{transform:`translate(${p.x-o0.x}px,${p.y-o0.y-s*.12}px) scale(1.7)`}],{duration:Math.min(700,200+dist*.9),easing:'ease-in'});glow.remove();
  A_(A,[{transform:tr(c.cur,`translateY(${-s*.12}px)`)},{transform:tr(c.cur)}],300)};
 c.dart=async(k)=>{const o0={x:c.cur.x+s*.5,y:c.cur.y+s*.3},w=s*.6,b=fx('',{left:o0.x-w/2+'px',top:o0.y-4+'px',width:w+'px',height:'8px',zIndex:6},`<svg viewBox="0 0 60 8" width="100%" height="100%"><path d="M4 4h48" stroke="#7a5230" stroke-width="2"/><path d="M50 1l9 3-9 3z" fill="${AR===ARMIES.aztec?'#16161c':AR===ARMIES.norse?'#9aa3ad':'#c08a3e'}"/><path d="M2 1l7 3-7 3z" fill="${AR.plume}"/></svg>`);
  sfx.whoosh();const p=cV(),dx=p.x-o0.x+(k-.5)*s*.15,dy=p.y-o0.y,h=s*.4,kf=[];for(let i=0;i<=10;i++){const t=i/10,ang=Math.atan2(dy-h*4*(1-2*t),dx)*180/Math.PI;kf.push({transform:`translate(${dx*t}px,${dy*t-h*4*t*(1-t)}px) rotate(${ang}deg)`})}
  await A_(b,kf,{duration:Math.min(560,240+dist*.6),easing:'linear'});smp(rnd(['wood1','wood2']),.8);setTimeout(()=>b.remove(),250)};
 c.bottle=async()=>{const o0={x:c.cur.x+s*.5,y:c.cur.y+s*.32},w=s*.2,b=fx('',{left:o0.x-w/2+'px',top:o0.y-w*.8+'px',width:w+'px',height:w*1.6+'px',zIndex:6},`<svg viewBox="0 0 20 32" width="100%" height="100%"><circle cx="10" cy="4" r="4.5" fill="#ffb02a" style="filter:drop-shadow(0 0 4px #ff6a1a)"/><path d="M8 7h4v6l3 3v13q0 2-2 2H7q-2 0-2-2V16l3-3z" fill="#2f8a4a" stroke="#123" stroke-width="1"/></svg>`);
  sfx.whoosh();const p=cV(),dx=p.x-o0.x,dy=p.y-o0.y,h=s*.8,kf=[];for(let i=0;i<=10;i++){const k=i/10;kf.push({transform:`translate(${dx*k}px,${dy*k-h*4*k*(1-k)}px) rotate(${k*720}deg)`})}
  await A_(b,kf,{duration:Math.min(720,320+dist*.8),easing:'linear'});b.remove();
  smp('glass',.9);sfx.fire();const fb=fx('',{left:p.x-s*.55+'px',top:p.y-s*.55+'px',width:s*1.1+'px',height:s*1.1+'px',borderRadius:'50%',background:'radial-gradient(#fff6c0,#ffb02a 32%,#ff4a1a 58%,#0000 72%)',zIndex:6});
  await A_(fb,[{transform:'scale(.2)',opacity:1},{transform:'scale(1.3)',opacity:.95,offset:.4},{transform:'scale(1.8)',opacity:0}],700);fb.remove()};
 c.lightning=async()=>{sfx.swell();await A_(A,[{transform:tr(c.cur),filter:'none'},{transform:tr(c.cur,`translateY(${-s*.2}px)`),filter:'drop-shadow(0 0 12px #fff6b0)'}],600);
  const W2=fxl.clientWidth,H2=fxl.clientHeight;
  for(let i=0;i<3;i++){sfx.zap();const a={x:c.cur.x+s/2,y:c.cur.y+s*.15-s*.2},b={x:cV().x+(Math.random()-.5)*s*.3,y:cV().y+(Math.random()-.5)*s*.3};let pts=`${a.x},${a.y} `;
   for(let j=1;j<8;j++){const f=j/8;pts+=`${(a.x+(b.x-a.x)*f+(Math.random()-.5)*s*.35).toFixed(0)},${(a.y+(b.y-a.y)*f+(Math.random()-.5)*s*.35).toFixed(0)} `}pts+=`${b.x},${b.y}`;
   const bo=fx('',{left:0,top:0,zIndex:6},`<svg width="${W2}" height="${H2}"><polyline points="${pts}" fill="none" stroke="#9fd8ff" stroke-width="${i==2?9:6}" opacity=".45" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${i==2?3:2}" stroke-linejoin="round"/></svg>`);
   await A_(bo,[{opacity:1},{opacity:.2},{opacity:1},{opacity:0}],240);bo.remove();if(i<2)c.hit(.25)}
  sfx.thunder();A_(A,[{transform:tr(c.cur,`translateY(${-s*.2}px)`),filter:'drop-shadow(0 0 12px #fff6b0)'},{transform:tr(c.cur),filter:'none'}],400)};
 c.slam=async()=>{const mid={x:(c.cur.x+so(.6).x)/2,y:(c.cur.y+so(.6).y)/2};if(dist>s*1.2)await c.moveTo(mid);
  for(let i=0;i<2;i++){sfx.stomp();smp('thud',.6,.7);shake(3,160);await A_(A,[{transform:tr(c.cur)},{transform:tr(c.cur,`translateY(${-s*.1}px) rotate(${i?-6:6}deg)`)},{transform:tr(c.cur)}],260)}
  sfx.whoosh();await A_(A,[{transform:tr(c.cur)},{transform:tr({x:(c.cur.x+PV.x)/2,y:(c.cur.y+PV.y)/2-s*.7},'rotate(-8deg) scale(1.15)'),offset:.55},{transform:tr({x:PV.x,y:PV.y-s*.05},'scale(1.05)')}],{duration:560,easing:'cubic-bezier(.4,0,.9,.6)'});c.cur={x:PV.x,y:PV.y-s*.05}};
 /* towers: ram the enemy, or swing a giant club or log onto it */
 c.ram=async(prop,stop=.45)=>{let sh=null;
  if(prop){const p=cA(),z=s*.62;sh=fx('',{left:p.x-z/2+ux*s*.32+'px',top:p.y-z/2+uy*s*.32+'px',width:z+'px',height:z+'px',zIndex:4},prop=='wicker'?`<svg viewBox="0 0 24 24" width="100%" height="100%"><rect x="2" y="1" width="20" height="22" rx="3" fill="#b08a4a" stroke="#4a3010" stroke-width="1.2"/><path d="M2 6h20M2 11h20M2 16h20M7 1v22M12 1v22M17 1v22" stroke="#7a5a2a" stroke-width=".8"/></svg>`:crest(H[att[0]]));smp('latch',.6);
   await A_(sh,[{transform:'scale(0)'},{transform:'scale(1)'}],240)}
  await A_(A,Array.from({length:7},(_,i)=>({transform:tr(c.cur,`rotate(${i%2?-3:3}deg)`)})).concat([{transform:tr(c.cur)}]),380);
  const back={x:c.cur.x-ux*s*.15,y:c.cur.y-uy*s*.15};await c.dash(back,200);sfx.whoosh();
  const tgt=so(stop),d=Math.hypot(tgt.x-c.cur.x,tgt.y-c.cur.y),ms=Math.min(650,200+d*.7);
  if(sh)A_(sh,[{transform:'translate(0,0)'},{transform:`translate(${tgt.x-back.x}px,${tgt.y-back.y}px)`}],{duration:ms,easing:'ease-in'});
  await c.dash(tgt,ms,`rotate(${6*sx}deg)`);smp('thud',.8);shake(7,320);
  if(sh)A_(sh,[{opacity:1},{opacity:0}],{duration:250,delay:300});return sh};
 c.tower=async(kind)=>{const p={x:c.cur.x+s/2,y:c.cur.y+s*.2},len=Math.min(dist+s*.2,s*2.4),ang=Math.atan2(cV().y-p.y,cV().x-p.x)*180/Math.PI,w=s*.24;
  const club=fx('',{left:p.x-w/2+'px',top:p.y-len+'px',width:w+'px',height:len+'px',transformOrigin:'50% 100%',zIndex:5},kind=='log'?`<svg viewBox="0 0 20 100" preserveAspectRatio="none" width="100%" height="100%"><rect x="3" y="0" width="14" height="100" rx="6" fill="#8a6038" stroke="#3a2410" stroke-width="1.5"/><path d="M6 20v20M12 50v25M9 80v12" stroke="#5a3a1a" stroke-width="1.5"/><ellipse cx="10" cy="4" rx="6" ry="3" fill="#d8b080"/></svg>`:`<svg viewBox="0 0 20 100" preserveAspectRatio="none" width="100%" height="100%"><path d="M7 100L6 40Q2 6 10 1q8 5 4 39l-1 60z" fill="#6a4428" stroke="#2a1608" stroke-width="1.5"/>${[14,26,38,50].map(y=>`<path d="M3 ${y}h-3M17 ${y}h3" stroke="#16161c" stroke-width="3"/>`).join('')}</svg>`);
  await A_(club,[{transform:'rotate(0) scaleY(0)'},{transform:`rotate(${-sx*20}deg) scaleY(1)`}],{duration:400,easing:'ease-out'});smp('creak',.6);await W(200);sfx.whoosh();
  await A_(club,[{transform:`rotate(${-sx*20}deg)`},{transform:`rotate(${ang+90}deg)`}],{duration:300,easing:'cubic-bezier(.6,0,1,.7)'});smp('thud',.9);smp(rnd(['wood1','wood2','wood3']),.8);shake(8,360);
  A_(club,[{opacity:1},{opacity:0}],{duration:300,delay:350})};
 /* special entrances */
 c.pass=async()=>{const off={x:-uy*s*.4,y:ux*s*.4},P1={x:PV.x-ux*s*1.05+off.x,y:PV.y-uy*s*1.05+off.y},P2={x:PV.x+ux*s*1.05+off.x,y:PV.y+uy*s*1.05+off.y};
  if(!near(c.cur,P1))await c.moveTo(P1);sfx.gallop();c.arm();await A_(c.wp,[{transform:wr(30)},{transform:wr(-70)}],200);
  const run=c.dash(P2,700);await W(330);A_(c.wp,[{transform:wr(-70)},{transform:wr(130)}],140);slash(-50);c.kill();await run};
 c.rope=async()=>{const off={x:-uy*s*.35,y:ux*s*.35},L=Math.min(Math.max(dist,s*.9),s*1.4),S0={x:PV.x-ux*L+off.x,y:PV.y-uy*L+off.y},E={x:PV.x+ux*L+off.x,y:PV.y+uy*L+off.y},anc={x:PV.x+s/2+off.x,y:PV.y-s*1.6+off.y};
  if(!near(c.cur,S0))await c.moveTo(S0);c.arm();say(A,'Yo-ho-HO!',1000);
  const W2=fxl.clientWidth,H2=fxl.clientHeight,rope=fx('',{left:0,top:0,zIndex:3},`<svg width="${W2}" height="${H2}" style="overflow:visible"><line stroke="#b8a070" stroke-width="2.5"/></svg>`),ln=rope.querySelector('line');
  const k=[],N=16;for(let i=0;i<=N;i++){const f=i/N;k.push({transform:tr({x:S0.x+(E.x-S0.x)*f,y:S0.y+(E.y-S0.y)*f+s*.5*(1-(2*f-1)**2)},`rotate(${(f-.5)*30*sx}deg)`)})}
  let live=true;const upd=()=>{if(!live)return;const r=A.getBoundingClientRect(),q=fxl.getBoundingClientRect();ln.setAttribute('x1',anc.x);ln.setAttribute('y1',anc.y);ln.setAttribute('x2',r.left-q.left+r.width*.5);ln.setAttribute('y2',r.top-q.top+r.height*.3);requestAnimationFrame(upd)};upd();
  sfx.whoosh();c.cur=E;const sw=A_(A,k,{duration:820,easing:'ease-in-out'});await W(360);A_(c.wp,[{transform:wr(-60)},{transform:wr(130)}],140);slash(-40);c.kill();await sw;live=false;rope.remove()};
 c.claw=()=>{const p=cV(),cl=fx('',{left:p.x-s*.35+'px',top:p.y-s*.35+'px',width:s*.7+'px',height:s*.7+'px',zIndex:6},`<svg viewBox="0 0 40 40" width="100%" height="100%"><path d="M8 6l12 28M16 4l12 28M24 4l10 24" stroke="#fff" stroke-width="3" stroke-linecap="round" style="filter:drop-shadow(0 0 4px #ff8a6a)"/></svg>`);
  smp(rnd(['punch1','punch2']),.7);A_(cl,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0}],380)};
 /* getting hit, hitting back, and the end of the beaten warrior */
 c.hit=(p=.3)=>{if(c.dead)return;c.hits++;flashEl(V,140);A_(V,[{transform:'none'},{transform:`translate(${ux*s*.06}px,${uy*s*.06}px)`},{transform:'none'}],200);
  sparks(cV(),8);smp(rnd(['clang1','clang2','clang3']),.55,1+Math.random()*.2);smp(rnd(['soft1','soft2','punch1']),.4,1.1);
  if(c.vb)c.vb.set(Math.max(.12,c.vb.v-p*(.8+Math.random()*.5)));
  if(c.hits==1)setTimeout(()=>{if(c.dead||SKIP)return;A_(V,[{transform:'none'},{transform:`translate(${-ux*s*.14}px,${-uy*s*.14}px) rotate(${-sx*8}deg)`},{transform:'none'}],320);
   setTimeout(()=>{if(c.dead)return;flashEl(inn,140);smp(rnd(['metal1','metal2','metal3']),.45,1.2);sparks(cA(),5,'#ffe0a0');if(c.ab)c.ab.set(c.ab.v-(.1+Math.random()*.2))},160)},140)};
 let shards=[];
 c.kill=async()=>{if(c.dead)return;c.dead=true;sfx.boom();smp('thud',.7,.8);
  shake(8,500);const p=cV();
  const wv=fx('wave',{left:p.x-s*.8+'px',top:p.y-s*.8+'px',width:s*1.6+'px',height:s*1.6+'px',borderWidth:'3px'});A_(wv,[{transform:'scale(.1)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:450,easing:'cubic-bezier(.1,.7,.3,1)'});
  sparks(p,14);
  await A_(V,[{transform:'none',filter:'brightness(1)'},{transform:`translate(${ux*s*.12}px,${uy*s*.12}px) rotate(${ux>=0?8:-8}deg)`,filter:'brightness(3)'}],120);
  if(c.vb){c.vb.set(0);const b=c.vb;setTimeout(()=>ovDel(b),600);c.vb=null}
  say({x:p.x,y:PV.y},rnd(c.VAR.say.def),1800,'def');
  /* the beaten piece crumbles: shards tumble off, and a few bits stay behind as debris */
  const vsvg=V.outerHTML.replace(/style="[^"]*"/,'');V.style.visibility='hidden';const N=3,gr=[];
  for(let j=0;j<=N;j++){gr[j]=[];for(let i=0;i<=N;i++){const e=i>0&&i<N&&j>0&&j<N;gr[j][i]=[i*100/N+(e?(Math.random()-.5)*14:0),j*100/N+(e?(Math.random()-.5)*14:0)]}}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=gr[j][i],b=gr[j][i+1],cc=gr[j+1][i+1],d=gr[j+1][i];
   for(const tri of[[a,b,d],[b,cc,d]]){const sh=mk('shard',vsvg,fxl,{width:s+'px',height:s+'px',zIndex:4,clipPath:`polygon(${tri.map(q=>q[0].toFixed(1)+'% '+q[1].toFixed(1)+'%').join(',')})`});
    const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3-50,cy=(tri[0][1]+tri[1][1]+tri[2][1])/3-50,ex=(cx/50+ux*.9)*s*(.5+Math.random()*.6),ey=(cy/50+uy*.9)*s*(.4+Math.random()*.5)+s*.25,up=s*(.3+Math.random()*.4),rot=(Math.random()-.5)*720;
    shards.push(A_(sh,[{transform:tr(PV),opacity:1},{transform:tr({x:PV.x+ex*.45,y:PV.y+ey*.2-up},`rotate(${rot*.4}deg)`),offset:.35,easing:'ease-in'},{transform:tr({x:PV.x+ex,y:PV.y+ey},`rotate(${rot}deg)`),opacity:1,offset:.7},{transform:tr({x:PV.x+ex,y:PV.y+ey},`rotate(${rot}deg)`),opacity:0}],{duration:1100,easing:'linear'}))}}
  for(let i=0;i<6;i++){const sz=s*(.4+Math.random()*.5),du=fx('du',{left:p.x-sz/2+'px',top:PV.y+s*.85-sz/2+'px',width:sz+'px',height:sz+'px',zIndex:2});
   A_(du,[{transform:'scale(.2)',opacity:.9},{transform:`translate(${(Math.random()-.5)*s*1.4}px,${-Math.random()*s*.5}px) scale(2)`,opacity:0}],{duration:800+Math.random()*500,easing:'ease-out'})}
  addDebris(vi,vic,5)};
 /* ---------- the battle itself ---------- */
 setStatus(`${cap1(nameAt(m.from))} attacks!`);
 c.ab=hpBar(A);c.vb=hpBar(sqEl(vi));
 say(A,rnd(AR.say.atk),1500);
 A_(V,Array.from({length:12},(_,i)=>({transform:`translateX(${i%2?-2:2}px)`})).concat([{transform:'none'}]),900);
 try{await (MOVES[key]||MOVES.quickSlash)(c)}catch(e){console.error(e)}
 await c.kill();
 setStatus(m.ep?`En passant! ${cap1(nameAt(m.from))} catches ${theNameAt(vi)} as it rushes past!`:`${cap1(nameAt(m.from))} ${RV[key]||'defeats'} ${theNameAt(vi)}!`);
 await W(420);if(c.after){try{await c.after()}catch(e){console.error(e)}}
 if(c.wp)A_(c.wp,[{opacity:1},{opacity:0}],200);
 /* the winner steps onto the square and hops for joy */
 if(!near(c.cur,PE))await c.moveTo(PE,true);
 smp('cloth1',.5);sfx.sting();await A_(A,[{transform:tr(PE)},{transform:tr(PE,`translateY(${-s*.22}px)`)},{transform:tr(PE)}],{duration:380,easing:'ease-out'});
 for(let i=0;i<6;i++){const a=Math.PI*2*i/6,r=s*.7,sp=fx('sp',{left:PE.x+s/2+'px',top:PE.y+s*.4+'px',width:'14px',height:'14px',margin:'-7px'});
  A_(sp,[{transform:'scale(0)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(1) rotate(180deg)`,opacity:0}],{duration:700,easing:'ease-out'})}
 await Promise.all(shards);await W(150);
 fSkip=null;anims.forEach(a=>{try{a.cancel()}catch(e){}});fxl.innerHTML='';frame.style.transform='';clearOV();SKIP=false;res()})}
/* ---------- every army's signature moves, built from the blocks above ---------- */
const MOVES={
 /* the original mythic moves */
 arrowMount:async c=>{sfx.neigh();await c.A_(c.A,[{transform:c.tr(c.cur)},{transform:c.tr(c.cur,'rotate(-14deg)')},{transform:c.tr(c.cur)}],480);await c.bow(1)},
 orb:c=>c.orb(),cannon:c=>c.cannon(),lightning:c=>c.lightning(),slam:c=>c.slam(),
 /* Greek, Roman, Egyptian, Norse foot soldiers */
 hoplite:async c=>{await c.go(.7);c.arm('spear');await c.swing('bash');c.hit();await c.swing('thrust')},
 bashStab:async c=>{await c.go(.6);c.arm('blade');await c.swing('bash');c.hit();await c.swing('thrust')},
 khopesh:async c=>{await c.go(.6);c.arm('hook');await c.swing('side');c.hit();await c.swing('over')},
 berserk:async c=>{await c.go(.7);c.arm('axe');const off=c.glow('#ff3a2a');sfx.warcry();await c.swing('over',{w:220,d:130});c.hit(.35);await c.swing('over',{w:170,d:110});c.after=off},
 /* Samurai */
 quickSlash:async c=>{await c.go(.6);c.arm();await c.swing('side',{w:170,d:110});c.hit();await c.swing('side',{w:150,d:100})},
 leapCut:async c=>{c.arm('blade');await c.W(150);const p=c.leap({x:c.PV.x-c.ux*c.s*.78,y:c.PV.y-c.uy*c.s*.78},.6,480);c.A_(c.wp,[{transform:'rotate(30deg)'},{transform:'rotate(-80deg)'}],300);await p;await c.swing('over',{w:60,d:120});c.hit(.3);await c.swing('side',{w:180})},
 naginataSpin:async c=>{await c.go(.8);c.arm('spear');await c.swing('spin',{n:2});await c.swing('over')},
 shoulderCharge:async c=>{await c.ram(null,.45)},
 flurry:async c=>{await c.go(.6);c.arm('blade');for(let i=0;i<4;i++){await c.swing(i%2?'over':'side',{w:110,d:85,rot:i*40-60});c.hit(.17)}await c.swing('over',{w:160,d:110})},
 ceremonial:async c=>{await c.go(.72);c.arm('blade');await c.A_(c.A,[{transform:c.tr(c.cur)},{transform:c.tr(c.cur,'rotate(0) scaleY(.88)')},{transform:c.tr(c.cur)}],620);const off=c.glow('#ffd6e0');c.rays('#ffd6e0');await c.W(420);await c.swing('over',{w:200,d:120});c.after=off},
 /* Medieval Knights */
 shieldBash:async c=>{await c.go(.62);c.arm('blade');await c.swing('bash');c.hit();await c.swing('over')},
 cleave:async c=>{await c.go(.78);c.arm('blade');await c.swing('side');c.hit();await c.swing('over',{w:320,d:150})},
 maceFlash:async c=>{await c.go(.62);c.arm('club');await c.swing('side');c.hit();await c.swing('over');const p={x:c.PV.x,y:c.PV.y},f=c.fx('',{left:p.x-c.s*.25+'px',top:p.y-c.s*.25+'px',width:c.s*1.5+'px',height:c.s*1.5+'px',borderRadius:'50%',background:'radial-gradient(#fff,#fff6c8 40%,#0000 70%)'});c.A_(f,[{opacity:1},{opacity:0}],400);sfx.zap()},
 shieldWall:async c=>{await c.ram('shield',.5)},
 lanceCharge:async c=>{c.arm('spear');await c.A_(c.wp,[{transform:'rotate(30deg)'},{transform:'rotate(90deg)'}],260);sfx.gallop();await c.dash({x:c.PV.x-c.ux*c.s*.42,y:c.PV.y-c.uy*c.s*.42},Math.min(650,220+c.dist*.6));c.A_(c.wp,[{transform:'rotate(90deg)'},{transform:`rotate(90deg) translateY(${-c.s*.25}px)`},{transform:'rotate(90deg)'}],200);c.hit(.4)},
 glowFinisher:async c=>{await c.go(.7);c.arm('blade');const off=c.glow('#fff2b0');c.rays('#fff2b0');await c.W(360);await c.swing('over',{w:180,d:120,col:'#fff2b0'});c.after=off},
 /* Aztec */
 macuahuitl:async c=>{await c.go(.62);c.arm('club');await c.swing('side');c.hit();await c.swing('over',{w:320,d:170})},
 fireBottle:async c=>{await c.bottle();c.hit(.4)},
 atlatl:async c=>{for(let i=0;i<2;i++){await c.dart(i);c.hit(.3)}},
 tusks:async c=>{sfx.trumpet();await c.A_(c.A,[{transform:c.tr(c.cur)},{transform:c.tr(c.cur,'rotate(12deg) scale(1.06)')}],380);
  await c.leap({x:c.PV.x-c.ux*c.s*.45,y:c.PV.y-c.uy*c.s*.45},.12,460);smp('thud',1,.6);c.hit(.35);
  sfx.trumpet();await c.A_(c.A,[{transform:c.tr(c.cur)},{transform:c.tr(c.cur,'rotate(12deg) scale(1.08)')}],220);await c.A_(c.A,[{transform:c.tr(c.cur,'rotate(12deg) scale(1.08)')},{transform:c.tr(c.cur,'rotate(-5deg)')}],150);smp('thud',1,.5);c.hit(.3);await c.A_(c.A,[{transform:c.tr(c.cur,'rotate(-5deg)')},{transform:c.tr(c.cur)}],220)},
 pounce:async c=>{sfx.growl();await c.A_(c.A,[{transform:c.tr(c.cur)},{transform:c.tr(c.cur,'scaleY(.85)')}],260);await c.leap({x:c.PV.x-c.ux*c.s*.4,y:c.PV.y-c.uy*c.s*.4},.55,460);
  for(let i=0;i<2;i++){c.claw();c.hit(.25);await c.lunge(.1,110)}
  /* the jaguar itself finishes the fight: it rears up and swats down with a roar */
  sfx.growl();await c.A_(c.A,[{transform:c.tr(c.cur)},{transform:c.tr(c.cur,'rotate(-16deg) scale(1.08)')}],300);sfx.roar();await c.A_(c.A,[{transform:c.tr(c.cur,'rotate(-16deg) scale(1.08)')},{transform:c.tr(c.cur,'rotate(8deg)')}],150);c.claw();smp(rnd(['punch1','punch2']),.9);c.hit(.3);await c.A_(c.A,[{transform:c.tr(c.cur,'rotate(8deg)')},{transform:c.tr(c.cur)}],220)},
 swoop:async c=>{sfx.whoosh();const up={x:c.PV.x-c.ux*c.s*.9,y:c.PV.y-c.uy*c.s*.9-c.s*.9};await c.leap(up,.4,520);await c.A_(c.A,[{transform:c.tr(c.cur,'rotate(-6deg)')},{transform:c.tr(c.cur,'rotate(6deg)')},{transform:c.tr(c.cur,'rotate(-6deg)')}],320);
  c.arm('club');await c.dash({x:c.PV.x-c.ux*c.s*.35,y:c.PV.y-c.uy*c.s*.35},240,'rotate(12deg)');await c.swing('over',{w:100,d:110})},
 clubSlam:c=>c.tower('club'),
 doubleSpin:async c=>{await c.go(.85);c.arm('club');await c.swing('spin',{n:3,ms:1050});await c.swing('over')},
 ritual:async c=>{await c.go(.75);sfx.drum();c.rays(c.AR.plume);const p={x:c.cur.x+c.s/2,y:c.cur.y+c.s*.2};for(const col of[c.AR.plume,c.AR.trim,c.AR.cloth2])for(let i=0;i<6;i++){const sp=c.fx('sp',{left:p.x+'px',top:p.y+'px',background:col});const a=Math.random()*6.28,r=c.s*(.4+Math.random()*.5);c.A_(sp,[{transform:'scale(0)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(1)`,opacity:0}],800)}
  await c.W(300);sfx.drum();await c.W(240);c.arm('club');await c.swing('over',{w:220,d:150})},
 /* Mongols */
 passBy:c=>c.pass(),
 bowShot:async c=>{await c.bow(1)},
 trample:async c=>{await c.A_(c.A,Array.from({length:7},(_,i)=>({transform:c.tr(c.cur,`rotate(${i%2?-3:3}deg)`)})).concat([{transform:c.tr(c.cur)}]),380);sfx.whoosh();await c.leap({x:c.PV.x,y:c.PV.y-c.s*.05},.9,560);c.A_(c.A,[{transform:c.tr(c.cur,'scaleY(.8)')},{transform:c.tr(c.cur)}],260)},
 whirlwind:async c=>{await c.go(.9);c.arm('blade');await c.swing('spin',{n:3,ms:900});await c.swing('side',{w:140,d:100})},
 tripleArrow:async c=>{await c.bow(3)},
 /* Highlanders */
 dirkJab:async c=>{await c.go(.52);c.arm('dagger');await c.swing('thrust',{w:150,d:100});c.hit(.25);await c.swing('thrust',{w:140,d:100})},
 targeCombo:async c=>{await c.go(.62);c.arm('blade');await c.swing('bash');c.hit();await c.swing('side')},
 logSlam:c=>c.tower('log'),
 spinSweep:async c=>{await c.go(.85);c.arm('blade');await c.swing('spin',{n:2});await c.swing('side')},
 warcryCleave:async c=>{await c.go(.75);c.arm('blade');await c.cry();await c.swing('over',{w:260,d:150})},
 /* Persians */
 spearThrust:async c=>{await c.go(.72);c.arm('spear');await c.swing('thrust');c.hit();await c.swing('thrust')},
 scimitar:async c=>{await c.go(.78);c.arm('hook');await c.swing('side');c.hit();await c.swing('side',{w:180,d:120,rot:30})},
 doubleSpear:async c=>{await c.go(.72);c.arm('spear');await c.swing('spin',{n:2});await c.shoot('spear',{from:{x:c.cur.x+c.s/2,y:c.cur.y+c.s*.4},arc:c.s*.15})},
 wickerSpear:async c=>{await c.ram('wicker',.85);c.hit();c.arm('spear');await c.swing('thrust')},
 twinDance:async c=>{await c.go(.7);c.arm('hook');await c.swing('side');c.hit(.22);await c.swing('spin',{n:1,ms:420,hits:0});await c.swing('side',{w:180,rot:40});c.hit(.22);await c.swing('over',{w:200,d:130})},
 goldenSpear:async c=>{await c.go(.85);const off=c.glow('#ffe08a');c.rays('#ffe08a');await c.W(320);await c.shoot('gold',{from:{x:c.cur.x+c.s/2,y:c.cur.y+c.s*.35},arc:c.s*.2});c.after=off},
 /* Pirates */
 ropeSwing:c=>c.rope(),
 pistol:async c=>{await c.gun();c.hit(.35);await c.W(200);await c.gun()},
 shipCannon:c=>c.cannon(true),
 flurryPistol:async c=>{await c.go(.6);c.arm('blade');for(let i=0;i<3;i++){await c.swing(i%2?'over':'side',{w:120,d:90});c.hit(.18)}await c.dash({x:c.cur.x-c.ux*c.s*.3,y:c.cur.y-c.uy*c.s*.3},220);await c.gun()},
 blunderbuss:async c=>{await c.gun(true);c.after=async()=>{say(c.A,'Har har HAR!',1300);sfx.laugh();for(let i=0;i<3;i++)await c.A_(c.A,[{transform:c.tr(c.cur)},{transform:c.tr(c.cur,`translateY(${-c.s*.06}px)`)},{transform:c.tr(c.cur)}],180)}}
};
/* ---------- promotion: the pawn spins, light floods the board, the chosen warrior rises out of the mist ---------- */
function promote(m){return new Promise(async res=>{const anims=[],waits=[];SKIP=false;
 const A_=(el,k,o)=>{const a=el.animate(k,Object.assign({fill:'forwards',easing:'ease-in-out'},typeof o=='number'?{duration:o}:o));anims.push(a);if(SKIP)a.finish();return a.finished.catch(()=>{})};
 const W=ms=>SKIP?Promise.resolve():new Promise(r=>{const t=setTimeout(r,ms);waits.push(()=>{clearTimeout(t);r()})});
 fSkip=()=>{SKIP=true;anims.forEach(a=>{try{a.finish()}catch(e){}});waits.forEach(f=>f())};
 const P=sqPos(m.to),s=P.s,c=m.piece[0],T=promoT(m),Q=pieceSvg(m.to),cx=P.x+s/2,cy=P.y+s/2,frame=board.parentNode;
 Q.style.opacity=0;
 const at=(dy,extra)=>`translate(${P.x}px,${P.y+dy}px)${extra?' '+extra:''}`;
 const pw=mk('fa',pc(c+'P'),fxl,{width:s+'px',height:s+'px',zIndex:3,transform:at(0)});
 setStatus(`${cap1(theName(pid[m.to],c+'P'))} reached the far side!`);sfx.magic();sfx.swell();
 const halo=mk('fx','',fxl,{left:cx-s+'px',top:cy-s+'px',width:s*2+'px',height:s*2+'px',borderRadius:'50%',background:'radial-gradient(#fff8d0,#ffe08a88 40%,#ffe08a00 70%)',zIndex:2});
 A_(halo,[{transform:'scale(.2)',opacity:0},{transform:'scale(1.2) rotate(90deg)',opacity:1}],1700);
 for(let i=0;i<14;i++){const a=Math.random()*Math.PI*2,r=s*(.9+Math.random()*.7),sp=mk('fx sp','',fxl,{left:cx+'px',top:cy+'px',width:'12px',height:'12px',margin:'-6px',zIndex:4});
  A_(sp,[{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(1)`,opacity:0},{opacity:1,offset:.3},{transform:'translate(0,0) scale(.2)',opacity:0}],{duration:800,delay:Math.random()*800,easing:'ease-in'})}
 await A_(pw,[{transform:at(0,'rotateY(0)'),filter:'brightness(1)'},{transform:at(-s*.18,'rotateY(2160deg)'),filter:'brightness(4) drop-shadow(0 0 12px #fff6b0)'}],{duration:1700,easing:'cubic-bezier(.5,0,.9,.6)'});
 sfx.chime();
 const light=mk('fx','',fxl,{left:0,top:0,width:'100%',height:'100%',borderRadius:'14px',zIndex:7,background:`radial-gradient(circle at ${cx}px ${cy}px,#fff 0,#fff 45%,#fff6d8 75%,#ffe9a8 100%)`});
 const R=Math.hypot(fxl.clientWidth,fxl.clientHeight);
 await A_(light,[{clipPath:`circle(0px at ${cx}px ${cy}px)`},{clipPath:`circle(${R}px at ${cx}px ${cy}px)`}],{duration:420,easing:'ease-in'});
 pw.remove();halo.remove();
 const mist=[];for(let i=0;i<12;i++){const sz=s*(1.1+Math.random()*1.3),e=mk('fx','',fxl,{left:cx-sz/2+(Math.random()-.5)*s*1.5+'px',top:cy-sz/2+(Math.random()-.5)*s*1.1+'px',width:sz+'px',height:sz+'px',borderRadius:'50%',background:'radial-gradient(#f2efffee,#e6e2ff88 40%,#e6e2ff00 70%)',zIndex:5});mist.push(e)}
 const q=mk('fa',pc(c+T),fxl,{width:s+'px',height:s+'px',transformOrigin:'50% 92%',zIndex:4,opacity:0});
 await W(450);setStatus('Out of the mist…');
 await A_(light,[{opacity:1},{opacity:0}],{duration:1000,easing:'ease-out'});light.remove();
 sfx.fanfare();
 A_(q,[{transform:at(s*.3,'scale(.45)'),opacity:0,filter:'brightness(3) blur(3px)'},{transform:at(-s*.12,'scale(1.2)'),opacity:1,filter:'brightness(1.7) blur(0px)',offset:.7},{transform:at(0),opacity:1,filter:'brightness(1) blur(0px)'}],{duration:1400,easing:'ease-out'});
 await W(500);
 mist.forEach(e=>{const a=Math.random()*Math.PI*2;A_(e,[{transform:'scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*s*1.6}px,${Math.sin(a)*s*1.2}px) scale(1.9)`,opacity:0}],{duration:1700+Math.random()*700,easing:'ease-out'})});
 await W(500);setStatus(PROMO_SAY[T](ARMIES[H[c]].adj));sfx.sting();
 const wv=mk('fx wave','',fxl,{left:cx-s+'px',top:cy-s+'px',width:s*2+'px',height:s*2+'px',borderWidth:'3px',borderColor:'#ffe08a',zIndex:6});
 A_(wv,[{transform:'scale(.1)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:600,easing:'cubic-bezier(.1,.7,.3,1)'});
 await W(1400);
 fSkip=null;anims.forEach(a=>{try{a.cancel()}catch(e){}});fxl.innerHTML='';frame.style.transform='';Q.style.opacity='';SKIP=false;res()})}
