
import { useState, useEffect, useRef } from "react";

import {
  Brain,
  X,
  ScanLine,
  Activity,
  ArrowRight,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import "./SynapsisLab.css";

type Pattern = "vertical" | "horizontal" | "cross";

const patterns: Record<Pattern, number[]> = {
  vertical: [
    0, 0, 1, 0, 0,
    0, 0, 1, 0, 0,
    0, 0, 1, 0, 0,
    0, 0, 1, 0, 0,
    0, 0, 1, 0, 0,
  ],

  horizontal: [
    0, 0, 0, 0, 0,
    0, 0, 0, 0, 0,
    1, 1, 1, 1, 1,
    0, 0, 0, 0, 0,
    0, 0, 0, 0, 0,
  ],

  cross: [
    0, 0, 1, 0, 0,
    0, 0, 1, 0, 0,
    1, 1, 1, 1, 1,
    0, 0, 1, 0, 0,
    0, 0, 1, 0, 0,
  ],
};

const verticalKernel = [
  -1, 2, -1,
  -1, 2, -1,
  -1, 2, -1,
];

const horizontalKernel = [
  -1, -1, -1,
   2,  2,  2,
  -1, -1, -1,
];

/* Simplified convolution followed by ReLU */

function convolve(image: number[], kernel: number[]) {
  const output: number[] = [];

  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      let value = 0;

      for (let ky = 0; ky < 3; ky++) {
        for (let kx = 0; kx < 3; kx++) {
          value +=
            image[(y + ky) * 5 + x + kx] *
            kernel[ky * 3 + kx];
        }
      }

      output.push(Math.max(0, value));
    }
  }

  return output;
}

function analyseImage(image: number[]) {
  const vertical = convolve(
    image,
    verticalKernel
  );

  const horizontal = convolve(
    image,
    horizontalKernel
  );

  const v = Math.max(...vertical);
  const h = Math.max(...horizontal);

  let prediction = "Motif indéterminé";

  if (v >= 3 && h >= 3) {
    prediction = "Croix";
  } else if (v >= 3) {
    prediction = "Ligne verticale";
  } else if (h >= 3) {
    prediction = "Ligne horizontale";
  }

  return {
    vertical,
    horizontal,
    v,
    h,
    prediction,
  };
}

interface SynapsisLabProps {
  onClose: () => void;
  onComplete: () => void;
}

