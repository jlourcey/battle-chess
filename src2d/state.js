/* ---------- state ---------- */
const pl=(n,s,p)=>n+" "+(/s$/.test(n)?p:s);
const rnd=a=>a[Math.random()*a.length|0];
let store={};try{store=JSON.parse(localStorage.getItem('bchess')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('bchess',JSON.stringify(store))}catch(e){}};
let bad=null,S=fresh(),hist=[],caps={w:[],b:[]},moves=[],sel=-1,targets=[],last=null,busy=false,over=false,endInfo=null,hintMv=null;
let mode=store.mode||'local',level=store.level||1,scenes=store.scenes!==false,teach=!!store.teach;muted=!!store.muted;
if(store.H&&ARMIES[store.H.w]&&ARMIES[store.H.b]&&store.H.w!=store.H.b)H=store.H;
if(mode=='online')mode='local';
const net={peer:null,conn:null,host:false,live:false,code:null,side:null,data:null,pending:false,retry:null};
const board=$('#board'),statusEl=$('#status');
const flip=()=>mode=='online'&&net.side=='b';
const hn=c=>ARMIES[H[c]].name;
const promoArt=p=>pc(p);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
/* ---------- warrior names: a King and one Champion per side ---------- */
const CHAMP={w:{P:52,N:62,B:61,R:63,Q:59},b:{P:12,N:6,B:5,R:7,Q:3}};
const clean=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,18);
function normNames(n){const o={};for(const c of['w','b']){const x=(n&&n[c])||{};o[c]={k:clean(x.k),c:clean(x.c),t:'PNBRQ'.includes(x.t)&&x.t?x.t:'N'}}return o}
let NM=normNames(store.names);
function named(id,p){const c=p[0],n=NM[c];if(p[1]=='K'&&n.k)return n.k;if(n.c&&id!=null&&id===CHAMP[c][n.t])return n.c;return null}
const nameOf=(id,p)=>named(id,p)||`${ARMIES[H[p[0]]].adj} ${NAMES[p[1]]}`;
const theName=(id,p)=>named(id,p)||`the ${ARMIES[H[p[0]]].adj} ${NAMES[p[1]]}`;
const nameAt=sq=>nameOf(pid[sq],S.b[sq]),theNameAt=sq=>theName(pid[sq],S.b[sq]);
/* ---------- who is who: every warrior keeps an id (its starting square) so the report card can follow it ---------- */
const initIds=()=>S.b.map((p,i)=>p?i:null);
let pid=initIds(),log=[],danger={};
function moveIds(p0,m,vi){const p=p0.slice();if(vi!=m.to)p[vi]=null;p[m.to]=p[m.from];p[m.from]=null;
 if(m.castle=='K'){p[m.from+1]=p[m.from+3];p[m.from+3]=null}if(m.castle=='Q'){p[m.from-1]=p[m.from-4];p[m.from-4]=null}return p}
function commit(m){const vi=m.ep?((m.from&~7)|(m.to&7)):m.to;
 hist.push({S,caps:{w:caps.w.slice(),b:caps.b.slice()},last,moves:moves.slice(),pid:pid.slice(),log:log.slice(),danger:Object.assign({},danger),deb:DEB.slice()});
 if(m.cap){caps[m.piece[0]].push(m.cap);log.push({n:moves.length,a:pid[m.from],ap:m.piece,v:pid[vi],vp:m.cap})}
 pid=moveIds(pid,m,vi);S=make(S,m);last=m;moves.push(m.promo?[m.from,m.to,promoT(m)]:[m.from,m.to]);
 for(let s=0;s<64;s++){const p=S.b[s];if(p&&p[1]!='K'&&attacked(S.b,s,opp(p[0])))danger[pid[s]]=(danger[pid[s]]||0)+1}}
