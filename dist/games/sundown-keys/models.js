/* Sundown Keys • All measurements are metres, with the nose pointing down -Z. */
(() => {
  'use strict';
  const T = THREE;
  const { sin, cos, PI, abs, max } = Math;
  const ink = 0x182139, rubber = 0x17182a, paper = 0xfff3d6, chrome = 0xd7e9ed;
  const teal = 0x00cbb5, vermilion = 0xff4529, gold = 0xffc333;
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .66 });
  const colors = new Map();

  // Bake each rigid part into one flat-shaded vertex buffer. All drawing
  // coordinates are in the rest pose. Subtract the joint pivot only at bake time.
  function part() {
    const position = [], color = [];
    function face(tint, points, flip = false) {
      if (!colors.has(tint)) colors.set(tint, new T.Color(tint).toArray());
      const c = colors.get(tint);
      for (let i = 2; i < points.length; i++) {
        position.push(...points[0], ...points[flip ? i : i-1], ...points[flip ? i-1 : i]);
        color.push(...c, ...c, ...c);
      }
    }
    // Rings run clockwise in plan. Optional per-course tints make inset seams,
    // painted bands and contrasting sidewalls without additional materials.
    function loft(tint, rings, bands = []) {
      face(tint, rings[0]);
      for (let j = 1; j < rings.length; j++) {
        const a = rings[j-1], b = rings[j];
        for (let i = 0; i < a.length; i++) {
          const k = (i + 1) % a.length;
          face(bands[j-1] ?? tint, [a[i], b[i], b[k], a[k]]);
        }
      }
      face(tint, rings[rings.length-1], true);
    }
    function block(tint, x, y, z, w, h, d, bevel = 0) {
      loft(tint, [ring(y-h/2, w, d, bevel, x, z), ring(y+h/2, w, d, bevel, x, z)]);
    }
    function disk(tint, x, y, z, r, count = 12, aspect = 1) {
      face(tint, Array.from({length: count}, (_, i) => {
        const a = 2 * PI * i / count;
        return [x + r * cos(a), y + r * sin(a) * aspect, z];
      }), z < 0);
    }
    function bake(parent, x = 0, y = 0, z = 0, origin = [0,0,0]) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
      g.translate(-x, -y, -z);
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, material);
      mesh.position.set(x-origin[0], y-origin[1], z-origin[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }
    return {face, loft, block, disk, bake};
  }
  function ring(y, w, d, bevel = 0, x = 0, z = 0) {
    const l = x-w/2, r = x+w/2, f = z-d/2, b = z+d/2, k = bevel;
    return k ? [[l+k,y,f],[r-k,y,f],[r,y,f+k],[r,y,b-k],
                [r-k,y,b],[l+k,y,b],[l,y,b-k],[l,y,f+k]]
             : [[l,y,f],[r,y,f],[r,y,b],[l,y,b]];
  }

  // Outerwear, trim, trousers, complexion, hair, hat. Even-numbered
  // pedestrians have uncovered hair and a different jacket silhouette.
  const outfits = [
    [teal, 0x00606b, 0x233451, 0xc97d4d, 0x352033, vermilion],
    [0xffb31d, 0xaf422e, 0x354974, 0x87432f, ink, 0xe43968],
    [0xe05385, 0x862f64, 0xffddaa, 0xfaba86, 0x562531, 0],
    [0x8072ed, 0x312f5c, 0x21263d, 0xb2613b, ink, 0xffd34d],
    [0xff633f, 0xa23932, 0x264668, 0x6d3428, 0x291c2c, 0],
    [0x67db96, 0x18645a, 0xf6d695, 0xe29663, 0x683421, 0x087589],
    [0xffecd4, 0x266ab6, 0x813f6c, 0xaf5d3a, 0x231627, 0]
  ];
  function person(variant = 0) {
    const root = new T.Group(), body = part();
    const [jacket, trim, pants, skin, hair, hat] = outfits[variant % outfits.length];
    const player = variant === 0, hip = .925;
    const waist = [0,hip,0], joints = [];
    body.block(pants, 0,.924,0,.378,.153,.255,.045);
    body.loft(jacket, [
      ring(.957,.379,.263,.04), ring(1.00,.385,.268,.043),
      ring(1.025,.404,.297,.047), ring(1.075,.435,.308,.05),
      ring(1.373,.473,.308,.055), ring(1.43,.458,.266,.06),
      ring(1.472,.243,.219,.05)
    ], [trim, player ? paper : jacket]);
    body.block(trim, 0,1.23,-.156,.022,.355,.01);
    body.block(paper, -.102,1.324,-.157,.069,.03,.008);
    body.block(skin, 0,1.485,0,.154,.135,.142,.022);
    body.block(trim, 0,1.465,.015,.243,.059,.217,.039);
    if (player) {
      // A setting sun over the sea, split by the courier's lightning bolt.
      body.disk(trim, 0,1.225,.156,.159,20);
      body.disk(gold, 0,1.225,.158,.145,20);
      body.block(vermilion, 0,1.207,.160,.286,.027,.002);
      body.block(vermilion, 0,1.165,.160,.249,.029,.002);
      body.block(vermilion, 0,1.124,.160,.185,.024,.002);
      body.face(paper, [[-.082,1.2,.164],[.058,1.2,.164],[.083,1.405,.164]], false);
      body.face(paper, [[-.053,1.25,.165],[-.067,1.047,.165],[.094,1.25,.165]]);
    }
    body.loft(skin, [ring(1.495,.177,.198,.038,0,-.033),
      ring(1.55,.255,.248,.047,0,-.019), ring(1.73,.273,.269,.052,0,-.012)]);
    body.block(skin, 0,1.588,-.15,.047,.05,.044,.009);
    body.block(hair, 0,1.545,-.143,.055,.008,.009);
    for (const side of [-1,1]) {
      body.block(skin, side*.136,1.606,.002,.034,.069,.048,.012);
      body.block(ink, side*.064,1.644,-.151, player ? .114 : .026, player ? .064 : .038,.021,.006);
      if (player) body.block(0x5897af, side*.064+.02,1.661,-.163,.039,.008,.004);
      body.block(hair, side*.114,1.687,-.038,.051,.096,.119,.017);
    }
    if (player) body.block(ink, 0,1.65,-.157,.035,.013,.013);
    body.block(hair, 0,1.655,.079,.271,.203,.137,.043);
    if (hat) {
      body.loft(hat, [ring(1.713,.313,.315,.073),ring(1.766,.313,.315,.071),
        ring(1.82,.256,.251,.066),ring(1.842,.147,.152,.04)]);
      body.block(hat, 0,1.842,0,.035,.016,.035,.009);
      body.block(hat, 0,1.716,-.195,.307,.026,.181,.045);
      body.block(hair, 0,1.728,.157,.092,.032,.009);
      body.block(gold, 0,1.72,.163,.099,.011,.006);
      body.disk(paper, 0,1.755,-.16,.028,8);
    } else {
      body.block(hair, 0,1.751,0,.309,.143,.311,.068);
      if (variant === 2) body.block(hair,0,1.608,.141,.244,.306,.116,.036);
      if (variant === 4) body.block(hair,0,1.805,.112,.156,.139,.155,.047);
    }
    const spine = body.bake(root, ...waist);
    for (const s of [-1,1]) {
      const x = s*.102, thigh = part(), shin = part();
      thigh.loft(pants, [ring(.467,.148,.174,.03,x,-.012),
        ring(.698,.18,.205,.033,x),ring(.937,.183,.234,.039,x)]);
      thigh.block(pants, x,.822,.116,.126,.107,.018);
      thigh.block(ink, x,.869,.128,.115,.011,.004);
      const leg = thigh.bake(root,x,hip,0);
      shin.loft(pants,[ring(.115,.137,.139,.028,x),ring(.163,.151,.163,.027,x),
        ring(.36,.148,.167,.026,x),ring(.523,.15,.162,.028,x,-.013)], [ink]);
      shin.block(ink, x,.019,-.058,.179,.038,.327,.039);
      shin.loft(paper, [ring(.029,.179,.327,.039,x,-.058),
        ring(.077,.18,.319,.039,x,-.058),ring(.104,.174,.299,.037,x,-.051),
        ring(.154,.155,.17,.028,x,.009)], [paper,hat || trim]);
      shin.block(trim,x,.115,-.112,.107,.016,.044);
      const knee = shin.bake(leg,x,.502,-.012,[x,hip,0]);
      const sleeve = part(), hand = part(), shoulder = s*.262, elbow = s*.31;
      const cloth = player ? jacket : variant % 2 ? jacket : skin;
      sleeve.loft(jacket, [ring(1.072,.133,.145,.025,elbow),
        ring(1.217,.152,.166,.029,s*.288),ring(1.244,.156,.173,.031,s*.284),
        ring(1.267,.156,.175,.031,s*.283),ring(1.395,.162,.18,.036,shoulder),
        ring(1.438,.114,.12,.025,s*.234)], [cloth, paper, trim]);
      const arm = sleeve.bake(spine,shoulder,1.386,0,waist);
      hand.loft(cloth, [ring(.856,.111,.115,.019,elbow),
        ring(.891,.12,.123,.02,elbow),ring(.906,.126,.133,.024,elbow),
        ring(1.122,.134,.145,.026,elbow)], [cloth === skin ? skin : trim, player ? paper : cloth]);
      hand.block(skin,elbow,.807,0,.102,.143,.119,.024);
      hand.block(skin,elbow-s*.036,.822,-.057,.051,.071,.046,.012);
      const wrist = hand.bake(arm,elbow,1.097,0,[shoulder,1.386,0]);
      joints.push({s,leg,knee,arm,wrist});
    }
    if (!player) root.scale.setScalar([1,.98,.93,1.055,1.02,1.045,.946][variant] || 1);
    let phase = variant * 2.4, previous;
    root.userData.animate = (time, speed = 0, jumping = false) => {
      const v = Math.min(1,max(0,speed));
      phase += (previous === undefined ? time : time-previous) * (6.8+v*5.5);
      previous = time;
      const sway = sin(phase)*v;
      let floor = Infinity;
      spine.rotation.set(jumping ? -.15 : -.18*v+.012*cos(time*2.7), -.14*sway, .026*sway);
      for (const {s,leg,knee,arm,wrist} of joints) {
        const swing = s*sway;
        const fold = max(0,-s*sin(phase-.94))*v;
        leg.rotation.x = jumping ? .42+s*.55 : .69*swing + .52*fold + .055*v;
        knee.rotation.x = jumping ? -.94 : -.22*v - 1.13*fold;
        // Track the bottom of each heel and toe from the thigh and shin
        // angles, leaving a short airborne interval at a full sprint.
        const a = leg.rotation.x, b = a+knee.rotation.x;
        const sole = hip-.423*cos(a)+.012*sin(a)-.502*cos(b);
        floor = Math.min(floor,sole+.2095*sin(b),sole-.1175*sin(b));
        arm.rotation.x = jumping ? -.1-s*.81 : -.13-(.76*swing)-.29*v;
        arm.rotation.z = s*(jumping ? .77 : .023+.033*v);
        wrist.rotation.x = jumping ? .84 : .23+v*.88+.08*swing;
      }
      const height = jumping ? hip : hip - Math.min(.018,floor);
      spine.position.y = height;
      for (const {leg} of joints) leg.position.y = height;
    };
    root.userData.animate(0);
    return root;
  }

  // The tyre and the alloy wheel share the axle. Reuse identical wheel
  // geometry across the traffic fleet, including both axles of each car.
  const wheels = new Map();
  function wheel(parent, side, style) {
    const id = side*(style+1);
    if (wheels.has(id)) {
      const copy = wheels.get(id).clone();
      parent.add(copy);
      return copy;
    }
    const w = part(), n = 20;
    function point(x,r,i) {
      const a = i*2*PI/n;
      return [side*x, r*cos(a),r*sin(a)];
    }
    function band(tint,x,r,u,v) {
      for (let i=0; i<n; i++) w.face(tint,[point(x,r,i),point(x,r,i+1),
        point(u,v,i+1),point(u,v,i)],side<0);
    }
    function cap(tint,x,r,flip=false) {
      w.face(tint, Array.from({length:n},(_,i) => point(x,r,i)), (side<0)!==flip);
    }
    cap(rubber,-.115,.31,true);
    band(rubber,-.115,.31,-.087,.33);
    band(0x222132,-.087,.33,.084,.33);
    band(rubber,.084,.33,.115,.304);
    band(0x272538,.115,.304,.115,.218);
    band(chrome,.115,.218,.12,.194);
    cap(0x394157,.116,.194);
    for (let i=0;i<n;i+=style ? 2 : 4) {
      const arc = style ? .38 : .66;
      w.face(style ? 0xffc769 : chrome, [point(.121,.051,i+.38),
        point(.121,.051,i-.38),point(.121,.197,i-.15),point(.121,.197,i+arc)],side<0);
    }
    cap(ink,.123,.074);
    cap(style ? chrome : gold,.126,.042);
    const mesh = w.bake(parent);
    wheels.set(id,mesh);
    return mesh;
  }
  function car(color=0xff523c,variant=0) {
    const root = new T.Group(), b = part(), axles = [], style = variant % 2;
    const paint = new T.Color(color).getHex(), shade = new T.Color(paint).multiplyScalar(.63).getHex();
    const glass = 0x203a54, belt = style ? .866 : .807, axle = 1.265;
    const stripe = style ? gold : paper;
    // Lower sill and recessed wheel arches.
    b.block(ink,0,.455,0,1.315,.53,3.95);
    for (const side of [-1,1]) {
      const panel = (a,h,z,j,tint=paint) => b.face(tint, [
        [side*.906,h,a],[side*.906,.722,a],[side*.906,.722,z],[side*.906,j,z]
      ],side<0);
      panel(-1.969,.192,-axle-.392,.192);
      panel(-axle+.392,.192,axle-.392,.192);
      panel(axle+.392,.192,1.969,.192);
      for (const end of [-1,1]) {
        const z = end*axle;
        const arch = [[z-.392,.192]];
        for (let i=0;i<=10;i++) arch.push([z-.392*cos(PI*i/10),.33+.382*sin(PI*i/10)]);
        arch.push([z+.392,.192]);
        for (let i=1;i<arch.length;i++) {
          const [a,h] = arch[i-1], [c,k] = arch[i];
          panel(a,h,c,k);
          b.face(rubber,[[side*.649,h,a],[side*.906,h,a],[side*.906,k,c],[side*.649,k,c]],side<0);
          b.face(shade,[[side*.906,h,a],[side*.926,h-.018,a],
                        [side*.926,k-.018,c],[side*.906,k,c]],side>0);
        }
        const pivot = new T.Group();
        pivot.position.set(side*.795,.33,z);
        root.add(pivot);
        axles.push({pivot,mesh:wheel(pivot,side,style),front:end<0});
      }
      b.block(ink,side*.897,.236,0,.036,.087,1.748);
      b.block(stripe,side*.913,.283,0,.006,.018,1.734);
      b.block(shade,side*.909,.501,.559,.009,.427,.013);
      b.block(ink,side*.916,.657,.403,.016,.055,.202);
      b.block(chrome,side*.926,.669,.4,.012,.019,.178);
      for (let i=0;i<3;i++) b.block(ink,side*.913,.43,.653+i*.073,.015,.172-i*.026,.039);
    }
    b.loft(paint,[ring(.716,1.815,4.109,.099),ring(belt-.045,1.815,4.11,.099),
      ring(belt,1.708,4.012,.096)]);
    for (const end of [-1,1]) {
      b.block(paint,0,.46,end*1.969,1.812,.518,.172,.079);
      b.block(ink,0,.36,end*2.015,1.837,.153,.168,.069);
      b.block(shade,0,.246,end*2.013,1.815,.09,.151,.06);
      b.block(style ? chrome : 0x475267,0,.384,end*2.079,1.674,.037,.042);
      b.block(ink,0,.575,end*2.054,1.603,.23,.054,.022);
    }
    const top = style ? 1.414 : 1.314, tail = style ? 1.58 : 1.48;
    const rear = style ? 1.314 : .724, nose = style ? -.504 : -.39;
    const cabin = (y,w,f,r) => ring(y,w,r-f,.072,0,(f+r)/2);
    b.loft(paint,[cabin(belt,1.679,-1.053,tail),
      cabin(belt+.04,1.657,-1.004,tail-.026),
      cabin(top-.074,1.385,nose,rear),
      cabin(top-.025,1.371,nose+.047,rear-.055),
      cabin(top,1.287,nose+.088,rear-.118)], [ink,glass]);
    // Roof pillars and reflected bands on the smoked windows.
    for (const s of [-1,1]) {
      const post = (tint,z,w,t,d) => b.face(tint, [
        [s*.831,belt+.037,z],[s*.696,top-.071,t],
        [s*.696,top-.071,t+d],[s*.831,belt+.037,z+w]
      ],s<0);
      post(paint,-.935,.074,nose+.068,.058);
      post(0x42637a,-.772,.14,nose+.22,.107);
      post(ink,.472,.096,.372,.119);
      post(paint,tail-.337,.244,rear-.282,.214);
      b.block(ink,s*.852,belt+.094,-.73,.188,.076,.136,.024);
      b.block(paint,s*.885,belt+.122,-.73,.13,.079,.135,.026);
      b.block(chrome,s*.893,belt+.112,-.661,.092,.046,.008);
      // Twin stripes continue over the roof and rear deck.
      b.block(stripe,s*.135,belt+.003,-1.522,.163,.006,.935);
      b.block(stripe,s*.135,top+.002,(nose+rear-.03)/2,.163,.004,rear-nose-.22);
      b.block(stripe,s*.135,belt+.003,(tail+1.989)/2,.163,.006,1.989-tail);
      b.block(stripe,s*.135,.705,2.058,.163,.081,.01);
      b.block(gold,s*.745,.581,-2.084,.094,.152,.021);
      if (style) {
        for (let i=0;i<2;i++) {
          b.disk(chrome,s*(.407+i*.186),.576,-2.085,.091);
          b.disk(0xffedb4,s*(.407+i*.186),.576,-2.088,.075);
        }
      } else {
        b.block(chrome,s*.491,.581,-2.084,.366,.169,.021);
        b.block(0xffedb4,s*.491,.581,-2.096,.314,.123,.008);
      }
      b.block(0xa00c35,s*.546,.582,2.082,.446,.185,.019);
      for (let i=0;i<3;i++) b.block(i===2 && style ? 0xff9d19 : 0xff2440,
        s*(.412+.134*i),.591,2.095,.114,.123,.01);
      b.block(0xffbaa1,s*.545,.636,2.099,.369,.018,.002);
      b.block(chrome,s*.604,.207,2.021,.187,.083,.158,.014);
      b.block(rubber,s*.604,.207,2.097,.151,.054,.006);
      if (!style) b.block(ink,s*.538,.866,1.845,.095,.132,.133,.017);
    }
    if (!style) b.block(paint,0,.947,1.861,1.772,.059,.227,.057);
    b.block(gold,0,.569,-2.088,.086,.071,.009);
    b.block(chrome,0,.563,2.086,.379,.156,.014);
    b.block(0xffcc53,0,.563,2.094,.348,.121,.006);
    for (let i=0;i<6;i++) b.block(ink,(i-2.5)*.048,.563,2.098,.026,.062-i%2*.015,.004);
    b.bake(root);
    root.userData.animate = (rotation=0,steer=0) => {
      for (const {pivot,mesh,front} of axles) {
        mesh.rotation.x = rotation;
        if (front) pivot.rotation.y = steer;
      }
    };
    return root;
  }
  window.KeysModels = { person, car };
})();
