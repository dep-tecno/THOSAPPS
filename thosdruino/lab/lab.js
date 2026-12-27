import {remoteParts,remoteFinals,remoteCode} from './remote.js?v=avr-81';
import {remotePanel} from './remote-panel.js?v=avr-81';
import {vehicleParts,vehicleFinals,vehicleCode} from './vehicle.js?v=avr-79';
import {mqttParts,mqttFinals,mqttCode} from './mqtt.js?v=avr-79';
import {inboxParts,inboxFinals,inboxCode} from './inbox.js?v=avr-79';
import {growParts,growFinals,growCode} from './grow.js?v=avr-76';
import {classroomParts,classroomFinals,classroomCode} from './classroom.js?v=avr-75';
import {sleepParts,sleepFinals,sleepCode} from './sleep.js?v=avr-74';
import {wifiParts,wifiFinals,wifiCode} from './wifi.js?v=avr-73';
import {bleParts,bleFinals,bleCode} from './ble.js?v=avr-72';
import {pairParts,pairFinals,pairCode} from './pair.js?v=avr-71';
import {loggerParts,loggerFinals,loggerCode} from './logger.js?v=avr-70';
import {desktopParts,desktopFinals,desktopCode} from './desktop-station.js?v=avr-69';
import {dimmerParts,dimmerFinals,dimmerCode} from './dimmer.js?v=avr-68';
import {gpioParts,gpioFinals,gpioCode} from './gpio.js?v=avr-79';
import {gpioPanel} from './gpio-panel.js?v=avr-80';
import {comparatorParts,comparatorFinals,comparatorCode} from './comparator.js?v=avr-65';
import {comparatorPanel} from './comparator-panel.js?v=avr-65';
import {muxParts,muxFinals,muxCode} from './mux.js?v=avr-64';
import {muxPanel} from './mux-panel.js?v=avr-64';
import {memoryParts,memoryFinals,memoryCode} from './memory.js?v=avr-63';
import {memoryPanel} from './memory-panel.js?v=avr-63';
import {conversionParts,conversionFinals,conversionCode} from './conversion.js?v=avr-62';
import {conversionPanel} from './conversion-panel.js?v=avr-62';
import {clockParts,clockFinals,clockCode} from './clock.js?v=avr-61';
import {clockPanel} from './clock-panel.js?v=avr-63';
import {shiftParts,shiftFinals,shiftCode} from './shift.js?v=avr-64';
import {shiftPanel} from './shift-panel.js?v=avr-64';
import {codingParts,codingFinals,codingCode} from './coding.js?v=avr-59';
import {codingPanel} from './coding-panel.js?v=avr-59';
import {digitParts,digitFinals,digitCode} from './digits.js?v=avr-58';
import {digitPanel} from './digit-panel.js?v=avr-58';
import {gateParts,gateFinals,combinationParts,combinationFinals,gateCode} from './gates.js?v=avr-58';
import {truthTable} from './truth-table.js?v=avr-57';
import {prepareHints} from './hints.js?v=avr-81';
import {serialLessons,firstSerial,serialCode,checkSerial} from './serial-lessons.js?v=uno-20261216-35';
import {switches,firstButton,buttonCode,checkButtons} from './buttons.js?v=uno-20261216-35';
import {bindInputs} from './press.js?v=uno-20261216-35';
import {music,firstSound,soundCode,checkMusic} from './music.js?v=uno-20261216-35';
import {play,enableSound,describe} from './audio.js?v=uno-20261216-4';
import {feedback} from './feedback.js?v=uno-20261216-9';
import {serialMonitor} from './monitor.js?v=avr-82';
import {codeDivider} from './divider.js';
import {navigation} from './navigation.js';
import {notebook} from './book.js?v=avr-82';
import {freeControls} from './free-controls.js?v=avr-65';
import {targetFor} from './targets.js?v=avr-53';
import {uno,isGpioBoard,selectedBoard,lamps,freeCircuit} from './circuit.js?v=avr-81';
import {decodeHex,upload} from './uno.js?v=avr-53';

