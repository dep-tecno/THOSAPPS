// Both the circuit and the larger readout use the same LCD cells or OLED RAM.
function svg(tag,attrs,text){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(text!=null)node.textContent=text;
  return node;
}

function lcdImage(frame,lit,opacity){
  const image=svg('g',{'data-lcd-image':''});
  image.append(svg('rect',{width:172,height:50,rx:1,fill:lit?'#bce661':'#99b38b'}));
  const ink=svg('g',{opacity,fill:'#183530','font-family':'monospace','font-weight':'bold','font-size':15,'text-anchor':'middle'});
  image.append(ink);
  for(let i=0;i<32;i++){
    const x=1.5+i%16*10.7,y=1+Math.floor(i/16)*24;
    const c=frame.cells[i];
    ink.append(svg('rect',{x,y,width:9.2,height:22,fill:'#153706',opacity:.1}));
    if(c<16){
      let d='';
      for(let r=0;r<8;r++)for(let col=0;col<5;col++)
        if(frame.glyphs[(c%8)*8+r]&(16>>col))d+='M'+(x+col*1.8)+' '+(y+3+r*2)+'h1.7v1.9h-1.7z';
      ink.append(svg('path',{d,'data-custom':c%8}));
    }else if(c!==32){
      const char=c===223?'°':c===255?'█':c===126?'→':c===127?'←':String.fromCharCode(c);
      ink.append(svg('text',{x:x+4.6,y:y+16,'data-cell':i},char));
    }
    if(i===frame.cursor)ink.append(svg('rect',{x,y:y+(frame.blink?2:19),width:9.2,height:frame.blink?18:2}));
  }
  return image;
}

function oledImage({ram,on,full,invert,flipX,flipY,start,offset,contrast}){
  let path='';
  // Combine consecutive lit pixels into horizontal runs.
  if(on)for(let y=0;y<64;y++){
    const row=((flipY?63-y:y)+start-offset+64)%64;
    let left=-1;
    for(let x=0;x<=128;x++){
      const index=(row>>3)*128+(flipX?127-x:x);
      const lit=x<128&&((full||!!(ram[index]&(1<<(row&7))))!==invert);
      if(lit&&left<0)left=x;
      if(!lit&&left>=0){
        path+='M'+left+' '+y+'h'+(x-left)+'v1H'+left+'z';
        left=-1;
      }
    }
  }
  return svg('path',{'data-oled-image':'',d:path,fill:'#95eaff',opacity:.32+.68*contrast/255});
}

export function displayView(row,control,device,contrast){
  const {type,part,status}=control;
  const lcd=type==='lcd';
  const view=svg('svg',{viewBox:lcd?'0 0 172 50':'0 0 128 64',role:'img',
    'aria-label':lcd?'Pantalla LCD de 16 columnes i 2 files':'Pantalla OLED de 128 per 64 píxels',
    class:'display-view '+type});
  row.appendChild(view);
  let last,previous;
  control.draw=frame=>{
    const screen=part()?.querySelector('[data-display]');
    const intensity=lcd?contrast():1;
    const key=[frame.revision,frame.blink,intensity].join('/');
    if(key!==last||screen!==previous){
      last=key;
      previous=screen;
      const image=lcd?lcdImage(frame,device.backlight,intensity):oledImage(frame);
      view.replaceChildren(image);
      screen?.replaceChildren(image.cloneNode(true));
    }
    const message=!lcd&&frame.attempt!=null&&frame.attempt!==device.address&&!frame.revision?
      'Adreça incorrecta · Prova 0x3C':!frame.revision?'Esperant dades':
      !frame.on?'Pantalla apagada':!intensity?'Revisa el contrast':lcd?(device.pins.D0==null?'4 bits':'8 bits'):'0x3C';
    if(status.textContent!==message)status.textContent=message;
  };
  control.clear=()=>part()?.querySelector('[data-display]')?.replaceChildren();
}
