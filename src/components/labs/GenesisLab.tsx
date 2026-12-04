
    
  
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Sparkles, X, ArrowRight, RotateCcw, Wand2, Check, BookOpen } from "lucide-react";
import "./GenesisLab.css";

// Small fictional corpus: a transparent bigram model, not a trained LLM.
const corpus = [
  "Demain les machines aideront les humains à créer ensemble .",
  "Demain les machines aideront les humains à apprendre ensemble .",
  "Demain les machines aideront les humains à comprendre le monde .",
  "Demain les machines transformeront les idées en inventions .",
  "Demain les chercheurs partageront leurs découvertes avec le monde .",
  "Demain les chercheurs partageront leurs idées avec les humains .",
  "Demain les humains construiront des réseaux plus sûrs .",
  "Demain les humains construiront des machines plus sobres .",
  "Demain les humains inventeront des outils pour apprendre ensemble .",
  "Demain chaque idée pourra devenir une invention .",
  "Demain chaque invention ouvrira de nouvelles possibilités .",
  "Demain la technologie rapprochera les humains .",
  "Demain la technologie aidera les chercheurs à comprendre le monde .",
];
const transitions = new Map<string, Map<string, number>>();
for (const sentence of corpus) {
  const words = sentence.split(" ");
  for (let i = 0; i < words.length - 1; i++) {
    const from = words[i], to = words[i + 1];
    const counts = transitions.get(from) ?? new Map<string, number>();
    counts.set(to, (counts.get(to) ?? 0) + 1);
    transitions.set(from, counts);
  }
}
function distribution(word: string, temperature: number) {
  const entries = [...(transitions.get(word) ?? new Map<string, number>())];
  const weights = entries.map(([, count]) => Math.pow(count, 1 / temperature));
  const total = weights.reduce((a, b) => a + b, 0);
  return entries.map(([token, count], i) => ({ token, count, probability: weights[i] / total }))
    .sort((a, b) => b.probability - a.probability || a.token.localeCompare(b.token));
}
interface GenesisLabProps { onClose: () => void; onComplete: () => void; }
const colors = ["#f4a9cb", "#dfb9ff", "#e4c38b", "#8cddd0", "#a8c7ef", "#f3c5aa"];

