'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {createCanvas, GlobalFonts, loadImage} = require('@napi-rs/canvas');

async function main() {
  const board = require('../../visual-whitebox-v1/storyboard.json');
  const index = board.shots.findIndex(shot => shot.id==='s02');
  const shot = board.shots[index];
  const {createCaptionPainter} = await import('../../visual-whitebox-v1/captions.mjs');
  const {measureSoftCaption} = await import('../../../../skills/pixel-game-video/modules/text/soft-highlight.mjs');
  const mini = process.argv.includes('--mini');
  let drawScene;
  if (mini) {
    const {createMiniScene} = await import('./mini.mjs');
    const sprites = await Promise.all(['reader','maker'].map(name =>
      loadImage(path.join(__dirname,'../../whitebox-r3/media',name+'.png'))));
    drawScene = createMiniScene(...sprites,createCanvas);
  } else {
    drawScene = (await import('./scene.mjs')).drawDeskScene;
  }
  if(process.env.WHITEBOX_CJK_FONT && !GlobalFonts.registerFromPath(process.env.WHITEBOX_CJK_FONT,'Microsoft YaHei')) {
    throw Error('无法加载指定的字幕字体。');
  }
  const art = mini ? createCanvas(320,180) : createCanvas(480,270);
  const brush = art.getContext('2d');
  const film = createCanvas(1280,720), c = film.getContext('2d');
  const paintCaption = createCaptionPainter(c,board,measureSoftCaption);
  const seconds=shot.end-shot.start, frames=Math.round(seconds*board.fps);
  function paint(frame) {
    const t=frame/board.fps;
    brush.save();
    if (!mini) brush.scale(.5,.5);
    drawScene(brush,t);
    brush.restore();
    c.imageSmoothingEnabled=false;c.drawImage(art,0,0,1280,720);
    const cue=shot.cues.findLastIndex(v=>v.at<=t);
    c.save();c.scale(4/3,4/3);paintCaption(index,cue,t-shot.cues[cue].at,seconds);c.restore();
    return film;
  }
  const tmp=path.join(__dirname,'.tmp',mini?'mini':'.');
  fs.mkdirSync(tmp,{recursive:true});
  if(process.argv.includes('stills')) {
    for(const time of [1.3,8.20,9.74,11.95,12.44,14.00,15.16,17.20]) {
      fs.writeFileSync(path.join(tmp,'pose-'+time+'.png'),paint(Math.round(time*board.fps)).toBuffer('image/png'));
    }
    return;
  }
  const file=path.join(tmp,'shot.mp4');
  const encoder=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1280x720',
    '-framerate',String(board.fps),'-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709,setsar=1',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast',
    '-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit']});
  const done=once(encoder,'close');
  try {
    for(let i=0;i<frames;i++) {
      if(!encoder.stdin.write(Buffer.from(paint(i).data()))) await once(encoder.stdin,'drain');
    }
    encoder.stdin.end();
    if((await done)[0]!==0) throw Error('编码失败。');
    fs.renameSync(file,path.join(__dirname,mini?'第2镜-迷你人物版.mp4':'第2镜-推到一半的纸.mp4'));
  } finally {
    if(encoder.exitCode===null) encoder.kill();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
