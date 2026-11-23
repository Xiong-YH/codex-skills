/* Build this animatic from the exact r41 reading script. Run from any working directory. */
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {art,placard,blue}=require('./props.cjs');
const root=path.resolve(__dirname,'..');
const skill=path.resolve(root,'../../skills/pixel-video-director');
const model=require(path.join(skill,'assets/director-workspace/model.js'));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const current=read(path.join(root,'script.json'));
const script=current.revision===41?current:read(path.join(root,'versions/script-r41.json'));
assert.equal(script.revision,41);
const blocks=script.beats.map(b=>b.text.split('\n\n'));
const copy=[],segments=[],audioEvents=[],used=script.beats.map(()=>[]);
const fps=24, q=t=>Math.round(t*fps)/fps;
let plan, sceneId, local=[], chapter, elapsed=0, words, localText;
function split(text) {
  const sentences=text.match(/[^。！？]+[。！？]*[」』”）]*|./gu)||[];
  const tokens=sentences.flatMap(sentence=>sentence.length<=26?[sentence]:
    (sentence.match(/[^，：、；]+[，：、；]*|./gu)||[]).flatMap(token=>token.split(/(?<=」)(?=「)/u)));
  const lines=[];let line='';
  for(const token of tokens){
    if(line && (line+token).length>26){lines.push(line);line='';}
    line+=token;
  }
  if(line)lines.push(line);
  if(lines.some(value=>value.length>28))throw Error('请给长字幕安排语义断点：'+lines.join('/'));
  assert.equal(lines.join(''),text);
  return lines;
}
function when(phrase,fallback=.1){
  if(!phrase)return fallback;
  const i=localText.indexOf(phrase);
  if(i<0)throw Error(sceneId+' 缺少动作对应的原句 '+phrase);
  const cue=local.find(c=>i>=c.begin&&i<c.end);
  return q(cue.from+(cue.to-cue.from)*(i-cue.begin)/(cue.end-cue.begin));
}
function cue(at,kind){audioEvents.push({shot:sceneId,frame:Math.round((elapsed+at)*fps),kind});}
function put(name,x,y,w,keys=[],opts={}) {
  const a=art[name];if(!a)throw Error(name);
  const e={id:opts.id||name,label:opts.label||name,kind:'box',x:x/9.6,y:y/5.4,w:w/9.6,h:(a.h*w/a.w)/5.4,image:a.image};
  if(keys.length)e.keyframes=keys.map(({at,...v})=>{const k={at:q(at),...v};if('x'in k)k.x/=9.6;if('y'in k)k.y/=5.4;return k;});
  if(opts.pivot)e.pivot={x:opts.pivot[0]/9.6,y:opts.pivot[1]/5.4};
  if(opts.screen)e.layer='screen';
  plan.elements.push(e);return e;
}
function arrive(name,x,y,w,t=.375,dx=0,dy=20,opt={}) {
  t=Math.max(.375,t);const start=t-.375;
  const keys=[{at:0,x:x+dx,y:y+dy,opacity:0}];
  if(start>.05)keys.push({at:start,opacity:0});
  keys.push({at:t-.17,x:x+.28*dx,y:y+.28*dy,opacity:.94},{at:t,x,y,opacity:1});
  return put(name,x,y,w,keys,opt);
}
function switchAt(t,on){return on?[{at:0,opacity:0},{at:t-1/fps,opacity:0},{at:t,opacity:1}]:[{at:0,opacity:1},{at:t-1/fps,opacity:1},{at:t,opacity:0}];}
function pose(a,b,x,y,w,t){put(a,x,y,w,switchAt(t,false));put(b,x,y,w,switchAt(t,true));}
function stamp(name,x,y,w,t) {
  t=Math.max(.375,t);put(name,x,y,w,[{at:0,opacity:0,scale:1.35,rotation:-9},{at:t-.25,opacity:0},{at:t-.125,opacity:1,scale:1.18},{at:t,scale:.93,rotation:-2},{at:t+.15,scale:1,rotation:0}]);cue(t,'stamp');
}
function camera(states){
  const keys=[];
  for(const [t,scale,x=0,y=0] of states){const p=keys.at(-1),f={at:q(t),scale,x,y};
    if(p&&p.at>=f.at)continue;
    if(p&&f.at-p.at>.28&&(p.scale!==scale||p.x!==x||p.y!==y)){
      for(const [u,v] of [[.23,.10],[.75,.92]])keys.push({at:q(p.at+(f.at-p.at)*u),scale:p.scale+(scale-p.scale)*v,x:p.x+(x-p.x)*v,y:p.y+(y-p.y)*v});
    }keys.push(f);
  }plan.camera={keyframes:keys};
}
function near(t,x=0,y=0,z=1.10){camera([[0,1],[Math.max(.16,t-.55),1],[Math.max(.8,t+.25),z,x,y]]);}
function desk(){put('desk',90,350,785);}
function dining(left='look',right='roomListen'){
  put(left,135,134,199);put(right,608,135,198);put('lap',382,247,161);desk();
}
function reportPair(t1=.375,t2=.8){arrive('fileA',80,170,358,t1,-42,5);arrive('fileB',517,170,358,t2,42,5);}
function watch(x,y,w,from=0){
  put('watch',x,y,w);
  const k=w/130,px=x+65*k,py=y+78*k,begin=Math.max(.125,from),end=plan.duration-.2;
  put('needle',px-9*k,py-44*k,18*k,[{at:0,rotation:0},{at:begin,rotation:0},{at:end,rotation:(end-begin)*78}],{pivot:[px,py]});
}
function peers(start=.55){
  const former=Math.max(.1,start-.32);
  put('peerRead',355,123,172,[{at:0,rotation:-2},{at:former,rotation:-2},{at:start+.34,rotation:2},{at:start+1.0,rotation:.5}],{pivot:[431,307]});
  put('peerTime',578,124,172,[{at:0},{at:former},{at:start+.16,y:127,rotation:-3},{at:start+.52,y:124,rotation:0}],{pivot:[667,309]});
  put('desk',301,321,515);
}
function tableRows(t1=.5,t2=.9){
  put('grid',188,110,601);arrive('rowA',203,180,572,t1,-35,0);arrive('rowB',203,239,572,t2,-35,0);
}
function fileFlight(name,x,y,w,t){
  put(name,81,162,130,[{at:0,opacity:0},{at:t-.46,opacity:0},{at:t-.40,opacity:1,rotation:-7},{at:t-.23,x:(81+x)*.5,y:y-54,rotation:3},{at:t,x,y,scale:w/130,rotation:0},{at:t+.1,opacity:0}]);cue(t,'paper');
}
function scene(b,title,paras,bg,description,draw,{role='body',audio='normal'}={}){
  chapter=b;sceneId='s'+String(segments.length+1).padStart(2,'0');used[b].push(...(role==='body'?paras:[]));
  const material=role==='chapter'?[script.beats[b].stage]:role==='recap'?[script.beats[b].recap]:paras.map(i=>blocks[b][i]);
  words=material.flatMap(split);local=[];localText=words.join('');
  let offset=0,t=0;
  for(const text of words){
    const id='q'+String(copy.length+1).padStart(3,'0');
    const count=[...text.replace(/[\s，。！？：、。「」『』]/g,'')].length;
    const duration=role==='chapter'?2.5:Math.max(1.55,Math.ceil((count/6.25+.28)*4)/4);
    copy.push({id,stage:script.beats[b].stage,intent:title,text});
    local.push({cueId:id,from:t,to:t+duration,begin:offset,end:offset+text.length});
    t+=duration;offset+=text.length;
  }
  const dur=Math.ceil(t*2)/2;local.at(-1).to=dur;
  plan={duration:dur,background:{color:'#f6efdb',image:art[bg].image,description:bg},elements:[],subtitles:local.map(({cueId,from,to})=>({cueId,from,to})),transition:'cut',action:description,layout:'16:9。人物与纸面动作在上方，下方独立字幕。',audio:'配乐与提示音见同版 MP4。'};
  if(!['chapter','recap'].includes(role)&&sceneId!=='s01')put('tab'+b,45,35,162,[],{screen:true});
  draw(dur);
  segments.push({id:sceneId,moduleId:'m'+b,title,description,cueIds:local.map(i=>i.cueId),plan,soundMode:audio});
  elapsed+=dur;
}
function divider(b,object){
  const title=script.beats[b].stage.split('　')[1];
  const k='chapter'+b;placard(k,485,171,'第'+'一二三'[b-1]+'章',[title],blue,'#fff0cf');
  scene(b,title,[],'ledgerSet','章节纸页落下，保留下个镜头将用的道具。',()=>{
    arrive(k,79,107,493,.46,-42,0);arrive(object,object==='search'?592:637,147,object==='search'?281:151,.69,14,15);put('pencil',516,318,148);cue(.46,'paper');
    // The entire chapter heading is typeset on the board.
    plan.subtitles=[];
  },{role:'chapter',audio:'chapter'});
}
function recap(b,object,tag,lines){
  const k='recap'+b;placard(k,515,186,'章末小结',lines,blue,'#fff2ce');
  scene(b,'章末留屏 · '+tag,[],'ledgerSet','本章用过的实物留在左边，右边的笔记落稳后给足阅读时间。',()=>{
    arrive(object,86,133,194,.42,-32,5);arrive(k,332,102,519,.66,0,28);arrive('paperPin',351,87,42,.85,-6,-14);cue(.67,'paper');
  },{role:'recap',audio:'recap'});
}
scene(0,'片名与案例',[0,1],'coverSet','主角看向计时器。标题随三笔落下，秒针启动。',()=>{
  arrive('hook1',70,69,260,.38,-28);arrive('hook2',62,150,432,.58,-40);arrive('hook3',61,249,435,.79,-48);
  put('look',554,92,246);put('desk',520,360,401);watch(765,198,90);arrive('answerMark',71,348,282,.95,-35,0);
  plan.subtitles=plan.subtitles.slice(1);
  cue(.79,'tap');
});
scene(0,'空白的第一页',[2],'class41','先看学生，再揭出只填了标题的演示页。',()=>{
  put('think',89,133,202);put('lap',233,259,137);put('desk',60,350,367);
  const t=when('可明天');arrive('proj41',438,94,402,t,45,12);arrive('onlyTitle',482,314,247,when('就一个标题'),4,14);near(t,0,1);
});
scene(0,'一个念，一个掐表',[3,4,5],'class41','前排两位学生隔桌排练，秒针启动；主角探头，前排亮出开场稿。',()=>{
  const action=when('给你掐'),ask=when('你探头'),reply=when('才写了');
  peers(action);put('lap',444,253,132);watch(680,234,84,action);cue(action,'tick');
  put('look',56,158,164,[{at:0,x:12,opacity:.72},{at:ask-.25,x:12},{at:ask+.15,x:62,opacity:1,rotation:3}]);put('desk',35,334,208,[],{id:'backDesk'});
  put('timerWords',388,63,260,[...switchAt(ask,false)]);arrive('readyWords',62,84,245,ask+.42,-18,0);
  arrive('practiceSheet',706,52,198,reply+.5,20,-9);near(ask,1,1,1.06);
});
scene(0,'选题与上场顺序',[6],'ledgerSet','题目变成一页 PPT；原稿的问号在右下角被圈起。',()=>{
  arrive('proj41',155,76,465,.45,-28,10);arrive('student',645,137,163,.85,23,3);put('desk',590,315,247);
  arrive('circleMark',402,196,63,when('少了吗')-.12,-4,4);near(when('明天')+.5,1.5,1,1.06);
});
scene(0,'小组群的二十篇文章',[7],'ledgerSet','群聊掠出两张文章页，叠成二十篇。草稿输入框在右侧出现，停在发送前。',()=>{
  const count=when('二十篇'),msg=when('打开 AI');
  arrive('chat',63,105,345,.46,-45,0);arrive('sheetA',327,150,110,when('我找的')+.40,-30,-22);
  arrive('sheetB',339,177,110,when('你挑挑')+.25,-22,-18);arrive('stack',440,154,176,count,18,-18);stamp('num41',581,138,67,count+.4);
  arrive('chatAsk',472,258,364,msg+.38,27,12);cue(.46,'ping');near(msg,-2,0,1.075);
});
scene(0,'留出处，再开表',[8,9],'roomSet','语音打断尚未发出的讲稿指令；输入内容逐段删去，留下空表。',()=>{
  const erased=when('删了'),grid=Math.min(plan.duration-1.05,when('空表'));
  put('student',88,145,184);put('desk',69,345,266);put('phone',232,248,61);
  arrive('voice',410,83,411,when('语音')+.25,43,0);cue(when('语音')+.25,'ping');
  put('chatAsk',408,232,375,switchAt(erased,false));
  put('chatErase',408,232,375,[...switchAt(erased,true),{at:erased+.25,opacity:1},{at:erased+.30,opacity:0}]);
  put('chatBlank',408,232,375,switchAt(erased+.30,true));arrive('grid',415,224,385,grid+.12,0,19);cue(grid,'tap');
});
divider(1,'stack');
scene(1,'先试着手抄一行',[0],'ledgerSet','铅笔划出一个数字，又从表格退回文章的出处。',()=>{
  put('stack',71,172,142);put('sheetA',267,109,171);put('grid',491,156,350);
  const back=when('又翻回去');put('pencil',328,203,107,[{at:0},{at:.64,x:375,y:191},{at:1.2,x:501,y:214},{at:back+.63,x:321,y:237},{at:back+1.2,x:374,y:235}]);
  arrive('tagA',288,283,113,back+.65,0,12);cue(back+.65,'paper');near(back,2,0);
});
scene(1,'让文章落进表格',[1],'ledgerSet','A、B 分别从文章堆落到表格的两行，出处列随后显出。',()=>{
  const t=Math.max(1,when('一篇占一行'));put('stack',75,144,157);arrive('grid',357,125,510,.6,42,0);
  fileFlight('sheetA',384,180,46,t);arrive('rowA',370,187,486,t,-21,0);
  fileFlight('sheetB',383,236,46,t+.67);arrive('rowB',370,239,486,t+.67,-23,0);
  arrive('aiFields',65,271,202,1.1,0,16);arrive('greenUnderline',720,265,94,when('出处')+.22,-12,0);
});
scene(1,'室友圈出相反的标题',[2,3],'ledgerSet','表中两个观点被依次圈起，对应 A、B 标题移到两侧。',()=>{
  tableRows();const a=when('圈了'),b=when('这篇说'),other=when('底下这篇');arrive('circleMark',197,168,164,a+.25,-10,2);arrive('circleMark',197,226,164,a+.7,-10,2,{id:'circleB'});
  arrive('ticketA',87,307,310,b+.25,-32,0);arrive('ticketB',555,307,310,other+.28,34,0);cue(other+.28,'paper');
});
recap(1,'grid','三列表',['一篇一行','观点  /  数字  /  出处']);
divider(2,'search');
scene(2,'两个链接，两个原报告',[0,1],'boardSet','标题留在各自一侧，点击从文章出处进到报告来源，再提出查原话的请求。',()=>{
  put('ticketA',81,97,334);put('ticketB',543,97,334);const link=when('两个链接'),ask=when('这俩标题');
  put('cursor',245,167,32,[{at:0},{at:link,x:245,y:150},{at:link+.70,x:690,y:153},{at:ask-.3,x:690,y:153},{at:ask+.40,x:525,y:285}]);
  arrive('foundA',82,198,331,link+.35,0,-25);arrive('foundB',544,198,331,link+.85,0,-25);cue(link+.35,'tap');
  arrive('aiLink',306,282,346,ask+.46,0,32);cue(ask+.46,'paper');
});
scene(2,'原话：借的书与读的人',[2],'boardSet','两个原报告错拍出现，先落书册，再落手机和读者，各自保留单位。',()=>{
  const a=when('第一份'),b=when('第二份');
  put('ticketA',82,85,326);put('ticketB',544,85,326);arrive('fileA',80,183,338,a+.38,0,-27);arrive('fileB',540,183,338,b+.38,0,-27);
  arrive('book',166,324,94,a+.65,0,15);arrive('phone',653,326,47,b+.65,0,15);arrive('student',711,310,70,b+.80,12,0);cue(a+.38,'paper');cue(b+.38,'paper');
});
scene(2,'册与人，各归一边',[3],'boardSet','沿两份报告底部的单位分别盖章，最后拉回同屏比较。',()=>{
  reportPair();const a=when('一个数书'),b=when('一个数人');
  stamp('stampA',215,308,123,a+.12);stamp('stampB',654,308,123,b+.12);
  camera([[0,1],[a-.28,1],[a+.14,1.08,3,1],[b-.08,1.08,3,1],[b+.48,1.08,-3,1],[plan.duration-.28,1]]);
});
recap(2,'reportA','两个单位',['图书馆借出多少册？','多少人用手机看书？']);
divider(3,'draft');
scene(3,'把 PPT 转给室友看',[0],'roomSet','宿舍同桌，室友把单位页转向学生，留下明天怎么讲的问题。',()=>{
  dining();const show=when('并排');arrive('twoUnits',358,104,238,show+.32,-24,14);put('pencil',516,324,93);near(when('转过电脑'),0,2,1.12);
});
scene(3,'照着开场白念',[1,2],'roomSet','主角接起稿子，镜头顺着视线停在纸上的空泛表述。',()=>{
  pose('look','student',133,133,200,when('清清')+.15);put('roomListen',615,137,195);put('lap',395,261,149);desk();
  const t=when('拟了句');arrive('draft',275,224,87,t+.42,36,26);
  arrive('vagueCard',347,91,340,when('评价')+.3,-12,19);cue(t+.42,'paper');near(when('评价'),2,1);
});
scene(3,'啥因素？把稿子扣下来',[3,4],'roomSet','室友抬头提问，草稿从手边落到桌面，主角转向室友举例。',()=>{
  const down=when('扣在桌上');
  put('roomAsk',602,127,205);pose('student','answer',128,134,199,down+.48);
  put('desk',77,350,805);arrive('what',632,83,177,.48,17,4);
  put('draft',285,226,90,[{at:0},{at:down,x:285,y:226,rotation:-4},{at:down+.25,x:329,y:280,rotation:19,scale:.7},{at:down+.38,x:356,y:319,rotation:43,scale:.48},{at:down+.43,opacity:0}]);
  put('flatdraft',346,328,101,switchAt(down+.43,true));cue(down+.43,'paper');
  arrive('ebook',413,177,94,when('看的那本')+.32,0,29);near(down,1.5,1,1.095);
});
scene(3,'电子书不会添一笔借书记录',[5,6,7],'ledgerSet','电子书翻到阅读页，对面只留借书记录；室友回到镜头点头回应。',()=>{
  const b=when('借书记录'),thanks=when('这句我');
  arrive('ebook',151,102,166,.45,-25,4);arrive('ebookWords',74,327,280,.67,0,16);
  arrive('library',579,113,178,b-.35,28,0);arrive('slip',585,222,169,b+.2,0,26);cue(b+.2,'paper');
  arrive('roomListen',371,210,116,thanks+.25,0,16);arrive('understood',336,145,194,thanks+.53,0,12);
});
scene(3,'章末留屏 · 把空话换成例子',[],'ledgerSet','划过开场白里的空话，电子书和新的试讲备注一起落定。',()=>{
  put('vagueCard',84,86,381);const mark=.75;
  put('redStrike',98,158,337,[{at:0,opacity:0,scale:.01},{at:.40,opacity:0,scale:.01},{at:.46,opacity:1,scale:.01},{at:mark,scale:1}],{pivot:[98,170]});
  cue(mark,'paper');arrive('ebook',147,242,106,mark+.50,0,18);
  arrive('note41',496,150,373,when('这一页')+.55,36,6);arrive('paperPin',506,141,32,when('这一页')+.72,0,-15);
},{role:'recap',audio:'recap'});
scene(4,'讲台上的出处',[0,1],'stageSet','老师追问时，投影从文章链接切到原报告，主角指着借阅册数解释。',()=>{
  put('stageLook',529,118,212,switchAt(when('在这儿')+.35,false));put('stageAnswer',529,118,212,switchAt(when('在这儿')+.35,true));
  put('lectern',511,308,232);put('mic',578,260,40);
  const open=when('点开原报告'),question=when('留了个问号');put('tagA',153,162,160,switchAt(open+.35,false));
  arrive('promptTeacher',655,68,210,when('老师')+.42,20,-8);
  arrive('fileA',93,128,288,open+.38,0,22);cue(open+.38,'tap');arrive('stampA',237,244,89,when('借出去多少册')+.3,0,15);arrive('qmark41',103,294,192,question+.3,-12,0);
});
scene(4,'回到前排的秒表',[2],'class41','同一对学生和同一只秒表重现，镜头靠近计时器，回看念和掐表的配合。',()=>{
  peers();put('lap',444,253,132);watch(680,234,84);arrive('practiceSheet',84,120,237,.55,-28,5);cue(.55,'tick');
  near(when('一个念'),-4,1.2,1.11);
});
scene(4,'把省下来的时间拿去练',[3],'coverSet','从计时回到纸稿。主角由低头读稿切到抬手回答，末句留给他独立说明的画面。',()=>{
  const retry=when('昨晚试讲'),answer=when('今天老师');
  placard('finish41',392,175,'自己说明依据',['把省下来的工夫','花在自己还不会的事上。'],blue,'#f8e9bf');
  const saved=when('就把省下来的');
  put('timeSaved',78,106,361,switchAt(saved,false));arrive('finish41',57,94,409,saved+.29,-30,5);put('student',582,100,235,switchAt(answer+.17,false));put('answer',582,100,235,switchAt(answer+.17,true));
  put('desk',530,355,393);put('draft',711,248,81,[...switchAt(Math.max(.4,retry),true),{at:answer,opacity:1},{at:answer+.27,x:752,y:322,opacity:0}]);put('flatdraft',727,337,93,switchAt(answer+.27,true));
  arrive('answerMark',114,298,282,answer+.37,-36,4);cue(answer+.25,'paper');
},{audio:'ending'});
for(const [i,b] of script.beats.entries()){
  assert.deepEqual(used[i],blocks[i].map((_,j)=>j));
  const expected=[...(i>0&&i<4?[b.stage]:[]),...blocks[i],...(b.recap?[b.recap]:[])].join('');
  assert.equal(copy.filter(c=>c.stage===b.stage).map(c=>c.text).join(''),expected);
}
const modules=script.beats.map((b,i)=>({id:'m'+i,title:b.stage,purpose:['从同学掐表带到出处问题。','整理文章并找出相反标题。','对照原报告和两种统计单位。','放下稿子，用身边的例子讲清。','上台说明依据，回扣练习。'][i]}));
const project={schemaVersion:1,projectId:'ai-work-habits-r41',revision:41,title:script.title,activeStage:4,stages:{brief:{topic:script.title,audience:script.audience,problem:'AI 可以代劳什么，学生自己练什么？',value:'能说明一份材料的出处和统计范围。'},narrative:{structure:'课堂、资料桌、宿舍、讲台，最后回到前排掐表。'},copy,director:{phase:3,agreements:'按 r41 全文制作无口播动态白模，字幕逐字覆盖，原报告仅作案例示意。',modules,segments},check:{summary:'导演阶段三，供审片。'}}};
for(const s of segments){try{model.validatePlan(s.plan,new Set(s.cueIds));}catch(e){throw Error(s.id+' '+s.title+': '+e.message);}}
for(const s of segments)s.plan.basis=model.segmentBasis(project,s);
fs.writeFileSync(path.join(__dirname,'script-creator.json'),JSON.stringify(project)+'\n');
require(path.join(skill,'scripts/build-workspace.cjs')).build(project,path.join(__dirname,'script-creator.html'));
fs.writeFileSync(path.join(__dirname,'audio-cues.json'),JSON.stringify({fps,seconds:elapsed,events:audioEvents,shots:segments.map(s=>({shot:s.id,mode:s.soundMode,chapter:s.moduleId,duration:s.plan.duration}))},null,2)+'\n');
console.log(segments.length+' shots, '+copy.length+' text cues, '+elapsed+' seconds');
