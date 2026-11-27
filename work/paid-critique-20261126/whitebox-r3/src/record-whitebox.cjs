// Capture the repository player. It owns all drawing, timing, compositing and sound.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {spawnSync}=require('node:child_process');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),build=path.join(root,'video','build');
const compiled=JSON.parse(fs.readFileSync(path.join(build,'resolved-timeline.json'),'utf8'));
async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.PIXEL_BROWSER_EXECUTABLE,args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(build,'whitebox.html')).href);
  await page.waitForFunction(()=>window.sceneView==='whitebox' && !!window.sceneReady);
  await page.evaluate(async()=>{await window.sceneReady;await document.fonts.ready});
  const hash=await page.evaluate(()=>window.sceneInputHash);
  if(hash!==compiled.inputHash)throw Error('Compiled input hash mismatch');
  const mode=process.argv[2];
  if(mode==='stills'){
   for(const [i,s] of compiled.shots.entries()){
    const f=s.endFrame-40;
    const data=await page.evaluate(async t=>{await window.renderFrame(t);return document.querySelector('#film').toDataURL('image/png').split(',')[1]},f/60);
    fs.writeFileSync(path.join(root,'.tmp',`s${i+1}.png`),Buffer.from(data,'base64'));
   }
   console.log('12 actual player samples',hash);
  } else {
   const partial=mode==='part',begin=partial?Number(process.argv[3]):0,end=partial?Number(process.argv[4]):compiled.durationFrames;
   if(!Number.isInteger(begin)||!Number.isInteger(end)||begin%120||begin<0||end>compiled.durationFrames||end<=begin)throw Error('Invalid source frame range');
   const codec=await page.evaluate(async()=>{
    const cfg={codec:'avc1.420033',width:1920,height:1080,bitrate:9000000,framerate:60,latencyMode:'realtime',avc:{format:'annexb'}};
    if((await VideoEncoder.isConfigSupported(cfg)).supported)return cfg;
    return {codec:'vp8',width:1280,height:720,framerate:60,bitrate:4800000,latencyMode:'realtime'};
   });
   const vp8=codec.codec==='vp8',raw=path.join(root,'.tmp',partial?'wb-'+begin+(vp8?'.ivf':'.h264'):(vp8?'whitebox.ivf':'whitebox.h264'));
   const out=fs.openSync(raw,'w');let n=0;
   if(vp8){const h=Buffer.alloc(32);h.write('DKIF');h.writeUInt16LE(32,6);h.write('VP80',8);h.writeUInt16LE(codec.width,12);h.writeUInt16LE(codec.height,14);h.writeUInt32LE(60,16);h.writeUInt32LE(1,20);h.writeUInt32LE(compiled.durationFrames,24);fs.writeSync(out,h)}
   try {
    await page.evaluate(cfg=>{
     window.wbChunks=[];window.wbFailure=null;window.wbEnc=new VideoEncoder({output:chunk=>{let a=new Uint8Array(chunk.byteLength);chunk.copyTo(a);let parts=[];for(let i=0;i<a.length;i+=16000)parts.push(String.fromCharCode(...a.subarray(i,i+16000)));wbChunks.push(btoa(parts.join('')))},error:e=>window.wbFailure=e.message});
     wbEnc.configure(cfg);window.wbCanvas=document.createElement('canvas');wbCanvas.width=cfg.width;wbCanvas.height=cfg.height;
    },codec);
    for(let first=begin;first<end;first+=120){
     const chunks=await page.evaluate(async([a,z])=>{
      const native=document.querySelector('#film'),thumb=wbCanvas.getContext('2d');
      for(let f=a;f<z;f++){await window.renderFrame(f/60);let used=native;
       if(wbCanvas.width!==native.width){thumb.drawImage(native,0,0,wbCanvas.width,wbCanvas.height);used=wbCanvas}
       const vf=new VideoFrame(used,{timestamp:Math.round(f*1e6/60),duration:Math.round((f+1)*1e6/60)-Math.round(f*1e6/60)});
       wbEnc.encode(vf,{keyFrame:f%120===0});vf.close();if(wbEnc.encodeQueueSize>16)await wbEnc.flush();
      }
      await wbEnc.flush();if(wbFailure)throw Error(wbFailure);return wbChunks.splice(0);
     },[first,Math.min(first+120,end)]);
     for(const c of chunks){const bytes=Buffer.from(c,'base64');if(vp8){const h=Buffer.alloc(12);h.writeUInt32LE(bytes.length);h.writeBigUInt64LE(BigInt(n),4);fs.writeSync(out,h)}fs.writeSync(out,bytes);n++}
     if(first%600===0)console.log('whitebox frame',first,'/',compiled.durationFrames,codec.codec);
    }
   }finally{fs.closeSync(out)}
   if(n!==end-begin)throw Error('Frame count mismatch '+n);
   if(partial){if(vp8)throw Error('Parallel export requires AVC');fs.writeFileSync(raw+'.json',JSON.stringify({hash,begin,end,frames:n,errors}));return;}
   const media=path.join(root,'exports','paid-critique-r3.mp4');
   const args=['-y','-v','error','-fflags','+genpts','-r','60','-i',raw,'-i',path.join(build,'animation-sfx.wav'),'-map','0:v:0','-map','1:a:0','-c:v',vp8?'libx264':'copy',...(vp8?['-preset','veryfast','-crf','17','-pix_fmt','yuv420p']:[]),'-c:a','aac','-b:a','192k','-movflags','+faststart',media];
   const ff=spawnSync('ffmpeg',args,{stdio:'inherit'});if(ff.status!==0)throw Error('mux failed');
   fs.writeFileSync(path.join(root,'exports','whitebox-take.json'),JSON.stringify({revision:3,view:'whitebox',inputHash:hash,fps:60,frames:n,width:codec.width,height:codec.height,video:'paid-critique-r3.mp4',audio:'../video/build/animation-sfx.wav',source:'../video/build/whitebox.html',sha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(media)).digest('hex')},null,2));
  }
  if(errors.length)throw Error(errors.join('\n'));
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
