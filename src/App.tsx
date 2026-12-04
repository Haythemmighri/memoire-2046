
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Radio, RotateCcw } from "lucide-react";
import Museum from "./pages/Museum";
import "./styles/cinematic.css";
import "./App.css";
import "./styles/animations.css";

function App() {
  const [initialized, setInitialized] = useState(false);

  if (initialized) {
    return (
      <Museum onBack={() => setInitialized(false)} />
    );
  }
  return (
    <main className="experience">
      <div className="background-grid" aria-hidden="true" />

      <header className="system-header">
        <span className="signal">
          <Radio size={16} />
          TRANSMISSION INTERCEPTÉE
        </span>
        <span>03.12.2046</span>
      </header>

      <motion.section
        className="intro"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="memory-core" aria-hidden="true">
          <div className="orbit orbit-1" />
          <div className="orbit orbit-2" />
          <div className="orbit orbit-3" />
          <div className="core" />
        </div>

        <p className="eyebrow">
          ARCHIVES TEMPORELLES DE L'HUMANITÉ
        </p>

        <h1>
          MÉMOIRE <span>2046</span>
        </h1>

        <p className="tagline">
          Le futur n'est pas écrit. Il se construit.
        </p>

        {!initialized ? (
          <>
            <p className="description">
              Une transmission venue du futur.
              Des souvenirs sur le point de disparaître.
              Une humanité dont l'histoire reste à écrire.
            </p>

            <button
              className="primary-button"
              onClick={() => setInitialized(true)}
            >
              INITIALISER LA RECONSTRUCTION
              <ArrowRight size={20} />
            </button>
          </>
        ) : (
          <motion.div
            className="connection-result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            role="status"
          >
            <p className="success">
              ● CONNEXION TEMPORELLE ÉTABLIE
            </p>
            <p>
              Bienvenue, gardien de la mémoire.
              L'humanité compte sur vous.
            </p>
            <button
              className="reset-button"
              onClick={() => setInitialized(false)}
            >
              <RotateCcw size={15} />
              Réinitialiser
            </button>
          </motion.div>
        )}

        <div className="archive-status">
          <div className="status-label">
            <span>INTÉGRITÉ DE L'ARCHIVE</span>
            <span>{initialized ? "25%" : "23%"}</span>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-label="Intégrité de l'archive"
            aria-valuenow={initialized ? 25 : 23}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <motion.div
              className="progress-fill"
              animate={{ width: initialized ? "25%" : "23%" }}
            />
          </div>
        </div>
      </motion.section>

      <footer className="system-footer">
        <span>PROJET / NUIT DE L'INFO 2026</span>
        <span>2006 — 2026 — 2046</span>
        <span>ARCHIVE V.0.1</span>
      </footer>
    </main>
  );
}

export default App;
