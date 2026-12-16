const Ambient=(()=>{
const presets={};
let ctx=null,master=null,timers=[],active=null,token=0,srcs=[],unlocked=false;
let gBus=null,gNodes=[],gTimers=[],gToken=0;
let glassBuf=null,glassPromise=null;
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const midi=n=>440*Math.pow(2,(n-69)/12);

function noiseBuffer(c,sec){
  const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  return b;
}
function reverbImpulse(c,sec,decay){
  const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay)}
  return b;
}

presets.alisa={
  title:"Алиса: пустая школа, далёкий поезд",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const droneLP=c.createBiquadFilter();droneLP.type="lowpass";droneLP.frequency.value=260;droneLP.Q.value=.6;
    const droneG=c.createGain();droneG.gain.value=.05;
    droneLP.connect(droneG);droneG.connect(dry);droneG.connect(wet);
    [[55,"sawtooth",0],[55,"sawtooth",7],[82.41,"sine",-4],[110,"triangle",3]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(droneLP);start(o);
    });
    const droneLfo=c.createOscillator();droneLfo.frequency.value=.045;
    const droneLfoG=c.createGain();droneLfoG.gain.value=90;
    droneLfo.connect(droneLfoG);droneLfoG.connect(droneLP.frequency);start(droneLfo);

    [[220,.03],[261.63,.05],[329.63,.07]].forEach(([f,rate],i)=>{
      const o=c.createOscillator();o.type="sine";o.frequency.value=f;o.detune.value=rand(-6,6);
      const g=c.createGain();g.gain.value=.012;
      const l=c.createOscillator();l.frequency.value=rate+i*.013;
      const lg=c.createGain();lg.gain.value=.011;
      l.connect(lg);lg.connect(g.gain);
      o.connect(g);g.connect(dry);g.connect(wet);start(o);start(l);
    });

    const wind=c.createBufferSource();wind.buffer=noiseBuffer(c,5);wind.loop=true;
    const windBP=c.createBiquadFilter();windBP.type="bandpass";windBP.frequency.value=480;windBP.Q.value=.7;
    const windG=c.createGain();windG.gain.value=.05;
    const windLfo=c.createOscillator();windLfo.frequency.value=.07;
    const windLfoG=c.createGain();windLfoG.gain.value=220;
    windLfo.connect(windLfoG);windLfoG.connect(windBP.frequency);
    const windLfo2=c.createOscillator();windLfo2.frequency.value=.11;
    const windLfo2G=c.createGain();windLfo2G.gain.value=.03;
    windLfo2.connect(windLfo2G);windLfo2G.connect(windG.gain);
    wind.connect(windBP);windBP.connect(windG);windG.connect(dry);windG.connect(wet);
    start(wind);start(windLfo);start(windLfo2);

    const trainNoise=noiseBuffer(c,3);
    const trainLP=c.createBiquadFilter();trainLP.type="lowpass";trainLP.frequency.value=320;trainLP.Q.value=.5;
    const trainG=c.createGain();trainG.gain.value=0;
    trainLP.connect(trainG);trainG.connect(dry);trainG.connect(wet);
    function chuff(t,strong){
      const s=c.createBufferSource();s.buffer=trainNoise;
      const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=380;bp.Q.value=.9;
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(strong?.9:.5,t+.02);
      g.gain.exponentialRampToValueAtTime(.001,t+.17);
      s.connect(bp);bp.connect(g);g.connect(trainLP);
      s.start(t,rand(0,2));s.stop(t+.2);
      if(strong){
        const o=c.createOscillator();o.type="sine";
        o.frequency.setValueAtTime(72,t);o.frequency.exponentialRampToValueAtTime(38,t+.14);
        const og=c.createGain();
        og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(1,t+.01);og.gain.exponentialRampToValueAtTime(.001,t+.2);
        o.connect(og);og.connect(trainLP);o.start(t);o.stop(t+.22);
      }
    }
    function horn(t){
      [185,220].forEach((f,i)=>{
        const o=c.createOscillator();o.type=i?"triangle":"sine";
        o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*.97,t+3.6);
        const g=c.createGain();
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.5);
        g.gain.setValueAtTime(.05,t+2);g.gain.linearRampToValueAtTime(0,t+4.2);
        const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=900;
        o.connect(lp);lp.connect(g);g.connect(wet);g.connect(dry);
        o.start(t);o.stop(t+4.4);
      });
    }
    function trainPass(){
      const len=rand(28,40),iv=rand(.36,.46),t0=c.currentTime;
      trainG.gain.cancelScheduledValues(t0);
      trainG.gain.setValueAtTime(0,t0);
      trainG.gain.linearRampToValueAtTime(.4,t0+len*.45);
      trainG.gain.linearRampToValueAtTime(0,t0+len);
      trainLP.frequency.cancelScheduledValues(t0);
      trainLP.frequency.setValueAtTime(260,t0);
      trainLP.frequency.linearRampToValueAtTime(780,t0+len*.45);
      trainLP.frequency.linearRampToValueAtTime(240,t0+len);
      if(Math.random()<.8)later(()=>horn(c.currentTime+.05),rand(4000,9000));
      let i=0;
      const tick=()=>{
        if(c.currentTime-t0>len){later(trainPass,rand(35000,70000));return}
        chuff(c.currentTime+.03,i%4===0);i++;
        later(tick,iv*1000);
      };
      tick();
    }
    later(trainPass,rand(6000,14000));

    const scale=[69,72,74,76,79,81,84];
    function note(t,m,vel){
      const f=midi(m)*Math.pow(2,rand(-12,12)/1200);
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(vel,t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+rand(2.2,3.4));
      const o1=c.createOscillator();o1.type="sine";o1.frequency.value=f;
      const o2=c.createOscillator();o2.type="sine";o2.frequency.value=f*2.76;
      const g2=c.createGain();g2.gain.value=.18;
      o1.connect(g);o2.connect(g2);g2.connect(g);
      g.connect(dry);g.connect(wet);
      o1.start(t);o2.start(t);o1.stop(t+3.6);o2.stop(t+3.6);
    }
    function phrase(){
      const i0=Math.floor(rand(1,scale.length));
      if(Math.random()<.65)note(c.currentTime+.05,scale[i0],.05);
      else{
        const steps=pick([[0,-1,-2,-1],[0,-2,-1],[0,1,0,-2]]);
        steps.forEach((s,k)=>note(c.currentTime+.05+k*rand(.55,.75),scale[Math.max(0,Math.min(scale.length-1,i0+s))],.045));
      }
      later(phrase,rand(5000,12000));
    }
    later(phrase,rand(3000,6000));
  }
};

