import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const canvas = document.querySelector("#game-canvas");
const mini = document.querySelector("#minimap");
const miniCtx = mini.getContext("2d");
const $ = (id) => document.getElementById(id);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.setSize(canvas.clientWidth || 900, canvas.clientHeight || 506, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc1c2);
scene.fog = new THREE.Fog(0x9bc1c2, 170, 930);

const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 1600);
camera.position.set(0, 15, 22);

scene.add(new THREE.HemisphereLight(0xd7f2ff, 0x64735f, 2.0));
const sun = new THREE.DirectionalLight(0xffe0b8, 2.5);
sun.position.set(-240, 340, -180);
scene.add(sun);

const mat = (color, roughness = 0.88, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const groundMat = mat(0x91aa8c);
const roadMat = mat(0x343e43);
const sidewalkMat = mat(0xc3bba8);
const lineMat = mat(0xe6d9a1);
const buildingMats = [0xd6b9a2,0xc9c8b4,0xa7c1b8,0xd6c9ad,0xc3aeb0,0xb6c7cf,0xe1c6a9].map(c=>mat(c));
const darkGlass = new THREE.MeshStandardMaterial({ color:0x365564, roughness:0.28, metalness:0.28 });
const windowGlass = new THREE.MeshStandardMaterial({ color:0x83b3bc, roughness:0.26, metalness:0.12, emissive:0x13292d });

const box = (w,h,d,material,x,y,z,parent=scene) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
};

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1500,1200),groundMat);
ground.rotation.x=-Math.PI/2;
ground.position.set(120,-0.13,0);
scene.add(ground);

const roadCenters = [-400,-200,0,200,400];
const roadWidth = 36;
for(const x of roadCenters){
  box(roadWidth,0.12,1100,roadMat,x,0,-10);
  box(roadWidth+12,0.08,1100,sidewalkMat,x-24,0.015,-10);
  box(roadWidth+12,0.08,1100,sidewalkMat,x+24,0.015,-10);
}
for(const z of roadCenters){
  box(1300,0.12,roadWidth,roadMat,150,0,z);
  box(1300,0.08,roadWidth+12,sidewalkMat,150,0.015,z-24);
  box(1300,0.08,roadWidth+12,sidewalkMat,150,0.015,z+24);
}
for(const x of roadCenters){
  for(let z=-510;z<510;z+=36) box(0.28,0.025,17,lineMat,x,0.075,z);
}
for(const z of roadCenters){
  for(let x=-490;x<800;x+=36) box(17,0.025,0.28,lineMat,x,0.075,z);
}

// Waterfront, sand and a small pier.
const sand = new THREE.Mesh(new THREE.PlaneGeometry(220,1100),mat(0xd8c39c));
sand.rotation.x=-Math.PI/2;sand.position.set(520,-0.04,0);scene.add(sand);
const water = new THREE.Mesh(new THREE.PlaneGeometry(460,1100),new THREE.MeshStandardMaterial({color:0x3f9cae,roughness:0.3,metalness:0.08}));
water.rotation.x=-Math.PI/2;water.position.set(860,-0.16,0);scene.add(water);
for(let z=-250;z<=250;z+=60){
  const wave=box(330,0.025,0.7,mat(0x90d3d5),850,0.01,z);
}
box(110,0.8,12,mat(0x987a55),570,0.35,100);
for(let z=85;z<=115;z+=30)box(5,1.2,5,mat(0x876644),620,0.5,z);