const $=id=>document.getElementById(id);
const dialog=$('lab'), editor=$('sketch'), stage=$('stage');
music.forEach((lesson,i)=>stage.add(new Option('2.'+(i+1)+' · '+lesson.name)));
switches.forEach(lesson=>stage.add(new Option(lesson.name)));
serialLessons.forEach((lesson,i)=>stage.add(new Option('1.'+(i+1)+' · '+lesson.name)));
import {explorerParts,explorerFinals,checkExplorer} from './explorer.js?v=uno-20261216-42';
import {routeParts,routeFinals,checkRoute} from './route.js?v=uno-20261216-42';
import {escortParts,escortFinals,checkEscort} from './escort.js?v=uno-20261216-42';
import {deliveryParts,deliveryFinals,checkDelivery} from './delivery.js?v=uno-20261216-42';
import {lineParts,lineFinals,sonarParts,sonarFinals,robotCode,checkRobot,robotDisplay} from './robots.js?v=uno-20261216-42';
import {stationParts,stationFinals,stationCode,checkStation,stationDisplay} from './station.js?v=uno-20261216-37';
import {museumParts,museumFinals,museumCode,checkMuseum,museumDisplay} from './museum.js?v=uno-20261216-36';
import {homeParts,homeFinals,homeCode,checkHome,homeDisplay} from './home.js?v=uno-20261216-35';
import {houseParts,houseFinals,houseCode,checkHouse,houseDisplay,houseScenes} from './greenhouse.js?v=uno-20261216-37';
import {liftParts,liftFinals,liftCode,checkLift,liftDisplay} from './lift.js?v=uno-20261216-35';
import {reflexParts,reflexFinals,reflexCode,checkReflex,reflexDisplay} from './reflex.js?v=uno-20261216-35';
import {sorterParts,sorterFinals,sorterCode,checkSorter,sorterDisplay} from './sorter.js?v=uno-20261216-35';
import {irrigationParts,irrigationFinals,irrigationCode,checkIrrigation,irrigationDisplay} from './irrigation.js?v=uno-20261216-35';
import {boxParts,boxFinals,boxCode,checkBox,boxDisplay,dialDigit} from './box.js?v=uno-20261216-35';
import {armParts,armFinals,armCode,checkArm,armDisplay,dialAngle} from './arm.js?v=uno-20261216-35';
import {scanParts,scanFinals,scanCode,checkScan,scanDisplay} from './scan.js?v=uno-20261216-35';
import {doorParts,doorFinals,doorCode,checkDoor,doorDisplay} from './door.js?v=uno-20261216-35';
import {awningParts,awningFinals,awningCode,checkAwning,lightValue,rainValue} from './awning.js?v=uno-20261216-35';
import {parkingParts,parkingFinals,parkingCode,checkParking} from './parking.js?v=uno-20261216-35';
import {motorParts,motorFinals,motorCode,checkMotor} from './motor.js?v=uno-20261216-35';
import {servoParts,servoFinals,servoCode,checkServo} from './servo.js?v=uno-20261216-35';
import {environment,environmentFinals,environmentCode,checkEnvironment} from './environment.js?v=uno-20261216-35';
import {infrared,infraredFinals,infraredCode,checkInfrared} from './infrared.js?v=uno-20261216-35';
import {balance,balanceFinals,balanceCode,checkBalance} from './balance.js?v=uno-20261216-35';
import {sounds,soundFinals,soundLessonCode,checkMic} from './mic-lessons.js?v=uno-20261216-35';
import {garden,gardenFinals,gardenCode,gardenValues,checkGarden} from './garden.js?v=uno-20261216-35';
import {distances,distanceFinals,distanceCode,checkDistance} from './distance.js?v=uno-20261216-35';
import {weather,weatherFinals,weatherCode,checkWeather} from './weather.js?v=uno-20261216-35';
import {analog,lightFinals,analogCode,voltage,checkAnalog} from './analog.js?v=uno-20261216-35';
import {motion,finals,motionCode,checkMotion} from "./motion.js?v=uno-20261216-35";
import {firstGpio,firstBle,firstSleep,sensorAt,challengeAt,challenges,familyOf} from './challenges.js?v=avr-81';
challenges.forEach((task,i)=>stage.add(new Option('★ Repte '+(1+i%2)+' · '+task.name)));
motion.forEach((task,i)=>stage.add(new Option('2.'+(i+1)+' · '+task.name)));
finals.forEach((task,i)=>stage.add(new Option('★ Repte '+(1+i)+' · '+task.name)));
const sensor=()=>guided()?sensorAt(stage.selectedIndex):undefined;
analog.forEach((task,i)=>stage.add(new Option('3.'+(i+1)+' · '+task.name)));
lightFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
weather.forEach((task,i)=>stage.add(new Option('4.'+(i+1)+' · '+task.name)));
weatherFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
distances.forEach((task,i)=>stage.add(new Option('5.'+(i+1)+' · '+task.name)));
distanceFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
garden.forEach((task,i)=>stage.add(new Option('6.'+(i+1)+' · '+task.name)));
gardenFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
sounds.forEach((task,i)=>stage.add(new Option('7.'+(i+1)+' · '+task.name)));
soundFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
balance.forEach((task,i)=>stage.add(new Option('8.'+(i+1)+' · '+task.name)));
balanceFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
infrared.forEach((task,i)=>stage.add(new Option('9.'+(i+1)+' · '+task.name)));
infraredFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
environment.forEach((task,i)=>stage.add(new Option('10.'+(i+1)+' · '+task.name)));
environmentFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
servoParts.forEach((task,i)=>stage.add(new Option('1.'+(i+1)+' · '+task.name)));
servoFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
motorParts.forEach((task,i)=>stage.add(new Option('2.'+(i+1)+' · '+task.name)));
motorFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
parkingParts.forEach((task,i)=>stage.add(new Option('3.'+(i+1)+' · '+task.name)));
parkingFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
awningParts.forEach((task,i)=>stage.add(new Option('4.'+(i+1)+' · '+task.name)));
awningFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
doorParts.forEach((task,i)=>stage.add(new Option('5.'+(i+1)+' · '+task.name)));
doorFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
scanParts.forEach((task,i)=>stage.add(new Option('6.'+(i+1)+' · '+task.name)));
scanFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
armParts.forEach((task,i)=>stage.add(new Option('7.'+(i+1)+' · '+task.name)));
armFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
boxParts.forEach((task,i)=>stage.add(new Option('8.'+(i+1)+' · '+task.name)));
boxFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
irrigationParts.forEach((task,i)=>stage.add(new Option('9.'+(i+1)+' · '+task.name)));
irrigationFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
sorterParts.forEach((task,i)=>stage.add(new Option('10.'+(i+1)+' · '+task.name)));
sorterFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
reflexParts.forEach((task,i)=>stage.add(new Option('11.'+(i+1)+' · '+task.name)));
reflexFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
liftParts.forEach((task,i)=>stage.add(new Option('12.'+(i+1)+' · '+task.name)));
liftFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
houseParts.forEach((task,i)=>stage.add(new Option('1.'+(i+1)+' · '+task.name)));
houseFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
homeParts.forEach((task,i)=>stage.add(new Option('2.'+(i+1)+' · '+task.name)));
homeFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
museumParts.forEach((task,i)=>stage.add(new Option('3.'+(i+1)+' · '+task.name)));
museumFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
stationParts.forEach((task,i)=>stage.add(new Option('4.'+(i+1)+' · '+task.name)));
stationFinals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
for(const [number,lessons,finals] of [[5,lineParts,lineFinals],[6,sonarParts,sonarFinals],[7,deliveryParts,deliveryFinals],[8,escortParts,escortFinals],[9,routeParts,routeFinals],[10,explorerParts,explorerFinals],[1,gateParts,gateFinals],[2,combinationParts,combinationFinals],[3,digitParts,digitFinals],[4,codingParts,codingFinals],[5,shiftParts,shiftFinals],[6,clockParts,clockFinals],[7,conversionParts,conversionFinals],[8,memoryParts,memoryFinals],[9,muxParts,muxFinals],[10,comparatorParts,comparatorFinals],[1,gpioParts,gpioFinals],[2,dimmerParts,dimmerFinals],[3,desktopParts,desktopFinals],[4,loggerParts,loggerFinals],[5,pairParts,pairFinals],[6,bleParts,bleFinals],[7,wifiParts,wifiFinals],[8,sleepParts,sleepFinals],[1,classroomParts,classroomFinals],[2,growParts,growFinals],[3,inboxParts,inboxFinals],[4,mqttParts,mqttFinals],[5,vehicleParts,vehicleFinals],[11,remoteParts,remoteFinals]]){
  lessons.forEach((task,i)=>stage.add(new Option(number+'.'+(i+1)+' · '+task.name)));
  finals.forEach((task,i)=>stage.add(new Option('★ Repte '+(i+1)+' · '+task.name)));
}
const challenge=()=>guided()?challengeAt(stage.selectedIndex):undefined;
const serialPart=()=>sensor()??challenge()?.serial??(guided() && serialLessons[stage.selectedIndex-firstSerial]);
const musical=()=>guided() && familyOf(stage.selectedIndex)===1;
const buttonLesson=()=>challenge()?.button??(guided() && switches[stage.selectedIndex-firstButton]);
const parts=[
  ['R','Fes parpellejar el vermell. Canvia els dos temps de 500 a 1000 ms. Què observes?', [['R',500],['',500]]],
  ['RG','Alterna el vermell i el verd cada segon. Quan un s’encén, l’altre s’apaga.', [['R',1000],['G',1000]]],
  ['RGY','Fes que els tres LEDs s’encenguin i s’apaguin alhora cada mig segon.', [['RGY',500],['',500]]],
  ['RYG','Programa un cicle de semàfor. Vermell durant 3 s, verd durant 3 s i groc durant 1 s.', [['R',3000],['G',3000],['Y',1000]]],
  ['RYGPV','Esquerra · vianants. Dreta · cotxes. Els vianants passen 3 s amb els cotxes en vermell. Després, els cotxes tenen 3 s de verd i 1 s de groc.', [['RV',3000],['GP',3000],['YP',1000]]]
];
const names={R:'vermell',Y:'groc',G:'verd',P:'vermellV',V:'verdV'}, pins={R:2,Y:3,G:4,P:6,V:7};
function starter(explain=false) {
  if(challenge())return "";
  if(sensor()?.sleep)return sleepCode(sensor(),explain);
  if(sensor()?.remote)return remoteCode(sensor(),explain);
  if(sensor()?.vehicle)return vehicleCode(sensor(),pairSide,explain);
  if(sensor()?.mqtt)return mqttCode(sensor(),pairSide,explain);
  if(sensor()?.inbox)return inboxCode(sensor(),pairSide,explain);
  if(sensor()?.grow)return growCode(sensor(),pairSide,explain);
  if(sensor()?.iot)return classroomCode(sensor(),pairSide,explain);
  if(sensor()?.wifi)return wifiCode(sensor(),pairSide,explain);
  if(sensor()?.ble)return bleCode(sensor(),explain);
  if(sensor()?.pair)return pairCode(sensor(),pairSide,explain);
  if(sensor()?.logger)return loggerCode(sensor(),explain);
  if(sensor()?.desktop)return desktopCode(sensor(),explain);
  if(sensor()?.dimmer)return dimmerCode(sensor(),explain);
  if(sensor()?.gpioLab)return gpioCode(sensor(),explain);
  if(sensor()?.comparatorLab)return comparatorCode(sensor(),explain);
  if(sensor()?.muxLab)return muxCode(sensor(),explain);
  if(sensor()?.memoryLab)return memoryCode(sensor(),explain);
  if(sensor()?.conversionLab)return conversionCode(sensor(),explain);
  if(sensor()?.clockLab)return clockCode(sensor(),explain);
  if(sensor()?.shiftLab)return shiftCode(sensor(),explain);
  if(sensor()?.coding)return codingCode(sensor(),explain);
  if(sensor()?.digit)return digitCode(sensor(),explain);
  if(sensor()?.gates)return gateCode(sensor(),explain);
  if(sensor()?.robot)return robotCode(sensor(),explain);
  if(sensor()?.station)return stationCode(sensor(),explain);
  if(sensor()?.museum)return museumCode(sensor(),explain);
  if(sensor()?.home)return homeCode(sensor(),explain);
  if(sensor()?.house)return houseCode(sensor(),explain);
  if(sensor()?.lift)return liftCode(sensor(),explain);
  if(sensor()?.reflex)return reflexCode(sensor(),explain);
  if(sensor()?.sorter)return sorterCode(sensor(),explain);
  if(sensor()?.irrigation)return irrigationCode(sensor(),explain);
  if(sensor()?.box)return boxCode(sensor(),explain);
  if(sensor()?.arm)return armCode(sensor(),explain);
  if(sensor()?.scan)return scanCode(sensor(),explain);
  if(sensor()?.door)return doorCode(sensor(),explain);
  if(sensor()?.awning)return awningCode(sensor(),explain);
  if(sensor()?.parking)return parkingCode(sensor(),explain);
  if(sensor()?.motor)return motorCode(sensor(),explain);
  if(sensor()?.servo)return servoCode(sensor(),explain);
  if(sensor()?.environment)return environmentCode(sensor(),explain);
  if(sensor()?.infrared)return infraredCode(sensor(),explain);
  if(sensor()?.balance)return balanceCode(sensor(),explain);
  if(sensor()?.mic)return soundLessonCode(sensor(),explain);
  if(sensor()?.garden)return gardenCode(sensor(),explain);
  if(sensor()?.sonar)return distanceCode(sensor(),explain);
  if(sensor()?.dht)return weatherCode(sensor(),explain);
  if(sensor()?.analog)return analogCode(sensor(),explain);
  if(sensor())return motionCode(sensor(),explain);
  if(serialPart())return serialCode(serialPart(),explain);
  if(buttonLesson())return buttonCode(buttonLesson(),explain);
  if(musical())return soundCode(stage.selectedIndex,explain);
  const [channels,,steps]=parts[stage.selectedIndex];
  const rows=[];
  const add=(code,note)=>rows.push(explain ? code+' // '+note : code);
  const descriptions={R:'Vermell cotxes',Y:'Groc cotxes',G:'Verd cotxes',P:'Vermell vianants',V:'Verd vianants'};
  const double=channels.includes('P');
  for(const c of channels)add('#define '+names[c]+' '+pins[c],double?descriptions[c]:'Pin del LED '+names[c]);
  rows.push('');
  add('void setup() {','S’executa una vegada');
  for(const c of channels) add('  pinMode('+names[c]+', OUTPUT);','D'+pins[c]+' és una sortida');
  add('}', 'Fi de la configuració');
  rows.push('');
  add('void loop() {','Es repeteix contínuament');
  steps.forEach(([on,ms],i)=>{
    if(i)rows.push('');
    // Turn the previous green off before allowing the other group to cross.
    const writes=double?['YRPV','VPRG','GY'][i]:channels;
    for(const c of writes) {
      const high=on.includes(c);
      add('  digitalWrite('+names[c]+', '+(high?'HIGH':'LOW')+');',double ? (high?'Encén ':'Apaga ')+({R:'vermell',Y:'groc',G:'verd',P:'vermell V',V:'verd V'})[c] : (high?'Encén':'Apaga')+' el '+names[c]);
    }
    const wait=ms===500?'mig segon':ms===1000?'un segon':(ms/1000)+' segons';
    add('  delay('+ms+');','Espera '+wait);
  });
  add('}', 'Torna a començar el bucle');
  return rows.join('\n')+'\n';
}
const guided=()=>!!document.body.dataset.notebook;
const activeBoard=()=>sensor()?.gpioLab?state.boards.find(isGpioBoard):guided()?uno():selectedBoard();
let runMode='run', hasLines=false;
function reference() {
  $('sample').replaceChildren();
  const task=challenge();
  $('reference').hidden=!!task;
  $('briefing').hidden=!task;
  prepareHints(task ? stage.selectedIndex : null);
  $('briefing').scrollTop=0;
  if(task){
    $('requirements').replaceChildren(...task.instructions.map(text=>{
      const li=document.createElement('li');
      li.textContent=text;
      return li;
    }));
    return;
  }
  const current=sensor();
  const prior=current?.n>0&&(current.house?houseCode(houseParts[current.n-1],false):
    current.home?homeCode(homeParts[current.n-1],false):
    current.museum?museumCode(museumParts[current.n-1],false):
    current.station?stationCode(stationParts[current.n-1],false):
    current.robot?robotCode({...current,n:current.n-1},false):null);
  const previous=prior?new Set(prior.split('\n').map(line=>line.trimEnd())):null;
  $('house-new').hidden=!previous;
  for(const line of starter(true).trimEnd().split('\n')) {
    if(!line) {
      $('sample').append('\n');
      continue;
    }
    const pos=line.indexOf('//');
    const note=document.createElement('span');
    note.className='comment';
    note.textContent=line.slice(pos);
    const code=line.slice(0,pos);
    if(previous&&!previous.has(code.trimEnd())){
      const mark=document.createElement('mark');
      mark.textContent=code;
      $('sample').append(mark,note,'\n');
    }else $('sample').append(code,note,'\n');
  }
  $('sample').scrollTop=0;
}
const review=feedback(editor,$('numbers'),$('advice'));
function numbers() {
  review.update(guided()?starter():'');
}
editor.onscroll=()=>{$('numbers').scrollTop=editor.scrollTop};
function manual(e) {
  if(!guided())return;
  e.preventDefault();
  status('trace','','','Escriu el codi amb el teclat.');
}
for(const type of ['paste','drop','dragover'])editor.addEventListener(type,manual);
editor.addEventListener('beforeinput',e=>{
  if(['insertFromPaste','insertFromDrop','insertFromPasteAsQuotation'].includes(e.inputType))manual(e);
});
for(const type of ['copy','dragstart','contextmenu','selectstart'])$('sample').addEventListener(type,manual);
function mark(line=0) {
  const box=$('codebox');
  box.classList.toggle('tracing',!!line);
  if(!line)return;
  const y=12+(line-1)*22;
  box.style.setProperty('--mark',y+'px');
  if(y<editor.scrollTop || y+24>editor.scrollTop+editor.clientHeight)editor.scrollTop=y-editor.clientHeight/2;
}
function fit(station=null) {
  if(!guided())return;
  const {width,height}=$('canvas').getBoundingClientRect();
  const area=height-$('guide-nav').offsetHeight-14;
  if(sensor()?.copyBits||sensor()?.decade){
    const scale=Math.max(.1,Math.min((width-20)/342,(area-8)/668));
    state.view={s:scale,x:(width-300*scale)/2,y:(area-668*scale)/2};
    updateView();
    return;
  }
  if(sensor()?.iot){
    const focus=Number.isInteger(station),span=focus?330:1010;
    const scale=Math.max(.1,Math.min((width-18)/span,(area-10)/470));
    state.view={s:scale,x:(width-span*scale)/2-(focus?340*station*scale:0),y:(area-470*scale)/2};
    updateView();
    return;
  }
  if(sensor()?.pair){
    const top=sensor().vehicle?0:sensor().grow||sensor().inbox?-4:28,span=(sensor().vehicle?616:476)-top;
    const scale=Math.max(.1,Math.min((width-18)/326,(area-10)/span));
    state.view={s:scale,x:(width-326*scale)/2,y:(area-span*scale)/2-top*scale};
    updateView();
    return;
  }
  const boardOnly=!sensor() && serialPart() && !serialPart().led;
  const robot=sensor()?.robot,delivery=robot==='delivery',motor=sensor()?.motor,wide=sensor()?.home||sensor()?.house||sensor()?.awning||sensor()?.irrigation&&sensor()?.rain;
  const scale=Math.max(.2,Math.min((width-20)/(delivery?370:wide?342:motor?320:310),(area-8)/(boardOnly?230:robot?590:motor?530:sensor()?.pir?516:480)));
  state.view={s:scale,x:(width-(delivery?345:wide?320:300)*scale)/2,y:(area-(robot?580:motor?525:475)*scale)/2+(sensor()?.pir?12*scale:0)};
  updateView();
}
navigation(fit);
new ResizeObserver(fit).observe($('canvas-wrap'));
const freeKey='thosdruino.free.code';
const template='\n\nvoid setup() {\n  \n}\n\nvoid loop() {\n  \n}\n';
const blank='void setup() {\n  // Configura els pins\n}\n\nvoid loop() {\n  // Escriu les ordres\n}\n';
function fitFree() {
  const {width,height}=$('canvas').getBoundingClientRect();
  const box=$('world').getBBox();
  if(!width||!height||!box.width||!box.height)return;
  const s=Math.min(state.view.s,(width-24)/box.width,(height-24)/box.height);
  if(s<=0)return;
  state.view={s,x:width/2-(box.x+box.width/2)*s,y:height/2-(box.y+box.height/2)*s};
  updateView();
}
function storage(fn) {
  try {return fn()} catch { $('storage').textContent='No s’ha pogut accedir al desament local.' }
}
const divider=codeDivider(dialog,fitFree,storage);
let freePanel,releaseInputs,guideInput="";
let buzzers=[],pitch=0;
let artifact, compiler, emulator, timer, busy=false, mask=0, seen=0, paths=[];
const serial=!!navigator.serial && (document.featurePolicy?.allowsFeature('serial')??true);
const monitor=serialMonitor({supported:serial,storage,controls,worker:()=>emulator,fit:()=>guided()?fit():fitFree()});
const idleUSB=serial?'USB · Sense carregar. Simula abans de carregar.':'USB no disponible. Usa Chrome d’escriptori amb HTTPS o descarrega el HEX després de simular.';
function status(key,brief,detail='',note='',tone=''){
  const badge=$(key+'-brief');
  if(badge.textContent!==brief)badge.textContent=brief;
  if(badge.dataset.tone!==tone)badge.dataset.tone=tone;
  const full=$(key==='trace'?'trace-status':key);
  if(full.textContent!==detail)full.textContent=detail;
  const hint=$(key+'-note');
  if(hint.textContent!==note)hint.textContent=note;
}
function expandCode(expanded){
  dialog.classList.toggle('code-large',expanded);
  if(!expanded && dialog.open && !guided())divider.layout();
  const button=$('expand-code');
  button.setAttribute('aria-expanded',String(expanded));
  button.title=expanded?'Torna a la vista anterior (Esc)':'Amplia el codi';
  button.setAttribute('aria-label',button.title);
  if(dialog.open)editor.focus({preventScroll:true});
}
$('expand-code').onclick=()=>expandCode(!dialog.classList.contains('code-large'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('rover-scene').classList.contains('large')){
    e.preventDefault();
    $('rover-expand').click();
    return;
  }
  if(e.key==='Escape' && dialog.classList.contains('code-large') &&
     !document.querySelector(':popover-open,dialog:modal')){
    e.preventDefault();
    expandCode(false);
  }
});
function controls() {
  const locked=!!compiler || busy || !activeBoard() || !editor.value.trim();
  $('simulate').disabled=locked;
  $('from-code').disabled=busy;
  const toggle=$('simulate'), running=emulator && runMode==='run';
  const label=running?'Pausa':'Simula';
  if(toggle.title!==label){
    toggle.title=label;
    toggle.setAttribute('aria-label',label);
    toggle.querySelector('span').textContent=label;
    toggle.querySelector('path').setAttribute('d',running?'M8 5V19M16 5V19':'M6 4L19 12L6 20Z');
  }
  $('restart').disabled=!artifact || busy;
  $('step').disabled=locked || (!!emulator&&!hasLines);
  $('stop').disabled=busy || !(compiler||emulator);
  monitor.uploading(busy);
  const gpio=!!sensor()?.gpioLab;
  $('upload').hidden=gpio;
  $('upload').disabled=gpio || busy || !serial || !artifact?.image || monitor.locked();
  $('gpio-ino').hidden=!gpio;
  $('gpio-ino').disabled=!editor.value.trim();
  const model=activeBoard()?.type;
  const targetName=model&&!gpio?targetFor(model).name:'';
  const uploadTitle=monitor.locked()?'Desconnecta el monitor USB abans de carregar':'Carrega a l’Arduino '+targetName;
  const labelUSB=model==='mega'?'Mega':model==='nano'?'Nano':'Arduino';
  const usbButton=$('upload').querySelector('span');
  if(usbButton.textContent!==labelUSB)usbButton.textContent=labelUSB;
  if($('upload').title!==uploadTitle)$('upload').title=uploadTitle;
  for(const id of ['stage','reset-code','sketch','programa','notebook']) $(id).disabled=busy;
  $('programa').title=!guided() && dialog.open?'Tanca el codi':'Obre el codi del muntatge';
  $('programa').setAttribute('aria-expanded',String(!guided()&&dialog.open));
  if(!guided()) {
    $('canvas-wrap').inert=busy;
    $('tb-center').inert=busy;
    $('palette').inert=busy;
    $('props').inert=busy;
  }
  $('direct').hidden=busy || top===window;
  $('running').hidden=!emulator || dialog.open;
}
function stop() {
  clearTimeout(timer);
  for(const worker of [compiler,emulator]) {
    if(!worker) continue;
    worker.onmessage=worker.onerror=null;
    worker.terminate();
  }
  $('mic-panel').hidden=true;
  $('mic-panel').querySelectorAll('button').forEach(button=>button.onclick=null);
  $('components').querySelectorAll('[data-mic]').forEach(el=>el.setAttribute('fill','#512431'));
  $('motor-state').hidden=true;
  $('components').querySelectorAll('[data-dc-rotor]').forEach(arm=>arm.removeAttribute('transform'));
  $('servo-state').hidden=true;
  $('components').querySelectorAll('[data-servo-arm]').forEach(arm=>arm.removeAttribute('transform'));
  $('env-panel').hidden=true;
  $('gas').oninput=$('gas-value').onchange=$('gas-value').onkeydown=$('flame').onclick=null;
  $('components').querySelectorAll('[data-flame]').forEach(el=>el.setAttribute('fill','#562433'));
  $('garden-panel').hidden=true;
  $('soil').oninput=$('rain').oninput=null;
  $('components').querySelectorAll('[data-moisture]').forEach(el=>el.setAttribute('opacity',0));
  $('irrigation-scene').hidden=true;
  $('sorter-scene').hidden=true;
  $('reflex-scene').hidden=true;
  $('lift-scene').hidden=true;
  $('rover-course').onclick=null;
  $('rover-course').hidden=true;
  $('rover-cart').onclick=null;
  $('rover-cart').hidden=true;
  $('rover-box').onclick=null;
  $('rover-box').hidden=true;
  $('rover-scene').hidden=true;
  $('rover-scene').classList.remove('large');
  $('station-scene').hidden=true;
  $('station-scenes').replaceChildren();
  $('museum-scene').hidden=true;
  $('museum-scenes').replaceChildren();
  $('home-scene').hidden=true;
  $('home-scenes').replaceChildren();
  $('house-scene').hidden=true;
  $('house-scenes').replaceChildren();
  $('dry-soil').hidden=true;
  $('dry-soil').onclick=null;
  $('box-scene').hidden=true;
  $('arm-scene').hidden=true;
  $('scan-scene').hidden=true;
  $('scan-controls').replaceChildren();
  $('door-scene').hidden=true;
  $('awning-scene').hidden=true;
  $('parking-scene').hidden=true;
  $('cm').onkeydown=null;
  $('distance-panel').hidden=true;
  $('distance').oninput=$('cm').oninput=$('cm').onchange=$('remove-object').onclick=null;
  $('weather-panel').hidden=true;
  $('temp').oninput=$('rh').oninput=null;
  $('analog-panel').hidden=true;
  $('analog-control').oninput=null;
  for(const path of paths)path.element.style.removeProperty('filter');
  freePanel?.close();
  freePanel=null;
  releaseInputs?.();
  releaseInputs=null;
  guideInput="";
  compiler=emulator=null;
  monitor.stop();
  play(0);
  pitch=0;
  $('pitch').textContent='Silenci';
  document.querySelectorAll('#components .sounding').forEach(el=>el.classList.remove('sounding'));
  mark();
  status('trace','');
  runMode='run';
  hasLines=false;
  $('boards').classList.remove('d13-high');
  $('components').classList.remove('simulating');
  $('components').querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'));
  status('virtual','○ Circuit','Circuit virtual · Aturat');
  if(!artifact) status('build','○ Compila','Compilació pendent');
  controls();
}
function invalidate() {
  artifact=null;
  URL.revokeObjectURL($('hex').href);
  $('hex').removeAttribute('href');
  $('hex').hidden=true;
  $('errors').textContent='';
  if(sensor()?.gpioLab)status('usb','Sense USB','ESP32 · Només simulació GPIO. Descarrega el codi font amb .ino.');
  else status('usb',serial?'○ USB':'Sense USB',idleUSB);
  stop();
  $('sound').hidden=!musical() && buttonLesson()?.n!==3 && !state.components.some(c=>c.type==='buzzer'||c.type==='ky012');
  if(!activeBoard()) status('virtual','! Circuit','','Tria una sola placa per simular. Uno R3, Nano clàssic o Mega 2560.','warn');
}
const sensorCards={
  2:['Polsació i moviment','moviment'],3:['Llum i regulació','llum'],4:['Temperatura i humitat','dht11'],
  5:['Distància','distancia'],6:['L’hort intel·ligent','hort'],7:['El món dels sons','ky037'],
  8:['Moviment i equilibri','equilibri'],9:['Obstacles i línies','infrarojos'],10:['Detecció ambiental','ambient']
};
const actuatorCards={
  13:['El servomotor','servo'],14:['El motor de corrent continu','motor'],
  15:['L’aparcament automàtic','aparcament'],16:['El tendal automàtic','tendal'],
  17:['La porta temporitzada','porta'],18:['L’escàner d’ultrasons','escaner'],
  19:['El braç amb memòria','brac'],20:['La caixa amb combinació','caixa'],
  21:['El reg automàtic','reg'],22:['El classificador de peces','classificador'],
  23:['El mesurador de reflexos','reflexos'],24:['El pont llevadís','pont']
};
const projectCards={
  25:['L’hivernacle intel·ligent','hivernacle'],26:['La casa domòtica','casa-domotica'],
  27:['L’alarma del museu','alarma-museu'],28:['L’estació meteorològica','estacio-meteorologica'],
  29:['El robot seguidor de línia','robot-linia'],30:['El robot esquivaobstacles','robot-ultrasons'],
  31:['El robot repartidor','robot-repartidor'],32:['El robot escorta','robot-escorta'],
  33:['El robot programable','robot-programable'],34:['El robot explorador','robot-explorador']
};
let activityPanel;
const narrow=matchMedia('(max-width:850px)');
function placeActivityPanel(){
  const target=narrow.matches?$('goal'):$('button-pins');
  if(narrow.matches)target.after($('truth'));
  else target.before($('truth'));
}
narrow.addEventListener('change',placeActivityPanel);
placeActivityPanel();
let pairSide='A',drafts;
const pairButtons=[...$('pair-tabs').querySelectorAll('button')];
function pairDraft(){
  drafts[pairSide]=editor.value;
  return {code:drafts.A,codeB:drafts.B,codeC:drafts.C,side:pairSide};
}
function pairTab(side){
  pairSide=side;
  for(const btn of pairButtons)btn.setAttribute('aria-pressed',String(btn.dataset.side===side));
  $('gpio-ino').title='Descarrega el programa de la placa '+side;
}
function showSide(side){
  if(!drafts||side===pairSide)return;
  pairDraft();
  pairTab(side);
  editor.value=drafts[side];
  editor.scrollTop=editor.scrollLeft=0;
  if(!challenge())reference();
  numbers();
  mark();
  emulator?.postMessage({side});
  controls();
  book.save();
}
for(const btn of pairButtons)btn.onclick=()=>showSide(btn.dataset.side);
function loadPart(code,prediction,clockExperiment,entry) {
  monitor.reset();
  const lesson=buttonLesson(),serialTask=serialPart();
  $('pair-tabs').hidden=!serialTask?.pair;
  drafts=null;
  if(serialTask?.pair){
    const names=serialTask.vehicle?['A · Comandament','B · Vehicle']:serialTask.mqtt?['A · Central','B · Sales']:serialTask.inbox?['A · Bústia','B · Detector']:serialTask.grow?['A · Central','B · Reg']:serialTask.iot?['A · Central','B · Finestra','C · Porta']:serialTask.wifi?['A · Xarxa','B · DHT11']:['A · Comandament','B · LED'];
    pairButtons.forEach((button,i)=>{button.hidden=!names[i];button.textContent=names[i]??''});
    const empty=challenge()?'':template;
    drafts={A:code??empty,B:entry?.codeB??empty};
    if(serialTask.iot)drafts.C=entry?.codeC??empty;
    pairTab(entry?.side==='C'&&serialTask.iot?'C':entry?.side==='B'?'B':'A');
    code=drafts[pairSide];
  }else $('gpio-ino').title='Descarrega el codi font per a l’ESP32';
  const group=sensor()?familyOf(stage.selectedIndex):0;
  const motors=actuatorCards[group],project=projectCards[group];
  const electronics=serialTask?.gates||serialTask?.digit||serialTask?.coding||serialTask?.shiftLab||serialTask?.clockLab||serialTask?.conversionLab||serialTask?.memoryLab||serialTask?.muxLab||serialTask?.comparatorLab;
  activityPanel=serialTask?.remote?remotePanel(serialTask):serialTask?.gpioLab?gpioPanel(serialTask,invalidate,fit):serialTask?.comparatorLab?comparatorPanel(serialTask):
    serialTask?.muxLab?muxPanel(serialTask):
    serialTask?.memoryLab?memoryPanel(serialTask):
    serialTask?.conversionLab?conversionPanel(serialTask):
    serialTask?.clockLab?clockPanel(serialTask,clockExperiment):
    serialTask?.shiftLab?shiftPanel(serialTask):serialTask?.coding?codingPanel(serialTask):serialTask?.digit?digitPanel(serialTask):truthTable(serialTask,prediction);
  $('motor-note').hidden=!serialTask?.motor;
  $('robot-note').hidden=!serialTask?.robot;
  if(serialTask&&!electronics&&(!(motors||serialTask.gpioLab)||serialTask.serial))monitor.openLesson(serialTask.end,!!serialTask.remote||!!serialTask.mqtt||!!serialTask.inbox||!!serialTask.sleep||!!serialTask.wifi||!!serialTask.dimmer||(serialTask.logger&&!serialTask.command),serialTask.remote?155:serialTask.vehicle?192:serialTask.mqtt?154:serialTask.grow||serialTask.inbox?164:serialTask.wifi?190:serialTask.sleep?Math.min(230,Math.max(158,innerHeight-538)):0);
  const iotProject=serialTask?.gpioLab&&group>=53;
  $('lesson-index').querySelector('span').textContent=project||iotProject?'PROJECTE ':'PRÀCTICA ';
  $('lesson-index').firstChild.textContent=iotProject?'LABS VII · ':serialTask?.gpioLab?'LABS VI · ':electronics?'LABS V · ':project?'LABS IV · ':motors?'LABS III · ':serialTask?'LABS II · ':'LABS I · ';
  $('env-note').hidden=!sensor()?.environment;
  $('button-pins').hidden=!lesson && !serialTask;
  $('button-pins').textContent=sensor()?sensor().pins:serialTask?
    (serialTask.led?'GND · D2 a R · ':'Només l’Uno · ')+'9600 bauds · Final de línia: '+(serialTask.end?'LF':'Cap'):
    lesson?lesson.pins:'';
  const task=challenge();
  const song=musical()?(task??music[stage.selectedIndex-firstSound]):null;
  $('goal').textContent=task?task.goal:serialTask?serialTask.goal:lesson?lesson.goal:song ? song.goal : parts[stage.selectedIndex][1];
  const card=serialTask?.remote?11:iotProject?group-52:serialTask?.gpioLab?group-44:electronics?group-34:project?group-24:motors?group-12:group?group-2:0;
  const number=card?String(card).padStart(2,'0'):serialTask?'01':lesson?'03':song?'02':'01';
  const [title,file]=serialTask?.remote?['Comandament a distància','comandament-ir']:serialTask?.vehicle?['Vehicle amb comandament','vehicle-iot']:serialTask?.mqtt?['Edifici connectat','edifici-iot']:serialTask?.inbox?['Bústia d’avisos','bustia-iot']:serialTask?.grow?['Hivernacle autònom','hivernacle-iot']:serialTask?.iot?['Estacions d’aula','aula-iot']:serialTask?.sleep?['Mesurar i dormir','sleep']:serialTask?.wifi?['Xarxa local de pràctiques','wifi']:serialTask?.ble?['Un comandament de proximitat','ble']:serialTask?.pair?['Dues plaques es parlen','esp-now']:serialTask?.logger?['Un registre de mesures','registre-esp32']:serialTask?.desktop?['Estació de sobretaula','estacio-esp32']:serialTask?.dimmer?['Llum a mida','llum-esp32']:serialTask?.gpioLab?['Del pin de l’Uno al GPIO','gpio']:serialTask?.comparatorLab?['Quan se supera el llindar','comparador']:
    serialTask?.muxLab?['Triem una entrada','multiplexor']:
    serialTask?.memoryLab?['Un bit de memòria','memoria']:
    serialTask?.conversionLab?['De volts a bits i de bits a volts','convertidors']:
    serialTask?.clockLab?['El rellotge del circuit','rellotge']:
    serialTask?.shiftLab?['Més pins amb menys cables','registres']:serialTask?.coding?['Codifiquem i descodifiquem','codificacio']:serialTask?.digit?['Dibuixem xifres','xifres']:serialTask?.combinational?['Lògica combinacional','combinacional']:electronics?['Les portes lògiques','portes']:project??motors??sensorCards[card]??[];
  $('lesson-index').lastChild.textContent=number;
  $('guide-pins').hidden=!!song || !!lesson || !!serialTask;
  $('sound-pins').hidden=!song;
  $('volume-controls').hidden=guided();
  const double=guided() && stage.selectedIndex===4;
  $('pedestrian-pins').hidden=!double;
  $('guide-board').querySelector('strong').textContent=title?number+' · '+title:serialTask?'01 · Monitor sèrie':lesson?'03 · El polsador':song?'02 · Sons i melodies':double?'05 · Semàfor doble':'01 · El semàfor';
  $('lab-title').textContent=title||(serialTask?'Ens comuniquem amb l’Arduino':lesson?'El polsador':song?'Sons i melodies':guided()?'El semàfor':'Codi del muntatge');
  $('hex').download=file?file+'-uno.hex':serialTask?'serie-uno.hex':lesson?'polsador-uno.hex':song?'melodia-uno.hex':guided()?'semafor-uno.hex':'muntatge-uno.hex';
  editor.value=guided()?(code??(task?'':template)):(code??storage(()=>localStorage.getItem(freeKey)??localStorage.getItem('thosdruino.01.code.'+stage.selectedIndex))??blank);

  $('extra').textContent=task?'':serialTask?serialTask.extra:lesson?lesson.extra:song?song.extra:[
    'Deixa el vermell encès 2 segons i apagat mig segon.',
    'Fes que el verd duri el doble que el vermell.',
    'Fes dues pampallugues ràpides i una pausa llarga.',
    'Abans de passar al groc, fes parpellejar el verd tres vegades.',
    'Fes parpellejar el verd dels vianants abans que tornin a passar els cotxes.'
  ][stage.selectedIndex];
  $('extra').parentElement.open=false;
  editor.placeholder=task?'Escriu el programa des de zero…':guided()?'Escriu aquí el codi de l’exemple…':'';
  editor.setSelectionRange(0,0);
  editor.scrollTop=editor.scrollLeft=0;
  reference();
  numbers();
  invalidate();
  if(dialog.open&&sensor())fit();
}
function open() {
  if(!dialog.open) {
    (guided()?document.body:$('app')).append(dialog);
    dialog.show();
    if(guided())fit();
    else {divider.layout();fitFree()}
  }
  numbers();
  editor.focus();
  controls();
}
$('programa').onclick=()=>dialog.open?dialog.close():open();
$('reopen').onclick=open;
dialog.onclose=()=>{if(!dialog.open)divider.restore();expandCode(false);controls()};
dialog.oncancel=e=>{if(busy)e.preventDefault()};
$('stop').onclick=$('halt').onclick=stop;
editor.oninput=()=>{
  numbers();
  invalidate();
  if(book.active())return book.save();
  storage(()=>localStorage.setItem(freeKey,editor.value));
};
$('reset-code').onclick=()=>{
  if(confirm('Vols substituir el codi actual per un programa buit? El circuit es conservarà.')) {
    editor.value=challenge()?'':blank;
    editor.oninput();
  }
};
$('next-part').onclick=()=>{
  if(!busy && book.next())editor.focus();
};
stage.onchange=()=>{
  if(book.change(stage.selectedIndex))return;
  storage(()=>localStorage.setItem('thosdruino.01.stage',stage.selectedIndex));
  loadPart();
};
stage.selectedIndex=Number(storage(()=>localStorage.getItem('thosdruino.01.stage')))||0;
if(stage.selectedIndex<0) stage.selectedIndex=0;
loadPart();
function reportGoal(i){
  return (challengeAt(i)??sensorAt(i)??serialLessons[i-firstSerial]??switches[i-firstButton]??music[i-firstSound])?.goal??parts[i]?.[1];
}
const book=notebook({loadPart,open,stop,restorePanels:divider.restore,pairDraft,reportGoal,excerpt:monitor.excerpt});
window.addEventListener('circuitchange',()=>{
  if(book.active())book.save();
  else storage(saveCircuit);
  invalidate();
});
let passed=false;
function assess(index) {
  const [channels,,steps]=challengeAt(index)?.traffic??parts[index];
  const [road,walk]=state.components;
  const connected=paths.map(p=>({...p,channel:p.component===walk?({R:'P',G:'V'})[p.channel]:p.channel}))
    .sort((a,b)=>'RGYPV'.indexOf(a.channel)-'RGYPV'.indexOf(b.channel));
  if(![...channels].every(c=>connected.some(p=>p.channel===c && p.label==='D'+pins[c] &&
    p.component===('PV'.includes(c)?walk:road))))return ()=>{};
  let current='', start=0, step=0;
  return cycles=>{
    const next=connected.filter(p=>mask&p.bit).map(p=>p.channel).join('');
    if(next===current || passed)return;
    const duration=(cycles-start)/16000;
    // Ignore very short intermediate states between consecutive digitalWrite calls.
    if(duration>=20) {
      const [color,ms]=steps[step];
      const timeOK=(index===0||index===2) ? duration>=100 && duration<=3000 : Math.abs(duration-ms)<ms*.1;
      if(current===color && timeOK) step++;
      else step=0;
      if(step===steps.length) {
        if(next===steps[0][0]) {
          passed=true;
          book.pass();
        }
        step=0;
      }
    }
    current=next;
    start=cycles;
  };
}
function paint() {
  // The onboard LED is independent of the breadboard and external lesson checks.
  const ledOn=!!(mask & (1<<13));
  $('boards').classList.toggle('d13-high',ledOn);
  const onboardOnly=!guided() && !state.components.length;
  const active=[];
  for(const path of paths) {
    const {element,bit,color,label}=path;
    const lit=freePanel?path.active:!!(mask&bit);
    element.style.setProperty('--glow',color);
    element.classList.toggle('lit',lit);
    if(lit) active.push(label);
  }
  seen|=mask;
  const observed=paths.filter(p=>freePanel?p.observed:seen&p.bit);
  const success=challenge()?'✓ Repte superat':'✓ Part superada';
  let msg=(passed?success+' · ':'')+(!paths.length?'Revisa el cablejat, la polaritat i GND.':
    !observed.length?'Cap LED encès encara. Comprova els pins.':
    'Llum observada a '+observed.map(p=>p.label).join(', ')+' · '+(active.length?'Encès '+active.join(', '):'Apagat'));
  if(freePanel){
    if(freePanel.connected&&!paths.length)msg='Components connectats. Consulta els controls del muntatge.';
    if(buzzers.length){
      play(runMode==='paused'?0:pitch);
      $('pitch').textContent=describe(pitch);
      msg+=' · '+describe(pitch);
    }
    if(freePanel.issues.length)msg=freePanel.issues.join(' ');
  }else if(buzzers.length) {
    const sounding=pitch && runMode!=='paused';
    play(sounding?pitch:0);
    for(const id of buzzers)document.getElementById('comp-'+id)?.classList.toggle('sounding',!!sounding);
    $('pitch').textContent=describe(pitch);
    const status='D3 · '+(runMode==='paused'?'En pausa':describe(pitch));
    msg=paths.length?msg+' · '+status:(passed?success+' · ':'')+status;
  } else if(!paths.length && !$('sound').hidden)msg='Revisa el brunzidor passiu. Connecta + a D3 i − a GND.';
  if(guideInput && !passed)msg=guideInput+(buzzers.length?(serialPart()?.lift||serialPart()?.museum?'':' · '+describe(pitch)):active.length&&!sensor()?.shiftLab&&!sensor()?.clockLab&&!sensor()?.memoryLab&&!sensor()?.muxLab&&!sensor()?.comparatorLab&&!sensor()?.gpioLab?' · Encès '+active.join(', '):'');
  const task=serialPart();
  if(task && passed)msg=success;
  if(onboardOnly)msg='LED integrat L (D13) · '+(ledOn?'Encès':'Apagat');
  const connected=onboardOnly || freePanel?.connected || paths.length || buzzers.length || (task && !task.led);
  const warning=!connected||freePanel?.issues.length;
  const brief=onboardOnly?(ledOn?'● L · D13':'○ L · D13'):passed?(challenge()?'✓ Superat':'✓ Superada'):warning?'! Circuit':runMode==='paused'?'Ⅱ Circuit':'● Circuit';
  status('virtual',brief,'Circuit virtual · '+msg,(warning || guideInput && !passed)?msg:'',
    onboardOnly?(ledOn?'led':''):passed?'ok':warning?'warn':'active');
  $('running').querySelector('span').textContent=msg;
}
// Selection and dragging can recreate the SVG nodes.
new MutationObserver(()=>{
  if(emulator && activeBoard()) {
    paths=guided()&&!activityPanel?lamps(activeBoard()):freeCircuit(activeBoard()).paths;
    paint();
  }
}).observe($('components'),{childList:true});
function fail(message) {
  invalidate();
  status('build','! Simulació','Simulació no disponible','','warn');
  $('errors').textContent=message;
  if(!dialog.open) open();
}
function command(mode) {
  if(!emulator)return simulate(mode);
  emulator.postMessage(mode);
}
$('simulate').onclick=()=>command(emulator && runMode==='run'?'paused':'run');
$('step').onclick=()=>command('step');

