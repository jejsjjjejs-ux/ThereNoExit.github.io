const SHOWCASE_KEY="there-no-exit-showcase-v3";
let showcaseCards=[];
let openedFromList=false,lastCard=null;
let voidToken=0;
let wordTimers=[];

const ARCHIVE_COUNT=4,CHARACTER_COUNT=8,CARD_COUNT=ARCHIVE_COUNT+CHARACTER_COUNT;
const CHARACTER_NAMES=["Гордон","Кайл","Карл","Алиса","Мира","Луна","Лукас","Холлоу"];
const CHARACTER_PRESETS={"Алиса":{theme:"vn",ambient:"alisa",qa:["Личность и характер", "Загадочное прошлое", "Поезда", "Страхи", "Забавные и неловкие вопросы", "Глубокие вопросы"],fork:["Личность и характер", "Загадочное прошлое", "Поезда", "Страхи", "Забавные и неловкие вопросы", "Глубокие вопросы"],questions:{"Личность и характер": ["Что ты думаешь о ребятах, с которыми сейчас играешь?", "Есть ли что-то, что тебя раздражает?"], "Загадочное прошлое": ["Почему ты оказалась в заброшенной школе?", "Ты помнишь свою семью?"], "Поезда": ["Почему именно поезда?", "Ты понимаешь, что окружающие не всегда понимают твои звуки?"], "Страхи": ["Ты вообще знаешь, что такое страх?", "Что должно произойти, чтобы ты действительно испугалась?"], "Забавные и неловкие вопросы": ["Если тебе предложат выбрать между едой и паровозом, что выберешь?", "Если тебя назовут Томасом десять раз подряд, что произойдёт?"], "Глубокие вопросы": ["Если бы ты могла произнести только одну фразу человеку, которого давно не видела, что бы сказала?", "Ты счастлива сейчас?"]}},"Карл":{qa:["Личное", "Прошлое", "Мистика", "Страхи", "Забавные", "Глубокие"],fork:["Личное", "Прошлое", "Мистика", "Страхи", "Забавные", "Глубокие"],questions:{"Личное": ["Почему ты так часто вставляешь английские слова? Это привычка или своеобразная защита?", "Ты всегда такой общительный или просто не любишь тишину?"], "Прошлое": ["Помнишь ли ты первый раз, когда столкнулся с расизмом?", "Ты помнишь, каким было твоё первое впечатление о брате и сестре возле заброшки?"], "Мистика": ["Что самое странное ты когда-либо находил в заброшенном здании?", "Если бы в заброшке ты услышал собственный голос из соседней комнаты, пошёл бы проверять?"], "Страхи": ["Ты умеешь просить о помощи или предпочитаешь справляться самостоятельно?", "Если бы тебе пришлось провести неделю в полной изоляции, смог бы ты выдержать?"], "Забавные": ["Если бы призрак начал с тобой спорить, ты бы продолжил разговор?", "Если бы Дима Масленников позвал тебя на исследование заброшенного здания, ты бы согласился?"], "Глубокие": ["Если бы тебе дали возможность стереть одно воспоминание, воспользовался бы ты ею?", "Если бы ты мог узнать, что на самом деле думают о тебе твои друзья, захотел бы услышать ответ?"]}},"Кайл":{qa:["Личное", "Прошлое", "Отношения", "Страхи", "Забавные", "Глубокие"],fork:["Личное", "Прошлое", "Отношения", "Страхи", "Забавные", "Глубокие"],questions:{"Личное": ["Ты действительно считаешь всех своими друзьями или просто не любишь называть людей чужими?", "Ты специально избегаешь серьёзных разговоров или просто не знаешь, что на них отвечать?"], "Прошлое": ["Почему ты оказался именно возле той школы в тот день?", "Ты помнишь свою первую настоящую компанию?"], "Отношения": ["Кого из компании ты считаешь самым близким человеком?", "Что страшнее: потерять всех друзей или понять, что никто из них не был тебе по-настоящему близок?"], "Страхи": ["Чего ты боишься больше: смерти или необходимости жить дальше?", "Если бы тебе пришлось принять решение, от которого зависит жизнь друга, смог бы ты это сделать?"], "Забавные": ["Ты чаще опаздываешь или забываешь, куда вообще собирался?", "Если бы можно было навсегда отменить одну обязанность, что бы ты выбрал?"], "Глубокие": ["Что делает человека взрослым: возраст, поступки или ответственность за чужие жизни?", "Ты правда спокойно относишься к смерти или просто не позволяешь себе думать о ней?"]}},"Холлоу":{qa:["Личное", "Прошлое", "Гордон", "Страхи", "Забавные", "Глубокие"],fork:["Личное", "Прошлое", "Гордон", "Страхи", "Забавные", "Глубокие"],questions:{"Личное": ["Что раздражает тебя в людях больше всего?", "Ты считаешь себя счастливым человеком?"], "Прошлое": ["Что из прошлого ты хотел бы пережить ещё раз?", "Что ты чувствуешь, когда видишь место, где погиб Гордон?"], "Гордон": ["Есть ли что-то, что ты так и не успел ему сказать?", "Как думаешь, Гордон хотел бы, чтобы ты продолжал этот путь?"], "Страхи": ["Ты когда-нибудь представлял собственную смерть?", "Если бы ради спасения остальных пришлось пожертвовать собой, ты бы согласился?"], "Забавные": ["Как думаешь, Гордон был бы хорошим соседом по комнате?", "Что способно заставить тебя искренне улыбнуться?"], "Глубокие": ["Что тяжелее: отпустить человека или продолжать ждать его возвращения?", "Ты действительно хочешь жить или просто не хочешь умирать?"]}},"Луна":{qa:["Личное", "Прошлое", "Семья", "Страхи", "Забавные", "Глубокие"],fork:["Личное", "Прошлое", "Семья", "Страхи", "Забавные", "Глубокие"],questions:{"Личное": ["Бывает ли, что ты устаёшь от людей, несмотря на свою общительность?", "Тебе проще говорить о чужих проблемах, чем о собственных?"], "Прошлое": ["Ты когда-нибудь хотела, чтобы кто-то заметил, что тебе тоже нужна помощь?", "Какое воспоминание из детства ты хранишь до сих пор?"], "Семья": ["Чувствуешь ли ты ответственность за брата даже тогда, когда он об этом не просит?", "Считаешь ли ты, что обязана быть примером для остальных?"], "Страхи": ["Тебе страшнее потерять кого-то или не успеть ему помочь?", "Ты умеешь признавать, что сама нуждаешься в помощи?"], "Забавные": ["Что выберешь: шумную компанию или целый день абсолютной тишины?", "Как думаешь, сколько человек считают тебя своим личным психологом?"], "Глубокие": ["Можно ли спасти человека, который не хочет быть спасённым?", "Ты считаешь свою доброту силой или слабостью?"]}},"Мира":{ambient:"mira",qa:["Личное", "Прошлое", "Страхи", "Забавные", "Глубокие", "11010000 10100111 11010000 10111000 11010001 10000010 11010001 10001011"],fork:["Личное", "Прошлое", "Страхи", "Забавные", "Глубокие", "11010000 10100111 11010000 10111000 11010001 10000010 11010001 10001011"],questions:{"Личное": ["Что люди чаще всего в тебе понимают не правильно?", "Ты предпочитаешь одиночество или просто привыкла к нему?"], "Прошлое": ["Каким было твое детство до пожара?", "Как ты переживала осознание, что человек, которому ты доверяла, тебя предал?"], "Страхи": ["Что ты думаешь, когда кто-то обещает никогда тебя не бросать?", "Что должно произойти, чтобы ты наконец-то перестала ждать подвоха?"], "Забавные": ["Если бы твои друзья описывали тебя тремя словами, какими бы они были?", "Если бы тебе пришлось неделю жить с одним человеком в одной комнате, кого бы ты выбрала?"], "Глубокие": ["Ты помогаешь людям если они не просят?", "Ты так хорошо читаешь людей. А кто-нибудь когда-нибудь смог прочитать тебя?"], "11010000 10100111 11010000 10111000 11010001 10000010 11010001 10001011": ["Ξcℓи ты нαѕтøℓьκø ყмнα, ʓαчεм τεβε вøøβщε ηყжηы чιτы?"]}}};
const defaultTitle=i=>i<ARCHIVE_COUNT?`Запись ${i+1}`:CHARACTER_NAMES[i-ARCHIVE_COUNT]||"Персонаж";
const QA_COUNT=4,QA_MAX=8,PH_ANSWER="Здесь будет ответ.";
const normalizeOption=(x,j)=>{
  const o={q:String((x&&x.q)||`Вопрос ${j+1}`).slice(0,200),a:String((x&&x.a)??PH_ANSWER).slice(0,2000)};
  if(x&&x.emotion)o.emotion=String(x.emotion);
  if(x&&x.counter)o.counter=Math.max(2,Math.min(20,parseInt(x.counter,10)||10));
  if(x&&x.endcard&&typeof x.endcard==="object")o.endcard={bg:String(x.endcard.bg||""),text:String(x.endcard.text||""),sound:String(x.endcard.sound||"")};
  if(x&&Array.isArray(x.cycle)&&x.cycle.length){
    o.cycle=x.cycle.slice(0,10).map(s=>String(s).slice(0,2000));
    o.cycleIdx=0;
    if(Array.isArray(x.cycleEmo))o.cycleEmo=x.cycleEmo.slice(0,10).map(String);
    if(x.hack)o.hack=true;
    if(x.eject)o.eject=true;
    if(x.void)o.void=String(x.void);
    if(Array.isArray(x.voidSeq))o.voidSeq=x.voidSeq.slice(0,10).map(String);
  }
  return o;
};
const forkOptions=label=>[0,1].map(j=>({q:`${label}: вопрос ${j+1}`,a:PH_ANSWER}));
const normalizeQA=(src,preset)=>{
  const n=Array.isArray(src)&&src.length?Math.min(src.length,QA_MAX):QA_COUNT;
  return Array.from({length:n},(_,k)=>{
    const x=Array.isArray(src)&&src[k]||{};
    const item={q:String(x.q||`Вопрос ${k+1}`).slice(0,200),a:String(x.a??PH_ANSWER).slice(0,2000)};
    if(Array.isArray(x.cycle)){item.cycle=x.cycle.slice(0,10).map(s=>String(s).slice(0,2000));item.cycleIdx=0;if(Array.isArray(x.cycleEmo))item.cycleEmo=x.cycleEmo.slice(0,10).map(String);if(x.void)item.void=String(x.void);if(Array.isArray(x.voidSeq))item.voidSeq=x.voidSeq.slice(0,10).map(String);if(x.eject)item.eject=true;if(x.hack)item.hack=true;}
    if(x.counter)item.counter=Math.max(2,Math.min(20,parseInt(x.counter,10)||10));
    if(x.endcard&&typeof x.endcard==="object")item.endcard={bg:String(x.endcard.bg||""),text:String(x.endcard.text||""),sound:String(x.endcard.sound||"")};
    if(Array.isArray(x.options)&&x.options.length)item.options=x.options.slice(0,2).map((o,j)=>normalizeOption(o,j));
    else if(x.options===null)item.options=null;
    else if(x.options===undefined&&preset&&preset.fork&&preset.fork.includes(item.q)&&item.a===PH_ANSWER)item.options=preset.questions&&preset.questions[item.q]?preset.questions[item.q].map(q=>({q,a:PH_ANSWER})):forkOptions(item.q);
    return item;
  });
};
const starterCards=()=>Array.from({length:CARD_COUNT},(_,i)=>{
  const c={title:defaultTitle(i),text:"Здесь будет ваш текст.",image:""};
  if(i>=ARCHIVE_COUNT){c.qa=normalizeQA();c.theme="";c.bg=""}
  return c;
});
function normalizeShowcase(data){
  return Array.from({length:CARD_COUNT},(_,i)=>{
    const c=Array.isArray(data)?data[i]||{}:{};
    const fallbackText=i<ARCHIVE_COUNT?"":"Здесь будет ваш текст.";
    const card={title:String(c.title||defaultTitle(i)).slice(0,100),text:String(c.text??fallbackText).slice(0,3000),image:typeof c.image==="string"?c.image:""};
    if(i>=ARCHIVE_COUNT){
      const preset=CHARACTER_PRESETS[CHARACTER_NAMES[i-ARCHIVE_COUNT]];
      const untouched=!Array.isArray(c.qa)||c.qa.every((x,k)=>x&&x.q===`Вопрос ${k+1}`&&(x.a===undefined||x.a==="Здесь будет ответ."));
      card.qa=normalizeQA(preset&&untouched?preset.qa.map(q=>({q,a:PH_ANSWER})):c.qa,preset);
      card.theme=c.theme==="vn"||(preset&&preset.theme==="vn"&&c.theme===undefined)?"vn":"";
      card.bg=typeof c.bg==="string"?c.bg:"";
      card.ambient=c.ambient===undefined?((preset&&preset.ambient)||""):String(c.ambient);
    }
    return card;
  });
}

