'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {createCanvas, GlobalFonts} = require('@napi-rs/canvas');
const assert = require('node:assert/strict');

const root = __dirname;
const director = path.resolve(root, '../../../skills/pixel-video-director');
const model = require(path.join(director, 'assets/director-workspace/model.js'));
require(path.join(director, 'assets/director-workspace/renderer.js'));
const workspace = require(path.join(director, 'scripts/build-workspace.cjs')).build;
const seconds = value => value.split(':').reduce((n, v) => n * 60 + Number(v), 0);
const fps = 25, width = 1280, height = 720, paper = '#F7F6F2';
const fontPath = process.env.WHITEBOX_CJK_FONT || '/System/Library/Fonts/STHeiti Medium.ttc';
assert(GlobalFonts.registerFromPath(fontPath, 'Microsoft YaHei'), '需通过 WHITEBOX_CJK_FONT 选择可读的中文字体。');
const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');
const measure = createCanvas(960, 540).getContext('2d');
const layouts = JSON.parse(fs.readFileSync(path.join(root, '排字.json'), 'utf8'));
const script = fs.readFileSync(path.join(root, '分镜脚本.md'), 'utf8');
const shots = [...script.matchAll(/^## (\d+)　(.+?)　(\d\d:\d\d)–(\d\d:\d\d)\n([\s\S]*?)(?=^## |(?![\s\S]))/gm)].map(m => ({
  id: 's'+m[1], title: m[2], start: seconds(m[3]), end: seconds(m[4]),
  cues: [...m[5].matchAll(/^> (.+)$/gm)].map(c => c[1]),
  direction: m[5].trim().split('\n\n').at(-1).replace(/　\[.+$/,'')
}));
assert.equal(shots.length, 13);
assert.equal(layouts.length, shots.length);
const project = {schemaVersion: 1, projectId:'paid-critique-text-v1', revision:1, title:'有些批评，值得专门花钱买', activeStage:5, stages:{
  copy:[], director: {phase:3, agreements:'按 13 镜原稿放映。只用原文、纯色底与字重安排阅读。', modules:[
    {id:'why',title:'为什么开口难'}, {id:'value',title:'什么值得付费'}, {id:'test',title:'怎样判断批评'}
  ], segments:[]}
}};
const temp = path.join(root,'.tmp');
fs.mkdirSync(temp, {recursive:true});
const out = path.join(root, 'text-whitebox.mp4');
const holds = [];
const chapters = [';FFMETADATA1'];
const frameCount = Math.round(shots.at(-1).end * fps);
function weights(marked, size) {
  return marked.split('**').map((label,i) => {
    const weight = i%2 ? 700 : 400;
    measure.font = weight+' '+size+'px "Microsoft YaHei",sans-serif';
    return {label, weight, width:measure.measureText(label).width};
  }).filter(s=>s.label.length);
}
function alphaKeys(from,to,duration) {
  const keys = from === 0 ? [{at:0, opacity:1}] : [
    {at:0,opacity:0},{at:from-1/fps,opacity:0},{at:from,opacity:0.32},{at:from+4/fps,opacity:1}
  ];
  if(to < duration) keys.push({at:to-1/fps,opacity:1},{at:to,opacity:0});
  return keys;
}
function lineElements(marked, anchor, y, size, keys, prefix) {
  const parts=weights(marked,size);
  const total=parts.reduce((n,p)=>n+p.width,0);
  let x = anchor === 'center' ? (960-total)/2 : anchor;
  assert(x>=35 && x+total<=925, '文字超出安全边距 '+marked+' '+x+' '+total);
  return parts.map((p,i)=>{
    assert(p.label.length<=30,'渲染器单行 30 字限制 '+p.label);
    const pad=6;
    const el={id:prefix+'-'+i, kind:'box', shape:'text', layer:'screen', label:p.label,
      x:(x-pad)/9.6,y:(y-size/2)/5.4,w:(p.width+pad*2)/9.6,h:size/5.4,
      textStyle:{size,weight:p.weight,color:p.weight===700?'#171815':'#393934'},keyframes:keys};
    x+=p.width;return el;
  });
}
for(const [index, shot] of shots.entries()){
  const layout=layouts[index], duration=shot.end-shot.start, elements=[];
  assert.equal(shot.start, index ? shots[index-1].end : 0);
  const original=shot.cues.join('');
  assert.equal(layout.map(row=>row[5].replaceAll('|','').replaceAll('**','')).join(''),original,shot.id);
  const cueIds=shot.cues.map((text,i)=>{
    const id=shot.id+'c'+(i+1);project.stages.copy.push({id,text});return id;
  });
  for (const [i,[from,to,x,y,size,marked]] of layout.entries()){
    const next=layout[i+1]?.[0]??duration;
    assert(from>=0 && to<=duration && to>=next && next>from && (i || from===0));
    for(const t of [from,to])assert(Math.abs(t*fps-Math.round(t*fps))<1e-5);
    marked.split('|').forEach((line,j)=>{
      elements.push(...lineElements(line,x,y+j*size*1.42,size,alphaKeys(from,to,duration), 'g'+i+'l'+j));
    });
    const lag = from===0 ? 0 : 4/fps;
    holds.push({shot:shot.id, at:shot.start+from,settled:shot.start+from+lag,
      next:shot.start+next,end:shot.start+to, text:marked.replaceAll('**','').replaceAll('|','')});
  }
  const segment={id:shot.id,moduleId:index<4?'why':index<8?'value':'test',title:shot.title,cueIds,description:shot.direction,
    plan:{duration,background:{color:paper},transition:'cut',elements,subtitles:[],action:shot.direction,audio:'静音审字'}};
  project.stages.director.segments.push(segment);
  chapters.push('[CHAPTER]','TIMEBASE=1/1000','START='+shot.start*1000,'END='+shot.end*1000,'title='+shot.id.slice(1)+' '+shot.title);
}
const segments=project.stages.director.segments;
for(const segment of segments)segment.plan.basis=model.segmentBasis(project,segment);
model.validate(project);
const timeline=model.timeline(project,segments.map(s=>s.id));
assert.equal(timeline.at(-1).end*fps,frameCount);
const videoFrames=[];
function renderFrame(seg,time) {
  globalThis.DirectorRender.frame(canvas,project,seg,time);
  // The design workspace identifies previews in its top margin. The film shows manuscript text only.
  ctx.fillStyle=paper;
  ctx.fillRect(0,0,width,height*.065);
}
for (const [index,{segment,start,end}] of timeline.entries()) {
  const ticks=new Set([0]);
  for(const [from,to] of layouts[index]){
    if(from>0){for(let i=0;i<=4;i++)ticks.add(Math.round(from*fps)+i);}
    if(to<end-start)ticks.add(Math.round(to*fps));
  }
  const sorted=[...ticks].sort((a,b)=>a-b);
  for(const [j,tick] of sorted.entries()){
    renderFrame(segment,tick/fps);
    const name='f'+String(Math.round(start*fps)+tick).padStart(5,'0')+'.png';
    fs.writeFileSync(path.join(temp,name),canvas.toBuffer('image/png'));
    const frames=(sorted[j+1]??Math.round((end-start)*fps))-tick;
    videoFrames.push({name,frames});
  }
  if(index===0){renderFrame(segment,1.2);fs.writeFileSync(path.join(root,'poster.jpg'),canvas.toBuffer('image/jpeg',86));}
}
assert.equal(videoFrames.reduce((n,f)=>n+f.frames,0),frameCount);
const concat=videoFrames.flatMap(f=>['file '+f.name,'option framerate '+fps,'duration '+(f.frames/fps).toFixed(2)]);
concat.push('file '+videoFrames.at(-1).name,'option framerate '+fps);
fs.writeFileSync(path.join(temp,'frames.ffconcat'),['ffconcat version 1.0',...concat].join('\n')+'\n');
fs.writeFileSync(path.join(temp,'chapters.ffmeta'),chapters.join('\n')+'\n');
const ff=spawnSync('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i','frames.ffconcat','-i','chapters.ffmeta','-map','0:v:0','-map_metadata','1','-map_chapters','1','-an','-vf','fps='+fps,'-frames:v',String(frameCount),'-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart', 'new.mp4'],{cwd:temp,stdio:'inherit'});
if(ff.status!==0)throw Error('FFmpeg 编码失败');
fs.renameSync(path.join(temp,'new.mp4'),out);
const take={revision:1,fps,frames:frameCount,sha256:createHash('sha256').update(fs.readFileSync(out)).digest('hex'),
  shots:shots.map(s=>({id:s.id,start:s.start*fps,frames:(s.end-s.start)*fps}))};