$('restart').onclick=()=>simulate('run');
function simulate(mode) {
  invalidate();
  if(activityPanel&&!activityPanel.ready())return;
  const pair=sensor()?.pair?pairDraft():null;
  const source=pair?pair.code:editor.value, board=activeBoard();
  if(sensor()?.iot&&(!pair.code.trim()||!pair.codeB.trim()||!pair.codeC.trim())){
    showSide(!pair.code.trim()?'A':!pair.codeB.trim()?'B':'C');
    return fail('Escriu els programes de les plaques A, B i C abans de simular.');
  }
  if(pair&&(!pair.code.trim()||!pair.codeB.trim())){
    showSide(pair.code.trim()?'B':'A');
    return fail('Escriu els programes de les plaques A i B abans de simular.');
  }
  if(!board) return;
  if(!$('sound').hidden)enableSound();
  try {
    const gpio=isGpioBoard(board),model=board.type;
    const type=gpio?'mega':model,target=targetFor(type);
    runMode=mode;
    compiler=new Worker(new URL('./compiler.js?v=avr-79',import.meta.url),{type:'module'});
    status('build','Compilant…','Compilant al dispositiu… El primer cop es baixa AVR-GCC (9,8 MB).','','active');
    controls();
    timer=setTimeout(()=>fail('Temps de compilació exhaurit.'),90000);
    compiler.onerror=e=>fail(e.message||'No s’ha pogut iniciar AVR-GCC.');
    compiler.onmessage=({data})=>{
      if(data.error) {
        if(data.side)showSide(data.side);
        fail(data.side?'Placa '+data.side+' · '+data.error:data.error);
        review.diagnostic(data.error);
        status('build','! No compila','No compila','','warn');
        return;
      }
      try {
        if(board!==activeBoard()||board.type!==model||(!pair&&source!==editor.value))return invalidate();
        if((data.type??'uno')!==type)throw Error('El binari no correspon a la placa seleccionada.');
        const image=decodeHex(data.hex,type);
        $('advice').hidden=true;
        compiler.terminate();
        compiler=null;
        if(gpio)status('build','✓ GPIO','Compila per a la simulació AVR · Sense firmware ESP32','','ok');
        else status('build','✓ Compila','Compila · '+target.name+' · '+image.size+' bytes','','ok');
        buzzers=[];
        const motors=[],servos=[],envParts=[],mics=[],probes=[],sonars=[],climate=[],analogParts=[],inputs=[],lesson=buttonLesson();
        const free=guided()&&!activityPanel?null:freeCircuit(board);
        paths=free?.paths??lamps(board,buzzers,inputs,analogParts,climate,sonars,probes,mics,envParts,servos,motors);
        if(free)buzzers=free.devices.filter(d=>d.type==='buzzer'||d.type==='ky012').map(d=>d.id);
        const mq=envParts.find(c=>c.type==='mq2'),flame=envParts.find(c=>c.type==='flame-ir');
        inputs.sort((a,b)=>a.bit-b.bit);
        const task=serialPart();
        const scan=task?.scan&&sonars.length===1?scanDisplay(task,scene=>emulator.postMessage({scan:scene})):null;
        const displayArm=task?.arm?armDisplay(task):null;
        const displayBox=task?.box?boxDisplay(task):null;
        const displayIrrigation=task?.irrigation?irrigationDisplay(task,probes.find(p=>p.type==='yl-69')):null;
        const displaySorter=task?.sorter?sorterDisplay(task):null;
        const displayReflex=task?.reflex?reflexDisplay(task):null;
        const displayLift=task?.lift?liftDisplay(task):null;
        const house=task?.house?houseDisplay(task):null;
        const home=task?.home?homeDisplay(task):null;
        const museum=task?.museum?museumDisplay():null;
        const station=task?.station?stationDisplay(task):null;
        const weather=house??station;
        const robot=task?.robot?robotDisplay(task,motors):null;
        const delivery=task?.robot==='delivery';
        if(delivery)$('rover-box').onclick=()=>emulator?.postMessage({removeBox:true});
        const escort=task?.robot==='escort';
        if(escort)$('rover-cart').onclick=()=>{
          $('rover-cart').disabled=true;
          emulator?.postMessage({moveCart:true});
        };
        const explorer=task?.robot==='explorer';
        if(explorer)$('rover-course').onclick=()=>{
          $('rover-course').disabled=true;
          emulator?.postMessage({nextCourse:true});
        };
        const grade=activityPanel?()=>freePanel.verdict:explorer?checkExplorer(task,robot):task?.robot==='route'?checkRoute(task,robot):escort?checkEscort(task,robot):delivery?checkDelivery(task,robot):robot?checkRobot(task):station?checkStation(task,station):task?.museum?checkMuseum(task):task?.home?checkHome(task):task?.house?checkHouse(task,house):task?.lift?checkLift(task):task?.reflex?checkReflex(task):task?.sorter?checkSorter(task):task?.irrigation?checkIrrigation(task):task?.box?checkBox(task):task?.arm?checkArm(task):task?.scan?checkScan(task):task?.door?checkDoor(task):task?.awning?checkAwning(task):task?.parking?checkParking(task):task?.motor?checkMotor(task):task?.servo?checkServo(task):task?.environment?checkEnvironment(task):task?.infrared?checkInfrared(task):task?.balance?checkBalance(task):task?.mic?checkMic(task):task?.garden?checkGarden(task):task?.sonar?checkDistance(task):task?.dht?checkWeather(task):task?.analog?checkAnalog(task):sensor()?checkMotion(sensor()):task?checkSerial(task):lesson && checkButtons(lesson);
        const ready=lesson && inputs.length===(lesson.n===2?2:1) &&
          inputs.every(({bit,up},i)=>bit===i && up===lesson.up) &&
          (lesson.n===3?buzzers.length:paths.length===3);
        seen=0;
        passed=false;
        const listen=musical() && buzzers.length?checkMusic(stage.selectedIndex,challenge()):null;
        const check=guided()&&!musical()&&!lesson&&!task?assess(stage.selectedIndex):()=>{};
        emulator=new Worker(new URL(pair?'./pair-worker.js?v=avr-79':'./simulator.js?v=avr-81',import.meta.url),{type:'module'});
        emulator.onerror=e=>fail(e.message||'No s’ha pogut iniciar AVR8js.');
        if(free)freePanel=activityPanel?activityPanel.connect(free,emulator,data.font):freeControls(free,emulator);
        else releaseInputs=robot?null:bindInputs(inputs,emulator,task?.sorter);
        const displayDoor=task?.door?doorDisplay(task):null;
        let lastLevels;
        emulator.onmessage=({data:{freeFrame,rover,motor,servo,env,hits,mic,garden,reading,position,duty,baud,tx,rx,serialError,held,valid,levels,mask:value,cycles,line,mode:currentMode,trace,error,hz=0}})=>{
          if(error)return fail(error);
          if(serialError)return monitor.error(serialError);
          monitor.sample(baud,currentMode,tx);
          if(inputs.length && levels!==lastLevels){
            lastLevels=levels;
            for(const input of inputs.filter(p=>p.ir)){
              const low=!(levels&(1<<input.bit));
              document.getElementById('comp-'+input.id)?.querySelector('[data-ir-led]')?.setAttribute('fill',low?'#ff4646':'#4e2431');
            }
            for(const input of inputs.filter(p=>p.balance)){
              const detected=!!(held&(1<<input.bit));
              const btn=$('press-controls').querySelector('[data-bit="'+input.bit+'"]').parentElement;
              btn.setAttribute('aria-pressed',String(detected));
              if(!input.bit)btn.firstChild.textContent=detected?'Posa dret · ':'Inclina · ';
              document.getElementById('comp-'+input.id)?.classList.toggle('pushed',detected);
            }
            for(const input of inputs.filter(p=>p.pir)){
              const detected=!!(levels&2);
              $('press-controls').querySelector('[data-bit="1"]').parentElement.setAttribute('aria-pressed',String(detected));
              document.getElementById('comp-'+input.id)?.classList.toggle('pushed',detected);
            }
            for(const label of $('press-controls').querySelectorAll('[data-bit]'))
              label.textContent=levels&(1<<label.dataset.bit)?'HIGH':'LOW';
          }
          runMode=currentMode;
          hasLines=!!trace;
          if(!artifact) {
            clearTimeout(timer);
            if(gpio){
              // Only remember that restart is available. Never expose an AVR image for an ESP32.
              artifact={source,board};
            }else{
              artifact={source,board,type,image};
              if(!guided())$('hex').download='muntatge-'+type+'.hex';
              $('hex').href=URL.createObjectURL(new Blob([data.hex],{type:'text/plain'}));
              $('hex').hidden=false;
              status('usb',serial?'○ USB':'Sense USB',serial?'USB · A punt per carregar':idleUSB);
            }
            $('components').classList.add('simulating');

          }
          controls();
          if(dialog.open) {
            mark(line);
            const modeText={paused:'En pausa',run:freeFrame?.sleep?.sleeping?'Repòs ×4':'Temps real',step:'Avançant'}[runMode];
            const row=line?'Línia '+line:'';
            const missing='Simulació activa sense seguiment de línies. Recarrega la pàgina per tornar-ho a provar.';
            status('trace',trace?row||modeText:'',trace?
              (row?row+' · ':'')+modeText+' · '+Math.round(cycles/16000)+' ms':missing,trace?'':missing,'active');
          }
          if(motor){
            const pwm=Math.round(Math.abs(motor.drive)*100);
            const direction=pwm?(motor.drive>0?'↻ Sentit 1':'↺ Sentit 2'):'Aturat';
            $('motor-state').hidden=false;
            $('motor-state').textContent=motor.ready?direction+' · PWM '+pwm+' %':'Motor · Revisa D3, D6 i D7';
            $('comp-'+motors[0].id)?.querySelector('[data-dc-rotor]')?.setAttribute('transform','rotate('+motor.turn+' 40 42)');
          }
          displayIrrigation?.(servo,garden,cycles);
          displaySorter?.(servo,held);
          displayReflex?.(servo,held,value,tx);
          displayLift?.outputs(servo,value,hz);
          house?.outputs(servo,value);
          home?.outputs(servo,value,duty,held);
          museum?.outputs(value,hz);
          station?.outputs(value,tx);
          if(rover)robot?.draw(rover);
          displayBox?.(servo,value,tx);
          displayArm?.(servo,tx);
          scan?.render(servo,reading);
          displayDoor?.(servo,held,value,cycles);
          if(task?.awning&&servo){
            const extent=Math.max(0,Math.min(1,(servo.angle-45)/90));
            const offset=Math.round(extent*34);
            $('awning-cloth').setAttribute('height',5+offset);
            $('awning-trim').setAttribute('transform','translate(0 '+offset+')');
            $('awning-shade').setAttribute('height',9+offset);
          }
          if(task?.parking){
            if(servo)$('parking-arm').setAttribute('transform','rotate('+(servo.angle-45)+' 305 41)');
            if(task.led)$('parking-lights').querySelectorAll('circle').forEach((lamp,i)=>{
              const bit=4<<i;
              lamp.setAttribute('opacity',(value&bit)&&paths.some(p=>p.bit===bit)?1:.15);
            });
          }
          if(servo){
            const angle=Math.round(servo.angle);
            $('servo-state').hidden=false;
            $('servo-state').textContent=servo.target===null?'SG90 · Sense impulsos a '+servos[0].signal:
              'SG90 · Ordre '+servo.target+'° · Braç '+angle+'°';
            $('comp-'+servos[0].id)?.querySelector('[data-servo-arm]')?.setAttribute('transform','rotate('+(angle-90)+' 45 32)');
          }
          if(mic){
            $('mic-panel').querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(mic.level===i)));
            $('comp-'+mics[0].id)?.querySelector('[data-mic]')?.setAttribute('fill',mic.level>=2?'#ffeb65':'#512431');
          }
          mask=value;
          if(task?.analog && task.led){
            mask=duty>.002?mask|8:mask&~8;
            $('analog-led').textContent=task.home?'A0 · '+lightValue(position):'LED '+Math.round(duty*100)+' %';
            for(const path of paths)if(path.bit===8)
              path.element.style.filter='brightness('+(.44+1.21*duty)+') saturate('+(1+.6*duty)+') drop-shadow(0 0 '+(5*duty)+'px gold)';
          }
          pitch=hz;
          if(freeFrame)({mask,pitch}=freePanel.draw(freeFrame,paths,mask,cycles,tx,baud,rx,monitor.practiceReady(),currentMode));
          if(listen && !passed && listen(hz,cycles)) {
            passed=true;
            book.pass();
          }
          if(grade && !passed){
            const verdict=task?grade({scene:scan?.scene,rover,motor,servo,env,hits,mic,garden,reading,position,duty,tx,rx,cycles,mask,baud,held,hz,valid,active:monitor.practiceReady(),
              connected:delivery?robot.connected&&sonars.length===1&&inputs.some(p=>p.ir&&p.bit===4):
                robot?robot.connected&&(task.robot==='line'?inputs.some(p=>p.ir&&p.bit===1):sonars.length===1):
                station?climate.length===1&&probes.some(p=>p.type==='rain')&&
                ['R','Y','G'].every(c=>paths.some(p=>p.channel===c&&p.label==='D'+pins[c])):
                task?.home?analogParts.length===1&&analogParts[0].type==='ldr'&&
                inputs.some(p=>p.pir&&p.bit===1)&&inputs.some(p=>p.up&&p.bit===0&&!p.balance)&&
                servos.length===1&&servos[0].signal==='D10'&&
                ['R','Y','G'].every(c=>paths.some(p=>p.channel===c&&p.label==='D'+pins[c])):
                task?.house?climate.length===1&&probes.some(p=>p.type==='yl-69')&&
                servos.length===1&&servos[0].signal==='D9'&&
                ['R','Y','G'].every(c=>paths.some(p=>p.channel===c&&p.label==='D'+pins[c])):
                (task?.lift||task?.museum)?sonars.length===1&&(!task.button||inputs.some(p=>p.bit===4&&p.up))&&
                (!task.servo||servos.length===1&&servos[0].signal==='D10')&&(!task.buzz||buzzers.length===1)&&
                [['R',4],['Y',32],['G',16]].every(([channel,bit])=>paths.some(p=>p.channel===channel&&p.bit===bit)):
                task?.reflex?inputs.some(p=>p.bit===0&&p.up&&!p.balance)&&
                (!task.servo||servos.length===1&&servos[0].signal==='D9')&&
                (!task.led||['R','G',...(task.yellow?['Y']:[])].every(c=>paths.some(p=>p.channel===c&&p.label==='D'+pins[c]))):
                task?.sorter?inputs.some(p=>p.ir&&p.bit===1)&&
                (!task.button||inputs.some(p=>p.bit===0&&p.up&&!p.balance))&&
                (!task.servo||servos.length===1&&servos[0].signal==='D10'):
                task?.irrigation?probes.some(p=>p.type==='yl-69')&&(!task.rain||probes.some(p=>p.type==='rain'))&&
                (!task.servo||servos.length===1&&servos[0].signal==='D9'):
                task?.box?analogParts.length===1&&analogParts[0].type==='pot'&&
                (!task.button||inputs.some(p=>p.bit===0&&p.up))&&
                (!task.servo||servos.length===1&&servos[0].signal==='D9')&&
                (!task.led||[4,8,16].every(bit=>paths.some(p=>p.bit===bit))):
                task?.door?(!task.servo||servos.length===1&&servos[0].signal==='D10')&&
                (!task.pir||inputs.some(p=>p.pir&&p.bit===1))&&(!task.button||inputs.some(p=>p.bit===0&&p.up))&&
                [4,...(task.servo?[16]:[]),...(task.yellow?[8]:[])].every(bit=>paths.some(p=>p.bit===bit)):
                task?.awning?analogParts.length===1&&analogParts[0].type==='ldr'&&
                (!task.servo||servos.length===1&&servos[0].signal==='D9')&&(!task.rain||probes.some(p=>p.type==='rain'))&&
                (!task.button||inputs.some(p=>p.bit===0&&p.up)):
                (task?.parking||task?.scan)?sonars.length===1&&(!task.servo||servos.length===1&&servos[0].signal==='D10')&&
                (!task.led||[4,8,16].every(bit=>paths.some(p=>p.bit===bit))):
                task?.motor?motors.length===1&&(!task.pot||analogParts.some(p=>p.type==='pot'))&&
                (!task.button||inputs.some(p=>p.bit===0&&p.up)):
                task?.servo?servos.length===1&&servos[0].signal==='D9'&&(!task.pot||analogParts.some(p=>p.type==='pot'))&&
                (!task.button||inputs.some(p=>p.bit===0&&p.up))&&
                (!task.led||[4,16].every(bit=>paths.some(p=>p.bit===bit))):
                task?.environment?(!task.mq||mq)&&(!task.flame||flame)&&(!task.led||paths.some(p=>p.bit===4))&&
                (!task.colors||[8,16].every(bit=>paths.some(p=>p.bit===bit)))&&(!task.buzz||buzzers.length):
                task?.infrared?(!task.obstacle||inputs.some(p=>p.ir&&p.bit===0))&&(!task.track||inputs.some(p=>p.ir&&p.bit===1))&&
                (!task.led||[4,16].every(bit=>paths.some(p=>p.bit===bit)))&&(task.n!==5||paths.some(p=>p.bit===8))&&(!task.buzz||buzzers.length):
                task?.balance?(!task.tilt||inputs.some(p=>p.balance&&p.bit===0))&&(!task.shock||inputs.some(p=>p.balance&&p.bit===1))&&
                (!task.led||paths.some(p=>p.bit===4))&&(!task.buzz||buzzers.length):
                task?.mic?mics.length===1&&(task.ao?mics[0].ao:mics[0].digital)&&
                (!task.led||paths.some(p=>p.bit===4))&&(!task.buzz||buzzers.length):
                task?.garden?(!task.soil||probes.some(p=>p.type==='yl-69'))&&(!task.rain||probes.some(p=>p.type==='rain'))&&
                (!task.red||paths.some(p=>p.bit===4))&&(!task.green||paths.some(p=>p.bit===16)):
                task?.sonar?sonars.length===1&&(!task.led||paths.some(p=>p.bit===4))&&(!task.buzz||buzzers.length):task?.dht?climate.length===1&&(!task.led||paths.some(p=>p.bit===4)):task?.analog?analogParts.length===1&&(!task.led||paths.some(p=>p.bit===8)):sensor()?(!task.led||paths.some(p=>p.bit===4))&&(!task.buzz||buzzers.length)&&
                (!task.button||inputs.some(p=>p.bit===0&&p.up))&&(!task.pir||inputs.some(p=>p.pir)):
                paths.some(p=>p.bit===4 && p.channel==='R')}):
              ready?grade({held,valid,mask,hz,cycles}):'Revisa les connexions.';
            if(verdict===true){passed=true;book.pass()}
            else guideInput=verdict;
          }
          check(cycles);
          paint();
        };
        if(free){
          if(pair){
            const peer=decodeHex(data.peer.hex,type);
            const c=task?.iot?{flash:decodeHex(data.third.hex,type).flash,lines:data.third.lines}:null;
            emulator.postMessage({mode,c,vehicle:!!task?.vehicle,mqtt:!!task?.mqtt,inbox:!!task?.inbox,grow:!!task?.grow,display:task?.iot?free.devices.find(d=>d.type==='oled'):undefined,wifi:!!task?.wifi,side:pairSide,a:{flash:image.flash,lines:data.lines},b:{flash:peer.flash,lines:data.peer.lines}});
            return;
          }
          const lights=[...new Set([
            ...paths.map(p=>p.number),
            ...free.devices.flatMap(d=>['ky009','ky011','ky016','ky027'].includes(d.type)?Object.values(d.pins):[]),
            ...(free.relayPins.length?free.target.pwm:[])
          ])];
          emulator.postMessage({type,free:{devices:free.devices,lights,gpioLab:gpio,sleep:!!task?.sleep,ble:!!task?.ble},flash:image.flash,lines:data.lines,mode});
          return;
        }
        const sensors=['yl-69','rain'].map(type=>probes.find(p=>p.type===type));
        const settings=positions=>({positions,channels:gardenValues(...positions).map((value,i)=>sensors[i]?value:null)});
        const irrigated=!!task?.feedback&&!!sensors[0]&&servos.length===1&&servos[0].signal==='D9';
        const initialGarden=probes.length?settings(house?[houseScenes[0].soil,0]:irrigated?[20,task.rain?100:0]:[0,0]):null;
        const env=mq||flame?{gas:mq?200:null,flame:flame?false:null}:null;
        emulator.postMessage({rover:robot?.config,irrigated,scan:scan?.scene,motor:motors.length===1&&!motors[0].side?motors[0].polarity:0,servo:servos.length===1?servos[0].signal:null,env,mic:mics.length===1?mics[0]:null,initialGarden,sonar:sonars.length===1,dht:climate.length===1,analog:task?.analog,inputs,flash:image.flash,lines:data.lines,mode,buzzer:buzzers.length>0,showD3:paths.some(p=>p.bit===8)});
        if(env){
          const slider=$('gas'),field=$('gas-value'),button=$('flame');
          $('env-panel').hidden=false;
          $('gas-row').hidden=!mq;
          button.hidden=!flame;
          if(mq){
            slider.value=field.value=env.gas;
            slider.oninput=()=>{
              field.value=slider.value;
              env.gas=Number(slider.value);
              emulator.postMessage({env});
            };
            // Commit a whole number at once so typing 550 does not send 5 and 55.
            field.onchange=()=>{
              if(!field.value||!field.validity.valid){field.value=slider.value;return}
              slider.value=field.value;
              slider.oninput();
            };
            field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur()}};
          }
          if(flame){
            const render=()=>{
              button.setAttribute('aria-pressed',String(env.flame));
              button.textContent='KY-026 · '+(env.flame?'Retira':'Activa')+' el senyal';
              $('comp-'+flame.id)?.querySelector('[data-flame]')?.setAttribute('fill',env.flame?'#ff4646':'#562433');
            };
            render();
            button.onclick=()=>{env.flame=!env.flame;render();emulator.postMessage({env})};
          }
        }
        if(mics.length===1){
          $('mic-panel').hidden=false;
          $('mic-panel').querySelectorAll('button').forEach((btn,i)=>{
            btn.hidden=task?.mic && (task.n>=4?i!==3:i===3);
            btn.onclick=()=>emulator.postMessage({noise:i});
          });
        }
        if(task?.awning){
          $('awning-scene').hidden=false;
          $('awning-fabric').setAttribute('visibility',task.servo?'visible':'hidden');
          $('awning-rain').setAttribute('opacity',0);
        }
        if(probes.length){
          $('garden-panel').hidden=false;
          const controls=[$('soil'),$('rain')];
          if(irrigated){
            $('dry-soil').hidden=false;
            $('dry-soil').onclick=()=>emulator.postMessage({drySoil:true});
          }
          const update=()=>{
            const positions=controls.map(el=>Number(el.value));
            sensors.forEach((probe,i)=>{
              if(!probe||irrigated&&i===0)return;
              $(controls[i].id+'-value').textContent=positions[i]+' %'+(task?.awning||station?' · A1 '+rainValue(positions[i]):'');
              if(task?.awning)$('awning-rain').setAttribute('opacity',positions[i]/100);
              $('comp-'+probe.id)?.querySelectorAll('[data-moisture]').forEach(el=>el.setAttribute('opacity',positions[i]/100));
            });
            weather?.update();
            emulator.postMessage({garden:settings(positions)});
          };
          controls.forEach((el,i)=>{
            $(el.id+'-row').hidden=!sensors[i]||irrigated&&i===0;
            el.value=initialGarden.positions[i];
            el.oninput=update;
          });
          update();
        }
        if(sonars.length===1&&!task?.scan&&!robot){
          const range=$('distance'),box=$('cm'),toggle=$('remove-object');
          const parking=task?.parking;
          $('distance-panel').querySelector('label').textContent=museum?'Visitant':task?.lift?'Vaixell':parking?'Cotxe':'Obstacle';
          if(parking){
            $('parking-scene').hidden=false;
            $('parking-gate').setAttribute('visibility',task.servo?'visible':'hidden');
            $('parking-lights').setAttribute('visibility',task.led?'visible':'hidden');
          }
          $('distance-panel').hidden=false;
          range.value=80;
          range.disabled=box.disabled=false;
          const sync=()=>{
            box.value=range.value;
            range.style.setProperty('--extent',((Number(range.value)-2)*100/398)+'%');
            range.setAttribute('aria-valuetext',range.disabled?(task?.lift||museum?'Sense eco':'Sense obstacle'):range.value+' cm');
            displayLift?.boat(range.disabled?null:Number(range.value));
            museum?.visitor(range.disabled?null:Number(range.value));
            toggle.textContent=task?.lift||museum?(range.disabled?'Recupera l’eco':'Treu l’eco'):parking?(range.disabled?'Posa el cotxe':'Retira el cotxe'):
              (range.disabled?'Posa l’obstacle':'Retira l’obstacle');
            if(parking){
              const car=$('parking-car');
              car.setAttribute('visibility',range.disabled?'hidden':'visible');
              car.setAttribute('transform','translate('+(195-188*Math.sqrt(Number(range.value)/400))+' 0)');
            }
            emulator.postMessage({distance:range.disabled?null:Number(range.value)});
          };
          range.oninput=sync;
          const commit=()=>{
            if(box.value&&box.validity.valid)range.value=box.value;
            sync();
          };
          // Typing 50 must not briefly send 5 and register an extra arrival.
          if(parking||task?.lift||museum){
            box.title='Escriu els centímetres i prem Retorn';
            box.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();box.blur()}};
            box.onchange=commit;
          }else{
            box.title='';
            box.oninput=()=>{if(box.value&&box.validity.valid)commit()};
            box.onchange=sync;
          }
          toggle.onclick=()=>{range.disabled=box.disabled=!range.disabled;sync()};
          sync();
        }
        if(task?.dht){
          $('weather-panel').hidden=false;
          $('rh').parentElement.firstChild.textContent=weather?'Humitat de l’aire ':'Humitat ';
          $('temp').value=22;
          $('rh').value=50;
          $('temp').oninput=$('rh').oninput=()=>{
            const temp=Number($('temp').value),rh=Number($('rh').value);
            $('temp-value').textContent=temp+' °C';
            $('rh-value').textContent=rh+' %';
            weather?.update();
            emulator.postMessage({climate:{temp,rh,offline:!!weather?.offline()}});
          };
          $('temp').oninput();
        }
        if(task?.awning||task?.analog||task?.pot){
          const ldr=task?.ldr;
          const slider=$('analog-control');
          $('analog-panel').hidden=false;
          $('analog-label').textContent=ldr?'Llum ambiental':'Potenciòmetre';
          $('analog-led').textContent='';
          slider.value=0;
          slider.oninput=()=>{
            const position=Number(slider.value);
            home?.light(position);
            $('analog-value').textContent=position+' %'+(task?.arm?' · '+dialAngle(position)+'°':'');
            if(task?.box){
              $('analog-value').textContent=position+' % · Xifra '+dialDigit(position);
              $('box-pointer').setAttribute('transform','rotate('+(position*2.7-135)+')');
              $('box-digit').textContent=dialDigit(position);
            }
            if(task?.awning){
              $('analog-led').textContent='A0 '+lightValue(position);
              $('awning-sun').setAttribute('opacity',position/100);
              $('awning-day').setAttribute('opacity',position/100);
            }
            $('components').querySelector('[data-dial]')?.setAttribute('transform','rotate('+(position*2.7-135)+' 34 26)');
            const light=$('components').querySelector('[data-light]');
            if(light){
              light.setAttribute('opacity',position/100);
              light.style.filter='drop-shadow(0 0 '+(position/10)+'px gold)';
            }
            if(analogParts.length===1)emulator.postMessage({position,volts:voltage(ldr,position)});
          };
          slider.oninput();
        }
      } catch(e) {fail(e.message)}
    };
    compiler.postMessage({source,type,mqtt:!!sensor()?.mqtt,grow:!!sensor()?.grow,sleep:!!sensor()?.sleep,wifi:!!sensor()?.wifi,ble:!!sensor()?.ble,pair:!!pair,codeB:pair?.codeB,codeC:pair?.codeC,iot:!!sensor()?.iot,trace:true,desktop:!!sensor()?.desktop||!!sensor()?.iot,dimmer:!!sensor()?.dimmer,guided:guided(),sound:musical(),button:!!buttonLesson(),serial:!!serialPart()});
  } catch(e) {fail(e.message)}
};
$('gpio-ino').onclick=()=>{
  if(!sensor()?.gpioLab)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([editor.value],{type:'text/plain;charset=utf-8'}));
  a.download=sensor()?.vehicle?'Vehicle_'+pairSide+'.ino':sensor()?.mqtt?'Edifici_'+pairSide+'.ino':sensor()?.inbox?'Bustia_'+pairSide+'.ino':sensor()?.grow?'Reg_'+pairSide+'.ino':sensor()?.iot?'Aula_'+pairSide+'.ino':sensor()?.sleep?'ESP32_Sleep_'+(stage.selectedIndex+1-firstSleep)+'.ino':sensor()?.wifi?'WiFi_'+pairSide+'.ino':sensor()?.ble?'ESP32_BLE_'+(stage.selectedIndex+1-firstBle)+'.ino':sensor()?.pair?'ESP_NOW_'+pairSide+'.ino':'ESP32_GPIO_'+(stage.selectedIndex+1-firstGpio)+'.ino';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('upload').onclick=async()=>{
  if(monitor.locked())return;
  const current=artifact;
  if(!current?.image || current.source!==editor.value || current.board!==activeBoard() || current.type!==current.board.type) return invalidate();
  stop();
  busy=true;
  controls();
  status('usb','Tria el port','USB · Tria el port de '+targetFor(current.type).name+'…','','active');
  try {
    const port=await navigator.serial.requestPort();
    if(current!==artifact || current.source!==editor.value || current.board!==activeBoard() || current.type!==current.board.type) throw Error('Torna a simular.');
    status('usb','Carregant…','USB · Escrivint i verificant…','','active');
    await upload(port,current.image);
    status('usb','✓ Carregat','USB · Carregat i verificat a la placa','','ok');
  } catch(e) {
    const errors={NotFoundError:'Selecció cancel·lada.',SecurityError:'Permís denegat. Prova l’entrada directa.',
      NotAllowedError:'Permís denegat.',NetworkError:'Port ocupat o placa desconnectada.',InvalidStateError:'El port està ocupat.'};
    const reason='Càrrega no confirmada. '+(errors[e.name]||e.message);
    status('usb','! USB','USB · '+reason,reason,'warn');
  } finally {busy=false;controls()}
};
