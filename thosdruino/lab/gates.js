const configs=[
  ['74hc08','AND',false],['74hc32','OR',false],['74hc04','NOT',false],
  ['74hc08','AND → NOT',true],['74hc08','AND',true],['74hc32','OR',false]
];
function gate(n){
  const [chip,gateName,pair]=configs[n];
  return {n,chip,gateName,pair,gates:true,led:true,one:n===2,chain:n===3,invert:n===3,blink:n===5?250:0,
    pins:gateName+' · Y → D4 · '+(n===5?'Vermell D5':pair?'Verd D5 · Vermell D6':'Verd D5')};
}
export const gateParts=[
  ['AND · Dues claus','La porta AND dona 1 quan les dues entrades són 1. Llegeix la sortida Y a D4 i copia-la al LED verd de D5.','Què passa si deixes anar només un dels dos polsadors?'],
  ['OR · Dos timbres','Amb OR n’hi ha prou que una entrada sigui 1. Fes servir if i else per encendre el LED quan Y sigui 1.','En quines columnes canvia el resultat respecte a AND?'],
  ['NOT · El senyal invers','NOT inverteix una única entrada. Fes que el LED mostri Y. Comprova què passa amb el polsador en repòs.','El LED s’encén en repòs. Què passaria si invertissis Y també al programa?'],
  ['AND i NOT · Accés bloquejat','El 74HC08 envia el resultat de l’AND al 74HC04. Prediu la sortida final Y. Encén el vermell si Y val 1 i el verd si val 0.','Com s’anomena una porta que fa tota sola aquesta combinació?']
].map(([name,goal,extra],n)=>({...gate(n),name,goal,extra}));

export const gateFinals=[
  {group:35,sensor:gate(4),name:'Doble autorització',goal:'Dues persones han de donar permís alhora. Programa els llums d’accés.',
    instructions:['El 74HC08 rep els polsadors A i B. Llegeix la seva sortida Y a D4.',
      'Amb els dos permisos, encén només el verd de D5. En qualsevol altre cas, encén només el vermell de D6.',
      'Completa la taula i prova les quatre combinacions sense reiniciar.']},
  {group:35,sensor:gate(5),name:'Avís de porta oberta',goal:'Un magatzem té dues portes. El LED vermell ha de parpellejar mentre n’hi hagi alguna d’oberta.',
    instructions:['Un 1 vol dir porta oberta. El 74HC32 combina les entrades. Llegeix Y a D4.',
      'Si totes dues estan tancades, mantén D5 apagat. Si alguna està oberta, alterna 250 ms encès i 250 ms apagat.',
      'Prova les quatre columnes. Espera que es verifiqui cada columna abans de canviar.']}
];

function combination(chip,gateName,options={}){
  const {pair,dual,blink}=options;
  return {chip,gateName,gates:true,led:true,combinational:true,...options,
    pins:dual?'Y → D4 · Z → D7 · Verd D5 · Vermell D6':
      gateName+' · Y → D4 · '+(blink?'Vermell D5':pair?'Verd D5 · Vermell D6':'Verd D5')};
}

export const combinationParts=[
  {...combination('74hc00','NAND',{pair:true,invert:true}),name:'NAND · Dues claus, un xip',
    goal:'NAND combina AND i NOT en una sola porta. Si falta alguna clau, Y val 1 i s’encén el vermell. Encén el verd quan hi hagi les dues claus.',
    extra:'Compara la taula amb la d’AND seguida de NOT de la pràctica 01. Quants xips t’estalvies?'},
  {...combination('74hc02','NOR'),name:'NOR · Sala lliure',
    goal:'Cada polsador representa un seient ocupat. NOR inverteix el resultat d’OR. El LED verd només s’encén si tots dos seients estan lliures.',
    extra:'Localitza Y al 74HC02 i compara’n la posició amb el 74HC00. Per què cal canviar els cables?'},
  {...combination('74hc86','XOR'),name:'XOR · Vots diferents',
    goal:'Cada polsador és un vot. XOR dona 1 quan els dos vots són diferents. Encén el verd si hi ha desacord.',
    extra:'Compara XOR amb OR. En quina columna donen resultats diferents?'},
  {...combination('74hc86','Semisumador',{pair:true,dual:'sum'}),name:'Semisumador · 1 + 1',
    goal:'Suma dos bits. La XOR dona la suma Y i l’AND, el transport Z. Llegeix ZY en binari. El LED vermell de l’esquerra val 2 i el verd de la dreta val 1.',
    extra:'Amb A i B premuts, quin LED s’encén? Com s’escriu el nombre dos en binari?'}
];

