/* Идеи для эбру: свои сюжеты, которые появляются на воде по шагам.
   Каждая фигура — обычное пятно краски, поэтому её можно тянуть иглой и гребнем. */
(function(){
var E=window.__ebru;if(!E)return;
function C(x,y,r){return O(x,y,r,r)}
function O(x,y,a,b,t){t=t||0;var c=Math.cos(t*Math.PI/180),s=Math.sin(t*Math.PI/180);return 'M'+(x-a*c)+','+(y-a*s)+'A'+a+','+b+' '+t+' 1 1 '+(x+a*c)+','+(y+a*s)+'A'+a+','+b+' '+t+' 1 1 '+(x-a*c)+','+(y-a*s)+'Z'}
function eye(x,y,r){return [['#ffffff',C(x,y,r)],['#1b2233',C(x+r*.15,y+r*.1,r*.62)],['#ffffff',C(x+r*.4,y-r*.25,r*.22)]]}
var IDEAS=[
{n:'Дракончик',e:'🐉',bg:['#243b6b','#3a2f6e','#1e5870','#6a4a9c'],steps:'Фон из синих капель, потом тело и голова, крылья и в конце гребешок и огонёк.',s:[[
 ['#f08a3c','M330,300C230,150 150,170 110,120C120,220 130,250 175,270C140,285 140,320 150,345C200,310 240,340 330,360Z'],
 ['#3fae6a','M360,430C280,520 160,520 130,430C180,470 250,455 300,370Z'],['#f6c453','M135,440L90,400L160,405Z'],
 ['#4cc47a',O(385,390,120,100,-12)],['#f6e3a1',O(420,410,62,70,-10)],
 ['#4cc47a','M420,330C430,260 450,220 500,200L560,260C500,280 480,330 480,360Z'],
 ['#4cc47a',O(540,215,85,66)],['#4cc47a',O(610,240,58,38,8)],
 ['#f6c453','M495,165L480,80L535,155Z'],['#f6c453','M550,150L580,75L590,170Z'],
 ['#e8668a','M455,215L405,195L450,258Z'],['#e8668a','M425,265L370,262L428,310Z'],
 ['#3fae6a',O(340,485,52,28)],['#3fae6a',O(465,485,52,28)],['#1b2233',C(638,225,7)]],eye(550,200,26),[
 ['#d9433f','M668,258C720,230 750,270 785,245C775,300 790,320 755,345C735,305 705,320 665,268Z'],['#f6c453','M678,262C710,255 725,285 752,280C742,300 735,315 725,310C712,285 695,290 678,262Z']]]},
{n:'Щенок',e:'🐶',bg:['#6cc5d9','#9a85d1','#f4a9bd','#8fd3c1'],steps:'Светлый фон, круглая голова, уши, мордочка и в конце глаза, нос и язычок.',s:[[
 ['#b9773f',O(400,520,130,110)],['#d9433f','M300,430Q400,480 500,430L505,465Q400,520 295,465Z'],['#f6c453',C(400,492,22)],
 ['#d99a5b',C(400,285,165)],['#8a5330',O(235,285,62,135,18)],['#8a5330',O(565,285,62,135,-18)],
 ['#8a5330',O(472,240,62,70,-20)],['#fbefdc',O(400,365,98,76)]],eye(335,255,31),eye(465,255,31),[
 ['#e8668a','M370,390Q372,465 402,465Q434,465 432,390Z'],['#fbefdc',O(400,372,70,30)],['#1b2233',O(400,330,36,25)],['#ffffff',C(388,322,7)]]]},
{n:'Единорог',e:'🦄',bg:['#7b6bc4','#5a86c9','#b67ac2','#e58fa0'],steps:'Сиреневый фон, разноцветная грива из капель, голова, рог и глаз.',s:[[
 ['#e8668a',C(300,180,75)],['#f6c453',C(250,265,75)],['#6cc5d9',C(235,355,75)],['#9a85d1',C(235,450,75)],['#e8668a',C(250,535,68)],
 ['#fbf7f2','M300,600C300,420 300,300 340,220C390,130 510,150 545,230L660,370C690,420 640,470 590,450L480,390C450,430 455,520 480,600Z'],
 ['#fbf7f2','M345,205L330,80L420,170Z'],['#f4a9bd','M355,185L348,118L395,168Z'],
 ['#f6c453','M440,170L545,35L505,200Z'],['#f08a3c','M463,141L497,128L488,155Z'],['#f08a3c','M495,98L520,91L512,115Z'],
 ['#e8668a',C(375,170,38)],['#6cc5d9',C(425,165,30)],['#f4a9bd',O(520,345,30,20)],['#8a5a78',C(640,405,9)]],eye(480,270,27)]},
{n:'Кит',e:'🐳',bg:['#0f3552','#17506b','#1f6f82','#2a4a78'],steps:'Фон цвета моря, большая капля тела, светлый животик, хвост и фонтанчик.',s:[[
 ['#5f9fe0','M560,360C650,330 640,260 600,210C660,225 680,250 690,275C700,240 730,215 780,215C760,260 740,285 710,300C710,400 640,450 540,450Z'],
 ['#5f9fe0',O(360,370,260,155)],['#e6f4fb','M110,400C220,430 420,440 570,405C500,530 220,560 110,400Z'],
 ['#4a86c8',O(390,445,75,32,28)],['#bfeaf5',O(300,150,20,70)],['#bfeaf5',C(240,125,32)],['#bfeaf5',C(362,125,32)],['#bfeaf5',C(200,175,17)],['#bfeaf5',C(405,175,17)],
 ['#f4a9bd',O(245,390,30,17)]],eye(205,335,28)]},
{n:'Котик',e:'🐱',bg:['#e8668a','#f6c453','#f4a9bd','#9a85d1'],steps:'Яркий фон, круглая голова, треугольные ушки, глаза и усы иглой.',s:[[
 ['#3d4660','M245,260L230,70L370,185Z'],['#3d4660','M555,260L570,70L430,185Z'],['#f4a9bd','M265,215L258,120L335,185Z'],['#f4a9bd','M535,215L542,120L465,185Z'],
 ['#3d4660',O(400,340,200,175)],['#f4efe6',O(360,405,55,45)],['#f4efe6',O(440,405,55,45)],['#e8668a','M376,365L424,365L400,395Z']],eye(325,300,40),eye(475,300,40),[
 ['#f4efe6','M320,395L150,370L152,380Z'],['#f4efe6','M320,415L150,435L152,445Z'],['#f4efe6','M480,395L650,370L648,380Z'],['#f4efe6','M480,415L650,435L648,445Z']]]},
{n:'Тюльпаны',e:'🌷',bg:['#17364a','#1f5560','#27466e','#17364a'],steps:'Тёмный фон, капли будущих бутонов, стебли и листья, а лепестки вытягивают иглой.',s:[[
 ['#3fae6a','M392,600L395,230L410,230L412,600Z'],['#3fae6a','M385,600L240,300L256,295L405,590Z'],['#3fae6a','M400,590L555,310L571,316L420,600Z'],
 ['#4cc47a','M390,600C260,560 190,470 180,380C270,420 350,480 400,570Z'],['#4cc47a','M410,600C540,560 610,490 630,400C530,430 450,500 400,580Z'],
 ['#d9433f','M330,130C320,230 350,270 402,270C455,270 485,230 475,130L440,185L402,95L365,185Z'],
 ['#e8668a','M175,215C170,300 205,340 252,330C300,320 322,275 300,190L277,243L228,170L210,250Z'],
 ['#f6c453','M505,205C485,290 510,335 558,345C607,355 640,315 635,230L598,265L580,185L535,258Z'],
 ['#f4a9bd',O(402,215,17,45)],['#f4a9bd',O(245,280,14,36,-12)],['#fbe3a0',O(566,295,14,36,12)]]]},
{n:'Двое: лицом к лицу',e:'💞',base:'#f6c453',bg:['#e8668a','#fbe3a0','#f08a3c','#f4a9bd'],steps:'Тёплый фон, два тёмных профиля навстречу друг другу и сердце между ними.',s:[[
 ['#33254f','M0,600L0,170C30,70 150,35 230,85C285,120 295,170 292,215C292,235 300,250 330,300Q336,315 305,320Q300,335 318,350Q305,360 312,372Q325,395 295,410C280,430 240,420 215,425C205,470 225,530 270,600Z'],
 ['#4a1f45','M800,600L800,170C780,60 640,30 560,90C510,128 505,180 508,215C508,235 500,250 470,300Q464,315 495,320Q500,335 482,350Q495,360 488,372Q475,395 505,410C520,430 560,420 585,425C595,470 575,530 530,600Z'],
 ['#4a1f45',C(715,95,75)],
 ['#fbefdc','M400,200C370,140 300,150 315,100C330,60 385,65 400,100C415,65 470,60 485,100C500,150 430,140 400,200Z'],
 ['#e8668a','M400,172C383,140 340,140 345,112C352,88 385,90 400,116C415,90 448,88 455,112C460,140 417,140 400,172Z']]]},
{n:'За руку на закате',e:'👫',base:'#f08a3c',bg:['#f08a3c','#e8668a','#9a85d1','#f6c453'],steps:'Закатный фон, солнце, берег и два силуэта, которые держатся за руки.',s:[[
 ['#fbe3a0',C(400,250,125)],['#33254f','M0,600L0,515Q200,465 400,500T800,495L800,600Z'],
 ['#1f1838',C(300,215,40)],['#1f1838','M265,262Q300,250 335,262L338,300L395,355L383,368L330,330L327,390L345,505L318,508L300,420L282,508L255,505L273,390L270,320L245,385L230,378L255,285Z'],
 ['#1f1838',C(495,235,37)],['#1f1838','M460,222Q478,185 515,200Q548,225 535,300Q512,285 520,250Z'],
 ['#1f1838','M472,272Q495,262 520,272L545,320L563,385L550,392L520,335L515,355L560,445L525,445L520,505L503,505L497,445L487,505L470,505L468,445L430,445L475,355L470,325L405,368L393,355L460,295Z']]]}
];
var NS='http://www.w3.org/2000/svg';
function poly(d){var p=document.createElementNS(NS,'path');p.setAttribute('d',d);var L=p.getTotalLength(),n=Math.max(40,Math.min(320,Math.round(L/6))),a=[];for(var i=0;i<n;i++){var q=p.getPointAtLength(L*i/n);a.push([q.x,q.y])}return a}
function build(it){var seed=11;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  var save=E.get();E.set([]);
  for(var i=0;i<30;i++)E.drop(rnd()*800,rnd()*600,45+rnd()*75,it.bg[(i+(i>>2))%4]);
  for(var k=0;k<4;k++){var y=90+k*140,a=k%2?800:0,b=800-a;for(var j=0;j<24;j++)E.comb(a+(b-a)*j/24,y+Math.sin(j/3)*40,a+(b-a)*(j+1)/24,y+Math.sin((j+1)/3)*40)}
  var bg=E.get();if(it.base)bg.unshift({c:it.base,p:[[-300,-300],[1100,-300],[1100,900],[-300,900]]});E.set(save);
  var fg=[].concat.apply([],it.s).map(function(s){var p=poly(s[1]),w=seed;return{c:s[0],p:p.map(function(q){return[q[0]+Math.sin(q[1]/17)*2.2,q[1]+Math.sin(q[0]/19)*2.2]})}});
  return{bg:bg,fg:fg}}
var run=0,finish=null;
function grow(d,t){var cx=0,cy=0;d.p.forEach(function(q){cx+=q[0];cy+=q[1]});cx/=d.p.length;cy/=d.p.length;return{c:d.c,p:d.p.map(function(q){return[cx+(q[0]-cx)*t,cy+(q[1]-cy)*t]})}}
function stop(){if(finish){finish();finish=null}run++}
function play(it){stop();E.keep();E.dry();var r=build(it),me=++run,i=0,t0=null,STEP=Math.min(260,5200/r.fg.length);
  finish=function(){E.set(r.bg.concat(r.fg));E.draw()};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){stop();return}
  E.set(r.bg.slice());E.draw();
  function f(ts){if(me!==run)return;if(!t0)t0=ts+500;var n=Math.floor((ts-t0)/STEP);if(ts<t0)return requestAnimationFrame(f);
    if(n>=r.fg.length){finish();finish=null;return}
    var k=(ts-t0)/STEP-n;E.set(r.bg.concat(r.fg.slice(0,n),[grow(r.fg[n],.15+.85*(1-Math.pow(1-k,3)))]));E.draw();requestAnimationFrame(f)}
  requestAnimationFrame(f)}
var css=document.createElement('style');
css.textContent='.ideas{display:grid;grid-template-columns:repeat(4,1fr);gap:.7rem;margin:1rem auto 0;max-width:760px}.ideas button{border:0;border-radius:16px;background:#fff;padding:6px 6px 9px;cursor:pointer;box-shadow:0 4px 14px rgba(125,68,88,.15);font:700 .85rem/1.25 Montserrat,system-ui,sans-serif;color:#7d4458;transition:transform .2s}.ideas button:hover{transform:translateY(-3px)}.ideas button[aria-pressed=true]{outline:3px solid #e8668a}.ideas canvas{display:block;width:100%;height:auto;border-radius:11px;margin-bottom:6px}@media(max-width:640px){.ideas{grid-template-columns:repeat(2,1fr)}}#ideaInfo{max-width:560px;margin:.9rem auto 0;text-align:center;font-size:.95rem;color:#7d4458}';
document.head.appendChild(css);
var tray=document.querySelector('#play .tray'),wrap=tray.parentNode,box=document.createElement('div');
box.innerHTML='<h3 style="text-align:center;font-size:1.35rem;margin:1.8rem 0 .3rem;font-weight:700;color:#7d4458">Что можно нарисовать? Выберите идею</h3><p style="text-align:center;margin:0">Нажмите на картинку, и она появится на воде по шагам. Потом дорисуйте по-своему и перенесите на бумагу.</p><div class="ideas"></div>';
wrap.appendChild(box);
var info=document.createElement('p');info.id='ideaInfo';info.setAttribute('aria-live','polite');tray.after(info);
var list=box.querySelector('.ideas');
IDEAS.forEach(function(it){var b=document.createElement('button');b.type='button';var c=document.createElement('canvas');c.width=320;c.height=240;c.setAttribute('aria-hidden','true');b.appendChild(c);b.appendChild(document.createTextNode(it.e+' '+it.n));list.appendChild(b);
  var r=build(it),g=c.getContext('2d');g.fillStyle='#17364a';g.fillRect(0,0,320,240);g.scale(.4,.4);r.bg.concat(r.fg).forEach(function(d){g.fillStyle=d.c;g.beginPath();d.p.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.fill()});
  b.onclick=function(){list.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});info.innerHTML='<b>'+it.e+' '+it.n+'.</b> Как повторить: '+it.steps+' <a href="/#contact" style="text-decoration:underline">Прийти и сделать по-настоящему</a>';tray.scrollIntoView({behavior:'smooth',block:'center'});play(it);try{if(window.ym&&window.YM_ID)ym(window.YM_ID,'reachGoal','ebru_idea',{idea:it.n})}catch(e){}}});
/* любое действие на воде или с кнопками сразу дорисовывает идею */
document.getElementById('play').addEventListener('pointerdown',function(e){if(!e.target.closest('.ideas'))stop()},true);
})();
