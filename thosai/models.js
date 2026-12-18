'use strict';
const ML = (() => {
  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function dataset({example, count, noise, seed, split}) {
    const rand = random(seed);
    const jitter = () => (rand()+rand()+rand()-1.5);
    const points = [];
    for (let i=0; i<count; i++) {
      const c = i%2, t = rand(), a = t*Math.PI*2;
      let x,y;
      if (example === 'moons') {
        x = (c ? .5-Math.cos(a/2) : Math.cos(a/2)-.5)*2.65;
        y = (c ? .28-Math.sin(a/2) : Math.sin(a/2)-.28)*3.95;
      } else if (example === 'rings') {
        const r = (c ? 3.6 : 1.2) + .8*jitter();
        x = r*Math.cos(a); y = r*Math.sin(a);
      } else if (example === 'xor') {
        const sign = rand()<.5 ? -1 : 1;
        x = sign*(.55+3.45*t); y = sign*(c?-1:1)*(.55+3.45*rand());
      } else if (example === 'spiral') {
        const b = a*1.03 + c*Math.PI;
        x = (.55+3.7*t)*Math.cos(b); y = (.55+3.7*t)*Math.sin(b);
      } else if (example === 'groups') {
        x = (c?2:-2)+2*jitter(); y = (c?-1.9:1.9)+2*jitter();
      } else return [];
      points.push({x:x+.57*jitter(),y:y+.67*jitter(),c,
        test:Math.floor(i/2)%10 < split/10});
    }
    const train = points.filter(p=>!p.test);
    for(let i=0; i<Math.round(train.length*noise/100); i++) {
      const j = i+Math.floor(rand()*(train.length-i));
      [train[i],train[j]] = [train[j],train[i]];
      train[i].c = 1-train[i].c;
    }
    return points;
  }

  // Each row contains the incoming weights followed by the bias.
  function network(sizes, seed) {
    const rand = random(seed);
    return sizes.slice(1).map((out,l) => Array.from({length:out}, () =>
      Array.from({length:sizes[l]+1}, (_,i) => i===sizes[l] ? 0 :
        (2*rand()-1)*Math.sqrt(6/(sizes[l]+out)))));
  }
  const zeros = net => net.map(layer=>layer.map(row=>row.map(()=>0)));
  function forward(net,x,y) {
    const layers = [[x/5,y/5]];
    for(let l=0; l<net.length; l++) {
      const prev = layers[l], next = [];
      for(const row of net[l]) {
        let v = row[prev.length];
        for(let i=0; i<prev.length; i++) v += row[i]*prev[i];
        next.push(l===net.length-1 ? v : Math.tanh(v));
      }
      layers.push(next);
    }
    const out = layers.at(-1), max = Math.max(...out);
    let sum=0;
    for(let i=0;i<out.length;i++) sum += out[i] = Math.exp(out[i]-max);
    for(let i=0;i<out.length;i++) out[i]/=sum;
    return layers;
  }
  function epoch(model, train, rate) {
    const {net,velocity} = model;
    const g = zeros(net);
    for (const p of train) {
      const a = forward(net,p.x,p.y);
      let delta = a.at(-1);
      delta[p.c] -= 1;
      for(let l=net.length-1;l>=0;l--) {
        const prev = a[l], back = prev.map(()=>0);
        for(let j=0;j<delta.length;j++) {
          const row = g[l][j];
          for(let i=0;i<prev.length;i++) {
            row[i]+=delta[j]*prev[i];
            back[i]+=delta[j]*net[l][j][i];
          }
          row[prev.length]+=delta[j];
        }
        delta = back.map((v,i)=>v*(1-prev[i]**2));
      }
    }
    for (const [l,layer] of net.entries()) for(const [j,row] of layer.entries()) {
      for(let i=0;i<row.length;i++) {
        const v=velocity[l][j];
        v[i]=.82*v[i]-rate*g[l][j][i]/train.length;
        row[i]+=v[i];
      }
    }
  }

  function nearest(train, classes, k, x, y) {
    const best=[], votes=Array(classes).fill(0);
    for(const p of train) {
      const d=(x-p.x)**2+(y-p.y)**2;
      if(best.length===k && d>=best.at(-1).d) continue;
      let i=best.length;
      while(i>0 && d<best[i-1].d) i--;
      best.splice(i,0,{d,c:p.c});
      if(best.length>k) best.pop();
    }
    for(const p of best) votes[p.c]+=1/best.length;
    return votes;
  }
  const winner = a=>a.indexOf(Math.max(...a));
  function predict(s,x,y) {
    return s.method==='knn' ? nearest(s.model.train,s.classes,s.k,x,y) :
      forward(s.model.net,x,y).at(-1);
  }
  function measure(s) {
    const groups = [{n:0,hits:0,loss:0},{n:0,hits:0,loss:0}];
    for(const p of s.points) {
      const result = predict(s,p.x,p.y), group=groups[+p.test];
      group.hits+=Number(winner(result)===p.c);
      group.n++;
      group.loss-=Math.log(Math.max(result[p.c],1e-12));
    }
    return groups.map(g=>({acc:g.n ? g.hits/g.n : null,loss:g.n ? g.loss/g.n : null}));
  }
  function reset(s) {
    const hidden = s.method==='linear' ? [] : s.hidden;
    const net = network([2,...hidden,s.classes],s.seed+42);
    s.model={net,velocity:zeros(net),train:s.points.filter(p=>!p.test),steps:0,history:[]};
    if(s.method!=='knn') s.model.history.push(measure(s));
  }
  function advance(s,n=1) {
    const m=s.model;
    if(s.method==='knn') {
      m.steps=1;
      m.history=[measure(s)];
      return;
    }
    for(let i=0;i<n;i++) {
      epoch(m,m.train,s.rate);
      m.steps++;
      m.history.push(measure(s));
    }
  }
  function initial(neural=false) {
    const s = {example:'moons', count:160, noise:3, seed:7, split:20,
      method:'network', hidden:neural?[4,3]:[8,6], classes:2, rate:.25, k:5,
      speed:4, map:true, showTest:true, probe:null};
    s.points=dataset(s);
    reset(s);
    advance(s,neural?300:160);
    return s;
  }
  return {random,dataset,forward,zeros,initial,reset,measure,advance,predict,winner};
})();
if(typeof module!=='undefined') module.exports=ML;

