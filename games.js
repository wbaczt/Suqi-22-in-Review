"use strict";
let currentGame='',G={},onPlay=null;
function startGame(k){
 if(!atDoor(k)||k==='cake'&&!allStamped())return;
 currentGame=k;G={};onPlay=null;
 ({make:circuit,campus:windowsGame,choice:letters,race:flight,trip:train,friends:plates,paper:printing,days:duckQuest,cake:cake})[k]()
}
function gameAction(k,x,el){if(screenName==='game'&&onPlay)onPlay(k,x,el)}
function gameFrame(how,body,footer=''){
 const p=place(currentGame);
 show('game',p.game,'<div class="machine"><div class="kicker">'+p.name+'　/　'+p.stamp+'邮戳</div><p class="how">'+how+'</p>'+body+'<p class="feedback" id="fb" aria-live="polite"></p>'+footer+'</div>','place:'+p.id,btn('again','重玩','smallKey'),'flush')
}
const fb=t=>{if($('#fb'))$('#fb').textContent=t};
function win(k,txt){
 const p=place(k),first=!has(k);add(state.stamps,k);refresh();tick(true);
 const all=allStamped();
 const changes={make:'工坊的齿轮亮起来了。',campus:'回到街上，抬头看钟楼的窗。',choice:'抬头看，有信从邮局飞出来了。',race:'机库外多了几只会飞的蝴蝶。',trip:'小火车开进车站旁的街道了。',friends:'食堂门前飘起了小红心。',paper:'河岸的印刷机亮了。',days:'有只小鸭想陪你接着逛。'};
 if(first&&(!reduced||k==='days'))txt+='</p><p class="eyebrow">'+changes[k];
 if(all)txt+='</p><p class="finHint">回到中央蛋糕店门口，按 F 看烟花和年终总结。';
 show('win',p.name+' · 盖章成功','<div class="win"><span class="bigSeal">'+p.stamp+'</span><div class="eyebrow">'+(first?'收到了新邮戳':'又来玩啦')+'　'+state.stamps.length+' / 8</div><h2>'+(all?'全城烟花准备好了！':p.name+'，打卡！')+'</h2><p>'+txt+'</p><div class="row">'+(p.lead?btn('lead:'+p.lead,icon('mail')+'读这段回忆','key primary'):btn('press','翻阅《这回，测你》','key primary'))+btn('guide',all?'显示回店路线':'下一站怎么走')+btn('close','自己逛')+'</div></div>','place:'+k);
 burstAt(hero,38);
}
function circuit(){
 const correct=[10,10,12,6,10,9,3,10,10],rot=n=>((n<<1)&15)|(n>>3);
 let pieces=correct.map((p,i)=>[0,1,3,5,6,8].includes(i)?rot(p):p),steps=0,done=false;
 gameFrame('点线块旋转 90°，把左上的电源接到右下的握力计。','<div class="circuit"><div class="ports"><b>+ 电源</b><i></i></div><div id="wires"></div><div class="ports out"><i></i><b id="meter">0 N</b></div></div>',btn('wirehint','提示下一步','mini'));
 function draw(){
 let live=new Set(),q=pieces[0]&8?[0]:[];while(q.length){let i=q.pop();if(live.has(i))continue;live.add(i);
  for(let [off,a,b] of [[-3,1,4],[1,2,8],[3,4,1],[-1,8,2]]){
   if((off===1&&i%3===2)||(off===-1&&i%3===0))continue;
   if((pieces[i]&a)&&(pieces[i+off]&b))q.push(i+off)
  }
 }
 $('#wires').innerHTML=pieces.map((p,i)=>btn('rotate:'+i,'<svg viewBox="0 0 60 60"><path d="'+['M30 30V0','M30 30H60','M30 30V60','M30 30H0'].filter((v,j)=>p&(1<<j)).join(' ')+'"/><circle cx="30" cy="30" r="6"/></svg>','wire '+(live.has(i)?'live':''),'旋转第 '+(i+1)+' 格')).join('');
 if(live.has(8)&&(pieces[8]&2)){done=true;$('#meter').textContent='22 N';fb('通电了！');let timer=setTimeout(()=>win('make','握力计有读数了。老师看完演示，问了一句「你们这个卖么？」'),700);frameStop=()=>clearTimeout(timer)}
 else fb('已旋转 '+steps+' 次　·　亮起来的线已通电')
 }
 onPlay=(k,x)=>{if(done)return;if(k==='rotate'){pieces[x]=rot(pieces[x]);steps++;draw()}if(k==='wirehint'){let next=correct.findIndex((p,i)=>p!==pieces[i]);$$('.wire')[next]?.classList.add('clue');fb('试试旋转金框这一格，让电线呈蛇形走满三行。')}};
 draw()
}
function windowsGame(){
 const signs=['星','肯','麦','瑞','蜜'];let seq=mix([0,1,2,3,4]).slice(0,3),round=1,idx=0,busy=true,jobs=[];
 gameFrame('看清亮灯的顺序，灯灭后照着点。连续完成两轮。','<div class="school"><div class="roof"><span>✦</span></div><div class="lights">'+signs.map((s,i)=>btn('light:'+i,s,'window')).join('')+'</div></div><div class="steps" id="steps"></div>',btn('repeat','再看一遍','mini')+btn('slow','慢速播放','mini'));
 const later=(fn,ms)=>jobs.push(setTimeout(fn,ms));frameStop=()=>jobs.forEach(clearTimeout);
 function play(speed=touch?840:730){
  jobs.forEach(clearTimeout);jobs=[];idx=0;busy=true;
  fb('第 '+round+' 轮　·　记住这 '+seq.length+' 盏灯');$('#steps').textContent=seq.map(()=>'□').join('  ');
  $$('.window').forEach(b=>b.classList.remove('lit'));
  seq.forEach((num,i)=>{const b=$$('.window')[num];later(()=>{b.classList.add('lit');tick()},350+i*speed);later(()=>b.classList.remove('lit'),350+i*speed+.76*speed)});
  later(()=>{busy=false;fb('轮到你了，按顺序点亮窗口。')},380+seq.length*speed)
 }
 onPlay=(k,x,el)=>{
 if(k==='repeat'||k==='slow')return play(k==='slow'?1300:730);
 if(k!=='light'||busy)return;
 if(el.classList.contains('lit')&&seq[idx]!==+x)return;
 el.classList.add('lit');later(()=>el.classList.remove('lit'),250);
 if(seq[idx]!==+x){busy=true;fb('这扇窗还没轮到。再看一次！');later(()=>play(920),1150);return}
 idx++;$('#steps').textContent=seq.map((v,i)=>i<idx?signs[v]:'□').join('  ');
 if(idx===seq.length){busy=true;if(round===2){later(()=>win('campus','钟楼的窗户都亮了。学校里的星、肯、麦、瑞、蜜，也总算集齐了。'),450);return}
 round++;seq=mix([0,1,2,3,4]).slice(0,4);fb('第一轮通过，这次多一盏！');later(play,1100)}
 };
 play()
}
function letters(){
 let order=['笔试当天的湖','面试当天的楼','初步录取的动态','点下「接受」'],dates=['09.08','09.09 白天','09.09 晚上','09.24'],idx=0;
 const arr=[2,0,3,1];
 gameFrame('从最早发生的那件事开始，依次点选四封信。','<div class="mails">'+arr.map(i=>btn('deliver:'+i,icon('mail')+'<b>'+order[i]+'</b><span>尚未投递</span>','envelope')).join('')+'</div>',btn('mailhint','看一眼日历','mini'));
 onPlay=(k,x,el)=>{
 if(k==='mailhint'){fb('下一封是 '+dates[idx]+'。'+['树荫底下，有一片湖。','这次把镜头抬高一点。','那晚发了一条动态。','十五天后，终于有了下文。'][idx]);return}
 if(k!=='deliver')return;
 if(idx!==+x){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');fb('还有更早的一封。想想是先拍照，还是先发动态？');return}
 el.disabled=true;el.classList.add('sent');el.querySelector('span').textContent='已投递 · '+dates[idx++];
 fb('已投递 '+idx+' / 4');
 if(idx===4){const t=setTimeout(()=>win('choice','从 9 月 9 日那句「大概不会也希望不会有意外」，到 24 日点下接受，刚好十五天。'),550);frameStop=()=>clearTimeout(t)}
 };fb('第一站是 9 月 8 日。')
}
function flight(){
 gameFrame('点画面或按空格拍一次翅膀，停下就会滑翔。穿过 3 个金环。','<div class="gameCanvas"><canvas id="sky" width="560" height="246" aria-label="蝴蝶飞行场"></canvas></div>',btn('flap','开始试飞','hotKey spaceAction')+btn('easy','放慢风速','mini'));
 const cv=$('#sky'),c=cv.getContext('2d'),rings=[132,79,145,98,158,116],y0=144;
 let y=y0,v=0,running=false,anim=0,tm=0,last=0,speed=touch?96:105,slow=false,count=0,idx=0,x=435,finished=false;
 function flap(){
  if(finished)return;
  running=true;v=-138;$('.spaceAction').textContent='拍翅膀';tick()
 }
 function draw(){
  let g=c.createLinearGradient(0,0,0,246);g.addColorStop(0,'#183052');g.addColorStop(.62,'#458993');g.addColorStop(1,'#ffd092');c.fillStyle=g;c.fillRect(0,0,560,246);
  c.fillStyle='#ffdf93';c.beginPath();c.arc(443,54,23,0,7);c.fill();
  for(let layer=0;layer<2;layer++){
  c.fillStyle=layer?'#185057':'#386670';for(let i=0;i<560;i+=7){let n=(i+tm*(layer?23:12))/62;let h=Math.floor((188+layer*25-Math.sin(n)*19+Math.cos(n*2)*12)/6)*6;c.fillRect(i,h,7,246-h)}
  }
  for(let i=0;i<17;i++){c.fillStyle='#fff4c9a3';c.fillRect(560-((tm*34+i*163)%580),26+i*19%130,3,3)}
  const cy=rings[idx%6],gap=slow?88:touch?71:55;
  c.strokeStyle='#ffce52';c.lineWidth=8;c.beginPath();c.ellipse(x,cy,17,gap,0,0,7);c.stroke();
  c.fillStyle='#fef8ca';c.fillRect(x-8,cy-2,16,4);
  c.save();c.translate(105,y);c.rotate(v/560);const z=.7+.25*Math.sin(tm*18);
  for(let s of [-1,1]){c.save();c.scale(1,z*s);c.fillStyle='#192f38';c.fillRect(-13,-16,24,16);c.fillRect(-19,-23,15,14);c.fillStyle='#ffb42d';c.fillRect(-12,-14,19,12);c.fillRect(-17,-20,11,9);c.fillStyle='#fff5a4';c.fillRect(-13,-18,5,4);c.fillStyle='#f47c3e';c.fillRect(-11,-10,8,6);c.restore()}
  c.fillStyle='#071f26';c.fillRect(-14,-3,31,6);c.fillRect(10,-6,8,8);c.fillStyle='#fff094';c.fillRect(14,-4,3,3);c.restore();
  c.fillStyle='#fff2c9';c.font='bold 18px monospace';c.fillText('FLIGHT   '+count+' / 3',18,28)
 }
 function frame(now){
  const dt=last?Math.min((now-last)/1000,.04):0;last=now;
  if(running&&!document.hidden&&!finished){
  let t=dt*(slow?.68:1);tm+=t;x-=speed*t;v=Math.min(205,v+333*t);y+=v*t;
  if(y<21||y>221){y=clamp(y,21,221);v=0}
  if(x<=105){
   if(Math.abs(y-rings[idx%6])<=(slow?88:touch?71:55)){count++;tick(true);fb('穿过了！已通过 '+count+' 个金环。')}else fb('差一点！已经穿过的金环保留。');
   if(count===3){finished=true;draw();let timer=setTimeout(()=>win('race','这次飞过了三个光环。还记得阳江答辩那天，蝴蝶实际飞了多远吗？'),460);frameStop=()=>clearTimeout(timer);return}
   x=398;idx++
  }}
  draw();anim=requestAnimationFrame(frame)
 }
 if(touch)cv.onpointerdown=e=>{if(e.isPrimary){e.preventDefault();flap()}};else cv.onclick=flap;onPlay=k=>{if(k==='flap')flap();if(k==='easy'){slow=!slow;$('.machine .mini').textContent=slow?'恢复风速':'放慢风速';fb(slow?'风慢了，金环也变大了。':'风速已恢复。')}};
 frameStop=()=>cancelAnimationFrame(anim);fb('试试连续轻点，飞得低了再补一下。');anim=requestAnimationFrame(frame)
}
function train(){
 let sw=[1,1,0],pos=0,moving=false,raf;
 const stops=['太仓','广州','烟台','常州'],wanted=[0,1,2],ys=[36,104,178,246];
 gameFrame('扳道岔选亮轨，点「发车」。按太仓、广州、烟台的顺序走。','<div id="tracks"></div>',btn('depart','发车','hotKey spaceAction'));
 const render=()=>{
 const dest=sw[0]*2+sw[1+sw[0]];
 const path=(d,on)=>'<path d="'+d+'" class="'+(on?'on':'')+'"/>';
 const segs=['M104 141 L220 70','M104 141 L220 212',...ys.map((y,i)=>'M220 '+(i<2?70:212)+' L335 '+y+' H385')];
 $('#tracks').innerHTML='<div class="goal">第 '+(pos+1)+' 站　请前往 <b>'+stops[wanted[pos]]+'</b></div><div class="switchyard"><svg viewBox="0 0 488 282"><g class="rail">'+path('M15 141 H104',true)+segs.map((s,i)=>path(s,i===sw[0]||i===dest+2)).join('')+'</g>'+ys.map((y,i)=>'<text x="400" y="'+(y+9)+'" fill="'+(dest===i?'#ffda7d':'#cbdeca')+'" font-size="25">'+stops[i]+'</text>').join('')+'<g id="trainSprite" transform="translate(26,141)"><rect x="-17" y="-16" width="23" height="22" fill="#d55835"/><rect x="-11" y="-11" width="11" height="9" fill="#ffde85"/><rect x="5" y="-5" width="17" height="12" fill="#e89048"/><circle cx="-8" cy="9" r="6" fill="#d1eac3"/><circle cx="14" cy="9" r="6" fill="#d1eac3"/></g></svg>'+[[104,141],[220,70],[220,212]].map(([x,y],i)=>'<button data-act="switch:'+i+'" aria-label="切换'+['主','上','下'][i]+'道岔" style="top:'+y/2.82+'%;left:'+x/4.88+'%">'+(sw[i]?'下':'上')+'</button>').join('')+'</div>';
 fb('现在通往 '+stops[dest]+'　·　已到站 '+pos+' / 3')
 };
 onPlay=(k,x)=>{
  if(moving)return;
  if(k==='switch'){sw[x]=1-sw[x];render()}
  if(k!=='depart')return;
  moving=true;const dst=sw[0]*2+sw[1+sw[0]],time=performance.now(),pts=[[26,141],[104,141],[220,sw[0]?212:70],[335,ys[dst]],[380,ys[dst]]];
  function travel(now){
   const t=clamp((now-time)/(reduced?130:1200),0,1)*4,i=Math.min(3,Math.floor(t)),u=t-i,x=pts[i][0]*(1-u)+pts[i+1][0]*u,y=pts[i][1]*(1-u)+pts[i+1][1]*u;
   $('#trainSprite').setAttribute('transform','translate('+x+','+y+')');
   if(t<4){raf=requestAnimationFrame(travel);return}
   moving=false;
   if(dst!==wanted[pos]){render();fb('到了'+stops[dst]+'，旅客要去'+stops[wanted[pos]]+'，再扳一次试试。');return}
   pos++;tick(true);
   if(pos===3)return win('trip','从太仓的小火车，到广州的比赛，再到烟台的海。三站都到了！');
   render()
  }
  raf=requestAnimationFrame(travel)
 };
 frameStop=()=>cancelAnimationFrame(raf);render()
}
const foods=[
 ['鱼头',['...gg.....','..gGGg..g.','.gYwYYggYg','KgYYKGYYGg','OOGYYYggGg','..gGGg..gg','..wwww....','KwwwwwwwwK','.KKKKKKKK.']],
 ['火锅',['..w..w..w.','...w..w...','.....g....','.YrgKgYrY.','KgggKggggK','GrORRROOrG','.GrrrrrrG.','..GggggG..','..KKKKKK..']],
 ['烀饼',['..........','...gggg...','.ggwwYYgg.','.gYgYYgwg.','gggggggggg','GYYgwYYgYG','GggggggggG','KwwwwwwwwK','.KKKKKKKK.']],
 ['饮料',['......r...','.....r....','.wwwwwww..','wwwwwwwww.','.wrrrrrw..','.wrwwwrw..','.wrrrrrw..','..wrrrw...','..wwwww...']]
];
function plates(){
 let order=mix([0,1,2,3,0,1,2,3]),open=[],done=[],busy=false,tries=0,tm;
 gameFrame('翻开两只餐盘，找到相同的菜。把四对都上齐。','<div class="dishes">'+order.map((n,i)=>btn('picktile:'+i,'<span class="cover">?</span><canvas width="10" height="9"></canvas><small>'+foods[n][0]+'</small>','dish','翻开第 '+(i+1)+' 盘')).join('')+'</div>');
 const tiles=$$('.dish');tiles.forEach((el,i)=>pix(el.querySelector('canvas').getContext('2d'),foods[order[i]][1],0,0));
 fb('今晚有鱼头、菌菇火锅、小锅烀饼，还有饮料。');
 onPlay=(k,x,el)=>{
 if(k!=='picktile'||busy||open.includes(+x)||done.includes(+x))return;
 tick();el.classList.add('flipped');open.push(+x);
 if(open.length===2){tries++;let [a,b]=open;busy=true;
 if(order[a]===order[b]){done.push(a,b);tiles[a].classList.add('paired');tiles[b].classList.add('paired');fb(foods[order[a]][0]+'上桌！ '+done.length/2+' / 4');tick(true)}
 else fb('串桌了，记住刚才的位置。');
 tm=setTimeout(()=>{if(done.length===8)return win('friends','翻了 '+tries+' 轮，终于开饭。这回拍全了吗？');
 for(let i of open)if(!done.includes(i))tiles[i].classList.remove('flipped');open=[];busy=false},done.includes(a)?370:950)
 }
 };frameStop=()=>clearTimeout(tm)
}
function printing(){
 let count=0,position=0,raf=0,miss=0,targets=[38,69,49],radius=touch?18:14,finished=false;
 gameFrame('指针进入金色区域时，点「盖章」或按空格。盖满三次就开印。','<div class="proof"><small>SUQI PRESS　/　夜班校样</small><h2 id="headline">整体感觉是对的。</h2><div class="printSeals"></div></div><div class="pressBar"><div id="sweet"></div><b id="needle"></b></div>',btn('hit','盖章','hotKey spaceAction'));
 const messages=['整体感觉是对的。','再稍微改一下。','其他地方不变。','还是第一版好。'];
 const update=()=>{let r=radius+miss*2;$('#sweet').style.left=targets[count]-r+'%';$('#sweet').style.width=r*2+'%'};
 function frame(t){position=50+47*Math.sin(t*(.0022+count*.00045)*(reduced?.55:touch?.79:1));$('#needle').style.left=position+'%';raf=requestAnimationFrame(frame)}
 fb('夜班编辑已就位。 0 / 3');update();raf=requestAnimationFrame(frame);
 onPlay=k=>{if(k!=='hit'||finished)return;
 if(Math.abs(position-targets[count])>radius+miss*2){miss=Math.min(6,miss+1);update();fb('偏了一点，再盖一次。');return}
 count++;miss=0;$('#headline').textContent=messages[count];$('.printSeals').innerHTML+='<b>'+['初审','复审','付印'][count-1]+'</b>';fb('印章落稳了！ '+count+' / 3');tick(true);
 if(count===3){finished=true;cancelAnimationFrame(raf);let tm=setTimeout(()=>win('paper','折腾了三版，编辑部宣布采用第一版。最新一条吐槽已经写进夜班增刊。'),730);frameStop=()=>clearTimeout(tm)}else update()
 };frameStop=()=>cancelAnimationFrame(raf)
}
function duckQuest(){
 if(!state.mission){state.mission=true;state.ducks=[];save();refresh();closePane();tip('走近小鸭按 F。点左上角「寻鸭」看线索。',4300);return}
 duckGuide()
}
function duckGuide(){
 if(!state.mission)return;
 const done=state.ducks.length===3;
 show('quest','寻鸭小队 · '+state.ducks.length+' / 3','<h2>'+(done?'排好队，回池塘！':'走近小鸭，按 F 让它跟上。')+'</h2><p>'+(done?'沿报社门前的小路向左，走回池塘再按 F。':'在地图上找黄色问号，或沿街寻找头顶感叹号的小鸭。')+'</p><div class="clueList">'+duckSpots.map((d,i)=>'<div><b>'+(state.ducks.includes(d.id)?'✓':i+1)+'</b>'+d.near+'</div>').join('')+'</div><div class="row">'+btn('close',done?'自己带回去':'我自己找','key primary')+btn('find',done?'显示回程路线':'给我指路')+btn('map','看全图')+'</div>')
}
function cake(){
 if(!atDoor('cake')||!allStamped())return;
 let charge=0,held=false,timer=0,anim=0,lit=true,started=0;
 show('cake','22 岁生日快乐','<div class="celebrate"><canvas width="620" height="305" id="candleArt" aria-label="两支蜡烛和一块写着 22 的奶油蛋糕"></canvas><div class="wishBody"><h2>陪我一起许个愿吧。</h2><p>按住下方按钮或连续轻点，吹灭蜡烛，点亮全城烟花。</p><div class="breath"><i></i></div>'+btn('blow','按住吹蜡烛','hotKey spaceAction')+'</div></div>','place:cake','','flush');
 const c=$('#candleArt').getContext('2d'),b=$('[data-act="blow"]');
 const shade=(x,y,w,h,s)=>{c.fillStyle=s;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const stars=Array.from({length:60},()=>[Math.random()*620,Math.random()*245,Math.random()*7]);
 function draw(t){
  shade(0,0,620,305,'#102935');for(const [x,y,a] of stars){c.globalAlpha=.6+.4*Math.sin(t/400+a);shade(x,y,3,3,'#ffdd8d')}c.globalAlpha=1;
  if(!lit)for(let i=0;i<11;i++){
   const u=((t-started+i*449)%2150)/2150,px=(70+i*233)%549,py=45+(i*97)%125;
   if(u<.22)shade(px,285-(285-py)*u/.22,4,9,'#ffec95');
   else for(let j=0;j<30;j++){const a=j/15*Math.PI,g=(u-.22)*1.3,r=100*Math.sqrt(g)*(j%2?.78:1);c.globalAlpha=1-g;shade(px+r*Math.sin(a),py+r*Math.cos(a)+g*g*98,5,5,['#ff8374','#80e8d5','#ffd165','#ffeec5'][i%4])}
   c.globalAlpha=1
  }
  c.save();c.translate(310,0);
  shade(-151,254,302,12,'#70b4a7');shade(-138,266,276,8,'#327a78');shade(-141,245,282,10,'#d6fff0');
  shade(-115,166,230,80,'#df7050');shade(-114,195,228,18,'#f6b578');shade(-114,214,228,10,'#b54e3e');
  shade(-117,153,234,31,'#fff1c9');shade(-107,144,214,12,'#fff8e3');
  for(let i=-110;i<110;i+=28){shade(i,178,21,11+(i+110)%20,'#ffe6bc');shade(i+4,182,13,11+(i+110)%20,'#ffe6bc')}
  for(let s of [-1,1]){
   let x=s*39;
   shade(x-10,88,20,59,'#ffeed1');for(let j=0;j<4;j++){shade(x-10,92+13*j,11,6,'#e95344');shade(x,88+13*j,10,6,'#e95344')}
   shade(x-2,76,4,12,'#664438');
   if(lit&&charge<(s<0?.56:1)){
    let f=Math.sin(t/90)*4;
    const light=c.createRadialGradient(x,59,0,x,59,51);light.addColorStop(0,'#ffca55ab');light.addColorStop(1,'#ef9b4000');shade(x-51,8,102,102,light);
    shade(x-12+f,52,24,21,'#ef761f');shade(x-7+f,41,13,14,'#ffbb39');shade(x-3+f+charge*9,33,7,12,'#ffdc57');shade(x-6+f,56,13,16,'#fff699')
   }
   for(let j of [75,95]){shade(s*j-10,128,20,19,'#c23536');shade(s*j-7,121,15,9,'#eb4542');shade(s*j-5,117,10,7,'#55a976')}
  }
  c.fillStyle='#9a342f';c.font='bold 48px monospace';c.textAlign='center';c.fillText('22',0,203);
  c.restore();if(held&&lit)increase(Math.min(.08,(t-timer)/1250));timer=t;anim=requestAnimationFrame(draw)
 }
 function increase(n){
  if(!lit)return;charge=Math.min(1,charge+n);$('.breath i').style.width=(charge*100)+'%';
  if(charge<1)return;
  lit=false;state.blown=true;save();refresh();started=performance.now();tick(true);
  $('.wishBody').innerHTML='<h2>烟花亮了！</h2><p>谢谢你帮我集齐八枚邮戳。还有一封信，想在 22 岁这天交到你手里。</p><div class="row">'+btn('letter','拆开生日信 · 年终总结','key primary')+btn('ticket:letter','留张纪念票')+'</div>'
 }
 b.onpointerdown=e=>{held=true;timer=performance.now();b.setPointerCapture(e.pointerId)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held=false;
 b.onclick=()=>increase(.24);anim=requestAnimationFrame(draw);frameStop=()=>cancelAnimationFrame(anim)
}

