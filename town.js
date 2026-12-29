"use strict";
const canvas=$('#city'),ctx=canvas.getContext('2d'),town=new Image(),badge=$('#mascot img');
const MW=1536,MH=1024;
const paths=[
 [80,323,1401,352],[106,597,1400,626],[510,52,555,957],[984,48,1028,962],
 [509,883,1362,900],[395,805,546,835],[398,796,460,842],
 [293,309,353,340],[716,304,814,337],[1183,309,1261,339],
 [285,578,393,618],[734,581,803,615],[1187,574,1257,614],
 [739,873,801,893],[1183,860,1252,887],[1374,558,1394,608],
 [567,361,581,572],[938,367,979,569],[544,356,581,570],[963,358,1005,572]
];
const postsOfLamps=[[578,349],[964,350],[579,584],[960,585],[184,579],[1370,577],[534,954]];
function clearRoad(x,y){
 return paths.some(r=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3])&&!postsOfLamps.some(([a,b])=>(x-a)**2+(y-b)**2<17**2)
}
// Walkable floor is described in source-pixel coordinates. Smooth a shortest grid path only where the whole line is clear.
const STEP=8,COLS=192,N=COLS*128,walk=[],nodes=new Uint8Array(N);
const pt=i=>({x:i%COLS*STEP,y:Math.floor(i/COLS)*STEP});
for(let i=0;i<N;i++){let a=pt(i);if(clearRoad(a.x,a.y)){walk.push(i);nodes[i]=1}}
function closest(x,y){
 let best=Infinity,at=0;
 for(let i of walk){let d=(i%COLS*STEP-x)**2+(Math.floor(i/COLS)*STEP-y)**2;if(d<best){best=d;at=i}}
 return at
}
function visible(a,b){let n=Math.ceil(dist(a,b)/4);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!clearRoad(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false}return true}
function route(a,b){
 const start=closest(a.x,a.y),end=closest(b.x,b.y),prev=new Int32Array(N).fill(-1),q=[start];prev[start]=start;
 for(let n=0;n<q.length&&prev[end]<0;n++){const i=q[n];
 for(const k of [1,-1,COLS,-COLS,COLS+1,COLS-1,-COLS+1,-COLS-1]){
 const j=i+k;if(!nodes[j]||prev[j]!==-1)continue;
 if(Math.abs(k)>1&&Math.abs(k)!==COLS&&(!nodes[i+Math.sign(k)*COLS]||!nodes[i+k-Math.sign(k)*COLS]))continue;
 q.push(j);prev[j]=i
 }}
 if(prev[end]===-1)return [];
 const path=[];for(let i=end;i!==start;i=prev[i])path.unshift(pt(i));
 if(clearRoad(b.x,b.y))path.push({x:b.x,y:b.y});else if(!path.length)path.push(pt(end));
 let last=a,out=[];
 for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!visible(last,path[j]))j--;last=path[j];out.push(last);i=j+1}
 return out
}
const hero={x:state.x,y:state.y,side:1,moving:false};if(!clearRoad(hero.x,hero.y)){hero.x=place("cake").x;hero.y=place("cake").y}
const cam={x:hero.x,y:hero.y-68,pan:false},keys=new Set(),screen=$('#screen');
let cw=1,ch=1,scale=1,dpr=1,baseZoom=1,way=[],suggestion=null,trail=[],trailOrigin=null,walkTime=0,townTime=0,historyTrail=[],burst=[],lastSave=0,lastNear='',lastMove=0,joy=[0,0],drag=null,ready=false;
const duckSpots=[{x:534,y:198,id:'d1',near:'机械工坊右侧的小路',story:'o13'},{x:1330,y:610,id:'d2',near:'山海车站门外的路灯',story:'n22'},{x:1007,y:843,id:'d3',near:'报社与老友食堂之间',story:'n46'}];
const notes=[{x:126,y:335,id:'o04'},{x:1010,y:88,id:'n05'},{x:536,y:920,id:'o28'}];
function hiddenDucks(){return state.mission?duckSpots.filter(d=>!state.ducks.includes(d.id)):[]}
function screenPos(p){return {x:(p.x-cam.x)*scale+cw/2,y:(p.y-cam.y)*scale+ch/2}}
function worldPos(x,y){return {x:(x-cw/2)/scale+cam.x,y:(y-ch/2)/scale+cam.y}}
function size(){
 cw=screen.clientWidth;ch=screen.clientHeight;dpr=Math.min(touch?1.65:2,window.devicePixelRatio||1);
 canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);
 baseZoom=Math.max(cw/1260,ch/950,Math.min(.92,cw/(ch>cw?550:465)));
 setZoom(state.zoom)
}
function setZoom(z){state.zoom=clamp(z,.70,1.85);scale=Math.max(cw/MW,ch/MH,baseZoom*state.zoom);constrain();positionSpots()}
function constrain(){cam.x=clamp(cam.x,cw/(2*scale),MW-cw/(2*scale));cam.y=clamp(cam.y,ch/(2*scale),MH-ch/(2*scale))}
function near(){let s=places[0];for(let p of places)if(dist(p,hero)<dist(s,hero))s=p;return dist(s,hero)<72?s:null}
function nearestThing(){
 const items=[...hiddenDucks(),...notes.filter(n=>!state.bonus.includes(n.id))];return items.find(v=>dist(v,hero)<48)
}
function halt(){
 keys.clear();joy=[0,0];way=[];drag=null;hero.moving=false;$$('.held').forEach(el=>el.classList.remove('held'));persist();
}
function persist(){state.x=Math.round(hero.x);state.y=Math.round(hero.y);save()}
// Walking never enters a room or takes an object. A suggested route only draws a line.
function walkTo(p){
 if(!clearRoad(p.x,p.y))return;
 cam.pan=false;way=route(hero,p);keys.clear();joy=[0,0];tick()
}
function suggest(p){
 suggestion=p;trail=[];trailOrigin=null;
 if(panel.open)closePane();
 cam.pan=false;lastNear='';
 if(p)tip('跟随金色虚线走，靠近后按 F。',2700)
}
function guidance(){
 if(!suggestion)return [];
 if(!trailOrigin||dist(hero,trailOrigin)>15){
  trail=route(hero,suggestion);trailOrigin={x:hero.x,y:hero.y}
 }
 return trail
}
function noteFound(n){
 if(state.bonus.includes(n.id)||dist(n,hero)>=48)return;
 add(state.bonus,n.id);refresh();burstAt(n,22);tick(true);openStory(n.id,[n.id],'close');toast('拾到街角来信  '+state.bonus.length+' / 3')
}
function rescue(d){
 if(!state.mission||state.ducks.includes(d.id)||dist(d,hero)>=48)return;
 add(state.ducks,d.id);burstAt(d,26);tick(true);refresh();
 tip(state.ducks.length===3?'三只都跟上了！带它们回鸭鸭池塘。':'找到了！还有 '+(3-state.ducks.length)+' 只。点左上角看线索。',3300)
}
function interact(){
 if(panel.open||!ready)return;
 if(cam.pan){cam.pan=false;cam.x=hero.x;cam.y=hero.y-68;constrain();updateHud();return}
 const item=nearestThing(),p=near();
 if(!item&&!p){tip('再走近一点，门牌亮起后按 F。');return}
 halt();clearTip();
 if(suggestion?.id===(item||p).id){suggestion=null;trail=[]}
 if(item){if(item.near)rescue(item);else noteFound(item);return}
 add(state.visited,p.id);openPlace(p.id)
}
function clickTown(e){
 const {left,top}=canvas.getBoundingClientRect(),p=worldPos(e.clientX-left,e.clientY-top);
 // A sign may overlap pavement as the camera pans. Its rectangle is always inert.
 for(const el of $$('.spot:not([hidden])')){
  let b=el.getBoundingClientRect();
  if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom+12)return
 }
 if(clearRoad(p.x,p.y)){walkTo(p);return}
 const k=pt(closest(p.x,p.y));
 if(dist(k,p)<9/scale)walkTo(k)
}
function refresh(){
 $('#stats b').textContent=state.stamps.length+' / 8';$('#mission').hidden=!state.mission;
 $('#mission').textContent=state.ducks.length===3?'带回池塘':'寻鸭 '+state.ducks.length+' / 3';
 for(let p of places){let el=$('#mark-'+p.id);if(el)el.classList.toggle('done',p.id==='cake'?state.blown:has(p.id))}
 lastNear='';updateHud()
}
function updateHud(){
 const p=near(),t=nearestThing(),key=[p?.id,t?.id,suggestion?.id,state.mission,state.ducks.length,cam.pan,hero.moving,state.stamps.length,state.visited.length].join('-');if(key===lastNear)return;lastNear=key;
 let header='发条小城',hint='走到门口按 F · B 看地图',verb='互动';
 if(allStamped()){header='烟花就绪';hint='回中央蛋糕店，按 F 进门'}
 if(suggestion){header=suggestion.name||'寻鸭小队';hint='沿金色虚线走，靠近按 F'}
 if(!p&&state.mission&&!suggestion){header='寻鸭小队';hint=hiddenDucks()[0]?.near||'带着小鸭们回到池塘'}
 if(p){header=p.name;hint='按 F 进门 · '+p.stamp+'邮戳';verb='进门';
  if(p.id==='cake'){verb='对话';hint=allStamped()?'按 F 看生日烟花':state.visited.includes('cake')?'按 F 对话 · 还差 '+(8-state.stamps.length)+' 枚':'按 F 和店长说话'}
  if(p.id==='days'&&state.mission&&state.ducks.length===3)hint='按 F 送小鸭回家'
 }
 if(t){header=t.near?'落单的小鸭':'街角来信';hint=t.near?'按 F 让它跟上你':'按 F 拾起这封信';verb=t.near?'招手':'拾取'}
 if(cam.pan){header='环顾小城';hint='按 F 或点准星回到鸭鸭';verb='定位'}
 $('#near').textContent=header;$('#assist').textContent=touch?hint.replace('按 F','点 F').replace('B 看地图','点 B 看地图'):hint;$('#fText').textContent=verb;
 $('#btnF').classList.toggle('ready',!!(p||t)&&!cam.pan);
 $$('.spot').forEach(el=>el.classList.toggle('hot',!!p&&!t&&!cam.pan&&el.id==='mark-'+p.id))
}
let markerKey='';
function positionSpots(){
 let key=[Math.round(cam.x*scale),Math.round(cam.y*scale),scale,cw,ch,Math.round(hero.y),Math.round(hero.x),state.mission].join(',');
 if(key===markerKey)return;markerKey=key;
 const h=screenPos(hero),taken=[[0,0,state.mission?170:126,65],[cw-60,0,cw,70],[cw-60,ch-165,cw,ch],[h.x-27,h.y-48,h.x+27,h.y+8]]
 for(const p of [...places].sort((a,b)=>dist(a,hero)-dist(b,hero))){
   let a=screenPos({x:p.x,y:p.sy}),el=p.el;if(!el)continue
   el.hidden=true
   if(a.x<0||a.x>cw||a.y<0||a.y>ch+20)continue
   const w=p.name.length*8+22
   for(const [dx,dy] of [[0,0],[0,-39],[0,41],[-48,0],[48,0],[0,-79]]){
    let x=clamp(a.x+dx,w+2,cw-w-2),y=clamp(a.y+dy,38,ch-15)
    const r=[x-w,y-33,x+w,y+9]
    if(taken.some(b=>b[0]<r[2]&&b[2]>r[0]&&b[1]<r[3]&&b[3]>r[1]))continue
    taken.push(r);el.hidden=false
    el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';break
   }
 }
}
function step(dt){
 let dx=+keys.has('r')-keys.has('l')+joy[0],dy=+keys.has('d')-keys.has('u')+joy[1];let dd=Math.hypot(dx,dy);
 const old={x:hero.x,y:hero.y};const speed=dt*(keys.has('fast')?415:touch?228:255);
 if(dd>.05){
  cam.pan=false;way=[];let n=Math.ceil(speed/2);
  for(let i=0;i<n;i++){
   const nx=hero.x+dx/dd*speed/n,ny=hero.y+dy/dd*speed/n;
   const wasX=hero.x,wasY=hero.y;
   if(clearRoad(nx,hero.y))hero.x=nx;
   if(clearRoad(hero.x,ny))hero.y=ny;
   // A small turning allowance helps on a four-way pad at narrow intersections.
   if(hero.x===wasX&&hero.y===wasY&&(!dx||!dy)){
    const side=dx?'y':'x';
    findTurn:for(let a=5;a<=(touch?48:38);a+=4)for(let s of [-1,1]){
     const cx=wasX+(dy?a*s:0),cy=wasY+(dx?a*s:0);
     if(clearRoad(cx+dx*17,cy+dy*17)&&clearRoad(cx+dx*36,cy+dy*36)&&clearRoad(cx,cy)){
      const ox=wasX+(dy?s*speed/n:0),oy=wasY+(dx?s*speed/n:0);
      if(clearRoad(ox,oy))hero[side]=(dy?ox:oy);
      break findTurn
     }
    }
   }
  }
 }else if(way.length){
  const w=way[0],d=dist(hero,w),v=dt*(reduced?1100:475);
  if(d<=v){hero.x=w.x;hero.y=w.y;way.shift();if(!way.length)persist()}else{hero.x+=(w.x-hero.x)*v/d;hero.y+=(w.y-hero.y)*v/d}
 }
 const m=dist(hero,old);hero.moving=m>.1;
 if(m>.1){
 if(Math.abs(hero.x-old.x)>.05)hero.side=hero.x>old.x?1:-1;
 walkTime+=m;lastMove=townTime;
 if(!historyTrail.length||dist(historyTrail[0],hero)>4){historyTrail.unshift({x:hero.x,y:hero.y,side:hero.side});historyTrail.length=Math.min(45,historyTrail.length)}

 if(townTime-lastSave>1){lastSave=townTime;persist()}
 }
 if(!cam.pan){
 let f=reduced?1:1-Math.exp(-dt*8.5);
 cam.x+=(hero.x-cam.x)*f;cam.y+=(hero.y-cam.y-68)*f;constrain()
 }
 updateHud()
}
// 每个点阵格为一个像素。头、围巾、发条与脚分别绘制。
const colors={K:'#231c28',T:'#114850',t:'#227379',A:'#5ac5b4',G:'#d48632',g:'#ffc857',Y:'#ffd548',y:'#ffed72',o:'#ff8327',O:'#be4521',w:'#fffdd1',W:'#ffffff',r:'#de4228',R:'#902b2f',b:'#7e4127',c:'#713928',a:'#b35e29'};
const face=[
'.......KKKKKKKK......',
'.....KKtAAAAtTtKK....',
'....KtAAtKKKKtKKKK...',
'...KtAtKKggggKggggK..',
'...KttKgKAwTTKgAwTK..',
'..KTTTKgKAtTTKgAtTK..',
'..KbbTbKKggggKggggK..',
'..KggKTTKKKKKKKKKK...',
'..KbGKTYyyyyYYYYYK...',
'..KTbKTYyyyYYKKYYK...',
'...KKKTYyYYYYKWYYK...',
'....KYYYYYYYYKKKKKKK.',
'....KYYYYooYKKgggooK.',
'.....KGYYYYYYKooooK..',
'.....KKGYyyyyYKKKK...',
'....KrrKKKKKKKrK.....',
'....KRRrrrrrrrrK.....',
'.....KKbbbbbbbKK.....',
'....KYYKYYKbggyK.....',
'...KyYyKYKbwwwwK.....',
'...KGGKYKKbwwrrK.....',
'....KKYGKbbbbbbK.....',
'.....KKKKKKKKKK......'];
const babe=['...KKKK..','..KYYYyK.','..KYyKYK.','..KYYYoKK','K..KYYKK.','KYYYYYK..','.KGYYGK..','..KKKK...'];
function pix(c,rows,x,y,pal=colors){for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){let col=pal[rows[j][i]];if(col){c.fillStyle=col;c.fillRect(x+i,y+j,1,1)}}}
const scarves=[['#ef3a30','#a91e2a'],['#48e1ce','#137887'],['#c086ff','#733ca6'],['#fffddb','#ce9d41']];
function duck(c,x,y,s,side,moving,small=false,pose=0){
 let off=moving?Math.floor(walkTime/13+pose)%2:0;
 c.save();c.translate(Math.round(x),Math.round(y));
 c.fillStyle='#2c192b73';c.beginPath();c.ellipse(0,0,(small?5:10)*s,2.25*s,0,0,Math.PI*2);c.fill();c.scale(s*side,s);c.translate(small?-4:-10,small?-9:-25);
 const pal={...colors,r:scarves[state.scarf][0],R:scarves[state.scarf][1]};
 if(small){pix(c,['..OO.OO..'],0,8);pix(c,babe,0,-off);c.restore();return}
 pix(c,off?['..KooK..KooK...','.KoooK..KoooK..','..KKK....KKK...']:['.KooK..KooK...', '.KoooK.KoooK..','.KKKKK.KKKKK..'],5,23);
 c.translate(0,-off-(moving?0:Math.round(Math.sin(townTime*3)*.51)));
 pix(c,['KK.KK','KgKgK','KKgKK','..Kbb'], -2,17);
 pix(c,off?['KKK...','KrrKKK','.KRrrK','..KKKK']:['..KKKK','KKrrrK','KrrKKK','KKK...'], -1,14,pal);pix(c,face,0,0,pal);
 if(Math.floor(townTime*10)%39<2){c.fillStyle=colors.Y;c.fillRect(13,9,2,3);c.fillStyle=colors.K;c.fillRect(13,10,2,1)}
 c.restore()
}
function drawPortrait(){const e=$('#portrait'),c=e.getContext('2d');c.clearRect(0,0,27,25);duck(c,13,25,1,1,hero.moving)}
const dots=Array.from({length:88},()=>[Math.random()*MW,Math.random()*MH,Math.random()*6]);
function burstAt(p,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=40+Math.random()*160;burst.push({x:p.x,y:p.y-20,vx:Math.sin(a)*v,vy:Math.cos(a)*v-70,life:.45+Math.random()*.8,col:pick(['#ffce46','#ff874c','#aaffca','#fffccb','#fc6e45'])})}}
function renderTown(dt){
 const c=ctx,t=townTime;const loc=screenPos(hero);
 c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=false;
 c.drawImage(town,cam.x-cw/2/scale,cam.y-ch/2/scale,cw/scale,ch/scale,0,0,cw,ch);
 c.save();c.scale(scale,scale);c.translate(-cam.x+cw/2/scale,-cam.y+ch/2/scale);
 if(state.weather){c.fillStyle=state.weather===1?'#10395051':'#141a454f';c.fillRect(0,0,MW,MH)}
 c.globalCompositeOperation='lighter';
 for(let [x,y] of [[574,264],[963,265],[582,524],[958,524],[278,260],[371,263],[1077,796],[1338,797],[1336,259],[710,260],[828,260],[494,907],[452,769],[1374,502],[752,358],[782,358],[723,524],[811,524],[711,803],[823,803]]){
 let r=44+6*Math.sin(t*3+x),g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'#ffc44360');g.addColorStop(1,'#ff951900');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.globalCompositeOperation='source-over';
 if(!reduced){
  for(let [x,y] of [[274,79],[380,63],[1458,442],[1217,650],[648,368],[637,638]])for(let j=0;j<6;j++){
  let u=(t*.33+j/6)%1;c.fillStyle='rgba(236,234,218,'+((1-u)*.36)+')';c.fillRect(x+Math.sin(u*8+j)*7+u*22,y-u*81,5+u*12,6+u*13)
  }
  for(let [x,y,a] of dots){
   if(state.weather===0){c.fillStyle='rgba(255,234,147,'+Math.max(0,Math.sin(t*1.4+a))*.8+')';let sx=x+Math.cos(t/2+a)*16,sy=y+Math.sin(t/2+a)*24;c.fillRect(sx,sy,3,3);if(Math.sin(t*1.4+a)>.95){c.fillRect(sx-2,sy+1,7,1);c.fillRect(sx+1,sy-2,1,7)}}
  }
 }
 if(!reduced)cityLife(c,t);
 const linePts=way.length?way:guidance();
 if(linePts.length){
  c.setLineDash([3,10]);c.lineDashOffset=-t*32;c.strokeStyle=way.length?'#fff8bd':'#ffdf54';c.lineWidth=5;c.shadowColor='#432917';c.shadowBlur=4;c.lineCap='round';c.beginPath();c.moveTo(hero.x,hero.y);linePts.forEach(w=>c.lineTo(w.x,w.y));c.stroke();c.setLineDash([]);
  const end=linePts[linePts.length-1];c.strokeStyle='#ffffcc';c.beginPath();c.ellipse(end.x,end.y,15,7,0,0,Math.PI*2);c.stroke();c.shadowBlur=0
 }
 for(const n of notes)if(!state.bonus.includes(n.id)){
 c.save();c.translate(n.x,n.y-12+Math.sin(t*3)*3);c.scale(2.4,2.4);pix(c,['..gg..g..','...g.....','KKKKKKKKKKK','KwwwwwwwwwK','KbwwwwwwwbK','KwbwwwwwbwK','KwwbbRbbwwK','KwwwwRwwwwK','KKKKKKKKKKK'],-5,-6);c.restore()
 }
 for(const d of hiddenDucks()){
 duck(c,d.x,d.y,3,1,false,true);c.fillStyle='#172e31';c.fillRect(d.x-10,d.y-54,20,21);c.fillStyle='#fff499';c.fillRect(d.x-2,d.y-51,4,8);c.fillRect(d.x-2,d.y-40,4,4)
 }
 if(state.mission||has('days'))for(let i=state.mission?state.ducks.length-1:0;i>=0;i--){let p=historyTrail[(i+1)*8]||historyTrail.at(-1)||hero;duck(c,p.x,p.y,2.2,p.side,hero.moving,true,i)}
 for(let f of burst){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=250*dt;f.life-=dt;c.fillStyle=f.col;c.fillRect(f.x,f.y,5,5)}
 burst=burst.filter(b=>b.life>0);c.restore();
 const k=clamp(Math.round(2.75*scale),2,4);
 c.fillStyle='#fff4a326';c.beginPath();c.ellipse(loc.x,loc.y,k*15,k*5,0,0,7);c.fill();
 duck(c,loc.x,loc.y,k,hero.side,hero.moving);
 if(!cam.pan&&nearestThing()){
  const x=loc.x,y=loc.y-26*k-25;
  c.fillStyle='#173a38';c.fillRect(x-16,y-16,32,32);c.fillStyle='#ffe197';c.fillRect(x-13,y-13,26,26);c.fillStyle='#163636';c.font='bold 19px monospace';c.textAlign='center';c.fillText('F',x,y+7)
 }
 if(state.weather&&!reduced){
 c.fillStyle='#dff6ff90';for(let i=0;i<dots.length;i++){let [x,y,a]=dots[i];let rain=state.weather===1;let px=(x*3+cw-(rain?t*100:25*Math.sin(t+a))%cw)%cw,py=(y*2+(rain?630:60)*t)%ch;c.fillRect(px,py,rain?1.7:3,rain?14:3)}
 }
 positionSpots();drawPortrait()
}
let previous=0;
function loop(now){
 requestAnimationFrame(loop);if(!ready||panel.open||document.hidden){previous=0;return}
 if(previous&&now-previous<(way.length||keys.size||hero.moving||drag||burst.length?15:(reduced?160:84)))return;
 let dt=previous?Math.min(way.length?1.4:.18,(now-previous)/1000):.016;previous=now;
 let left=dt;
 while(left>0&&!panel.open){const sub=Math.min(left,.033);townTime+=sub;step(sub);left-=sub}
 renderTown(Math.min(dt,.05))
}
function initTown(){
 $('#markers').innerHTML=places.map(p=>'<span class="spot" id="mark-'+p.id+'">'+p.name+'</span>').join('');
 places.forEach(p=>p.el=$('#mark-'+p.id));
 new ResizeObserver(size).observe(screen);size();refresh();
 town.onload=()=>{ready=true;$('#loading').hidden=true;size();refresh();renderTown(0);
 if(!state.intro&&!state.visited.length&&!state.stamps.length&&near()?.id==='cake'&&!panel.open)welcome()};
 town.src="town.webp";requestAnimationFrame(loop)
}
// 盖章后，城里的机械和动物会一直回应这次到访。
function cityLife(c,t){
 if(has('race'))for(let i=0;i<4;i++){
  const u=t*.68+i*1.92;c.save();c.translate(535+Math.cos(u)*202,462+Math.sin(u*1.6)*92+i*12);
  c.scale(Math.sign(-Math.sin(u))*1.6,1.5);c.rotate(Math.sin(t*2+i)*.27);
  c.fillStyle=i%2?'#66fff0':'#ffe388';
  const w=1+Math.abs(Math.sin(t*11+i))*7;
  for(let k of [-1,1]){c.fillRect(-5,0,9,k*w);c.fillRect(-8,k*(w-1),5,k*3)}
  c.fillStyle='#203736';c.fillRect(-6,-1,14,3);c.restore()
 }
 if(has('campus'))for(let i=0;i<4;i++){
  c.fillStyle='rgba(255,247,155,'+(.28+Math.sin(t*3-i)*.27)+')';c.fillRect([593,653,861,922][i],208,21,41)
 }
 if(has('make'))for(let i=0;i<6;i++){
  const a=t*2+i*Math.PI/3,x=Math.cos(a)*35+324,y=Math.sin(a)*35+189;
  c.fillStyle='#fff8ba';c.fillRect(x-3,y-3,6,6)
 }
 if(has('choice')){
  const u=(t*.14)%1;c.save();c.translate(1325-u*560,239+u*130-94*Math.sin(u*3.14));c.rotate(.4-Math.sin(u*8)*.25);c.scale(2,2);
  pix(c,['KKKKKKKKKKK','KwwwwwwwwwK','KbwwwwwwwbK','KwbwwwwwbwK','KwwbbRbbwwK','KwwwwwwwwwK','KKKKKKKKKKK'],-5,-3);c.restore()
 }
 if(has('trip')){
  const x=1010+Math.sin(t*1.1)*7,y=590-(t*94)%515;
  c.save();c.translate(x,y);c.scale(2,2);pix(c,['..KKKKKK..','.KttttttK.','KgwKKKKwgK','KtKKKKKKtK','KTKwwwwKTK','KTKwwwwKTK','KTTTTTTTTK','KttttttttK','KAAttttAAK','KggKKKKggK','.KKKKKKKK.','.KK....KK.'],-5,-6);c.restore()
 }
 if(has('friends'))for(let i=0;i<5;i++){
  const u=(t*.49+.2*i)%1;c.save();c.globalAlpha=1-u;c.translate(1170+Math.sin(9*u+i)*40,856-87*u);c.scale(1.8,1.8);pix(c,['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],0,0);c.restore()
 }
 if(has('paper'))for(let i=0;i<4;i++){
  const a=t*1.1+i*1.57;c.fillStyle='#c3fff0';c.fillRect(767+Math.cos(a)*108,724+Math.sin(a)*45,6,6)
 }
}
