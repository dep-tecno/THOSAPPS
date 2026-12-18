'use strict';
const Charts=(()=>{
  const colors=['#4da6ff','#ff9143','#54e2a5','#c297ff','#ff668b'];
  const rgb=colors.map(c=>c.match(/\w\w/g).map(hex=>parseInt(hex,16)));
  function context(canvas){
    const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
    const ctx=canvas.getContext('2d');
    ctx.scale(r,r);
    ctx.font='12px Segoe UI, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    return {ctx,w,h};
  }
  function line(ctx,x,y,u,v,col,width=1){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
  }
  function circle(ctx,x,y,r,fill,border,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
    if(border){ctx.lineWidth=width;ctx.strokeStyle=border;ctx.stroke()}
  }
  function surface(ctx,w,h,s){
    const off=document.createElement('canvas');
    const nx=off.width=Math.min(s.method==='knn'?120:175,Math.ceil(w/3)),ny=off.height=Math.ceil(nx*h/w);
    const g=off.getContext('2d'),img=g.createImageData(nx,ny);
    const values=[];
    for(let j=0;j<ny;j++){
      const row=[];
      for(let i=0;i<nx;i++){
        const a=ML.predict(s,(i+.5)*10/nx-5,5-(j+.5)*10/ny);
        const c=ML.winner(a),index=4*(j*nx+i);
        const strength=.08+.21*Math.max(0,(a[c]-1/a.length)/(1-1/a.length));
        row.push(c);
        for(let k=0;k<3;k++)img.data[index+k]=[13,19,32][k]+strength*rgb[c][k];
        img.data[index+3]=255;
      }
      values.push(row);
    }
    g.putImageData(img,0,0);ctx.drawImage(off,0,0,w,h);
    ctx.beginPath();
    for(let j=1;j<ny;j++) for(let i=1;i<nx;i++){
      const a=values[j-1][i-1],b=values[j-1][i],c=values[j][i],d=values[j][i-1];
      if(a===b&&b===c&&c===d)continue;
      const x=i*w/nx,y=j*h/ny,dx=w/nx/2,dy=h/ny/2;
      const ends=[];
      if(a!==b)ends.push([x,y-dy]);
      if(b!==c)ends.push([x+dx,y]);
      if(c!==d)ends.push([x,y+dy]);
      if(d!==a)ends.push([x-dx,y]);
      if(ends.length===2){ctx.moveTo(...ends[0]);ctx.lineTo(...ends[1])}
      else for(const e of ends){ctx.moveTo(x,y);ctx.lineTo(...e)}
    }
    ctx.lineWidth=1.6;ctx.strokeStyle='#e2ebffcb';ctx.stroke();
  }
  function map(canvas,s,markErrors){
    const {ctx,w,h}=context(canvas);
    if(!w||!h)return;
    const X=x=>(x+5)*w/10,Y=y=>(5-y)*h/10;
    if(s.map&&(s.model.steps||s.model.edited))surface(ctx,w,h,s);
    for(let i=-4;i<=4;i++) {
      const col=i?'#b8cee21b':'#b8cee264';
      line(ctx,X(i),0,X(i),h,col);line(ctx,0,Y(i),w,Y(i),col);
      if(w>275&&i){
        ctx.fillStyle='#b8c5d9';
        ctx.fillText(i,X(i),h-12);ctx.fillText(i,14,Y(i));
      }
    }
    if(w>275){
      ctx.fillStyle='#d5dfed';ctx.fillText('X',w-13,h/2-13);ctx.fillText('Y',w/2+13,14);
      ctx.fillText('0',w/2,h-12);ctx.fillText('0',14,h/2);
    }
    const r=Math.min(6.3,Math.max(3,Math.min(w,h*1.6)/110));
    for(const p of s.points){
      if(p.test&&!s.showTest)continue;
      const x=X(p.x),y=Y(p.y),col=colors[p.c];
      circle(ctx,x,y,r+1.25,'#101722a0');
      if(p.test)circle(ctx,x,y,r-0.45,'#131d30',col,Math.max(1.7,r*.47));
      else circle(ctx,x,y,r,col,'#ffffff90',.9);
    }
    if(markErrors&&s.showTest&&s.model.steps)for(const p of s.points){
      if(p.test&&ML.winner(ML.predict(s,p.x,p.y))!==p.c){
        const x=X(p.x),y=Y(p.y),d=r+3;
        for(const sign of [-1,1]){
          line(ctx,x-d,y-sign*d,x+d,y+sign*d,'#111828',4);
          line(ctx,x-d,y-sign*d,x+d,y+sign*d,'white',2);
        }
      }
    }
    if(s.probe){
      const {x,y}=s.probe;
      const col=s.model.steps||s.model.edited?colors[ML.winner(ML.predict(s,x,y))]:'#abc';
      circle(ctx,X(x),Y(y),12,'#101724',col,3);
      ctx.fillStyle='white';ctx.font='bold 15px Segoe UI';ctx.fillText('?',X(x),Y(y)-1);
    }
  }
  function chart(canvas,series,labels,cols=['#46e3b2','#ba9aff']){
    const {ctx,w,h}=context(canvas);
    let hi=0,lo=0;
    for(const data of series)for(const y of data)if(y!=null){hi=Math.max(y,hi);lo=Math.min(lo,y)}
    hi=Math.ceil(hi*10)/10||.1;lo=Math.floor(lo*10)/10;
    const X=i=>39+(w-55)*i/Math.max(1,labels.length-1);
    const Y=y=>9+(h-32)*(hi-y)/(hi-lo);
    ctx.font='11px Segoe UI';ctx.fillStyle='#9eabc1';
    for(let i=0;i<=3;i++){
      const v=lo+i*(hi-lo)/3;
      line(ctx,39,Y(v),w-16,Y(v),'#343d50');
      ctx.textAlign='right';ctx.fillText(+v.toFixed(2)+'',32,Y(v));
    }
    ctx.textAlign='center';
    const ticks=Math.min(w<360?3:5,labels.length-1);
    for(let t=0;t<=ticks;t++){
      const i=Math.round(t*(labels.length-1)/(ticks||1));
      ctx.fillText(labels[i],X(i),h-7);
    }
    series.forEach((data,k)=>{
      ctx.beginPath();
      data.forEach((y,i)=>{if(y!=null)ctx.lineTo(X(i),Y(y))});
      ctx.strokeStyle=cols[k];ctx.lineWidth=2.1;ctx.lineJoin='round';ctx.stroke();
      if(data.at(-1)!=null)circle(ctx,X(data.length-1),Y(data.at(-1)),3,cols[k]);
    });
  }
  function network(canvas,s,selected){
    const {ctx,w,h}=context(canvas),{net}=s.model;
    const a=ML.forward(net,s.probe?.x??-2,s.probe?.y??2);
    const dx=(w-76)/(a.length-1),dy=(h-62)/Math.max(...a.map(v=>v.length)),r=Math.min(24,dy*.4,dx*.32);
    const X=l=>38+dx*l,Y=(l,j)=>(h+10)/2+dy*(j-(a[l].length-1)/2);
    const edges=[];
    net.forEach((layer,l)=>layer.forEach((row,j)=>row.slice(0,-1).forEach((weight,i)=>{
      const x=X(l),y=Y(l,i),u=X(l+1),v=Y(l+1,j);
      edges.push({x,y,u,v,l,j,i});
      const focus=selected&&selected.l===l&&selected.i===i&&selected.j===j;
      line(ctx,x,y,u,v,focus?'#fff':weight>=0?'#49e3b2aa':'#ff995d9a',focus?4:Math.min(6,.5+Math.abs(weight)*1.6));
    })));
    a.forEach((layer,l)=>{
      ctx.fillStyle='#bcc8dc';ctx.font='12px Segoe UI';
      ctx.fillText(l===0?'Entrades':l===net.length?'Sortides':'Capa '+l,X(l),17);
      layer.forEach((v,j)=>{
        const col=l===net.length?colors[j]:v>=0?'#46e3b2':'#ff984b';
        const x=X(l),y=Y(l,j);
        circle(ctx,x,y,r,'#101722',col,1.8);
        circle(ctx,x,y,(r-2)*Math.abs(v),col+'88');
        ctx.fillStyle='white';ctx.font='bold '+Math.min(13,r*.63)+'px Segoe UI';
        ctx.fillText(l===net.length?String.fromCharCode(65+j)+' '+Math.round(v*100)+'%':l===0?['X','Y'][j]:v.toFixed(2),x,y);
      });
    });
    return edges;
  }
  return {context,map,network,chart,colors,circle,line};
})();
