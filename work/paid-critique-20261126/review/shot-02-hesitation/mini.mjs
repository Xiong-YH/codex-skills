// A continuous two-shot in the original characters' 48-pixel drawing grid.
const ink='#293434', flesh='#efc28b', shadowSkin='#d99f72';
const moss='#618878', mossLight='#85a694', ochre='#a8754e', ochreLight='#c99361';
const round=Math.round;
const mix=(a,b,p)=>a+(b-a)*p;
function ease(t,a,b) {
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
function brush(c) {
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(round(x),round(y),w,h);};
  function poly(points,color) {
    c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
  }
  // Bresenham strokes give the little limbs and props the same square corners as the atlas.
  function line(x,y,ex,ey,width,color) {
    x=round(x);y=round(y);ex=round(ex);ey=round(ey);
    const dx=Math.abs(ex-x),sx=x<ex?1:-1,dy=-Math.abs(ey-y),sy=y<ey?1:-1;
    let err=dx+dy;
    for(;;){r(x,y,width,width,color);if(x===ex&&y===ey)break;const e=2*err;
      if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}
  }
  return {r,poly,line};
}

function room(c) {
  const {r,poly,line}=brush(c);
  // Window light and a narrow shelf set the depth behind the two standing figures.
  r(-30,-25,380,230,'#dedaca');
  r(-20,8,370,1,'#d6d1be');
  poly([[49,-12],[167,-12],[125,92],[7,92]],'#eee5d0');
  poly([[86,-12],[90,-12],[47,92],[43,92]],'#ddd7c5');
  r(0,80,320,3,'#b6b9a9');r(0,83,320,29,'#a7b7a6');r(0,86,320,1,'#bcc7b4');
  for(let x=6;x<320;x+=48){r(x,88,1,22,'#96a797');r(x+1,88,1,22,'#b2beaa');}
  r(0,111,320,3,'#738a78');r(0,114,320,67,'#c6af90');
  poly([[36,114],[137,114],[189,180],[1,180]],'#d8bf99');
  for(const [x,y,w] of [[0,124,61],[234,124,86],[28,139,77],[186,139,103],[0,161,125],[259,161,61]]) r(x,y,w,1,'#b69f82');
  // The window and sill are deliberately less saturated than the two coats.
  r(-8,-8,71,66,'#b8b7a5');r(-8,-7,68,63,'#eee5cc');r(-5,-7,62,59,'#8eaa9f');
  r(-3,-5,59,44,'#b4c8ba');r(12,7,5,5,'#e9dcb8');
  const skyline=[[0,34,10],[7,29,7],[13,33,14],[28,25,8],[33,27,10],[41,32,13]];
  for(const [x,y,w] of skyline) r(x,y,w,51-y,'#a2b7a7');
  r(23,-8,3,61,'#e2dfc7');r(-3,22,61,3,'#e2dfc7');r(-10,53,74,4,'#f3e3c5');r(-10,57,74,2,'#aeaa95');
  // Low console on the far wall. Nothing on it carries story text.
  r(64,94,188,4,'#a58a69');r(64,94,188,1,'#d7bc91');r(64,98,188,3,'#8d816c');
  for(const x of [69,244]){r(x,101,3,14,'#9a907b');r(x+3,101,1,14,'#c7b99d');}
  r(171,91,16,3,'#a4967c');r(172,91,14,1,'#e3d9ba');r(174,88,13,3,'#8f9a89');r(175,88,11,1,'#d9d8bb');
  // A flat woven rug keeps feet and paper readable against different values.
  poly([[44,117],[275,117],[307,148],[17,148]],'#ad9c7e');
  poly([[43,116],[275,116],[305,146],[17,146]],'#a6a68b');
  line(44,118,273,118,1,'#c3bea1');line(21,143,300,143,1,'#c3bea1');
}
function steps(t,start,end,displacement) {
  const mid=(start+end)/2,body=displacement*ease(t,start,end);
  const a=ease(t,start,mid),b=ease(t,mid,end);
  return {body,lead:displacement*a-body,trail:displacement*b-body,
    upLead:Math.sin(a*Math.PI),upTrail:Math.sin(b*Math.PI)};
}
function castShadow(c,x) {
  const {r}=brush(c);
  r(x-26,129,53,3,'#908f77');r(x-22,132,43,1,'#9a987e');r(x-21,128,41,1,'#9a987e');
}
function arm(b,shoulder,elbow,hand,fill,lit) {
  for(const [a,z] of [[shoulder,elbow],[elbow,hand]]) b.line(a[0]-1,a[1]-1,z[0]-1,z[1]-1,5,ink);
  b.line(shoulder[0],shoulder[1],elbow[0],elbow[1],3,fill);
  const wrist=[mix(elbow[0],hand[0],.58),mix(elbow[1],hand[1],.58)];
  b.line(elbow[0],elbow[1],wrist[0],wrist[1],3,lit);
  b.line(wrist[0],wrist[1],hand[0],hand[1],3,flesh);
}
function body(c,img,{headDown,blink,feetA,feetB,upA,upB,reviewer}) {
  const b=brush(c);
  const part=(x,y,w,h,dx=x,dy=y)=>c.drawImage(img,x,y,w,h,round(dx),round(dy),w,h);
  // Each shoe lands while the other foot catches up. Pixel clusters come from the source sprite.
  for(const [x,w,dx,up] of [[13,10,feetB,upB],[25,11,feetA,upA]]) {
    const y=40-round(up*2);
    b.line(x+3,38,x+3+dx,y+1,4,ink);part(x,40,w,6,x+dx,y);
  }
  part(13,28,18,13);
  // Preserve the original hair, glasses, nose, palette and swept silhouette.
  const dip=round(headDown*2);
  part(5,7,32,22,5+round(headDown),7+dip);
  if(blink) {
    if(reviewer) {
      b.r(21+round(headDown),18+dip,3,2,flesh);b.r(28+round(headDown),18+dip,3,2,flesh);
      b.r(21+round(headDown),20+dip,3,1,ink);b.r(28+round(headDown),20+dip,3,1,ink);
    } else {
      b.r(19+round(headDown),17+dip,12,3,flesh);
      b.r(19+round(headDown),19+dip,3,1,ink);b.r(26+round(headDown),19+dip,3,1,ink);
    }
  }
}

