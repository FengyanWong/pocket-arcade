(function (scope) {
  'use strict';
  // Each row is a bar of eighth notes. Numbers are pad indices.
  const songs=[
    {
      name:'Peach Soda',bpm:92,level:'Easy',color:'#ffab80',
      bars:[
        '0-1-2-3-','2-1-0---','1-1-3-2-','1---0---',
        '0-2-1-3-','2-2-1---','0-1-2-1-','3---2---',
        '3-2-1-0-','1-2-3---','0-2-0-2-','1---3---',
        '0-1-2-3-','2-1-0-1-','2-3-1-2-','0-------'
      ],
      chords:[0,1,2,3,0,1,2,3,4,5,2,3,0,1,3,0],
      harmony:[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,53,59],[50,57,60,65],[40,47,50,55]]
    },
    {
      name:'Velvet Metro',bpm:112,level:'Medium',color:'#50e4e2',
      bars:[
        '0-12--3-','2-1-0-12','3-2--10-','1--23---',
        '0-2-1-23','2--10-2-','1-23--1-','0-2-3---',
        '3-21-0-1','2-32--0-','1-02-3-2','1-2-0---',
        '0-12--3-','2-1-0-12','3-21-2-1','0---3---'
      ],
      chords:[0,1,2,3,0,1,2,3,2,4,5,3,0,1,2,0],
      harmony:[[45,52,55,60],[43,50,55,59],[41,48,52,57],[40,47,50,56],[48,55,59,64],[50,57,60,65]]
    },
    {
      name:'Laser Rush',bpm:138,level:'Hard',color:'#ff6aad',
      bars:[
        '0123-21-','0-123-21','3021-32-','10-21-0-',
        '0213-120','32-1-023','1021-320','1-2-3-2-',
        '3210-12-','3-120-31','2013-21-','02-13-2-',
        '0123-210','3-213-10','20312013','2-1-0---'
      ],
      chords:[0,1,2,3,0,1,2,4,5,2,0,3,1,2,4,0],
      harmony:[[50,57,60,65],[46,53,57,62],[41,48,53,57],[48,55,60,64],[45,52,55,61],[43,50,53,58]]
    }
  ];
  const perfect=.065, windowSize=.15;
  function chart(index,practice=false){
    if(!Number.isInteger(index)||!songs[index])throw new RangeError('Unknown track');
    const song=songs[index],bpm=song.bpm*(practice?.75:1);
    const beat=60/bpm,lead=4*beat,events=[],notes=[];
    for(let tick=-8;tick<song.bars.length*8;tick++){
      const time=(tick+8)*beat/2;
      if(tick<0){
        if(tick%2===0)events.push({time,count:-tick/2});
        continue;
      }
      const bar=Math.floor(tick/8),slot=tick%8;
      const chord=song.harmony[song.chords[bar]];
      const pad=song.bars[bar][slot];
      const event={time,bar,slot,chord,track:index};
      if(pad!=='-'){
        const lane=Number(pad);
        // A pad always sounds the corresponding ascending chord tone.
        event.pitch=chord[lane]+12;
        notes.push({lane,time,bar,pitch:event.pitch});
      }
      events.push(event);
    }
    return {index,practice,bpm,beat,lead,events,notes,duration:lead+(song.bars.length*4+1)*beat};
  }
  function create(index,practice=false){
    const track=chart(index,practice);
    return {track,judged:Array(track.notes.length).fill(null),time:0,done:false,
      streak:0,best:0,score:0,perfect:0,good:0,miss:0,extra:0,first:0,late:new Set()};
  }
  function judge(state,index,result){
    state.judged[index]=result;
    state[result]++;
    if(result==='miss')state.streak=0;
    else{
      state.streak++;
      state.best=Math.max(state.best,state.streak);
      state.score+=(result==='perfect'?100:60)+Math.min(25,state.streak-1)*2;
    }
    while(state.first<state.judged.length&&state.judged[state.first])state.first++;
  }
  function advance(state,time){
    if(state.done||!Number.isFinite(time)||time<state.time)return 0;
    state.time=Math.min(time,state.track.duration);
    const notes=state.track.notes;
    let missed=0;
    while(state.first<notes.length&&notes[state.first].time+windowSize<time-1e-8){
      judge(state,state.first,'miss');missed++;
    }
    state.done=time>=state.track.duration;
    return missed;
  }
  function tap(state,lane,time){
    if(state.done||!Number.isFinite(time)||time<0||!Number.isInteger(lane)||lane<0||lane>3)return null;
    time=Math.max(time,state.time);
    advance(state,time);
    if(state.done)return null;
    const notes=state.track.notes;
    let chosen=-1,offset=Infinity;
    for(let i=state.first;i<notes.length&&notes[i].time<=time+windowSize+1e-8;i++){
      const delta=time-notes[i].time;
      if(!state.judged[i]&&notes[i].lane===lane&&Math.abs(delta)<Math.abs(offset)){
        chosen=i;
        offset=delta;
      }
    }
    if(chosen<0){
      if(time<notes[0].time-windowSize||time>notes.at(-1).time+windowSize||state.first===notes.length)return null;
      // Forgive the first near-late attempt on an already missed note.
      for(let i=state.first-1;i>=0&&time-notes[i].time<=.24;i--){
        if(notes[i].lane===lane&&state.judged[i]==='miss'&&!state.late.has(i)){
          state.late.add(i);
          return null;
        }
      }
      state.streak=0;state.extra++;
      state.score=Math.max(0,state.score-30);
      return {result:'extra'};
    }
    const result=Math.abs(offset)<=perfect+1e-8?'perfect':'good';
    judge(state,chosen,result);
    return {result,index:chosen,offset};
  }
  function accuracy(s){
    const n=s.perfect+s.good+s.miss+s.extra;
    return n?Math.round((s.perfect+.65*s.good)/n*100):0;
  }
  function grade(s) {
    const n=accuracy(s);
    return n>=95?'S':n>=85?'A':n>=70?'B':n>=50?'C':'D';
  }
  const api={songs,chart,create,tap,advance,accuracy,grade,perfect,windowSize};
  scope.Rhythm=api;
  if(typeof module!=='undefined')module.exports=api;
})(globalThis);
