import { useEffect, useRef, useState } from "react";

type Props = {
  roomId: string;
};

const frequencies: Record<string, number[]> = {
  mobilis: [220, 330, 440],
  synapsis: [196, 294, 392],
  orbita: [65.41, 130.81, 196],
  quanta: [180, 183, 360],
  genesis: [261.63, 329.63, 392],
  aegis: [110, 164.81, 220],
  future: [130.81, 196, 261.63, 329.63],
};

export default function MuseumSound({ roomId }: Props) {
  const [enabled, setEnabled] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);

  async function toggleSound() {
    if (enabled) {
      setEnabled(false);
      return;
    }

    try {
      if (!contextRef.current) {
        contextRef.current = new AudioContext();
      }

      await contextRef.current.resume();
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  }

  useEffect(() => {
    const context = contextRef.current;

    if (!enabled || !context) return;

    const notes = frequencies[roomId] ?? frequencies.future;
    const master = context.createGain();

    master.gain.setValueAtTime(0, context.currentTime);
    master.gain.linearRampToValueAtTime(
      0.035,
      context.currentTime + 1.5
    );

    master.connect(context.destination);

    const oscillators = notes.map((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;

      gain.gain.value = 0.5 / notes.length;

      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();

      return oscillator;
    });

    return () => {
      const now = context.currentTime;

      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0, now, 0.08);

      oscillators.forEach((oscillator) => {
        oscillator.stop(now + 0.4);
      });

      window.setTimeout(() => master.disconnect(), 500);
    };
  }, [enabled, roomId]);

  useEffect(() => {
    return () => {
      if (contextRef.current) {
        void contextRef.current.close();
        contextRef.current = null;
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={enabled}
      aria-label={enabled ? "Désactiver le son" : "Activer le son"}
      style={{
        position: "fixed",
        right: "24px",
        bottom: "24px",
        zIndex: 100,
        background: "#121925",
        color: "#e4c38b",
        border: "1px solid #e4c38b55",
        borderRadius: "6px",
        padding: "12px 18px",
        cursor: "pointer",
        fontFamily: "monospace",
        fontSize: "11px",
        letterSpacing: "2px",
        boxShadow: enabled
          ? "0 0 25px #e4c38b25"
          : "none",
      }}
    >
      {enabled ? "◉ SON ACTIVÉ" : "○ ACTIVER LE SON"}
    </button>
  );
}