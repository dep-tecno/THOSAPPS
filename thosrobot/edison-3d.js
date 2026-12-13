// Both chase cameras use the same wheel positions and rotations.
window.createEdison3D = function (T,scene,box,cylinder) {
    const robot=new T.Group();scene.add(robot);
    box(robot,0,10,0,34,12,25,0xf56c19);box(robot,0,17,0,31,3,23,0xffac42);
    box(robot,-3,19,0,19,2,16,0x233141);
    const wheels=[],lights=[];
    for(const side of [-1,1]){
      const wheel=new T.Group();wheel.position.set(0,10,side*16);robot.add(wheel);wheels.push(wheel);
      cylinder(wheel,0,0,0,10,7,0x141d2a).rotation.x=Math.PI/2;
      for(let i=0;i<14;i++){
        const a=i*Math.PI*2/14;
        box(wheel,10*Math.cos(a),10*Math.sin(a),0,1.6,2.2,7.5,0x354151).rotation.z=a;
      }
      const led=box(robot,11,19,side*7,6,2,4,0xffffff);
      led.material=new T.MeshBasicMaterial();lights.push(led);
    }
    const shadow=new T.Mesh(new T.CircleGeometry(22,28),new T.MeshBasicMaterial({color:0x361825,transparent:true,opacity:.38}));
    shadow.rotation.x=-Math.PI/2;shadow.position.set(3,.4,2);robot.add(shadow);
    return (pose) => {
      robot.position.set(pose.x,0,pose.y);robot.rotation.y=-pose.angle;
      wheels[0].rotation.z=-pose.leftWheel;wheels[1].rotation.z=-pose.rightWheel;
      lights.forEach((light,i)=>light.material.color.setHex((i?pose.rightLed:pose.led)?0xfffc83:0x922318));
    };
};
