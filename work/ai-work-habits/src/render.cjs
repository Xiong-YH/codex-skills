/* Frame-accurate MP4 export of the repository director's phase-three Canvas. */
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {once}=require('node:events');
const {createCanvas,Image,GlobalFonts}=require('@napi-rs/canvas');
const projectDir=path.resolve(__dirname,'..'),resource=path.resolve(projectDir,'../../skills/pixel-video-director/assets/director-workspace');
const font=process.env.BOARD_SANS || '/System/Library/Fonts/STHeiti Medium.ttc';
if(fs.existsSync(font))GlobalFonts.registerFromPath(font,'Microsoft YaHei');
global.Image=Image;
const model=require(path.join(resource,'model.js'));require(path.join(resource,'renderer.js'));
const version=['r42','r41'].find(v=>process.argv.includes('--'+v));
const stateDir=version?path.join(projectDir,'whitebox-'+version):projectDir;
const statePath=path.join(stateDir,'script-creator.json');
const mixPath=path.join(projectDir,'media',version?version+'-whitebox.wav':'pulse-motion.wav');
const movie=version?'ai-work-habits-'+version+'.mp4':'ai-work-habits-motion-v2.mp4';
const p=JSON.parse(fs.readFileSync(statePath,'utf8')),timeline=model.timeline(p);
const FPS=24,W=1280,H=720;const canvas=createCanvas(W,H),ctx=canvas.getContext('2d'),paint=ctx.fillText.bind(ctx);
// The workspace labels its silent live canvas. The MP4 has a separate provisional music track.
ctx.fillText=(s,...args)=>paint(s==='动态白模 · 无音轨 · 时长预估'?'动态白模':s,...args);
const tmp=path.join(projectDir,'.tmp'),exportsDir=path.join(projectDir,'exports');
async function prep(){for(const {segment} of timeline)await DirectorRender.prepare(segment.plan);}
function draw(t){const s=timeline.find(s=>t<s.end)||timeline.at(-1);DirectorRender.frame(canvas,p,s.segment,t-s.start);}
function writeManifest(){
 const {createHash}=require('node:crypto');
 const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 const info={stage:'director_whitebox',projectId:p.projectId,revision:p.revision,skillCommit:'be56b9fa',fps:FPS,totalFrames:timeline.at(-1).end*FPS,
   shots:timeline.map(({segment,start,end})=>({id:segment.id,title:segment.title,startFrame:start*FPS,frames:(end-start)*FPS})),
   sourceSha256:sha(statePath),videoSha256:sha(path.join(exportsDir,movie)),musicSha256:sha(mixPath),movie};
 if(version){
   info.script='versions/script-r41.json';
   info.scriptSha256=sha(path.join(projectDir,info.script));
   info.director='whitebox-'+version+'/script-creator.json';
   info.audioEvents='whitebox-'+version+'/audio-cues.json';
   info.audioEventsSha256=sha(path.join(projectDir,info.audioEvents));
 }
 fs.writeFileSync(path.join(exportsDir,version?version+'.manifest.json':'motion-v2.manifest.json'),JSON.stringify(info,null,2)+'\n');
}
async function main(){
 if(process.argv[2]==='manifest'){writeManifest();return;}
 fs.mkdirSync(tmp,{recursive:true});
 await prep(); const duration=timeline.at(-1).end;
 if(process.argv[2]==='stills'){
   const {width,height}=canvas;const sheet=createCanvas(4*400,Math.ceil(timeline.length/4)*250);const board=sheet.getContext('2d');
   board.fillStyle='#deded7';board.fillRect(0,0,sheet.width,sheet.height);
   for(const [i,item] of timeline.entries()){draw(item.end-1);const x=(i%4)*400,y=Math.floor(i/4)*250;board.drawImage(canvas,0,0,width,height,x,y,400,225);
     board.fillStyle='#263331';board.font='16px "Microsoft YaHei"';board.fillText(item.segment.id+'  '+item.segment.title,x+8,y+244);}
   fs.writeFileSync(path.join(tmp,version?'scenes-'+version+'.png':'scenes-v2.png'),sheet.toBuffer('image/png'));draw(version?2:3);fs.writeFileSync(path.join(exportsDir,version?'poster-'+version+'.png':'poster-v2.png'),canvas.toBuffer('image/png'));return;
 }
 const wav=mixPath;
 const shotId=process.argv[2]==='sample'?process.argv[3]:null;
 const selected=shotId?timeline.filter(s=>s.segment.id===shotId):timeline;
 if(!selected.length)throw Error('Unknown sample shot: '+shotId);
 const durationOut=selected.at(-1).end-selected[0].start;
 const out=path.join(tmp,shotId?'sample-'+(version?version+'-':'')+shotId+'.mp4':version?'encoding-'+version+'.mp4':'encoding-motion.mp4');
 const encoder=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate',String(FPS),'-i','pipe:0','-ss',String(selected[0].start),'-i',wav,'-c:v','libx264','-threads','3','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-t',String(durationOut),'-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 const finished=once(encoder,'close');
 for(const shot of selected){
   const seg=shot.segment,frames=Math.round(seg.plan.duration*FPS);
   let previousState,bytes; // Redraw only when a layer or a cue actually changes.
   for(let n=0;n<frames;n++){const t=n/FPS,plan=seg.plan;
     const state=JSON.stringify([plan.elements.map(e=>model.position(e,t)),plan.subtitles.filter(c=>t>=c.from&&t<c.to).map(c=>c.cueId),plan.camera?model.position({x:0,y:0,keyframes:plan.camera.keyframes},t):null,plan.transition==='fade'?Math.min(1,t/.35):1]);
     if(state!==previousState){DirectorRender.frame(canvas,p,seg,t);bytes=Buffer.from(canvas.data());previousState=state;}
     if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain');
   }
   console.log(seg.id+' '+shot.end+'s');
 }
 encoder.stdin.end();const [code]=await finished;if(code!==0)throw Error('FFmpeg exit '+code);
 if(shotId)return;
 fs.renameSync(out,path.join(exportsDir,movie));
 writeManifest();
}
main().catch(e=>{console.error(e);process.exitCode=1;});
