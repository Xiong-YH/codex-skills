'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const modules = path.resolve(root, '../../../skills/pixel-game-video/modules');
const file = name => fs.readFileSync(path.join(root, name));
const data = (bytes,type) => 'data:'+type+';base64,'+bytes.toString('base64');
const script = content => content.replace(/<\/script/gi,'<\\/script');
const board = JSON.parse(file('storyboard.json'));
const {depthSlamCaption} = require(path.join(modules,'text/impact-caption.js'));
const imports = [
  ['measureSoftCaption', fs.readFileSync(path.join(modules,'text/soft-highlight.mjs'))],
  ['createCaptionPainter', file('captions.mjs')],
  ['createRenderer', file('stage.mjs')]
].map(([name,contents])=>'import {'+name+'} from '+JSON.stringify(data(contents,'text/javascript'))+';').join('\n');
const sprites=['reader.png','maker.png'].map(f=>data(file('../whitebox-r3/media/'+f),'image/png'));
const page=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>有些批评，值得专门花钱买 · 逐镜试看</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f1e8;color:#253330;font-family:system-ui,sans-serif}main{width:min(1250px,96%);margin:24px auto}h1{font-size:clamp(20px,3vw,30px);margin:0 0 6px}header p{margin:0 0 20px;color:#586760}.review{display:grid;grid-template-columns:minmax(0,3fr) minmax(230px,1fr);gap:20px}canvas{display:block;width:100%;aspect-ratio:16/9;background:#f4f1e8}.notes{margin:16px 0}h2{font-size:20px}p{line-height:1.65}blockquote{margin:14px 0;border-left:3px solid #296c5d;padding:0 12px;line-height:1.75}nav{align-self:start;max-height:76vh;overflow:auto}button{cursor:pointer;font:inherit;color:inherit}nav button{display:block;width:100%;text-align:left;background:transparent;border:0;border-bottom:1px solid #c9c9bb;padding:11px 8px;line-height:1.4;font-size:15px}button[aria-current=true]{background:#d9e5da;color:#185947;font-weight:700}button:focus-visible,input:focus-visible{outline:2px solid #236353;outline-offset:-2px}time{font:13px monospace;margin-right:12px}a{color:#235f50}.playback{display:flex;gap:12px;align-items:center;padding:9px 12px;background:#263330;color:#fff}.playback button{background:transparent;border:1px solid #9aa99b;padding:4px 12px}.playback input{min-width:50px;flex:1;accent-color:#f7cf82}output{font:14px ui-monospace,monospace;white-space:nowrap}@media(max-width:760px){.review{grid-template-columns:1fr}nav{max-height:none}main{margin:12px auto}}
</style><main><header><h1>有些批评，值得专门花钱买</h1><p>动态白模 · 13 镜 · 3 分 32 秒　<a href="../分镜脚本.md">分镜脚本</a></p></header>
<div class="review"><article><canvas id="film" width="960" height="540" aria-label="动态分镜预览"></canvas><div class="playback"><button id="play" disabled>播放</button><input type="range" id="seek" min="0" max="212" step=".04" value="0" disabled aria-label="播放进度"><output id="clock">00:00 / 03:32</output></div><p id="error" role="alert" hidden></p><section class="notes"><h2 id="title"></h2><blockquote id="copy"></blockquote><p id="direction"></p></section></article><nav id="shots" aria-label="选择镜头"></nav></div></main>
<script>${script(fs.readFileSync(path.join(modules,'motion/impact-reference.js'),'utf8'))}</script>
<script type="module">${imports}
const board=${JSON.stringify(board).replaceAll('<','\\u003c')}, sprites=${JSON.stringify(sprites)}, slam=${JSON.stringify(depthSlamCaption(6,{fps:board.fps}))};
${script(file('player.js').toString())}
</script></html>`;
fs.writeFileSync(path.join(root,'逐镜试看.html'),page);
