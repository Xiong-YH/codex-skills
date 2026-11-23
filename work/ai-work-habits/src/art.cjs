const {createCanvas, GlobalFonts} = require('@napi-rs/canvas');
const fs = require('node:fs');
const ink='#193b3a', blue='#11695e', paper='#f6efdb', white='#fffaf0', mist='#9cc5ad', grey='#879e91', light='#ebc284';
function font(file,name){if(file&&fs.existsSync(file))GlobalFonts.registerFromPath(file,name);}
font(process.env.BOARD_SANS || '/System/Library/Fonts/STHeiti Medium.ttc','Board Sans');
font(process.env.BOARD_SERIF || '/System/Library/Fonts/Supplemental/Songti.ttc','Board Serif');
font(process.env.BOARD_SANS || '/System/Library/Fonts/STHeiti Medium.ttc','Microsoft YaHei');
function asset(w,h,draw) {
  const scale=1.5,c=createCanvas(Math.ceil(w*scale),Math.ceil(h*scale)),g=c.getContext('2d');
  g.scale(scale,scale);g.lineCap='round';g.lineJoin='round';
  const path=(d,fill=null,stroke=ink,width=2.7)=>{
    const {Path2D}=require('@napi-rs/canvas');const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p);}
  };
  function rect(x,y,w,h,fill=white,stroke=ink,lw=2.7,r=0){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke();}}
  function txt(str,x,y,size=24,opt={}){g.font=(opt.bold?'bold ':'')+size+'px "'+(opt.serif?'Board Serif':'Board Sans')+'"';g.fillStyle=opt.color||ink;g.textAlign=opt.align||'left';g.textBaseline='middle';g.fillText(str,x,y);}
  function line(x,y,ex,ey,color=ink,lw=2.7){path('M'+x+' '+y+'L'+ex+' '+ey,null,color,lw);}
  function circ(x,y,r,f=paper,s=ink,lw=2.7){g.beginPath();g.arc(x,y,r,0,2*Math.PI);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke();}}
  draw({g,path,rect,txt,line,circ});return {w,h,image:c.toDataURL('image/png')};
}
const art={};
function add(k,w,h,f){art[k]=asset(w,h,f);}
function letters(id,str,size,o={}){const width=Math.ceil([...str].length*size+size);add(id,width,size*1.55,({txt})=>txt(str,2,size*.77,size,o));}
function person(id,roommate=false,pose='read'){
 add(id,215,235,({g,path,line,circ})=>{
   if(roommate || id.startsWith('stage')){g.translate(215,0);g.scale(-1,1);}
   const speaking=['speak','ask','answer'].includes(pose);
   g.save();
   const tilt={listen:2,ask:-8,think:7,look:-7,answer:-4,read:5}[pose]||0;
   g.translate(106,123);g.rotate(tilt*Math.PI/180);g.translate(-106,-123);
   // The dark fringe and the folded sleeve identify the student from the desk to the lectern.
   if(roommate){
     path('M59 105 Q43 100 45 77 Q36 63 46 48 Q39 29 57 23 Q62 7 79 14 Q93 0 106 12 Q124 8 133 20 Q153 18 156 37 Q170 46 159 65 L147 89 L141 114 Z',ink);
     path('M68 49 Q77 34 91 38 Q95 46 106 40 Q117 50 139 47 L142 72 L149 85 L140 89 Q137 114 116 118 L115 135 L88 134 L87 113 Q65 106 64 87 Q51 87 54 76 Q56 68 64 73 Z',white);
     circ(96,74,13,null,ink,2.5);circ(131,71,12,null,ink,2.5);line(109,72,119,71);circ(99,74,2.7,ink,null);circ(132,71,2.7,ink,null);
     if(pose==='ask'){path('M112 93 Q120 88 125 96 Q120 105 113 100 Z',ink);line(85,56,100,53,ink,3);}else path('M111 96 Q119 101 128 95',null,ink,2);
   }else{
     path('M61 48 Q66 18 101 17 Q143 11 151 46 L143 77 L130 86 L77 92 L58 76 Z',ink);
     path('M75 54 Q87 58 103 42 L100 54 L123 42 Q130 53 142 55 L143 74 L151 84 L142 89 Q141 108 119 115 L118 133 L90 135 L87 110 Q70 108 67 88 Q52 86 55 75 Q57 65 67 72 Z',white);
     path('M54 64 Q43 63 50 51 Q40 52 46 40 Q52 24 64 22 Q74 8 93 14 Q111 6 130 18 Q145 20 151 35 L145 49 Q132 46 125 38 L111 47 L114 36 Q94 55 75 53 L67 77 L60 71 Z',ink);
     const lift=pose==='read'?4:0;line(126,66+lift,137,64+lift,ink,2.5);circ(134,73+lift,2.7,ink,null);if(pose==='answer'){path('M128 94 Q137 91 141 96 Q136 105 129 100 Z',ink);}else if(pose==='think'){line(130,97,138,98,ink,2.8);}else line(131,96,139,94,ink,2);
   }
   g.restore();
   path('M89 122 Q63 127 54 141 Q43 168 33 228 L185 228 L172 161 Q165 137 123 123 L110 140 Z',roommate?light:mist);
   path('M90 124 L109 140 L124 123 M75 163 L68 191',null,ink,2.5);
   if(roommate){for(let y=157;y<218;y+=12)line(76,y,157,y+4,grey,2);}
   else{path('M76 140 Q88 153 105 151 L110 140 M110 141 Q124 141 137 132',null,blue,2.2);line(102,151,99,169,blue,2);line(113,149,116,167,blue,2);}
   if(pose==='think'){
     path('M76 185 Q95 194 106 180 L118 144 L129 130 L129 118 Q132 113 136 120 L139 133 L133 148 L128 181 Q120 211 97 216 L76 202 Z',white);
     path('M70 166 L97 184 L87 211 L61 195',mist);
   }else if(speaking){
     path('M121 196 Q139 185 152 173 L175 149 L169 143 Q169 138 173 138 L183 144 L193 131 Q198 126 201 131 L194 146 L204 143 Q211 145 207 150 L195 162 L181 167 L163 193 Q151 208 135 214 Z',white);
     path('M99 187 L132 212 L154 189 L135 169',roommate?light:mist);line(136,198,146,185,blue,2);
   }else{
     path('M76 177 L103 193 L146 184 Q156 176 167 179 L180 188 Q183 193 175 196 L161 192 L148 198 L102 213 L70 198 Z',white);
     path('M68 161 L99 184 L88 207 L60 195',roommate?light:mist);
   }
 });}
