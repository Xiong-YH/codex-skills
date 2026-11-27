// The review builder embeds this module body with the same renderer and data used by build.cjs.
async function loadSprite(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}
async function startPlayer() {
  const [reviewer,maker] = await Promise.all(sprites.map(loadSprite));
  await document.fonts.ready;
  const shots=board.shots, film=document.getElementById('film');
  const draw=createRenderer(board, {
    canvas:film,reviewer,maker,slam,impact:globalThis.PixelVideo.impactReference,
    paintCaption:createCaptionPainter(film.getContext('2d'),board,measureSoftCaption)
  });
  const play=document.getElementById('play'), seek=document.getElementById('seek');
  const clock=document.getElementById('clock'), nav=document.getElementById('shots');
  const duration=shots.at(-1).end;
  const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  let current=0, selected=-1, running=false, base=0, raf=0, lastFrame=-1;
  const buttons=shots.map((shot,i)=>{
    const button=document.createElement('button'), label=document.createElement('time');
    label.textContent=fmt(shot.start);
    button.append(label,shot.id.slice(1)+'　'+shot.title);
    button.onclick=()=>{move(shot.start);playFromHere();};
    button.dataset.shot=shot.id;
    nav.append(button);return button;
  });
  function paint() {
    const frame=Math.min(Math.floor(current*board.fps+.00001),duration*board.fps-1);
    if(frame===lastFrame)return;
    lastFrame=frame;
    const time=frame/board.fps, index=shots.findIndex(s=>time<s.end), shot=shots[index];
    draw(index,time-shot.start);
    if (index!==selected) {
      selected=index;
      buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
      document.getElementById('title').textContent=shot.id.slice(1)+'　'+shot.title;
      document.getElementById('copy').textContent=shot.cues.map(c=>c.text).join('');
      document.getElementById('direction').textContent=shot.direction;
    }
    seek.value=String(current);clock.textContent=fmt(current)+' / '+fmt(duration);
  }
  function move(t) {
    current=Math.max(0,Math.min(duration,t));base=performance.now()-current*1000;paint();
  }
  function pause() {
    running=false;cancelAnimationFrame(raf);play.textContent=current>=duration?'重播':'播放';
  }
  function tick(now) {
    current=Math.min(duration,(now-base)/1000);paint();
    if(current>=duration){seek.value=String(duration);clock.textContent=fmt(duration)+' / '+fmt(duration);pause();}
    else raf=requestAnimationFrame(tick);
  }
  function playFromHere() {
    if(running)return;
    if(current>=duration)move(0);
    running=true;base=performance.now()-current*1000;
    play.textContent='暂停';raf=requestAnimationFrame(tick);
  }
  function toggle(){if(running)pause();else playFromHere();}
  play.onclick=toggle;film.onclick=toggle;
  seek.max=duration;seek.oninput=()=>move(Number(seek.value));
  document.addEventListener('keydown',e=>{
    if(e.target.matches('button,input,a')||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Space'){e.preventDefault();toggle();}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(current+(e.key==='ArrowRight'?5:-5));}
  });
  const fromLink=()=>{const shot=shots.find(s=>'#'+s.id===location.hash);if(shot)move(shot.start);else paint();};
  window.addEventListener('hashchange',fromLink);
  fromLink();play.disabled=false;seek.disabled=false;
}
startPlayer().catch(error=>{
  const status=document.getElementById('error');status.hidden=false;status.textContent='预览无法加载。'+error.message;
});
