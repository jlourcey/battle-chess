/* ---------- a pawn reaches the far side: spin, a flood of light, and the chosen warrior rises from the mist ---------- */
async function promote(sq,P,c,T='Q'){SKIP=false;skipFn=skipAll;const p=sqPos(sq);
 setStatus(`${cap1(theName(pid[sq],c+"P"))} reached the far side!`);sfx.magic();sfx.swell();
 const halo=spr(GLOW,'#ffe08a',.2);halo.position.set(p.x,.45,p.z);scene.add(halo);const pl=new THREE.PointLight('#ffe7a0',0,4,1.6);pl.position.set(p.x,.9,p.z);scene.add(pl);
 for(let i=0;i<16;i++){const s=spr(GLOW,'#fff6c8',.08);const q=p.clone().add(v3((Math.random()-.5)*2,.2+Math.random()*1.2,(Math.random()-.5)*2));s.position.copy(q);scene.add(s);const tg=v3(p.x,.45,p.z);tw(700+Math.random()*800,k=>s.position.lerpVectors(q,tg,k),EA.in).then(()=>{scene.remove(s);s.material.dispose()})}
 const r0=P.root.rotation.y;
 await tw(1700,k=>{P.root.rotation.y=r0+k*k*Math.PI*14;P.root.position.y=k*.3;halo.scale.setScalar(.2+k*2.4);pl.intensity=k*10},EA.lin);
 sfx.chime();smp('bell',.3,1.6,.15);const gl=$('#glow'),sp=v3(p.x,.5,p.z).project(camera);gl.style.setProperty('--gx',((sp.x+1)/2*100).toFixed(1)+'%');gl.style.setProperty('--gy',((1-sp.y)/2*100).toFixed(1)+'%');
 await tw(420,k=>gl.style.opacity=k,EA.in);
 removeFig(P);scene.remove(halo);
 const Q=makeFig(c+T,sq);figs[sq]=Q;Q.root.scale.setScalar(Q.s0*.4);Q.root.position.y=-.35;
 const mist=[];for(let i=0;i<14;i++){const s=spr(SMOKE,'#f4f1ff',.9+Math.random()*.7,false,.9);s.position.set(p.x+(Math.random()-.5)*.9,.15+Math.random()*.6,p.z+(Math.random()-.5)*.9);scene.add(s);mist.push(s)}
 await W(400);setStatus('Out of the mist…');
 await tw(1000,k=>gl.style.opacity=1-k,EA.out);
 sfx.fanfare();
 const mp=mist.map(s=>s.position.clone());
 tw(2200,k=>mist.forEach((s,i)=>{const a=i*2.4;s.position.set(mp[i].x+Math.cos(a)*k*1.2,mp[i].y+k*.4,mp[i].z+Math.sin(a)*k*1.2);s.material.opacity=.9*(1-k)}),EA.out).then(()=>mist.forEach(s=>{scene.remove(s);s.material.dispose()}));
 await tw(1300,k=>{Q.root.scale.setScalar(Q.s0*lerp(.4,1,k));Q.root.position.y=lerp(-.35,0,k)+Math.sin(k*Math.PI)*.15;Q.root.rotation.y=homeRot(c)+(1-k)*Math.PI*2},EA.out);
 setStatus(PROMO_SAY[T](ARMIES[H[c]].adj));sfx.sting();ringAt(p,'#ffe08a',2.8);sparks(v3(p.x,.7,p.z),24,'#fff2b0',2);
 tw(800,k=>pl.intensity=10*(1-k)).then(()=>scene.remove(pl));
 await W(1300);SKIP=false;skipFn=null}
