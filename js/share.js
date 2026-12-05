/* Готовый пост к рисунку: текст с призывом и ссылкой, отправка в соцсети.
   Картинка никуда не загружается без действия самого человека. */
(function(){
  var SITE='https://studio.dvoretckaya.ru/';
  function link(p,hash,c){return SITE+p+'?utm_source=share&utm_medium=social&utm_campaign='+c+hash}
  var KIND={
    ebru:{url:link('napravleniya/ebru/','#play','ebru'),title:'Попробуйте эбру онлайн',
      text:'🎨 Смотрите, какое эбру у меня получилось!\n\nЭто рисование на воде, и попробовать можно прямо в телефоне: капаете краску, тянете узоры иглой, закручиваете вихри. Очень затягивает ✨\n\nПопробуйте сами и покажите, что получилось у вас 👇',tags:'#эбру #эбруонлайн #Раменское'},
    pesok:{url:link('napravleniya/pesok/','#play','pesok'),title:'Порисуйте песком онлайн',
      text:'✨ Моя картина из песка!\n\nСветовой стол прямо в телефоне: рисуешь пальцем и ладонью, сыплешь песок, и получается настоящее волшебство.\n\nПопробуйте сами и покажите свою картину 👇',tags:'#рисованиепеском #Раменское'},
    elka:{url:link('','#newyear','elka'),title:'Нарядите ёлку онлайн',
      text:'🎄 А вот и моя новогодняя ёлка!\n\nСами развесили игрушки, зажгли огни и сделали открытку. Новогоднее настроение обеспечено ❄️\n\nНарядите свою и покажите нам 👇',tags:'#НовыйГод #нарядиёлку #Раменское'}
  };
  var path=location.pathname,kind=path.indexOf('/ebru')>-1?'ebru':path.indexOf('/pesok')>-1?'pesok':'elka',K=KIND[kind];
  var css=document.createElement('style');
  css.textContent='.sheet,.nyd{background:rgba(24,16,34,.97)!important;z-index:2147483000!important;overflow:auto;justify-content:flex-start!important}.sheet>:first-child{margin-top:auto}.sheet>:last-child{margin-bottom:auto}.sheet>*{flex:none}.sheet img,.nyd img{max-height:42vh!important}'+
    '.shp{width:100%;max-width:420px;display:flex;flex-direction:column;gap:8px;color:#fff;text-align:center;flex:none}.shp textarea{width:100%;min-height:170px;border-radius:14px;padding:12px;font:15px/1.45 system-ui,sans-serif;color:#222;background:#fff}'+
    '.shp .r{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.shp .r>*{min-height:46px;display:inline-flex;align-items:center;border:0;border-radius:999px;padding:0 18px;font-weight:700;cursor:pointer;background:#fff;color:#7d4458}'+
    '.shp .main{background:#ffd36b;color:#3d2410;width:100%;justify-content:center}.shp .cp,.shp .r>.wl{width:100%;justify-content:center}.shp .r>.wl{background:#a65b45;color:#fff}.shp .r>.vk,.shp .r>.tg{flex:1;justify-content:center}.shp .r>.vk{background:#0077ff;color:#fff}.shp .r>.tg{background:#229ed9;color:#fff}.shp small{opacity:.9}';
  document.head.appendChild(css);
  function goal(n){try{if(window.ym&&window.YM_ID)ym(window.YM_ID,'reachGoal',n,{kind:kind})}catch(e){}}
  function copy(t,ta){function old(){ta.select();try{return document.execCommand('copy')}catch(e){return false}}
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){return true},old);return Promise.resolve(old())}
  function toFile(u){var p=u.split(','),b=atob(p[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);var m=p[0].slice(5,p[0].indexOf(';'));return new File([a],'moya-rabota.'+(m==='image/png'?'png':'jpg'),{type:m})}
  function enhance(d){
    var img=d.querySelector('img');if(!img||img.src.indexOf('data:image')!==0||d.querySelector('.shp'))return;
    var box=document.createElement('div');box.className='shp';
    box.innerHTML='<b>Ваш пост готов. Текст можно поменять:</b><textarea aria-label="Текст поста"></textarea><div class="r"><button type="button" class="main">📤 Поделиться картинкой и текстом</button><button type="button" class="cp">📋 Скопировать текст</button><a class="vk" target="_blank" rel="noopener">ВКонтакте</a><a class="tg" target="_blank" rel="noopener">Telegram</a></div><small aria-live="polite">Для ВКонтакте и Telegram: сохраните картинку, прикрепите её к посту и вставьте скопированный текст.</small>';
    var ta=box.querySelector('textarea'),note=box.querySelector('small'),main=box.querySelector('.main');
    ta.value=K.text+'\n'+K.url+'\n\n'+K.tags;
    var file=null;try{file=toFile(img.src)}catch(e){}
    if(!(file&&navigator.canShare&&navigator.canShare({files:[file]})))main.remove();
    else main.onclick=function(){var t=ta.value;copy(t,ta);goal('share_native');navigator.share({files:[file],text:t}).then(function(){note.textContent='Готово! Если приложение не подставило текст, вставьте его: он уже скопирован.'},function(){})};
    box.querySelector('.cp').onclick=function(){goal('share_copy');copy(ta.value,ta).then(function(ok){note.textContent=ok?'Текст скопирован ✓ Вставьте его в пост.':'Выделите текст и скопируйте вручную.'})};
    function save(){var l=document.createElement('a');l.href=img.src;l.download=file?file.name:'moya-rabota.jpg';document.body.appendChild(l);l.click();l.remove()}
    function go(sel,make,name){var a=box.querySelector(sel);function set(){a.href=make()}set();ta.addEventListener('input',set);a.addEventListener('click',function(){save();copy(ta.value,ta);goal(name);note.textContent='Картинка скачана, текст скопирован. Прикрепите картинку и вставьте текст.'})}
    var phone=window.matchMedia('(pointer:coarse)').matches,can=box.contains(main);
    if(phone){box.querySelector('.vk').remove();box.querySelector('.tg').remove();
      if(can){main.textContent='📤 Отправить картинку с постом';note.textContent='Нажмите жёлтую кнопку и выберите Telegram, ВКонтакте или другое приложение: картинка уйдёт вместе с постом.'}
      else note.textContent='Этот браузер не умеет отправлять картинку. Нажмите на рисунок и удерживайте, чтобы сохранить, затем прикрепите его в Telegram или ВК и вставьте скопированный текст. Или откройте страницу в Chrome или Safari.'}
    else{note.textContent='ВКонтакте и Telegram: картинка скачается сама. Прикрепите её к посту и вставьте скопированный текст.';go('.vk',function(){return 'https://vk.com/share.php?url='+encodeURIComponent(K.url)+'&title='+encodeURIComponent(K.title)+'&comment='+encodeURIComponent(ta.value)},'share_vk');
    go('.tg',function(){return 'https://t.me/share/url?url='+encodeURIComponent(K.url)+'&text='+encodeURIComponent(ta.value.replace(K.url,'').replace(/\n{3,}/g,'\n\n'))},'share_tg')}
    var wl=document.createElement('button');wl.type='button';wl.className='wl';wl.textContent='📌 Повесить на стену студии';wl.onclick=function(){goal('share_wall');try{sessionStorage.setItem('wallImage',img.src);location.href='/stena/'}catch(e){note.textContent='Сохраните картинку и прикрепите её на странице /stena/'}};box.querySelector('.r').appendChild(wl);
    img.parentNode.insertBefore(box,img.nextSibling.nextSibling||null);
  }
  new MutationObserver(function(list){list.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.matches('.sheet,.nyd'))enhance(n.querySelector('.nydi')?n.querySelector('.nydi'):n)})})}).observe(document.body,{childList:true});
})();
