
import { useState, useEffect, useRef } from "react";
import type { CSSProperties } from "react";

import {
  BatteryCharging,
  Cpu,
  Fingerprint,
  Smartphone,
  X,
  Check,
  Power,
  ArrowRight,
  RotateCcw,
  Activity,
  ScanLine,
  Sparkles,
} from "lucide-react";

import "./MobilisLab.css";

const components = [
  {
    id: "battery",
    name: "Batterie",
    code: "PWR-001",
    icon: BatteryCharging,
    color: "#E4C38B",
    offset: 130,
    description:
      "La batterie stocke l'énergie et alimente les composants électroniques.",
    detail:
      "Sans alimentation électrique, le processeur, le capteur tactile et l'écran ne peuvent pas fonctionner.",
  },
  {
    id: "processor",
    name: "Processeur",
    code: "CPU-002",
    icon: Cpu,
    color: "#8BD6F5",
    offset: 45,
    description:
      "Le processeur exécute les instructions informatiques et traite les données.",
    detail:
      "Il coordonne le fonctionnement des applications et réagit aux interactions de l'utilisateur.",
  },
  {
    id: "touch",
    name: "Capteur tactile",
    code: "TCH-003",
    icon: Fingerprint,
    color: "#BBA8E8",
    offset: -50,
    description:
      "Le capteur tactile détecte la position des doigts sur la surface de l'écran.",
    detail:
      "Les interactions physiques sont converties en signaux que le système peut interpréter.",
  },
  {
    id: "display",
    name: "Écran",
    code: "DSP-004",
    icon: Smartphone,
    color: "#8CDDD0",
    offset: -145,
    description:
      "L'écran affiche les images, les textes et les interfaces des applications.",
    detail:
      "Il fournit un retour visuel qui permet à l'utilisateur d'interagir avec le téléphone.",
  },
];

const diagnosticSteps = [
  "Alimentation électrique établie",
  "Processeur opérationnel",
  "Capteur tactile initialisé",
  "Affichage opérationnel",
];

interface MobilisLabProps {
  onClose: () => void;
  onComplete: () => void;
}

