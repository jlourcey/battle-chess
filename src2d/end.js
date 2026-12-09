/* ---------- playing a move ---------- */
const winTxt=c=>NM[c].k?`${NM[c].k} and the ${hn(c)} win!`:pl(hn(c),"wins!","win!");
let gen=0;
async function play(m,remote){const g=gen;busy=true;sel=-1;targets=[];bad=null;hintMv=null;tip('');render();
 const deb0=DEB.slice(),fought=m.cap&&scenes;if(fought)await fight(m);
 if(g!==gen)return;
 if(S.b[m.from]!==m.piece){console.warn(`Board check: refused a ${m.piece} move from ${SQN(m.from)} because that square now holds ${S.b[m.from]||'nothing'}`);busy=false;render();settle('a refused move');return}
 commit(m);hist[hist.length-1].deb=deb0;
 if(m.cap&&!fought){addDebris(m.ep?((m.from&~7)|(m.to&7)):m.to,m.cap,3)}
 render();const wd=fought?0:walk(m);
 if(m.cap&&!scenes){sfx.crash();smp('thud',.6)}else if(!fought)setTimeout(()=>{sfx.move();smp(rnd(['cloth1','cloth2']),.3)},Math.max(0,wd-60));
 if(mode=='online'&&!remote)sendMoves();
 await wait(wd);if(g!==gen)return;
 if(m.promo&&scenes)await promote(m);
 if(g!==gen)return;
 busy=false;render();settle('a move');
 if(checkEnd())return;
 if(inCheck(S,S.turn)){announce('CHECK!','chk',1500);sfx.horn()}
 if(mode=='online'&&net.pending){net.pending=false;syncRemote();return}
 if(mode=='ai'&&S.turn=='b'){busy=true;render();await wait(300);if(g!==gen)return;const mv=aiMove();busy=false;if(mv)play(mv)}}
function confetti(n){const cols=['#f4c64f','#e8594a','#5b9ad0','#8fd487','#b89cec','#fff'];
 for(let i=0;i<n;i++){const c=document.createElement('div');c.className='cf';c.style.left=Math.random()*100+'%';c.style.top='-20px';c.style.width='10px';c.style.height='15px';c.style.borderRadius='2px';c.style.background=cols[i%cols.length];document.body.appendChild(c);
  c.animate([{transform:'translateY(0) rotate(0)'},{transform:`translate(${(Math.random()-.5)*160}px,${innerHeight+60}px) rotate(${Math.random()*900}deg)`}],{duration:1800+Math.random()*1400,delay:Math.random()*600,easing:'cubic-bezier(.2,.6,.5,1)'}).finished.then(()=>c.remove(),()=>c.remove())}}
/* ---------- the end of the game: celebration, then the report card ---------- */
let endInfoT=0;
function checkEnd(quiet){const ms=legal(S);let t=null,p='',w=null;
 if(!ms.length){if(inCheck(S,S.turn)){w=opp(S.turn);t='Checkmate!';p=mode=='ai'?(w=='w'?'You beat the computer! Brilliant play!':'The computer wins this time. Try again!'):mode=='online'?(w==net.side?'You win the battle!':'Your friend wins this one. Rematch?'):`Checkmate — ${theName(null,opp(w)+"K")} is trapped!`}else{t='Stalemate';p='Nobody can move, so it is a draw.'}}
 else if(S.half>=100){t='Draw';p='Fifty moves without a capture or pawn move.'}
 else if(noMaterial(S.b)){t='Draw';p='Not enough warriors left to checkmate.'}
 if(!t)return false;over=true;endInfo={t,p,w};render();statusEl.textContent=w?`${t} ${winTxt(w)}`:`${t} ${p}`;
 if(quiet){showEnd();return true}
 celebrate(w,t);clearTimeout(endInfoT);endInfoT=setTimeout(showEnd,2300);return true}
