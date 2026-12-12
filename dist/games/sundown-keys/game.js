(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const T=THREE, D=Drive, K=KeysModels, pi=Math.PI;
  const key='sundown-keys.tapes.v1';
  let saved=[];
  try {const data=JSON.parse(localStorage.getItem(key));if(Array.isArray(data)) saved=data;} catch {}
  let state=D.create(saved), renderer;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(62,1,.075,560);
  try {
    renderer=new T.WebGLRenderer({canvas:$('city'),antialias:true,powerPreference:'high-performance'});
  } catch {
    $('load').textContent='Sundown Keys needs WebGL. Open the game in a browser with hardware acceleration enabled.';
    return;
  }
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const {sky,solids}=makeWorld(scene);
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2048000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
    camera.fov=camera.aspect<.8?73:62;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize',resize);
  const shadowMat=new T.MeshBasicMaterial({color:0x211939,transparent:true,opacity:.31,depthWrite:false});
  const shadowGeo=new T.CircleGeometry(1,18);
  function model(mesh,car=false) {
    const shadow=new T.Mesh(shadowGeo,shadowMat);
    shadow.rotation.x=-pi/2;
    shadow.scale.set(car?1.14:.42,car?2.28:.47,1);
    scene.add(shadow,mesh);
    return {mesh,shadow};
  }
  function place(actor,x,z,yaw,y=0) {
    actor.mesh.position.set(x,y,z);actor.mesh.rotation.y=-yaw;
    actor.shadow.position.set(x,.027,z);actor.shadow.rotation.z=-yaw;
  }
  const player=model(K.person());
  const cars=state.cars.map((c,i)=>model(K.car(c.color,i%2),true));
  const pedestrians=Array.from({length:13},(_,i)=>model(K.person(1+i%6)));
  const traffic=[0xffc72b,0x5ee2fa,0xffffff,0x9c53fc,0xff8366,0xffe289].map((c,i)=>model(K.car(c,i%2),true));
  const tapeGeo=new T.BoxGeometry(1.27,.89,.23);
  const tapeMat=new T.MeshBasicMaterial({color:0xffce3f});
  const marks=D.tapes.map(t=>{
    const group=new T.Group();
    const cassette=new T.Mesh(tapeGeo,tapeMat);
    group.add(cassette);
    const ring=new T.Mesh(new T.TorusGeometry(1.06,.045,6,32),tapeMat);
    group.add(ring);
    for(const z of [-1,1]) {
      const label=new T.Mesh(new T.BoxGeometry(1.04,.45,.02),new T.MeshBasicMaterial({color:0x37234a}));
      label.position.set(0,.07,z*.125);
      group.add(label);
      for(const x of [-.28,.28]) {
        const spool=new T.Mesh(new T.CircleGeometry(.128,12),new T.MeshBasicMaterial({color:0xff7798,side:T.DoubleSide}));
        spool.position.set(x,.07,z*.14);group.add(spool);
      }
    }
    const halo=new T.Mesh(new T.RingGeometry(1.06,1.24,36),new T.MeshBasicMaterial({color:0xffdb4e,side:T.DoubleSide}));
    halo.rotation.x=-pi/2;halo.position.set(t.x,.085,t.z);
    group.position.set(t.x,1.5,t.z);
    scene.add(halo,group);
    return {group,halo};
  });
  const keys=new Set();
  const modal=$('modal');
  let yaw=-.14,pitch=.124,time=0,last=0,look=null,freeLook=0,toastUntil=0;
  let joy=null,side=0,forward=0,run=false,jump=false,brake=false;
  function toast(text,seconds=2.4) {
    $('toast').textContent=text;$('toast').hidden=false;toastUntil=time+seconds;
  }
  const pressed=(...names)=>names.some(k=>keys.has(k));
  function interact() {
    const result=D.enter(state,solids);
    if(result==='Driving'||result==='On foot') {
      yaw=D.active(state).yaw;freeLook=0;
      run=brake=jump=false;
      toast(result==='Driving'?'Cruise · '+(matchMedia('(pointer:coarse)').matches?'Hold Brake to stop':'Space to brake'):'On foot',1.6);
    } else toast(result);
  }
  $('enter').onclick=interact;
  function clearInput(){
    keys.clear();
    joy=look=null;run=jump=brake=false;side=forward=0;
    $('knob').style.transform='';
  }
  addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',()=>{clearInput();last=0;});
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey) return;
    if(modal.open) {
      if(e.code==='KeyM'){modal.close();e.preventDefault();}
      return;
    }
    if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape'].includes(e.code))e.preventDefault();
    if(e.repeat)return;
    keys.add(e.code);
    if(e.code==='KeyE')interact();
    if(e.code==='Space')jump=true;
    if(e.code==='KeyC'){yaw=D.active(state).yaw;pitch=.124;freeLook=0;}
    if(e.code==='KeyM')panel(true);
    if(e.code==='Escape')panel(false);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  const view=$('city');
  view.onpointerdown=e=>{
    if(look)return;
    view.setPointerCapture(e.pointerId);
    look={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  view.onpointermove=e=>{
    if(e.pointerId!==look?.id)return;
    yaw-=(e.clientX-look.x)*.006;
    pitch=D.clamp(pitch-(e.clientY-look.y)*.004,-.095,.83);
    look.x=e.clientX;look.y=e.clientY;freeLook=1.45;
  };
  view.onlostpointercapture=()=>{look=null;};
  function stick(e) {
    if(e.pointerId!==joy)return;
    const rect=$('stick').getBoundingClientRect(), r=rect.width*.32;
    let x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    const len=Math.max(1,Math.hypot(x,y)/r);
    x/=len;y/=len;side=x/r;forward=-y/r;
    $('knob').style.transform='translate('+x+'px,'+y+'px)';
  }
  $('stick').onpointerdown=e=>{joy=e.pointerId;e.currentTarget.setPointerCapture(joy);stick(e);};
  $('stick').onpointermove=stick;
  $('stick').onlostpointercapture=()=>{side=forward=0;joy=null;$('knob').style.transform='';};
  $('action').onpointerdown=e=>{
    e.currentTarget.setPointerCapture(e.pointerId);
    if(state.ride<0)jump=true;
    else brake=true;
  };
  $('action').onlostpointercapture=()=>{brake=false;};
  $('extra').onpointerdown=e=>{
    e.currentTarget.setPointerCapture(e.pointerId);
    if(state.ride<0)run=true;
    else {yaw=D.active(state).yaw;freeLook=0;pitch=.124;}
  };
  $('extra').onlostpointercapture=()=>{run=false;};
  let audio,radio=false,beat=0;
  function tone(hz,type='sine',duration=.25,volume=.046) {
    if(!audio||!radio)return;
    const node=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    node.type=type;node.frequency.value=hz;
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    node.connect(gain).connect(audio.destination);node.start(t);node.stop(t+duration);
  }
  $('music').onclick=()=>{
    if(!window.AudioContext)return toast('Audio unavailable');
    audio ||= new AudioContext();
    audio.resume();radio=!radio;
    $('music').setAttribute('aria-pressed',radio);
    toast(radio?'Sunset FM · On':'Radio off',1.6);
  };
  setInterval(()=>{
    if(!radio||document.hidden||modal.open)return;
    const root=[110,87.31,130.81,98][Math.floor(beat/16)%4];
    if(beat%4===0) tone(root,'triangle',.57,.095);
    if(beat%4===2) tone(68,'sine',.13,.09);
    const n=[12,19,24,27,19,24,31,24][beat%8];
    tone(root*Math.pow(2,n/12),'sine',.32,.034);
    beat++;
  },168);
  function panel(map) {
    clearInput();
    $('title').textContent=map?'City map':'Pause';
    $('atlas').hidden=!map;$('instructions').hidden=map;
    if(map){
      drawMap($('map'),true);
      $('goal').textContent=state.found.every(Boolean)?'Mixtape complete. All eight tapes found.':'Gold dots mark the lost tapes. Blue dots show parked cars. North is up.';
    }
    modal.showModal();
  }
  $('radar').onclick=$('status').onclick=()=>panel(true);
  $('help').onclick=()=>panel(false);
  $('close').onclick=$('resume').onclick=()=>modal.close();
  $('home').onclick=()=>{
    state=D.create(state.found);yaw=-.14;pitch=.124;freeLook=0;
    modal.close();toast('Hotel Row');
  };
  modal.onclose=()=>{last=0;};
  // Fixed north-up map. World coordinates are in metres.
  function drawMap(c,large) {
    const ctx=c.getContext('2d'),p=D.active(state);
    ctx.fillStyle='#298ea6';ctx.fillRect(0,0,c.width,c.height);
    ctx.save();
    ctx.translate(c.width*.5,c.height*.5);
    const sc=large?2.46:3.45;
    ctx.scale(sc,sc);
    ctx.translate(large?-31:-p.x,large?0:-p.z);
    function rect(x,z,w,h,color){ctx.fillStyle=color;ctx.fillRect(x-w/2,z-h/2,w,h);}
    function dot(x,z,r,col){
      ctx.beginPath();ctx.arc(x,z,r,0,pi*2);ctx.fillStyle=col;ctx.fill();
      ctx.strokeStyle='#252140';ctx.lineWidth=.9;ctx.stroke();
    }
    rect(0,0,204,202,'#8b7d9f');rect(115,0,28,202,'#edc586');rect(144,-40,40,6,'#de956d');
    rect(22.5,22.5,32,32,'#31be95');rect(-67.5,-22.5,32,32,'#31be95');
    for(const r of D.roads){rect(r,0,9,190,'#393554');rect(0,r,190,9,'#393554');}
    for(const b of solids)if(b.w>4&&b.d>4)rect(b.x,b.z,b.w,b.d,'#b4a2bf');
    state.cars.forEach((car,i)=>{if(i!==state.ride)dot(car.x,car.z,2.2,'#4efbff');});
    D.tapes.forEach((t,i)=>{if(!state.found[i])dot(t.x,t.z,3.22,'#ffda4d');});
    ctx.translate(p.x,p.z);ctx.rotate(yaw);
    ctx.fillStyle='white';ctx.strokeStyle='#190f38';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(3.9,4);ctx.lineTo(0,2.4);ctx.lineTo(-3.9,4);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.restore();
    ctx.font='900 26px Arial';ctx.textAlign='center';ctx.fillStyle='#272340';ctx.fillText('N',c.width/2,34);
  }
  function hud() {
    const p=D.active(state),ride=state.ride>=0,t=D.target(state);
    $('district').textContent=p.x>129?'Pelican Pier':p.x>101?'Sundown Beach':p.z< -57?'North Quay':p.z>79?'South Drive':p.x< -45?'West End':p.x>54?'Ocean Drive':p.z<0?'Downtown':p.x>9?'Palm Gardens':'Hotel Row';
    $('count').textContent=state.found.filter(Boolean).length+' / 8';
    $('direction').hidden=!t;
    if(t) {
      const a=Math.atan2(t.x-p.x,p.z-t.z)-yaw;
      $('arrow').style.transform='rotate('+a+'rad)';
      $('target').textContent=t.name+' · '+Math.round(D.distance(p,t))+' m';
    }
    $('tips').textContent=ride?'WASD  Drive   ·   Space  Brake   ·   M  Map':'WASD  Walk   ·   Drag  Look   ·   M  Map';
    $('enter').hidden=!ride&&D.nearest(state)<0;
    if($('enter').dataset.ride!==String(ride)) {
      $('enter').dataset.ride=ride;
      $('enter').innerHTML='<kbd>E</kbd> '+(ride?'Exit car':'Enter car');
      $('action').textContent=ride?'Brake':'Jump';
      $('extra').textContent=ride?'Centre':'Run';
    }
    $('speed').hidden=!ride;
    if(ride)$('speed').innerHTML=Math.round(Math.abs(p.speed)*3.6)+' <small>KM/H</small>';
    if(time>toastUntil)$('toast').hidden=true;
    drawMap($('mini'),false);
  }
  function actors() {
    const h=state.hero;
    player.shadow.visible=player.mesh.visible=state.ride<0;
    place(player,h.x,h.z,h.yaw,h.y);player.mesh.userData.animate(time,h.gait,h.y>.02);
    state.cars.forEach((car,i)=>{
      place(cars[i],car.x,car.z,car.yaw);
      cars[i].mesh.userData.animate(-car.travel/.32,-car.turn*.45);
    });
    pedestrians.forEach((actor,i)=>{
      const x=[-6.59,6.51,51.53,-38.6,96.7,-51.5,-83.4][i%7];
      const u=(time*(1.04+.1*(i%4))+i*28+30)%348;
      place(actor,x,Math.abs(u-174)-87,u<174?0:pi);
      actor.mesh.userData.animate(time,.41,false);
    });
    traffic.forEach((actor,i)=>{
      const v=7+i*.77, q=(time*v+i*57+74)%208-104, dir=i%2?1:-1;
      const road=[0,45,-45,90,0,-90][i];
      if(i<4)place(actor,road-2*dir,q*dir,dir===1?pi:0);
      else place(actor,q*dir,road+2*dir,dir*pi/2);
      actor.mesh.visible=actor.shadow.visible=Math.abs(q)<94&&D.distance(actor.mesh.position,D.active(state))>3.3;
      actor.mesh.userData.animate(-time*v/.32);
    });
    marks.forEach(({group,halo},i)=>{
      group.visible=halo.visible=!state.found[i];
      group.position.y=1.55+.2*Math.sin(time*2.5+i);group.rotation.y=time*1.35+i;
    });
  }
  function frame(ms) {
    requestAnimationFrame(frame);
    if(modal.open||document.hidden)return;
    const dt=last?Math.min(.1,(ms-last)/1000):0;
    last=ms;time+=dt;freeLook-=dt;
    const input={
      side:side+Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft')),
      forward:forward+Number(pressed('KeyW','ArrowUp'))-Number(pressed('KeyS','ArrowDown')),
      fast:run||pressed('ShiftLeft','ShiftRight'),jump,brake:brake||pressed('Space'),yaw
    };
    const steps=Math.max(1,Math.ceil(dt*60));
    for(let k=0;k<steps;k++) {
      const i=D.step(state,input,dt/steps,solids);
      jump=input.jump=false;
      if(i>=0){
        try{localStorage.setItem(key,JSON.stringify(state.found));}catch{}
        tone(880);
        toast(state.found.every(Boolean)?'Mixtape complete! · 8 / 8':D.tapes[i].name+' · Tape found',3.2);
      }
    }
    const p=D.active(state),ride=state.ride>=0;
    if(ride&&!look&&freeLook<0)yaw+=D.delta(yaw,p.yaw)*Math.min(1,dt*5.75);
    const wanted=ride?8.15:4.68;
    const boom=D.boom(p,yaw,wanted*Math.cos(pitch),solids);
    const height=(ride?2.14:1.64)+Math.sin(pitch)*wanted+(ride?0:p.y*.72);
    camera.position.set(p.x-Math.sin(yaw)*boom,height,p.z+Math.cos(yaw)*boom);
    camera.rotation.set(-pitch-(ride?.12:.046),-yaw,0,'YXZ');
    sky.position.copy(camera.position);
    actors();
    if(boom<.95)player.mesh.visible=false;
    hud();
    renderer.render(scene,camera);
    $('load').hidden=true;
  }
  requestAnimationFrame(frame);
})();