async function fetchPublishedCards(){
  try{const r=await fetch("cards.json",{cache:"no-store"});if(r.ok)return normalizeShowcase(await r.json())}catch(e){}
  return normalizeShowcase(window.INLINE_CARDS||starterCards());
}
async function loadShowcase(){
  let saved=null;
  try{saved=localStorage.getItem(SHOWCASE_KEY)}catch(e){}
  if(saved){try{showcaseCards=normalizeShowcase(JSON.parse(saved))}catch(e){saved=null}}
  if(!saved)showcaseCards=await fetchPublishedCards();
  renderShowcase();
  syncPerson();
}

function photoBox(c){
  const photo=document.createElement("div");photo.className="showcase-photo";
  if(c.image){const img=document.createElement("img");img.src=c.image;img.alt="Фото: "+c.title;photo.append(img)}
  else photo.textContent="ФОТО / ИЗОБРАЖЕНИЕ";
  return photo;
}
function archiveCard(c,i){
  const card=document.createElement("article");
  card.className="showcase-card";card.tabIndex=0;card.setAttribute("role","button");
  card.setAttribute("aria-label","Открыть досье: "+c.title);
  const open=()=>openPersonDetail(i,card);
  card.addEventListener("click",open);
  card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}});
  const copy=document.createElement("div");copy.className="showcase-copy";
  const h=document.createElement("h3");h.textContent=c.title;
  const p=document.createElement("p");p.textContent=c.text;
  const more=document.createElement("span");more.className="showcase-more";more.textContent="ОТКРЫТЬ ДОСЬЕ →";
  copy.append(h,p,more);card.append(photoBox(c),copy);
  return card;
}
function characterCard(c,i){
  const a=document.createElement("a");
  a.className="showcase-card character-card";
  a.href=location.pathname+location.search+hashFor(i);
  a.target="_blank";a.rel="noopener noreferrer";
  a.setAttribute("aria-label",c.title+" (откроется в новой вкладке)");
  const copy=document.createElement("div");copy.className="showcase-copy";
  const h=document.createElement("h3");h.textContent=c.title;
  copy.append(h);a.append(photoBox(c),copy);
  return a;
}
function renderShowcase(){
  const archive=$("showcase-grid"),chars=$("characters-grid");
  if(!archive||!chars)return;
  archive.innerHTML="";chars.innerHTML="";
  showcaseCards.forEach((c,i)=>{
    if(i<ARCHIVE_COUNT)archive.append(archiveCard(c,i));else chars.append(characterCard(c,i));
  });
}

