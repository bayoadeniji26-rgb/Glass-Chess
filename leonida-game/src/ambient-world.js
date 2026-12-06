import { createCharacter, MicroAnimationController } from "./character.js?v=20261206-microanim-2";
export function createAmbientLife(THREE,scene,city={}){const npcs=[];const outfits=[{skinColor:0x8d624a,shirtColor:0x526e78,pantsColor:0x323a43,hairColor:0x1d1b1a,hairStyle:"short"},{skinColor:0xc18d6d,shirtColor:0xa16b54,pantsColor:0x3d4956,hairColor:0x4b2d22,hairStyle:"ponytail",slim:true},{skinColor:0x6d4c3f,shirtColor:0x7c845c,pantsColor:0x303b43,hairColor:0x181615,hairStyle:"short"},{skinColor:0xb9876c,shirtColor:0x7e688b,pantsColor:0x373f4c,hairColor:0x6a422b,hairStyle:"ponytail",slim:true},{skinColor:0x9f7159,shirtColor:0xb19b76,pantsColor:0x354b55,hairColor:0x211d1b,hairStyle:"short"}];const routes=[[[-64,5],[-64,65],[-64,5]],[[-8,-65],[55,-65],[-8,-65]],[[62,65],[62,130],[62,65]],[[130,-8],[130,48],[130,-8]],[[-130,68],[-82,68],[-130,68]]];for(let i=0;i<5;i++){const rig=createCharacter(THREE,{name:"Local "+(i+1),...outfits[i],layers:["casual streetwear","everyday shoes"],bio:"A local resident going about an ordinary day."});rig.root.scale.setScalar(.9);rig.root.position.set(routes[i][0][0],0,routes[i][0][1]);scene.add(rig.root);const animator=new MicroAnimationController(rig);npcs.push({rig,animator,route:routes[i],target:1,speed:1.0+i*.12,clock:0,pause:Math.random()*.8,idleActionTimer:3.5+i*.7});}

// Moving civilian traffic on two connected arterial streets.
function buildTrafficCar(index,spec){
 const root=new THREE.Group(),chassis=new THREE.Group();root.add(chassis);
 const palette=[0x47636a,0x8c463d,0xb8b9b0,0x283e53,0xa77f4b,0x536b50,0x6a5d75,0xd0c8b4];
 const paint=new THREE.MeshStandardMaterial({color:palette[index%palette.length],roughness:.38,metalness:.28});
 const dark=new THREE.MeshStandardMaterial({color:0x20272b,roughness:.56,metalness:.16});
 const glass=new THREE.MeshStandardMaterial({color:0x29434d,roughness:.16,metalness:.24,transparent:true,opacity:.82,side:THREE.DoubleSide});
 const chrome=new THREE.MeshStandardMaterial({color:0xbec5c1,roughness:.24,metalness:.72});
 const rubber=new THREE.MeshStandardMaterial({color:0x171a1e,roughness:.94});
 const rim=new THREE.MeshStandardMaterial({color:0x9da9a7,roughness:.26,metalness:.78});
 const head=new THREE.MeshStandardMaterial({color:0xffebc8,emissive:0xffd69a,emissiveIntensity:.06,roughness:.22});
 const tail=new THREE.MeshStandardMaterial({color:0xb42e2a,emissive:0x7e100d,emissiveIntensity:.48});
 function part(parent,geometry,material,x,y,z){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function sideProfile(shape,width,material){
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:width,steps:1,bevelEnabled:true,bevelSegments:2,bevelSize:.035,bevelThickness:.035,curveSegments:8});
  geometry.rotateY(Math.PI/2);geometry.translate(-width/2,0,0);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;chassis.add(mesh);return mesh;
 }
 const body=new THREE.Shape();
 body.moveTo(-2.25,.3);body.lineTo(2.25,.3);body.lineTo(2.22,.62);body.quadraticCurveTo(2.15,.96,1.72,1.02);
 body.lineTo(-1.67,1.02);body.quadraticCurveTo(-2.15,.98,-2.22,.62);body.closePath();
 sideProfile(body,1.98,paint);
 const cabin=new THREE.Shape();
 cabin.moveTo(-1.15,1.0);cabin.lineTo(-.92,1.56);cabin.quadraticCurveTo(-.84,1.72,-.62,1.73);
 cabin.lineTo(.48,1.73);cabin.quadraticCurveTo(.68,1.7,.8,1.5);cabin.lineTo(1.06,1.0);cabin.closePath();
 sideProfile(cabin,1.64,glass);
 part(chassis,new THREE.BoxGeometry(1.58,.08,.95),paint,0,1.03,-1.55);
 part(chassis,new THREE.BoxGeometry(1.62,.08,.78),paint,0,1.03,1.62);
 part(chassis,new THREE.BoxGeometry(1.44,.08,1.35),paint,0,1.76,-.02);
 const windshield=part(chassis,new THREE.PlaneGeometry(1.4,.56),glass,0,1.39,-1.19);windshield.rotation.x=-.24;
 const rearWindow=part(chassis,new THREE.PlaneGeometry(1.36,.5),glass,0,1.39,1.17);rearWindow.rotation.x=.24;
 for(const side of [-1,1]){
  for(const z of [-.48,.48]){const pane=part(chassis,new THREE.PlaneGeometry(.7,.42),glass,side*.83,1.39,z);pane.rotation.y=side*Math.PI/2;}
  for(const z of [-.98,0,.91])part(chassis,new THREE.BoxGeometry(.065,.64,.075),paint,side*.84,1.38,z);
  part(chassis,new THREE.BoxGeometry(.06,.45,1.7),dark,side*1.01,.73,0);
  part(chassis,new THREE.BoxGeometry(.2,.12,.28),paint,side*1.08,1.35,-1.02);
  part(chassis,new THREE.BoxGeometry(.16,.07,.16),chrome,side*1.12,1.35,-1.02);
 }
 part(chassis,new THREE.BoxGeometry(1.75,.13,.12),dark,0,.46,-2.3);
 part(chassis,new THREE.BoxGeometry(1.76,.13,.12),dark,0,.46,2.3);
 for(const side of [-1,1]){
  part(chassis,new THREE.BoxGeometry(.38,.19,.07),head,side*.64,.87,-2.31);
  part(chassis,new THREE.BoxGeometry(.38,.18,.07),tail,side*.65,.87,2.31);
  part(chassis,new THREE.BoxGeometry(.32,.08,.05),chrome,side*.65,1.0,-2.32);
 }
 part(chassis,new THREE.BoxGeometry(.72,.17,.07),chrome,0,.73,-2.32);
 part(chassis,new THREE.BoxGeometry(.6,.13,.06),chrome,0,.69,2.32);
 const driver=part(chassis,new THREE.SphereGeometry(.16,9,7),new THREE.MeshStandardMaterial({color:0x966b51,roughness:.9}),-.25,1.34,.18);
 part(chassis,new THREE.BoxGeometry(.34,.36,.25),dark,-.25,1.12,.18);
 const wheels=[];
 for(const side of [-1,1])for(const z of [-1.34,1.34]){
  const pivot=new THREE.Group();pivot.position.set(side*.98,.43,z);root.add(pivot);
  const tire=part(pivot,new THREE.CylinderGeometry(.38,.38,.25,20),rubber,0,0,0);tire.rotation.z=Math.PI/2;
  const wheelFace=part(pivot,new THREE.CylinderGeometry(.22,.22,.265,18),rim,0,0,0);wheelFace.rotation.z=Math.PI/2;
  const hub=part(pivot,new THREE.CylinderGeometry(.09,.09,.28,12),chrome,0,0,0);hub.rotation.z=Math.PI/2;
  wheels.push({pivot,front:z<0});
 }
 const roofAntenna=part(chassis,new THREE.CylinderGeometry(.018,.025,.34,6),dark,.52,1.96,.55);roofAntenna.rotation.z=-.12;
 if(index%4===0){
  const taxiTop=new THREE.MeshStandardMaterial({color:0xe0b747,roughness:.48,metalness:.08});
  part(chassis,new THREE.BoxGeometry(.72,.16,.34),taxiTop,0,1.91,-.06);
  part(chassis,new THREE.BoxGeometry(.44,.045,.23),dark,0,2.015,-.06);
 }
 if(index%4===1){
  part(chassis,new THREE.BoxGeometry(1.25,.08,.14),dark,0,1.78,1.8);
  for(const side of [-1,1])part(chassis,new THREE.BoxGeometry(.07,.3,.12),dark,side*.48,1.63,1.8);
 }
 if(index%4===2){
  for(const side of [-1,1]){
   part(chassis,new THREE.BoxGeometry(.055,.12,2.55),chrome,side*.62,1.86,.05);
   part(chassis,new THREE.BoxGeometry(.08,.06,.16),dark,side*.62,1.78,-1.15);
   part(chassis,new THREE.BoxGeometry(.08,.06,.16),dark,side*.62,1.78,1.25);
  }
 }
 if(index%3===1)root.scale.set(1.08,1.13,1.05);
 else if(index%3===2)root.scale.set(1.03,.91,1.08);
 root.position.set(spec.x,0,spec.z);root.rotation.y=spec.yaw;scene.add(root);
 return{root,chassis,wheels,paint,tail,headlights:head,spec,cruiseSpeed:spec.speed,speed:spec.speed,phase:spec.phase||0,turning:false,turnProgress:0};
}
const trafficCars=[];
const roadRows=city.streetCenters||[-240,-160,-80,0,80,160,240];
const mainRow=roadRows[2]??-80,mainColumn=roadRows[4]??80;
const trafficSpecs=[];
for(const direction of [1,-1]){
 for(let slot=0;slot<3;slot++){
  const along=direction>0?(slot===0?38:(-220+slot*195)):(220-slot*195);
  trafficSpecs.push({axis:"x",direction,along,lane:mainRow+(direction>0?2.55:-2.55),yaw:direction>0?-Math.PI/2:Math.PI/2,speed:5.7+slot*.48+Math.random()*.65,phase:slot*2.3+direction*.9,turnPlan:direction===1&&slot===0?"right":null});
 }
}
for(const direction of [1,-1]){
 for(let slot=0;slot<3;slot++){
  const along=direction>0?(-220+slot*195):(220-slot*195);
  trafficSpecs.push({axis:"z",direction,along,lane:mainColumn+(direction>0?-2.55:2.55),yaw:direction>0?Math.PI:0,speed:5.5+slot*.5+Math.random()*.7,phase:slot*2.1+direction*.8});
 }
}
trafficSpecs.forEach((spec,index)=>{
 const config=spec.axis==="x"?{x:spec.along,z:spec.lane,yaw:spec.yaw}:{x:spec.lane,z:spec.along,yaw:spec.yaw};
 trafficCars.push(buildTrafficCar(index,{...config,...spec}));
});
function buildTrafficSignal(x,z,yaw){
 const root=new THREE.Group(),poleMat=new THREE.MeshStandardMaterial({color:0x30383a,roughness:.76,metalness:.26}),caseMat=new THREE.MeshStandardMaterial({color:0x151b1d,roughness:.6,metalness:.22});
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,4.2,8),poleMat);post.position.y=2.1;root.add(post);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.62,1.55,.48),caseMat);head.position.set(0,4.05,0);root.add(head);
 const makeLamp=(color,y)=>{const material=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.07,roughness:.25});const bulb=new THREE.Mesh(new THREE.SphereGeometry(.175,12,10),material);bulb.position.set(0,y,.26);root.add(bulb);return material;};
 const lights={red:makeLamp(0xff342b,4.5),yellow:makeLamp(0xffc13d,4.05),green:makeLamp(0x37d77b,3.6)};
 root.position.set(x,0,z);root.rotation.y=yaw;scene.add(root);return lights;
}
const signalPosition={x:mainColumn,z:mainRow};
const horizontalSignal=buildTrafficSignal(signalPosition.x+10.5,signalPosition.z-10.5,Math.PI/2);
const verticalSignal=buildTrafficSignal(signalPosition.x-10.5,signalPosition.z+10.5,0);
function updateTrafficSignals(time){
 const phase=(time*.34)%8;
 const horizontalState=phase<3.15?"green":(phase<3.55?"yellow":"red");
 const verticalState=phase<3.55?"red":(phase<7.15?"green":"yellow");
 const illuminate=(signal,state)=>{
  signal.red.emissiveIntensity=state==="red"?1.8:.07;
  signal.yellow.emissiveIntensity=state==="yellow"?1.8:.07;
  signal.green.emissiveIntensity=state==="green"?1.8:.07;
 };
 illuminate(horizontalSignal,horizontalState);illuminate(verticalSignal,verticalState);
}
function updateTraffic(dt,time,hour=12){
 updateTrafficSignals(time);
 const limit=city.worldRadius||290;
 for(const car of trafficCars){
  const pos=car.spec.axis==="x"?car.root.position.x:car.root.position.z;
  const crossing=car.spec.axis==="x"?mainColumn:mainRow;
  const ahead=(crossing-pos)*car.spec.direction;
  const phase=(time*.34)%8;
  const red=car.spec.axis==="x"?(phase>=3.15):(phase<3.55||phase>=7.15);
  const isTurnCandidate=car.spec.turnPlan==="right"&&car.spec.axis==="x"&&car.spec.direction===1;
  let target=car.cruiseSpeed;
  if(ahead>0&&ahead<20&&red){
   const stoppingMargin=isTurnCandidate?8:4;
   target*=THREE.MathUtils.clamp((ahead-stoppingMargin)/(20-stoppingMargin),0,1);
  }
  if(isTurnCandidate&&!car.turning&&pos>=mainColumn-7.55&&!red){
   car.turning=true;car.turnCenterX=mainColumn-7.55;car.turnCenterZ=mainRow+7.55;car.turnProgress=Math.asin(THREE.MathUtils.clamp((pos-car.turnCenterX)/5,0,1));
  }
  const previous=car.speed;
  car.speed=THREE.MathUtils.lerp(car.speed,target,1-Math.exp(-dt*2.4));
  const distance=car.speed*dt;
  if(car.turning){
   car.turnProgress=Math.min(Math.PI/2,car.turnProgress+distance/5);
   const angle=car.turnProgress;
   const radius=5;
   car.root.position.x=car.turnCenterX+radius*Math.sin(angle);
   car.root.position.z=car.turnCenterZ-radius*Math.cos(angle);
   car.root.rotation.y=Math.atan2(-Math.cos(angle),-Math.sin(angle));
   for(const wheel of car.wheels){
    wheel.pivot.rotation.x-=distance/.38;
    if(wheel.front)wheel.pivot.rotation.y=THREE.MathUtils.clamp(.38*(1-angle/(Math.PI/2)),-.42,.42);
   }
   if(car.turnProgress>=Math.PI/2-.001){
    car.turning=false;car.spec.axis="z";car.spec.direction=1;car.spec.lane=mainColumn-2.55;car.spec.along=car.root.position.z;car.spec.turnPlan=null;
    car.root.position.x=car.spec.lane;car.root.rotation.y=Math.PI;
    for(const wheel of car.wheels)if(wheel.front)wheel.pivot.rotation.y=0;
   }
  }else{
   const signedDistance=distance*car.spec.direction;
   if(car.spec.axis==="x"){
    car.root.position.x+=signedDistance;
    if(car.root.position.x>limit+8)car.root.position.x=-limit-8;
    if(car.root.position.x< -limit-8)car.root.position.x=limit+8;
   }else{
    car.root.position.z+=signedDistance;
    if(car.root.position.z>limit+8)car.root.position.z=-limit-8;
    if(car.root.position.z< -limit-8)car.root.position.z=limit+8;
   }
   for(const wheel of car.wheels)wheel.pivot.rotation.x-=signedDistance/.38;
  }
  const acceleration=(car.speed-previous)/Math.max(dt,.001);
  car.chassis.position.y=Math.sin(time*8+car.phase)*.009;
  car.chassis.rotation.x=THREE.MathUtils.clamp(-acceleration*.002,-.018,.025);
  car.chassis.rotation.z=car.turning?Math.sin(car.turnProgress)*.025:0;
  car.tail.emissiveIntensity=target<car.cruiseSpeed*.38?.95:.48;
  car.headlights.emissiveIntensity=hour<6.5||hour>19.2?1.5:.06;
 }
}

