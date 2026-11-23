const {art,asset,ink,blue,white,pine}=require('../whitebox-r41/props.cjs');
const gold='#e4ac61', rust='#a85435', sage='#a7c4ac', shadow='#9b8968', cream='#f7edcf';
const add=(name,w,h,draw)=>art[name]=asset(w,h,draw);
function grain(dark,x,y,w,h,{circ}) {
  for(let j=0;j<h;j+=10)for(let i=0;i<w;i+=10)circ(x+i+(j%20?5:0),y+j,1.1,dark,null);
}
// The watch occupies the same spot for both cuts. Only the index finger, crown and hand move.
function watchDesk(name,last){
  add(name,960,540,({path,rect,line,txt,circ})=>{
    rect(0,0,960,540,'#caa778',null);for(let i=0;i<9;i++)line(495,12+i*63,975,i*62-8,'#b8976d',1.5);
    path('M0 0 H560 L459 540 H0 Z',pine,null);
    grain('#46766a',5,302,132,182,{circ});
    path('M42 104 L384 78 L406 339 L72 369 Z','#103d37',null);
    path('M38 92 L380 66 L401 326 L68 353 Z',white,ink,2);
    path('M38 92 L380 66 L383 99 L42 128 Z',sage,ink,2);
    for(let i=0;i<4;i++)line(85,239+i*19,320-i%3*29,221+i*19,'#c6ccba',1.7);
    txt('小组汇报 · 试讲稿',72,105,19,{bold:true,color:pine});
    txt(last?'一个念，':'来，你',74,160,37,{serif:true,bold:true});
    txt(last?'一个掐表。':'从头讲一遍。',80,211,40,{serif:true,bold:true});
    line(79,235,285,222,rust,3);
    path('M66 89 C53 92 50 54 65 52 Q81 50 86 79 L88 93 Q88 103 80 101 L75 78',null,blue,4);
    circ(658,266,136,'#a98b63',null);
  });
}
watchDesk('timerOpening',false);watchDesk('timerEnding',true);
add('dial',280,280,({circ,line,txt,rect})=>{
  circ(140,140,132,ink,ink,3);circ(137,135,128,gold,ink,3);circ(137,135,115,cream,ink,3);
  for(let i=0;i<60;i++){const a=i*Math.PI/30,k=i%5?101:93;line(137+k*Math.sin(a),135-k*Math.cos(a),137+108*Math.sin(a),135-108*Math.cos(a),ink,i%5?1.3:3);}
  for(const [s,x,y] of [['60',137,58],['15',214,134],['30',137,212],['45',60,134]])txt(s,x,y,21,{align:'center',bold:true});
  txt('试讲',137,174,16,{color:blue,align:'center',bold:true});circ(137,135,7,ink,null);
});
add('timerNeedle',24,205,({path,circ})=>{path('M12 3 L16 111 L14 126 H9 L8 109 Z',rust,ink,1.1);circ(12,107,7,rust,ink,2);});
add('crown',56,34,({rect,line})=>{rect(23,15,12,17,ink,ink,1);rect(4,3,48,16,gold,ink,3,4);for(let i=0;i<7;i++)line(10+i*6,6,10+i*6,15,rust,1.4);});
add('timerFinger',328,149,({path,line})=>{
  path('M305 -7 L320 50 L245 78 Q222 86 186 78 L149 70 L95 74 Q79 76 72 91 L57 116 Q49 131 37 126 Q26 124 32 108 L51 59 Q57 45 72 41 L145 22 L206 19 L246 -4 Z','#f3d6ac',ink,3.5);
  path('M190 20 L232 -4 L321 -4 L325 65 L235 97 L208 87 Z','#d39762',ink,3.5);
  path('M200 25 L221 80 L238 87 L223 35',null,rust,2);
  path('M35 110 Q43 108 51 117 M76 65 Q89 56 106 56',null,'#a87958',1.7);
});
add('deskInsert',960,540,({path,rect,line,txt,circ})=>{
  rect(0,0,960,540,'#d8b682',null);path('M0 0 H960 V118 L0 278 Z','#e8cba0',null);
  for(let j=0;j<9;j++)line(-10,62+j*65,990,-92+j*65,'#c4a579',1.4);
  path('M-40 78 L225 34 L245 146 L-20 199 Z','#b49670',null);path('M-40 66 L220 24 L240 135 L-20 186 Z',ink,ink,3);
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)rect(2+i*32+j*3,66+j*19-i*4,22,11,'#739184',null,1,2);
  path('M749 43 L911 30 L925 147 L761 158 Z','#bea077',null);path('M743 35 L904 23 L918 139 L754 151 Z','#f2dd9e',ink,2);
  txt('试讲',765,69,24,{serif:true,bold:true});line(766,93,876,83,'#b4a47b',1.5);line(769,109,861,99,'#b4a47b',1.5);
  grain('#bd9d70',11,364,160,98,{circ});
});
add('pageShadow',436,78,({path})=>path('M7 12 L310 19 L428 68 L128 60 Z','#a88d69',null));
add('paperArm',500,109,({path,line})=>{
  path('M160 1 L154 41 L124 57 Q111 66 89 69 L55 77 L19 92 Q9 96 5 90 Q2 85 11 78 L41 54 L66 42 L46 46 Q36 45 38 39 Q39 35 48 32 L90 18 L117 9 Z','#f5debb',ink,2.4);
  path('M116 10 L151 0 L498 0 V60 L165 46 L126 63 L101 25 Z',sage,ink,2.6);
  path('M110 18 L132 54 M118 14 L140 51 M160 11 Q194 17 216 16',null,blue,1.7);
  path('M9 82 Q16 81 20 89 M43 56 L58 53',null,'#b28e6b',1.2);
});
for(let i=0;i<9;i++) {
  // Project the free edge of a sheet over its held lower edge, then expose its back.
  const stop=[[-3,6,245,10],[8,16,259,28],[24,46,282,60],[43,83,318,99],[64,128,344,143],[89,166,366,174],[122,204,384,208],[137,225,395,228],[143,232,398,236]][i];
  add('turnSheet'+i,416,248,({g,path,line,txt})=>{
    const [lx,ly,rx,ry]=stop; const left=[40,193],right=[301,198];
    path('M'+left.join(' ')+' L'+lx+' '+ly+' Q'+(lx+130)+' '+(ly+(i===3?-20:-4))+' '+rx+' '+ry+' L'+right.join(' ')+' Z',i>=6?'#fdf3d8':white,ink,3);
    if(i<5){
      g.save();const ax=(rx-lx)/244,ay=(ry-ly)/244,bx=(left[0]-lx)/186,by=(left[1]-ly)/186;
      g.transform(ax,ay,bx,by,lx,ly);txt('开场白',18,33,25,{bold:true,color:blue});line(17,51,215,51,'#c7c7ae',2);
      txt('综合考虑多种因素',17,80,19,{serif:true,bold:true});
      for(let n=0;n<3;n++)line(18,105+n*17,198-n*13,105+n*17,'#9fae9e',2);g.restore();
    }else{line(left[0]+6,left[1]+2,295,201,'#c4b9a0',2);}
  });
}
for(let i=1;i<=6;i++)add('drawOval'+i,178,58,({g})=>{
  g.beginPath();g.ellipse(87,29,80,22,-.045,-.77*Math.PI,(-.77+2.04*i/6)*Math.PI);g.strokeStyle=rust;g.lineWidth=4;g.stroke();
});
add('sweep',960,540,({path,line})=>{
  path('M0 -8 H968 V550 H0 Z',cream,null);path('M0 -8 L58 -8 L22 550 H0 Z',pine,null);
  for(let j=0;j<12;j++)line(99,28+j*47,925,28+j*47,'#d7cfb4',1.5);
  line(146,0,146,540,'#d4a183',2);
});
add('marker',115,14,({path})=>path('M4 9 L109 5',null,rust,4.8));
add('attachment',101,117,({path,txt,line})=>{
  path('M5 3 H74 L96 24 V111 H5 Z',white,ink,2);path('M74 3 V25 H95',sage,ink,2);
  txt('文章',14,40,16,{bold:true,color:blue});
  for(let i=0;i<5;i++)line(16,58+i*8,83-i%3*9,58+i*8,'#a4b5a5',1.6);
});
add('wave',90,31,({line})=>[6,14,22,10,26,19,11,26,15,7].forEach((h,i)=>line(5+i*8,15-h/2,5+i*8,15+h/2,rust,3)));
add('leaf',92,63,({path,line})=>{path('M1 4 Q40 8 89 1 L70 46 Q48 60 1 61 Z','#e3d4a8',ink,1.4);path('M1 61 Q30 53 44 34 L70 46',cream,ink,1.2);});
module.exports=art;
