function makeVehicle(THREE,scene,spawn){
 const root=new THREE.Group(),chassis=new THREE.Group();root.add(chassis);
 const paint=new THREE.MeshStandardMaterial({color:0x9d4f43,roughness:.3,metalness:.32});
 const trim=new THREE.MeshStandardMaterial({color:0x222a30,roughness:.5,metalness:.22});
 const glass=new THREE.MeshStandardMaterial({color:0x315361,roughness:.16,metalness:.28,transparent:true,opacity:.74,side:THREE.DoubleSide});
 const chrome=new THREE.MeshStandardMaterial({color:0xc9c9be,roughness:.2,metalness:.78});
 const rubber=new THREE.MeshStandardMaterial({color:0x171b20,roughness:.94});
 const rim=new THREE.MeshStandardMaterial({color:0xb9c2c0,roughness:.24,metalness:.82});
 const lamp=new THREE.MeshStandardMaterial({color:0xfff0d2,emissive:0xffd69a,emissiveIntensity:1.25,roughness:.22});
 const tailLamp=new THREE.MeshStandardMaterial({color:0x9b2826,emissive:0xff2419,emissiveIntensity:.32,roughness:.28});
 const brakeLamp=new THREE.MeshStandardMaterial({color:0xcf2921,emissive:0xff1c10,emissiveIntensity:.5,roughness:.25});
 function part(parent,geometry,material,x,y,z){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
 function extrudedSideProfile(shape,width,material){
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:width,steps:1,bevelEnabled:true,bevelSegments:3,bevelSize:.045,bevelThickness:.045,curveSegments:8});
  geometry.rotateY(Math.PI/2);geometry.translate(-width/2,0,0);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;chassis.add(mesh);return mesh;
 }
 const bodyShape=new THREE.Shape();
 bodyShape.moveTo(-2.3,.32);bodyShape.lineTo(2.3,.32);bodyShape.lineTo(2.28,.68);
 bodyShape.quadraticCurveTo(2.2,1.02,1.82,1.05);bodyShape.lineTo(-1.72,1.05);
 bodyShape.quadraticCurveTo(-2.2,1.01,-2.28,.68);bodyShape.closePath();
 extrudedSideProfile(bodyShape,2.12,paint);
 part(chassis,new THREE.BoxGeometry(1.65,.09,1.05),paint,0,1.06,-1.55);
 part(chassis,new THREE.BoxGeometry(1.68,.09,.76),paint,0,1.05,1.67);
 const cabinShape=new THREE.Shape();
 cabinShape.moveTo(-1.22,1.02);cabinShape.lineTo(-1.02,1.62);
 cabinShape.quadraticCurveTo(-.94,1.77,-.72,1.78);cabinShape.lineTo(.56,1.78);
 cabinShape.quadraticCurveTo(.76,1.76,.87,1.55);cabinShape.lineTo(1.12,1.02);cabinShape.closePath();
 extrudedSideProfile(cabinShape,1.78,glass);
 part(chassis,new THREE.BoxGeometry(1.05,.09,1.3),paint,0,1.89,-.03);
 const windshield=part(chassis,new THREE.PlaneGeometry(1.48,.63),glass,0,1.47,-1.205);windshield.rotation.x=-.24;
 const rearGlass=part(chassis,new THREE.PlaneGeometry(1.42,.55),glass,0,1.47,1.19);rearGlass.rotation.x=.24;
 for(const side of [-1,1]){
  for(const z of [-.58,.48]){const pane=part(chassis,new THREE.PlaneGeometry(.82,.46),glass,side*.846,1.49,z);pane.rotation.y=side*Math.PI/2;}
  for(const z of [-1.0,-.12,.88]){const pillar=part(chassis,new THREE.BoxGeometry(.075,.77,.09),paint,side*.85,1.49,z);pillar.rotation.x=z<0?-.16:(z>.5?.16:0);}
  part(chassis,new THREE.BoxGeometry(.035,.62,1.75),trim,side*1.083,.8,-.03);
  part(chassis,new THREE.BoxGeometry(.12,.09,.22),chrome,side*1.085,1.12,-.64);
  const mirrorStem=part(chassis,new THREE.BoxGeometry(.08,.13,.2),trim,side*1.12,1.45,-1.02);mirrorStem.rotation.z=side*.22;
  part(chassis,new THREE.BoxGeometry(.22,.14,.32),paint,side*1.2,1.49,-1.02);
  part(chassis,new THREE.BoxGeometry(.12,.055,.38),chrome,side*1.09,.92,.1);
  for(const z of [-1.37,1.35]){const arch=part(chassis,new THREE.TorusGeometry(.47,.055,8,24,Math.PI),trim,side*1.02,.48,z);arch.rotation.y=Math.PI/2;arch.rotation.z=Math.PI;}
  for(const z of [-.65,.82])part(chassis,new THREE.BoxGeometry(.055,.07,.18),chrome,side*1.105,.98,z);
 }
 part(chassis,new THREE.BoxGeometry(1.78,.17,.13),trim,0,.48,-2.34);
 part(chassis,new THREE.BoxGeometry(1.8,.17,.13),trim,0,.48,2.34);
 part(chassis,new THREE.BoxGeometry(.76,.13,.075),chrome,0,.78,-2.39);
 part(chassis,new THREE.BoxGeometry(.58,.12,.075),chrome,0,.77,2.39);
 for(const side of [-1,1]){
  part(chassis,new THREE.BoxGeometry(.42,.22,.09),lamp,side*.66,.9,-2.34);
  part(chassis,new THREE.BoxGeometry(.42,.21,.09),tailLamp,side*.68,.9,2.35);
  part(chassis,new THREE.BoxGeometry(.5,.08,.06),chrome,side*.66,1.03,-2.35);
  part(chassis,new THREE.BoxGeometry(.5,.08,.06),trim,side*.68,1.03,2.35);
  part(chassis,new THREE.BoxGeometry(.38,.07,.08),brakeLamp,side*.68,.84,2.39);
 }
 part(chassis,new THREE.BoxGeometry(.52,.2,.06),trim,0,.69,-2.4);
 part(chassis,new THREE.BoxGeometry(.45,.16,.035),chrome,0,.69,-2.44);
 part(chassis,new THREE.BoxGeometry(.55,.17,.045),trim,0,.72,2.42);
 const wheels=[];
 for(const x of [-1,1])for(const z of [-1.38,1.38]){
  const pivot=new THREE.Group();pivot.position.set(x*1.04,.47,z);root.add(pivot);
  const tire=part(pivot,new THREE.CylinderGeometry(.43,.43,.29,28),rubber,0,0,0);tire.rotation.z=Math.PI/2;
  const rimFace=part(pivot,new THREE.CylinderGeometry(.245,.245,.305,24),rim,0,0,0);rimFace.rotation.z=Math.PI/2;
  const hub=part(pivot,new THREE.CylinderGeometry(.105,.105,.32,16),chrome,0,0,0);hub.rotation.z=Math.PI/2;
  const ring=part(pivot,new THREE.TorusGeometry(.285,.025,8,28),chrome,0,0,0);ring.rotation.y=Math.PI/2;
  for(let spoke=0;spoke<5;spoke++){const bar=part(pivot,new THREE.BoxGeometry(.045,.38,.055),chrome,0,0,0);bar.rotation.x=spoke*Math.PI*2/5;}
  wheels.push({pivot,front:z<0,tire});
 }
 const steering=part(chassis,new THREE.TorusGeometry(.22,.035,8,20),chrome,-.5,1.43,-.76);steering.rotation.y=Math.PI/2;
 part(chassis,new THREE.CylinderGeometry(.045,.055,.44,10),trim,-.5,1.18,-.76);
 part(chassis,new THREE.BoxGeometry(.54,.42,.52),trim,-.55,.99,.72);
 part(chassis,new THREE.BoxGeometry(.54,.27,.45),trim,.45,1.11,.72);
 part(chassis,new THREE.BoxGeometry(1.48,.14,.42),trim,0,1.24,-.7);
 part(chassis,new THREE.BoxGeometry(.38,.09,.035),lamp,-.52,1.34,-.9);
 root.position.set(spawn.x,0,spawn.z);scene.add(root);
 return{root,chassis,speed:0,yaw:spawn.yaw||0,paint,steering,wheels,brakeLamp,acceleration:0,steerAngle:0};
}
export class PlayerController{
 constructor(THREE,physics,scene,city,rig,animator,onMessage){
  this.THREE=THREE;this.physics=physics;this.city=city;this.rig=rig;this.animator=animator;this.onMessage=onMessage||function(){};
  this.vehicle=makeVehicle(THREE,scene,city.carSpawn);this.inVehicle=false;this.inInterior=null;this.doorPoi=null;this.speed=0;this.waterStartX=city.waterStartX;this.isSwimming=false;
  this.localKeys=Object.create(null);
  this._keyToken=event=>{const code=String(event.code||"").toLowerCase(),raw=String(event.key||"").toLowerCase();const key=code.startsWith("key")?code.slice(3):(code.startsWith("arrow")?code:raw);return{code,key};};
  this._keydown=event=>{const {code,key}=this._keyToken(event),allowed=["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift","c"," "];if(allowed.includes(key)||allowed.includes(code)){this.localKeys[key]=true;this.localKeys[code]=true;if(allowed.includes(key)&&key!=="shift"&&key!=="c")event.preventDefault();}};
  this._keyup=event=>{const {code,key}=this._keyToken(event);this.localKeys[key]=false;this.localKeys[code]=false;};
  this._blur=()=>{Object.keys(this.localKeys).forEach(key=>this.localKeys[key]=false);};
  document.addEventListener("keydown",this._keydown,true);document.addEventListener("keyup",this._keyup,true);window.addEventListener("blur",this._blur);
  this.body=new physics.CANNON.Body({mass:68,position:new physics.CANNON.Vec3(city.spawn.x,.94,city.spawn.z),fixedRotation:true,linearDamping:.12,angularDamping:1,allowSleep:false});
  this.body.addShape(new physics.CANNON.Box(new physics.CANNON.Vec3(.32,.86,.32)));this.body.updateMassProperties();this.body.sleepSpeedLimit=0;this.body.allowSleep=false;this.body.wakeUp();physics.world.addBody(this.body);this.jumpActive=false;this.lastSafePosition=new THREE.Vector3(city.spawn.x,.94,city.spawn.z);
  this.forward=new THREE.Vector3();this.right=new THREE.Vector3();this.move=new THREE.Vector3();this.lastMessage=0;this.rig.root.position.set(city.spawn.x,0,city.spawn.z);
 }
 setCharacter(rig,animator){
  this.rig.root.visible=false;this.rig=rig;this.animator=animator;this.rig.root.visible=!this.inVehicle;
  this.rig.root.position.set(this.body.position.x,0,this.body.position.z);
 }
 placeBody(x,y,z){
  this.body.position.set(x,y,z);
  if(this.body.previousPosition)this.body.previousPosition.set(x,y,z);
  if(this.body.interpolatedPosition)this.body.interpolatedPosition.set(x,y,z);
  this.body.velocity.set(0,0,0);this.body.force.set(0,0,0);this.body.aabbNeedsUpdate=true;this.body.wakeUp();this.jumpActive=false;
 }
 setDoorOpen(poi,open){
  if(!poi||!poi.exterior)return;
  const data=poi.exterior.userData;data.doorTarget=open?1:0;
  for(const wall of(data.frontWallParts||[]))wall.visible=!open;
  for(const body of(data.frontWallBodies||[])){
   const present=this.physics.world.bodies.includes(body);
   if(open&&present)this.physics.world.removeBody(body);
   else if(!open&&!present)this.physics.world.addBody(body);
  }
  data.physicsWallsOpen=!!open;this.doorPoi=poi;
 }
 jump(){
  if(this.inVehicle||this.inInterior)return;
  if(this.isSwimming){this.body.position.y=.98;this.body.velocity.y=1.1;this.jumpActive=true;this.animator.play("swim",.55);return;}
  if(!this.jumpActive&&this.body.position.y<=1.08){
   const yaw=this.rig.root.rotation.y,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
   const tx=this.body.position.x+fx*1.25,tz=this.body.position.z+fz*1.25;
   const wall=this.city.vaultables.find(v=>Math.abs(tx-v.x)<v.halfX+.85&&Math.abs(tz-v.z)<v.halfZ+1);
   this.jumpActive=true;
   if(wall){this.body.velocity.x=fx*3.6;this.body.velocity.z=fz*3.6;this.body.velocity.y=6.2;this.animator.play("vault",.85);}
   else{this.body.velocity.y=5.3;this.animator.play("jump",.65);}
   this.body.wakeUp();
  }
 }
 interactVehicle(){
  if(this.inInterior){this.onMessage("Use E at the front entrance to return outside.");return;}
  if(this.inVehicle){this.inVehicle=false;this.rig.root.visible=true;this.body.position.set(this.vehicle.root.position.x+2.25,.94,this.vehicle.root.position.z+.25);this.body.velocity.set(0,0,0);this.body.wakeUp();this.animator.play("door",.5);this.onMessage("You stepped out of the sedan.");return;}
  const dx=this.body.position.x-this.vehicle.root.position.x,dz=this.body.position.z-this.vehicle.root.position.z;
  if(Math.hypot(dx,dz)<6.5&&Math.abs(this.vehicle.speed)<1.8){this.inVehicle=true;this.rig.root.visible=false;this.vehicle.speed=0;this.body.velocity.set(0,0,0);this.onMessage(this.rig.name+" is in the sedan. WASD to drive; E to exit.");}
  else this.onMessage("Walk up beside the parked sedan and press E.");
 }
 enterInterior(poi){
  if(!poi||!poi.interior||this.inVehicle||this.inInterior)return false;
  this.inInterior=poi;if(poi.interior.root)poi.interior.root.visible=true;
  if(poi.exterior){poi.exterior.visible=true;this.setDoorOpen(poi,true);}
  const room=poi.interior;
  const insideZ=this.THREE.MathUtils.clamp(poi.door.z-5.2,room.z-room.depth/2+2.4,room.z+room.depth/2-2.4);
  this.placeBody(poi.door.x,.94,insideZ);
  this.rig.root.visible=true;this.rig.root.position.set(this.body.position.x,0,this.body.position.z);
  this.animator.play("door",.55);
  this.onMessage("Entered "+poi.name+". Explore inside; press E near the entrance to exit.");return true;
 }
 exitInterior(){
  if(!this.inInterior)return false;const poi=this.inInterior;
  if(poi.interior.root)poi.interior.root.visible=false;
  this.inInterior=null;
  if(poi.exterior){poi.exterior.visible=true;this.setDoorOpen(poi,false);}
  this.placeBody(poi.door.x,.94,poi.door.z+5.8);
  this.rig.root.visible=true;this.rig.root.position.set(this.body.position.x,0,this.body.position.z);
  this.rig.root.rotation.y=Math.PI;this.animator.play("door",.55);
  this.onMessage("Back outside "+poi.name+".");return true;
 }
 reset(){
  if(this.inInterior&&this.inInterior.interior.root)this.inInterior.interior.root.visible=false;
  if(this.inInterior&&this.inInterior.exterior)this.setDoorOpen(this.inInterior,false);
  this.inVehicle=false;this.inInterior=null;this.vehicle.speed=0;
  this.vehicle.root.position.set(this.city.carSpawn.x,0,this.city.carSpawn.z);this.vehicle.yaw=0;this.vehicle.root.rotation.y=0;
  this.placeBody(this.city.spawn.x,.94,this.city.spawn.z);this.lastSafePosition.set(this.city.spawn.x,.94,this.city.spawn.z);
  this.rig.root.visible=true;this.rig.root.position.set(this.city.spawn.x,0,this.city.spawn.z);
  this.onMessage("Returned to the South Coast starting point.");
 }
 isBlocked(x,z,extra=0){for(const b of this.city.blockers){if(Math.abs(x-b.x)<b.halfX+extra&&Math.abs(z-b.z)<b.halfZ+extra)return true;}return false;}
 inputDown(keys,key,code){const codeKey=String(code||"").toLowerCase();return!!(keys[key]||keys[codeKey]||this.localKeys[key]||this.localKeys[codeKey]);}
 updateVehicle(dt,keys){
  const car=this.vehicle,accelerate=this.inputDown(keys,"w","KeyW")||this.inputDown(keys,"arrowup","ArrowUp"),reverse=this.inputDown(keys,"s","KeyS")||this.inputDown(keys,"arrowdown","ArrowDown"),braking=this.inputDown(keys," ","Space"),previousSpeed=car.speed;
  if(accelerate)car.speed+=8.2*dt;else if(reverse)car.speed-=5.8*dt;else car.speed*=Math.exp(-.56*dt);if(braking)car.speed*=Math.exp(-10.5*dt);car.speed=this.THREE.MathUtils.clamp(car.speed,-7.5,30);
  const steer=(this.inputDown(keys,"d","KeyD")||this.inputDown(keys,"arrowright","ArrowRight")?1:0)-(this.inputDown(keys,"a","KeyA")||this.inputDown(keys,"arrowleft","ArrowLeft")?1:0);
  car.steerAngle=this.THREE.MathUtils.lerp(car.steerAngle,steer*.42,1-Math.exp(-dt*7.5));
  if(Math.abs(car.speed)>.35)car.yaw+=steer*.74*dt*Math.min(1,Math.abs(car.speed)/5.2)*(car.speed<0?-1:1);
  const nx=car.root.position.x-Math.sin(car.yaw)*car.speed*dt,nz=car.root.position.z-Math.cos(car.yaw)*car.speed*dt;
  if(!this.isBlocked(nx,nz,1.28)&&Math.abs(nx)<this.city.worldRadius&&Math.abs(nz)<this.city.worldRadius){car.root.position.x=nx;car.root.position.z=nz;}
  else{car.speed*=-.14;car.acceleration=0;this.onMessage("The sedan eased to a stop at the roadside.");}
  car.root.rotation.y=car.yaw;for(const wheel of car.wheels){wheel.pivot.rotation.x-=car.speed*dt*2.55;if(wheel.front)wheel.pivot.rotation.y=car.steerAngle;}
  car.acceleration=(car.speed-previousSpeed)/Math.max(dt,.001);car.chassis.position.y=Math.sin(performance.now()*.007)*Math.min(.018,Math.abs(car.speed)*.0007);
  car.chassis.rotation.x=this.THREE.MathUtils.clamp(-car.acceleration*.004,-.045,.055);car.chassis.rotation.z=this.THREE.MathUtils.clamp(-steer*Math.abs(car.speed)*.0012,-.038,.038);
  car.steering.rotation.z=car.steerAngle;car.brakeLamp.emissiveIntensity=braking||car.acceleration< -3.5?1.7:.5;
  this.body.position.set(car.root.position.x,.94,car.root.position.z);this.body.velocity.set(0,0,0);this.speed=Math.abs(car.speed);
 }
 updateOnFoot(dt,keys,cameraYaw){
  const down=(key,code)=>this.inputDown(keys,key,code),x=this.body.position.x,z=this.body.position.z;
  this.isSwimming=!this.inInterior&&x>this.waterStartX;
  this.forward.set(-Math.sin(cameraYaw),0,-Math.cos(cameraYaw));
  this.right.set(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));this.move.set(0,0,0);
  if(down("w","KeyW")||down("arrowup","ArrowUp"))this.move.add(this.forward);
  if(down("s","KeyS")||down("arrowdown","ArrowDown"))this.move.sub(this.forward);
  if(down("d","KeyD")||down("arrowright","ArrowRight"))this.move.add(this.right);
  if(down("a","KeyA")||down("arrowleft","ArrowLeft"))this.move.sub(this.right);
  if(this.move.lengthSq()>0)this.move.normalize();
  const crouch=down("c","KeyC"),sprint=down("shift","ShiftLeft")||down("shift","ShiftRight");
  const maxSpeed=this.isSwimming?1.85:(crouch?1.35:(sprint?6.2:4.15));
  const targetX=this.move.x*maxSpeed,targetZ=this.move.z*maxSpeed,blend=1-Math.exp(-dt*13);
  this.body.wakeUp();this.body.velocity.x+=(targetX-this.body.velocity.x)*blend;this.body.velocity.z+=(targetZ-this.body.velocity.z)*blend;
  if(this.inInterior){
   const room=this.inInterior.interior,halfX=Math.max(2,room.width/2-1.05),halfZ=Math.max(2,room.depth/2-1.05);
   this.body.position.x=this.THREE.MathUtils.clamp(x+targetX*dt,room.x-halfX,room.x+halfX);
   this.body.position.z=this.THREE.MathUtils.clamp(z+targetZ*dt,room.z-halfZ,room.z+halfZ);
   this.body.position.y=.94;this.body.velocity.x=targetX;this.body.velocity.y=0;this.body.velocity.z=targetZ;
  }else{
   if(this.isSwimming){this.body.position.y=.94;this.body.velocity.y=0;this.jumpActive=false;}
   else if(!this.jumpActive)this.body.velocity.y=0;
   this.physics.step(dt);
   if(!this.jumpActive&&!this.isSwimming){this.body.position.y=.94;this.body.velocity.y=0;}
   else if(this.jumpActive&&this.body.position.y<=.94&&this.body.velocity.y<=0){
    this.body.position.y=.94;this.body.velocity.y=0;this.jumpActive=false;this.animator.play("land",.28);
   }
   if(!Number.isFinite(this.body.position.x)||!Number.isFinite(this.body.position.y)||!Number.isFinite(this.body.position.z)||this.body.position.y<-2||this.body.position.y>24){
    this.placeBody(this.lastSafePosition.x,.94,this.lastSafePosition.z);
   }
   this.body.position.x=this.THREE.MathUtils.clamp(this.body.position.x,-this.city.worldRadius,this.city.worldRadius);
   this.body.position.z=this.THREE.MathUtils.clamp(this.body.position.z,-this.city.worldRadius,this.city.worldRadius);
   if(!this.jumpActive)this.lastSafePosition.set(this.body.position.x,.94,this.body.position.z);
  }
  if(this.move.lengthSq()>.001)this.rig.root.rotation.y=Math.atan2(-this.move.x,-this.move.z);
  if(this.isSwimming)this.animator.locomotion("swim");
  else if(crouch)this.animator.locomotion(this.move.lengthSq()>.01?"crouchWalk":"crouch");
  else if(this.move.lengthSq()>.01)this.animator.locomotion(sprint?"run":(maxSpeed>4.2?"jog":"walk"));
  else this.animator.locomotion("idle");
  this.rig.root.position.set(this.body.position.x,0,this.body.position.z);
  this.speed=Math.hypot(this.body.velocity.x,this.body.velocity.z);
 }
 updateDoors(dt){
  const poi=this.doorPoi;if(!poi||!poi.exterior)return;
  const target=poi.exterior.userData.doorTarget?1:0,panels=poi.exterior.userData.doorPanels||[];
  let moving=false;
  for(const panel of panels){
   const desired=panel.openAngle*target;
   panel.object.rotation.y=this.THREE.MathUtils.lerp(panel.object.rotation.y,desired,1-Math.exp(-dt*10));
   if(Math.abs(panel.object.rotation.y-desired)>.018)moving=true;
  }
  if(!target&&!moving){if(poi.exterior.userData.physicsWallsOpen)this.setDoorOpen(poi,false);this.doorPoi=null;}
 }
 update(dt,keys,cameraYaw){this.updateDoors(dt);if(this.inVehicle)this.updateVehicle(dt,keys);else{this.rig.root.visible=true;this.updateOnFoot(dt,keys,cameraYaw);}this.animator.update(dt);}
 getSpeedMph(){return this.inVehicle?Math.round(Math.abs(this.vehicle.speed)*2.237):Math.round(this.speed*2.237);}
}