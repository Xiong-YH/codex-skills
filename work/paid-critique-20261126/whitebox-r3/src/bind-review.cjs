// Project-specific adapter from the four director sources to the repository's review workspace.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),director=path.resolve(process.argv[2]);
const M=require(path.join(director,'assets/director-workspace/model.js'));
const {build}=require(path.join(director,'scripts/build-workspace.cjs'));
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const brief=read('brief.json'),script=read('script.json'),board=read('storyboard.json'),plan=read('production-plan.json'),take=read('exports/whitebox-take.json');
const lookup=Object.fromEntries(script.labels.map(x=>[x.id,x.text]));
const modules=[{id:'ask',title:'让人开得了口',purpose:'先看时间成本，再从双方的评分看出为什么有些话会被收住。'},
{id:'value',title:'找准先改哪一步',purpose:'从零报名回到失效的入口，比较判断的质量和另一轮试错的时间。'},
{id:'verify',title:'让批评经得起验证',purpose:'看见无效反馈的代价，换掉旧码，再用同一张海报验证。'}];
const segdir=path.join(root,'exports','segments');fs.mkdirSync(segdir,{recursive:true});
let frame=0;const ranges=[],segments=[];
for(const [index,s] of board.shots.entries()){
 const start=frame,frames=s.durationFrames;frame+=frames;
 const filename='exports/segments/'+s.id+'.mp4';
 const r=spawnSync('ffmpeg',['-v','error','-y','-ss',String(start/60),'-i',path.join(root,'exports',take.video),'-t',String(frames/60),'-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',path.join(root,filename)],{stdio:'inherit'});
 if(r.status!==0)throw Error('Clip export failed '+s.id);
 ranges.push({id:s.id,start,frames});
 const els=s.components.map(c=>({id:c.id,label:lookup[c.data.title?.labelId]||lookup[c.data.label?.labelId]||c.kind,kind:'box',x:c.x*100,y:c.y*100,w:c.width*100,h:c.height*100}));
 if(s.poseAtlas){
  const a=s.poseAtlas,rect=a.poses[0].sourceRect,w=a.height*rect[2]/rect[3]*9/16;
  const asset=a.file.split('/').pop();
  const name=asset.startsWith('contact')?(s.id==='s12'?'出纸与盖章':'手、手机与报名码'):asset==='time-roll.png'?'试错时间纸带':asset==='maker.png'?'制作者':'审阅者';
  els.push({id:'performance',label:name,kind:asset==='maker.png'||asset==='reader.png'?'person':'box',x:(a.x-w/2)*100,y:(a.y-a.height)*100,w:w*100,h:a.height*100});
 }
 const b=script.beats[index],v=s.visual;
 const cuesHere=script.cues.filter(c=>b.cueIds.includes(c.id));
 segments.push({id:s.id,moduleId:modules[index<4?0:index<8?1:2].id,title:cuesHere[0].text,cueIds:b.cueIds,description:v.subject+v.action+v.result+v.continuity,sketch:{elements:els,arrows:[]},plan:{duration:frames/60,rendererSource:'pixel-game-video Canvas · 编译白模视图',layout:v.subject,action:v.action,stateIn:b.before,stateOut:v.result,continuity:v.continuity,audio:'仓库配乐《暖光》；落点详见 production-plan.json 的本镜事件。',artifacts:{video:filename,preview:'video/build/whitebox.html',design:'storyboard.json'}}});
}
const p={schemaVersion:1,projectId:brief.id,revision:take.revision,title:plan.title,activeStage:4,stages:{brief:{topic:brief.idea,audience:brief.audience,takeaway:brief.takeaway},narrative:{route:script.beats.map(b=>b.change)},copy:script.cues.map(c=>({id:c.id,text:c.text,intent:c.meaning,stage:'上屏文案'})),director:{phase:3,agreements:brief.constraints.join('\n'),modules,segments,production:{summary:'当前版本是无口播动态白模，可按段复看。',artifacts:{preview:'video/build/whitebox.html',video:'exports/'+take.video,project:'storyboard.json'},reviewTake:{revision:take.revision,fps:60,frames:take.frames,sha256:take.sha256,shots:ranges}}}}};
for(const s of segments){s.plan.basis=M.segmentBasis(p,s);s.sketch.basis=s.plan.basis}
M.validate(p);fs.writeFileSync(path.join(root,'script-creator.json'),JSON.stringify(p,null,2)+'\n');
build(p,path.join(root,'script-creator.html'));
console.log('Built repository director workspace for '+segments.length+' segments.');
