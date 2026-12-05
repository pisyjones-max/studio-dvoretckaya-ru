/* «Эй, гирлянда упала!»: время от времени гирлянда на главной неожиданно срывается,
   каждый раз по-разному. ?garland=1 в адресе ускоряет первое падение (для проверки). */
(function(){
var force=/[?&]garland=1/.test(location.search);
if(new Date()>new Date('2027-01-15T00:00:00+03:00'))return;
if(!force&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var ac=null,timer=null,active=false,skipped=0,lastKind=-1,asked=false;
function rnd(a,b){return(a+Math.random()*(b-a))*1000}
function later(ms){clearTimeout(timer);timer=setTimeout(go,ms)}
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
['pointerdown','keydown'].forEach(function(n){addEventListener(n,audio,{passive:true})});
later(force?rnd(6,10):rnd(20,50));
function busy(){var a=document.activeElement;return document.hidden||document.querySelector('.nyd,.sheet')||document.body.classList.contains('ny-play')||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))}
function goal(n){try{if(window.ym&&window.YM_ID)ym(window.YM_ID,'reachGoal',n)}catch(e){}}
function beep(f,len,vol,type,delay){if(!ac||ac.state!=='running')return;var t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+len)}
function crash(){beep(110,.35,.25,'sawtooth');for(var i=0;i<9;i++)beep(1400+Math.random()*2600,.12+Math.random()*.2,.06,'triangle',Math.random()*.3)}
function flicker(){var o=document.querySelector('#hero svg.garl');if(!o||scrollY>300)return;audio();beep(190,.25,.06,'sawtooth');o.animate([{opacity:1,translate:'0 0'},{opacity:.15},{opacity:1,translate:'0 7px'},{opacity:.2},{opacity:1,translate:'0 -2px'},{opacity:.5},{opacity:1,translate:'0 0'}],{duration:1500,easing:'ease-in-out'})}
function cat(){if(document.getElementById('gl-cat'))return;var b=document.createElement('button');b.type='button';b.id='gl-cat';b.setAttribute('aria-label','Кот стащил игрушку. Погладить');var left=Math.random()<.5;
 b.style.cssText='position:fixed;z-index:880;bottom:'+(24+Math.random()*30|0)+'%;'+(left?'left':'right')+':0;width:104px;height:110px;border:0;background:none;padding:0;cursor:pointer';
 b.innerHTML='<svg viewBox="0 0 104 110" width="104" height="110" style="'+(left?'':'transform:scaleX(-1)')+'"><path d="M8,34L10,4L34,22ZM66,22L88,6L86,40Z" fill="#4a4458"/><ellipse cx="46" cy="50" rx="44" ry="36" fill="#4a4458"/><ellipse cx="30" cy="44" rx="10" ry="12" fill="#ffe27a"/><ellipse cx="64" cy="44" rx="10" ry="12" fill="#ffe27a"/><ellipse cx="33" cy="45" rx="4" ry="9" fill="#17131f"/><ellipse cx="67" cy="45" rx="4" ry="9" fill="#17131f"/><path d="M42,60h10l-5,6Z" fill="#f4a9bd"/><path d="M30,66L2,60M30,72L4,76M64,66L98,60M64,72L96,78" stroke="#fff" stroke-width="1.5"/><path d="M47,70v7" stroke="#d9c7a0" stroke-width="2"/><circle cx="47" cy="92" r="16" fill="#d9435c"/><circle cx="41" cy="86" r="4" fill="#fff" opacity=".7"/></svg>';
 document.body.appendChild(b);var off=(left?-1:1)*110+'px 0';
 b.animate([{translate:off},{translate:(left?-1:1)*38+'px 0',offset:.12},{translate:(left?-1:1)*38+'px 0',offset:.45},{translate:'0 0',offset:.55},{translate:'0 0',offset:.88},{translate:off}],{duration:9000,fill:'forwards'});
 var t=setTimeout(function(){b.remove()},9000);goal('cat_seen');
 b.onclick=function(){clearTimeout(t);audio();beep(720,.18,.1,'triangle');beep(540,.4,.1,'triangle',.16);goal('cat_tap');var m=document.createElement('div');m.textContent='Мяу! Шар я только посмотреть 😼';m.style.cssText='position:fixed;z-index:881;left:50%;top:30%;transform:translateX(-50%);width:max-content;max-width:90%;background:#fffaf3;color:#5a2f40;border-radius:18px;padding:12px 18px;font:700 15px Montserrat,system-ui,sans-serif;box-shadow:0 12px 34px #0006';document.body.appendChild(m);setTimeout(function(){m.remove()},2600);
  b.getAnimations().forEach(function(a){a.cancel()});b.animate([{translate:'0 0'},{translate:'0 -30px'},{translate:off}],{duration:700,fill:'forwards'}).onfinish=function(){b.remove()}}}
