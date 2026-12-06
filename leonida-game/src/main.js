import {createEngine} from "./engine.js";
import {ThirdPersonCamera} from "./third-person.js?v=20261207-module1-camera";
import {createPhysics} from "./physics.js";
import {buildCity} from "./city.js?v=20261206-road-cafe-fix-3";
import {createCharacter,MicroAnimationController,setRigWireframe} from "./character.js?v=20261206-microanim-2";
import {PlayerController} from "./controls.js?v=20261206-road-cafe-fix-3";
import {CutsceneSequencer} from "./cutscene-director.js";
import {createAmbientLife,DayNightCycle} from "./ambient-world.js?v=20261206-traffic-pass-4";
import {drawCityMap,populatePoiList} from "./map.js";
import {AmbientAudio} from "./audio.js";

const $=id=>document.getElementById(id);
function enableShadowGroup(root){if(!root||!root.traverse)return;root.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});}
const canvas=$("game-canvas"),keys=Object.create(null);
let THREE,renderer,scene,camera,thirdPersonCamera,physics,city,player,ambience,dayNight,director,audio,ambientLight,sunLight,patrolCruiser,cafePoi,cafeHost,policeOfficer,activeConversation=null;
let gameState="BOOT",lastTime=0,elapsed=0,cash=250,activeCharacter=0,storyMarker=null,markerGlow=null;
let introPlayed=false,markerCutscenePlayed=false,switchUnlocked=false,currentPoi=null,callContact=null;
let cameraYaw=.4,cameraPitch=.14,cameraDistance=11.5,toastTimer=0,overlayReturnState="PLAYING",activeWaypoint=null,routeMarker=null;
let wantedLevel=0,nextTreeContact=0,renderFrame=0,cafeGameplayUnlocked=false,diagnosticPanel=null,diagnosticsVisible=false,cinematicVehicleLast=null;
const characters=[];
const story={chapter:"PROLOGUE",chapterName:"THE FIRST NIGHT",mission:"THE FIRST NIGHT",objective:"Take in the coast. The next stop is waiting.",marker:{x:165,z:-75},progress:0,partnerSwitch:false};
function setState(state){gameState=state;}
function speakLine(speaker,line){if(!speaker||!line||!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined")return;try{window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(line);const voices=window.speechSynthesis.getVoices();const english=voices.filter(voice=>/^en([-_]|$)/i.test(voice.lang));const chosen=english.find(voice=>/samantha|ava|alex|daniel|allison|karen|serena/i.test(voice.name)&&!/compact/i.test(voice.name))||english.find(voice=>!/compact|novelty/i.test(voice.name))||english[0];if(chosen)utterance.voice=chosen;utterance.rate=.96;utterance.pitch=1;utterance.volume=1;window.speechSynthesis.resume();window.speechSynthesis.speak(utterance);}catch(error){console.warn("Dialogue voice unavailable:",error);}}
function setSceneFade(value){const overlay=$("scene-fade");if(overlay)overlay.style.opacity=value?"1":"0";}
function say(text){$("toast").textContent=text;$("toast").classList.add("show");toastTimer=2.7;}
function cashText(){ $("cash").textContent="$"+cash.toLocaleString("en-US"); }
function updateMission(chapter,title,copy){story.chapter=chapter;story.chapterName=title;story.objective=copy;$("chapter-label").textContent=chapter+" · VICE CITY";$("mission-name").textContent=title;$("mission-copy").textContent=copy;$("mission-progress").style.width=story.progress+"%";$("status-line").textContent=copy.toUpperCase();}

function actorLookup(name){const key=String(name).toLowerCase();if(key==="story sedan"&&player)return{root:player.vehicle.root};if(key==="police cruiser"&&patrolCruiser)return{root:patrolCruiser};const item=characters.find(a=>a.rig.name.toLowerCase()===key||a.shortName.toLowerCase()===key);return item?{root:item.rig.root,animator:item.animator,setExpression:value=>item.rig.setExpression(value)}:null;}
function cameraPose(){
 const inVehicle=player.inVehicle;
 const root=inVehicle?player.vehicle.root:player.rig.root;
 const target=root.position.clone().add(new THREE.Vector3(0,inVehicle?1.18:1.12,0));
 const sprinting=!inVehicle&&!player.inInterior&&(player.inputDown(keys,"shift","ShiftLeft")||player.inputDown(keys,"shift","ShiftRight"));
 const speed=player.speed||0;
 const excludeRoots=[player.rig.root,player.vehicle.root,...characters.map(item=>item.rig.root)];
 return thirdPersonCamera.getPose(target,cameraYaw,cameraPitch,inVehicle?cameraDistance+2.8:cameraDistance,{
  inVehicle,inInterior:!!player.inInterior,sprinting,moving:speed>.25,speed,time:elapsed,excludeRoots
 });
}
let followCamera;

function setCinematic(active,fading=false,skippable=true){const frame=$("game-frame"),bars=$("cinematic-bars"),subtitle=$("cinematic-subtitle"),skip=$("skip-prompt");if(active){document.body.classList.add("cinematic-active");frame.classList.add("cinematic-active");bars.classList.add("shown");bars.style.setProperty("--cinema-amount","1");skip.classList.toggle("hidden",!skippable);}else if(fading){document.body.classList.add("cinematic-active");frame.classList.add("cinematic-active");skip.classList.add("hidden");}else{document.body.classList.remove("cinematic-active");frame.classList.remove("cinematic-active");bars.classList.remove("shown");skip.classList.add("hidden");subtitle.classList.add("hidden");$("cinematic-bars").style.setProperty("--cinema-amount","0");}}
const cutsceneUI={
 setCinematic(active,fading,skippable){setCinematic(active,fading,skippable);},
 setCinematicProgress(value){$("cinematic-bars").style.setProperty("--cinema-amount",String(value));$("cinematic-subtitle").style.opacity=String(value);},
 setSceneFade(value){const overlay=$("scene-fade");if(overlay)overlay.style.opacity=value?"1":"0";},
 setSubtitle(speaker,line){const sub=$("cinematic-subtitle");if(line){$("subtitle-speaker").textContent=speaker?String(speaker).toUpperCase():"";$("subtitle-line").textContent=line;sub.classList.remove("hidden");speakLine(speaker,line);}else sub.classList.add("hidden");},
 setSkipProgress(value){$("skip-progress").style.width=(value*100)+"%";}
};
function setActorPosition(actor,x,z){const root=actor.root||actor.rig.root;root.position.set(x,0,z);}
function setCharacter(index,fromStory=false){if(!switchUnlocked&&!fromStory){say("Character switching unlocks later in the story.");return;}if(gameState!=="PLAYING"&&gameState!=="PAUSED")return;activeCharacter=index%2;const selected=characters[activeCharacter];const companion=characters[1-activeCharacter];player.setCharacter(selected.rig,selected.animator);companion.rig.root.visible=true;$("character-name").textContent=selected.shortName.toUpperCase();say("Playing as "+selected.rig.name+".");}
function toggleCharacter(){if(!switchUnlocked){say("Keep following Jason's story. Switching is not unlocked yet.");return;}setCharacter(activeCharacter+1);}
function setCharacterWireframe(enabled){characters.forEach(a=>setRigWireframe(a.rig,enabled));}
let inspecting=false,inspectCharacterIndex=0;
function toggleInspector(){if(gameState!=="PLAYING"&&gameState!=="PAUSED")return;inspecting=!inspecting;if(inspecting){inspectCharacterIndex=activeCharacter;setState("PAUSED");$("inspector-panel").classList.remove("hidden");$("inspector-hint").classList.remove("hidden");setCharacterWireframe(true);fillInspector();say("Character Study Mode. Drag to orbit and use the wheel to zoom.");}else{$("inspector-panel").classList.add("hidden");$("inspector-hint").classList.add("hidden");setCharacterWireframe(false);setState("PLAYING");say("Returning to the story.");}}
function fillInspector(){const rig=characters[inspectCharacterIndex].rig;$("inspector-name").textContent=rig.name;$("inspector-bio").textContent=rig.bio;$("inspector-layers").textContent=rig.layerTags.join(" · ");$("inspector-stats").textContent="STAMINA "+rig.stats.stamina+" / MOBILITY "+rig.stats.mobility+" / FOCUS "+rig.stats.focus;$("inspector-expression").textContent="EXPRESSION: "+rig.expression.toUpperCase();}
function clearKeys(){Object.keys(keys).forEach(k=>keys[k]=false);}

function getFollowPose(){const pose=cameraPose();return pose;}
function startCutscene(config){if(!director||director.active||director.transitioning)return false;clearKeys();return director.play(config);}
function prepareCafeStart(){
 cafePoi=city.poi.find(item=>item.kind==="cafe");
 if(!cafePoi||!cafePoi.interior)throw new Error("Sunrise Café could not be prepared.");
 city.enterables.forEach(item=>{if(item.interior.root)item.interior.root.visible=false;});
 cafePoi.interior.root.visible=true;
 if(cafePoi.exterior){player.setDoorOpen(cafePoi,true);const panels=cafePoi.exterior.userData.doorPanels||[];panels.forEach(panel=>panel.object.rotation.y=panel.openAngle);player.doorPoi=cafePoi;}
 const jason=characters[0],lucia=characters[1];
 jason.rig.root.visible=false;
 if(policeOfficer)policeOfficer.rig.root.visible=false;
 if(patrolCruiser)patrolCruiser.visible=false;
 characters.slice(2).forEach(item=>{if(item!==cafeHost)item.rig.root.visible=false;});
 const streetLocals=[
  {item:characters[2],x:cafePoi.x-15,z:cafePoi.z+20,yaw:1.2},
  {item:characters[3],x:cafePoi.x+15,z:cafePoi.z+20,yaw:-1.2},
  {item:characters[4],x:cafePoi.x+19,z:cafePoi.z+4,yaw:Math.PI}
 ];
 streetLocals.forEach(local=>{
  if(!local.item)return;
  local.item.rig.root.visible=true;
  local.item.rig.root.position.set(local.x,0,local.z);
  local.item.rig.root.rotation.y=local.yaw;
  local.item.animator.state="idle";local.item.animator.actionTime=0;
 });
 if(ambience&&ambience.npcs){
  ambience.npcs.forEach((npc,index)=>{
   const spots=[[-8.2,2.6],[8.2,5.2],[-7.5,-7.5]];
   npc.rig.root.visible=true;
   if(index<3){
    const spot=spots[index],px=cafePoi.x+spot[0],pz=cafePoi.z+spot[1];
    npc.rig.root.position.set(px,0,pz);
    npc.rig.root.rotation.y=index===0?1.25:(index===1?-1.25:Math.PI);
    npc.route=[[px,pz],[px,pz],[px,pz]];npc.target=1;
    npc.animator.state="idle";npc.animator.actionTime=0;
   }else{
    const left=index===3,px=cafePoi.x+(left?-12:12),pz=cafePoi.z+17;
    npc.rig.root.position.set(px,0,pz);
    npc.rig.root.rotation.y=left?Math.PI/2:-Math.PI/2;
    npc.route=left?[[cafePoi.x-12,cafePoi.z+17],[cafePoi.x-9,cafePoi.z+18],[cafePoi.x-12,cafePoi.z+17]]:[[cafePoi.x+12,cafePoi.z+17],[cafePoi.x+9,cafePoi.z+18],[cafePoi.x+12,cafePoi.z+17]];
    npc.target=1;npc.animator.state="idle";npc.animator.actionTime=0;
   }
  });
 }
 if(cafeHost){
  cafeHost.rig.root.visible=true;
  cafeHost.rig.root.position.set(cafePoi.x-4.3,0,cafePoi.z-4.6);
  cafeHost.rig.root.rotation.y=-2.18;
  cafeHost.animator.play("talk",1.4);
 }
 player.inVehicle=false;
 player.vehicle.speed=0;
 player.vehicle.root.position.set(cafePoi.x+33,0,cafePoi.z+22);
 cinematicVehicleLast=null;
 player.vehicle.root.rotation.y=0;player.vehicle.yaw=0;player.vehicle.root.visible=true;
 player.vehicle.paint.color.setHex(0x357d86);
 player.setCharacter(lucia.rig,lucia.animator);
 activeCharacter=1;
 player.inInterior=cafePoi;
 player.body.position.set(cafePoi.x,.94,cafePoi.z+1.2);
 player.body.velocity.set(0,0,0);
 player.body.wakeUp();
 player.rig.root.visible=true;
 player.rig.root.position.set(player.body.position.x,0,player.body.position.z);
 player.rig.root.rotation.y=0;
 cameraYaw=0;
 cameraPitch=.14;
 cameraDistance=8.4;
 markerCutscenePlayed=true;
 if(storyMarker)storyMarker.visible=false;
 if(routeMarker)routeMarker.visible=false;
 activeWaypoint={x:cafePoi.door.x,z:cafePoi.door.z,name:"SUNRISE CAFÉ"};
 if(routeMarker){routeMarker.position.set(activeWaypoint.x,0,activeWaypoint.z);routeMarker.visible=true;}
}
function restoreCafeGameplay(){
 if(!player||!characters[1])return;
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 activeConversation=null;
 activeCharacter=1;
 if(player.rig!==characters[1].rig)player.setCharacter(characters[1].rig,characters[1].animator);
 player.inVehicle=false;
 player.vehicle.speed=0;
 player.rig.root.visible=true;
 player.body.position.y=Math.max(.94,player.body.position.y||.94);
 player.body.velocity.set(0,0,0);
 player.body.wakeUp();
 player.rig.root.position.set(player.body.position.x,Math.max(0,player.body.position.y-.86),player.body.position.z);
 player.rig.root.rotation.y=Number.isFinite(player.rig.root.rotation.y)?player.rig.root.rotation.y:0;
 cameraYaw=player.rig.root.rotation.y;
 cameraPitch=.12;
 cameraDistance=8.4;
 $("dialogue-panel").classList.add("hidden");
 $("pause-overlay").classList.add("hidden");
 setCinematic(false,false);
 setSceneFade(false);
 clearKeys();
 setState("PLAYING");
 canvas.focus({preventScroll:true});
}
function cafeFollowupCutscene(){
 const cafe=cafePoi,host=cafeHost&&cafeHost.rig.root,lucia=player.rig.root;
 startCutscene({id:"sunrise-cafe",skippable:false,keyframes:[
  {timestamp:0,cameraPosition:[cafe.x+14,9,cafe.z+17],cameraLookAt:[cafe.x+1,1.2,cafe.z+.8],fov:52,dialogueLine:"A FEW MINUTES LATER · SUNRISE CAFÉ"},
  {timestamp:2.0,cameraPosition:[cafe.x+8.5,4.2,cafe.z+9],cameraLookAt:[cafe.x+1,1.35,cafe.z+.9],fov:44,speaker:"Cafe Host",dialogueLine:"Long morning? You look like you could use a quiet minute.",characterAnimations:[{actor:"Cafe Host",animation:"talk",expression:"curious"},{actor:"Lucia",animation:"sit",expression:"focused"}]},
  {timestamp:4.2,cameraPosition:[cafe.x+7.7,3.5,cafe.z+5.5],cameraLookAt:[cafe.x+3.7,1.45,cafe.z+1.2],fov:42,speaker:"Lucia",dialogueLine:"That's one way to put it. Jason had to leave town.",characterAnimations:[{actor:"Lucia",animation:"talk",expression:"focused"},{actor:"Cafe Host",animation:"idle",expression:"neutral"}]},
  {timestamp:6.4,cameraPosition:[cafe.x+4.5,3.4,cafe.z-1.5],cameraLookAt:[cafe.x-4.3,1.45,cafe.z-4.6],fov:43,speaker:"Cafe Host",dialogueLine:"Coffee first. There is a spare sedan parked out front when you are ready.",characterAnimations:[{actor:"Cafe Host",animation:"talk",expression:"cheerful"}]},
  {timestamp:8.3,cameraPosition:[cafe.x+12,6,cafe.z+14],cameraLookAt:[cafe.x+1,1,cafe.z+1],fov:54,speaker:"Lucia",dialogueLine:"Coffee sounds perfect. Then I need to make a call.",characterAnimations:[{actor:"Lucia",animation:"talk",expression:"curious"}]}
 ],onComplete:()=>{
  updateMission("CHAPTER 1","A FRESH START","Talk to the café host at the counter.");
  story.objective="Talk to the café host at the counter.";
  story.progress=0;
  $("mission-hint").textContent="WASD TO MOVE · E TO TALK · P TO CALL";
  say("You are playing as Lucia. Explore Sunrise Café.");
  cafeGameplayUnlocked=true;
  restoreCafeGameplay();
 }});
}
function openingCutscene(){
 const j=characters[0].rig.root,l=characters[1].rig.root,officer=policeOfficer&&policeOfficer.rig.root;
 const car=player.vehicle.root;
 const sx=city.spawn.x,sz=city.spawn.z;
 const roadX=0,sedanX=roadX,sedanZ=sz-1.5;
 setActorPosition(characters[0],sedanX-3.1,sedanZ+1.3);
 setActorPosition(characters[1],sedanX+3.1,sedanZ+1.2);
 j.rotation.y=-Math.PI/2;l.rotation.y=Math.PI/2;
 car.position.set(sedanX,0,sedanZ);car.rotation.y=0;car.visible=true;
 if(officer){officer.visible=true;officer.position.set(roadX,0,sz+14);officer.rotation.y=.6;}
 if(!patrolCruiser)patrolCruiser=makePatrolCruiser();
 patrolCruiser.visible=true;patrolCruiser.position.set(roadX,0,sz+34);patrolCruiser.rotation.y=0;
 $("start-overlay").classList.add("hidden");
 setSceneFade(false);
 if(storyMarker)storyMarker.visible=false;
 if(routeMarker)routeMarker.visible=false;
 introPlayed=true;markerCutscenePlayed=true;switchUnlocked=false;
 startCutscene({id:"roadside-stop",skippable:false,returnToFollow:false,keyframes:[
  {timestamp:0,cameraPosition:[roadX+20,15,sz+28],cameraLookAt:[roadX,1.3,sedanZ],fov:58,dialogueLine:"SOUTH COAST · EARLY MORNING"},
  {timestamp:2.0,cameraPosition:[roadX+4.5,4.1,sz+9],cameraLookAt:[roadX-2,1.5,sedanZ+1],fov:44,speaker:"Jason",dialogueLine:"You said the keys were in the car.",characterAnimations:[{actor:"Jason",animation:"talk",expression:"focused"},{actor:"Lucia",animation:"idle",expression:"curious"}]},
  {timestamp:4.1,cameraPosition:[roadX-4.5,3.5,sz+8],cameraLookAt:[roadX+3.1,1.55,sedanZ+1.2],fov:42,speaker:"Lucia",dialogueLine:"And you said you checked.",characterAnimations:[{actor:"Lucia",animation:"talk",expression:"focused"},{actor:"Jason",animation:"idle",expression:"neutral"}]},
  {timestamp:6.2,cameraPosition:[roadX+5,6,sz+20],cameraLookAt:[roadX,1.4,sz+13],fov:49,dialogueLine:"A patrol car turns onto the street."},
  {timestamp:8.0,cameraPosition:[roadX+5,3.8,sz+12],cameraLookAt:[roadX,1.5,sz+9],fov:42,speaker:"Officer",dialogueLine:"Morning. Step away from the vehicle while we talk.",characterAnimations:[{actor:"Officer",animation:"talk",expression:"focused"},{actor:"Jason",animation:"idle",expression:"neutral"},{actor:"Lucia",animation:"idle",expression:"curious"}]},
  {timestamp:10.3,cameraPosition:[roadX-2,3.2,sz+6],cameraLookAt:[roadX-3,1.4,sedanZ+1],fov:40,speaker:"Jason",dialogueLine:"We're leaving. Nobody needs this to get complicated.",characterAnimations:[{actor:"Jason",animation:"talk",expression:"focused"}]},
  {timestamp:12.5,cameraPosition:[roadX+3,2.8,sz+5],cameraLookAt:[roadX+3.1,1.5,sedanZ+1.2],fov:42,speaker:"Lucia",dialogueLine:"Go, Jason. I'll be fine.",characterAnimations:[{actor:"Lucia",animation:"talk",expression:"focused"},{actor:"Officer",animation:"idle",expression:"neutral"}]},
  {timestamp:15.0,cameraPosition:[roadX+10,5.2,sz+12],cameraLookAt:[roadX,1.4,sedanZ-3],fov:48,speaker:"Jason",dialogueLine:"I will call you when I get there.",characterAnimations:[{actor:"Jason",animation:"door",expression:"focused"},{actor:"Lucia",animation:"idle",expression:"neutral"}]},
  {timestamp:18.0,cameraPosition:[roadX+3,2.8,sz+4.5],cameraLookAt:[roadX+3.1,1.6,sedanZ+1.2],fov:40,speaker:"Lucia",dialogueLine:"I need a minute to think.",characterAnimations:[{actor:"Lucia",animation:"idle",expression:"curious"}]},
  {timestamp:21.0,cameraPosition:[roadX+1.5,2.4,sz+4],cameraLookAt:[roadX+3.1,1.6,sedanZ+1.2],fov:38,dialogueLine:"THE CITY WAKES UP."}
 ],actorPaths:[
  {actor:"Officer",points:[{time:0,position:[roadX,0,sz+14],rotation:.6},{time:7.2,position:[roadX,0,sz+8.5],rotation:.6},{time:15,position:[roadX,0,sz+8.5],rotation:.6}]},{actor:"Jason",points:[{time:0,position:[sedanX-3.1,0,sedanZ+1.3],rotation:-Math.PI/2,visible:true},{time:12,position:[sedanX-3.1,0,sedanZ+1.3],rotation:-Math.PI/2},{time:14.8,position:[sedanX-1.15,0,sedanZ+1.2],rotation:-Math.PI/2},{time:15.7,position:[sedanX-.75,0,sedanZ+.4],rotation:-Math.PI/2},{time:16,position:[sedanX-.55,.45,sedanZ+.2],rotation:0,visible:false}]},
  {actor:"Story Sedan",points:[{time:0,position:[sedanX,0,sedanZ],rotation:0},{time:15.7,position:[sedanX,0,sedanZ],rotation:-.42},{time:17.3,position:[roadX,0,sz-17],rotation:-.18},{time:18.8,position:[roadX,0,sz-35],rotation:0},{time:21,position:[roadX,0,sz-60],rotation:0}]},
  {actor:"Police Cruiser",points:[{time:0,position:[roadX,0,sz+34],rotation:0},{time:7,position:[roadX,0,sz+17],rotation:0},{time:15,position:[roadX,0,sz+17],rotation:0},{time:21,position:[roadX,0,sz+43],rotation:Math.PI}]}
 ],onComplete:()=>{
  setSceneFade(true);
  prepareCafeStart();
  camera.position.set(cafePoi.x+14,9,cafePoi.z+17);
  camera.lookAt(cafePoi.x+1,1,cafePoi.z+1);
  camera.updateProjectionMatrix();
  cafeFollowupCutscene();
  window.setTimeout(()=>setSceneFade(false),650);
 }});
}
function marinaCutscene(){if(markerCutscenePlayed)return;markerCutscenePlayed=true;if(player.inVehicle){player.inVehicle=false;player.vehicle.speed=0;player.body.position.set(player.vehicle.root.position.x,.94,player.vehicle.root.position.z);player.body.velocity.set(0,0,0);player.rig.root.visible=true;player.rig.root.position.set(player.body.position.x,0,player.body.position.z);}startCutscene({id:"marina-meeting",skippable:true,keyframes:[
{timestamp:0,cameraPosition:[story.marker.x-18,15,story.marker.z+22],cameraLookAt:[story.marker.x,1,story.marker.z],fov:60,dialogueLine:"SOUTH COAST MARINA · A QUIETER PART OF TOWN."},
{timestamp:1.8,cameraPosition:[story.marker.x-5,4.2,story.marker.z+9],cameraLookAt:[story.marker.x,1.5,story.marker.z],fov:48,speaker:"Lucia",dialogueLine:"You made it. I was beginning to think you'd missed the turn.",characterAnimations:[{actor:"Lucia",animation:"wave",expression:"curious"},{actor:"Jason",animation:"idle",expression:"neutral"}]},
{timestamp:3.8,cameraPosition:[story.marker.x+3.5,3.1,story.marker.z+2.8],cameraLookAt:[story.marker.x-1,1.6,story.marker.z],fov:42,speaker:"Jason",dialogueLine:"I said I'd be here. What's the plan?",characterAnimations:[{actor:"Jason",animation:"wave",expression:"focused"},{actor:"Lucia",animation:"idle",expression:"neutral"}]},
{timestamp:5.8,cameraPosition:[story.marker.x-2.2,2.6,story.marker.z+3.8],cameraLookAt:[story.marker.x+1,1.8,story.marker.z],fov:40,speaker:"Lucia",dialogueLine:"First, we get settled. Then we decide what comes next.",characterAnimations:[{actor:"Lucia",animation:"pickup",expression:"cheerful"}]},
{timestamp:7.7,cameraPosition:[story.marker.x-10,6,story.marker.z+12],cameraLookAt:[story.marker.x,1,story.marker.z],fov:55,speaker:"Jason",dialogueLine:"All right. Let's make this place feel like home.",characterAnimations:[{actor:"Jason",animation:"idle",expression:"neutral"},{actor:"Lucia",animation:"idle",expression:"curious"}]}
],actorPaths:[{actor:"Jason",points:[{time:0,position:[story.marker.x-2,0,story.marker.z+2],rotation:.1},{time:3,position:[story.marker.x-1,0,story.marker.z+1],rotation:.2}]},{actor:"Lucia",points:[{time:0,position:[story.marker.x+2.5,0,story.marker.z],rotation:Math.PI},{time:2.5,position:[story.marker.x+1,0,story.marker.z],rotation:Math.PI+.2}]}],onComplete:()=>{switchUnlocked=true;story.partnerSwitch=true;story.progress=100;activeWaypoint={x:city.poi.find(item=>item.kind==="safehouse").door.x,z:city.poi.find(item=>item.kind==="safehouse").door.z,name:"KEY LENTO HOUSE"};routeMarker.position.set(activeWaypoint.x,0,activeWaypoint.z);routeMarker.visible=true;updateMission("CHAPTER 1","A PLACE TO CALL HOME","Character switching is now available. Continue to the Key Lento safehouse.");say("Story milestone reached. Character switching is now unlocked.");if(storyMarker)storyMarker.visible=false;}});}

function makeStoryMarker(){const group=new THREE.Group();const gold=new THREE.MeshStandardMaterial({color:0xffd078,emissive:0xe78c25,emissiveIntensity:1.4,roughness:.25});markerGlow=new THREE.Mesh(new THREE.TorusGeometry(5.2,.4,10,42),gold);markerGlow.rotation.x=Math.PI/2;group.add(markerGlow);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.25,.65,9,12,1,true),new THREE.MeshBasicMaterial({color:0xffc767,transparent:true,opacity:.18,side:THREE.DoubleSide}));beam.position.y=4.5;group.add(beam);const top=new THREE.Mesh(new THREE.SphereGeometry(.58,12,10),new THREE.MeshBasicMaterial({color:0xfff0c5}));top.position.y=8.8;group.add(top);group.position.set(story.marker.x,0,story.marker.z);scene.add(group);return group;}
function makeRouteMarker(){const group=new THREE.Group();const material=new THREE.MeshStandardMaterial({color:0x8fffd0,emissive:0x24b984,emissiveIntensity:1.4});const ring=new THREE.Mesh(new THREE.TorusGeometry(3.1,.28,8,32),material);ring.rotation.x=Math.PI/2;group.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.15,.35,5.5,10,1,true),new THREE.MeshBasicMaterial({color:0x6af2bb,transparent:true,opacity:.18,side:THREE.DoubleSide}));beam.position.y=2.75;group.add(beam);group.visible=false;scene.add(group);return group;}
function makePatrolCruiser(){
 const root=new THREE.Group();
 const white=new THREE.MeshStandardMaterial({color:0xe4e7e4,roughness:.42,metalness:.12});
 const dark=new THREE.MeshStandardMaterial({color:0x18232d,roughness:.36,metalness:.22});
 const glass=new THREE.MeshStandardMaterial({color:0x29434e,roughness:.14,metalness:.18});
 const chrome=new THREE.MeshStandardMaterial({color:0xbfc9c9,roughness:.24,metalness:.7});
 const red=new THREE.MeshBasicMaterial({color:0xff364b});
 const blue=new THREE.MeshBasicMaterial({color:0x388cff});
 const wheels=[];
 const part=(geometry,material,x,y,z)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);root.add(mesh);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;};
 part(new THREE.BoxGeometry(2.12,.72,4.8),white,0,.72,0);
 part(new THREE.BoxGeometry(1.9,.14,1.2),white,0,1.08,-1.75);
 part(new THREE.BoxGeometry(1.9,.13,1.0),white,0,1.07,1.75);
 part(new THREE.BoxGeometry(1.82,.8,2.15),glass,0,1.36,.05);
 part(new THREE.BoxGeometry(1.9,.13,.12),dark,0,1.05,-2.43);
 part(new THREE.BoxGeometry(1.9,.13,.12),dark,0,1.05,2.43);
 part(new THREE.BoxGeometry(.14,.52,.14),dark,-.83,1.35,-.94);
 part(new THREE.BoxGeometry(.14,.52,.14),dark,.83,1.35,-.94);
 part(new THREE.BoxGeometry(.14,.52,.14),dark,-.83,1.35,1.02);
 part(new THREE.BoxGeometry(.14,.52,.14),dark,.83,1.35,1.02);
 part(new THREE.BoxGeometry(1.95,.16,4.05),dark,0,.97,0);
 part(new THREE.BoxGeometry(.16,.28,.08),chrome,0,.96,-2.47);
 for(const side of [-1,1]){
  part(new THREE.BoxGeometry(.38,.2,.08),new THREE.MeshBasicMaterial({color:0xfff0cf}),side*.68,.93,-2.46);
  part(new THREE.BoxGeometry(.34,.2,.08),red,side*.68,.9,2.46);
  part(new THREE.BoxGeometry(.16,.18,.42),dark,side*1.05,1.2,-.56);
  for(const z of [-1.5,1.55]){
   const tire=part(new THREE.CylinderGeometry(.4,.4,.28,18),dark,side*1.1,.46,z);tire.rotation.z=Math.PI/2;wheels.push(tire);
   const hub=part(new THREE.CylinderGeometry(.2,.2,.3,14),chrome,side*1.11,.46,z);hub.rotation.z=Math.PI/2;
  }
 }
 part(new THREE.BoxGeometry(1.15,.18,.38),dark,0,1.86,-.12);
 const redBar=part(new THREE.BoxGeometry(.48,.2,.34),red,-.32,1.94,-.12);
 const blueBar=part(new THREE.BoxGeometry(.48,.2,.34),blue,.32,1.94,-.12);
 const redLight=new THREE.PointLight(0xff2638,0,15);redLight.position.set(-.45,2.05,-.12);root.add(redLight);
 const blueLight=new THREE.PointLight(0x367dff,0,15);blueLight.position.set(.45,2.05,-.12);root.add(blueLight);
 part(new THREE.BoxGeometry(2.1,.06,1.1),dark,0,.96,-.42);
 const sideStripe=part(new THREE.BoxGeometry(.035,.24,2.75),new THREE.MeshBasicMaterial({color:0x254d70}),1.071,.91,.25);sideStripe.rotation.y=0;
 root.userData.redLight=redLight;root.userData.blueLight=blueLight;root.userData.redBar=redBar;root.userData.blueBar=blueBar;root.userData.wheels=wheels;root.userData.lightClock=0;
 scene.add(root);return root;
}
function updatePoliceLights(dt){
 if(!patrolCruiser)return;
 if(director&&director.config&&director.config.id==="roadside-stop"&&director.elapsed>16.2&&characters[0])characters[0].rig.root.visible=false;
 if(director&&director.config&&director.config.id==="sunrise-cafe"&&patrolCruiser.visible)patrolCruiser.visible=false;
 const data=patrolCruiser.userData;data.lightClock=(data.lightClock||0)+dt;
 const inRoadsideScene=!!(director&&director.config&&director.config.id==="roadside-stop");
 const elapsedRoad=inRoadsideScene?director.elapsed:0;
 const cruiserSpeed=inRoadsideScene?(elapsedRoad<7.2?2.4:(elapsedRoad>15?4.2:0)):0;
 if(data.wheels&&cruiserSpeed)for(const wheel of data.wheels)wheel.rotation.x+=dt*cruiserSpeed*1.9;
 const redPhase=Math.sin(data.lightClock*13)>0;
 data.redLight.intensity=redPhase?2.8:.08;data.blueLight.intensity=redPhase?.08:2.8;
 data.redBar.material.color.setHex(redPhase?0xff364b:0x51202b);
 data.blueBar.material.color.setHex(redPhase?0x1c3a66:0x388cff);
}


