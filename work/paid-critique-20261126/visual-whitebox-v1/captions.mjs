// Use the skill's native run measurement. Draw in its 1280 × 720 coordinate system.
const family = '"Microsoft YaHei", "PingFang SC", sans-serif';
const fontSize = 34, lineStep = fontSize * 1.38, centerY = 625;
const easeOut = p => 1 - (1 - Math.max(0, Math.min(1, p))) ** 3;
function semanticLines(ctx, text, term) {
  ctx.font = '700 ' + fontSize + 'px ' + family;
  const fits = s => ctx.measureText(s).width < 1080;
  if (fits(text)) return text;
  const candidates = [];
  for (let i=1; i<text.length; i++) {
    const a=text.slice(0,i), b=text.slice(i);
    if (!fits(a) || !fits(b) || /^[，。？！、”]/u.test(b)) continue;
    if (term && !a.includes(term) && !b.includes(term)) continue;
    const cost = Math.abs(a.length-b.length) + (/[。？，！]/u.test(a.at(-1)) ? 0 : 40);
    candidates.push({cost,text:a+'\n'+b});
  }
  if (!candidates.length) throw Error('字幕需要重新断句：'+text);
  candidates.sort((a,b)=>a.cost-b.cost);
  return candidates[0].text;
}
export function createCaptionPainter(ctx, board, measureSoftCaption) {
  let previousText = '';
  const captions = board.shots.map(shot => shot.cues.map(cue => {
    const {term='',level='none',after=0} = cue.accent || {};
    const text = semanticLines(ctx, cue.text, term);
    const measured = measureSoftCaption(ctx, {text, keywords:term, previousText, fontSize, y:centerY/720});
    previousText = text;
    return {...measured, level, after};
  }));
  return function paint(shot, cue, age, endLeft) {
    const {widths,rows,previousWidth,previousRows,level,after} = captions[shot][cue];
    const blend = easeOut(age/.16);
    const w = previousWidth + (Math.max(...widths)-previousWidth)*blend + 208;
    const h = 84 + (previousRows-1+(rows.length-previousRows)*blend)*lineStep;
    ctx.save();ctx.scale(.75,.75);
    if (endLeft < .16) ctx.globalAlpha = Math.max(.15,endLeft/.16);
    const left=640-w/2, half=Math.min(.49,104/w), shade=ctx.createLinearGradient(left,0,left+w,0);
    for (const [stop,opacity] of [[0,0],[half,.75],[1-half,.75],[1,0]]) shade.addColorStop(stop,'rgba(8,15,24,'+opacity+')');
    ctx.fillStyle=shade;ctx.fillRect(left,centerY-h/2,w,h);
    ctx.font='700 '+fontSize+'px '+family;ctx.textAlign='left';ctx.textBaseline='middle';
    for (const [row,runs] of rows.entries()) {
      let x=640-widths[row]/2;
      const y=centerY+(row-(rows.length-1)/2)*lineStep;
      for (const run of runs) {
        const active=run.emphasis && level!=='none' && age>=after;
        ctx.shadowColor='rgba(0,0,0,.65)';ctx.shadowBlur=3;ctx.shadowOffsetY=2;
        ctx.fillStyle=active?'#f7cf82':'#f5f3ec';
        ctx.fillText(run.text,x,y);
        ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
        if (active && level==='underline') ctx.fillRect(x,y+24,run.width*easeOut((age-after)/.18),3);
        x+=run.width;
      }
    }
    ctx.restore();
  };
}