const birds=[];const wingMat=new THREE.MeshStandardMaterial({color:0x303941,roughness:.95});for(let i=0;i<12;i++){const group=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.12,6,5),wingMat);body.scale.set(.7,.55,1.4);group.add(body);const wings=[];for(const side of [-1,1]){const wing=new THREE.Mesh(new THREE.BoxGeometry(.8,.045,.2),wingMat);wing.position.set(side*.4,0,0);wing.rotation.z=side*.18;group.add(wing);wings.push(wing);}group.position.set(-150+Math.random()*300,25+Math.random()*28,-170+Math.random()*340);scene.add(group);birds.push({group,wings,phase:Math.random()*Math.PI*2,speed:5+Math.random()*3});}
const plane=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,10,10),new THREE.MeshStandardMaterial({color:0xe3e5e0,metalness:.35,roughness:.45}));body.rotation.z=Math.PI/2;plane.add(body);const wings=new THREE.Mesh(new THREE.BoxGeometry(2,0.18,15),new THREE.MeshStandardMaterial({color:0x9aa9af,metalness:.3,roughness:.5}));plane.add(wings);const tail=new THREE.Mesh(new THREE.BoxGeometry(1.3,.14,3.1),new THREE.MeshStandardMaterial({color:0x9aa9af}));tail.position.x=-4.5;plane.add(tail);plane.position.set(-245,82,-125);scene.add(plane);
const clouds=[];const cloudMat=new THREE.MeshStandardMaterial({color:0xf2e8dd,transparent:true,opacity:.6,roughness:1});for(let i=0;i<8;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const p=new THREE.Mesh(new THREE.SphereGeometry(3+Math.random()*2,7,5),cloudMat);p.position.set((j-1.5)*3,Math.random()*1.2,Math.random()*2);g.add(p);}g.position.set(-220+Math.random()*440,48+Math.random()*25,-220+Math.random()*440);scene.add(g);clouds.push(g);}
let treeShakeTimer=0,shakeTree=null;function shakeTreeNear(position,trees){let closest=null,distance=3.7;for(const tree of trees){const d=Math.hypot(position.x-tree.position.x,position.z-tree.position.z);if(d<distance){distance=d;closest=tree;}}if(closest){shakeTree=closest;treeShakeTimer=1.25;return true;}return false;}
function update(dt,time,trees,hour=12){updateTraffic(dt,time,hour);for(const npc of npcs){npc.clock+=dt;if(npc.pause>0){npc.pause-=dt;npc.animator.locomotion("idle");npc.idleActionTimer-=dt;if(npc.idleActionTimer<=0&&npc.animator.actionTime<=0){npc.animator.play("phone",.95);npc.idleActionTimer=5+Math.random()*4;}}else{const to=npc.route[npc.target],dx=to[0]-npc.rig.root.position.x,dz=to[1]-npc.rig.root.position.z,dist=Math.hypot(dx,dz);if(dist<1.35){npc.target=(npc.target+1)%npc.route.length;npc.pause=.65+Math.random()*.9;npc.animator.locomotion("idle");}else{npc.rig.root.position.x+=dx/dist*npc.speed*dt;npc.rig.root.position.z+=dz/dist*npc.speed*dt;npc.rig.root.rotation.y=Math.atan2(-dx,-dz);npc.animator.locomotion("walk");}}npc.animator.update(dt);}for(const bird of birds){bird.phase+=dt*bird.speed*.6;bird.group.position.x+=Math.cos(time*.12+bird.phase)*dt*.5;bird.group.position.z+=bird.speed*dt*.55;if(bird.group.position.z>210)bird.group.position.z=-210;const flap=Math.sin(bird.phase*2.1)*.38;bird.wings[0].rotation.z=flap;bird.wings[1].rotation.z=-flap;bird.group.rotation.y=.2;}plane.position.z+=dt*5;if(plane.position.z>250)plane.position.z=-250;plane.rotation.y=Math.PI/2;clouds.forEach((cloud,i)=>{cloud.position.x+=dt*(.6+i*.035);if(cloud.position.x>260)cloud.position.x=-260;});if(treeShakeTimer>0&&shakeTree){treeShakeTimer-=dt;shakeTree.rotation.z=Math.sin((1.25-treeShakeTimer)*22)*.09;if(treeShakeTimer<=0){shakeTree.rotation.z=0;shakeTree=null;}}for(const tree of trees){if(tree.userData.wind===undefined)tree.userData.wind=Math.random()*Math.PI*2;tree.rotation.x=Math.sin(time*.65+tree.userData.wind)*.012;}}
return{npcs,birds,plane,trafficCars,trafficSignals:{horizontal:horizontalSignal,vertical:verticalSignal},update,updateTraffic,shakeTreeNear};}
export class DayNightCycle{constructor(THREE,scene,sun,ambient,streetLights=[]){this.THREE=THREE;this.scene=scene;this.sun=sun;this.ambient=ambient;this.streetLights=streetLights;this.time=17.2;this.speed=.055;this.dayColor=new THREE.Color(0x8fc2d1);this.nightColor=new THREE.Color(0x111c38);this.sunrise=new THREE.Color(0xf0a27d);this.color=new THREE.Color();this.sunDisc=new THREE.Mesh(new THREE.SphereGeometry(16,28,22),new THREE.MeshBasicMaterial({color:0xffd6a0,depthWrite:false}));this.moonDisc=new THREE.Mesh(new THREE.SphereGeometry(10,24,18),new THREE.MeshBasicMaterial({color:0xdce7f2,depthWrite:false}));scene.add(this.sunDisc,this.moonDisc);}
update(dt){this.time=(this.time+dt*this.speed)%24;const angle=(this.time/24)*Math.PI*2-Math.PI/2;const height=Math.sin(angle);const sunDistance=1100;this.sun.position.set(Math.cos(angle)*sunDistance,height*sunDistance,Math.sin(angle)*sunDistance);this.sunDisc.position.copy(this.sun.position);this.sunDisc.visible=height>.035;const discScale=1+Math.max(0,1-Math.abs(height)*2)*.09;this.sunDisc.scale.setScalar(discScale);this.moonDisc.position.copy(this.sun.position).multiplyScalar(-1);this.moonDisc.visible=height<-.035;const daylight=this.THREE.MathUtils.clamp((height+.12)/.62,0,1);const sunset=1-Math.min(1,Math.abs(height)/.55);this.color.copy(this.nightColor).lerp(this.dayColor,daylight);if(sunset>.18)this.color.lerp(this.sunrise,(sunset-.18)*.34);this.scene.background.copy(this.color);this.scene.fog.color.copy(this.color);this.sun.intensity=.12+daylight*2.15+sunset*.3;this.sun.color.setHex(sunset>.55?0xffa878:0xffe5ca);this.ambient.intensity=.56+daylight*1.28;const night=1-daylight;this.streetLights.forEach(light=>{light.intensity=night*1.85;});return{time:this.time,daylight};}}