presets.mira={
  title:"Мира: холодная тревога, скрытая угроза",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const droneLP=c.createBiquadFilter();droneLP.type="lowpass";droneLP.frequency.value=200;droneLP.Q.value=.5;
    const droneG=c.createGain();droneG.gain.value=.05;
    droneLP.connect(droneG);droneG.connect(dry);droneG.connect(wet);
    [[55,"sawtooth",-2],[55,"sawtooth",8],[65.41,"sine",-5],[82.41,"sine",4]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(droneLP);start(o);
    });
    const droneLfo=c.createOscillator();droneLfo.frequency.value=.05;
    const droneLfoG=c.createGain();droneLfoG.gain.value=70;
    droneLfo.connect(droneLfoG);droneLfoG.connect(droneLP.frequency);start(droneLfo);

    const thump=c.createOscillator();thump.type="sine";thump.frequency.value=40;
    const thumpG=c.createGain();thumpG.gain.value=0;
    thump.connect(thumpG);thumpG.connect(dry);thumpG.connect(wet);start(thump);
    function pulse(){
      const t=c.currentTime+rand(.2,.8);
      thumpG.gain.cancelScheduledValues(t);
      thumpG.gain.setValueAtTime(0,t);
      thumpG.gain.linearRampToValueAtTime(.09,t+.02);
      thumpG.gain.exponentialRampToValueAtTime(.0001,t+1.4);
      later(pulse,rand(5000,11000));
    }
    later(pulse,rand(3000,7000));

    const hush=c.createBufferSource();hush.buffer=noiseBuffer(c,5);hush.loop=true;
    const hushBP=c.createBiquadFilter();hushBP.type="bandpass";hushBP.frequency.value=1800;hushBP.Q.value=2.5;
    const hushG=c.createGain();hushG.gain.value=0;
    const hushLfo=c.createOscillator();hushLfo.frequency.value=.09;
    const hushLfoG=c.createGain();hushLfoG.gain.value=.012;
    hushLfo.connect(hushLfoG);hushLfoG.connect(hushG.gain);
    hush.connect(hushBP);hushBP.connect(hushG);hushG.connect(dry);hushG.connect(wet);
    start(hush);start(hushLfo);

    const scale=[52,55,57,59,60,62,64,67];
    function bell(t,m,vel,drift){
      const f=midi(m)*Math.pow(2,(drift||0));
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(vel,t+.01);
      g.gain.exponentialRampToValueAtTime(.0001,t+rand(2.6,4));
      const o1=c.createOscillator();o1.type="sine";o1.frequency.value=f;
      const o2=c.createOscillator();o2.type="sine";o2.frequency.value=f*2.72;
      const g2=c.createGain();g2.gain.value=.16;
      o1.connect(g);o2.connect(g2);g2.connect(g);
      g.connect(dry);g.connect(wet);
      o1.start(t);o2.start(t);o1.stop(t+4.2);o2.stop(t+4.2);
    }
    function boxPhrase(){
      const i0=Math.floor(rand(1,scale.length-1));
      if(Math.random()<.6){
        const steps=pick([[0,-2,-1,0],[0,1,-1],[0,-1,-2,1]]);
        steps.forEach((s,k)=>bell(c.currentTime+.06+k*rand(.6,.8),scale[Math.max(0,Math.min(scale.length-1,i0+s))],.045,0));
      }else{
        const bad=scale[Math.max(0,Math.min(scale.length-1,Math.floor(rand(0,scale.length))))];
        bell(c.currentTime+.05,bad,.06,rand(-28,28));
        later(()=>bell(c.currentTime,bad,0.001,0),rand(150,400));
      }
      later(boxPhrase,rand(7000,16000));
    }
    later(boxPhrase,rand(4000,8000));

    function sting(){
      const t=c.currentTime+rand(0,.3);
      [1400,1660,2100].forEach((f,k)=>{
        const o=c.createOscillator();o.type="triangle";o.frequency.value=f*(1+rand(-.02,.02));
        const g=c.createGain();
        g.gain.setValueAtTime(0,t+k*.06);
        g.gain.linearRampToValueAtTime(.012,t+k*.06+.005);
        g.gain.exponentialRampToValueAtTime(.0001,t+k*.06+.18);
        o.connect(g);g.connect(wet);o.start(t+k*.06);o.stop(t+k*.06+.2);
      });
      later(sting,rand(18000,32000));
    }
later(sting,rand(10000,18000));
  }
};

presets.gordon={
  title:"Гордон: пустой класс, лампа и скрипы",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const droneLP=c.createBiquadFilter();droneLP.type="lowpass";droneLP.frequency.value=200;droneLP.Q.value=.7;
    const droneG=c.createGain();droneG.gain.value=.05;
    droneLP.connect(droneG);droneG.connect(dry);droneG.connect(wet);
    [[41.2,"sawtooth",0],[41.2,"sawtooth",7],[61.74,"sine",-5],[82.41,"triangle",4]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(droneLP);start(o);
    });
    const droneLfo=c.createOscillator();droneLfo.frequency.value=.05;
    const droneLfoG=c.createGain();droneLfoG.gain.value=80;
    droneLfo.connect(droneLfoG);droneLfoG.connect(droneLP.frequency);start(droneLfo);

    [[100,.008],[120,.006],[240,.004]].forEach(([f,amp])=>{
      const o=c.createOscillator();o.type="sine";o.frequency.value=f;
      const g=c.createGain();g.gain.value=amp;
      o.connect(g);g.connect(dry);start(o);
    });
    const lamp=c.createBufferSource();lamp.buffer=noiseBuffer(c,2);lamp.loop=true;
    const lampHP=c.createBiquadFilter();lampHP.type="highpass";lampHP.frequency.value=2600;
    const lampG=c.createGain();lampG.gain.value=.006;
    lamp.connect(lampHP);lampHP.connect(lampG);lampG.connect(dry);start(lamp);

    const room=c.createBufferSource();room.buffer=noiseBuffer(c,6);room.loop=true;
    const roomBP=c.createBiquadFilter();roomBP.type="bandpass";roomBP.frequency.value=520;roomBP.Q.value=.6;
    const roomG=c.createGain();roomG.gain.value=.03;
    const roomLfo=c.createOscillator();roomLfo.frequency.value=.06;
    const roomLfoG=c.createGain();roomLfoG.gain.value=.014;
    roomLfo.connect(roomLfoG);roomLfoG.connect(roomG.gain);
    room.connect(roomBP);roomBP.connect(roomG);roomG.connect(dry);roomG.connect(wet);
    start(room);start(roomLfo);

    const creakBuf=noiseBuffer(c,1.5);
    function creak(){
      const t=c.currentTime+.05;
      const s=c.createBufferSource();s.buffer=creakBuf;
      const bp=c.createBiquadFilter();bp.type="bandpass";bp.Q.value=8;
      const f0=rand(220,520);
      bp.frequency.setValueAtTime(f0,t);
      bp.frequency.linearRampToValueAtTime(f0*rand(.6,.9),t+rand(.2,.5));
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(rand(.02,.05),t+.05);
      g.gain.exponentialRampToValueAtTime(.0001,t+rand(.35,.7));
      s.connect(bp);bp.connect(g);g.connect(dry);g.connect(wet);
      s.start(t,rand(0,1));s.stop(t+.8);
      later(creak,rand(6000,14000));
    }
    later(creak,rand(3000,7000));

    const stepBuf=noiseBuffer(c,1);
    function step(t,strong){
      const s=c.createBufferSource();s.buffer=stepBuf;
      const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=strong?420:320;
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(strong?.06:.035,t+.02);
      g.gain.exponentialRampToValueAtTime(.0001,t+.18);
      s.connect(lp);lp.connect(g);g.connect(dry);g.connect(wet);
      s.start(t,rand(0,.4));s.stop(t+.2);
    }
    function steps(){
      const n=Math.floor(rand(3,7)),t0=c.currentTime+.1;
      for(let i=0;i<n;i++)step(t0+i*rand(.5,.62),i===0);
      later(steps,rand(14000,30000));
    }
    later(steps,rand(9000,17000));
  }
};

