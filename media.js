"use strict";
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const sourceStatus=()=>posts.length+' 条故事，照片和短片随看随载。';
const controls=touch?'按住左下十字键走，滑动转向。点 F 互动，点 B 看地图。':'用 WASD 或方向键走，按 F 互动，按 B 看地图。';
function welcome(){
 show('welcome','生日蛋糕店 · 店长来信','<div class="greeting"><img src="duck.webp" alt="发条鸭邮差"><div class="eyebrow">给来过生日的朋友</div><h2>你来得正好……</h2><p>苏祁把这一年藏进了小城。去八个地方玩小游戏，集齐八枚邮戳，再回来一起吹蜡烛、看烟花吧！</p><p class="small">'+controls+'</p><div class="row">'+btn('close','出发！','key primary')+btn('close','跳过','link')+'</div></div>')
}
function restart(){
 if(!confirm('清除这台设备上 V1.2 的邮戳、收藏和阅读记录，回到蛋糕店重新开始？'))return;
 Object.assign(state,{x:768,y:611,stamps:[],checked:[],fav:[],ducks:[],mission:false,weather:0,scarf:0,zoom:1,blown:false,bonus:[],visited:[],issue:1,intro:false});
 hero.x=state.x;hero.y=state.y;save();location.reload()
}
function shared(){
 const viewport=()=>document.documentElement.style.setProperty('--usable',Math.round(window.visualViewport?.height||innerHeight)+'px')
 viewport();window.visualViewport?.addEventListener('resize',viewport);window.addEventListener('resize',viewport)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){persist();$$('video').forEach(v=>v.pause())}})
}
function gesture(box,turn,full=false){
 const img=box.querySelector('img');if(!img)return;
 let z=1,x=0,y=0,start=null,pinch=null,suppress=0,points=new Map()
 const length=()=>{const [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 const mid=()=>{const [a,b]=[...points.values()],r=box.getBoundingClientRect();return {x:(a.x+b.x-r.left-r.right)/2,y:(a.y+b.y-r.top-r.bottom)/2}}
 function paint(){
  z=clamp(z,1,5)
  const k=Math.min(box.clientWidth/(img.naturalWidth||1),box.clientHeight/(img.naturalHeight||1))
  let ax=Math.max(0,(img.naturalWidth*k*z-box.clientWidth)/2),ay=Math.max(0,(img.naturalHeight*k*z-box.clientHeight)/2)
  x=clamp(x,-ax,ax);y=clamp(y,-ay,ay)
  img.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')'
  let b=$('#lightcontent button[data-act="zoomPage"]');if(b)b.textContent=z>1?'还原':'放大'
 }
 box.zoom=()=>{z=z>1?1:2.4;x=y=0;paint()}
 box.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true)
 box.onpointerdown=e=>{
  if(e.button!==0)return
  if(full)box.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(points.size===1)start={x:e.clientX,y:e.clientY,ox:x,oy:y,z}
  else if(full&&points.size===2){pinch={len:Math.max(1,length()),z,x,y,center:mid()};start=null}
 }
 box.onpointermove=e=>{
  if(!points.has(e.pointerId))return
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pinch&&points.size===2){
    let c=mid();z=clamp(pinch.z*length()/pinch.len,1,5)
    x=c.x+(pinch.x-pinch.center.x)*z/pinch.z;y=c.y+(pinch.y-pinch.center.y)*z/pinch.z;paint();suppress=performance.now()+350
  }else if(start&&z>1){
   let dx=e.clientX-start.x,dy=e.clientY-start.y
   if(Math.hypot(dx,dy)>5){x=start.ox+dx;y=start.oy+dy;paint();suppress=performance.now()+320}
  }
 }
 box.onpointercancel=()=>{points.clear();start=pinch=null}
 box.onpointerup=e=>{
  if(!points.delete(e.pointerId))return
  if(pinch){suppress=performance.now()+350;pinch=null;start=null;return}
  if(!start)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null
  if(z===1&&Math.abs(dx)>40&&Math.abs(dx)>1.45*Math.abs(dy)){suppress=performance.now()+340;turn(dx<0?1:-1)}
 }
 if(full){
  box.onwheel=e=>{e.preventDefault();z*=Math.exp(-e.deltaY*.002);paint()}
  box.onclick=e=>{if(performance.now()>suppress)box.zoom()}
 }
}
function frameContent(f,big){
 let [url,cap,day,video,thumb]=f;
 if(video)return '<video src="'+esc(url)+'" controls playsinline webkit-playsinline preload="none" poster="'+esc(thumb)+'" aria-label="'+esc(cap)+'"></video>'
 const image='<img draggable="false" decoding="async" alt="'+esc(cap)+'" src="'+esc(url)+'">'
 return big?image:btn('enlarge',image,'picture','全屏看图')
}
function arrows(frames,big=false){
 return '<div class="frame-nav">'+(frames.length>1?btn('photo:-1','上张','mini')+'<span>'+(photoIndex+1)+' / '+frames.length+'</span>'+btn('photo:1','下张','mini'):'')+(big&&!frames[photoIndex][3]?btn('zoomPage','放大','mini'):!big?btn('enlarge','全屏','mini'):'')+'</div>'
}
function showFrame(i){
 const frames=post(activePost).media,n=frames.length;if(!n)return
 photoIndex=(i+n)%n
 const f=frames[photoIndex],box=$('#frame')
 box.querySelector('video')?.pause()
 box.innerHTML='<div class="photo">'+frameContent(f,false)+'</div><p>'+esc(f[2].replaceAll('-','.'))+'　'+esc(f[1])+'</p>'+arrows(frames)+(n>1?'<div class="film">'+frames.map((m,j)=>btn('still:'+j,'<img loading="lazy" decoding="async" alt="第 '+(j+1)+' 张" src="'+esc(m[4])+'">'+(m[3]?'▶':''),j===photoIndex?'pick active':'pick')).join('')+'</div>':'')
 const current=box.querySelector('.active');if(current)current.parentNode.scrollLeft=current.offsetLeft-current.parentNode.clientWidth/2+27
 gesture(box.querySelector('.photo'),d=>showFrame(photoIndex+d))
 const media=box.querySelector('.photo :is(img,video)');media.onerror=()=>{if(media.isConnected)box.querySelector('.photo').textContent='这份影像暂时没加载好，请翻回来重试。'}
 const photo=media.closest('.photo')
 const fit=(w,h)=>{if(w&&h&&media.isConnected)photo.classList.toggle('tall',w<h)}
 if(f[3]){
  const poster=new Image()
  poster.onload=()=>fit(poster.naturalWidth,poster.naturalHeight);poster.src=f[4]
  media.addEventListener('loadedmetadata',()=>fit(media.videoWidth,media.videoHeight))
 }else{
  const resized=()=>fit(media.naturalWidth,media.naturalHeight)
  media.addEventListener('load',resized,{once:true});if(media.complete)resized()
 }
 if(lightbox.open&&$('.zoomed'))enlarge()
}
function enlarge(){
 const frames=post(activePost).media
 openBig('<div class="zoomed">'+frameContent(frames[photoIndex],true)+'</div>'+arrows(frames,true))
 gesture($('.zoomed'),d=>showFrame(photoIndex+d),true)
 const a=$('#frame video'),b=$('.zoomed video');if(a&&b&&a.currentTime)b.currentTime=a.currentTime
}

// WebView may discard the first synthetic click after a quick swipe. Consume single taps here.
if(touch){
 let single=null
 const lookup=e=>e.target.closest('[data-act="shrink"],[data-act="enlarge"],[data-act="readBig"]')
 document.addEventListener('touchstart',e=>{
  const el=lookup(e),t=e.touches[0]
  single=el&&e.touches.length===1?{el,x:t.clientX,y:t.clientY}:null
 },{passive:true,capture:true})
 document.addEventListener('touchcancel',()=>single=null,true)
 document.addEventListener('touchend',e=>{
  let a=single;single=null
  if(!a||!a.el.isConnected||e.touches.length||!e.cancelable)return
  const t=e.changedTouches[0]
  if(Math.hypot(t.clientX-a.x,t.clientY-a.y)>10)return
  e.preventDefault();a.el.click()
 },{passive:false,capture:true})
}