export const combinationFinals=[
  {group:36,sensor:combination('74hc00','NAND com a NOT',{one:true,tied:true,blink:200}),
    name:'Inversor amb NAND',goal:'Les dues entrades de la NAND estan unides al polsador A. Programa un pilot d’espera.',
    instructions:['Prediu Y amb A lliure i premut. La NAND ja inverteix el senyal. Llegeix Y a D4.',
      'Quan Y val 1, fes parpellejar el LED vermell de D5 durant 200 ms encès i 200 ms apagat.',
      'Quan Y val 0, deixa el LED apagat. Prova les dues columnes i espera la comprovació.']},
  {group:36,sensor:combination('74hc86','Comparador',{pair:true,dual:'compare'}),
    name:'Comparador d’un bit',goal:'Compara A i B. Indica quin és més gran i detecta l’empat.',
    instructions:['La XOR envia Y = A XOR B a D4. L’AND rep A i Y i envia Z = A AND Y a D7.',
      'Si A supera B, encén només el verd de D5. Si B supera A, encén només el vermell de D6.',
      'En cas d’empat, apaga tots dos LED. Comprova les quatre combinacions.']}
];

export function gateCode(task,explain){
  const lines=[];
  function add(code,note){lines.push(explain?code+' // '+note:code)}
  add('void setup() {','Preparem els pins');
  add('  pinMode(4, INPUT);','D4 rep Y del xip');
  if(task.dual)add('  pinMode(7, INPUT);','D7 rep el transport Z');
  add('  pinMode(5, OUTPUT);','D5 controla el verd');
  if(task.pair)add('  pinMode(6, OUTPUT);','D6 controla el vermell');
  add('}','Fi de la preparació');
  add('void loop() {','Repetim la lectura');
  add('  int y = digitalRead(4);',task.one?'El xip ja ha invertit A':'Llegim Y, que val 0 o 1');
  if(task.dual==='sum'){
    add('  int z = digitalRead(7);','Llegim el transport de l’AND');
    add('  digitalWrite(5, y);','El verd val una unitat');
    add('  digitalWrite(6, z);','El vermell val dues unitats');
  }else if(task.chip==='74hc02'){
    add('  bool lliure = (y == HIGH);','Cap seient ocupat?');
    add('  digitalWrite(5, lliure);','Verd si la sala és buida');
  }else if(task.chip==='74hc86'){
    add('  if (y == HIGH) {','Els vots són diferents?');
    add('    digitalWrite(5, HIGH);','Hi ha desacord');
    add('  } else {','Els vots coincideixen');
    add('    digitalWrite(5, LOW);','Apaguem el verd');
    add('  }','Fi de la decisió');
  }else if(task.n===1){
    add('  if (y == HIGH) {','Hi ha algun timbre actiu?');
    add('    digitalWrite(5, HIGH);','Encenem el LED');
    add('  } else {','No sona cap timbre');
    add('    digitalWrite(5, LOW);','Apaguem el LED');
    add('  }','Fi de la decisió');
  }else if(task.pair){
    add('  digitalWrite(6, y);','Vermell si hi ha bloqueig');
    add('  digitalWrite(5, !y);','Verd en el cas contrari');
  }else add('  digitalWrite(5, y);','El verd mostra Y');
  add('}','Tornem a llegir');
  return lines.join('\n')+'\n';
}