presets.kyle={
  title:"Кайл: компания за стеной",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=420;lp.Q.value=.8;
    const g=c.createGain();g.gain.value=.045;
    lp.connect(g);g.connect(dry);g.connect(wet);
    [[65.41,"triangle",0],[98,"triangle",6],[130.81,"sine",-4]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(lp);start(o);
    });
    const lfo=c.createOscillator();lfo.frequency.value=.08;
    const lfoG=c.createGain();lfoG.gain.value=.012;
    lfo.connect(lfoG);lfoG.connect(g.gain);start(lfo);

    const murmur=c.createBufferSource();murmur.buffer=noiseBuffer(c,6);murmur.loop=true;
    const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=520;bp.Q.value=.9;
    const mg=c.createGain();mg.gain.value=.035;
    const mlfo=c.createOscillator();mlfo.frequency.value=.13;
    const mlfoG=c.createGain();mlfoG.gain.value=180;
    mlfo.connect(mlfoG);mlfoG.connect(bp.frequency);
    murmur.connect(bp);bp.connect(mg);mg.connect(dry);mg.connect(wet);
    start(murmur);start(mlfo);

    const laughBuf=noiseBuffer(c,2);
    function laugh(){
      const t=c.currentTime+.05,n=Math.floor(rand(2,5));
      for(let i=0;i<n;i++){
        const s=c.createBufferSource();s.buffer=laughBuf;
        const f=c.createBiquadFilter();f.type="bandpass";f.frequency.value=rand(850,1500);f.Q.value=5;
        const gg=c.createGain();
        const at=t+i*.11;
        gg.gain.setValueAtTime(0,at);
        gg.gain.linearRampToValueAtTime(rand(.015,.035),at+.03);
        gg.gain.exponentialRampToValueAtTime(.0001,at+rand(.12,.22));
        s.connect(f);f.connect(gg);gg.connect(dry);gg.connect(wet);
        s.start(at,rand(0,1.4));s.stop(at+.3);
      }
      later(laugh,rand(12000,26000));
    }
    later(laugh,rand(6000,12000));

    function clink(){
      const t=c.currentTime+.05;
      [1180,1720].forEach((f,i)=>{
        const o=c.createOscillator();o.type="sine";o.frequency.value=f*(1+rand(-.01,.01));
        const gg=c.createGain();
        gg.gain.setValueAtTime(0,t+i*.02);
        gg.gain.linearRampToValueAtTime(.008,t+i*.02+.005);
        gg.gain.exponentialRampToValueAtTime(.0001,t+i*.02+rand(.4,.9));
        o.connect(gg);gg.connect(wet);o.start(t+i*.02);o.stop(t+i*.02+1);
      });
      later(clink,rand(20000,40000));
    }
    later(clink,rand(15000,30000));
  }
};

presets.carl={
  title:"Карл: эхо заброшки, капли, скрип металла",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=170;lp.Q.value=.7;
    const g=c.createGain();g.gain.value=.05;
    lp.connect(g);g.connect(dry);g.connect(wet);
    [[55,"sawtooth",0],[55,"sawtooth",8],[82.41,"sine",-6]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(lp);start(o);
    });

    const echoBuf=noiseBuffer(c,3);
    function voice(t,level){
      const s=c.createBufferSource();s.buffer=echoBuf;
      const f1=c.createBiquadFilter();f1.type="bandpass";f1.frequency.value=rand(500,900);f1.Q.value=6;
      const f2=c.createBiquadFilter();f2.type="bandpass";f2.frequency.value=rand(1100,1900);f2.Q.value=8;
      const gg=c.createGain(),dur=rand(.25,.6);
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(level,t+.04);
      gg.gain.setValueAtTime(level,t+dur*.6);
      gg.gain.exponentialRampToValueAtTime(.0001,t+dur);
      s.connect(f1);s.connect(f2);f1.connect(gg);f2.connect(gg);
      gg.connect(dry);gg.connect(wet);
      s.start(t,rand(0,2.4));s.stop(t+dur+.05);
    }
    function call(){
      const t=c.currentTime+.05,level=rand(.02,.045);
      voice(t,level);
      later(()=>voice(c.currentTime,level*.5),rand(500,900));
      later(()=>voice(c.currentTime,level*.25),rand(1200,1900));
      later(call,rand(14000,28000));
    }
    later(call,rand(7000,13000));

    function drip(){
      const t=c.currentTime+.05,f0=rand(700,1200);
      const o=c.createOscillator();o.type="sine";
      o.frequency.setValueAtTime(f0,t);
      o.frequency.exponentialRampToValueAtTime(f0*.55,t+.09);
      const gg=c.createGain();
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(.02,t+.005);
      gg.gain.exponentialRampToValueAtTime(.0001,t+rand(.35,.6));
      o.connect(gg);gg.connect(dry);gg.connect(wet);
      o.start(t);o.stop(t+.7);
      later(drip,rand(4000,12000));
    }
    later(drip,rand(2000,6000));

    function creak(){
      const t=c.currentTime+.05;
      const o=c.createOscillator();o.type="sawtooth";
      o.frequency.setValueAtTime(rand(260,380),t);
      o.frequency.linearRampToValueAtTime(rand(120,200),t+rand(.6,1.2));
      const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=rand(500,900);bp.Q.value=12;
      const gg=c.createGain();
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(rand(.015,.03),t+.08);
      gg.gain.exponentialRampToValueAtTime(.0001,t+1.4);
      o.connect(bp);bp.connect(gg);gg.connect(wet);gg.connect(dry);
      o.start(t);o.stop(t+1.5);
      later(creak,rand(16000,34000));
    }
    later(creak,rand(9000,18000));
  }
};

