export class AmbientAudio {
  constructor(){
    this.context=null;
    this.master=null;
    this.nodes=[];
    this.enabled=true;
    this.started=false;
  }

  start(){
    if(!this.enabled)return;
    if(this.started){
      if(this.context&&this.context.state==="suspended"){
        this.context.resume().catch(error=>console.warn("Audio resume unavailable:",error));
      }
      return;
    }
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    try{
      this.context=new Context();
      this.master=this.context.createGain();
      this.master.gain.value=.075;
      this.master.connect(this.context.destination);
      const now=this.context.currentTime;
      const notes=[110,164.81,220];
      notes.forEach((frequency,index)=>{
        const osc=this.context.createOscillator();
        const gain=this.context.createGain();
        const filter=this.context.createBiquadFilter();
        osc.type=index===1?"triangle":"sine";
        osc.frequency.value=frequency;
        filter.type="lowpass";
        filter.frequency.value=560;
        gain.gain.value=[.075,.035,.018][index];
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        osc.start(now);
        this.nodes.push({osc,gain,filter});
      });
      const lfo=this.context.createOscillator();
      const lfoGain=this.context.createGain();
      lfo.frequency.value=.055;
      lfoGain.gain.value=.012;
      lfo.connect(lfoGain);
      lfoGain.connect(this.master.gain);
      lfo.start(now);
      this.nodes.push({osc:lfo,gain:lfoGain});
      this.started=true;
      if(this.context.state==="suspended"){
        this.context.resume().catch(error=>console.warn("Audio resume unavailable:",error));
      }
    }catch(error){
      console.warn("Ambient audio could not start:",error);
      this.context=null;
      this.master=null;
      this.started=false;
    }
  }

  setEnabled(value){
    this.enabled=!!value;
    if(!this.master||!this.context)return;
    this.master.gain.setTargetAtTime(this.enabled?.075:0,this.context.currentTime,.2);
    if(this.enabled&&this.context.state==="suspended"){
      this.context.resume().catch(error=>console.warn("Audio resume unavailable:",error));
    }
  }

  playTone(frequency=440,duration=.13){
    if(!this.context||!this.master||!this.enabled||this.context.state!=="running")return;
    const now=this.context.currentTime;
    const osc=this.context.createOscillator();
    const gain=this.context.createGain();
    osc.type="sine";
    osc.frequency.value=frequency;
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(.035,now+.02);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now+duration+.025);
  }
}
