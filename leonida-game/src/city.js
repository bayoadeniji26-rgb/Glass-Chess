const mat=(THREE,color,roughness=0.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function box(THREE,parent,w,h,d,material,x,y,z){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
function labelTexture(text,accent="#f0c27c"){const canvas=document.createElement("canvas");canvas.width=512;canvas.height=128;const ctx=canvas.getContext("2d");ctx.fillStyle="#12232d";ctx.fillRect(0,0,512,128);ctx.fillStyle=accent;ctx.fillRect(0,0,12,128);ctx.fillStyle="#fff7e9";ctx.font="900 36px Arial";ctx.textAlign="center";ctx.fillText(text.toUpperCase(),270,78);return new THREE.CanvasTexture(canvas);}
function makeSign(THREE,parent,text,x,y,z,color){const texture=labelTexture(text,color);const sign=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1.85),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));sign.position.set(x,y,z);parent.add(sign);}
function addPalm(THREE,scene,x,z,scale=1){const group=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*scale,.29*scale,6.2*scale,9),mat(THREE,0x806046));trunk.position.y=3.1*scale;group.add(trunk);for(let i=0;i<8;i++){const angle=Math.PI*2*i/8;const leaf=new THREE.Mesh(new THREE.ConeGeometry(.8*scale,5.8*scale,6),mat(THREE,i%2?0x277650:0x39885c));leaf.position.set(Math.sin(angle)*1.5*scale,5.8*scale,Math.cos(angle)*1.5*scale);leaf.rotation.z=Math.cos(angle)*.86;leaf.rotation.x=Math.sin(angle)*.86;group.add(leaf);}group.position.set(x,0,z);scene.add(group);return group;}
function createInterior(THREE,scene,poi,index,physics){
  const root=new THREE.Group(),x=poi.x,z=poi.z;
  const width=Math.max(14,Math.min(25,(poi.width||32)-4));
  const depth=Math.max(14,Math.min(23,(poi.depth||30)-5));
  const roomHeight=6.8;
  const wall=mat(THREE,poi.kind==="bank"?0xddd6c6:0xd2c1aa);
  const floor=mat(THREE,poi.kind==="residence"?0x927d69:0x826c58);
  const dark=mat(THREE,0x2e3c45);
  const accent=mat(THREE,poi.kind==="salon"?0xb86c86:(poi.kind==="garage"?0x528d9a:0xc99c57));
  box(THREE,root,width,.3,depth,floor,0,-.15,0);
  box(THREE,root,width,roomHeight,.45,wall,0,roomHeight/2,-depth/2+.225);
  box(THREE,root,.45,roomHeight,depth,wall,-width/2+.225,roomHeight/2,0);
  box(THREE,root,.45,roomHeight,depth,wall,width/2-.225,roomHeight/2,0);
  const entranceWidth=4.5,frontWallZ=depth/2-.225,wing=(width-entranceWidth)/2;
  box(THREE,root,wing,roomHeight,.45,wall,-(entranceWidth/2+wing/2),roomHeight/2,frontWallZ);
  box(THREE,root,wing,roomHeight,.45,wall,entranceWidth/2+wing/2,roomHeight/2,frontWallZ);
  box(THREE,root,entranceWidth,roomHeight-4.8,.45,wall,0,(roomHeight+4.8)/2,frontWallZ);
  physics.addStaticBox(x,roomHeight/2,z-depth/2+.225,width/2,roomHeight/2,.225);
  physics.addStaticBox(x-width/2+.225,roomHeight/2,z,.225,roomHeight/2,depth/2);
  physics.addStaticBox(x+width/2-.225,roomHeight/2,z,.225,roomHeight/2,depth/2);
  physics.addStaticBox(x-(entranceWidth/2+wing/2),roomHeight/2,z+frontWallZ,wing/2,roomHeight/2,.225);
  physics.addStaticBox(x+(entranceWidth/2+wing/2),roomHeight/2,z+frontWallZ,wing/2,roomHeight/2,.225);
  physics.addStaticBox(x,roomHeight-((roomHeight-4.8)/2),z+frontWallZ,entranceWidth/2,(roomHeight-4.8)/2,.225);
  box(THREE,root,width,.22,depth,wall,0,roomHeight+.11,0);
  const lamp=new THREE.PointLight(0xffd89a,16,32);
  lamp.position.set(0,5.8,0);root.add(lamp);
  const ceiling=new THREE.Mesh(new THREE.BoxGeometry(1.7,.08,1.7),new THREE.MeshBasicMaterial({color:0xfff1d5}));
  ceiling.position.set(0,6.55,0);root.add(ceiling);
  for(const wx of [-width*.28,width*.28]){
    box(THREE,root,2.7,2,.18,dark,wx,4.1,-depth/2+.32);
    box(THREE,root,2.4,1.7,.08,accent,wx,4.1,-depth/2+.42);
  }
  if(poi.kind==="garage"){
    box(THREE,root,12,.35,3.4,dark,0,.9,-4);
    box(THREE,root,13,.2,.5,accent,0,1.12,-4);
    box(THREE,root,4,.8,2.1,mat(THREE,0x9b9b91),-6,.4,3);
  }else if(poi.kind==="bank"){
    box(THREE,root,8,1.15,2.2,dark,0,.58,-3.8);
    box(THREE,root,6,.25,1.8,accent,0,1.28,-3.8);
    for(const side of [-1,1])box(THREE,root,.5,2.2,1.2,accent,side*8,1.1,-5);
  }else if(poi.kind==="salon"){
    for(let i=0;i<3;i++){
      const chair=new THREE.Group();
      box(THREE,chair,1.1,.2,1,dark,0,1,0);
      box(THREE,chair,1.1,1.4,.2,dark,0,1.75,-.42);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,.9,8),accent);
      pole.position.y=.45;chair.add(pole);chair.position.set(-7+i*7,0,0);root.add(chair);
      box(THREE,root,2,2.8,.15,mat(THREE,0x68838b,.2,.3),-7+i*7,2.2,-depth/2+1.2);
    }
  }else if(poi.kind==="safehouse"){
    const sofa=mat(THREE,0x456d70),cushion=mat(THREE,0x9b8066),wood=mat(THREE,0x76543b),black=mat(THREE,0x18232c,.25,.28),white=mat(THREE,0xe7e0d2);
    const sofaBase=box(THREE,root,5.8,.65,1.7,sofa,-6,.55,1);root.userData.safehouseSofa=sofaBase;
    box(THREE,root,5.8,1.45,.38,sofa,-6,1.25,1.65);
    for(let i=0;i<3;i++)box(THREE,root,1.65,.26,1.3,cushion,-7.85+i*1.85,.95,.95);
    const coffeeTable=box(THREE,root,4,.25,2.1,wood,-.2,.62,2);root.userData.safehouseTable=coffeeTable;
    for(const lx of [-1.85,1.45])for(const lz of [1.2,2.8])box(THREE,root,.12,.58,.12,dark,-.2+lx,.29,lz);
    box(THREE,root,5,2.8,.22,black,0,2.3,-depth/2+.6);
    box(THREE,root,5.5,.3,.8,wood,0,.35,-depth/2+1.7);
    makeSign(THREE,root,"SOUTH COAST",7,4,-depth/2+.35,"#d8b788");
    box(THREE,root,2.1,3.6,1.9,white,9,1.8,3.2);
    box(THREE,root,1.6,.18,.18,accent,9,3.45,2.15);
    box(THREE,root,.45,.25,.12,dark,9.55,2.25,2.2);
    box(THREE,root,3.2,.22,1.2,wood,6,.95,-1.5);
    for(const sx of [4.7,7.3])for(const sz of [-2,-.8])box(THREE,root,.12,.9,.12,dark,sx,.45,sz);
    for(const sx of [4.8,7.1])for(const sz of [-.5,-3]){
      box(THREE,root,.85,.2,.85,accent,sx,.55,sz);
      box(THREE,root,.9,1.15,.2,dark,sx,1.2,sz+.35);
    }
    box(THREE,root,2.3,.08,.12,accent,8,4.9,-depth/2+.45);
    const fan=new THREE.Group(),hub=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.16,8),accent);
    fan.add(hub);
    for(let i=0;i<3;i++){const blade=box(THREE,fan,1.8,.07,.32,wood,Math.cos(i*2.094)*.95,0,Math.sin(i*2.094)*.95);blade.rotation.y=i*2.094;}
    fan.position.set(0,6.7,0);root.add(fan);root.userData.ceilingFan=fan;
  }else if(poi.kind==="residence"){
    const rug=mat(THREE,0x9a6857),sofa=mat(THREE,0x526b72),wood=mat(THREE,0x79583f),screen=mat(THREE,0x18232c,.25,.3);
    box(THREE,root,width*.55,.05,depth*.34,rug,0,.025,1);
    box(THREE,root,4.8,.55,1.6,sofa,-width*.22,.45,1);
    box(THREE,root,4.8,1.2,.3,sofa,-width*.22,1.05,1.65);
    box(THREE,root,3.2,.22,1.7,wood,width*.12,.62,1.2);
    box(THREE,root,4.2,2.3,.18,screen,0,2.2,-depth/2+.75);
    box(THREE,root,1.8,2.2,1.3,wood,width*.29,1.1,-1.2);
    for(const sx of [-width*.35,width*.35]){
      const pot=new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,.5,9),mat(THREE,0x9b7656));
      pot.position.set(sx,.25,depth*.27);root.add(pot);
      const leaves=new THREE.Mesh(new THREE.SphereGeometry(.7,8,6),mat(THREE,0x3d805b));
      leaves.position.set(sx,.9,depth*.27);leaves.scale.y=1.3;root.add(leaves);
    }
  }else{
    box(THREE,root,9,.9,1.7,dark,0,.5,-4);
    box(THREE,root,8,.16,1.5,accent,0,1,-4);
    for(let i=0;i<4;i++)box(THREE,root,1.4,2.4,.9,mat(THREE,[0x66888a,0x9b6b59,0x8b9a74,0x7e738e][i]),-8+i*4.8,1.2,4.8);
  }
  root.position.set(x,0,z);root.visible=false;scene.add(root);
  poi.interior={x,z,width,depth,service:{x,z:z-depth/2+6},exit:{x:poi.door.x,z:poi.door.z-4,poi},root};
}
export function buildCity(THREE,scene,physics){const blockers=[],vaultables=[],poi=[],streetLights=[],palette=[0xd9c3a9,0xc9c9bb,0xa9c3bd,0xe0cdb1,0xc3aeb4,0xb8ccd3,0xe3bea1,0xb5a894,0x9fb3aa];const windowMats=[mat(THREE,0x4c7883,.24,.22),new THREE.MeshStandardMaterial({color:0x9cc4c3,roughness:.22,metalness:.18,emissive:0x14272a}),new THREE.MeshStandardMaterial({color:0xffce92,roughness:.26,emissive:0x70451b,emissiveIntensity:.28})];const road=mat(THREE,0x343b43,.94),roadWarm=mat(THREE,0x4b4645,.94),sidewalk=mat(THREE,0xb9b3a7),line=mat(THREE,0xe6d79f);const ground=new THREE.Mesh(new THREE.PlaneGeometry(620,620),mat(THREE,0x8c9b7d));ground.receiveShadow=true;ground.rotation.x=-Math.PI/2;ground.position.y=-.16;scene.add(ground);const streetCenters=[];for(let n=-3;n<=3;n++)streetCenters.push(n*80);for(const c of streetCenters){box(THREE,scene,620,.18,18,road,0,-.06,c);box(THREE,scene,18,.18,620,roadWarm,c,-.055,0);box(THREE,scene,620,.12,5,sidewalk,0,.02,c-12);box(THREE,scene,620,.12,5,sidewalk,0,.02,c+12);box(THREE,scene,5,.12,620,sidewalk,c-12,.02,0);box(THREE,scene,5,.12,620,sidewalk,c+12,.02,0);for(let t=-295;t<300;t+=24){box(THREE,scene,8,.03,.22,line,t,.045,c);box(THREE,scene,.22,.03,8,line,c,.045,t);}}box(THREE,scene,48,.22,620,mat(THREE,0xd8c49c),205,-.06,0);const water=new THREE.Mesh(new THREE.PlaneGeometry(190,620),new THREE.MeshStandardMaterial({color:0x287e91,roughness:.23,metalness:.16}));water.rotation.x=-Math.PI/2;water.position.set(324,-.22,0);scene.add(water);for(let z=-240;z<=240;z+=40)box(THREE,scene,170,.025,.6,new THREE.MeshBasicMaterial({color:0x8fd3d0}),315,-.16,z);for(let z=-100;z<=100;z+=45){box(THREE,scene,48,.7,8,mat(THREE,0x967451),235,.28,z);for(let x=215;x<=254;x+=13)box(THREE,scene,.65,1.3,.65,mat(THREE,0x76573b),x,.65,z+4);}let seed=931517;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};function building(x,z,w,d,h,index,name,signColor,enterable=false){
  const group=new THREE.Group(),base=mat(THREE,palette[index%palette.length]),glass=windowMats[index%windowMats.length];
  const doorWidth=4.5,doorHeight=4.8;
  const structurePart=(bw,bh,bd,lx,ly,lz)=>{
    const piece=box(THREE,group,bw,bh,bd,base,lx,ly,lz);
    piece.castShadow=true;piece.receiveShadow=true;
    physics.addStaticBox(x+lx,ly,z+lz,bw/2,bh/2,bd/2);
    return piece;
  };
  if(enterable){
    const wall=1.2,frontZ=d/2-wall/2;
    structurePart(wall,h,d,-w/2+wall/2,h/2,0);
    structurePart(wall,h,d,w/2-wall/2,h/2,0);
    structurePart(w-2*wall,h,wall,0,h/2,-d/2+wall/2);
    const wingWidth=(w-doorWidth)/2;
    structurePart(wingWidth,h,wall,-(doorWidth/2+wingWidth/2),h/2,frontZ);
    structurePart(wingWidth,h,wall,doorWidth/2+wingWidth/2,h/2,frontZ);
    structurePart(doorWidth,h-doorHeight,wall,0,(h+doorHeight)/2,frontZ);
  }else{
    const body=box(THREE,group,w,h,d,base,0,h/2,0);
    body.castShadow=true;body.receiveShadow=true;
    physics.addStaticBox(x,h/2,z,w/2,h/2,d/2);
  }
  box(THREE,group,w+.8,.7,d+.8,mat(THREE,0x817e75),0,h+.32,0);
  if(!enterable)box(THREE,group,w+.4,.35,.35,mat(THREE,0xf1ddbd),0,1,d/2+.12);
  else{
    const trimWidth=(w-4.5)/2,trim=mat(THREE,0xf1ddbd);
    box(THREE,group,trimWidth,.35,.35,trim,-(2.25+trimWidth/2),1,d/2+.12);
    box(THREE,group,trimWidth,.35,.35,trim,2.25+trimWidth/2,1,d/2+.12);
  }
  const cols=Math.max(3,Math.floor(w/4.5)),rows=Math.max(2,Math.min(9,Math.floor(h/4.6)));
  for(let row=0;row<rows;row++){
    const yy=3.2+row*Math.max(3.1,(h-5)/rows);
    for(let col=0;col<cols;col++){
      const xx=-w/2+2.2+col*((w-4.4)/Math.max(1,cols-1));
      if(enterable&&Math.abs(xx)<3.1&&yy<doorHeight+.4)continue;
      box(THREE,group,1.5,2,.1,glass,xx,yy,d/2+.08);
      if(index%3===1){
        box(THREE,group,1.65,.07,.18,mat(THREE,0xd5c8b5),xx,yy-1.05,d/2+.1);
        box(THREE,group,.07,2.1,.18,mat(THREE,0xc7b9a7),xx-.82,yy,d/2+.1);
      }
      if(row%3===1&&col%2===0&&h>20)box(THREE,group,1.8,.12,.9,mat(THREE,0x7e8986),xx,yy-1.35,d/2+.48);
    }
  }
  for(let row=0;row<rows;row++){
    const yy=3.2+row*Math.max(3.1,(h-5)/rows);
    for(let col=0;col<Math.max(2,Math.floor(d/5));col++){
      const zz=-d/2+2.5+col*((d-5)/Math.max(1,Math.floor(d/5)-1));
      box(THREE,group,.1,1.6,1.7,glass,w/2+.08,yy,zz);
    }
  }
  for(let a=-1;a<=1;a++)box(THREE,group,.42,.6,.5,mat(THREE,0x727e7e),a*w*.22,h+.65,-d*.18);
  if(enterable){
    const frame=mat(THREE,0xe6d4b7,.42,.22);
    box(THREE,group,.18,4.9,.22,frame,-2.34,2.45,d/2+.08);
    box(THREE,group,.18,4.9,.22,frame,2.34,2.45,d/2+.08);
    box(THREE,group,4.85,.22,.22,frame,0,4.88,d/2+.08);
  }
  if(name)makeSign(THREE,group,name,0,enterable?5.65:2.55,d/2+.2,signColor||"#efca8c");
  group.position.set(x,0,z);scene.add(group);
  blockers.push({x,z,halfX:w/2+.7,halfZ:d/2+.7});
  return group;
}const shops=[
  {name:"PALM & CO.",kind:"salon",x:-120,z:40,colour:"#e89eb4",width:32,depth:30},
  {name:"COASTLINE BANK",kind:"bank",x:40,z:-120,colour:"#d5bd8c",width:32,depth:30},
  {name:"SUNSET STYLE",kind:"boutique",x:120,z:40,colour:"#d39bdc",width:32,depth:30},
  {name:"OCEAN AUTO",kind:"garage",x:-40,z:120,colour:"#8dd6d6",width:32,depth:30},
  {name:"HOME & HARBOR",kind:"furniture",x:-120,z:-120,colour:"#e6c28b",width:32,depth:30},
  {name:"KEY LENTO HOUSE",kind:"safehouse",x:40,z:120,colour:"#9bc7ad",width:32,depth:30}
];
const enterables=[],residenceNames=["OCEAN VIEW RESIDENCE","PALM COURT APARTMENTS","SOUTH COAST HOMES","BAYLINE RESIDENCES","SUNSET APARTMENTS"];
let bi=0,buildingNumber=0;
for(let gx=-2;gx<=2;gx++)for(let gz=-2;gz<=2;gz++){
  const cx=gx*80+40,cz=gz*80+40,special=shops.find(item=>Math.abs(item.x-cx)<1&&Math.abs(item.z-cz)<1);
  if(special){
    const height=14+random()*5;
    const exterior=building(cx,cz,special.width,special.depth,height,bi++,special.name,special.colour,true);
    special.x=cx;special.z=cz;special.height=height;
    special.door={x:cx,z:cz+special.depth/2+2};special.exterior=exterior;
    poi.push(special);enterables.push(special);
  }else{
    const count=random()>.46?2:1;
    for(let k=0;k<count;k++){
      const w=18+random()*18,d=18+random()*16,h=12+random()*74;
      const bx=cx+(random()-.5)*24,bz=cz+(random()-.5)*22;
      const name=residenceNames[buildingNumber%residenceNames.length]+" "+String(++buildingNumber).padStart(2,"0");
      const residence={name,kind:"residence",x:bx,z:bz,width:w,depth:d,height:h};
      residence.exterior=building(bx,bz,w,d,h,bi++,"",null,true);
      residence.door={x:bx,z:bz+d/2+2};
      enterables.push(residence);
    }
  }
}
enterables.forEach((item,i)=>createInterior(THREE,scene,item,i,physics));const trees=[];for(let x=-220;x<=180;x+=40)for(let z=-220;z<=180;z+=80){if(Math.abs(x)<22&&Math.abs(z)<28)continue;trees.push(addPalm(THREE,scene,x+12,z+18,.68+random()*.2));}for(let x=-200;x<=200;x+=80)for(let z=-200;z<=200;z+=80){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,6,8),mat(THREE,0x465158));pole.position.set(x+13,3,z+13);scene.add(pole);const arm=box(THREE,scene,1.6,.12,.12,mat(THREE,0x59666a),x+13,5.8,z+13);const bulb=new THREE.PointLight(0xffd596,0,20);bulb.position.set(x+13.8,5.65,z+13);scene.add(bulb);bulb.userData.streetLamp=true;streetLights.push(bulb);}function makeVault(x,z,w,d){box(THREE,scene,w,.85,d,mat(THREE,0x998b79),x,.43,z);physics.addStaticBox(x,.42,z,w/2,.42,d/2);blockers.push({x,z,halfX:w/2,halfZ:d/2});vaultables.push({x,z,halfX:w/2,halfZ:d/2});}makeVault(15,16,4.6,.6);makeVault(-14,-15,4.6,.6);makeVault(65,14,4.4,.6);return{blockers,vaultables,poi,enterables,trees,streetLights,streetCenters,waterStartX:286,worldRadius:290,spawn:{x:-8,z:8},carSpawn:{x:-3,z:10,yaw:0},storyMarker:{x:165,z:-75},playerStart:{x:-8,z:8}};}
