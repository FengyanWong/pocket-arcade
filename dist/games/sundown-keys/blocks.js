(function () {
  'use strict';

  // Local +Z is the entrance. Quarter turns let the facade builder work in
  // elevation coordinates, even on the two sides of a narrow building.
  const directions = [[0,1], [1,0], [0,-1], [-1,0]];
  const cream = '#fff3d6', shade = '#284163', brass = '#ffbf58';
  // Masonry, vivid trim, glass, reflection, sign background, lettering.
  const colors = {
    shell: ['#ffadac','#f04c78','#343e72','#9484ba','#833265','#fff7bd'],
    lagoon:['#81e2d1','#008b9f','#15506d','#6bc6d0','#075675','#fff6bc'],
    honey: ['#ffd273','#f27052','#374469','#7a92af','#b73f4f','#fff6d7'],
    pearl: ['#ffebd6','#25bcb6','#244465','#62aabe','#225677','#ffdd61'],
    lilac: ['#c8aff8','#8d57ca','#433666','#ab85bd','#63327e','#ffedb5'],
    coral: ['#ff907a','#b33865','#403661','#ae7ba7','#853555','#ffdfa0'],
    lime:  ['#d5eb9a','#239b88','#21506b','#66b9b4','#195e6b','#fff4bd'],
    sky:   ['#95caec','#356abc','#253e69','#5c92c2','#274783','#ffdda0']
  };

  window.buildBlocks = function (scene, api) {
    const {box,sign,solid} = api;

    function building(x,z,turn,width,depth,floors,style,palette,name,second) {
      const [wall,trim,glass,shine,board,letters] = colors[palette];
      const tower = style === 'tower', club = style === 'club', inn = style === 'inn';
      const step = tower ? 3.05 : 2.92;
      const lobby = 3.8, roof = lobby + floors * step;
      const low = depth < 12;

      function face(side) {
        const dir = (turn+side)%4;
        const [dx,dz] = directions[dir];
        const span = side%2 ? depth : width;
        const run = side%2 ? width : depth;
        // Positive offset projects the centre of a detail out from its wall.
        function panel(u,y,offset,w,h,d,color) {
          const v = run/2 + offset;
          box(x+dz*u+dx*v,y,z-dx*u+dz*v,dir%2?d:w,h,dir%2?w:d,color);
        }
        function lettering(y,offset,w,h) {
          const v = run/2 + offset;
          sign(x+dx*v,y,z+dz*v,w,h,dir*Math.PI/2,name,letters,board);
        }
        return {panel,lettering,span};
      }

      function slab(y,w,h,d,color) {
        box(x,y,z,turn%2?d:w,h,turn%2?w:d,color);
      }
      solid(x,z,turn%2?depth:width,turn%2?width:depth,roof+.56);
      slab(roof/2,width,roof,depth,wall);
      slab(.19,width+.27,.38,depth+.27,shade);
      slab(lobby-.28,width+.72,.25,depth+.72,trim);
      slab(lobby-.05,width+.88,.24,depth+.88,cream);

      for (let side=0;side<4;side++) {
        const {panel:p,lettering,span:w} = face(side);
        const front = side === 0, named = front || side === second;
        const back = low && side === 2;
        const bays = w<12 ? 3 : tower ? 7 : inn ? 6 : 5;
        const pitch = (w-1.4)/bays;

        // Recessed shop glazing between projecting columns.
        p(0,1.85,.04,w-1.1,2.95,.11,glass);
        p(0,2.61,.11,w-1.1,.96,.06,shine);
        p(0,2.14,.15,w-1.1,.11,.09,brass);
        p(0,.48,.14,w-1.2,.23,.15,trim);
        for (let i=0;i<=bays;i++) {
          const edge = i===0 || i===bays;
          p((i-bays/2)*pitch,1.92,.19,edge ? .56 : .16,3.22,.44,edge?cream:wall);
        }
        if (named) {
          p(0,1.38,.24,2.5,2.72,.18,shade);
          p(0,1.34,.35,2.23,2.43,.12,shine);
          p(0,1.34,.43,.09,2.49,.09,brass);
          for (const edge of [-1,1]) {
            p(edge*1.29,1.46,.41,.16,2.91,.25,cream);
            p(edge*.19,1.16,.46,.065,.46,.09,brass);
            p(edge*1.94,2.04,.49,.28,1.08,.22,board);
            p(edge*1.94,2.04,.62,.17,.82,.1,letters);
          }
          p(0,.11,.54,3.54,.22,1.11,cream);
          const canopy = Math.min(w-.8, front ? 11.8 : 8.6);
          p(0,3.07,1,canopy,.24,2.04,trim);
          p(0,3.27,.97,canopy+.15,.16,2.16,cream);
          p(0,2.91,1.91,canopy-.4,.09,.15,letters);
          if (inn) {
            for (let i=-4;i<=4;i++) {
              p(i*canopy/9,2.95,2.01,canopy/9,.36,.08,i%2 ? cream : trim);
            }
          }
        } else if (!back) {
          p(0,2.92,.65,w-1.35,.2,1.35,cream);
          p(0,2.77,1.25,w-1.34,.26,.22,trim);
        }

        for (let level=0;level<floors;level++) {
          const y = lobby+(level+.5)*step;
          const height = tower ? 2.37 : inn ? 1.97 : 1.8;
          p(0,y,.04,w-1.5,height+.17,.12,shade);
          p(0,y,.12,w-1.65,height,.09,glass);
          p(0,y+.28*height,.19,w-1.65,.23*height,.065,shine);
          if (!tower && (level+side)%3 === 0) {
            p(-w/2+.83+pitch*.5,y,.195,pitch-.22,height-.12,.07,'#ffcb87');
          }
          if (!tower) {
            p(0,y-height*.5-.13,.24,w-.92,.2,.56,cream);
            if (inn || club) {
              const lip = inn ? .98 : .65;
              p(0,y-1.14,lip/2,w+.12,.15,lip+.07,trim);
              p(0,y-.53,lip,w+.12,.1,.1,cream);
              for (let i=0;i<=bays;i+=2)
                p((i/bays-.5)*(w-.34),y-.83,lip,.09,.57,.09,cream);
            }
          }
        }

        // The towers have vertical ribs. Lower hotels have paired windows
        // and wraparound sun decks along the horizontal bands.
        for (let i=1;i<bays;i++) {
          const u = (i-bays/2)*pitch;
          const wide = tower || (!inn && i%2===0);
          p(u,(lobby+roof)/2,.19,wide ? .38 : .14,roof-lobby,.36,wide?wall:cream);
          if (tower) p(u,(lobby+roof)/2,.41,.14,roof-lobby+.53,.12,cream);
        }
        for (const end of [-1,1]) {
          p(end*(w/2-.44),(lobby+roof)/2,.2,.61,roof-lobby,.5,wall);
        }

        if (front && !low && !inn) {
          const fin = tower ? 4.3 : 3.5;
          const top = roof+(tower ? 2.15 : 1.45);
          p(0,(top+3.35)/2,.45,fin,top-3.35,1.15,wall);
          p(0,(top+3.63)/2,1.04,fin-.48,top-3.63,.09,trim);
          for (const n of [-1,0,1]) {
            const cap = top+(n===0 ? .85 : .33);
            p(n*.54,(cap+4.18)/2,1.16,.24,cap-4.18,.26,cream);
          }
          for (const edge of [-1,1]) {
            for (let i=0;i<3;i++) {
              const cap = top-.79-i*.36;
              p(edge*(fin/2+.18+i*.33),(cap+lobby)/2,.8-i*.11,
                .34,cap-lobby,.28,i===1 ? trim : cream);
            }
          }
        } else if (front && inn) {
          const u = w*.37;
          p(u,(roof+5.6)/2,.67,2.48,roof-1.9,1.26,wall);
          p(u,(roof+5.4)/2,1.34,1.65,roof-2.4,.12,trim);
          for (const k of [0,1,2]) {
            p(u,roof+.43+k*.37,1.46,2-k*.2,.16,.16,cream);
          }
        }
        if (named) {
          const high = front && !low && !inn;
          const y = high ? roof-.75 : 4.35;
          const size = Math.min(w-1.2,Math.max(6.3,name.length*(high?1.32:1.03)+1.4));
          const h = high ? 2.44 : 1.58, offset = high ? 1.5 : .92;
          p(0,y,offset,size+.29,h+.28,.33,cream);
          p(0,y,offset+.19,size,h,.11,board);
          lettering(y,offset+.30,size-.15,h-.12);
        }
      }

      // Cornice, roof well and plant. Leave a setback for the alley-facing
      // sides of paired shops so their cornices never touch.
      slab(roof+.06,width+.58,.32,depth+.58,trim);
      slab(roof+.32,width+.85,.22,depth+.85,cream);
      slab(roof+.44,width-.62,.1,depth-.62,'#988d9b');
      if (tower) {
        slab(roof+1.62,width*.72,2.46,depth*.71,wall);
        slab(roof+2.48,width*.74,.48,depth*.73,glass);
        slab(roof+2.9,width*.77,.23,depth*.77,cream);
        slab(roof+3.65,width*.42,1.65,depth*.45,trim);
        slab(roof+4.5,width*.45,.17,depth*.47,cream);
        slab(roof+5.22,.21,1.49,.21,shade);
        slab(roof+5.99,.34,.27,.34,'#ff674c');
      } else {
        slab(roof+1.03,low?5.5:8,1.13,low?3:5,wall);
        slab(roof+1.68,low?5.8:8.34,.18,low?3.2:5.32,cream);
        const {panel:p} = face(0);
        for (const u of [-1.4,1.4]) {
          p(u,roof+1.99,-depth/2,1.9,.46,1.55,shade);
          p(u,roof+2.26,-depth/2,1.74,.08,1.38,'#c2c9c8');
        }
        if (club) {
          for (const k of [0,1,2]) {
            p(0,roof+.69+k*.33,-.85,11-k*2,.42,2.25,k===1?trim:wall);
          }
        }
      }
    }

    // Street-facing signs on prominent corners have a second reading from
    // the cross street. The two parks are deliberately left empty.
    function hotel(i,j,turn,levels,style,palette,name,second) {
      building(i*22.5,j*22.5,turn,22.6,21.6,levels,style,palette,name,second);
    }
    function pair(i,j,turn,a,b) {
      const [dx,dz] = directions[turn];
      [a,b].forEach(([palette,name,levels],k)=>{
        const offset = k===0 ? 6.3 : -6.3;
        building(i*22.5+dx*offset,j*22.5+dz*offset,(turn+k*2)%4,
          22.4,10.25,levels,'inn',palette,name);
      });
    }

    hotel(-3,-3,0,6,'tower','sky','ATLANTIC');
    hotel(-1,-3,1,6,'tower','coral','MIRAGE',3);
    hotel( 1,-3,0,4,'club','pearl','PALOMA',3);
    pair(  3,-3,0,['honey','GOLD COAST',2],['lagoon','MARINA',1]);
    hotel(-1,-1,1,5,'tower','lilac','ECLIPSE',3);
    hotel( 1,-1,3,3,'club','honey','COPA',1);
    hotel( 3,-1,2,2,'inn','shell','BREEZE');
    pair( -3, 1,1,['pearl','SURF CLUB',1],['coral','GELATO',2]);
    hotel(-1, 1,1,3,'club','lime','OASIS',3);
    hotel( 3, 1,3,3,'inn','sky','RIVIERA');
    hotel(-3, 3,2,2,'inn','honey','SAND BAR');
    hotel(-1, 3,1,3,'club','shell','FLAMINGO',3);
    hotel( 1, 3,3,4,'club','lagoon','CABANA',1);
    pair(  3, 3,2,['lilac','SODA POP',1],['lime','CITRUS',2]);
  };
})();
