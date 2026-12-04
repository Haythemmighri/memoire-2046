
import { useEffect, useRef, useState } from "react";
import "./TemporalTransition.css";

type Props = {
  destination: string;
  onFinish: () => void;
};

const archives: Record<
  string,
  {
    year: number;
    name: string;
    color: string;
    message: string;
  }
> = {
  mobilis: {
    year: 2007,
    name: "MOBILIS",
    color: "#8bd6ef",
    message: "Le monde tient désormais dans votre main.",
  },
  synapsis: {
    year: 2012,
    name: "SYNAPSIS",
    color: "#bba8e8",
    message: "Les machines apprennent à voir.",
  },
  orbita: {
    year: 2015,
    name: "ORBITA",
    color: "#efa96e",
    message: "L'humanité réinvente son accès aux étoiles.",
  },
  quanta: {
    year: 2019,
    name: "QUANTA",
    color: "#8cddd0",
    message: "La réalité dépasse les limites du bit.",
  },
  genesis: {
    year: 2022,
    name: "GENESIS",
    color: "#eab3cb",
    message: "Les machines donnent naissance aux mots.",
  },
  aegis: {
    year: 2024,
    name: "AEGIS",
    color: "#e4c38b",
    message: "L'avenir mérite d'être protégé.",
  },
  future: {
    year: 2046,
    name: "SALLE 000",
    color: "#ffe6b3",
    message: "Le passé est écrit. Le futur vous appartient.",
  },
};

export default function TemporalTransition({
  destination,
  onFinish,
}: Props) {
  const archive = archives[destination] ?? archives.future;

  const [progress, setProgress] = useState(0);

  const finishRef = useRef(onFinish);

  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      finishRef.current();
      return;
    }

    const duration = 1800;
    const start = performance.now();

    let frame = 0;

    function animate(now: number) {
      const value = Math.min(
        (now - start) / duration,
        1
      );

      setProgress(value);

      if (value < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        finishRef.current();
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [destination]);

  const year = Math.round(
    2046 + (archive.year - 2046) * progress
  );

  return (
    <div
      className="temporal-transition"
      role="status"
      aria-label={"Transfert vers " + archive.name}
      style={{ color: archive.color }}
    >
      <div className="temporal-stars" aria-hidden="true">
        {Array.from({ length: 90 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 73.71) % 100}%`,
              top: `${(i * 41.37) % 100}%`,
              animationDelay: `${-(i % 12) * 0.2}s`,
            }}
          />
        ))}
      </div>

      <div className="temporal-content">

        <p className="temporal-label">
          MÉMOIRE 2046 / TRANSFERT TEMPOREL
        </p>

        <div className="temporal-portal">
          <div className="temporal-ring ring-outer" />
          <div className="temporal-ring ring-middle" />
          <div className="temporal-ring ring-inner" />
          <div className="temporal-ring ring-orbit" />

          <div className="temporal-core">
            <span>✦</span>
            <strong>{year}</strong>
            <small>DESTINATION</small>
          </div>
        </div>

        <h1>{archive.name}</h1>

        <p className="temporal-message">
          {archive.message}
        </p>

        <div className="temporal-progress">
          <div
            style={{
              width: `${progress * 100}%`,
            }}
          />
        </div>

        <div className="temporal-status">
          <span>
            {progress < 0.4
              ? "INITIALISATION DU PORTAIL"
              : progress < 0.8
              ? "SYNCHRONISATION TEMPORELLE"
              : "MÉMOIRE LOCALISÉE"}
          </span>

          <span>
            {Math.round(progress * 100)}%
          </span>
        </div>

      </div>
    </div>
  );
}
