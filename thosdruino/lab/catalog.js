// Group the existing teaching materials by what students do with the circuit.
import {familyOf,partsOf,challengeAt,unlocked} from './challenges.js?v=avr-81';
const families=[
  [
    ['El semàfor','Del LED vermell al semàfor doble',['traffic-light','traffic-light']],
    ['Sons i melodies','Del primer so a la teva cançó',['buzzer']],
    ['El polsador','Sis parts amb resistència externa o interna',['button','resistor']]
  ],
  [
    ['Ens comuniquem amb l’Arduino','Del primer missatge a les ordres on i off',['terminal']],
    ['Polsació i moviment','Polsador i detector de moviment PIR',['button','pir']],
    ['Llum i regulació','Lectures analògiques amb LDR i potenciòmetre',['ldr','pot']],
    ['Temperatura i humitat','Mesures ambientals amb DHT11',['dht11']],
    ['Distància','Mesura amb ultrasons',['hc-sr04']],
    ['L’hort intel·ligent','Humitat del sòl, pluja i reg',['yl-69','rain']],
    ['El món dels sons','Del micròfon a les picades de mans',['mic4','buzzer']],
    ['Moviment i equilibri','Inclinació, vibració i avisos',['ky020','ky002']],
    ['Obstacles i línies','Detecció per infrarojos i seguiment de línia',['ky032','line-ir']],
    ['Detecció ambiental','Lectures i avisos amb MQ-2 i KY-026',['mq2','flame-ir']],
    ['Comandament a distància','Llegeix codis NEC amb el KY-022 i controla el semàfor amb tres tecles.',['ky022','traffic-light']]
  ],
  [
    ['El servomotor','Posició i moviment amb l’SG90',['servo','pot']],
    ['El motor de corrent continu','Gir, aturada i PWM amb el L298N virtual',['motor','l298n']],
    ['L’aparcament automàtic','Ultrasons, barrera i places lliures',['hc-sr04','servo','traffic-light']],
    ['El tendal automàtic','Llum, pluja i control manual de l’ombra',['ldr','rain','servo']],
    ['La porta temporitzada','Moviment i obertura sense pauses amb millis()',['pir','servo','traffic-light']],
    ['L’escàner d’ultrasons','Funcions amb paràmetres i cerca d’obstacles',['servo','hc-sr04']],
    ['El braç amb memòria','Llistes, gravació i reproducció de moviments',['servo','pot','button']],
    ['La caixa amb combinació','Estats, xifres i control del pestell',['pot','button','servo','traffic-light']],
    ['El reg automàtic','Realimentació amb la sonda de terra i una vàlvula',['yl-69','rain','servo']],
    ['El classificador de peces','Una peça per pulsació i recompte per lots',['line-ir','button','servo']],
    ['El mesurador de reflexos','Temps de reacció, sortides falses i rècord personal',['button','traffic-light','servo']],
    ['El pont llevadís','Coordinació del trànsit per carretera i pel canal',['hc-sr04','button','traffic-light','servo','buzzer']]
  ],
  [
    ['L’hivernacle intel·ligent','Controla la ventilació i avisa quan cal regar. Posa el projecte a prova amb cinc escenaris i una avaria.',['dht11','yl-69','traffic-light','servo']],
    ['La casa domòtica','Automatitza el llum del passadís i la persiana. Prova què passa quan surts de casa.',['ldr','pir','button','traffic-light','servo']],
    ['L’alarma del museu','Protegeix una peça del museu. Detecta qui s’hi acosta massa i recorda l’avís fins que el vigilant el resolgui.',['hc-sr04','traffic-light','buzzer','button']],
    ['L’estació meteorològica','Registra la temperatura, la humitat i la pluja. Dibuixa una gràfica i descobreix si la temperatura puja o baixa.',['dht11','rain','traffic-light']],
    ['El robot seguidor de línia','Coordina dues rodes i un lector KY-033. Segueix les corbes i atura’t a la meta.',['line-ir','l298n2','motor','motor']],
    ['El robot esquivaobstacles','Explora el recinte amb ultrasons. Mesura, frena i tria cap on girar.',['hc-sr04','l298n2','motor','motor']],
    ['El robot repartidor','Envia encàrrecs pel monitor sèrie. Compta les parades i frena si trobes una caixa al passadís.',['line-ir','hc-sr04','l298n2','motor']],
    ['El robot escorta','Segueix un carro a 20 cm. Regula la velocitat i frena si perds l’eco.',['hc-sr04','l298n2','motor','motor']],
    ['El robot programable','Desa i corregeix ordres. Guia el robot per la quadrícula i troba una ruta alternativa.',['hc-sr04','l298n2','motor','motor']],
    ['El robot explorador','Mesura els dos camins i tria la sortida. Resol dues pistes amb el mateix programa.',['hc-sr04','l298n2','motor','motor']]
  ],
  [
    ['Les portes lògiques','Prediu la sortida, prova els polsadors i comprova les taules de veritat d’AND, OR i NOT.',['button','74hc08','led']],
    ['Lògica combinacional','Compara NAND, NOR i XOR. Suma dos bits i descobreix com es representa el transport.',['74hc86','74hc08','led-red','led-green']],
    ['Dibuixem xifres','Encén els segments del 5161AS, descobreix els patrons binaris i programa un comptador.',['5161as','resistor','button']],
    ['Codifiquem i descodifiquem','Descobreix quin polsador té prioritat i com pots retenir una xifra al visualitzador.',['74hc148','cd4511','5161as']],
    ['Més pins amb menys cables','Envia vuit bits als LED i llegeix vuit polsadors amb dos registres de desplaçament.',['74hc595','led-red','74hc165','button']],
    ['El rellotge del circuit','Mesura els polsos del NE555, canvia el ritme i fes avançar deu LED amb el CD4017.',['ne555','cap-elec','cd4017','led-red']],
    ['De volts a bits i de bits a volts','Converteix la tensió d’un potenciòmetre en un nombre i genera una tensió nova amb SPI.',['pot','mcp3008','mcp4921']],
    ['Un bit de memòria','Desa un bit al 74HC74 i observa què canvia quan puja el senyal de rellotge.',['74hc74','led-green','led-red','button']],
    ['Triem una entrada','Tria un dels vuit polsadors amb tres bits i explora els canals del multiplexor 74HC151.',['button','74hc151','led-green']],
    ['Quan se supera el llindar','Ajusta el límit de llum amb un potenciòmetre i compara dues tensions amb l’LM393.',['ldr','pot','lm393','led-green']]
  ],
  [
    ['Del pin de l’Uno al GPIO','Programa un LED i un polsador a 3,3 V. Fes que cada pulsació canviï el LED una sola vegada.',['esp32','button','led-red']],
    ['Llum a mida','Gira el potenciòmetre i regula el LED. Passa de la lectura de 12 bits al control de la brillantor amb PWM.',['esp32','pot','led-red']],
    ['Estació de sobretaula','Mostra la temperatura i la humitat del DHT11 a la pantalla OLED. Avisa si el sensor no respon.',['esp32','dht11','oled']],
    ['Un registre de mesures','Pren una mostra cada dos segons, conserva els extrems i consulta les últimes lectures pel monitor sèrie.',['esp32','dht11','terminal']],
    ['Dues plaques es parlen','Envia ordres amb ESP-NOW, controla un LED a distància i detecta quan falta la resposta.',['esp32','esp32','led-red']],
    ['Un comandament de proximitat','Connecta un mòbil virtual per Bluetooth LE. Controla el LED i consulta el seu estat després de reconnectar.',['esp32','led-red']],
    ['Xarxa local de pràctiques','Crea una xarxa Wi-Fi entre dues ESP32, envia mesures del DHT11 i detecta paquets repetits.',['esp32','esp32','dht11']],
    ['Mesurar i dormir','Desperta l’ESP32 amb un temporitzador. Compara quantes mostres del DHT11 obtens si canvies el temps de repòs.',['esp32','dht11']]
  ],[
    ['Estacions d’aula','Connecta la finestra i la porta a una central per Wi-Fi. Mostra les dues temperatures i la mitjana a la pantalla OLED.',['dht11','esp32','oled','dht11']],
    ['Hivernacle autònom','Mesura la humitat del sòl i decideix quan cal regar. Posa a prova el control local quan es talla el Wi-Fi.',['esp32','yl-69','led-green','esp32']],
    ['Bústia d’avisos','Envia un avís quan el PIR detecti moviment. Confirma la recepció i recupera els avisos quan torni l’enllaç.',['pir','esp32','led-red','esp32']],
    ['Edifici connectat','Publica l’ocupació de les sales per MQTT. Tria quins temes rep la central i detecta quan falta una lectura.',['button','esp32','button','esp32']],
    ['Vehicle amb comandament','Envia ordres per ESP-NOW i rep la distància. Atura les rodes si hi ha un obstacle o es perd l’enllaç.',['esp32','motor','hc-sr04','esp32']]
  ]
];

