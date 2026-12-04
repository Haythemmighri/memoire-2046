
import { useState, useEffect } from "react";
import type { CSSProperties } from "react";

import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "motion/react";

import {
  Smartphone,
  Brain,
  Rocket,
  Atom,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  Check,
  Lock,
  Orbit,
} from "lucide-react";

import { rooms } from "../data/rooms";
import MobilisLab from "../components/labs/MobilisLab";
import SynapsisLab from "../components/labs/SynapsisLab";
import "./Museum.css";
import OrbitaLab from "../components/labs/OrbitaLab";
import GenesisLab from "../components/labs/GenesisLab";
import QuantaLab from "../components/labs/QuantaLab";
import AegisLab from "../components/labs/AegisLab";
import FutureRoom from "../components/labs/FutureRoom";
import MuseumSound from "../components/MuseumSound";
import TemporalTransition from "../components/TemporalTransition";
const icons = [
  Smartphone,
  Brain,
  Rocket,
  Atom,
  Sparkles,
  ShieldCheck,
];

const roman = ["I", "II", "III", "IV", "V", "VI"];

function position(index: number) {
  const angle =
    -Math.PI / 2 + index * (2 * Math.PI / rooms.length);

  return {
    x: 300 + 190 * Math.cos(angle),
    y: 300 + 190 * Math.sin(angle),
  };
}

function loadRestored(): string[] {
  try {
    const saved = JSON.parse(
      localStorage.getItem("memoire-atlas") || "[]"
    );

    return Array.isArray(saved)
      ? rooms
          .filter((room) => saved.includes(room.id))
          .map((room) => room.id)
      : [];
  } catch {
    return [];
  }
}

interface MuseumProps {
  onBack: () => void;
}

