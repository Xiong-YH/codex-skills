// Project artwork, in the same 960 × 540 composition used by the director.
module.exports=function buildSets({art,add,asset,ink,blue,paper,white,mist,grey,light}){
 const gold='#edac57', burnt='#ac502e', mint='#b1dabe', pine='#154d48';
 function ruled(line,y1,y2,c){for(let y=y1;y<y2;y+=24)line(0,y,960,y,c,.9);}
 function halfTone(circ,x0,y0,cols,rows,shade){
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)circ(x0+i*9+(j%2)*4.5,y0+j*8,1.25,shade,null);
 }
 function patch(path,x,y,w,h,fill){
   path('M'+x+' '+(y+2)+' L'+(x+w*.37)+' '+y+' L'+(x+w)+' '+(y+1)+' L'+(x+w-3)+' '+(y+h*.48)+' L'+(x+w)+' '+(y+h-2)+' L'+(x+w*.55)+' '+(y+h)+' L'+(x+1)+' '+(y+h-2)+' Z',fill,null);
 }
 add('coverSet',960,540,({rect,path,line,circ})=>{
   rect(0,0,960,540,'#f2d5a5',null);
   path('M0 0 H544 L514 540 H0 Z','#b87142',null);
   path('M0 0 H533 L503 540 H0 Z',pine,null);
   for(let j=0;j<9;j++)line(530-j*.18,j*70,503-j*.18,540,'#3f6c59',.8);
   for(let j=0;j<9;j++)circ(520-j*2.7,27+j*59,3.3,'#e2c48b',null);
   halfTone(circ,554,36,42,5,'#d8ba90');
   path('M648 401 H958 V540 H545 Z','#e7c998',null);
   line(563,377,948,377,'#bd9a69',1.4);
   for(let j=0;j<5;j++)line(586+j*56,378,533+j*57,444,'#d1ab7b',1.2);
 });
 add('roomSet',960,540,({rect,path,line,circ})=>{
   rect(0,0,960,540,'#f7efdc',null);
   // Recessed dormitory window and a diagonal strip of afternoon light.
   path('M60 63 H335 V172 L33 337 H0 V237 Z','#eee5cb',null);
   rect(50,83,181,110,'#e7e6d2','#c7cbb6',2,2);
   rect(56,89,169,97,'#e4ebdb',null);
   path('M57 163 L84 151 L84 144 L96 144 L96 155 L127 150 L155 154 L187 143 L226 156 V185 H57 Z','#cbd7bf',null);
   line(135,89,135,186,'#b6c2ac',3);line(55,136,225,136,'#c0c9b3',2);
   rect(44,190,194,6,'#d6d7c3','#bdc2aa',1);
   for(let i=0;i<3;i++)rect(806+i*25,116+(i%2)*9,18,36-(i%2)*9,['#c4ceba','#dbbb8a','#d6c5a6'][i],'#c5c4ac',1);
   rect(797,152,108,5,'#d4c9aa',null);line(0,387,960,387,'#dcd1b6',1.2);
   path('M0 390 H960 V540 H0 Z','#eee4cd',null);ruled(line,429,540,'#e3d8c1');
 });
 add('ledgerSet',960,540,({rect,line,circ,path})=>{
   rect(0,0,960,540,'#ded3b5',null);
   path('M24 4 L923 1 L947 540 H18 Z','#c5b99b',null);
   path('M19 0 H930 L937 540 H14 Z','#f7f0da',null);
   ruled(line,74,526,'#e6dfc8');line(46,0,46,540,'#dfbda8',1.3);line(51,0,51,540,'#eacdbc',1);
   for(let y=99;y<520;y+=73){circ(29,y,4,'#c1b594',null);circ(28,y-1,3,'#d4c9ac',null);}
   path('M925 4 L928 33 L904 4 Z','#e2d7b8',null);
 });
 add('boardSet',960,540,({rect,line,circ,path})=>{
   rect(0,0,960,540,pine,null);
   for(let y=18;y<540;y+=28)line(0,y,960,y,'#245a51',.8);
   for(let x=14;x<960;x+=28)line(x,0,x,540,'#245a51',.8);
   halfTone(circ,810,12,16,6,'#4c7763');halfTone(circ,8,358,11,7,'#406d5b');
   path('M0 438 L960 427 V540 H0 Z','#174843',null);
 });
 add('stageSet',960,540,({rect,line,path,circ})=>{
   rect(0,0,960,540,'#e5d5b3',null);
   path('M0 0 H64 L40 540 H0 Z',pine,null);path('M960 0 H905 L926 540 H960 Z',pine,null);
   rect(83,97,328,245,'#c6b99a',null);rect(76,89,328,243,'#fcf6df',ink,2);
   rect(68,82,343,9,'#436959',ink,2);line(77,333,403,333,ink,4);
   path('M0 392 L960 367 V540 H0 Z','#d1b582',null);
   for(let x=0;x<1050;x+=135)line(x,388,x-54,540,'#b99c71',1.1);
 });
 // Readable section tab on both light paper and the dark source board.
 function tab(name,label){add('tab'+name,182,35,({rect,path,txt})=>{
   path('M3 4 H174 L168 31 H3 Z','#ebd49e',null);path('M1 1 H172 L166 28 H1 Z','#f9edc9',ink,1.8);
   rect(8,7,5,15,blue,null);txt(label,21,15,15,{bold:true,color:ink});
 });}
 ['小组汇报','整理资料','核对出处','宿舍试讲','独立表达'].forEach((t,i)=>tab(i,t));
 for(const [k,col] of [['A',blue],['B',burnt]]){
   const pale=k==='A'?'#d7edd5':'#ffdfab';
   add('ticket'+k,318,86,({rect,line,txt,path,circ})=>{
     rect(6,8,308,73,'#173d35',null,1,3);rect(2,2,308,73,pale,ink,2.8,3);
     path('M2 2 H59 V75 H2 Z',col);txt(k,31,38,31,{bold:true,color:white,align:'center'});
     txt(k==='A'?'读书少了？':'读书多了？',74,39,30,{bold:true});
     for(let j=0;j<5;j++)line(282,14+j*10,294,14+j*10,col,1.3);
   });
   add('stamp'+k,98,58,({rect,txt})=>{rect(5,6,87,45,pale,col,3,4);rect(10,10,77,37,null,col,1.2,2);txt(k==='A'?'按册':'按人',48,29,23,{bold:true,align:'center',color:col});});
   add('file'+k,340,133,({rect,path,line,txt})=>{
     path('M6 10 H312 L334 32 V129 H6 Z','#123e36',null);
     path('M2 4 H306 L328 27 V122 H2 Z',white,ink,2.5);path('M306 4 V28 H328',pale);
     rect(15,18,7,22,col,null);txt('原报告 '+k+' · 情境示意',31,29,16,{color:col,bold:true});
     line(16,50,298,50,'#c6be9e',1.3);txt(k==='A'?'图书馆借出的书':'用手机看书的人',18,73,28,{bold:true});
     txt(k==='A'?'借阅册数减少':'阅读人数增加',18,100,20,{color:col});
   });
   add('tag'+k,105,29,({rect,txt})=>{rect(1,1,102,26,pale,col,1.5,3);txt('原报告 '+k,51,14,16,{color:col,align:'center',bold:true});});
 }
 add('alert',58,49,({path})=>{path('M3 30 L16 35 M14 8 L26 26 M37 4 L37 20',null,'#b95b30',4.2);});
 add('cursor',39,45,({path})=>{path('M4 2 L34 21 L22 24 L29 36 L22 40 L15 28 L6 36 Z',white,ink,2.5);});
 add('underline',143,18,({path})=>patch(path,2,5,138,8,'#e8a547'));
 add('greenUnderline',143,18,({path})=>patch(path,2,5,138,8,'#45977a'));
 add('markLine',119,12,({path})=>{path('M3 7 Q54 2 114 5',null,'#cb8138',3.5);});
 add('receiptWindow',204,44,({rect,txt})=>{rect(3,3,196,36,'#e9d396',ink,2,2);txt('✓  已查到出处',96,22,20,{bold:true,align:'center'});});
 add('paperPin',31,27,({path,circ})=>{path('M8 23 L20 9',null,ink,2.5);circ(19,9,6,gold,ink,2);});
 add('handoffTab',103,43,({path,txt})=>{path('M3 5 L91 3 L101 18 L89 36 L4 39 Z','#f1c071',ink,2);txt('借书单',49,21,20,{bold:true,align:'center'});});
 add('circleMark',192,98,({path})=>{path('M165 16 C108 -2 18 8 9 46 C0 82 77 97 137 82 C204 66 193 19 142 14',null,'#c67735',4);});
 add('answerMark',220,28,({path})=>{path('M5 19 Q93 11 210 9 M22 24 Q109 18 177 16',null,'#d8913e',3.5);});
 add('routeMarker',23,23,({circ})=>{circ(12,12,9,'#e5a04d',ink,2);circ(12,12,3,white,null);});
 add('checkmark',45,44,({circ,path})=>{circ(22,22,18,blue,ink,2);path('M11 22 L19 29 L32 14',null,white,4);});
 add('projectorClip',43,30,({rect,path})=>{rect(5,12,31,14,ink,null);path('M12 13 V8 Q12 2 16 2 H25 Q30 2 30 8 V13',null,ink,2);});
};