export default function SynapsisLab({
  onClose,
  onComplete,
}: SynapsisLabProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [pixels, setPixels] = useState<number[]>(
    Array(25).fill(0)
  );

  const [stage, setStage] = useState(0);

  const [running, setRunning] = useState(false);

  const [result, setResult] = useState<
    ReturnType<typeof analyseImage> | null
  >(null);

  const success =
    stage === 4 &&
    result?.prediction === "Croix";

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  /* Sequential processing animation */

  useEffect(() => {
    if (!running) return;

    if (stage >= 4) {
      setRunning(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStage((previous) => previous + 1);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [running, stage]);

  function resetAnalysis() {
    setStage(0);
    setResult(null);
  }

  function togglePixel(index: number) {
    if (running) return;

    setPixels((previous) =>
      previous.map((pixel, i) =>
        index === i ? 1 - pixel : pixel
      )
    );

    resetAnalysis();
  }

  function loadPattern(pattern: Pattern) {
    if (running) return;

    setPixels([...patterns[pattern]]);
    resetAnalysis();
  }

  function startAnalysis() {
    if (running) return;

    setResult(analyseImage(pixels));
    setStage(1);
    setRunning(true);
  }

  const layerSizes = [5, 7, 5, 3];

  const layers = layerSizes.map(
    (count, layerIndex) =>
      Array.from({ length: count }, (_, index) => ({
        x: 35 + layerIndex * 100,
        y: 125 + (index - (count - 1) / 2) * 30,
      }))
  );

  return (
    <dialog
      ref={dialogRef}
      className="synapsis-dialog"
      aria-labelledby="synapsis-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <main className="synapsis-lab">
        <header className="synapsis-header">
          <Brain size={26} />

          <div>
            <strong>MÉMOIRE / SYNAPSIS</strong>
            <small>ARCHIVE 002 · 2012</small>
          </div>

          <span className="synapsis-header-status">
            {running
              ? "TRAITEMENT EN COURS"
              : stage === 4
                ? "ANALYSE TERMINÉE"
                : "RÉSEAU EN VEILLE"}
          </span>

          <button
            onClick={onClose}
            aria-label="Fermer le laboratoire"
          >
            <X size={22} />
          </button>
        </header>

        <section className="synapsis-heading">
          <p>LABORATOIRE DE PERCEPTION ARTIFICIELLE</p>

          <h1 id="synapsis-title">
            L'esprit <em>artificiel.</em>
          </h1>

          <p>
            Une machine ne voit pas comme nous.
            Elle transforme les images en nombres,
            extrait des caractéristiques et
            identifie des motifs.
          </p>
        </section>

        <div className="synapsis-mission">
          <Sparkles size={23} />

          <div>
            <strong>MISSION 002</strong>

            <p>
              Créez une croix sur la rétine numérique
              et permettez à la machine de la reconnaître.
            </p>
          </div>
        </div>

        <section className="synapsis-layout">
          {/* IMAGE INPUT */}

          <article className="synapsis-input">
            <div className="synapsis-label">
              01 / RÉTINE NUMÉRIQUE
            </div>

            <h2>Dessiner la perception.</h2>

            <p>
              Activez les pixels pour créer
              une forme binaire.
            </p>

            <div className="synapsis-pixel-grid">
              {pixels.map((pixel, index) => (
                <button
                  key={index}
                  disabled={running}
                  aria-pressed={pixel === 1}
                  aria-label={
                    `Pixel ${Math.floor(index / 5) + 1}, ` +
                    `${index % 5 + 1}`
                  }
                  className={
                    pixel ? "pixel active" : "pixel"
                  }
                  onClick={() => togglePixel(index)}
                />
              ))}
            </div>

            <div className="synapsis-presets">
              <button
                disabled={running}
                onClick={() => loadPattern("vertical")}
              >
                Verticale
              </button>

              <button
                disabled={running}
                onClick={() => loadPattern("horizontal")}
              >
                Horizontale
              </button>

              <button
                disabled={running}
                onClick={() => loadPattern("cross")}
              >
                Croix
              </button>

              <button
                disabled={running}
                onClick={() => {
                  setPixels(Array(25).fill(0));
                  resetAnalysis();
                }}
              >
                <RotateCcw size={14} />
                Effacer
              </button>
            </div>

            <button
              className="synapsis-scan"
              onClick={startAnalysis}
              disabled={running}
            >
              <ScanLine size={19} />

              {running
                ? "Analyse en cours..."
                : "Analyser l'image"}
            </button>
          </article>

          {/* NEURAL NETWORK VISUALIZATION */}

          <article className="synapsis-network">
            <div className="synapsis-label">
              02 / PROPAGATION DE L'INFORMATION
            </div>

            <div className="synapsis-brain-halo" />

            <svg
              viewBox="0 0 370 250"
              className="synapsis-graph"
              aria-hidden="true"
            >
              <g>
                {layers.slice(0, -1).map(
                  (layer, layerIndex) =>
                    layer.map((a, i) =>
                      layers[layerIndex + 1].map(
                        (b, j) => (
                          <line
                            key={`${layerIndex}-${i}-${j}`}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            className={
                              stage >= layerIndex + 2
                                ? "synapsis-connection lit"
                                : "synapsis-connection"
                            }
                          />
                        )
                      )
                    )
                )}
              </g>

              {layers.map((layer, layerIndex) =>
                layer.map((node, i) => (
                  <g
                    key={`node-${layerIndex}-${i}`}
                    className={
                      stage >= layerIndex + 1
                        ? "synapsis-neuron lit"
                        : "synapsis-neuron"
                    }
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={12}
                    />

                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={4}
                    />
                  </g>
                ))
              )}

              {[
                "ENTRÉE",
                "FILTRES",
                "ACTIVATION",
                "SORTIE",
              ].map((label, i) => (
                <text
                  key={label}
                  x={35 + i * 100}
                  y={245}
                  textAnchor="middle"
                  fill="#a9a1be"
                  fontSize="8"
                >
                  {label}
                </text>
              ))}
            </svg>

            <div
              className="synapsis-processing"
              role="status"
            >
              <Activity size={15} />

              {[
                "En attente d'une image",
                "Lecture de la matrice de pixels",
                "Application des filtres",
                "Extraction des caractéristiques",
                "Classification terminée",
              ][stage]}
            </div>
          </article>
        </section>

        {/* FEATURE MAPS */}

        <section className="synapsis-features">
          {[
            {
              name: "Filtre vertical",
              kernel: verticalKernel,
              values: result?.vertical,
              activation: result?.v,
            },
            {
              name: "Filtre horizontal",
              kernel: horizontalKernel,
              values: result?.horizontal,
              activation: result?.h,
            },
          ].map((feature) => (
            <article
              key={feature.name}
              className="synapsis-feature"
            >
              <div className="synapsis-label">
                EXTRACTION / CONVOLUTION 3×3
              </div>

              <h3>{feature.name}</h3>

              <div className="synapsis-matrices">
                <div>
                  <small>NOYAU</small>

                  <div className="synapsis-matrix">
                    {feature.kernel.map((value, i) => (
                      <span
                        key={i}
                        className={
                          value > 0 ? "positive" : ""
                        }
                      >
                        {value}
                      </span>
                    ))}
                  </div>
                </div>

                <ArrowRight size={22} />

                <div>
                  <small>ACTIVATION</small>

                  <div className="synapsis-matrix">
                    {(stage >= 2 && feature.values
                      ? feature.values
                      : Array(9).fill(0)
                    ).map((value, i) => (
                      <span
                        key={i}
                        style={{
                          background:
                            `rgba(187,168,232,${value / 8})`,
                        }}
                      >
                        {value}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p>
                Activation maximale :{" "}
                <strong>
                  {stage >= 2
                    ? feature.activation ?? 0
                    : "—"}
                </strong>
              </p>
            </article>
          ))}
        </section>

        {/* FINAL CLASSIFICATION */}

        {stage === 4 && result && (
          <section className="synapsis-result">
            <Brain size={42} strokeWidth={1.2} />

            <div>
              <div className="synapsis-label">
                03 / RÉSULTAT
              </div>

              <h2>{result.prediction}</h2>

              <p>
                La classification utilise les
                activations maximales des deux
                filtres pour identifier un motif.
              </p>

              {success ? (
                <button
                  className="synapsis-complete"
                  onClick={onComplete}
                >
                  Restaurer la mémoire de 2012

                  <ArrowRight size={18} />
                </button>
              ) : (
                <p className="synapsis-hint">
                  Essayez de dessiner une croix
                  pour terminer la mission.
                </p>
              )}
            </div>
          </section>
        )}

        <footer className="synapsis-footer">
          Modèle pédagogique : convolutions réelles,
          filtres définis manuellement et classification
          par règles. Le réseau affiché est un schéma
          illustratif, pas un modèle AlexNet entraîné.
        </footer>
      </main>
    </dialog>
  );
}