// Procedural city blocks: original buildings and collision volumes.
const obstacles=[];
let seed=24819;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function makeBuilding(x,z,w,d,h,materialIndex){
  const g=new THREE.Group();
  const body=box(w,h,d,buildingMats[materialIndex%buildingMats.length],0,h/2,0,g);
  const roof=box(w+1,0.9,d+1,mat(0x8e8b7c),0,h+0.35,0,g);
  // Batched window instances keep the city lightweight on older laptops.
  const rows=Math.min(5,Math.max(2,Math.floor(h/12)));
  const cols=Math.min(8,Math.max(3,Math.floor(w/13)));
  const windows=new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.8,2.2,0.13),
    windowGlass,
    rows*cols*2
  );
  const dummy=new THREE.Object3D();
  let windowIndex=0;
  for(let row=0;row<rows;row++){
    const yy=4+row*Math.max(5,(h-8)/rows);
    for(let col=0;col<cols;col++){
      const xx=-w/2+7+col*((w-14)/Math.max(1,cols-1));
      dummy.position.set(xx,yy,d/2+0.09);
      dummy.rotation.set(0,0,0);
      dummy.updateMatrix();
      windows.setMatrixAt(windowIndex++,dummy.matrix);
      const zz=-d/2+7+col*((d-14)/Math.max(1,cols-1));
      dummy.position.set(w/2+0.09,yy,zz);
      dummy.rotation.set(0,Math.PI/2,0);
      dummy.updateMatrix();
      windows.setMatrixAt(windowIndex++,dummy.matrix);
    }
  }
  windows.count=windowIndex;
  g.add(windows);
  // rooftop service boxes add a little skyline detail
  if(h>28){
    box(w*.25,2,d*.22,mat(0x777f7b),w*.18,h+1.6,-d*.12,g);
    box(3,4,3,mat(0x90948c),-w*.2,h+2.2,d*.16,g);
  }
  g.position.set(x,0,z);scene.add(g);
  obstacles.push({x,z,halfW:w/2+2,halfD:d/2+2});
}
for(let ix=0;ix<4;ix++){
  for(let iz=0;iz<4;iz++){
    const cx=(roadCenters[ix]+roadCenters[ix+1])/2;
    const cz=(roadCenters[iz]+roadCenters[iz+1])/2;
    const w=58+rand()*53,d=56+rand()*57,h=16+rand()*60;
    makeBuilding(cx+(rand()-.5)*32,cz+(rand()-.5)*30,w,d,h,Math.floor(rand()*buildingMats.length));
    if(rand()>.58){
      const sx=cx+(rand()-.5)*105,sz=cz+(rand()-.5)*105;
      makeBuilding(sx,sz,24+rand()*22,25+rand()*25,9+rand()*17,Math.floor(rand()*buildingMats.length));
    }
  }
}

// Palms and street lights.
const trunkMat=mat(0x8a6749),leafMat=mat(0x277b55),lampMat=mat(0x4b5556);
function palm(x,z,s=1){
  const group=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35*s,.55*s,7*s,7),trunkMat);
  trunk.position.y=3.5*s;group.add(trunk);
  for(let i=0;i<7;i++){
    const leaf=new THREE.Mesh(new THREE.ConeGeometry(1.15*s,7*s,5),leafMat);
    leaf.position.set(Math.sin(i*Math.PI*2/7)*2*s,6.5*s,Math.cos(i*Math.PI*2/7)*2*s);
    leaf.rotation.z=Math.cos(i*Math.PI*2/7)*.85;
    leaf.rotation.x=Math.sin(i*Math.PI*2/7)*.85;
    group.add(leaf);
  }
  group.position.set(x,0,z);scene.add(group);
}
for(let i=-2;i<=2;i++){
  for(let j=-2;j<=2;j++){
    const x=i*200,z=j*200;
    if(Math.abs(x)<500&&Math.abs(z)<500){
      palm(x-34,z-34,.85);
      if((i+j)%2===0)palm(x+35,z+34,.72);
    }
  }
}
function streetLamp(x,z){
  box(.35,8,.35,lampMat,x,4,z);
  box(3,.25,.3,mat(0x626f6e),x+1.2,7.8,z);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.45,8,8),new THREE.MeshBasicMaterial({color:0xffe6ab}));
  bulb.position.set(x+2.4,7.65,z);scene.add(bulb);
}
for(let x=-300;x<=400;x+=200)for(let z=-300;z<=400;z+=200)streetLamp(x-29,z+29);

// Car constructor: all vehicle geometry is locally generated.
function makeCar(color,isPlayer=false){
  const group=new THREE.Group();
  const bodyMat=mat(color,.42,.18);
  box(2.15,.72,4.45,bodyMat,0,.9,0,group);
  box(1.85,.85,2.15,darkGlass,0,1.56,-.18,group);
  box(1.84,.13,1.8,mat(0x9bc2c7,.25),0,1.98,-.2,group);
  const bumperMat=mat(0x34393a,.52,.18);
  box(2.2,.22,.25,bumperMat,0,.67,-2.22,group);
  box(2.2,.22,.25,bumperMat,0,.67,2.22,group);
  const wheels=[];
  for(const side of [-1,1]){
    for(const z of [-1.35,1.35]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,14),mat(0x202629,.85));
      wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.08,.58,z);group.add(wheel);wheels.push(wheel);
    }
  }
  for(const side of [-1,1]){
    const light=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,.08),new THREE.MeshBasicMaterial({color:0xfff0c9}));
    light.position.set(side*.67,1,-2.26);group.add(light);
  }
  group.userData.wheels=wheels;
  scene.add(group);
  return group;
}

