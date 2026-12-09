/* ---------- sound ---------- */
let ac=null,muted=false,master=null;
function AC(){if(muted)return null;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.9;master.connect(ac.destination);
 const rv=ac.createConvolver(),len=ac.sampleRate*2.2|0,ib=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=ib.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
 rv.buffer=ib;const rg=ac.createGain();rg.gain.value=.3;master.connect(rv);rv.connect(rg).connect(ac.destination)}
 if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f,t0,dur,type,vol,f2){if(SKIP)return;const a=AC();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05)}
function noise(t0,dur,vol,fr,fr2,type){if(SKIP)return;const a=AC();if(!a)return;const n=Math.max(1,a.sampleRate*dur|0),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
 const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+t0;s.buffer=buf;fl.type=type||'bandpass';fl.frequency.setValueAtTime(fr,t);if(fr2)fl.frequency.exponentialRampToValueAtTime(fr2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(g).connect(master);s.start(t)}
const sfx={buzz:()=>{tone(140,0,.18,'square',.08);tone(110,.18,.25,'square',.08)},tick:()=>tone(700,0,.05,'square',.03),move:()=>{noise(0,.09,.35,700);tone(150,0,.09,'sine',.25)},
 whoosh:()=>noise(0,.45,.45,300,2600),crash:()=>{noise(0,1,.9,2200,100,'lowpass');tone(80,0,.55,'sine',.55,30)},
 zap:()=>{tone(1400,0,.4,'sawtooth',.07,160);noise(0,.35,.25,4000,700)},stomp:()=>{tone(110,0,.3,'sine',.55,38);noise(0,.2,.3,300,80,'lowpass')},
 step:()=>tone(95,0,.15,'sine',.4,50),slash:()=>{noise(0,.22,.55,7000,1400);tone(1000,0,.14,'sawtooth',.04,300)},
 boom:()=>{tone(62,0,1,'sine',.75,26);noise(0,1.3,1,1600,60,'lowpass');noise(0,.12,.5,5000)},rumble:()=>noise(0,1,.6,220,70,'lowpass'),
 gallop:()=>{for(let i=0;i<6;i++)tone(130,i*.11+(i%2)*.04,.07,'sine',.35,60)},neigh:()=>{tone(650,0,.5,'sawtooth',.05,1150);tone(1150,.3,.4,'sawtooth',.05,480)},
 chime:()=>{[784,988,1175,1568,1976,2349,3136].forEach((f,i)=>tone(f,i*.06,1.4-i*.1,'sine',.08));[1568,2349].forEach(f=>tone(f,.5,1.8,'triangle',.035));noise(0,1.5,.08,9000,4000)},
 cannon:()=>{tone(70,0,.6,'sine',.75,30);noise(0,.7,.9,1500,110,'lowpass');noise(0,.09,.55,4500)},
 charge:()=>tone(180,0,1,'triangle',.1,1300),thunder:()=>{noise(0,1.6,.9,900,70,'lowpass');noise(0,.08,.5,6000)},drum:()=>{tone(85,0,.45,'sine',.65,42);noise(0,.15,.4,2800)},
 swell:()=>{tone(130,0,1.4,'sawtooth',.04,520);tone(196,0,1.4,'triangle',.06,780)},
 sting:()=>{[392,494,587].forEach(f=>tone(f,0,.9,'triangle',.11));tone(784,.25,.9,'triangle',.12)},
 fanfare:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.14,i==3?.8:.25,'triangle',.18)),
 magic:()=>{for(let i=0;i<12;i++)tone(500+i*110,i*.1,.25,'sine',.07)},
 win:()=>[392,523,659,784,659,784,1047].forEach((f,i)=>tone(f,i*.16,.35,'triangle',.16))};
Object.assign(sfx,{
 horn:()=>{tone(196,0,.75,'sawtooth',.07,200);tone(294,0,.75,'sawtooth',.035);tone(196,.8,1.1,'sawtooth',.08,190);tone(294,.8,1.1,'sawtooth',.04,286);noise(0,.25,.08,500)},
 cheer:()=>{for(let i=0;i<7;i++)noise(i*.12,1.5,.16,700+Math.random()*1400,1200+Math.random()*900);[392,523,659].forEach((f,i)=>tone(f,.15+i*.08,.9,'triangle',.07,f*1.12))},
 laugh:()=>{[0,.17,.34,.51,.7].forEach((t,i)=>{tone(330-i*22,t,.12,'square',.05,230-i*18);noise(t,.09,.06,1600)})},
 gun:()=>{noise(0,.28,.9,3200,260,'lowpass');noise(0,.05,.5,6000);tone(150,0,.14,'square',.1,55)},
 blast:()=>{noise(0,.7,1,2600,110,'lowpass');noise(0,.07,.7,6500);tone(90,0,.55,'sine',.6,28)},
 warcry:()=>{tone(240,0,.7,'sawtooth',.06,420);tone(360,0,.7,'sawtooth',.035,560);noise(0,.65,.14,1100,2600)},
 /* a jaguar: a low, rasping, pulsing growl, and a short raspy roar when it strikes */
 growl:()=>{for(let i=0;i<7;i++){const t=i*.1;tone(78+(i%2)*9,t,.13,'sawtooth',.085,64);noise(t,.11,.16,420,180)}tone(150,0,.75,'square',.025,95)},
 trumpet:()=>{tone(380,0,.28,'sawtooth',.07,760);tone(760,.22,.6,'sawtooth',.075,520);tone(190,0,.8,'square',.03,250);noise(0,.7,.07,1600,900)},
 fire:()=>{noise(0,.7,.28,900,260);noise(.08,.5,.12,2400,1200);tone(90,0,.5,'sawtooth',.05,55)},
 roar:()=>{tone(230,0,.75,'sawtooth',.1,95);tone(118,0,.85,'sawtooth',.1,70);tone(345,.02,.45,'square',.035,150);noise(0,.8,.32,1300,300);noise(.05,.5,.18,2600,700)}
});
