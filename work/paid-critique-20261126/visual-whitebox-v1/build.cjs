'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {createFilm}=require('./draw.cjs');
const root=__dirname, temp=path.join(root,'.tmp');
const board=JSON.parse(fs.readFileSync(path.join(root,'storyboard.json'),'utf8'));
const script=fs.readFileSync(path.join(root,'../分镜脚本.md'),'utf8');
const words=board.shots.flatMap(s=>s.cues.map(c=>c.text)).join('');
assert.equal(words,[...script.matchAll(/^> (.+)$/gm)].map(m=>m[1]).join(''));
assert.equal(words,fs.readFileSync(path.join(root,'../whitebox-r3/原稿.md'),'utf8').trim().split(/\n+/).join(''));
assert.equal(board.shots.length,13);
for(const [i,s] of board.shots.entries()){
  assert.equal(s.start,i===0?0:board.shots[i-1].end);assert(s.end>s.start);
  assert.equal(s.cues[0].at,0);
  assert(s.cues.every((c,j)=>c.at<s.end-s.start&&(!j||c.at>s.cues[j-1].at)));
}
fs.mkdirSync(temp,{recursive:true});
const args=process.argv.slice(2);
async function run(){
  const draw=await createFilm(board);
  if(args[0]==='still'){
    const i=Number(args[1])-1,t=Number(args[2]);
    fs.writeFileSync(path.join(temp,'still-'+(i+1)+'.png'),draw(i,t).toBuffer('image/png'));return;
  }
  const meta=[';FFMETADATA1',...board.shots.flatMap(s=>['[CHAPTER]','TIMEBASE=1/1000','START='+s.start*1000,'END='+s.end*1000,'title='+s.id.slice(1)+' '+s.title])];
  fs.writeFileSync(path.join(temp,'chapters.txt'),meta.join('\n')+'\n');
  const ff=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','960x540','-r',String(board.fps),'-i','pipe:0','-i','chapters.txt','-map','0:v:0','-map_chapters','1','-map_metadata','1','-an','-vf','scale=1280:720:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','new.mp4'],{cwd:temp,stdio:['pipe','ignore','inherit']});
  const finished=once(ff,'close');
  try{
    for(const [i,s] of board.shots.entries()){
      const length=(s.end-s.start)*board.fps;
      for(let f=0;f<length;f++){
        const t=f/board.fps;
        const pixels=Buffer.from(draw(i,t).data());
        if(!ff.stdin.write(pixels))await once(ff.stdin,'drain');
      }
    }
    ff.stdin.end();
    const [exit]=await finished;assert.equal(exit,0);
  }catch(e){ff.kill();throw e;}
  fs.renameSync(path.join(temp,'new.mp4'),path.join(root,'visual-whitebox.mp4'));
  fs.writeFileSync(path.join(root,'poster.jpg'),draw(1,9).toBuffer('image/jpeg',88));
  console.log('13 shots, '+board.shots.flatMap(s=>s.cues).length+' cues, '+board.shots.at(-1).end+' s');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