function setupPhone(){const callLines={Jason:"I made it out of town. I will explain more when we speak in person.",Cal:"I heard about the stop this morning. Hope you are doing all right.",Brian:"The coast is quiet today. Take the time you need."};document.querySelectorAll(".contact-row").forEach(row=>row.addEventListener("click",()=>{callContact=row.dataset.contact;$("call-avatar").textContent=callContact[0];$("call-name").textContent=callContact.toUpperCase();$("call-strip").classList.remove("hidden");$("phone-overlay").classList.add("hidden");setState("PLAYING");audio.playTone(660,.18);say("Calling "+callContact+".");const line=callLines[callContact];if(line)window.setTimeout(()=>{if(callContact===row.dataset.contact){speakLine(callContact,line);if(callContact==="Jason"){story.progress=100;activeWaypoint={x:player.vehicle.root.position.x,z:player.vehicle.root.position.z,name:"PARKED SEDAN"};routeMarker.position.set(activeWaypoint.x,0,activeWaypoint.z);routeMarker.visible=true;updateMission("CHAPTER 1","A CALL HOME","Head outside and find the sedan parked near Sunrise Café.");$("mission-hint").textContent="FOLLOW GPS · E TO DRIVE";}}},240);}));$("end-call").addEventListener("click",()=>{if(window.speechSynthesis)window.speechSynthesis.cancel();$("call-strip").classList.add("hidden");callContact=null;say("Call ended.");});document.querySelectorAll(".phone-shortcuts button").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.app==="map"){closePhone();openMap();}else say("Phone settings are being prepared for a later story update.");}));}
function openMap(){if(gameState!=="PLAYING"&&gameState!=="PAUSED")return;overlayReturnState="PLAYING";setState("MAP");$("map-overlay").classList.remove("hidden");renderMap();audio.playTone(520,.1);}
function closeMap(){ $("map-overlay").classList.add("hidden");setState(overlayReturnState==="PAUSED"?"PAUSED":"PLAYING");canvas.focus();}
function renderMap(){const target=activeWaypoint||story.marker;drawCityMap($("full-map"),city,player,target,!!player.inInterior);drawCityMap($("minimap"),city,player,target,!!player.inInterior);}
function openPhone(){if(gameState!=="PLAYING"&&gameState!=="PAUSED")return;overlayReturnState=gameState==="PAUSED"?"PAUSED":"PLAYING";setState("PHONE");$("phone-overlay").classList.remove("hidden");audio.playTone(520,.1);}
function closePhone(){$("phone-overlay").classList.add("hidden");setState(overlayReturnState==="PAUSED"?"PAUSED":"PLAYING");canvas.focus();}
function openStore(poi){currentPoi=poi;setState("STORE");$("store-type").textContent=poi.kind.toUpperCase()+" · SERVICE";$("store-title").textContent=poi.name;$("store-description").textContent=poi.kind==="salon"?"Choose a fresh style and make the city your own.":poi.kind==="garage"?"Give your sedan a little care before the next drive.":poi.kind==="bank"?"Your current wallet balance is shown below.":poi.kind==="safehouse"?"This is your Key Lento safehouse. More furnishing options unlock with the story.":poi.kind==="cafe"?"Fresh coffee, pastries, and a quiet place to take a breath.":"Browse local styles and home goods.";const actions=$("store-actions");actions.innerHTML="";const entries=poi.kind==="salon"?[["Browse hair styles","hair"],["Close shop","close"]]:poi.kind==="boutique"?[["Preview clothing","clothes"],["Close shop","close"]]:poi.kind==="garage"?[["Clean the sedan","clean"],["Change car color","paint"],["Close shop","close"]]:poi.kind==="bank"?[["Check account balance","balance"],["Close bank","close"]]:poi.kind==="safehouse"?[["Change sofa finish","home"],["Rearrange coffee table","furniture"],["Close house","close"]]:poi.kind==="cafe"?[["Order a house coffee","coffee"],["Order a pastry","pastry"],["Close café","close"]]:[["Browse home items","furniture"],["Close shop","close"]];entries.forEach(([label,action])=>{const button=document.createElement("button");button.type="button";button.className="store-action";button.textContent=label;button.dataset.action=action;actions.appendChild(button);});actions.querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>storeAction(button.dataset.action)));$("store-overlay").classList.remove("hidden");}
function storeAction(action){if(action==="close"){closeStore();return;}if(action==="balance"){say("Available cash: $"+cash.toLocaleString("en-US")+".");audio.playTone(620,.12);return;}if(action==="coffee"){story.progress=65;updateMission("CHAPTER 1","THE NEXT CALL","Use the phone (P) and call Jason.");$("mission-hint").textContent="P TO OPEN THE PHONE";say("A fresh house coffee is ready. Jason is waiting for a call.");audio.playTone(740,.18);return;}if(action==="pastry"){say("A warm pastry is added to your café order.");audio.playTone(680,.14);return;}if(action==="clean"){player.vehicle.paint.roughness=.2;player.vehicle.paint.metalness=.42;say("The sedan is cleaned and polished.");audio.playTone(740,.14);return;}if(action==="paint"){const colors=[0x9d4f43,0x357d86,0xe1b04f,0x303d68,0xe4e1d7];player.vehicle.paint.color.setHex(colors[(Math.floor(elapsed/2)+1)%colors.length]);say("New paint finish selected.");audio.playTone(620,.14);return;}if(action==="hair"){const rig=player.rig,choices=rig.hairChoices||["short","swept"],index=choices.indexOf(rig.hairStyle),next=choices[(index+1)%choices.length],price=65;if(cash<price){say("You need $65 for a haircut.");return;}cash-=price;rig.changeHairStyle(next);cashText();say("New hairstyle: "+next+".");audio.playTone(820,.12);return;}if(action==="clothes"){const price=90;if(cash<price){say("You need $90 for a new outfit.");return;}cash-=price;const shirts=[0x557a7c,0x9d6559,0x477b9e,0xb18d55,0x566b55],trousers=[0x343c49,0x273847,0x40434c,0x5b4e46];player.rig.materials[1].color.setHex(shirts[Math.floor(elapsed/2)%shirts.length]);player.rig.materials[2].color.setHex(trousers[Math.floor(elapsed/3)%trousers.length]);cashText();say("Outfit updated.");audio.playTone(760,.12);return;}if(action==="home"||action==="furniture"){const house=city.poi.find(item=>item.kind==="safehouse"),root=house&&house.interior&&house.interior.root;if(!root||!root.userData.safehouseSofa){say("The safehouse furniture is not ready yet.");return;}const price=action==="home"?45:35;if(cash<price){say("Not enough cash for that home update.");return;}cash-=price;if(action==="home"){const colors=[0x456d70,0x7d5860,0x52667f,0x8b7754];const sofa=root.userData.safehouseSofa;sofa.material.color.setHex(colors[Math.floor(elapsed/2)%colors.length]);}else{const table=root.userData.safehouseTable;table.position.x=table.position.x>1?-.2:2.2;}cashText();say(action==="home"?"Safehouse sofa updated.":"Coffee table rearranged.");audio.playTone(690,.12);return;}}
function closeStore(){ $("store-overlay").classList.add("hidden");setState("PLAYING");canvas.focus();}
function findNearbyPerson(maxDistance=5.2){
 if(!player)return null;
 const origin=player.rig.root.position;
 const candidates=characters.slice(2).filter(item=>item&&item.rig&&item.rig.root.visible);
 if(ambience&&Array.isArray(ambience.npcs))candidates.push(...ambience.npcs.filter(item=>item&&item.rig&&item.rig.root.visible));
 let nearest=null,nearestDistance=maxDistance;
 for(const person of candidates){
  const root=person.rig.root;
  const distance=Math.hypot(origin.x-root.position.x,origin.z-root.position.z);
  if(distance<nearestDistance){nearest=person;nearestDistance=distance;}
 }
 return nearest?{person:nearest,distance:nearestDistance}:null;
}
function conversationName(person){
 return person.shortName||person.rig.name.replace(/\s+/g," ").split(" ")[0];
}
function conversationLines(person){
 const name=conversationName(person);
 if(person===cafeHost)return[
  {speaker:"Cafe Host",line:"Your coffee is ready. Take your time."},
  {speaker:"Lucia",line:"Thanks. It's been a long morning."},
  {speaker:"Cafe Host",line:"Then let this be the quiet part of it."}
 ];
 if(name==="Cal")return[
  {speaker:"Cal",line:"Morning. The coast is waking up early today."},
  {speaker:"Lucia",line:"Seems that way. Anything happening around town?"},
  {speaker:"Cal",line:"A new café opened up by the south road. People keep talking about it."}
 ];
 if(name==="Raul")return[
  {speaker:"Raul",line:"You look like you're getting to know the neighborhood."},
  {speaker:"Lucia",line:"I'm still figuring it out."},
  {speaker:"Raul",line:"Take it slowly. This city has plenty of stories."}
 ];
 if(name==="Brian")return[
  {speaker:"Brian",line:"Nice morning for a walk, isn't it?"},
  {speaker:"Lucia",line:"A little fresh air might help."},
  {speaker:"Brian",line:"The boardwalk is a good place to clear your head."}
 ];
 return[
  {speaker:name,line:"Hey there. Haven't seen you around this part of town."},
  {speaker:"Lucia",line:"I'm just getting settled."},
  {speaker:name,line:"Welcome to the coast. People are friendlier than the traffic."}
 ];
}
function showConversationLine(){
 if(!activeConversation)return;
 const current=activeConversation.lines[activeConversation.index];
 $("dialogue-name").textContent=current.speaker.toUpperCase();
 $("dialogue-line").textContent=current.line;
 $("dialogue-hint").textContent=activeConversation.index===activeConversation.lines.length-1?"PRESS E TO FINISH":"PRESS E TO CONTINUE";
 $("dialogue-panel").classList.remove("hidden");
 speakLine(current.speaker,current.line);
 const npc=activeConversation.person;
 const isPlayerSpeaking=current.speaker.toLowerCase()===characters[activeCharacter].shortName.toLowerCase();
 const speaker=isPlayerSpeaking?characters[activeCharacter]:npc;
 const listener=isPlayerSpeaking?npc:characters[activeCharacter];
 if(speaker.animator)speaker.animator.play("talk",Math.max(2.8,current.line.length/13));
 if(speaker.rig&&speaker.rig.setExpression)speaker.rig.setExpression(isPlayerSpeaking?"focused":"curious");
 if(listener.animator)listener.animator.play("idle",.05);
 if(listener.rig&&listener.rig.setExpression)listener.rig.setExpression("curious");
}
function startNpcConversation(person){
 if(!person)return;
 const root=person.rig.root;
 const target=player.rig.root.position;
 root.rotation.y=Math.atan2(-(target.x-root.position.x),-(target.z-root.position.z));
 player.rig.root.rotation.y=Math.atan2(-(root.position.x-target.x),-(root.position.z-target.z));
 activeConversation={person,lines:conversationLines(person),index:0};
 clearKeys();setState("DIALOGUE");showConversationLine();
}
function advanceConversation(){
 if(!activeConversation)return;
 activeConversation.index++;
 if(activeConversation.index>=activeConversation.lines.length){finishConversation();return;}
 showConversationLine();
}
function finishConversation(){
 const finishedWithHost=activeConversation&&activeConversation.person===cafeHost;
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 $("dialogue-panel").classList.add("hidden");
 activeConversation=null;setState("PLAYING");
 if(finishedWithHost){story.progress=30;updateMission("CHAPTER 1","A FRESH START","Order a coffee at the counter.");$("mission-hint").textContent="E TO ORDER · WASD TO MOVE";say("The host has time for a coffee order.");}
 canvas.focus({preventScroll:true});
}
function updateInteractionPrompt(){
 if(!player||gameState!=="PLAYING"){$("interaction-prompt").classList.add("hidden");return;}
 let label="",near=false;
 const position=player.body.position;
 const nearby=findNearbyPerson(player.inInterior?5.4:4.8);
 if(nearby){label="TALK TO "+conversationName(nearby.person).toUpperCase();near=true;}
 else if(player.inInterior){
  const current=player.inInterior,service=current.interior.service;
  const serviceDistance=service?Math.hypot(position.x-service.x,position.z-service.z):Infinity;
  const exitTargetZ=current.door.z-4;
  const exitDistance=Math.hypot(position.x-current.door.x,position.z-exitTargetZ);
  if(current.kind!=="residence"&&serviceDistance<5.5){label=current.kind==="cafe"?"ORDER AT COUNTER":"USE "+current.name;near=true;}
  else if(exitDistance<8){label="EXIT "+current.name;near=true;}
 }else if(player.inVehicle){label="EXIT SEDAN";near=true;}
 else{
  let nearest=null,nearestDist=999;
  for(const poi of (city.enterables||city.poi)){
   const distance=Math.hypot(position.x-poi.door.x,position.z-poi.door.z);
   if(distance<nearestDist){nearestDist=distance;nearest=poi;}
  }
  if(nearest&&nearestDist<10){label="ENTER "+nearest.name;near=true;}
  else if(Math.hypot(position.x-player.vehicle.root.position.x,position.z-player.vehicle.root.position.z)<7.2){label="GET IN SEDAN";near=true;}
 }
 $("interaction-copy").textContent=label;
 $("interaction-prompt").classList.toggle("hidden",!near);
}
function interact(){
 if(player.inVehicle){player.interactVehicle();return;}
 if(player.inInterior){
  const current=player.inInterior,position=player.body.position,service=current.interior.service;
  const serviceDistance=service?Math.hypot(position.x-service.x,position.z-service.z):Infinity;
  const exitDistance=Math.hypot(position.x-current.door.x,position.z-(current.door.z-4));
  if(exitDistance<8){player.exitInterior();player.rig.root.rotation.y=Math.PI;cameraYaw=Math.PI;cameraPitch=.14;cameraDistance=10.2;setState("PLAYING");return;}
  const nearby=findNearbyPerson(5.4);if(nearby){startNpcConversation(nearby.person);return;}
  if(current.kind!=="residence"&&serviceDistance<7.5){openStore(current);return;}
  say(current.kind==="residence"?"Walk to the front entrance and press E to exit.":"Walk to the counter or front entrance and press E.");return;
 }
 let nearest=null,dist=999;
 for(const poi of (city.enterables||city.poi)){const distance=Math.hypot(player.body.position.x-poi.door.x,player.body.position.z-poi.door.z);if(distance<dist){dist=distance;nearest=poi;}}
 if(nearest&&dist<11){if(player.enterInterior(nearest)){player.rig.root.rotation.y=0;cameraYaw=0;cameraPitch=.12;cameraDistance=8.4;setState("PLAYING");say("Entering "+nearest.name+". The room is open to explore.");}return;}
 const nearby=findNearbyPerson(4.8);if(nearby){startNpcConversation(nearby.person);return;}
 player.interactVehicle();
}
function updateCompanion(dt){const other=characters[1-activeCharacter];if(!other||!other.rig.root.visible)return;const target=player.inVehicle?player.vehicle.root.position:player.rig.root.position;const heading=player.inVehicle?player.vehicle.yaw:player.rig.root.rotation.y;const pos=other.rig.root.position,dx=(target.x+Math.sin(heading)*2.7)-pos.x,dz=(target.z+Math.cos(heading)*2.7)-pos.z,dist=Math.hypot(dx,dz);if(dist>2.6){const step=Math.min(dist-2.0,3.8*dt);pos.x+=dx/dist*step;pos.z+=dz/dist*step;other.rig.root.rotation.y=Math.atan2(-dx,-dz);other.animator.locomotion("walk");}else other.animator.locomotion("idle");other.animator.update(dt);}
function updateHud(){if(!player)return;$("speed").textContent=String(player.getSpeedMph()).padStart(3,"0");$("vehicle-state").textContent=player.inVehicle?"DRIVING":(player.isSwimming?"SWIMMING":"ON FOOT");$("character-name").textContent=characters[activeCharacter].shortName.toUpperCase();cashText();}
function handleStoreActionKey(){if(gameState==="STORE"){closeStore();return;}}
function startGame(){if(gameState!=="TITLE")return;audio.start();audio.setEnabled(true);canvas.focus({preventScroll:true});openingCutscene();}
function setupControls(){
$("start-button").addEventListener("click",startGame);
$("map-close").addEventListener("click",closeMap);$("phone-close").addEventListener("click",closePhone);$("store-close").addEventListener("click",closeStore);
$("resume-button").addEventListener("click",()=>{setState("PLAYING");$("pause-overlay").classList.add("hidden");canvas.focus();});
$("pause-map").addEventListener("click",()=>{ $("pause-overlay").classList.add("hidden");openMap();});
$("pause-settings").addEventListener("click",()=>say("Graphics, audio and save settings are coming in a later module."));
$("reset-button").addEventListener("click",()=>{player.reset();$("pause-overlay").classList.add("hidden");setState("PLAYING");say("Chapter checkpoint restarted.");});
$("expression-button").addEventListener("click",()=>{const rig=characters[activeCharacter].rig,values=["neutral","focused","curious","cheerful"];rig.setExpression(values[(values.indexOf(rig.expression)+1)%values.length]);fillInspector();});
$("study-close").addEventListener("click",()=>{if(inspecting)toggleInspector();});
$("map-overlay").addEventListener("click",e=>{if(e.target===$("map-overlay"))closeMap();});
$("phone-overlay").addEventListener("click",e=>{if(e.target===$("phone-overlay"))closePhone();});
setupPhone();
window.addEventListener("keydown",event=>{const code=String(event.code||"").toLowerCase();const key=code.startsWith("key")?code.slice(3):code==="space"?" ":event.key.toLowerCase();if(key==="f8"){toggleDiagnostics();event.preventDefault();return;}if(["arrowup","arrowdown","arrowleft","arrowright"," ","tab","enter"].includes(key))event.preventDefault();if(gameState==="DIALOGUE"){if(key==="e"||key===" "||key==="enter"){advanceConversation();}else if(key==="escape"){finishConversation();}return;}if(gameState==="CUTSCENE"){if(key===" ")director.setSkipHeld(true);return;}if(inspecting&&key==="tab"){inspectCharacterIndex=(inspectCharacterIndex+1)%characters.length;fillInspector();say("Inspecting "+characters[inspectCharacterIndex].rig.name+".");return;}if(inspecting&&key==="i"){toggleInspector();return;}if(gameState==="MAP"){if(key==="m"||key==="escape")closeMap();return;}if(gameState==="PHONE"){if(key==="p"||key==="escape")closePhone();return;}if(gameState==="STORE"){if(key==="escape"||key==="e")closeStore();return;}if(key==="escape"){if(inspecting){toggleInspector();return;}if(gameState==="PAUSED"){setState("PLAYING");$("pause-overlay").classList.add("hidden");}else if(gameState==="PLAYING"){clearKeys();setState("PAUSED");$("pause-chapter").textContent=story.chapter+" · "+story.chapterName;$("pause-overlay").classList.remove("hidden");}return;}if(gameState==="TITLE"){if(key==="enter")startGame();return;}if(gameState!=="PLAYING")return;if(key==="m"){openMap();return;}if(key==="p"){openPhone();return;}if(key==="tab"){toggleCharacter();return;}if(key==="i"){toggleInspector();return;}if(key==="e"){interact();return;}if(key==="v"){cameraYaw=player.inVehicle?player.vehicle.yaw:player.rig.root.rotation.y;cameraPitch=.16;cameraDistance=12.5;say("Third-person camera restored.");return;}if(key==="r"){player.reset();return;}if(key===" "&&!player.inVehicle){player.jump();return;}if(key==="f"){if(ambience.shakeTreeNear(player.rig.root.position,city.trees)){say("The palm leaves sway in the sea breeze.");audio.playTone(460,.08);}else{characters[activeCharacter].animator.play("pickup",.8);say("Nothing nearby to pick up.");}return;}if(key==="h"){characters[activeCharacter].animator.play("wave",1);return;}if(key==="g"){characters[activeCharacter].animator.play("repair",1.1);return;}if(key==="t"){characters[activeCharacter].animator.play("sit",1.2);return;}if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift","c"].includes(key)){canvas.focus({preventScroll:true});event.preventDefault();}keys[key]=true;if(code)keys[code]=true;});
window.addEventListener("keyup",event=>{const code=String(event.code||"").toLowerCase();const key=code.startsWith("key")?code.slice(3):code==="space"?" ":event.key.toLowerCase();if(key===" ")director&&director.setSkipHeld(false);keys[key]=false;if(code)keys[code]=false;});
window.addEventListener("blur",()=>{clearKeys();if(director)director.setSkipHeld(false);});
const movementCodes=new Set(["keyw","keya","keys","keyd","arrowup","arrowleft","arrowdown","arrowright"]);
document.addEventListener("keydown",event=>{
 const code=String(event.code||"").toLowerCase();
 if(!movementCodes.has(code))return;
 if(cafeGameplayUnlocked&&gameState!=="PLAYING"&&gameState!=="PAUSED"&&gameState!=="MAP"&&gameState!=="PHONE"&&gameState!=="STORE"&&director&&!director.active&&!director.transitioning)restoreCafeGameplay();
 if(gameState!=="PLAYING")return;
 const key=code.startsWith("key")?code.slice(3):code;
 keys[key]=true;keys[code]=true;
 event.preventDefault();
 if(document.activeElement!==canvas)canvas.focus({preventScroll:true});
},true);
document.addEventListener("keyup",event=>{
 const code=String(event.code||"").toLowerCase();
 if(!movementCodes.has(code))return;
 const key=code.startsWith("key")?code.slice(3):code;
 keys[key]=false;keys[code]=false;
},true);
canvas.addEventListener("pointerdown",event=>{if(gameState!=="PLAYING"&&gameState!=="PAUSED")return;canvas.focus({preventScroll:true});canvas.setPointerCapture(event.pointerId);canvas.dataset.dragX=String(event.clientX);canvas.dataset.dragY=String(event.clientY);});
canvas.addEventListener("pointermove",event=>{if(!canvas.hasPointerCapture(event.pointerId))return;const ox=Number(canvas.dataset.dragX||event.clientX),oy=Number(canvas.dataset.dragY||event.clientY);cameraYaw-=(event.clientX-ox)*.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch+(event.clientY-oy)*.003,-.12,.72);canvas.dataset.dragX=String(event.clientX);canvas.dataset.dragY=String(event.clientY);});
canvas.addEventListener("pointerup",event=>{if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);});
canvas.addEventListener("wheel",event=>{if(gameState==="PLAYING"||gameState==="PAUSED"){event.preventDefault();cameraDistance=THREE.MathUtils.clamp(cameraDistance+event.deltaY*.006,8.5,18);}},{passive:false});
canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();setState("ERROR");showBootError(new Error("The graphics context was lost. Close other graphics-heavy tabs and reload."));});
}
function toggleDiagnostics(){
 if(!diagnosticPanel){diagnosticPanel=document.createElement("pre");diagnosticPanel.id="leonida-input-diagnostics";Object.assign(diagnosticPanel.style,{position:"absolute",zIndex:"5000",left:"14px",bottom:"58px",maxWidth:"min(440px,90vw)",margin:"0",padding:"12px 14px",border:"1px solid #a8d8c5",borderRadius:"8px",background:"rgba(5,14,20,.92)",color:"#dff7eb",font:"11px/1.55 ui-monospace,monospace",whiteSpace:"pre-wrap",pointerEvents:"none",display:"none"});$("game-frame").appendChild(diagnosticPanel);}
 diagnosticsVisible=!diagnosticsVisible;diagnosticPanel.style.display=diagnosticsVisible?"block":"none";
}
function updateDiagnostics(){
 if(!diagnosticsVisible||!diagnosticPanel||!player)return;
 const p=player.body.position,flag=key=>keys[key]||player.localKeys[key]?"1":"0";
 diagnosticPanel.textContent=["LEONIDA DRIVE · INPUT CHECK (F8 CLOSE)","STATE: "+gameState+"  MODE: "+(player.inVehicle?"DRIVING":"ON FOOT"),"WASD: W "+flag("w")+"  A "+flag("a")+"  S "+flag("s")+"  D "+flag("d"),"POSITION: "+p.x.toFixed(2)+", "+p.y.toFixed(2)+", "+p.z.toFixed(2),"AVATAR: "+(player.rig.root.visible?"VISIBLE":"HIDDEN"),"INTERIOR: "+(player.inInterior?player.inInterior.name:"OUTSIDE"),"CAMERA YAW: "+cameraYaw.toFixed(2)].join("\n");
}
function animateCinematicVehicle(dt){
 const car=player&&player.vehicle;if(!car||!car.root.visible){cinematicVehicleLast=null;return;}
 const p=car.root.position;
 if(!cinematicVehicleLast){cinematicVehicleLast={x:p.x,z:p.z,yaw:car.root.rotation.y};return;}
 const dx=p.x-cinematicVehicleLast.x,dz=p.z-cinematicVehicleLast.z,distance=Math.hypot(dx,dz);
 let yawDelta=car.root.rotation.y-cinematicVehicleLast.yaw;
 while(yawDelta>Math.PI)yawDelta-=Math.PI*2;while(yawDelta< -Math.PI)yawDelta+=Math.PI*2;
 for(const wheel of (car.wheels||[])){
  wheel.pivot.rotation.x-=distance/.43;
  if(wheel.front)wheel.pivot.rotation.y=THREE.MathUtils.clamp(yawDelta*1.8,-.32,.32);
 }
 if(car.chassis){
  const moving=Math.min(1,distance/Math.max(dt,.001)/8);
  car.chassis.position.y=THREE.MathUtils.lerp(car.chassis.position.y,Math.sin(elapsed*13)*.018*moving,1-Math.exp(-dt*8));
  car.chassis.rotation.z=THREE.MathUtils.lerp(car.chassis.rotation.z,-yawDelta*.42,1-Math.exp(-dt*5));
 }
 cinematicVehicleLast={x:p.x,z:p.z,yaw:car.root.rotation.y};
}
function showBootError(error){console.error("Leonida Drive startup failed:",error);$("loading-panel").classList.add("hidden");$("enter-panel").classList.add("hidden");$("engine-error").classList.remove("hidden");$("intro-kicker").textContent="VICE CITY IS TEMPORARILY UNAVAILABLE";const detail=error&&error.message?error.message:"The browser could not initialize the 3D engine.";$("engine-error-copy").textContent=detail;}
function resize(){if(!renderer||!camera)return;const width=canvas.clientWidth||960,height=canvas.clientHeight||540;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
function updateRenderVisibility(){if(!city||!camera||!city.renderables)return;const cx=camera.position.x,cz=camera.position.z;for(const object of city.renderables){const range=object.userData.drawDistance||210,dx=object.position.x-cx,dz=object.position.z-cz;object.visible=dx*dx+dz*dz<range*range;}}
function updateWorld(dt){elapsed+=dt;dayNight.update(dt);ambience.update(dt,elapsed,city.trees,dayNight.time);if(!player.inVehicle&&!player.inInterior&&elapsed>nextTreeContact){const p=player.rig.root.position;if(city.trees.some(tree=>Math.hypot(p.x-tree.position.x,p.z-tree.position.z)<2.6)){ambience.shakeTreeNear(p,city.trees);nextTreeContact=elapsed+1.25;}}for(const shop of city.poi){const fan=shop.interior&&shop.interior.root.userData.ceilingFan;if(fan)fan.rotation.y+=dt*1.6;}for(const item of characters){if(item!==characters[activeCharacter]&&item!==characters[1-activeCharacter])item.animator.update(dt);}if(storyMarker){storyMarker.position.y=Math.sin(elapsed*2)*.12;markerGlow.rotation.z+=dt*.42;markerGlow.scale.setScalar(1+Math.sin(elapsed*2.5)*.055);}if(routeMarker&&activeWaypoint){routeMarker.position.y=.2+Math.sin(elapsed*2.4)*.12;routeMarker.children[0].rotation.z+=dt*.5;}if(gameState==="PLAYING"){player.rig.root.visible=!player.inVehicle;player.update(dt,keys,cameraYaw);if(!player.inVehicle)player.rig.root.visible=true;if(player.inVehicle)cameraYaw=player.vehicle.yaw;updateCompanion(dt);const playerPosition=player.inVehicle?player.vehicle.root.position:player.rig.root.position;const distance=Math.hypot(playerPosition.x-story.marker.x,playerPosition.z-story.marker.z);if(!markerCutscenePlayed&&distance<8){clearKeys();marinaCutscene();}updateInteractionPrompt();}updateHud();if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show");}if(activeWaypoint&&!player.inInterior){const p=player.inVehicle?player.vehicle.root.position:player.rig.root.position;if(Math.hypot(p.x-activeWaypoint.x,p.z-activeWaypoint.z)<7){say("You reached "+activeWaypoint.name+".");activeWaypoint=null;if(routeMarker)routeMarker.visible=false;}}if(gameState==="PLAYING"&&Math.floor(elapsed*3)%3===0)drawCityMap($("minimap"),city,player,activeWaypoint||story.marker,!!player.inInterior);}
async function boot(){setState("BOOT");$("loading-bar").style.width="5%";$("loading-status").textContent="CHECKING GRAPHICS";$("loading-percent").textContent="05%";const engine=await createEngine(canvas);THREE=engine.THREE;if(!THREE||!THREE.Scene||!THREE.Vector3)throw new Error("The 3D engine did not return a valid Three.js module namespace.");globalThis.THREE=THREE;renderer=engine.renderer;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;scene=new THREE.Scene();scene.background=new THREE.Color(0xa4bac0);scene.fog=new THREE.Fog(0xa4bac0,320,1800);camera=new THREE.PerspectiveCamera(61,16/9,.1,1400);camera.position.set(0,8,14);thirdPersonCamera=new ThirdPersonCamera(THREE,scene);ambientLight=new THREE.HemisphereLight(0xd9efff,0x606b54,1.5);scene.add(ambientLight);sunLight=new THREE.DirectionalLight(0xffd8af,2.2);sunLight.position.set(-45,75,-55);sunLight.castShadow=true;sunLight.shadow.mapSize.set(512,512);sunLight.shadow.camera.left=-240;sunLight.shadow.camera.right=240;sunLight.shadow.camera.top=240;sunLight.shadow.camera.bottom=-240;sunLight.shadow.camera.near=1;sunLight.shadow.camera.far=1000;sunLight.shadow.camera.updateProjectionMatrix();sunLight.shadow.bias=-0.00018;sunLight.shadow.normalBias=0.035;scene.add(sunLight);$("loading-bar").style.width="28%";$("loading-status").textContent="BUILDING THE STREETS";physics=await createPhysics();city=buildCity(THREE,scene,physics);$("loading-bar").style.width="48%";$("loading-status").textContent="PREPARING CHARACTERS";const jason=createCharacter(THREE,{name:"Jason Duval",skinColor:0xb98360,shirtColor:0x567a7b,pantsColor:0x343c49,hairColor:0x2a241f,hairStyle:"short",hairChoices:["short","swept"],layers:["coastal overshirt","dark trousers","leather sneakers","short textured hair"],bio:"Jason is a measured, practical local who has spent years trying to build a steady life on the south coast. He knows the back roads and the people who live along them.",stats:{stamina:82,mobility:74,focus:78}});const lucia=createCharacter(THREE,{name:"Lucia Caminos",skinColor:0xa86f50,shirtColor:0x9d6559,pantsColor:0x273847,hairColor:0x211d1c,hairStyle:"ponytail",hairChoices:["ponytail","long"],slim:true,shoeColor:0x332c2d,layers:["fitted coastal top","blue denim","street trainers","long tied-back hair"],bio:"Lucia is determined, sharp and independent. She wants a fresh start in Leonida and is learning to trust the people who stand beside her.",stats:{stamina:76,mobility:84,focus:86}});characters.push({rig:jason,animator:new MicroAnimationController(jason),shortName:"Jason"},{rig:lucia,animator:new MicroAnimationController(lucia),shortName:"Lucia"});scene.add(jason.root,lucia.root);jason.root.position.set(city.spawn.x,0,city.spawn.z);jason.root.rotation.y=.4;lucia.root.position.set(city.spawn.x+4,0,city.spawn.z+1.5);lucia.root.rotation.y=-.4;const npcConfigs=[{name:"Cal Hampton",skinColor:0x9f785f,shirtColor:0x697c80,pantsColor:0x41464c,hairStyle:"short",hairColor:0x34251e,bio:"A cautious local who spends more time observing than talking."},{name:"Raul Bautista",skinColor:0x98694c,shirtColor:0x6d5c49,pantsColor:0x343b45,hairStyle:"short",hairColor:0x211c19,bio:"A confident and well-connected figure from the marina district."},{name:"Brian Heder",skinColor:0xc18c6e,shirtColor:0x8d7255,pantsColor:0x40444b,hairStyle:"short",hairColor:0x4a3329,bio:"A long-time local who knows the coast and its changing neighborhoods."}];for(let i=0;i<npcConfigs.length;i++){const rig=createCharacter(THREE,npcConfigs[i]);rig.root.position.set(-45+i*45,0,-25+i*14);scene.add(rig.root);characters.push({rig,animator:new MicroAnimationController(rig),shortName:npcConfigs[i].name.split(" ")[0]});}const officerRig=createCharacter(THREE,{name:"Officer Reyes",skinColor:0xa9795a,shirtColor:0x243c50,pantsColor:0x252e39,hairColor:0x211c19,hairStyle:"short",layers:["patrol uniform","duty belt","black boots"],bio:"A local patrol officer who prefers calm conversations and clear instructions.",stats:{stamina:78,mobility:70,focus:83}});policeOfficer={rig:officerRig,animator:new MicroAnimationController(officerRig),shortName:"Officer"};scene.add(officerRig.root);characters.push(policeOfficer);const hostRig=createCharacter(THREE,{name:"Cafe Host",skinColor:0xc18d6d,shirtColor:0x795647,pantsColor:0x34404a,hairColor:0x38291f,hairStyle:"swept",layers:["linen shirt","brown apron","dark trousers"],bio:"The welcoming host at Sunrise Café.",stats:{stamina:74,mobility:72,focus:82}});cafeHost={rig:hostRig,animator:new MicroAnimationController(hostRig),shortName:"Cafe Host"};scene.add(hostRig.root);characters.push(cafeHost);player=new PlayerController(THREE,physics,scene,city,jason,characters[0].animator,say);player.rig.root.visible=true;player.vehicle.root.position.set(city.carSpawn.x,0,city.carSpawn.z);cafePoi=city.poi.find(item=>item.kind==="cafe");if(cafePoi&&cafeHost){cafeHost.rig.root.position.set(cafePoi.x-4.3,0,cafePoi.z-4.6);cafeHost.rig.root.visible=false;}policeOfficer.rig.root.visible=false;patrolCruiser=makePatrolCruiser();patrolCruiser.visible=false;ambience=createAmbientLife(THREE,scene,city);characters.forEach(item=>enableShadowGroup(item.rig.root));ambience.npcs.forEach(npc=>enableShadowGroup(npc.rig.root));enableShadowGroup(ambience.plane);enableShadowGroup(player.vehicle.root);enableShadowGroup(patrolCruiser);dayNight=new DayNightCycle(THREE,scene,sunLight,ambientLight,city.streetLights);storyMarker=makeStoryMarker();storyMarker.visible=false;routeMarker=makeRouteMarker();$("loading-bar").style.width="82%";$("loading-status").textContent="DIRECTING THE OPENING";director=new CutsceneSequencer(THREE,camera,cutsceneUI,actorLookup,getFollowPose,setState);setupControls();populatePoiList($("poi-list"),city.poi,item=>{activeWaypoint={x:item.door.x,z:item.door.z,name:item.name};routeMarker.position.set(item.door.x,0,item.door.z);routeMarker.visible=true;say("GPS route set to "+item.name+".");closeMap();});resize();window.addEventListener("resize",resize);followCamera=new THREE.Object3D();camera.lookAt(0,0,0);audio=new AmbientAudio();$("graphics-mode").textContent=engine.graphicsMode;$("loading-bar").style.width="100%";$("loading-percent").textContent="100%";$("loading-status").textContent="CITY READY";$("loading-tip").textContent="Sound begins when you start the story.";await new Promise(resolve=>setTimeout(resolve,250));$("loading-panel").classList.add("hidden");$("enter-panel").classList.remove("hidden");$("start-button").disabled=false;$("intro-kicker").textContent="THE CITY IS READY";setState("TITLE");requestAnimationFrame(loop);}
function updateInspectorCamera(dt){const inspected=characters[inspectCharacterIndex].rig;const target=inspected.root.position.clone().add(new THREE.Vector3(0,1.45,0));const radius=Math.max(2.8,cameraDistance*.62);const orbit=elapsed*.22+cameraYaw;const destination=new THREE.Vector3(target.x+Math.sin(orbit)*radius,target.y+1+Math.sin(cameraPitch)*1.5,target.z+Math.cos(orbit)*radius);camera.position.lerp(destination,1-Math.exp(-dt*4));camera.lookAt(target);camera.fov=44;camera.updateProjectionMatrix();}
function loop(timestamp){requestAnimationFrame(loop);const dt=Math.min((timestamp-(lastTime||timestamp))/1000,.04);lastTime=timestamp;updatePoliceLights(dt);if(gameState==="CUTSCENE"||gameState==="TRANSITION"){if(ambience&&ambience.updateTraffic)ambience.updateTraffic(dt,elapsed+(director?director.elapsed:0),dayNight?dayNight.time:12);director.update(dt);if(gameState==="CUTSCENE"){characters.forEach(a=>a.animator.update(dt));animateCinematicVehicle(dt);}}else if(gameState==="PLAYING"){updateWorld(dt);}else if(gameState==="DIALOGUE"){if(characters[activeCharacter])characters[activeCharacter].animator.update(dt);characters.slice(2).forEach(item=>{if(item.animator)item.animator.update(dt);});if(ambience)ambience.npcs.forEach(item=>item.animator.update(dt));}else if(gameState==="TITLE"){dayNight.update(dt*.25);ambience.update(dt*.25,elapsed,city.trees,dayNight.time);}if(camera&&renderer&&scene){if(gameState==="PAUSED"&&inspecting){updateInspectorCamera(dt);}else if(gameState==="PLAYING"||gameState==="PAUSED"||gameState==="MAP"||gameState==="PHONE"||gameState==="STORE"||gameState==="DIALOGUE"){const pose=getFollowPose();if(gameState!=="PAUSED"){camera.position.lerp(pose.position,1-Math.exp(-dt*4.2));camera.quaternion.slerp(pose.quaternion,1-Math.exp(-dt*4.2));camera.fov=THREE.MathUtils.lerp(camera.fov,pose.fov,1-Math.exp(-dt*4));camera.updateProjectionMatrix();}}updateRenderVisibility();updateDiagnostics();if(renderer.shadowMap)renderer.shadowMap.needsUpdate=(renderFrame++%4===0);renderer.render(scene,camera);}}
boot().catch(showBootError);
