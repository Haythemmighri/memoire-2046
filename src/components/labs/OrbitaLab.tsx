
import { useState, useEffect, useRef } from "react";

import {
  Rocket,
  X,
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Fuel,
  ArrowDown,
  ArrowRight,
  Radar,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import "./OrbitaLab.css";

type FlightStatus =
  | "ready"
  | "flying"
  | "paused"
  | "landed"
  | "crashed";

interface Flight {
  altitude: number;
  velocity: number;
  fuel: number;
  time: number;
  status: FlightStatus;
}

interface OrbitaLabProps {
  onClose: () => void;
  onComplete: () => void;
}

const GRAVITY = 9.81;
const MAX_THRUST = 25;
const DT = 0.1;
const SAFE_SPEED = 4;

function initialFlight(): Flight {
  return {
    altitude: 180,
    velocity: -15,
    fuel: 100,
    time: 0,
    status: "ready",
  };
}

function clamp(
  value: number,
  min: number,
  max: number
) {
  return Math.max(min, Math.min(max, value));
}

/* Educational automatic descent controller */

function guidance(flight: Flight) {
  const targetVelocity = -Math.min(
    22,
    Math.max(
      1.5,
      Math.sqrt(7 * flight.altitude)
    )
  );

  const desiredAcceleration =
    1.8 * (targetVelocity - flight.velocity);

  return clamp(
    (GRAVITY + desiredAcceleration) /
      MAX_THRUST * 100,
    0,
    100
  );
}

/* Simplified vertical flight physics */

function simulate(
  flight: Flight,
  throttle: number
): Flight {
  if (flight.status !== "flying") {
    return flight;
  }

  const power =
    flight.fuel > 0
      ? throttle / 100
      : 0;

  const effectivePower = Math.min(
    power,
    flight.fuel / (7 * DT)
  );

  const acceleration =
    MAX_THRUST * effectivePower - GRAVITY;

  const velocity =
    flight.velocity + acceleration * DT;

  const altitude =
    flight.altitude +
    (flight.velocity + velocity) * 0.5 * DT;

  const fuel = Math.max(
    0,
    flight.fuel - effectivePower * 7 * DT
  );

  if (altitude <= 0) {
    const fraction = clamp(
      flight.altitude /
        (flight.altitude - altitude),
      0,
      1
    );

    const impactVelocity =
      flight.velocity +
      acceleration * DT * fraction;

    return {
      altitude: 0,
      velocity: impactVelocity,
      fuel,
      time: flight.time + DT * fraction,
      status:
        Math.abs(impactVelocity) <= SAFE_SPEED
          ? "landed"
          : "crashed",
    };
  }

  return {
    altitude,
    velocity,
    fuel,
    time: flight.time + DT,
    status: "flying",
  };
}

export default function OrbitaLab({
  onClose,
  onComplete,
}: OrbitaLabProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [flight, setFlight] =
    useState<Flight>(initialFlight);

  const [thrust, setThrust] = useState(40);

  const [assisted, setAssisted] = useState(true);

  const recommended = guidance(flight);

  const appliedThrust =
    flight.fuel > 0
      ? assisted
        ? recommended
        : thrust
      : 0;

  const finished =
    flight.status === "landed" ||
    flight.status === "crashed";

  const acceleration =
    MAX_THRUST * appliedThrust / 100 -
    GRAVITY;

  const speed = Math.abs(flight.velocity);

  const rocketY =
    360 - clamp(flight.altitude, 0, 220) * 1.2;

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  /* Real-time simulation loop */

  useEffect(() => {
    if (flight.status !== "flying") return;

    const timer = window.setInterval(() => {
      setFlight((previous) =>
        simulate(
          previous,
          assisted
            ? guidance(previous)
            : thrust
        )
      );
    }, 100);

    return () => window.clearInterval(timer);
  }, [flight.status, assisted, thrust]);

  function toggleFlight() {
    setFlight((previous) => ({
      ...previous,
      status:
        previous.status === "flying"
          ? "paused"
          : "flying",
    }));
  }

  function restartFlight() {
    setFlight(initialFlight());
    setThrust(40);
  }

  const statusLabels: Record<FlightStatus, string> = {
    ready: "EN ATTENTE DE DÉCOLLAGE FINAL",
    flying: "DESCENTE EN COURS",
    paused: "MISSION EN PAUSE",
    landed: "ATTERRISSAGE CONFIRMÉ",
    crashed: "IMPACT DÉTECTÉ",
  };

  return (
    <dialog
      ref={dialogRef}
      className="orbita-dialog"
      aria-labelledby="orbita-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="orbita-lab">
        {/* Mission control header */}

        <header className="orbita-header">
          <Rocket size={26} />

          <div>
            <strong>MÉMOIRE / ORBITA</strong>
            <small>ARCHIVE 003 · 21.12.2015</small>
          </div>

          <span
            className={`orbita-status ${flight.status}`}
            role="status"
          >
            <span />
            {statusLabels[flight.status]}
          </span>

          <button
            className="orbita-close"
            onClick={onClose}
            aria-label="Fermer le laboratoire"
          >
            <X size={22} />
          </button>
        </header>

        <section className="orbita-heading">
          <p>LABORATOIRE DE NAVIGATION SPATIALE</p>

          <h1 id="orbita-title">
            Le retour <em>impossible.</em>
          </h1>

          <p>
            Ramenez un lanceur sur Terre.
            Contrôlez sa poussée, surveillez
            sa vitesse et économisez son carburant.
          </p>
        </section>

        {/* Real-time telemetry */}

        <section
          className="orbita-telemetry"
          aria-label="Télémétrie du vol"
        >
          {[
            {
              name: "ALTITUDE",
              value: flight.altitude.toFixed(1),
              unit: "m",
              icon: ArrowDown,
            },
            {
              name: "VITESSE",
              value: flight.velocity.toFixed(1),
              unit: "m/s",
              icon: Gauge,
            },
            {
              name: "CARBURANT",
              value: flight.fuel.toFixed(0),
              unit: "%",
              icon: Fuel,
            },
            {
              name: "TEMPS",
              value: flight.time.toFixed(1),
              unit: "s",
              icon: Radar,
            },
          ].map((metric) => {
            const Icon = metric.icon;

            return (
              <div
                className="orbita-metric"
                key={metric.name}
              >
                <Icon size={18} />

                <span>{metric.name}</span>

                <strong>
                  {metric.value}
                  <small>{metric.unit}</small>
                </strong>
              </div>
            );
          })}
        </section>

        <section className="orbita-layout">
          {/* Animated descent scene */}

          <article className="orbita-viewport">
            <div className="orbita-viewport-top">
              <span>CAMÉRA / DESCENTE TERMINALE</span>
              <span>● LIVE</span>
            </div>

            <svg
              viewBox="0 0 560 420"
              className="orbita-scene"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="orbita-sky"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#050a15"
                  />
                  <stop
                    offset="100%"
                    stopColor="#263e51"
                  />
                </linearGradient>

                <linearGradient id="orbita-metal">
                  <stop
                    offset="0%"
                    stopColor="#7f8c9c"
                  />
                  <stop
                    offset="45%"
                    stopColor="#f1f3f5"
                  />
                  <stop
                    offset="100%"
                    stopColor="#687484"
                  />
                </linearGradient>

                <linearGradient
                  id="orbita-flame"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#fff4d2"
                  />
                  <stop
                    offset="35%"
                    stopColor="#ffd18a"
                  />
                  <stop
                    offset="100%"
                    stopColor="#ed7438"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {/* Night atmosphere */}

              <rect
                width="560"
                height="420"
                fill="url(#orbita-sky)"
              />

              {Array.from(
                { length: 100 },
                (_, i) => (
                  <circle
                    key={i}
                    cx={(i * 83.7 + 15) % 560}
                    cy={(i * 57.1 + 12) % 330}
                    r={i % 8 === 0 ? 1 : 0.5}
                    fill="#dce6ef"
                    opacity={0.1 + i % 5 * 0.1}
                  />
                )
              )}

              {/* Moon */}

              <circle
                cx="460"
                cy="65"
                r="28"
                fill="#e4d9bb"
                opacity=".8"
              />

              <circle
                cx="470"
                cy="57"
                r="27"
                fill="#111d2d"
              />

              {/* Altitude measurement lines */}

              {[0, 50, 100, 150, 200].map((a) => (
                <g key={a}>
                  <line
                    x1="48"
                    y1={360 - a * 1.2}
                    x2="525"
                    y2={360 - a * 1.2}
                    stroke="#9aaebc"
                    strokeDasharray="3 8"
                    opacity=".18"
                  />

                  <text
                    x="15"
                    y={364 - a * 1.2}
                    fill="#a8b8c9"
                    fontSize="10"
                  >
                    {a}m
                  </text>
                </g>
              ))}

              {/* Distant mountains */}

              <path
                d="M0 337 L70 281 L112 320
                   L185 270 L270 330 L345 290
                   L430 328 L498 270 L560 320
                   V420 H0Z"
                fill="#142633"
              />

              <path
                d="M0 350 L90 316 L155 347
                   L235 321 L300 351 L430 319
                   L560 348 V420 H0Z"
                fill="#0c1b25"
              />

              {/* Landing platform */}

              <rect
                y="371"
                width="560"
                height="49"
                fill="#111a24"
              />

              <rect
                x="165"
                y="360"
                width="230"
                height="12"
                rx="2"
                fill="#344451"
                stroke="#ecaa79"
              />

              <ellipse
                cx="280"
                cy="362"
                rx="85"
                ry="8"
                fill="none"
                stroke="#ecaa79"
                strokeWidth="1"
                strokeDasharray="5 4"
              />

              {[175, 205, 355, 385].map((x) => (
                <circle
                  key={x}
                  cx={x}
                  cy="365"
                  r="2.5"
                  fill="#ffd18a"
                  className="orbita-platform-light"
                />
              ))}

              {/* Guidance trajectory */}

              <line
                x1="280"
                y1="25"
                x2="280"
                y2="360"
                stroke="#ecaa79"
                strokeDasharray="4 9"
                opacity=".28"
              />

              {/* Rocket */}

              <g
                className={`orbita-rocket ${flight.status}`}
                transform={`translate(280 ${rocketY})`}
              >
                {flight.status !== "crashed" && (
                  <>
                    {/* Flame controlled by thrust */}

                    {flight.status === "flying" &&
                      appliedThrust > 0 && (
                        <g className="orbita-exhaust">
                          <path
                            d={
                              `M-7 -12 L0 ${
                                10 + appliedThrust * 0.65
                              } L7 -12 Z`
                            }
                            fill="url(#orbita-flame)"
                          />

                          <path
                            d={
                              `M-3 -12 L0 ${
                                appliedThrust * 0.4
                              } L3 -12 Z`
                            }
                            fill="#fff3da"
                            opacity=".9"
                          />
                        </g>
                      )}

                    {/* Launch vehicle body */}

                    <rect
                      x="-12"
                      y="-105"
                      width="24"
                      height="93"
                      rx="5"
                      fill="url(#orbita-metal)"
                      stroke="#6c7b89"
                    />

                    <path
                      d="M-12 -100 Q0 -127 12 -100"
                      fill="url(#orbita-metal)"
                      stroke="#81909e"
                    />

                    <rect
                      x="-12"
                      y="-36"
                      width="24"
                      height="11"
                      fill="#303d4c"
                    />

                    <rect
                      x="-12"
                      y="-80"
                      width="24"
                      height="4"
                      fill="#475767"
                    />

                    <path
                      d="M-6 -18 H6 L10 -9 H-10 Z"
                      fill="#8793a2"
                    />

                    {/* Landing legs */}

                    <path
                      d="M-9 -29 L-24 -2 H-30
                         M9 -29 L24 -2 H30"
                      stroke="#c5cbd1"
                      strokeWidth="3"
                      fill="none"
                    />

                    <path
                      d="M-8 -55 L-18 -60 V-48
                         M8 -55 L18 -60 V-48"
                      stroke="#c5cbd1"
                      strokeWidth="2"
                      fill="none"
                    />
                  </>
                )}

                {flight.status === "crashed" && (
                  <g className="orbita-impact">
                    <circle
                      r="30"
                      fill="#ec743820"
                    />

                    {Array.from(
                      { length: 18 },
                      (_, i) => {
                        const angle =
                          i * Math.PI * 2 / 18;

                        return (
                          <line
                            key={i}
                            x1="0"
                            y1="0"
                            x2={Math.cos(angle) * 55}
                            y2={Math.sin(angle) * 55}
                            stroke="#ff9955"
                            strokeWidth="2"
                          />
                        );
                      }
                    )}
                  </g>
                )}
              </g>

              {/* Successful landing signal */}

              {flight.status === "landed" && (
                <ellipse
                  cx="280"
                  cy="362"
                  rx="100"
                  ry="12"
                  fill="#8cddd020"
                  stroke="#8cddd0"
                  className="orbita-success-ring"
                />
              )}

              <text
                x="535"
                y="25"
                textAnchor="end"
                fill="#ecaa79"
                fontSize="10"
              >
                T+ {flight.time.toFixed(1)} s
              </text>
            </svg>

            <div className="orbita-viewport-footer">
              <Radar size={15} />
              GUIDAGE DE DESCENTE

              <span>
                {flight.altitude.toFixed(1)} M
              </span>
            </div>
          </article>

          {/* Flight control panel */}

          <aside className="orbita-controls">
            <div className="orbita-label">
              01 / CONTRÔLE DE VOL
            </div>

            <h2>Centre de commande.</h2>

            <div className="orbita-mode">
              <button
                className={!assisted ? "active" : ""}
                disabled={finished}
                onClick={() => setAssisted(false)}
                aria-pressed={!assisted}
              >
                Pilotage manuel
              </button>

              <button
                className={assisted ? "active" : ""}
                disabled={finished}
                onClick={() => setAssisted(true)}
                aria-pressed={assisted}
              >
                Guidage assisté
              </button>
            </div>

            {/* Throttle controller */}

            <div className="orbita-throttle">
              <div className="orbita-throttle-title">
                <label htmlFor="rocket-thrust">
                  PUISSANCE DU MOTEUR
                </label>

                <strong>
                  {appliedThrust.toFixed(0)}%
                </strong>
              </div>

              <div className="orbita-power-display">
                {Array.from(
                  { length: 20 },
                  (_, i) => (
                    <span
                      key={i}
                      className={
                        appliedThrust >= (i + 1) * 5
                          ? "active"
                          : ""
                      }
                    />
                  )
                )}
              </div>

              <input
                id="rocket-thrust"
                type="range"
                min="0"
                max="100"
                step="1"
                value={appliedThrust}
                disabled={assisted || finished}
                onChange={(event) =>
                  setThrust(Number(event.target.value))
                }
              />

              <div className="orbita-throttle-scale">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Fuel reserve */}

            <div className="orbita-fuel">
              <div>
                <span>RÉSERVE DE CARBURANT</span>

                <strong>
                  {flight.fuel.toFixed(0)}%
                </strong>
              </div>

              <progress
                max={100}
                value={flight.fuel}
                aria-label="Carburant restant"
              />
            </div>

            {/* Educational guidance */}

            <div className="orbita-guidance">
              <span>ANALYSE DE LA TRAJECTOIRE</span>

              <p>
                Accélération verticale :{" "}
                <strong>
                  {acceleration.toFixed(2)} m/s²
                </strong>
              </p>

              <p>
                Poussée recommandée :{" "}
                <strong>
                  {recommended.toFixed(0)}%
                </strong>
              </p>

              <p>
                Vitesse d'atterrissage maximale :{" "}
                <strong>{SAFE_SPEED} m/s</strong>
              </p>

              <div
                className={
                  speed > 15
                    ? "orbita-warning"
                    : "orbita-safe"
                }
              >
                {speed > 15 ? (
                  <AlertTriangle size={18} />
                ) : (
                  <CheckCircle size={18} />
                )}

                {speed > 15
                  ? "Vitesse élevée : préparez le freinage."
                  : "Vitesse modérée : surveillez l'altitude."}
              </div>
            </div>

            <button
              className="orbita-start"
              disabled={finished}
              onClick={toggleFlight}
            >
              {flight.status === "flying" ? (
                <Pause size={20} />
              ) : (
                <Play size={20} />
              )}

              {flight.status === "flying"
                ? "Mettre en pause"
                : flight.status === "paused"
                  ? "Reprendre le vol"
                  : "Initialiser la descente"}
            </button>

            <button
              className="orbita-reset"
              onClick={restartFlight}
            >
              <RotateCcw size={16} />
              Recommencer la mission
            </button>
          </aside>
        </section>

        {/* Mission result */}

        {finished && (
          <section
            className={
              flight.status === "landed"
                ? "orbita-result success"
                : "orbita-result failure"
            }
          >
            {flight.status === "landed" ? (
              <CheckCircle size={38} />
            ) : (
              <AlertTriangle size={38} />
            )}

            <div>
              <div className="orbita-label">
                RAPPORT DE MISSION
              </div>

              <h2>
                {flight.status === "landed"
                  ? "L'impossible devient possible."
                  : "La mission doit être recommencée."}
              </h2>

              <p>
                Vitesse au contact :{" "}
                {Math.abs(flight.velocity).toFixed(2)}
                {" "}m/s — carburant restant :{" "}
                {flight.fuel.toFixed(0)}%.
              </p>

              {flight.status === "landed" ? (
                <>
                  <p>
                    La maîtrise de la poussée permet
                    de ralentir le lanceur et de
                    récupérer son premier étage.
                    Cette capacité ouvre la voie
                    à la réutilisation.
                  </p>

                  <button
                    className="orbita-complete"
                    onClick={onComplete}
                  >
                    Restaurer la mémoire de 2015
                    <ArrowRight size={18} />
                  </button>
                </>
              ) : (
                <p>
                  Essayez de freiner plus tôt ou
                  activez le guidage assisté.
                </p>
              )}
            </div>
          </section>
        )}

        <footer className="orbita-footer">
          Simulation pédagogique unidimensionnelle.
          La masse, la poussée et la consommation
          sont simplifiées. Les paramètres ne
          reproduisent pas les performances réelles
          de Falcon 9.
        </footer>
      </div>
    </dialog>
  );
}