/* ---------- debris: broken bits of beaten warriors stay on the board ---------- */
let DEB=[];
function addDebris(sq,p,n=5){const A=PAL[H[p[0]]];for(let i=0;i<n;i++)DEB.push({sq,x:15+Math.random()*70,y:45+Math.random()*45,r:3+Math.random()*5,a:Math.random()*360,c:rnd([A.m,A.a,A.z,A.t])});while(DEB.length>60)DEB.shift()}
function clearDebris(){DEB=[]}
function debSvg(sq){const d=DEB.filter(x=>x.sq==sq);if(!d.length)return'';
 return `<svg class="deb" viewBox="0 0 100 100">${d.map(x=>`<path d="M0 ${-x.r}L${x.r} ${x.r*.6}L${-x.r*.8} ${x.r*.8}z" transform="translate(${x.x.toFixed(1)} ${x.y.toFixed(1)}) rotate(${x.a|0})" fill="${x.c}" stroke="#0007" stroke-width=".8" opacity=".85"/>`).join('')}</svg>`}
/* ---------- drawing the board and the page around it ---------- */
const PTS={P:1,N:3,B:3,R:5,Q:9,K:0};
function render(){const chk=inCheck(S,S.turn)?S.b.indexOf(S.turn+'K'):-1,fl=flip();let html='';
 for(let v=0;v<64;v++){const i=fl?63-v:v,p=S.b[i],r=i>>3,f=i&7,t=targets.find(m=>m.to==i);
  let cl='sq'+((r+f)%2?' d':'')+(last&&(last.from==i||last.to==i)?' last':'')+(i==sel?' sel':'')+(t?(t.cap?' cap':' mv'):'')+(i==chk?' chk':'')+(bad&&bad.to==i?' bad':'')+(bad&&bad.att.includes(i)?' thr':'')+(hintMv&&hintMv.from==i?' hf':'')+(hintMv&&hintMv.to==i?' ht':'');
  const co=((v>>3)==7?`<i class="co f">${'abcdefgh'[f]}</i>`:'')+((v&7)==0?`<i class="co r">${8-r}</i>`:'');
  html+=`<button class="${cl}" data-sq="${i}" aria-label="${'abcdefgh'[f]}${8-r}${p?' '+hn(p[0])+' '+NAMES[p[1]]:''}">${co}${debSvg(i)}${p?pc(p):''}</button>`}
 board.innerHTML=html;
 const top=fl?'w':'b',bot=opp(top);
 [['#pTop',top],['#pBot',bot]].forEach(([id,c])=>{const el=$(id),A=ARMIES[H[c]];
  let who=A.name;if(mode=='ai')who+=c=='w'?' (you)':' (computer)';if(mode=='online')who+=c==net.side?' (you)':'';
  el.className='player'+(S.turn==c&&!over?' turn':'');
  const fallen=caps[opp(c)];
  el.innerHTML=`<span class="cr">${crest(H[c])}</span><span class="nm"></span><span class="grave">${fallen.length?'<em>Fallen</em>':''}${fallen.map(p=>pc(p)).join('')}</span>`;
  el.querySelector('.nm').textContent=who});
 let mw=0,mb=0;for(const p of S.b)if(p){if(p[0]=='w')mw+=PTS[p[1]];else mb+=PTS[p[1]]}
 $('#score').textContent=mw==mb?'All square':`${pl(hn(mw>mb?'w':'b'),'is','are')} winning by ${Math.abs(mw-mb)}`;
 setStatus();$('#undoBtn').disabled=busy||!hist.length||mode=='online';
 $('#hintBtn').hidden=!teach||over;$('#hintBtn').disabled=!canTouch();
 $('#leaveBtn').hidden=mode!='online';$('#overBtn').hidden=!over}
function setStatus(txt){statusEl.classList.remove('check','warn');
 if(!txt&&bad){statusEl.textContent=bad.msg;statusEl.classList.add('warn');return}
 if(txt){statusEl.textContent=txt;return}
 if(over)return;const ch=inCheck(S,S.turn);let s;
 if(mode=='online'){if(!net.live)s=net.host?'Waiting for the other phone to connect…':'Connecting to the other phone…';else if(!net.data||!net.data.seats||!net.data.seats.b)s='Waiting for the other player to join…';else s=S.turn==net.side?'Your move':`Waiting for the ${hn(S.turn)} army…`}
 else if(mode=='ai')s=S.turn=='w'?'Your move':'The computer is thinking…';
 else s=`${hn(S.turn)} to move`;
 if(ch){s='Check! '+s;statusEl.classList.add('check')}
 statusEl.textContent=s}