presets.luna={
  title:"Луна: тёплый пад и колокольчики",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=900;lp.Q.value=.5;
    const g=c.createGain();g.gain.value=.04;
    lp.connect(g);g.connect(dry);g.connect(wet);
    [[220,"triangle",0],[261.63,"sine",5],[329.63,"sine",-4]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(lp);start(o);
    });
    const lfo=c.createOscillator();lfo.frequency.value=.06;
    const lfoG=c.createGain();lfoG.gain.value=.01;
    lfo.connect(lfoG);lfoG.connect(g.gain);start(lfo);

    const air=c.createBufferSource();air.buffer=noiseBuffer(c,6);air.loop=true;
    const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=700;bp.Q.value=.5;
    const ag=c.createGain();ag.gain.value=.014;
    const alfo=c.createOscillator();alfo.frequency.value=.05;
    const alfoG=c.createGain();alfoG.gain.value=.008;
    alfo.connect(alfoG);alfoG.connect(ag.gain);
    air.connect(bp);bp.connect(ag);ag.connect(dry);ag.connect(wet);
    start(air);start(alfo);

    const scale=[69,72,74,76,79,81];
    function note(t,m,vel){
      const f=midi(m);
      const o=c.createOscillator();o.type="sine";o.frequency.value=f;
      const o2=c.createOscillator();o2.type="sine";o2.frequency.value=f*2.01;
      const g2=c.createGain();g2.gain.value=.12;
      const gg=c.createGain();
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(vel,t+.02);
      gg.gain.exponentialRampToValueAtTime(.0001,t+rand(2.6,4));
      o.connect(gg);o2.connect(g2);g2.connect(gg);
      gg.connect(dry);gg.connect(wet);
      o.start(t);o2.start(t);o.stop(t+4.2);o2.stop(t+4.2);
    }
    function melody(){
      const i0=Math.floor(rand(0,scale.length)),n=Math.floor(rand(1,4));
      for(let k=0;k<n;k++)note(c.currentTime+.05+k*rand(.45,.7),scale[Math.min(scale.length-1,i0+k)],.035);
      later(melody,rand(7000,15000));
    }
    later(melody,rand(3000,7000));
  }
};

presets.lucas={
  title:"Лукас: тишина, гул и щелчки",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=140;lp.Q.value=.6;
    const g=c.createGain();g.gain.value=.04;
    lp.connect(g);g.connect(dry);g.connect(wet);
    [[43.65,"sine",0],[65.41,"sine",-5]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(lp);start(o);
    });

    [[50,.006],[100,.004]].forEach(([f,amp])=>{
      const o=c.createOscillator();o.type="sine";o.frequency.value=f;
      const gg=c.createGain();gg.gain.value=amp;
      o.connect(gg);gg.connect(dry);start(o);
    });

    const buf=noiseBuffer(c,2);
    function click(){
      const t=c.currentTime+.05;
      const s=c.createBufferSource();s.buffer=buf;
      const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=rand(1800,3200);
      const gg=c.createGain();
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(rand(.006,.014),t+.004);
      gg.gain.exponentialRampToValueAtTime(.0001,t+.09);
      s.connect(hp);hp.connect(gg);gg.connect(dry);gg.connect(wet);
      s.start(t,rand(0,1.8));s.stop(t+.12);
      later(click,rand(4000,11000));
    }
    later(click,rand(2500,6000));

    function rustle(){
      const t=c.currentTime+.05;
      const s=c.createBufferSource();s.buffer=buf;
      const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=2200;bp.Q.value=1.2;
      const gg=c.createGain();
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(.012,t+.12);
      gg.gain.exponentialRampToValueAtTime(.0001,t+rand(.4,.8));
      s.connect(bp);bp.connect(gg);gg.connect(dry);
      s.start(t,rand(0,1.5));s.stop(t+1);
      later(rustle,rand(18000,34000));
    }
    later(rustle,rand(12000,22000));
  }
};

presets.hollow={
  title:"Холлоу: ветер, сердце и колокол",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const wind=c.createBufferSource();wind.buffer=noiseBuffer(c,6);wind.loop=true;
    const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=700;bp.Q.value=.5;
    const wg=c.createGain();wg.gain.value=.04;
    const lfo=c.createOscillator();lfo.frequency.value=.05;
    const lfoG=c.createGain();lfoG.gain.value=260;
    lfo.connect(lfoG);lfoG.connect(bp.frequency);
    const lfo2=c.createOscillator();lfo2.frequency.value=.09;
    const lfo2G=c.createGain();lfo2G.gain.value=.018;
    lfo2.connect(lfo2G);lfo2G.connect(wg.gain);
    wind.connect(bp);bp.connect(wg);wg.connect(dry);wg.connect(wet);
    start(wind);start(lfo);start(lfo2);

    const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=150;lp.Q.value=.7;
    const g=c.createGain();g.gain.value=.04;
    lp.connect(g);g.connect(dry);g.connect(wet);
    [[36.71,"sine",0],[55,"triangle",-6]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(lp);start(o);
    });

    function thump(t,vel){
      const o=c.createOscillator();o.type="sine";
      o.frequency.setValueAtTime(62,t);
      o.frequency.exponentialRampToValueAtTime(38,t+.16);
      const gg=c.createGain();
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(vel,t+.02);
      gg.gain.exponentialRampToValueAtTime(.0001,t+.3);
      o.connect(gg);gg.connect(dry);gg.connect(wet);
      o.start(t);o.stop(t+.34);
    }
    function beat(){
      const t=c.currentTime+.05;
      thump(t,.045);thump(t+.24,.026);
      later(beat,rand(1600,2100));
    }
    later(beat,rand(1500,3000));

    function bell(){
      const t=c.currentTime+.05;
      [110,164.81,220].forEach((f,k)=>{
        const o=c.createOscillator();o.type="sine";o.frequency.value=f*(1+rand(-.004,.004));
        const gg=c.createGain();
        gg.gain.setValueAtTime(0,t);
        gg.gain.linearRampToValueAtTime(.03/(k+1),t+.02);
        gg.gain.exponentialRampToValueAtTime(.0001,t+rand(6,9));
        o.connect(gg);gg.connect(wet);gg.connect(dry);
        o.start(t);o.stop(t+9.5);
      });
      later(bell,rand(55000,95000));
    }
    later(bell,rand(20000,40000));

    function drip(){
      const t=c.currentTime+.05,f0=rand(800,1300);
      const o=c.createOscillator();o.type="sine";
      o.frequency.setValueAtTime(f0,t);
      o.frequency.exponentialRampToValueAtTime(f0*.6,t+.08);
      const gg=c.createGain();
      gg.gain.setValueAtTime(0,t);
      gg.gain.linearRampToValueAtTime(.014,t+.005);
      gg.gain.exponentialRampToValueAtTime(.0001,t+rand(.4,.7));
      o.connect(gg);gg.connect(dry);gg.connect(wet);
      o.start(t);o.stop(t+.8);
      later(drip,rand(8000,18000));
    }
    later(drip,rand(5000,10000));
  }
};