const hashFor=i=>i<ARCHIVE_COUNT?"#person-"+(i+1):"#character-"+(i-ARCHIVE_COUNT+1);
function personIndex(){
  const m=/^#(person|character)-(\d+)$/.exec(location.hash);
  if(!m)return -1;
  const n=+m[2],isPerson=m[1]==="person";
  const i=isPerson?n-1:ARCHIVE_COUNT+n-1;
  const inRange=n>=1&&n<=(isPerson?ARCHIVE_COUNT:CHARACTER_COUNT);
  return inRange&&showcaseCards[i]?i:-1;
}
function showPerson(i){
  const c=showcaseCards[i];
  currentPerson=i;
  const isCharacter=i>=ARCHIVE_COUNT;
  document.body.classList.add("detail");
  document.body.classList.toggle("scene-open",isCharacter);
  $("person-detail").hidden=isCharacter;
  $("character-scene").hidden=!isCharacter;
  if(isCharacter){
    fillScene(i);
    window.scrollTo(0,0);
    $("scene-back").focus({preventScroll:true});
    return;
  }
  document.body.classList.remove("vn-theme");
  const photo=$("person-detail-photo");
  photo.innerHTML="";
  if(c.image){const img=document.createElement("img");img.src=c.image;img.alt="Фото: "+c.title;photo.append(img)}
  else photo.textContent="ФОТО / ИЗОБРАЖЕНИЕ";
  $("person-detail-title").textContent=c.title;
  $("person-detail-text").textContent=c.text;
  window.scrollTo(0,0);
  $("person-back").focus({preventScroll:true});
}
function hidePerson(){
  if($("person-detail").hidden&&$("character-scene").hidden)return;
  $("person-detail").hidden=true;
  $("character-scene").hidden=true;
  document.body.classList.remove("detail");
  document.body.classList.remove("scene-open");
  document.body.classList.remove("vn-theme");
  stopAmbient();
  if(lastCard&&lastCard.isConnected)lastCard.focus({preventScroll:true});
}
function syncPerson(){const i=personIndex();if(i>=0)showPerson(i);else hidePerson()}
function openPersonDetail(i,card){
  lastCard=card||null;openedFromList=true;
  const h=hashFor(i);
  if(location.hash===h)syncPerson();else location.hash=h;
}
function closePersonDetail(){
  if(openedFromList){openedFromList=false;history.back();return}
  history.replaceState(null,"",location.pathname+location.search);
  hidePerson();
}
$("person-back").addEventListener("click",closePersonDetail);
addEventListener("hashchange",syncPerson);
const EXIT_NEED=3,EXIT_WINDOW=1200;
let exitClicks=0,exitTimer=0;
function exitPressed(){
  if(!document.body.classList.contains("vn-theme")){closePersonDetail();return}
  const now=Date.now();
  if(!exitClicks||now-exitTimer>EXIT_WINDOW)exitClicks=1;
  else exitClicks++;
  exitTimer=now;
  const b=$("scene-back");
  b.textContent="there no exit";
  b.classList.remove("noexit");
  if(exitClicks>=EXIT_NEED){
    exitClicks=0;
    closePersonDetail();
    return;
  }
  clearTimeout(b._et);
  b._et=setTimeout(()=>{exitClicks=0;if(document.body.classList.contains("vn-theme"))b.textContent="Выход"},EXIT_WINDOW);
}
$("scene-back").addEventListener("click",()=>{
  exitPressed();
});
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape"||!document.body.classList.contains("detail"))return;
  exitPressed();
});

