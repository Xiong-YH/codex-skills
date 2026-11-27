const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');

async function main() {
  const dir = __dirname;
  const temp = path.join(dir, '.tmp');
  fs.mkdirSync(temp, {recursive:true});
  const preview = path.join(dir, '逐镜试看.html');
  const html = fs.readFileSync(preview, 'utf8');
  const board = JSON.parse(html.match(/const board=(.+?), sprites=\[/)[1]);
  assert.deepEqual(board, require('./storyboard.json'));
  const text = board.shots.flatMap(s => s.cues.map(c => c.text)).join('');
  const original = fs.readFileSync(path.join(dir, '../whitebox-r3/原稿.md'), 'utf8');
  assert.equal(text, original.trim().split(/\n+/).join(''));
  const metadata = [';FFMETADATA1', ...board.shots.flatMap(shot => [
    '[CHAPTER]', 'TIMEBASE=1/1000', 'START='+shot.start*1000, 'END='+shot.end*1000,
    'title='+shot.id.slice(1)+' '+shot.title
  ])].join('\n')+'\n';
  fs.writeFileSync(path.join(temp, 'preview-chapters.txt'), metadata);
  const browser = await chromium.launch({executablePath:process.env.WHITEBOX_CHROMIUM, headless:true, args:['--disable-background-networking']});
  let encoder;
  try {
    const page = await browser.newPage();
    await page.route(/^https?:/, route => route.abort());
    await page.goto(pathToFileURL(preview).href);
    await page.waitForFunction(() => !document.querySelector('#play').disabled || !document.querySelector('#error').hidden);
    assert.equal(await page.locator('#error').isVisible(), false);
    encoder = spawn('ffmpeg', ['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate',String(board.fps),'-c:v','png','-i','pipe:0',
      '-f','ffmetadata','-i','preview-chapters.txt','-map','0:v:0','-map_chapters','1','-map_metadata','1','-an',
      '-vf','scale=1280:720:flags=lanczos:out_color_matrix=bt709,setsar=1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
      '-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart','preview-export.mp4'
    ], {cwd:temp, stdio:['pipe','ignore','inherit']});
    const finished = once(encoder,'close');
    const samples = new Set([12,21,50,98.64,170,211].map(t => Math.round(t*board.fps)));
    for (const s of board.shots) {
      const end = s.end*board.fps;
      for (let first = s.start*board.fps; first < end; first+=24) {
        const frames = await page.evaluate(({first,limit,fps,id}) => {
          const canvas = document.querySelector('#film'), seek = document.querySelector('#seek');
          const images = [];
          for (let frame = first; frame < limit; frame++) {
            seek.value = String(frame/fps);
            seek.dispatchEvent(new Event('input'));
            if (document.querySelector('[aria-current=true]').dataset.shot !== id) throw Error('镜号不符 '+frame);
            images.push(canvas.toDataURL('image/png').split(',')[1]);
          }
          return images;
        }, {first, limit:Math.min(first+24,end), fps:board.fps, id:s.id});
        for (const [offset, image] of frames.entries()) {
          const bytes = Buffer.from(image,'base64');
          if(samples.has(first+offset)) fs.writeFileSync(path.join(temp,'preview-ref-'+(first+offset)+'.png'),bytes);
          if(!encoder.stdin.write(bytes)) await once(encoder.stdin,'drain');
        }
      }
      console.log(s.id, s.end+'s');
    }
    encoder.stdin.end();
    const [code] = await finished;
    assert.equal(code, 0);
  } finally {
    if(encoder && encoder.exitCode===null) encoder.kill();
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode=1; });
