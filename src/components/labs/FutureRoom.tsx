import { useEffect, useRef, useState } from "react";
import "./FutureRoom.css";

type Props = { onClose: () => void };
type Scores = [number, number, number];
type Option = { title: string; detail: string; effect: Scores; future: string };
type Chapter = { year: number; name: string; origin: string; color: string; question: string; options: Option[] };
const chapters: Chapter[] = [
  {year:2028,name:"MOBILIS",origin:"2007 · Révolution mobile",color:"#8bd6ef",question:"Quel réseau reliera les citoyens ?",options:[
    {title:"Réseau universel",detail:"Déployer rapidement une connectivité ouverte, même dans les zones isolées.",effect:[3,1,3],future:"Des réseaux accessibles relient les régions autrefois isolées, mais leur maintenance reste un défi."},
    {title:"Réseau souverain",detail:"Privilégier des infrastructures locales, réparables et autonomes.",effect:[1,3,2],future:"Des communautés autonomes maintiennent leurs propres réseaux, au prix d'un déploiement plus lent."}]},
  {year:2032,name:"SYNAPSIS",origin:"2012 · Apprentissage profond",color:"#bba8e8",question:"Qui décidera avec les machines ?",options:[
    {title:"Automatisation ambitieuse",detail:"Accélérer la recherche par des systèmes de décision très autonomes.",effect:[3,1,1],future:"Les systèmes autonomes accélèrent les découvertes ; le contrôle humain exige de nouvelles règles."},
    {title:"Intelligence explicable",detail:"Exiger des décisions traçables et une validation humaine.",effect:[1,3,3],future:"Les décisions assistées sont vérifiables et contestables, mais certaines avancées prennent plus de temps."}]},
  {year:2036,name:"ORBITA",origin:"2015 · Fusées réutilisables",color:"#efa96e",question:"Comment étendre notre présence dans l'espace ?",options:[
    {title:"Frontière accélérée",detail:"Multiplier les lancements pour construire de nouvelles infrastructures.",effect:[3,2,1],future:"Une industrie orbitale florissante apparaît, avec une pression accrue sur la gestion des débris."},
    {title:"Orbites responsables",detail:"Privilégier la réutilisation, la réparation et la désorbitation.",effect:[2,3,2],future:"Des infrastructures orbitales réparables réduisent les déchets, avec une expansion plus progressive."}]},
  {year:2040,name:"QUANTA",origin:"2019 · Calcul quantique",color:"#8cddd0",question:"À qui confier la puissance quantique ?",options:[
    {title:"Calcul concentré",detail:"Financer quelques centres expérimentaux très puissants.",effect:[3,2,1],future:"Des centres de calcul spécialisés explorent de nouveaux matériaux ; leur accès reste inégal."},
    {title:"Calcul partagé",detail:"Organiser un réseau de plateformes ouvertes et de formation.",effect:[2,1,3],future:"Des équipes diverses accèdent aux ressources quantiques, mais leur coordination devient essentielle."}]},
  {year:2043,name:"GENESIS",origin:"2022 · IA générative",color:"#eab3cb",question:"Comment transmettre le savoir ?",options:[
    {title:"Création sans frontières",detail:"Déployer des outils génératifs pour accélérer les idées.",effect:[3,1,2],future:"La création numérique devient abondante ; vérifier les contenus et leurs origines reste difficile."},
    {title:"Savoir de confiance",detail:"Associer génération, provenance et vérification humaine.",effect:[1,3,3],future:"Les archives numériques privilégient les contenus traçables, avec une génération plus encadrée."}]},
  {year:2046,name:"AEGIS",origin:"2024 · Cryptographie post-quantique",color:"#e4c38b",question:"Comment protéger les souvenirs ?",options:[
    {title:"Migration intégrale",detail:"Remplacer rapidement les anciens protocoles sur les systèmes critiques.",effect:[2,3,1],future:"Les systèmes critiques migrent rapidement vers la sécurité post-quantique ; certains appareils anciens restent difficiles à intégrer."},
    {title:"Sécurité accessible",detail:"Adapter progressivement les protections aux objets contraints et réseaux fragiles.",effect:[1,2,3],future:"La sécurité s'étend aux objets les plus modestes, mais la coexistence des anciens protocoles demande de la vigilance."}]},
];
const labels=["Innovation","Résilience","Humanité"];
const colors=["#e4c38b","#8cddd0","#bba8e8"];
function score(choices:number[]): Scores {
  return choices.reduce<Scores>((sum,choice,i)=>{
    const e=chapters[i].options[choice].effect;
    return [sum[0]+e[0],sum[1]+e[1],sum[2]+e[2]];
  },[0,0,0]);
}
function ending(s:Scores) {
  const max=Math.max(...s),min=Math.min(...s);
  if(max-min<=2)return ["L'Horizon des équilibres","Vous avez imaginé un futur qui cherche à concilier invention, confiance et accès au progrès."];
  if(s[0]===max)return ["L'Âge des découvertes","Votre futur privilégie la recherche et la création. Son défi sera de partager et de sécuriser ces avancées."];
  if(s[1]===max)return ["La civilisation résiliente","Votre futur privilégie la fiabilité et la continuité. Son défi sera de conserver l'élan de l'expérimentation."];
  return ["La constellation humaine","Votre futur privilégie l'accès et l'autonomie. Son défi sera de maintenir des infrastructures solides et innovantes."];
}
export default function FutureRoom({onClose}:Props){
  const ref=useRef<HTMLDialogElement>(null);
  const [entered,setEntered]=useState(false);
  const [choices,setChoices]=useState<number[]>([]);
  const [saved,setSaved]=useState(false);
  const done=choices.length===chapters.length;
  const chapter=chapters[choices.length];
  const totals=score(choices);
  const [title,description]=ending(totals);
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close();},[]);
  function download(){
    const text=["MÉMOIRE 2046 — SALLE 000","FICTION INTERACTIVE — aucun résultat n'est une prédiction.",title,description,"",...chapters.map((c,i)=>c.year+" · "+c.name+" — "+c.options[choices[i]].title+"\n"+c.options[choices[i]].future),"",...labels.map((l,i)=>l+" : "+totals[i]+"/18"),"","Le futur n'est pas un souvenir. C'est une responsabilité."].join("\n");
    const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="memoire-2046-mon-futur.txt";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);setSaved(true);
  }
  return <dialog ref={ref} className="future-dialog" aria-labelledby="future-title" onCancel={e=>{e.preventDefault();onClose();}}>
    <div className="future-shell">
      <header className="future-header"><span>◈ MÉMOIRE 2046 / ARCHIVE 000</span><button onClick={onClose} aria-label="Quitter la salle">×</button></header>
      <div className="future-portal">
        <svg viewBox="0 0 440 340" aria-hidden="true">
          <defs><radialGradient id="future-glow"><stop stopColor="#e4c38b" stopOpacity=".3"/><stop offset="1" stopColor="#e4c38b" stopOpacity="0"/></radialGradient></defs>
          <circle cx="220" cy="170" r="165" fill="url(#future-glow)"/>
          {Array.from({length:90},(_,i)=><circle key={i} cx={(i*97.31)%440} cy={(i*57.11)%340} r={i%9===0?1.5:.6} fill="#e4c38b" opacity=".45"/>)}
          <g className="future-spin">{[89,112,134,149].map(r=><circle key={r} cx="220" cy="170" r={r} stroke="#e4c38b" strokeOpacity=".4" fill="none" strokeDasharray={r%2?"3 8":"none"}/>)}{Array.from({length:72},(_,i)=>{const a=i*Math.PI/36;return <line key={i} x1={220+140*Math.cos(a)} y1={170+140*Math.sin(a)} x2={220+147*Math.cos(a)} y2={170+147*Math.sin(a)} stroke="#e4c38b" opacity=".55"/>;})}</g>
          {chapters.map((c,i)=>{const a=i*Math.PI/3-Math.PI/2,x=220+112*Math.cos(a),y=170+112*Math.sin(a);return <g key={c.name}><line x1="220" y1="170" x2={x} y2={y} stroke={c.color} opacity={i<choices.length?.75:.18}/><circle cx={x} cy={y} r={i<choices.length?8:5} fill={c.color} opacity={i<choices.length?1:.35}/></g>})}
          <circle cx="220" cy="170" r="63" fill="#131824" stroke="#e4c38b" className="future-core"/>
          <text x="220" y="165" textAnchor="middle" fill="#e4c38b" fontFamily="Georgia" fontSize="35">{entered?(done?2046:chapter.year):"000"}</text>
          <text x="220" y="188" textAnchor="middle" fill="#d1bb91" fontSize="9">{done?"ARCHIVE SCELLÉE":"TEMPS POSSIBLE"}</text>
        </svg>
      </div>
      {!entered?<section className="future-intro"><p className="future-kicker">SIX MÉMOIRES / UNE DESTINATION</p><h1 id="future-title">Le futur non écrit.</h1><p>Vous avez retrouvé les traces de six inventions. Mais aucune archive ne révèle ce qui doit arriver ensuite. À vous de choisir.</p><p className="future-fiction">Les événements de cette salle sont des scénarios fictifs, non des prédictions.</p><button className="future-primary" onClick={()=>setEntered(true)}>Franchir le portail ✦</button></section>:
      <section className="future-content">
        <div className="future-timeline">{chapters.map((c,i)=><div key={c.name} className={i<choices.length?"done":i===choices.length?"active":""} style={{borderColor:c.color}}><b>{c.year}</b><small>{c.name}</small></div>)}</div>
        <div className="future-meters">{labels.map((label,i)=><div key={label}><span>{label} <b>{totals[i]}/18</b></span><div><i style={{width:totals[i]/18*100+"%",background:colors[i]}}/></div></div>)}</div>
        {!done?<article className="future-decision" key={chapter.name}><p className="future-kicker" style={{color:chapter.color}}>SCÉNARIO FICTIF {choices.length+1}/6 · {chapter.year} · {chapter.name}</p><small>Héritage : {chapter.origin}</small><h1 id="future-title">{chapter.question}</h1>{choices.length>0&&<p className="future-echo">Écho précédent : {chapters[choices.length-1].options[choices[choices.length-1]].future}</p>}<div className="future-options">{chapter.options.map((o,i)=><button key={o.title} onClick={()=>setChoices(old=>old.length===choices.length?[...old,i]:old)}><span className="future-kicker">TRAJECTOIRE {i===0?"A":"B"}</span><strong>{o.title}</strong><span>{o.detail}</span><span className="future-impact">{o.effect.map((n,j)=><span key={j} style={{color:colors[j]}}>{labels[j]} +{n}</span>)}</span><span className="future-select">Choisir cette voie →</span></button>)}</div>{choices.length>0&&<button onClick={()=>setChoices(old=>old.slice(0,-1))}>↶ Revoir la décision précédente</button>}</article>:
        <article className="future-ending"><p className="future-kicker">TRANSMISSION REÇUE / 2046</p><h1 id="future-title">{title}</h1><p>{description}</p><div className="future-record">{chapters.map((c,i)=><div key={c.name}><small style={{color:c.color}}>{c.year} · {c.name}</small><strong>{c.options[choices[i]].title}</strong><p>{c.options[choices[i]].future}</p></div>)}</div><blockquote>« Le futur n'est pas un souvenir. C'est une responsabilité. »</blockquote><p className="future-fiction">Ces scores sont des choix narratifs, pas une évaluation scientifique ni une prédiction.</p><div className="future-actions"><button className="future-primary" onClick={download}>{saved?"Télécharger à nouveau":"Télécharger mon archive 2046"} ↓</button><button onClick={()=>{setChoices([]);setSaved(false)}}>↺ Explorer un autre futur</button><button onClick={onClose}>Retour au musée</button></div></article>}
      </section>}
      <footer>FICTION PROSPECTIVE · MÉMOIRE 2046 · LE PASSÉ EST UNE TRACE, L'AVENIR EST UN CHOIX.</footer>
    </div>
  </dialog>;
}