import { useEffect, useState } from "react";
import { isMusicOn, setMusicOn, subscribeMusic, startMusic } from "@/game/music";
import { isSoundOn, setSoundOn, subscribeSound, play } from "@/game/sound";

export function SoundToggle({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(true);
  const [music, setMusic] = useState(true);

  useEffect(() => {
    setOn(isSoundOn());
    setMusic(isMusicOn());
    const unsubscribeSound = subscribeSound(setOn);
    const unsubscribeMusic = subscribeMusic(setMusic);
    // Los navegadores suelen impedir el sonido hasta el primer gesto del usuario.
    const unlock = () => startMusic();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => { unsubscribeSound(); unsubscribeMusic(); window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
  }, []);

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
    <button
      onClick={() => {
        const next = !on;
        setSoundOn(next);
        setOn(next);
        if (next) play("clock");
      }}
      aria-label={on ? "Silenciar el sonido" : "Activar el sonido"}
      title={on ? "Silenciar el sonido" : "Activar el sonido"}
      className="font-display text-base leading-none text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)] hover:opacity-80"
    >
      {on ? "🔊" : "🔇"}
    </button>
    <button type="button" onClick={() => setMusicOn(!music)} aria-label={music ? "Desactivar música" : "Activar música"} title={music ? "Desactivar música" : "Activar música"} className="font-display text-sm text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)]">{music ? "♫ Música" : "♫ Música desactivada"}</button>
    </span>
  );
}