function flareTorches(){for(const id of['#tchL','#tchR']){const e=$(id);e.classList.remove('flare');void e.offsetWidth;e.classList.add('flare');setTimeout(()=>e.classList.remove('flare'),2800)
  const fr=e.parentNode.getBoundingClientRect(),r=e.getBoundingClientRect();
  for(let i=0;i<10;i++){const em=document.createElement('i');em.className='ember';em.style.left=(r.left-fr.left+3)+'px';em.style.top=(r.top-fr.top)+'px';e.parentNode.appendChild(em);
   em.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${(Math.random()-.5)*60}px,${-40-Math.random()*70}px)`,opacity:0}],{duration:900+Math.random()*700,delay:i*90,easing:'ease-out'}).finished.then(()=>em.remove(),()=>em.remove())}}}
function celebrate(w,t){flareTorches();
 if(w){announce(winTxt(w),'win',2600);sfx.cheer();setTimeout(()=>sfx.win(),500);confetti(70);
  let i=0;for(let sq=0;sq<64;sq++){const p=S.b[sq];if(!p||p[0]!=w)continue;const el=pieceSvg(sq);if(!el)continue;el.style.transformOrigin='50% 92%';
   el.animate([{transform:'none'},{transform:'translateY(-22%)',offset:.5},{transform:'none'}],{duration:340,delay:i++*70,iterations:3,easing:'ease-out'})}}
 else{announce(t=='Stalemate'?'Stalemate!':'Draw!','draw',2200);sfx.win()}}
function showEnd(){if(!over||!endInfo)return;const {t,p,w}=endInfo;
 $('#endT').textContent=w?winTxt(w):t=='Stalemate'?'Stalemate — it’s a draw!':'It’s a draw!';$('#endP').textContent=p;
 const rc=$('#rc');rc.innerHTML='';for(const [k,v] of reportRows()){const r=document.createElement('div');r.className='rr';const b=document.createElement('b');b.textContent=k;const s=document.createElement('span');s.textContent=v;r.append(b,s);rc.appendChild(r)}
 $('#swapBtn').hidden=mode=='online'&&!net.host;
 $('#endm').classList.add('on')}
function pieceOf(id){const s=pid.indexOf(id);if(s>=0)return S.b[s];for(let i=log.length-1;i>=0;i--){if(log[i].v===id)return log[i].vp;if(log[i].a===id)return log[i].ap}return null}
const moveNo=n=>Math.floor(n/2)+1;
function reportRows(){const rows=[],cnt={};let mvp=null,mx=0;
 for(const e of log){cnt[e.a]=(cnt[e.a]||0)+1;if(cnt[e.a]>mx){mx=cnt[e.a];mvp=e.a}}
 rows.push(['MVP',mvp!=null?`${nameOf(mvp,pieceOf(mvp))} — ${mx} battle${mx>1?'s':''} won`:'No battles this game']);
 const f=log[0];rows.push(['First Blood',f?`${nameOf(f.a,f.ap)} took down ${theName(f.v,f.vp)} on move ${moveNo(f.n)}`:'Nobody struck first']);
 let sv=null,sd=0;for(let s=0;s<64;s++){const p=S.b[s];if(p&&p[1]!='K'){const d=danger[pid[s]]||0;if(d>sd){sd=d;sv=s}}}
 if(sv!=null)rows.push(['Longest Survivor',`${nameAt(sv)} — survived ${sd} turn${sd>1?'s':''} under attack`]);
 else if(log.length){const l=log[log.length-1];rows.push(['Longest Survivor',`${cap1(theName(l.v,l.vp))} held out until move ${moveNo(l.n)}`])}
 else rows.push(['Longest Survivor','Everyone survived!']);
 rows.push(['Battles fought',String(log.length)]);return rows}
function resetGame(){gen++;if(busy&&fSkip)fSkip();
 bad=null;S=fresh();hist=[];caps={w:[],b:[]};moves=[];sel=-1;targets=[];last=null;over=false;busy=false;endInfo=null;hintMv=null;clearTimeout(endInfoT);
 pid=initIds();log=[];danger={};clearDebris();clearOV();tip('');$('#endm').classList.remove('on');render();settle('a new game')}
$('#undoBtn').onclick=()=>{if(busy||!hist.length||mode=='online')return;let n=mode=='ai'?(S.turn=='w'?2:1):1;
 while(n--&&hist.length){const h=hist.pop();S=h.S;caps=h.caps;last=h.last;moves=h.moves;pid=h.pid;log=h.log;danger=h.danger;DEB=h.deb||[]}over=false;endInfo=null;sel=-1;targets=[];hintMv=null;tip('');render();settle('undo')};
/* ---------- teach mode: a hint button and piece tips ---------- */
function style(m){const t=m.piece[1],back=(m.from>>3)==(m.piece[0]=='w'?7:0),f=m.to&7;if(m.cap)return 0;if((t=='N'||t=='B')&&back)return 16;if(t=='P'&&f>=2&&f<=5)return 10;if(m.castle)return 20;if(t=="K"||t=="R")return -12;if(t=='Q'&&hist.length<10)return -5;if(t=='P'&&(f==0||f==7))return -3;return 0}
function findHint(){const ms=legal(S);let best=null,bv=-1e9;
 for(const m of ms){const v=-search(make(S,m),2,-1e9,1e9)+Math.random()*3+style(m);if(v>bv){bv=v;best=m}}return best}
function explain(m){const me=m.piece[0],th=opp(me),s2=make(S,m),N=NAMES[m.piece[1]].toLowerCase(),nm=p=>NAMES[p[1]].toLowerCase();
 if(!legal(s2).length&&inCheck(s2,th))return `Checkmate! Your ${N} wins the game right here.`;
 if(m.promo)return 'Your pawn can reach the far side and become a Queen, Rook, Bishop or Knight — you choose!';
 if(m.cap){if(!attacked(s2.b,m.to,th))return `Your ${N} can take their ${nm(m.cap)} for free.`;if(VAL[m.cap[1]]>VAL[m.piece[1]])return `Your ${N} can take their ${nm(m.cap)} — a winning trade.`;return `Your ${N} can trade with their ${nm(m.cap)}.`}
 if(m.piece[1]!='K'&&attacked(S.b,m.from,th)&&!attacked(s2.b,m.to,th))return `Your ${N} is under attack — this moves it to safety.`;
 if(inCheck(s2,th))return `Your ${N} can put their King in check.`;
 if(m.castle)return 'Castle to tuck your King in safely behind the pawns.';
 const tg=pseudo(Object.assign({},s2,{turn:me})).filter(x=>x.from==m.to&&x.cap&&x.cap[1]!='K').sort((a,b)=>VAL[b.cap[1]]-VAL[a.cap[1]])[0];
 if(tg&&(VAL[tg.cap[1]]>VAL[m.piece[1]]||!attacked(s2.b,tg.to,th)))return `Your ${N} will threaten their ${nm(tg.cap)}.`;
 if((m.piece[1]=='N'||m.piece[1]=='B')&&(m.from>>3)==(me=='w'?7:0))return `Bring your ${N} out toward the middle of the board.`;
 if(m.piece[1]=='P'&&(m.to&7)>=2&&(m.to&7)<=5)return 'Grab space in the middle with a pawn.';
 if(m.piece[1]=='P')return 'Push a pawn forward to make room for your army.';
 if(m.piece[1]=='K')return 'Step your King to a safer square.';
 return `Move your ${N} to a square where it can do more.`}
$('#hintBtn').onclick=()=>{if(!canTouch())return;AC();tip('Thinking…');setTimeout(()=>{const m=findHint();if(!m)return;hintMv=m;sel=-1;targets=[];bad=null;sfx.tick();tip('Hint: '+explain(m));render()},30)};
/* ---------- toggles ---------- */
$('#sceneBtn').onclick=()=>{scenes=!scenes;store.scenes=scenes;save();syncToggles()};
$('#soundBtn').onclick=()=>{muted=!muted;store.muted=muted;save();syncToggles();if(!muted){AC();sfx.tick()}};
function syncToggles(){$('#sceneBtn').setAttribute('aria-pressed',scenes);
 $('#soundBtn').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${muted?'<path d="M17 9l5 6M22 9l-5 6"/>':'<path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>'}</svg>`;
 $('#soundBtn').setAttribute('aria-label',muted?'Sound off':'Sound on')}
