// Group the existing teaching materials by what students do with the circuit.
const families=[
  [
    ['El semàfor','Del LED vermell al semàfor doble',['traffic-light','traffic-light']],
    ['El brunzidor','Dels primers sons a una melodia',['buzzer']]
  ],
  [
    ['Polsació i moviment','Polsador i detector de moviment PIR',['button','pir']],
    ['Llum i regulació','Lectures analògiques amb LDR i potenciòmetre',['ldr','pot']],
    ['Temperatura i humitat','Mesures ambientals amb DHT11',['dht11']],
    ['Distància','Mesura amb ultrasons',['hc-sr04']],
    ['Comandament a distància','Lectura de codis infrarojos',['ky022']],
    ['Port sèrie','Control del LED amb ordres des del teclat',['led']]
  ]
];

function drawing(type) {
  const part=COMPS[type];
  const top=part.artTop||0;
  const svg=s('svg',{'aria-hidden':'true',viewBox:[-3,top-3,part.w+6,part.h-top+6].join(' ')});
  const group=s('g',{});
  part.render(group,{type},part.pins);
  svg.append(group);
  return svg;
}

const $=id=>document.getElementById(id);
export function catalog() {
  let family=0, progress=0, expanded=false;
  const tabs=[$('labs-one'),$('labs-two')];
  function render() {
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===family)));
    $('cards').replaceChildren();
    $('parts-panel').hidden=!expanded;
    families[family].forEach(([name,description,parts],i)=>{
      const ready=family===0 && i===0;
      const card=document.createElement('button');
      card.type='button';
      card.disabled=!ready;
      const image=document.createElement('span');
      image.className='card-art';
      image.append(...parts.map(drawing));
      const title=document.createElement('strong');
      title.textContent=name;
      const detail=document.createElement('span');
      detail.textContent=description;
      const status=document.createElement('small');
      status.textContent=ready ? progress+' / '+$('stage').length+' parts superades' : 'Pròximament';
      card.append(image,title,detail,status);
      if(ready) {
        card.id='traffic-card';
        card.setAttribute('aria-controls','parts-panel');
        card.setAttribute('aria-expanded',String(expanded));
        card.onclick=()=>{
          expanded=!expanded;
          $('parts-panel').hidden=!expanded;
          card.setAttribute('aria-expanded',String(expanded));
          if(expanded)$('parts-panel').scrollIntoView({block:'nearest'});
        };
      }
      $('cards').append(card);
    });
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>{family=i;expanded=false;render()});
  return count=>{
    $('families').hidden=count===null;
    $('book').classList.toggle('has-book',count!==null);
    if(count===null){family=0;expanded=false;return}
    progress=count;
    render();
  };
}
