import { useEffect, useState } from "react";
import { isSoundOn, setSoundOn, subscribeSound, play } from "@/game/sound";

export function SoundToggle({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(true);

  useEffect(() => {
    setOn(isSoundOn());
    return subscribeSound(setOn);
  }, []);

  return (
    <button
      onClick={() => {
        const next = !on;
        setSoundOn(next);
        setOn(next);
        if (next) play("clock");
      }}
      aria-label={on ? "Silenciar el sonido" : "Activar el sonido"}
      title={on ? "Silenciar el sonido" : "Activar el sonido"}
      className={`font-display text-base leading-none text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)] hover:opacity-80 ${className}`}
    >
      {on ? "🔊" : "🔇"}
    </button>
  );
}