let currentPerson=-1;
const PLACEHOLDER_TEXT="Здесь будет ваш текст.";
function sceneSay(question,answer,emotion){
  const b=$("scene-bubble");
  $("scene-who").textContent=question;
  $("scene-who").hidden=!question;
  setEmotion(emotion||"");
  const an=$("scene-answer");
  clearInterval(an._typer);
  answerCache=answer||"";
  if(answer){
    b.hidden=false;
    fitAnswerText(an,answer);
    const start=performance.now();
    const total=answer.length;
    const per=Math.max(6,Math.min(40,Math.round(1500/total)));
    an._typer=setInterval(()=>{
      const el=Math.min(total,Math.round((performance.now()-start)/per));
      an.textContent=answer.slice(0,el);
      if(el>=total)clearInterval(an._typer);
    },per);
  }else{
    b.hidden=true;
    an.style.fontSize="";
    an.style.lineHeight="";
    an.textContent="";
  }
  b.classList.remove("swap");void b.offsetWidth;b.classList.add("swap");
}
function setEmotion(src){
  if(!src){restoreDefaultBg();return}
  const bg=$("scene-bg");
  if(bg){bg.style.backgroundImage="url("+JSON.stringify(src)+")";if(!document.body.classList.contains("vn-theme"))bg.hidden=false}
  const sc=$("character-scene");
  if(sc&&!document.body.classList.contains("vn-theme"))sc.classList.add("has-bg");
  const stage=$("scene-stage");
  if(stage&&!stage.hidden)stage.src=src;
}
function restoreDefaultBg(){
  const bg=$("scene-bg");
  const stage=$("scene-stage");
  const c=showcaseCards[currentPerson];
  const def=c&&c.bg?c.bg:"";
  if(bg){bg.style.backgroundImage=def?"url("+JSON.stringify(def)+")":"";if(!document.body.classList.contains("vn-theme"))bg.hidden=!def}
  const sc=$("character-scene");
  if(sc)sc.classList.remove("has-bg");
  if(stage&&!stage.hidden){
    if(def)stage.src=def;
    else stage.removeAttribute("src");
  }
}
const VOID_WORDS=["LET ME OUT","let me out","LeT mE oUt","There no exit"];
function fillVoidWords(){
  const box=document.querySelector("#void-screen .void-words");
  if(!box)return;
  wordTimers.forEach(clearTimeout);wordTimers=[];
  box.innerHTML="";
  const area=(window.innerWidth||1200)*(window.innerHeight||800);
  const n=Math.max(30,Math.min(72,Math.round(area/25000)));
  const items=[];
  for(let k=0;k<n;k++){
    const s=document.createElement("span");
    const word=VOID_WORDS[k%VOID_WORDS.length];
    const o=(.55+Math.random()*.45).toFixed(2);
    s.style.left=(4+Math.random()*92)+"%";
    s.style.top=(4+Math.random()*92)+"%";
    s.style.transform="translate(-50%,-50%) rotate("+(Math.random()*74-37).toFixed(1)+"deg) skewX("+(Math.random()*8-4).toFixed(1)+"deg)";
    s.style.fontSize=(10+Math.random()*20).toFixed(0)+"px";
    s.style.fontWeight=Math.random()<.5?"500":"600";
    const letters=[];
    for(const ch of word){
      if(ch===" "){letters.push(null);continue}
      const L=document.createElement("i");
      L.className="vl";
      L.textContent=ch;
      L.style.transform="rotate("+(Math.random()*28-14).toFixed(1)+"deg) translateY("+(Math.random()*16-8).toFixed(1)+"%) scale("+(.88+Math.random()*.3).toFixed(2)+")";
      L.style.fontSize=(.88+Math.random()*.26).toFixed(2)+"em";
      letters.push(L);
    }
    box.append(s);
    items.push({el:s,o,letters});
  }
  const order=items.slice().sort(()=>Math.random()-.5);
  const step=Math.max(30,Math.min(100,3000/n));
  order.forEach((it,idx)=>{
    const delay=idx*step+Math.random()*30;
    const cps=26+Math.random()*12;
    wordTimers.push(setTimeout(()=>{it.el.style.opacity=it.o},delay));
    it.letters.forEach((L,i)=>{
      wordTimers.push(setTimeout(()=>{it.el.append(L||document.createTextNode(" "))},delay+(i+1)*cps));
    });
  });
}
function triggerVoidSeq(x){
  const sc=$("void-screen");if(!sc)return;
  const my=++voidToken;
  let seq=(x&&x.voidSeq)||(x&&x.void?[x.void]:[]);
  if(!seq.length)seq=["assets/gordon/gordon-void.png"];
  const img=sc.querySelector(".void-img"),shade=sc.querySelector(".void-shade");
  sc.hidden=false;
  document.body.classList.add("void-open");
  if(ambientReady()) Ambient.start("nub");
  requestAnimationFrame(()=>{shade.style.opacity="1"});
  setTimeout(()=>{shade.style.opacity="0"},700);
  let i=0;
  function showStep(){
    if(i>=seq.length){ voidCrack(); return }
    img.src=seq[i];
    img.classList.remove("on"); void img.offsetWidth;
    img.classList.add("on");
    i++;
    if(i>=Math.max(1,seq.length-1)) fillVoidWords();
    if(i>=seq.length){
      if(ambientReady()&&Ambient.glitchStart)Ambient.glitchStart();
      setTimeout(voidCrack,250);
      setTimeout(()=>{ if(my===voidToken) exitVoid(); },2000);
      return;
    }
    setTimeout(showStep,1800);
  }
  showStep();
}
function voidCrack(){
  if(ambientReady()&&Ambient.crash)return Ambient.crash();
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ctx=new AC();if(ctx.state==="suspended")ctx.resume();
  const now=ctx.currentTime;
  const master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
  const n=Math.floor(ctx.sampleRate*1.2);
  const buf=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let k=0;k<n;k++)d[k]=(Math.random()*2-1)*(1-k/n);}
  for(let k=0;k<14;k++){
    const s=ctx.createBufferSource();s.buffer=buf;
    const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1400+Math.random()*4000;bp.Q.value=6;
    const g=ctx.createGain();const t0=now+Math.random()*.5;
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(.25,t0+.001);
    g.gain.exponentialRampToValueAtTime(.0001,t0+.12+Math.random()*.15);
    s.connect(bp);bp.connect(g);g.connect(master);
    s.start(t0);s.stop(t0+.5);
  }
  const gl=ctx.createOscillator();gl.type="sawtooth";
  gl.frequency.setValueAtTime(1800,now+.05);
  gl.frequency.setValueAtTime(300,now+.09);
  gl.frequency.setValueAtTime(1500,now+.12);
  gl.frequency.setValueAtTime(250,now+.16);
  const ggl=ctx.createGain();
  ggl.gain.setValueAtTime(0,now+.05);
  ggl.gain.linearRampToValueAtTime(.3,now+.06);
  ggl.gain.exponentialRampToValueAtTime(.0001,now+.25);
  const bgl=ctx.createBiquadFilter();bgl.type="bandpass";bgl.frequency.value=1200;bgl.Q.value=3;
  gl.connect(bgl);bgl.connect(ggl);ggl.connect(master);
  gl.start(now+.05);gl.stop(now+.3);
  setTimeout(()=>{try{ctx.close()}catch(e){}},3000);
}
function closeVoid(){voidToken++;wordTimers.forEach(clearTimeout);wordTimers=[];const sc=$("void-screen");if(!sc)return;sc.hidden=true;document.body.classList.remove("void-open");const img=sc.querySelector(".void-img");if(img){img.classList.remove("on")}const w=sc.querySelector(".void-words");if(w)w.innerHTML="";stopAmbient()}
function exitVoid(){
  try{window.close()}catch(e){}
  setTimeout(()=>{
    const sc=$("void-screen");
    if(sc&&!sc.hidden){closeVoid();returnToScene()}
  },150);
}
$("void-screen")&&$("void-screen").addEventListener("click",()=>{closeVoid();returnToScene()});
function ejectScene(){
  try{window.close()}catch(e){}
  setTimeout(()=>{
    if(document.body.classList.contains("detail"))closePersonDetail();
  },150);
}
let tunnelOn=false;
const TUNNEL_GIF="assets/thomas-tunnel.gif",TUNNEL_SND="assets/sounds/tunnel.mp3",TUNNEL_MS=3400;
function startTunnel(){
  const sc=$("tunnel-screen");
  if(!sc||tunnelOn)return false;
  tunnelOn=true;
  if(typeof Ambient!=="undefined"&&Ambient.stop)Ambient.stop();
  const img=sc.querySelector(".tunnel-gif"),au=sc.querySelector(".tunnel-audio");
  sc.hidden=false;
  sc.classList.remove("black");
  document.body.classList.add("tunnel-open");
  const done=()=>{
    if(!tunnelOn)return;
    tunnelOn=false;
    try{if(au&&!au.paused)au.pause()}catch(e){}
    try{window.close()}catch(e){}
    setTimeout(()=>{
      try{window.close()}catch(e){}
      try{window.location.replace("about:blank")}catch(e){}
      const s2=$("tunnel-screen");
      if(s2)s2.classList.add("black");
      setTimeout(()=>{
        if(document.body.classList.contains("detail"))closePersonDetail();
      },400);
    },350);
  };
  if(img)img.src=TUNNEL_GIF;
  if(au){
    au.src=TUNNEL_SND;
    au.currentTime=0;
    au.onended=done;
    au.onerror=done;
    au.addEventListener("loadedmetadata",()=>{
      setTimeout(done,TUNNEL_MS);
    },{once:true});
    const pr=au.play();
    if(pr&&pr.catch)pr.catch(()=>setTimeout(done,3000));
  }else{
    setTimeout(done,TUNNEL_MS);
  }
  return true;
}
function shutSite(){
  try{window.close()}catch(e){}
  setTimeout(()=>{
    try{window.close()}catch(e){}
    try{window.location.replace("about:blank")}catch(e){}
    document.documentElement.style.background="#000";
    document.body.style.opacity="0";
    const s2=$("tunnel-screen");
    if(s2){s2.hidden=false;s2.classList.add("black")}
    setTimeout(()=>{
      if(document.body.classList.contains("detail"))closePersonDetail();
    },400);
  },350);
}
function playEndSound(src){
  if(!src)return;
  let fin=false;
  const done=()=>{if(fin)return;fin=true;shutSite()};
  try{
    const au=new Audio(src);
    au.onended=done;
    au.onerror=done;
    const pr=au.play();
    if(pr&&pr.catch)pr.catch(()=>setTimeout(done,1500));
  }catch(e){setTimeout(done,1500)}
  setTimeout(done,20000);
}
function startHack(){
  const sc=$("hack-screen");
  if(!sc||!sc.hidden)return;
  if(typeof Ambient!=="undefined"){
    if(Ambient.stop)Ambient.stop();
    if(Ambient.sfx)Ambient.sfx("hack");
  }
  const head=sc.querySelector(".hack-head"),log=sc.querySelector(".hack-log");
  sc.hidden=false;
  document.body.classList.add("hack-open");
  head.textContent="";log.textContent="";
  const title="ну всё, ты доигрался, придурок";
  for(let i=1;i<=title.length;i++){
    setTimeout(()=>{head.textContent=title.slice(0,i)},i*45);
  }
  const hex=()=>Math.floor(Math.random()*0xffffffff).toString(16).toUpperCase().padStart(8,"0");
  const pct=()=>Math.floor(Math.random()*100)+"%";
  const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const lines=[
    ()=>"> [ACCESS] archive mounted // node 0x"+hex()+" // checksum 0x"+hex()+" // blocks "+rnd(120,980)+" // integrity "+pct(),
    ()=>"> bypassing firewall layer "+rnd(2,12)+" ... packet 0x"+hex()+" accepted // handshake 0x"+hex()+" // retry 0 // queue "+rnd(10,99),
    ()=>"> memory dump 0x"+hex()+" 0x"+hex()+" 0x"+hex()+" 0x"+hex()+" 0x"+hex()+" 0x"+hex()+" ... "+pct()+" // page 0x"+hex(),
    ()=>"> scanning local storage ... "+pct()+" complete // objects "+rnd(10,999)+" // cache 0x"+hex()+" // traces "+rnd(0,4),
    ()=>"> session located // id 0x"+hex()+" // user guest // host 0x"+hex()+" // agent "+rnd(1,9)+" // flags 0x"+hex(),
    ()=>"> decrypting records ... "+pct()+" ... key fragment 0x"+hex()+" // salt 0x"+hex()+" // rounds "+rnd(2,40),
    ()=>"> WARNING: trace detected // source 0x"+hex()+" // hop 0x"+hex()+" -> 0x"+hex()+" // masking ... "+pct(),
    ()=>"> i am still here // do not close this tab // signal 0x"+hex(),
    ()=>"> route 0x"+hex()+" -> 0x"+hex()+" -> 0x"+hex()+" -> 0x"+hex()+" // latency "+rnd(2,40)+"ms // loss "+rnd(0,9)+"%",
    ()=>"> packet lost, retrying ... attempt "+rnd(2,9)+" of 9 // seq 0x"+hex()+" // window "+rnd(2,64)+" // "+pct(),
    ()=>"> sudo rm -rf /memory/* // permission granted // freed "+rnd(1,99)+"MB // uid 0x"+hex(),
    ()=>"> ACCESS GRANTED // welcome back, guest // session 0x"+hex()+" // expires in "+rnd(1,9)+"s"
  ];
  const t0=Date.now();
  (function step(){
    if(sc.hidden)return;
    if(Date.now()-t0<5200){
      log.textContent+=lines[Math.floor(Math.random()*lines.length)]()+"\n";
      log.scrollTop=log.scrollHeight;
      setTimeout(step,30+Math.random()*70);
    }
  })();
  setTimeout(()=>{
    try{window.close()}catch(e){}
    setTimeout(()=>{
      sc.hidden=true;
      document.body.classList.remove("hack-open");
      if(document.body.classList.contains("detail"))closePersonDetail();
    },150);
  },6000);
}
function returnToScene(){
  stopAmbient();
  if(currentPerson>=0){ showPerson(currentPerson); return }
  hideScenes();
}
function hideScenes(){
  const c=showcaseCards[currentPerson]||{};
  document.body.classList.remove("scene-open","vn-theme","detail");
  const d=$("person-detail"),s=$("character-scene");
  if(d)d.hidden=true; if(s)s.hidden=true;
  stopAmbient();
}
function fitAnswerText(an,full){
  an.textContent=full||answerCache||"";
  if(window.innerWidth<=820){an.style.fontSize="";an.style.lineHeight="";void an.offsetWidth;an.textContent="";return}
  let fs=parseFloat(getComputedStyle(an).fontSize);
  const minFs=Math.max(9,fs*.5);
  const bubble=an.closest(".scene-bubble");
  const zoneW=an.getBoundingClientRect().width*1.0;
  let zoneH=bubble?bubble.getBoundingClientRect().height*.82:.5*an.getBoundingClientRect().height;
  let iter=0;
  an.style.fontSize="";an.style.lineHeight="1.6";
  fs=parseFloat(getComputedStyle(an).fontSize);
  while(iter++<35){
    if(an.scrollWidth<=zoneW+.5 && an.scrollHeight<=zoneH+.5)break;
    fs*=0.9;
    if(fs<minFs)break;
    an.style.fontSize=fs+"px";
    an.style.lineHeight="1.6";
  }
  an.textContent="";
  void an.offsetWidth;
}
let answerCache="";
function fillScene(i){
  const c=showcaseCards[i],scene=$("character-scene"),photo=$("scene-photo"),list=$("scene-qlist");
  const vn=c.theme==="vn";
  scene.classList.toggle("vn",vn);
  scene.classList.toggle("vn-mira",vn&&c.title==="Мира");
  scene.classList.toggle("vn-gordon",vn&&c.title==="Гордон");
  scene.classList.toggle("vn-kyle",vn&&c.title==="Кайл");
  scene.classList.toggle("vn-carl",vn&&c.title==="Карл");
  scene.classList.toggle("vn-alisa",vn&&c.title==="Алиса");
  document.body.classList.toggle("vn-theme",vn);
  const bg=$("scene-bg");
  if(bg){bg.style.backgroundImage=c.bg?"url("+JSON.stringify(c.bg)+")":"";bg.hidden=!(vn||c.bg)}
  const stage=$("scene-stage");
  if(stage){
    if(vn&&c.bg){stage.src=c.bg;stage.hidden=false}
    else{stage.removeAttribute("src");stage.hidden=true}
  }
  scene.style.removeProperty("--vn-ar");
  setupAmbient(c.ambient);
  if(vn&&c.bg&&typeof Image!=="undefined"){
    const im=new Image();
    im.onload=()=>{if(im.naturalWidth&&im.naturalHeight)scene.style.setProperty("--vn-ar",String(im.naturalWidth/im.naturalHeight))};
    im.src=c.bg;
  }
  photo.innerHTML="";
  photo.classList.toggle("empty",!c.image);
  if(c.image){const img=document.createElement("img");img.src=c.image;img.alt=c.title;photo.append(img)}
  else photo.textContent="ФОТО / ИЗОБРАЖЕНИЕ";
  $("scene-name").textContent=c.title;
  $("scene-back").textContent=vn?"ЗАКРЫТЬ ДЕЛО":"← К ДЕЛУ";
  $("scene-back").classList.remove("noexit");
  $("scene-bubble").setAttribute("data-name",c.title);
  sceneReset(i);
  renderMenu(i);
}
function sceneReset(i){
  const c=showcaseCards[i];
  sceneSay("",c.theme==="vn"?"":(c.text||"…"));
}
let soundPref=true,pendingAmbient="";
const ambientReady=()=>typeof Ambient!=="undefined";
function updateSound(){
  const b=$("scene-sound"),on=ambientReady()&&soundPref;
  b.textContent="КАНАЛ: "+(on?"ВКЛ":"ВЫКЛ");
  b.setAttribute("aria-pressed",String(on));
}
function setupAmbient(name){
  const b=$("scene-sound");
  if(!ambientReady()||!name||!Ambient.has(name)){stopAmbient();return}
  if(pendingAmbient!==name)Ambient.stop();
  pendingAmbient=name;
  b.hidden=false;
  if(soundPref)Ambient.start(name);
  updateSound();
}
function stopAmbient(){
  pendingAmbient="";
  if(ambientReady()){
    if(Ambient.glitchStop)Ambient.glitchStop();
    Ambient.stop();
  }
  $("scene-sound").hidden=true;
}
function autoStartAmbient(e){
  if(!pendingAmbient||!soundPref||!ambientReady()||Ambient.isPlaying())return;
  if(e.type==="keydown"&&e.key==="Escape")return;
  if(e.target&&e.target.closest&&e.target.closest("#scene-sound"))return;
  Ambient.start(pendingAmbient);
  updateSound();
}
document.addEventListener("pointerdown",autoStartAmbient,true);
document.addEventListener("keydown",autoStartAmbient,true);
$("scene-sound").addEventListener("click",()=>{
  if(!ambientReady())return;
  if(Ambient.isPlaying()){Ambient.stop();soundPref=false}
  else if(pendingAmbient){Ambient.start(pendingAmbient);soundPref=true}
  updateSound();
});

