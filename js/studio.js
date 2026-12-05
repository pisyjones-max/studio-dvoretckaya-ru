/* «Украсьте студию к Новому году»: общий счётчик заданий на всех страницах.
   Прогресс и уменьшенные копии работ хранятся только в браузере посетителя. */
(function(){
if(new Date()>new Date('2027-01-15T00:00:00+03:00'))return;
var KEY='studioQuest',mem=null,path=location.pathname,home=path==='/'||path==='/index.html';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||mem||{}}catch(e){return mem||{}}}
function save(s){mem=s;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
var TASKS=[['visit','🚪','Заглянуть в студию',null,null],
['garland','💡','Повесить упавшую гирлянду','/?quest=garland','Уронить и повесить'],
['tree','🎄','Нарядить ёлку: 5 игрушек','/#newyear','К ёлке'],
['ball','🔴','Найти шар, который укатился на страницу цен','/ceny/','Искать'],
['ebru','🎨','Сделать эбру и нажать «Готово»: лист повесим на стену','/napravleniya/ebru/#play','Рисовать'],
['sand','❄️','Нарисовать на песке и сохранить: картину поставим на окно','/napravleniya/pesok/#play','К песку']];
function goal(n,p){try{if(window.ym&&window.YM_ID)ym(window.YM_ID,'reachGoal',n,p)}catch(e){}}
function count(s){return TASKS.filter(function(t){return s[t[0]]}).length}
var css=document.createElement('style');
css.textContent='#sq-pill{position:fixed;left:12px;bottom:132px;z-index:850;border:2px solid #ffd36b;border-radius:999px;background:#2b2247;color:#fff;font:700 13px/1 Montserrat,system-ui,sans-serif;min-height:40px;padding:0 13px;cursor:pointer;box-shadow:0 6px 18px #0004}#sq-pill.pop{animation:sqpop .8s ease 2}@keyframes sqpop{40%{transform:scale(1.18)}}'+
'#sq-t{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:2000;width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;background:#2b2247;color:#fff;border:2px solid #ffd36b;border-radius:16px;padding:10px 16px;text-align:center;font:600 14px/1.4 Montserrat,system-ui,sans-serif;box-shadow:0 10px 30px #0006;cursor:pointer}'+
'#sq-d{position:fixed;inset:0;z-index:2100;background:#140f24e8;overflow:auto;padding:14px;box-sizing:border-box}#sq-d .in{max-width:520px;margin:0 auto;background:#fffaf3;color:#4a2a3a;border-radius:22px;padding:14px;font:500 14px/1.4 Montserrat,system-ui,sans-serif}#sq-d h2{margin:4px 0 10px;font-size:1.25rem;text-align:center;line-height:1.25}#sq-d svg{display:block;width:100%;height:auto;border-radius:14px}#sq-d ul{list-style:none;margin:10px 0 0;padding:0}#sq-d li{display:flex;align-items:center;gap:9px;padding:7px 0;border-top:1px solid #eadbd4}#sq-d li span{flex:1}#sq-d li.ok span{opacity:.55;text-decoration:line-through}#sq-d a.b,#sq-d button{flex:none;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;min-height:38px;padding:0 13px;background:#c2828f;color:#fff;font-weight:700;text-decoration:none;cursor:pointer}#sq-d .x{width:100%;margin-top:10px;background:#f1e3e6;color:#7d4458}#sq-d .big{display:flex;margin-top:10px;min-height:48px}'+
'#sq-ball{position:fixed;z-index:860;right:-6px;bottom:38%;width:64px;height:64px;border:0;background:none;padding:0;cursor:pointer;animation:sqroll 1.6s ease-out}@keyframes sqroll{from{transform:translateX(140px) rotate(540deg)}}';
document.head.appendChild(css);
var pill=document.createElement('button');pill.type='button';pill.id='sq-pill';document.body.appendChild(pill);pill.onclick=open;
function draw(){var s=load();var small=innerWidth<480,n=count(s),all=n===TASKS.length;pill.textContent=all?(small?'🏆 6/6':'🏆 Студия украшена'):(small?'🏠 ':'🏠 Украсьте студию ')+n+'/'+TASKS.length;pill.setAttribute('aria-label','Украсьте студию: '+n+' из '+TASKS.length)}
function toast(t){var o=document.getElementById('sq-t');if(o)o.remove();var d=document.createElement('div');d.id='sq-t';d.setAttribute('role','status');d.textContent=t;d.onclick=function(){d.remove();open()};document.body.appendChild(d);setTimeout(function(){d.remove()},5000)}
function done(id,extra){var s=load(),first=!s[id];s[id]=extra||s[id]||1;save(s);draw();if(!first)return;var n=count(s);goal('quest_step',{step:id});if(n===TASKS.length)goal('quest_done');pill.classList.add('pop');
 toast(n===TASKS.length?'🎉 Студия украшена полностью! Нажмите, чтобы посмотреть':'✅ Студия украшается: '+n+' из '+TASKS.length+'. Нажмите, чтобы посмотреть')}
function room(s){var h='<svg viewBox="0 0 400 260" role="img" aria-label="Ваша студия"><rect width="400" height="260" fill="#f3dfd3"/><rect y="205" width="400" height="55" fill="#a8765a"/><path d="M0,220H400M0,240H400" stroke="#8f6149"/>';
 h+='<rect x="26" y="52" width="110" height="105" rx="6" fill="#26335c" stroke="#fff" stroke-width="7"/><path d="M81,52V157M26,104H136" stroke="#fff" stroke-width="4"/>';
 if(s.sand)h+=typeof s.sand==='string'?'<image href="'+s.sand+'" x="36" y="68" width="90" height="72" preserveAspectRatio="xMidYMid slice"/><rect x="36" y="68" width="90" height="72" fill="none" stroke="#ffd36b" stroke-width="3"/>':'<text x="81" y="118" font-size="44" text-anchor="middle">❄️</text>';
 h+='<rect x="166" y="62" width="100" height="78" fill="#fff" stroke="#8a5a3a" stroke-width="6"/>';
 h+=typeof s.ebru==='string'?'<image href="'+s.ebru+'" x="170" y="66" width="92" height="70" preserveAspectRatio="xMidYMid slice"/>':'<text x="216" y="107" font-size="12" text-anchor="middle" fill="#b59a8c">ваше эбру</text>';
 if(s.garland){h+='<path d="M0,10Q50,44 100,14Q150,48 200,14Q250,48 300,14Q350,44 400,10" fill="none" stroke="#1f5c43" stroke-width="3"/>';for(var i=1;i<20;i++){var x=i*20,y=14+Math.abs(Math.sin(i*Math.PI/5))*17;h+='<ellipse cx="'+x+'" cy="'+(y+7)+'" rx="4" ry="6.5" fill="'+['#ff5f6d','#ffd23f','#4fd1ff','#7dff9a','#c48bff'][i%5]+'"/>'}}
 h+='<rect x="320" y="200" width="14" height="26" fill="#6b4a38"/><path d="M327,70L362,125H344L376,170H354L388,210H266L300,170H278L310,125H292Z" fill="#2e7355"/>';
 if(s.tree)h+='<path d="M327,52l5,12 13,1-10,9 3,13-11-7-11,7 3-13-10-9 13-1Z" fill="#ffd36b"/>'+[[318,112,'#ff5f6d'],[340,145,'#ffd23f'],[305,160,'#4fd1ff'],[352,190,'#c48bff'],[300,195,'#ff9f4a'],[330,178,'#fff']].map(function(b){return'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="7" fill="'+b[2]+'"/>'}).join('');
 if(s.ball)h+='<circle cx="210" cy="222" r="17" fill="#d9435c"/><rect x="204" y="201" width="12" height="7" fill="#f3c453"/><circle cx="204" cy="216" r="5" fill="#fff" opacity=".6"/>';
 h+='<path d="M44,205h60l-8,35H52Z" fill="#9b7bd4"/><path d="M60,205L48,170M74,205V162M88,205L102,172" stroke="#7a553f" stroke-width="5"/><circle cx="47" cy="168" r="6" fill="#e8668a"/><circle cx="74" cy="160" r="6" fill="#6cc5d9"/><circle cx="103" cy="170" r="6" fill="#f6c453"/>';
 return h+'</svg>'}
function open(){var old=document.getElementById('sq-d');if(old)old.remove();var s=load(),all=count(s)===TASKS.length,d=document.createElement('div');d.id='sq-d';d.className='ym-hide-content';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
 d.innerHTML='<div class="in"><h2>'+(all?'🎉 Ваша студия готова к празднику!':'Помогите украсить студию к Новому году')+'</h2>'+room(s)+'<ul>'+TASKS.map(function(t){var ok=s[t[0]];return'<li class="'+(ok?'ok':'')+'"><b>'+(ok?'✅':t[1])+'</b><span>'+t[2]+'</span>'+(!ok&&t[3]?'<a class="b" data-t="'+t[0]+'" href="'+t[3]+'">'+t[4]+'</a>':'')+'</li>'}).join('')+'</ul>'+(all?'<a class="b big" href="/#contact">Приходите посмотреть на настоящую: записаться</a>':'')+'<a class="b big" style="background:#a65b45" href="/stena/">📌 Стена студии: что оставили гости</a><button type="button" class="x">Закрыть</button></div>';
 document.body.appendChild(d);goal('quest_open');
 function shut(){d.remove()}d.querySelector('.x').onclick=shut;d.onclick=function(e){if(e.target===d)shut();var a=e.target.closest('a');if(!a)return;shut();if(a.dataset.t==='garland'&&home){e.preventDefault();scrollTo({top:0,behavior:'smooth'});if(window.dropGarland)window.dropGarland();else done('garland')}}}
window.Studio={done:done,open:open};
if(!load().visit){var s=load();s.visit=1;save(s)}draw();
if(home){
 if(/[?&]quest=garland/.test(location.search))setTimeout(function(){window.dropGarland?window.dropGarland():done('garland')},1200);
 var nyo=document.getElementById('nyo');if(nyo){var chk=function(){if(nyo.children.length>=5&&!load().tree)done('tree')};new MutationObserver(chk).observe(nyo,{childList:true});chk()}
}
/* шар на странице цен */
if(path.indexOf('/ceny')===0&&!load().ball){var shown=false,show=function(){if(shown||scrollY<Math.min(500,(document.documentElement.scrollHeight-innerHeight)*.4))return;shown=true;removeEventListener('scroll',show);
 var b=document.createElement('button');b.type='button';b.id='sq-ball';b.setAttribute('aria-label','Ёлочный шар. Поднять');b.innerHTML='<svg viewBox="-30 -34 60 64" width="64" height="64"><rect x="-8" y="-30" width="16" height="9" rx="2" fill="#f3c453"/><circle r="24" fill="#d9435c"/><path d="M-23,-5Q0,8 23,-5" stroke="#ffe3ad" stroke-width="5" fill="none"/><circle cx="-9" cy="-10" r="6" fill="#fff" opacity=".7"/></svg>';b.onclick=function(){b.remove();done('ball')};document.body.appendChild(b)};addEventListener('scroll',show,{passive:true});setTimeout(function(){if(document.documentElement.scrollHeight<innerHeight+300){shown=false;scrollY;show()}},3000)}
/* работы из эбру и песка попадают на стену и на окно */
var kind=path.indexOf('/ebru')>-1?'ebru':path.indexOf('/pesok')>-1?'sand':null;
if(kind)new MutationObserver(function(l){l.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1||!n.matches('.sheet'))return;var img=n.querySelector('img');if(!img)return;
 function keep(){var c=document.createElement('canvas');c.width=240;c.height=Math.round(240*img.naturalHeight/img.naturalWidth)||180;var u=1;try{c.getContext('2d').drawImage(img,0,0,c.width,c.height);u=c.toDataURL('image/jpeg',.75)}catch(e){}var s=load();if(s[kind]){s[kind]=u;save(s)}else done(kind,u)}
 img.complete&&img.naturalWidth?keep():img.addEventListener('load',keep,{once:true})})})}).observe(document.body,{childList:true});
})();
