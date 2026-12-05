/* Ёлка побогаче: флажки, бусы, мишура, подарки, снеговик, салют, цвет огней, перезвон.
   Всё рисуется внутри SVG ёлки, поэтому попадает и в открытку. */
(function(){
var sec=document.getElementById('newyear'),svg=document.getElementById('nyt');if(!sec||!svg)return;
var NS='http://www.w3.org/2000/svg',nyo=document.getElementById('nyo'),msg=document.getElementById('nym');
function G(html,front){var g=document.createElementNS(NS,'g');g.innerHTML=html;g.setAttribute('class','nyx');g.setAttribute('display','none');g.setAttribute('pointer-events','none');front?svg.appendChild(g):svg.insertBefore(g,nyo);return g}
function q(a,b,c,t){var u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]}
function half(y){return(y-45)*.4}
var COL=['#ff6b7d','#ffd36b','#6fd3e8','#9be07a','#c3a8ff','#ff9f4a'];
function flags(){var h='';[[[2,22],[70,138],[172,62]],[[398,22],[330,138],[228,62]]].forEach(function(c,s){h+='<path d="M'+c[0]+'Q'+c[1]+' '+c[2]+'" fill="none" stroke="#fff1cf" stroke-width="2"/>';for(var i=0;i<7;i++){var a=q(c[0],c[1],c[2],(i+.25)/7),b=q(c[0],c[1],c[2],(i+.85)/7);h+='<path d="M'+a+'L'+b+'L'+[(a[0]+b[0])/2,(a[1]+b[1])/2+24]+'Z" fill="'+COL[(i+s*3)%6]+'" stroke="#fff" stroke-width="1"/>'}});return h}
function strands(ys,f){return ys.map(function(y,n){var w=half(y),a=[200-w,y+(n%2?-14:12)],c=[200+w,y+(n%2?12:-14)],b=[200,y+38];return f(a,b,c,n)}).join('')}
function beads(){return strands([180,262,345],function(a,b,c,n){var h='',k=14+n*6;for(var i=0;i<=k;i++){var p=q(a,b,c,i/k);h+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4.2" fill="'+(i%2?'#fff4d6':['#ff6b7d','#6fd3e8','#ffd36b'][n])+'"/><circle cx="'+(p[0]-1.3).toFixed(1)+'" cy="'+(p[1]-1.4).toFixed(1)+'" r="1.2" fill="#fff"/>'}return h})}
function tinsel(){return strands([145,225,305,385],function(a,b,c,n){var d='M'+a+'Q'+b+' '+c,col=n%2?'#dfe9ff':'#f5c451';return '<g fill="none" stroke-linecap="round"><path d="'+d+'" stroke="'+col+'" stroke-width="11" stroke-dasharray="1 5" opacity=".9"/><path d="'+d+'" stroke="#fff" stroke-width="6" stroke-dasharray="1 9" opacity=".8"/><path d="'+d+'" stroke="'+col+'" stroke-width="2.5"/></g>'})}
function gift(x,y,w,h,c,r){return '<g transform="translate('+x+' '+y+')"><rect width="'+w+'" height="'+h+'" rx="4" fill="'+c+'"/><rect x="-3" width="'+(w+6)+'" height="10" rx="3" fill="'+c+'" stroke="#0002"/><rect x="'+(w/2-5)+'" width="10" height="'+h+'" fill="'+r+'"/><path d="M'+w/2+',0C'+(w/2-26)+',-4 '+(w/2-16)+',-22 '+w/2+',-3C'+(w/2+16)+',-22 '+(w/2+26)+',-4 '+w/2+',0" fill="'+r+'"/></g>'}
function gifts(){return gift(112,430,48,40,'#d9435c','#ffd36b')+gift(232,424,56,46,'#4fa8d8','#fff')+gift(164,445,34,28,'#9b7bd4','#ffe3ad')+gift(292,444,36,28,'#4cb87a','#ff8fa8')}
var snowman='<g transform="translate(52 420)"><circle cy="26" r="30" fill="#fff"/><circle cy="-14" r="22" fill="#fff"/><circle cy="-47" r="16" fill="#fff"/><path d="M-19,-18L-42,-38M-34,-31L-43,-28M19,-18L40,-40" stroke="#8a5a3a" stroke-width="3" stroke-linecap="round"/><path d="M-17,-33Q0,-24 17,-33L16,-26Q0,-18 -16,-26ZM8,-28L18,-6L8,-3L1,-26Z" fill="#d9435c"/><path d="M-14,-60H14L10,-80H-10Z" fill="#4a5a86"/><rect x="-19" y="-62" width="38" height="5" rx="2" fill="#4a5a86"/><path d="M-6,-50h.1M6,-50h.1M0,-18h.1M0,-7h.1M0,4h.1" stroke="#222" stroke-width="4.5" stroke-linecap="round"/><path d="M0,-45L18,-41L0,-39Z" fill="#f08a3c"/></g>';
function sky(){var h='<path d="M356,150a24,24 0 1 0 26,34a19,19 0 0 1-26-34Z" fill="#ffe9a8"/>';[[30,170,7],[62,225,5],[372,250,6],[22,285,4],[340,105,5],[75,160,4],[368,315,5]].forEach(function(p){var r=p[2];h+='<path d="M'+p[0]+','+(p[1]-r)+'q1,'+(r-1)+' '+r+','+r+'q-'+(r-1)+',1 -'+r+','+r+'q-1,-'+(r-1)+' -'+r+',-'+r+'q'+(r-1)+',-1 '+r+',-'+r+'Z" fill="#fff3c4"/>'});return h}
var DECOR=[['flags','🚩 Флажки',G(flags(),1)],['beads','📿 Бусы',G(beads())],['tinsel','✨ Мишура',G(tinsel())],['gifts','🎁 Подарки',G(gifts(),1)],['snowman','⛄ Снеговик',G(snowman,1)],['sky','🌙 Луна и звёзды',G(sky(),1)]];
function goal(n){try{if(window.ym&&window.YM_ID)ym(window.YM_ID,'reachGoal','elka_decor',{item:n})}catch(e){}}
function set(d,v){v?d[2].removeAttribute('display'):d[2].setAttribute('display','none');d[3].setAttribute('aria-pressed',v)}
function burst(n,fx,fy){var r=svg.getBoundingClientRect();if(window.nyBurst)nyBurst(r.left+r.width*(fx==null?.5:fx),r.top+r.height*(fy==null?.4:fy),n)}
var css=document.createElement('style');
css.textContent='#newyear .nyr.dc{gap:.45rem;margin:.6rem 0}#newyear .nyr.dc button{font-size:.9rem;min-height:44px;padding:0 .85rem}.nydi .nyr{margin:0}#nyfw .fw{transform-box:fill-box;transform-origin:center;animation:nyfw 1.6s ease-out 3 both}@keyframes nyfw{0%{transform:scale(.05);opacity:0}25%{opacity:1}80%{opacity:1}100%{transform:scale(1);opacity:.85}}@media(prefers-reduced-motion:reduce){#nyfw .fw{animation:none}}';
document.head.appendChild(css);
function row(title){var p=document.createElement('p');p.textContent=title;p.style.cssText='margin:.9rem 0 0;font-weight:700;color:#ffe3ad';var d=document.createElement('div');d.className='nyr dc';return[p,d]}
function btn(box,t,fn){var b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;box.appendChild(b);return b}
var deco=row('Украшения: нажмите, чтобы добавить или убрать'),fun=row('Волшебство');
msg.after(deco[0],deco[1],fun[0],fun[1]);
DECOR.forEach(function(d){d[3]=btn(deco[1],d[1],function(){var v=d[2].getAttribute('display')==='none';set(d,v);if(v){burst(8);goal(d[0])}});d[3].setAttribute('aria-pressed','false')});
/* огни */
var light=document.getElementById('ny-light');function lightsOn(){if(!sec.classList.contains('lit'))light.click()}
var PAL=[null,['#ffd36b','#ffb347'],['#6fd3ff','#e6f7ff'],['#ff7fb0','#c3a8ff'],['#7dffb0','#ffe45e']],pi=0,orig=[].map.call(svg.querySelectorAll('#nyl circle'),function(c){return c.getAttribute('fill')});
function colour(n){pi=n%PAL.length;svg.querySelectorAll('#nyl circle').forEach(function(c,i){c.setAttribute('fill',PAL[pi]?PAL[pi][(i>>1)%2]:orig[i])})}
btn(fun[1],'🌈 Цвет огней',function(){lightsOn();colour(pi+1);goal('lights')});
/* салют */
var fw=null,fwt=null;
function salute(){if(fw)fw.remove();var h='';[[62,72,46,0],[342,62,52,.45],[200,-2,38,.9],[40,235,30,1.3],[362,275,32,.7]].forEach(function(f,n){var c=COL[(n+Math.random()*6|0)%6],r=f[2],s='<g class="fw" style="animation-delay:'+f[3]+'s">';for(var i=0;i<16;i++){var a=i/16*6.2832,C=Math.cos(a),S=Math.sin(a);s+='<path d="M'+(f[0]+C*r*.35).toFixed(1)+','+(f[1]+S*r*.35).toFixed(1)+'L'+(f[0]+C*r*.8).toFixed(1)+','+(f[1]+S*r*.8).toFixed(1)+'" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round"/><circle cx="'+(f[0]+C*r).toFixed(1)+'" cy="'+(f[1]+S*r).toFixed(1)+'" r="2.4" fill="'+c+'"/>'}h+=s+'</g>'});
 fw=G(h,1);fw.id='nyfw';fw.removeAttribute('display');clearTimeout(fwt);fwt=setTimeout(function(){burst(25,.15,.15);burst(25,.85,.12)},500)}
btn(fun[1],'🎆 Салют',function(){salute();goal('salute')});
btn(fun[1],'❄️ Метель',function(){var n=0,t=setInterval(function(){burst(14,Math.random(),Math.random()*.7);if(++n>14)clearInterval(t)},180);goal('snow')});
var ac=null;
function chime(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();[1047,1319,1568,2093,1760,1568,2093,2637].forEach(function(f,i){var t=ac.currentTime+i*.16,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+1)})}catch(e){}}
btn(fun[1],'🔔 Перезвон',function(){chime();burst(20,.5,.1);goal('chime')});
btn(fun[1],'🧹 Убрать всё',function(){nyo.innerHTML='';DECOR.forEach(function(d){set(d,false)});if(fw){fw.remove();fw=null}colour(0);if(sec.classList.contains('lit'))light.click();msg.textContent='Повесьте первую игрушку 🎄'});
/* «Нарядить волшебно»: каждый раз по-новому */
var magic=document.getElementById('ny-magic'),base=magic.onclick;
magic.onclick=function(){base.call(magic);var h=[].map.call(nyo.children,function(g){return g.innerHTML});h.sort(function(){return Math.random()-.5});[].forEach.call(nyo.children,function(g,i){g.innerHTML=h[i]});
 var on=DECOR.map(function(){return Math.random()<.65});on[3]=true;on[Math.random()<.5?1:2]=true;DECOR.forEach(function(d,i){set(d,on[i])});colour(Math.random()*PAL.length|0);salute();chime()};
})();
/* Музыка и режим «всё на одном экране».
   Мелодии играет сам браузер (без аудиофайлов): Jingle Bells (Дж. Пьерпонт, 1857)
   и «В лесу родилась ёлочка» (Л. Бекман, 1905), только инструментально. */
(function(){
var sec=document.getElementById('newyear'),svg=document.getElementById('nyt');if(!sec||!svg)return;
var SONGS={jingle:{n:'🔔 Jingle',beat:.23,m:'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5 G5 G5 F5 D5 C5:4 -:2'},
 elochka:{n:'🌲 Ёлочка',beat:.27,m:'C4 A4 A4 G4 A4 F4 C4 C4 C4 A4 A4 A#4 G4 C5:3 C5 D4 D4 A#4 A#4 A4 G4 F4 F4 A4 A4 G4 A4 F4:3 -:3'}};
var SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
var ac=null,out=null,timer=null,now=null,last='jingle';
function tone(f,t,len,vol,type){var o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.05)}
function stop(){clearTimeout(timer);timer=null;now=null;if(out){out.disconnect();out=null}mark()}
function play(id){stop();try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){return}
 now=last=id;out=ac.createGain();out.gain.value=1;out.connect(ac.destination);var s=SONGS[id],start=ac.currentTime+.08;
 (function loop(){var t=start;s.m.split(' ').forEach(function(x,i){var p=x.split(':'),d=(+p[1]||1)*s.beat;if(p[0]!=='-'){var n=p[0],midi=12*(+n.slice(-1)+1)+SEMI[n[0]]+(n[1]==='#'?1:0),f=440*Math.pow(2,(midi-69)/12);tone(f,t,d*1.5+.18,.13,'triangle');tone(f*2,t,d*.9+.1,.045,'sine');tone(f*3.01,t,.18,.018,'sine');if(i%4===0)tone(f/4,t,d*2,.05,'sine')}t+=d});
   timer=setTimeout(function(){start=t;loop()},(t-ac.currentTime-.3)*1000)})();
 mark();try{if(window.ym&&window.YM_ID)ym(window.YM_ID,'reachGoal','elka_music',{song:id})}catch(e){}}
document.addEventListener('visibilitychange',function(){if(document.hidden)stop()});

var css=document.createElement('style');
css.textContent='#newyear.fit{box-sizing:border-box;height:calc(100vh - var(--hh,70px));height:calc(100svh - var(--hh,70px));min-height:520px;padding:.4rem .5rem .6rem;display:flex;flex-direction:column;scroll-margin-top:var(--hh,70px)}'+
'.fit .nyw{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;gap:.35rem}.fit h2.section-title{font-size:clamp(1.15rem,3.6vh,2rem);margin:0;line-height:1.2}'+
'.fit .nys{flex:1;min-height:0;max-width:none;width:100%;margin:0}.fit #nyt{display:block;width:100%;height:100%}.fit #nym{margin:0;font-size:.82rem;line-height:1.2;min-height:1.2em}'+
'.nytabs,.nybar{display:flex;gap:.3rem;justify-content:center;flex:none}.nytabs button{flex:1;max-width:9rem;min-height:36px;border:0;border-radius:12px 12px 0 0;background:#ffffff1f;color:#fdf1d8;font-weight:700;font-size:.7rem;white-space:nowrap;padding:0 .15rem;cursor:pointer}@media(max-width:420px){.nytabs button{font-size:.66rem;letter-spacing:-.01em}#newyear.fit .nybar button{font-size:.62rem;letter-spacing:-.02em}}.nytabs button[aria-selected=true]{background:#ffe3ad;color:#4a2a3a}'+
'.nypan{flex:none;margin-top:-.35rem;background:#ffffff14;border-radius:0 0 14px 14px;border-top:2px solid #ffe3ad}#newyear.fit .nypan>div{display:flex;flex-wrap:nowrap;gap:.4rem;overflow-x:auto;margin:0;padding:7px;height:62px;box-sizing:border-box;align-items:center;justify-content:safe center;scrollbar-width:thin;-webkit-overflow-scrolling:touch}#newyear.fit .nypan>div[hidden]{display:none}'+
'#newyear.fit .nypan>div>*{flex:none;white-space:nowrap}#newyear.fit .nypan button,#newyear.fit .nypan a{min-height:46px}#newyear.fit #nyk button{width:46px;height:46px;min-width:46px;padding:5px}.nypan a{display:inline-flex;align-items:center;border-radius:999px;background:#fff;color:#7d4458;font-weight:700;padding:0 .9rem;font-size:.9rem}'+
'#newyear.fit .nybar{margin:0;flex-wrap:nowrap}#newyear.fit .nybar button{flex:1;min-width:0;max-width:9rem;min-height:52px;padding:2px;border-radius:14px;font-size:.72rem;line-height:1.15}.nybar button i{display:block;font-style:normal;font-size:1.25rem}'+
'body.ny-play .ny-away{opacity:0!important;pointer-events:none!important}';
document.head.appendChild(css);
var w=sec.querySelector('.nyw'),h2=w.querySelector('h2'),intro=w.querySelector('.nyp'),toys=document.getElementById('nyk'),stage=sec.querySelector('.nys'),msg=document.getElementById('nym'),rows=w.querySelectorAll('.nyr.dc'),deco=rows[0],fun=rows[1],bar=document.getElementById('ny-light').parentNode,link=w.querySelector('.nyl');
if(!deco||!fun)return;
[].slice.call(w.children).forEach(function(c){if(c.tagName==='P'&&c!==msg&&c!==link&&c!==intro)c.remove()});
if(intro)intro.remove();
var music=document.createElement('div');music.className='nyr dc';
function btn(box,t,fn){var b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;box.appendChild(b);return b}
var sb={};Object.keys(SONGS).forEach(function(k){sb[k]=btn(music,SONGS[k].n,function(){now===k?stop():play(k)})});btn(music,'⏹ Тишина',stop);
if(link){var a=link.querySelector('a');if(a){a.textContent='🎨 Эбру онлайн';fun.appendChild(a)}link.remove()}
var tabs=document.createElement('div');tabs.className='nytabs';tabs.setAttribute('role','tablist');var pan=document.createElement('div');pan.className='nypan';
[['🎄 Игрушки',toys],['🎀 Украшения',deco],['✨ Чудеса',fun],['🎵 Музыка',music]].forEach(function(t,i){pan.appendChild(t[1]);t[1].hidden=!!i;var b=btn(tabs,t[0],function(){[].forEach.call(pan.children,function(c){c.hidden=c!==t[1]});[].forEach.call(tabs.children,function(y){y.setAttribute('aria-selected',y===b)})});b.setAttribute('role','tab');b.setAttribute('aria-selected',!i)});
bar.className='nyr nybar';
function face(b,icon,text){b.innerHTML='<i>'+icon+'</i>'+text}
var light=document.getElementById('ny-light'),oldL=light.onclick;
function lf(){face(light,'💡',sec.classList.contains('lit')?'Горят':'Огни')}
new MutationObserver(lf).observe(sec,{attributes:true,attributeFilter:['class']});light.onclick=function(){oldL.call(light);lf()};
new MutationObserver(function(){if(!light.querySelector('i'))lf()}).observe(light,{childList:true});lf();
face(document.getElementById('ny-magic'),'✨','Волшебно');face(document.getElementById('ny-undo'),'↩','Отменить');face(document.getElementById('ny-card'),'💌','Открытка');
var mb=document.createElement('button');mb.type='button';mb.id='ny-music';bar.insertBefore(mb,document.getElementById('ny-undo'));mb.onclick=function(){now?stop():play(last)};
function mark(){if(mb){face(mb,now?'⏸':'🎵',now?'Стоп':'Музыка');mb.setAttribute('aria-pressed',!!now)}Object.keys(sb||{}).forEach(function(k){sb[k].setAttribute('aria-pressed',now===k)})}
mark();
[h2,stage,msg,tabs,pan,bar].forEach(function(e){w.appendChild(e)});
sec.classList.add('fit');if(!document.getElementById('nyo').children.length)msg.textContent='Листайте игрушки ↔ и касайтесь веток 🎄';
function head(){var h=document.querySelector('header');sec.style.setProperty('--hh',(h?h.offsetHeight:0)+'px')}
head();addEventListener('resize',head);addEventListener('scroll',head,{passive:true});
/* пока ёлка на экране, плавающие кнопки не закрывают управление */
if('IntersectionObserver' in window)new IntersectionObserver(function(e){var on=e[0].intersectionRatio>.6;if(on)[].forEach.call(document.querySelectorAll('body *'),function(n){if(sec.contains(n)||n.closest('header,.nyd'))return;var s=getComputedStyle(n);if(s.position!=='fixed')return;var r=n.getBoundingClientRect();if(r.width&&r.width<320&&r.height<400&&r.top>innerHeight*.35)n.classList.add('ny-away')});document.body.classList.toggle('ny-play',on)},{threshold:[0,.6,.9]}).observe(sec);
})();