window.dropGarland=function(){skipped=0;asked=true;clearTimeout(timer);if(!active)go()};
function go(){
 if(active)return;if(busy()){later(rnd(5,9));return}
 /* не каждый раз падает: иногда только мигнёт, а иногда заглянет кот */
 if(!asked&&!force){var r=Math.random();if(r<.2){flicker();later(rnd(20,50));return}if(r<.38){cat();later(rnd(30,70));return}if(skipped>=2){later(rnd(40,90));return}}
 var wanted=asked;asked=false;active=true;
 /* 0: слева потом справа, 1: справа потом слева, 2: вся разом, 3: только левый край, 4: только правый */
 var kind;do{kind=Math.random()*5|0}while(kind===lastKind);lastKind=kind;var partial=kind>2;
 var css=document.getElementById('gl-css')||document.createElement('style');css.id='gl-css';
 css.textContent='#gl-c{position:fixed;inset:0;width:100%;height:100%;z-index:900;pointer-events:none}.gl-h{position:fixed;z-index:902;width:72px;height:72px;margin:-36px 0 0 -36px;border-radius:50%;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none}.gl-h:active{cursor:grabbing}'+
 '#gl-m{position:fixed;z-index:901;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-1.5deg);width:min(340px,calc(100% - 32px));box-sizing:border-box;background:#fffaf3;color:#5a2f40;border-radius:22px;padding:18px 18px 16px;text-align:center;box-shadow:0 18px 50px #0007;font:500 15px/1.45 Montserrat,system-ui,sans-serif;animation:glin .45s cubic-bezier(.2,1.6,.4,1)}#gl-m b{display:block;font-size:1.35rem;margin-bottom:6px}#gl-m .r{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}#gl-m button{border:0;border-radius:999px;min-height:44px;padding:0 18px;font-weight:700;cursor:pointer;background:#f1e3e6;color:#7d4458}#gl-m button.p{background:#c2828f;color:#fff}@keyframes glin{from{opacity:0;transform:translate(-50%,-30%) scale(.7)}}@keyframes glshake{20%{translate:-9px 5px}40%{translate:8px -4px}60%{translate:-6px 3px}80%{translate:4px -2px}}.gl-shake{animation:glshake .45s}';
 document.head.appendChild(css);
 var away=[].filter.call(document.querySelectorAll('body *'),function(n){if(n.closest('header')||n.id==='ny-snow'||getComputedStyle(n).position!=='fixed')return false;var r=n.getBoundingClientRect();return r.width&&r.width<320&&r.height<400&&r.top>innerHeight*.35});
 away.forEach(function(n){n.style.setProperty('visibility','hidden','important')});
 var orig=document.querySelector('#hero svg.garl');if(orig)orig.style.visibility='hidden';
 var cv=document.createElement('canvas');cv.id='gl-c';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
 var g=cv.getContext('2d'),W,H,dpr,N=36,P=[],seg,hooks;
 function size(){W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;var hd=document.querySelector('header'),y=(hd?Math.max(0,hd.getBoundingClientRect().bottom):0)+16,span=Math.min(W-56,760);hooks=[[(W-span)/2,y],[(W+span)/2,y]];seg=span*1.13/(N-1)}
 size();
 for(var i=0;i<N;i++){var t=i/(N-1),x=hooks[0][0]+(hooks[1][0]-hooks[0][0])*t,y=hooks[0][1]+Math.sin(t*Math.PI)*Math.min(90,W*.17);P.push({x:x,y:y,px:x,py:y})}
 var pin=[0,1],done=false,over=false,t0=performance.now(),hs=[],msg=null,helpT=null;
 var COL=['#ff5f6d','#ffd23f','#4fd1ff','#7dff9a','#c48bff'];
 function card(html){if(msg)msg.remove();msg=document.createElement('div');msg.id='gl-m';msg.setAttribute('role','status');msg.innerHTML=html;document.body.appendChild(msg);return msg}
 function ask(){var TXT=partial?[['Эй, гирлянда отцепилась! 😅','Один край свалился. Повесь обратно: хватай за ✋ и тащи на гвоздик.'],['Ой, краешек отвалился 🙈','Прицепи его обратно на гвоздик.']]:[['Эй, гирлянда упала! 🙈','Повесь обратно: хватай за ✋ и тащи на гвоздик. Сначала один конец, потом второй.'],['Бабах! Гирлянда на полу 💥','Подними и повесь на оба гвоздика.'],['Ну вот, свалилась 🎄','Повесишь обратно? Бери за ✋ и тащи наверх.']],x=TXT[Math.random()*TXT.length|0];
  var m=card('<b>'+x[0]+'</b>'+x[1]+'<div class="r"><button type="button" class="p" data-a>Сейчас повешу!</button><button type="button" data-x>Потом</button></div>');
  m.querySelector('[data-a]').onclick=function(){m.remove();msg=null};m.querySelector('[data-x]').onclick=function(){skipped++;close()};
  helpT=setTimeout(function(){if(done||over)return;var m=card('<b>Не получается?</b>Бывает, дома тоже не с первого раза 😄<div class="r"><button type="button" class="p" data-a>Сам повешу</button><button type="button" data-h>Помогите повесить</button></div>');m.querySelector('[data-a]').onclick=function(){m.remove();msg=null};m.querySelector('[data-h]').onclick=function(){m.remove();msg=null;pin=[0,1];hs.forEach(function(h){h.drag=null});check()}},25000)}
 function close(){if(over)return;over=true;active=false;later(rnd(60,150));clearTimeout(helpT);removeEventListener('resize',onr);[cv,msg].concat(hs.map(function(h){return h.el})).forEach(function(e){if(e)e.remove()});if(orig)orig.style.visibility='';document.body.classList.remove('gl-shake');away.forEach(function(n){n.style.removeProperty('visibility')})}
 function onr(){size()}addEventListener('resize',onr);
 [0,1].forEach(function(n){var el=document.createElement('div');el.className='gl-h';el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',(n?'Правый':'Левый')+' конец гирлянды: нажмите Enter, чтобы повесить');el.hidden=true;document.body.appendChild(el);var h={el:el,drag:null,i:n?N-1:0};hs.push(h);
  el.addEventListener('pointerdown',function(e){if(done)return;e.preventDefault();audio();el.setPointerCapture(e.pointerId);h.drag=[e.clientX,e.clientY];pin[n]=null;if(msg){msg.remove();msg=null}beep(520,.08,.08)});
  el.addEventListener('pointermove',function(e){if(h.drag)h.drag=[e.clientX,e.clientY]});
  function up(){if(!h.drag)return;var d=h.drag,a=hooks[0],b=hooks[1];h.drag=null;var da=Math.hypot(d[0]-a[0],d[1]-a[1]),db=Math.hypot(d[0]-b[0],d[1]-b[1]),k=da<db?0:1,other=pin[1-n];if(Math.min(da,db)<64){if(other===k)k=1-k;if(Math.hypot(d[0]-hooks[k][0],d[1]-hooks[k][1])<64){pin[n]=k;beep(880,.18,.12,'triangle');beep(1320,.25,.1,'triangle',.08);check()}}}
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pin[n]=pin[1-n]===n?1-n:n;check()}})});
 function check(){if(done||pin[0]===null||pin[1]===null)return;done=true;clearTimeout(helpT);hs.forEach(function(h){h.el.hidden=true});goal('garland_fixed');if(window.Studio)Studio.done('garland');
  [1047,1319,1568,2093].forEach(function(f,i){beep(f,.5,.1,'triangle',i*.13)});
  var n=0,iv=setInterval(function(){if(window.nyBurst)nyBurst(W*(.15+Math.random()*.7),H*(.15+Math.random()*.4),18);if(++n>5)clearInterval(iv)},220);
  setTimeout(function(){if(over)return;var OK=['Вот спасибо! Висит 🎉','Красота! Как новенькая ✨','Есть! Держится… пока 😄'];card('<b>'+OK[Math.random()*OK.length|0]+'</b>');setTimeout(close,2800)},900)}
 /* физика верёвки */
 var fallen=false,last=performance.now(),acc=0;
 function drop(n){if(over)return;pin[n]=null;beep(n?240:300,.15,.15,'square')}
 var gap=kind===2?0:700,first=kind===1||kind===4?1:0,when=500,boom=when+(partial?700:gap+900);
 setTimeout(function(){drop(first);if(kind===2)drop(1-first)},when);
 if(!partial&&gap)setTimeout(function(){drop(1-first)},when+gap);
 setTimeout(function(){if(over)return;fallen=true;crash();document.body.classList.add('gl-shake');setTimeout(function(){document.body.classList.remove('gl-shake')},500);if(navigator.vibrate&&ac&&ac.state==='running')try{navigator.vibrate([90,40,60])}catch(e){}hs.forEach(function(h,n){h.el.hidden=pin[n]!==null});goal('garland_fall');if(!partial||wanted||Math.random()<.5)ask();t0=performance.now()},boom);

 function sim(){var floor=H-52,i,p;for(i=0;i<N;i++){p=P[i];var damp=fallen&&!done?.93:.985,vx=(p.x-p.px)*damp,vy=(p.y-p.py)*damp;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.55;if(p.y>floor){p.y=floor;p.px=p.x-vx*.6}if(fallen&&pin[0]===null&&pin[1]===null&&!hs[0].drag&&!hs[1].drag&&p.y>floor-70){var sp=Math.min(W-90,760),tx=(W-sp)/2+sp*i/(N-1);p.x+=(tx-p.x)*.035}p.x=Math.max(10,Math.min(W-10,p.x))}
  for(var it=0;it<28;it++){hold();for(i=0;i<N-1;i++){var a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;if(!done&&fallen&&d<seg)continue;var k=(d-seg)/d*.5;a.x+=dx*k;a.y+=dy*k;b.x-=dx*k;b.y-=dy*k}hold()}}
 function hold(){[0,1].forEach(function(n){var h=hs[n],p=P[h.i],t=h.drag||(pin[n]!==null?hooks[pin[n]]:null);if(t){p.x=t[0];p.y=t[1]}})}
 function paint(now){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  if(fallen&&!done)hooks.forEach(function(h,k){var taken=pin[0]===k||pin[1]===k;if(!taken){var r=22+Math.sin(now/180)*6;g.strokeStyle='#ffd23f';g.lineWidth=3;g.setLineDash([6,5]);g.beginPath();g.arc(h[0],h[1],r,0,7);g.stroke();g.setLineDash([])}g.fillStyle='#6d5a55';g.beginPath();g.arc(h[0],h[1],6,0,7);g.fill();g.fillStyle='#d9cfca';g.beginPath();g.arc(h[0]-2,h[1]-2,2,0,7);g.fill()});
  g.lineJoin=g.lineCap='round';g.strokeStyle='#1f5c43';g.lineWidth=4;g.beginPath();g.moveTo(P[0].x,P[0].y);for(var i=1;i<N;i++)g.lineTo(P[i].x,P[i].y);g.stroke();
  for(i=1;i<N-1;i+=2){var p=P[i],q=P[i+1],a=Math.atan2(q.y-p.y,q.x-p.x),side=pin[0]!==null&&i<N/2||pin[1]!==null&&i>=N/2,on=done||!fallen||side?.75+.25*Math.sin(now/200+i):(Math.random()<.015?.9:.18),c=COL[(i>>1)%5];
   g.save();g.translate(p.x,p.y);g.rotate(a);g.fillStyle='#173f30';g.fillRect(-4,1,8,7);g.globalAlpha=on*.35;g.fillStyle=c;g.beginPath();g.arc(0,17,16,0,7);g.fill();g.globalAlpha=1;g.fillStyle=c;g.beginPath();g.ellipse(0,16,6.5,10,0,0,7);g.fill();g.globalAlpha=1-on;g.fillStyle='#333';g.fill();g.globalAlpha=.8;g.fillStyle='#fff';g.beginPath();g.arc(-2,13,2,0,7);g.fill();g.restore()}
  if(fallen&&!done)hs.forEach(function(h,n){var p=P[h.i];h.el.hidden=pin[n]!==null&&!h.drag;h.el.style.left=p.x+'px';h.el.style.top=p.y+'px';if(pin[n]===null){g.strokeStyle='#fff';g.fillStyle='rgba(194,130,143,.9)';g.lineWidth=3;g.beginPath();g.arc(p.x,p.y,17+(h.drag?4:Math.sin(now/150)*3),0,7);g.fill();g.stroke();g.font='18px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('✋',p.x,p.y+1)}})}
 (function frame(now){if(over)return;now=now||performance.now();acc+=Math.min(100,now-last);last=now;while(acc>16){sim();acc-=16}paint(now);requestAnimationFrame(frame)})();
}
})();
