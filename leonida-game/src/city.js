const mat=(THREE,color,roughness=0.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function box(THREE,parent,w,h,d,material,x,y,z){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
function labelTexture(THREE,text,accent="#f0c27c"){
 const canvas=document.createElement("canvas");canvas.width=768;canvas.height=160;
 const ctx=canvas.getContext("2d");ctx.fillStyle="#12232d";ctx.fillRect(0,0,768,160);
 ctx.fillStyle=accent;ctx.fillRect(0,0,14,160);ctx.fillStyle="#fff7e9";
 const size=text.length>28?25:(text.length>20?31:39);
 ctx.font="900 "+size+"px Arial";ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.fillText(String(text).toUpperCase(),393,83,720);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=4;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
 return texture;
}
function makeSign(THREE,parent,text,x,y,z,color){const texture=labelTexture(THREE,text,color);const sign=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1.85),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false}));sign.position.set(x,y,z+.045);sign.renderOrder=3;sign.userData.cameraIgnore=true;parent.add(sign);}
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
    const cabinet=mat(THREE,0x354651,.54,.28),tool=mat(THREE,0xc0a36e,.38,.55);
    for(const px of [-9.2,9.2]){
      box(THREE,root,2.3,2.3,1.15,cabinet,px,1.15,-7.1);
      for(let shelf=0;shelf<3;shelf++)box(THREE,root,2.35,.08,1.2,tool,px,0.55+shelf*.72,-7.1);
      for(let can=0;can<3;can++){const drum=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.65,12),mat(THREE,[0x567a7f,0x9b7656,0x6c6d76][can]));drum.position.set(px-0.6+can*.6,.36,-5.3);root.add(drum);}
    }
    box(THREE,root,7,.18,.3,tool,0,5.9,-2);
  }else if(poi.kind==="bank"){
    box(THREE,root,8,1.15,2.2,dark,0,.58,-3.8);
    box(THREE,root,6,.25,1.8,accent,0,1.28,-3.8);
    for(const side of [-1,1])box(THREE,root,.5,2.2,1.2,accent,side*8,1.1,-5);
    const bench=mat(THREE,0x665347,.78),plant=mat(THREE,0x3e8058);
    for(let seat=0;seat<3;seat++){
      box(THREE,root,2.3,.22,.85,bench,-8+seat*8,.62,5.2);
      box(THREE,root,2.3,.85,.15,dark,-8+seat*8,1.05,5.56);
      for(const leg of [-.85,.85])box(THREE,root,.1,.55,.1,accent,-8+seat*8+leg,.28,5.2);
    }
    for(const px of [-10.3,10.3]){
      const pot=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,.55,10),bench);pot.position.set(px,.28,-6.4);root.add(pot);
      const leaves=new THREE.Mesh(new THREE.SphereGeometry(.8,10,8),plant);leaves.position.set(px,1,-6.4);leaves.scale.y=1.35;root.add(leaves);
    }
  }else if(poi.kind==="salon"){
    for(let i=0;i<3;i++){
      const chair=new THREE.Group();
      box(THREE,chair,1.1,.2,1,dark,0,1,0);
      box(THREE,chair,1.1,1.4,.2,dark,0,1.75,-.42);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,.9,8),accent);
      pole.position.y=.45;chair.add(pole);chair.position.set(-7+i*7,0,0);root.add(chair);
      box(THREE,root,2,2.8,.15,mat(THREE,0x68838b,.2,.3),-7+i*7,2.2,-depth/2+1.2);
      box(THREE,root,2.1,.12,.18,accent,-7+i*7,3.65,-depth/2+1.2);
      for(let jar=0;jar<3;jar++){const bottle=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,.42,10),mat(THREE,[0x7b9d9d,0xc49a76,0x9b6676][jar],.28));bottle.position.set(-7+i*7-.6+jar*.6,3.35,-depth/2+1.05);root.add(bottle);}
    }
    box(THREE,root,8,.18,.85,dark,0,.92,-4.3);
    for(let mirror=0;mirror<3;mirror++)box(THREE,root,2.1,2.85,.14,mat(THREE,0x9bb5b4,.14,.28),-7+mirror*7,2.7,-depth/2+.6);
  }else if(poi.kind==="boutique"){
    const oak=mat(THREE,0x4d3d38,.55),brass=mat(THREE,0xb48d5b,.3,.62),cloth=mat(THREE,0xd0b89e,.9),mirror=new THREE.MeshStandardMaterial({color:0xa7c6c5,roughness:.12,metalness:.38});
    for(const side of [-1,1]){
      for(let bay=0;bay<3;bay++){
        const px=side*8.4,pz=-5.7+bay*4.8;
        box(THREE,root,.16,5.6,.16,oak,px,2.8,pz);
        box(THREE,root,2.6,.14,.18,brass,px,4.8,pz);
        box(THREE,root,2.45,.12,.12,brass,px,2.5,pz);
        for(let hanger=0;hanger<4;hanger++){
          const hue=[0x9a5f62,0x66848b,0xc1a16e,0x566b5a,0x8a779b,0xb77d57][(bay+hanger)%6];
          const top=mat(THREE,hue,.8);
          const coat=box(THREE,root,.64,1.35,.2,top,px-0.95+hanger*.63,3.75,pz-.12);
          coat.rotation.z=(hanger%2?-.035:.035);
          const hook=new THREE.Mesh(new THREE.TorusGeometry(.1,.025,5,10),brass);
          hook.position.set(px-.95+hanger*.63,4.52,pz-.12);root.add(hook);
        }
      }
      const mirrorFrame=mat(THREE,0xb48d5b,.3,.6);
      box(THREE,root,3.3,4.9,.18,mirror,side*10.1,3.1,4.9);
      box(THREE,root,3.55,5.15,.16,mirrorFrame,side*10.1,3.1,4.9);
      box(THREE,root,2.8,.15,1.0,oak,side*8.4,.85,5.5);
      for(const shoe of [-1,1])box(THREE,root,.6,.3,.9,cloth,side*8.4+shoe*.75,1.05,5.5);
    }
    box(THREE,root,7,1.05,2.1,dark,0,.53,-5.5);
    box(THREE,root,7.3,.18,2.25,brass,0,1.13,-5.5);
    for(let i=0;i<3;i++){
      const folded=box(THREE,root,1.5,.24,1.1,mat(THREE,[0x9a5f62,0x66848b,0xc1a16e][i],.88),-2+i*2,1.35,-5.5);
      folded.rotation.y=.08*i;
    }
    for(const px of [-8,8]){
      const p=new THREE.Mesh(new THREE.CylinderGeometry(.38,.48,.55,10),oak);p.position.set(px,.28,7);root.add(p);
      const plant=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),mat(THREE,0x39764b));plant.position.set(px,1,7);plant.scale.y=1.25;root.add(plant);
    }
    makeSign(THREE,root,"NEW ARRIVALS  ·  COASTAL COLLECTION",0,5.8,-depth/2+.32,"#e1bd88");
  }else if(poi.kind==="furniture"){
    const oak=mat(THREE,0x74513a,.62),fabric=mat(THREE,0x547176,.88),linen=mat(THREE,0xc2ab8e,.9),brass=mat(THREE,0xb48b53,.3,.58);
    box(THREE,root,9,.12,5,fabric,0,.12,-.6);
    box(THREE,root,5.8,.72,1.8,fabric,-6,.55,0);
    box(THREE,root,5.8,1.45,.38,fabric,-6,1.5,.78);
    for(let i=0;i<3;i++)box(THREE,root,1.65,.2,1.1,linen,-7.8+i*1.8,.98,-.25);
    box(THREE,root,4,.3,2.4,oak,-.3,.63,1.1);
    for(const xPos of [-1.8,1.2])for(const zPos of [.2,2])box(THREE,root,.13,.58,.13,brass,-.3+xPos,.3,zPos);
    for(const px of [4.2,8]){
      box(THREE,root,2.8,.6,1.6,linen,px,.44,-4.4);
      box(THREE,root,2.8,1.35,.28,linen,px,1.28,-3.75);
      box(THREE,root,.12,1.3,.12,brass,px-1.1,.68,-3.65);
      box(THREE,root,.12,1.3,.12,brass,px+1.1,.68,-3.65);
    }
    for(const px of [-8.2,8.2]){
      const lamp=new THREE.Group();
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3,8),brass);stem.position.y=1.5;lamp.add(stem);
      const shade=new THREE.Mesh(new THREE.CylinderGeometry(.25,.7,.55,12),linen);shade.position.y=3.05;lamp.add(shade);
      const foot=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.12,16),oak);foot.position.y=.06;lamp.add(foot);
      lamp.position.set(px,0,4.5);root.add(lamp);
    }
    box(THREE,root,8,.15,2,oak,0,1.1,-7.2);
    for(let frame=0;frame<3;frame++){
      const frameMat=mat(THREE,[0x9d7860,0x67858c,0xb69a6e][frame]);
      box(THREE,root,1.6,1.6,.08,frameMat,-6+frame*6,3.6,-depth/2+.38);
    }
    makeSign(THREE,root,"HOME & HARBOR  ·  SHOWROOM",0,5.7,-depth/2+.3,"#e3c28e");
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
  }else if(poi.kind==="cafe"){
    const oak=mat(THREE,0x745039,.64),oakDark=mat(THREE,0x3f2a20,.68),cream=mat(THREE,0xe6d8be,.88),espresso=mat(THREE,0x302a28,.28,.46),brass=mat(THREE,0xb88d54,.28,.66),glass=mat(THREE,0xa5c9c7,.16,.28),tile=mat(THREE,0xd9cdb8,.8);
    const floorRug=box(THREE,root,width*.78,.025,depth*.68,tile,0,.018,1.3);
    for(let ix=-4;ix<=4;ix++)for(let iz=-3;iz<=3;iz++)if((ix+iz)%2===0)box(THREE,root,1.3,.018,1.3,cream,ix*1.25,.035,iz*1.45);
    box(THREE,root,10,1.05,1.55,oakDark,0,.53,-5.6);
    box(THREE,root,10.4,.16,1.8,brass,0,1.13,-5.6);
    box(THREE,root,9.6,.12,.18,cream,0,1.25,-6.42);
    box(THREE,root,5.2,1.1,.08,espresso,-2.3,2.25,-6.35);
    box(THREE,root,5,.12,.22,brass,-2.3,2.8,-6.28);
    for(let row=0;row<2;row++)for(let col=0;col<5;col++){
      box(THREE,root,.08,.85,.08,brass,-4.2+col*.95,3.24+row*1.05,-6.22);
      box(THREE,root,.66,.48,.38,oak,-4.2+col*.95,3.5+row*1.05,-6.22);
    }
    makeSign(THREE,root,"COFFEE  ·  BREAKFAST  ·  PASTRIES",0,5.65,-depth/2+.35,"#e1bc83");
    const machine=box(THREE,root,2.1,1.55,1.1,espresso,-3.15,2.12,-5.7);
    box(THREE,root,1.55,.18,.72,brass,-3.15,2.98,-5.7);
    for(let i=0;i<3;i++){
      const group=new THREE.Group();
      const cup=new THREE.Mesh(new THREE.CylinderGeometry(.16,.13,.28,12),cream);cup.position.y=.2;group.add(cup);
      const handle=new THREE.Mesh(new THREE.TorusGeometry(.1,.025,6,12),cream);handle.position.set(.15,.22,0);group.add(handle);
      group.position.set(-3.9+i*.75,1.42,-5.55);root.add(group);
    }
    const caseGlass=new THREE.MeshStandardMaterial({color:0xa9d0ce,roughness:.12,metalness:.12,transparent:true,opacity:.42});
    box(THREE,root,2.4,.15,1.25,oak,-6.9,1.2,-5.65);
    box(THREE,root,2.3,1.05,1.2,caseGlass,-6.9,1.8,-5.65);
    for(let i=0;i<5;i++){
      const pastry=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(THREE,[0xc78a52,0x9b583f,0xe2b56f,0x8d5a49,0xd5a26a][i],.68));
      pastry.scale.set(1.2,.56,.85);pastry.position.set(-7.7+i*.38,1.52,-5.55);root.add(pastry);
    }
    for(const xPos of [-7.1,-2.4,2.4,7.1]){
      const tableTop=new THREE.Mesh(new THREE.CylinderGeometry(.92,.92,.13,24),oak);
      tableTop.position.set(xPos,.92,1.2);root.add(tableTop);
      const tableStem=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,.76,10),brass);
      tableStem.position.set(xPos,.47,1.2);root.add(tableStem);
      const base=new THREE.Mesh(new THREE.CylinderGeometry(.46,.5,.12,16),oakDark);
      base.position.set(xPos,.12,1.2);root.add(base);
      for(const side of [-1,1]){
        const chairX=xPos+side*1.22,chairZ=2.65;
        box(THREE,root,.78,.16,.78,oak,chairX,.58,chairZ);
        box(THREE,root,.78,.96,.14,oakDark,chairX,1.05,chairZ+.34);
        for(const legSide of [-1,1])for(const legFront of [-1,1])box(THREE,root,.09,.55,.09,brass,chairX+legSide*.29,.29,chairZ+legFront*.29);
        box(THREE,root,.12,.12,.75,brass,chairX,1.45,chairZ+.34);
      }
      const mug=new THREE.Mesh(new THREE.CylinderGeometry(.12,.1,.22,12),cream);
      mug.position.set(xPos+.15,1.1,.98);root.add(mug);
      const saucer=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.035,16),cream);
      saucer.position.set(xPos+.15,.99,.98);root.add(saucer);
    }
    for(const wx of [-width*.4,width*.4]){
      box(THREE,root,.18,4.2,.12,brass,wx,3.7,depth/2-.58);
      box(THREE,root,.12,3.8,.12,brass,wx,3.7,depth/2-.58);
      for(let slat=0;slat<7;slat++)box(THREE,root,2.4,.045,.12,oakDark,wx,3.3+slat*.22,depth/2-.38);
    }
    for(const lx of [-6,0,6]){
      const cord=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.9,6),brass);cord.position.set(lx,6.15,-.2);root.add(cord);
      const shade=new THREE.Mesh(new THREE.CylinderGeometry(.32,.6,.34,16),cream);shade.position.set(lx,5.67,-.2);root.add(shade);
      const bulb=new THREE.PointLight(0xffc987,5,10);bulb.position.set(lx,5.45,-.2);root.add(bulb);
    }
    for(const px of [-10.2,10.2]){
      const pot=new THREE.Mesh(new THREE.CylinderGeometry(.42,.52,.65,12),oakDark);pot.position.set(px,.34,5.6);root.add(pot);
      const foliage=new THREE.Mesh(new THREE.SphereGeometry(.8,12,10),mat(THREE,0x39734c,.8));foliage.position.set(px,1.35,5.6);foliage.scale.set(.85,1.3,.85);root.add(foliage);
      for(let leaf=0;leaf<5;leaf++){const sprig=new THREE.Mesh(new THREE.ConeGeometry(.22,1.3,7),mat(THREE,0x4d9258));sprig.position.set(px+Math.sin(leaf*1.25)*.4,1.9,5.6+Math.cos(leaf*1.25)*.4);sprig.rotation.z=Math.sin(leaf*1.25)*.55;root.add(sprig);}
    }
    const menu=makeSign(THREE,root,"TODAY  ·  ESPRESSO  ·  ICED COFFEE",6.4,4.65,-depth/2+.36,"#d8b47c");
    for(const px of [-8.5,8.5])box(THREE,root,2.2,.14,.2,brass,px,5.15,-depth/2+.18);
    root.userData.cafeCounter={x:0,z:-4.7};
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
    const quilt=mat(THREE,0x718c92,.9),pillow=mat(THREE,0xe5d9c5,.92),wardrobe=mat(THREE,0x76533c,.78);
    box(THREE,root,4.5,.5,6,quilt,width*.27,.35,-depth*.22);
    box(THREE,root,4.5,.25,1.1,wardrobe,width*.27,.74,-depth*.22-2.4);
    for(const pillowSide of [-1,1])box(THREE,root,1.5,.18,.85,pillow,width*.27+pillowSide*.95,.7,-depth*.22-2);
    box(THREE,root,3.2,4.8,1.05,wardrobe,-width*.32,2.4,-depth*.25);
    box(THREE,root,5.5,.24,2.2,wood,width*.1,.95,depth*.28);
    for(const chairSide of [-1,1]){
      box(THREE,root,.9,.18,.9,sofa,width*.1+chairSide*2.4,.58,depth*.28);
      box(THREE,root,.9,1.2,.15,wood,width*.1+chairSide*2.4,1.2,depth*.7);
    }
    box(THREE,root,5,.16,1.2,wood,-width*.15,1.35,-depth*.05);
    for(let frame=0;frame<2;frame++)box(THREE,root,1.5,1.7,.12,mat(THREE,frame?0xa47a58:0x5d7f86),-width*.23+frame*2.1,3.9,-depth/2+.45);
  }else{
    box(THREE,root,9,.9,1.7,dark,0,.5,-4);
    box(THREE,root,8,.16,1.5,accent,0,1,-4);
    for(let i=0;i<4;i++)box(THREE,root,1.4,2.4,.9,mat(THREE,[0x66888a,0x9b6b59,0x8b9a74,0x7e738e][i]),-8+i*4.8,1.2,4.8);
  }
  root.position.set(x,0,z);root.visible=false;scene.add(root);
  poi.interior={x,z,width,depth,service:poi.kind==="cafe"?{x:x+4.3,z:z-4.7}:{x,z:z-depth/2+6},exit:{x:poi.door.x,z:poi.door.z-4,poi},root};
}
export function buildCity(THREE,scene,physics){const blockers=[],vaultables=[],poi=[],streetLights=[],renderables=[],palette=[0xd9c3a9,0xc9c9bb,0xa9c3bd,0xe0cdb1,0xc3aeb4,0xb8ccd3,0xe3bea1,0xb5a894,0x9fb3aa];const windowMats=[mat(THREE,0x4c7883,.24,.22),new THREE.MeshStandardMaterial({color:0x9cc4c3,roughness:.22,metalness:.18,emissive:0x14272a}),new THREE.MeshStandardMaterial({color:0xffce92,roughness:.26,emissive:0x70451b,emissiveIntensity:.28})];const road=mat(THREE,0x343b43,.94),roadWarm=road,sidewalk=mat(THREE,0xb9b3a7),line=mat(THREE,0xe6d79f);const ground=new THREE.Mesh(new THREE.PlaneGeometry(620,620),mat(THREE,0x8c9b7d));ground.receiveShadow=true;ground.rotation.x=-Math.PI/2;ground.position.y=-.16;scene.add(ground);
 const streetCenters=[];for(let n=-3;n<=3;n++)streetCenters.push(n*80);
 const roadHalfWidth=9,clearRanges=[];let rangeCursor=-310;
 for(const cross of streetCenters){const rangeEnd=cross-roadHalfWidth;if(rangeEnd>rangeCursor)clearRanges.push([rangeCursor,rangeEnd]);rangeCursor=cross+roadHalfWidth;}
 if(rangeCursor<310)clearRanges.push([rangeCursor,310]);
 const promenade=mat(THREE,0xc7b99e,.92),curb=mat(THREE,0x8c918e,.9),crosswalkWhite=mat(THREE,0xe8e4d8,.84);
 for(const c of streetCenters){
  box(THREE,scene,620,.18,18,road,0,-.06,c);
  box(THREE,scene,18,.18,620,road,c,-.055,0);
  for(const [from,to] of clearRanges){
   const length=to-from,mid=(from+to)/2;
   for(const side of [-1,1]){
    box(THREE,scene,length,.14,5,sidewalk,mid,.02,c+side*12);
    box(THREE,scene,length,.18,.35,curb,mid,.045,c+side*9.32);
    box(THREE,scene,5,.14,length,sidewalk,c+side*12,.02,mid);
    box(THREE,scene,.35,.18,length,curb,c+side*9.32,.045,mid);
   }
  }
  for(let t=-295;t<300;t+=24){
   if(streetCenters.some(cross=>Math.abs(t-cross)<12))continue;
   box(THREE,scene,8,.025,.2,line,t,.045,c);
   box(THREE,scene,.2,.025,8,line,c,.045,t);
  }
 }
 for(const [from,to] of clearRanges){const length=to-from,mid=(from+to)/2;box(THREE,scene,34,.16,length,promenade,205,-.075,mid);}
 for(const ix of [-80,0,80])for(const iz of [-80,0,80]){
  for(const direction of [-1,1])for(let stripe=0;stripe<5;stripe++){
   const offset=direction*(9.7+stripe*.78);
   box(THREE,scene,13.6,.026,.46,crosswalkWhite,ix,.048,iz+offset);
   box(THREE,scene,.46,.026,13.6,crosswalkWhite,ix+offset,.048,iz);
  }
 }
 const water=new THREE.Mesh(new THREE.PlaneGeometry(190,620),new THREE.MeshStandardMaterial({color:0x287e91,roughness:.23,metalness:.16}));water.rotation.x=-Math.PI/2;water.position.set(324,-.22,0);scene.add(water);for(let z=-240;z<=240;z+=40)box(THREE,scene,170,.025,.6,new THREE.MeshBasicMaterial({color:0x8fd3d0}),315,-.16,z);for(let z=-100;z<=100;z+=45){box(THREE,scene,48,.7,8,mat(THREE,0x967451),235,.28,z);for(let x=215;x<=254;x+=13)box(THREE,scene,.65,1.3,.65,mat(THREE,0x76573b),x,.65,z+4);}let seed=931517;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};function building(x,z,w,d,h,index,name,signColor,enterable=false){
  const group=new THREE.Group(),base=mat(THREE,palette[index%palette.length]),glass=windowMats[index%windowMats.length],frontWallParts=[],frontWallBodies=[];
  const doorWidth=4.5,doorHeight=4.8;
  const structurePart=(bw,bh,bd,lx,ly,lz,front=false)=>{
    const piece=box(THREE,group,bw,bh,bd,base,lx,ly,lz);
    piece.castShadow=true;piece.receiveShadow=true;
    const body=physics.addStaticBox(x+lx,ly,z+lz,bw/2,bh/2,bd/2);
    piece.userData.physicsBody=body;
    if(front)frontWallBodies.push(body);
    return piece;
  };
  if(enterable){
    const wall=1.2,frontZ=d/2-wall/2;
    structurePart(wall,h,d,-w/2+wall/2,h/2,0);
    structurePart(wall,h,d,w/2-wall/2,h/2,0);
    structurePart(w-2*wall,h,wall,0,h/2,-d/2+wall/2);
    const wingWidth=(w-doorWidth)/2;
    frontWallParts.push(structurePart(wingWidth,h,wall,-(doorWidth/2+wingWidth/2),h/2,frontZ,true));
    frontWallParts.push(structurePart(wingWidth,h,wall,doorWidth/2+wingWidth/2,h/2,frontZ,true));
    frontWallParts.push(structurePart(doorWidth,h-doorHeight,wall,0,(h+doorHeight)/2,frontZ,true));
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
    const openDoorGlass=new THREE.MeshStandardMaterial({color:0x9fc5c6,roughness:.16,metalness:.24,transparent:true,opacity:.72});
    const leftDoor=new THREE.Group(),rightDoor=new THREE.Group();
    leftDoor.position.set(-2.18,0,d/2+.16);rightDoor.position.set(2.18,0,d/2+.16);
    const leftPanel=box(THREE,leftDoor,1.95,4.25,.12,openDoorGlass,.96,2.16,0);
    const rightPanel=box(THREE,rightDoor,1.95,4.25,.12,openDoorGlass,-.96,2.16,0);
    leftDoor.rotation.y=0;rightDoor.rotation.y=0;
    group.add(leftDoor,rightDoor);
    group.userData.doorPanels=[{object:leftDoor,openAngle:-.82},{object:rightDoor,openAngle:.82}];
    for(const doorSide of [-1,1])box(THREE,group,.08,.2,.08,frame,doorSide*1.3,2.1,d/2+.32);
    const storefront=mat(THREE,0x9cb9b7,.18,.3),darkTrim=mat(THREE,0x42545b,.48,.32),lampMat=new THREE.MeshStandardMaterial({color:0xf1d49c,emissive:0xc58a4b,emissiveIntensity:.52,roughness:.34});
    for(const side of [-1,1]){
      const panelX=side*Math.min(7.1,w*.27);
      box(THREE,group,4.4,3.1,.12,storefront,panelX,2.28,d/2+.16);
      box(THREE,group,4.56,.14,.18,frame,panelX,3.9,d/2+.18);
      box(THREE,group,.13,3.25,.18,frame,panelX-2.25,2.28,d/2+.18);
      box(THREE,group,.13,3.25,.18,frame,panelX+2.25,2.28,d/2+.18);
      box(THREE,group,.52,2.9,.5,base,side*(w/2-.45),2.45,d/2+.18);
      box(THREE,group,.36,.55,.24,lampMat,side*3.2,4.15,d/2+.35);
      const planter=box(THREE,group,2.8,.52,.95,mat(THREE,0x75523d),side*8.3,.28,d/2+2.1);
      for(let leaf=0;leaf<4;leaf++){
        const frond=new THREE.Mesh(new THREE.ConeGeometry(.18,1.15,7),mat(THREE,leaf%2?0x35764b:0x4c8b58));
        frond.position.set(side*8.3+(leaf-1.5)*.38,.95,d/2+2.1);
        frond.rotation.z=(leaf-1.5)*.2;group.add(frond);
      }
    }
    if(!String(name).includes("SUNRISE")){
      const canopy=mat(THREE,0x6b7c79,.62),canopyTrim=mat(THREE,0xe0c7a2,.65);
      box(THREE,group,10,.2,2.7,canopy,0,5.05,d/2+1.25);
      box(THREE,group,10.1,.12,.18,canopyTrim,0,4.91,d/2+2.5);
      for(const side of [-1,1])box(THREE,group,.14,2.7,.14,frame,side*4.8,3.65,d/2+2.2);
    }
    if(h>24){
      for(const side of [-1,1]){
        const balconyX=side*w*.28,balconyZ=d/2+.58,balconyY=Math.min(h-7,9.5);
        box(THREE,group,5.4,.2,1.45,darkTrim,balconyX,balconyY,balconyZ);
        box(THREE,group,5.4,.12,.12,frame,balconyX,balconyY+1.05,balconyZ+.7);
        box(THREE,group,.12,1.1,.12,frame,balconyX-2.55,balconyY+.55,balconyZ+.7);
        box(THREE,group,.12,1.1,.12,frame,balconyX+2.55,balconyY+.55,balconyZ+.7);
        for(let rail=-2;rail<=2;rail++)box(THREE,group,.055,.72,.055,frame,balconyX+rail*1.05,balconyY+.52,balconyZ+.7);
      }
    }
  }
  const rooftopMetal=mat(THREE,0x59646a,.56,.42),rooftopLight=mat(THREE,0xb8afa1,.68,.24);
  for(const side of [-1,1]){
    const roofX=side*Math.min(w*.28,6.6),roofZ=-d*.22;
    box(THREE,group,2.8,1.25,2.1,rooftopMetal,roofX,h+.98,roofZ);
    for(let vent=0;vent<4;vent++)box(THREE,group,2.55,.06,.12,rooftopLight,roofX,h+.72+vent*.18,roofZ-1.06);
  }
  if(h>36){
    const mast=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,3.4,8),rooftopMetal);
    mast.position.set(0,h+3,0);group.add(mast);
    for(let arm=0;arm<2;arm++)box(THREE,group,1.15,.07,.07,rooftopMetal,0,h+2.25+arm*.6,0);
  }
  if(name)makeSign(THREE,group,name,0,enterable?5.65:2.55,d/2+.2,signColor||"#efca8c");
  group.position.set(x,0,z);group.userData.frontWallParts=frontWallParts;group.userData.frontWallBodies=frontWallBodies;group.userData.physicsWallsOpen=false;group.userData.drawDistance=h>48?260:210;renderables.push(group);scene.add(group);
  blockers.push({x,z,halfX:w/2+.7,halfZ:d/2+.7});
  return group;
}const shops=[
  {name:"PALM & CO.",kind:"salon",x:-120,z:40,colour:"#e89eb4",width:32,depth:30},
  {name:"COASTLINE BANK",kind:"bank",x:40,z:-120,colour:"#d5bd8c",width:32,depth:30},
  {name:"SUNSET STYLE",kind:"boutique",x:120,z:40,colour:"#d39bdc",width:32,depth:30},
  {name:"OCEAN AUTO",kind:"garage",x:-40,z:120,colour:"#8dd6d6",width:32,depth:30},
  {name:"HOME & HARBOR",kind:"furniture",x:-120,z:-120,colour:"#e6c28b",width:32,depth:30},
  {name:"KEY LENTO HOUSE",kind:"safehouse",x:40,z:120,colour:"#9bc7ad",width:32,depth:30},
  {name:"SUNRISE CAFÉ",kind:"cafe",x:200,z:40,colour:"#d4a56e",width:32,depth:30}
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
    if(special.kind==="cafe"){
      const awning=mat(THREE,0x9d6555,.72),ivory=mat(THREE,0xf3dfbe,.82),wood=mat(THREE,0x604331,.74);
      box(THREE,exterior,13,.32,3.2,wood,0,5.3,17.2);
      for(let stripe=0;stripe<7;stripe++)box(THREE,exterior,1.8,.18,3.25,stripe%2?ivory:awning,-5.4+stripe*1.8,5.5,17.2);
      for(const side of [-1,1]){
        box(THREE,exterior,.28,5,.28,wood,side*7.2,2.5,17.2);
        const planter=box(THREE,exterior,2.7,.55,.95,wood,side*8.2,.35,19.1);
        for(let leaf=0;leaf<5;leaf++){
          const frond=new THREE.Mesh(new THREE.ConeGeometry(.2,1.35,7),mat(THREE,0x39764b));
          frond.position.set(side*8.2+(leaf-2)*.42,.95,19.1);frond.rotation.z=(leaf-2)*.22;exterior.add(frond);
        }
        const table=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,.12,20),wood);table.position.set(side*5.4,.8,20.5);exterior.add(table);
        const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,.72,10),mat(THREE,0x9c8059));pedestal.position.set(side*5.4,.38,20.5);exterior.add(pedestal);
        for(const sideChair of [-1,1]){
          box(THREE,exterior,.68,.14,.68,ivory,side*5.4+sideChair*1.05,.58,20.5);
          box(THREE,exterior,.68,.9,.12,wood,side*5.4+sideChair*1.05,.98,20.82);
        }
      }
      makeSign(THREE,exterior,"SUNRISE CAFE",0,6.7,15.4,"#f2d19a");
      const asphalt=mat(THREE,0x485052,.94),parkingLine=mat(THREE,0xe5dfc8,.86);
      box(THREE,scene,12,.12,9.5,asphalt,cx+33,.035,cz+22);
      for(const lineSide of [-1,1])box(THREE,scene,.12,.035,8.7,parkingLine,cx+33+lineSide*5.1,.115,cz+22);
      box(THREE,scene,10.3,.035,.12,parkingLine,cx+33,.115,cz+26.35);
      box(THREE,scene,12,.18,.55,mat(THREE,0x9b9c91),cx+33,.09,cz+27.1);
    }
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
enterables.forEach((item,i)=>createInterior(THREE,scene,item,i,physics));const trees=[];for(let x=-220;x<=180;x+=40)for(let z=-220;z<=180;z+=80){if(Math.abs(x)<22&&Math.abs(z)<28)continue;const tree=addPalm(THREE,scene,x+12,z+18,.68+random()*.2);tree.userData.drawDistance=140;renderables.push(tree);trees.push(tree);}for(let x=-200;x<=200;x+=80)for(let z=-200;z<=200;z+=80){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,6,8),mat(THREE,0x465158));pole.position.set(x+13,3,z+13);scene.add(pole);const arm=box(THREE,scene,1.6,.12,.12,mat(THREE,0x59666a),x+13,5.8,z+13);const bulb=new THREE.PointLight(0xffd596,0,20);bulb.position.set(x+13.8,5.65,z+13);scene.add(bulb);bulb.userData.streetLamp=true;streetLights.push(bulb);}function makeVault(x,z,w,d){box(THREE,scene,w,.85,d,mat(THREE,0x998b79),x,.43,z);physics.addStaticBox(x,.42,z,w/2,.42,d/2);blockers.push({x,z,halfX:w/2,halfZ:d/2});vaultables.push({x,z,halfX:w/2,halfZ:d/2});}makeVault(15,16,4.6,.6);makeVault(-14,-15,4.6,.6);makeVault(65,14,4.4,.6);return{blockers,vaultables,poi,enterables,trees,streetLights,streetCenters,renderables,waterStartX:286,worldRadius:290,spawn:{x:-8,z:8},carSpawn:{x:0,z:.5,yaw:0},storyMarker:{x:165,z:-75},playerStart:{x:-8,z:8}};}
