
    
  
import { useEffect, useRef, useState } from "react";
import "./AegisLab.css";

type Props = { onClose: () => void; onComplete: () => void };
const profiles = [
  {name:"ML-KEM-512",pk:800,sk:1632,ct:768},
  {name:"ML-KEM-768",pk:1184,sk:2400,ct:1088},
  {name:"ML-KEM-1024",pk:1568,sk:3168,ct:1568},
];
const steps = ["Générer les clés","Transmettre la clé publique","Encapsuler le secret","Décapsuler le secret","Sceller le message","Vérifier le message"];
const message = "ARCHIVE 2046 : préserver la mémoire, protéger l'avenir.";
const hex = (b: Uint8Array) => Array.from(b.slice(0,8), n=>n.toString(16).padStart(2,"0")).join(" ").toUpperCase();
export default function AegisLab({onClose,onComplete}:Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [profile,setProfile]=useState(0);
  const [phase,setPhase]=useState(0);
  const [busy,setBusy]=useState(false);
  const [attack,setAttack]=useState(false);
  const [quantum,setQuantum]=useState(false);
  const [seenQuantum,setSeenQuantum]=useState(false);
  const [rejected,setRejected]=useState(false);
  const [delivered,setDelivered]=useState(false);
  const [pk,setPk]=useState("");
  const [ct,setCt]=useState("");
  const [secret,setSecret]=useState<CryptoKey|null>(null);
  const [fingerprint,setFingerprint]=useState("");
  const [packet,setPacket]=useState<{iv:ArrayBuffer;data:ArrayBuffer}|null>(null);
  const [result,setResult]=useState("");
  const [log,setLog]=useState<string[]>(["Canal public ouvert. En attente du voyageur."]);
  const p=profiles[profile];
  const ready=rejected&&delivered&&seenQuantum;
  useEffect(()=>{const d=dialog.current;d?.showModal();return()=>d?.close();},[]);
  const record=(line:string)=>setLog(old=>[line,...old].slice(0,8));
  async function advance() {
    if(busy||phase>=6)return;
    setBusy(true);setResult("");
    try {
      if(phase===0){
        setPk(hex(crypto.getRandomValues(new Uint8Array(8))));
        record("Alice : paire de clés symbolique créée. La clé privée reste locale.");
      }else if(phase===1){
        record("Eve observe la clé publique. Son authenticité est supposée vérifiée.");
      }else if(phase===2){
        const raw=crypto.getRandomValues(new Uint8Array(32));
        const key=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"]);
        setSecret(key);setFingerprint(hex(new Uint8Array(await crypto.subtle.digest("SHA-256",raw))));raw.fill(0);
        setCt(hex(crypto.getRandomValues(new Uint8Array(8))));
        record("Bob : encapsulation simulée. Eve observe le ciphertext KEM, pas le secret.");
      }else if(phase===3){
        record("Alice : décapsulation simulée. Les deux personnages disposent du même secret.");
      }else if(phase===4){
        if(!secret)throw Error("Secret absent");
        const iv=new ArrayBuffer(12);crypto.getRandomValues(new Uint8Array(iv));
        const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},secret,new TextEncoder().encode(message));
        setPacket({iv,data});record("Bob : message réellement chiffré par AES-256-GCM.");
      }else if(phase===5){
        if(!secret||!packet)throw Error("Paquet absent");
        const data=new Uint8Array(packet.data.slice(0));
        if(attack)data[0]=data[0]^1;
        try{
          const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:packet.iv},secret,data);
          setResult(new TextDecoder().decode(plain));setDelivered(true);
          record("Alice : tag valide, message authentifié et déchiffré.");
        }catch(e){
          if(!attack)throw e;
          setRejected(true);setResult("ALERTE — paquet modifié, authentification échouée.");
          record("Alice : paquet rejeté. Aucun texte clair livré.");
        }
      }
      setPhase(n=>n+1);
    }catch(e){setResult("Erreur : vérifiez que Web Crypto est disponible sur localhost.");record(String(e));}
    finally{setBusy(false);}
  }
  function reset(){
    setPhase(0);setPk("");setCt("");setSecret(null);setFingerprint("");setPacket(null);setResult("");setAttack(false);
    record("Nouvelle session. Les objectifs acquis sont conservés.");
  }
  return <dialog ref={dialog} className="aegis-dialog" aria-labelledby="aegis-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}}>
    <div className="aegis-lab">
      <header className="aegis-header"><span>◈ &nbsp; MÉMOIRE 2046 / FRAGMENT VI</span><button disabled={busy} onClick={onClose} aria-label="Fermer">×</button></header>
      <div className="aegis-heading"><div><small>13 AOÛT 2024 · FIPS 203</small><h1 id="aegis-title">AEGIS<span> / Le dernier rempart</span></h1><p>Un dernier souvenir traverse un canal hostile. Scellez-le avant que le passé ne disparaisse.</p></div><div className="aegis-stamp">◈<small>ARCHIVE 006</small></div></div>
      <div className="aegis-layout">
        <section className="aegis-panel">
          <div className="aegis-label">01 / CANAL SOUS SURVEILLANCE <span>{phase}/6</span></div>
          <div className="aegis-network">
            <svg viewBox="0 0 600 300" aria-hidden="true">
              <defs><radialGradient id="aegis-glow"><stop stopColor="#e4c38b" stopOpacity=".25"/><stop offset="1" stopColor="#e4c38b" stopOpacity="0"/></radialGradient></defs>
              <circle cx="300" cy="160" r="140" fill="url(#aegis-glow)"/>
              {Array.from({length:60},(_,i)=><circle key={i} cx={(i*83.7)%600} cy={(i*47.3)%300} r=".9" fill="#e4c38b" opacity=".3"/>)}
              {[72,91,117].map(r=><circle key={r} cx="300" cy="160" r={r} fill="none" stroke="#e4c38b" strokeOpacity=".24" strokeDasharray="3 7" className="aegis-ring"/>)}
              <path d="M105 160 H495" stroke="#c5a972" strokeOpacity=".5" strokeWidth="2"/>
              <path d="M300 160 V55" stroke="#ef8a95" strokeDasharray="4 7" opacity=".6"/>
              {phase>=2&&phase<=5&&<path d={phase===2?"M105 160 H495":"M495 160 H105"} stroke={attack&&phase===5?"#ef8a95":"#ffe3a7"} strokeWidth="3" fill="none" className="aegis-signal"/>}
              <path d="M300 120 L335 135 V160 Q335 185 300 201 Q265 185 265 160 V135Z" fill="#211f22" stroke="#e4c38b" strokeWidth="2"/>
              <path d="M286 158 L296 169 L317 146" fill="none" stroke="#e4c38b" strokeWidth="2"/>
            </svg>
            <div className="aegis-person alice"><b>ALICE</b><small>Clé privée locale</small><strong>◉</strong></div>
            <div className="aegis-person bob"><b>BOB</b><small>Encapsulation</small><strong>◈</strong></div>
            <div className="aegis-person eve"><b>EVE</b><small>{quantum?"Menace quantique":"Observation"}</small><strong>◎</strong></div>
            <div className="aegis-packet">{phase===2?"ek →":phase===3?"← ct KEM":phase===5?"← AES-GCM":phase===6?"SESSION TERMINÉE":"CANAL PUBLIC"}</div>
          </div>
          <div className="aegis-keygrid"><div><small>CLÉ PUBLIQUE · {p.pk} octets</small><code>{pk||"—"}</code></div><div><small>CIPHERTEXT KEM · {p.ct} octets</small><code>{ct||"—"}</code></div><div><small>SECRET / EMPREINTE SHA-256</small><code>{phase>=4?fingerprint:"—"}</code></div><div><small>PAQUET AES-GCM · {packet?packet.data.byteLength:0} octets</small><code>{packet?hex(new Uint8Array(packet.data)):"—"}</code></div></div>
          <div className="aegis-steps">{steps.map((s,i)=><div key={s} className={i<phase?"done":i===phase?"current":""}><span>{i<phase?"✓":String(i+1).padStart(2,"0")}</span>{s}</div>)}</div>
          <div className="aegis-actions"><button className="aegis-primary" disabled={busy||phase===6} onClick={advance}>{busy?"Traitement…":steps[phase]||"Session terminée"}</button><button disabled={busy} onClick={reset}>↺ Nouvelle session</button></div>
          {result&&<div role="status" className={"aegis-result "+(attack?"bad":"")}>{result}</div>}
        </section>
        <aside className="aegis-panel">
          <div className="aegis-label">02 / INSTRUMENTS</div><h2>Configuration</h2>
          <label htmlFor="aegis-profile">Profil historique</label>
          <select id="aegis-profile" value={profile} disabled={phase!==0||busy} onChange={e=>setProfile(Number(e.target.value))}>{profiles.map((v,i)=><option key={v.name} value={i}>{v.name}</option>)}</select>
          <div className="aegis-data"><span>Clé privée <b>{p.sk} o</b></span><span>Secret partagé <b>32 o</b></span><span>Trafic KEM (hors en-têtes) <b>{p.pk+p.ct} o</b></span></div>
          <div className="aegis-label">03 / ADVERSAIRE</div>
          <label className="aegis-toggle"><input type="checkbox" checked={quantum} onChange={e=>{setQuantum(e.target.checked);if(e.target.checked)setSeenQuantum(true);}}/> Activer la menace quantique</label>
          <p>{quantum?"Un ordinateur quantique suffisamment puissant menacerait RSA et ECC via Shor. ML-KEM vise à résister aux attaques quantiques connues ; aucune invulnérabilité n'est garantie.":"Eve observe uniquement les informations publiques du canal."}</p>
          <label className="aegis-toggle"><input type="checkbox" checked={attack} disabled={busy||phase===6} onChange={e=>setAttack(e.target.checked)}/> Eve modifie le paquet AES-GCM</label><p>Un bit du texte chiffré est inversé avant la vérification. Le KEM seul ne fournit ni authentification d'identité ni protection des messages.</p>
          <div className="aegis-label">04 / PROTOCOLE DE RESTAURATION</div>
          <ul className="aegis-mission">{[[seenQuantum,"Examiner la menace quantique"],[rejected,"Détecter un paquet modifié"],[delivered,"Livrer un message intact"]].map(([ok,label])=><li key={String(label)} className={ok?"done":""}>{ok?"✓":"○"} {label}</li>)}</ul>
          <button className="aegis-primary" disabled={!ready||busy} onClick={onComplete}>{ready?"Restaurer la mémoire de 2024 ✦":"Mémoire verrouillée"}</button>
        </aside>
      </div>
      <section className="aegis-panel aegis-log"><div className="aegis-label">05 / JOURNAL DU CANAL</div>{log.map((line,i)=><p key={i}>› {line}</p>)}</section>
      <footer>SIMULATION PÉDAGOGIQUE : ML-KEM symbolique, pas une implémentation cryptographique. Les étiquettes de clés et de ciphertext KEM sont décoratives. AES-GCM réel, nonce aléatoire de 12 octets, usage local. L'identité d'Alice est supposée authentifiée. <a href="https://csrc.nist.gov/pubs/fips/203/final" target="_blank" rel="noreferrer">Source : NIST FIPS 203 ↗</a></footer>
    </div>
  </dialog>;
}