const playerCar=makeCar(0xdda653,true);
const player={x:-400,z:-400,yaw:0,speed:0};
playerCar.position.set(player.x,0,player.z);

const traffic=[];
const trafficColors=[0xdce0d7,0x6d9baa,0x9a9cbd,0xc47e5d,0x313e48,0xe4d5af];
function addTraffic(axis,road,dir,offset){
  const car=makeCar(trafficColors[Math.floor(rand()*trafficColors.length)]);
  const item={car,axis,road,dir,offset,progress:-430+rand()*860,speed:13+rand()*9};
  traffic.push(item);
  updateTraffic(item);
}
function updateTraffic(t){
  if(t.axis==="x"){
    t.car.position.set(t.progress,0,t.road+t.offset);
    t.car.rotation.y=t.dir>0?Math.PI/2:-Math.PI/2;
  }else{
    t.car.position.set(t.road+t.offset,0,t.progress);
    t.car.rotation.y=t.dir>0?Math.PI:0;
  }
}
for(let i=0;i<14;i++){
  const axis=i%2?"x":"z",road=roadCenters[Math.floor(rand()*roadCenters.length)];
  addTraffic(axis,road,rand()>.5?1:-1,rand()>.5?7:-7);
}

// Destination markers and cash pickups.
const missionList=[
  {name:"THE MARINA RUN",copy:"Drive to the glowing marker by the waterfront.",x:400,z:400,reward:250},
  {name:"COASTAL CHECK-IN",copy:"Head back through the city to the coastal overlook.",x:200,z:-400,reward:350},
  {name:"DOWNTOWN DROP",copy:"Take the sedan to the downtown meeting point.",x:-200,z:0,reward:450}
];
let missionIndex=0,missionDone=false,cash=250,gameStarted=false,paused=false,mapVisible=true;
const marker=new THREE.Mesh(new THREE.TorusGeometry(8,.55,10,48),new THREE.MeshBasicMaterial({color:0x55ffc0}));
marker.rotation.x=Math.PI/2;scene.add(marker);
const markerBeam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,20,12,1,true),new THREE.MeshBasicMaterial({color:0x4fffc0,transparent:true,opacity:.16,side:THREE.DoubleSide}));
scene.add(markerBeam);
const pickups=[];
for(const [x,z] of [[0,-200],[200,0],[-200,200],[400,0],[-400,200],[0,400]]){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.38,8,28),new THREE.MeshStandardMaterial({color:0xffdf78,emissive:0x9b5715,emissiveIntensity:.8,metalness:.25,roughness:.3}));
  ring.rotation.x=Math.PI/2;ring.position.set(x,.9,z);scene.add(ring);
  pickups.push({x,z,ring,active:true});
}
function setMission(){
  const m=missionList[missionIndex];
  marker.position.set(m.x,.8,m.z);markerBeam.position.set(m.x,10,m.z);
  $("mission-name").textContent=m.name;
  $("mission-copy").textContent=m.copy;
  $("mission-progress").style.width="0%";
  missionDone=false;
}
setMission();

// Decorative sky billboard.
function makeBillboard(x,z,text){
  const board=box(24,8,.6,mat(0x1d4846),x,20,z);
  const canvas2=document.createElement("canvas");canvas2.width=512;canvas2.height=160;
  const c=canvas2.getContext("2d");
  c.fillStyle="#1d4846";c.fillRect(0,0,512,160);
  c.fillStyle="#e7dfc5";c.font="bold 62px Arial";c.textAlign="center";c.fillText(text,256,102);
  const tex=new THREE.CanvasTexture(canvas2);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(22,6),new THREE.MeshBasicMaterial({map:tex}));
  sign.position.set(x,20.2,z-.36);scene.add(sign);
}
makeBillboard(0,-110,"VICE CITY");
makeBillboard(400,110,"OCEAN DRIVE");

