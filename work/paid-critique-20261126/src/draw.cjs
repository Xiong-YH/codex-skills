/* Project-specific animatic. Coordinates are layout placeholders in a 1280 × 720 frame. */
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const film=JSON.parse(fs.readFileSync(path.join(root,'白模工程.json'),'utf8'));
const supplied=[
 ['/System/Library/Fonts/STHeiti Medium.ttc','SceneSans'],['/System/Library/Fonts/Supplemental/Songti.ttc','SceneSerif'],
 ['/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf','Figures']
];
for(const [file,family] of supplied) if(fs.existsSync(file))GlobalFonts.registerFromPath(file,family);
const canvas=createCanvas(1280,720),ctx=canvas.getContext('2d');
const paper='#F4F1E9', white='#FFFCF5', ink='#232823', muted='#676D64', pale='#D6D8CD',
      guide='#BABFB2', red='#BC4B34', blush='#F1D8C9', night='#242A27', rlight='#FC987D',
      chalk='#F6F2E8', dim='#B7C0B4', charcoal='#3C4540';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const mix=(a,b,t)=>a+(b-a)*t;
function scoped(f){ctx.save();f();ctx.restore()}
function tr(x,y,k,f){scoped(()=>{ctx.translate(x,y);ctx.scale(k,k);f()})}
function alpha(a,f){if(a<=0)return;scoped(()=>{ctx.globalAlpha*=clamp(a);f()})}
function line(x1,y1,x2,y2,c=ink,w=2,dash=[]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([])}
function poly(pts,fill,stroke=null,w=2){ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}}
function rect(x,y,w,h,fill,edge=null,lw=2){if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}if(edge){ctx.strokeStyle=edge;ctx.lineWidth=lw;ctx.strokeRect(x,y,w,h)}}
function oval(x,y,rx,ry,fill,edge=null,w=2,ang=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,ang,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke()}}
function arc(x,y,rx,ry,v=1,c=red,w=3,angle=-.08){if(v<=0)return;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,-2.3,-2.3+Math.PI*2.05*clamp(v));ctx.stroke()}
function text(s,x,y,size=26,opt={}){ctx.font=(opt.bold?'bold ':'')+size+'px '+(opt.face||'SceneSans');ctx.fillStyle=opt.color||ink;ctx.textAlign=opt.align||'left';ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function serif(s,x,y,size,opt={}){text(s,x,y,size,{...opt,face:'SceneSerif'})}
function num(s,x,y,size,opt={}){text(s,x,y,size,{...opt,face:'Figures'})}
function arrow(x,y,x2,y2,c=ink,w=2){line(x,y,x2,y2,c,w);const a=Math.atan2(y2-y,x2-x);for(const d of [-.55,.55])line(x2,y2,x2-12*Math.cos(a+d),y2-12*Math.sin(a+d),c,w)}
function pencil(x,y,k=1,angle=-.70){scoped(()=>{ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
 poly([[0,0],[17,-5],[101,-5],[105,-3],[105,3],[101,5],[17,5]],red,ink,1.7);
 poly([[0,0],[17,-5],[17,5]],'#D5BDA0',ink,1.4);poly([[0,0],[5,-1.5],[5,1.5]],ink);
 line(21,-2,96,-2,'#DF937D',1.2);line(96,-4.7,96,4.7,ink,1.4)})}
function register(x,y,c){line(x-6,y,x+6,y,c,1);line(x,y-6,x,y+6,c,1)}
function tileTicks(x,y,w,c=guide){line(x,y,x+w,y,c,1);for(let off=0;off<=w;off+=12)line(x+off,y,x+off,y+(off%60===0?8:3.3),c,1)}
function bal(x,y,r=11){oval(x,y,r,r,'#E8E8DC',ink,2.7);oval(x-3,y-3,r*.27,r*.23,white);ctx.beginPath();ctx.ellipse(x,y,r*.72,r*.72,0,.25,1.8);ctx.strokeStyle='#7F877A';ctx.lineWidth=1.6;ctx.stroke()}
function trough(x1,y1,x2,y2,n){
 const dx=13,dy=-10,th=35;
 poly([[x1,y1],[x2,y2],[x2+dx,y2+dy],[x1+dx,y1+dy]],'#FDFBF4',ink,1.8);
 poly([[x1,y1],[x2,y2],[x2,y2+th],[x1,y1+th]],'#D6D9CF',ink,1.8);
 poly([[x2,y2],[x2+dx,y2+dy],[x2+dx,y2+dy+th],[x2,y2+th]],'#B5BBAE',ink,1.5);
 line(x1+8,y1+5,x2-6,y2+5,'#A8AEA3',1);
 num(String(n).padStart(2,'0'),x1+15,y1+20,14,{color:'#666F63'});
 const pos=.57,px=mix(x1,x2,pos),py=mix(y1,y2,pos)+th;
 poly([[px-4,py],[px+7,py+1],[px+7,207],[px-4,207]],'#C9CCBF',ink,1.5);
}
function cup(x=594,y=144){
 oval(x+2,206,42,4,'#CED1C4');
 poly([[x-23,y],[x-17,y+58],[x+18,y+58],[x+23,y]],'#E8EBDF',ink,2.3);
 oval(x,y,23,6.8,'#C8CEBE',ink,2.3);
 line(x-13,y+11,x-10,y+42,white,2.4);
}
function rail({fix=0,ball=0,cupShift=0,mark=0,measure=0,tip=0,baseline=true,ballOpacity=1}={}){
 if(baseline){line(-19,208,644,208,guide,1);for(const x of [0,201,397,569])line(x,213,x,220,guide,1)}
 const gap=39*(1-fix);
 trough(0,50,198,82,1);trough(201,82,396,113,2);trough(398,113-gap,568,141-gap,3);
 cup(596+cupShift,146);
 if(measure>0)alpha(measure,()=>{line(363,111,467,111,red,1.4,[4,5]);line(390,74,465,74,red,1.4,[4,5]);line(453,76,453,109,red,2);line(448,76,459,76,red,2);line(448,109,459,109,red,2)});
 let x=ball;
 if(x<569){let y=x<398?50+.159*x:113-gap+.165*(x-398);alpha(ballOpacity,()=>bal(x,y-12))}
 else{let u=clamp((x-569)/41);const bx=mix(569,596+cupShift,u),by=mix(129-gap,192,u*u);bal(bx,by,11);if(u>.15){ // Cup front masks the ball below its rim.
  const cy=146,cx=596+cupShift;
  poly([[cx-22,cy+3],[cx-17,cy+58],[cx+18,cy+58],[cx+22,cy+3],[cx+8,cy+7],[cx-7,cy+7]],'#E8EBDF');
  scoped(()=>{ctx.beginPath();ctx.rect(cx-15,cy+17,30,36);ctx.clip();alpha(.72,()=>bal(bx,by,10))});line(cx-12,cy+10,cx-10,cy+33,white,2);
  line(cx-22,cy+3,cx-17,cy+58,ink,2);line(cx-17,cy+58,cx+18,cy+58,ink,2);line(cx+18,cy+58,cx+22,cy+3,ink,2);
 }}
 if(mark>0)arc(396,92+(fix*11),36,35,mark,red,2.9);
 if(tip>0)alpha(tip,()=>pencil(418,71,1,-.74));
}
function bag(x,y,k){tr(x,y,k,()=>{ctx.beginPath();ctx.moveTo(-50,63);ctx.quadraticCurveTo(-62,34,-57,-26);ctx.quadraticCurveTo(-54,-81,-10,-86);ctx.quadraticCurveTo(52,-89,60,-36);ctx.lineTo(66,52);ctx.quadraticCurveTo(66,68,47,70);ctx.lineTo(-38,70);ctx.closePath();ctx.fillStyle=charcoal;ctx.fill();ctx.strokeStyle=chalk;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.ellipse(-2,-85,17,12,0,Math.PI,Math.PI*2);ctx.stroke();
 rect(-42,7,89,48,null,dim,2);line(-38,19,38,19,dim,2);line(23,19,23,30,rlight,2);line(-47,-30,49,-37,dim,2);line(33,-37,33,-25,rlight,2)})}
function face(x,y,k=1,glasses=false,look=0){
 tr(x,y,k,()=>{ctx.rotate(look);
 // A profile cut from a single silhouette, facing right.
 ctx.beginPath();ctx.moveTo(-36,42);ctx.lineTo(-36,18);ctx.quadraticCurveTo(-56,1,-52,-29);ctx.quadraticCurveTo(-49,-69,-9,-70);ctx.quadraticCurveTo(25,-71,33,-46);ctx.lineTo(37,-27);ctx.lineTo(48,-12);ctx.lineTo(35,-9);ctx.quadraticCurveTo(33,21,11,22);ctx.lineTo(11,43);ctx.closePath();ctx.fillStyle=white;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2.7;ctx.stroke();
 ctx.beginPath();ctx.moveTo(-50,-21);ctx.quadraticCurveTo(-66,-69,-20,-77);ctx.quadraticCurveTo(16,-87,32,-56);ctx.quadraticCurveTo(13,-50,-5,-55);ctx.quadraticCurveTo(-13,-29,-38,-22);ctx.closePath();ctx.fillStyle=ink;ctx.fill();
 if(glasses){oval(26,-31,13,10,null,ink,2);line(13,-32,-16,-39,ink,2.6)}
 oval(29,-32,2.6,2.7,ink);line(29,4,37,3,muted,1.6);
 poly([[-36,28],[-13,49],[12,37],[40,53],[58,93],[-66,93],[-59,51]],glasses?'#CFD4C8':'#E0E2D6',ink,2.5);
 line(-36,29,-22,51,ink,1.4);
 })}
function sheet(x,y,w,h,rot=0,fn=()=>{}){scoped(()=>{ctx.translate(x,y);ctx.rotate(rot);rect(6,8,w,h,'#D9DCCE');rect(0,0,w,h,white,ink,2);fn()})}
function receipt(x,y,k,stage){tr(x,y,k,()=>{sheet(0,0,325,217,-.018,()=>{
 text('审阅委托单',25,38,29);line(24,67,297,67,ink,1.5);
 text('请细看',27,98,17,{color:muted});text('滚珠为什么卡住？',103,98,22);
 alpha(stage,()=>{text('报酬',27,141,17,{color:muted});text('审阅工时',103,141,22);line(27,167,296,167,guide,1);
 text('请直接挑问题',103,190,19,{color:red});line(100,204,225,202,red,2.1)})})})}
function calendar(x,y,k,n){tr(x,y,k,()=>{for(let i=0;i<3;i++)rect(i*3,6-i*3,101,93,'#DFE1D6',ink,1.2);
 rect(0,0,101,88,white,ink,1.6);rect(0,0,101,18,'#DBDECF',ink,1.2);line(19,-4,19,8,ink,3);line(81,-4,81,8,ink,3);
 for(let i=0;i<14;i++){const a=i%7,b=Math.floor(i/7);rect(12+a*11.6,32+b*21,5,5,i<n?red:guide)}})}
let shot,frame,seconds;
function at(i,offset=0,span=.6){const start=shot.cues[Math.min(i,shot.cues.length-1)].start;return ease(((frame-start)/film.fps-offset)/span)}
function drift(i,offset=0,span=.6){return clamp(((frame-shot.cues[i].start)/film.fps-offset)/span)}
function crossText(a,b,progress,x,y,size,opt={}){alpha(1-progress,()=>text(a,x,y,size,opt));alpha(progress,()=>text(b,x,y,size,opt))}
function header(group,title,dark=false){
 const fg=dark?chalk:ink,sub=dark?dim:muted,acc=dark?rlight:red;
 rect(65,46,28,3,acc);text(group,106,49,18,{color:sub});
 serif(title,60,120,53,{color:fg});
}
function bodyBase(dark){rect(0,0,1280,720,dark?night:paper);const c=dark?'#667267':'#B9C0B1';register(1210,56,c);register(71,557,c);}
function caption(cue,dark){
 const c=dark?dim:muted;line(62,586,1217,586,dark?'#526056':'#B7BDAF',1.2);
 const s=cue.text;ctx.font='33px SceneSans';const width=ctx.measureText(s).width;
 text(s,640,645,width>1140?33*1140/width:33,{align:'center',color:dark?chalk:ink});
}
function source(s){text(s,1210,550,16,{align:'right',color:dim})}
function opening(end=false){
 rect(65,47,30,3,red);text('一次轨道试验',109,49,18,{color:muted});
 if(end){serif('趁事情',62,215,65);serif('还改得动。',62,296,65);line(67,349,320,346,red,4)}
 else{serif('有些批评，',62,210,62);serif('值得专门',62,287,62);serif('花钱买。',62,362,62);line(65,407,255,405,red,4)}
 let fix=end?at(1,0,.74):0;
 const travel=end?drift(1,.84,1.74):drift(0,.29,1.46);
 const pos=end?mix(12,610,Math.pow(travel,1.30)):mix(12,384,Math.pow(travel,1.36));
 tr(480,247,1.14,()=>rail({fix,ball:pos,mark:end?1-at(1,.7,.8):at(1,.12,.63),tip:end?1-at(1,.45,.5):at(1,.12,.63)*(1-at(2))}));
 if(end){alpha(at(1,2.56,.3),()=>{arc(1159,457,24,25,1,red,2);text('通过',1157,403,21,{color:red,align:'center'})})}
 else for(let i=0;i<3;i++)alpha(at(2,i*.37,.45),()=>calendar(775+i*91,175-i*7,.71,13));
}
function inspect(){
 header('开口的成本','一句提醒之前');
 let tilt=at(2)*.075-at(4)*.095;
 face(247,330,1.23,true,tilt);
 line(106,450,1174,450,'#9DA697',2);
 sheet(449,219,554,195,-.025,()=>tr(25,33,.76,()=>rail({ball:384,mark:at(3,0,.85),baseline:false})));
 const p=at(1,0,1.5),hes=at(4,0,.75);
 pencil(553+220*p-18*hes,296+33*p-55*hes,1.04,-.68-hes*.15);
 alpha(at(4,.2),()=>{text('要说吗？',131,201,27,{color:red});line(220,226,237,245,red,1.5)});
}
function rating(){
 header('换位实验','有多想被提醒？',true);
 const left=375,right=1115,scale=right-left;
 for(let n=0;n<=10;n++){const x=left+scale*n/10;line(x,236,x,464,n%5===0?'#637169':'#414B44',n%5===0?1.8:1,[3,7]);if(n%5===0)num(String(n),x,490,22,{align:'center',color:dim})}
 function row(y,label,value,show,fill,active){
 alpha(show,()=>{text(label,77,y,26,{color:chalk});line(left,y,right,y,'#627066',2);
 rect(left,y-8,scale*(value/10)*fill,16,active?rlight:'#D6DCCE');if(fill>0){const x=left+scale*(value/10)*fill;oval(x,y,10,10,active?rlight:'#D6DCCE');alpha(clamp(fill*8-6),()=>num(value.toFixed(1),x,y-42,47,{align:'center',color:active?rlight:chalk}))}})}
 row(302,'猜对方多想听',6.2,at(0,0,.5),at(3),false);row(421,'自己有多想听',7.7,at(4),at(6),true);
 source('Abi-Esber 等，2022  ·  实验 1');
}
function invitation(){
 header('开口的成本','把委托说清楚');
 let passed=at(0,.18,1.2);
 receipt(mix(133,214,passed),235,1.03,at(1));
 scoped(()=>{ctx.translate(1087,335);ctx.scale(-1,1);face(0,0,1.10,true,.06)});
 tr(675,344,.54,()=>rail({ball:384,mark:at(3,.1,.75),baseline:false}));
 pencil(897-13*at(3),319+64*at(3),1,-.9);
 alpha(at(2,0,.4),()=>{line(165,498,588,498,guide,1);text('委托人',166,523,17,{color:muted});text('审阅者',989,523,17,{color:muted})});
}
function result(){
 header('试错的成本','空杯只告诉你结果');
 const wide=at(2,.2,1.1);
 scoped(()=>{ctx.beginPath();ctx.rect(82,175,1126,360);ctx.clip();
 const k=mix(2.45,1.48,wide),cupx=mix(641,1040,wide);
 tr(cupx-596*k,399-152*k,k,()=>rail({ball:384}));});
 alpha(1-wide,()=>{rect(0,160,445,385,paper);line(723,353,837,302,red,2);text('没有进球',849,299,24,{color:red})});
 alpha(at(3),()=>{for(const [x,s] of [[314,'起点？'],[749,'接缝？'],[1070,'杯口？']]){text(s,x,230,25,{align:'center',color:red});line(x,250,x,278,red,1.7,[3,5])}});
}
function wrong(){
 header('试错的成本','挪正了杯子，再试一次');
 const run=drift(2,.15,1.50);tr(160,206,1.48,()=>rail({ball:mix(7,384,run**1.45),cupShift:25*(1-at(1,.0,.75)),mark:at(2,1.64,.54)}));
 alpha(at(0),()=>{text('调整杯口',1093,303,23,{color:muted,align:'center'});arrow(1112,327,1074,380,muted,1.6)});
 alpha(at(2,1.64,.5),()=>{text('还是卡在这里',785,236,26,{color:red});line(783,257,758,303,red,2)});
}
function priority(){
 header('试错的成本','先改哪一处？');
 // Magnified section of the same three-piece track.
 scoped(()=>{ctx.beginPath();ctx.rect(64,190,696,316);ctx.clip();tr(-517,172,2.45,()=>rail({ball:384,mark:at(0),measure:at(1),tip:at(0)*(1-at(1))}))});
 line(787,208,787,499,guide,1.4);text('改动顺序',841,232,21,{color:muted});
 alpha(at(0),()=>{num('01',842,309,36,{color:red});text('调平接缝',908,310,34);});
 alpha(at(1),()=>{text('下游高出一截，小球过不去。',841,367,23,{color:muted})});
 alpha(at(2),()=>{line(841,400,1182,400,guide,1.2);arc(874,310,48,34,1,red,2.5)});
 alpha(at(3),()=>{num('02',843,451,27,{color:muted});text('复查杯口',907,450,26,{color:muted})});
}
function estimates(){
 header('估算实验','同样答应付费',true);
 bag(237,361,1.10);text('估算背包价格',236,498,22,{color:dim,align:'center'});
 line(414,220,414,510,'#58665D',1.3);
 const groups=[[269,'专家建议','更愿意采用',at(2),at(2,.48)],[422,'新手建议','',at(4),0]];
 for(const [y,name,verb,show,v] of groups)alpha(show,()=>{text(name,460,y,33,{color:chalk});alpha(v,()=>text(verb,465,y+44,20,{color:dim}));line(693,y,776,y,dim,1.5);arrow(749,y,777,y,dim,1.5)});
 alpha(at(3),()=>text('估得更准',820,268,39,{color:rlight}));alpha(at(4,.45,.75),()=>text('准确度未见提高',820,423,34,{color:chalk}));
 source('Sniezek 等，2004');
}
function timeCost(){
 header('我的选择','再试一轮，要搭进去多久？');
 const L=365;for(const y of [287,411])line(L,y,1155,y,guide,1.5,[4,7]);
 text('很快能验证',84,287,29);text('做完才知道',84,411,29);
 let a=at(1,.05,1.05),b=at(2,0,2.6);
 rect(L,278,118*a,18,'#747D6E');alpha(a,()=>{line(483,263,483,312,ink,2);text('自己试',503,287,23)});
 rect(L,402,659*b,18,'#AFB7A7');
 alpha(at(3),()=>{line(1025,384,1025,436,ink,2);text('再看结果',1045,410,22,{color:muted})});
 alpha(at(4),()=>{line(L,361,L,438,red,3);pencil(L+3,385,.78,-.72);text('今天请人看',L-5,472,26,{color:red})})
}
function meta(){
 header('反馈实验汇总','听过反馈，表现会怎样？',true);
 const p=at(2), bad=at(3), done=at(4);
 alpha(at(0),()=>{text('总体平均',91,257,26,{color:dim});line(89,289,381,289,'#667368',1)});
 alpha((1-p)*at(0,0,.55),()=>{for(let n=0;n<3;n++){const move=at(1,n*.15,.65);scoped(()=>{ctx.translate(93+n*(56-30*move),336+15*n*(1-move));ctx.rotate(-.035+n*.023);rect(0,0,98,90,charcoal,dim,1.4);for(let j=0;j<3;j++)line(15,23+j*14,77-j*6,23+j*14,dim,1.2)})}});
 alpha(p,()=>{serif('变好',89,386,78,{color:chalk});arrow(301,406,351,348,rlight,4)});
 line(474,222,474,489,'#59685E',1.5);
 alpha(bad,()=>{text('得到反馈后表现更差的比较',531,257,26,{color:dim});serif('超过',532,346,42,{color:chalk});num('1/3',634,340,80,{color:rlight});
 const l=539,w=594,y=416;rect(l,y,w,19,charcoal);rect(l,y,w*.38*bad,19,rlight);line(l+w/3,y-11,l+w/3,y+33,chalk,2);
 text('三分之一',l+w/3,y+61,20,{color:dim,align:'center'});alpha(done,()=>line(l+w*.38,y-3,l+w*.38,y+24,rlight,2))});
 source('Kluger 与 DeNisi，1996  ·  607 个效应量');
}
function selfDoubt(){
 header('注意力去了哪儿','从手头的事，转向自己');
 const move=at(0,.65,1.6);
 sheet(125,274,420,158,-.027,()=>tr(23,12,.58,()=>rail({ball:384,baseline:false})));
 text('手头的事',337,489,25,{align:'center',color:muted});
 oval(908,347,126,130,'#DFE2D6',ink,2.2);scoped(()=>{ctx.beginPath();ctx.ellipse(908,347,122,125,0,0,Math.PI*2);ctx.clip();face(921,369,1.10,false,.065)});
 text('我这个人行不行？',910,524,25,{align:'center',color:red});
 const x=mix(370,910,move),y=mix(340,347,move),sz=mix(55,141,move);
 arc(x,y,sz,sz*.94,1,red,3,-.08);
 alpha(at(1),()=>{line(597,346,718,346,muted,2,[4,8]);arrow(697,346,725,346,muted,1.8)});
}
function testAgain(){
 header('怎样判断一句意见','把意见放回轨道上验证');
 const lower=at(2,.08,.70),run=drift(2,.84,1.74),elapsed=(frame-shot.cues[2].start)/film.fps;
 const ball=elapsed<.36?384:mix(10,610,run**1.30);
 const ballOpacity=elapsed<.36?1-at(2,0,.33):at(2,.36,.27);
 tr(147,193,1.49,()=>rail({fix:lower,ball,ballOpacity,mark:at(0)*(1-lower),measure:at(1)*(1-lower)}));
 const w=268,x0=220;
 for(const [i,s] of ['定位接缝','量出落差','调平、复试'].entries())alpha(at(i),()=>{num('0'+(i+1),x0+i*w,525,23,{color:red});text(s,x0+43+i*w,526,23);if(i<2)arrow(x0+165+w*i,525,x0+228+w*i,525,guide,1.3)});
}
function notes(){
 header('怎样判断一句意见','最后能带走什么？');
 const notes=[['“做得挺好。”','问题还在'],['“你怎么又错了？”','还得消化情绪'],['“接缝高了，球过不去。”','有位置，有依据']];
 for(const [i,[quote,effect]] of notes.entries()){
 let pr=at(i,0,.55);if(pr<=0)continue;
 const x=86+i*379,y=258-13*pr+(i===1?12:0);
 alpha(pr,()=>sheet(x,y,339,204,[-.035,.026,-.018][i],()=>{
 rect(20,20,26,4,i===2?red:'#A9B0A2');text(quote,19,78,i===2?23:25);
 line(23,124,312,124,guide,1);text(effect,21,159,23,{color:i===2?red:muted});
 if(i===2)alpha(at(3),()=>{line(18,182,182,179,red,2.4);pencil(237,164,.62,-.54)})}));
 }
}
const scenes=[()=>opening(false),inspect,rating,invitation,result,wrong,priority,estimates,timeCost,meta,selfDoubt,testAgain,notes,()=>opening(true)];
function draw(fr){
 let idx=film.shots.findIndex(s=>fr>=s.start && fr<s.start+s.frames);if(idx<0)throw Error('frame outside film');
 shot=film.shots[idx];frame=fr;seconds=(fr-shot.start)/film.fps;let cue=shot.cues.find(c=>fr<c.start+c.frames);
 const dark=[2,7,9].includes(idx);ctx.reset();bodyBase(dark);scenes[idx]();caption(cue,dark);return canvas;
}
module.exports={draw,film,root};