presets.nub={
  title:"Нуб: агрессивный гул, скримы, красная угроза",
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};

    const droneLP=c.createBiquadFilter();droneLP.type="lowpass";droneLP.frequency.value=150;droneLP.Q.value=.8;
    const droneG=c.createGain();droneG.gain.value=.07;
    droneLP.connect(droneG);droneG.connect(dry);droneG.connect(wet);
    [[36,"sawtooth",0],[36,"sawtooth",8],[48,"square",-5],[54,"sawtooth",12],[61,"square",18]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(droneLP);start(o);
    });
    const droneLfo=c.createOscillator();droneLfo.frequency.value=.05;
    const droneLfoG=c.createGain();droneLfoG.gain.value=55;
    droneLfo.connect(droneLfoG);droneLfoG.connect(droneLP.frequency);start(droneLfo);

    const thump=c.createOscillator();thump.type="sine";thump.frequency.value=38;
    const thumpG=c.createGain();thumpG.gain.value=0;
    thump.connect(thumpG);thumpG.connect(dry);thumpG.connect(wet);start(thump);
    function heartbeat(){
      const t=c.currentTime+rand(0,.2);
      thumpG.gain.cancelScheduledValues(t);
      thumpG.gain.setValueAtTime(0,t);
      thumpG.gain.linearRampToValueAtTime(.2,t+.01);
      thumpG.gain.exponentialRampToValueAtTime(.0001,t+.22);
      later(()=>{
        const t2=c.currentTime;
        thumpG.gain.cancelScheduledValues(t2);
        thumpG.gain.setValueAtTime(0,t2);
        thumpG.gain.linearRampToValueAtTime(.16,t2+.01);
        thumpG.gain.exponentialRampToValueAtTime(.0001,t2+.28);
      },220);
      later(heartbeat,rand(1500,2800));
    }
    later(heartbeat,rand(500,1200));

    function metal(){
      const t=c.currentTime+rand(0,.25);
      const o=c.createOscillator();o.type="square";
      o.frequency.setValueAtTime(rand(180,260),t);
      o.frequency.exponentialRampToValueAtTime(rand(70,110),t+.18);
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.09,t+.003);
      g.gain.exponentialRampToValueAtTime(.0001,t+.16);
      const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=800;bp.Q.value=2.5;
      o.connect(bp);bp.connect(g);g.connect(dry);g.connect(wet);
      o.start(t);o.stop(t+.2);
      later(metal,rand(5000,14000));
    }
    later(metal,rand(2000,5000));

    function glitch(){
      const t=c.currentTime+rand(0,.15);
      const o=c.createOscillator();o.type="square";
      o.frequency.setValueAtTime(rand(1100,2300),t);
      o.frequency.setValueAtTime(rand(180,380),t+.03);
      o.frequency.setValueAtTime(rand(1500,2900),t+.05);
      o.frequency.setValueAtTime(rand(140,300),t+.075);
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.07,t+.004);
      g.gain.setValueAtTime(0,t+.09);
      g.gain.exponentialRampToValueAtTime(.0001,t+.12);
      const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=200;
      o.connect(hp);hp.connect(g);g.connect(dry);g.connect(wet);
      o.start(t);o.stop(t+.14);
      later(glitch,rand(4000,11000));
    }
    later(glitch,rand(1500,4000));

    function scream(){
      const t=c.currentTime+rand(0,.2);
      const dur=rand(.5,.9);
      const o=c.createOscillator();o.type="sawtooth";
      o.frequency.setValueAtTime(rand(600,900),t);
      o.frequency.linearRampToValueAtTime(rand(900,1400),t+dur*.6);
      o.frequency.linearRampToValueAtTime(rand(300,500),t+dur);
      const vib=c.createOscillator();vib.frequency.value=rand(20,35);
      const vibG=c.createGain();vibG.gain.value=40;
      vib.connect(vibG);vibG.connect(o.frequency);start(vib);
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(rand(.05,.09),t+.05);
      g.gain.setValueAtTime(0,t+dur*.5);
      g.gain.linearRampToValueAtTime(rand(.06,.11),t+dur*.62);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=rand(700,1600);bp.Q.value=3;
      const oG=c.createGain();oG.gain.value=1;
      o.connect(bp);bp.connect(g);g.connect(wet);
      o.start(t);o.stop(t+dur);vib.start(t);vib.stop(t+dur);
      later(scream,rand(15000,32000));
    }
    later(scream,rand(6000,12000));
  }
};


