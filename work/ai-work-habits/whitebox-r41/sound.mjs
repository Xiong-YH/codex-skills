import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import score,{harmony} from '../../../skills/pixel-game-video/modules/audio/bgm-system/score.mjs';
import {addPulseEnding} from '../../../skills/pixel-game-video/modules/audio/bgm-system/pulse-ending.mjs';
import {session,SR,loadAudio,writeWav} from '../../../skills/pixel-game-video/modules/audio/vendor/garden-skills/scripts/lib/synth.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(dir,'..');
const version=process.argv.includes('--r42')?'r42':'r41';
const cues=JSON.parse(fs.readFileSync(path.join(root,'whitebox-'+version,'audio-cues.json'),'utf8'));
const cache=path.join(root,'.tmp','r41-stems');
fs.mkdirSync(cache,{recursive:true});
const stemNames=['keys','bass','drums'];
if(!stemNames.every(name=>fs.existsSync(path.join(cache,name+'.wav')))){
  process.env.PIXEL_BGM_PRESET='pulse';
  const source=session({dur:48}); score(source);source.render({stems:cache,target:-20});
}
const [keys,bass,drums]=stemNames.map(name=>loadAudio(path.join(cache,name+'.wav')));
const length=Math.round(cues.seconds*SR),tail=Math.round(SR*2);
const left=new Float32Array(length), right=new Float32Array(length);
let offset=0,prior=[0,0,0];
for(const shot of cues.shots){
  const gain=shot.mode==='chapter'?[.84,.48,.36]:shot.mode==='recap'?[.72,.22,.07]:
    shot.mode==='ending'?[.67,.27,.06]:shot.chapter==='m2'?[.79,.46,.36]:
    shot.chapter==='m3'?[.69,.22,.10]:shot.shot==='s01'?[.70,.03,0]:[.81,.49,.37];
  const until=offset+Math.round(shot.duration*SR);
  for(let i=offset;i<Math.min(until,length-tail);i++){
    const j=16*SR+i%(16*SR),u=Math.min(1,(i-offset)/(.12*SR));
    const g0=prior[0]+(gain[0]-prior[0])*u,g1=prior[1]+(gain[1]-prior[1])*u,g2=prior[2]+(gain[2]-prior[2])*u;
    const fade=Math.min(1,(length-tail-i)/(.35*SR));
    left[i]=(keys.L[j]*g0+bass.L[j]*g1+drums.L[j]*g2)*fade;
    right[i]=(keys.R[j]*g0+bass.R[j]*g1+drums.R[j]*g2)*fade;
  }
  prior=gain;offset=until;
}
const end=session({dur:2});addPulseEnding(end,end.bus('keys',{gain:.48}),end.bus('air',{gain:.25}),harmony[0][1],0);
const last=end.render({target:-27});
for(let n=0;n<tail;n++){
  const fade=Math.min(1,(tail-n)/(.22*SR));
  left[length-tail+n]=last.L[n]*fade;right[length-tail+n]=last.R[n]*fade;
}
let seed=41;
for(const e of cues.events){
  const start=Math.round(e.frame*SR/cues.fps);let previous=0;
  const count=Math.floor(SR*(e.kind==='ping'?.23:.14));
  for(let i=0;i<count&&start+i<length;i++){
    const t=i/SR; seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const noise=seed/2147483648-1,hi=noise-previous;previous=noise;
    let v;
    if(e.kind==='ping')v=(.10*Math.sin(2*Math.PI*830*t)+.035*Math.sin(2*Math.PI*1245*t))*Math.exp(-t*21);
    else if(e.kind==='knock')v=.24*Math.sin(2*Math.PI*96*t)*Math.exp(-t*40)+.10*hi*Math.exp(-t*75);
    else if(e.kind==='stamp')v=.17*Math.sin(2*Math.PI*154*t)*Math.exp(-t*48)+.06*hi*Math.exp(-t*85);
    else if(e.kind==='tick')v=.11*Math.sin(2*Math.PI*1380*t)*Math.exp(-t*79);
    else if(e.kind==='paper')v=.06*hi*Math.exp(-t*32)+.032*noise*Math.exp(-Math.abs(t-.035)*92);
    else v=.07*Math.sin(2*Math.PI*630*t)*Math.exp(-t*65);
    v*=Math.min(1,i/22);left[start+i]+=v;right[start+i]+=v*.95;
  }
}
writeWav(path.join(root,'media',version+'-whitebox.wav'),left,right,16);
console.log(cues.seconds+'s; '+cues.events.length+' motion cues');
