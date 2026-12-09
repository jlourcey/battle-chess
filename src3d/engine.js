/* ---------- rules engine ---------- */
const NAMES={P:'Pawn',N:'Knight',B:'Bishop',R:'Rook',Q:'Queen',K:'King'};
/* a pawn that reaches the far side becomes the piece the player picked (the computer always picks a Queen) */
const promoT=m=>typeof m.promo=='string'?m.promo:'Q',withPromo=(m,t)=>m.promo&&/^[QRBN]$/.test(t||'')?Object.assign({},m,{promo:t}):m;
const PROMO_SAY={Q:a=>`All hail the new ${a} Queen!`,R:a=>`A mighty new ${a} Rook stands guard!`,B:a=>`A wise new ${a} Bishop appears!`,N:a=>`A brave new ${a} Knight charges in!`};
const VERB={P:'slashes',N:'tramples',B:'blasts',R:'crushes',Q:'zaps',K:'bonks'};
const VAL={P:100,N:320,B:330,R:500,Q:900,K:0};
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const DG=[[-1,-1],[-1,1],[1,-1],[1,1]],OR=[[-1,0],[1,0],[0,-1],[0,1]],QD=DG.concat(OR);
const opp=c=>c=='w'?'b':'w',on=(r,f)=>r>=0&&r<8&&f>=0&&f<8;
function fresh(){const b=Array(64).fill(null),bk='RNBQKBNR';for(let c=0;c<8;c++){b[c]='b'+bk[c];b[8+c]='bP';b[48+c]='wP';b[56+c]='w'+bk[c]}return{b,turn:'w',cr:{K:1,Q:1,k:1,q:1},ep:-1,half:0}}
function attacked(b,sq,by){const r=sq>>3,f=sq&7,pr=by=='w'?r+1:r-1;
 for(const d of[-1,1])if(on(pr,f+d)&&b[pr*8+f+d]==by+'P')return true;
 for(const[dr,df]of KN)if(on(r+dr,f+df)&&b[(r+dr)*8+f+df]==by+'N')return true;
 for(const[dr,df]of KG)if(on(r+dr,f+df)&&b[(r+dr)*8+f+df]==by+'K')return true;
 for(const[dr,df]of QD){let rr=r+dr,ff=f+df;const diag=dr&&df;while(on(rr,ff)){const p=b[rr*8+ff];if(p){if(p[0]==by&&(p[1]=='Q'||p[1]==(diag?'B':'R')))return true;break}rr+=dr;ff+=df}}
 return false}
function pseudo(st){const b=st.b,c=st.turn,e=opp(c),ms=[];
 for(let s=0;s<64;s++){const p=b[s];if(!p||p[0]!=c)continue;const t=p[1],r=s>>3,f=s&7;
  const add=(to,x)=>ms.push(Object.assign({from:s,to,piece:p,cap:b[to]},x));
  if(t=='P'){const d=c=='w'?-1:1,r1=r+d,pro=c=='w'?0:7;
   if(on(r1,f)&&!b[r1*8+f]){add(r1*8+f,{promo:r1==pro});if(r==(c=='w'?6:1)&&!b[(r+2*d)*8+f])add((r+2*d)*8+f,{dbl:1})}
   for(const df of[-1,1]){if(!on(r1,f+df))continue;const to=r1*8+f+df;
    if(b[to]&&b[to][0]==e)add(to,{promo:r1==pro});else if(to==st.ep)add(to,{ep:1,cap:e+'P'})}
  }else if(t=='N'||t=='K'){for(const[dr,df]of t=='N'?KN:KG){if(!on(r+dr,f+df))continue;const to=(r+dr)*8+f+df;if(!b[to]||b[to][0]==e)add(to)}
   if(t=='K'&&s==(c=='w'?60:4)&&!attacked(b,s,e)){const k=c=='w'?'K':'k',q=c=='w'?'Q':'q';
    if(st.cr[k]&&!b[s+1]&&!b[s+2]&&b[s+3]==c+'R'&&!attacked(b,s+1,e)&&!attacked(b,s+2,e))add(s+2,{castle:'K'});
    if(st.cr[q]&&!b[s-1]&&!b[s-2]&&!b[s-3]&&b[s-4]==c+'R'&&!attacked(b,s-1,e)&&!attacked(b,s-2,e))add(s-2,{castle:'Q'})}
  }else{for(const[dr,df]of t=='B'?DG:t=='R'?OR:QD){let rr=r+dr,ff=f+df;while(on(rr,ff)){const to=rr*8+ff;if(!b[to])add(to);else{if(b[to][0]==e)add(to);break}rr+=dr;ff+=df}}}
 }return ms}
function make(st,m){const b=st.b.slice(),c=st.turn,cr=Object.assign({},st.cr);
 b[m.to]=m.promo?c+promoT(m):m.piece;b[m.from]=null;
 if(m.ep)b[(m.from&~7)|(m.to&7)]=null;
 if(m.castle=='K'){b[m.from+1]=b[m.from+3];b[m.from+3]=null}
 if(m.castle=='Q'){b[m.from-1]=b[m.from-4];b[m.from-4]=null}
 if(m.piece[1]=='K'){if(c=='w')cr.K=cr.Q=0;else cr.k=cr.q=0}
 for(const s of[m.from,m.to]){if(s==63)cr.K=0;if(s==56)cr.Q=0;if(s==7)cr.k=0;if(s==0)cr.q=0}
 return{b,turn:opp(c),cr,ep:m.dbl?(m.from+m.to)/2:-1,half:(m.piece[1]=='P'||m.cap)?0:st.half+1}}
const inCheck=(st,c)=>attacked(st.b,st.b.indexOf(c+'K'),opp(c));
const legal=st=>pseudo(st).filter(m=>!inCheck(make(st,m),st.turn));
function noMaterial(b){const ps=b.filter(p=>p&&p[1]!='K');return ps.length==0||(ps.length==1&&'NB'.includes(ps[0][1]))}
/* ---------- computer opponent ---------- */
function evalB(b){let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const r=i>>3,f=i&7,t=p[1];let v=VAL[t];
 if(t=='P')v+=(p[0]=='w'?6-r:r-1)*7+(f>1&&f<6?5:0);else if(t!='K'&&t!='R')v+=14-(Math.abs(3.5-r)+Math.abs(3.5-f))*3;
 s+=p[0]=='w'?v:-v}return s}
const mvv=m=>m.cap?VAL[m.cap[1]]*10-VAL[m.piece[1]]:(m.promo?5000:0);
function search(st,d,a,bt){const ms=legal(st);if(!ms.length)return inCheck(st,st.turn)?-99999-d:0;
 if(d==0)return st.turn=='w'?evalB(st.b):-evalB(st.b);
 ms.sort((x,y)=>mvv(y)-mvv(x));
 for(const m of ms){const v=-search(make(st,m),d-1,-bt,-a);if(v>a){a=v;if(a>=bt)break}}return a}
function aiMove(){const ms=legal(S),noise=[0,70,18,5][level];let best=ms[0],bv=-1e9;
 for(const m of ms){const v=-search(make(S,m),level-1,-1e9,1e9)+Math.random()*noise;if(v>bv){bv=v;best=m}}return best}
