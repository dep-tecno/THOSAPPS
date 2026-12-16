const $=id=>document.getElementById(id);
let context, oscillator, gain, frequency=0;
const notes=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
export function describe(hz) {
  if(!hz)return 'Silenci';
  const n=Math.round(69+12*Math.log2(hz/440));
  return notes[n%12]+(Math.floor(n/12)-1)+' · '+hz+' Hz';
}
function volume() {
  if(!gain)return;
  const slider=$('volume');
  const value=$('volume-controls').hidden ? slider.defaultValue : slider.value;
  const level=frequency && !document.hidden ? Number(value)*.001 : 0;
  gain.gain.setTargetAtTime(level,context.currentTime,.006);
}
// Only called from a user gesture, before compilation starts.
export function enableSound() {
  try {
    if(!context) {
      context=new AudioContext();
      oscillator=context.createOscillator();
      gain=context.createGain();
      gain.gain.value=0;
      oscillator.type='square';
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      context.onstatechange=()=>{$('audio-warning').hidden=context.state==='running'};
    }
    context.resume().catch(()=>{$('audio-warning').hidden=false});
  } catch {$('audio-warning').hidden=false}
}
export function play(hz) {
  if(hz===frequency)return;
  frequency=hz;
  if(hz && oscillator)oscillator.frequency.setValueAtTime(hz,context.currentTime);
  volume();
}
$('volume').oninput=()=>{
  enableSound();
  volume();
};
document.addEventListener('visibilitychange',volume);
window.addEventListener('pagehide',()=>play(0));
