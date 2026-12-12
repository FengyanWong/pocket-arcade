(function () {
  'use strict';
  const T=THREE, pi=Math.PI;
  function world(scene) {
    const solids=[], parts=[], trees=[], labels=[];
    const box=(x,y,z,w,h,d,color,ry=0,rx=0,rz=0)=>parts.push({x,y,z,w,h,d,color,rx,ry,rz});
    const solid=(x,z,w,d,h)=>solids.push({x,z,w,d,h});
    function sign(x,y,z,w,h,angle,word,fg,bg) {
      const c=document.createElement('canvas');
      c.width=512;c.height=Math.max(56,Math.round(512*h/w));
      const ctx=c.getContext('2d');
      ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
      ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(8,8,c.width-16,c.height-16);
      ctx.font='italic 900 '+c.height*.68+'px Arial,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
      ctx.fillText(word,256,c.height*.535,470);
      const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=4;
      const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,polygonOffset:true,polygonOffsetFactor:-2}));
      mesh.position.set(x,y,z);mesh.rotation.y=angle;
      scene.add(mesh);labels.push(mesh);
    }
    const api={box,solid,sign};
    const sky=new T.Mesh(new T.SphereGeometry(430,48,28),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:`
      varying vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        float y=max(0.,d.y);
        vec3 c=mix(vec3(1.,.77,.52),vec3(1.,.54,.52),smoothstep(.01,.17,y));
        c=mix(c,vec3(.36,.53,.89),smoothstep(.15,.55,y));
        c=mix(c,vec3(.09,.36,.74),smoothstep(.45,1.,y));
        float sun=distance(d,normalize(vec3(-.023,.118,-1.)));
        c+=vec3(.28,.25,.04)*exp(-sun*6.);
        if (sun<.076 && (d.y>.113 || mod(d.y,.016)>.003)) c=vec3(1.,.99,.75);
        gl_FragColor=vec4(c,1.);
      }`
    }));
    sky.renderOrder=-100;scene.add(sky);
    scene.fog=new T.FogExp2(0xffb595,.008);
    const light=new T.DirectionalLight(0xffdeb0,2.15);
    light.position.set(-74,97,-50);light.castShadow=true;
    Object.assign(light.shadow.camera,{left:-148,right:148,top:148,bottom:-148,near:.1,far:320});
    light.shadow.mapSize.set(2048,2048);
    light.shadow.bias=-.00018;light.shadow.normalBias=.028;
    scene.add(new T.HemisphereLight(0xfff1f3,0xcbacdb,1.64),light);
    box(0,-1.1,0,710,1,710,0x169cbe);
    box(.5,-.58,0,203,1,202,0xedcdb0);
    box(115,-.54,0,28,1,202,0xffd691);
    box(129.3,-.53,0,.8,.1,202,0xd5fff3);
    for(let i=0;i<360;i++) {
      const side=i%3;
      const x=side===0?135+(i*29%103):i*31%265-119;
      const z=side===0?i*53%230-115:(side===1?-1:1)*(105+(i*23%88));
      box(x,-.598,z,1+i%6,.05,.13,i%2?0x68dad5:0xffefc6,.22);
    }
    for(const road of Drive.roads) {
      box(road,-.066,0,11,.095,191,0x515572);
      box(0,-.063,road,191,.097,11,0x515572);
      for(const dir of [-1,1]) {
        for(const mid of [-67.5,-22.5,22.5,67.5]) {
          for(const [o,col,width] of [[.115,0xffbc58,.09],[5.22,0xe8e1cf,.10],[5.58,0xebe5d9,.21]]) {
            box(road+dir*o,-.007,mid,width,.014,33.4,col);
            box(mid,-.007,road+dir*o,33.4,.014,width,col);
          }
          for(let i=-4;i<=4;i++) {
            box(road+dir*6.72,-.051,mid+i*3.68,2.23,.102,3.63,0xe4cdbf);
            box(mid+i*3.68,-.051,road+dir*6.72,3.63,.102,2.23,0xe4cdbf);
          }
          for(let k=-2;k<=2;k++){
            box(road+dir*3.2,-.005,mid+k*6,.07,.01,1.3,0xdcd5c9);
            box(mid+k*6,-.005,road+dir*3.2,1.3,.01,.07,0xdcd5c9);
          }
        }
      }
      for(const cross of Drive.roads) for(let i=-4;i<=4;i++) {
        box(road+i*1.07,.004,cross+6.58,.49,.014,1.41,0xffebd2);
        box(road+6.58,.004,cross+i*1.07,1.41,.014,.49,0xffebd2);
      }
    }
    // The same instanced geometry is shared by every palm in the city.
    function palm(x,z,h) {
      trees.push({x,z,h});
      box(x,h/2,z,.27,h,.27,0x92634c,.38);
      for(let i=1;i<7;i++) box(x,h*i/7,z,.32,.085,.32,0x714945,.38);
      solid(x,z,.27,.27,h);
    }
    const fronds=[],colors=[];
    function face(a,b,c,color) {
      fronds.push(...a,...b,...c);
      const col=new T.Color(color);
      for(let i=0;i<3;i++) colors.push(col.r,col.g,col.b);
    }
    for(let j=0;j<13;j++) {
      const a=j*2.4, k=j>7, length=k?1.94:3.05;
      const pt=(t,w)=>[Math.cos(a)*length*t+Math.sin(a)*w, (k?3.7:2.8)*t-(k?2.27:3.95)*t*t-.3*Math.abs(w),Math.sin(a)*length*t-Math.cos(a)*w];
      for(let i=0;i<6;i++) for(const side of [-1,1]) {
        const s=i/6,t=(i+1)/6,w=side*(.18+.29*Math.sin(s*pi));
        const hue=[0x1a775b,0x159b62,0x46af59,0x09745c,0x79be54][(j+(side>0?1:0))%5];
        face(pt(s,0),pt(t,0),pt(t,w*.92),hue);
        face(pt(s,0),pt(t,w*.92),pt(s,w*.63),hue);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(fronds,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    function lamp(x,z,dir) {
      box(x,2.3,z,.1,4.6,.1,0x25445a);
      box(x+dir*.54,4.57,z,1.14,.12,.14,0x25445a);
      box(x+dir*1.13,4.45,z,.7,.18,.35,0xffebaa);
      box(x,.29,z,.26,.59,.26,0x304453);
    }
    for(const x of [-67.5,-22.5,22.5,67.5]) for(const z of [-67.5,-22.5,22.5,67.5]) {
      const park=(x===22.5&&z===22.5)||(x===-67.5&&z===-22.5);
      box(x,-.069,z,29.3,.115,29.3,park?0x78bd82:0xdabda9);
      if(park) {
        box(x,-.022,z,3,.05,30,0xffd992);
        box(x,-.02,z,30,.056,3,0xffd992);
        for(const u of [-1,1]) for(const v of [-1,1]) {
          palm(x+u*8,z+v*9,5.7);
          box(x+u*7,.3,z+v*5,5,.6,1.8,0x288259);
          box(x+u*7,.64,z+v*5,4.9,.18,1.6,0x53bb57);
          solid(x+u*7,z+v*5,5,1.8,.8);
        }
        for(const a of [-1,1]) {
          box(x+a*3,.46,z+5,.63,.17,2.5,0xba6047);
          box(x+a*3.28,.79,z+5,.12,.54,2.5,0xc8793d);
          for(const b of [-1,1]) box(x+a*3,.24,z+5+b,.46,.48,.14,0x36536b);
        }
      }
      for(const dir of [-1,1]) {
        palm(x+dir*15.25,z-9.2,5.2+.9*dir);
        palm(x+dir*15.25,z+12.8,6.3);
        palm(x+dir*8.5,z+15.1,4.8);
        lamp(x+dir*16.37,z-4.9,dir);
      }
    }
    for(let i=-8;i<=8;i++) {
      palm(100,i*11.8,5.4+Math.sin(i*4)*1.4);
      if(i%2) palm(i*11,99,5.7);
    }
    buildBlocks(scene,api);
    buildBeach(scene,api);
    const count=parts.length, temp=new T.Object3D();
    const buildings=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),count);
    parts.forEach(({x,y,z,w,h,d,color,rx,ry,rz},i)=>{
      temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');temp.scale.set(w,h,d);temp.updateMatrix();
      buildings.setMatrixAt(i,temp.matrix);
      buildings.setColorAt(i,new T.Color(color));
    });
    buildings.receiveShadow=buildings.castShadow=true;scene.add(buildings);
    const leaves=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),trees.length);
    trees.forEach(({x,z,h},i)=>{
      temp.position.set(x,h,z);temp.rotation.set(0,i*2.7,0);temp.scale.setScalar(.7+h*.05);temp.updateMatrix();
      leaves.setMatrixAt(i,temp.matrix);
    });
    leaves.castShadow=true;scene.add(leaves);
    return {solids,sky};
  }
  window.makeWorld=world;
})();
