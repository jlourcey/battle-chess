/* ---------- setup dialog ---------- */
let pick={mode,w:H.w,b:H.b,level,teach,names:NM};
function houseBtns(el,side){el.innerHTML=HK.map(k=>`<button class="house" data-h="${k}" style="--hb:linear-gradient(135deg,${HOUSES[k].m},${HOUSES[k].z})">${crest(k)}<span>${HOUSES[k].name}</span></button>`).join('');
 el.onclick=e=>{const b=e.target.closest('.house');if(!b||b.disabled)return;pick[side]=b.dataset.h;if(pick.w==pick.b)pick[opp(side)]=HK.find(k=>k!=pick[side]);sfx.tick();drawSetup()}}
houseBtns($('#h1'),'w');houseBtns($('#h2'),'b');
const CHOPT=['P','N','B','R','Q'].map(t=>`<option value="${t}">${NAMES[t]}</option>`).join('');
$('#t1').innerHTML=$('#t2').innerHTML=CHOPT;
function readNames(){return normNames({w:{k:$('#k1').value,c:$('#c1').value,t:$('#t1').value},b:{k:$('#k2').value,c:$('#c2').value,t:$('#t2').value}})}
function fillNames(n){$('#k1').value=n.w.k;$('#c1').value=n.w.c;$('#t1').value=n.w.t;$('#k2').value=n.b.k;$('#c2').value=n.b.c;$('#t2').value=n.b.t}
function drawSetup(){document.querySelectorAll('#modeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==pick.mode));
 document.querySelectorAll('#lvlSeg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l==pick.level));
 document.querySelectorAll('#h1 .house').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h==pick.w));
 document.querySelectorAll('#h2 .house').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.h==pick.b);b.disabled=b.dataset.h==pick.w});
 const m=pick.mode;$('#l1').textContent=m=='online'?'Your army (you move first)':m=='ai'?'Your army (you move first)':'Player 1 army (moves first)';
 $('#l2').textContent=m=='ai'?'Computer’s army':m=='online'?'Your friend’s army':'Player 2 army';
 $('#n1l').textContent=m=='ai'||m=='online'?'Your warriors (optional)':'Player 1 warriors (optional)';
 $('#n2l').textContent=m=='ai'?'Computer’s warriors (optional)':m=='online'?'Your friend’s warriors (optional)':'Player 2 warriors (optional)';
 $('#teachTog').setAttribute('aria-pressed',pick.teach);
 $('#lvlBox').hidden=m!='ai';$('#onBox').hidden=m!='online';$('#startBtn').hidden=m=='online';
 const ok=!!window.Peer;$('#createBtn').disabled=$('#joinBtn').disabled=!ok;
 if(m=='online'&&!ok)note('Two-phone play needs an internet connection. Check it and reload the page.',true)}
