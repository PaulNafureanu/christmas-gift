import { useState, useEffect, useRef } from 'react';
import { CHORDS, STRINGS, type Chord } from './chords';
import { playString, strumChord, setAudioEnabled } from './audio';
import { gift } from './config';

const snow=Array.from({length:34},(_,i)=>({left:(i*37.19)%100, size:2+(i*7%5),delay:-(i*1.83)%18, duration:12+(i*13)%18, opacity:.15+(i%5)*.11}));
const stars=Array.from({length:16},(_,i)=>({ angle:i*360/16, distance:45+(i%4)*19, delay:(i%4)*35 }));
function Spark({className=''}:{className?:string}){return <span aria-hidden="true" className={'spark '+className}>✦</span>}
function Snow(){return <div className="snow" aria-hidden="true">{snow.map((f,i)=><i key={i} style={{left:f.left+'%',width:f.size,height:f.size,animationDelay:f.delay+'s',animationDuration:f.duration+'s',opacity:f.opacity}}/>)}</div>}
function Envelope({opening,onOpen}:{opening:boolean;onOpen:()=>void}){return <button className={'envelope-button '+(opening?'opening':'')} onClick={onOpen} aria-label="Deschide cadoul" disabled={opening}>
  <span className="envelope-orbit" aria-hidden="true"><span className="circle"/><Spark className="spark-one"/><Spark className="spark-two"/><Spark className="spark-three"/></span>
  <span className="envelope-body" aria-hidden="true"><span className="letter-preview"><span>Craciun</span><em>fericit!</em><span className="mini-line"/></span><span className="fold-left"/><span className="fold-right"/><span className="fold-bottom"/><span className="flap"/><span className="wax"><span>♪</span></span></span>
  <span className="ribbon-tag" aria-hidden="true">Pentru tine <span>✦</span></span>
  <span className="open-hint">Atinge pentru a deschide</span>
  <span className="burst" aria-hidden="true">{stars.map((s,i)=><span key={i} style={{transform:'rotate('+s.angle+'deg) translateX('+s.distance+'px)',animationDelay:s.delay+'ms'}}>✦</span>)}</span>
</button>}
function Diagram({chord}:{chord:Chord}){
  return <div className="diagram" aria-label={'Diagrama acordului '+chord.label}>
    <div className="fret-labels">{[1,2,3,4].map(f=><span key={f}>{f}</span>)}</div>
    <div className="diagram-board">
      {chord.frets.map((f,i)=><div className="diagram-string" key={i} style={{left:(i/5*100)+'%'}}><span className="diagram-mark">{f<0?'×':f===0?'○':''}</span>{f>0&&<b className="diagram-dot" style={{top:(f-.5)*25+'%'}}>{chord.fingers[i]}</b>}</div>)}
      {[1,2,3,4].map(f=><div className="fret" key={f} style={{top:f*25+'%'}}/>)}
    </div>
    <div className="diagram-labels">{STRINGS.map((s,i)=><span key={i}>{s}</span>)}</div>
  </div>
}
function Guitar(){
  const [chord,setChord]=useState(CHORDS[0]);
  const [playing,setPlaying]=useState<number[]>([]);
  const [heard,setHeard]=useState<string[]>([]);
  const [muted,setMuted]=useState(false);
  const [status,setStatus]=useState('Alege un acord si canta-l.');
  const [surprise,setSurprise]=useState(false);
  const soundTimeout=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const thisChord=useRef(chord);thisChord.current=chord;
  const thisMuted=useRef(muted);thisMuted.current=muted;
  const playSound=async(index:number)=>{
    const current=thisChord.current;
    if(current.frets[index]<0){setStatus('Coarda '+STRINGS[index]+' nu se canta in '+current.name+'.');return}
    setPlaying([index]);setStatus('Coarda '+STRINGS[index]+' · '+current.name);
    clearTimeout(soundTimeout.current);soundTimeout.current=setTimeout(()=>setPlaying([]),410);
    try{if(!thisMuted.current)await playString(current,index)}catch{setStatus('Sunetul nu este disponibil in acest browser.')}
  };
  const strum=async(direction:'down'|'up'= 'down')=>{
    const current=thisChord.current;
    setPlaying(current.frets.flatMap((f,i)=>f>=0?[i]:[]));
    setStatus((thisMuted.current?'Acord selectat: ':'Ai cantat: ')+current.label);
    clearTimeout(soundTimeout.current);soundTimeout.current=setTimeout(()=>setPlaying([]),680);
    setHeard(prev=>prev.includes(current.name)?prev:[...prev,current.name]);
    try{if(!thisMuted.current)await strumChord(current,direction)}catch{setStatus('Sunetul nu este disponibil in acest browser.')}
  };
  useEffect(()=>{
    setAudioEnabled(true);
    function key(e:KeyboardEvent){if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||((e.target as HTMLElement)?.matches('input,textarea,select,[contenteditable=true]')))return;
      if(/^[1-6]$/.test(e.key)){e.preventDefault();void playSound(Number(e.key)-1)}
    }
    window.addEventListener('keydown',key);return ()=>{window.removeEventListener('keydown',key);clearTimeout(soundTimeout.current)};
  },[]);
  const toggleMute=()=>{const next=!muted;setMuted(next);setAudioEnabled(!next);setStatus(next?'Sunet oprit.':'Sunet pornit.');};
  return <section className="studio" aria-labelledby="studioTitle">
      <div className="studio-top"><div><span className="eyebrow gold">Un mic bonus</span><h2 id="studioTitle">Chitara de buzunar.</h2><p>{gift.extra}</p></div><button className="sound-toggle" aria-pressed={muted} onClick={toggleMute}><span aria-hidden="true">{muted?'○':'♪'}</span> {muted?'Sunet oprit':'Sunet pornit'}</button></div>
      <div className="chord-selector" aria-label="Alege un acord">{CHORDS.map(c=><button type="button" className={'chord-chip '+(chord.name===c.name?'selected':'')} key={c.name} aria-pressed={chord.name===c.name} onClick={()=>{setChord(c);setPlaying([]);setStatus(c.label+' selectat.')}}><strong>{c.name}</strong><span>{c.label}</span></button>)}</div>
      <div className="instrument">
        <div className="chord-detail"><p className="chord-name">{chord.name}</p><p className="chord-label">{chord.label}</p><Diagram chord={chord}/><p className="diagram-key">× coarda muta · ○ coarda libera</p></div>
        <div className="play-area">
          <div className="play-instructions"><span>Atinge corzile</span><span className="keyboard-hint">Tastele 1–6</span></div>
          <div className="strings" role="group" aria-label="Cele sase corzi">
           {STRINGS.map((n,i)=><button type="button" aria-label={'Coarda '+n+(chord.frets[i]<0?', muta':'')} onClick={()=>void playSound(i)} key={i} className={'string-button '+(chord.frets[i]<0?'inactive ':'')+(playing.includes(i)?'vibrating':'')} style={{'--thickness':(3.2-i*.43)+'px'} as React.CSSProperties}><span className="string-name">{n}</span><span className="wire"><i/></span><span className="string-fret">{chord.frets[i]<0?'×':chord.frets[i]}</span></button>)}
          </div>
          <div className="strum-actions"><button className="primary smaller" onClick={()=>void strum('down')}>Canta acordul <span aria-hidden="true">♪</span></button><button className="secondary" onClick={()=>void strum('up')}>Invers</button></div>
          <p className="status" role="status">{status}</p>
        </div>
      </div>
      <div className="bonus">
        <div className="bonus-icon" aria-hidden="true">✦</div><div className="bonus-text"><strong>{surprise?'Un ultim gand':heard.length>=3?'Surpriza ta e gata':'Mai e o mica surpriza...'}</strong><p>{surprise?gift.surprise:heard.length>=3?'Ai cantat trei acorduri diferite!':'Canta oricare trei acorduri diferite ca sa o descoperi.'}</p>{!surprise&&heard.length<3&&<div className="progress" aria-label={heard.length+' din 3 acorduri'}>{[0,1,2].map(n=><i key={n} className={n<heard.length?'filled':''}/>)}</div>}</div>{!surprise&&heard.length>=3&&<button className="bonus-action" onClick={()=>setSurprise(true)}>Descopera</button>}
      </div>
  </section>
}
function App(){
 const [stage,setStage]=useState<'closed'|'opening'|'open'>('closed');
 const heading=useRef<HTMLHeadingElement>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 useEffect(()=>{if(stage==='open'){heading.current?.focus({preventScroll:true});window.scrollTo(0,0)}},[stage]);
 function open(){if(stage!=='closed')return;setStage('opening');const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;timer.current=setTimeout(()=>setStage('open'),reduce?0:1050);}
 function close(){setStage('closed');window.scrollTo(0,0);requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.hero-cta')?.focus({preventScroll:true}));}
 return <main className={stage==='open'?'app revealed':'app landing'}>
  <div className="background" aria-hidden="true"/><Snow/>
  <div className="site-content">
    <header className="top"><div className="wordmark"><Spark/> <span>Un dar mic de Craciun</span></div><span>{gift.date}</span></header>
    {stage!=='open'?<section className={'hero '+(stage==='opening'?'hero-opening':'')} aria-label="Un mic cadou de Craciun">
      <div className="hero-copy"><h1>Un mic cadou<br/><em>pentru tine.</em></h1><p>Ceva mic, de Craciun, cu un strop de muzica. :)</p><button className="primary hero-cta" disabled={stage==='opening'} onClick={open}>{stage==='opening'?'Se deschide...':'Deschide cadoul'} <Spark/></button></div>
      <Envelope opening={stage==='opening'} onOpen={open}/>
    </section>:<div className="reveal">
      <article className="letter">
        <div className="letter-border"/><div className="letter-top"><span className="eyebrow">Pentru tine</span><Spark/></div>
        <h1 tabIndex={-1} ref={heading}>{gift.greeting}</h1>
        <div className="letter-message"><p>{gift.intro}</p><p>{gift.wish}</p></div>
        <div className="signature"><span>Cu drag,</span><strong>{gift.sender}</strong></div>
        <div className="letter-corner" aria-hidden="true">♪</div>
      </article>
      <Guitar/>
      <button className="reset" onClick={close}>Deschide cadoul din nou</button>
    </div>}
    <footer><span aria-hidden="true">✧</span> Un strop de muzica de sarbatori <span aria-hidden="true">✧</span></footer>
  </div>
 </main>
}
export default App;
