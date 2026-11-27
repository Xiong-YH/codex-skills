const P={paper:'#F4F1E8',white:'#FFFCF5',ink:'#263330',muted:'#66736D',line:'#AEB3A5',pale:'#DEDFD1',green:'#256C5D',mint:'#C6DDD0',red:'#A24835',pink:'#F1D7C9',gold:'#C99747'};
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,k)=>a+(b-a)*k;
function ease(n){n=clamp(n);return n*n*(3-2*n);}
export function createRenderer(board, {canvas, reviewer, maker, paintCaption, impact, slam}) {
  const c=canvas.getContext('2d');
  let shot,t,g,beat;
  function saved(fn){c.save();fn();c.restore();}
  function alpha(a,fn){if(a>0)saved(()=>{c.globalAlpha*=clamp(a);fn();});}
  function rect(x,y,w,h,fill,stroke,lw=2){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeRect(x,y,w,h);}}
  function line(x1,y1,x2,y2,color=P.ink,lw=3,dash=[]){saved(()=>{c.beginPath();c.setLineDash(dash);c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=lw;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();});}
  function curve(start,cp,end,color=P.ink,lw=2){c.beginPath();c.lineWidth=lw;c.strokeStyle=color;c.moveTo(...start);c.quadraticCurveTo(...cp,...end);c.stroke();}
  function ring(x,y,r,color=P.ink,lw=3,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(color){c.strokeStyle=color;c.lineWidth=lw;c.stroke();}}
  function txt(s,x,y,size=20,color=P.ink,align='center',bold=false){c.textAlign=align;c.textBaseline='middle';c.font=(bold?'700 ':'400 ')+size+ 'px FilmSans, "PingFang SC", "Microsoft YaHei", sans-serif';c.fillStyle=color;c.fillText(s,x,y);}
  function tag(s,x,y,tone='ink',size=20){const col=P[tone]||tone;c.font='700 '+size+ 'px FilmSans, "PingFang SC", "Microsoft YaHei", sans-serif';const w=c.measureText(s).width+26;rect(x-w/2,y-19,w,38,P.white,col,1.5);txt(s,x,y+1,size,col,'center',true);}
  function arrow(x1,y1,x2,y2,color=P.green,lw=4,k=1){if(k<=0)return;const x=mix(x1,x2,k),y=mix(y1,y2,k),a=Math.atan2(y2-y1,x2-x1);line(x1,y1,x,y,color,lw);const s=Math.min(13,Math.hypot(x-x1,y-y1)/2);line(x,y,x-s*Math.cos(a-.55),y-s*Math.sin(a-.55),color,lw);line(x,y,x-s*Math.cos(a+.55),y-s*Math.sin(a+.55),color,lw);}
  function cross(x,y,r=8,col=P.red){line(x-r,y-r,x+r,y+r,col,3.5);line(x-r,y+r,x+r,y-r,col,3.5);}
  function check(x,y,r=8){line(x-r,y,x-r*.25,y+r*.7,P.green,3);line(x-r*.25,y+r*.7,x+r,y-r*.8,P.green,3);}
  function clock(x,y,r,turn=0){ring(x,y,r,P.ink,3,P.white);for(let j=0;j<12;j++){const a=j*Math.PI/6;line(x+Math.sin(a)*r*.80,y-Math.cos(a)*r*.80,x+Math.sin(a)*r*.91,y-Math.cos(a)*r*.91,P.muted,1.5);}const a=turn*Math.PI*1.55-.7;line(x,y,x+Math.sin(a)*r*.67,y-Math.cos(a)*r*.67,P.green,3);line(x,y,x-r*.32,y+r*.14,P.ink,3);ring(x,y,2,null,0,P.ink);}
  function coin(x,y,r=13){ring(x,y,r,P.ink,2,P.gold);ring(x,y,r*.73,'#E5BD71',1.5);txt('¥',x,y+1,r*1.27,P.ink,'center',true);}
  function actor(which,x,foot,size,pose=0,flip=false){const img=which==='reviewer'?reviewer:maker;saved(()=>{c.translate(x,foot);c.scale(flip?-1:1,1);c.imageSmoothingEnabled=false;c.drawImage(img,pose*48,0,48,48,-size/2,-size,size,size);});}
  function focus(x,y,w,h,color=P.green){const dx=17,dy=15;for(const sx of [-1,1])for(const sy of [-1,1]){const a=x+sx*w/2,b=y+sy*h/2;line(a,b,a-sx*dx,b,color,3);line(a,b,a,b-sy*dy,color,3);}}
  function source(s){txt(s,886,37,14,P.muted,'right');}
  function workPage(x,y,w,h,marked=0,fix=0){
    rect(x+5,y+6,w,h,P.pale);rect(x,y,w,h,P.white,P.ink,2.5);
    line(x+w*.12,y+h*.20,x+w*.38,y+h*.20,P.ink,4);
    for(let i=0;i<3;i++){const yy=y+h*(.38+i*.15);line(x+w*.12,yy,x+w*[.83,.72,.6][i],yy,P.line,4);}
    const bx=x+w*.49,by=y+h*.53;alpha(marked,()=>{line(bx-18,by+8,bx+24,by+8,fix>.85?P.green:P.red,3);ring(bx+4,by,18,fix>.85?P.green:P.red,2);});
    return [bx+4,by];
  }
  const age = (cue, offset=0) => t - g[cue].at - offset;
  function atObject(x,y,scale,fn) {
    saved(()=>{c.translate(x,y);c.scale(scale,scale);c.translate(-x,-y);fn();});
  }
  function contact(x,y,elapsed,col=P.gold) {
    if(elapsed<0||elapsed>.46)return;
    const u=elapsed/.46;
    alpha((1-u)*(1-u),()=>{
      ring(x,y,9+33*u,col,2.6);
      for(let j=0;j<6;j++){const a=j*Math.PI/3+.2,r=13+31*ease(u);
        line(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a)*(r+8),y+Math.sin(a)*(r+8),col,2);}
    });
  }
  // Advance at constant distance along a bent path; the last part of the trail follows the tip.
  function route(points,progress,col) {
    if(progress<=0)return;
    const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
    const total=lengths.reduce((n,l)=>n+l,0),tip=total*progress,tail=Math.max(0,tip-55);
    let start=0;
    for(const [i,len] of lengths.entries()){
      const [x,y]=points[i],[ex,ey]=points[i+1];
      if(tip>=start&&tail<=start+len){
        const a=clamp((tail-start)/len),b=clamp((tip-start)/len);
        line(mix(x,ex,a),mix(y,ey,a),mix(x,ex,b),mix(y,ey,b),col,4);
        if(tip<=start+len+.001)ring(mix(x,ex,b),mix(y,ey,b),6,col,2,P.white);
      }start+=len;
    }
  }
  function timelines(closing){
    const s1=beat(1,0,.42),s2=beat(2,0,.95),s3=closing?beat(3,0,.46):beat(2,1.05,.46);
    const left=204,right=830,fault=302;
    const top=156,low=278;
    for(const y of [top,low]){line(left,y,right,y,P.line,3);for(let tick=left;tick<=right;tick+=33)line(tick,y+3,tick,y+10,P.line,1);}
    txt('今天指出',100,top,22,P.green);txt('后来发现',100,low,22,P.muted);
    for(const y of [top,low]){line(left,y,fault-13,y,P.ink,5);rect(fault-11,y-5,22,10,P.paper);cross(fault,y,6);}
    alpha(1-s1,()=>{tag('错误',fault,top-63,'red',17);line(fault,top-42,fault,top-15,P.red,2);});
    txt('今天',fault,352,18,P.muted);txt('几个月后',right-14,352,18,P.muted);
    alpha(s1,()=>{rect(fault-12,top-10,24,20,P.paper);line(fault-16,top,fault+17,top,P.green,5);ring(fault,top,12,P.green,2,P.mint);check(fault,top,6);tag('还来得及改',fault+35,top-62,'green',19);});
    contact(fault,top,age(1,.37),P.green);
    if(closing)actor('reviewer',fault-83,top-10,72,s1>.2?4:2);
    const end=mix(fault+13,right,s2);line(fault+13,low,end,low,P.red,4);
    if(s2>0){ring(end,low,7,P.red,2,P.white);for(let x=fault+35;x<end-8;x+=33)line(x,low-6,x,low+6,P.red,2);}
    alpha(s3,()=>{tag('回头找错',right-45,low-67,'red',18);arrow(right-17,low-31,fault+21,low-31,P.red,2,s3);});
  }
  function conversation(commission){
    const look=commission?1:beat(0,.28,.5),find=commission?1:beat(1,.62,.34),hesitate=commission?0:beat(2,.28,.42);
    const paid=commission?beat(0,.6,.55):0,ask=commission?beat(1,.10,.48):0,reply=commission?beat(1,1.52,.48):0;
    const flinch=commission?0:Math.sin(Math.PI*beat(2,.24,.38));
    const rx=201+look*48-hesitate*35-5*flinch;
    actor('reviewer',rx,297-5*Math.sin(Math.PI*look),146,reply>.1?4:hesitate>.2?3:find>.2?4:look>.2?2:0);
    const received=commission?beat(1,1.99,.36):0;
    actor('maker',747-12*Math.sin(Math.PI*received),297,139,received>.3?5:commission&&ask>.1?1:0,true);
    txt('提意见的人',221,335,18,P.muted);txt('做事的人',748,335,18,P.muted);
    const [px,py]=workPage(382,153,196,142,find);
    alpha(look*(1-find),()=>{
      const scan=beat(0,1.05,1.6),y=180+47*scan;line(403,y,mix(404,556,look),y,P.green,3);
    });
    if(!commission){
      alpha(find*(1-hesitate),()=>{line(rx+47,220,mix(rx+47,px-21,find),mix(220,py,find),P.red,2,[4,6]);});
      contact(px,py,age(1,.96),P.red);
      alpha(hesitate,()=>{tag('要说吗？',rx+12,122,'red',20);});
    }else{
      clock(372,90,24,paid);
      alpha(paid,()=>{const cx=mix(693,416,paid),cy=90-48*Math.sin(Math.PI*paid);saved(()=>{c.translate(cx,cy);c.scale(.35+.65*Math.abs(Math.cos(paid*2*Math.PI)),1);coin(0,0);});contact(416,90,age(0,1.15));txt('审阅工时',372,44,16,P.muted);});
      alpha(ask*(1-reply),()=>{const x=mix(668,297,ask);tag('请挑问题',x,126-28*Math.sin(Math.PI*ask),'green',18);});
      alpha(reply,()=>{const x=mix(298,674,reply);tag('问题在这里',x,125-23*Math.sin(Math.PI*reply),'red',18);line(x,146,px+10,py-16,P.red,1.7);contact(674,125,age(1,2.00),P.red);});
    }
  }
  function desire(){
    source('Abi-Esber 等 · 实验 1');
    const y1=158,y2=280,left=344,w=450;
    txt('想听到提醒的程度',125,70,23,P.ink,'left',true);
    for(let i=0;i<=10;i++){const x=left+w*i/10;line(x,116,x,309,i%5?P.pale:P.line,1);if(i%5===0)txt(String(i),x,331,17,P.muted);}
    const rows=[[y1,'猜对方想听',6.2,beat(1),beat(2,0,.58),P.green,2],[y2,'自己想听',7.7,beat(3),beat(4,0,.58),P.gold,4]];
    rows.forEach(([y,label,v,show,fill,col,cue])=>alpha(show,()=>{
      txt(label,292,y,22,P.ink,'right');rect(left,y-14,w,28,'#E4E5D9');
      if(fill>0){rect(left,y-14,w*v/10*fill,28,col);const tip=left+w*v/10*fill;rect(tip-3,y-18,6,36,col);
        if(fill===1){const hit=impact.sampleImpact(age(cue,.58),{strength:.34});atObject(tip+24,y,hit.scale,()=>txt(v.toFixed(1)+' 分',tip+16,y,24,P.ink,'left',true));contact(tip,y,age(cue,.58),col);}}
    }));
    const gap=beat(5);alpha(gap,()=>{const a=left+w*.62,b=left+w*.77;line(a,214,mix(a,b,gap),214,P.red,3);line(a,208,a,220,P.red,2);line(b,208,b,220,P.red,2);});
  }
  // The interruption is the same object throughout shots 5, 6 and 11.
  function processLine(branchFix=0,repair=0){
    const y=207,x=481;
    line(129,y,815,y,P.line,4);
    line(292,y,345,125,P.line,3);line(345,125,448,125,P.line,3);
    ring(448,125,9,branchFix>.5?P.green:P.line,3,P.white);
    if(branchFix>.5)check(448,125,5);
    rect(x-21,y-12,42,24,P.paper);
    line(129,y,x-24,y,P.ink,5);line(x+24,y,811,y,P.ink,5);
    if(repair>0){line(x-24,y,mix(x-24,x+24,repair),y,P.green,5);}
    alpha(1-repair,()=>cross(x,y,8));
    ring(129,y,11,P.ink,3,P.white);ring(815,y,15,P.ink,3,P.white);
    txt('起点',129,258,19,P.muted);txt('结果',815,258,19,P.muted);
    txt('枝节',391,91,19,P.muted);
    return {y,x};
  }
  function diagnosis(){
    const reveal=beat(2,0,.42),guess=beat(3,0,.46),wrong=beat(4,.8,.28);
    alpha(reveal,()=>processLine(wrong,0));ring(815,207,15,P.ink,3,P.white);cross(815,207,7);
    txt('结果',815,258,19,P.muted);alpha(1-reveal,()=>{tag('做砸了',814,144,'red');});
    alpha(beat(1)*(1-reveal),()=>{arrow(780,207,509,207,P.line,2,beat(1));txt('错在哪一步？',470,208,28,P.ink,'right');});
    if(guess>0)route([[806,228],[492,228]],guess,P.gold);
    if(t>=g[4].at)route([[492,228],[292,207],[345,125],[448,125]],beat(4,.08,.69),P.gold);
    contact(448,125,age(4,.77),P.green);
    const again=beat(4,2.4,.58);
    if(again>0){route([[137,207],[459,207]],again,P.green);contact(459,207,age(4,2.98),P.red);}
    alpha(wrong,()=>{focus(448,124,63,54);txt('改了小毛病',466,62,19,P.green);tag('还卡在这里',481,317,'red',18);line(481,296,481,229,P.red,2);});
  }
  function priority(){
    processLine(1,0);
    const trace=beat(0,.2,.55),first=beat(1,0,.24);
    line(140,207,mix(140,459,trace),207,P.green,5);ring(mix(140,459,trace),207,7,P.green,2,P.white);
    const x=mix(389,481,first),y=mix(50,151,first);
    alpha(first,()=>{
      const elapsed=age(1)-slam.impact.start;
      const landing=slam.keyframes[1].scale, settled=slam.keyframes[3].at-slam.impact.start;
      const scale=elapsed<0?landing:mix(landing,1,ease(elapsed/settled));
      atObject(x,y,scale,()=>tag('先',x,y,'red',28));line(x,y+22,481,192,P.red,2);
      contact(481,203,elapsed,P.gold);
    });
    alpha(beat(2),()=>{focus(481,207,61,53,P.red);txt('先改影响结果的这一处',481,317,24,P.ink);});
  }
  function estimate(){
    source('Sniezek、Schrah 与 Dalal · 2004');
    coin(378,71);txt('事先答应付费',489,71,24,P.ink,'center',true);
    line(478,99,478,122,P.line,2);line(252,122,708,122,P.line,2);
    const rows=[[252,'专家',beat(1),'更愿意采纳建议','估得更准',P.green],[708,'新手',beat(2),'同样承诺付费','准确度未见提高',P.muted]];
    rows.forEach(([x,who,a,process,result,col])=>{line(x,122,x,148,P.line,2);alpha(a,()=>{const cue=x===252?1:2, trace=beat(cue,.34,.38),lock=beat(cue,.79,.32);
      tag(who,x,mix(153,172,a),col,21);arrow(x,195,x,229,col,2,trace);alpha(trace,()=>txt(process,x,250,19,P.muted));
      alpha(lock,()=>{line(x-83,275,mix(x-83,x+83,lock),275,P.line,1.5);txt(result,x,mix(320,308,lock),24,col,'center',true);});});});
  }
  function timeCost(){
    const x=315,short=458,long=826;
    actor('maker',131,285,135,beat(3)>.2?4:1);txt('我',131,325,19,P.muted);
    txt('再试一遍',315,107,22,P.ink,'left');txt('再做一轮',315,235,22,P.ink,'left');
    for(const [y,stop,progress,col] of [[153,short,beat(1),P.green],[282,long,beat(2,0,1.7),P.red]]){
      line(x,y,stop,y,P.line,3);for(let p=x;p<=stop;p+=23)line(p,y,p,y+9,P.line,1.5);
      if(progress>0){line(x,y,mix(x,stop,progress),y,col,5);ring(mix(x,stop,progress),y,7,col,2,P.white);}
    }
    alpha(beat(1),()=>txt('自己试',short+21,153,20,P.green,'left'));
    alpha(beat(2,1.7),()=>{txt('到这里才知道改错了',long,320,18,P.red,'right');});
    alpha(beat(3),()=>{const back=beat(3,0,.52),cursor=mix(long,x,back);focus(cursor,282,47,46,P.green);
      alpha(back,()=>tag('先请人看',x,361,'green',18));contact(x,282,age(3,.52),P.green);});
  }
  function evidence(){
    source('Kluger 与 DeNisi · 1996');
    txt('汇总反馈实验',480,75,26,P.ink,'center',true);
    line(476,120,476,348,P.line,1.5);
    const up=beat(1,.16,.48),neg=beat(2,0,.45);
    alpha(up,()=>{txt('总体平均',260,145,21,P.muted);arrow(208,268,310,190,P.green,9,up);txt('表现更好',260,320,27,P.green,'center',true);});
    alpha(neg,()=>{txt('表现更差的比较',709,145,21,P.muted);const left=565,w=274,y=252;
      line(left,y,left+w,y,P.line,3);for(let i=0;i<=3;i++)line(left+i*w/3,y-8,left+i*w/3,y+8,P.muted,2);
      txt('0',left,y+29,15,P.muted);txt('1/3',left+w/3,y+29,17,P.muted);txt('全部',left+w,y+29,15,P.muted);
      arrow(left+w/3,y-24,left+w/3+48,y-24,P.red,4,beat(2,.35,.42));contact(left+w/3,y-12,age(2,.35),P.red);txt('超过三分之一',709,321,26,P.red,'center',true);
    });
  }
  function attention(){
    const shift=beat(1,-.36,.50);
    const returnToPage=ease((t-(shot.end-shot.start-.54))/.48);
    actor('maker',mix(266,245,shift),295,164,shift>.5?3:4);
    workPage(532,150,206,150,1);
    const target=shift*(1-returnToPage);
    focus(mix(637,247,target),mix(226,202,target),mix(252,145,target),mix(184,152,target),target>.5?P.red:P.green);
    alpha(shift,()=>{txt('我这个人到底行不行？',249,89,22,P.red);});
    txt('手头的事',637,343,20,P.muted);
  }
  function verify(){
    const why=beat(1,0,.46),where=beat(0,.16,.36),repair=beat(2,.22,.42),retest=beat(2,1.04,.82);
    processLine(0,repair);
    if(t>=g[2].at&&repair<1){const drop=beat(2,0,.63);saved(()=>{c.translate(481,mix(98,207,drop));c.rotate((1-drop)*-.32);rect(-22,-4,44,8,P.green);});}
    contact(481,207,age(2,.64),P.green);
    focus(mix(610,481,where),mix(224,207,where),mix(232,65,where),mix(166,60,where),where<.7||repair>.9?P.green:P.red);
    alpha(why,()=>{arrow(516,180,790,180,P.muted,2,why);txt('影响结果',650,145,20,P.muted);});
    if(retest>0){const bx=mix(131,815,retest);line(131,207,bx,207,P.green,5);ring(bx,207,8,P.green,2,P.white);}
    contact(815,207,age(2,1.86),P.green);alpha(retest,()=>{txt('改前',335,323,18,P.muted);line(369,323,443,323,P.line,2);cross(411,323,6);txt('改后',525,323,18,P.muted);line(560,323,644,323,P.green,3);txt('回看结果',480,367,20,P.ink);});
  }
  function feedback(){
    const personal=beat(1),useful=beat(2);
    actor('maker',mix(251,225,personal*(1-useful)),290,155,useful>.1?1:personal>.5?3:0);
    const [px,py]=workPage(501,145,226,167,1);
    alpha(1-personal,()=>{tag('好话',mix(390,320,beat(0,0,.45)),107-35*personal,'green');});
    alpha(personal*(1-useful),()=>{const force=impact.sampleImpact(age(1,.32),{strength:.40});atObject(280,112,force.scale,()=>tag('数落',280,112,'red'));arrow(294,133,256,177,P.red,2,personal);});
    alpha(useful,()=>{tag('问题和依据',467,91,'green',19);line(483,111,px,py-19,P.green,2);focus(px,py,65,54);arrow(px+40,py,794,py,P.green,2,beat(2,.35,.37));contact(px,py,age(2,.33),P.green);txt('影响结果',819,py+30,18,P.green);tag('分文不收',783,345,'ink',18);});
  }
  const scenes=[()=>timelines(false),()=>conversation(false),desire,()=>conversation(true),diagnosis,priority,estimate,timeCost,evidence,attention,verify,feedback,()=>timelines(true)];

  function camera(index){
    // Focus is a world point. The subtitle and source reading strip have their own fixed coordinates.
    let zoom=1, x=480, y=208, dx=0;
    if(index===0){const k=1-beat(0,.42,.66);zoom+=.32*k;x=302;y=156;dx=80*k;}
    if(index===1){const k=beat(1,.16,.38)-beat(2,.05,.43);zoom+=.12*k;x=435;y=211;}
    if(index===4){const k=1-beat(2,0,.55);zoom+=.24*k;x=815;dx=-170*k;}
    if(index===5){const k=beat(1,.08,.27)-beat(2,.12,.5);zoom+=.19*k;x=481;y=175;}
    if(index===9){const k=beat(1,-.12,.5)*(1-ease((t-(shot.end-shot.start-.54))/.48));zoom+=.16*k;x=245;y=205;dx=26*k;}
    if(index===10){const k=beat(0,.05,.4)*(1-beat(1,.04,.46));zoom+=.21*k;x=481;y=207;}
    if(index===12){const k=beat(1,0,.40)-beat(2,0,.55);zoom+=.13*k;x=302;y=156;}
    c.translate(x+dx,y);c.scale(zoom,zoom);c.translate(-x,-y);
  }
  return function frame(index,seconds){
    shot=board.shots[index];t=Math.min(shot.end-shot.start,Math.max(0,seconds));g=shot.cues;
    beat=(i,offset=0,duration=.42)=>ease((t-g[i].at-offset)/duration);
    rect(0,0,960,540,P.paper);
    saved(()=>{
      c.beginPath();c.rect(0,0,960,404);c.clip();camera(index);
      scenes[index]();
    });
    const cueIndex=g.findLastIndex(cue=>cue.at<=t);
    const filmLeft=board.shots.at(-1).end-(shot.start+t);
    paintCaption(index,cueIndex,t-g[cueIndex].at,filmLeft);
    return canvas;
  };
}