export default function Museum({ onBack }: MuseumProps) {
  const [selected, setSelected] = useState(0);
  const [restored, setRestored] =
    useState<string[]>(loadRestored);

  const [burstId, setBurstId] =
    useState<string | null>(null);

  const [activeLab, setActiveLab] =
  useState<string | null>(null);

const [pendingLab, setPendingLab] =
  useState<string | null>(null);

  const reducedMotion = useReducedMotion();

  const room = rooms[selected];
  const ArtifactIcon = icons[selected] ?? Orbit;

  const completed = restored.includes(room.id);

const availableLabs = [
  "mobilis",
  "synapsis",
  "orbita",
  "quanta",
  "genesis",
  "aegis",
];

const hasLaboratory = availableLabs.includes(room.id);

  const progress = Math.round(
    (restored.length / rooms.length) * 100
  );

  const allRestored =
    restored.length === rooms.length;

  useEffect(() => {
    try {
      localStorage.setItem(
        "memoire-atlas",
        JSON.stringify(restored)
      );
    } catch {
      // Continue without persistent storage.
    }
  }, [restored]);

  useEffect(() => {
    if (!burstId) return;

    const timeout = window.setTimeout(() => {
      setBurstId(null);
    }, 1500);

    return () => window.clearTimeout(timeout);
  }, [burstId]);

  function restoreMemory(id: string = room.id) {
    if (restored.includes(id)) return;

    setBurstId(id);

    setRestored((previous) =>
      previous.includes(id)
        ? previous
        : [...previous, id]
    );
  }

  function completeLaboratory() {
    if (activeLab) {
      restoreMemory(activeLab);
    }

setPendingLab("future");
  }

  function changeRoom(direction: number) {
    setSelected(
      (previous) =>
        (previous + direction + rooms.length) %
        rooms.length
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="atlas"
        style={
          {
            "--accent": room.color,
            "--integrity": progress / 100,
          } as CSSProperties
        }
      >
        <div
          className="atlas-grain"
          aria-hidden="true"
        />

        {/* HEADER */}

        <header className="atlas-header">
          <button
            className="atlas-back"
            onClick={onBack}
          >
            <ArrowLeft size={16} />
            Retour
          </button>

          <div className="atlas-brand">
            MÉMOIRE <span>2046</span>
          </div>

          <div className="atlas-edition">
            NUIT DE L'INFO
            <span>ÉDITION XX</span>
          </div>
        </header>

        {/* MAIN HEADING */}

        <section className="atlas-heading">
          <div className="atlas-kicker">
            <span />
            COLLECTION I — CHRONIQUES TECHNOLOGIQUES
            <span />
          </div>

          <h1>
            Le génie <em>humain.</em>
          </h1>

          <p>
            Les inventions d'hier.
            Les fondations du monde de demain.
          </p>
        </section>

        {/* CELESTIAL ATLAS */}

        <section className="atlas-layout">
          <div className="atlas-observatory">
            <div className="atlas-coordinate">
              CHRONOGRAPHE / 001
              <br />
              2006 — 2026
            </div>

            <div className="atlas-dial">
              {/* TEMPORAL DISTORTION */}

              {!reducedMotion && (
                <>
                  <div
                    key={`warp-${room.id}`}
                    className="temporal-warp"
                    aria-hidden="true"
                  >
                    {Array.from(
                      { length: 48 },
                      (_, i) => (
                        <span
                          key={i}
                          className="warp-ray"
                          style={
                            {
                              "--angle": `${i * 7.5}deg`,
                              "--delay":
                                `${(i % 8) * 0.035}s`,
                              "--length":
                                `${25 + (i % 5) * 18}px`,
                            } as CSSProperties
                          }
                        />
                      )
                    )}
                  </div>

                  <div
                    className="temporal-radar"
                    aria-hidden="true"
                  />

                  {burstId && (
                    <div
                      key={burstId}
                      className="reconstruction-wave"
                      aria-hidden="true"
                    >
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                  )}
                </>
              )}

              {/* ASTRONOMICAL SVG */}

              <svg
                viewBox="0 0 600 600"
                className="atlas-chart"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="atlas-halo">
                    <stop
                      offset="0%"
                      stopColor={room.color}
                      stopOpacity=".22"
                    />
                    <stop
                      offset="100%"
                      stopColor={room.color}
                      stopOpacity="0"
                    />
                  </radialGradient>

                  <linearGradient
                    id="atlas-brass"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor="#725e3b"
                    />
                    <stop
                      offset="50%"
                      stopColor="#e4c38b"
                    />
                    <stop
                      offset="100%"
                      stopColor="#725e3b"
                    />
                  </linearGradient>
                </defs>

                <motion.circle
                  cx="300"
                  cy="300"
                  r="270"
                  fill="url(#atlas-halo)"
                  animate={{
                    opacity: reducedMotion
                      ? 1
                      : [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 7,
                    repeat: reducedMotion ? 0 : Infinity,
                    ease: "easeInOut",
                  }}
                />

                {/* ANIMATED STARS */}

                {Array.from(
                  { length: 180 },
                  (_, i) => {
                    const opacity =
                      0.12 + (i % 5) * 0.1;

                    return (
                      <motion.circle
                        key={`star-${i}`}
                        cx={(i * 97.13 + 14) % 600}
                        cy={(i * 53.71 + 22) % 600}
                        r={i % 9 === 0 ? 1.3 : 0.5}
                        fill="#dccbb0"
                        animate={{
                          opacity:
                            i % 9 === 0 && !reducedMotion
                              ? [
                                  opacity,
                                  opacity + 0.4,
                                  opacity,
                                ]
                              : opacity,
                        }}
                        transition={{
                          duration: 3 + (i % 5),
                          repeat:
                            i % 9 === 0 && !reducedMotion
                              ? Infinity
                              : 0,
                          ease: "easeInOut",
                        }}
                      />
                    );
                  }
                )}

                {/* ENGRAVED RINGS */}

                {[
                  82, 106, 140, 172,
                  190, 216, 250, 264,
                ].map((radius) => (
                  <circle
                    key={radius}
                    cx="300"
                    cy="300"
                    r={radius}
                    fill="none"
                    stroke="url(#atlas-brass)"
                    strokeWidth={
                      radius === 250 ? 1.1 : 0.6
                    }
                    strokeDasharray={
                      radius === 216
                        ? "2 5"
                        : undefined
                    }
                    opacity={
                      radius === 250 ? 0.8 : 0.38
                    }
                  />
                ))}

                {/* ROTATING MEASUREMENT MARKS */}

                <motion.g
                  animate={{
                    rotate: reducedMotion
                      ? 0
                      : [0, 360],
                  }}
                  transition={{
                    duration: 160,
                    repeat: reducedMotion ? 0 : Infinity,
                    ease: "linear",
                  }}
                  style={{
                    transformOrigin: "300px 300px",
                    transformBox: "view-box",
                  }}
                >
                  {Array.from(
                    { length: 180 },
                    (_, i) => {
                      const a = i * Math.PI / 90;
                      const inner =
                        i % 5 === 0 ? 241 : 246;

                      return (
                        <line
                          key={i}
                          x1={300 + inner * Math.cos(a)}
                          y1={300 + inner * Math.sin(a)}
                          x2={300 + 250 * Math.cos(a)}
                          y2={300 + 250 * Math.sin(a)}
                          stroke="#c9ac78"
                          strokeWidth={
                            i % 5 === 0 ? 1 : 0.5
                          }
                          opacity=".65"
                        />
                      );
                    }
                  )}
                </motion.g>

                <path
                  d="M300 128 L449 386 L151 386 Z"
                  stroke="#b69d72"
                  strokeWidth=".5"
                  fill="none"
                  opacity=".35"
                />

                <path
                  d="M300 472 L151 214 L449 214 Z"
                  stroke="#b69d72"
                  strokeWidth=".5"
                  fill="none"
                  opacity=".35"
                />

                {/* HISTORICAL CONNECTIONS */}

                {rooms.map((item, i) => {
                  const p = position(i);

                  const next = position(
                    (i + 1) % rooms.length
                  );

                  const recovered =
                    restored.includes(item.id);

                  return (
                    <g key={item.id}>
                      <line
                        x1={p.x}
                        y1={p.y}
                        x2={next.x}
                        y2={next.y}
                        stroke="#b69d72"
                        strokeWidth=".7"
                        opacity=".28"
                      />

                      <motion.line
                        x1={300}
                        y1={300}
                        x2={p.x}
                        y2={p.y}
                        stroke={item.color}
                        strokeWidth={
                          selected === i ? 1.7 : 1
                        }
                        strokeDasharray={
                          recovered
                            ? undefined
                            : "3 6"
                        }
                        animate={{
                          opacity:
                            recovered || selected === i
                              ? 0.95
                              : 0.25,
                        }}
                      />
                    </g>
                  );
                })}

                {/* SELECTION INDICATOR */}

                <motion.g
                  animate={{
                    rotate:
                      selected * (360 / rooms.length),
                  }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 110,
                          damping: 20,
                        }
                  }
                  style={{
                    transformOrigin: "300px 300px",
                    transformBox: "view-box",
                  }}
                >
                  <path
                    d="M300 92 L294 105 L306 105 Z"
                    fill={room.color}
                  />

                  <circle
                    cx="300"
                    cy="110"
                    r="47"
                    stroke={room.color}
                    fill="none"
                    strokeWidth=".8"
                    opacity=".5"
                  />
                </motion.g>

                {/* FLOWING ENERGY PARTICLES */}

                {!reducedMotion &&
                  rooms.map((item, index) => {
                    const p = position(index);

                    return (
                      <g key={`energy-${item.id}`}>
                        {[0, 1, 2].map((particle) => (
                          <motion.circle
                            key={particle}
                            className="atlas-energy-particle"
                            r={particle === 0 ? 2.6 : 1.5}
                            fill={item.color}
                            style={{
                              filter:
                                `drop-shadow(0 0 6px ${item.color})`,
                            }}
                            initial={{
                              cx: 300,
                              cy: 300,
                              opacity: 0,
                            }}
                            animate={{
                              cx: [300, p.x],
                              cy: [300, p.y],
                              opacity: [0, 1, 1, 0],
                            }}
                            transition={{
                              duration: 3.5 + index * 0.2,
                              delay: particle * 1.2,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                          />
                        ))}
                      </g>
                    );
                  })}

                {/* ORBITING PARTICLES */}

                {!reducedMotion &&
                  [108, 150, 245].map((radius, i) => (
                    <motion.g
                      key={`orbit-${i}`}
                      className="atlas-orbital-particle"
                      animate={{
                        rotate: i % 2
                          ? [360, 0]
                          : [0, 360],
                      }}
                      transition={{
                        duration: 18 + i * 14,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      style={{
                        transformOrigin: "300px 300px",
                        transformBox: "view-box",
                      }}
                    >
                      <circle
                        cx={300 + radius}
                        cy={300}
                        r={2.5}
                        fill="#e4c38b"
                        style={{
                          filter:
                            "drop-shadow(0 0 7px #e4c38b)",
                        }}
                      />
                      <circle
                        cx={300 + radius - 4}
                        cy={292}
                        r={1}
                        fill="#e4c38b"
                        opacity={0.45}
                      />
                    </motion.g>
                  ))}

                {/* CENTRAL ENERGY WAVES */}

                {!reducedMotion &&
                  [0, 1, 2].map((wave) => (
                    <motion.circle
                      key={`wave-${wave}`}
                      cx={300}
                      cy={300}
                      fill="none"
                      stroke={room.color}
                      strokeWidth=".8"
                      initial={{
                        r: 65,
                        opacity: 0,
                      }}
                      animate={{
                        r: [65, 220],
                        opacity: [0, 0.35, 0],
                      }}
                      transition={{
                        duration: 5,
                        delay: wave * 1.7,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                  ))}
              </svg>

              {/* CENTRAL CAPSULE */}

              <div className="atlas-origin">
                <Orbit size={25} strokeWidth={1} />
                <strong>2046</strong>
                <small>POINT D'ORIGINE</small>
              </div>

              {/* INTERACTIVE ARTIFACTS */}

              {rooms.map((item, i) => {
                const p = position(i);
                const Icon = icons[i] ?? Orbit;

                const active = selected === i;
                const recovered =
                  restored.includes(item.id);

                return (
                  <button
                    key={item.id}
                    className={[
                      "atlas-artifact",
                      active ? "is-active" : "",
                      recovered ? "is-restored" : "",
                    ].join(" ")}
                    style={
                      {
                        left: `${p.x / 6}%`,
                        top: `${p.y / 6}%`,
                        "--artifact-color": item.color,
                      } as CSSProperties
                    }
                    onClick={() => setSelected(i)}
                    aria-pressed={active}
                    aria-label={
                      `${item.year}, ${item.title}` +
                      (recovered
                        ? ", mémoire restaurée"
                        : "")
                    }
                  >
                    <span className="atlas-medallion">
                      <Icon
                        size={27}
                        strokeWidth={1.3}
                      />

                      {recovered && (
                        <span className="atlas-check">
                          <Check size={11} />
                        </span>
                      )}

                      {!reducedMotion &&
                        burstId === item.id && (
                          <span
                            className="restoration-burst"
                            aria-hidden="true"
                          >
                            {Array.from(
                              { length: 18 },
                              (_, particle) => {
                                const angle =
                                  particle *
                                  (2 * Math.PI / 18);

                                const distance =
                                  60 +
                                  (particle % 3) * 16;

                                return (
                                  <motion.span
                                    key={particle}
                                    className="restoration-spark"
                                    style={{
                                      background: item.color,
                                      boxShadow:
                                        `0 0 10px ${item.color}`,
                                    }}
                                    initial={{
                                      x: 0,
                                      y: 0,
                                      opacity: 1,
                                      scale: 0.5,
                                    }}
                                    animate={{
                                      x:
                                        Math.cos(angle) *
                                        distance,
                                      y:
                                        Math.sin(angle) *
                                        distance,
                                      opacity: [1, 1, 0],
                                      scale: [0.5, 1.5, 0],
                                    }}
                                    transition={{
                                      duration: 0.9,
                                      ease: "easeOut",
                                    }}
                                  />
                                );
                              }
                            )}
                          </span>
                        )}
                    </span>

                    <span className="atlas-artifact-year">
                      {item.year}
                    </span>

                    <span className="atlas-artifact-name">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="atlas-caption">
              INSTRUMENT DE RECONSTRUCTION TEMPORELLE
            </div>
          </div>

          {/* EXHIBITION CATALOGUE */}

          <article className="atlas-catalogue">
            <div className="atlas-catalogue-top">
              <span>
                FRAGMENT {roman[selected]}
              </span>

              <span className="atlas-verified">
                <span />
                FAIT HISTORIQUE
              </span>
            </div>

            <AnimatePresence
              mode="wait"
              initial={false}
            >
              <motion.div
                key={room.id}
                initial={{
                  opacity: 0,
                  y: reducedMotion ? 0 : 25,
                  filter: reducedMotion
                    ? "blur(0px)"
                    : "blur(8px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                }}
                exit={{
                  opacity: 0,
                  y: reducedMotion ? 0 : -15,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.4,
                }}
              >
                <div className="atlas-artwork">
                  <div className="atlas-artwork-year">
                    {room.year}
                  </div>

                  <div className="atlas-artwork-rings" />

                  <ArtifactIcon
                    className="atlas-artwork-icon"
                    size={100}
                    strokeWidth={0.75}
                  />

                  <span className="atlas-artwork-index">
                    FIG. 0{selected + 1}
                  </span>
                </div>

                <p className="atlas-category">
                  {room.category}
                </p>

                <h2>{room.title}</h2>

                <p className="atlas-description">
                  {room.description}
                </p>

                <div className="atlas-impact">
                  <span>
                    POURQUOI CETTE INVENTION COMPTE
                  </span>

                  <p>{room.impact}</p>
                </div>

                <a
                  className="atlas-source"
                  href={room.source}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consulter la source historique
                  <ArrowUpRight size={13} />
                </a>
              </motion.div>
            </AnimatePresence>

            {/* RESTORATION AND LABORATORY BUTTON */}

            <motion.button
              className="atlas-restore"
              disabled={completed && !hasLaboratory}
              onClick={() => {
                if (hasLaboratory) {
                  setPendingLab(room.id);
                } else {
                  restoreMemory();
                }
              }}
              whileTap={
                reducedMotion
                  ? undefined
                  : { scale: 0.97 }
              }
            >
              {hasLaboratory
                ? completed
                  ? "Revisiter le laboratoire"
                  : "Entrer dans le laboratoire"
                : completed
                  ? "Mémoire reconstruite"
                  : "Restaurer ce fragment"}

              {completed && !hasLaboratory ? (
                <Check size={18} />
              ) : (
                <ArrowRight size={18} />
              )}
            </motion.button>

            {/* NAVIGATION */}

            <div className="atlas-navigation">
              <button
                onClick={() => changeRoom(-1)}
                aria-label="Innovation précédente"
              >
                <ArrowLeft size={18} />
              </button>

              <span>
                0{selected + 1}
                <i> / </i>
                0{rooms.length}
              </span>

              <button
                onClick={() => changeRoom(1)}
                aria-label="Innovation suivante"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </article>
        </section>

        {/* HISTORICAL TIMELINE */}

        <section
          className="atlas-timeline"
          aria-label="Chronologie des innovations"
        >
          {rooms.map((item, i) => (
            <button
              key={item.id}
              className={
                selected === i ? "is-current" : ""
              }
              onClick={() => setSelected(i)}
              aria-pressed={selected === i}
            >
              <span className="atlas-timeline-point" />

              <strong>{item.year}</strong>
              <small>{item.name}</small>

              {restored.includes(item.id) && (
                <Check size={12} />
              )}
            </button>
          ))}
        </section>

        {/* RECONSTRUCTION PROGRESS */}

        <section className="atlas-bottom">
          <div className="atlas-progress">
            <div className="atlas-progress-heading">
              <span>INTÉGRITÉ DE L'ARCHIVE</span>
              <strong>{progress}%</strong>
            </div>

            <div
              className="atlas-progress-track"
              role="progressbar"
              aria-label="Intégrité de l'archive"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <motion.div
                initial={false}
                animate={{
                  width: `${progress}%`,
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.7,
                  ease: "easeOut",
                }}
              />
            </div>

            <small role="status">
              {restored.length} fragments sur{" "}
              {rooms.length} reconstitués
            </small>
          </div>

          {/* SECRET ROOM */}

          <div
            className={`atlas-secret ${
              allRestored ? "is-unlocked" : ""
            }`}
            role="status"
          >
            {allRestored ? (
              <Sparkles size={22} />
            ) : (
              <Lock size={20} />
            )}

            <div>
              <strong>SALLE 000</strong>

              <span>
                {allRestored
                  ? "Le futur reste à inventer."
                  : "L'archive du futur est verrouillée."}
              </span>
            </div>
          </div>
        </section>

        {/* FOOTER */}

        <footer className="atlas-footer">
          MUSÉE DES INNOVATIONS TECHNOLOGIQUES
          <span>✦</span>
          MÉMOIRE 2046
        </footer>

        {/* MOBILIS LABORATORY */}

        {activeLab === "mobilis" && (
          <MobilisLab
            onClose={() => setActiveLab(null)}
            onComplete={completeLaboratory}
          />
        )}

        {/* SYNAPSIS LABORATORY */}

        {activeLab === "synapsis" && (
          <SynapsisLab
            onClose={() => setActiveLab(null)}
            onComplete={completeLaboratory}
          />
        )}

        {/* ORBITA LABORATORY */}

{activeLab === "orbita" && (
  <OrbitaLab
    onClose={() => setActiveLab(null)}
    onComplete={completeLaboratory}
  />
)}
{activeLab === "quanta" && (
  <QuantaLab
    onClose={() => setActiveLab(null)}
    onComplete={completeLaboratory}
  />
)}

{activeLab === "genesis" && (
  <GenesisLab
    onClose={() => setActiveLab(null)}
    onComplete={completeLaboratory}
  />
)}
{activeLab === "aegis" && (
  <AegisLab
    onClose={() => setActiveLab(null)}
    onComplete={completeLaboratory}
  />
)}
{activeLab === "future" && allRestored && (
  <FutureRoom
    onClose={() => setActiveLab(null)}
  />
)}
<MuseumSound roomId={activeLab ?? room.id} />
{pendingLab && (
  <TemporalTransition
    key={pendingLab}
    destination={pendingLab}
    onFinish={() => {
      setActiveLab(pendingLab);
      setPendingLab(null);
    }}
  />
)}
<MuseumSound
  roomId={pendingLab ?? activeLab ?? room.id}
/>
      </main>
    </MotionConfig>
  );
}