project.stages.director.production={summary:'纯文字阅读节奏白模',artifacts:{video:path.basename(out)},reviewTake:take};
fs.writeFileSync(path.join(root,'script-creator.json'),JSON.stringify(project,null,2)+'\n');
workspace(project,path.join(root,'script-creator.html'));
const formatTime=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0');
const report=['# 逐句停留时间','', '出现时间从全片开头算起。第一列秒数是新文字完全显现后、到下一组入场还有多久。第二列秒数是这组文字总共可读多久，含后文出现后继续保留的时间。',''];
for(const shot of shots) {
  report.push('## '+shot.id.slice(1)+'　'+shot.title+'　'+formatTime(shot.start),'',
    '| 出现时刻 | 距下一组（秒） | 总可读时长（秒） | 文字 |','| --- | ---: | ---: | --- |');
  for(const h of holds.filter(h=>h.shot===shot.id))report.push('| '+formatTime(h.at)+' | '+(h.next-h.settled).toFixed(2)+' | '+(h.end-h.settled).toFixed(2)+' | '+h.text+' |');
  report.push('');
}
fs.writeFileSync(path.join(root,'逐句停留时间.md'),report.join('\n'));
console.log(shots.length+' shots, '+holds.length+' text reveals, '+frameCount+' frames, '+frameCount/fps+' seconds');