const keys={};
let toastTimer=null;
function toast(text){
  $("toast").textContent=text;$("toast").classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2100);
}
function updateHud(){
  const mph=Math.round(Math.abs(player.speed)*2.237);
  $("speed").textContent=String(mph).padStart(3,"0");
  $("cash").textContent="$"+cash.toLocaleString("en-US");
  $("vehicle-state").textContent=Math.abs(player.speed)>1?"DRIVING":"READY";
}
function collision(x,z){
  if(x<-480||x>810||z<-480||z>480)return true;
  for(const o of obstacles){
    if(Math.abs(x-o.x)<o.halfW+1.8&&Math.abs(z-o.z)<o.halfD+2.5)return true;
  }
  return false;
}
function updateMini(){
  const ctx=miniCtx,w=mini.width,h=mini.height;
  ctx.clearRect(0,0,w,h);ctx.fillStyle="#8da88e";ctx.fillRect(0,0,w,h);
  const scale=w/1050;
  const sx=x=>(x+500)*scale,sz=z=>(z+500)*scale;
  ctx.fillStyle="#c6bca6";
  for(const x of roadCenters)ctx.fillRect(sx(x-24),0,48*scale,h);
  for(const z of roadCenters)ctx.fillRect(0,sz(z-24),w,48*scale);
  ctx.fillStyle="#388fa0";ctx.fillRect(sx(585),0,w-sx(585),h);
  ctx.fillStyle="#ddc89d";ctx.fillRect(sx(500),0,85*scale,h);
  pickups.forEach(p=>{if(p.active){ctx.fillStyle="#ffda74";ctx.beginPath();ctx.arc(sx(p.x),sz(p.z),2.6,0,Math.PI*2);ctx.fill();}});
  if(!missionDone){ctx.fillStyle="#53ffc0";ctx.beginPath();ctx.arc(sx(missionList[missionIndex].x),sz(missionList[missionIndex].z),4,0,Math.PI*2);ctx.fill();}
  ctx.save();ctx.translate(sx(player.x),sz(player.z));ctx.rotate(player.yaw);
  ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,5);ctx.lineTo(0,3);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore();
}

let loadingComplete=false;
function runIntroLoading(){
  const stages=[
    {p:12,status:"INITIALIZING VICE CITY",tip:"Every street has a story. Find your own route."},
    {p: thirty, status:"SETTING THE SUN OVER LEONIDA",tip:"Keep an eye out for cash pickups around the city."},
    {p:58,status:"BRINGING TRAFFIC ONLINE",tip:"Ease off the throttle before tight turns."},
    {p:79,status:"CALIBRATING YOUR RIDE",tip:"The waterfront is waiting. Follow the green GPS marker."},
    {p:100,status:"CITY READY",tip:"Welcome to Vice City. Make it yours."}
  ];
  const fixedStages=stages.map(s=>({...s,p:s.p==="thirty"?30:s.p}));
  fixedStages.forEach((stage,index)=>{
    setTimeout(()=>{
      $("loading-bar").style.width=stage.p+"%";
      $("loading-percent").textContent=String(stage.p).padStart(2,"0")+"%";
      $("loading-status").textContent=stage.status;
      $("loading-tip").textContent=stage.tip;
      if(index===fixedStages.length-1){
        loadingComplete=true;
        $("loading-panel").classList.add("hidden");
        $("enter-panel").classList.remove("hidden");
        $("intro-kicker").textContent="THE CITY IS YOURS TO DISCOVER";
        $("start-button").disabled=false;
      }
    },350+index*430);
  });
}

const clock=new THREE.Clock();
const desiredCamera=new THREE.Vector3();
const lookTarget=new THREE.Vector3();
function resize(){
  const rect=canvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  renderer.setSize(rect.width,rect.height,false);
  camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();
}
window.addEventListener("resize",resize);
new ResizeObserver(resize).observe(canvas);

