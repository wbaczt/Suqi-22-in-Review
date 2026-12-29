"use strict";
// 这期报纸随游戏附送。原版展示库只提供回忆，不替换本期特刊。
const issueTitles=['封面 · 这回，测你','夸奖也要做对照实验','柔性梁招聘启事','最少转账次数','半角括号的入境手续','被拦下的酸梅汁','C 盘的老员工','不错，几个问题。','早八的国际新闻','带电脑','谁是上位机？'];
const issueFile=name=>window.V1_PRESS?.[name]||'press/'+name;
const printLabel=i=>i===0?'封面':String(i).padStart(2,'0');
const printName=i=>i===0?'这回，测你':issueTitles[i];
function press(){
 if(!atDoor('paper'))return;
 const list=issueTitles.map((title,i)=>btn('issue:'+(i+1),'<b>'+printLabel(i)+'</b><span>'+printName(i)+'</span>','issueLink')).join('');
 const pdf='<a class="pdfFile" href="'+issueFile('issue.pdf')+'" download="※这回，测你_B版_地下报社.pdf">保存原版 PDF</a>';
 show('issue','<span class="issueHouse">地下报社 · </span>这回，测你','<div class="pressDesk"><section class="pressLeaf"><button class="zoomPage" aria-label="放大阅读" data-act="readBig"><img draggable="false" id="pagePic"></button><div id="pageTools" class="pageTools"></div></section><aside class="contents"><div class="edition">EDITION B　/　年度吐槽特刊</div><h2>本期目录</h2><div class="issueList">'+list+'</div><div class="fileActions">'+pdf+btn('game:paper',has('paper')?'再印一份':'去盖章','key primary')+'</div></aside></div>','place:paper',btn('readBig','放大','smallKey'),'flush');
 swipePages($(".zoomPage"));issuePage(state.issue||1)
}
function issueTools(n,large=false){
 return '<button class="mini" data-act="issue:'+(n-1)+'" '+(n===1?'disabled':'')+'>上一页</button><b>'+n+' / '+issueTitles.length+'</b><button class="mini" data-act="issue:'+(n+1)+'" '+(n===issueTitles.length?'disabled':'')+'>下一页</button>'+(large?btn('zoomPage','放大','mini'):'')
}
function issuePage(n){
 if(screenName!=='issue')return;
 n=clamp(Math.trunc(n)||1,1,issueTitles.length);state.issue=n;save();
 const url=issueFile(String(n).padStart(2,'0')+'.jpg'),text='第 '+n+' 页 · '+issueTitles[n-1];
 if(!lightbox.open)$('.inside').scrollTop=0;
 const img=$('#pagePic');img.src=url;img.alt=text;
 $('#pageTools').innerHTML=issueTools(n);
 $$('.issueLink').forEach((e,i)=>{e.classList.toggle('current',i===n-1);e.setAttribute('aria-current',i===n-1?'page':'false')});
 const menu=$('.issueList'),current=$('.issueLink.current');
 if(current&&menu.scrollHeight>menu.clientHeight){
  const y=current.getBoundingClientRect().top-menu.getBoundingClientRect().top;
  if(y<0||y+current.offsetHeight>menu.clientHeight)menu.scrollTop+=y-menu.clientHeight/2+current.offsetHeight/2
 }
 if(lightbox.open&&$('.paperZoom'))bigIssue()
}
function bigIssue(){
 if(screenName!=='issue')return;
 const n=state.issue;
 openBig('<div class="paperZoom" tabindex="0" aria-label="特刊大图，可点击切换缩放"><img src="'+esc($('#pagePic').src)+'" alt="'+esc($('#pagePic').alt)+'" draggable="false"></div><div class="pageTools large">'+issueTools(n,true)+'</div>');
 swipePages($('.paperZoom'))
}
function zoomPage(){document.querySelector('.paperZoom,.zoomed')?.zoom?.()}
function swipePages(el){gesture(el,d=>issuePage(state.issue+d),el.classList.contains('paperZoom'))}
