// From THOSAPPS, with AVR_TGZ pointing to the local @silinx/avr-gcc archive.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const p=await browser.newPage({viewport:{width:1180,height:710}});
  const errors=[];
  p.setDefaultTimeout(16000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  try{
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname==='registry.npmjs.org')return route.fulfill({path:process.env.AVR_TGZ,headers:{'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'}});
      if(url.hostname!=='127.0.0.1')return route.abort();
      return route.fulfill({path:'.'+url.pathname}).catch(()=>route.abort());
    });
    await p.goto('http://127.0.0.1:8742/thosdruino/index.html');
    await p.evaluate(()=>{
      addBoard('uno');
      window.Worker=class extends Worker{
        postMessage(data,...rest){
          if(data?.flash)window.simulated=data.flash.slice();
          super.postMessage(data,...rest);
        }
        constructor(url,options){
          super(url,options);
          if(!String(url).includes('simulator.js'))return;
          window.simTest=this;
          window.frame=null;
          window.messages='';
          this.addEventListener('message',({data})=>{
            window.frame=data;
            if(data.tx)window.messages=(window.messages+String.fromCharCode(...data.tx)).slice(-2000);
          });
        }
      };
    });
    await p.click('#programa');
    const run=async (components,source)=>{
      const wiring=await p.evaluate(async parts=>{
        const {freeCircuit,selectedBoard}=await import('./lab/circuit.js');
        const board=selectedBoard();
        state.wires=[];
        state.components=parts.map(([type,,value],i)=>({id:1+i,type,value,x:60+95*(i%4),y:25+105*Math.floor(i/4)}));
        const pin=(i,pin)=>{
          if(!COMPS[parts[i][0]].pins.some(p=>p.id===pin))throw Error(parts[i][0]+'.'+pin);
          return {kind:'comp',id:i+1,pin};
        };
        for(const [i,[,pins]] of parts.entries())for(const [id,target] of Object.entries(pins)){
          const from=pin(i,id);
          let to;
          if(Array.isArray(target))to=pin(...target);
          else{
            const pad=BOARDS[board.type].pins.find(p=>p.id.replace(/^~/,'')===target);
            if(!pad)throw Error('Pin '+target);
            to={kind:'board',id:board.id,pin:pad.id};
          }
          state.wires.push({id:state.wires.length+1,from,to,color:'#61caff',points:[]});
        }
        renderAll();
        const {devices,issues,paths}=freeCircuit(board);
        return {devices,issues,lights:paths.length};
      },components);
      if(!source)return wiring;
      assert.deepEqual(wiring.issues,[]);
      await p.fill('#sketch',source);
      await p.click('#simulate');
      await p.waitForFunction(()=>document.querySelector('#errors').textContent||document.querySelector('#components').classList.contains('simulating'));
      assert.equal(await p.textContent('#errors'),'');
      return wiring;
    };
    const stop=async()=>{
      await p.click('#stop');
      assert(await p.isHidden('#free-controls'));
    };
    const row=type=>p.locator('[data-device="'+type+'"]');
    const slider=(type,value,n=0)=>row(type).locator('input').nth(n).fill(String(value));
    const output=async text=>{
      await p.evaluate(()=>{window.messages=''});
      await p.waitForFunction(t=>messages.includes(t+'\r\n'),text);
    };
    const sketch=(body,setup='')=>'void setup(){Serial.begin(9600);'+setup+'}\nvoid loop(){'+body+'delay(20);}';
    const power={V:'5V',G:'GND'},vcc={VCC:'5V',GND:'GND'},ky={'+':'5V','-':'GND'};
    const led=[['led',{A:[1,'1'],K:'GND'}],['resistor',{2:'D5'}]];
    const blink='void setup(){pinMode(5,OUTPUT);digitalWrite(5,HIGH);}\nvoid loop(){}';
    await run(led,blink);
    await p.waitForSelector('[data-lamp="A"].lit');
    await stop();
    led[1][1][2]='D9';
    await run(led,blink);
    assert.equal(await p.locator('[data-lamp].lit').count(),0);
    await stop();
    assert.equal((await run([['led',{A:'D5',K:'GND'}]])).lights,0);
    const pins=['RX0','TX1',...Array.from({length:12},(_,i)=>'D'+(i+2)),...Array.from({length:6},(_,i)=>'A'+i)];
    const all=await run(pins.map(pin=>['button',{1:pin,3:'GND'}]));
    assert.deepEqual(all.devices.map(d=>d.pins.digital),pins.map((_,n)=>n));
    console.log('20 Uno GPIOs and rewired LED OK');
    const example=require('node:fs').readFileSync(__dirname+'/../README.md','utf8')
      .split('### Tria dels pins al muntatge lliure')[1].split('```cpp')[1].split('```')[0].trim();
    await run([['pot',{...power,W:'A2'}],['traffic-light',{GND:'GND',Y:'D6'}]],example);
    await slider('pot',25);
    await p.waitForFunction(()=>Math.abs(frame.freeFrame.brightness[6]-.25)<.04);
    await slider('pot',75);
    await p.waitForFunction(()=>Math.abs(frame.freeFrame.brightness[6]-.75)<.04);
    await stop();
    await run([['button',{1:'D11',3:'5V'}],['resistor',{1:'D11',2:'GND'}]],
      sketch('Serial.println(digitalRead(11));','pinMode(11,INPUT);'));
    await output('0');
    await row('button').locator('button').focus();
    await p.keyboard.down('Enter');await output('1');await p.keyboard.up('Enter');await output('0');
    await stop();
    console.log('README circuit, 25/75% PWM and pull-down button OK');
    const analog=[['pot',{...power,W:'A2'}],['ldr',{1:'5V',2:'A4'}],['resistor',{1:'A4',2:'GND'}],
      ['yl-69',{...vcc,AO:'A5'}],['rain',{...vcc,AO:'A3'}],['mq2',{...vcc,AO:'A1'}],
      ['traffic-light',{GND:'GND',Y:'D6',G:'A0',R:'D12'}]];
    await run(analog,sketch('Serial.print(analogRead(A2)); Serial.print(","); Serial.print(analogRead(A4)); Serial.print(","); Serial.print(analogRead(A5)); Serial.print(","); Serial.print(analogRead(A3)); Serial.print(","); Serial.println(analogRead(A1)); analogWrite(6,analogRead(A2)/4);','pinMode(A0,OUTPUT);digitalWrite(A0,HIGH);'));
    await slider('pot',50);await slider('ldr',50);await slider('yl-69',80);await slider('rain',20);await slider('mq2',701);
    await output('512,512,420,790,701');
    await p.waitForFunction(()=>Math.abs(frame.freeFrame.brightness[6]-.5)<.05);
    assert(await p.isVisible('[data-lamp="G"].lit'));
    assert.equal(await p.locator('[data-lamp="R"].lit').count(),0);
    if(process.env.GUIDE_SCREEN)await p.screenshot({path:'../.proves-uno/free-controls.png'});
    await stop();
    console.log('Analog inputs, PWM and A0 as GPIO OK');
    const digital=[['button',{1:'D2',3:'GND'}],['ky020',{...ky,S:'D6'}],['ky002',{...ky,S:'A3'}],
      ['pir',{...power,O:'D4'}],['ky032',{...power,O:'D10'}],['line-ir',{...ky,S:'D5'}],['flame-ir',{...vcc,DO:'D7'}]];
    await run(digital,sketch('Serial.print(digitalRead(2));Serial.print(digitalRead(6));Serial.print(digitalRead(A3));Serial.print(digitalRead(4));Serial.print(digitalRead(10));Serial.print(digitalRead(5));Serial.println(digitalRead(7));','pinMode(2,INPUT_PULLUP);pinMode(6,INPUT_PULLUP);pinMode(A3,INPUT_PULLUP);'));
    await output('1110100');
    await p.evaluate(()=>{
      const c=state.components[0];
      c.x=state.boards[0].x+40;
      c.y=state.boards[0].y+45;
      renderAll();
    });
    const target=await p.locator('#comp-1').boundingBox();
    await p.mouse.move(target.x+target.width/2,target.y+target.height/2);
    await p.mouse.down();
    await output('0110100');
    await p.mouse.up();
    await output('1110100');
    const btn=row('button').locator('button');
    await btn.focus();await p.keyboard.down('Space');await output('0110100');await p.keyboard.up('Space');
    for(const type of ['ky020','ky032','line-ir','flame-ir','pir'])await row(type).locator('button').click();
    await output('1011011');
    await row('ky002').locator('button').click();
    await p.waitForFunction(()=>messages.includes('1001011'));
    await output('1011011');
    await stop();
    console.log('Digital inputs across ports B, C and D OK');
    await run([['dht11',{...power,D:'D7'}],['hc-sr04',{...power,T:'A3',E:'D11'}]],'#include "THOSDHT.h"\nTHOSDHT d(7);\n'+sketch('if(d.llegir()){Serial.print(d.temperatura());Serial.print(",");Serial.println(d.humitat());}digitalWrite(A3,HIGH);delayMicroseconds(12);digitalWrite(A3,LOW);Serial.println(pulseInLong(11,HIGH,30000)/58);delay(1050);','pinMode(A3,OUTPUT);'));
    await slider('dht11',32);await slider('dht11',64,1);await slider('hc-sr04',35);
    await output('32,64');
    await p.waitForFunction(()=>/3[45]\r\n/.test(messages));
    await row('hc-sr04').locator('button').click();await output('0');
    await stop();
    console.log('DHT11 and HC-SR04 on separate ports OK');
    await run([['mic4',{...vcc,AO:'A5',DO:'D12'}],['buzzer',{'+':'D4','-':'GND'}]],
      sketch('Serial.print(digitalRead(12));Serial.print(",");Serial.println(analogRead(A5));','tone(4,440);'));
    await output('0,512');
    await row('mic4').getByText('Soroll fort').click();
    await p.waitForFunction(()=>/1,(?!512)\d+/.test(messages)&&Math.abs(frame.freeFrame.values[1]-440)<4);
    await stop();
    console.log('KY-037 and tone on D4 OK');
    const supply=['supply5',{GND:'GND'}];
    await run([supply,['servo',{G:'GND',V:[0,'5V'],S:'D4'}],['servo',{G:'GND',V:[0,'5V'],S:'A1'}]],
      '#include <Servo.h>\nServo a,b;\nvoid setup(){a.attach(4);b.attach(A1);a.write(45);b.write(135);}\nvoid loop(){}');
    await p.waitForFunction(()=>frame.freeFrame.values.every((s,i)=>Math.abs(s.angle-(i?135:45))<2));
    await stop();
    console.log('Two simultaneous SG90 OK');
    const driver={VS:[0,'5V'],GND:'GND','5V':'5V',ENA:'D5',IN1:'D8',IN2:'D7'};
    const motors=[supply,['l298n2',{...driver,ENB:'D9',IN3:'A1',IN4:'D2'}],['motor',{'+':[1,'OUT1'],'-':[1,'OUT2']}],['motor',{'+':[1,'OUT3'],'-':[1,'OUT4']}]];
    const drive='void setup(){pinMode(8,OUTPUT);pinMode(7,OUTPUT);pinMode(A1,OUTPUT);pinMode(2,OUTPUT);digitalWrite(8,HIGH);digitalWrite(2,HIGH);analogWrite(5,128);analogWrite(9,220);}\nvoid loop(){}';
    await run(motors,drive);
    await p.waitForFunction(()=>Math.abs(frame.freeFrame.values[0].drive-.5)<.03&&frame.freeFrame.values[1].drive<-.8);
    await stop();
    await run([supply,['l298n',driver],motors[2]],drive);
    await p.waitForFunction(()=>Math.abs(frame.freeFrame.values[0].drive-.5)<.03);
    await stop();
    console.log('L298N single and dual OK');
    await run([['pot',{...power,W:'A3'}],['pot',{...power,W:'A5'}]],
      sketch('Serial.print(analogRead(A3));Serial.print(",");Serial.println(analogRead(A5));'));
    await row('pot').first().locator('input').fill('100');
    await row('pot').last().locator('input').fill('25');
    await output('1023,256');
    await p.click('#simulate');
    await p.waitForFunction(()=>frame.mode==='paused');
    await p.click('#restart');
    await p.waitForSelector('[data-device="pot"]');
    await output('0,0');
    await stop();
    console.log('Two independent potentiometers, pause and restart OK');
    const bad=await run([['pot',{...power,W:'A2'}],['rain',{...vcc,AO:'A2'}],['dht11',{V:'5V',D:'D4'}],['servo',{...power,S:'D10'}]]);
    assert.equal(bad.devices.length,0);
    assert.equal(bad.issues.length,3);
    await run([['pir',{...power,O:'D6'}]],sketch('','pinMode(6,OUTPUT);'));
    await row('pir').getByText('D6 està en mode OUTPUT').waitFor();
    await stop();
    // Each RGB channel has its own resistor and PWM output.
    const colourParts=[];
    for(const type of ['ky009','ky016','ky011']){
      const pins={'-':'GND'};
      for(const [key,pad] of Object.entries({R:'D3',G:'D5',B:'D6'})){
        if(type==='ky011'&&key==='B')continue;
        pins[key]=[colourParts.length,'1'];
        colourParts.push(['resistor',{2:pad}]);
      }
      colourParts.push([type,pins]);
    }
    await run(colourParts,'void setup(){analogWrite(3,255);analogWrite(5,128);analogWrite(6,64);}\nvoid loop(){}');
    await p.waitForFunction(()=>[...document.querySelectorAll('[data-emitter]')].every(e=>{
      const [r,g,b]=e.style.fill.match(/\d+/g)?.map(Number)||[];
      return r===255&&Math.abs(g-128)<5&&(Math.abs(b-64)<5||b===0);
    }));
    assert.equal(await p.locator('[data-emitter]').count(),3);
    assert.deepEqual(await p.locator('[data-emitter]').evaluateAll(list=>list.map(e=>Number(e.style.fill.match(/\d+/g).at(-1))>0)),[true,true,false]);
    await stop();
    const noGround=await run([['ky016',{R:[1,'1']}],['resistor',{2:'D6'}]]);
    assert.equal(noGround.devices.length,0);
    console.log('RGB and bicolour mixing, PWM and missing GND OK');
    const outputs=[['ky019',{...power,C:'D7',COM:'5V'}],
      ['resistor',{1:[0,'NC']}],['led',{A:[1,'2'],K:'GND'}],
      ['resistor',{1:[0,'NO']}],['led',{A:[3,'2'],K:'GND'}],
      ['ky012',{'+':'D2','-':'GND'}],['ky008',{'+':'D4','-':'GND'}],
      ['ky027',{...power,S:'A3',L:[8,'1']}],['resistor',{2:'D9'}],
      ['ky034',{'+':[10,'1'],'-':'GND'}],['resistor',{2:'D12'}]];
    await run(outputs,sketch('bool on=digitalRead(A3); digitalWrite(7,on);digitalWrite(2,on);digitalWrite(4,on);digitalWrite(9,on);digitalWrite(12,on);',
      'pinMode(A3,INPUT);pinMode(7,OUTPUT);pinMode(2,OUTPUT);pinMode(4,OUTPUT);pinMode(9,OUTPUT);pinMode(12,OUTPUT);'));
    await p.waitForSelector('#comp-3 [data-lamp].lit');
    assert.equal(await p.locator('#comp-5 [data-lamp].lit').count(),0);
    await row('ky027').locator('button').click();
    await p.waitForSelector('#comp-5 [data-lamp].lit');
    assert.equal(await p.locator('#comp-3 [data-lamp].lit').count(),0);
    assert.equal(await p.getAttribute('#comp-7 [data-beam]','opacity'),'1');
    assert.match(await p.textContent('#pitch'),/2500 Hz/);
    assert.equal(await p.locator('#comp-6.sounding').count(),1);
    await row('ky034').getByText('Color 2 de 7').waitFor();
    await row('ky027').locator('button').click();
    await p.waitForSelector('#comp-3 [data-lamp].lit');
    assert.equal(await p.getAttribute('#comp-7 [data-beam]','opacity'),'0');
    assert.match(await p.textContent('#pitch'),/Silenci/);
    await stop();
    console.log('KY-027 input and LED, relay NC/NO, laser, active sound and seven-colour LED OK');
    const thermometer=require('node:fs').readFileSync(__dirname+'/../README.md','utf8')
      .split('#### Termòmetre [KY-001]')[1].split('```cpp')[1].split('```')[0].trim();
    await run([['ky001',{...ky,S:'A4'}]],thermometer);
    await output('22.00');
    await slider('ky001',-12);
    await output('-12.00');
    await row('ky001').locator('button').click();
    await output('Error');
    await row('ky001').locator('button').click();
    await output('-12.00');
    await stop();
    console.log('KY-001 1-Wire, signed conversion, missing sensor and recovery OK');

    const click=type=>row(type).locator('button').click();
    const readings=list=>sketch(list.map((expr,i)=>i===list.length-1?'Serial.println('+expr+');':
      'Serial.print('+expr+');Serial.print(",");').join(''));
    await run(['ky003','ky010','ky017','ky021','ky031'].map((type,i)=>[type,{...ky,S:['A3','D3','D6','D9','D12'][i]}]),
      readings(['A3',3,6,9,12].map(pin=>'digitalRead('+pin+')')));
    await output('1,0,0,1,1');
    for(const id of ['ky003','ky010','ky017','ky021'])await click(id);
    await output('0,1,1,0,1');
    assert.equal(await p.locator('#comp-3.pushed [data-tilt-ball]').count(),1);
    await click('ky031');
    await p.waitForFunction(()=>messages.includes('0,1,1,0,0'));
    await output('0,1,1,0,1');
    await stop();
    console.log('Hall, barrier, tilt, reed and timed knock OK');

    const mixed=[['ky013',{...ky,A:'A4'}],['ky028',{...ky,A:'A2',S:'D6'}],
      ['ky024',{...ky,A:'A0',D:'D4'}],['ky035',{...ky,A:'A3'}],
      ['ky025',{...ky,A:'A5',S:'D9'}],['ky036',{...ky,A:'A1',S:'D8'}]];
    await run(mixed,readings([4,2,0,3,5,1].map(n=>'analogRead(A'+n+')')
      .concat([6,4,9,8].map(n=>'digitalRead('+n+')'))));
    await output('512,512,512,512,1023,0,0,0,0,0');
    await slider('ky013',45);
    await slider('ky028',45);
    await slider('ky024',50);
    await slider('ky035',-50);
    await click('ky025');
    await slider('ky036',100);
    await output('310,310,712,312,0,1023,1,1,1,1');
    await slider('ky024',70,1);
    await slider('ky028',60,1);
    await output('310,310,712,312,0,1023,0,0,1,1');
    await stop();
    assert.equal((await run([['ky028',{...ky,S:'D7'}],['ky024',{...ky,A:'A4'}]])).devices.length,2);
    assert.equal((await run([['ky028',{...ky,S:'A5',A:'A5'}]])).devices.length,0);
    assert.equal((await run([['ky013',{...ky,A:'D3'}],['ky038',{A:'A0',G:'GND'}]])).devices.length,0);
    const collision=await run([['ky001',{...ky,S:'A0'}],['ky003',{...ky,S:'A0'}]]);
    assert.equal(collision.devices.length,0);
    assert.match(collision.issues.join(' '),/dues fonts/);
    await run([['ky024',{...ky,A:'A3'}],['ky024',{...ky,D:'D3'}]],
      readings(['analogRead(A3)','digitalRead(3)']));
    const hall=row('ky024');
    await hall.first().locator('input').fill('40');
    await output('672,0');
    await hall.last().locator('input').first().fill('90');
    await output('672,1');
    await stop();
    console.log('Six ADC inputs, independent digital thresholds, optional outputs and incomplete wiring OK');

    await run([['ky039',{...ky,S:'A1'}],['ky038',{'+':'5V',G:'GND',A:'A3',D:'D11'}]],
      readings(['digitalRead(11)','analogRead(A3)','analogRead(A1)']));
    await output('0,512,0');
    await slider('ky039',120);
    await click('ky039');
    await output('0,512,720');
    await output('0,512,460');
    await click('ky039');
    await row('ky038').getByText('Soroll fort').click();
    await p.waitForFunction(()=>/^1,(?!512)\d+,0\r?$/m.test(messages));
    await stop();
    console.log('Synthetic heartbeat and KY-038 microphone OK');
    const guide=require('node:fs').readFileSync(__dirname+'/../README.md','utf8');
    const codeFor=heading=>guide.split('#### '+heading)[1].split('```cpp')[1].split('```')[0].trim();
    const joy=['ky023',{...ky,X:'A3',Y:'A1',B:'D7'}];
    const rotary=['ky040',{G:'GND','+':'5V',C:'D8',D:'A2',S:'D4'}];
    await run([joy],codeFor('Joystick KY-023'));
    const pad=row('ky023').locator('.stick-pad');
    await output('512,512,1');
    await pad.focus();
    await p.keyboard.down('ArrowLeft');
    await p.keyboard.down('ArrowUp');
    await output('0,1023,1');
    await p.keyboard.up('ArrowLeft');
    await p.keyboard.up('ArrowUp');
    await output('512,512,1');
    const rect=await pad.boundingBox();
    await p.mouse.move(rect.x+rect.width-6,rect.y+rect.height-6);
    await p.mouse.down();
    await output('1023,0,1');
    await p.mouse.move(20,20);
    await output('0,1023,1');
    await p.mouse.up();
    await output('512,512,1');
    const joyButton=row('ky023').getByText('Prem SW');
    await joyButton.focus();
    await p.keyboard.down('Space');
    await output('512,512,0');
    await p.keyboard.up('Space');
    await output('512,512,1');
    await p.evaluate(()=>{
      state.components[0].x=state.boards[0].x+40;
      state.components[0].y=state.boards[0].y+45;
      renderAll();
    });
    const handle=await p.locator('#comp-1 [data-stick-area]').boundingBox();
    await p.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);
    await p.mouse.down();
    await p.mouse.move(handle.x+handle.width,handle.y);
    await output('1023,1023,1');
    await p.mouse.up();
    await output('512,512,1');
    await stop();
    assert.equal(await p.getAttribute('#comp-1 [data-stick]','transform'),null);
    console.log('Joystick guide, keyboard, switch, panel and PCB drag, return to centre OK');

    await run([rotary],codeFor('Encoder KY-040'));
    const dial=row('ky040');
    const turnRight=dial.getByText('Dreta',{exact:false});
    const turnLeft=dial.getByText('Esquerra',{exact:false});
    const line=async n=>p.waitForFunction(n=>messages.split('\r\n').includes(String(n)),n);
    await turnRight.click();await line(1);
    await turnRight.click();await line(2);
    await p.evaluate(()=>{window.messages=''});
    await turnLeft.click();await line(1);
    await dial.getByText('Prem SW').focus();
    await p.keyboard.down('Enter');await line(0);await p.keyboard.up('Enter');
    await turnLeft.click();await line(-1);
    await p.click('#simulate');
    await p.waitForFunction(()=>frame.mode==='paused');
    await turnLeft.click();
    await turnLeft.click();
    assert.equal(await p.evaluate(()=>frame.freeFrame.values[0].steps),0);
    await p.click('#simulate');
    await line(-3);
    await p.waitForFunction(()=>frame.freeFrame.values[0].steps===-2);
    await stop();
    console.log('Encoder guide, direction, reset in sketch, queued steps and pause OK');

    const axisOnly=['ky023',{...ky,X:'A5'}];
    const otherDial=['ky040',{G:'GND','+':'5V',C:'D2',D:'D10'}];
    await run([axisOnly,otherDial], 'volatile int pos=0;\nvoid countStep(){pos+=digitalRead(10)?1:-1;}\n'+
      sketch('Serial.print(analogRead(A5));Serial.print(",");Serial.println(pos);',
      'pinMode(2,INPUT_PULLUP);pinMode(10,INPUT_PULLUP);attachInterrupt(digitalPinToInterrupt(2),countStep,FALLING);'));
    await output('512,0');
    await turnRight.click();
    await output('512,1');
    await pad.focus();await p.keyboard.down('ArrowRight');await output('1023,1');await p.keyboard.up('ArrowRight');
    await turnLeft.click();await output('512,0');
    await stop();
    const invalid=await run([['ky023',{...ky,X:'D3'}],['ky040',{G:'GND',C:'D2',D:'D3'}]]);
    assert.equal(invalid.devices.length,0);
    assert.match(invalid.issues.join(' '),/VRx/);
    assert.equal((await run([['ky023',{...ky,X:'A0',Y:'A0'}]])).devices.length,0);
    assert.equal((await run([axisOnly,['ky040',{...rotary[1],S:'A5'}]])).devices.length,0);
    await run([joy,rotary],sketch('','pinMode(8,OUTPUT);'));
    await row('ky023').getByText(/SW necessita INPUT_PULLUP/).waitFor();
    await dial.getByText(/D8 està en mode OUTPUT/).waitFor();
    await stop();
    console.log('Simultaneous controls, optional signals, interrupt on D2, wiring and pinMode checks OK');
    const lcd=['lcd',{VSS:'GND',VDD:'5V',V0:'GND',RW:'GND',RS:'D12',E:'D11',D4:'D5',D5:'D4',D6:'D3',D7:'D2'}];
    const oled=['oled',{VCC:'3V3',GND:'GND',SDA:'SDA',SCL:'SCL'}];
    await run([lcd],codeFor('LCD 16×2'));
    const lcdText=()=>p.locator('#comp-1 [data-lcd-image]').textContent();
    await p.waitForFunction(()=>document.querySelector('#comp-1 [data-lcd-image]')?.textContent==='THOSDRUINO0s');
    assert.equal(await row('lcd').locator('[data-lcd-image]').textContent(),await lcdText());
    await p.waitForFunction(()=>document.querySelector('#comp-1 [data-cell="16"]')?.textContent==='1');
    await stop();
    assert.equal(await p.locator('[data-lcd-image]').count(),0);
    const changed=['lcd',{...lcd[1],RS:'A0',E:'D8',V0:[1,'W'],A:[2,'1'],K:'GND'}];
    const peripherals=[['pot',power],['resistor',{2:'5V'}]];
    const custom='#include <LiquidCrystal.h>\nLiquidCrystal lcd(A0,8,5,4,3,2);\n'+
      'void setup(){lcd.begin(16,2);byte art[]={31,1,2,4,8,16,31,0};lcd.createChar(0,art);lcd.clear();lcd.setCursor(3,1);lcd.write(byte(0));lcd.print("ABC");}\nvoid loop(){}';
    await run([changed,...peripherals],custom);
    await p.waitForSelector('#comp-1 [data-custom="0"]');
    assert.equal(await p.textContent('#comp-1 [data-cell="20"]'),'A');
    assert.equal(await p.getAttribute('#comp-1 [data-lcd-image] rect','fill'),'#bce661');
    await slider('pot',80);
    await row('lcd').getByText('Revisa el contrast').waitFor();
    await slider('pot',0);
    await row('lcd').getByText('4 bits').waitFor();
    await stop();
    await run([lcd],custom);
    await p.waitForFunction(()=>frame.cycles>4500000);
    assert.equal(await lcdText(),'');
    await stop();
    console.log('LCD 16x2 guide, timer, remapped pins, contrast, backlight, CGRAM and strobe mismatch OK');

    await run([oled],codeFor('OLED SSD1306'));
    const pixels='#comp-1 [data-oled-image]';
    await p.waitForFunction(()=>frame.freeFrame.values[0].ram.slice(640).some(Boolean));
    const first=await p.getAttribute(pixels,'d');
    assert(first.length>100);
    await p.waitForFunction(path=>document.querySelector('#comp-1 [data-oled-image]').getAttribute('d')!==path,first);
    assert(await p.evaluate(()=>document.querySelector('#comp-1 [data-oled-image]').getAttribute('d')===
      document.querySelector('#free-controls [data-oled-image]').getAttribute('d')));
    await stop();
    assert.equal(await p.locator('[data-oled-image]').count(),0);
    const alias=['oled',{...oled[1],SDA:'A4',SCL:'A5'}];
    const wire='#include <Wire.h>\nvoid tx(int a,int c,int b){Wire.beginTransmission(a);Wire.write(c);Wire.write(b);Serial.println(Wire.endTransmission());}\n'+
      'void setup(){Serial.begin(9600);Wire.begin();tx(0x3D,0,0xAF);tx(0x3C,0,0xAF);tx(0x3C,0x40,1);}\nvoid loop(){}';
    await run([alias],wire);
    await p.waitForFunction(()=>messages.includes('2\r\n0\r\n0\r\n'));
    assert.equal(await p.getAttribute(pixels,'d'),'M127 63h1v1H127z');
    await stop();
    await run([],wire);
    await p.waitForFunction(()=>messages.includes('2\r\n2\r\n2\r\n'));
    await stop();
    for(const broken of [
      [['lcd',{...lcd[1],E:'D12'}]],
      [['lcd',{...lcd[1],RW:'5V'}]],
      [['oled',{...oled[1],SDA:'A5',SCL:'A4'}]],
      [oled,alias],
      [oled,['pot',{...power,W:'A4'}]]
    ]){
      const result=await run(broken);
      assert(result.issues.length);
      assert(!result.devices.some(d=>['lcd','oled'].includes(d.type)));
    }
    console.log('OLED animation and I2C aliases, raw Wire writes, ACK/NACK, missing display, conflicts OK');
    const eight=['lcd',{...lcd[1],D0:'D6',D1:'D7',D2:'D8',D3:'D9'}];
    const both='#include <LiquidCrystal.h>\nLiquidCrystal lcd(12,11,6,7,8,9,5,4,3,2);\n'+
      codeFor('OLED SSD1306').replace('void setup() {','void setup() { lcd.begin(16,2); lcd.print("DUES");');
    await run([eight,oled],both);
    await p.waitForFunction(()=>frame.freeFrame.values[1].ram.some(Boolean));
    assert.equal(await lcdText(),'DUES');
    await row('lcd').getByText('8 bits').waitFor();
    await stop();
    console.log('LCD 8-bit and OLED together OK');
    const irTx=[['ky005',{S:[1,'1'],'-':'GND'}],['resistor',{2:'D3'}]];
    const irRx=['ky022',{...ky,S:'D2'}];
    const btParts=[['hc05',{VCC:'5V',GND:'GND',TX:'D10',RX:[1,'2']}],['resistor',{1:'D11',2:[2,'1']},'1kΩ'],['resistor',{2:'GND'},'2kΩ']];
    const imu=['mpu6050',{VCC:'3V3',GND:'GND',SDA:'A4',SCL:'A5'}];
    const irProgram=codeFor('Infraroigs KY-005 i KY-022');
    await run([...irTx,irRx],irProgram);
    await output('45');
    await p.waitForFunction(()=>frame.freeFrame.values.every(v=>v.bursts>=34));
    await stop();
    await run([...irTx,irRx],irProgram.replace('0x45','0x47'));
    await output('47');await stop();
    await run([irRx],irProgram.replace('IrSender.sendNEC(0, 0x45, 0);',''));
    await row('ky022').getByText('NEC 0x46').click();
    await output('46');await stop();
    await run([...irTx,irRx],sketch('Serial.println(digitalRead(2));','pinMode(3,OUTPUT);digitalWrite(3,HIGH);'));
    await output('1');
    assert.equal(await p.evaluate(()=>frame.freeFrame.values[1].bursts),0);
    await stop();
    assert.equal((await run([['ky005',{S:'D3','-':'GND'}]])).devices.length,0);
    console.log('IRremote NEC, two compiled commands, virtual remote, no DC detection OK');

    const mpu=codeFor('MPU6050 per I²C');
    await run([imu],mpu);
    await output('0,0,16384,-3920,0,0,0');
    await slider('mpu6050',90);
    await output('0,16384,0,-3920,0,0,0');
    await slider('mpu6050',-30,4);
    await output('0,16384,0,-3920,0,0,-3930');
    await row('mpu6050').getByText('Posa a nivell').click();
    await output('0,0,16384,-3920,0,0,0');
    await stop();
    const second=['mpu6050',{...imu[1],ADO:'3V3'}];
    await run([second],mpu);
    await output('Error I2C');await stop();
    const screen=['oled',{...imu[1]}];
    await run([second,screen],mpu.replace('0x68','0x69').replace('Wire.begin();',
      'Wire.begin();Wire.beginTransmission(0x3C);Wire.write(0);Wire.write(0xAF);Wire.endTransmission();'));
    await output('0,0,16384,-3920,0,0,0');
    assert(await p.evaluate(()=>frame.freeFrame.values[1].on));
    await stop();
    assert.equal((await run([imu,imu])).devices.length,0);
    assert.equal((await run([imu,second,screen])).devices.length,3);
    console.log('MPU6050 axes, repeated start, NACK, addresses, OLED sharing and conflict OK');

    const radio=codeFor('HC-05 amb terminal virtual');
    await run(btParts,radio);
    const sendBT=async message=>{
      await row('hc05').locator('input').fill(message);
      await row('hc05').getByText('Envia',{exact:true}).click();
    };
    await p.waitForFunction(()=>document.querySelector('.bt-log').textContent.includes('Hola!'));
    await sendBT('ABC');
    await p.waitForFunction(()=>messages.includes('ABC'));
    await p.evaluate(()=>{window.simTest.postMessage({rx:[88,89,90]})});
    await p.waitForFunction(()=>document.querySelector('.bt-log').textContent.includes('XYZ'));
    await row('hc05').getByText('Neteja').click();
    await p.waitForFunction(()=>!document.querySelector('.bt-log').textContent);
    await stop();
    const hardware=JSON.parse(JSON.stringify(btParts));
    hardware[0][1].TX='RX0';
    hardware[1][1][1]='TX1';
    await run(hardware,sketch('if(Serial.available())Serial.write(Serial.read());'));
    await sendBT('Z');
    await p.waitForFunction(()=>document.querySelector('.bt-log').textContent==='Z');
    await stop();
    assert.equal((await run([['hc05',{...btParts[0][1],RX:'D11'}]])).devices.length,0);
    assert.equal((await run([btParts[0],btParts[1],['resistor',{2:'GND'},'10kΩ']])).devices.length,0);
    console.log('HC-05 SoftwareSerial, UART, divider and bidirectional terminal OK');
    const mounts=await p.evaluate(()=>{
      const previous=state.boards.slice(),previousParts=state.components;
      const board={id:77,type:'proto830',x:0,y:0,rot:0};
      state.boards.push(board); state.components=[];
      const results=[];
      const discrete=['transistor','diode','cap-cer','cap-elec'];
      for(const type of [...Object.keys(logicParts),'ne555','5161as',...discrete]){
        const def=COMPS[type];
        const c={id:123,type,x:0,y:0,rot:type==='5161as'||discrete.includes(type)?0:90};
        const first=worldPoint(c,def,def.pins[0]);
        c.x=178-first.x;c.y=(type==='5161as'?108:68)-first.y;
        const mount=findMount(c);
        if(!mount||mount.holes.length!==def.pins.length)results.push(type);
      }
      state.boards=previous;state.components=previousParts;
      return results;
    });
    assert.deepEqual(mounts,[]);
    console.log('Discrete components, functional DIP packages and digit fit the breadboard');
    const npn=[['transistor',{E:'GND',B:[1,'1'],C:[2,'K']}],['resistor',{2:'D5'},'4.7kΩ'],['led',{A:[3,'2']}],['resistor',{1:'5V'},'330Ω']];
    const rectifier=[['diode',{A:'D5',K:[1,'1']}],['resistor',{2:[2,'A']},'330Ω'],['led',{K:'GND'}]];
    const charge=[['cap-elec',{'+':'A0','-':'GND'},'10µF'],['resistor',{1:'D5',2:'A0'},'10kΩ']];
    for(const parts of [npn,rectifier]){
      await run(parts,sketch('analogWrite(5,128);','pinMode(5,OUTPUT);'));
      await p.waitForSelector('[data-lamp].lit');
      await p.waitForFunction(()=>Math.abs(window.frame?.freeFrame?.brightness[5]-.5)<.05);
      assert.match(await row(parts[0][0]).innerText(),/Conducció/);
      await stop();
    }
    const reverse=await run([['diode',{K:'D5',A:[1,'1']}],...rectifier.slice(1)]);
    assert.equal(reverse.lights,0);
    assert.equal(reverse.issues.length,1);
    assert.match(reverse.issues[0],/1N4007.*invertit/);
    for(const pins of [{E:'GND',B:'D5',C:[2,'K']},{B:[1,'1'],C:[2,'K']},{E:[2,'K'],C:'GND',B:[1,'1']}]){
      assert.equal((await run([['transistor',pins],...npn.slice(1)])).lights,0);
    }
    assert.equal((await run([['diode',{A:'D5',K:[1,'A']}],['led',{K:'GND'}]])).lights,0);
    const combined=[...npn.slice(0,2),['led',{A:[4,'K']}],npn[3],['diode',{A:[3,'2']}]];
    await run(combined,sketch('digitalWrite(5,HIGH);delay(250);digitalWrite(5,LOW);delay(250);','pinMode(5,OUTPUT);'));
    await p.waitForSelector('[data-lamp].lit');
    await p.waitForSelector('[data-lamp].lit',{state:'hidden'});
    await stop();
    assert.equal((await run([['cap-elec',{'+':'GND','-':'A0'}],charge[1]])).devices.length,0);
    assert.equal((await run([charge[0]])).devices.length,0);
    const checkRC=async(parts,n,a,expected)=>{
      const sample='digitalWrite('+n+',HIGH);delay(100);Serial.print(analogRead('+a+'));Serial.print(",");digitalWrite('+n+',LOW);delay(100);Serial.println(analogRead('+a+'));';
      await run(parts,sketch('delay(500);','pinMode('+n+',OUTPUT);'+sample));
      await p.waitForFunction(()=>window.messages.includes('\n'));
      const values=(await p.evaluate(()=>window.messages.trim())).split(',').map(Number);
      for(const [i,v] of expected.entries())assert(Math.abs(values[i]-v)<=3,values.join(','));
      assert(await row(parts[0][0]).locator('meter').isVisible());
      await stop();
    };
    await checkRC(charge,5,'A0',[647,238]);
    await checkRC([charge[0],['resistor',{1:'D5',2:'A0'},'100kΩ']],5,'A0',[97,88]);
    console.log('BC547, 1N4007, PWM, RC and polarity checks OK');
    const truth=sketch('for(int i=0;i<4;i++){digitalWrite(2,i&1);digitalWrite(3,i>>1);Serial.print(digitalRead(4));}Serial.println();','pinMode(2,OUTPUT);pinMode(3,OUTPUT);');
    const gates=[['74hc08','0001'],['74hc32','0111'],['74hc04','1010'],['74hc00','1110'],['74hc02','1000'],['74hc86','0110']];
    for(const [type,table] of gates){
      const io=type==='74hc04'?{1:'D2',2:'D4'}:type==='74hc02'?{1:'D4',2:'D2',3:'D3'}:{1:'D2',2:'D3',3:'D4'};
      await run([[type,{...io,7:'GND',14:'5V'}]],truth);
      await output(table);await stop();
    }
    console.log('Six gate truth tables OK');
    const buttonGate=[['74hc08',{1:[1,'1'],2:'5V',3:'D6',7:'GND',14:'5V'}],['button',{3:'5V'}],['resistor',{1:[1,'1'],2:'GND'},'10kΩ']];
    await run(buttonGate,sketch('Serial.println(digitalRead(6));'));
    await output('0');
    await row('button').locator('button').hover();
    await p.mouse.down();await output('1');await p.mouse.up();await output('0');
    await stop();
    assert.equal((await run(buttonGate.slice(0,2))).devices.length,0);
    const chained=[['74hc08',{1:'D2',2:'D3',3:[1,'1'],7:'GND',14:'5V'}],['74hc04',{2:'D4',7:'GND',14:'5V'}]];
    await run(chained,truth);await output('1110');await stop();
    assert.equal((await run([['74hc08',{1:'D2',2:'D3',3:'5V',7:'GND',14:'5V'}]])).devices.length,0);
    console.log('Logic button, chained logic and output conflicts OK');
    const digitPins=['7','6','4','2','1','9','10','5'];
    const displayParts=(signals)=>[['5161as',{8:'GND'}],...signals.map((target,i)=>['resistor',{1:[1,digitPins[i]],2:target},'1kΩ'])];
    const on=async channels=>p.waitForFunction(expected=>Array.from(document.querySelectorAll('[data-lamp].lit'),el=>el.dataset.lamp).sort().join('')===expected,channels);
    const reg=['74hc595',{8:'GND',10:'5V',11:'D3',12:'D4',13:'GND',14:'D2',16:'5V'}];
    const digit595=[reg,...displayParts(['15','1','2','3','4','5','6','7'].map(n=>[0,n]))];
    const out234='pinMode(2,OUTPUT);pinMode(3,OUTPUT);pinMode(4,OUTPUT);';
    await run(digit595,sketch('shiftOut(2,3,MSBFIRST,134);digitalWrite(4,HIGH);digitalWrite(4,LOW);shiftOut(2,3,MSBFIRST,0);',out234));
    await on('BCDP');await stop();
    await run([['resistor',{1:'D2',2:[1,'7']}],['5161as',{3:'GND'}]],sketch('digitalWrite(2,HIGH);',out234));
    await on('A');await stop();
    assert.equal((await run([['5161as',{8:'GND',1:'D2'}]])).lights,0);
    const bcd=['cd4511',{1:'D3',2:'D4',3:'5V',4:'5V',5:'GND',6:'D5',7:'D2',8:'GND',16:'5V'}];
    await run([bcd,...displayParts(['13','12','11','10','9','15','14'].map(n=>[0,n]))],
      sketch('digitalWrite(2,HIGH);digitalWrite(4,HIGH);',out234+'pinMode(5,OUTPUT);'));
    await on('ACDFG');await stop();
    console.log('74HC595 latch, direct 5161AS, decimal point and CD4511 OK');
    const serialIn=['74hc165',{1:'D2',2:'D3',3:'GND',4:'5V',5:'GND',6:'5V',8:'GND',9:'D4',10:'GND',11:'5V',12:'GND',13:'5V',14:'GND',15:'GND',16:'5V'}];
    await run([serialIn],sketch('digitalWrite(2,LOW);digitalWrite(2,HIGH);byte b=0;for(int i=0;i<8;i++){b=(b<<1)|digitalRead(4);digitalWrite(3,HIGH);digitalWrite(3,LOW);}Serial.println(b);','pinMode(2,OUTPUT);pinMode(3,OUTPUT);'));
    await output('165');await stop();
    const priority=['74hc148',{1:'5V',2:'GND',3:'5V',4:'5V',5:'GND',6:'D2',7:'D3',8:'GND',9:'D4',10:'5V',11:'GND',12:'5V',13:'5V',16:'5V'}];
    await run([priority],sketch('Serial.print(digitalRead(2));Serial.print(digitalRead(3));Serial.println(digitalRead(4));'));
    await output('010');await stop();
    console.log('74HC165 parallel load and 74HC148 priority OK');
    const clockParts=[['ne555',{...vcc,RST:'D6',TR:[0,'THR'],OUT:'D2'}],['resistor',{1:'5V',2:[0,'DIS']},'10kΩ'],['resistor',{1:[0,'DIS'],2:[0,'TR']},'10kΩ'],['cap-elec',{'+':[0,'TR'],'-':'GND'},'10µF'],['cd4017',{8:'GND',13:'GND',14:[0,'OUT'],15:'GND',16:'5V'}]];
    await run(clockParts,sketch('Serial.println(pulseInLong(2,HIGH)/1000);','pinMode(6,OUTPUT);digitalWrite(6,HIGH);'));
    await output('138');
    await p.waitForFunction(()=>frame.freeFrame.values[1].count>1);await stop();
    assert.equal((await run(clockParts.slice(0,3))).devices.length,0);
    console.log('NE555 RC pulse width and CD4017 clock OK');
    // A real pull-up on each open collector. Use a separate fixed divider
    // and different Arduino pins from those in the workbook.
    const comparator=['lm393',{1:'D9',2:[1,'W'],3:[2,'2'],4:'GND',5:[4,'1'],6:[0,'3'],7:'D11',8:'5V'}];
    const inputs393=[['pot',power],['ldr',{1:'5V'}],['resistor',{1:[2,'2'],2:'GND'},'10kΩ'],
      ['resistor',{2:'GND'},'10kΩ'],['resistor',{1:[4,'1'],2:'5V'},'10kΩ']];
    const pulls393=[1,7].map(n=>['resistor',{1:[0,String(n)],2:'5V'},'10kΩ']);
    const lmCircuit=[comparator,...inputs393,...pulls393];
    const lmCode=sketch('Serial.print("LM:");Serial.print(digitalRead(9));Serial.println(digitalRead(11));');
    await run(lmCircuit,lmCode);
    await slider('pot',25);
    await output('LM:01');
    await slider('ldr',35);
    await output('LM:11');
    await slider('ldr',85);
    await output('LM:10');
    await slider('pot',90);
    await p.waitForFunction(()=>document.querySelector('[data-device="lm393"]').textContent.includes('fora de rang'));
    await stop();
    for(const i of [6,7]){
      const disconnected=await run(lmCircuit.filter((_,k)=>k!==i));
      assert(disconnected.issues.some(reason=>reason.includes('polarització')));
      assert(!disconnected.devices.some(d=>d.type==='lm393'));
    }
    const missing=await run(lmCircuit.map((part,k)=>k===3?['resistor',{2:'GND'},'10kΩ']:part));
    assert(missing.issues.some(reason=>reason.includes('1IN+')));
    console.log('LM393, pull-ups, floating LDR, voltage range and both comparators OK');
    // Drive each physical data pin separately, walk all eight addresses,
    // then block the chip and verify the complementary outputs again.
    const mux=['74hc151',{1:'D5',2:'D4',3:'D3',4:'D2',5:'D10',6:'D11',7:'A3',8:'GND',
      9:'A2',10:'A1',11:'A0',12:'D9',13:'D8',14:'D7',15:'D6',16:'5V'}];
    await run([mux],sketch(
      'int errors=0;for(int g=0;g<2;g++){digitalWrite(A3,g);'+
      'for(int d=0;d<8;d++){digitalWrite(2+d,HIGH);'+
      'for(int i=0;i<8;i++){for(int k=0;k<3;k++)digitalWrite(A0+k,bitRead(i,k));'+
      'bool y=!g&&d==i;if(digitalRead(10)!=y||digitalRead(11)==y)errors++;}'+
      'digitalWrite(2+d,LOW);}}Serial.print("MUX:");Serial.println(errors);',
      'for(int n=2;n<=9;n++)pinMode(n,OUTPUT);for(int n=A0;n<=A3;n++)pinMode(n,OUTPUT);'));
    await output('MUX:0');
    await stop();
    assert.equal((await run([['74hc151',{...mux[1],5:'GND'}]])).devices.length,0);
    console.log('74HC151, 128 input/address/enable cases and output conflict OK');
    // With both clocks tied together, 2D must sample 1Q before 1Q changes.
    const flip=['74hc74',{1:'D5',2:'D2',3:'D3',4:'D4',5:'D6',6:'D7',7:'GND',9:'D8',10:'5V',11:[0,'3'],12:[0,'5'],13:[0,'1'],14:'5V'}];
    const sampleBits='void bits(){Serial.print(digitalRead(6));Serial.print(digitalRead(7));Serial.print(digitalRead(8));}';
    await run([flip],sampleBits+sketch(
      'digitalWrite(3,LOW);digitalWrite(5,LOW);bits();digitalWrite(5,HIGH);'+
      'digitalWrite(2,HIGH);digitalWrite(3,HIGH);bits();digitalWrite(2,LOW);bits();'+
      'digitalWrite(3,LOW);bits();digitalWrite(3,HIGH);bits();digitalWrite(4,LOW);bits();'+
      'digitalWrite(5,LOW);bits();digitalWrite(4,HIGH);Serial.println();',
      'for(int n=2;n<=5;n++)pinMode(n,OUTPUT);digitalWrite(4,HIGH);'));
    await output('010'+'100'+'100'+'100'+'011'+'101'+'110');
    await stop();
    assert.equal((await run([['74hc74',{...flip[1],5:'5V'}]])).devices.length,0);
    console.log('74HC74, shared rising edge, hold, preset, clear and conflicting outputs OK');
    const adcChip=['mcp3008',{1:[1,'W'],2:'5V',3:'GND',9:'GND',10:'D10',11:'D11',12:'D12',13:'D13',14:'GND',15:'5V',16:'5V'}];
    const dacChip=['mcp4921',{1:'5V',2:'D9',3:'D13',4:'D11',5:'GND',6:'5V',7:'GND',8:'A0'}];
    const spiCode='#include <SPI.h>\n'+sketch('digitalWrite(10,LOW);SPI.transfer(1);int v=SPI.transfer(128)&3; v=(v<<8)|SPI.transfer(0);digitalWrite(10,HIGH);Serial.println(v);digitalWrite(9,LOW);SPI.transfer16(0x3000|(v<<2));digitalWrite(9,HIGH);Serial.println(analogRead(A0));','pinMode(9,OUTPUT);pinMode(10,OUTPUT);digitalWrite(9,HIGH);digitalWrite(10,HIGH);SPI.begin();SPI.beginTransaction(SPISettings(1000000,MSBFIRST,SPI_MODE0));');
    await run([adcChip,['pot',power],dacChip],spiCode);
    await output('0\r\n0');
    await slider('pot',50);
    await output('512\r\n512');
    await slider('pot',75);
    await output('768\r\n768');
    await stop();
    console.log('SPI ADC and DAC OK');
    const choose=async type=>p.evaluate(type=>{
      state.boards=[];state.wires=[];state.components=[];
      addBoard(type);
      window.frame=null;
    },type);
    for(const type of ['nano','mega']){
      await choose(type);
      const mega=type==='mega',pin=mega?53:12,analog=mega?'A15':'A7';
      await checkRC([['cap-cer',{'1':'GND','2':analog},'100nF'],['resistor',{1:analog,2:'D'+pin},'1MΩ']],pin,analog,[647,238]);
      const code='#ifndef ARDUINO_AVR_'+(mega?'MEGA2560':'NANO')+'\n#error bad board\n#endif\n'+sketch('digitalWrite('+pin+', HIGH);digitalWrite(LED_BUILTIN,HIGH);Serial.println(analogRead('+analog+'));delay(100);digitalWrite(LED_BUILTIN,LOW);delay(100);','pinMode('+pin+',OUTPUT);pinMode(LED_BUILTIN,OUTPUT);');
      await run([['led',{A:[1,'1'],K:'GND'}],['resistor',{2:'D'+pin}],['pot',{...power,W:analog}]],code);
      await p.waitForSelector('[data-lamp].lit');
      await p.waitForSelector('#boards.d13-high [data-board-led]');
      await slider('pot',50);
      await output('512');
      assert.equal(await p.locator('#hex').getAttribute('download'),'muntatge-'+type+'.hex');
      console.log(type,await p.locator('#free-controls').innerText());
      await require('./board-usb.cjs')(p,type);
    }
    await choose('nano');
    assert.equal((await run([['button',{1:'A6',3:'GND'}]])).devices.length,0);
    await run([['pot',{...power,W:'A6'}]],sketch('Serial.println(analogRead(A6));'));
    await slider('pot',25);await output('256');await stop();
    await run([['mcp4921',{1:'5V',2:'D9',3:'D13',4:'D11',5:'GND',6:'5V',7:'GND',8:'A7'}]],
      '#include <SPI.h>\n'+sketch('digitalWrite(9,LOW);SPI.transfer16(0x3800);digitalWrite(9,HIGH);Serial.println(analogRead(A7));','pinMode(9,OUTPUT);digitalWrite(9,HIGH);SPI.begin();'));
    await output('512');await stop();
    await choose('mega');
    await run([], 'void setup(){ for(int n=0;n<70;n++)pinMode(n,OUTPUT); }\nvoid loop(){for(int b=0;b<7;b++){ for(int n=0;n<70;n++)digitalWrite(n,(n>>b)&1); delay(100); }}');
    for(let b=0;b<7;b++)await p.waitForFunction(b=>frame.freeFrame.levels.length===70&&frame.freeFrame.levels.every((level,n)=>Number(level)===((n>>b)&1)),b);
    await stop();
    console.log('Nano DAC at A7 and all 70 Mega GPIOs OK');
    const pwmPins=[2,3,4,5,6,7,8,9,10,11,12,13,44,45,46];
    await run(pwmPins.flatMap((n,i)=>[['led',{A:[2*i+1,'1'],K:'GND'}],['resistor',{2:'D'+n}]]),
      sketch('Serial.println(millis());',pwmPins.map(n=>'analogWrite('+n+',128);').join('')));
    await p.waitForFunction(()=>frame.cycles>1600000);
    const pwm=await p.evaluate(()=>frame.freeFrame.brightness);
    console.log('Mega PWM',Object.keys(pwm).length,'pins');
    assert(pwmPins.every(n=>Math.abs(pwm[n]-.5)<.05));await stop();
    await run([['mpu6050',{...vcc,SDA:'SDA',SCL:'SCL'}]],codeFor('MPU6050 per I²C'));
    await output('0,0,16384,-3920,0,0,0');await stop();
    await run([['button',{1:'RX1',3:'GND'}]],'volatile int count=0;\nvoid hit(){count++;}\n'+sketch('Serial.println(count);','pinMode(19,INPUT_PULLUP);attachInterrupt(digitalPinToInterrupt(19),hit,FALLING);'));
    await output('0');await row('button').locator('button').click();await output('1');await stop();
    await run([['servo',{V:[1,'5V'],G:'GND',S:'D49'}],['supply5',{GND:'GND'}]],'#include <Servo.h>\nServo s;\n'+sketch('s.write(90);','s.attach(49);'));
    await p.waitForFunction(()=>Math.abs(frame.freeFrame.values[0].angle-90)<3);await stop();
    console.log('Mega I2C, external interrupt and servo OK');
    const megaADC=['mcp3008',{1:[1,'W'],2:'5V',3:'GND',9:'GND',10:'D10',11:'D51',12:'D50',13:'D52',14:'GND',15:'5V',16:'5V'}];
    const megaDAC=['mcp4921',{1:'5V',2:'D9',3:'D52',4:'D51',5:'GND',6:'5V',7:'GND',8:'A0'}];
    const megaSPI='#include <SPI.h>\n'+sketch('digitalWrite(10,LOW);SPI.transfer(1);int v=SPI.transfer(128)&3; v=(v<<8)|SPI.transfer(0);digitalWrite(10,HIGH);Serial.println(v);digitalWrite(9,LOW);SPI.transfer16(0x3000|(v<<2));digitalWrite(9,HIGH);Serial.println(analogRead(A0));','pinMode(9,OUTPUT);pinMode(10,OUTPUT);digitalWrite(9,HIGH);digitalWrite(10,HIGH);SPI.begin();SPI.beginTransaction(SPISettings(1000000,MSBFIRST,SPI_MODE0));');
    await run([megaADC,['pot',power],megaDAC],megaSPI);
    await output('0\r\n0');
    await slider('pot',50);
    await output('512\r\n512');
    await slider('pot',75);
    await output('768\r\n768');
    await stop();
    console.log('Mega SPI ADC and DAC OK');
    for(let i=1;i<=3;i++){
      const radio=[['hc05',{...vcc,TX:'RX'+i,RX:[1,'2']}],['resistor',{1:'TX'+i,2:[2,'1']},'1kΩ'],['resistor',{2:'GND'},'2kΩ']];
      await run(radio,sketch('if(Serial'+i+'.available()){Serial'+i+'.write(Serial'+i+'.read());}','Serial'+i+'.begin(9600);'));
      await row('hc05').locator('input').fill('Hola'+i);
      await row('hc05').getByText('Envia',{exact:true}).click();
      await p.waitForFunction(i=>document.querySelector('.bt-log').textContent==='Hola'+i,i);
      await stop();
    }
    console.log('Mega USART1/2/3 with HC-05 OK');
    const checkRange=await p.evaluate(async()=>{
      const {decodeHex}=await import('./lab/uno.js');
      const rec=(kind,offset,...bytes)=>{
        const data=[bytes.length,offset>>8,offset&255,kind,...bytes];
        data.push((-data.reduce((n,b)=>n+b,0))&255);
        return ':'+data.map(n=>n.toString(16).padStart(2,'0')).join('')+'\n';
      };
      const last=rec(1,0);
      const image=decodeHex(rec(4,0,0,2)+rec(0,0,88)+rec(2,0,0x30,0)+rec(0,0xdfff,99)+last,'mega');
      const invalid=[['mega',rec(4,0,0,3)+rec(0,0xe000,0)],['nano',rec(0,0x7800,0)],['uno',rec(0,0x7e00,0)]];
      return [image.flash[131072],image.flash[253951],image.size,...invalid.map(([type,line])=>{
        try{decodeHex(line+last,type);return false}catch{return true}
      })];
    });
    assert.deepEqual(checkRange,[88,99,253952,true,true,true]);
    console.log('Extended HEX and bootloader boundaries OK');
    const large=Array.from({length:5},(_,i)=>'const byte data'+i+'[28000] PROGMEM __attribute__((used))={'+i+'};').join('\n');
    const reads=Array.from({length:5},(_,i)=>'v+=pgm_read_byte_far(pgm_get_far_address(data'+i+'));').join('\n');
    await run([],large+'\n'+sketch('int v=0;'+reads+'Serial.println(v);'));
    await output('10');
    assert(await p.evaluate(()=>simulated.slice(131072).some(v=>v!==255)));
    console.log('Mega image beyond 128 KiB runs');
    await require('./board-usb.cjs')(p,'mega');
    await choose('uno');
    await run([],sketch('Serial.println(1);'));
    await output('1');
    await choose('nano');
    assert(await p.isDisabled('#upload'));
    assert(await p.isHidden('#hex'));
    await p.evaluate(()=>addBoard('mega'));
    assert(await p.isDisabled('#simulate'));
    console.log('Replacing a board invalidates the image and a second board blocks simulation');
    assert.deepEqual(errors,[]);
  }catch(e){
    console.log(await p.evaluate(()=>[document.getElementById('errors')?.textContent,window.messages?.slice(-100),window.frame?.freeFrame]));
    throw e;
  }finally{await browser.close()}
})();
