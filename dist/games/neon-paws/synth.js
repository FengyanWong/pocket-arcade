// Original real-time score. All times are expressed on a single audio clock.
(() => {
  'use strict';
  const freq=n=>440*2**((n-69)/12);
  class Synth {
    constructor(){
      this.context=null;
      this.muted=false;
      this.position=0;
      this.running=false;
    }
    setup(){
      if(this.context||!window.AudioContext)return;
      try{
        const c=this.context=new AudioContext({latencyHint:'interactive'});
        this.out=c.createGain();
        this.out.gain.value=this.muted?0:.72;
        this.out.connect(c.destination);
        const b=this.noise=c.createBuffer(1,Math.ceil(c.sampleRate*.25),c.sampleRate);
        const a=b.getChannelData(0);
        let seed=142;
        for(let i=0;i<a.length;i++){
          seed=Math.imul(seed,1664525)+1013904223|0;
          a[i]=seed/2147483648;
        }
      }catch{this.context=null;}
    }
    mute(on){
      this.muted=on;
      if(this.context)this.out.gain.setTargetAtTime(on?0:.72,this.context.currentTime,.01);
    }
    now(){
      return this.usingAudio?this.context.currentTime:performance.now()/1000;
    }
    time(){
      return this.running?Math.max(this.position,this.now()-this.origin):this.position;
    }
    start(track,position=0){
      this.stop();
      this.setup();
      this.track=track;
      this.position=position;
      this.running=true;
      this.usingAudio=!!this.context;
      this.origin=this.now()+.09-position;
      if(!this.context)return;
      const c=this.context;
      this.bus=c.createGain();
      this.bus.connect(this.out);
      this.cursor=track.events.findIndex(e=>e.time>=position-.003);
      if(this.cursor<0)this.cursor=track.events.length;
      this.lastClock=c.currentTime;
      this.lastMove=performance.now();
      this.schedule();
      this.timer=setInterval(()=>this.schedule(),75);
      if(c.state!=='running'){
        const bus=this.bus;
        c.resume().catch(()=>{ if(bus===this.bus)this.silentClock(); });
      }
    }
    silentClock(){
      if(!this.running||!this.usingAudio)return;
      const elapsed=this.time();
      clearInterval(this.timer);
      this.bus.disconnect();
      this.usingAudio=false;
      this.origin=this.now()-elapsed;
    }
    stop(){
      if(!this.running)return this.position;
      this.position=this.time();
      this.running=false;
      clearInterval(this.timer);
      const bus=this.bus;
      this.bus=null;
      if(bus){
        bus.gain.setTargetAtTime(0,this.context.currentTime,.008);
        setTimeout(()=>bus.disconnect(),60);
      }
      return this.position;
    }
    schedule(){
      // A missing audio device can leave a "running" context with a
      // stationary clock. Fall back without skipping any unplayed notes.
      const clock=this.context.currentTime;
      if(clock!==this.lastClock){
        this.lastClock=clock;
        this.lastMove=performance.now();
      }else if(performance.now()-this.lastMove>420){
        this.silentClock();
        return;
      }
      const limit=this.time()+.48;
      const events=this.track.events;
      while(this.cursor<events.length&&events[this.cursor].time<=limit){
        const event=events[this.cursor++];
        const at=this.origin+event.time;
        if(at>=this.now()-.02)this.playEvent(event,Math.max(at,this.now()));
      }
    }
    voice(at,f,type,vol,len,attack=.009,endFreq=0){
      const c=this.context,o=c.createOscillator(),g=c.createGain();
      o.type=type;
      o.frequency.setValueAtTime(f,at);
      if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,at+len*.6);
      g.gain.setValueAtTime(.0001,at);
      g.gain.exponentialRampToValueAtTime(vol,at+attack);
      g.gain.exponentialRampToValueAtTime(.0001,at+len);
      o.connect(g).connect(this.bus);
      o.start(at);o.stop(at+len+.02);
    }
    hiss(at,cutoff,len,volume){
      const c=this.context,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
      s.buffer=this.noise;
      f.type='highpass';f.frequency.value=cutoff;
      g.gain.setValueAtTime(volume,at);
      g.gain.exponentialRampToValueAtTime(.0001,at+len);
      s.connect(f).connect(g).connect(this.bus);
      s.start(at);s.stop(at+len+.01);
    }
    playEvent(e,t){
      if(e.count){
        this.voice(t,e.count===1?1174:784,'sine',.2,.14,.003);
        this.hiss(t,3200,.08,.09);
        return;
      }
      const {slot:k,bar,track:i,chord}=e,b=this.track.beat;
      // Kick, backbeat, hats and a short tom fill at the end of each phrase.
      if(k===0||k===4||(i>0&&(k===3||k===6))){
        this.voice(t,147,'sine',.49,.24,.002,42);
        this.hiss(t,4600,.029,.085);
      }
      if(k===2||k===6){
        this.hiss(t,1200,.18,.235);
        this.voice(t,224,'triangle',.14,.132,.002,142);
      }
      if(k%2||i===2)this.hiss(t,6700,(k===7&&bar%2)?.15:.059,k%2?.10:.056);
      if(bar%4===3&&k>=6)this.voice(t,160-(k-6)*35,'triangle',.17,.16,.005,83);
      if([0,3,4,6].includes(k)){
        const bass=chord[0]-12+(k===6?7:k===3?12:0);
        this.voice(t,freq(bass),'triangle',.235,b*.95);
        this.voice(t,freq(bass),'sine',.16,b*.83);
      }
      if(k===0||k===5)chord.forEach((p,j)=>{
        this.voice(t+j*.012,freq(p+12),'sine',.049,k?b*1.5:b*3.5,.05);
      });
      if(e.pitch){
        const f=freq(e.pitch);
        this.voice(t,f,i===0?'sine':'triangle',.234,b*1.15,.005);
        this.voice(t,f*2.005,'sine',.082,b*.45,.005);
        this.voice(t+b*.75,f,'sine',.035,b*.67);
      }
    }
    sparkle(lane){
      if(!this.running||!this.usingAudio||this.muted)return;
      this.voice(this.now(),freq([84,88,91,96][lane]),'sine',.052,.105,.003);
    }
  }
  window.Synth=Synth;
})();
