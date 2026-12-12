(() => {
  'use strict';
  const G = Grove, $ = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const key = 'glowcap-grove.v1';
  const day = () => new Date().toISOString().slice(0,10);
  const dirs = {U:'up',R:'right',D:'down',L:'left'};
  const symbols = {
    undo:'M9 4l-6 6 6 6M3 10h11a6 6 0 0 1 6 6v3',
    reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
    moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6',
    right:'M9 5l7 7-7 7',
    hint:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm1 4h4',
    off:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
    on:'M3 9h4l5-5v16l-5-5H3ZM15 8q4 4 0 8M18 5q7 7 0 14'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+symbols[name]+'"/></svg>';
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
  const sprig = '<svg aria-hidden="true" viewBox="0 0 50 50"><path fill="#36736d" d="M26 41Q4 39 5 22q15 1 21 19M24 39q-6-21 8-32 7 14-8 32M29 42q2-14 17-17-2 14-17 17"/><path d="M26 40l1-19m2 21 11-12M22 39 11 28" stroke="#86d39d" stroke-width="1.4"/><circle cx="13" cy="12" r="3" fill="#f6b4bd"/><circle cx="5" cy="15" r="1.7" fill="#fff0a1"/></svg>';
  const sound = $('sound');
  let data = {last:0,trail:0,paths:{},stars:{},daily:day(),sound:false};
  let context, state, index, highlighted=null, gesture=null, usedHint=false, quietClickUntil=0;
  const valid = i => Number.isInteger(i) && i>=0 && i<G.levels.length;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && saved.paths && saved.stars) {
      data.sound = saved.sound===true;
      if (valid(saved.trail)) data.trail=saved.trail;
      if (valid(saved.last) || saved.last==='daily') data.last=saved.last;
      for (const id of [...G.names.keys(),'daily']) {
        if (id==='daily' && saved.daily!==day()) continue;
        if ([1,2].includes(saved.stars[id])) data.stars[id]=saved.stars[id];
        const record=saved.paths[id];
        if (Array.isArray(record?.path) && record.path.length<=36) data.paths[id]=record;
      }
    }
  } catch { /* Storage is optional. */ }

  function persist() {
    data.paths[index]={path:state.path.slice(),hint:usedHint};
    try { localStorage.setItem(key,JSON.stringify(data)); } catch { /* Session-only play. */ }
  }
  function melody(...notes) {
    if (!data.sound || !window.AudioContext) return;
    try {
      context ||= new AudioContext();
      if (context.state==='suspended') context.resume().catch(()=>{});
      notes.forEach((n,i)=>{
        const wave=context.createOscillator(), gain=context.createGain();
        const t=context.currentTime+i*.105;
        wave.frequency.value=n;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(.07,t+.018);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.55);
        wave.connect(gain).connect(context.destination);
        wave.start(t);
        wave.stop(t+.57);
      });
    } catch { /* The puzzles work without sound. */ }
  }
  function drawSound() {
    sound.setAttribute('aria-pressed',data.sound);
    sound.innerHTML=icon(data.sound?'on':'off');
  }
  sound.onclick=()=>{
    data.sound=!data.sound;
    drawSound();
    melody(523,659);
    persist();
  };
  function tell(msg,kind='') {
    $('message').textContent=msg;
    $('message').className=kind;
  }
  function instruction() {
    const b=state.board, arrow=b.arrows[state.path.at(-1)];
    if (G.won(state)) return tell('All the glowcaps are alight.','notice');
    if (!G.options(state).length) return tell('Dead end. Undo a step or ask for a hint.','error');
    if (arrow) return tell('Follow the arrow '+dirs[arrow]+'.','notice');
    if (state.path.length===b.cells.length-1) return tell('Fly to the moonflower to finish.','notice');
    if (state.path.length===1) return tell('Tap a neighbour, drag from the firefly or use the arrow keys.');
    tell('Move one space at a time. Retrace your last step to undo.');
  }
  function center(id) {
    const n=state.board.n;
    return (id%n*100+50)+','+(Math.floor(id/n)*100+50);
  }
  function layout() {
    const b=state.board, size=100*b.n;
    $('ways').setAttribute('viewBox','0 0 '+size+' '+size);
    const links=[];
    $('tiles').replaceChildren();
    $('tiles').style.setProperty('--n',b.n);
    for (let i=0;i<b.n*b.n;i++) {
      if (!b.edges[i]) {
        const space=document.createElement('div');
        space.className='space';
        if ((i*7+Math.floor(i/b.n))%5<3) {
          space.innerHTML=sprig;
          space.firstChild.style.transform='rotate('+((i*31)%49-24)+'deg)';
        }
        $('tiles').append(space);
        continue;
      }
      for (const j of Object.values(b.edges[i])) {
        if (j>i) links.push('M'+center(i)+' L'+center(j));
      }
      const cell=document.createElement('button');
      cell.id='cap-'+i;
      cell.className='cell';
      cell.dataset.cell=i;
      cell.innerHTML='<img alt="" draggable="false">';
      if (b.dew.includes(i)) cell.innerHTML+='<span class="token">'+(b.dew.indexOf(i)+1)+'</span>';
      if (b.arrows[i]) {
        const angle='URDL'.indexOf(b.arrows[i])*90;
        cell.innerHTML+='<span class="token wind"><svg viewBox="0 0 24 24" style="transform:rotate('+angle+'deg)"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></span>';
      }
      cell.onclick=e=>{
        if (e.detail && performance.now()<quietClickUntil) return;
        step(i);
      };
      $('tiles').append(cell);
    }
    $('ways').innerHTML='<path d="'+links.join(' ')+'" stroke="#777aa7" stroke-width="3.5" stroke-dasharray="1 9" stroke-linecap="round"/>'+
      '<polyline id="shine" stroke="#ffbb4190" stroke-width="14" stroke-linejoin="round" fill="none"/>'+
      '<polyline id="line" stroke="#ffe995" stroke-width="6" stroke-linejoin="round" fill="none"/>';
  }
  function render() {
    const {board:b,path:p}=state;
    const positions=p.map(center).join(' ');
    for (const id of ['shine','line']) $(id).setAttribute('points',positions);
    const available=G.options(state);
    for (const i of b.cells) {
      const tile=$('cap-'+i), here=i===p.at(-1), flower=i===b.end, lit=p.includes(i);
      tile.className=['cell',here?'here':'',flower?'flower':'',lit?'lit':'',
        available.includes(i)?'available':'',highlighted===i?'target':''].filter(Boolean).join(' ');
      const img=tile.firstChild;
      const filename=flower?'flower.svg':here?'firefly.svg':lit?'lit.svg':'cap.svg';
      if (img.getAttribute('src')!==filename) {
        img.src=filename;
        tile.classList.add('changed');
      }
      const desc=[flower?'Moonflower':here?'Firefly':lit?'Lit mushroom':'Mushroom',
        'row '+(Math.floor(i/b.n)+1),'column '+(i%b.n+1)];
      if (b.dew.includes(i)) desc.push('dewdrop '+(b.dew.indexOf(i)+1));
      if (b.arrows[i]) desc.push('exit '+dirs[b.arrows[i]]);
      if (available.includes(i)) desc.push('available');
      if (highlighted===i) desc.push('hint');
      tile.setAttribute('aria-label',desc.join(', '));
      tile.tabIndex=(here||i===p.at(-2)||available.includes(i))?0:-1;
    }
    const max=b.cells.length-1, count=Math.min(p.length,max);
    $('count').textContent=count+' / '+max;
    $('glow').style.width=(count/max*100)+'%';
    $('undo').disabled=p.length<=1 || G.won(state);
    $('reset').disabled=p.length<=1 && !usedHint;
    $('hint').disabled=G.won(state);
    const next=b.dew.find(i=>!p.includes(i));
    const reminders=[];
    if (b.dew.length) reminders.push(next===undefined?'All drops collected.':'Collect drops in order. Next up is '+(b.dew.indexOf(next)+1)+'.');
    if (Object.keys(b.arrows).length) reminders.push('Follow the arrows when leaving a cap.');
    $('special').replaceChildren();
    for (const text of reminders) {
      const line=document.createElement('span');
      line.textContent=text;
      $('special').append(line);
    }
    instruction();
  }
  function open(id,fresh=false) {
    gesture=null;
    highlighted=null;
    if (dialog.open) dialog.close();
    if (data.daily!==day()) {
      data.daily=day();
      delete data.paths.daily;
      delete data.stars.daily;
    }
    index=id;
    data.last=id;
    if (valid(id)) data.trail=id;
    const daily=id==='daily';
    const board=daily?G.daily(data.daily):G.trail(id);
    const prior=data.paths[id];
    const old=!fresh && prior && G.restore(board,prior.path);
    state=old && !G.won(old) ? old : G.start(board);
    usedHint=state===old && prior.hint===true;
    $('chapter').textContent=daily?data.daily:'Trail '+String(id+1).padStart(2,'0')+' / '+G.levels.length;
    $('title').textContent=board.title;
    $('dailyLabel').textContent=daily?'Back to trail '+(data.trail+1):'Daily trail'+(data.stars.daily?' · Solved':'');
    layout();
    render();
    persist();
  }
  function undo(steps=1) {
    if (G.won(state)) return;
    let done=0;
    while (done<steps && G.undo(state)) done++;
    if (!done) return;
    highlighted=null;
    melody(294);
    render();
    persist();
  }
  function step(i) {
    if (dialog.open || G.won(state)) return;
    if (highlighted===i && state.path.includes(i)) return undo(state.path.length-1-state.path.indexOf(i));
    const why=G.move(state,i);
    if (why!=='ok' && why!=='back') {
      const errors={far:'Choose a neighbour directly above, below or beside you.',
        early:'Light all the mushrooms before visiting the flower.',lit:'That cap is lit. Retrace your last step to undo.',
        wind:'Leave this cap in the direction of its arrow.',order:'Collect the numbered drops in order.'};
      if (i!==state.path.at(-1)) tell(errors[why] || 'Choose another mushroom.','error');
      return;
    }
    highlighted=null;
    const win=G.won(state);
    if (win) {
      gesture=null;
      data.stars[index]=Math.max(data.stars[index]||0,usedHint?1:2);
      melody(523,659,784,1046,1318);
    } else if (why==='back') melody(294);
    else melody([392,440,523,587,659,784,880,988][(state.path.length-2)%8]);
    render();
    persist();
    if (win) complete();
  }
  function hint() {
    const suggestion=G.hint(state);
    if (!suggestion) return;
    usedHint=true;
    highlighted=suggestion.cell;
    render();
    const n=suggestion.back;
    if (n) tell('Tap the ring to rewind '+n+(n===1?' step.':' steps.'),'notice');
    else {
      const dir=Object.entries(state.board.edges[state.path.at(-1)]).find(([,v])=>v===highlighted)[0];
      tell('Move '+dirs[dir]+' to the highlighted spot.','notice');
    }
    persist();
  }
  $('undo').onclick=()=>undo();
  $('reset').onclick=()=>open(index,true);
  $('hint').onclick=hint;
  $('daily').onclick=()=>open(index==='daily'?data.trail:'daily');

  // Snap a pointer stroke to cell centres. Interpolate fast straight strokes
  // so a skipped pointer event cannot jump over an unlit neighbour.
  const board=$('board');
  board.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || G.won(state)) return;
    const button=e.target.closest('[data-cell]');
    if (!button) return;
    quietClickUntil=0;
    gesture={id:e.pointerId,start:Number(button.dataset.cell),x:e.clientX,y:e.clientY,
      rect:board.getBoundingClientRect(),drag:false};
  });
  board.addEventListener('pointermove',e=>{
    const g=gesture;
    if (!g || e.pointerId!==g.id || dialog.open) return;
    if (!g.drag) {
      if (Math.hypot(e.clientX-g.x,e.clientY-g.y)<8) return;
      if (g.start!==state.path.at(-1) && G.rule(state,g.start)!=='ok') return;
      board.setPointerCapture(e.pointerId);
      g.drag=true;
      if (g.start!==state.path.at(-1)) step(g.start);
    }
    const n=state.board.n, size=g.rect.width/n;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    const samples=Math.ceil(Math.hypot(dx,dy)/(size*.3));
    for (let i=1;i<=samples && gesture;i++) {
      const x=(g.x+dx*i/samples-g.rect.left)/size, y=(g.y+dy*i/samples-g.rect.top)/size;
      if (x<0 || x>=n || y<0 || y>=n || Math.abs(x%1-.5)>.42 || Math.abs(y%1-.5)>.42) continue;
      const cell=Math.floor(y)*n+Math.floor(x);
      if (cell!==state.path.at(-1) && state.board.edges[cell]) step(cell);
    }
    g.x=e.clientX;
    g.y=e.clientY;
  });
  function endStroke(e) {
    if (gesture?.id!==e.pointerId) return;
    if (gesture.drag) quietClickUntil=performance.now()+180;
    gesture=null;
  }
  window.addEventListener('pointerup',endStroke);
  window.addEventListener('pointercancel',endStroke);

  function show(title,content,style='') {
    gesture=null;
    $('panel').className=style;
    $('panel').innerHTML='<h2 id="panelTitle">'+title+'</h2>'+content;
    if (!dialog.open) dialog.showModal();
    $('panel').querySelector('.primary')?.focus({preventScroll:true});
  }
  function button(label,fn,primary=false) {
    const btn=document.createElement('button');
    btn.textContent=label;
    if (primary) btn.className='primary';
    btn.onclick=fn;
    return btn;
  }
  function trailMap() {
    const count=G.names.filter((_,i)=>data.stars[i]).length;
    show('Trail map','<p>'+count+' of 18 solved. Golden tiles mark completed trails.</p><div class="levels"></div><div class="mapfoot"></div>');
    const list=$('panel').querySelector('.levels');
    G.names.forEach((name,i)=>{
      const btn=button(String(i+1),()=>open(i));
      btn.className=[i===index?'selected':'',data.stars[i]?'solved':''].join(' ');
      const desc='Trail '+(i+1)+', '+name+(data.stars[i]===2?', solved without hints':data.stars[i]?', solved':'');
      btn.setAttribute('aria-label',desc);
      btn.title=desc;
      list.append(btn);
    });
    $('panel').querySelector('.mapfoot').append(button('Daily trail',()=>open('daily')),button('Back',()=>dialog.close(),true));
    (list.querySelector('.selected')||list.firstChild).focus({preventScroll:true});
  }
  function complete() {
    const last=index===G.levels.length-1, daily=index==='daily';
    const count=G.names.filter((_,i)=>data.stars[i]).length;
    const next=G.names.findIndex((_,i)=>!data.stars[i]);
    show(count===G.levels.length&&!daily?'Grove complete!':daily?'Daily glow!':'Trail complete!',
      '<img src="flower.svg" alt=""><p><b>'+state.board.title+'</b> · '+(state.board.cells.length-1)+' caps lit'+
      (usedHint?'':' without hints')+'</p><p>'+count+' of 18 woodland trails solved.</p>','success');
    const advance=daily?data.trail:last?next:index+1;
    $('panel').append(button(advance<0?'Trail map':daily?'Return to the grove':last?'First unsolved trail':'Next trail',
      ()=>advance<0?trailMap():open(advance),true),button('Play again',()=>open(index,true)));
    $('panel').querySelector('.primary').focus({preventScroll:true});
  }
  function help() {
    show('How to play','<p>Start at the firefly. Visit each mushroom once and end on the white moonflower. Move one space up, down, left or right.</p>'+
      '<p>Tap an adjacent mushroom, drag a path or use the arrow keys. Move back one step to undo.</p>'+
      '<p>From trail 7, collect the drops in order from 1 to 3. From trail 13, leave each arrow cap in the direction shown.</p>'+
      '<p><b>Z</b> undoes a step, <b>R</b> restarts, and <b>H</b> highlights a move or the place to rewind to. The daily trail changes at midnight UTC.</p>');
    const ok=button('Got it',()=>dialog.close(),true);
    $('panel').append(ok);
    ok.focus();
  }
  $('map').onclick=trailMap;
  $('help').onclick=help;
  dialog.oncancel=e=>{
    if (G.won(state)) {
      e.preventDefault();
      if ($('panel').classList.contains('success')) trailMap();
      else complete();
    }
  };
  dialog.addEventListener('close',()=>{
    if (G.won(state)) complete();
  });
  document.addEventListener('keydown',e=>{
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const dir={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R'}[e.key];
    if (dir) step(state.board.edges[state.path.at(-1)][dir]);
    else if (e.key.toLowerCase()==='z') undo();
    else if (e.key.toLowerCase()==='h') hint();
    else if (e.key.toLowerCase()==='r') open(index,true);
    else if (e.key==='?') help();
    else return;
    e.preventDefault();
  });
  drawSound();
  open(data.last);
})();
