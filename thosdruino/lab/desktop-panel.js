import {displayView} from './display-view.js?v=uno-20261216-50';

const steps={
  hello:[[22,50]],
  temp:[[22,50],[30,50],[17,50]],
  both:[[22,50],[28,50],[28,73]],
  recover:[[22,50],null,[19,64]],
  heat:[[22,50],[28,50],[27,50],null,[32,50]],
  humidity:[[22,50],[22,39],[22,40],[22,60],[22,61],null,[22,45]]
};

function expected(mode,scene){
  if(mode==='hello')return ['HOLA'];
  if(!scene)return ['ERROR'];
  const [t,h]=scene;
  if(mode==='humidity')return ['H '+h+' %',h<40?'SEC':h>60?'HUMIT':'OK'];
  const lines=['T '+t+' C'];
  if(mode==='heat')lines.push(t>=28?'CALOR':'NORMAL');
  else if(mode!=='temp')lines.push('H '+h+' %');
  return lines;
}

// SSD1306 pages store each column in groups of eight pixels. Compare every
// visible pixel, including the blank area after a shorter message or an error.
export function bitmap(lines,font){
  const ram=new Uint8Array(1024);
  lines.forEach((line,i)=>{
    for(let n=0;n<line.length;n++)for(let x=0;x<5;x++){
      const column=font[5*line.charCodeAt(n)+x];
      for(let y=0;y<8;y++)if(column&(1<<y)){
        const row=24*i+2*y,index=128*(row>>3)+12*n+2*x;
        ram[index]|=3<<(row%8);
        ram[index+1]=ram[index];
      }
    }
  });
  return ram;
}

export function desktopPanel(box,mode){
  const tests=steps[mode],hello=mode==='hello';
  const panel=document.createElement('div');
  panel.className='desktop-station';
  panel.innerHTML='<div class="desktop-screen"><small></small></div>'+
    '<div class="desktop-sensor">'+
    '<label>Temperatura <output></output><input type="range" min="0" max="50" value="22"></label>'+
    '<label>Humitat <output></output><input type="range" min="20" max="90" value="50"></label>'+
    '<button type="button" class="disconnect"></button></div>'+
    '<div class="desktop-check"><p role="status"></p><button type="button" hidden>Prova següent</button></div>';
  box.querySelector('.gpio-panel').append(panel);
  const get=sel=>panel.querySelector(sel);
  const screen=get('.desktop-screen'),status=get('p'),jump=get('.desktop-check button'),off=get('.disconnect');
  const [temp,rh]=panel.querySelectorAll('input');
  const [tLabel,hLabel]=panel.querySelectorAll('output');
  const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  const oledStatus=get('small');
  function labels(offline,stopped=false){
    temp.disabled=rh.disabled=offline||stopped||hello;
    off.disabled=stopped||hello;
    off.textContent=offline?'Reconnecta':'Desconnecta';
    text(tLabel,temp.value+' °C');
    text(hLabel,rh.value+' %');
  }
  function reset(){
    temp.value=22;
    rh.value=50;
    labels(false,true);
    jump.hidden=true;
    temp.oninput=rh.oninput=off.onclick=jump.onclick=null;
    text(status,'Escriu el programa i prem Simula.');
    text(oledStatus,'OLED · 128 × 64');
    get('svg')?.remove();
  }
  reset();
  function connect(free,worker,font){
    const sensor=free.devices.findIndex(d=>d.type==='dht11');
    const display=free.devices.findIndex(d=>d.type==='oled');
    if(sensor<0||display<0||free.issues.length)throw Error('Revisa el GPIO4 del DHT11, SDA, SCL, 3,3 V i GND.');
    const part=()=>document.getElementById('comp-'+free.devices[display].id);
    const view={type:'oled',status:oledStatus,part};
    displayView(screen,view,free.devices[display]);
    let step=0,offline=false,stable,verdict;
    const images=font&&tests.map(scene=>bitmap(expected(mode,scene),font));
    function change(){
      stable=undefined;
      labels(offline);
      worker.postMessage({control:{index:sensor,value:{temp:+temp.value,rh:+rh.value,offline}}});
    }
    labels(false);
    temp.oninput=rh.oninput=change;
    off.onclick=()=>{offline=!offline;change()};
    jump.onclick=()=>{
      const scene=tests[step];
      offline=!scene;
      if(scene)[temp.value,rh.value]=scene;
      change();
    };
    function check(frame,sample,cycles){
      const scene=tests[step];
      const positioned=scene?!offline&&+temp.value===scene[0]&&+rh.value===scene[1]:offline;
      jump.hidden=positioned;
      if(!positioned)return scene?'Prova '+scene[0]+' °C i '+scene[1]+' %.':'Desconnecta el sensor.';
      if(!frame.on)return frame.attempt!=null&&frame.attempt!==0x3c?'Revisa l’adreça 0x3C.':'Inicia la pantalla OLED.';
      if(!hello&&(!sample||(scene?sample.temp!==scene[0]||sample.rh!==scene[1]:!sample.offline)))
        return 'Esperant una lectura nova del DHT11…';
      if(!images)return 'Inclou la biblioteca Adafruit_SSD1306.h.';
      if(frame.full||frame.invert||frame.flipX||frame.flipY||frame.start!==frame.offset||
        !images[step].every((v,i)=>frame.ram[i]===v))
        return 'Revisa la pantalla. Cal veure '+expected(mode,scene).join(' / ')+'.';
      stable??=cycles;
      if(cycles-stable<3200000)return null;
      step++;
      if(step===tests.length)return true;
      return 'Prova correcta.';
    }
    return {
      connected:true,issues:[],get verdict(){return verdict},
      draw(frame,paths,mask,cycles){
        const pixels=frame.values[display];
        view.draw(pixels);
        if(verdict!==true){
          const result=check(pixels,frame.values[sensor],cycles);
          if(result!==null)stable=undefined;
          verdict=result??'Comprovant…';
          text(status,verdict===true?'✓ Prova superada':(step+1)+'/'+tests.length+' · '+verdict);
        }
        return {mask,pitch:0};
      },
      close(){view.clear();reset()}
    };
  }
  return {ready:()=>true,connect};
}
