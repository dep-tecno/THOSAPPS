// Both weather projects drive the same DHT11 and one analogue probe.
export function climateControls(n,prefix,scenes,field,label){
  const get=id=>document.getElementById(id);
  const scene=get(prefix+'-scene'),row=get(prefix+'-scenes');
  const temp=get('temp'),rh=get('rh'),probe=get(field);
  const buttons=[];
  let offline=false,selected=-2;
  scene.hidden=false;
  row.replaceChildren();
  for(const sample of scenes){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=sample.name;
    button.title=sample.temp+' °C · Aire '+sample.rh+' % · '+label+' '+sample[field]+' %';
    button.onclick=()=>{
      temp.value=sample.temp;
      rh.value=sample.rh;
      probe.value=sample[field];
      probe.oninput();
      temp.oninput();
    };
    row.append(button);
    buttons.push(button);
  }
  if(n>=5){
    const fault=document.createElement('button');
    fault.type='button';
    fault.textContent='Avaria DHT11';
    fault.setAttribute('aria-pressed','false');
    fault.onclick=()=>{
      offline=!offline;
      fault.textContent=offline?'Reconnecta DHT11':'Avaria DHT11';
      fault.setAttribute('aria-pressed',String(offline));
      temp.oninput();
    };
    row.append(fault);
  }
  return {
    offline:()=>offline,
    choice:()=>offline?-1:selected,
    update(){
      const match=scenes.findIndex(s=>s.temp===Number(temp.value)&&s.rh===Number(rh.value)&&s[field]===Number(probe.value));
      selected=match<0?-2:match;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
    }
  };
}
