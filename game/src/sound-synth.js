// AETHERFALL DUEL — synthesized WebAudio SFX + ambient pad. No audio files.
AE.Sound = {
  ctx:null, enabled:true, ambientOn:false,
  ensure(){ if(!this.ctx){ try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
    if(this.ctx&&this.ctx.state==='suspended') this.ctx.resume(); return this.ctx; },
  tone(freq,dur,type,vol,slideTo,delay){
    if(!this.enabled) return; const ctx=this.ensure(); if(!ctx) return;
    const t0=ctx.currentTime+(delay||0);
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t0);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo),t0+dur);
    g.gain.setValueAtTime(vol||0.12,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0+dur+0.02);
  },
  noise(dur,vol,delay){
    if(!this.enabled) return; const ctx=this.ensure(); if(!ctx) return;
    const t0=ctx.currentTime+(delay||0); const len=Math.floor(ctx.sampleRate*dur);
    const buf=ctx.createBuffer(1,len,ctx.sampleRate); const d=buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
    const src=ctx.createBufferSource(); src.buffer=buf;
    const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=900;
    const g=ctx.createGain(); g.gain.value=vol||0.15;
    src.connect(f).connect(g).connect(ctx.destination); src.start(t0);
  },
  play(name){
    if(!this.enabled) return;
    if(name==='draw'){ this.tone(660,0.09,'triangle',0.06,880); }
    else if(name==='play'){ this.tone(220,0.16,'triangle',0.14,440); this.noise(0.08,0.05); }
    else if(name==='spell'){ [523,659,784,1046].forEach((f,i)=>this.tone(f,0.18,'sine',0.09,null,i*0.06)); }
    else if(name==='attack'){ this.noise(0.14,0.16); this.tone(160,0.16,'sawtooth',0.07,70); }
    else if(name==='hit'){ this.tone(110,0.2,'square',0.1,55); this.noise(0.1,0.12); }
    else if(name==='death'){ this.tone(392,0.35,'triangle',0.1,98); }
    else if(name==='heal'){ [440,554,659].forEach((f,i)=>this.tone(f,0.22,'sine',0.07,null,i*0.07)); }
    else if(name==='power'){ this.tone(330,0.3,'sine',0.1,990); }
    else if(name==='turn'){ this.tone(587,0.12,'triangle',0.08); this.tone(880,0.14,'triangle',0.08,null,0.09); }
    else if(name==='select'){ this.tone(740,0.06,'triangle',0.05); }
    else if(name==='error'){ this.tone(185,0.16,'square',0.06,147); }
    else if(name==='win'){ [523,659,784,1046,1318].forEach((f,i)=>this.tone(f,0.4,'triangle',0.12,null,i*0.13)); }
    else if(name==='lose'){ [392,330,262,196].forEach((f,i)=>this.tone(f,0.45,'triangle',0.11,null,i*0.17)); }
  },
  ambient(){
    if(this.ambientOn||!this.enabled) return; const ctx=this.ensure(); if(!ctx) return;
    this.ambientOn=true;
    const chords=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]];
    let step=0;
    const loop=()=>{ if(!this.enabled){ this.ambientOn=false; return; }
      chords[step%4].forEach(f=>this.tone(f,3.8,'sine',0.022));
      step++; this._ambTimer=setTimeout(loop,3600); };
    loop();
  },
  stopAmbient(){ this.ambientOn=false; if(this._ambTimer)clearTimeout(this._ambTimer); },
};
