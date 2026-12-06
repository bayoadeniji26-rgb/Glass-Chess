const material=(THREE,color,roughness=.78,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function mesh(THREE,geometry,mat,x,y,z,parent){const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;}
function ellipsoid(THREE,mat,x,y,z,sx,sy,sz,parent){const m=mesh(THREE,new THREE.SphereGeometry(1,16,12),mat,x,y,z,parent);m.scale.set(sx,sy,sz);return m;}
function capsulePart(THREE,parent,mat,length,radius){const g=new THREE.Group();parent.add(g);mesh(THREE,new THREE.CylinderGeometry(radius*.88,radius,length,10),mat,0,-length/2,0,g);ellipsoid(THREE,mat,0,-length,0,radius,radius,radius,g);return g;}
function makeHand(THREE,parent,skin,bones,side){
 const hand=new THREE.Group();hand.position.set(0,-.5,-.015);parent.add(hand);
 ellipsoid(THREE,skin,0,-.035,-.012,.105,.135,.065,hand);
 const fingers=[];
 for(let i=0;i<4;i++){
  const finger=new THREE.Group();
  finger.position.set(-.072+i*.048,-.12,-.005);hand.add(finger);
  capsulePart(THREE,finger,skin,.075,.022).position.y=-.025;
  const joint=new THREE.Group();joint.position.y=-.105;finger.add(joint);
  capsulePart(THREE,joint,skin,.065,.018).position.y=-.025;
  fingers.push(finger);
 }
 const thumb=new THREE.Group();thumb.position.set(side<0?.09:-.09,-.045,.012);thumb.rotation.z=side<0?-.55:.55;hand.add(thumb);
 capsulePart(THREE,thumb,skin,.105,.026).position.y=-.035;
 bones[side<0?"leftFingers":"rightFingers"]=fingers;
 bones[side<0?"leftThumb":"rightThumb"]=thumb;
 bones[side<0?"leftHand":"rightHand"]=hand;
 return hand;
}
function makeArm(THREE,root,side,mats,bones,slim){
 const shoulder=new THREE.Group();shoulder.position.set(side*(slim?.34:.42),1.47,0);root.add(shoulder);
 ellipsoid(THREE,mats.shirt,0,0,0,.19,.2,.2,shoulder);
 const upper=capsulePart(THREE,shoulder,mats.shirt,.48,.135);upper.position.y=-.12;
 const elbow=new THREE.Group();elbow.position.y=-.58;shoulder.add(elbow);
 ellipsoid(THREE,mats.skin,0,0,0,.125,.13,.13,elbow);
 const fore=capsulePart(THREE,elbow,mats.skin,.42,.105);fore.position.y=-.08;
 const cuff=mesh(THREE,new THREE.TorusGeometry(.106,.018,5,12),mats.cuff,0,-.07,0,elbow);cuff.rotation.x=Math.PI/2;
 makeHand(THREE,elbow,mats.skin,bones,side);
 bones[side<0?"leftArm":"rightArm"]=shoulder;
 bones[side<0?"leftForearm":"rightForearm"]=elbow;
}
function makeLeg(THREE,root,side,mats,bones,slim){const hip=new THREE.Group();hip.position.set(side*(slim?.16:.19),.88,0);root.add(hip);ellipsoid(THREE,mats.pants,0,-.18,0,.17,.32,.19,hip);const knee=new THREE.Group();knee.position.y=-.45;hip.add(knee);ellipsoid(THREE,mats.pants,0,0,0,.135,.15,.15,knee);const shin=capsulePart(THREE,knee,mats.pants,.38,.12);shin.position.y=-.07;const shoe=new THREE.Group();shoe.position.set(0,-.5,-.07);knee.add(shoe);ellipsoid(THREE,mats.shoe,0,0,-.06,.15,.085,.25,shoe);mesh(THREE,new THREE.BoxGeometry(.27,.035,.28),mats.sole,0,-.06,-.06,shoe);mesh(THREE,new THREE.BoxGeometry(.08,.025,.015),mats.laces,0,.055,-.22,shoe);bones[side<0?"leftLeg":"rightLeg"]=hip;bones[side<0?"leftKnee":"rightKnee"]=knee;bones[side<0?"leftFoot":"rightFoot"]=shoe;}
function addHair(THREE,head,mats,style){const hair=new THREE.Group();head.add(hair);if(style==="ponytail"){ellipsoid(THREE,mats.hair,0,.19,.025,.265,.16,.27,hair);const tie=mesh(THREE,new THREE.TorusGeometry(.11,.025,6,12),mats.tie,0,.05,.25,hair);tie.rotation.x=Math.PI/2;const pony=ellipsoid(THREE,mats.hair,0,-.12,.28,.12,.34,.14,hair);pony.rotation.x=-.25;for(let i=0;i<4;i++){const strand=ellipsoid(THREE,mats.hair,(i-1.5)*.045,-.35,.3,.035,.23,.05,hair);strand.rotation.x=-.18;}}else if(style==="long"){ellipsoid(THREE,mats.hair,0,.18,.015,.27,.16,.27,hair);for(const side of [-1,1]){const lock=ellipsoid(THREE,mats.hair,side*.22,-.11,.015,.085,.34,.1,hair);lock.rotation.z=side*.08;}ellipsoid(THREE,mats.hair,0,-.13,.17,.24,.25,.1,hair);}else if(style==="swept"){ellipsoid(THREE,mats.hair,0,.18,.015,.27,.16,.27,hair);for(let i=0;i<6;i++){const strand=ellipsoid(THREE,mats.hair,-.15+i*.055,.26+(i%2)*.025,-.05-i*.035,.07,.085,.16,hair);strand.rotation.z=-.28;}}else{ellipsoid(THREE,mats.hair,0,.18,.015,.27,.16,.27,hair);for(let i=0;i<7;i++){const strand=ellipsoid(THREE,mats.hair,Math.sin(i*1.7)*.18,.25+Math.cos(i*2.1)*.04,Math.cos(i*1.9)*.16,.065,.09,.065,hair);strand.rotation.z=Math.sin(i)*.35;}}return hair;}
export function createCharacter(THREE,config){const root=new THREE.Group();root.name=config.name+" rig";const skin=material(THREE,config.skinColor||0x9f704f),shirt=material(THREE,config.shirtColor||0x476d75),pants=material(THREE,config.pantsColor||0x303a48),shoe=material(THREE,config.shoeColor||0x252b31),sole=material(THREE,0xe6ded0),laces=material(THREE,0xc9c3b8),hair=material(THREE,config.hairColor||0x29221f),tie=material(THREE,0x6e3f36),cuff=material(THREE,config.cuffColor||0xc0a36e,.35,.55),belt=material(THREE,0x313b3c),trim=material(THREE,config.trimColor||0xd0ad78,.48);const mats={skin,shirt,pants,shoe,sole,laces,hair,tie,cuff,belt,trim};const bones={};const pelvis=new THREE.Group();pelvis.position.y=.82;root.add(pelvis);ellipsoid(THREE,pants,0,0,0,.31,.19,.22,pelvis);mesh(THREE,new THREE.BoxGeometry(.58,.07,.42),belt,0,.05,0,pelvis);bones.pelvis=pelvis;const torso=new THREE.Group();torso.position.y=1.28;root.add(torso);ellipsoid(THREE,shirt,0,.12,0,.38,.47,.235,torso);ellipsoid(THREE,shirt,0,-.22,0,.34,.17,.22,torso);ellipsoid(THREE,trim,-.22,.23,-.205,.022,.16,.014,torso);ellipsoid(THREE,trim,.22,.23,-.205,.022,.16,.014,torso);const collar=mesh(THREE,new THREE.TorusGeometry(.12,.035,7,16),mats.trim,0,.48,0,torso);collar.rotation.x=Math.PI/2;bones.torso=torso;const neck=new THREE.Group();neck.position.set(0,1.72,0);root.add(neck);mesh(THREE,new THREE.CylinderGeometry(.095,.12,.2,10),skin,0,.08,0,neck);bones.neck=neck;const head=new THREE.Group();head.position.set(0,.16,0);neck.add(head);ellipsoid(THREE,skin,0,.09,0,.235,.29,.215,head);ellipsoid(THREE,skin,0,-.09,-.17,.14,.11,.08,head);ellipsoid(THREE,skin,-.24,.08,0,.055,.09,.07,head);ellipsoid(THREE,skin,.24,.08,0,.055,.09,.07,head);let hairStyle=config.hairStyle||"short";let hairRoot=addHair(THREE,head,mats,hairStyle);const eyes=material(THREE,0x221c1a),eyeWhite=material(THREE,0xf1e7d9);bones.eyes=[];for(const side of [-1,1]){const eye=ellipsoid(THREE,eyeWhite,side*.082,.105,-.195,.047,.027,.018,head);bones.eyes.push(eye);ellipsoid(THREE,eyes,side*.082,.105,-.215,.018,.019,.012,head);const brow=ellipsoid(THREE,hair,side*.083,.166,-.205,.055,.014,.022,head);brow.rotation.z=side*.08;}const nose=ellipsoid(THREE,skin,0,.045,-.225,.035,.065,.045,head);const mouth=mesh(THREE,new THREE.BoxGeometry(.07,.012,.018),eyes,0,-.045,-.21,head);bones.head=head;bones.mouth=mouth;makeArm(THREE,root,-1,mats,bones,!!config.slim);makeArm(THREE,root,1,mats,bones,!!config.slim);makeLeg(THREE,root,-1,mats,bones,!!config.slim);makeLeg(THREE,root,1,mats,bones,!!config.slim);const rig={root,bones,materials:Object.values(mats),name:config.name,hairStyle:hairStyle,hairChoices:config.hairChoices||["short","swept"],changeHairStyle(style){head.remove(hairRoot);hairStyle=style;hairRoot=addHair(THREE,head,mats,style);this.hairStyle=style;},layerTags:config.layers||["top","trousers","shoes","hair"],stats:config.stats||{stamina:75,mobility:72,focus:80},bio:config.bio||"A Vice City resident.",expression:"neutral",setExpression(expression){this.expression=expression;const tilt=expression==="curious"?.2:expression==="focused"?-.12:0;head.rotation.z=tilt;mouth.scale.x=expression==="cheerful"?1.4:1;mouth.rotation.z=expression==="cheerful"?.12:0;}};return rig;}
export class MicroAnimationController{
 constructor(rig){
  this.rig=rig;this.state="idle";this.baseState="idle";this.actionTime=0;this.clock=0;this.stateTime=0;
  this.lookYaw=0;this.lookPitch=0;this.blendSpeed=13;
 }
 setRig(rig){this.rig=rig;this.state="idle";this.baseState="idle";this.actionTime=0;this.stateTime=0;}
 locomotion(state){
  if(this.actionTime>0)return;
  if(this.baseState!==state){this.baseState=state;this.state=state;this.stateTime=0;}
 }
 play(state,duration=.85){
  this.state=state;this.actionTime=Math.max(.12,duration);this.stateTime=0;
 }
 setLookAt(yaw=0,pitch=0){this.lookYaw=Math.max(-.65,Math.min(.65,yaw));this.lookPitch=Math.max(-.35,Math.min(.35,pitch));}
 update(dt){
  const b=this.rig.bones;this.clock+=dt;this.stateTime+=dt;
  if(this.actionTime>0){this.actionTime-=dt;if(this.actionTime<=0){this.actionTime=0;this.state=this.baseState;this.stateTime=0;}}
  const nodes=[];
  for(const value of Object.values(b)){
   if(value&&value.rotation&&typeof value.rotation.set==="function")nodes.push(value);
   else if(Array.isArray(value))for(const item of value)if(item&&item.rotation)nodes.push(item);
  }
  const previous=new Map(nodes.map(node=>[node,{x:node.rotation.x,y:node.rotation.y,z:node.rotation.z}]));
  const torsoY=b.torso.position.y,pelvisY=b.pelvis.position.y;
  for(const node of nodes)node.rotation.set(0,0,0);
  b.torso.position.y=1.28;b.pelvis.position.y=.82;
  if(b.mouth)b.mouth.scale.set(1,1,1);
  const t=this.clock,state=this.state;
  const running=state==="run",jogging=state==="jog",walking=state==="walk"||jogging||running;
  const gait=t*(running?14.2:(jogging?11.2:9.2)),stride=Math.sin(gait),counter=-stride;
  const amount=running?.66:(jogging?.51:.38);
  if(walking){
   b.leftLeg.rotation.x=stride*amount;b.rightLeg.rotation.x=-stride*amount;
   b.leftKnee.rotation.x=Math.max(0,-stride)*(running?.68:.42);
   b.rightKnee.rotation.x=Math.max(0,stride)*(running?.68:.42);
   b.leftFoot.rotation.x=Math.max(0,stride)*.25-Math.max(0,-stride)*.1;
   b.rightFoot.rotation.x=Math.max(0,-stride)*.25-Math.max(0,stride)*.1;
   b.leftArm.rotation.x=-stride*amount*.72;b.rightArm.rotation.x=stride*amount*.72;
   b.leftForearm.rotation.x=-.1-Math.max(0,stride)*.15;
   b.rightForearm.rotation.x=-.1-Math.max(0,-stride)*.15;
   b.leftHand.rotation.x=-.04;b.rightHand.rotation.x=-.04;
   b.torso.position.y+=Math.abs(stride)*(running?.042:.026);
   b.torso.rotation.x=running?-.085:(jogging?-.055:-.025);
   b.torso.rotation.z=Math.sin(gait*2)*.018;
   b.pelvis.rotation.y=Math.sin(gait)*.025;
   for(const finger of [...(b.leftFingers||[]),...(b.rightFingers||[])])finger.rotation.x=.08;
  }else if(state==="crouch"||state==="crouchWalk"){
   const moving=state==="crouchWalk";
   b.pelvis.position.y=.62;b.torso.position.y=1.03;b.leftLeg.rotation.x=-.58;b.rightLeg.rotation.x=-.58;
   b.leftKnee.rotation.x=.48;b.rightKnee.rotation.x=.48;b.torso.rotation.x=.14;
   b.leftArm.rotation.x=moving?-.16:-.08;b.rightArm.rotation.x=moving?-.16:-.08;
   if(moving){b.leftLeg.rotation.x+=stride*.18;b.rightLeg.rotation.x-=stride*.18;}
  }else if(state==="jump"||state==="vault"||state==="land"){
   const vault=state==="vault",land=state==="land";
   b.leftArm.rotation.x=vault?-1.35:(land?-.28:-1.15);b.rightArm.rotation.x=vault?-1.35:(land?-.28:-1.15);
   b.leftArm.rotation.z=.12;b.rightArm.rotation.z=-.12;
   b.leftLeg.rotation.x=land?-.22:.48;b.rightLeg.rotation.x=land?-.22:-.42;
   b.leftKnee.rotation.x=land?.58:.42;b.rightKnee.rotation.x=land?.58:.34;
   b.leftFoot.rotation.x=-.18;b.rightFoot.rotation.x=-.18;
   b.torso.rotation.x=vault?-.12:(land?.1:-.08);
  }else if(state==="climb"){
   const phase=Math.sin(t*5.5);
   b.leftArm.rotation.x=-1.9+phase*.34;b.rightArm.rotation.x=-1.9-phase*.34;
   b.leftForearm.rotation.x=-.45;b.rightForearm.rotation.x=-.45;
   b.leftLeg.rotation.x=.55+phase*.2;b.rightLeg.rotation.x=.55-phase*.2;
   b.leftKnee.rotation.x=.7;b.rightKnee.rotation.x=.7;b.torso.rotation.x=-.2;
  }else if(state==="swim"){
   b.leftArm.rotation.x=Math.sin(t*5)*.72-.55;b.rightArm.rotation.x=Math.sin(t*5+Math.PI)*.72-.55;
   b.leftForearm.rotation.x=-.24;b.rightForearm.rotation.x=-.24;
   b.leftLeg.rotation.x=Math.sin(t*6)*.32;b.rightLeg.rotation.x=-b.leftLeg.rotation.x;
   b.torso.rotation.x=-.17;b.head.rotation.x=.08;
  }else if(state==="phone"){
   b.rightArm.rotation.x=-1.24;b.rightArm.rotation.z=-.2;b.rightForearm.rotation.x=-.82;
   b.rightHand.rotation.z=Math.sin(t*5)*.055;b.rightHand.rotation.x=-.28;
   b.head.rotation.x=.2;b.head.rotation.y=this.lookYaw+Math.sin(t*1.4)*.04;
   (b.rightThumb||{rotation:{x:0}}).rotation.x=Math.sin(t*7)*.22;
   for(const finger of b.rightFingers||[])finger.rotation.x=.3;
  }else if(state==="pickup"||state==="repair"){
   b.pelvis.position.y=.64;b.torso.position.y=1.04;b.torso.rotation.x=.4;
   b.rightArm.rotation.x=-1.04+Math.sin(t*4)*.06;b.leftArm.rotation.x=-.72;
   b.rightForearm.rotation.x=-.48;b.leftForearm.rotation.x=-.34;
   b.head.rotation.x=.24;
  }else if(state==="sit"){
   b.pelvis.position.y=.56;b.torso.position.y=1.05;b.leftLeg.rotation.x=-1.1;b.rightLeg.rotation.x=-1.1;
   b.leftKnee.rotation.x=1.18;b.rightKnee.rotation.x=1.18;
   b.leftArm.rotation.x=-.2;b.rightArm.rotation.x=-.2;
   b.torso.rotation.x=-.06;
  }else if(state==="talk"){
   b.rightArm.rotation.x=-.82+Math.sin(t*3.2)*.12;
   b.rightForearm.rotation.x=-.28+Math.sin(t*4.1)*.09;
   b.leftArm.rotation.x=-.28+Math.sin(t*3.5+1)*.1;
   b.rightHand.rotation.z=Math.sin(t*4)*.1;
   b.head.rotation.y=this.lookYaw+Math.sin(t*2.8)*.055;
   b.head.rotation.x=this.lookPitch+Math.sin(t*7.2)*.014;
   if(b.mouth)b.mouth.scale.y=.35+Math.abs(Math.sin(t*7.8))*.85;
  }else if(state==="wave"){
   b.rightArm.rotation.x=-1.55;b.rightArm.rotation.z=-.12;b.rightForearm.rotation.x=-.35;
   b.rightHand.rotation.z=Math.sin(t*11)*.28;
   for(const finger of b.rightFingers||[])finger.rotation.x=.12+Math.sin(t*11)*.09;
  }else if(state==="door"){
   b.rightArm.rotation.x=-1.14;b.rightArm.rotation.z=-.18;b.rightForearm.rotation.x=-.62;
   b.rightHand.rotation.z=-.08+Math.sin(t*5)*.035;
   b.head.rotation.y=this.lookYaw;
  }else if(state==="drink"||state==="eat"){
   b.rightArm.rotation.x=-1.5;b.rightArm.rotation.z=-.1;b.rightForearm.rotation.x=-.58;
   b.rightHand.rotation.x=-.3;b.head.rotation.x=.16+Math.sin(t*2)*.025;
   b.rightThumb.rotation.x=.1;
  }else if(state==="wipe"){
   b.rightArm.rotation.x=-1.8;b.rightArm.rotation.z=-.12;b.rightForearm.rotation.x=-.45;
   b.rightHand.rotation.z=Math.sin(t*3)*.06;b.head.rotation.x=.12;
  }else if(state==="stumble"||state==="knockdown"){
   const down=state==="knockdown";
   b.pelvis.position.y=down?.36:.72;b.torso.position.y=down?.92:1.12;
   b.torso.rotation.x=down?1.18:-.3;b.torso.rotation.z=down?-.18:.28;
   b.leftArm.rotation.x=-1.15;b.rightArm.rotation.x=-1.25;
   b.leftArm.rotation.z=.45;b.rightArm.rotation.z=-.45;
   b.leftLeg.rotation.x=down?-.65:.28;b.rightLeg.rotation.x=down?.5:-.18;
   b.leftKnee.rotation.x=.65;b.rightKnee.rotation.x=.35;
  }else if(state==="getup"){
   const lift=Math.min(1,t/.7);
   b.pelvis.position.y=.38+lift*.44;b.torso.position.y=.9+lift*.38;
   b.torso.rotation.x=.95*(1-lift);b.leftArm.rotation.x=-.8*(1-lift);b.rightArm.rotation.x=-.8*(1-lift);
   b.leftLeg.rotation.x=-.55*(1-lift);b.rightLeg.rotation.x=.35*(1-lift);
  }else{
   const breath=Math.sin(t*1.8);
   b.torso.position.y+=breath*.018;b.torso.rotation.z=Math.sin(t*.75)*.012;
   b.torso.rotation.x=Math.sin(t*.55)*.008;b.pelvis.rotation.y=Math.sin(t*.55)*.012;
   b.head.rotation.x=this.lookPitch+Math.sin(t*1.15)*.012;
   b.head.rotation.y=this.lookYaw+Math.sin(t*.8)*.025;
   b.neck.rotation.y=Math.sin(t*.55)*.012;
   b.leftArm.rotation.x=Math.sin(t*1.5)*.025;b.rightArm.rotation.x=-b.leftArm.rotation.x;
   b.leftHand.rotation.z=Math.sin(t*.9)*.018;
  }

  const blend=1-Math.exp(-dt*(state==="idle"?9:this.blendSpeed));
  for(const node of nodes){
   const from=previous.get(node);if(!from)continue;
   const lerpAngle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
   node.rotation.x=lerpAngle(from.x,node.rotation.x,blend);
   node.rotation.y=lerpAngle(from.y,node.rotation.y,blend);
   node.rotation.z=lerpAngle(from.z,node.rotation.z,blend);
  }
  b.torso.position.y=torsoY+(b.torso.position.y-torsoY)*blend;
  b.pelvis.position.y=pelvisY+(b.pelvis.position.y-pelvisY)*blend;
 }
}
export function setRigWireframe(rig,enabled){rig.materials.forEach(m=>{m.wireframe=enabled;m.needsUpdate=true;});}
