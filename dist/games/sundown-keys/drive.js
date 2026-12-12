(function (scope) {
  'use strict';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const roads=[-90,-45,0,45,90];
  const tapes=[
    [2,48,'Hotel Row'], [23,23,'Palm Gardens'], [115,58,'Sundown Beach'],
    [159,-40,'Pelican Pier'], [45,-87,'North Quay'], [-67,-22,'Echo Park'],
    [-90,45,'West End'], [-43,90,'South Drive']
  ].map(([x,z,name])=>({x,z,name}));
  const parked=[
    [4.35,69,0,0xfe4825],[-41,14,0,0x26d7c4],[43,-16,Math.PI,0xffb721],
    [71,86,Math.PI*.5,0xe2ecfb],[94,-58,0,0xa680ff],[-68,-86,Math.PI/2,0x32adff],
    [-86,69,0,0xfd507e],[7,-66,0,0x29dd93]
  ];
  function create(found=[]) {
    return {
      hero:{x:6.35,z:73,y:0,v:0,yaw:-.14,gait:0},
      cars:parked.map(([x,z,yaw,color])=>({x,z,yaw,color,speed:0,travel:0,turn:0})),
      ride:-1, found:tapes.map((_,i)=>found[i]===true)
    };
  }
  function active(s) {return s.ride<0?s.hero:s.cars[s.ride];}
  function nearest(s) {
    const p=active(s);
    let result=-1, best=5.1;
    s.cars.forEach((c,i)=>{const d=distance(p,c);if(d<best){best=d;result=i;}});
    return result;
  }
  function free(x,z,r,solids,state) {
    const ground=x>=-101+r && Math.abs(z)<=101-r && (x<=129-r || (x<=164-r && Math.abs(z+40)<=3-r));
    if(!ground) return false;
    for(const b of solids) {
      if(Math.abs(b.x-x)<b.w/2+r && Math.abs(b.z-z)<b.d/2+r) return false;
    }
    // Treat parked cars as rounded obstacles aligned to their last heading.
    if(state) for(let i=0;i<state.cars.length;i++) {
      if(i===state.ride) continue;
      const c=state.cars[i],dx=x-c.x,dz=z-c.z;
      if(Math.abs(dx)>3.2||Math.abs(dz)>3.2) continue;
      const a=Math.sin(c.yaw),b=-Math.cos(c.yaw);
      const t=clamp(dx*a+dz*b,-1.12,1.12);
      if((dx-t*a)**2+(dz-t*b)**2 < (.94+r)**2) return false;
    }
    return true;
  }
  function enter(s,solids) {
    if(s.ride<0) {
      const i=nearest(s);
      if(i<0) return 'Find a parked car';
      s.ride=i;
      return 'Driving';
    }
    const c=active(s);
    if(Math.abs(c.speed)>3) return 'Brake to exit';
    for(const offset of [-Math.PI/2,Math.PI/2,Math.PI,0]) {
      const length=Math.abs(offset)===Math.PI/2?1.8:2.9;
      const x=c.x+Math.sin(c.yaw+offset)*length, z=c.z-Math.cos(c.yaw+offset)*length;
      if(free(x,z,.34,solids,s)) {
        Object.assign(s.hero,{x,z,y:0,v:0,yaw:c.yaw,gait:0});
        c.speed=0;
        c.turn=0;
        s.ride=-1;
        return 'On foot';
      }
    }
    return 'Move to an open space';
  }
  function slide(p,dx,dz,r,solids,state) {
    if(free(p.x+dx,p.z,r,solids,state)) p.x+=dx;
    if(free(p.x,p.z+dz,r,solids,state)) p.z+=dz;
  }
  function step(s,input,dt,solids) {
    dt=clamp(dt,0,.05);
    const p=active(s), f=clamp(input.forward,-1,1), side=clamp(input.side,-1,1);
    if(s.ride<0) {
      const len=Math.hypot(f,side), a=input.yaw+Math.atan2(side,f);
      const speed=Math.min(1,len)*(input.fast?8.6:5.1);
      if(len>.03) p.yaw+=delta(p.yaw,a)*Math.min(1,dt*16);
      const x=p.x,z=p.z;
      slide(p,Math.sin(a)*speed*dt,-Math.cos(a)*speed*dt,.34,solids,s);
      p.gait=Math.min(1,Math.hypot(p.x-x,p.z-z)/Math.max(dt*8,.0001));
      if(input.jump&&p.y===0) p.v=6.4;
      p.v-=17.5*dt;
      p.y+=p.v*dt;
      if(p.y<=0){p.y=0;p.v=0;}
    } else {
      const old=p.speed;
      const sand=p.x>102 && p.x<129;
      if(input.brake) p.speed=Math.sign(old)*Math.max(0,Math.abs(old)-29*dt);
      else if(Math.abs(f)>.02) p.speed+=f*(f*old<0?24:13)*dt;
      else p.speed=Math.sign(old)*Math.max(0,Math.abs(old)-5*dt);
      p.speed=clamp(p.speed,-9,sand?10:29);
      p.turn+=(side-p.turn)*Math.min(1,dt*10);
      p.yaw+=p.turn*clamp(p.speed/4,-1,1)*(input.brake?2.75:1.88)*dt;
      const d=p.speed*dt;
      // Three overlapping discs cover the length of the car even during turns.
      function clear(x,z) {
        const sin=Math.sin(p.yaw), cos=Math.cos(p.yaw);
        return [-1.12,0,1.12].every(t=>free(x+sin*t,z-cos*t,.94,solids,s));
      }
      if(!clear(p.x,p.z)) p.yaw-=p.turn*clamp(p.speed/4,-1,1)*(input.brake?2.75:1.88)*dt;
      const nx=p.x+Math.sin(p.yaw)*d,nz=p.z-Math.cos(p.yaw)*d;
      if(clear(nx,nz)){p.x=nx;p.z=nz;p.travel+=d;}
      else p.speed=-p.speed*.16;
    }
    const i=tapes.findIndex((t,i)=>!s.found[i]&&distance(p,t)<(s.ride<0?2.3:3.45));
    if(i>=0) s.found[i]=true;
    return i;
  }
  function target(s) {
    return tapes.filter((_,i)=>!s.found[i]).sort((a,b)=>distance(a,active(s))-distance(b,active(s)))[0];
  }
  // Clamp the camera before the nearest facade along its line of sight.
  function boom(p,yaw,length,solids) {
    for(let n=.4;n<length;n+=.18) {
      const x=p.x-Math.sin(yaw)*n,z=p.z+Math.cos(yaw)*n;
      if(solids.some(b=>b.h>1.3 && b.w>1 && Math.abs(x-b.x)<b.w/2+.26 && Math.abs(z-b.z)<b.d/2+.26)) return Math.max(.35,n-.2);
    }
    return length;
  }
  const api={create,active,nearest,enter,free,step,boom,target,clamp,delta,distance,tapes,roads};
  scope.Drive=api;
  if(typeof module!=='undefined') module.exports=api;
})(globalThis);