export default function GenesisLab({ onClose, onComplete }: GenesisLabProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [words, setWords] = useState(["Demain"]);
  const [temperature, setTemperature] = useState(0.7);
  const [cold, setCold] = useState(false);
  const [hot, setHot] = useState(false);
  const [generated, setGenerated] = useState(0);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const last = words[words.length - 1];
  const ended = last === "." || words.length >= 22;
  const options = ended ? [] : distribution(last, temperature);
  const ready = cold && hot && generated >= 5 && finished;
  const entropy = -options.reduce((sum, o) => sum + o.probability * Math.log2(o.probability), 0);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  function append(token: string, sampled: boolean) {
    if (ended || !options.some(o => o.token === token)) return;
    const next = [...words, token];
    setWords(next);
    // Temperature matters only when there is a genuine choice.
    if (sampled && options.length > 1 && temperature <= 0.7) setCold(true);
    if (sampled && options.length > 1 && temperature >= 1.3) setHot(true);
    if (sampled) setGenerated(n => n + 1);
    if (token === "." && next.length >= 6) {
      setFinished(true);
      setHistory(h => [...h, next.join(" ").replace(/ \./g, ".")]);
    }
  }
  function sample() {
    if (!options.length) return;
    let r = Math.random();
    for (const option of options) {
      r -= option.probability;
      if (r <= 0) { append(option.token, true); return; }
    }
    append(options[options.length - 1].token, true);
  }
  function restart() { setWords(["Demain"]); }
  function resetAll() { restart(); setTemperature(0.7); setCold(false); setHot(false); setGenerated(0); setFinished(false); setHistory([]); }
  return (
    <dialog ref={dialogRef} className="genesis-dialog" aria-labelledby="genesis-title" onCancel={e => { e.preventDefault(); onClose(); }}>
      <div className="genesis-lab">
        <header className="genesis-header"><Sparkles size={26}/><div><strong>MÉMOIRE / GENESIS</strong><small>ARCHIVE 005 · 2022</small></div><span className="genesis-live">● MOTEUR LINGUISTIQUE</span><button onClick={onClose} aria-label="Fermer le laboratoire"><X size={22}/></button></header>
        <section className="genesis-heading"><p>LABORATOIRE DES FUTURS POSSIBLES</p><h1 id="genesis-title">La naissance <em>des mots.</em></h1><p>Un message de 2046 a perdu ses mots. Explorez les probabilités, choisissez les fragments et reconstruisez un récit du futur.</p></section>
        <section className="genesis-manuscript"><div className="genesis-label">01 / LE MANUSCRIT PERDU <span>FICTION · 2046</span></div><div className="genesis-sentence" aria-live="polite">{words.map((word,i)=><motion.span key={`${i}-${word}`} initial={reduced?false:{opacity:0,y:12,filter:"blur(8px)"}} animate={{opacity:1,y:0,filter:"blur(0px)"}}>{word === "." ? word : `${word} `}</motion.span>)}{!ended && <span className="genesis-cursor">▌</span>}</div><small>{words.length} fragments · {ended ? "Fin de la séquence" : "Le prochain mot reste à écrire"}</small></section>
        <div className="genesis-layout">
          <section className="genesis-tree"><div className="genesis-label">02 / L'ARBRE DES POSSIBLES <span>{options.length} BRANCHES</span></div>
            <svg viewBox="0 0 620 320" className="genesis-graph" aria-hidden="true">
              <defs><radialGradient id="genesis-glow"><stop stopColor="#eab3cb" stopOpacity=".2"/><stop offset="1" stopColor="#eab3cb" stopOpacity="0"/></radialGradient></defs>
              <ellipse cx="285" cy="160" rx="280" ry="150" fill="url(#genesis-glow)"/>
              {Array.from({length:65},(_,i)=><circle key={i} cx={(i*93.71)%620} cy={(i*41.13)%320} r={i%8===0?1.3:.5} fill="#eab3cb" opacity=".25"/>)}
              {[34,45,56].map(r=><circle key={r} cx="98" cy="160" r={r} fill="none" stroke="#eab3cb" strokeOpacity=".23" strokeDasharray="2 5"/>)}
              <circle cx="98" cy="160" r="30" fill="#24192b" stroke="#eab3cb"/>
              <text x="98" y="164" textAnchor="middle" fill="#f5d9e6" fontSize="12">{last}</text>
              <AnimatePresence mode="wait"><motion.g key={words.join(" ")} initial={reduced?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
                {options.map((o,i)=>{const y=160+(i-(options.length-1)/2)*Math.min(47,270/Math.max(1,options.length-1));const c=colors[i%colors.length];const path=`M128 160 C250 160 275 ${y} 415 ${y}`;return <g key={o.token}><motion.path d={path} fill="none" stroke={c} strokeWidth={1+o.probability*9} strokeOpacity={.35+o.probability*.55} initial={reduced?false:{pathLength:0}} animate={{pathLength:1}} transition={{duration:reduced?0:.65}}/><path d={path} className="genesis-flow" stroke={c} strokeWidth="1.6" fill="none"/><rect x="415" y={y-17} width="180" height="34" rx="5" fill="#21192a" stroke={c} strokeOpacity=".65"/><text x="427" y={y+4} fontSize="12" fill="#f4e8f0">{o.token}</text><text x="584" y={y+4} textAnchor="end" fontSize="11" fill={c}>{(o.probability*100).toFixed(1)}%</text></g>})}
              </motion.g></AnimatePresence>
              {ended && <text x="345" y="164" textAnchor="middle" fill="#e4c38b" fontSize="15">SÉQUENCE TERMINÉE</text>}
            </svg>
            <div className="genesis-tree-footer">Épaisseur des branches ∝ probabilité <span>Entropie : {Math.abs(entropy).toFixed(2)} bits</span></div>
            <div className="genesis-options">{options.map((o,i)=><button key={o.token} onClick={()=>append(o.token,false)} style={{borderColor:colors[i%colors.length]}}><span>{o.token}</span><strong>{(o.probability*100).toFixed(1)}%</strong><span className="genesis-option-bar" style={{width:`${o.probability*100}%`,background:colors[i%colors.length]}}/></button>)}</div>
            <div className="genesis-actions"><button className="genesis-primary" disabled={ended} onClick={sample}><Wand2 size={18}/> Générer le prochain mot</button><button className="genesis-secondary" onClick={restart}><RotateCcw size={16}/> Nouveau récit</button></div>
          </section>
          <aside className="genesis-controls"><div className="genesis-label">03 / PARAMÈTRES DU MODÈLE</div><h2>Le hasard maîtrisé.</h2><label htmlFor="genesis-temperature">Température <strong>{temperature.toFixed(1)}</strong></label><input id="genesis-temperature" type="range" min="0.2" max="2" step="0.1" value={temperature} onChange={e=>setTemperature(Number(e.target.value))}/><div className="genesis-scale"><span>Prévisible</span><span>Diversifié</span></div><p>Une température faible favorise les mots fréquents. Une température élevée répartit davantage les probabilités. Elle ne rend pas le modèle plus exact.</p><div className="genesis-formula">P(w) ∝ fréquence(w)<sup>1/T</sup></div><div className="genesis-label">04 / MISSION DE RESTAURATION</div><div className="genesis-checklist">{[{ok:cold,text:"Générer à T ≤ 0,7 sur une bifurcation"},{ok:hot,text:"Générer à T ≥ 1,3 sur une bifurcation"},{ok:generated>=5,text:`Générer au moins 5 mots (${generated}/5)`},{ok:finished,text:"Terminer un récit d'au moins 6 fragments"}].map(item=><div key={item.text} className={item.ok?"done":""}><span>{item.ok?<Check size={15}/>:"○"}</span>{item.text}</div>)}</div><p>Vous pouvez recommencer un récit sans perdre vos objectifs. Les choix manuels permettent d'explorer, mais seuls les tirages automatiques valident les tests de température.</p>{ready&&<motion.button className="genesis-complete" initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} onClick={onComplete}>Restaurer la mémoire de 2022 <ArrowRight size={18}/></motion.button>}</aside>
        </div>
        {history.length>0&&<section className="genesis-history"><div className="genesis-label"><BookOpen size={16}/> ARCHIVES RECONSTITUÉES</div>{history.slice(-5).map((line,i)=><p key={i}>{line}</p>)}</section>}
        <footer className="genesis-footer"><span>Simulation pédagogique locale : modèle de bigrammes sur un petit corpus fictif. Les mots servent de tokens simplifiés. Ce n'est pas ChatGPT ni un Transformer entraîné. Aucun appel à une API.</span><button className="genesis-secondary" onClick={resetAll}><RotateCcw size={15}/> Réinitialiser</button></footer>
      </div>
    </dialog>
  );
}

