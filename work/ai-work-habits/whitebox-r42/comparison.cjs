const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const dir=path.resolve(__dirname,'..'),temp=path.join(dir,'.tmp');
fs.mkdirSync(temp,{recursive:true});
GlobalFonts.registerFromPath(process.env.BOARD_SANS || '/System/Library/Fonts/STHeiti Medium.ttc','Compare');
const cuts=[[17,22,'前排掐表'],[65.5,72,'纸页入表'],[138,144,'放下稿子'],[165,171.5,'讲台上找出处']];
const enc=['-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k'];
const pieces=[];
for(const [i,[start,end,label]] of cuts.entries()){
 const c=createCanvas(1440,52),g=c.getContext('2d');
 g.fillStyle='#34423d';g.fillRect(0,0,720,52);g.fillStyle='#154d48';g.fillRect(720,0,720,52);
 const time=Math.floor(start/60)+':'+String(Math.floor(start%60)).padStart(2,'0');
 for(let j=0;j<2;j++){
  g.fillStyle='#fff6dc';g.font='bold 22px Compare';g.textAlign='left';g.fillText(j?'新版 · r42':'上一版 · r41',24+j*720,34);
  g.textAlign='right';g.font='20px Compare';g.fillText(time+'  '+label,698+j*720,34);
 }
 const banner=path.join(temp,'r42-compare-head-'+i+'.png'),film=path.join(temp,'r42-compare-'+i+'.mp4');
 fs.writeFileSync(banner,c.toBuffer('image/png'));
 execFileSync('ffmpeg',['-v','error','-y','-ss',String(start),'-i',path.join(dir,'exports/ai-work-habits-r41.mp4'),
   '-ss',String(start),'-i',path.join(dir,'exports/ai-work-habits-r42.mp4'),'-i',banner,
   '-filter_complex','[0:v]scale=720:406,setsar=1[left];[1:v]scale=720:406,setsar=1[right];[left][right]hstack,pad=1440:458:0:52[base];[base][2:v]overlay=0:0[comp]',
   '-map','[comp]','-map','1:a','-t',String(end-start),...enc,film]);pieces.push('file '+path.basename(film));
}
const list=path.join(temp,'r42-compare-list.txt');fs.writeFileSync(list,pieces.join('\n')+'\n');
execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','1','-i',list,'-c','copy','-movflags','+faststart',path.join(dir,'exports/motion-comparison-r42.mp4')]);
