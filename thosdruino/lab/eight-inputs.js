const red='#e45443',black='#263952';
export function dip(tools,type,col){
  const {mount,pad}=tools;
  const pins=COMPS[type].pins;
  function hole(key,row){
    const i=pins.findIndex(p=>p.signal===key);
    return pad(i>=8,col+(i>=8?15-i:i),row??(i>=8?4:0));
  }
  mount(type,pins.map(p=>hole(p.signal)),270);
  return hole;
}

export function inputBank({wire,mount,pad},hole,top,bottom,offset=0){
  for(const upper of [true,false]){
    const keys=upper?top:bottom;
    for(let i=0;i<4;i++){
      const left=(upper?[0,6,20,26]:[1,5,21,25])[i];
      const signal=left+((i%2===0)===upper?3:0);
      const supply=2*left+3-signal;
      const row=upper?0:3;
      mount('button',[left,left+3].flatMap(x=>[pad(upper,x,row),pad(upper,x,row+1)]),0,{gateInput:keys[i].replace(/^D/,'E')});
      mount('resistor',[pad(true,signal,3),pad(false,signal,1)],90,{value:'10kΩ'});
      const supplyX=34+8*supply;
      wire(pad(upper,supply,2),'P'+(upper?0:2)+'_'+[1,7,17,22][i],red,
        [[supplyX,offset+(upper?80:185)]]);
      const groundX=34+8*signal+(i%2===0?-1:1)*(upper?-12:12);
      wire(pad(!upper,signal,2),'P'+(upper?3:1)+'_'+[2,5,18,21][i],black,
        [[groundX,offset+(upper?160:104)],[groundX,offset+(upper?187:78)]]);
      const y=offset+(upper?112:153)+(i%2?5:0);
      wire(pad(upper,signal,2),hole(keys[i],2),i%2?'#219675':'#3375c5',
        [[34+8*signal+(i<2?5:-5),y],[i<2?123:192,y]]);
    }
  }
}
