(function(){
const LIMIT=20000,BEST_KEY="there-no-exit-dino-best";
const W=960,H=320,GROUND=250;
const INK="#f3ebe6",MUTED="#8d7a71",BG="#0b0807";
const STAGE_AT=[0,7000,13000,17000,LIMIT];
const PAL=[
  {top:"#0b0807",bot:"#170d0a",accent:"#ff4a1c",line:"#3a2a26",fog:"#241713"},
  {top:"#0a0913",bot:"#171027",accent:"#ff7a3c",line:"#35304a",fog:"#221d33"},
  {top:"#0c0810",bot:"#1b0d1e",accent:"#ff5c8a",line:"#3f2a3d",fog:"#2b1a2a"},
  {top:"#10070c",bot:"#260a12",accent:"#ff2d55",line:"#4a2030",fog:"#33121c"}
];
const launch=document.getElementById("dino-launch"),modal=document.getElementById("dino-game");
if(!launch||!modal)return;
const canvas=document.getElementById("dino-canvas"),ctx=canvas.getContext("2d");
const scoreEl=document.getElementById("dino-score"),bestEl=document.getElementById("dino-best"),stageEl=document.getElementById("dino-stage"),closeBtn=document.getElementById("dino-close");
const adminSkip=document.getElementById("dino-admin-skip"),adminOpen=document.getElementById("dino-admin-open"),adminReset=document.getElementById("dino-admin-reset"),adminStatus=document.getElementById("dino-admin-status");
let best=0;
try{best=parseInt(localStorage.getItem(BEST_KEY)||"0",10)||0}catch(e){best=0}
best=Math.max(0,Math.min(LIMIT,best));
bestEl.textContent=String(best);
let mode="idle",score=0,dist=0,speed=6,spawnIn=0,legPhase=0,shake=0,stage=0,stageMsg="",stageMsgT=0;
let obstacles=[],dust=[],raf=0,last=0,running=false,sliding=false,slideT=0,slideCd=0,door=null,landT=0,morphT=0,doorHit=false,debris=[],bloodT=0,stepT=0,dripT=0,headOn=false,headT=0,headX=0,headDone=false,capT=0;
let fallT=0,fallOffset=0,fallStage=0,fallSwapped=false,fallHole=null;
const dino={x:86,z:0,vz:0,h:47};
const SLIDE_TIME=0.62,SLIDE_CD=0.38,SLIDE_BOOST=1.35;
const FALL_OUT=0.42,FALL_IN=0.62,FALL_TIME=FALL_OUT+FALL_IN;
const SPR_K=0.5,MORPH_TIME=0.85,MORPH_FROM=7,SMASH_TIME=0.62,HEAD_TIME=1.2,HEAD_ROLL=108;
const HEAD_TEXT="They left me... but it\u2019s okay, I\u2019ll come to them soon, and we\u2019ll be together forever...";
const audioOn=()=>{
  const b=document.getElementById("scene-sound");
  return !(b&&!b.hidden&&b.getAttribute("aria-pressed")==="false");
};
const sfx=n=>{
  if(!audioOn())return;
  if(typeof Ambient!=="undefined"&&Ambient.sfx)Ambient.sfx(n);
};
const ambientStart=id=>{
  if(!audioOn())return;
  if(typeof Ambient!=="undefined"&&Ambient.has&&Ambient.has(id))Ambient.start(id);
};
const ambientStop=()=>{
  if(typeof Ambient!=="undefined"&&Ambient.stop)Ambient.stop();
};
const SPR={
  run:{src:"assets/dino/run.png",n:8,cw:0,ch:0,img:null},
  slide:{src:"assets/dino/slide.png",n:8,cw:0,ch:0,img:null},
  jump:{src:"assets/dino/jump.png",n:10,air:[4,5,6],land:7,cw:0,ch:0,img:null},
  run2:{src:"assets/dino/run2.png",n:10,cw:0,ch:0,img:null},
  slide2:{src:"assets/dino/slide2.png",n:8,cw:0,ch:0,img:null},
  jump2:{src:"assets/dino/jump2.png",n:7,air:[1,2,3],land:6,cw:0,ch:0,img:null},
  run3:{src:"assets/dino/run3.png",n:8,cw:0,ch:0,img:null},
  slide3:{src:"assets/dino/slide3.png",n:6,cw:0,ch:0,img:null},
  jump3:{src:"assets/dino/jump3.png",n:8,air:[2,4,6],land:7,cw:0,ch:0,img:null},
  run4:{src:"assets/dino/run4.png",n:7,cw:0,ch:0,img:null},
  slide4:{src:"assets/dino/slide4.png",n:6,cw:0,ch:0,img:null},
  jump4:{src:"assets/dino/jump4.png",n:7,air:[2,3,4],land:6,cw:0,ch:0,img:null},
  morph:{src:"assets/dino/morph.png",n:16,k:1,cw:0,ch:0,img:null},
  head:{src:"assets/dino/head.png",n:1,k:1,cw:0,ch:0,img:null}
};
for(const k in SPR){
  const im=new Image();
  im.addEventListener("load",()=>{SPR[k].cw=im.naturalWidth/SPR[k].n;SPR[k].ch=im.naturalHeight});
  im.src=SPR[k].src;
  SPR[k].img=im;
}
const pal=()=>PAL[Math.min(PAL.length-1,stage)];

function fitCanvas(){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(W*dpr);
  canvas.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.imageSmoothingQuality="high";
}
function dinoBox(){
  const duck=dino.h===26;
  return {x:dino.x+(duck?0:8),y:GROUND-dino.z-dino.h+2,w:duck?40:30,h:dino.h-4};
}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function reset(){
  obstacles=[];dust=[];score=0;dist=0;speed=6;spawnIn=55;legPhase=0;shake=0;
  stage=0;stageMsg="";stageMsgT=0;door=null;
  morphT=0;doorHit=false;debris=[];bloodT=0;stepT=0;dripT=0;headOn=false;headT=0;headX=0;headDone=false;capT=0;
  dino.x=86;dino.z=0;dino.vz=0;dino.h=47;sliding=false;slideT=0;slideCd=0;landT=0;
  fallT=0;fallOffset=0;fallStage=0;fallSwapped=false;fallHole=null;
  scoreEl.textContent="0";
  stageEl.textContent="1/5";
}
function start(){reset();mode="run"}
function adminAllowed(){
  if(window.adminUnlocked===true)return true;
  const a=document.getElementById("admin");
  return !!(a&&a.style.display==="block");
}
function startFall(ns,fromTop){
  fallStage=ns;
  fallSwapped=!!fromTop;
  fallT=fromTop?FALL_OUT:0;
  fallOffset=fromTop?-H*1.08:0;
  fallHole=fromTop?null:{x:dino.x+24,y:GROUND,w:96};
  mode="fall";
  obstacles=[];dust=[];sliding=false;slideT=0;slideCd=0;
  dino.z=0;dino.vz=0;
  if(fromTop){
    stage=ns;
    stageEl.textContent=Math.min(5,ns+1)+"/5";
    stageMsg=ns>=4?"ФИНАЛ · ВЫХОД":"ЭТАП "+(ns+1);
    stageMsgT=1.7;
  }else{
    sfx("debris");
    shake=6;
    burst(18,dino.x+24);
  }
}
function gotoStage(idx){
  if(!adminAllowed()){adminNote("Нужен вход в админ-панель: пропуск этапов работает только после пароля.");return}
  if(!running)openGame();
  const i=Math.max(0,Math.min(4,idx)),target=STAGE_AT[i];
  obstacles=[];dust=[];door=null;
  morphT=0;doorHit=false;debris=[];bloodT=0;stepT=0;dripT=0;headOn=false;headT=0;headX=0;headDone=false;capT=0;
  dino.x=86;dino.z=0;dino.vz=0;dino.h=47;sliding=false;slideT=0;slideCd=0;landT=0;
  score=Math.min(LIMIT,target);
  dist=score*2.5;
  speed=Math.min(15.5,6+dist/9000);
  spawnIn=45;legPhase=0;shake=0;stageMsgT=0;
  startFall(i,true);
  scoreEl.textContent=String(score);
  adminNote("Открыт этап "+(i+1)+" из 5 · порог "+target+" очков");
}
function adminNote(text){
  if(adminStatus)adminStatus.textContent=text;
}
function adminSkipStage(){
  if(!adminAllowed()){adminNote("Нужен вход в админ-панель: пропуск этапов работает только после пароля.");return}
  gotoStage(Math.min(4,stageOf(score)+1));
}
function adminOpenGame(){
  if(!adminAllowed()){adminNote("Нужен вход в админ-панель: пропуск этапов работает только после пароля.");return}
  openGame();
  adminNote("Игра открыта с первого этапа");
}
function adminResetGame(){
  if(!adminAllowed()){adminNote("Нужен вход в админ-панель: пропуск этапов работает только после пароля.");return}
  if(running){reset();mode="idle"}
  adminNote("Сброшено");
}
function saveBest(){
  if(score>best){
    best=score;
    bestEl.textContent=String(best);
    try{localStorage.setItem(BEST_KEY,String(best))}catch(e){}
  }
}
function jump(){
  if(mode==="idle"){start();return}
  if(mode==="over"||mode==="done"){start();return}
  if(mode!=="run")return;
  if(sliding){sliding=false;slideT=0;slideCd=SLIDE_CD*0.5}
  if(dino.z<=0.5){dino.vz=13.8;dino.z=0.01}
}
function trySlide(){
  if(mode!=="run")return;
  if(sliding||slideCd>0)return;
  if(dino.z>0.5||dino.vz!==0)return;
  sliding=true;
  slideT=SLIDE_TIME;
  burst(10,dino.x+4);
}
function burst(n,x,color){
  for(let i=0;i<n;i++){
    dust.push({x:x+(Math.random()-.5)*26,y:GROUND-Math.random()*6,vx:-(0.6+Math.random()*1.8),vy:-(0.2+Math.random()*1.4),life:1,size:2+Math.random()*3,c:color||pal().fog});
  }
}
function breakDoor(){
  if(!door)return;
  door.broken=true;
  sfx("punch");
  setTimeout(()=>sfx("smash"),70);
  setTimeout(()=>sfx("debris"),130);
  const x=door.x+9,y=GROUND-164+9,w=100,h=164;
  for(let i=0;i<9;i++){
    debris.push({
      x:x+Math.random()*(w-18),
      y:y+Math.random()*(h*0.6),
      w:10+Math.random()*20,
      h:14+Math.random()*34,
      vx:1.6+Math.random()*6,
      vy:-(1.2+Math.random()*4.2),
      rot:Math.random()*6.28,
      vr:(Math.random()-.5)*0.45,
      life:1
    });
  }
  for(let i=0;i<22;i++){
    dust.push({x:door.x+20+Math.random()*70,y:GROUND-Math.random()*120,vx:-(1.4+Math.random()*4.6),vy:-(0.4+Math.random()*2.6),life:1,size:2+Math.random()*4,c:"#c9201c"});
  }
}
function stageOf(s){
  for(let i=STAGE_AT.length-1;i>=0;i--)if(s>=STAGE_AT[i])return i;
  return 0;
}
function updateStage(){
  const ns=stageOf(score);
  if(ns===stage)return;
  startFall(ns);
}
function nextGap(){
  const base=[88,78,68,60][Math.min(3,stage)];
  return Math.max(36,base-dist/520)+Math.random()*40;
}
function spawn(){
  const r=Math.random();
  const double=score>2600&&r<0.16;
  const bird=score>900&&!double&&r<(stage>=2?0.3:0.2);
  if(bird){
    const high=Math.random()<0.5;
    obstacles.push({t:"bird",x:W+40,w:44,h:26,y:GROUND-(high?104:56),flap:Math.random()*6});
    return;
  }
  const small=Math.random()<0.55;
  const w=small?18:26,h=small?40:62;
  obstacles.push({t:"cactus",x:W+40,w:w,h:h,y:GROUND-h});
  if(double)obstacles.push({t:"cactus",x:W+40+w+14,w:18,h:44,y:GROUND-44});
}
function update(dt){
  if(mode==="run"){
    speed=Math.min(15.5,6+dist/9000);
    const sp=speed*(sliding?SLIDE_BOOST:1);
    dist+=sp*dt;
    score=Math.min(LIMIT,Math.floor(dist/2.5));
    legPhase+=dt*(11+sp*0.5)/60;
    updateStage();
    if(score>=LIMIT){
      mode="exit";
      obstacles=[];
      door={x:W+90};
      saveBest();
    }else{
      spawnIn-=dt;
      if(spawnIn<=0){spawn();spawnIn=nextGap()}
      for(const o of obstacles){
        o.x-=sp*dt;
        if(o.t==="bird")o.flap+=dt*0.35;
      }
      obstacles=obstacles.filter(o=>o.x+o.w>-40);
    }
  }else if(mode==="exit"||mode==="finish"){
    legPhase+=dt*(11+speed*0.5)/60;
  }
  if(mode==="exit"&&door){
    door.x-=7*dt;
    if(door.x<=190){
      door.x=190;
      dino.x+=4.5*dt;
      if(dino.x>=door.x-84){
        dino.x=door.x-84;mode="morph";morphT=0;shake=7;
        burst(20,dino.x+24,"#ffd9a0");
        burst(14,dino.x+24,pal().accent);
        sfx("morph");
      }
    }
  }
  if(mode==="morph"){
    morphT+=dt/60;
    const ph=Math.min(1,morphT/MORPH_TIME);
    if(ph>0.1&&ph<0.92)shake=Math.max(shake,2.4+2.6*Math.abs(Math.sin(ph*16)));
    if(morphT>=MORPH_TIME){
      mode="smash";morphT=0;doorHit=false;
      shake=3;
      sfx("roar");
    }
  }
  if(mode==="smash"){
    morphT+=dt/60;
    if(!doorHit&&morphT>=0.18){doorHit=true;breakDoor();shake=13}
    if(morphT>=SMASH_TIME){mode="enter";morphT=0}
  }
  if(mode==="enter"&&door){
    dino.x+=3.4*dt;
    morphT+=dt/60;
    stepT+=dt/60;
    if(stepT>=0.19){stepT=0;sfx("step")}
    if(dino.x>=door.x+26){mode="done";bloodT=-1;saveBest()}
  }
  if(mode==="done"){
    const wasBlood=bloodT;
    bloodT=Math.min(3,bloodT+dt/60);
    if(wasBlood<=0&&bloodT>0){
      sfx("blood");
      if(door){headOn=true;headT=0;headX=door.x+50;headDone=false;capT=0;sfx("roll")}
    }
    if(bloodT>0){
      dripT+=dt/60;
      if(bloodT<2.7&&dripT>=0.62){dripT=0;sfx("drip")}
    }
    if(headOn)capT+=dt/60;
    if(headOn&&!headDone){
      headT+=dt/60;
      const pr=Math.min(1,headT/HEAD_TIME);
      headX=(door?door.x+50:0)-HEAD_ROLL*(2*pr-pr*pr);
      if(pr>=1){headDone=true;sfx("drip")}
    }
  }
  if(mode==="fall"){
    fallT+=dt/60;
    if(!fallSwapped&&fallT>=FALL_OUT){
      fallSwapped=true;
      stage=fallStage;
      stageEl.textContent=Math.min(5,stage+1)+"/5";
      stageMsg=stage>=4?"ФИНАЛ · ВЫХОД":"ЭТАП "+(stage+1);
      stageMsgT=1.7;
      fallHole=null;
      shake=5;
      burst(10,dino.x+24);
    }
    if(fallT<FALL_OUT){
      const k=Math.min(1,fallT/FALL_OUT);
      fallOffset=k*k*78;
    }else{
      const k=Math.min(1,(fallT-FALL_OUT)/FALL_IN);
      fallOffset=-H*1.08*(1-k*k);
    }
    if(fallT>=FALL_TIME){
      mode="run";
      fallOffset=0;fallT=0;
      landT=0.22;shake=5;
      burst(16,dino.x+24);
      sfx("step");
      spawnIn=Math.max(40,nextGap());
      legPhase=0;
    }
  }
  for(const d of debris){
    d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=0.5*dt;d.rot+=d.vr*dt;
    if(d.y+d.h>GROUND){d.y=GROUND-d.h;d.vy*=-0.32;d.vx*=0.62;d.vr*=0.7}
    d.life-=0.032*dt;
  }
  debris=debris.filter(d=>d.life>0);
  if(mode==="run"){
    if(slideCd>0)slideCd=Math.max(0,slideCd-dt/60);
    if(sliding){
      slideT-=dt/60;
      if(slideT<=0){sliding=false;slideCd=SLIDE_CD}
    }
  }else{
    sliding=false;
    slideT=0;
  }
  dino.h=sliding?26:47;
  if(landT>0)landT=Math.max(0,landT-dt/60);
  if(dino.z>0||dino.vz!==0){
    dino.vz-=0.78*dt;
    dino.z+=dino.vz*dt;
    if(dino.z<=0){
      if(dino.vz<-3)burst(6,dino.x+20);
      if(dino.vz<-4)landT=0.18;
      dino.z=0;dino.vz=0;
    }
  }
  if(mode==="run"){
    const b=dinoBox();
    for(const o of obstacles){
      if(hit(b,{x:o.x+5,y:o.y+5,w:o.w-10,h:o.h-10})){
        mode="over";
        shake=9;
        burst(14,dino.x+22,pal().accent);
        saveBest();
        break;
      }
    }
  }
  for(const p of dust){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=0.06*dt;p.life-=0.03*dt;
  }
  dust=dust.filter(p=>p.life>0);
  if(shake>0)shake=Math.max(0,shake-0.8*dt);
  if(stageMsgT>0)stageMsgT=Math.max(0,stageMsgT-0.6*dt);
  if(scoreEl.textContent!==String(score))scoreEl.textContent=String(score);
}
function label(txt,cx,cy,size,color){
  ctx.fillStyle=color||INK;
  ctx.font="600 "+size+"px 'Pixelify Sans','Press Start 2P',monospace";
  ctx.textAlign="center";
  ctx.fillText(txt,cx,cy);
  ctx.textAlign="left";
}
const sprSet=()=>stage>=3?"4":(stage>=2?"3":(stage>=1?"2":""));
function dinoPose(){
  if(mode==="morph")return ["morph",MORPH_FROM+Math.min(SPR.morph.n-MORPH_FROM-1,Math.floor(morphT/MORPH_TIME*(SPR.morph.n-MORPH_FROM)))];
  if(mode==="fall"){
    const fj=SPR["jump"+sprSet()];
    return ["jump"+sprSet(),fallOffset>0?fj.air[2]:fj.air[0]];
  }
  if(mode==="smash"||mode==="enter")return ["morph",15];
  const sfx=sprSet();
  if(sliding){
    const n=SPR["slide"+sfx].n;
    const k=Math.min(n-1,Math.max(0,Math.floor((1-slideT/SLIDE_TIME)*n)));
    return ["slide"+sfx,k];
  }
  const js=SPR["jump"+sfx];
  if(dino.z>0.5||dino.vz!==0){
    const a=js.air;
    const k=dino.vz>5?a[0]:(dino.vz>0?a[1]:a[2]);
    return ["jump"+sfx,k];
  }
  if(landT>0)return ["jump"+sfx,js.land];
  const rs=SPR["run"+sfx];
  return ["run"+sfx,Math.floor(legPhase)%rs.n];
}
function drawDino(){
  if(mode==="done")return;
  const pose=dinoPose(),s=SPR[pose[0]];
  if(mode==="morph"&&morphT<0.08)return;
  if(!s||!s.cw||!s.img||!s.img.complete)return;
  const morph=pose[0]==="morph";
  let k=s.k||SPR_K;
  if(morph&&mode==="morph")k*=0.62+0.38*Math.min(1,morphT/MORPH_TIME);
  if(morph&&mode==="enter"&&door){
    const t=Math.max(0,Math.min(1,(dino.x-(door.x-84))/110));
    k*=1-0.22*t;
  }
  const cw=s.cw*k,ch=s.ch*k;
  const cx=dino.x+24+Math.round(dino.h===26?10:0);
  const dx=Math.round(cx-cw/2),dy=Math.round(GROUND-dino.z-ch+1+fallOffset);
  const alpha=(mode==="fall"&&fallT<FALL_OUT)?Math.max(0,1-fallOffset/78):1;
  if(alpha<1)ctx.globalAlpha=alpha;
  ctx.drawImage(s.img,pose[1]*s.cw,0,s.cw,s.ch,dx,dy,cw,ch);
  if(alpha<1)ctx.globalAlpha=1;
}
function drawDebris(){
  for(const d of debris){
    ctx.save();
    ctx.globalAlpha=Math.max(0,Math.min(1,d.life));
    ctx.translate(d.x+d.w/2,d.y+d.h/2);
    ctx.rotate(d.rot);
    const g=ctx.createLinearGradient(0,-d.h/2,0,d.h/2);
    g.addColorStop(0,"#f08a76");
    g.addColorStop(.45,"#a81414");
    g.addColorStop(1,"#3d0505");
    ctx.fillStyle=g;
    ctx.fillRect(-d.w/2,-d.h/2,d.w,d.h);
    ctx.fillStyle="rgba(0,0,0,.5)";
    ctx.fillRect(-d.w/2,-d.h/2,Math.max(2,d.w*0.22),d.h);
    ctx.restore();
  }
  ctx.globalAlpha=1;
}
function drawCactus(o){
  const x=Math.round(o.x),y=Math.round(o.y),w=o.w,h=o.h,a=pal().accent;
  ctx.fillStyle=a;
  ctx.fillRect(x+Math.round(w*0.36),y,Math.round(w*0.3),h);
  ctx.fillRect(x,y+Math.round(h*0.3),Math.round(w*0.36),Math.round(h*0.15));
  ctx.fillRect(x,y+Math.round(h*0.18),Math.round(w*0.18),Math.round(h*0.28));
  ctx.fillRect(x+Math.round(w*0.64),y+Math.round(h*0.44),Math.round(w*0.36),Math.round(h*0.14));
  ctx.fillRect(x+Math.round(w*0.82),y+Math.round(h*0.3),Math.round(w*0.18),Math.round(h*0.28));
  ctx.fillStyle="rgba(0,0,0,.22)";
  ctx.fillRect(x+Math.round(w*0.5),y,Math.round(w*0.16),h);
}
function drawBird(o){
  const x=Math.round(o.x),y=Math.round(o.y),up=Math.sin(o.flap)>0;
  ctx.fillStyle=pal().accent;
  ctx.fillRect(x+10,y+10,24,8);
  ctx.fillRect(x+32,y+6,9,7);
  ctx.fillRect(x+41,y+10,5,3);
  if(up){
    ctx.fillRect(x+12,y+2,18,5);
    ctx.fillRect(x+6,y+4,8,4);
  }else{
    ctx.fillRect(x+12,y+18,18,5);
    ctx.fillRect(x+6,y+16,8,4);
  }
}
function drawDoor(){
  const w=100,h=164,x=Math.round(door.x),y=GROUND-h,cx=x+w/2,cy=GROUND-h/2;
  const glow=ctx.createRadialGradient(cx,cy,10,cx,cy,190);
  glow.addColorStop(0,"rgba(255,64,48,.4)");
  glow.addColorStop(.45,"rgba(198,24,28,.18)");
  glow.addColorStop(1,"rgba(198,24,28,0)");
  ctx.fillStyle=glow;
  ctx.fillRect(cx-210,cy-210,420,420);
  const inner=ctx.createLinearGradient(0,y,0,GROUND);
  inner.addColorStop(0,"#ffc9bd");
  inner.addColorStop(.45,"#ff4634");
  inner.addColorStop(.78,"#c31a1a");
  inner.addColorStop(1,"#6d0a0a");
  if(door.broken){
    ctx.fillStyle="#040103";
    ctx.fillRect(x+9,y+9,w-18,h-9);
    ctx.fillStyle="#7d1010";
    for(let i=0;i<6;i++){
      const yy=y+9+Math.round(i*24)+(i%2?7:0);
      const ww=5+((i*13)%9);
      ctx.fillRect(x+9,yy,ww,15);
      ctx.fillRect(x+w-9-ww,yy+9,ww,15);
    }
    const hot=ctx.createLinearGradient(0,GROUND-72,0,GROUND);
    hot.addColorStop(0,"rgba(198,24,28,0)");
    hot.addColorStop(1,"rgba(255,96,64,.5)");
    ctx.fillStyle=hot;
    ctx.fillRect(x+9,GROUND-72,w-18,72);
    ctx.fillStyle="#c9201c";
    for(let i=0;i<7;i++){
      const bx=x+11+Math.round((i/6)*(w-26));
      const bh=2+((i*7)%6);
      ctx.fillRect(bx,GROUND-bh,4+((i*11)%6),bh);
    }
  }else{
    ctx.fillStyle=inner;
    ctx.fillRect(x+9,y+9,w-18,h-9);
    ctx.fillStyle="#ffb2a2";
    ctx.fillRect(x+16,y+16,14,h-32);
  }
  ctx.fillStyle="#2a0808";
  ctx.fillRect(x,y,w,9);
  ctx.fillRect(x,y,9,h);
  ctx.fillRect(x+w-9,y,9,h);
  if(!door.broken){
    ctx.fillStyle="#ffd8ce";
    ctx.fillRect(x+w-34,y+86,9,9);
  }
  ctx.fillStyle="#240505";
  ctx.fillRect(x-6,y-36,w+12,26);
  label("ВЫХОД",cx,y-17,15,"#ffb4a4");
}
function drawBlood(){
  if(!door||bloodT<=0)return;
  const t=Math.min(1,bloodT/2.4);
  const x=door.x,w=100,cx=x+w/2,base=GROUND+2;
  const gw=14+58*t,gh=2.5+8*t;
  ctx.save();
  ctx.globalAlpha=Math.min(1,bloodT*3);
  const g=ctx.createRadialGradient(cx,base,2,cx,base,gw);
  g.addColorStop(0,"#c40812");
  g.addColorStop(.5,"#8a040c");
  g.addColorStop(1,"rgba(80,2,8,0)");
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.ellipse(cx,base+1,gw,gh,0,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle="#a0050c";
  ctx.beginPath();
  ctx.ellipse(cx-12,base+2,gw*0.52,gh*0.6,0,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle="#b3070f";
  ctx.beginPath();
  ctx.ellipse(cx-gw*0.55,base+3,3+11*t,1.2+2.6*t,0.07,0,Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx+gw*0.52,base+2,3+13*t,1.2+2.9*t,-0.05,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle="#a80a10";
  ctx.fillRect(x+14,GROUND-1,w-28,3);
  if(t>0.3){
    ctx.fillStyle="#5c0206";
    for(let i=0;i<8;i++){
      const off=((i*37)%100)-50;
      const rad=1.4+((i*17)%4)*0.7;
      ctx.beginPath();
      ctx.ellipse(cx+off*(0.5+0.7*t),base+3+((i*7)%5),rad,rad*0.6,0,0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawHead(){
  if(!door||!headOn)return;
  const sx=door.x+50,r=20,x=headX;
  if(x<sx){
    ctx.save();
    ctx.globalAlpha=Math.min(1,headT*5);
    ctx.fillStyle="rgba(92,3,9,.6)";
    ctx.fillRect(x,GROUND-3,sx-x,6);
    ctx.fillStyle="rgba(160,6,14,.45)";
    ctx.fillRect(x,GROUND-1,sx-x,2);
    ctx.restore();
  }
  const s=SPR.head;
  if(!s||!s.cw||!s.img||!s.img.complete)return;
  const w=s.cw*s.k,h=s.ch*s.k;
  ctx.save();
  ctx.globalAlpha=Math.min(1,headT*5);
  ctx.translate(x,GROUND-h/2+1);
  ctx.rotate(-(sx-x)/r);
  ctx.drawImage(s.img,0,0,s.cw,s.ch,-w/2,-h/2,w,h);
  ctx.restore();
  ctx.globalAlpha=1;
}
function headLines(txt,maxW){
  const words=txt.split(" "),lines=[];
  let cur="";
  for(const w of words){
    const test=cur?cur+" "+w:w;
    if(cur&&ctx.measureText(test).width>maxW){lines.push(cur);cur=w}
    else cur=test;
  }
  if(cur)lines.push(cur);
  return lines;
}
function drawHeadText(){
  if(!door||!headOn||capT<=0)return;
  const n=Math.floor(capT*26);
  if(n<1)return;
  const shown=HEAD_TEXT.slice(0,n);
  ctx.save();
  ctx.font="600 19px 'Pixelify Sans','Press Start 2P',monospace";
  ctx.textAlign="left";
  const x=Math.round(door.x+118),maxW=Math.min(560,W-x-28),lh=27;
  const lines=headLines(shown,maxW);
  const top=132;
  ctx.globalAlpha=Math.min(1,capT*2.2);
  ctx.fillStyle="rgba(0,0,0,.6)";
  for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],x+2,top+i*lh+2);
  ctx.fillStyle="#8d2b28";
  for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],x+1,top+i*lh+1);
  ctx.fillStyle="#e9cdc5";
  for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],x,top+i*lh);
  ctx.restore();
}
function drawFallHole(){
  const h=fallHole;if(!h)return;
  const w=h.w,x=Math.round(h.x-h.w/2),y=h.y,p=pal();
  const g=ctx.createLinearGradient(0,y-8,0,y+96);
  g.addColorStop(0,"#050203");
  g.addColorStop(.5,"rgba(5,2,3,.9)");
  g.addColorStop(1,"rgba(5,2,3,0)");
  ctx.fillStyle=g;
  ctx.fillRect(x-4,y-8,w+8,104);
  ctx.fillStyle=BG;
  ctx.fillRect(x,y+1,w,5);
  ctx.fillStyle=p.bot;
  for(let i=0;i<8;i++){
    const bw=w/8,bx=x+i*bw,bh=3+((i*13)%6);
    ctx.fillRect(bx,y-bh,bw-2,bh);
  }
  ctx.fillStyle=p.line;
  for(let i=0;i<5;i++){
    const sx=x+6+((i*29)%(w-14)),sy=y+8+((i*17)%26);
    ctx.fillRect(sx,sy,2,3+((i*7)%6));
  }
}
function draw(){
  const p=pal();
  ctx.save();
  if(shake>0.2)ctx.translate((Math.random()-.5)*shake*2,(Math.random()-.5)*shake*2);
  ctx.fillStyle=BG;
  ctx.fillRect(-20,-20,W+40,H+40);
  const g=ctx.createLinearGradient(0,0,0,GROUND);
  g.addColorStop(0,p.top);
  g.addColorStop(1,p.bot);
  ctx.fillStyle=g;
  ctx.fillRect(0,0,W,GROUND);
  ctx.fillStyle=p.fog;
  for(let i=0;i<12;i++){
    const bx=(i*97-dist*0.25)%(W+120);
    const x=bx<0?bx+W+120:bx;
    ctx.fillRect(x,GROUND-30-((i*37)%60),2,2);
  }
  ctx.strokeStyle=p.line;
  ctx.lineWidth=2;
  ctx.setLineDash([14,12]);
  ctx.lineDashOffset=-Math.round(dist*0.6)%26;
  ctx.beginPath();
  ctx.moveTo(0,GROUND+1);
  ctx.lineTo(W,GROUND+1);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle=p.fog;
  for(let i=0;i<20;i++){
    const bx=(i*53-dist)%(W+80);
    const x=bx<0?bx+W+80:bx;
    ctx.fillRect(x,GROUND+8+((i*29)%18),3+((i*7)%9),2);
  }
  const doorInFront=!!(door&&(mode==="enter"||mode==="done"));
  if(doorInFront)drawDino();
  if(door)drawDoor();
  drawBlood();
  drawHead();
  drawHeadText();
  drawDebris();
  for(const o of obstacles){
    if(o.t==="bird")drawBird(o);
    else drawCactus(o);
  }
  for(const d of dust){
    ctx.globalAlpha=Math.max(0,d.life);
    ctx.fillStyle=d.c;
    ctx.fillRect(Math.round(d.x),Math.round(d.y),Math.round(d.size),Math.round(d.size));
  }
  ctx.globalAlpha=1;
  if(!doorInFront)drawDino();
  drawFallHole();
  if(mode==="morph"){
    const ph=Math.min(1,morphT/MORPH_TIME);
    if(morphT<0.16){
      ctx.fillStyle="rgba(255,246,230,"+(0.88*(1-morphT/0.16)).toFixed(3)+")";
      ctx.fillRect(0,0,W,H);
    }
    ctx.fillStyle="rgba(255,90,60,"+(0.05+0.13*Math.abs(Math.sin(ph*Math.PI*3))).toFixed(3)+")";
    ctx.fillRect(0,0,W,H);
  }
  if(mode==="smash"&&doorHit&&morphT<0.3){
    ctx.fillStyle="rgba(255,236,214,"+(0.28*(1-morphT/0.3)).toFixed(3)+")";
    ctx.fillRect(0,0,W,H);
  }
  if(stageMsgT>0&&mode!=="done"){
    ctx.globalAlpha=Math.min(1,stageMsgT*1.6);
    label(stageMsg,W/2,96,30,p.accent);
    ctx.globalAlpha=1;
  }
  if(mode==="idle"){
    ctx.fillStyle="rgba(0,0,0,.45)";
    ctx.fillRect(0,0,W,H);
    label("ПРОБЕЛ / ТАП — СТАРТ",W/2,H/2-6,26,INK);
    label("5 ЭТАПОВ · ВЫХОД НА "+LIMIT,W/2,H/2+34,15,MUTED);
  }
  if(mode==="over"){
    ctx.fillStyle="rgba(0,0,0,.55)";
    ctx.fillRect(0,0,W,H);
    label("ПОЙМАН",W/2,H/2-14,34,p.accent);
    label("ОЧКИ: "+score+" · ПРОБЕЛ — ЗАНОВО",W/2,H/2+32,16,INK);
  }
  ctx.restore();
}
function loop(ts){
  if(!running)return;
  raf=requestAnimationFrame(loop);
  if(!last)last=ts;
  let dt=(ts-last)/16.667;
  last=ts;
  if(dt>3)dt=3;
  if(dt<0)dt=0;
  update(dt);
  draw();
}
function openGame(){
  if(running)return;
  running=true;
  modal.hidden=false;
  document.body.classList.add("dino-open");
  fitCanvas();
  reset();
  mode="idle";
  last=0;
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(loop);
  canvas.focus();
  ambientStart("dino");
}
function closeGame(){
  if(!running)return;
  running=false;
  cancelAnimationFrame(raf);
  modal.hidden=true;
  document.body.classList.remove("dino-open");
  sliding=false;slideT=0;
  ambientStop();
  launch.focus();
}
function onKeyDown(e){
  if(!running)return;
  if(e.key==="Escape"||e.code==="Escape"){e.preventDefault();e.stopPropagation();closeGame();return}
  if(e.code==="Space"||e.key===" "||e.key==="ArrowUp"||e.code==="ArrowUp"||e.code==="KeyW"){
    e.preventDefault();
    e.stopPropagation();
    if(!e.repeat)jump();
    return;
  }
  if(e.key==="ArrowDown"||e.code==="ArrowDown"||e.code==="KeyS"){
    e.preventDefault();
    e.stopPropagation();
    if(!e.repeat)trySlide();
  }
}
launch.addEventListener("click",openGame);
closeBtn.addEventListener("click",closeGame);
modal.addEventListener("pointerdown",e=>{if(e.target===modal)closeGame()});
canvas.addEventListener("pointerdown",e=>{
  e.preventDefault();
  const r=canvas.getBoundingClientRect();
  const y=(e.clientY-r.top)/Math.max(1,r.height);
  if(y>0.72&&mode==="run")trySlide();
  else jump();
});
window.addEventListener("keydown",onKeyDown,true);
if(adminSkip)adminSkip.addEventListener("click",adminSkipStage);
if(adminOpen)adminOpen.addEventListener("click",adminOpenGame);
if(adminReset)adminReset.addEventListener("click",adminResetGame);
document.querySelectorAll("[data-dino-stage]").forEach(b=>b.addEventListener("click",()=>gotoStage(parseInt(b.dataset.dinoStage,10)||0)));
window.DinoAdmin={stage:gotoStage,skip:adminSkipStage,open:adminOpenGame,reset:adminResetGame,fall:ns=>startFall(ns),tick:n=>{for(let i=0;i<(n||1);i++)update(1);draw()},state:()=>({mode:mode,stage:stage,score:score,off:fallOffset,t:fallT})};
})();