presets.dino={
  title:"Финал: коридор и красная дверь",
  hidden:true,
  build(c,dry,wet,later,srcs){
    const start=o=>{o.start();srcs.push(o)};
    const BPM=134,STEP=60/BPM/4;
    const padLP=c.createBiquadFilter();padLP.type="lowpass";padLP.frequency.value=340;padLP.Q.value=.8;
    const padG=c.createGain();padG.gain.value=.06;
    padLP.connect(padG);padG.connect(dry);padG.connect(wet);
    [[55,"sawtooth",0],[82.41,"triangle",6],[110,"sawtooth",-7],[130.81,"sine",3]].forEach(([f,type,det])=>{
      const o=c.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(padLP);start(o);
    });
    const padLfo=c.createOscillator();padLfo.frequency.value=.17;
    const padLfoG=c.createGain();padLfoG.gain.value=.018;
    padLfo.connect(padLfoG);padLfoG.connect(padG.gain);start(padLfo);
    const air=c.createBufferSource();air.buffer=noiseBuffer(c,5);air.loop=true;
    const airBP=c.createBiquadFilter();airBP.type="bandpass";airBP.frequency.value=900;airBP.Q.value=3;
    const airG=c.createGain();airG.gain.value=.02;
    air.connect(airBP);airBP.connect(airG);airG.connect(wet);start(air);
    const nbuf=noiseBuffer(c,1);
    const noiseSrc=(t,dur,type,freq,q,amp)=>{
      const n=c.createBufferSource();n.buffer=nbuf;
      const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(amp,t+.003);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      n.connect(f);f.connect(g);g.connect(dry);g.connect(wet);
      n.start(t,Math.random()*.4,dur+.02);n.stop(t+dur+.03);
    };
    const kick=t=>{
      const o=c.createOscillator();o.type="sine";
      o.frequency.setValueAtTime(120,t);
      o.frequency.exponentialRampToValueAtTime(44,t+.14);
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.26,t+.005);
      g.gain.exponentialRampToValueAtTime(.0001,t+.22);
      o.connect(g);g.connect(dry);g.connect(wet);
      o.start(t);o.stop(t+.24);
    };
    const snare=t=>{
      noiseSrc(t,.13,"bandpass",1900,1.2,.11);
      const o=c.createOscillator();o.type="triangle";
      o.frequency.setValueAtTime(190,t);
      o.frequency.exponentialRampToValueAtTime(120,t+.09);
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.09,t+.004);
      g.gain.exponentialRampToValueAtTime(.0001,t+.11);
      o.connect(g);g.connect(dry);o.start(t);o.stop(t+.13);
    };
    const hat=t=>noiseSrc(t,.045,"highpass",7200,.8,.045);
    const bass=(t,f,dur)=>{
      const o=c.createOscillator();o.type="sawtooth";o.frequency.value=f;
      const flt=c.createBiquadFilter();flt.type="lowpass";
      flt.frequency.setValueAtTime(1100,t);
      flt.frequency.exponentialRampToValueAtTime(260,t+dur*.85);
      flt.Q.value=6;
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.13,t+.012);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(flt);flt.connect(g);g.connect(dry);g.connect(wet);
      o.start(t);o.stop(t+dur+.02);
    };
    const blip=(t,f)=>{
      const o=c.createOscillator();o.type="square";o.frequency.value=f;
      const g=c.createGain();
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.03,t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+.16);
      const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=f*2.2;bp.Q.value=3;
      o.connect(bp);bp.connect(g);g.connect(wet);g.connect(dry);
      o.start(t);o.stop(t+.18);
    };
    const bassSeq=[55,55,65.41,55,49,55,73.42,65.41];
    const arpSeq=[440,523.25,659.25,523.25,392,523.25,659.25,783.99];
    let step=0;
    const tick=()=>{
      const t=c.currentTime+.05,s=step%16,bar=Math.floor(step/16);
      if(s===0||s===6||s===10)kick(t);
      if(s===4||s===12)snare(t);
      if(s%2===1)hat(t);
      if(s%2===0)bass(t,bassSeq[(s/2)%8],STEP*1.7);
      if(bar%2===1&&(s===3||s===7||s===11||s===14))blip(t,arpSeq[s%8]);
      step++;
      later(tick,STEP*1000);
    };
    later(tick,80);
  }
};
function sfxNoise(c,sec){
  const n=Math.max(1,Math.floor(c.sampleRate*sec)),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  return b;
}
function sfxBurst(c,out,t0,dur,type,freq,q,amp){
  const nb=c.createBufferSource();nb.buffer=sfxNoise(c,dur);
  const f=c.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(freq,t0);f.Q.value=q;
  const g=c.createGain();
  g.gain.setValueAtTime(0,t0);
  g.gain.linearRampToValueAtTime(amp,t0+dur*.06);
  g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
  nb.connect(f);f.connect(g);g.connect(out);
  nb.start(t0);nb.stop(t0+dur+.03);
  return f;
}
function sfxTone(c,out,t0,dur,f1,f2,amp,type){
  const o=c.createOscillator();o.type=type||"sine";
  o.frequency.setValueAtTime(f1,t0);
  if(f2&&f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(1,f2),t0+dur);
  const g=c.createGain();
  g.gain.setValueAtTime(0,t0);
  g.gain.linearRampToValueAtTime(amp,t0+Math.min(.02,dur*.25));
  g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
  o.connect(g);g.connect(out);
  o.start(t0);o.stop(t0+dur+.03);
  return g;
}
function sfx(name,opts){
  const c=getCtx();
  if(!c)return false;
  if(c.state!=="running"){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}
  const bus=c.createGain();
  bus.gain.value=(opts&&typeof opts.volume==="number")?opts.volume:.9;
  const comp=c.createDynamicsCompressor();
  bus.connect(comp);comp.connect(c.destination);
  const t0=c.currentTime+.012;
  if(name==="punch"){
    sfxTone(c,bus,t0,.3,150,38,.85,"sine");
    sfxBurst(c,bus,t0,.1,"bandpass",1900,1.1,.6);
    sfxBurst(c,bus,t0+.02,.18,"lowpass",1500,.8,.4);
    for(let i=0;i<4;i++)sfxBurst(c,bus,t0+.03+i*.035,.06,"highpass",2600,.9,.22);
  }else if(name==="smash"){
    sfxTone(c,bus,t0,.7,80,28,.9,"sine");
    const f=sfxBurst(c,bus,t0,.75,"lowpass",4200,.7,.55);
    if(f)f.frequency.exponentialRampToValueAtTime(180,t0+.7);
    sfxBurst(c,bus,t0+.05,.5,"bandpass",1300,.9,.45);
  }else if(name==="debris"){
    for(let i=0;i<9;i++){
      const t=t0+Math.random()*.75;
      sfxBurst(c,bus,t,.05+Math.random()*.09,"bandpass",700+Math.random()*2600,1.4,.12+Math.random()*.2);
      if(Math.random()<.45)sfxTone(c,bus,t,.09,180+Math.random()*420,90,.06,"triangle");
    }
  }else if(name==="morph"){
    const f=sfxBurst(c,bus,t0,.9,"bandpass",260,1.6,.4);
    if(f)f.frequency.exponentialRampToValueAtTime(5200,t0+.85);
    sfxTone(c,bus,t0,.9,70,300,.32,"sawtooth");
    sfxTone(c,bus,t0+.12,.6,55,140,.22,"square");
    for(let i=0;i<7;i++)sfxBurst(c,bus,t0+.06+i*.1,.05,"highpass",3200,.8,.14);
  }else if(name==="roar"){
    const f=sfxBurst(c,bus,t0,1.15,"lowpass",900,.9,.5);
    if(f)f.frequency.exponentialRampToValueAtTime(220,t0+1.1);
    sfxTone(c,bus,t0,1.15,92,58,.34,"sawtooth");
    sfxTone(c,bus,t0+.05,1.05,138,86,.2,"square");
    sfxBurst(c,bus,t0+.1,1.0,"bandpass",520,2.2,.16);
  }else if(name==="step"){
    sfxTone(c,bus,t0,.16,110,48,.5,"sine");
    sfxBurst(c,bus,t0,.08,"lowpass",900,.7,.22);
  }else if(name==="roll"){
    const f=sfxBurst(c,bus,t0,1.15,"lowpass",760,.7,.3);
    if(f)f.frequency.exponentialRampToValueAtTime(240,t0+1.1);
    for(let i=0;i<5;i++){
      const tt=t0+i*.22;
      sfxTone(c,bus,tt,.13,92-i*4,52,.17,"sine");
      sfxBurst(c,bus,tt,.09,"bandpass",900,1.6,.07);
    }
  }else if(name==="blood"){
    const f=sfxBurst(c,bus,t0,1.6,"lowpass",800,.8,.32);
    if(f)f.frequency.exponentialRampToValueAtTime(220,t0+1.5);
    sfxTone(c,bus,t0+.05,1.4,64,42,.3,"sine");
    for(let i=0;i<5;i++){
      const t=t0+.25+Math.random()*1.3;
      sfxTone(c,bus,t,.12,820+Math.random()*500,260,.1,"sine");
    }
  }else if(name==="hack"){
    const LEN=6;
    const dr=c.createOscillator();dr.type="square";dr.frequency.setValueAtTime(58,t0);
    dr.frequency.linearRampToValueAtTime(46,t0+LEN);
    const dlp=c.createBiquadFilter();dlp.type="lowpass";dlp.frequency.value=460;dlp.Q.value=6;
    const dg=c.createGain();
    dg.gain.setValueAtTime(0,t0);
    dg.gain.linearRampToValueAtTime(.1,t0+.18);
    dg.gain.setValueAtTime(.1,t0+LEN-.6);
    dg.gain.exponentialRampToValueAtTime(.0001,t0+LEN);
    dr.connect(dlp);dlp.connect(dg);dg.connect(bus);
    dr.start(t0);dr.stop(t0+LEN+.05);
    const tr=c.createOscillator();tr.type="sine";tr.frequency.value=9;
    const trg=c.createGain();trg.gain.value=.05;
    tr.connect(trg);trg.connect(dg.gain);
    tr.start(t0);tr.stop(t0+LEN+.05);
    for(let i=0;i<70;i++){
      const tt=t0+.08+Math.random()*(LEN-.6);
      sfxTone(c,bus,tt,.02+Math.random()*.03,900+Math.random()*3600,null,.028+Math.random()*.03,"square");
    }
    for(let i=0;i<45;i++){
      const tt=t0+.08+Math.random()*(LEN-.6);
      sfxBurst(c,bus,tt,.03+Math.random()*.03,"highpass",2200,.7,.05+Math.random()*.06);
    }
    for(let i=0;i<8;i++){
      const tt=t0+.3+i*.62;
      sfxBurst(c,bus,tt,.16,"bandpass",1800+Math.random()*1800,3,.12);
    }
    const gl=sfxBurst(c,bus,t0+LEN-.5,.42,"bandpass",900,3,.2);
    if(gl)gl.frequency.exponentialRampToValueAtTime(5200,t0+LEN-.12);
    sfxTone(c,bus,t0+LEN-.06,.42,880,null,.13,"sine");
    sfxTone(c,bus,t0+LEN+.02,.5,1320,null,.1,"sine");
  }else if(name==="drip"){
    const t=t0+Math.random()*.15;
    sfxTone(c,bus,t,.13,980+Math.random()*420,320,.13,"sine");
    sfxBurst(c,bus,t,.05,"highpass",2400,.8,.06);
  }else{
    return false;
  }
  setTimeout(()=>{try{bus.disconnect()}catch(e){}},name==="hack"?8000:4200);
  return true;
}
function getCtx(){
  if(ctx&&ctx.state!=="closed")return ctx;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return null;
  try{ctx=new AC({latencyHint:"interactive"})}
  catch(e){try{ctx=new AC()}catch(e2){return null}}
  return ctx;
}
function unlock(){
  const c=getCtx();
  if(!c)return;
  if(c.state!=="running"){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}
  if(unlocked)return;
  unlocked=true;
  try{
    const b=c.createBuffer(1,1,22050),s=c.createBufferSource();
    s.buffer=b;s.connect(c.destination);s.start(0);
  }catch(e){}
}
if(typeof document!=="undefined"){
  ["pointerdown","mousedown","touchstart","keydown"].forEach(ev=>{
    document.addEventListener(ev,unlock,true);
  });
  document.addEventListener("visibilitychange",()=>{
    if(!ctx)return;
    if(document.hidden)ctx.suspend();else ctx.resume();
  });
}
if(typeof fetch==="function")loadGlass();
function start(name){
  const p=presets[name];
  if(!p||typeof window==="undefined")return false;
  if(active===name&&master)return true;
  stop(true);
  const c=getCtx();
  if(!c)return false;
  const my=++token;
  master=c.createGain();master.gain.value=0;
  const comp=c.createDynamicsCompressor();
  master.connect(comp);comp.connect(c.destination);
  const dry=c.createGain();dry.gain.value=.9;dry.connect(master);
  const reverb=c.createConvolver();reverb.buffer=reverbImpulse(c,4.5,2.6);
  const wetIn=c.createGain();wetIn.gain.value=1;
  const wetOut=c.createGain();wetOut.gain.value=.7;
  wetIn.connect(reverb);reverb.connect(wetOut);wetOut.connect(master);
  const later=(fn,ms)=>{timers.push(setTimeout(()=>{if(my===token)fn()},ms))};
  const list=[];
  p.build(c,dry,wetIn,later,list);
  srcs=list;
  master.gain.setValueAtTime(0,c.currentTime);
  master.gain.linearRampToValueAtTime(.55,c.currentTime+5);
  active=name;
  if(c.state!=="running"){const pr=c.resume();if(pr&&pr.catch)pr.catch(()=>{})}
  return true;
}
function stop(immediate){
  token++;
  timers.forEach(clearTimeout);timers=[];
  const c=ctx,m=master,list=srcs;
  master=null;active=null;srcs=[];
  if(!c||!m)return;
  const kill=()=>{
    try{m.disconnect()}catch(e){}
    list.forEach(n=>{try{n.stop()}catch(e){};try{n.disconnect()}catch(e){}});
  };
  try{
    if(m.gain.cancelAndHoldAtTime)m.gain.cancelAndHoldAtTime(c.currentTime);
    else m.gain.cancelScheduledValues(c.currentTime);
    m.gain.setValueAtTime(m.gain.value,c.currentTime);
    m.gain.linearRampToValueAtTime(0,c.currentTime+(immediate?.05:1.2));
  }catch(e){}
  if(immediate)kill();else setTimeout(kill,1300);
}
return{
  start,stop,
  crash,sfx,
  glitchStart,glitchStop,
  isPlaying:()=>!!(ctx&&active),
  current:()=>active,
  isGlitching:()=>!!gBus,
  has:name=>!!presets[name],
  list:()=>Object.keys(presets).filter(id=>!presets[id].hidden).map(id=>({id,title:presets[id].title}))
};
function decodeGlass(ab){
  return new Promise((res,rej)=>{
    const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    if(OC){
      try{new OC(1,1,44100).decodeAudioData(ab,res,rej);return}catch(e){}
    }
    const c=getCtx();
    if(c&&c.decodeAudioData){c.decodeAudioData(ab,res,rej);return}
    rej(new Error("no decoder"));
  });
}
function loadGlass(){
  if(glassBuf)return Promise.resolve(glassBuf);
  if(glassPromise)return glassPromise;
  if(typeof fetch!=="function")return Promise.resolve(null);
  glassPromise=fetch("assets/sounds/glass.mp3").then(r=>{
    if(!r.ok)throw new Error("HTTP "+r.status);
    return r.arrayBuffer();
  }).then(ab=>decodeGlass(ab)).then(buf=>{glassBuf=buf;return buf}).catch(()=>null);
  return glassPromise;
}
function playGlass(c){
  if(!glassBuf)return false;
  const out=c.createGain();
  out.gain.value=.95;
  out.connect(c.destination);
  const s=c.createBufferSource();
  s.buffer=glassBuf;
  s.connect(out);
  s.start(c.currentTime+.01);
  return true;
}
function crash(){
  const c=getCtx();
  if(!c)return false;
  if(c.state!=="running"){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}
  loadGlass();
  if(glassBuf)return playGlass(c);
  return crashSynth(c);
}
function crashSynth(c){
  const now=c.currentTime+.01;
  const out=c.createGain();out.gain.value=.9;out.connect(c.destination);
  const thud=c.createOscillator();thud.type="sine";
  thud.frequency.setValueAtTime(120,now);
  thud.frequency.exponentialRampToValueAtTime(42,now+.18);
  const thg=c.createGain();
  thg.gain.setValueAtTime(0,now);
  thg.gain.linearRampToValueAtTime(.7,now+.004);
  thg.gain.exponentialRampToValueAtTime(.0001,now+.26);
  thud.connect(thg);thg.connect(out);thud.start(now);thud.stop(now+.3);
  const n=Math.floor(c.sampleRate*.06);
  const buf=c.createBuffer(1,n,c.sampleRate);
  const d=buf.getChannelData(0);
  for(let k=0;k<n;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/n,3);
  const crack=c.createBufferSource();crack.buffer=buf;
  const chp=c.createBiquadFilter();chp.type="highpass";chp.frequency.value=2600;
  const cg=c.createGain();
  cg.gain.setValueAtTime(0,now);
  cg.gain.linearRampToValueAtTime(.8,now+.002);
  cg.gain.exponentialRampToValueAtTime(.0001,now+.07);
  crack.connect(chp);chp.connect(cg);cg.connect(out);
  crack.start(now);crack.stop(now+.08);
  const partials=[2380,2870,3410,3980,4470,5170,5930,6710,7480,8210,9340];
  for(let k=0;k<26;k++){
    const f=partials[k%partials.length]*(1+(Math.random()-.5)*.01);
    const t0=now+.012+Math.random()*.75;
    const dur=.18+Math.random()*.55;
    const o=c.createOscillator();o.type="sine";o.frequency.value=f;
    const g=c.createGain();
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(.05+Math.random()*.10,t0+.002);
    g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
    if(c.createStereoPanner){
      const pan=c.createStereoPanner();pan.pan.value=Math.random()*1.6-.8;
      o.connect(g);g.connect(pan);pan.connect(out);
    }else{
      o.connect(g);g.connect(out);
    }
    o.start(t0);o.stop(t0+dur+.02);
  }
  const gl=c.createOscillator();gl.type="square";
  gl.frequency.setValueAtTime(1900,now+.04);
  gl.frequency.setValueAtTime(320,now+.075);
  gl.frequency.setValueAtTime(1700,now+.1);
  gl.frequency.setValueAtTime(240,now+.14);
  const ggl=c.createGain();
  ggl.gain.setValueAtTime(0,now+.04);
  ggl.gain.linearRampToValueAtTime(.16,now+.05);
  ggl.gain.exponentialRampToValueAtTime(.0001,now+.3);
  const bgl=c.createBiquadFilter();bgl.type="bandpass";bgl.frequency.value=1400;bgl.Q.value=2.5;
  gl.connect(bgl);bgl.connect(ggl);ggl.connect(out);
  gl.start(now+.04);gl.stop(now+.32);
  return true;
}
function glitchStart(){
  const c=getCtx();
  if(!c)return false;
  if(gBus)return true;
  if(c.state!=="running"){const p=c.resume();if(p&&p.catch)p.catch(()=>{})}
  const my=++gToken;
  const out=c.createGain();
  out.gain.setValueAtTime(0,c.currentTime);
  out.gain.linearRampToValueAtTime(.32,c.currentTime+.5);
  out.connect(c.destination);
  gBus=out;
  const all=[],timers=[];
  const later=(fn,ms)=>{timers.push(setTimeout(()=>{if(my===gToken)fn()},ms))};
  const reg=n=>{all.push(n);return n};

  const src=reg(c.createBufferSource());src.buffer=noiseBuffer(c,2);src.loop=true;
  const hp=reg(c.createBiquadFilter());hp.type="highpass";hp.frequency.value=500;hp.Q.value=.7;
  const lp=reg(c.createBiquadFilter());lp.type="lowpass";lp.frequency.value=7200;
  const gate=reg(c.createGain());gate.gain.value=.16;
  const gl1=reg(c.createOscillator());gl1.type="square";gl1.frequency.value=17.3;
  const gl1g=reg(c.createGain());gl1g.gain.value=.11;
  gl1.connect(gl1g);gl1g.connect(gate.gain);
  src.connect(hp);hp.connect(lp);lp.connect(gate);gate.connect(out);
  src.start();gl1.start();

  const a=reg(c.createOscillator());a.type="square";a.frequency.value=97;
  const b=reg(c.createOscillator());b.type="sawtooth";b.frequency.value=1430;
  const bp=reg(c.createBiquadFilter());bp.type="bandpass";bp.frequency.value=1500;bp.Q.value=1.3;
  const ag=reg(c.createGain());ag.gain.setValueAtTime(0,c.currentTime);
  ag.gain.linearRampToValueAtTime(.055,c.currentTime+.4);
  a.connect(bp);b.connect(bp);bp.connect(ag);ag.connect(out);
  a.start();b.start();
  function jumps(){
    const t=c.currentTime;
    a.frequency.setValueAtTime(pick([73,97,110,146,194,55,220]),t);
    b.frequency.setValueAtTime(pick([980,1240,1430,1870,2410,620,3100]),t);
    bp.frequency.setValueAtTime(pick([900,1200,1500,1900,2400]),t);
    later(jumps,rand(55,210));
  }
  jumps();

  function cut(){
    const t=c.currentTime;
    const o=c.createOscillator();o.type="square";
    const f=pick([2600,3200,4100,5200,1800,6400]);
    o.frequency.setValueAtTime(f,t);
    o.frequency.setValueAtTime(f*.5,t+.018);
    const g=c.createGain();
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(.05,t+.002);
    g.gain.setValueAtTime(0,t+.026);
    o.connect(g);g.connect(out);
    o.onended=()=>{try{o.disconnect()}catch(e){};try{g.disconnect()}catch(e){}};
    o.start(t);o.stop(t+.05);
    later(cut,rand(90,380));
  }
  later(cut,120);

  function stutter(){
    const t=c.currentTime;
    const s=c.createBufferSource();s.buffer=noiseBuffer(c,.25);
    const h=c.createBiquadFilter();h.type="highpass";h.frequency.value=2400;
    const g=c.createGain();
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(.09,t+.003);
    g.gain.setValueAtTime(0,t+.05);
    g.gain.linearRampToValueAtTime(.07,t+.075);
    g.gain.exponentialRampToValueAtTime(.0001,t+.13);
    s.connect(h);h.connect(g);g.connect(out);
    s.onended=()=>{try{s.disconnect()}catch(e){};try{h.disconnect()}catch(e){};try{g.disconnect()}catch(e){}};
    s.start(t);s.stop(t+.16);
    later(stutter,rand(260,1100));
  }
  later(stutter,rand(150,600));

  gNodes=all;gTimers=timers;
  return true;
}
function glitchStop(){
  gToken++;
  gTimers.forEach(clearTimeout);gTimers=[];
  const c=ctx,b=gBus,nodes=gNodes;
  gBus=null;gNodes=[];
  if(!c||!b)return;
  try{
    if(b.gain.cancelAndHoldAtTime)b.gain.cancelAndHoldAtTime(c.currentTime);
    else b.gain.cancelScheduledValues(c.currentTime);
    b.gain.setValueAtTime(b.gain.value,c.currentTime);
    b.gain.linearRampToValueAtTime(0,c.currentTime+.35);
  }catch(e){}
  setTimeout(()=>{
    try{b.disconnect()}catch(e){}
    nodes.forEach(n=>{try{n.stop()}catch(e){};try{n.disconnect()}catch(e){}});
  },450);
}
})();
