/* Эбру на одном экране: лоток по центру, инструменты, краски и кнопки всегда под рукой,
   идеи и смешивание открываются поверх. */
(function(){
var sec=document.getElementById('play'),c=document.getElementById('ebru');if(!sec||!c)return;
var wrap=sec.querySelector('.w'),tray=sec.querySelector('.tray'),tools=document.getElementById('tools'),hint=document.getElementById('hint'),pal=document.getElementById('pal'),kit=sec.querySelector('.kit'),list=sec.querySelector('.ideas'),info=document.getElementById('ideaInfo');
if(!kit||!list)return;
var size=kit.querySelector('.sz'),mix=kit.querySelector('.mix'),ideas=list.parentNode,h2=wrap.querySelector('h2');
var act=[].filter.call(wrap.querySelectorAll('.pal'),function(p){return p.textContent.indexOf('Отменить')>-1})[0];
function find(t){return[].filter.call(act.querySelectorAll('button'),function(b){return b.textContent.indexOf(t)>-1})[0]}
var rain=find('Дождь'),undo=find('Отменить'),clear=find('Чистая'),demo=find('Готовый'),paper=find('Перенести');
function el(tag,cls){var e=document.createElement(tag);if(cls)e.className=cls;return e}
function face(b,icon,text){b.innerHTML='<i>'+icon+'</i>'+text}
var css=el('style');
css.textContent='#play.fit{box-sizing:border-box;position:relative;height:calc(100vh - var(--hh,70px));height:calc(100svh - var(--hh,70px));min-height:540px;padding:.35rem .5rem .55rem;scroll-margin-top:var(--hh,70px)!important;display:flex;flex-direction:column;overflow:hidden}'+
'#play.fit>.w{flex:1;min-height:0;width:100%;max-width:760px;margin:0 auto;padding:0;display:flex;flex-direction:column;gap:.35rem;opacity:1;transform:none}'+
'#play.fit h2{margin:0;font-size:clamp(1.05rem,3.2vh,1.8rem);line-height:1.2;text-align:center;flex:none}'+
'#play.fit #hint{margin:0;flex:none;font-size:.76rem!important;line-height:1.25;height:2.5em;overflow:hidden;display:flex;align-items:center;justify-content:center}#hint a{text-decoration:underline;margin-left:.3em}'+
'.eh{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}#play.fit .tray{margin:0;max-width:none;flex:none;box-sizing:border-box}#play.fit .tray canvas{display:block;width:100%;height:auto}'+
'#play.fit #tools{display:grid;grid-template-columns:repeat(6,1fr);gap:.25rem;margin:0;flex:none}#play.fit #tools .t{width:auto;min-width:0;height:50px;padding:0 1px;border-radius:13px;font-size:.66rem;line-height:1.15}#tools .t i,.ebar button i{display:block;font-style:normal;font-size:1.15rem}'+
'#play.fit #pal{flex:none;flex-wrap:nowrap;overflow-x:auto;justify-content:safe center;gap:.45rem;margin:0;padding:6px;-webkit-overflow-scrolling:touch}#play.fit #pal button{flex:none;width:38px;height:38px}'+
'#play.fit .sz{display:flex;align-items:center;gap:.6rem;flex:none;margin:0}#play.fit .sz b{font-size:.74rem;flex:none}#play.fit .sz span{flex:1;min-height:42px;gap:8px}#play.fit .sz input{max-width:none;flex:1;min-width:0;accent-color:#c2828f}#play.fit .sz i{max-width:36px;max-height:36px}'+
'.ebar{display:flex;gap:.3rem;flex:none}.ebar button{flex:1;min-width:0;min-height:52px;padding:2px;border:2px solid #c2828f;border-radius:14px;background:#fff;color:#8e4f66;font-weight:700;font-size:.66rem;line-height:1.15;cursor:pointer}.ebar button.go{background:#c2828f;color:#fff}'+
'.esh{position:absolute;left:0;right:0;bottom:0;max-height:88%;overflow:auto;background:#fffaf7;border-radius:22px 22px 0 0;box-shadow:0 -10px 40px #0005;padding:0 .8rem 1rem;z-index:30;overscroll-behavior:contain}.esh[hidden]{display:none}.esh .x{position:sticky;top:0;z-index:2;display:flex;justify-content:flex-end;padding:.6rem 0 .3rem;background:#fffaf7}.esh .x button{border:0;border-radius:999px;background:#8e4f66;color:#fff;font-weight:700;min-height:40px;padding:0 1.1rem;cursor:pointer}'+
'.esh .quick{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap}.esh h3{margin-top:.8rem!important}.esh .kit{margin:0 auto}.esh .mix{padding:0}.esh .mix summary{list-style:none;text-align:center}#ideaInfo{display:none}'+
'@media(max-width:400px){#play.fit #tools .t{font-size:.57rem;letter-spacing:-.02em}.ebar button{font-size:.6rem}}'+
'body.eb-play .eb-away{opacity:0!important;pointer-events:none!important}';
document.head.appendChild(css);
var holder=el('div','eh');holder.appendChild(tray);
function sheet(){var s=el('div','esh');s.hidden=true;var x=el('div','x'),b=el('button');b.type='button';b.textContent='✕ Закрыть';b.onclick=function(){s.hidden=true};x.appendChild(b);s.appendChild(x);return s}
var si=sheet(),sm=sheet();
var quick=el('div','pal quick');[rain,demo].forEach(function(b){quick.appendChild(b)});
si.appendChild(quick);si.appendChild(ideas);
var after=el('p');after.style.cssText='text-align:center;font-size:.85rem';after.textContent='А на занятии всё это по-настоящему: вода, краски и ваш рисунок на бумаге.';si.appendChild(after);
var mk=el('div','kit');mk.appendChild(mix);mix.open=true;mix.querySelector('summary').onclick=function(e){e.preventDefault()};sm.appendChild(mk);
var bar=el('div','ebar');
function bbtn(icon,text,fn){var b=el('button');b.type='button';face(b,icon,text);b.onclick=fn;bar.appendChild(b);return b}
function open(s){var v=s.hidden;si.hidden=sm.hidden=true;s.hidden=!v;s.scrollTop=0}
bbtn('💡','Идеи',function(){open(si)});bbtn('🧪','Смешать',function(){open(sm)});
face(undo,'↩','Отменить');face(clear,'🫗','Очистить');face(paper,'📄','Готово!');paper.classList.add('go');[undo,clear,paper].forEach(function(b){b.className=b===paper?'go':'';bar.appendChild(b)});
[].forEach.call(tools.children,function(b){var t=b.textContent,i=t.indexOf(' ');face(b,t.slice(0,i),t.slice(i+1))});
[h2,hint,holder,tools,pal,size,bar,si,sm].forEach(function(n){(n===si||n===sm?sec:wrap).appendChild(n)});
[].slice.call(wrap.children).forEach(function(n){if([h2,hint,holder,tools,pal,size,bar].indexOf(n)<0)n.remove()});
size.querySelector('b').textContent='Размер';sec.classList.add('fit');
/* выбор идеи или краски закрывает панель */
list.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;si.hidden=true;hint.innerHTML='<span><b>'+b.textContent+'</b>: тяните иглой или аквабрашем. <a href="/#contact">Прийти на занятие</a></span>'});
[rain,demo].forEach(function(b){b.addEventListener('click',function(){si.hidden=true})});
function took(){sm.hidden=true;pal.scrollLeft=pal.scrollWidth}
mix.querySelector('#mtake').addEventListener('click',took);mix.querySelector('#own').addEventListener('change',took);
c.addEventListener('pointerdown',function(){si.hidden=sm.hidden=true});
function fit(){var h=document.querySelector('header');sec.style.setProperty('--hh',(h?h.offsetHeight:0)+'px');
 var f=tray.offsetWidth-c.offsetWidth,fh=tray.offsetHeight-c.offsetHeight;if(!holder.clientHeight)return;var w=Math.min(holder.clientWidth-f,(holder.clientHeight-fh)*4/3);tray.style.width=Math.floor(w+f)+'px'}
if('ResizeObserver' in window)new ResizeObserver(fit).observe(holder);addEventListener('resize',fit);fit();
if(location.hash==='#play')setTimeout(function(){sec.scrollIntoView()},300);
if('IntersectionObserver' in window)new IntersectionObserver(function(e){var on=e[0].intersectionRatio>.6;if(on)[].forEach.call(document.querySelectorAll('body *'),function(n){if(sec.contains(n)||n.closest('header,.sheet'))return;var s=getComputedStyle(n);if(s.position!=='fixed'||n.id==='snow')return;var r=n.getBoundingClientRect();if(r.width&&r.width<320&&r.height<400&&r.top>innerHeight*.35)n.classList.add('eb-away')});document.body.classList.toggle('eb-play',on)},{threshold:[0,.6,.9]}).observe(sec);
})();