function note(t,err){const n=$('#onNote');n.textContent=t;n.classList.toggle('err',!!err)}
$('#modeSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;pick.mode=b.dataset.m;note('');drawSetup()};
$('#lvlSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;pick.level=+b.dataset.l;drawSetup()};
$('#teachTog').onclick=()=>{pick.teach=!pick.teach;sfx.tick();drawSetup()};
function openSetup(){pick.mode=mode=='online'?'online':mode;pick.w=H.w;pick.b=H.b;pick.level=level;pick.teach=teach;fillNames(NM);note('');drawSetup();$('#endm').classList.remove('on');$('#setup').classList.add('on')}
/* the choices made in the dialog become the game's settings */
function applyPick(){H={w:pick.w,b:pick.b};NM=readNames();teach=pick.teach;Object.assign(store,{H,names:NM,teach});save()}
$('#newBtn').onclick=openSetup;$('#closeSetup').onclick=()=>$('#setup').classList.remove('on');
$('#startBtn').onclick=()=>{leaveOnline();mode=pick.mode;level=pick.level;applyPick();Object.assign(store,{mode,level});save();$('#setup').classList.remove('on');AC();resetGame()};
/* end-of-game buttons */
$('#againBtn').onclick=()=>{$('#endm').classList.remove('on');if(mode=='online'){moves=[];resetGame();sendMoves()}else resetGame()};
$('#swapBtn').onclick=()=>{$('#endm').classList.remove('on');H={w:H.b,b:H.w};NM={w:NM.b,b:NM.w};
 if(mode=='online'){if(!net.host)return;Object.assign(net.data,{houses:{w:H.w,b:H.b},names:NM});moves=[];resetGame();sendMoves()}
 else{Object.assign(store,{H,names:NM});save();resetGame()}};
$('#newGameBtn').onclick=openSetup;
$('#overBtn').onclick=showEnd;
$('#viewBtn').onclick=()=>$('#endm').classList.remove('on');
/* ---------- promotion: a pawn reached the far side, so the player picks its new warrior ---------- */
function choosePromo(c){return new Promise(done=>{
 if(!$('#promoCss')){const st=document.createElement('style');st.id='promoCss';st.textContent=`#promo .card{text-align:center}#promo h2{margin:.1em 0 .2em;font-size:1.45rem}#promo p{margin:0 0 14px;opacity:.85}
  #promo .pg{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
  #promo .pg button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px 10px;border-radius:14px;border:2px solid #ffffff22;background:#ffffff10;color:inherit;font:inherit;font-weight:700;cursor:pointer}
  #promo .pg button:hover,#promo .pg button:focus-visible{border-color:#ffe08a;background:#ffe08a22;outline:none}
  #promo .pa{width:58px;height:58px;display:grid;place-items:center;font-size:46px;line-height:1}#promo .pa svg{width:100%;height:100%}
  #promo small{font-weight:400;opacity:.75;font-size:.72rem}#promo .back{margin-top:14px;background:none;border:0;color:inherit;opacity:.75;text-decoration:underline;font:inherit;cursor:pointer}
  @media(max-width:420px){#promo .pg{grid-template-columns:repeat(2,1fr)}}`;document.head.appendChild(st)}
 const A=ARMIES[H[c]],ov=document.createElement('div');ov.className='modal on';ov.id='promo';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','promoT');
 const why={Q:'strongest',R:'straight lines',B:'diagonals',N:'jumps'};
 ov.innerHTML=`<div class="card"><h2 id="promoT">Your pawn reached the far side!</h2><p>Choose a new warrior for the ${A.name} army:</p><div class="pg">${'QRBN'.split('').map(t=>`<button data-t="${t}"><span class="pa">${promoArt(c+t)}</span>${NAMES[t]}<small>${why[t]}</small></button>`).join('')}</div><button class="back">Go back</button></div>`;
 const end=t=>{ov.remove();document.removeEventListener('keydown',key);done(t)},key=e=>{if(e.key=='Escape')end(null)};
 ov.querySelectorAll('.pg button').forEach(b=>b.onclick=()=>{AC();smp&&smp('cloth1',.4);end(b.dataset.t)});ov.querySelector('.back').onclick=()=>end(null);
 document.addEventListener('keydown',key);document.body.appendChild(ov);ov.querySelector('.pg button').focus()})}
/* ---------- full screen: hide everything but the board ---------- */
function setFull(on){document.body.classList.toggle('full',on);const d=document,el=d.documentElement;
 if(on){const rq=el.requestFullscreen||el.webkitRequestFullscreen;if(rq)try{const r=rq.call(el);if(r&&r.catch)r.catch(()=>{})}catch(e){}}
 else if(d.fullscreenElement||d.webkitFullscreenElement){const ex=d.exitFullscreen||d.webkitExitFullscreen;try{const r=ex.call(d);if(r&&r.catch)r.catch(()=>{})}catch(e){}}}
$('#fullBtn').onclick=()=>setFull(true);$('#fullX').onclick=()=>setFull(false);
['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,()=>{if(!(document.fullscreenElement||document.webkitFullscreenElement)&&document.body.classList.contains('full'))setFull(false)}));
