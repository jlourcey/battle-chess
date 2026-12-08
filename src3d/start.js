/* ---------- start ---------- */
syncToggles();fit();render();loop();$('#loading').remove();
if(store.online&&store.online.code&&window.Peer){const o=store.online;if(o.role=='host'){pick.w=(o.houses&&o.houses.w)||pick.w;hostGame(o.code,o)}else joinGame(o.code,o.house,true)}
else if(!store.seen){store.seen=1;save();setTimeout(openSetup,300)}
window._bc={play,legal:()=>legal(S),get S(){return S},set S(v){S=v;busy=false;sel=-1;targets=[];render()},figs:()=>figs,armies:(w,b)=>{H={w,b};resetGame()},report:reportRows,names:n=>{NM=normNames(n)},teach:v=>{teach=v;render()},get pid(){return pid},skip:()=>skipFn&&skipFn(),camera,scene,look:(p,t)=>{camBase.set(...p);camLook.set(...t)},refit:fit,pause:v=>{PAUSED=v},get busy(){return busy},get tw(){return TW.size},get over(){return over},check:checkBoard};