function drawing(type) {
  if(type==='esp32'){
    const svg=s('svg',{'aria-hidden':'true',viewBox:'0 0 130 220'});
    BOARDS.esp32.render(svg);
    return svg;
  }
  if(type==='terminal'){
    return s('svg',{'aria-hidden':'true',viewBox:'0 0 136 80'},[
      s('rect',{x:3,y:7,width:130,height:66,rx:7,fill:'#091421',stroke:'#76c3db','stroke-width':2}),
      s('path',{d:'M4 23H132',stroke:'#43637c'}),
      ...['#fa9385','#ffdb84','#6cdbbc'].map((fill,i)=>s('circle',{cx:13+i*9,cy:15,r:2.5,fill})),
      s('text',{x:14,y:44,fill:'#72ebce','font-size':14,'font-family':'monospace'},'Hola, classe!'),
      s('path',{d:'M15 54L21 59L15 64M26 64H35',stroke:'#76c3db','stroke-width':2,fill:'none'})
    ]);
  }
  const part=COMPS[type];
  const top=part.artTop||0;
  const svg=s('svg',{'aria-hidden':'true',viewBox:[-3,top-3,part.w+6,part.h-top+6].join(' ')});
  const group=s('g',{});
  part.render(group,{type},part.pins);
  svg.append(group);
  return svg;
}