function update(dt,time){
  const accelerate=keys.w||keys.arrowup;
  const reverse=keys.s||keys.arrowdown;
  const left=keys.a||keys.arrowleft;
  const right=keys.d||keys.arrowright;
  const brake=keys[" "];
  if(accelerate)player.speed+=26*dt;
  if(reverse)player.speed-=20*dt;
  if(brake)player.speed*=Math.pow(.035,dt);
  else player.speed*=Math.pow(.42,dt);
  player.speed=THREE.MathUtils.clamp(player.speed,-13,43);
  const steer=(right?1:0)-(left?1:0);
  if(Math.abs(player.speed)>.7)player.yaw+=steer*1.55*dt*Math.min(1,Math.abs(player.speed)/8)*(player.speed<0?-1:1);

  const oldX=player.x,oldZ=player.z;
  player.x+=Math.sin(player.yaw)*player.speed*dt;
  player.z-=Math.cos(player.yaw)*player.speed*dt;
  if(collision(player.x,player.z)){
    player.x=oldX;player.z=oldZ;player.speed*=-.2;toast("You bumped into something.");
  }
  playerCar.position.set(player.x,0,player.z);playerCar.rotation.y=player.yaw;
  for(const wheel of playerCar.userData.wheels)wheel.rotation.x-=player.speed*dt*1.5;

  for(const t of traffic){
    t.progress+=t.dir*t.speed*dt;
    if(t.progress>490)t.progress=-490;
    if(t.progress<-490)t.progress=490;
    updateTraffic(t);
    if(Math.hypot(player.x-t.car.position.x,player.z-t.car.position.z)<4.3){
      player.speed*=.6;toast("Traffic collision — take it easy.");
    }
  }
  for(const p of pickups){
    if(p.active){
      p.ring.rotation.z+=dt*.8;
      p.ring.position.y=.9+Math.sin(time*2+p.x)*.28;
      if(Math.hypot(player.x-p.x,player.z-p.z)<4.5){
        p.active=false;p.ring.visible=false;cash+=50;toast("Cash collected  +$50");
      }
    }
  }
  marker.rotation.z+=dt*.35;markerBeam.rotation.y+=dt*.2;
  const mission=missionList[missionIndex];
  if(!missionDone&&Math.hypot(player.x-mission.x,player.z-mission.z)<12){
    missionDone=true;cash+=mission.reward;player.speed=0;
    $("mission-progress").style.width="100%";
    $("complete-title").textContent="NICE DRIVE.";
    $("complete-copy").textContent="Destination reached. You earned $"+mission.reward.toLocaleString("en-US")+".";
    $("complete-overlay").classList.remove("hidden");
    $("status-line").textContent="JOB COMPLETE · +$"+mission.reward;
    updateHud();
  }
  // Smooth third-person chase camera.
  const behind=16+Math.min(Math.abs(player.speed)*.12,5);
  desiredCamera.set(player.x-Math.sin(player.yaw)*behind,7.5+Math.min(Math.abs(player.speed)*.045,2),player.z+Math.cos(player.yaw)*behind);
  camera.position.lerp(desiredCamera,1-Math.exp(-dt*4.5));
  lookTarget.set(player.x,1.5,player.z);
  camera.lookAt(lookTarget);
  updateHud();
}

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  const time=clock.elapsedTime;
  if(gameStarted&&!paused)update(dt,time);
  renderer.render(scene,camera);
  updateMini();
}
animate();

function startGame(){
  if(!loadingComplete)return;
  gameStarted=true;paused=false;
  $("start-overlay").classList.add("hidden");
  $("pause-overlay").classList.add("hidden");
  canvas.focus();
  toast("Mission started. Follow the green GPS marker.");
  $("status-line").textContent="MISSION ACTIVE · FOLLOW THE GREEN GPS MARKER";
}
function pauseGame(){
  if(!gameStarted)return;
  paused=true;keysReset();$("pause-overlay").classList.remove("hidden");
}
function resumeGame(){
  paused=false;$("pause-overlay").classList.add("hidden");canvas.focus();
}
function keysReset(){for(const k in keys)keys[k]=false;}
$("start-button").addEventListener("click",startGame);
$("resume-button").addEventListener("click",resumeGame);
$("restart-button").addEventListener("click",()=>location.reload());
$("next-button").addEventListener("click",()=>{
  $("complete-overlay").classList.add("hidden");
  missionIndex=(missionIndex+1)%missionList.length;setMission();
  $("status-line").textContent="MISSION ACTIVE · "+missionList[missionIndex].name;
  toast("New job added to your GPS.");
});
window.addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();
  if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key))e.preventDefault();
  if(key==="enter"&&loadingComplete&&!gameStarted){startGame();return;}
  keys[key]=true;
  if(key==="escape"){if(!paused)pauseGame();else resumeGame();}
  if(key==="m"){mapVisible=!mapVisible;document.querySelector(".minimap-wrap").style.display=mapVisible?"block":"none";}
  if(key==="r"){
    player.x=-400;player.z=-400;player.yaw=0;player.speed=0;
    playerCar.position.set(player.x,0,player.z);playerCar.rotation.y=0;
    toast("Vehicle reset to the starting point.");
  }
});
window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;});
window.addEventListener("blur",keysReset);
canvas.addEventListener("pointerdown",()=>canvas.focus());
document.addEventListener("visibilitychange",()=>{if(document.hidden)keysReset();});
updateHud();

runIntroLoading();
