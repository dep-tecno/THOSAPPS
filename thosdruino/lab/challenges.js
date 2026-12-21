import {remoteParts,remoteFinals} from './remote.js?v=avr-81';
import {vehicleParts,vehicleFinals} from './vehicle.js?v=avr-79';
import {mqttParts,mqttFinals} from './mqtt.js?v=avr-79';
import {inboxParts,inboxFinals} from './inbox.js?v=avr-79';
import {growParts,growFinals} from './grow.js?v=avr-76';
import {classroomParts,classroomFinals} from './classroom.js?v=avr-75';
import {sleepParts,sleepFinals} from './sleep.js?v=avr-74';
import {wifiParts,wifiFinals} from './wifi.js?v=avr-73';
import {bleParts,bleFinals} from './ble.js?v=avr-72';
import {pairParts,pairFinals} from './pair.js?v=avr-71';
import {loggerParts,loggerFinals} from './logger.js?v=avr-70';
import {desktopParts,desktopFinals} from './desktop-station.js?v=avr-69';
import {dimmerParts,dimmerFinals} from './dimmer.js?v=avr-68';
import {gpioParts,gpioFinals} from './gpio.js?v=avr-79';
import {motion,finals} from './motion.js?v=uno-20261216-35';
import {firstSerial,serialLessons,familyOf as guidedFamily} from './serial-lessons.js?v=uno-20261216-35';
import {switches} from './buttons.js?v=uno-20261216-35';