function menuButton(text,onClick,extraClass){
  const b=document.createElement("button");b.type="button";b.textContent=text;
  if(extraClass)b.className=extraClass;
  b.addEventListener("click",()=>onClick(b));
  return b;
}
function markActive(list,btn){[...list.children].forEach(n=>n.classList.toggle("active",n===btn))}
function lockQuestions(){
  const wrap=document.querySelector("#character-scene .scene-questions");
  if(wrap)wrap.style.display="none";
}
function unlockQuestions(){
  const wrap=document.querySelector("#character-scene .scene-questions");
  if(wrap)wrap.style.display="";
}
function renderMenu(i){
  unlockQuestions();
  const c=showcaseCards[i],list=$("scene-qlist");
  list.innerHTML="";
  (c.qa||[]).forEach(x=>{
    list.append(menuButton(x.q,b=>{
      if(x.options&&x.options.length){renderFork(i,x);sceneReset(i)}
      else if(x.cycle&&x.cycle.length){
        const idx=x.cycleIdx||0;
        if(idx>=x.cycle.length&&(x.void||x.voidSeq||x.eject||x.hack)){
          if(x.hack)startHack();
          else if(x.eject)ejectScene();
          else triggerVoidSeq(x);
        }
        else{
          markActive(list,b);
          const emo=(x.cycleEmo&&x.cycleEmo[idx])||"";
          sceneSay(x.q,x.cycle[idx],emo);
        }
        x.cycleIdx=(idx+1)%(x.cycle.length+((x.void||x.voidSeq||x.eject||x.hack)?1:0));
      }
      else if(x.counter){
        markActive(list,b);
        const ci=x.countIdx||0;
        const last=ci+1>=x.counter;
        if(last&&x.endcard&&x.endcard.text){
          sceneSay(x.q,x.endcard.text,x.endcard.bg||"");
          lockQuestions();
          if(x.endcard.sound)playEndSound(x.endcard.sound);
        }else sceneSay(x.q,x.a);
        x.countIdx=(ci+1)%x.counter;
        if(last&&!x.endcard)startTunnel();
      }
      else{markActive(list,b);sceneSay(x.q,x.a)}
    }));
  });
}
function renderFork(i,x){
  unlockQuestions();
  const list=$("scene-qlist");
  list.innerHTML="";
  const title=document.createElement("div");title.className="fork-title";title.textContent=x.q;
  list.append(title);
  x.options.forEach(o=>list.append(menuButton(o.q,b=>{
    markActive(list,b);
    if(Array.isArray(o.cycle)&&o.cycle.length){
      const idx=o.cycleIdx||0;
      if(idx>=o.cycle.length&&(o.hack||o.eject||o.void||o.voidSeq)){
        if(o.hack)startHack();
        else if(o.eject)ejectScene();
        else triggerVoidSeq(o);
      }else{
        sceneSay(o.q,o.cycle[idx],(o.cycleEmo&&o.cycleEmo[idx])||o.emotion||"");
      }
      o.cycleIdx=(idx+1)%(o.cycle.length+((o.hack||o.eject||o.void||o.voidSeq)?1:0));
    }else if(o.counter){
      const ci=o.countIdx||0;
      const last=ci+1>=o.counter;
      if(last&&o.endcard&&o.endcard.text){
        sceneSay(o.q,o.endcard.text,o.endcard.bg||o.emotion||"");
        lockQuestions();
        if(o.endcard.sound)playEndSound(o.endcard.sound);
      }else sceneSay(o.q,o.a,o.emotion||"");
      o.countIdx=(ci+1)%o.counter;
      if(last&&!o.endcard)startTunnel();
    }else sceneSay(o.q,o.a,o.emotion||"");
  })));
  list.append(menuButton("← Назад",()=>{renderMenu(i);sceneReset(i)},"scene-q-back"));
  const first=list.querySelector("button");if(first)first.focus();
}
$("scene-qlist").addEventListener("keydown",e=>{
  if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;
  const items=[...$("scene-qlist").children].filter(n=>n.type==="button"),k=items.indexOf(document.activeElement);
  if(k<0)return;
  e.preventDefault();
  const next=items[(k+(e.key==="ArrowDown"?1:-1)+items.length)%items.length];
  if(next)next.focus();
});

