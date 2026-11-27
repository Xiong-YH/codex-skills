const {draw,film,root}=require('./draw.cjs');
const {spawn}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
const {once}=require('node:events');
const temp=path.join(root,'.tmp');
async function render(){
 if(process.argv[2]==='sample'){
  for(const [i,s] of film.shots.entries()){
   const c=s.cues.at(-1),fr=Math.min(c.start+Math.round(c.frames*.65),s.start+s.frames-1);
   fs.writeFileSync(path.join(temp,'shot-'+String(i+1).padStart(2,'0')+'.png'),draw(fr).encodeSync('png'));
  }
  return;
 }
 const out=path.join(root,'exports','paid-critique-whitebox.mp4');
 const ff=spawn('ffmpeg',['-nostdin','-loglevel','warning','-y','-f','rawvideo','-pixel_format','rgba','-video_size',film.format.join('x'),'-framerate',String(film.fps),'-i','pipe:0','-i',path.join(root,'media','whitebox-mix.wav'),'-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','112k','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 const closed=once(ff,'close');ff.stdin.on('error',err=>{if(err.code!=='EPIPE')throw err});
 for(const s of film.shots){
  console.log(s.id,s.title);
  for(let f=s.start;f<s.start+s.frames;f++){
   if(!ff.stdin.write(draw(f).data()))await once(ff.stdin,'drain');
  }
 }
 ff.stdin.end();const [code]=await closed;if(code)throw Error('ffmpeg exit '+code);
}
render().catch(e=>{console.error(e);process.exitCode=1});
