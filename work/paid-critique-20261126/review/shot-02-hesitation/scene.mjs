// Positions on the desk stay fixed through the change from insert to over-the-shoulder.
const ink = '#343c35', skin = '#e4ac79', light = '#f6cf99', skinShade = '#bf815c';
const sleeve = '#577c72', sleeveDark = '#395951';
const lerp = (a,b,u) => a+(b-a)*u;
function ease(t, a, b) {
  const u = Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}
function traced(t, points) {
  let [start,x,y] = points[0];
  for (const [end,nx,ny] of points.slice(1)) {
    if(t<end) {
      const u=ease(t,start,end);
      return [lerp(x,nx,u),lerp(y,ny,u)];
    }
    [start,x,y]=[end,nx,ny];
  }
  return [x,y];
}

export function drawDeskScene(c,t) {
  const saved = fn => { c.save(); fn(); c.restore(); };
  const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(x,y,w,h); };
  function path(d,fill,edge,width=2) {
    // Commands are in the local coordinates of each prop or pose.
    c.beginPath();
    for (const [op,...args] of d) c[op](...args);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (edge) { c.lineWidth=width; c.strokeStyle=edge; c.lineJoin='round'; c.lineCap='round'; c.stroke(); }
  }
  function poly(pts,fill,edge,width) {
    path(pts.map(([x,y],i)=>[i?'lineTo':'moveTo',x,y]).concat([['closePath']]),fill,edge,width);
  }
  function stroke(pts,color,width=2) {
    path(pts.map(([x,y],i)=>[i?'lineTo':'moveTo',x,y]),null,color,width);
  }
  function oval(x,y,rx,ry,color) {
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function desk() {
    rect(-500,-400,2000,1400,'#bda07d');
    // Broad bands of window light cross the wood, the dark work surface and its edge.
    poly([[-180,-150],[790,-150],[504,800],[-400,800]],'#d9bc93');
    for (let i=0;i<39;i++) {
      const y=-85+i*23, x=(i*197)%1070-190, len=42+(i*41)%182;
      path([['moveTo',x,y],['bezierCurveTo',x+len*.32,y-1,x+len*.55,y+3,x+len,y-1]],null,'#ad8f6d',1);
    }
    const mat=[[-120,58],[701,-50],[902,532],[40,657]];
    saved(()=>{c.translate(3,5);poly(mat,'#967b5b');});
    poly(mat,'#526e61','#4c6355',3);
    poly([[-105,64],[491,-11],[269,619],[42,649]],'#688375');
    stroke([[-112,66],[696,-41],[894,526],[42,649]],'#91a18a',1.8);
    stroke([[-110,71],[692,-35]],'#466454',1.5);
    // Two thin mullion shadows continue beyond the desk. The paper lies on top.
    for(const x of [98,119]) poly([[x,-60],[x+7,-60],[x-169,560],[x-176,560]],'rgba(42,60,48,.12)');
  }
  // The anonymous work sheet has a broken middle line. The pencil follows the same
  // feature twice before circling it. The interrupted line survives the reverse angle.
  function pencilMark(fraction) {
    if(fraction<=0)return;
    const points=[];
    for(let i=0;i<=Math.ceil(64*fraction);i++){
      const p=Math.min(i/64,fraction), a=-.85+p*Math.PI*2.10;
      points.push([30+30*Math.cos(a)+2*Math.sin(a*3),9+19*Math.sin(a)+1.4*Math.cos(a*2)]);
    }
    stroke(points,'#a04839',3.5);
  }
  function paper(mark,pinch) {
    const corners=[[-192,-133],[163,-133],[163,125],[-192,125]];
    saved(()=>{c.translate(7,8);poly(corners,'rgba(37,48,36,.24)');});
    saved(()=>{c.translate(2,3);poly(corners,'#c4b8a0');});
    poly(corners,'#f7edd7','#837e69',1.4);
    stroke([[-190,121],[159,121]],'#ddcdb0',1.6);
    stroke([[-158,-93],[-74,-93]],'#364b44',7);
    stroke([[-157,-75],[-111,-75]],'#a4a48e',3);
    stroke([[-158,-57],[126,-57]],'#c6c1a7',1.6);
    const rows=[[-25,[-129,-78,-68,-11,0,63,75,118]],[9,[-129,-65,-54,14,42,100]],[42,[-129,-85,-73,-14,-2,48,60,91]]];
    for(const [y,ends] of rows){
      rect(-157,y-3,5,5,'#889284');
      for(let j=0;j<ends.length;j+=2) stroke([[ends[j],y],[ends[j+1],y]],'#849084',3);
    }
    // The interruption in the second line slips below its neighbour.
    stroke([[22,16],[36,16]],'#3d524b',4);
    stroke([[-157,78],[124,78]],'#d6cdb7',1.5);
    // Tiny binder clip provides a fixed landmark when the framing changes.
    saved(()=>{
      c.translate(116,-133);c.rotate(.035);
      rect(-12,0,25,13,'#4c5149');rect(-12,2,24,3,'#73776c');
      path([['moveTo',-6,2],['lineTo',-7,-11],['quadraticCurveTo',-7,-19,0,-19],
        ['quadraticCurveTo',7,-19,7,-11],['lineTo',6,2]],null,'#4a534b',3);
      stroke([[-5,-10],[-5,-14],[2,-16]],'#e4d6b9',1.6);
    });
    pencilMark(mark);
    if(pinch>0) {
      // The trailing edge buckles a few pixels under the holding thumb.
      const lift=pinch*8;
      poly([[-191,105],[-125,125],[-191,125]],'#c4b495');
      poly([[-191,105],[-125,125],[-191,125-lift]],'#fff7e4');
      stroke([[-191,105],[-125,125]],'#cdbd9b',1.5);
    }
  }
  function pencil() {
    // Local origin is the graphite point. The pencil extends up and left.
    saved(()=>{
      c.rotate(-2.22);
      poly([[0,0],[15,-4.6],[159,-4.6],[161,-3],[161,3],[158,4.6],[15,4.6]],'#ae4f40','#603f32',1.6);
      poly([[16,-4],[158,-4],[158,-1],[16,-1]],'#dd8661');
      poly([[16,2],[158,2],[158,4],[16,4]],'#813e38');
      poly([[0,0],[15,-4.4],[18,-2],[15,0],[18,2],[15,4.4]],'#dbac73');
      poly([[0,0],[5,-1.5],[5,1.5]],ink);
      rect(146,-4,4,8,'#cdad72');rect(150,-4,8,8,'#733e35');
    });
  }
  function coat() {
    // Wrist at (0,0). The cut of the green cuff identifies the reviewer.
    const arm=[[-410,124],[-410,15],[-99,-3],[-34,-12],[2,-15],[10,16],[-4,37],[-72,56]];
    poly(arm,sleeve,ink,3.5);
    poly([[-410,119],[-198,56],[-61,39],[-5,19],[-5,35],[-71,54]],sleeveDark);
    poly([[-277,23],[-100,3],[-57,-7],[-51,-2],[-91,10],[-273,32]],'#829b85');
    poly([[-42,-10],[-5,-17],[8,19],[-6,35],[-32,42]],'#759588',ink,2.4);
    stroke([[-34,-9],[-23,35]],'#49695e',2);
    stroke([[-26,-11],[-16,33]],'#9daa93',1.4);
    stroke([[-95,16],[-73,21],[-55,17]],'#48675b',2);
  }
  function writingHand(x,y,raised,lower) {
    saved(()=>{
      c.translate(x,y);
      // The palm cradles the shaft; index and thumb cross it from opposite sides.
      saved(()=>{
        c.translate(-103,42);c.rotate(-.23);
        coat();
      });
      const palm=[[-105,18],[-91,8],[-78,-14],[-72,-29],[-61,-43],[-46,-48],[-28,-44],
        [-18,-35],[-20,-26],[-35,-24],[-42,-12],[-25,-9],[-20,-2],[-22,6],[-39,13],
        [-46,22],[-69,32],[-84,48],[-100,51],[-112,33]];
      poly(palm,skin,ink,3.5);
      poly([[-103,36],[-87,34],[-69,19],[-48,13],[-33,1],[-25,0],[-24,6],[-40,13],[-47,22],[-68,31],[-85,47],[-99,49]],skinShade);
      stroke([[-65,-25],[-59,-33],[-47,-35]],'#f7d3a4',4);
      stroke([[-49,8],[-39,4],[-31,-3]],'#ad7556',2);
      // Turn the whole grip at the wrist as it lays the pencil on the mat.
      saved(()=>{c.translate(-32,-34);c.rotate(raised*-.07-lower*.53);c.translate(32,34);pencil();});
      // Bent index finger rests across the pencil near its point.
      poly([[-77,-17],[-65,-36],[-54,-45],[-41,-46],[-30,-42],[-24,-35],[-27,-29],
        [-35,-28],[-42,-34],[-50,-33],[-56,-24],[-60,-16]],skin,'#795440',2.4);
      stroke([[-63,-34],[-52,-41],[-44,-41]],light,4);
      poly([[-34,-38],[-28,-36],[-27,-32],[-31,-31],[-36,-34]],'#f4d0aa');
      // The thumb pad is the uppermost shape at the grip.
      path([['moveTo',-77,7],['quadraticCurveTo',-63,1,-51,-12],['lineTo',-38,-25],
        ['quadraticCurveTo',-33,-29,-28,-25],['quadraticCurveTo',-22,-21,-26,-16],
        ['lineTo',-37,-4],['quadraticCurveTo',-43,5,-59,15]],skin,'#8c6149',2.7);
      poly([[-38,-21],[-32,-25],[-28,-23],[-27,-20],[-32,-15],[-37,-16]],'#f7d6af');
      stroke([[-81,19],[-71,17],[-66,12]],'#c88d67',2);
    });
  }
  function slidingHand(x,y,clench,loose) {
    saved(()=>{
      c.translate(x,y);c.rotate(-.11);
      saved(()=>{c.translate(-111,40);c.rotate(-.16);coat();});
      const skinEdge='#674e3c';
      // Finger tips overlap the lower edge of the paper throughout the push.
      const raised = 13*loose;
      if(loose>0) {
        saved(()=>{c.globalAlpha*=loose*.30;stroke([[-46,-22],[-7,-32]],'#655a43',8);});
      }
      poly([[-117,18],[-94,5],[-75,-14],[-60,-27],[-43,-32-raised*.35],[-13,-40-raised],[-4,-40-raised],[1,-36-raised],
        [1,-31-raised],[-7,-27-raised],[-37,-15-raised*.4],[-9,-20],[8,-23],[16,-21],[19,-16],[16,-11],[7,-7],
        [-23,4],[-5,1],[10,2],[14,5],[12,12],[-6,17],[-31,24],[-44,31],[-65,39],[-84,51],
        [-99,54],[-113,46],[-121,29]],skin,skinEdge,3.3);
      poly([[-114,37],[-87,31],[-66,21],[-46,19],[-28,15],[-3,7],[11,5],[12,10],[-4,16],
        [-32,23],[-44,30],[-65,37],[-86,51],[-100,52]],skinShade);
      stroke([[-83,-1],[-58,-22],[-40,-27]],light,4);
      stroke([[-14,-35-raised],[-5,-37-raised]],'#f6d3a9',4);
      stroke([[4,-17],[13,-18]],'#f7d6af',4);
      stroke([[-49,-3],[-39,-9],[-31,-10]],'#b98461',2);
      stroke([[-46,11],[-36,6],[-28,4]],'#b98461',2);
      // Thumb closes against the paper corner while the fingers remain planted.
      saved(()=>{
        c.translate(-69,17);c.rotate(-.20*clench);
        path([['moveTo',-12,1],['quadraticCurveTo',-4,-6,8,-6],['lineTo',36,-11],
          ['quadraticCurveTo',45,-11,47,-4],['quadraticCurveTo',49,3,41,6],['lineTo',15,16],
          ['quadraticCurveTo',5,21,-11,20]],skin,'#956b50',2.5);
        poly([[34,-7],[41,-7],[44,-3],[43,0],[37,2],[31,0]],'#f5d1a7');
      });
    });
  }
  function otherShoulder() {
    // A soft, out-of-focus foreground shoulder, seen from behind the author.
    // The ochre jacket and dark hair match the author in the surrounding shots.
    poly([[911,-75],[1030,-75],[1080,620],[877,590],[866,451],[811,343],
      [799,271],[809,218],[836,176],[875,148]],'#594d3f');
    path([['moveTo',856,161],['quadraticCurveTo',828,185,815,224],
      ['quadraticCurveTo',792,289,834,362],['quadraticCurveTo',884,443,889,558],
      ['lineTo',1080,590],['lineTo',1070,99],['closePath']],'#a87952');
    path([['moveTo',827,226],['quadraticCurveTo',802,302,858,376],['lineTo',876,422],
      ['quadraticCurveTo',846,329,843,304],['closePath']],'#916748');
    path([['moveTo',850,188],['quadraticCurveTo',882,162,934,148]],null,'#c49869',7);
    poly([[846,89],[922,75],[1004,102],[988,179],[943,205],[889,167],[857,153]],'#cc956f');
    poly([[845,156],[885,148],[935,191],[953,161],[978,163],[962,219],[925,218]],'#805e46');
    path([['moveTo',837,-74],['lineTo',1090,-74],['lineTo',1070,137],['lineTo',1019,170],
      ['lineTo',964,176],['lineTo',929,157],['lineTo',909,165],['lineTo',900,132],['lineTo',870,127],
      ['quadraticCurveTo',830,114,824,75],['quadraticCurveTo',814,21,837,-74],['closePath']],'#49463c');
    poly([[826,16],[854,-20],[946,-12],[921,0],[856,8],[826,45]],'#655743');
    poly([[830,72],[851,99],[883,105],[893,120],[861,116],[839,103]],'#5a4d3e');
  }

  const wide = t>=12.4;
  const push=ease(t,12.99,14.08), pull=ease(t,15.66,16.54);
  const tension=ease(t,14.20,14.7)*(1-.66*ease(t,16.28,16.9));
  const sheetX=442+114*push-58*pull, sheetY=230-27*push+15*pull;
  const sheetAngle=-.075+.021*push-.018*pull;
  const mark=ease(t,8.70,9.74);
  saved(()=>{
    // The eye stays on the marked line across the cut; the wide view adds the
    // distance the reviewer would have to cross to hand the sheet over.
    if(!wide) {
      const closer=ease(t,5.9,7.4), z=1.46+.11*closer;
      c.translate(522,238);c.scale(z,z);c.translate(-438-18*closer,-238);
    }
    desk();
    saved(()=>{c.translate(sheetX,sheetY);c.rotate(sheetAngle);paper(mark,tension);});
    function sheetPoint(x,y) {
      return [sheetX+x*Math.cos(sheetAngle)-y*Math.sin(sheetAngle),
        sheetY+x*Math.sin(sheetAngle)+y*Math.cos(sheetAngle)];
    }
    const angle=-.85+mark*Math.PI*2.10;
    const arcX=30+30*Math.cos(angle)+2*Math.sin(angle*3),arcY=9+19*Math.sin(angle)+1.4*Math.cos(angle*2);
    const pathBefore=[[0,-124,-34],[.60,-124,-34],[2.18,85,-30],[2.62,103,-30],
      [3.24,-115,2],[4.68,0,2],[5.35,0,2],[5.95,14,2],[6.48,-50,-29],[6.92,-50,-29],
      [7.74,31,2],[8.22,31,2],[8.70,arcX,arcY]];
    if(!wide) {
      let p;
      if(t<8.70) p=sheetPoint(...traced(t,pathBefore));
      else if(t<9.74) p=sheetPoint(arcX,arcY);
      else {
        const [ax,ay]=sheetPoint(arcX,arcY);
        p=traced(t,[[9.74,ax,ay],[10.10,ax+7,ay-11],[10.56,ax+7,ay-11],
          [11.72,210,273],[12.40,210,273]]);
      }
      const lift=t<8.7?3:5*ease(t,9.74,10.10);
      saved(()=>{c.translate(p[0]-37+lift,p[1]+9+lift);c.rotate(-.15);oval(-50,12,83,18,'rgba(61,51,38,.16)');});
      writingHand(...p,lift/5,ease(t,10.78,11.72));
    } else {
      // The pencil is now resting where the preceding move ended. It stays on
      // the mat, so its tip makes the paper's advance and retreat measurable.
      saved(()=>{c.translate(210-32,273-34);c.rotate(-.60);c.translate(32,34);pencil();});
      const [cornerX,cornerY]=sheetPoint(-149,103);
      const reach=ease(t,12.4,12.92);
      const hx=lerp(210,cornerX,reach), hy=lerp(273,cornerY,reach)-12*Math.sin(Math.PI*reach);
      saved(()=>{c.translate(hx-52,hy+17);c.rotate(-.25);oval(-30,9,95,17,'rgba(41,43,34,.22)');});
      const loose=ease(t,13.94,14.48)-ease(t,15.04,15.60);
      slidingHand(hx,hy,tension,loose);
      otherShoulder();
    }
  });
}
