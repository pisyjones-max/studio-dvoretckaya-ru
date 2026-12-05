/* Новогодняя история: кот иногда заглядывает и просит помочь украсить студию.
   Всё делается одним-двумя касаниями прямо на странице; украшения остаются под шапкой.
   Не реагируют — кот не пристаёт. Прогресс хранится только в браузере посетителя. */
(function(){
if(new Date()>new Date('2027-01-15T00:00:00+03:00'))return;
var path=location.pathname;if(/napravleniya|stena/.test(path))return;
var home=path==='/'||path==='/index.html',KEY='kotStory',mem={},header=document.querySelector('header');if(!header)return;
var SHOW=new Date()<new Date('2026-12-13T17:00:00+03:00');
function load(){try{return JSON.parse(localStorage.getItem(KEY))||mem}catch(e){return mem}}
function save(k,v){var s=load();s[k]=v;mem=s;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function goal(n){try{if(window.ym&&window.YM_ID)ym(window.YM_ID,'reachGoal',n)}catch(e){}}
var css=document.createElement('style');
css.textContent='#kot{position:fixed;left:0;bottom:128px;z-index:870;width:92px;height:104px;border:0;background:none;padding:0;cursor:pointer;translate:-68px 0;rotate:14deg;transition:translate .6s cubic-bezier(.3,1.5,.5,1),rotate .6s}#kot.in{translate:2px 0;rotate:0deg}#kot svg{display:block}#kot .tail{transform-origin:62px 92px;animation:kt 2.4s ease-in-out infinite}@keyframes kt{50%{transform:rotate(16deg)}}#kot .eyes{transform-origin:46px 44px;animation:kb 4s infinite}@keyframes kb{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}'+
'#kot-say{position:fixed;left:92px;bottom:150px;z-index:871;box-sizing:border-box;max-width:min(268px,calc(100vw - 104px));background:#fffaf3;color:#4a2a3a;border-radius:18px 18px 18px 4px;padding:11px 30px 12px 14px;font:600 14px/1.35 Montserrat,system-ui,sans-serif;box-shadow:0 10px 30px #0005;animation:ks .35s cubic-bezier(.2,1.6,.4,1)}@keyframes ks{from{opacity:0;scale:.7}}#kot-say .r{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px}#kot-say .r>*{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;min-height:40px;padding:0 15px;background:#c2828f;color:#fff;font:700 13px Montserrat,system-ui,sans-serif;text-decoration:none;cursor:pointer}#kot-say .r>.c{width:40px;padding:0;border:3px solid #fff;box-shadow:0 2px 8px #0004}#kot-say .x{position:absolute;right:2px;top:0;width:32px;height:32px;border:0;background:none;color:#9b7f88;font-size:20px;cursor:pointer}'+
'.kot-ball,.kot-pin{position:fixed;z-index:865;border:0;background:none;padding:0;cursor:pointer;width:62px;height:62px}.kot-ball{animation:kbob 1.1s ease-in-out infinite alternate}@keyframes kbob{to{translate:0 -12px;rotate:12deg}}.kot-pin:after{content:"📍";font-size:28px;line-height:44px;display:block;width:44px;height:44px;margin:9px;border-radius:50%;background:#ffd36b;box-shadow:0 0 0 0 #ffd36baa;animation:kp 1.2s infinite}@keyframes kp{to{box-shadow:0 0 0 16px #ffd36b00}}'+
'#kot-dec{position:absolute;left:0;right:0;top:100%;height:0;pointer-events:none}#kot-dec>*{position:absolute;top:0}#kot-dec .bl{width:30px;margin-left:-15px;transform-origin:50% 0;animation:ksw 3s ease-in-out infinite alternate}@keyframes ksw{from{rotate:-7deg}to{rotate:7deg}}#kot-dec .fl{animation:kfl .6s ease-out}@keyframes kfl{from{clip-path:inset(0 100% 0 0)}}';
document.head.appendChild(css);
var dec=document.createElement('div');dec.id='kot-dec';dec.setAttribute('aria-hidden','true');header.appendChild(dec);
var C=['#d9435c','#4fa8d8','#f3b62b','#2e9e5b','#9b7bd4'];
function ball(col,len){return'<svg viewBox="0 0 30 '+(len+34)+'" width="30" height="'+(len+34)+'"><path d="M15,0V'+len+'" stroke="#9a8a80"/><rect x="11" y="'+len+'" width="8" height="6" rx="1" fill="#f3c453"/><circle cx="15" cy="'+(len+18)+'" r="13" fill="'+col+'"/><circle cx="10" cy="'+(len+13)+'" r="3.5" fill="#fff" opacity=".7"/></svg>'}
function addBall(i){var d=document.createElement('div');d.className='bl';d.style.left=[7,93,80][i]+'%';d.style.animationDelay=-i+'s';d.innerHTML=ball(C[i],[16,24,8][i]);dec.appendChild(d)}
function addFlags(i){var d=document.createElement('div');d.className='fl';d.style.left=i*50+'%';d.style.width='50%';var h='<svg viewBox="0 0 200 40" width="100%" height="30" preserveAspectRatio="none"><path d="M0,2Q100,22 200,2" fill="none" stroke="#8a6a5a" stroke-width="1.5"/>';for(var k=0;k<8;k++){var x=6+k*25,y=2+Math.sin((k+.5)/8*Math.PI)*10;h+='<path d="M'+x+','+y+'h15l-7.5,19Z" fill="'+C[(k+i)%5]+'"/>'}d.innerHTML=h+'</svg>';dec.appendChild(d)}
function addPaint(col){var d=document.createElement('div');d.style.left=0;d.style.width='100%';d.innerHTML='<svg viewBox="0 0 400 20" width="100%" height="14" preserveAspectRatio="none"><path d="M0,0H400V5Q385,6 383,15Q380,20 376,14Q372,5 340,6Q300,5 296,12Q292,16 288,9Q260,4 200,6Q170,6 167,18Q163,22 159,14Q150,5 100,6Q70,6 66,11Q61,15 57,8Q30,4 0,6Z" fill="'+col+'"/></svg>';dec.insertBefore(d,dec.firstChild)}
(function restore(){var s=load();if(s.paint)addPaint(s.paint);if(s.flags){addFlags(0);addFlags(1)}if(s.balls){addBall(0);addBall(1);addBall(2)}})();
var kot=document.createElement('button');kot.type='button';kot.id='kot';kot.setAttribute('aria-label','Кот студии');
kot.innerHTML='<svg viewBox="0 0 92 104" width="92" height="104"><path class="tail" d="M62,92C86,94 90,72 80,62" fill="none" stroke="#4a4458" stroke-width="9" stroke-linecap="round"/><ellipse cx="44" cy="84" rx="25" ry="19" fill="#4a4458"/><ellipse cx="44" cy="90" rx="12" ry="11" fill="#e9e2ee"/><path d="M16,36L17,10L36,24ZM56,24L75,10L76,36Z" fill="#4a4458"/><ellipse cx="46" cy="47" rx="33" ry="27" fill="#4a4458"/><g class="eyes"><ellipse cx="34" cy="44" rx="7.5" ry="9" fill="#ffe27a"/><ellipse cx="58" cy="44" rx="7.5" ry="9" fill="#ffe27a"/><ellipse cx="35" cy="45" rx="3" ry="6.5" fill="#17131f"/><ellipse cx="59" cy="45" rx="3" ry="6.5" fill="#17131f"/></g><path d="M42,56h8l-4,5Z" fill="#f4a9bd"/><path d="M30,60L6,55M30,65L8,69M62,60L86,55M62,65L84,69" stroke="#fff" stroke-width="1.2"/><path d="M25,25Q44,-8 70,12L66,26Q46,16 25,25Z" fill="#d9435c"/><path d="M22,26Q45,14 69,27" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="73" cy="12" r="7" fill="#fff"/></svg>';
document.body.appendChild(kot);
var say=null,hideT=null,nextT=null,busyStep=false,ignored=0,items=[];
function hidden(){var a=document.activeElement;return document.hidden||document.querySelector('.nyd,.sheet,#gl-c,dialog[open]')||document.body.classList.contains('ny-play')||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))}
function shut(){if(say)say.remove();say=null;clearTimeout(hideT);kot.classList.remove('in')}
function later(s){clearTimeout(nextT);nextT=setTimeout(offer,s*1000)}
function speak(text,btns,keep){shut();kot.classList.add('in');say=document.createElement('div');say.id='kot-say';say.setAttribute('role','status');var p=document.createElement('div');p.textContent=text;say.appendChild(p);var r=document.createElement('div');r.className='r';say.appendChild(r);
 (btns||[]).forEach(function(b){var e=document.createElement(b.href?'a':'button');if(b.href)e.href=b.href;else e.type='button';if(b.color){e.className='c';e.style.background=b.color;e.setAttribute('aria-label',b.label)}else e.textContent=b.label;e.onclick=function(){ignored=0;if(b.go)b.go();if(b.href)shut()};r.appendChild(e)});
 var x=document.createElement('button');x.type='button';x.className='x';x.textContent='×';x.setAttribute('aria-label','Не сейчас');x.onclick=function(){ignored++;shut();goal('kot_no');later(ignored>1?150:60)};say.appendChild(x);document.body.appendChild(say);
 if(!keep)hideT=setTimeout(function(){ignored++;shut();later(ignored>1?120:45)},14000)}
function thanks(text,step){busyStep=false;save(step,load()[step]||1);goal('kot_'+step);speak(text,[],true);if(window.nyBurst)nyBurst(innerWidth/2,innerHeight*.3,40);hideT=setTimeout(function(){shut();later(18)},3500)}
function clearItems(){items.forEach(function(e){e.remove()});items=[]}
function collect(step,els,each,done){busyStep=true;shut();var left=els.length;els.forEach(function(e,i){items.push(e);document.body.appendChild(e);e.onclick=function(){e.remove();each(i);if(!--left){clearTimeout(hideT);items=[];done()}}});
 hideT=setTimeout(function(){clearItems();[].slice.call(dec.querySelectorAll(step==='balls'?'.bl':'.fl')).forEach(function(n){n.remove()});busyStep=false;ignored++;later(60)},30000)}
var STEPS={
 balls:function(){speak('Мяу! Я нечаянно раскатил шары 🙈 Поможешь собрать? Их три.',[{label:'Помогу!',go:function(){collect('balls',[0,1,2].map(function(i){var b=document.createElement('button');b.type='button';b.className='kot-ball';b.setAttribute('aria-label','Поднять шар');b.innerHTML=ball(C[i],6).replace('width="30"','width="62"').replace(/height="\d+"/,'height="62"');b.style.left=[8,68,38][i]+'%';b.style.top=[38,52,72][i]+'%';return b}),addBall,function(){thanks('Ура, все три! Повесил их наверху, смотри ✨','balls')})}}])},
 flags:function(){speak('Теперь флажки! Подержи мне два гвоздика наверху?',[{label:'Давай',go:function(){var top=Math.max(0,header.getBoundingClientRect().bottom)+4;collect('flags',[0,1].map(function(i){var b=document.createElement('button');b.type='button';b.className='kot-pin';b.setAttribute('aria-label','Прибить гвоздик');b.style.top=top+'px';b.style.left=i?'calc(75% - 31px)':'calc(25% - 31px)';return b}),addFlags,function(){thanks('Красота! В студии уже пахнет праздником 🎉','flags')})}}])},
 garland:function(){speak('Ой… кажется, гирлянда сейчас упадёт. Это не я! Поможешь повесить?',[{label:'Помогу',go:function(){shut();busyStep=false;scrollTo({top:0,behavior:'smooth'});save('asked',1);setTimeout(window.dropGarland,500)}}])},
 paint:function(){speak('Осталось подкрасить студию. Каким цветом?',['#e8668a','#4fa8d8','#4cc47a'].map(function(c,i){return{label:['Розовым','Голубым','Зелёным'][i],color:c,go:function(){save('paint',c);addPaint(c);thanks('Мур! Мне нравится этот цвет 🎨','paint')}}}))},
 show:function(){speak('Студия готова! 13 декабря в 17:00 здесь песочная сказка «Ёлка, Кот и Новый год». Да-да, там про меня 😼 Придёшь?',[{label:'Хочу на сказку',href:'/#event',go:function(){save('show',1);goal('kot_show_click');later(60)}}],true);save('show',1);goal('kot_show');hideT=setTimeout(function(){shut();later(60)},22000)},
 wall:function(){speak('А как тебе у нас? Оставь след на стене студии: пару слов, фото или игрушку на общую ёлку 📌',[{label:'Оставить след',href:'/stena/',go:function(){goal('kot_wall_click')}}],true);save('wall',1);goal('kot_wall');hideT=setTimeout(function(){shut()},22000)}
};
function pick(){var s=load();
 /* два раза не отозвались — не пристаём с играми, только один раз зовём на сказку и на стену */
 var order=ignored>1?[]:['balls','flags'].concat(home&&window.dropGarland?['garland']:[],['paint']);
 if(SHOW)order.push('show');order.push('wall');
 return order.filter(function(k){return!s[k]})[0]}
function offer(){if(say||busyStep)return;if(hidden()){later(8);return}var k=pick();if(!k||ignored>3)return;STEPS[k]()}
kot.onclick=function(){if(say){shut();return}if(busyStep)return;ignored=0;clearTimeout(nextT);var k=pick();if(k){STEPS[k]();return}speak('Мур! Спасибо за помощь.',[SHOW?{label:'Сказка 13 декабря',href:'/#event'}:{label:'Записаться',href:'/#contact'},{label:'Стена студии',href:'/stena/'}])};
/* пока открыто что-то важное, кота не видно */
setInterval(function(){var h=!!hidden();kot.style.visibility=h?'hidden':'';if(say)say.style.visibility=h?'hidden':''},700);
window.Studio={done:function(id){if(id!=='garland')return;var first=!load().garland;save('garland',1);if(first){goal('kot_garland');setTimeout(function(){thanks('Повесили! Без тебя я бы запутался 😹','garland')},4200)}}};
later(home?12:15);
})();
