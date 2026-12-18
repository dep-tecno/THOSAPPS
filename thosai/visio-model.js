'use strict';
const ImageEngine=(()=>{
  const {fruits,hands}=VisionSamples;
  const images=new Map(),features=new Map();
  let embedding;
  function image(src){
    if(!images.has(src)){
      const img=new Image();img.src=src;
      images.set(src,img);
    }
    return images.get(src);
  }
  const ready=Promise.all(fruits.map(url=>image(url).decode()));
  function canvas(n=128){
    const c=document.createElement('canvas');c.width=c.height=n;return c;
  }
  function frame(source,n=128){
    const c=canvas(n),g=c.getContext('2d');
    const w=source.videoWidth||source.width,h=source.videoHeight||source.height,d=Math.min(w,h);
    g.fillStyle='white';g.fillRect(0,0,n,n);g.drawImage(source,(w-d)/2,(h-d)/2,d,d,0,0,n,n);return c;
  }
  function fruit(i,opts={}){
    const {background='#ffffff',x=0,y=0,scale=100,angle=0,light=100,contrast=100}=opts;
    const c=canvas(),g=c.getContext('2d');
    g.fillStyle=background;g.fillRect(0,0,128,128);
    g.translate(64+x,64+y);g.rotate(angle*Math.PI/180);
    const size=scale*1.04;
    g.filter='brightness('+light+'%) contrast('+contrast+'%)';
    if(background!=='#ffffff'){
      const cut=frame(image(fruits[i]),100),ctx=cut.getContext('2d'),d=ctx.getImageData(0,0,100,100);
      for(let j=0;j<d.data.length;j+=4)if(Math.min(d.data[j],d.data[j+1],d.data[j+2])>224)d.data[j+3]=0;
      ctx.putImageData(d,0,0);g.drawImage(cut,-size/2,-size/2,size,size);
    }else g.drawImage(image(fruits[i]),-size/2,-size/2,size,size);
    return c;
  }
  function shape(circle,color){
    const c=canvas(),g=c.getContext('2d');
    g.fillStyle='white';g.fillRect(0,0,128,128);g.fillStyle=color;
    if(circle){g.beginPath();g.arc(64,64,48,0,Math.PI*2);g.fill()}
    else g.fillRect(16,16,96,96);
    return c;
  }
  // Each cell is the arithmetic mean of the pixels in its rectangle.
  function cells(c,n=8){
    const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const out=new Float32Array(n*n*3),counts=new Uint32Array(n*n);
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      const i=Math.floor(y*n/c.height)*n+Math.floor(x*n/c.width),p=4*(y*c.width+x);
      counts[i]++;
      for(let j=0;j<3;j++)out[i*3+j]+=a[p+j];
    }
    return out.map((v,i)=>v/counts[Math.floor(i/3)]);
  }
  function grid(values,n=8){
    const c=canvas(n),g=c.getContext('2d'),d=g.createImageData(n,n);
    for(let i=0;i<n*n;i++){
      for(let j=0;j<3;j++)d.data[i*4+j]=values[i*3+j];
      d.data[4*i+3]=255;
    }
    g.putImageData(d,0,0);return c;
  }
  const mean=vectors=>vectors[0].map((_,i)=>vectors.reduce((a,v)=>a+v[i],0)/vectors.length);
  const patterns=groups=>groups.map(group=>mean(group.map(c=>cells(c))));
  function softmax(v){
    const max=Math.max(...v),exp=v.map(q=>Math.exp(q-max)),total=exp.reduce((a,b)=>a+b);
    return exp.map(q=>q/total);
  }
  function compare(c,models){
    const x=cells(c);
    const distances=models.map(m=>Math.sqrt(m.reduce((s,v,i)=>s+(v-x[i])**2,0)/x.length)/255);
    const scores=softmax(distances.map(d=>-14*d));
    return {winner:ML.winner(scores),scores,distances};
  }
  function difference(c,m){
    const x=cells(c),out=new Float32Array(x.length);
    for(let i=0;i<x.length;i+=3){
      const d=Math.hypot(m[i]-x[i],m[i+1]-x[i+1],m[i+2]-x[i+2])/Math.sqrt(3);
      out.set(d<40?[40,192,132]:d<90?[250,194,71]:[232,83,84],i);
    }
    return grid(out);
  }
  const src=id=>typeof id==='number'?(id<0?fruits[-1-id]:hands[Math.floor(id/42)][id%42]):id;
  async function load(){
    // The CPU backend also works offline on school computers without WebGL.
    await tf.setBackend('cpu');await tf.ready();
    const weights=Uint8Array.from(atob(VisionWeights.weights),c=>c.charCodeAt(0));
    return tf.loadLayersModel(tf.io.fromMemory({modelTopology:VisionWeights.modelTopology,weightSpecs:VisionWeights.weightSpecs,weightData:weights.buffer}));
  }
  async function vector(id){
    if(features.has(id))return features.get(id);
    const model=await (embedding??=load());
    let img=id;
    if(!(id instanceof HTMLCanvasElement)){
      img=new Image();img.src=src(id);await img.decode();img=frame(img);
    }
    const result=tf.tidy(()=>{
      const x=tf.browser.fromPixels(img,3).toFloat().div(127.5).sub(1).expandDims(0);
      const y=model.predict(x).flatten();
      return Float32Array.from(y.div(tf.maximum(y.norm(),1e-8)).dataSync());
    });
    if(typeof id==='number')features.set(id,result);
    return result;
  }
  const score=(features,w)=>softmax(w.map(row=>features.reduce((v,x,i)=>v+x*row[i],row[features.length])));
  async function train(groups,tick=()=>{}){
    const data=[],total=groups.flat().length;
    for(const [label,group] of groups.entries()){
      for(const id of group){
        if(tick(data.length,total)===false)return null;
        data.push({label,x:await vector(id)});
        if(data.length%3===0)await new Promise(r=>setTimeout(r,0));
      }
    }
    // Fit a new softmax layer by batch gradient descent, with equal weight per class.
    const weights=groups.map(()=>new Float32Array(data[0].x.length+1));
    for(let epoch=0;epoch<80;epoch++){
      const grad=weights.map(w=>new Float32Array(w.length));
      for(const {label,x} of data){
        const p=score(x,weights);
        for(let c=0;c<weights.length;c++){
          const err=(p[c]-Number(c===label))/(groups.length*groups[label].length),g=grad[c];
          for(let j=0;j<x.length;j++)g[j]+=err*x[j];
          g[x.length]+=err;
        }
      }
      weights.forEach((w,c)=>{for(let j=0;j<w.length;j++)w[j]-=1.6*grad[c][j]});
    }
    return weights;
  }
  async function classify(id,w){return score(await vector(id),w)}
  return {ready,fruit,shape,cells,grid,patterns,compare,difference,canvas,frame,train,classify,src};
})();