export default function MobilisLab({
  onClose,
  onComplete,
}: MobilisLabProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [selected, setSelected] = useState(0);

  const [installed, setInstalled] =
    useState<string[]>([]);

  const [testing, setTesting] = useState(false);

  const [diagnostic, setDiagnostic] = useState(0);

  const [online, setOnline] = useState(false);

  const active = components[selected];
  const ActiveIcon = active.icon;

  const progress = Math.round(
    (installed.length / components.length) * 100
  );

  const ready = installed.length === components.length;

  /* Accessible native dialog */

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  /* Sequential hardware diagnostics */

  useEffect(() => {
    if (!testing) return;

    if (diagnostic >= diagnosticSteps.length) {
      setTesting(false);
      setOnline(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setDiagnostic((previous) => previous + 1);
    }, 850);

    return () => window.clearTimeout(timer);
  }, [testing, diagnostic]);

  function installComponent() {
    if (testing || online) return;

    setInstalled((previous) =>
      previous.includes(active.id)
        ? previous
        : [...previous, active.id]
    );
  }

  function startDiagnostic() {
    if (!ready || testing || online) return;

    setDiagnostic(0);
    setTesting(true);
  }

  function resetLab() {
    setInstalled([]);
    setSelected(0);
    setDiagnostic(0);
    setTesting(false);
    setOnline(false);
  }

  return (
    <dialog
      ref={dialogRef}
      className="mobilis-dialog"
      aria-labelledby="mobilis-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="mobilis-lab">

        {/* Laboratory toolbar */}

        <header className="mobilis-header">
          <div className="mobilis-identity">
            <ScanLine size={23} />

            <div>
              <strong>MÉMOIRE / LABORATOIRE</strong>
              <small>ARCHIVE 001 · 2007</small>
            </div>
          </div>

          <div
            className={`mobilis-status ${
              online ? "online" : ""
            }`}
          >
            <span />

            {online
              ? "SYSTÈME OPÉRATIONNEL"
              : "ARTÉFACT EN RECONSTRUCTION"}
          </div>

          <button
            className="mobilis-close"
            onClick={onClose}
            aria-label="Fermer le laboratoire"
          >
            <X size={22} />
          </button>
        </header>

        {/* Introduction */}

        <section className="mobilis-heading">
          <p>EXPÉRIENCE INTERACTIVE / I</p>

          <h1 id="mobilis-title">
            La chirurgie <em>temporelle.</em>
          </h1>

          <p>
            Reconstituez les éléments essentiels
            d'un smartphone et redonnez vie
            à une innovation qui a transformé
            notre quotidien.
          </p>
        </section>

        <div className="mobilis-layout">

          {/* 3D reconstruction chamber */}

          <section className="mobilis-chamber">
            <div className="mobilis-chamber-label">
              <span>CHAMBRE DE RECONSTRUCTION</span>
              <span>FIG. 001</span>
            </div>

            <div
              className={[
                "mobilis-scene",
                ready ? "assembled" : "",
                testing ? "diagnosing" : "",
                online ? "online" : "",
              ].join(" ")}
              aria-hidden="true"
            >
              <div className="mobilis-floor" />

              <div className="mobilis-floor-ring ring-one" />
              <div className="mobilis-floor-ring ring-two" />
              <div className="mobilis-floor-ring ring-three" />

              <div className="mobilis-beam" />

              {/* Phone chassis */}

              <div className="mobilis-chassis" />

              {/* Floating components */}

              {components.map((component, index) => {
                const recovered =
                  installed.includes(component.id);

                const Icon = component.icon;

                return (
                  <div
                    key={component.id}
                    className={[
                      "mobilis-layer",
                      `layer-${component.id}`,
                      recovered ? "installed" : "",
                      selected === index
                        ? "selected"
                        : "",
                    ].join(" ")}
                    style={
                      {
                        "--layer-color": component.color,
                        "--offset": `${component.offset}px`,
                        "--installed-offset":
                          `${(3 - index) * 6}px`,
                        "--depth": index + 2,
                      } as CSSProperties
                    }
                  >
                    <div className="mobilis-layer-content">

                      {component.id === "battery" && (
                        <div className="battery-cells">
                          <span />
                          <span />
                          <span />
                        </div>
                      )}

                      {component.id === "processor" && (
                        <div className="circuit-pattern" />
                      )}

                      {component.id === "touch" && (
                        <div className="touch-grid" />
                      )}

                      {component.id === "display" &&
                        !online && (
                          <div className="screen-grid" />
                        )}

                      {component.id === "display" &&
                        online ? (
                          <div className="phone-interface">
                            <small>SYSTÈME INITIALISÉ</small>

                            <strong>2007</strong>

                            <div className="phone-apps">
                              {Array.from(
                                { length: 9 },
                                (_, i) => (
                                  <span key={i} />
                                )
                              )}
                            </div>

                            <small>MOBILIS</small>
                          </div>
                        ) : (
                          <Icon
                            size={40}
                            strokeWidth={1}
                          />
                        )}
                    </div>

                    {!recovered && (
                      <span className="layer-label">
                        {component.code}
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Energy pulse */}

              {testing && (
                <div className="mobilis-energy-pulse" />
              )}

              {online && (
                <div className="mobilis-awakening" />
              )}
            </div>

            <div className="mobilis-chamber-footer">
              <Activity size={16} />

              <span>
                {online
                  ? "DIAGNOSTIC TERMINÉ"
                  : testing
                    ? "ANALYSE DES CIRCUITS..."
                    : "EN ATTENTE DE COMPOSANTS"}
              </span>

              <strong>{progress}%</strong>
            </div>
          </section>

          {/* Component catalogue */}

          <section className="mobilis-controls">
            <div className="mobilis-section-label">
              01 — INVENTAIRE DES FRAGMENTS
            </div>

            <div className="mobilis-parts">
              {components.map((component, index) => {
                const Icon = component.icon;

                const recovered =
                  installed.includes(component.id);

                return (
                  <button
                    key={component.id}
                    onClick={() => setSelected(index)}
                    aria-pressed={selected === index}
                    className={[
                      "mobilis-part",
                      selected === index ? "active" : "",
                      recovered ? "recovered" : "",
                    ].join(" ")}
                    style={
                      {
                        "--part-color": component.color,
                      } as CSSProperties
                    }
                  >
                    <Icon size={25} strokeWidth={1.5} />

                    <div>
                      <strong>{component.name}</strong>

                      <small>
                        {recovered
                          ? "Intégré"
                          : component.code}
                      </small>
                    </div>

                    {recovered && <Check size={15} />}
                  </button>
                );
              })}
            </div>

            {/* Technical explanation */}

            <article
              className="mobilis-inspector"
              style={
                {
                  "--part-color": active.color,
                } as CSSProperties
              }
            >
              <ActiveIcon size={33} strokeWidth={1.2} />

              <div className="mobilis-inspector-label">
                ANALYSE / {active.code}
              </div>

              <h2>{active.name}</h2>

              <p>{active.description}</p>

              <p className="mobilis-detail">
                {active.detail}
              </p>

              <button
                className="mobilis-install"
                disabled={
                  installed.includes(active.id) ||
                  testing ||
                  online
                }
                onClick={installComponent}
              >
                {installed.includes(active.id)
                  ? "Composant intégré"
                  : "Réintégrer le composant"}

                {installed.includes(active.id)
                  ? <Check size={17} />
                  : <ArrowRight size={17} />}
              </button>
            </article>

            {/* Hardware diagnostic console */}

            <div className="mobilis-terminal">
              <div className="terminal-title">
                <Activity size={14} />

                DIAGNOSTIC MATÉRIEL

                <span className="terminal-indicator" />
              </div>

              {diagnosticSteps.map((step, index) => (
                <div
                  key={step}
                  className={`terminal-line ${
                    diagnostic > index ? "passed" : ""
                  }`}
                >
                  <span>
                    [{String(index + 1).padStart(2, "0")}]
                  </span>

                  <span>{step}</span>

                  <strong>
                    {diagnostic > index
                      ? "OK"
                      : testing && diagnostic === index
                        ? "..."
                        : "—"}
                  </strong>
                </div>
              ))}

              <span
                className="mobilis-sr-only"
                role="status"
              >
                {online
                  ? "Le diagnostic est terminé."
                  : testing
                    ? `${diagnostic} tests réussis sur 4`
                    : "Diagnostic en attente."}
              </span>
            </div>

            <button
              className="mobilis-power"
              disabled={!ready || testing || online}
              onClick={startDiagnostic}
            >
              <Power size={19} />

              {online
                ? "Système opérationnel"
                : testing
                  ? "Diagnostic en cours..."
                  : "Mettre sous tension"}
            </button>

            {/* Completion */}

            {online && (
              <div className="mobilis-success">
                <Sparkles size={26} />

                <h3>Le passé reprend vie.</h3>

                <p>
                  Vous avez restauré les principales
                  fonctions d'un smartphone :
                  alimenter, calculer, détecter
                  et afficher.
                </p>

                <button
                  className="mobilis-complete"
                  onClick={onComplete}
                >
                  Restaurer la mémoire de 2007

                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Laboratory footer */}

        <footer className="mobilis-footer">
          <span>
            Modèle pédagogique simplifié.
            Il ne reproduit pas exactement
            l'architecture de l'iPhone de 2007.
          </span>

          <button onClick={resetLab}>
            <RotateCcw size={15} />
            Recommencer
          </button>
        </footer>
      </div>
    </dialog>
  );
}
