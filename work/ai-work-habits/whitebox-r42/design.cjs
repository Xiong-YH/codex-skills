const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const art=require('./art.cjs');
const root=path.resolve(__dirname,'..'),previous=path.join(root,'whitebox-r41');
const skill=path.resolve(root,'../../skills/pixel-video-director');
const model=require(path.join(skill,'assets/director-workspace/model.js'));
const load=(dir,name)=>JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
const project=load(previous,'script-creator.json'),sound=load(previous,'audio-cues.json');
const timeline=model.timeline(project), originalCopy=JSON.stringify(project.stages.copy);
const q=t=>Math.round(t*24)/24, frame=1/24;
let shot,plan,start;
function select(id,action){
  const row=timeline.find(r=>r.segment.id===id);
  shot=row.segment;plan=shot.plan;start=row.start;
  if(action)shot.description=plan.action=action;
}
function nativeKeys(entries){
  const keys=[];
  for(const [t,attrs] of entries){
    const k={at:q(t),...attrs};
    if('x'in k)k.x/=9.6;if('y'in k)k.y/=5.4;
    if(keys.at(-1)?.at===k.at)Object.assign(keys.at(-1),k);else keys.push(k);
  }
  return keys;
}
function add(name,id,x,y,w,keys=[],screen=false,pivot){
  const a=art[name];
  const e={id,label:id,kind:'box',x:x/9.6,y:y/5.4,w:w/9.6,h:w*a.h/a.w/5.4,image:a.image,keyframes:nativeKeys(keys)};
  if(screen)e.layer='screen';if(pivot)e.pivot={x:pivot[0]/9.6,y:pivot[1]/5.4};
  plan.elements.push(e);return e;
}
function keep(ids){plan.elements=plan.elements.filter(e=>ids.includes(e.id));}
function drop(...ids){plan.elements=plan.elements.filter(e=>!ids.includes(e.id));}
function change(id,keys){
  const e=plan.elements.find(el=>el.id===id);
  if(!e)throw Error(shot.id+' missing '+id);
  e.keyframes=nativeKeys(keys);
}
function span(a,b){
  const k=a>0?[[0,{opacity:0}],[a-frame,{opacity:0}],[a,{opacity:1}]]:[[0,{opacity:1}]];
  if(b!==undefined)k.push([b-frame,{opacity:1}],[b,{opacity:0}]);
  return k;
}
function disappear(b){return [[b-frame,{opacity:1}],[b,{opacity:0}]];}
function soundAt(t,kind){sound.events.push({shot:shot.id,frame:Math.round((start+t)*24),kind});}
function firstSound(kind){sound.events=sound.events.filter(e=>e.shot!==shot.id||e.kind!==kind);}
function cam(...beats){
  // Anchors name the subject in the 960 x 540 layout. A repeated state holds the shot.
  const keys=[];
  for(const [t,z,px=480,py=270] of beats){
    const lim=50*(z-1), clamp=v=>Math.max(-lim,Math.min(lim,v));
    const next={at:q(t),scale:z,x:clamp(z*(480-px)/9.6),y:clamp(z*(270-py)/5.4)};
    const prev=keys.at(-1);
    if(prev && next.at-prev.at>=.28 && (next.scale!==prev.scale||next.x!==prev.x||next.y!==prev.y)){
      for(const [u,a] of [[.25,.12],[.75,.89]]){
        const at=q(prev.at+(next.at-prev.at)*u);if(at<=prev.at||at>=next.at)continue;
        keys.push({at,scale:prev.scale+(z-prev.scale)*a,x:prev.x+(next.x-prev.x)*a,y:prev.y+(next.y-prev.y)*a});
      }
    }
    keys.push(next);
  }
  plan.camera={keyframes:keys};
}
function watchInsert(a,b,ending=false){
  const hit=q(a+.63),end=b-frame;
  const keys=span(a,b);
  add(ending?'timerEnding':'timerOpening','掐表特写',0,0,960,keys,true);
  add('crown','按钮',618,99,56,[...span(a),[hit-.125,{y:99}],[hit,{y:109}],[hit+.125,{y:109}],[hit+.25,{y:99}],...disappear(b)],true);
  add('dial','秒表盘',508,112,280,keys,true);
  add('timerNeedle','转动的秒针',633,140,24,[...span(a),[hit,{rotation:ending?94:0}],[end,{rotation:ending?94+(end-hit)*118:(end-hit)*118}],[b,{opacity:0}]],true,[645,247]);
  add('timerFinger','按秒表的食指',606,-91,328,[...span(a),[hit-.33,{y:-68,x:634}],[hit-.16,{y:-49,x:610}],[hit,{y:-14,x:605}],[hit+.13,{y:-14,x:605}],[hit+.34,{y:-67,x:620}],[hit+.53,{y:-80,x:643}],...disappear(b)],true);
  soundAt(hit,'tick');
  for(let t=hit+.5;t<end;t+=.5)soundAt(t,'tick');
}
function pageBridge(id,next){
  select(id);const d=plan.duration;
  add('sweep','纸页擦镜',960,0,960,[[0,{x:968}],[d-.29,{x:968}],[d-.17,{x:803}],[d-.08,{x:395}],[d,{x:0}]],true);
  soundAt(d-.18,'paper');
  select(next);
  add('sweep','纸页掠出',0,0,960,[[0,{x:0}],[.08,{x:-348}],[.17,{x:-767}],[.29,{x:-968}],[.33,{opacity:0}]],true);
}
select('s01','标题分三拍进入，开场最后一拍从封面退到教室。');
cam([0,1.16,420,243],[.83,1.0],[2.3,1.0],[3.92,1.045,500,258]);
select('s02','从学生的听讲反应切到演示页，再转回他的表情。');
cam([0,1.46,285,255],[3.5,1.46,285,255],[3.92,1.20,364,251],[5.17,1.20,364,251],[5.79,1.29,627,219],[8.95,1.29,627,219],[9.45,1.55,279,233],[11.46,1.55,279,233]);
select('s03','两人排练，切秒表和稿纸的桌面特写，食指按下，转回探头发问的同学。');
cam([0,1.26,555,233],[2.9,1.26,555,233],[3.28,1.42,640,224],[4.95,1.42,640,224],[5,1.48,255,227],[7.64,1.48,255,227],[8.22,1.23,625,213],[12.46,1.23,625,213]);
firstSound('tick');watchInsert(3.16,5);
select('s04');cam([0,1.05],[1.83,1.05],[2.42,1.32,394,211],[5.96,1.32,394,211]);
select('s05','从群聊甩出一叠附件，在桌上交错堆起，听到二十篇时落上计数。');
drop('sheetA','sheetB');
for(let i=0;i<6;i++){
  const t=2.75+i*.43,x=424+i*7,y=161-i*2;
  add('attachment','飞来的附件'+(i+1),246,183,77,[[0,{opacity:0}],[t-frame,{opacity:0}],[t,{opacity:1,x:246,y:183,rotation:-15,scale:.73}],
  [t+.23,{x:328,y:117-i*3,scale:1.15,rotation:5+i}],[t+.44,{x:x-14,y:y-13,scale:1.07,rotation:12-i*2}],[t+.54,{x,y,scale:1,rotation:3-i}]],false);
  if(i%2===0)soundAt(t+.54,'paper');
}
cam([0,1.29,284,219],[2.67,1.29,284,219],[3.2,1.12,424,225],[5.75,1.12,424,225],[6.2,1.37,493,212],[7.6,1.37,493,212],[8.22,1.22,599,267],[11.96,1.22,599,267]);
select('s06','语音亮起时切到消息，波形随语音跳动；在最后一句跟着输入框删字和开表。');
const voice=plan.elements.find(e=>e.id==='voice').keyframes.at(-1).at;
const pulse=[...span(voice)];
for(let j=0;j<22;j++)pulse.push([voice+.17+j*.235,{scale:[.73,1.04,.86,1.16][j%4]}]);
pulse.push([8.46,{opacity:1}],[8.58,{opacity:0}]);add('wave','语音波形',702,100,73,pulse);
cam([0,1.30,359,262],[.83,1.30,359,262],[1.46,1.32,606,198],[3.5,1.32,606,198],[6.5,1.43,617,203],[8.5,1.43,617,203],[8.95,1.24,593,272],[11.46,1.24,593,272]);
select('s08');cam([0,1.28,385,237],[1.16,1.30,495,237],[1.58,1.30,495,237],[2.15,1.54,340,233],[3.3,1.54,340,233],[3.88,1.13,432,238],[5.46,1.13,432,238]);
select('s09','文章先从左侧扇开，再循两条轨迹折进对应行。笔尖接力落到观点、数字、出处。');
keep(['tab1','stack','grid','rowA','rowB','aiFields']);
for(const [name,t,r,ty,rx] of [['sheetA',.50,-13,196,363],['sheetB',1.04,10,248,372]]){
  const e=name.endsWith('A')?'rowA':'rowB',land=t+1.58;
  add(name,'入表'+name,91,145,115,[[0,{opacity:0}],[t-frame,{opacity:0}],[t,{opacity:1,scale:.75}],
    [t+.33,{x:140,y:100,rotation:r,scale:1.07}],[t+.79,{x:150,y:100,rotation:r}],
    [t+1.11,{x:242,y:77,rotation:-r,scale:.97}],[t+1.42,{x:rx-20,y:ty-40,scale:.62,rotation:4}],
    [land,{x:rx,y:ty-42,scale:.23,rotation:0}],[land+.09,{opacity:0}]]);
  change(e,[[0,{opacity:0}],[land-frame,{opacity:0}],[land,{opacity:1,x:382}],[land+.17,{x:370}]]);soundAt(land,'paper');
}
const cols=[400,566,730];
for(const [i,x] of cols.entries()) {
  const t=[3.77,4.65,5.67][i];
  add('marker','划过第'+(i+1)+'列',x,169,78,[[0,{opacity:0}],[t-frame,{opacity:0,scale:.02}],[t,{opacity:1,scale:.02}],[t+.30,{scale:1}]],false,[x,173]);
}
add('pencil','沿列移动的笔',393,144,103,[[0,{opacity:0}],[3.42,{opacity:0,y:100}],[3.76,{opacity:1,y:151,x:396}],[4.08,{x:464,y:148}],[4.42,{x:464,y:148}],[4.65,{x:561,y:149}],[4.96,{x:630,y:148}],[5.32,{x:630,y:148}],[5.66,{x:726,y:149}],[5.99,{x:798,y:146}],[6.46,{x:804,y:133,opacity:0}]]);
cam([0,1.08],[2.80,1.08],[3.42,1.28,595,222],[6.5,1.28,595,222],[6.97,1.13,517,223],[8.45,1.13,517,223]);
select('s10','室友用笔把上下两行先后圈出，两个相反标题随后从各自行移到桌边。');
drop('circleMark','circleB');
for(const [r,y,a] of [[0,171,1.05],[1,230,1.77]]){
 for(let j=1;j<=6;j++){
   const on=q(a+(j-1)*.083333),off=j===6?undefined:q(a+j*.083333);
   add('drawOval'+j,'圈线'+r+'-'+j,197,y,159,span(on,off));
 }
}
cam([0,1.1],[.86,1.1],[1.22,1.37,380,228],[2.8,1.37,380,228],[3.26,1.17,454,236],[5.45,1.17,454,236],[5.9,1.03],[7.46,1.03]);
select('s13','镜头从第一篇横移到第二篇，顺着鼠标点击从标题追到来源，再落到发给 AI 的问题。');
cam([0,1.12],[2.72,1.12],[3.16,1.53,290,205],[3.75,1.53,290,205],[4.32,1.52,674,205],[6.34,1.52,674,205],[6.92,1.10],[8.48,1.10],[8.94,1.30,486,258],[12.1,1.30,486,258],[13.48,1.37,486,263]);
select('s14','镜头先找到图书馆报告，再横移到手机阅读报告，最后两份原文一起留在桌面。');
cam([0,1.05],[.8,1.05],[1.67,1.43,290,233],[3.8,1.43,290,233],[4.32,1.43,663,233],[5.65,1.43,663,233],[6.43,1.07]);
select('s15','两枚单位章落下时分别切近，最后拉回，让观众自行比较。');
const marks=['stampA','stampB'].map(id=>plan.elements.find(e=>e.id===id).keyframes.at(-2).at);
cam([0,1.10],[marks[0]-.46,1.10],[marks[0]-.08,1.50,297,255],[marks[1]-.44,1.50,297,255],[marks[1]-.04,1.50,662,255],[3.68,1.50,662,255],[4.24,1.05],[5.95,1.05]);
select('s18','室友转电脑，镜头跟过桌子到室友抛出的那个问题。');
cam([0,1.08],[2.49,1.08],[3.02,1.34,470,226],[3.65,1.34,470,226],[4.25,1.46,628,223],[6.96,1.46,628,223]);
select('s19','接过 AI 稿子，镜头先看主角清嗓，再读到纸上的空话。');
cam([0,1.10],[2.58,1.10],[3.40,1.48,286,234],[5.16,1.48,286,234],[5.28,1.38,500,196],[8.96,1.38,500,196]);
select('s20','室友抬头，切桌面：纸先立起再翻面贴桌，手在纸边缓一下。主角抬头接话。');
cam([0,1.58,681,208],[1.70,1.58,681,208],[1.75,1.48,308,230],[4,1.48,308,230],[4.60,1.20,436,228],[6.96,1.20,436,228]);
const enter=1.75,exit=3.58,sheetStart=2.08,impact=q(sheetStart+12/24);
add('deskInsert','扣稿桌面',0,0,960,span(enter,exit),true);
add('pageShadow','落下的影子',300,328,436,[...span(enter),[sheetStart,{scale:.6,opacity:.5}],[impact,{scale:1,opacity:.9}],...disappear(exit)],true);
const pageFrames=[0,3,5,6,7,8,9,10,12];
for(let j=0;j<9;j++){
  const on=!j?enter:sheetStart+pageFrames[j]/24;
  const off=j===8?exit:sheetStart+pageFrames[j+1]/24;
  add('turnSheet'+j,'稿纸翻面'+j,257,111,485,span(on,off),true);
}
add('paperArm','扣下纸稿的手',527,97,747,[...span(enter),[sheetStart,{x:527,y:97}],[sheetStart+.18,{x:544,y:112}],[sheetStart+.34,{x:581,y:180}],[impact,{x:603,y:234}],[impact+.12,{x:604,y:232}],[impact+.37,{x:630,y:203}],[3.38,{x:660,y:185,rotation:0}],...disappear(exit)],true);
firstSound('paper');soundAt(impact,'knock');
select('s21','电子书的页角跟着手指翻过，摄影机沿桌面向右，图书馆的记录保持原样，最后回到室友点头。');
add('leaf','翻页的纸角',184,187,90,[[0,{opacity:0}],[1.10,{opacity:0,scale:.12}],[1.20,{opacity:1,scale:.20,x:188,y:192}],[1.45,{scale:.78,x:192,y:169,rotation:-9}],[1.67,{scale:1,x:184,y:144,rotation:-17}],[1.86,{scale:.64,x:169,y:125,opacity:0}],[4.10,{scale:.15,x:197,y:199,rotation:0,opacity:0}],[4.20,{opacity:1}],[4.45,{scale:.85,x:179,y:157,rotation:-13}],[4.64,{scale:.60,x:169,y:130,opacity:0}]]);
soundAt(1.4,'paper');
cam([0,1.35,306,229],[3.86,1.35,306,229],[4.66,1.46,304,229],[5.2,1.46,304,229],[5.93,1.48,641,233],[7.78,1.48,641,233],[8.4,1.22,446,229],[10.96,1.22,446,229]);
select('s23','老师问出处，切到原报告的放大画面；指针划过借出的册数，再回到学生和留下的问号。');
cam([0,1.05],[1.21,1.05],[1.79,1.42,670,211],[4.42,1.42,670,211],[4.96,1.58,269,206],[8.98,1.58,269,206],[9.48,1.46,609,214],[12.5,1.46,609,214],[13.02,1.30,351,244],[14.65,1.30,351,244],[15.43,1.04]);
add('cursor','指向投影的指针',247,170,34,[...span(4.54),[4.85,{x:172,y:172}],[5.07,{x:162,y:177,scale:.76}],[5.29,{x:168,y:183,scale:1}],[6.62,{x:168,y:183}],[7.07,{x:154,y:202}],[8.15,{x:294,y:201}],[8.67,{x:306,y:192,opacity:0}]]);
select('s24','先看到前排仍在练，再回到开场那只秒表，另一遍开始。');
cam([0,1.08],[2.14,1.08],[2.75,1.42,288,205],[5.71,1.42,288,205],[6.22,1.26,557,226],[9.42,1.26,557,226]);
firstSound('tick');watchInsert(7.46,9.50,true);
select('s25','先看昨晚的练习，再转到今天抬头作答的动作，最终退回完整答题画面。');
cam([0,1.03],[3.5,1.03],[4.13,1.19,387,217],[7.34,1.19,387,217],[7.91,1.40,643,227],[9.68,1.40,643,227],[10.12,1.56,658,215],[11.08,1.56,658,215],[11.93,1.0],[12.96,1.0]);
pageBridge('s06','s07');pageBridge('s11','s12');pageBridge('s16','s17');
project.revision=42;project.projectId='ai-work-habits-r42';
project.stages.director.agreements='r41 全文与字幕节奏。r42 加入掐表、扣稿特写和纸张入表动作，章末保留阅读停顿。';
for(const seg of project.stages.director.segments){
  try {model.validatePlan(seg.plan,new Set(seg.cueIds));}catch(err){throw Error(seg.id+': '+err.message);}
}
for(const seg of project.stages.director.segments)seg.plan.basis=model.segmentBasis(project,seg);
assert.equal(JSON.stringify(project.stages.copy),originalCopy);
model.validate(project);
const save=(name,data)=>fs.writeFileSync(path.join(__dirname,name),data);
save('script-creator.json',JSON.stringify(project)+'\n');
require(path.join(skill,'scripts/build-workspace.cjs')).build(project,path.join(__dirname,'script-creator.html'));
sound.events.sort((a,b)=>a.frame-b.frame);save('audio-cues.json',JSON.stringify(sound,null,2)+'\n');
console.log(timeline.length+' shots, '+project.stages.copy.length+' cues, '+timeline.at(-1).end+'s');
