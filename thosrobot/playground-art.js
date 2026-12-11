(() => {
  const cache = new Map();
  const rect = (x, y, w, h, fill, stroke, weight = 2) => ({ kind: 'rect', x, y, w, h, fill, stroke, weight });
  const circle = (x, y, radius, fill, stroke, weight = 2) => ({ kind: 'circle', x, y, radius, fill, stroke, weight });
  const ring = (x, y, radius, stroke, weight = 5) => ({ kind: 'ring', x, y, radius, stroke, weight });
  const path = (points, stroke, weight = 3, dash = []) => ({ kind: 'path', points, stroke, weight, dash });
  const polygon = (points, fill, stroke, weight = 2) => ({ kind: 'polygon', points, fill, stroke, weight });
  const text = (x, y, value, fill = '#254036') => ({ kind: 'text', x, y, value, fill });

  function layout(map) {
    if (cache.has(map.id)) return cache.get(map.id);
    const shapes = [];
    const add = (...items) => shapes.push(...items);
    let style = 'tiles';
    let floor = '#e9ece9';
    let tile = '#dfe5e3';
    let sky = ['#d7e6f4', '#f4f6ef', '#c6d3c4'];
    switch (map.id) {
      case 'maze':
        floor = '#f2f4f1'; tile = '#e7ece9';
        add(rect(320,220,625,425,null,'#8e9ba1',8),
          rect(245,345,54,54,'#e3f7ef','#48a7a5'), rect(395,80,54,54,'#fce5cc','#e2a852'),
          rect(560,345,54,54,'#e7e7fa','#9387cc'));
        break;
      case 'shape':
        style = 'paper'; floor = '#fffefa'; tile = '#e9eef3';
        add(path([[65,70],[90,30],[115,70],[65,70]],'#6f94d0',5,[10,7]),
          path([[500,70],[555,70],[575,110],[555,150],[500,150],[480,110],[500,70]],'#9565ba',5,[10,7]),
          path([[485,345],[540,345],[555,395],[475,395],[485,345]],'#e4ae59',5,[10,7]),
          text(325,412,'TRAÇA LES FIGURES','#8097a8'));
        break;
      case 'art':
        style = 'paper'; floor = '#fffdf8'; tile = '#ece4db';
        add(path([[45,95],[80,60],[110,100]],'#ef7770',7),
          path([[495,48],[545,70],[580,35]],'#63bdd0',7),
          path([[490,360],[540,335],[580,385]],'#b879c7',7),
          circle(65,350,18,'#f8cb73'), circle(570,220,13,'#a5d69c'),
          text(320,412,'LLENÇ CREATIU','#b7aa9c'));
        break;
      case 'rover':
        floor = '#77828c'; tile = '#697681'; sky = ['#262b36','#5c6574','#8995a0'];
        for (const [x,y] of [[85,75],[520,70],[550,340],[145,390]]) {
          add(polygon([[x,y-22],[x+15,y-2],[x+8,y+18],[x-12,y+16],[x-18,y-5]],'#7ce47a','#278d63',3));
        }
        add(rect(540,125,62,54,'#384b54','#6ce5d2',4), circle(370,75,25,'#4d6870','#6ce5d2',4),
          path([[0,220],[640,220]],'#93a1a8',3,[14,10]));
        break;
      case 'mars':
        style = 'sand'; floor = '#bd7654'; tile = '#d18b66'; sky = ['#503d50','#c98163','#e0a37a'];
        for (const [x,y,r] of [[130,115,40],[370,130,25],[540,320,49],[305,365,31]]) {
          add(circle(x,y,r,'#9b5b43','#df9870',5),circle(x+5,y+4,r*.63,'#7d463a','#b46d50',2));
        }
        add(rect(545,67,86,52,'#d7d4cb','#5f6e70',4),rect(540,65,58,22,'#60a6b0','#28536c',3),
          rect(395,45,65,30,'#344e68','#91b8cb',3));
        break;
      case 'coral':
        style = 'sea'; floor = '#d7e4d7'; tile = '#b7d8d1'; sky = ['#125575','#3da1b3','#9bdad7'];
        add(rect(320,220,590,395,'#e8e4c9','#8ec9c2',6));
        for (const [x,y,color] of [[70,100,'#e48788'],[150,75,'#906ab7'],[545,100,'#efad77'],[550,370,'#ac78a5'],[85,380,'#74ad91']]) {
          add(circle(x,y,24,color,'#6b8d84',3),path([[x,y+15],[x-13,y-12],[x-24,y-25]],color,5),path([[x,y+12],[x+17,y-13],[x+24,y-21]],color,5));
        }
        for (const [x,y] of [[100,180],[505,240],[345,390]]) add(circle(x,y,5,'#b4edf0','#5ba8b5'));
        break;
      case 'castle':
        floor = '#d7d4cf'; tile = '#c9c6c1'; sky = ['#9ec3d4','#c9dce1','#a5b4b1'];
        for (const [x,y] of [[60,60],[580,60],[60,380],[580,380]]) {
          add(rect(x,y,62,62,'#999a98','#5f696c',4),rect(x,y,40,40,'#b9b8b2','#667075',3));
        }
        for (const [x,y] of [[245,165],[410,240],[530,290],[95,195]]) add(rect(x,y,22,17,'#aba9a4','#71777a',2));
        break;
      case 'disk':
        style = 'paper'; floor = '#f7fafb'; tile = '#dce8ee';
        for (const [x,y,color] of [[100,95,'#df5f6c'],[100,345,'#df5f6c'],[335,95,'#57b679'],[545,95,'#57b679'],[335,345,'#4f91d0'],[545,345,'#4f91d0']]) add(ring(x,y,33,color,8));
        add(path([[320,20],[320,420]],'#c5d3d9',2,[9,8]));
        break;
      case 'tipping':
        floor = '#747c86'; tile = '#69727b'; sky = ['#adb8c3','#d8e0e6','#9caab1'];
        add(rect(75,75,120,110,'#b4545e'),rect(565,75,120,110,'#5581ad'),
          rect(75,365,120,110,'#5581ad'),rect(565,365,120,110,'#b4545e'),
          polygon([[255,185],[385,185],[420,250],[220,250]],'#a5a9a7','#e7c861',5));
        for (const [x,y] of [[140,130],[500,130],[140,315],[500,315],[320,90],[320,350]]) add(ring(x,y,19,'#e7ca55',6));
        break;
      case 'spin':
        floor = '#777f89'; tile = '#6b747e'; sky = ['#b2c2d0','#d9e2e8','#a7b3b9'];
        add(rect(90,95,140,110,'#ae4f5c'),rect(550,95,140,110,'#4c83b2'),
          rect(90,345,140,110,'#ae4f5c'),rect(550,345,140,110,'#4c83b2'),
          path([[100,80],[540,360]],'#eff2f0',4),path([[540,80],[100,360]],'#eff2f0',4),
          ring(93,92,28,'#d9e3eb',7),ring(547,92,28,'#d9e3eb',7));
        for (const [x,y] of [[220,130],[320,225],[405,320],[520,265],[180,290]]) add(circle(x,y,11,'#ebd94c','#bca544',2));
        break;
      case 'slapshot':
        floor = '#808993'; tile = '#747e88'; sky = ['#aebfce','#d8e2e9','#acb9bf'];
        add(rect(65,220,110,220,'#477eb2'),rect(575,220,110,220,'#b85558'),
          rect(100,75,140,48,'#4c82b6'),rect(540,75,140,48,'#bd6261'),
          path([[320,25],[320,415]],'#d6dde1',3,[12,12]));
        for (const [x,y,color] of [[155,170,'#4d9ac8'],[180,305,'#4d9ac8'],[470,175,'#e49c54'],[475,310,'#e49c54'],[330,170,'#4d9ac8'],[345,320,'#e49c54']]) add(circle(x,y,12,color,'#394e60',2));
        break;
      case 'pitching':
        floor = '#828a94'; tile = '#737d88'; sky = ['#aebdcc','#dbe3e9','#acb9bf'];
        add(polygon([[20,35],[175,35],[20,175]],'#b7545e'),polygon([[620,35],[465,35],[620,175]],'#4e85b5'),
          polygon([[20,405],[175,405],[20,265]],'#b7545e'),polygon([[620,405],[465,405],[620,265]],'#4e85b5'),
          path([[225,175],[415,175]],'#c5d1d6',7),ring(115,100,30,'#df6870',7),ring(525,100,30,'#64a4d5',7));
        for (const [x,y] of [[175,115],[240,315],[375,305],[460,105],[525,350]]) add(circle(x,y,10,'#e2cb53','#a99639',2));
        break;
      default:
        break;
    }
    const result = { style, floor, tile, sky, shapes };
    cache.set(map.id, result);
    return result;
  }

  function drawShape2D(context, shape) {
    context.save();
    context.beginPath();
    if (shape.kind === 'rect') context.rect(shape.x-shape.w/2,shape.y-shape.h/2,shape.w,shape.h);
    else if (shape.kind === 'circle' || shape.kind === 'ring') context.arc(shape.x,shape.y,shape.radius,0,Math.PI*2);
    else if (shape.kind === 'path' || shape.kind === 'polygon') {
      shape.points.forEach(([x,y],index) => index ? context.lineTo(x,y) : context.moveTo(x,y));
      if (shape.kind === 'polygon') context.closePath();
    } else if (shape.kind === 'text') {
      context.font = 'bold 15px system-ui'; context.textAlign = 'center'; context.fillStyle = shape.fill;
      context.fillText(shape.value,shape.x,shape.y); context.restore(); return;
    }
    if (shape.fill) { context.fillStyle = shape.fill; context.fill(); }
    if (shape.stroke) { context.strokeStyle = shape.stroke; context.lineWidth = shape.weight ?? 2; context.setLineDash(shape.dash ?? []); context.stroke(); }
    context.restore();
  }

  function drawTopDown(context,map) {
    const art = layout(map);
    context.fillStyle = art.floor;
    context.fillRect(0,0,640,440);
    if (art.style === 'tiles') {
      for (let x=0;x<640;x+=55) for(let y=0;y<440;y+=55) {
        if ((x/55+y/55)%2 === 0) { context.fillStyle=art.tile; context.fillRect(x,y,55,55); }
      }
      context.strokeStyle = '#ffffff44'; context.lineWidth = 1;
      context.beginPath();
      for(let x=0;x<=640;x+=55){context.moveTo(x,0);context.lineTo(x,440)}
      for(let y=0;y<=440;y+=55){context.moveTo(0,y);context.lineTo(640,y)}
      context.stroke();
    } else if (art.style === 'paper') {
      context.strokeStyle=art.tile; context.lineWidth=1;
      context.beginPath();
      for(let x=80;x<640;x+=80){context.moveTo(x,0);context.lineTo(x,440)}
      for(let y=80;y<440;y+=80){context.moveTo(0,y);context.lineTo(640,y)}
      context.stroke();
    } else if (art.style === 'sand') {
      for(let index=0;index<100;index++) {
        const x=(index*137)%640, y=(index*83)%440;
        context.beginPath();context.ellipse(x,y,4+index%7,2+index%3,index*.7,0,Math.PI*2);
        context.fillStyle=index%2?'#e7a47a55':'#7b483c33';context.fill();
      }
    } else if (art.style === 'sea') {
      for(let y=20;y<440;y+=46) {
        context.beginPath();context.moveTo(0,y);
        for(let x=0;x<=640;x+=20) context.lineTo(x,y+5*Math.sin(x/35+y/23));
        context.strokeStyle='#78bdc566';context.lineWidth=4;context.stroke();
      }
    }
    art.shapes.forEach((shape) => drawShape2D(context,shape));
    context.strokeStyle = map.theme === 'sea' ? '#3c919d' : '#71818c';
    context.lineWidth = 4;
    context.strokeRect(2,2,636,436);
  }

  function drawPerspective(polygon3D,stroke3D,map) {
    const art=layout(map);
    for(let x=0;x<640;x+=55) for(let y=0;y<440;y+=55) {
      const color=art.style==='sand' ? ((x/55+y/55)%2 ? art.floor : art.tile) :
        art.style==='sea' ? (y/55%2 ? art.floor : art.tile) :
          art.style==='paper' ? art.floor : ((x/55+y/55)%2 ? art.floor : art.tile);
      polygon3D([[x,y],[x+55,y],[x+55,y+55],[x,y+55]],color);
    }
    for(const shape of art.shapes) {
      if(shape.kind==='text') continue;
      let points;
      if(shape.kind==='rect') points=[[shape.x-shape.w/2,shape.y-shape.h/2],[shape.x+shape.w/2,shape.y-shape.h/2],[shape.x+shape.w/2,shape.y+shape.h/2],[shape.x-shape.w/2,shape.y+shape.h/2]];
      else if(shape.kind==='circle'||shape.kind==='ring') points=Array.from({length:28},(_,i)=>[shape.x+shape.radius*Math.cos(i*Math.PI/14),shape.y+shape.radius*Math.sin(i*Math.PI/14)]);
      else points=shape.points;
      if(shape.fill) polygon3D(points.map(([x,y])=>[x,y,.25]),shape.fill);
      if(shape.stroke) stroke3D([...points,...(shape.kind==='path'?[]:[points[0]])].map(([x,y])=>[x,y,.4]),shape.stroke,Math.max(1,shape.weight/2));
    }
  }

  window.playgroundArt={layout,drawTopDown,drawPerspective};
})();
