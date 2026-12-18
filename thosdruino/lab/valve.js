// A teaching model of a valve linked to the SG90. Allow for pulse quantisation.
export function opening(servo){
  if(servo?.target==null||servo.angle<=47)return 0;
  if(servo.angle>=133)return 1;
  return (servo.angle-45)/90;
}

// 12 percentage points per simulated second at full flow. No passive drying.
// Integrate on AVR time so pauses, stepping and slow browsers preserve the cycle.
export function soilModel(initial){
  let soil=initial,last=0;
  return {
    dry(){soil=initial},
    sample(servo,cycles){
      soil=Math.min(100,soil+12*opening(servo)*(cycles-last)/16000000);
      last=cycles;
      return Math.round(soil);
    }
  };
}
