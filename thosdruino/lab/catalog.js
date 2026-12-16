// Group the existing teaching materials by what students do with the circuit.
import {firstSound} from './music.js';
const families=[
  [
    ['El semàfor','Del LED vermell al semàfor doble',['traffic-light','traffic-light']],
    ['Sons i melodies','Del primer so a la teva cançó',['buzzer']]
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
  let family=0, progress=[], expanded=-1;
  const tabs=[$('labs-one'),$('labs-two')];
  function render() {
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===family)));
    $('cards').replaceChildren();
    $('parts-panel').hidden=expanded<0;
    if(expanded>=0) {
      $('parts-heading').textContent=families[0][expanded][0]+' · Tria la part';
      Array.from($('catalog').children).forEach((button,j)=>button.hidden=(j>=firstSound)!==(expanded===1));
    }
    families[family].forEach(([name,description,parts],i)=>{
      const ready=family===0;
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
      const count=progress.filter(j=>(j>=firstSound)===(i===1)).length;
      status.textContent=ready ? count+' / '+(i===0?firstSound:$('stage').length-firstSound)+' parts superades' : 'Pròximament';
      card.append(image,title,detail,status);
      if(ready) {
        card.id=i===0?'traffic-card':'music-card';
        card.setAttribute('aria-controls','parts-panel');
        card.setAttribute('aria-expanded',String(expanded===i));
        card.onclick=()=>{
          expanded=expanded===i?-1:i;
          render();
          $(card.id).focus({preventScroll:true});
          if(expanded>=0)$('parts-panel').scrollIntoView({block:'nearest'});
        };
      }
      $('cards').append(card);
    });
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>{family=i;expanded=-1;render()});
  return count=>{
    $('families').hidden=count===null;
    $('book').classList.toggle('has-book',count!==null);
    if(count===null){family=0;expanded=-1;return}
    progress=count;
    render();
  };
}
