


    
  
import { useEffect, useRef, useState } from "react";
import { Atom, X, RotateCcw, ArrowRight, ScanLine } from "lucide-react";
import "./QuantaLab.css";

type Complex = [number, number];
type Qubit = [Complex, Complex];
type Gate = "X" | "H" | "Z" | "S";
const initial = (): Qubit => [[1, 0], [0, 0]];
const add = (a: Complex, b: Complex): Complex => [a[0]+b[0], a[1]+b[1]];
const scale = (a: Complex, s: number): Complex => [a[0]*s,a[1]*s];
const norm = (a: Complex) => a[0]**2+a[1]**2;
function apply(q: Qubit, gate: Gate): Qubit {
  const [a,b] = q;
  switch(gate) {
    case "X": return [b,a];
    case "Z": return [a,scale(b,-1)];
    case "S": return [a,[-b[1],b[0]]];
    case "H": return [scale(add(a,b),Math.SQRT1_2),scale(add(a,scale(b,-1)),Math.SQRT1_2)];
  }
}
const gates: {id:Gate; title:string; description:string}[] = [
  {id:"H",title:"Hadamard",description:"Crée ou recombine une superposition."},
  {id:"X",title:"Inversion",description:"Échange les amplitudes de |0⟩ et |1⟩."},
  {id:"Z",title:"Phase π",description:"Inverse le signe de l’amplitude de |1⟩."},
  {id:"S",title:"Phase π/2",description:"Tourne la phase de |1⟩ d’un quart de tour."},
];
const stages = ["Appliquer H : créer une superposition.","Appliquer Z : modifier la phase sans changer les probabilités.","Appliquer H : convertir la phase en un résultat observable.","Mesurer : retrouver |1⟩ avec certitude."];
interface Props { onClose: () => void; onComplete: () => void }
export default function QuantaLab({onClose,onComplete}:Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q,setQ] = useState<Qubit>(initial);
  const [history,setHistory] = useState<Gate[]>([]);
  const [angle,setAngle] = useState(30);
  const [outcome,setOutcome] = useState<number|null>(null);
  const [won,setWon] = useState(false);
  useEffect(()=>{const d=dialog.current; d?.showModal(); return ()=>d?.close();},[]);
  const p0=Math.min(1,Math.max(0,norm(q[0]))), p1=1-p0;
  const [a,b]=q;
  const x=2*(a[0]*b[0]+a[1]*b[1]);
  const y=2*(a[0]*b[1]-a[1]*b[0]);
  const z=p0-p1;
  const az=angle*Math.PI/180, tilt=.30;
  function project(px:number,py:number,pz:number):[number,number] {
    const u=px*Math.cos(az)-py*Math.sin(az);
    const depth=px*Math.sin(az)+py*Math.cos(az);
    return [200+145*u,200-145*(pz*Math.cos(tilt)-depth*Math.sin(tilt))];
  }
  const tip=project(x,y,z);
  function ring(axis:number) {
    return Array.from({length:81},(_,i)=>{const t=i*Math.PI/40,c=Math.cos(t),s=Math.sin(t);const p=axis===0?project(c,s,0):axis===1?project(c,0,s):project(0,c,s);return `${i===0?"M":"L"}${p[0]},${p[1]}`;}).join(" ");
  }
  const expected:Gate[]=["H","Z","H"];
  const valid=history.length<=3 && history.every((g,i)=>g===expected[i]);
  function reset(){setQ(initial());setHistory([]);setOutcome(null);setWon(false);}
  function operate(g:Gate){setQ(old=>apply(old,g));setHistory(old=>[...old,g]);setOutcome(null);setWon(false);}
  function measure(){const result=Math.random()<p0?0:1;setWon(valid&&history.length===3&&p1>0.999999&&result===1);setOutcome(result);setQ(result===0?initial():[[0,0],[1,0]]);setHistory([]);}
  const fmt=(v:number)=>Math.abs(v)<1e-9?"0.000":v.toFixed(3);
  return <dialog ref={dialog} className="quanta-dialog" aria-labelledby="quanta-title" onCancel={e=>{e.preventDefault();onClose();}}>
    <div className="quanta-lab">
      <header className="quanta-header"><Atom size={28}/><div><strong>MÉMOIRE / QUANTA</strong><small>ARCHIVE 004 · 2019</small></div><span className="quanta-live">● OBSERVATOIRE ACTIF</span><button onClick={onClose} aria-label="Fermer"><X size={22}/></button></header>
      <section className="quanta-heading"><p>EXPÉRIENCE 004 / INTERFÉRENCE QUANTIQUE</p><h1 id="quanta-title">Au-delà du <em>réel.</em></h1><p>Un bit classique vaut 0 ou 1. Un qubit possède des amplitudes complexes qui peuvent interférer. Explorez cette différence dans une mémoire venue du futur.</p></section>
      <div className="quanta-layout">
        <section className="quanta-observatory"><div className="quanta-label">01 / SPHÈRE DE BLOCH <span>ÉTAT PUR · 1 QUBIT</span></div>
          <svg viewBox="0 0 400 400" className="quanta-sphere" role="img" aria-label={`Vecteur de Bloch : x ${fmt(x)}, y ${fmt(y)}, z ${fmt(z)}`}>
            <defs><radialGradient id="quanta-glass"><stop stopColor="#8cddd0" stopOpacity=".13"/><stop offset=".8" stopColor="#0d252d" stopOpacity=".25"/><stop offset="1" stopColor="#8cddd0" stopOpacity=".17"/></radialGradient><marker id="quanta-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#e4c38b"/></marker></defs>
            {Array.from({length:90},(_,i)=><circle key={i} cx={(i*73.17)%400} cy={(i*43.31)%400} r={i%7===0?1.2:.5} fill="#cbeee9" opacity=".3"/>)}
            <circle cx="200" cy="200" r="174" fill="none" stroke="#e4c38b" strokeDasharray="1 8" opacity=".6" className="quanta-orbit"/>
            <circle cx="200" cy="200" r="145" fill="url(#quanta-glass)" stroke="#8cddd0" strokeWidth="1.2"/>
            {[0,1,2].map(i=><path key={i} d={ring(i)} fill="none" stroke="#8cddd0" strokeDasharray={i===0?undefined:"3 5"} opacity=".48"/>)}
            {([[1,0,0,"X"],[0,1,0,"Y"],[0,0,1,"|0⟩"]] as [number,number,number,string][]).map(([u,v,w,label])=>{const end=project(u,v,w),start=project(-u,-v,-w);return <g key={label}><line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} stroke="#829eaa" strokeDasharray="4 4"/><text x={end[0]} y={end[1]-12} fill="#a7d9d3" textAnchor="middle" fontSize="12">{label}</text></g>})}
            <text x="200" y={project(0,0,-1)[1]+20} textAnchor="middle" fill="#a7d9d3" fontSize="12">|1⟩</text>
            <line x1="200" y1="200" x2={tip[0]} y2={tip[1]} stroke="#e4c38b" strokeWidth="3" markerEnd="url(#quanta-arrow)" className="quanta-vector"/>
            <circle cx={tip[0]} cy={tip[1]} r="16" fill="none" stroke="#e4c38b" className="quanta-pulse"/><circle cx={tip[0]} cy={tip[1]} r="5" fill="#fff3cb"/><circle cx="200" cy="200" r="3" fill="#8cddd0"/>
          </svg>
          <label className="quanta-camera">Rotation de la caméra <input type="range" min="0" max="360" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
          <div className="quanta-coords">X {fmt(x)} · Y {fmt(y)} · Z {fmt(z)}</div>
        </section>
        <section className="quanta-console"><div className="quanta-label">02 / MANIPULATION</div><h2>Écrire l’invisible.</h2>
          <div className="quanta-gates">{gates.map(g=><button key={g.id} onClick={()=>operate(g.id)}><b>{g.id}</b><strong>{g.title}</strong><small>{g.description}</small></button>)}</div>
          <div className="quanta-state"><small>AMPLITUDES COMPLEXES</small><p>α = {fmt(a[0])} + ({fmt(a[1])})i</p><p>β = {fmt(b[0])} + ({fmt(b[1])})i</p></div>
          <div className="quanta-probabilities">{[p0,p1].map((p,i)=><div key={i}><label>|{i}⟩ <strong>{(p*100).toFixed(1)}%</strong></label><progress max={1} value={p}/></div>)}</div>
          <div className="quanta-circuit"><span>|0⟩</span>{history.length?history.map((g,i)=><b key={i}>{g}</b>):<small>En attente de portes</small>}</div>
          <div className="quanta-actions"><button onClick={measure}><ScanLine size={18}/> Mesurer le qubit</button><button onClick={reset}><RotateCcw size={16}/> Réinitialiser</button></div>
          {outcome!==null&&<p role="status" className="quanta-measure">Mesure : |{outcome}⟩. L’état a été projeté sur ce résultat.</p>}
        </section>
      </div>
      <section className="quanta-mission"><div><div className="quanta-label">03 / PROTOCOLE DE RESTAURATION</div><h2>Le secret de l’interférence.</h2><p>Partez de |0⟩. Utilisez H → Z → H, puis mesurez. Comparez avec H → H : la phase change le résultat final.</p><p role="status">{won?"Interférence démontrée : mémoire récupérée.":outcome!==null?"Réinitialisez pour réaliser le protocole complet.":valid?stages[history.length]:"Séquence différente : explorez librement ou réinitialisez pour la mission."}</p></div>{won&&<button className="quanta-complete" onClick={onComplete}>Restaurer la mémoire de 2019 <ArrowRight size={18}/></button>}</section>
      <footer>Simulation exacte d’un qubit pur idéal, sans bruit ni intrication. Ce laboratoire illustre les principes du calcul quantique, pas le circuit Sycamore de 2019. Le récit de 2046 est fictif.</footer>
    </div>
  </dialog>;
}