// Append new entries so the indices in saved notebooks remain stable.
export const firstChallenge=firstSerial+serialLessons.length;
export const challenges=[
  {group:0,name:'Avís d’obres',goal:'Fes dos flaixos grocs seguits i una pausa llarga.',
    instructions:['Encén el groc 250 ms i apaga’l 250 ms.','Torna’l a encendre 250 ms i apaga’l 1 segon.','Repeteix el cicle amb els altres LED apagats.'],
    traffic:['RYG',null,[['Y',250],['',250],['Y',250],['',1000]]]},
  {group:0,name:'Sortida de cursa',goal:'Programa els llums que donen la sortida als corredors.',
    instructions:['Encén el vermell 1 segon.','Canvia al groc durant 500 ms i després al verd durant 1 segon. Només hi pot haver un llum encès.','Apaga tots els llums 500 ms i torna a començar.'],
    traffic:['RYG',null,[['R',1000],['Y',500],['G',1000],['',500]]]},
  {group:1,name:'El senyal secret',goal:'Fes sonar un senyal curt i un de llarg amb la mateixa nota.',
    instructions:['Fes sonar un La (440 Hz) durant 200 ms.','Fes 200 ms de silenci i toca el mateix La durant 600 ms.','Espera 1 segon en silenci i repeteix el senyal.'],
    score:[[440,200],[0,200],[440,600],[0,1000]]},
  {group:1,name:'L’escala de baixada',goal:'Crea una sintonia descendent de quatre notes.',
    instructions:['Toca Do agut (523 Hz), Sol (392 Hz) i Mi (330 Hz), 300 ms cadascuna, sense pauses.','Acaba amb un Do greu (262 Hz) de 600 ms.','Deixa 700 ms de silenci i repeteix la sintonia.'],
    score:[[523,300],[392,300],[330,300],[262,600],[0,700]]},
  {group:2,name:'Llum de fre',goal:'Fes que el semàfor indiqui si estàs frenant.',
    instructions:['En repòs, encén només el verd.','Mentre prems D8, encén només el vermell.','Deixa anar D8 i comprova que torna el verd.'],
    button:{...switches[0],steps:[[0,16],[1,4],[0,16]]}},
  {group:2,name:'Encén i apaga',goal:'Controla un llum amb dos polsadors i fes que recordi l’última ordre.',
    instructions:['Comença amb tots els LED apagats. Utilitza les resistències internes.','Prem D8 i deixa’l anar. Només el vermell ha de quedar encès.','Prem D9 i deixa’l anar. El vermell ha de quedar apagat.'],
    button:{...switches[5],steps:[[0,0],[1,4],[0,4],[2,0],[0,0]]}},
  {group:3,name:'Compte enrere',goal:'Anuncia la sortida d’una cursa pel monitor sèrie.',
    instructions:['Configura la comunicació a 9600 bauds.','Mostra 3, 2, 1 i GO, en aquest ordre, cadascun en una línia.','Deixa passar 1 segon entre línies, també abans de GO.'],
    serial:{lines:['3','2','1','GO'],timed:true}},
  {group:3,name:'Llum a distància',goal:'Controla el LED vermell per escrit i confirma cada ordre.',
    instructions:['Utilitza 9600 bauds i final de línia LF. Comença amb el LED apagat.','Envia llum des del monitor. El LED s’ha d’encendre i l’Uno ha de respondre ON.','Envia fosc. El LED s’ha d’apagar i l’Uno ha de respondre OFF. Escriu cada resposta en una línia.'],
    serial:{led:true,end:'lf',commands:['llum','fosc'],reply:['ON','OFF']}}
];
export const firstMotion=firstChallenge+challenges.length;
import {analog,lightFinals} from './analog.js?v=uno-20261216-35';
export const firstAnalog=firstMotion+motion.length+finals.length;
import {weather,weatherFinals} from './weather.js?v=uno-20261216-35';
export const firstWeather=firstAnalog+analog.length+lightFinals.length;
import {distances,distanceFinals} from './distance.js?v=uno-20261216-35';
export const firstDistance=firstWeather+weather.length+weatherFinals.length;
// Append each new card after the last two challenges to preserve notebook IDs.
import {garden,gardenFinals} from './garden.js?v=uno-20261216-35';
export const firstGarden=firstDistance+distances.length+distanceFinals.length;
import {sounds,soundFinals} from './mic-lessons.js?v=uno-20261216-35';
export const firstMic=firstGarden+garden.length+gardenFinals.length;
import {balance,balanceFinals} from './balance.js?v=uno-20261216-35';
export const firstBalance=firstMic+sounds.length+soundFinals.length;
import {infrared,infraredFinals} from './infrared.js?v=uno-20261216-35';
export const firstInfrared=firstBalance+balance.length+balanceFinals.length;
import {environment,environmentFinals} from './environment.js?v=uno-20261216-35';
export const firstEnvironment=firstInfrared+infrared.length+infraredFinals.length;
import {servoParts,servoFinals} from './servo.js?v=uno-20261216-35';
export const firstServo=firstEnvironment+environment.length+environmentFinals.length;
import {motorParts,motorFinals} from './motor.js?v=uno-20261216-35';
export const firstMotor=firstServo+servoParts.length+servoFinals.length;
import {parkingParts,parkingFinals} from './parking.js?v=uno-20261216-35';
export const firstParking=firstMotor+motorParts.length+motorFinals.length;
import {awningParts,awningFinals} from './awning.js?v=uno-20261216-35';
export const firstAwning=firstParking+parkingParts.length+parkingFinals.length;
import {doorParts,doorFinals} from './door.js?v=uno-20261216-35';
export const firstDoor=firstAwning+awningParts.length+awningFinals.length;
import {scanParts,scanFinals} from './scan.js?v=uno-20261216-35';
export const firstScan=firstDoor+doorParts.length+doorFinals.length;
import {armParts,armFinals} from './arm.js?v=uno-20261216-35';
export const firstArm=firstScan+scanParts.length+scanFinals.length;
import {boxParts,boxFinals} from './box.js?v=uno-20261216-35';
export const firstBox=firstArm+armParts.length+armFinals.length;
import {irrigationParts,irrigationFinals} from './irrigation.js?v=uno-20261216-35';
export const firstIrrigation=firstBox+boxParts.length+boxFinals.length;
import {sorterParts,sorterFinals} from './sorter.js?v=uno-20261216-35';
export const firstSorter=firstIrrigation+irrigationParts.length+irrigationFinals.length;
import {reflexParts,reflexFinals} from './reflex.js?v=uno-20261216-35';
export const firstReflex=firstSorter+sorterParts.length+sorterFinals.length;
import {liftParts,liftFinals} from './lift.js?v=uno-20261216-35';
export const firstLift=firstReflex+reflexParts.length+reflexFinals.length;
import {houseParts,houseFinals} from './greenhouse.js?v=uno-20261216-37';
export const firstHouse=firstLift+liftParts.length+liftFinals.length;
import {homeParts,homeFinals} from './home.js?v=uno-20261216-35';
export const firstHome=firstHouse+houseParts.length+houseFinals.length;
import {museumParts,museumFinals} from './museum.js?v=uno-20261216-36';
export const firstMuseum=firstHome+homeParts.length+homeFinals.length;
import {stationParts,stationFinals} from './station.js?v=uno-20261216-37';
export const firstStation=firstMuseum+museumParts.length+museumFinals.length;
import {lineParts,lineFinals,sonarParts,sonarFinals} from './robots.js?v=uno-20261216-42';
export const firstLineBot=firstStation+stationParts.length+stationFinals.length;
export const firstSonarBot=firstLineBot+lineParts.length+lineFinals.length;
import {deliveryParts,deliveryFinals} from './delivery.js?v=uno-20261216-42';
import {escortParts,escortFinals} from './escort.js?v=uno-20261216-42';
export const firstDelivery=firstSonarBot+sonarParts.length+sonarFinals.length;
import {routeParts,routeFinals} from './route.js?v=uno-20261216-42';
export const firstEscort=firstDelivery+deliveryParts.length+deliveryFinals.length;
import {explorerParts,explorerFinals} from './explorer.js?v=uno-20261216-42';
export const firstRoute=firstEscort+escortParts.length+escortFinals.length;
export const firstExplorer=firstRoute+routeParts.length+routeFinals.length;
import {comparatorParts,comparatorFinals} from './comparator.js?v=avr-65';
import {muxParts,muxFinals} from './mux.js?v=avr-64';
import {memoryParts,memoryFinals} from './memory.js?v=avr-63';
import {conversionParts,conversionFinals} from './conversion.js?v=avr-62';
import {clockParts,clockFinals} from './clock.js?v=avr-61';
import {shiftParts,shiftFinals} from './shift.js?v=avr-64';
import {codingParts,codingFinals} from './coding.js?v=avr-59';
import {digitParts,digitFinals} from './digits.js?v=avr-58';
import {gateParts,gateFinals,combinationParts,combinationFinals} from './gates.js?v=avr-58';
export const firstGates=firstExplorer+explorerParts.length+explorerFinals.length;
export const firstCombination=firstGates+gateParts.length+gateFinals.length;
export const firstDigit=firstCombination+combinationParts.length+combinationFinals.length;
export const firstCoding=firstDigit+digitParts.length+digitFinals.length;
export const firstShift=firstCoding+codingParts.length+codingFinals.length;
export const firstClock=firstShift+shiftParts.length+shiftFinals.length;
export const firstConversion=firstClock+clockParts.length+clockFinals.length;
export const firstMemory=firstConversion+conversionParts.length+conversionFinals.length;
export const firstMux=firstMemory+memoryParts.length+memoryFinals.length;
export const firstComparator=firstMux+muxParts.length+muxFinals.length;
export const firstGpio=firstComparator+comparatorParts.length+comparatorFinals.length;
export const firstDimmer=firstGpio+gpioParts.length+gpioFinals.length;
export const firstDesktop=firstDimmer+dimmerParts.length+dimmerFinals.length;
export const firstLogger=firstDesktop+desktopParts.length+desktopFinals.length;
export const firstPair=firstLogger+loggerParts.length+loggerFinals.length;
export const firstBle=firstPair+pairParts.length+pairFinals.length;
export const firstWifi=firstBle+bleParts.length+bleFinals.length;
export const firstSleep=firstWifi+wifiParts.length+wifiFinals.length;
export const firstClassroom=firstSleep+sleepParts.length+sleepFinals.length;
export const firstGrow=firstClassroom+classroomParts.length+classroomFinals.length;
export const firstInbox=firstGrow+growParts.length+growFinals.length;
export const firstMqtt=firstInbox+inboxParts.length+inboxFinals.length;
export const firstVehicle=firstMqtt+mqttParts.length+mqttFinals.length;
// Append storage indices, even when adding to an earlier LABS family.
export const firstRemote=firstVehicle+vehicleParts.length+vehicleFinals.length;
const cards=[
  {start:firstMotion,parts:motion,tasks:finals},
  {start:firstAnalog,parts:analog,tasks:lightFinals},
  {start:firstWeather,parts:weather,tasks:weatherFinals},
  {start:firstDistance,parts:distances,tasks:distanceFinals},
  {start:firstGarden,parts:garden,tasks:gardenFinals},
  {start:firstMic,parts:sounds,tasks:soundFinals},
  {start:firstBalance,parts:balance,tasks:balanceFinals},
  {start:firstInfrared,parts:infrared,tasks:infraredFinals},
  {start:firstEnvironment,parts:environment,tasks:environmentFinals},
  {start:firstServo,parts:servoParts,tasks:servoFinals},
  {start:firstMotor,parts:motorParts,tasks:motorFinals},
  {start:firstParking,parts:parkingParts,tasks:parkingFinals},
  {start:firstAwning,parts:awningParts,tasks:awningFinals},
  {start:firstDoor,parts:doorParts,tasks:doorFinals},
  {start:firstScan,parts:scanParts,tasks:scanFinals},
  {start:firstArm,parts:armParts,tasks:armFinals},
  {start:firstBox,parts:boxParts,tasks:boxFinals},
  {start:firstIrrigation,parts:irrigationParts,tasks:irrigationFinals},
  {start:firstSorter,parts:sorterParts,tasks:sorterFinals},
  {start:firstReflex,parts:reflexParts,tasks:reflexFinals},
  {start:firstLift,parts:liftParts,tasks:liftFinals},
  {start:firstHouse,parts:houseParts,tasks:houseFinals},
  {start:firstHome,parts:homeParts,tasks:homeFinals},
  {start:firstMuseum,parts:museumParts,tasks:museumFinals},
  {start:firstStation,parts:stationParts,tasks:stationFinals},
  {start:firstLineBot,parts:lineParts,tasks:lineFinals},
  {start:firstSonarBot,parts:sonarParts,tasks:sonarFinals},
  {start:firstDelivery,parts:deliveryParts,tasks:deliveryFinals},
  {start:firstEscort,parts:escortParts,tasks:escortFinals},
  {start:firstRoute,parts:routeParts,tasks:routeFinals},
  {start:firstExplorer,parts:explorerParts,tasks:explorerFinals},
  {start:firstGates,parts:gateParts,tasks:gateFinals},
  {start:firstCombination,parts:combinationParts,tasks:combinationFinals},
  {start:firstDigit,parts:digitParts,tasks:digitFinals},
  {start:firstCoding,parts:codingParts,tasks:codingFinals},
  {start:firstShift,parts:shiftParts,tasks:shiftFinals},
  {start:firstClock,parts:clockParts,tasks:clockFinals},
  {start:firstConversion,parts:conversionParts,tasks:conversionFinals},
  {start:firstMemory,parts:memoryParts,tasks:memoryFinals},
  {start:firstMux,parts:muxParts,tasks:muxFinals},
  {start:firstComparator,parts:comparatorParts,tasks:comparatorFinals},
  {start:firstGpio,parts:gpioParts,tasks:gpioFinals},
  {start:firstDimmer,parts:dimmerParts,tasks:dimmerFinals},
  {start:firstDesktop,parts:desktopParts,tasks:desktopFinals},
  {start:firstLogger,parts:loggerParts,tasks:loggerFinals},
  {start:firstPair,parts:pairParts,tasks:pairFinals},
  {start:firstBle,parts:bleParts,tasks:bleFinals},
  {start:firstWifi,parts:wifiParts,tasks:wifiFinals},
  {start:firstSleep,parts:sleepParts,tasks:sleepFinals},
  {start:firstClassroom,parts:classroomParts,tasks:classroomFinals},
  {start:firstGrow,parts:growParts,tasks:growFinals},
  {start:firstInbox,parts:inboxParts,tasks:inboxFinals},
  {start:firstMqtt,parts:mqttParts,tasks:mqttFinals},
  {start:firstVehicle,parts:vehicleParts,tasks:vehicleFinals},
  {start:firstRemote,parts:remoteParts,tasks:remoteFinals}
];
const cardAt=i=>cards.findLast(card=>i>=card.start);
export const guidedCount=cards.reduce((total,card)=>total+card.parts.length,firstChallenge);
export function challengeAt(i){
  const card=cardAt(i);
  return card?card.tasks[i-card.start-card.parts.length]:challenges[i-firstChallenge];
}
export function sensorAt(i){
  const card=cardAt(i);
  return card?.parts[i-card.start]??challengeAt(i)?.sensor;
}
export const familyOf=i=>cardAt(i)?.tasks[0].group??challengeAt(i)?.group??guidedFamily(i);
export function partsOf(group){
  const card=cards.find(c=>c.tasks[0].group===group);
  return card?card.parts.map((_,i)=>card.start+i):
    Array.from({length:firstChallenge},(_,i)=>i).filter(i=>guidedFamily(i)===group);
}
export function unlocked(i,passed){
  const task=challengeAt(i);
  return !task || partsOf(task.group).every(j=>passed.includes(j));
}
