'use strict';
const TextModel=(()=>{
  const tokens=text=>text.toLocaleLowerCase('ca').match(/[\p{L}\p{M}\d’'·-]+|[^\s]/gu)||[];
  function probabilities({training,text,context,temp}){
    const corpus=tokens(training),current=tokens(text);
    for(let n=Math.min(context,current.length);n>=0;n--){
      const end=n?current.slice(-n):[],counts=new Map();
      for(let i=n;i<corpus.length;i++){
        if(end.every((word,k)=>corpus[i-n+k]===word))counts.set(corpus[i],(counts.get(corpus[i])||0)+1);
      }
      if(counts.size){
        const weights=[...counts].map(([word,c])=>[word,c**(1/temp),c]);
        const total=weights.reduce((sum,v)=>sum+v[1],0);
        return {end,choices:weights.map(([word,w,c])=>[word,w/total,c]).sort((a,b)=>b[1]-a[1])};
      }
    }
    return {end:[],choices:[]};
  }
  function sample(choices,pick=Math.random()){
    for(const [w,p] of choices){pick-=p;if(pick<0)return w}
    return choices.at(-1)?.[0];
  }
  const append=(text,word)=>text+(text&&!/^[.,?!:;]$/.test(word)?' ':'')+word;
  return {tokens,probabilities,sample,append};
})();
