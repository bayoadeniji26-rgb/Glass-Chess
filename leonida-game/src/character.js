const material=(THREE,color,roughness=.78,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function mesh(THREE,geometry,mat,x,y,z,parent){const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;}
function ellipsoid(THREE,mat,x,y,z,sx,sy,sz,parent){const m=mesh(THREE,new THREE.SphereGeometry(1,16,12),mat,x,y,z,parent);m.scale.set(sx,sy,sz);return m;}
function capsulePart(THREE,parent,mat,length,radius){const g=new THREE.Group();parent.add(g);mesh(THREE,new THREE.CylinderGeometry(radius*.88,radius,length,10),mat,0,-length/2,0,g);ellipsoid(THREE,mat,0,-length,0,radius,radius,radius,g);return g;}
function makeArm(THREE,root,side,mats,bones,slim){const shoulder=new THREE.Group();shoulder.position.set(side*(slim?.34:.42),1.47,0);root.add(shoulder);ellipsoid(THREE,mats.shirt,0,0,0,.19,.2,.2,shoulder);const upper=capsulePart(THREE,shoulder,mats.shirt,.48,.135);upper.position.y=-.12;const elbow=new THREE.Group();elbow.position.y=-.58;shoulder.add(elbow);ellipsoid(THREE,mats.skin,0,0,0,.125,.13,.13,elbow);const fore=capsulePart(THREE,elbow,mats.skin,.42,.105);fore.position.y=-.08;const cuff=mesh(THREE,new THREE.TorusGeometry(.106,.018,5,12),mats.cuff,0,-.07,0,elbow);cuff.rotation.x=Math.PI/2;const hand=ellipsoid(THREE,mats.skin,0,-.51,-.01,.115,.13,.09,elbow);bones[side<0?"leftArm":"rightArm"]=shoulder;bones[side<0?"leftForearm":"rightForearm"]=elbow;bones[side<0?"leftHand":"rightHand"]=hand;}
function makeLeg(THREE,root,side,mats,bones,slim){const hip=new THREE.Group();hip.position.set(side*(slim?.16:.19),.88,0);root.add(hip);ellipsoid(THREE,mats.pants,0,-.18,0,.17,.32,.19,hip);const knee=new THREE.Group();knee.position.y=-.45;hip.add(knee);ellipsoid(THREE,mats.pants,0,0,0,.135,.15,.15,knee);const shin=capsulePart(THREE,knee,mats.pants,.38,.12);shin.position.y=-.07;const shoe=new THREE.Group();shoe.position.set(0,-.5,-.07);knee.add(shoe);ellipsoid(THREE,mats.shoe,0,0,-.06,.15,.085,.25,shoe);mesh(THREE,new THREE.BoxGeometry(.27,.035,.28),mats.sole,0,-.06,-.06,shoe);mesh(THREE,new THREE.BoxGeometry(.08,.025,.015),mats.laces,0,.055,-.22,shoe);bones[side<0?"leftLeg":"rightLeg"]=hip;bones[side<0?"leftKnee":"rightKnee"]=knee;bones[side<0?"leftFoot":"rightFoot"]=shoe;}
function addHair(THREE,head,mats,style){const hair=new THREE.Group();head.add(hair);if(style==="ponytail"){ellipsoid(THREE,mats.hair,0,.19,.025,.265,.16,.27,hair);const tie=mesh(THREE,new THREE.TorusGeometry(.11,.025,6,12),mats.tie,0,.05,.25,hair);tie.rotation.x=Math.PI/2;const pony=ellipsoid(THREE,mats.hair,0,-.12,.28,.12,.34,.14,hair);pony.rotation.x=-.25;for(let i=0;i<4;i++){const strand=ellipsoid(THREE,mats.hair,(i-1.5)*.045,-.35,.3,.035,.23,.05,hair);strand.rotation.x=-.18;}}else if(style==="long"){ellipsoid(THREE,mats.hair,0,.18,.015,.27,.16,.27,hair);for(const side of [-1,1]){const lock=ellipsoid(THREE,mats.hair,side*.22,-.11,.015,.085,.34,.1,hair);lock.rotation.z=side*.08;}ellipsoid(THREE,mats.hair,0,-.13,.17,.24,.25,.1,hair);}else if(style==="swept"){ellipsoid(THREE,mats.hair,0,.18,.015,.27,.16,.27,hair);for(let i=0;i<6;i++){const strand=ellipsoid(THREE,mats.hair,-.15+i*.055,.26+(i%2)*.025,-.05-i*.035,.07,.085,.16,hair);strand.rotation.z=-.28;}}else{ellipsoid(THREE,mats.hair,0,.18,.015,.27,.16,.27,hair);for(let i=0;i<7;i++){const strand=ellipsoid(THREE,mats.hair,Math.sin(i*1.7)*.18,.25+Math.cos(i*2.1)*.04,Math.cos(i*1.9)*.16,.065,.09,.065,hair);strand.rotation.z=Math.sin(i)*.35;}}return hair;}
export function createCharacter(THREE,config){const root=new THREE.Group();root.name=config.name+" rig";const skin=material(THREE,config.skinColor||0x9f704f),shirt=material(THREE,config.shirtColor||0x476d75),pants=material(THREE,config.pantsColor||0x303a48),shoe=material(THREE,config.shoeColor||0x252b31),sole=material(THREE,0xe6ded0),laces=material(THREE,0xc9c3b8),hair=material(THREE,config.hairColor||0x29221f),tie=material(THREE,0x6e3f36),cuff=material(THREE,config.cuffColor||0xc0a36e,.35,.55),belt=material(THREE,0x313b3c),trim=material(THREE,config.trimColor||0xd0ad78,.48);const mats={skin,shirt,pants,shoe,sole,laces,hair,tie,cuff,belt,trim};const bones={};const pelvis=new THREE.Group();pelvis.position.y=.82;root.add(pelvis);ellipsoid(THREE,pants,0,0,0,.31,.19,.22,pelvis);mesh(THREE,new THREE.BoxGeometry(.58,.07,.42),belt,0,.05,0,pelvis);bones.pelvis=pelvis;const torso=new THREE.Group();torso.position.y=1.28;root.add(torso);ellipsoid(THREE,shirt,0,.12,0,.38,.47,.235,torso);ellipsoid(THREE,shirt,0,-.22,0,.34,.17,.22,torso);ellipsoid(THREE,trim,-.22,.23,-.205,.022,.16,.014,torso);ellipsoid(THREE,trim,.22,.23,-.205,.022,.16,.014,torso);const collar=mesh(THREE,new THREE.TorusGeometry(.12,.035,7,16),mats.trim,0,.48,0,torso);collar.rotation.x=Math.PI/2;bones.torso=torso;const neck=mesh(THREE,new THREE.CylinderGeometry(.095,.12,.2,10),skin,0,1.77,0,root);bones.neck=neck;const head=new THREE.Group();head.position.set(0,1.88,0);root.add(head);ellipsoid(THREE,skin,0,.09,0,.235,.29,.215,head);ellipsoid(THREE,skin,0,-.09,-.17,.14,.11,.08,head);ellipsoid(THREE,skin,-.24,.08,0,.055,.09,.07,head);ellipsoid(THREE,skin,.24,.08,0,.055,.09,.07,head);let hairStyle=config.hairStyle||"short";let hairRoot=addHair(THREE,head,mats,hairStyle);const eyes=material(THREE,0x221c1a),eyeWhite=material(THREE,0xf1e7d9);bones.eyes=[];for(const side of [-1,1]){const eye=ellipsoid(THREE,eyeWhite,side*.082,.105,-.195,.047,.027,.018,head);bones.eyes.push(eye);ellipsoid(THREE,eyes,side*.082,.105,-.215,.018,.019,.012,head);const brow=ellipsoid(THREE,hair,side*.083,.166,-.205,.055,.014,.022,head);brow.rotation.z=side*.08;}const nose=ellipsoid(THREE,skin,0,.045,-.225,.035,.065,.045,head);const mouth=mesh(THREE,new THREE.BoxGeometry(.07,.012,.018),eyes,0,-.045,-.21,head);bones.head=head;bones.mouth=mouth;makeArm(THREE,root,-1,mats,bones,!!config.slim);makeArm(THREE,root,1,mats,bones,!!config.slim);makeLeg(THREE,root,-1,mats,bones,!!config.slim);makeLeg(THREE,root,1,mats,bones,!!config.slim);const rig={root,bones,materials:Object.values(mats),name:config.name,hairStyle:hairStyle,hairChoices:config.hairChoices||["short","swept"],changeHairStyle(style){head.remove(hairRoot);hairStyle=style;hairRoot=addHair(THREE,head,mats,style);this.hairStyle=style;},layerTags:config.layers||["top","trousers","shoes","hair"],stats:config.stats||{stamina:75,mobility:72,focus:80},bio:config.bio||"A Vice City resident.",expression:"neutral",setExpression(expression){this.expression=expression;const tilt=expression==="curious"?.2:expression==="focused"?-.12:0;head.rotation.z=tilt;mouth.scale.x=expression==="cheerful"?1.4:1;mouth.rotation.z=expression==="cheerful"?.12:0;}};return rig;}
export class MicroAnimationController{
 constructor(rig){this.rig=rig;this.state="idle";this.actionTime=0;this.clock=0;}
 setRig(rig){this.rig=rig;this.state="idle";this.actionTime=0;}
 locomotion(state){if(this.actionTime<=0)this.state=state;}
 play(state,duration=.85){this.state=state;this.actionTime=duration;}
 update(dt){
  const b=this.rig.bones;this.clock+=dt;
  if(this.actionTime>0){this.actionTime-=dt;if(this.actionTime<=0)this.state="idle";}
  const t=this.clock,running=this.state==="run",walking=this.state==="walk";
  const gait=t*(running?14.2:9.2),stride=Math.sin(gait),counter=Math.sin(gait+Math.PI);
  const amount=running?.66:.38;
  const reset=["leftArm","rightArm","leftLeg","rightLeg","leftKnee","rightKnee","leftForearm","rightForearm"];
  for(const name of reset)if(b[name])b[name].rotation.set(0,0,0);
  for(const name of ["leftFoot","rightFoot","leftHand","rightHand"])if(b[name])b[name].rotation.set(0,0,0);
  b.torso.position.y=1.28;b.torso.rotation.set(0,0,0);b.head.rotation.x=0;b.head.rotation.y=Math.sin(t*.8)*.025;
  b.mouth.scale.set(1,1,1);b.pelvis.position.y=.82;
  if(walking||running){
   b.leftLeg.rotation.x=stride*amount;b.rightLeg.rotation.x=-stride*amount;
   b.leftKnee.rotation.x=Math.max(0,-stride)*(running?.62:.4);b.rightKnee.rotation.x=Math.max(0,stride)*(running?.62:.4);
   b.leftFoot.rotation.x=Math.max(0,stride)*.22-Math.max(0,-stride)*.08;
   b.rightFoot.rotation.x=Math.max(0,-stride)*.22-Math.max(0,stride)*.08;
   b.leftArm.rotation.x=-stride*amount*.72;b.rightArm.rotation.x=stride*amount*.72;
   b.leftForearm.rotation.x=-.08-Math.max(0,stride)*.12;b.rightForearm.rotation.x=-.08-Math.max(0,-stride)*.12;
   b.torso.position.y+=Math.abs(stride)*(running?.038:.024);
   b.torso.rotation.x=running?-.075:-.025;b.torso.rotation.z=Math.sin(gait*2)*.014;
   b.pelvis.rotation.y=Math.sin(gait)*.024;
  }else if(this.state==="crouch"){
   b.pelvis.position.y=.63;b.torso.position.y=1.02;b.leftLeg.rotation.x=-.6;b.rightLeg.rotation.x=-.6;
   b.leftKnee.rotation.x=.35;b.rightKnee.rotation.x=.35;b.torso.rotation.x=.12;
  }else if(this.state==="jump"||this.state==="vault"){
   b.leftArm.rotation.x=-1.35;b.rightArm.rotation.x=-1.35;b.leftLeg.rotation.x=.5;b.rightLeg.rotation.x=-.45;
   b.leftKnee.rotation.x=.4;b.rightKnee.rotation.x=.3;b.leftFoot.rotation.x=-.16;b.rightFoot.rotation.x=-.16;
  }else if(this.state==="swim"){
   b.leftArm.rotation.x=Math.sin(t*5)*.7-.5;b.rightArm.rotation.x=Math.sin(t*5+Math.PI)*.7-.5;
   b.leftLeg.rotation.x=Math.sin(t*6)*.3;b.rightLeg.rotation.x=-b.leftLeg.rotation.x;b.torso.rotation.x=-.16;
  }else if(this.state==="phone"){
   b.rightArm.rotation.x=-1.7;b.rightForearm.rotation.x=-.8;b.rightHand.rotation.z=Math.sin(t*5)*.035;b.head.rotation.x=.18;
   b.head.rotation.y=Math.sin(t*1.4)*.035;
  }else if(this.state==="pickup"||this.state==="repair"){
   b.pelvis.position.y=.65;b.torso.position.y=1.02;b.torso.rotation.x=.4;b.rightArm.rotation.x=-1;
   b.leftArm.rotation.x=-.65;b.rightForearm.rotation.x=-.45;b.head.rotation.x=.22;
  }else if(this.state==="sit"){
   b.pelvis.position.y=.55;b.torso.position.y=1.02;b.leftLeg.rotation.x=-1.15;b.rightLeg.rotation.x=-1.15;
   b.leftKnee.rotation.x=1.15;b.rightKnee.rotation.x=1.15;b.leftArm.rotation.x=-.2;b.rightArm.rotation.x=-.2;
  }else if(this.state==="talk"){
   b.rightArm.rotation.x=-.82+Math.sin(t*3.2)*.12;b.rightForearm.rotation.x=-.28+Math.sin(t*4.1)*.09;
   b.leftArm.rotation.x=-.28+Math.sin(t*3.5+1)*.1;b.rightHand.rotation.z=Math.sin(t*4)*.1;
   b.head.rotation.y=Math.sin(t*2.8)*.055;b.head.rotation.x=Math.sin(t*7.2)*.014;b.mouth.scale.y=.35+Math.abs(Math.sin(t*7.8))*.95;
  }else if(this.state==="wave"){
   b.rightArm.rotation.x=-1.55;b.rightArm.rotation.z=-.12;b.rightForearm.rotation.x=-.35;
   b.rightHand.rotation.z=Math.sin(t*11)*.28;
  }else if(this.state==="door"){
   b.rightArm.rotation.x=-1.2;b.rightArm.rotation.z=-.2;b.rightForearm.rotation.x=-.55;
   b.rightHand.rotation.z=-.08;
  }else{
   const breath=Math.sin(t*1.8);
   b.torso.position.y+=breath*.018;b.torso.rotation.z=Math.sin(t*.75)*.012;
   b.torso.rotation.x=Math.sin(t*.55)*.008;b.pelvis.rotation.y=Math.sin(t*.55)*.012;
   b.head.rotation.x=Math.sin(t*1.15)*.012;b.leftArm.rotation.x=Math.sin(t*1.5)*.025;
   b.rightArm.rotation.x=-b.leftArm.rotation.x;b.leftHand.rotation.z=Math.sin(t*.9)*.018;
  }
 }
}
export function setRigWireframe(rig,enabled){rig.materials.forEach(m=>{m.wireframe=enabled;m.needsUpdate=true;});}
