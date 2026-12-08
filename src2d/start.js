/* ---------- start ---------- */
syncToggles();render();
if(store.online&&store.online.code&&window.Peer){const o=store.online;if(o.role=='host'){pick.w=(o.houses&&o.houses.w)||pick.w;hostGame(o.code,o)}else joinGame(o.code,o.house,true)}
else if(!store.seen){store.seen=1;save();setTimeout(openSetup,300)}
window._bc={play,legal:()=>legal(S),get S(){return S},set S(v){S=v;busy=false;sel=-1;targets=[];pid=initIds();render()},armies:(w,b)=>{H={w,b};resetGame()},report:reportRows,names:n=>{NM=normNames(n)},teach:v=>{teach=v;render()},get pid(){return pid},skip:()=>fSkip&&fSkip(),get busy(){return busy},get over(){return over},deb:()=>DEB.length,check:checkBoard};
