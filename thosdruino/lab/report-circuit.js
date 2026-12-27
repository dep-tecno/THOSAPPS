// Render a saved circuit without replacing the editor's SVG or changing its history.
export async function picture(circuit){
  const svg=s('svg',{}), drawing=s('g',{});
  svg.append(document.getElementById('defs').cloneNode(true),drawing);
  const old={};
  try {
    // Pin and mount helpers read the synchronous editor model.
    for(const key of ['boards','components','wires','texts']){
      old[key]=state[key];
      state[key]=structuredClone(circuit[key]);
    }
    for(const render of [renderBoards,renderComponents,renderWires,renderTexts]){
      const group=s('g',{});
      drawing.append(group);
      render(group);
    }
  } finally {Object.assign(state,old)}
  svg.querySelectorAll('.comp-rect,.pin-circle').forEach(el=>el.remove());
  svg.querySelectorAll('.pin-dot').forEach(el=>el.setAttribute('fill','#c09000'));
  drawing.lastChild.querySelectorAll('text').forEach(el=>el.setAttribute('fill','#102d43'));
  // Measure in an isolated tree so duplicate IDs cannot affect the live drawing.
  const host=document.createElement('div');
  host.style.cssText='position:fixed;visibility:hidden;left:-10000px;top:0';
  host.attachShadow({mode:'closed'}).append(svg);
  document.body.append(host);
  let b;
  try {b=drawing.getBBox()} finally {host.remove()}
  if(!b.width||!b.height)return null;
  const w=b.width+20,h=b.height+20,k=Math.min(1600/w,820/h,3);
  svg.setAttribute('viewBox',[b.x-10,b.y-10,w,h].join(' '));
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w*k);canvas.height=Math.ceil(h*k);
  svg.setAttribute('width',canvas.width);svg.setAttribute('height',canvas.height);
  const img=new Image();
  img.src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
  try {
    await img.decode();
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0);
    return canvas.toDataURL('image/jpeg',.94);
  } finally {URL.revokeObjectURL(img.src)}
}