const $=id=>document.getElementById(id);
const groups=[[0,1,2],[3,4,5,6,7,8,9,10,11,12,58],[13,14,15,16,17,18,19,20,21,22,23,24],[25,26,27,28,29,30,31,32,33,34],[35,36,37,38,39,40,41,42,43,44],[45,46,47,48,49,50,51,52],[53,54,55,56,57]];
export const reportCards=groups.flatMap((list,lab)=>list.map((group,index)=>({lab,group,title:families[lab][index][0]})));
export function catalog() {
  let family=0, progress=[], expanded=-1;
  const tabs=[$('labs-one'),$('labs-two'),$('labs-three'),$('labs-four'),$('labs-five'),$('labs-six'),$('labs-seven')];
  // Pending cards do not occupy a group in the saved notebook.
  function render() {
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===family)));
    $('cards').replaceChildren();
    $('parts-panel').hidden=expanded<0;
    if(expanded>=0) {
      $('parts-heading').textContent=families[family][expanded][0]+' · Tria una activitat';
      const first=Array.from($('stage').options).findIndex((_,j)=>challengeAt(j)&&familyOf(j)===groups[family][expanded]);
      $('challenge-note').textContent=unlocked(first,progress)?
        '★ Reptes finals · Programa des de zero, sense exemple.':
        '🔒 Supera totes les parts per obrir els dos reptes finals.';
      Array.from($('catalog').children).forEach((button,j)=>button.hidden=familyOf(j)!==groups[family][expanded]);
    }
    families[family].forEach(([name,description,parts],i)=>{
      const group=groups[family][i];
      const ready=group!=null;
      const card=document.createElement('button');
      card.type='button';
      card.disabled=!ready;
      const image=document.createElement('span');
      image.className='card-art';
      image.append(...parts.map(drawing));
      const title=document.createElement('strong');
      title.textContent=(family===3||family===6?'Projecte '+String(i+1).padStart(2,'0')+' · ':'')+name;
      const detail=document.createElement('span');
      detail.textContent=description;
      const status=document.createElement('small');
      const done=progress.filter(j=>familyOf(j)===group);
      const finals=done.filter(challengeAt).length;
      status.textContent=ready ? (done.length-finals)+' / '+partsOf(group).length+' parts · '+finals+' / 2 reptes' : 'Pròximament';
      card.append(image,title,detail,status);
      if(ready) {
        card.id=['traffic-card','music-card','button-card','serial-card','motion-card','analog-card','weather-card','distance-card','garden-card','mic-card','balance-card','ir-card','env-card','servo-card','motor-card','parking-card','awning-card','door-card','scan-card','arm-card','box-card','irrigation-card','sorter-card','reflex-card','lift-card','house-card','home-card','museum-card','station-card','linebot-card','sonarbot-card','delivery-card','escort-card','route-card','explorer-card','gates-card','combination-card','digit-card','coding-card','shift-card','clock-card','conversion-card','memory-card','mux-card','comparator-card','gpio-card','dimmer-card','desktop-card','logger-card','pair-card','ble-card','wifi-card','sleep-card','classroom-card','grow-card','inbox-card','mqtt-card','vehicle-card','remote-card'][group];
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
  let previous;
  return (count,current)=>{
    $('families').hidden=count===null;
    $('book').classList.toggle('has-book',count!==null);
    if(count===null){family=0;expanded=-1;previous=undefined;return}
    if(previous!==current){
      const tab=groups.findIndex(list=>list.includes(familyOf(current)));
      if(family!==tab){family=tab;expanded=-1}
      previous=current;
    }
    progress=count;
    render();
  };
}
