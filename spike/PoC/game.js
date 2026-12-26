"use strict";
const $=q=>document.querySelector(q), names=['Aleksander','Julia','Kamil','Patryk'];
const titles=['Rycerz Zioła','Szamanka Zioła','Ziołowy Ogar','Ziołowy Druid'];
const lore=[
'Brodaty rycerz o ciemnoblond włosach nosi w tarczy ostatnie nasiono Pradębu. Obiecał, że wróci z lasu z całą czwórką.',
'Julia słyszy szepty roślin. To ona pierwsza usłyszała zgrzyt kół zębatych w korzeniach lasu.',
'Trójgłowy ogar utkany z żywych ziół. Jedna głowa tropi, druga gryzie, trzecia ma zawsze własne zdanie.',
'Wiking w skórze niedźwiedzia odłożył wiosła, by strzec starego gaju. Zna imiona wszystkich dębów i żadnemu nie pożycza już topora.'];
const foe=['Cierniodrzew','Ametystowy Dzik','Ćma Zaćmienia','MechHaze'];
const places=['Polana Szeptów','Ciernisty Szlak','Gaj Północy','Kuźnia Mgły'];
const stories=[
'Z żelaznej kuźni płynie mgła. Wbiła ciernie w serce najstarszego drzewa i obróciła je przeciw Bractwu. Rozbijcie jego okowy, zanim szlak zarośnie na dobre.',
'Z pękniętego ciernia wypada fioletowy odłamek. Kamil chwyta trop. Z głębi lasu odpowiada mu tętent kopyt, a potem trzask łamanych drzew.',
'Julia rozpoznaje pył na kłach dzika. To łuski skrzydeł Ćmy Zaćmienia. Za każdym uderzeniem jej skrzydeł noc pochłania kolejny kawałek gaju.',
'Za skrzydłami ćmy otwiera się brama. Wewnątrz śpi mechaniczny smok MechHaze. Każdy jego oddech tłoczy żelazną mgłę w korzenie lasu.'];
const attacks=[
[['Ciernisty cios',52],['Grad kolców',24,1],['Miażdżenie',65]],
[['Szarża',78],['Odłamki',32,1],['Cios kłem',91]],
[['Pył nocy',33,1],['Ukąszenie',86],['Fala mroku',42,1]],
[['Żar kuźni',41,1],['Stalowy szpon',112],['Smoczy dech',53,1],['Ogon smoka',90]]];
const perks=[['Dzika mięta','Ataki Strażników zadają o 15% więcej obrażeń.'],['Kora pradębu','Każdy Strażnik zyskuje 28 maks. HP.'],['Kwiat księżyca','Każdy odnawia 1 MP na początku rundy.']];
const skills=[
[['Cięcie',-2,26],['Ostrze kniei',2,53],['Żywa tarcza',2,0,'−55% obrażeń dla całej drużyny w tej rundzie'],['Napar życia',3,0,'+75 HP dla najsłabszej żywej postaci']],
[['Iskra',-2,20],['Grom',2,48],['Ziołowy krąg',3,0,'+38 HP dla wszystkich żywych postaci'],['Odrodzenie',3,0,'Wskrzesza pierwszego poległego z 80 HP']],
[['Kły',-2,27],['Trzy paszcze',2,57],['Ziołowy jad',2,15,'15 obrażeń i zatrucie na 3 rundy po 23 HP'],['Zew watahy',2,0,'+50% do siły ataków przez 2 rundy, od teraz']],
[['Topór',-2,30],['Rozłupanie',3,71],['Korzenie',3,18,'18 obrażeń i pominięcie ataku wroga raz na walkę'],['Duch misia',2,41,'41 obrażeń i +42 HP dla Patryka']]];
const maxhp=i=>[155,115,130,165][i]+28*S.perks[1];
const maxmp=6;
const maxenemy=()=>[465,680,850,1130][S.stage];
const key='mechhaze-herb-v1';
let S,busy=false,saveOK=true,sound=true,ac;
const alive=()=>[0,1,2,3].filter(i=>S.hp[i]>0);
const weakest=()=>alive().sort((a,b)=>S.hp[a]-S.hp[b])[0];
const power=()=> (1+.15*S.perks[0])*(S.howl?1.5:1);
const dmg=(i,k)=>Math.round(skills[i][k][2]*power());
const story=()=>stories[S.stage];
function plan(){
 const [name,base,aoe]=attacks[S.stage][(S.round-1)%attacks[S.stage].length];
 const targets=alive(),target=targets[(S.round-1+S.stage)%targets.length];
 S.plan={name,base:base+Math.max(0,S.round-5)*7,aoe,target};
}
function incoming(){return S.stun?0:Math.round(S.plan.base*(S.guard?.45:1))}
function target(){return S.plan.aoe?'wszyscy':names[S.plan.target]}
function start(stage,perks=[0,0,0]){
 S={stage,perks,round:1,turn:0,log:[],guard:false,howl:0,poison:0,stun:false,used:false,over:'',mp:[4,4,4,4]};
 S.hp=names.map((_,i)=>maxhp(i));S.enemy=maxenemy();plan();
 log(['Rozbijcie ciernie i uwolnijcie serce pradębu.','Zatrzymajcie szarżę strażnika szlaku.','Rozproszcie pył, zanim gaj pogrąży się w ciemności.','Zniszczcie serce kuźni i rozwiejcie żelazną mgłę.'][stage]);
}
function log(s){S.log.push(s);if(S.log.length>70)S.log.shift()}
function save(){try{localStorage.setItem(key,JSON.stringify({S,sound}))}catch{saveOK=false}}
function restore(){try{const v=JSON.parse(localStorage.getItem(key));if(v?.S?.plan){S=v.S;sound=v.sound;return}}catch{}start(0)}
function unavailable(i,k){
 if(skills[i][k][1]>S.mp[i])return 'Za mało MP';
 if(k===3&&i===1&&!S.hp.includes(0))return 'Nikt nie poległ';
 if(k===2&&i===3&&S.used)return 'Już użyto';
 if(k===3&&i===2&&S.howl)return 'Zew działa';
 if((i===0&&k===3||i===1&&k===2)&&!alive().some(j=>S.hp[j]<maxhp(j)))return 'Pełne zdrowie';
 return '';
}
function heal(i,n){const a=Math.min(n,maxhp(i)-S.hp[i]);S.hp[i]+=a;return a}
function strike(i,k){
 const hits=[],heals=[],damage=dmg(i,k),id=i*4+k;
 const cure=(j,v)=>heals.push([j,heal(j,v)]);
 S.mp[i]=Math.min(maxmp,S.mp[i]-skills[i][k][1]);S.enemy=Math.max(0,S.enemy-damage);
 let extra='';
 switch(id){
 case 2:S.guard=true;extra='ochrona drużyny';break;
 case 3:cure(weakest(),75);break;
 case 6:alive().forEach(j=>cure(j,38));break;
 case 7:cure(S.hp.indexOf(0),80);break;
 case 10:S.poison=3;extra='jad na 3 rundy';break;
 case 11:S.howl=2;extra='siła +50%';break;
 case 14:S.stun=true;S.used=true;extra='wróg unieruchomiony';break;
 case 15:cure(3,42);break;
 }
 if(damage)hits.push([4,damage]);
 const values=[damage?damage+' obrażeń':'',extra,heals.length>1?'leczenie drużyny':heals.map(([j,v])=>names[j]+' +'+v+' HP').join('')].filter(Boolean);
 log(names[i]+' • '+skills[i][k][0]+' — '+values.join(', ')+'.');
 return {hits,heals};
}
function retaliation(){
 const hits=[],d=incoming(),targets=S.plan.aoe?alive():[S.plan.target];
 if(d)for(const j of targets){S.hp[j]=Math.max(0,S.hp[j]-d);hits.push([j,d])}
 log(d?S.plan.name+' • '+target()+' −'+d+' HP.':'Korzenie zatrzymują atak przeciwnika.');
 return hits;
}
function nextRound(){
 S.round++;S.guard=S.stun=false;S.howl=Math.max(0,S.howl-1);
 S.turn=alive()[0];S.mp=S.mp.map(v=>Math.min(maxmp,v+S.perks[2]));plan();
}
function poison(){S.poison--;S.enemy=Math.max(0,S.enemy-23);log('Ziołowy jad • '+foe[S.stage]+' −23 HP.')}
const svg=n=>'<svg><use href="#'+n+'"/></svg>';
const position=i=>'background-position:'+(i%2*100)+'% '+(i>1?100:0)+'%';
const face=i=>'<div class="face" style="'+position(i)+'"></div>';
const bar=(n,max)=>'<span class="track"><i style="width:'+n/max*100+'%"></i></span>';
const unit=i=>$('#u'+i);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function field(){
 $('#level').textContent='Starcie '+(S.stage+1)+' / 4';
 $('#place').textContent=places[S.stage];
 $('#sky').style.filter=['','hue-rotate(-48deg) saturate(.95)','hue-rotate(95deg) brightness(.66)','sepia(.75) hue-rotate(-42deg) brightness(.7) saturate(2)'][S.stage];
 $('#units').innerHTML=names.map((n,i)=>'<div id="u'+i+'" class="actor p'+i+'"><div class="art"></div></div>').join('')+'<div class="actor boss b'+S.stage+'" id="u4"><div class="art"></div></div>';
}
function desc(i,k){
 const n=dmg(i,k);
 return ({2:'Osłona 55%',3:'Leczy 75 HP',6:'+38 HP grupie',7:'Wskrzesza',10:n+' + jad',11:'+50% ataku',14:n+' + stop',15:n+' i +42 HP'})[i*4+k]||n+' obrażeń';
}
function render(){
 const i=S.turn,active=!S.over&&!busy;
 $('#round span').textContent='Runda '+S.round;
 $('#enemy').innerHTML='<div class="row"><b>'+foe[S.stage]+'</b><em>'+S.enemy+' / '+maxenemy()+'</em></div>'+bar(S.enemy,maxenemy())+'<div class="intent">'+svg('blade')+(S.stun?'Wróg spętany':S.plan.name+' · '+incoming()+' HP · '+target())+'</div>';
 $('#roster').innerHTML=names.map((n,j)=>{
 const a=unit(j);
 a.classList.toggle('chosen',active&&j===i);a.classList.toggle('dead',!S.hp[j]);
 a.querySelector('.tag')?.remove();
 if(S.hp[j]&&(S.guard||S.howl))a.insertAdjacentHTML('beforeend','<div class="tag">'+[S.guard?'Tarcza':'',S.howl?'Zew ×'+S.howl:''].filter(Boolean).join(' · ')+'</div>');
 return '<button class="card '+(j===i&&active?'active ':'')+(!S.hp[j]?'dead':'')+'" data-member="'+j+'" title="'+titles[j]+'">'+face(j)+'<div class="stats"><strong>'+n+'</strong><div class="hp"><span>HP</span>'+bar(S.hp[j],maxhp(j))+S.hp[j]+'/'+maxhp(j)+'</div><div class="hp mp"><span>MP</span>'+bar(S.mp[j],maxmp)+S.mp[j]+'/'+maxmp+'</div></div></button>';
 }).join('');
 unit(4).classList.toggle('dead',!S.enemy);
 unit(4).querySelector('.tag')?.remove();
 if(S.poison)unit(4).insertAdjacentHTML('beforeend','<div class="tag">Jad ×'+S.poison+'</div>');
 $('#turn').textContent=S.over?(S.over==='win'?'Zwycięstwo':'Porażka'):busy?'Trwa akcja…':'Tura gracza · '+names[i];
 $('#actions').innerHTML=skills[i].map(([n,c,d,info],k)=>{
 const off=unavailable(i,k);
 return '<button class="skill" data-k="'+k+'" '+(!active||off?'disabled':'')+' title="'+(off||info||desc(i,k))+'"><kbd>'+(k+1)+'</kbd><span class="ico" style="background-position:'+k*100/3+'% '+i*100/3+'%"></span><span><strong>'+n+'</strong><em>'+desc(i,k)+' · <span>'+(c<0?'+'+(-c):c)+' MP</span></em></span></button>';
 }).join('');
 $('#message span').textContent=S.log.at(-1);
 $('#volume').innerHTML=svg(sound?'sound':'mute');$('#volume').title=sound?'Wycisz':'Włącz dźwięk';
}
function fx(what){
 if(!sound)return;
 try{
 ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();
 const t=ac.currentTime,osc=ac.createOscillator(),gain=ac.createGain();
 const [start,end,len,type]=({hit:[240,35,.18,'triangle'],spell:[320,980,.32,'sine'],heal:[480,1100,.45,'sine'],enemy:[120,22,.38,'sawtooth'],click:[610,480,.06,'sine']})[what];
 osc.type=type;osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+len);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(type==='sawtooth'?.065:.18,t+.013);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 osc.connect(gain);gain.connect(ac.destination);osc.start();osc.stop(t+len);
 }catch{}
}
function pop(j,msg,color){
 const a=unit(j),e=document.createElement('span');
 e.className='pop';e.textContent=msg;e.style.cssText='color:'+color+';left:'+a.offsetLeft+'px;top:'+(a.offsetTop+a.offsetHeight*.24)+'px';
 $('#effects').append(e);setTimeout(()=>e.remove(),1050);
}
function hurt(j,d,color){
 const a=unit(j);
 a.querySelector('.art').animate([{filter:'brightness(3)'},{translate:'-7px'},{translate:'7px'},{translate:'0px'}],300);
 pop(j,'−'+d,color|| (j===4?'#fff5b4':'#ff9b88'));
}
function rush(j){
 unit(j).animate([{translate:'0'},{translate:(j===4?'-':'')+'5vw',offset:.4},{translate:'0'}],440);
}
function end(reason){
 S.over=reason;busy=false;render();save();finish();
}
async function act(k){
 if(busy||S.over||$('#modal').open||unavailable(S.turn,k))return;
 const i=S.turn;busy=true;render();rush(i);fx(k===0?'hit':'spell');await delay(175);
 const {hits,heals}=strike(i,k);
 hits.forEach(([j,d])=>hurt(j,d));heals.forEach(([j,v])=>v&&pop(j,'+'+v,'#a5ffae'));
 if(!hits.length){fx('heal');if(!heals.length)pop(i,k===2?'Tarcza':'Zew','#9ff8ff')}
 render();await delay(440);
 if(!S.enemy)return end('win');
 const next=alive().find(j=>j>i);
 if(next!==undefined)S.turn=next;
 else{
 if(S.poison){poison();hurt(4,23,'#ceff81');render();await delay(560);if(!S.enemy)return end('win')}
 $('#turn').textContent='Tura wroga · '+foe[S.stage];
 await delay(350);
 if(!S.stun){rush(4);fx('enemy');await delay(175)}
 retaliation().forEach(([j,v])=>hurt(j,v));render();await delay(610);
 if(!alive().length)return end('loss');
 nextRound();
 }
 busy=false;render();save();
}
const modal=$('#modal');
function openBox(title,body,label='Stowarzyszenie Ziołowego Bractwa',fixed=false){
 if(busy)return;
 $('article').innerHTML=(fixed?'':'<button class="close" aria-label="Zamknij" data-do="close">×</button>')+'<small>'+label+'</small><h1 id="heading">'+title+'</h1>'+body;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
const btn=(a,t)=>'<button class="plain" data-do="'+a+'">'+t+'</button>';
function finish(){
 const last=S.stage===3,win=S.over==='win';
 let title=!win?'Bractwo poległo':last?'Mgła opadła':'Zwycięstwo!';
 let body='<p>'+foe[S.stage]+' · '+S.round+'. runda</p>';
 if(!win)body+='<p>Wróćcie z pełnym zdrowiem i zdobytymi ziołami. Osłońcie drużynę przed atakiem obszarowym i zostawcie korzenie na najmocniejszy cios.</p>'+btn('retry','Ponów starcie')+btn('reset','Nowa gra');
 else if(last)body+='<p>Smok gaśnie. Aleksander rozchyla pękniętą tarczę, Julia sadzi ostatnie nasiono, a Patryk przywołuje deszcz. Kamil pierwszy wyczuwa zapach młodych liści. Trzy razy.</p><h2>Ziołowi Strażnicy ocalili las</h2><p>Wszystkie cztery pieczęcie są wolne. Stowarzyszenie Ziołowego Bractwa wraca do domu.</p>'+btn('again','Zagraj ponownie');
 else body+='<p>'+stories[S.stage+1]+'</p><h2>Wybierzcie zioło na dalszą drogę</h2><p>Cała drużyna odzyska zdrowie i rozpocznie walkę z 4 MP.</p>'+perks.map(([n,d],i)=>'<button class="choice" data-do="perk'+i+'">'+n+'<span>'+d+'</span></button>').join('');
 openBox(title,body,'Starcie '+(S.stage+1)+' / 4 · '+places[S.stage],true);
}
function guide(){
 openBox('Księga Bractwa','<p>'+story()+'</p><h2>Jak walczyć</h2><p>Grajcie razem na jednym ekranie lub poprowadź całą drużynę solo. W turze swojego Strażnika kliknij umiejętność lub naciśnij 1–4. Pierwszy atak odnawia 2 MP. Pozostałe zużywają manę.</p><p>Po ruchach żywych Strażników atakuje wróg. Jego zamiar widać nad nim. Od 6. rundy każdy kolejny atak jest o 7 punktów silniejszy.</p><p>Kliknij portret, by poznać umiejętności. Dziennik walki otworzysz na dole ekranu.</p><h2>Wyprawa</h2><p>'+(saveOK?'Gra zapisuje się po każdej turze w tej przeglądarce.':'Zapis lokalny jest niedostępny. Nie zamykaj gry.')+'</p>'+btn('map','Szlak Bractwa')+btn('reset','Nowa gra'));
}
function mapView(){
 openBox('Szlak Bractwa',places.map((n,i)=>'<div class="entry">'+(S.stage>i?'✓':S.stage===i?'◆':'◇')+' &nbsp; '+n+' · '+foe[i]+'</div>').join('')+'<p>'+story()+'</p><h2>Zebrane zioła</h2>'+ (perks.map(([n,d],i)=>S.perks[i]?'<p>'+n+' ×'+S.perks[i]+' · '+d+'</p>':'').join('')||'<p>Pierwsze zioło wybierzecie po zwycięstwie.</p>')+btn('guide','Księga Bractwa'));
}
function member(i){
 openBox(names[i]+' · '+titles[i],face(i)+'<p>'+lore[i]+'</p>'+skills[i].map(([n,c,d,t],k)=>'<div class="entry"><b>'+n+' · '+(c<0?'+2':c)+' MP</b><br>'+(t||desc(i,k))+(unavailable(i,k)?' ('+unavailable(i,k)+')':'')+'</div>').join('')+'<p>Obrażenia na przyciskach uwzględniają premie bojowe.</p>');
}
function run(a){
 if(a==='reset')return openBox('Rozpocząć od nowa?','<p>Postęp tej wyprawy zostanie usunięty.</p>'+btn('again','Tak, od początku')+btn('cancel','Wróć'),'Nowa gra',!!S.over);
 if(a==='cancel'&&S.over)return finish();
 if(a==='guide')return guide();
 if(a==='map')return mapView();
 modal.close();
 if(a==='close'||a==='cancel')return;
 if(a==='retry')start(S.stage,S.perks);
 else if(a==='again')start(0);
 else if(a.startsWith('perk')){S.perks[Number(a.at(-1))]++;start(S.stage+1,S.perks)}
 field();render();save();
}
modal.oncancel=e=>{if(S.over)e.preventDefault()};
modal.onclick=e=>{const x=e.target.closest('[data-do]');if(x)run(x.dataset.do);else if(e.target===modal&&!S.over)modal.close()};
$('#actions').onclick=e=>{const b=e.target.closest('[data-k]');if(b)act(+b.dataset.k)};
$('#roster').onclick=e=>{const b=e.target.closest('[data-member]');if(b)member(+b.dataset.member)};
$('#guide').onclick=guide;$('#map').onclick=mapView;
$('#message').onclick=()=>openBox('Dziennik walki',[...S.log].reverse().map(l=>'<div class="entry">'+l+'</div>').join(''),places[S.stage]);
$('#enemy').onclick=()=>openBox(foe[S.stage],'<p>'+story()+'</p><h2>Najbliższy atak</h2><p>'+S.plan.name+' · '+target()+' · '+incoming()+' obrażeń.</p><h2>Cykl ataków</h2>'+attacks[S.stage].map(([n,v,a])=>'<div class="entry">'+n+' · '+v+' HP · '+(a?'wszyscy':'jedna postać')+'</div>').join('')+'<p>Od szóstej rundy obrażenia rosną o 7 na rundę.</p>',places[S.stage]);
$('#volume').onclick=()=>{sound=!sound;fx('click');render();if(!busy)save()};
$('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{openBox('Pełny ekran','<p>W tej przeglądarce użyj opcji pełnego ekranu w menu widoku.</p>')}};
if(!document.fullscreenEnabled)$('#expand').hidden=true;
window.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||modal.open)return;if(/^[1-4]$/.test(e.key))act(+e.key-1);if(e.key==='?')guide()});
$('#dust').innerHTML=Array.from({length:38},()=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*95+'%;animation-delay:-'+Math.random()*5+'s"></i>').join('');
restore();field();render();save();if(S.over)finish();
