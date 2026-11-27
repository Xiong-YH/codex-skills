const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),tmp=path.join(root,'.tmp'),build=path.join(root,'video','build');
const resolved=JSON.parse(fs.readFileSync(path.join(build,'resolved-timeline.json'),'utf8'));
const starts=process.argv.slice(2).map(Number),raw=path.join(tmp,'whitebox-final.h264');
let next=0;
const fd=fs.openSync(raw,'w');try{for(const a of starts){
 const part=path.join(tmp,'wb-'+a+'.h264');const m=JSON.parse(fs.readFileSync(part+'.json','utf8'));
 if(m.hash!==resolved.inputHash||m.begin!==next||m.frames!==m.end-m.begin||m.errors.length)throw Error('Partial render mismatch '+a);
 fs.writeSync(fd,fs.readFileSync(part));next=m.end;
}}finally{fs.closeSync(fd)}
if(next!==resolved.durationFrames)throw Error('Incomplete film');
const media=path.join(root,'exports','paid-critique-r2.mp4');
const r=spawnSync('ffmpeg',['-v','error','-y','-fflags','+genpts','-r','60','-i',raw,'-i',path.join(build,'animation-sfx.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',media],{stdio:'inherit'});if(r.status)throw Error('mux failed');
fs.writeFileSync(path.join(root,'exports','whitebox-take.json'),JSON.stringify({revision:2,view:'whitebox',inputHash:resolved.inputHash,sha256:crypto.createHash('sha256').update(fs.readFileSync(media)).digest('hex'),fps:60,frames:next,width:1920,height:1080,video:'paid-critique-r2.mp4',audio:'../video/build/animation-sfx.wav',source:'../video/build/whitebox.html'},null,2));