person('student');person('speaker',false,'speak');person('roommate',true,'ask');
person('roomListen',true,'listen');person('roomAsk',true,'ask');person('think',false,'think');person('look',false,'look');person('answer',false,'answer');person('stageAnswer',false,'answer');person('stageLook',false,'look');
add('desk',780,55,({rect,line})=>{rect(3,6,774,10,paper,ink,3);line(30,18,24,52);line(750,18,756,52);line(58,25,722,25,grey,1.7);});
add('lectern',225,118,({path,line})=>{path('M8 10 L208 10 L222 28 L7 28 Z',mist);path('M21 29 L203 29 L190 114 L34 114 Z',paper);line(42,40,180,40,grey,2);});
add('lap',210,129,({path,rect,line})=>{path('M19 7 L165 7 Q170 7 171 14 L182 97 L35 97 Z',mist);path('M28 15 L162 15 L172 87 L40 87 Z',paper);path('M34 97 L183 97 L207 113 L191 120 L8 120 L4 114 Z',light);line(5,113,204,113);line(87,107,127,107,grey,2);});
add('closed',210,27,({path,line})=>{path('M20 4 L165 4 L205 16 L191 23 L7 23 L4 17 Z',mist);line(6,17,203,17);});
add('phone',117,158,({rect,line,path})=>{rect(12,2,94,153,ink,ink,3,11);rect(18,9,82,134,white,null,1,7);line(44,148,73,148,'#cad5cb',2.5);path('M37 39 L79 39 M31 60 L87 60 M31 70 L76 70 M31 80 L68 80 M31 104 L86 104 M31 114 L75 114',null,grey,3);});
add('feed',340,230,({rect,txt,line,path})=>{rect(4,4,330,222,white,ink,3,14);line(5,53,332,53,ink,2);txt('推荐',23,30,20,{bold:true});path('M263 27 L302 27 M263 34 L294 34',null,grey,2);txt('“无法迎接 AI 浪潮的人，',24,97,24,{serif:true});txt('注定被淘汰。”',24,138,31,{serif:true,bold:true});line(25,176,303,176,grey,1.5);for(let i=0;i<3;i++)line(25+i*78,196,74+i*78,196,grey,3);});
function sheet(id,mark,kind){add(id,145,169,({path,txt,line})=>{
 path('M8 4 H108 L136 31 V160 H8 Z',white);path('M108 4 V31 H136',mist);
 path('M11 7 H71 L66 16 H11 Z',mark.endsWith('B')?'#d77f43':'#3c967b',null); txt(mark,20,44,22,{color:blue,bold:true});for(let j=0;j<4;j++)line(20,71+j*13,118-(j*17%34),71+j*13,grey,2.4);
 if(kind==='library')path('M23 129 L44 142 L73 129 M44 142 L44 150',null,blue,3);
 else path('M20 142 H53 L65 131 L77 136 L94 122',null,blue,3);
 });}