function sheet(c,mark) {
  const {r,line}=brush(c);
  r(0,-15,25,17,'#636957');r(1,-16,23,1,'#a3977a');r(0,-15,24,16,'#f9eccb');
  r(1,1,23,1,'#c6b594');r(24,-14,1,15,'#c6b594');
  r(3,-13,7,2,'#536b5e');r(3,-9,15,1,'#a4aa94');r(3,-6,5,1,'#839485');
  r(11,-5,3,1,'#657c6e');r(15,-6,5,1,'#839485');r(3,-2,13,1,'#b5b69b');
  const arc=[[16,-8],[14,-9],[10,-9],[8,-7],[8,-4],[10,-2],[14,-2],[16,-4],[17,-6],[16,-8]];
  const u=(arc.length-1)*mark;
  for(let i=0;i<arc.length-1&&i<u;i++) {
    const a=arc[i],d=arc[i+1],k=Math.min(1,u-i);
    line(a[0],a[1],mix(a[0],d[0],k),mix(a[1],d[1],k),1,'#ad4c36');
  }
  const i=Math.min(arc.length-2,Math.floor(u)),k=u-i;
  return [mix(arc[i][0],arc[i+1][0],k),mix(arc[i][1],arc[i+1][1],k)];
}
function reviewerPerformance(c,img,t,pose,feet,paper,penTip) {
  const b=brush(c);
  const {extend,guard,read}=pose;
  body(c,img,{headDown:read,blink:(t>5.30&&t<5.43)||(t>15.12&&t<15.25),
    feetA:feet.lead/2,feetB:feet.trail/2,upA:feet.upLead,upB:feet.upTrail,reviewer:true});
  // The far hand owns the left paper edge throughout reading, offering and withdrawal.
  const sx=round(29+12*extend-3*guard),sy=round(37-3*extend);
  const tilt=-.09+.12*extend-.06*guard;
  const width=.82-.17*guard, height=.78;
  arm(b,[29,30],[32+extend*3,34],[sx,sy-1],moss,mossLight);
  c.save();c.translate(sx,sy);c.rotate(tilt);c.scale(width,height);
  c.drawImage(paper,0,-16);c.restore();
  const [arcX,arcY]=penTip;
  b.r(sx-1,sy-2,4,2,flesh);b.r(sx,sy,2,1,shadowSkin);
  function fromSheet(x,y) {return [sx+width*x*Math.cos(tilt)-height*y*Math.sin(tilt),sy+width*x*Math.sin(tilt)+height*y*Math.cos(tilt)];}
  const compare=ease(t,1.05,2.42)-ease(t,3.08,3.78);
  const inspect=ease(t,4.18,5.36)-ease(t,5.88,6.44);
  const revisit=ease(t,6.68,8.44);
  const [px,py]=t<8.44 ? fromSheet(mix(4+12*compare+8*inspect,16,revisit),mix(-10+4*inspect,-8,revisit)) : fromSheet(arcX,arcY);
  const lower=ease(t,9.72,10.50);
  const hx=mix(px-5,18+guard*2,lower),hy=mix(py+3,34,lower);
  // Free arm follows the pencil along a line, sets down a red circle, then folds in.
  arm(b,[14,31],[18+3*(1-lower),35],[hx,hy],moss,mossLight);
  const tipX=mix(px,hx+3,lower),tipY=mix(py,hy-5,lower);
  const buttX=hx-(tipX-hx)*1.15,buttY=hy-(tipY-hy)*1.15;
  b.line(buttX,buttY,tipX,tipY,1,'#6f4136');
  b.line(buttX,buttY,mix(buttX,tipX,.78),mix(buttY,tipY,.78),1,'#b95c41');
  b.r(hx-1,hy-1,3,2,flesh);
}
function makerPerformance(c,img,t,reach,feet) {
  const b=brush(c), look=.5*ease(t,1,2.1)*(1-ease(t,11.4,12.2))+.45*ease(t,16.7,17.3);
  body(c,img,{headDown:look,blink:(t>4.5&&t<4.64)||(t>16.40&&t<16.55),
    feetA:-feet.lead/2,feetB:-feet.trail/2,upA:feet.upLead,upB:feet.upTrail,reviewer:false});
  // Original resting near arm. The far elbow opens only in response to the offer.
  c.drawImage(img,10,30,5,8,10,30,5,8);
  const hx=round(mix(31,41,reach)),hy=round(mix(35,30,reach));
  arm(b,[29,30],[mix(30,34,reach),mix(34,32,reach)],[hx,hy],ochre,ochreLight);
  if(reach>.45){b.r(hx+1,hy-1,3,2,flesh);b.r(hx+1,hy+1,3,1,shadowSkin);b.r(hx-1,hy-2,1,2,flesh);}
}
export function createMiniScene(reader,maker,createCanvas) {
  const leftPose=createCanvas(144,98),rightPose=createCanvas(96,98),paper=createCanvas(26,19);
  function sprite(surface,draw) {
    const ctx=surface.getContext('2d');
    ctx.clearRect(0,0,surface.width,surface.height);
    ctx.save();ctx.scale(2,2);ctx.imageSmoothingEnabled=false;draw(ctx);ctx.restore();
  }
  return function paint(c,t) {
    c.imageSmoothingEnabled=false;
    const inspect=ease(t,5.95,7.15)-ease(t,10.75,12);
    const scale=1+.09*inspect;
    c.save();c.translate(148,94);c.scale(scale,scale);c.translate(-148,-94);
    room(c);
    c.translate(160,130);c.scale(.86,.86);c.translate(-160,-130);
    const ahead=steps(t,12.47,13.46,17),back=steps(t,15.64,16.47,-10);
    const receiver=steps(t,13.57,14.18,-8);
    const feet={body:ahead.body+back.body,lead:ahead.lead+back.trail,trail:ahead.trail+back.lead,
      upLead:ahead.upLead+back.upTrail,upTrail:ahead.upTrail+back.upLead};
    const lx=round(91+feet.body),rx=round(239+receiver.body);
    castShadow(c,lx);castShadow(c,rx);
    const guard=ease(t,15.48,16.45);
    const extend=ease(t,12.60,13.65)*(1-ease(t,15.53,16.35));
    const read=.90*ease(t,.12,.60)-.90*ease(t,10.70,11.47)+.8*guard;
    const reach=ease(t,13.55,14.27)-ease(t,16.56,17.36);
    const page=paper.getContext('2d');
    page.clearRect(0,0,paper.width,paper.height);page.save();page.translate(0,16);
    const penTip=sheet(page,ease(t,8.44,9.51));page.restore();
    sprite(rightPose,ctx=>makerPerformance(ctx,maker,t,reach,receiver));
    sprite(leftPose,ctx=>reviewerPerformance(ctx,reader,t,{extend,guard,read},feet,paper,penTip));
    c.save();c.translate(rx+48,39);c.scale(-1,1);c.drawImage(rightPose,0,0);c.restore();
    c.drawImage(leftPose,lx-48,39);
    c.restore();
  };
}