const tip=t=>{$('#tip').textContent=t||''};
function canTouch(){if(busy||over)return false;if(mode=='ai'&&S.turn=='b')return false;
 if(mode=='online'&&(!net.live||!net.data||!net.data.seats||!net.data.seats.b||S.turn!=net.side))return false;return true}
const HOW={P:'marches forward one square (two on its first move) and captures one square diagonally.',N:'moves in an L shape, and can jump over other pieces.',B:'slides any distance diagonally.',R:'slides any distance straight up, down, left or right.',Q:'slides any distance in a straight line or a diagonal — the strongest piece!',K:'steps one square in any direction. Keep him safe!'};
/* ---------- safeguard: the pieces drawn on the board must always match the game ---------- */
const SQN=s=>'abcdefgh'[s&7]+(8-(s>>3));
function checkBoard(where,fix=true){const bad=[];
 for(const c of'wb'){const n=S.b.filter(p=>p==c+'K').length;if(n!=1)bad.push(`the game has ${n} ${hn(c)} Kings`)}
 board.querySelectorAll('.sq').forEach(el=>{const i=+el.dataset.sq,p=S.b[i];
  const want=SQN(i)+(p?' '+hn(p[0])+' '+NAMES[p[1]]:'');if(el.getAttribute('aria-label')!==want)bad.push(`${SQN(i)}: game has ${p||'nothing'}, board shows "${el.getAttribute('aria-label')}"`)});
 if(bad.length){console.warn(`Board check after ${where}: `+bad.join(' | '));if(fix)render()}
 return bad}
let chkT=0;
function settle(where){if(busy)return;checkBoard(where);clearTimeout(chkT);const n=moves.length;chkT=setTimeout(()=>{if(!busy&&moves.length==n)checkBoard(where+' (a moment later)')},2600)}
let fSkip=null;
board.addEventListener('click',e=>{AC();if(fSkip){fSkip();return}const el=e.target.closest('.sq');if(!el||!canTouch())return;
 const i=+el.dataset.sq,t=targets.find(m=>m.to==i);bad=null;
 if(sel>=0&&t){sel=-1;targets=[];if(t.promo&&!(mode=='ai'&&S.turn=='b')){render();choosePromo(t.piece[0]).then(k=>{if(k&&!busy&&S.b[t.from]==t.piece)play(withPromo(t,k));else render()})}else play(t);return}
 const pm=sel>=0&&pseudo(S).find(m=>m.from==sel&&m.to==i);
 if(pm){const s2=make(S,pm),k=s2.b.indexOf(S.turn+'K'),att=pseudo(s2).filter(m=>m.to==k).map(m=>m.from);
  const who=att.length?theName(pid[att[0]],s2.b[att[0]]):'an enemy warrior';
  bad={to:i,att,msg:pm.piece[1]=='K'?`Not safe! Your King would walk right into ${who}.`:inCheck(S,S.turn)?`Your King is in check! That move doesn't save him from ${who}.`:`Not allowed! That move would leave your King open to ${who}.`};
  sfx.buzz();render();return}
 const p=S.b[i];if(p&&p[0]==S.turn&&i!=sel){sel=i;targets=legal(S).filter(m=>m.from==i);sfx.tick();
  if(teach){const nm=nameAt(i),base=NAMES[p[1]];tip(`${nm==`${ARMIES[H[p[0]]].adj} ${base}`?base:`${nm} (${base})`} — ${HOW[p[1]]}`)}}
 else{sel=-1;targets=[];if(teach)tip('')}
 render()});
const fxl=$('#fxl'),OV=$('#ov'),sqEl=i=>board.querySelector(`[data-sq="${i}"]`);
function sqPos(i){const r=sqEl(i).getBoundingClientRect(),o=fxl.getBoundingClientRect();return{x:r.left-o.left,y:r.top-o.top,s:r.width}}
function mk(cls,html,parent,style){const d=document.createElement('div');d.className=cls;if(html)d.innerHTML=html;if(style)Object.assign(d.style,style);(parent||fxl).appendChild(d);return d}
