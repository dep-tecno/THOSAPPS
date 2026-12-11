(() => {
  function drawChase(context, viewWidth, viewHeight, { pose, map, mission, trail, showTrail }) {
    const model = window.robotModel;
    const theme = model.themeFor(map);
    const art = map.image ? window.playgroundArt.layout(map) : null;
    const focal = Math.min(viewWidth, viewHeight) * 1.3;
    const horizon = viewHeight * .28;
    const cosine = Math.cos(pose.angle);
    const sine = Math.sin(pose.angle);
    function project(x, y, z = 0) {
      const dx = x - pose.x;
      const dy = y - pose.y;
      const depth = dx * cosine + dy * sine + 100;
      if (depth < 12) return null;
      const lateral = -dx * sine + dy * cosine;
      return [viewWidth / 2 + lateral * focal / depth, horizon + (45 - z) * focal / depth];
    }
    function polygon(points, fill) {
      const projected = points.map((point) => project(...point));
      if (projected.some((point) => !point)) return;
      context.beginPath();
      projected.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
      context.closePath();
      context.fillStyle = fill;
      context.fill();
    }
    const sky = context.createLinearGradient(0, 0, 0, viewHeight);
    sky.addColorStop(0, art?.sky[0] ?? '#d7e6f4');
    sky.addColorStop(.4, art?.sky[1] ?? '#f4f6ef');
    sky.addColorStop(1, art?.sky[2] ?? '#c6d3c4');
    context.fillStyle = sky;
    context.fillRect(0, 0, viewWidth, viewHeight);
    // Small floor cells stay clipped at the camera's near plane.
    if (!art) for (let x = 0; x < 640; x += 20) {
      for (let y = 0; y < 440; y += 20) {
        polygon([[x,y],[x+20,y],[x+20,y+20],[x,y+20]], (x+y)%40 ? theme.floor : theme.surround);
      }
    }
    function stroke(points, color, lineWidth) {
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.beginPath();
      let connected = false;
      for (const point of points) {
        const p = project(...point);
        if (!p) { connected = false; continue; }
        if (connected) context.lineTo(...p);
        else context.moveTo(...p);
        connected = true;
      }
      context.stroke();
    }
    if (art) window.playgroundArt.drawPerspective(polygon, stroke, map);
    else {
      for (let x = 0; x <= 640; x += 20) stroke(Array.from({length:45}, (_,i)=>[x,i*10]), theme.grid, 1);
      for (let y = 0; y <= 440; y += 20) stroke(Array.from({length:65}, (_,i)=>[i*10,y]), theme.grid, 1);
    }
    if (map.lineX != null) {
      for (let y = 0; y < 440; y += 10) polygon([[map.lineX-8,y],[map.lineX+8,y],[map.lineX+8,y+10],[map.lineX-8,y+10]], '#263b32');
    }
    if (map.lineY != null) {
      for (let x = 0; x < 640; x += 10) polygon([[x,map.lineY-8],[x+10,map.lineY-8],[x+10,map.lineY+8],[x,map.lineY+8]], '#263b32');
    }
    if (map.obstacle) {
      const { x, y, width, height } = map.obstacle;
      const l = x - width / 2, r = x + width / 2;
      const t = y - height / 2, b = y + height / 2;
      polygon([[l,t,0],[r,t,0],[r,t,48],[l,t,48]], '#526575');
      polygon([[r,t,0],[r,b,0],[r,b,48],[r,t,48]], '#405361');
      polygon([[r,b,0],[l,b,0],[l,b,48],[r,b,48]], '#6d7f8e');
      polygon([[l,b,0],[l,t,0],[l,t,48],[l,b,48]], '#526575');
      polygon([[l,t,48],[r,t,48],[r,b,48],[l,b,48]], '#8b9dab');
    }
    for (const wall of map.walls ?? []) {
      const l = wall.x - wall.width / 2, r = wall.x + wall.width / 2;
      const t = wall.y - wall.height / 2, b = wall.y + wall.height / 2;
      polygon([[l,t,0],[r,t,0],[r,t,38],[l,t,38]], theme.edge);
      polygon([[r,t,0],[r,b,0],[r,b,38],[r,t,38]], theme.edge);
      polygon([[r,b,0],[l,b,0],[l,b,38],[r,b,38]], theme.wall);
      polygon([[l,b,0],[l,t,0],[l,t,38],[l,b,38]], theme.wall);
      polygon([[l,t,38],[r,t,38],[r,b,38],[l,b,38]], theme.wall);
    }
    function floorCircle(x, y, radius, color) {
      polygon(Array.from({length:32}, (_,i) => [x + radius * Math.cos(i * Math.PI / 16), y + radius * Math.sin(i * Math.PI / 16), .3]), color);
    }
    if (map.target) floorCircle(map.target.x, map.target.y, map.target.radius, '#58bd72');
    if (mission?.goal && !['line', 'obstacle'].includes(mission.id)) floorCircle(...mission.goal, 27, '#a7d95f');
    if (mission?.trace) stroke([model.startFor(map, mission), ...mission.route].map(([x,y]) => [x,y,.4]), '#b059a5', 3);
    if (mission?.route) {
      const progress = model.routeProgress(trail, mission);
      mission.route.forEach(([x,y], index) => floorCircle(x, y, 19, index < progress ? '#74ca9a' : '#f0d477'));
    }
    if (pose.disc) floorCircle(pose.disc.x, pose.disc.y, pose.disc.radius, '#458ccd');
    if (showTrail) stroke(trail.map(({x,y})=>[x,y,.5]), '#127e69', 3);

    function local(x, y, z) {
      return [pose.x+x*cosine-y*sine, pose.y+x*sine+y*cosine, z];
    }

    function roundedRing(length, breadth, radius, z) {
      const corners = [
        [length-radius, breadth-radius, 0],
        [-length+radius, breadth-radius, Math.PI/2],
        [-length+radius, -breadth+radius, Math.PI],
        [length-radius, -breadth+radius, Math.PI*1.5],
      ];
      return corners.flatMap(([x,y,start]) => Array.from({length:7}, (_,i) => {
        const angle = start + i*Math.PI/12;
        return local(x+radius*Math.cos(angle), y+radius*Math.sin(angle), z);
      }));
    }
    function shell(length, breadth, radius, bottom, top, color, sideColor) {
      const base = roundedRing(length, breadth, radius, bottom);
      const rim = roundedRing(length, breadth, radius, top);
      for (let i=0; i<base.length; i++) {
        const next=(i+1)%base.length;
        polygon([base[i],base[next],rim[next],rim[i]],sideColor);
      }
      polygon(rim,color);
    }

    function wheel(centerY, phase) {
      const center = project(...local(0,centerY,10));
      const top = project(...local(0,centerY,20));
      const bottom = project(...local(0,centerY,0));
      const left = project(...local(0,centerY-4,10));
      const right = project(...local(0,centerY+4,10));
      if (!center || !top || !bottom || !left || !right) return;
      const tireWidth = Math.abs(right[0]-left[0])+4;
      const tireHeight = bottom[1]-top[1];
      const x = center[0]-tireWidth/2;
      const y = top[1];
      context.save();
      const rubber = context.createLinearGradient(x,0,x+tireWidth,0);
      rubber.addColorStop(0,'#1d262c');
      rubber.addColorStop(.35,'#52606a');
      rubber.addColorStop(.7,'#35424a');
      rubber.addColorStop(1,'#172228');
      context.beginPath();
      context.roundRect(x,y,tireWidth,tireHeight,[tireWidth*.4]);
      context.fillStyle = rubber;
      context.fill();
      context.clip();
      // The tread travels over the visible rear half of each rotating wheel.
      for (let i=0; i<16; i++) {
        const angle = phase+i*Math.PI/8;
        if (Math.cos(angle)>0) continue;
        const grooveY = center[1]-Math.sin(angle)*tireHeight/2;
        context.beginPath();
        context.moveTo(x+2,grooveY);
        context.lineTo(x+tireWidth/2,grooveY+2);
        context.lineTo(x+tireWidth-2,grooveY);
        context.strokeStyle='#101b22';
        context.lineWidth=2;
        context.stroke();
      }
      context.restore();
      context.beginPath();
      context.roundRect(x+1,y+1,tireWidth-2,tireHeight-2,tireWidth*.4);
      context.strokeStyle='#17252c';
      context.lineWidth=2;
      context.stroke();
    }
    polygon(roundedRing(25,27,15,.1),'#40544740');
    wheel(-20, pose.leftWheel ?? 0);
    wheel(20, pose.rightWheel ?? 0);
    shell(22,16,8,7,12,'#dc782d','#954116');
    shell(21,16,8,12,17,'#ffb05c','#e78430');
    shell(18,13,6,17,18,'#ffce87','#f3a150');
    shell(14,10,5,18,19,'#31474d','#1b3037');
    for (const [y, on] of [[-6, pose.led], [6, pose.rightLed]]) {
      const light=project(...local(10,y,20));
      if(light) {
        context.beginPath();
        context.ellipse(light[0],light[1],4,2.5,0,0,Math.PI*2);
        context.fillStyle=on?'#fff5a0':'#ed7951';
        context.fill();
      }
    }
    const label=project(...local(-6,0,19.5));
    if(label) {
      context.fillStyle='#e9f4e9';
      context.font='bold 10px system-ui';
      context.textAlign='center';
      context.fillText('THOS',...label);
    }

  }
  window.drawChase = drawChase;
})();