const qaOpen=new Set();
function renderShowcaseEditors(){
  const root=$("showcase-editors");if(!root)return;root.innerHTML="";
  const status=$("showcase-status");
  showcaseCards.forEach((c,i)=>{
    const box=document.createElement("div");box.className="showcase-editor";
    const title=document.createElement("strong");title.textContent=i<ARCHIVE_COUNT?"Карточка "+(i+1):"Персонаж "+(i-ARCHIVE_COUNT+1);
    const preview=document.createElement("div");preview.className="editor-preview";
    if(c.image){const img=document.createElement("img");img.src=c.image;img.alt="Предпросмотр";preview.append(img)}
    else preview.textContent="Фото пока не выбрано";
    const name=document.createElement("input");
    name.type="text";name.maxLength=100;name.placeholder="Заголовок";name.value=c.title;
    name.setAttribute("aria-label","Заголовок карточки "+(i+1));
    name.addEventListener("input",()=>{showcaseCards[i].title=name.value;renderShowcase()});
    const text=document.createElement("textarea");
    text.maxLength=3000;text.placeholder=i<ARCHIVE_COUNT?"Текст под фотографией":"Первая реплика персонажа (до выбора вопроса)";text.value=c.text;
    text.setAttribute("aria-label","Текст карточки "+(i+1));
    text.addEventListener("input",()=>{showcaseCards[i].text=text.value;renderShowcase()});
    const file=document.createElement("input");file.type="file";file.accept="image/*";
    file.addEventListener("change",()=>{
      const f=file.files&&file.files[0];if(!f)return;
      if(!f.type.startsWith("image/")){file.value="";status.textContent="Выберите файл изображения.";return}
      if(f.size>2*1024*1024){file.value="";status.textContent="Изображение должно быть не больше 2 МБ.";return}
      const reader=new FileReader();
      reader.onload=()=>{showcaseCards[i].image=String(reader.result);renderShowcase();renderShowcaseEditors()};
      reader.readAsDataURL(f);
    });
    const clear=document.createElement("button");clear.type="button";clear.className="ghost";clear.textContent="Убрать фото";
    clear.addEventListener("click",()=>{showcaseCards[i].image="";renderShowcase();renderShowcaseEditors()});
    box.append(title,preview,name,text,file,clear);
    if(i>=ARCHIVE_COUNT){
      const lab=document.createElement("label");lab.className="chk";
      const cb=document.createElement("input");cb.type="checkbox";cb.checked=c.theme==="vn";
      cb.addEventListener("change",()=>{showcaseCards[i].theme=cb.checked?"vn":""});
      lab.append(cb,document.createTextNode(" Стиль визуальной новеллы (фон на весь экран, кнопки-меню, как у Алисы)"));
      const bgBox=document.createElement("div");bgBox.className="editor-preview";
      if(c.bg){const im=document.createElement("img");im.src=c.bg;im.alt="Фон";bgBox.append(im)}else bgBox.textContent="Фон страницы не выбран";
      const bgFile=document.createElement("input");bgFile.type="file";bgFile.accept="image/*";
      bgFile.setAttribute("aria-label","Фон страницы, персонаж "+(i-ARCHIVE_COUNT+1));
      bgFile.addEventListener("change",()=>{
        const f=bgFile.files&&bgFile.files[0];if(!f)return;
        if(!f.type.startsWith("image/")){bgFile.value="";status.textContent="Выберите файл изображения.";return}
        if(f.size>2*1024*1024){bgFile.value="";status.textContent="Фон должен быть не больше 2 МБ.";return}
        const reader=new FileReader();
        reader.onload=()=>{showcaseCards[i].bg=String(reader.result);renderShowcaseEditors()};
        reader.readAsDataURL(f);
      });
      const bgClear=document.createElement("button");bgClear.type="button";bgClear.className="ghost";bgClear.textContent="Убрать фон";
      bgClear.addEventListener("click",()=>{showcaseCards[i].bg="";renderShowcaseEditors()});
      const ambLab=document.createElement("label");ambLab.className="chk";
      const sel=document.createElement("select");
      sel.setAttribute("aria-label","Эмбиент, персонаж "+(i-ARCHIVE_COUNT+1));
      const none=document.createElement("option");none.value="";none.textContent="без звука";sel.append(none);
      (typeof Ambient!=="undefined"?Ambient.list():[]).forEach(a=>{
        const o=document.createElement("option");o.value=a.id;o.textContent=a.title;sel.append(o);
      });
      sel.value=c.ambient||"";
      sel.addEventListener("change",()=>{showcaseCards[i].ambient=sel.value});
      ambLab.append(document.createTextNode("Эмбиент страницы: "),sel);
      box.append(lab,ambLab,bgBox,bgFile,bgClear);
    }
    if(c.qa){
      const det=document.createElement("details");det.className="qa-editor";
      det.open=qaOpen.has(i);
      det.addEventListener("toggle",()=>{if(det.open)qaOpen.add(i);else qaOpen.delete(i)});
      const sum=document.createElement("summary");sum.textContent="Кнопки, вопросы и ответы ("+c.qa.length+")";
      const inner=document.createElement("div");inner.className="qa-editor-body";
      const who=", персонаж "+(i-ARCHIVE_COUNT+1);
      c.qa.forEach((x,k)=>{
        const label=document.createElement("input");label.type="text";label.maxLength=200;label.placeholder="Подпись кнопки "+(k+1);label.value=x.q;
        label.setAttribute("aria-label","Подпись кнопки "+(k+1)+who);
        label.addEventListener("input",()=>{showcaseCards[i].qa[k].q=label.value});
        const forkLab=document.createElement("label");forkLab.className="chk";
        const fork=document.createElement("input");fork.type="checkbox";fork.checked=!!x.options;
        fork.addEventListener("change",()=>{
          showcaseCards[i].qa[k].options=fork.checked?forkOptions(showcaseCards[i].qa[k].q):null;
          renderShowcaseEditors();
        });
        forkLab.append(fork,document.createTextNode(" Развилка: по кнопке выбирают один из двух вопросов"));
        inner.append(label,forkLab);
        if(x.options){
          x.options.forEach((o,j)=>{
            const q=document.createElement("input");q.type="text";q.maxLength=200;q.placeholder="Вопрос "+(j+1)+" (кнопка "+(k+1)+")";q.value=o.q;
            q.setAttribute("aria-label","Вопрос "+(j+1)+", кнопка "+(k+1)+who);
            q.addEventListener("input",()=>{showcaseCards[i].qa[k].options[j].q=q.value});
            const a=document.createElement("textarea");a.maxLength=2000;a.placeholder="Ответ на вопрос "+(j+1);a.value=o.a;
            a.setAttribute("aria-label","Ответ "+(j+1)+", кнопка "+(k+1)+who);
            a.addEventListener("input",()=>{showcaseCards[i].qa[k].options[j].a=a.value});
            inner.append(q,a);
          });
        }else{
          const a=document.createElement("textarea");a.maxLength=2000;a.placeholder="Ответ (показывается сразу по кнопке)";a.value=x.a;
          a.setAttribute("aria-label","Ответ, кнопка "+(k+1)+who);
          a.addEventListener("input",()=>{showcaseCards[i].qa[k].a=a.value});
          inner.append(a);
        }
      });
      det.append(sum,inner);box.append(det);
    }
    root.append(box);
  });
}
function saveShowcaseLocal(){
  try{
    localStorage.setItem(SHOWCASE_KEY,JSON.stringify(showcaseCards));
    $("showcase-status").textContent="Сохранено в этом браузере. Для публикации на сайте скачайте cards.json и замените им файл в репозитории.";
  }catch(e){$("showcase-status").textContent="Не удалось сохранить: возможно, фотографии слишком большие."}
}
async function resetShowcase(){
  try{localStorage.removeItem(SHOWCASE_KEY)}catch(e){}
  showcaseCards=await fetchPublishedCards();
  renderShowcase();renderShowcaseEditors();
  $("showcase-status").textContent="Показана опубликованная версия. Локальная копия в этом браузере удалена.";
}
function exportShowcase(){
  const blob=new Blob([JSON.stringify(showcaseCards,null,2)],{type:"application/json;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download="cards.json";document.body.append(a);a.click();a.remove();
  URL.revokeObjectURL(url);
  $("showcase-status").textContent="Файл cards.json скачан. Замените им cards.json в репозитории сайта и опубликуйте изменения. После этого нажмите «Сбросить к опубликованным», чтобы убрать локальную копию.";
}
$("showcase-save").addEventListener("click",saveShowcaseLocal);
$("showcase-reset").addEventListener("click",resetShowcase);
$("showcase-export").addEventListener("click",exportShowcase);
loadShowcase();
