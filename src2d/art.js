/* ---------- 2D piece art: bronze-statue figures in each army's colours, with the army's own headgear, weapon and chariot ---------- */
const hx=h=>{h=h.replace('#','');if(h.length==3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lum=c=>{const[r,g,b]=hx(c);return(.299*r+.587*g+.114*b)/255};
const solid=c=>String(c||'').startsWith('#')?c:'#c8a050';
/* statue colours for an army: body (b*), trim (t*), outline (Z) */
const PAL={};
for(const k of HK){const A=ARMIES[k];let m=A.m;if(lum(m)<.2)m=mix(m,'#9aa0b0',.35);
 PAL[k]={a:mix(m,'#ffffff',.42),m,z:mix(A.z,'#000',.15),t:solid(A.trim),tl:mix(solid(A.trim),'#fff',.6),td:mix(solid(A.trim),'#000',.45)}}
document.getElementById('defs').innerHTML=HK.map(k=>{const h=PAL[k];return `<linearGradient id="g_${k}" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="${h.a}"/><stop offset=".28" stop-color="${h.m}"/><stop offset=".46" stop-color="${h.a}" stop-opacity=".95"/><stop offset=".7" stop-color="${h.m}"/><stop offset="1" stop-color="${h.z}"/></linearGradient><linearGradient id="t_${k}" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="${h.tl}"/><stop offset=".4" stop-color="${h.t}"/><stop offset=".55" stop-color="${h.tl}"/><stop offset="1" stop-color="${h.td}"/></linearGradient>`}).join('');
/* headgear drawn around a head of radius 7.5 centred at 0,0 */
const HAT={
 greek:(T,Z,A)=>`<path d="M-8.5 1a8.5 8.5 0 0 1 17 0v4h-3v-3h-11v3h-3z" fill="${T}" stroke="${Z}" stroke-width="1.2"/><path d="M-9-4q9-13 18 0q-9-6-18 0z" fill="${A.plume}" stroke="${Z}" stroke-width="1"/>`,
 roman:(T,Z,A)=>`<path d="M-8.5 1a8.5 8.5 0 0 1 17 0l2 3h-4v-2h-13v2h-4z" fill="${T}" stroke="${Z}" stroke-width="1.2"/><path d="M-11-7h22v4h-22z" rx="2" fill="${A.plume}" stroke="${Z}" stroke-width="1"/>`,
 egypt:(T,Z,A)=>`<path d="M-8.5 1a8.5 8.5 0 0 1 17 0l3 11h-5l-2-8h-9l-2 8h-5z" fill="#f2e6c0" stroke="${Z}" stroke-width="1.1"/><path d="M-9 1h18M-10 5h4M6 5h4M-11 9h4M7 9h4" stroke="${A.cloth2}" stroke-width="1.6"/><circle cx="0" cy="-6" r="1.6" fill="${A.trim}"/>`,
 norse:(T,Z,A)=>`<path d="M-8.5 1a8.5 8.5 0 0 1 17 0z" fill="${T}" stroke="${Z}" stroke-width="1.2"/><path d="M-8-2q-8-2-8-11q4 6 9 6zM8-2q8-2 8-11q-4 6-9 6z" fill="#f2ead8" stroke="${Z}" stroke-width="1"/><path d="M-1 0h2v7h-2z" fill="${T}"/>`,
 samurai:(T,Z,A)=>`<path d="M-15 0L0-11L15 0q-15 3-30 0z" fill="#3a3028" stroke="${Z}" stroke-width="1.2"/><circle cx="0" cy="-8" r="1.6" fill="${A.cloth2}"/>`,
 knights:(T,Z,A)=>`<path d="M-7.5 0a7.5 7.5 0 0 1 15 0" fill="${T}" stroke="${Z}" stroke-width="1.2"/><path d="M-13 0q13-4 26 0q-13 4-26 0z" fill="${T}" stroke="${Z}" stroke-width="1.2"/>`,
 aztec:(T,Z,A)=>`<path d="M-8-1h16v3h-16z" fill="${A.trim}" stroke="${Z}" stroke-width=".8"/><path d="M-6-1l-3-12 4 10zM0-1l0-15 2 14zM6-1l4-12-5 10z" fill="${A.plume}" stroke="${Z}" stroke-width=".8"/><path d="M-3-1l-1-11 3 10zM3-1l2-11-3 10z" fill="${A.cloth2}" stroke="${Z}" stroke-width=".6"/>`,
 mongol:(T,Z,A)=>`<path d="M-7 0q0-11 7-12q7 1 7 12z" fill="${A.cloth}" stroke="${Z}" stroke-width="1.1"/><path d="M-10 1q10-5 20 0q0 4-20 0z" fill="#7a5a3a" stroke="${Z}" stroke-width="1.1"/><path d="M0-12v-3" stroke="${A.trim}" stroke-width="2"/>`,
 highland:(T,Z,A)=>`<path d="M-11-2q11-9 22 0q-11 4-22 0z" fill="${A.cloth2}" stroke="${Z}" stroke-width="1.1"/><path d="M-8-1h16v2.4h-16z" fill="#c8302a"/><circle cx="0" cy="-8.5" r="2.4" fill="#c8302a" stroke="${Z}" stroke-width=".8"/>`,
 persian:(T,Z,A)=>`<path d="M-7 1l1-14h12l1 14z" fill="${A.cloth}" stroke="${Z}" stroke-width="1.1"/><path d="M-7 -2h14" stroke="${A.trim}" stroke-width="2"/><circle cx="0" cy="-8" r="1.5" fill="${A.trim}"/>`,
 india:(T,Z,A)=>`<path d="M-9.5 2q-3-14 9.5-15q12.5 1 9.5 15q-9.5-4-19 0z" fill="#e07a1f" stroke="${Z}" stroke-width="1.1"/><path d="M-8-3q8-6 16 2M-7-8q8-4 13 3" fill="none" stroke="${Z}" stroke-width=".8" opacity=".6"/><circle cx="0" cy="-6" r="1.7" fill="#ff3a4a" stroke="${Z}" stroke-width=".6"/>`,
 pirate:(T,Z,A)=>`<path d="M-8.2 0a8.2 8.2 0 0 1 16.4 0z" fill="${A.cloth2}" stroke="${Z}" stroke-width="1.1"/><path d="M7 -1l6 4-3 1zM7 0l5 7-3-1z" fill="${A.cloth2}" stroke="${Z}" stroke-width=".8"/><circle cx="-3" cy="-4" r="1" fill="#fff"/><circle cx="2" cy="-5" r="1" fill="#fff"/>`};
const hat=(k,x,y,s,T,Z)=>`<g transform="translate(${x} ${y}) scale(${s})">${(HAT[k]||HAT.greek)(T,Z,ARMIES[k])}</g>`;
/* what kind of weapon an army's piece holds, for the art and the battle props */
const WKIND={sword:'blade',katana:'blade',cutlass:'blade',saber:'blade',dirk:'dagger',claymore:'blade',khopesh:'hook',spear:'spear',lance:'spear',naginata:'spear',goldSpear:'spear',staff:'staff',scepter:'staff',crook:'staff',lotus:'staff',bolt:'staff',axe:'axe',hammer:'club',mace:'club',macuahuitl:'club',club:'club',bow:'bow',pistol:'gun',blunderbuss:'gun'};
const wOf=(k,t)=>{const c=ARMIES[k].pc[t]||{},w=(c.r&&c.r[0])||(c.l&&c.l[0])||(c.rider&&((c.rider.r&&c.rider.r[0])||(c.rider.l&&c.rider.l[0])));return w||'sword'};
const wKind=(k,t)=>WKIND[wOf(k,t)]||'blade';
/* weapon drawings: hilt at 0,0, pointing up (-y), about 90 units long */
function wpnSvg(kind,A){const m=solid(A.metal),Z='#20140a',wd='#6b4422';
 switch(kind){
  case'spear':return`<path d="M0 12V-84" stroke="${wd}" stroke-width="4" stroke-linecap="round"/><path d="M-5-80L0-100L5-80z" fill="${m}" stroke="${Z}" stroke-width="1.5"/>`;
  case'axe':return`<path d="M0 12V-82" stroke="${wd}" stroke-width="4.5" stroke-linecap="round"/><path d="M1-80q24-8 20 14q-8-7-20-5z" fill="${m}" stroke="${Z}" stroke-width="1.5"/>`;
  case'club':return`<path d="M-3 12L-3-30L-8-76Q0-92 8-76L3-30L3 12z" fill="${wd}" stroke="${Z}" stroke-width="1.5"/><path d="M-8-72l-4 2M-7-60l-4 2M-5-48l-4 2M8-72l4 2M7-60l4 2M5-48l4 2" stroke="#222" stroke-width="3"/>`;
  case'staff':return`<path d="M0 12V-80" stroke="${wd}" stroke-width="4" stroke-linecap="round"/><circle cy="-86" r="8" fill="${A.glow||'#9fe0ff'}" stroke="${Z}" stroke-width="1.5"/>`;
  case'hook':return`<path d="M-2 12V-40q-12-30 8-46q14-8 18 6q-12-4-16 8q-4 12 2 32z" fill="${m}" stroke="${Z}" stroke-width="1.5"/><rect x="-4" y="-2" width="8" height="14" fill="${wd}"/>`;
  case'dagger':return`<rect x="-3" y="0" width="6" height="12" fill="${wd}"/><path d="M-8-2h16v-4h-16z" fill="${A.trim}"/><path d="M-3.5-6L0-50L3.5-6z" fill="#e3e9f2" stroke="${Z}" stroke-width="1.3"/>`;
  case'gun':return`<path d="M-4 12l2-20h6l2 20z" fill="${wd}" stroke="${Z}" stroke-width="1.4"/><path d="M-3-8V-62h6V-8z" fill="#3a3a44" stroke="${Z}" stroke-width="1.4"/><path d="M-5-62h10v-6h-10z" fill="#3a3a44" stroke="${Z}" stroke-width="1.4"/>`;
  case'bow':return`<path d="M-6-70Q30-30-6 10" fill="none" stroke="${wd}" stroke-width="5" stroke-linecap="round"/><path d="M-6-70V10" stroke="#eee" stroke-width="1.2"/>`;
  default:return`<rect x="-3" y="0" width="6" height="14" rx="2" fill="${wd}"/><path d="M-10-2h20v-5h-20z" fill="${A.trim}" stroke="${Z}" stroke-width="1"/><path d="M-4-7L-4-80L0-92L4-80L4-7z" fill="#e3e9f2" stroke="${Z}" stroke-width="1.4"/><path d="M0-10V-84" stroke="#fff" stroke-width="1" opacity=".6"/>`}}
/* towers (rooks): one building per army, drawn on the 0..100 statue grid (ground at y=79) */
/* the Rook is a chariot (the old "rukh"): a small team animal pulls a wheeled car with a driver from the army */
/* the Pirates' Rook is a rowboat with a pirate pulling the oars */
function boatArt(k,b,t,l,st,ci,Z,A,G,T){return `<path d="M50 70V30" stroke="${Z}" stroke-width="0"/>`
  +st('M44 54L20 76',2.6,'#6b4422')+st('M56 54L80 76',2.6,'#6b4422')
  +b('M45 58L46 46h8l1 12z')+t('M45 52h10v2.6H45z')+ci(50,40,5.2)+hat(k,50,40,.72,T,Z)+ci(44,54,2.4,T)+ci(56,54,2.4,T)
  +`<path d="M74 66V36" stroke="${Z}" stroke-width="1.6"/><path d="M74 36h12v8H74z" fill="#1a1a1e" stroke="${Z}" stroke-width="1"/><circle cx="80" cy="40" r="1.6" fill="#f2efe6"/>`
  +b('M22 62h56q-3 17-20 17H42q-17 0-20-17z')+t('M20 62h60v-3.4H20z')+l('M25 69h50')
  +`<path d="M18 79l5-5M82 79l-5-5" stroke="#6b4422" stroke-width="3" stroke-linecap="round"/>`}
function chariotArt(k,b,t,l,st,ci,Z,A,G,T){if(A.pc.R.boat)return boatArt(k,b,t,l,st,ci,Z,A,G,T);const jag=A.pc.N.mount=='jaguar';
 const horse=st('M67 52q10 2 10 14q0 6-4 10',3.5,T)+st('M60 60L58 70L57 79',5)+st('M66 58L68 68L66 79',5)
  +`<ellipse cx="55" cy="53" rx="15" ry="9.5" transform="rotate(-20 55 53)" fill="${G}" stroke="${Z}" stroke-width="1.4"/>`
  +st('M45 52L40 64L41 79',4.5)+st('M49 55L46 67L48 79',4.5)+t('M54 79h6v-3h-6zM63 79h6v-3h-6zM38 79h6v-3h-6zM45 79h6v-3h-6z')
  +b('M49 47C46 39 44 32 42 24L40 15L36 20C31 20 26 23 24 27L26 31C29 30 32 31 34 32L38 40C38 44 40 48 43 50Z')
  +(jag?[[52,50],[58,56],[47,40],[60,47],[43,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="none" stroke="${Z}" stroke-width="1.3"/>`).join(''):st('M42 22c3 6 5 13 7 21M45 20c2 4 4 8 5 13',3,T))
  +`<circle cx="35" cy="24" r="1.6" fill="${Z}"/>`+l('M27 30q4-1 8 2');
 const sp=[0,30,60,90,120,150].map(a=>{const r=a*Math.PI/180,x=Math.cos(r)*9.5,y=Math.sin(r)*9.5;return `M${(66-x).toFixed(1)} ${(69-y).toFixed(1)}L${(66+x).toFixed(1)} ${(69+y).toFixed(1)}`}).join('');
 return `<g transform="translate(27 79) scale(.6) translate(-52 -79)">${horse}</g>`
  +st('M40 61L54 63',2.6,T)
  +b('M53 69V55q0-5 5-5h17v19z')+t('M53 55h22v-3H58q-5 0-5 3z')+l('M56 62h17')
  +st('M63 40L67 50',4.5)+b('M60 51L62 38h9l1 13z')+t('M61 45h11v2.6H61z')+st('M62 41q-9 3-22 13',1.4,Z)+st('M62 42L52 47',3.6)+ci(51,47,2.4,T)
  +ci(66,32,5.2)+hat(k,66,32,.7,T,Z)
  +`<circle cx="66" cy="69" r="10" fill="none" stroke="${Z}" stroke-width="4.4"/><circle cx="66" cy="69" r="10" fill="none" stroke="${T}" stroke-width="2.4"/>`
  +`<path d="${sp}" stroke="${Z}" stroke-width="1.4"/>`+ci(66,69,2.6,T)}
const shieldArt=(k,x,y,s)=>{const A=ARMIES[k];return `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="12" cy="12" r="11.2" fill="${A.z}" stroke="${solid(A.trim)}" stroke-width="1.6"/>${A.emb}</g>`};
const EMB={P:[44.6,51.5],N:[49,44],B:[44.6,57],R:[54,52],Q:[44.6,58],K:[44.6,40.5]};
function pc(p,face){const k=H[p[0]],h=PAL[k],A=ARMIES[k],G=`url(#g_${k})`,T=`url(#t_${k})`,Z=h.z;
 const b=(d,f)=>`<path d="${d}" fill="${f||G}" stroke="${Z}" stroke-width="1.4" stroke-linejoin="round"/>`;
 const t=d=>b(d,T);
 const l=(d,w)=>`<path d="${d}" fill="none" stroke="${Z}" stroke-width="${w||1}" stroke-linecap="round" opacity=".55"/>`;
 const st=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c||G}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const ci=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||G}" stroke="${Z}" stroke-width="1.2"/>`;
 const base=`<ellipse cx="50" cy="95" rx="21" ry="3.4" fill="#000" opacity=".38"/>`;
 let f='',em=true;
 if(p[1]=='P')f=b('M42 79v-11h6v11zM52 79v-11h6v11z')+t('M41 79h8v-3h-8zM51 79h8v-3h-8z')+b('M37 69c0-12 4-22 13-22s13 10 13 22z')+l('M40 64h20M41 67h18M45 50v7M55 50v7')+t('M38 58h24v4H38z')
  +st('M39 50q-6 8-3 17',5.5)+st('M61 50q2-8-4-13',5.5)+ci(39,50,4.5,T)+ci(61,50,4.5,T)
  +ci(50,37,7.5)+hat(k,50,37,1,T,Z)
  +`<g class="wpn" transform="translate(61 53) rotate(22) scale(.36)">${wpnSvg(wKind(k,'P'),A)}</g>`;
 else if(p[1]=='N'&&A.pc.N.mount=='elephant'){
  f=b('M36 79V60h7v19zM47 79V62h7v19zM59 79V62h7v19zM68 79V60h7v19z')+t('M35.5 79h8v-2.6h-8zM46.5 79h8v-2.6h-8zM58.5 79h8v-2.6h-8zM67.5 79h8v-2.6h-8z')
  +`<ellipse cx="57" cy="54" rx="21" ry="13.5" fill="${G}" stroke="${Z}" stroke-width="1.4"/>`+st('M77 52q5 4 3 12',2.6,G)
  +st('M27 50q-6 8-4 18q1 6 5 4',6.5,Z)+st('M27 50q-6 8-4 18q1 6 5 4',4.2,G)+ci(33,45,11)
  +`<ellipse cx="40" cy="46" rx="6.5" ry="10" fill="${G}" stroke="${Z}" stroke-width="1.2"/>`+`<path d="M28 53q-7 4-11 0q5-1 9-4z" fill="#f4efe2" stroke="${Z}" stroke-width="1"/>`
  +`<circle cx="30" cy="42" r="1.5" fill="${Z}"/>`+l('M40 40q3 6 0 12')
  +b('M43 43h29v11H43z',A.cloth2)+t('M43 43h29v-2.6H43zM43 54h29v-2.4H43z')
  +b('M53 41L55 29h8l1 12z')+t('M54 36h10v2.6H54z')+ci(59,24,4.6)+hat(k,59,24,.62,T,Z)
  +st('M62 31L69 23',3.6)+`<g transform="translate(69 24) rotate(20) scale(.3)">${wpnSvg(wKind(k,'N'),A)}</g>`;em=false}
 else if(p[1]=='N'){const jag=ARMIES[k].pc.N.mount=='jaguar';
  f=st('M67 52q10 2 10 14q0 6-4 10',3.5,T)+st('M60 60L58 70L57 79',5)+st('M66 58L68 68L66 79',5)
  +`<ellipse cx="55" cy="53" rx="15" ry="9.5" transform="rotate(-35 55 53)" fill="${G}" stroke="${Z}" stroke-width="1.4"/>`
  +st('M45 48L36 52L36 60',4.5)+st('M48 52L41 58L42 64',4.5)+t('M54 79h6v-3h-6zM63 79h6v-3h-6z')
  +b('M49 47C46 39 44 32 42 24L40 15L36 20C31 20 26 23 24 27L26 31C29 30 32 31 34 32L38 40C38 44 40 48 43 50Z')
  +(jag?[[52,50],[58,56],[47,40],[60,47],[43,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="none" stroke="${Z}" stroke-width="1.3"/>`).join(''):st('M42 22c3 6 5 13 7 21M45 20c2 4 4 8 5 13',3,T))
  +`<circle cx="35" cy="24" r="1.6" fill="${Z}"/>`+l('M27 30q4-1 8 2M32 33l8-7')
  +st('M56 46L50 54',4)+b('M52 45L54 30h8l1 15z')+t('M53 39h10v3H53z')+ci(58,25,4.6)+hat(k,58,25,.62,T,Z)
  +st('M61 32L68 24',3.6)+`<g transform="translate(68 25) rotate(20) scale(.3)">${wpnSvg(wKind(k,'N'),A)}</g>`;em=false}
 else if(p[1]=='B')f=b('M33 79C35 64 39 52 43 44h14C61 52 65 64 67 79z')+l('M39 78c1-10 3-19 6-28M61 78c-1-10-3-19-6-28')+t('M45 79L48 53h4l3 26z')+t('M42 51h16v2.6H42z')
  +b('M43 46L34 53L37 58L46 52z')+b('M57 46L65 57L61 60L55 52z')+ci(33,53,2.8)+ci(62.5,59,2.5)
  +`<g transform="translate(31 56) rotate(-4) scale(.5)">${wpnSvg(wKind(k,'B')=='bow'?'bow':wKind(k,'B')=='gun'?'gun':'staff',A)}</g>`
  +ci(50,36,6)+b('M44 37q6 22 12 0q-6 5-12 0z',T)+l('M48 43v6M52 43v6')
  +b('M42 31C44 22 50 14 62 6C56 14 57 22 58 31z',A.plume)+`<ellipse cx="50" cy="31" rx="14" ry="3.2" fill="${G}" stroke="${Z}" stroke-width="1.3"/>`+t('M43 28.5h14v2.4H43z');
 else if(p[1]=='R')f=chariotArt(k,b,t,l,st,ci,Z,A,G,T);
 else if(p[1]=='Q')f=b('M42 26c-3 10-2 20 1 26h14c3-6 4-16 1-26z',A.hair)
  +b('M32 79C34 64 39 52 43 45h14C61 52 66 64 68 79z')+l('M38 78c2-10 4-18 7-26M62 78c-2-10-4-18-7-26')+t('M44 79L50 54l6 25z')+t('M32 79q18 4 36 0v-2.4q-18 4-36 0z')
  +b('M44 45L45 33h10l1 12z')+st('M45 34q5 5 10 0',1.6,T)+st('M45.5 36q-4 6 2.5 10',4)+st('M54.5 36q4 6-2.5 10',4)+st('M43 49q7 4 14 0',2,T)+ci(50,45.5,3.2,T)
  +ci(50,27,5.8)+t('M43.5 23l.5-7 3 3.5 3-6 3 6 3-3.5.5 7z')+`<circle cx="50" cy="19" r="1.3" fill="${A.plume}"/><circle cx="46" cy="21.3" r=".9" fill="#fff"/><circle cx="54" cy="21.3" r=".9" fill="#fff"/>`;
 else f=b('M33 79C33 62 37 46 42 38h16C63 46 67 62 67 79z',A.cloth2&&lum(A.cloth2)>.12?A.cloth2:G)+l('M38 78c0-12 2-24 5-34M62 78c0-12-2-24-5-34')
  +b('M43 79v-9h5.5v9zM51.5 79v-9h5.5v9z')+t('M42.5 79h6.5v-3h-6.5zM51 79h6.5v-3H51z')+b('M40 61h20l2 10H38z')+l('M44 61l-1 10M50 61v10M56 61l1 10')
  +b('M41 61L42 39h16l1 22z')+l('M50 41v15M43 48q7 3 14 0')+t('M40 57.5h20V61H40z')
  +st('M41.5 42q-2 8 6.5 11.5',5)+st('M58.5 42q2 8-6.5 11.5',5)+`<ellipse cx="41.5" cy="40" rx="5.5" ry="3.8" fill="${T}" stroke="${Z}" stroke-width="1.2"/><ellipse cx="58.5" cy="40" rx="5.5" ry="3.8" fill="${T}" stroke="${Z}" stroke-width="1.2"/>`
  +`<path d="M48.8 56h2.4v19l-1.2 3-1.2-3z" fill="${h.tl}" stroke="${Z}" stroke-width=".9"/>`+t('M44 53.6h12v2.6H44z')+ci(50,51.5,3)+ci(50,47.6,1.6,T)
  +ci(50,30,6)+b('M45 32q5 11 10 0q-5 3-10 0z',A.hair)+t('M43 26l.5-9 3 4.5 3.5-7 3.5 7 3-4.5.5 9z')+t('M43 24h14v3H43z')+`<circle cx="50" cy="25.5" r="1.2" fill="${A.plume}"/><circle cx="46" cy="25.5" r=".8" fill="#fff"/><circle cx="54" cy="25.5" r=".8" fill="#fff"/>`;
 const e=p[1]=='R'&&A.pc.R.boat?[44.6,64]:EMB[p[1]],emb=em&&p[1]!='R'?shieldArt(k,e[0],e[1],.45):p[1]=='R'?shieldArt(k,e[0],e[1],.45):'';
 return `<svg viewBox="0 0 100 100"${face?' style="transform:scaleX(-1)"':''}>${base}<g transform="translate(50 95) scale(1.17) translate(-50 -79)">${f}${emb}</g></svg>`}
