"use strict";
const moves={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',KeyW:'u',KeyA:'l',KeyS:'d',KeyD:'r',ShiftLeft:'fast',ShiftRight:'fast'};
function action(op,el){
 const [k,x]=op.split(':');if(!['sound','picktile'].includes(k))tick();
 switch(k){
 case 'close':closePane();break;
 case 'shrink':lightbox.close();break;
 case 'map':mapView();break;
 case 'showMap':mapView(x);break;
 case 'route':suggest(place(x));break;
 case 'setout':closePane();tip('走到门口按 F 进门，按 B 查看全城。',3500);break;
 case 'unmark':suggest(null);break;
 case 'passport':passport();break;
 case 'settings':settings();break;
 case 'reset':restart();break;
 case 'still':showFrame(+x);break;
 case 'help':help();break;
 case 'sound':audioOn=!audioOn;tick(true);$('#audio').innerHTML=icon(audioOn?'sound':'mute');$('#audio').title=audioOn?'关闭音效':'打开音效';$('#audio').setAttribute('aria-label',$('#audio').title);tip(audioOn?'机械音效已开启':'音效已关闭');break;
 case 'weather':state.weather=+x;save();closePane();tip(['云开了，萤火虫又出来了。','小梧桐顶的雨，追到这里了。','今年的雪，就下在这里吧。'][+x]);break;
 case 'scarf':state.scarf=+x;save();closePane();tip('鸭鸭换上了新围巾！');break;
 case 'zoomin':case 'zoomout':setZoom(state.zoom*(k==='zoomin'?1.20:1/1.20));save();break;
 case 'focus':cam.pan=false;cam.x=hero.x;cam.y=hero.y-68;setZoom(1);save();break;
 case 'interact':interact();break;
 case 'place':openPlace(x);break;
 case 'ducks':duckGuide();break;
 case 'game':startGame(x);break;
 case 'album':album(x||'all');break;
 case 'returnBook':album(bookKey,true);break;
 case 'postLink':openStory(x,posts.map(v=>v.id),'album');break;
 case 'issue':issuePage(+x);break;
 case 'post':openStory(x,bookList,'returnBook');break;
 case 'lead':openStory(x,posts.filter(v=>v.zone===post(x).zone).map(v=>v.id),'place:'+post(x).zone);break;
 case 'letter':letter();break;
 case 'press':press();break;
 case 'night':nightPage();break;
 case 'readBig':bigIssue();break;
 case 'zoomPage':zoomPage();break;
 case 'shuffle':shufflePost();break;
 case 'fav':fav();break;
 case 'turn':turnStory(+x);break;
 case 'photo':showFrame(photoIndex+(+x));break;
 case 'enlarge':enlarge();break;
 case 'ticket':souvenir(x);break;
 case 'download':download($('#souvenir'),'苏祁的发条小城_'+(el.dataset.id||'22'));break;
 case 'start':duckQuest();break;
 case 'find':suggest(hiddenDucks()[0]||place('days'));break;
 case 'again':startGame(currentGame);break;
 case 'guide':guideNext();break;
 case 'wish':cake();break;
 case 'auto':autoStory();break;
 case 'endauto':stopAuto();story(activePost);break;
 default:gameAction(k,x,el);
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el&&!el.disabled)action(el.dataset.act,el)});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select,video'))return;
 if(screenName==='issue'&&['ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();if(!e.repeat)issuePage(state.issue+(e.code==='ArrowRight'?1:-1));return}
 if(lightbox.open){if($('.zoomed')&&screenName==='story'&&['ArrowRight','ArrowLeft'].includes(e.code))showFrame(photoIndex+(e.code==='ArrowRight'?1:-1));return}
 if(panel.open){
  if(screenName==='welcome'&&['KeyF','KeyB','Enter'].includes(e.code)){e.preventDefault();closePane();if(e.code==='KeyB')mapView();return}
  if(screenName==='map'&&(e.code==='KeyB'||e.code==='KeyM')){e.preventDefault();if(!e.repeat)closePane();return}
  if(screenName==='story'&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();turnStory(e.code==='ArrowLeft'?-1:1)}
  if(screenName==='game'&&e.code==='Space'&&$('.spaceAction')){e.preventDefault();if(!e.repeat)$('.spaceAction').click()}
  return
 }
 if(moves[e.code]){e.preventDefault();keys.add(moves[e.code]);if(!e.repeat&&moves[e.code]!=='fast')step(.032);markPad();return}
 if(e.code==='KeyF'){e.preventDefault();if(!e.repeat)interact()}
 if(e.repeat)return;
 if(e.code==='KeyM'||e.code==='KeyB')mapView();
 if(e.code==='KeyR')album();
 if(e.code==='Escape'){halt();cam.pan=false;suggestion=null}
});
window.addEventListener('keyup',e=>{keys.delete(moves[e.code]);markPad()});
window.addEventListener('blur',()=>{if(!panel.open)halt()});
window.addEventListener('pagehide',persist);
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
function markPad(){$$('[data-dir]').forEach(el=>el.classList.toggle('held',keys.has(el.dataset.dir)))}
const pad=$('#pad');
let padId=null,dir='';
function padMove(e){
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 let ratio=Math.abs(x)/(Math.abs(y)||.01),horizontal=ratio>1.14||(ratio>.87&&['l','r'].includes(dir))
 let next=Math.hypot(x,y)<r.width*.085?'':horizontal?(x>0?'r':'l'):(y>0?'d':'u')
 if(next===dir)return
 if(dir)keys.delete(dir);dir=next;if(dir)keys.add(dir);markPad()
}
function releasePad(e){if(padId===null||e&&e.pointerId!=null&&e.pointerId!==padId)return;keys.delete(dir);padId=null;dir='';markPad();persist()}
pad.onpointerdown=e=>{if(padId!==null)return;e.preventDefault();pad.setPointerCapture(e.pointerId);padId=e.pointerId;way=[];padMove(e);if(keys.size)step(.032)}
pad.onpointermove=e=>{if(padId===e.pointerId&&!panel.open)padMove(e)}
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=releasePad
window.addEventListener('blur',()=>releasePad())
canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,panning:false}};
canvas.onpointermove=e=>{
 if(!e.isPrimary)return;
 if(drag){let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(drag.panning||Math.hypot(dx,dy)>8){drag.panning=true;cam.pan=true;way=[];cam.x=drag.cx-dx/scale;cam.y=drag.cy-dy/scale;constrain()}}
 else{let r=canvas.getBoundingClientRect(),p=worldPos(e.clientX-r.left,e.clientY-r.top);
 canvas.style.cursor=clearRoad(p.x,p.y)?'crosshair':'grab'}
};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{if(!e.isPrimary)return;if(drag&&!drag.panning)clickTown(e);drag=null};
canvas.onwheel=e=>{e.preventDefault();setZoom(state.zoom*Math.exp(-e.deltaY*.0012));persist()};
initTown();
shared();