sheet('sheetA','文章 A','library');sheet('sheetB','文章 B','phone');sheet('draft','开场白','draft');
add('pencil',142,33,({path,line})=>{path('M3 24 L22 9 L124 3 L136 15 L26 24 Z',mist);path('M3 24 L15 15 L20 22 Z',ink);line(26,16,126,9,blue,1.5);});
add('stack',183,162,({path,line,txt})=>{for(let i=4;i>=0;i--)path('M'+(12+i*5)+' '+(8+i*8)+' H'+(132+i*5)+' L'+(156+i*5)+' '+(25+i*8)+' V'+(118+i*8)+' H'+(12+i*5)+' Z',i===0?white:light);path('M132 8 V26 H156',mist);txt('20',31,56,48,{serif:true,bold:true,color:blue});txt('篇文章',31,96,21);line(107,93,136,93,grey,2);});
add('grid',485,206,({path,rect,txt,line})=>{rect(5,6,474,193,white,ink,3);rect(6,7,472,54,mist,null);for(const x of [173,327])line(x,7,x,198,grey,2);for(const y of [61,112,156])line(6,y,478,y,grey,1.8);['观点','数字','出处'].forEach((v,i)=>txt(v,[34,196,350][i],35,25,{bold:true}));});
add('rowA',471,47,({txt,line})=>{txt('读书少了？',12,25,20);txt('原文数值 A',168,25,17);txt('原报告 A',334,24,19,{color:blue});});
add('rowB',471,47,({txt,line})=>{txt('读书多了？',12,25,20);txt('原文数值 B',168,25,17);txt('原报告 B',334,24,19,{color:blue});});
add('chat',362,237,({rect,txt,path,line})=>{rect(5,5,351,222,white,ink,3,9);rect(6,6,349,38,mist,null,1,8);line(6,45,355,45,ink,2);txt('小组群',20,25,19,{bold:true});for(let i=0;i<2;i++){rect(21,66+i*55,28,28,i?light:mist,ink,2,5);path('M60 '+(68+i*55)+' H'+(230-i*40)+' V'+(94+i*55)+' H60 L53 '+(82+i*55)+' Z',paper,grey,1.6);line(75,81+i*55,188-i*34,81+i*55,grey,2);}line(23,188,335,188,grey,1.5);txt('文章附件',24,206,17,{color:blue});});
function headCard(id,sign,title){add(id,319,89,({rect,txt,line})=>{rect(3,3,313,82,white,ink,3,3);rect(4,4,49,80,sign==='A'?'#b6dbbf':'#f3b378',null);line(53,4,53,84,ink,2);txt(sign,17,45,28,{bold:true,color:blue});txt(title,67,46,27,{bold:true});});}
headCard('titleA','A','读书少了？');headCard('titleB','B','读书多了？');
function report(id,mark,title,subtitle){add(id,328,137,({rect,txt,line,path})=>{path('M5 4 H294 L323 31 V130 H5 Z',paper);path('M294 4 V31 H322',mist);txt(mark,21,26,16,{color:blue});line(20,44,289,44,grey,1.5);txt(title,21,75,28,{bold:true});txt(subtitle,21,108,20,{color:blue});});}
report('reportA','原报告 A · 情境示意','图书馆借出的书','借阅册数减少');report('reportB','原报告 B · 情境示意','用手机看书的人','阅读人数增加');
add('library',192,125,({path,line})=>{path('M8 40 L96 7 L184 40 L184 50 L8 50 Z',mist);for(let x=25;x<176;x+=43){path('M'+x+' 53 h15 v50 h-15 Z',paper);};path('M15 105 H177 L185 118 H7 Z',light);});
add('book',150,98,({path,line})=>{path('M5 15 Q35 4 71 20 Q104 4 143 15 V78 Q110 67 73 88 Q36 70 5 81 Z',white);path('M72 21 V86 M15 31 Q42 25 63 34 M15 45 Q38 39 63 48 M84 34 Q108 23 133 27 M84 48 Q105 38 133 41',null,grey,2.4);});
add('slip',197,112,({path,txt,line})=>{path('M4 5 H189 V101 L177 108 L165 102 L154 108 L141 102 L129 108 L117 102 L106 108 L94 102 L82 108 L69 102 L56 108 L44 102 L31 108 L18 102 L4 108 Z',white);txt('图书馆借书单',18,26,20,{bold:true});line(17,46,175,46,grey,1.4);txt('借出记录',18,72,23,{color:blue});});
add('search',383,62,({rect,circ,line,txt})=>{rect(3,3,376,54,white,ink,2.8,26);circ(30,26,9,null,blue,2.8);line(37,33,44,40,blue,2.8);txt('按标题找原报告',62,32,24);});
add('arrow',90,28,({path})=>{path('M4 14 H79 M68 4 L81 14 L68 24',null,blue,3.5);});
add('branch',190,189,({path})=>{path('M4 95 H66 Q82 95 90 77 L108 39 Q113 27 128 27 H177 M163 16 L177 27 L163 38 M61 95 Q83 95 90 112 L107 148 Q113 161 129 161 H177 M163 150 L177 161 L163 172',null,blue,3);});
add('mic',65,104,({rect,line,path})=>{rect(17,3,29,48,ink,ink,2,13);path('M10 28 V39 Q10 59 31 59 Q53 59 53 38 V28 M32 60 V84 M11 87 H52',null,ink,3);});
function speech(id,str,w,side='left'){add(id,w,71,({path,txt})=>{const tip=side==='right'?w-43:39;path('M5 4 H'+(w-6)+' V50 H'+(tip+16)+' L'+tip+' 66 L'+(tip+2)+' 50 H5 Z',white,ink,2.6);txt(str,w/2,29,Math.min(26,(w-26)/str.length),{align:'center',bold:true});});}
speech('vague','“综合考虑多种因素”',300);speech('what','啥因素？',149,'right');speech('why','你为什么这么判断？',301,'right');speech('stand','它只数从图书馆借走的书。',360);
function label(id,str,size,o={}){letters(id,str,size,o);}
label('hook1','AI 时代，',49,{serif:true,color:'#ffedbd'});label('hook2','怎么卷死',65,{serif:true,bold:true,color:'#fff4d6'});label('hook3','同龄人？',65,{serif:true,bold:true,color:'#ffcb73'});
label('topic1','大学生现在读的书',36,{serif:true,bold:true});label('topic2','少了吗？',48,{serif:true,bold:true,color:blue});
label('check1','这个数字统计了什么？',31,{serif:true,bold:true});label('check2','它的变化可能有哪些解释？',31,{serif:true,bold:true});
label('less','可能读得少了',28,{bold:true});label('elsewhere','可能换了地方读',28,{bold:true});
label('alone','合上电脑试试。',45,{serif:true,bold:true});label('affirm','用自己的话讲明白',40,{serif:true,bold:true,color:blue});
label('ai','AI 整理',25,{bold:true,color:blue});label('verify','找原报告',25,{bold:true,color:blue});label('practice','自己讲一遍',25,{bold:true,color:blue});
add('hand',160,100,({path,line})=>{
 path('M153 6 L121 36 L105 52 Q98 61 87 65 L50 71 L20 89 Q11 95 5 89 Q2 84 8 79 L37 54 L64 43 L45 45 Q37 45 37 40 Q38 35 46 32 L86 21 L102 13 L125 1 Z',white);
 path('M119 2 L100 17 L119 45 L157 11 L156 2 Z',mist);line(113,12,131,33,blue,2);
});
add('flatdraft',112,31,({path,line})=>{path('M6 20 L38 5 L106 8 L74 24 Z',white);line(37,15,65,16,grey,1.6);line(44,11,80,13,grey,1.6);});
for(const id of ['A','B'])add('found'+id,328,137,({path,txt,line})=>{
 path('M5 4 H294 L323 31 V130 H5 Z',paper);path('M294 4 V31 H322',mist);
 txt('原报告 '+id+' · 情境示意',21,26,16,{color:blue});line(20,44,289,44,grey,1.5);
 for(const [i,len] of [222,248,161].entries())line(21,66+i*17,len,66+i*17,grey,2.4);
 line(20,106,160,106,blue,2.5);
});
require('./sets.cjs')({art,add,asset,ink,blue,paper,white,mist,grey,light});
module.exports={art,ink,blue,paper,grey,asset,letters};
