/* ---------- two-phone play (direct phone-to-phone link, no accounts) ---------- */
const CH='ABCDEFGHJKMNPQRSTUVWXYZ',PFX='maxmythchess-';
const ICE={config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:global.relay.metered.ca:80','turn:global.relay.metered.ca:80?transport=tcp','turn:global.relay.metered.ca:443','turns:global.relay.metered.ca:443?transport=tcp'],username:'1c56ed95c36947100830e20b',credential:'64oFLPg9r28d9gIA'}]}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&net.peer&&net.peer.disconnected&&!net.peer.destroyed){try{net.peer.reconnect()}catch(e){}}});
const newCode=()=>Array.from({length:4},()=>CH[Math.random()*CH.length|0]).join('');
function leaveOnline(){clearTimeout(net.retry);clearTimeout(net.wd);try{net.conn&&net.conn.close()}catch(e){}try{net.peer&&net.peer.destroy()}catch(e){}
 Object.assign(net,{peer:null,conn:null,host:false,live:false,code:null,side:null,data:null,pending:false,retry:null});$('#banner').classList.remove('on');delete store.online;save()}
$('#leaveBtn').onclick=()=>{leaveOnline();mode='local';store.mode='local';save();resetGame()};
function persist(){if(net.host)store.online={role:'host',code:net.code,moves:net.data.moves,houses:net.data.houses,names:net.data.names,teach:net.data.teach};else store.online={role:'join',code:net.code,house:net.myHouse};save()}
function send(msg){try{if(net.conn&&net.conn.open)net.conn.send(msg)}catch(e){}}
function sendMoves(){if(net.host){net.data.moves=moves.slice();persist();send({type:'state',data:net.data})}else send({type:'moves',moves:moves.slice()})}
function startOnline(code,side){mode='online';net.code=code;net.side=side;$('#setup').classList.remove('on');$('#endm').classList.remove('on');resetGame();persist();onRemote()}
function hostGame(code,restore){leaveOnline();net.host=true;
 net.data=restore?{moves:Array.isArray(restore.moves)?restore.moves:[],houses:restore.houses||{w:pick.w,b:pick.b},names:normNames(restore.names),teach:!!restore.teach,seats:{w:1,b:0}}:{moves:[],houses:{w:pick.w,b:pick.b},names:normNames(pick.names),teach:!!pick.teach,seats:{w:1,b:0}};
 if(!restore)note('Creating a game…');
 const peer=new Peer(PFX+code,ICE);net.peer=peer;
 peer.on('open',()=>startOnline(code,'w'));
 peer.on('connection',c=>{if(net.conn&&net.conn.open&&net.conn.peer!==c.peer){c.on('open',()=>{c.send({type:'full'});setTimeout(()=>c.close(),800)});return}
  net.conn=c;
  c.on('open',()=>{net.live=true;send({type:'state',data:net.data});render()});
  c.on('data',msg=>{if(!msg||typeof msg!='object')return;const d=net.data;
   if(msg.type=='hello'){if(!HOUSES[d.houses.b]||d.houses.b==d.houses.w){d.houses.b=HK.find(k=>k!=d.houses.w)}d.seats.b=1;persist();send({type:'state',data:d});onRemote()}
   else if(msg.type=='moves'&&Array.isArray(msg.moves)){d.moves=msg.moves.filter(valid).slice(0,600);persist();send({type:'state',data:d});onRemote()}});
  c.on('close',()=>{if(net.conn===c){net.live=false;render()}})});
 peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
 peer.on('error',e=>{if(e.type=='unavailable-id'){if(restore)setTimeout(()=>{if(store.online&&store.online.role=='host'&&store.online.code==code&&net.peer===peer)hostGame(code,restore)},4000);else hostGame(newCode())}
  else if(e.type!='peer-unavailable'){note('Could not reach the game server. Check the internet and try again.',true);setStatus('Connection problem — check the internet.')}})}
function joinGame(code,house,quiet){if(!window.Peer)return;if(!/^[A-Z]{4}$/.test(code)){note('Type the 4-letter code from the other phone.',true);return}
 leaveOnline();net.host=false;net.myHouse=house;net.code=code;if(!quiet)note('Joining…');
 const peer=new Peer(ICE);net.peer=peer;let started=false,tries=0;
 const connect=()=>{if(net.peer!==peer)return;const c=peer.connect(PFX+code,{reliable:true});net.conn=c;
  clearTimeout(net.wd);net.wd=setTimeout(()=>{if(net.peer!==peer||net.conn!==c||c.open)return;tries++;net.conn=null;try{c.close()}catch(e){}
   if(!started&&tries>=5){note('Could not connect to the other phone. Put both phones on the same Wi-Fi, keep the game open on the other phone with its screen on, then try again.',true);leaveOnline();return}
   if(!started&&tries==2&&!quiet)note('Still trying… keep the game open on the other phone with its screen on.');connect()},8000);
  c.on('open',()=>{clearTimeout(net.wd);tries=0;net.live=true;c.send({type:'hello',house});if(!started){started=true;startOnline(code,'b')}else render()});
  c.on('data',msg=>{if(!msg||typeof msg!='object')return;
   if(msg.type=='full'){note('That game already has two players.',true);leaveOnline();return}
   if(msg.type=='state'&&msg.data&&typeof msg.data=='object'){net.data=msg.data;onRemote()}});
  c.on('close',()=>{if(net.conn===c&&net.peer===peer){net.live=false;render();net.retry=setTimeout(connect,3000)}})};
 peer.on('open',connect);
 peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
 peer.on('error',e=>{if(e.type=='peer-unavailable'){if(started||quiet){net.live=false;render();clearTimeout(net.retry);net.retry=setTimeout(connect,4000)}else{note('No game with that code. Make sure the game is open on the other phone, then try again.',true);leaveOnline()}}
  else if(!started)note('Could not reach the game server. Check the internet and try again.',true)})}
$('#createBtn').onclick=()=>{if(!window.Peer)return;applyPick();pick.names=NM;hostGame(newCode())};
$('#joinBtn').onclick=()=>joinGame($('#codeIn').value.trim().toUpperCase(),pick.w);
$('#codeIn').addEventListener('keydown',e=>{if(e.key=='Enter')$('#joinBtn').click()});
function onRemote(){const d=net.data;if(!d)return;const hs=d.houses||{};
 H={w:HOUSES[hs.w]?hs.w:'greek',b:HOUSES[hs.b]&&hs.b!=hs.w?hs.b:HK.find(k=>k!=(HOUSES[hs.w]?hs.w:'greek'))};NM=normNames(d.names);teach=!!d.teach;
 const bn=$('#banner');
 if(net.host&&(!d.seats||!d.seats.b)){bn.innerHTML='Game code <b></b><br>On the other phone, open this same game page, tap <strong>+</strong>, choose <strong>Two phones</strong> and type this code.';bn.querySelector('b').textContent=net.code;bn.classList.add('on')}
 else bn.classList.remove('on');
 if(busy){net.pending=true;return}
 syncRemote()}
function valid(m){return Array.isArray(m)&&(m.length==2||(m.length==3&&/^[QRBN]$/.test(m[2])))&&Number.isInteger(m[0])&&Number.isInteger(m[1])&&m[0]>=0&&m[0]<64&&m[1]>=0&&m[1]<64}
function syncRemote(){const d=net.data;if(!d)return;const rm=(Array.isArray(d.moves)?d.moves:[]).filter(valid);
 const same=rm.length>=moves.length&&moves.every((m,i)=>m[0]==rm[i][0]&&m[1]==rm[i][1]&&(m[2]||'')==(rm[i][2]||''));
 if(!same){rebuild(rm);return}
 if(rm.length==moves.length){render();return}
 while(moves.length<rm.length-1)if(!applySilent(rm[moves.length]))return rebuild(rm);
 const [f,t,k]=rm[rm.length-1],m=legal(S).find(m=>m.from==f&&m.to==t);if(!m)return rebuild(rm);
 play(withPromo(m,k),true)}
function applySilent(mv){const m=legal(S).find(x=>x.from==mv[0]&&x.to==mv[1]);if(!m)return false;commit(withPromo(m,mv[2]));return true}
function rebuild(rm){$('#endm').classList.remove('on');S=fresh();hist=[];caps={w:[],b:[]};moves=[];last=null;over=false;endInfo=null;sel=-1;targets=[];pid=initIds();log=[];danger={};hintMv=null;clearDebris();
 for(const mv of rm)if(!applySilent(mv))break;render();settle('syncing with the other phone');checkEnd(true)}
