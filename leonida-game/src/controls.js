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
 function extrudedProfile(shape,depth,z,material){
  const geometry=new THREE.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:true,bevelSegments:3,bevelSize:.055,bevelThickness:.055,curveSegments:8});
  geometry.translate(0,0,z);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;chassis.add(mesh);return mesh;
 }
 const bodyShape=new THREE.Shape();
 bodyShape.moveTo(-1.02,.34);bodyShape.lineTo(1.02,.34);bodyShape.lineTo(1.1,.58);bodyShape.lineTo(1.08,.88);
 bodyShape.quadraticCurveTo(1.05,1.12,.78,1.14);bodyShape.lineTo(-.78,1.14);
 bodyShape.quadraticCurveTo(-1.05,1.1,-1.08,.87);bodyShape.lineTo(-1.1,.58);bodyShape.closePath();
 extrudedProfile(bodyShape,4.55,-2.275,paint);
 part(chassis,new THREE.BoxGeometry(1.65,.1,1.08),paint,0,1.08,-1.56);
 part(chassis,new THREE.BoxGeometry(1.7,.1,.82),paint,0,1.04,1.65);
 const cabinShape=new THREE.Shape();
 cabinShape.moveTo(-.82,1.06);cabinShape.lineTo(.82,1.06);cabinShape.lineTo(.68,1.7);
 cabinShape.quadraticCurveTo(.63,1.88,.42,1.9);cabinShape.lineTo(-.42,1.9);
 cabinShape.quadraticCurveTo(-.63,1.88,-.68,1.7);cabinShape.closePath();
 extrudedProfile(cabinShape,2.42,-1.17,glass);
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
  this.body.addShape(new physics.CANNON.Box(new physics.CANNON.Vec3(.32,.86,.32)));this.body.updateMassProperties();this.body.sleepSpeedLimit=0;this.body.wakeUp();physics.world.addBody(this.body);
  this.forward=new THREE.Vector3();this.right=new THREE.Vector3();this.move=new THREE.Vector3();this.lastMessage=0;this.rig.root.position.set(city.spawn.x,0,city.spawn.z);
 }
 setCharacter(rig,animator){this.rig.root.visible=false;this.rig=rig;this.animator=animator;this.rig.root.visible=!this.inVehicle;this.rig.root.position.set(this.body.position.x,Math.max(0,this.body.position.y-.86),this.body.position.z);}
 jump(){
  if(this.inVehicle)return;if(this.inInterior){this.onMessage("There is not enough room to jump inside.");return;}
  if(this.isSwimming){this.body.position.y=.98;this.body.velocity.y=1.1;this.animator.play("swim",.55);return;}
  if(this.body.position.y<1.25&&this.body.velocity.y<1.2){const yaw=this.rig.root.rotation.y,fx=-Math.sin(yaw),fz=-Math.cos(yaw),tx=this.body.position.x+fx*1.25,tz=this.body.position.z+fz*1.25;const wall=this.city.vaultables.find(v=>Math.abs(tx-v.x)<v.halfX+.85&&Math.abs(tz-v.z)<v.halfZ+1);if(wall){this.body.velocity.x=fx*3.6;this.body.velocity.z=fz*3.6;this.body.velocity.y=6.2;this.animator.play("vault",.7);}else{this.body.velocity.y=5.3;this.animator.play("jump",.55);}this.body.wakeUp();}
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
  if(poi.exterior){poi.exterior.visible=true;poi.exterior.userData.doorTarget=1;this.doorPoi=poi;for(const wall of (poi.exterior.userData.frontWallParts||[]))wall.visible=false;}
  const interior=poi.interior,insideZ=this.THREE.MathUtils.clamp(poi.door.z-13,interior.z-interior.depth/2+2.2,interior.z+interior.depth/2-2.2);
  this.body.position.set(poi.door.x,.94,insideZ);this.body.velocity.set(0,0,0);this.body.wakeUp();
  this.rig.root.visible=true;this.rig.root.position.set(this.body.position.x,0,this.body.position.z);this.animator.play("door",.45);
  this.onMessage("Entered "+poi.name+". Explore inside; press E near the entrance to exit.");return true;
 }
 exitInterior(){
  if(!this.inInterior)return false;const poi=this.inInterior;
  if(poi.interior.root)poi.interior.root.visible=false;if(poi.exterior){poi.exterior.visible=true;poi.exterior.userData.doorTarget=0;for(const wall of (poi.exterior.userData.frontWallParts||[]))wall.visible=true;this.doorPoi=poi;}
  this.inInterior=null;this.body.position.set(poi.door.x,.94,poi.door.z+4.8);this.body.velocity.set(0,0,0);this.body.wakeUp();
  this.rig.root.visible=true;this.rig.root.position.set(this.body.position.x,0,this.body.position.z);this.animator.play("door",.45);this.onMessage("Back outside "+poi.name+".");return true;
 }
 reset(){
  if(this.inInterior&&this.inInterior.interior.root)this.inInterior.interior.root.visible=false;if(this.inInterior&&this.inInterior.exterior){this.inInterior.exterior.visible=true;this.inInterior.exterior.userData.doorTarget=0;for(const wall of (this.inInterior.exterior.userData.frontWallParts||[]))wall.visible=true;}
  this.inVehicle=false;this.inInterior=null;this.vehicle.speed=0;this.vehicle.root.position.set(this.city.carSpawn.x,0,this.city.carSpawn.z);this.vehicle.yaw=0;this.vehicle.root.rotation.y=0;
  this.body.position.set(this.city.spawn.x,.94,this.city.spawn.z);this.body.velocity.set(0,0,0);this.body.wakeUp();this.rig.root.visible=true;this.rig.root.position.set(this.city.spawn.x,0,this.city.spawn.z);this.onMessage("Returned to the South Coast starting point.");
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
  const x=this.body.position.x,z=this.body.position.z,down=(key,code)=>this.inputDown(keys,key,code);
  this.isSwimming=!this.inInterior&&x>this.waterStartX;this.forward.set(-Math.sin(cameraYaw),0,-Math.cos(cameraYaw));this.right.set(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));this.move.set(0,0,0);
  if(down("w","KeyW")||down("arrowup","ArrowUp"))this.move.add(this.forward);if(down("s","KeyS")||down("arrowdown","ArrowDown"))this.move.sub(this.forward);if(down("d","KeyD")||down("arrowright","ArrowRight"))this.move.add(this.right);if(down("a","KeyA")||down("arrowleft","ArrowLeft"))this.move.sub(this.right);
  if(this.move.lengthSq()>0)this.move.normalize();const crouch=down("c","KeyC"),sprint=down("shift","ShiftLeft")||down("shift","ShiftRight"),maxSpeed=this.isSwimming?1.85:(crouch?1.35:(sprint?6.2:4.15)),targetX=this.move.x*maxSpeed,targetZ=this.move.z*maxSpeed,blend=1-Math.exp(-dt*13);
  this.body.wakeUp();this.body.velocity.x+=(targetX-this.body.velocity.x)*blend;this.body.velocity.z+=(targetZ-this.body.velocity.z)*blend;
  if(this.isSwimming){this.body.position.y=.94;this.body.velocity.y=0;}else if(this.body.position.y<.86&&this.body.velocity.y<0)this.body.velocity.y=0;
  this.physics.step(dt);
  if(this.inInterior){
   const room=this.inInterior.interior,halfX=Math.max(2,room.width/2-1.15),halfZ=Math.max(2,room.depth/2-1.25);
   this.body.position.x=this.THREE.MathUtils.clamp(x+targetX*dt,room.x-halfX,room.x+halfX);this.body.position.z=this.THREE.MathUtils.clamp(z+targetZ*dt,room.z-halfZ,room.z+halfZ);
   this.body.position.y=.94;this.body.velocity.x=targetX;this.body.velocity.y=0;this.body.velocity.z=targetZ;
  }else{this.body.position.x=this.THREE.MathUtils.clamp(this.body.position.x,-this.city.worldRadius,this.city.worldRadius);this.body.position.z=this.THREE.MathUtils.clamp(this.body.position.z,-this.city.worldRadius,this.city.worldRadius);}
  if(this.move.lengthSq()>.001)this.rig.root.rotation.y=Math.atan2(-this.move.x,-this.move.z);
  if(this.isSwimming)this.animator.locomotion("swim");else if(crouch)this.animator.locomotion("crouch");else if(this.move.lengthSq()>.01)this.animator.locomotion(sprint?"run":"walk");else this.animator.locomotion("idle");
  this.rig.root.position.set(this.body.position.x,Math.max(0,this.body.position.y-.86),this.body.position.z);this.speed=Math.hypot(this.body.velocity.x,this.body.velocity.z);
 }
 updateDoors(dt){
  const poi=this.doorPoi;if(!poi||!poi.exterior)return;
  const target=poi.exterior.userData.doorTarget?1:0,panels=poi.exterior.userData.doorPanels||[];
  let moving=false;
  for(const panel of panels){const desired=panel.openAngle*target;panel.object.rotation.y=this.THREE.MathUtils.lerp(panel.object.rotation.y,desired,1-Math.exp(-dt*10));if(Math.abs(panel.object.rotation.y-desired)>.018)moving=true;}
  if(!target&&!moving)this.doorPoi=null;
 }
 update(dt,keys,cameraYaw){this.updateDoors(dt);if(this.inVehicle)this.updateVehicle(dt,keys);else{this.rig.root.visible=true;this.updateOnFoot(dt,keys,cameraYaw);}this.animator.update(dt);}
 getSpeedMph(){return this.inVehicle?Math.round(Math.abs(this.vehicle.speed)*2.237):Math.round(this.speed*2.237);}
}