// Use the same physical holes, gate models and power rails as in free mode.
export function mountGates(task,board,proto){
  state.components=[];
  state.wires=[];
  const power='#e85648',ground='#273951',a='#1496cb',b='#ba68d3',y='#e58b19';
  function mount(type,holes,rotation=0,props={}){
    const c={id:state.compId++,type,x:0,y:0,mount:{boardId:proto.id,holes,rotation},...props};
    Object.assign(c,componentPose(c,componentDef(c)));
    state.components.push(c);
  }
  function wire(from,to,color,points=[]){
    const end=pin=>({kind:'board',id:pin.startsWith('@')?board.id:proto.id,pin:pin.replace('@','')});
    state.wires.push({id:state.wireId++,from:end(from),to:end(to),color,points:points.map(([x,y])=>({x,y}))});
  }
  const pad=(upper,col,row)=>(upper?'U':'L')+col+'_'+row;
  const rail=(row,col)=>'P'+row+'_'+col;
  wire('@5V','P0_0',power,[[66,468],[-6,468],[-6,64]]);
  wire('@GND','P3_1',ground);
  wire('P1_0','P3_0',ground,[[24,72],[24,200]]);
  function chip(type,col){
    const pins=COMPS[type].pins;
    const holes=Array.from({length:14},(_,i)=>pad(i>=7,col+(i<7?i:13-i),i<7?0:4));
    mount(type,holes,270);
    wire(pad(true,col,0),rail(0,col-1-Math.floor(col/6)),power);
    wire(pad(false,col+6,4),rail(3,col===10?13:20),ground);
    // Keep unused CMOS inputs at a defined level. Leave their outputs open.
    for(const {signal,id} of pins){
      if(!/^[2-6][AB]$/.test(signal))continue;
      const n=Number(id),upper=n>7;
      const x=col+(upper?14-n:n-1);
      const shift=col===18?4:type==='74hc02'&&!upper?3:2;
      wire(pad(upper,x,upper?0:4),rail(upper?1:3,x-shift),ground);
    }
    // Read the pinout from the drawing. The 74HC02 has Y on pin 1, not 3.
    return key=>col+Number(pins.find(p=>p.signal==='1'+key).id)-1;
  }
  function input(col,dest,color,row){
    mount('button',[col-3,col].flatMap(x=>[pad(true,x,0),pad(true,x,1)]),0,{gateInput:col===4?'A':'B'});
    wire(pad(true,col-3,2),rail(0,col===4?1:5),power);
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'10kΩ'});
    wire(pad(false,col,4),rail(3,col===4?3:7),ground);
    wire(pad(true,col,2),pad(false,dest,row),color,[[34+8*col-6,104],[34+8*col-6,144+8*row]]);
  }
  function lamp(col,color,pin,contact){
    mount('led',[pad(true,col,0),pad(true,col+1,0)],0,{ledColor:color});
    mount('resistor',[pad(true,col,3),pad(false,col,1)],90,{value:'330Ω'});
    wire(pad(true,col+1,2),rail(1,contact),ground);
    wire('@~D'+pin,pad(false,col,4),color==='green'?'#22b573':power,[[34+8*col,pin===5?222:235]]);
  }
  const first=chip(task.chip,10);
  input(4,first('A'),a,3);
  if(task.tied)wire(pad(false,first('A'),2),pad(false,first('B'),2),a);
  else if(!task.one)input(9,first('B'),b,2);
  let output=first('Y');
  if(task.chain){
    const invert=chip('74hc04',18);
    wire(pad(false,output,2),pad(false,invert('A'),2),y);
    output=invert('Y');
  }
  if(task.dual){
    const and=chip('74hc08',18);
    wire(pad(false,first('A'),2),pad(false,and('A'),2),a);
    const sum=task.dual==='sum';
    wire(pad(false,first(sum?'B':'Y'),1),pad(false,and('B'),1),sum?b:y);
    wire('@D7',pad(false,and('Y'),4),'#137999',[[166,218]]);
  }
  wire('@D4',pad(false,output,4),y,[[204,211]]);
  const sum=task.dual==='sum';
  lamp(sum?28:26,task.blink?'red':'green',5,sum?24:22);
  if(task.pair)lamp(sum?26:28,'red',6,sum?22:24);
}
