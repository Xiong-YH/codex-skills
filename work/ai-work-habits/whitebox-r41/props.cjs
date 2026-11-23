const {art, asset, ink, blue, grey, paper} = require('../src/art.cjs');
const white = '#fffaf0', sage = '#b8d5bd', gold = '#e9b266', burnt = '#a65232', pine = '#184e49';
const add = (name,w,h,draw) => { art[name] = asset(w,h,draw); };
function placard(name,w,h,eyebrow,lines,accent=blue,base=white) {
  add(name,w,h,({rect,txt,line,g})=>{
    rect(7,8,w-10,h-11,'#b5ab8c',null,1,3);
    rect(2,2,w-11,h-11,base,ink,2.5,3);
    rect(17,16,6,19,accent,null,1);
    txt(eyebrow,31,26,16,{bold:true,color:accent});
    line(17,47,w-30,47,'#cfc7ad',1.3);
    const usable=h-63,spacing=usable/lines.length;
    lines.forEach((s,i)=>{
      const size=Math.min(35,spacing*.66,(w-48)/[...s].length);
      txt(s,22,51+spacing*(i+.48),size,{serif:true,bold:true,color:ink});
    });
  });
}
function strip(name,words,w,shade=white) {
  add(name,w,58,({path,txt})=>{
    path('M5 5 H'+(w-8)+' V46 H50 L33 55 L34 46 H5 Z',shade,ink,2.4);
    txt(words,w/2,26,Math.min(25,(w-30)/[...words].length),{align:'center',bold:true});
  });
}
add('class41',960,540,({rect,line,path,circ})=>{
  rect(0,0,960,540,'#f3e7cb',null); rect(0,0,960,54,'#e6d6b7',null);
  rect(382,74,490,154,'#c0aa81',null,1,4);rect(376,66,490,154,'#6b8170','#7f826b',2,3);
  rect(386,75,469,135,'#829481',null,1,2);
  for(let j=0;j<3;j++)line(415,117+j*14,520-j*12,117+j*14,'#9aa896',2);
  rect(363,217,513,7,'#a28e6d',null);rect(800,209,27,5,'#d8d6b7',null);
  for(let i=0;i<2;i++){let x=54+131*i;rect(x,80,116,134,'#d7e4d8','#c0bda5',2);line(x+55,82,x+55,214,'#adae97',3);line(x,152,x+116,152,'#adae97',3);}
  path('M48 216 H299 L220 294 H0 V261 Z','#eee1c2',null);
  rect(0,348,960,192,'#ddc5a2',null);line(0,350,960,350,'#b9a481',2);
  for(let i=0;i<7;i++)line(i*175,350,i*183-70,540,'#c9b394',1.5);
});
function peer(name,timing) {
  add(name,175,210,({g,path,rect,line,circ})=>{
    if(timing){g.translate(175,0);g.scale(-1,1);}
    const coat=timing?'#d99a66':'#9aaec3';
    path('M37 202 L42 140 Q44 125 70 116 L96 112 Q124 114 131 139 L148 202 Z',coat);
    path('M65 114 L80 138 L99 123 L91 111',white);
    path('M59 44 Q67 21 95 25 Q121 24 132 49 L130 70 L139 80 L131 84 Q130 107 109 111 L106 124 L86 128 L77 112 Q55 106 55 81 Q42 77 48 67 L54 65 Z',white);
    if(timing){
      path('M47 65 Q40 35 58 29 Q72 13 94 19 Q122 9 136 39 L136 54 L115 55 L108 44 L99 56 L89 46 L75 59 L59 61 L57 78 L48 73 Z','#4b4840');
      circ(118,69,2.6,ink,null);line(111,62,124,63);
      path('M53 150 L72 178 L104 176 L119 159 L124 154 Q129 151 130 158 L125 171 L133 168 Q139 170 132 178 L114 191 L68 195 L44 171 Z',white);
      path('M53 142 L72 163 L61 180 L41 161 Z',coat);
    } else {
      path('M43 66 Q37 37 59 29 Q78 10 99 18 Q125 15 135 34 L137 50 L129 55 L113 46 L102 55 L102 45 L81 54 L70 69 L58 65 L57 77 L48 74 Z','#73513f');
      circ(118,68,2.6,ink,null);path('M117 87 Q125 83 129 90 Q125 96 119 93 Z',ink);
      path('M55 148 Q67 148 71 162 L82 174 L113 148 L123 145 L137 138 Q144 137 141 142 L134 148 L142 147 Q147 149 140 154 L119 159 L91 190 Q77 199 65 185 L48 164 Z',white);
      path('M49 142 L69 149 L74 164 L58 175 L41 156 Z',coat);
    }
    if(timing){line(113,89,122,90);} else {line(111,59,124,57);}
  });
}
peer('peerRead',false);peer('peerTime',true);
add('watch',130,152,({rect,circ,line,txt})=>{
  rect(54,5,23,15,gold,ink,2,3);rect(60,18,10,9,ink,null);circ(65,78,53,gold,ink,3);circ(65,78,45,white,ink,2);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;line(65+36*Math.sin(a),78-36*Math.cos(a),65+41*Math.sin(a),78-41*Math.cos(a),ink,1.5);}
  circ(65,78,3,ink,null);txt('试讲计时',65,144,15,{align:'center',bold:true,color:ink});
});
add('needle',18,84,({path,circ})=>{path('M9 2 L12 45 L6 45 Z',burnt,null);circ(9,44,4,burnt,null);});
add('proj41',430,250,({rect,line,txt,path})=>{
  rect(7,9,415,229,'#b0a48b',null);rect(2,2,415,229,white,ink,2.5,3);
  rect(2,2,415,32,'#b8d5bd',ink,1.8,3);txt('小组汇报  /  01',18,19,16,{bold:true});
  txt('大学生读的书',22,90,36,{serif:true,bold:true});txt('比以前少了吗？',22,135,36,{serif:true,bold:true,color:blue});
  line(24,186,369,186,'#d7cdb8',1.7);line(24,201,239,201,'#e1d9c7',1.4);
});
placard('chatAsk',400,139,'输入框  /  尚未发送',['帮我写一份讲稿。']);
placard('chatErase',400,139,'输入框  /  尚未发送',['帮我写一份']);
placard('chatBlank',400,139,'输入框  /  尚未发送',['│']);
placard('voice',427,127,'小组群  /  室友的语音',['记得留个出处啊。'],burnt,'#fff2d7');
placard('practiceSheet',340,140,'前排同学  /  试讲稿',['只顺好了开头'],blue);
placard('aiFields',332,183,'发给 AI  /  整理要求',['每篇一行','没写的就空着'],blue);
placard('aiLink',368,133,'发给 AI  /  找原报告',['原话和链接，一起给我'],blue);
placard('topic41',405,156,'汇报选题',['现在的大学生，','读书比以前少了吗？']);
add('twoUnits',322,134,({rect,line,txt})=>{
  rect(3,3,312,124,white,ink,2.5,3);txt('投影页  /  统计单位',17,24,16,{bold:true,color:blue});line(16,43,300,43,grey,1);
  txt('册',83,84,48,{bold:true,color:blue,align:'center'});line(159,58,159,111,grey,2);txt('人',236,84,48,{bold:true,color:burnt,align:'center'});
});
placard('promptTeacher',290,112,'台下提问',['这个数从哪里来？'],burnt);
placard('vagueCard',410,137,'AI 开场白',['需要综合考虑多种因素。']);
placard('note41',390,135,'试讲备注',['室友昨晚看的那本书'],blue,'#f4e2a8');
placard('timeSaved',334,158,'昨晚空出来的时间',['查回原文','跟室友试讲'],blue,'#f6edcb');
strip('onlyTitle','我的 PPT 只有标题',280);strip('timerWords','从头讲，我给你掐表。',287);
strip('readyWords','你俩稿子都写完了？',280);strip('ebookWords','我自己买的电子书。',270);
strip('understood','这句我听懂了。',205);strip('qmark41','这个问号，留着。',230,'#f5d5a0');
add('ebook',152,199,({rect,line,txt,path})=>{
  rect(15,3,118,186,ink,ink,3,11);rect(21,11,106,160,'#faefcc',null,1,5);
  txt('电子书',74,35,22,{align:'center',bold:true});line(33,56,112,56,'#bbab8e',1.5);
  for(let i=0;i<6;i++)line(33,72+i*12,112-(i%3)*8,72+i*12,'#98a490',2);
  line(61,180,87,180,'#a4b9a9',2.5);
});
add('redStrike',345,24,({path})=>path('M4 18 Q109 12 177 12 Q250 9 338 5',null,burnt,5));
add('num41',89,74,({rect,txt})=>{rect(2,2,82,64,gold,ink,2,5);txt('20',43,36,37,{bold:true,align:'center'});});
module.exports={art,asset,placard,ink,blue,pine,white};
