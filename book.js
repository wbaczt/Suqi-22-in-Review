"use strict";
let bookKey='all',bookList=[],query='',activePost='',storyList=[],storyBack='returnBook',photoIndex=0,slideTimer=0,playing=false;
const featured=['o13','o12','o14','n13','o26','o27','n39','n44','n45'];
const crops={make:[9,6],campus:[50,3],choice:[90,6],race:[9,44],trip:[90,44],paper:[50,95],days:[7,85],cake:[50,44],friends:[90,86]};
function banner(p,content,cls=''){
 const [left,top]=crops[p.id];
 return '<div class="scene '+cls+'" style="--lx:'+left+'%;--ly:'+top+'%">'+content+'</div>'
}
function atDoor(id){return near()?.id===id}
function openPlace(id){
 if(!atDoor(id))return;
 stopAuto();
 if(id==='cake')return bakery();
 const p=place(id),n=posts.filter(s=>s.zone===id).length;
 if(id==='days'&&state.mission&&state.ducks.length===3){
  state.mission=false;state.ducks=[];save();
  win('days','三只都到了。这回它们一路跟到了池塘，没跟别人跑。');return
 }
 const lead=post(p.lead);
 const primary=(id==='days'&&state.mission?'继续找小鸭':p.game);
 const extra=id==='paper'?btn('press',icon('book')+' 翻阅《这回，测你》','key soft')+btn('night','夜班增刊 · 小城动工了','link'):btn('lead:'+p.lead,icon('mail')+' '+esc(lead.title),'key soft')+btn('album:'+id,'翻看这里的 '+n+' 条回忆','link');
 show('room',p.name,'<div class="room">'+banner(p,'<div><span class="kicker">2026 / '+p.tag+'</span><h2>'+p.name+'</h2></div>')+
 '<section class="intro"><div class="eyebrow">'+(has(id)?'✓ 已盖章 · 可以再玩一次':'本站邮戳 · '+p.stamp)+'</div><p>'+p.blurb+'</p><div class="choices">'+btn('game:'+id,primary,'key primary')+extra+'</div></section></div>','','','flush')
}
function bakery(){
 if(!atDoor('cake'))return;
 const n=state.stamps.length,full=allStamped();
 const slots=townStops.map(p=>'<span class="'+(has(p.id)?'ink':'')+'" title="'+p.name+'">'+(has(p.id)?p.stamp:'•')+'</span>').join('');
 const ask=!n?'「你来得正好……烟花还差八枚邮戳才能点亮，能帮我跑一趟吗？」':full?'「八枚，一枚不差。蜡烛已经点上了，今晚的烟花就等你来点亮啦。」':'「这趟跑得真快！还差 '+(8-n)+' 枚邮戳。蛋糕给你留着，回来一起吹蜡烛吧。」';
 const copy=full?'和我一起吹灭蜡烛，看烟花，拆开我写给朋友们的信。':'去城里另外 8 个地方各玩一次小游戏，拿到邮戳。集齐后回蛋糕店按 F，就能看烟花和年终总结。';
 const controls=full?btn('wish',state.blown?'再看一次烟花':'许愿，点亮烟花','key primary')+(state.blown?btn('letter','重读年终总结','key soft'):''):btn('setout',n?'继续集邮戳':'出发，去集邮戳','key primary')+btn('map',icon('map')+' 查看全城地图','key soft');
 show('room','生日蛋糕店','<div class="room bakery">'+banner(place('cake'),'<div><span class="kicker">22ND BIRTHDAY</span><h2>生日蛋糕店</h2></div>')+
 '<section class="intro"><div class="eyebrow">蛋糕店店长　/　'+(full?'烟花已就绪':'生日委托')+'</div><p class="speech">'+ask+'</p><div class="invitation" aria-label="收集邮戳进度"><div><b>烟花入场券</b><b>'+n+' / 8</b></div><div class="slots">'+slots+'</div></div><p class="small">'+copy+'</p><div class="choices">'+controls+'</div></section></div>','','','flush')
}
function mapView(focus=''){
 const main=place(focus);
 const html='<p class="small"><i class="youDot"></i> 蓝点是你，绿标已盖章。'+(state.mission?'黄问号是走散的小鸭。':'到门口按 F 互动。')+'</p>'+
 '<div class="overview"><img src="town.webp" alt="全城地图">'+places.map((p,i)=>'<span class="pin '+(p===main?'focused ':'')+((has(p.id)||p.id==='cake'&&state.blown)?'marked':'')+'" style="left:'+p.x/MW*100+'%;top:'+((p.sy-34)/MH*100)+'%">'+(i+1)+'</span>').join('')+'<span class="you" title="你在这里" style="left:'+hero.x/MW*100+'%;top:'+hero.y/MH*100+'%"></span>'+hiddenDucks().map(d=>'<span class="lost" style="left:'+d.x/MW*100+'%;top:'+d.y/MH*100+'%">?</span>').join('')+'</div>'+
 '<div class="routes">'+places.map((p,i)=>'<div class="station '+(p===main?'focused':'')+'"><b>'+(i+1)+'</b>'+p.name+(has(p.id)?'<i>✓</i>':'')+'</div>').join('')+'</div>'+
 '<div class="row mapFoot">'+btn('close','B　收起地图','key primary')+(main?btn('route:'+main.id,'显示路线'):btn('guide',allStamped()?'显示回店路线':'给我指路'))+(suggestion?btn('unmark','取消指路','link'):'')+'</div>';
 show('map','全城地图',html,'',btn('passport',icon('stamp')+state.stamps.length+' / 8','smallKey'),'mapView')
}
function guideNext(){
 if(state.mission){suggest(hiddenDucks()[0]||place('days'));return}
 const remaining=townStops.filter(p=>!has(p.id)).sort((a,b)=>dist(a,hero)-dist(b,hero));
 const goal=remaining[0]||place('cake');
 if(atDoor(goal.id)){closePane();tip('就在这里，按 F 互动。');return}
 suggest(goal)
}
function passport(){
 const all=allStamped();
 const title=all?'集齐了，回蛋糕店吧！':'还差 '+(8-state.stamps.length)+' 枚，点亮全城烟花';
 show('passport','发条护照','<h2>'+title+'</h2><p class="small">每处小游戏可收一枚邮戳。集齐 8 枚，回中央蛋糕店按 F 看烟花和年终总结。</p><div class="sealGrid">'+
 townStops.map((pl,i)=>'<div class="sealBox '+(has(pl.id)?'got':'')+'"><span class="seal" style="--rot:'+((i*37%15)-7)+'deg">'+(has(pl.id)?pl.stamp:'·')+'</span><b>'+pl.name+'</b></div>').join('')+'</div><p class="small">已读 '+state.checked.length+' / '+posts.length+'　·　街角来信 '+state.bonus.length+' / 3</p><div class="row">'+btn('guide',all?'显示回店路线':'下一站怎么走','key primary')+btn('map','全城地图')+btn('ticket:passport','保存纪念票','key soft')+'</div>')
}
function help(){
 show('help','给发条鸭的送信指南','<div class="guide"><img src="duck.webp" alt="戴飞行镜的发条鸭"><div class="eyebrow">2026 · 22 岁生日特辑</div><h2>今晚，谁来点亮烟花？</h2><p>先在中央蛋糕店门口按 F，听听店长要委托你做什么。</p></div><dl><dt>走路</dt><dd>WASD、方向键或十字键移动，也能点街道走。拖动看远处，点准星回到鸭鸭身边。</dd><dt>互动</dt><dd>走到门口或靠近物品，按 F 进门、拾信或招呼小鸭。</dd><dt>找路</dt><dd>按 B 打开或收起地图。遇到岔路看不懂，可以点「给我指路」，自己沿金色虚线走。</dd><dt>集章</dt><dd>8 个地方，8 枚邮戳。集齐后回蛋糕店看烟花和年终总结。</dd><dt>阅读</dt><dd>R 打开回忆册。河岸边的地下报社里有一本年度特刊，按左右键翻页。</dd></dl><div class="row">'+btn('close','继续逛','key primary')+btn('map','看地图')+'</div>')
}
function settings(){
 show('settings','天气与换装','<div class="eyebrow">发条小城 · 控制台</div><h2>换个天气出门吧。</h2><p class="small">点选后立即回到街上看效果。</p><h3>街景</h3><div class="row">'+['萤火微光','梧桐骤雨','冬夜飘雪'].map((w,i)=>btn('weather:'+i,w,'key '+(state.weather===i?'primary':''))).join('')+'</div><h3>邮差的围巾</h3><div class="row">'+['番茄','湖绿','紫藤','奶油'].map((w,i)=>btn('scarf:'+i,'<i class="swatch" style="background:'+scarves[i][0]+'"></i>'+w,'key '+(state.scarf===i?'primary':''))).join('')+'</div><div class="divider"></div><p class="small">'+(durable?'邮戳、收藏和位置自动保存在当前浏览器。':'浏览器限制了本地保存，进度只保留到关页。')+'<br>'+sourceStatus()+'</p>'+btn('reset','重新开始','mini')+' '+btn('help',icon('help')+' 玩法指南','link'))
}
function album(key='all',keep=false){
 stopAuto();if(!keep)query='';bookKey=key;
 const p=place(key);
 const n=posts.filter(s=>mediaFor(s).length).length;
 show('album',p?.name||'回忆册','<div class="bookbox"><div class="finder"><input type="search" id="search" value="'+esc(query)+'" placeholder="搜日期、地点或一句话" aria-label="搜索回忆"><div class="row filters">'+[['all','全部 '+posts.length],['fav','收藏 '+state.fav.length],['media','影像 '+n],...(p?[[p.id,p.tag]]:[])].map(([id,label])=>btn('album:'+id,label,'chip '+(key===id?'chosen':''))).join('')+'</div></div><div id="entries"></div></div>',p?'place:'+key:'',btn('shuffle','抽一封','smallKey')+btn('auto','自动翻','smallKey'),'flush');
 $('#search').oninput=e=>{query=e.target.value;listEntries()};listEntries()
}
function listEntries(){
 const q=query.toLowerCase().replace(/[\s.\-/年月日]/g,'');
 const items=posts.filter(p=>(bookKey==='all'||(bookKey==='fav'&&state.fav.includes(p.id))||(bookKey==='media'&&mediaFor(p).length)||bookKey===p.zone)&&[p.day,p.title,p.text,place(p.zone).name,place(p.zone).tag].join(' ').toLowerCase().replace(/[\s.\-/年月日]/g,'').includes(q));
 bookList=items.map(p=>p.id);
 $('#entries').innerHTML=items.length?items.map(p=>btn('post:'+p.id,(p.media.length?'<img class="thumb" alt="" loading="lazy" decoding="async" src="'+esc(p.media[0][4])+'">':'')+'<time>'+displayDay(p)+'</time><span>'+esc(p.title)+'</span><small>'+place(p.zone).name+'</small>'+(state.fav.includes(p.id)?icon('star'):mediaFor(p).length?icon('camera'):state.checked.includes(p.id)?'<i>✓</i>':icon('mail')),'entry')).join(''):'<p class="none">'+(query?'没有找到，试试其他关键词。':bookKey==='fav'?'点故事右上角的星星，就能在这里再见。':'这一组还没有照片。')+'</p>'
}
function openStory(id,list,back){
 stopAuto();storyList=list.slice();storyBack=back;story(id)
}
function shufflePost(){
 const unread=posts.filter(p=>!state.checked.includes(p.id));let pool=unread.length?unread:posts.filter(p=>p.id!==activePost);
 openStory(pick(pool).id,posts.map(p=>p.id),'album')
}
function story(id){
 activePost=id;let p=post(id),group=place(p.zone);add(state.checked,id);photoIndex=0;
 const file=mediaFor(p).length,idx=storyList.indexOf(id);
 let related={o13:['n22','九月来了三只'],n22:['n46','十二月还有'],n46:['o13','回到第一只小鸭'],o25:['o26','十五天以后'],n13:['n39','后来蜜雪开到了学校'],o14:['n01','看两天前的鱼头'],o26:['n24','第二天去了哪儿？'],o27:['o28','第二天的金鸡湖'],n16:['n20','下一站烟台']}[id];
 const toolbar=btn('ticket:story','票根','smallKey')+btn('fav',icon('star'),'x '+(state.fav.includes(id)?'starred':''),'收藏或取消收藏');
 const body='<article class="story '+(file?'withMedia':'')+'">'+(file?'<div id="frame"></div>':'')+
 '<div class="copy"><div class="eyebrow">2026 · '+displayDay(p)+'　/　'+group.name+'</div><h2>'+esc(p.title)+'</h2><p>'+esc(p.text)+'</p>'+
 (related?btn('postLink:'+related[0],related[1],'chip'):'')+
 '</div></article>'+
 '<div class="dock">'+(playing?btn('endauto','暂停自动翻','key'):btn('showMap:'+p.zone,icon('loc')+'看位置','link'))+'<span class="grow"></span><span class="num">'+(idx+1)+' / '+storyList.length+'</span>'+(storyList.length>1?btn('turn:-1','上一条')+btn('turn:1',playing&&idx===storyList.length-1?'回相册':'下一条','key primary'):btn('album','回忆册','key primary'))+'</div>';
 show('story',group.tag,body,storyBack,toolbar,'flush');
 if(file)showFrame(0);
 if(playing){
  let last=performance.now(),total=0;const timer=setInterval(()=>{const cur=performance.now(),v=$('#frame video');if(!document.hidden&&!lightbox.open&&(!v||v.paused))total+=Math.min(500,cur-last);last=cur;
  if(total>Math.max(10000,p.text.length*155))turnStory(1)},180);frameStop=()=>clearInterval(timer);
 }
}
function fav(){
 let i=state.fav.indexOf(activePost);if(i>=0)state.fav.splice(i,1);else state.fav.push(activePost);
 save();$('.bar [data-act="fav"]').classList.toggle('starred',i<0);toast(i<0?'已放入收藏':'已从收藏移除')
}
function turnStory(n){
 const i=storyList.indexOf(activePost);
 if(playing&&i+n>=storyList.length){stopAuto();album();return}
 story(storyList[(i+n+storyList.length)%storyList.length])
}
function autoStory(){playing=true;storyList=featured.slice();storyBack='album';story(storyList[0])}
function stopAuto(){playing=false;clearTimeout(slideTimer)}
function nightPage(){
 if(!atDoor('paper'))return;
 show('press','地下报社 · 这回，测你','<div class="eyebrow">地下报社 · 夜班增刊</div><h2>编辑部收到了一条新意见。</h2><blockquote>整体感觉是对的，稍微改一下就行。</blockquote><p>本报讯，原计划在年底发几张照片的王同学，决定加一点点互动。</p><p>截至截稿，已修路两条，开店八家，铺设一条铁路，安排三只小鸭离家出走。唯一没来得及做的，是发朋友圈。</p><p>记者问他，还要再改吗？王同学说，等我忙完就发。</p>'+'<div class="row">'+btn('game:paper','开印！','key primary')+btn('press','读年度特刊')+btn('ticket:paper','领张夜班票')+'</div>','place:paper');
}
function letter(){
 if(!allStamped()||!state.blown||!atDoor('cake'))return;
 stopAuto();
 const trip=state.stamps.map(id=>'<span>'+place(id).name+'</span>').join('');
 const journey='<aside class="journey"><b>今晚的足迹 · 8 枚邮戳</b><div>'+trip+'</div><small>在城里读了 '+state.checked.length+' 段回忆，捡到了 '+state.bonus.length+' 封街角来信。</small></aside>';
 show('letter','年终总结 · 给 22 岁的回信','<article class="letter"><div class="eyebrow">写于 2026 年末</div><h2>去年的那句，再等等。</h2><blockquote>又或许，现在我选择的路径，本身就没有结果。</blockquote><p>去年生日过后写下这句话的时候，我还在纠结，这一年到底是「多劳」还是「多牢」。</p><p>今年终于有些事等到了下文。蝴蝶飞起来了一点。九月在大学城随手拍的那一片湖、一栋楼，后来也等到了一条可以点「接受」的通知。</p><p>可是真把相册翻完，我发现自己还挺想记下另外一些事。小鸭子跟了我一会儿，又跟别人跑了。小梧桐顶下起了大雨，爬山临时改成打台球。还有好几顿饭，好吃到连照片都忘了拍。</p><p>这一年好多次想发条动态。想着等我忙完，等图挑好，等文案再稍微改一下。然后就等到了今天。</p><p><b>好啦，祝我 22 岁生日快乐。今天先发了再说。</b></p><p>谢谢你陪我把这一年走了一遍。下次见面，记得提醒我，菜上齐再拍照。</p><p><b>王苏祁　·　2026 年末</b></p>'+journey+'<div class="row">'+btn('wish','再看一次烟花','key primary')+btn('ticket:letter','留一张纪念票')+'</div></article>','place:cake')
}
function souvenir(kind){
 const storyItem=kind==='story'?post(activePost):null;
 openBig('<canvas id="souvenir" width="1320" height="760" aria-label="22 岁纪念票"></canvas><div class="row"><button class="key primary" data-act="download" data-id="'+(storyItem?.id||kind)+'">保存纪念票 · PNG</button>'+btn('shrink','继续逛','mini')+'</div>');
 const c=$('#souvenir').getContext('2d');
 const ink='#103a37',paper='#fbecc6',red='#ac4027';
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(s,x,y,size,width,color=ink,font='sans-serif',align='left'){
 c.fillStyle=color;c.textAlign=align;do{c.font='bold '+size+'px '+font;size-=2}while(c.measureText(s).width>width&&size>24);c.fillText(s,x,y,width)
 }
 rect(0,0,1320,760,ink);rect(20,20,1280,720,paper);
 c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(42,42,1236,676);
 for(let y=40;y<740;y+=40)for(let x of [20,1300]){c.beginPath();c.arc(x,y,10,0,7);c.fillStyle=ink;c.fill()}
 line('SUQI  /  2026',90,128,42,530,ink,'monospace');line('发条小城 · 纪念票',1225,128,39,540,red,'sans-serif','right');
 rect(90,165,1140,4,ink);line(storyItem?'2026  ·  '+displayDay(storyItem)+'　/　'+place(storyItem.zone).name:'王苏祁　/　22 岁生日特辑',90,253,36,850,red);
 line(storyItem?storyItem.title:kind==='paper'?'夜班结束，准予下班。':'等我忙完就发',86,381,87,824,ink,'serif');
 line(storyItem?'这一条，留作纪念。':'本来想随手发条动态，一不小心，攒到了 22 岁。',92,463,35,820);
 c.imageSmoothingEnabled=false;duck(c,1085,461,10,1,false);
 rect(90,516,1140,3,ink);
 townStops.forEach((p,i)=>{const x=134+i*137;const ok=has(p.id);c.strokeStyle=ok?red:'#aea991';c.lineWidth=5;c.beginPath();c.arc(x,616,52,0,2*Math.PI);c.stroke();line(ok?p.stamp:'·',x,628,34,87,ok?red:'#aea991','serif','center')});
}

