"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
const btn=(act,word,cls='key',label='')=>'<button type="button" class="'+cls+'" data-act="'+act+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+word+'</button>';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const mix=arr=>{arr=[...arr];for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[j],arr[i]]=[arr[i],arr[j]]}return arr};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const places=[
 {id:'make',name:'机械工坊',tag:'动手与科研',x:324,y:331,sy:246,game:'接通握力计',lead:'n44',stamp:'扳手',hint:'转动导线，点亮握力计',blurb:'为了做握力计，熬了个大夜。通电之前，帮我再查一遍线？'},
 {id:'campus',name:'校园钟楼',tag:'校园内外',x:768,y:332,sy:233,game:'记住亮灯顺序',lead:'n39',stamp:'校钟',hint:'跟着窗口的灯光敲钟',blurb:'学校终于集齐了星、肯、麦、瑞、蜜。钟楼的五扇窗也跟着亮了。'},
 {id:'choice',name:'九月邮局',tag:'升学选择',x:1222,y:332,sy:240,game:'给来信排个序',lead:'o26',stamp:'来信',hint:'把四封信按时间投递',blurb:'笔试那天拍了湖，面试那天拍了楼。后来的两封消息，足足隔了十五天。'},
 {id:'race',name:'蝴蝶机库',tag:'竞赛伙伴',x:343,y:608,sy:491,game:'让蝴蝶飞起来',lead:'o15',stamp:'灵蝶',hint:'拍动双翅，飞过光环',blurb:'五月那只蝴蝶，改到最后终于能从静止起飞。至于飞得够不够远……这次你来试。'},
 {id:'cake',name:'生日蛋糕店',tag:'发条广场',x:768,y:611,sy:504,game:'吹蜡烛',stamp:'蛋糕',hint:'按 F 和店长说话',blurb:'生日烟花将在这里升空。'},
 {id:'trip',name:'山海车站',tag:'山海漫游',x:1224,y:607,sy:490,game:'给火车扳道岔',lead:'o12',stamp:'车票',hint:'依次开往太仓、广州、烟台',blurb:'二月在太仓看小火车，十月去常州听会。要是把今年去过的地方都接成一条线呢？'},
 {id:'days',name:'鸭鸭池塘',tag:'生活碎片',x:437,y:818,sy:744,game:'找回三只小鸭',lead:'o13',stamp:'鸭掌',hint:'把走散的小鸭带回家',blurb:'四月当了一会儿鸭妈妈，九月又遇见三只。现在它们跑进城啦。'},
 {id:'paper',name:'地下报社',tag:'河岸夜班',x:768,y:889,sy:806,game:'给特刊盖章',stamp:'印章',hint:'按 F 进报社',blurb:'「不错，几个问题。」听见这句话，夜班编辑又默默装上了一卷新纸。你来盖章，我来印今年这本《这回，测你》。'},
 {id:'friends',name:'老友食堂',tag:'关于你们',x:1212,y:884,sy:788,game:'翻出一桌好菜',lead:'o27',stamp:'饭碗',hint:'翻牌配对，凑齐一桌菜',blurb:'同学聚餐时总忘记拍全，翻翻记忆里的盘子，今晚谁和你坐一桌？'}
];
const place=id=>places.find(p=>p.id===id),townStops=places.filter(p=>p.id!=='cake');
const posts=window.POSTS, post=id=>posts.find(v=>v.id===id);
const mediaFor=p=>p.media;
const displayDay=p=>p.day.replaceAll('-','.').replace('至','–');
const storage='suqi.geartown.v1.2';let saved={},durable=true;
try{saved=JSON.parse(localStorage.getItem(storage))||{}}catch{durable=false}
const state=Object.assign({x:place("cake").x,y:place("cake").y,stamps:[],checked:[],fav:[],ducks:[],mission:false,weather:0,scarf:0,zoom:1,blown:false,bonus:[],visited:[],issue:1},saved);
state.stamps=[...new Set((Array.isArray(state.stamps)?state.stamps:[]).filter(k=>townStops.some(p=>p.id===k)))];
const has=id=>state.stamps.includes(id), allStamped=()=>townStops.every(p=>has(p.id));
if(!allStamped())state.blown=false;
function save(){try{localStorage.setItem(storage,JSON.stringify(state))}catch{durable=false}}
function add(arr,v){if(!arr.includes(v))arr.push(v);save()}
let audioOn=false,ac,tt,infoTimer,screenName='town',frameStop=null;
const panel=$('#panel'),sheet=$('#sheet'),lightbox=$('#lightbox');
function tick(good=false){
 if(!audioOn)return;
 try{ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended')ac.resume();
 const dur=good?.14:.05,buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),a=buf.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-7*i/a.length);
 const src=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();src.buffer=buf;g.gain.value=.55;filter.type='bandpass';filter.frequency.value=good?2600:1100;filter.Q.value=1.8;src.connect(filter).connect(g).connect(ac.destination);src.start();
 }catch{audioOn=false}
}
function toast(s){let e=$('#toast');(panel.open?panel:document.body).append(e);e.textContent=touch?s.replaceAll('按 F','点 F').replaceAll('按 B','点 B'):s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2400)}
function clearTip(){clearTimeout(infoTimer);let e=$('#info');e.classList.remove('show');e.textContent=''}
function tip(s,ms=2200){let e=$('#info');e.textContent=touch?s.replaceAll('按 F','点 F').replaceAll('按 B','点 B'):s;e.classList.add('show');clearTimeout(infoTimer);infoTimer=setTimeout(clearTip,ms)}
function endPane(){if(frameStop)frameStop();frameStop=null;$('#toast').classList.remove('on');sheet.querySelectorAll('video').forEach(e=>e.pause())}
function closePane(){
 if(screenName==='welcome'){state.intro=true;save()}
 if(lightbox.open){lightbox.close();return}
 endPane();stopAuto();if(panel.open)panel.close();sheet.replaceChildren();screenName='town';refresh();$('#city').focus({preventScroll:true})
}
function show(name,title,html,back='',right='',kind=''){
 clearTip();endPane();halt();screenName=name;
 sheet.innerHTML='<div class="bar">'+(back?btn(back,'返回','back'):'<i class="led"></i>')+'<strong>'+title+'</strong>'+right+btn('close',icon('close'),'x','回到小城')+'</div><div class="inside '+kind+'">'+html+'</div>';
 panel.setAttribute('aria-label',sheet.querySelector('.bar strong').textContent);panel.dataset.scene=name;
 if(touch){
  const walker=document.createTreeWalker(sheet,NodeFilter.SHOW_TEXT)
  let t;while(t=walker.nextNode())if(!t.parentElement.closest('.copy, .letter'))t.nodeValue=t.nodeValue.replaceAll('按 F','点 F').replaceAll('按 B','点 B').replace('或按空格','').replace('按左右键翻页','左右滑动翻页').replace('R 打开回忆册','点右上角的回忆册').replace('WASD、方向键或十字键移动','按住十字键移动，滑动转向').replace('手机点红色 F 键。','')
 }
 if(!panel.open)panel.showModal();
 $('.inside').scrollTop=0;panel.focus({preventScroll:true})
}
function openBig(html){
 $$('video').forEach(e=>e.pause());$('#lightcontent').innerHTML=btn('shrink',icon('close'),'x','退出大图')+html;
 if(!lightbox.open)lightbox.showModal();
}
lightbox.addEventListener('close',()=>$('#lightcontent').replaceChildren());
panel.oncancel=e=>{e.preventDefault();if($('.bar .back'))$('.bar .back').click();else closePane()};
panel.onclick=e=>{if(e.target===panel)closePane()};
lightbox.onclick=e=>{if(e.target===lightbox||e.target.id==='lightcontent')lightbox.close()};
function download(canvas,name){
 const a=document.createElement('a');a.download=name+'.png';a.href=canvas.toDataURL('image/png');a.click();
}
