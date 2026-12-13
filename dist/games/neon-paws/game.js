(() => {
  'use strict';
  const R=Rhythm, audio=new Synth(), $=id=>document.getElementById(id);
  const pads=[...document.querySelectorAll('#pads button')], letters=['d','f','j','k'];
  const modal=$('modal'), key='neon-paws.v1';
  let pref;
  try{pref=JSON.parse(localStorage.getItem(key));}catch{}
  const scores=Array.from({length:R.songs.length*2},(_,i)=>{
    const score=pref?.scores?.[i];
    return Number.isInteger(score)&&score>=0&&score<=R.chart(i%3).notes.length*150?score:0;
  });
  let selected=Number.isInteger(pref?.selected)&&R.songs[pref.selected]?pref.selected:0;
  let practice=pref?.practice===true, muted=pref?.muted===true;
  let run=null, mode='menu', frame=0, resumeAt=0, flashUntil=0, views=[], approach=1.8;
  const padTimers=[];
  const bestIndex=()=>selected+(practice?R.songs.length:0);
  const digits=n=>String(n).padStart(6,'0');
  const mobile=matchMedia('(pointer:coarse)');
  function save(){
    try{localStorage.setItem(key,JSON.stringify({scores,selected,practice,muted}));}catch{}
  }
  function sound(){
    audio.mute(muted);
    $('sound').title=muted?'Turn sound on':'Mute sound';
    $('sound').setAttribute('aria-pressed',!muted);
    $('waves').setAttribute('d',muted?'M17 9l5 6m0-6-5 6':'M17 8q3 4 0 8m3-11q5 7 0 14');
  }
  $('sound').onclick=()=>{muted=!muted;sound();save();};
  document.querySelector('.eq').innerHTML=Array.from({length:28},(_,i)=>'<i style="height:'+(37+i*37%64)+'%;animation-delay:-'+(i*19%51)/100+'s"></i>').join('');
  function note(lane,pos) {
    const n=document.createElement('span');
    n.className='note';n.dataset.lane=lane;
    n.style.left=(lane*25)+'%';n.style.top=pos+'%';
    n.innerHTML='<svg aria-hidden="true"><use href="#paw"/></svg>';
    $('notes').append(n);return n;
  }
  const buttons=R.songs.map((song,i)=>{
    const btn=document.createElement('button');
    btn.className='song';btn.style.setProperty('--accent',song.color);
    btn.innerHTML='<i class="record"></i><span><strong>'+song.name+'</strong><small>'+song.level+' · '+song.bpm+' BPM</small></span>';
    btn.onclick=()=>{selected=i;selection();save();};
    $('songs').append(btn);
    return btn;
  });
  function selection(){
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',selected===i));
    $('practice').setAttribute('aria-pressed',practice);
    $('bestLabel').textContent=practice?'Practice best':'Personal best';
    $('best').textContent=digits(scores[bestIndex()]);
    $('notes').replaceChildren();
    const preview=R.chart(selected).notes;
    for(let i=0;i<6;i++)note(preview[i].lane,91-15.3*i);
    $('how').innerHTML=scores[bestIndex()]&&innerWidth<=930?'Best score · '+digits(scores[bestIndex()]):mobile.matches?
      'Tap the lanes as notes reach the glowing line.':'Hit <b>D F J K</b> as the notes reach the line.';
  }
  $('practice').onclick=()=>{practice=!practice;selection();save();};
  function reset(){
    cancelAnimationFrame(frame);
    audio.stop();
    if(modal.open)modal.close();
    sound();
    $('judgment').textContent=$('count').textContent='';
    flashUntil=0;
    pads.forEach(el=>el.classList.remove('active'));
  }
  function menu(){
    reset();mode='menu';run=null;views=[];
    document.body.classList.remove('playing');
    $('live').hidden=$('pause').hidden=true;
    $('menu').hidden=$('help').hidden=false;
    selection();
  }
  function play(){
    reset();
    run=R.create(selected,practice);
    mode='playing';
    document.body.classList.add('playing');
    $('menu').hidden=$('help').hidden=true;
    $('live').hidden=$('pause').hidden=false;
    $('current').textContent=R.songs[selected].name;
    $('tempo').textContent=(practice?'PRACTICE · ':'')+Number(run.track.bpm.toFixed(1))+' BPM';
    $('legend').innerHTML=mobile.matches?'Tap each lane on the beat':'Hit <b>D F J K</b> on the beat';
    $('notes').replaceChildren();
    approach=run.track.beat*(selected===0?3:3.5);
    views=run.track.notes.map(n=>{const el=note(n.lane,0);el.hidden=true;return el;});
    updateScore();
    audio.start(run.track);
    document.activeElement.blur();
    tick();
  }
  function flash(text,color){
    $('judgment').textContent=text;$('judgment').style.color=color;flashUntil=run.time+.34;
  }
  function updateScore(){
    $('score').textContent=digits(run.score);
    $('combo').textContent=run.streak+'×';
    $('accuracy').textContent=run.first+run.extra?R.accuracy(run)+'%':'–';
  }
  function advance(time){
    if(R.advance(run,time)){
      flash('Miss','#ff77a9');updateScore();
    }
  }
  function tick(){
    if(mode!=='playing')return;
    const time=audio.time(),t=run.track;
    advance(time);
    if(run.done)return finish();
    const left=t.lead-time;
    $('count').textContent=left>0?Math.ceil(left/t.beat):'';
    if(time>=flashUntil)$('judgment').textContent='';
    $('progress').style.width=(100*time/t.duration)+'%';
    // Derive positions from absolute song time, including after a missed frame.
    for(let i=0;i<views.length;i++){
      const dt=t.notes[i].time-time;
      const visible=!run.judged[i]&&dt<=approach+.1;
      const el=views[i];
      if(el.hidden===visible)el.hidden=!visible;
      if(visible)el.style.top=(100*(1-dt/approach))+'%';
    }
    if(!audio.usingAudio&&!muted&&$('sound').getAttribute('aria-pressed')==='true'){
      $('sound').setAttribute('aria-pressed',false);
      $('sound').title='No audio output · playing silently';
      $('waves').setAttribute('d','M17 9l5 6m0-6-5 6');
    }
    frame=requestAnimationFrame(tick);
  }
  function strike(lane){
    if(modal.open)return;
    const el=pads[lane];
    el.classList.add('active');
    clearTimeout(padTimers[lane]);
    padTimers[lane]=setTimeout(()=>el.classList.remove('active'),115);
    if(mode!=='playing')return;
    const time=audio.time();
    advance(time);
    const hit=R.tap(run,lane,time);
    if(!hit)return;
    if(hit.result==='extra')flash('Off beat','#ff9a94');
    else{
      views[hit.index].hidden=true;
      audio.sparkle(lane);
      if(hit.result==='perfect')flash('Perfect!','#ffe582');
      else flash(hit.offset<0?'Good · early':'Good · late','#64fff0');
    }
    updateScore();
  }
  pads.forEach((el,i)=>{
    el.onpointerdown=e=>{if(e.button===0){e.preventDefault();strike(i);}};
    el.onclick=e=>{if(e.detail===0)strike(i);};
  });
  function show(title,body){
    $('title').textContent=title;$('body').innerHTML=body;
    if(!modal.open)modal.showModal();
  }
  function finish(){
    reset();mode='result';
    $('progress').style.width='100%';
    views.forEach(el=>el.hidden=true);updateScore();
    const idx=bestIndex(),record=run.score>scores[idx];
    if(record)scores[idx]=run.score;
    save();$('best').textContent=digits(scores[idx]);
    show('Set complete',
      '<span class="grade">'+R.grade(run)+'</span><p>'+R.songs[selected].name+(practice?' · Practice':'')+
      '<br><b>'+(record?'New best! ':'')+run.score.toLocaleString('en-GB')+' points</b></p>'+
      '<div class="result">'+[['Accuracy',R.accuracy(run)+'%'],['Best combo',run.best+'×'],['Perfect',run.perfect],['Good',run.good],['Missed',run.miss],['Extra taps',run.extra]].map(([name,n])=>'<div>'+name+'<b>'+n+'</b></div>').join('')+'</div>'+
      '<button class="primary" id="retry">Play again</button><button class="secondary" id="back">Choose a track</button>');
    $('retry').onclick=play;$('back').onclick=menu;
  }
  function pause(){
    if(mode!=='playing')return;
    mode='paused';resumeAt=audio.stop();
    cancelAnimationFrame(frame);
    show('Paused','<p>'+R.songs[selected].name+' · '+run.score+' points</p><button class="primary" id="resume">Resume</button><button class="secondary" id="restart">Restart track</button><button class="secondary" id="back">Choose a track</button>');
    $('resume').onclick=resume;$('restart').onclick=play;$('back').onclick=menu;
  }
  function resume(){
    if(mode!=='paused')return;
    modal.close();mode='playing';
    audio.start(run.track,resumeAt);
    document.activeElement.blur();
    tick();
  }
  $('help').onclick=()=>{
    show('How to play','<p>Choose a track and press Play. Count four beats, then hit each paw as it reaches the bright line.</p>'+
      '<p>Tap the matching lane or press <b>D F J K</b> from left to right. <b>Space</b> starts or pauses the music.</p>'+
      '<p>Hit within 65 ms for a <b>Perfect</b> or 150 ms for a <b>Good</b>. A streak adds bonus points. Misses and extra taps break it.</p>'+
      '<p><b>Practice</b> slows the track to 75% speed and keeps a separate high score.</p><button class="primary" id="close">Got it</button>');
    $('close').onclick=()=>modal.close();
  };
  $('pause').onclick=pause;$('play').onclick=play;
  modal.addEventListener('cancel',e=>{
    e.preventDefault();
    if(mode==='paused')resume();
    else if(mode==='result')menu();
    else modal.close();
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==='Space'&&(!modal.open||mode==='paused'&&document.activeElement===$('resume'))){
      e.preventDefault();if(e.repeat)return;
      if(mode==='menu')play();else if(mode==='playing')pause();else if(mode==='paused')resume();
      return;
    }
    if(modal.open||e.repeat)return;
    if(e.key==='Escape'&&mode==='playing'){e.preventDefault();pause();return;}
    const lane=letters.indexOf(e.key.toLowerCase());
    if(lane>=0){e.preventDefault();strike(lane);}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('blur',pause);
  sound();menu();
})();
