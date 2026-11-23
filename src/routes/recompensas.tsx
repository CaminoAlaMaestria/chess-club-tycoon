import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { GameLayout } from "@/components/game/Layout";
import { useGame, useUserTeam } from "@/game/store";
import { ageGroup, parseReward, rewardGain, type Reward } from "@/game/rewards";

export const Route = createFileRoute("/recompensas")({
  head: () => ({
    meta: [
      { title: "Canjear recompensas QR — Interclubs Manager 26" },
      { name: "description", content: "Escanea los códigos QR de tus mini juegos y mejora a tus jugadores y a la cantera." },
      { property: "og:title", content: "Canjear recompensas QR — Interclubs Manager 26" },
      { property: "og:description", content: "Mejoras individuales o grupales; los más jóvenes crecen más." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <GameLayout>
      <Rewards />
    </GameLayout>
  ),
});

function Scanner({ onCode }: { onCode: (txt: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let stop = false;
    (async () => {
      try {
        const jsQR = (await import("jsqr")).default;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        const c = document.createElement("canvas");
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        const tick = () => {
          if (stop) return;
          if (v.videoWidth) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            ctx.drawImage(v, 0, 0);
            const img = ctx.getImageData(0, 0, c.width, c.height);
            const r = jsQR(img.data, img.width, img.height);
            if (r?.data) return onCode(r.data);
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setErr("No se pudo abrir la cámara. Revisa los permisos e inténtalo de nuevo.");
      }
    })();
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onCode]);
  return (
    <div className="mt-3">
      <video ref={video} playsInline muted className="w-full max-w-sm rounded-md" />
      {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
    </div>
  );
}

function Rewards() {
  const { state, redeemReward } = useGame();
  const team = useUserTeam();
  const [scan, setScan] = useState(false);
  const [reward, setReward] = useState<Reward | null>(null);
  const [mode, setMode] = useState<"individual" | "grupal">("individual");
  const [target, setTarget] = useState("");
  const [msg, setMsg] = useState("");
  if (!state || !team) return null;

  const read = (raw: string) => {
    setScan(false);
    const r = parseReward(raw);
    if (!r.ok) return setMsg(r.error);
    if ((state.redeemed ?? []).includes(r.reward.id)) return setMsg("Este código ya fue canjeado.");
    setReward(r.reward);
    setMsg("");
  };

  const decodeImage = async (blob: Blob) => {
    const jsQR = (await import("jsqr")).default;
    const bmp = await createImageBitmap(blob);
    const c = document.createElement("canvas");
    c.width = bmp.width;
    c.height = bmp.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(bmp, 0, 0);
    const img = ctx.getImageData(0, 0, c.width, c.height);
    return jsQR(img.data, img.width, img.height)?.data ?? null;
  };

  const pasteQR = async () => {
    setMsg("");
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const it of items) {
          const imgType = it.types.find((t) => t.startsWith("image/"));
          if (imgType) {
            const code = await decodeImage(await it.getType(imgType));
            return code ? read(code) : setMsg("No se encontró ningún QR en la imagen copiada.");
          }
          if (it.types.includes("text/plain")) {
            return read(await (await it.getType("text/plain")).text());
          }
        }
      }
      const txt = await navigator.clipboard.readText();
      if (txt) return read(txt);
      setMsg("El portapapeles está vacío. Copia el QR o su código primero.");
    } catch {
      setMsg("No se pudo leer el portapapeles. Permite el acceso o usa «Subir imagen».");
    }
  };

  const uploadQR = async (f: File | undefined) => {
    if (!f) return;
    const code = await decodeImage(f);
    code ? read(code) : setMsg("No se encontró ningún QR en la imagen.");
  };

  const all = [
    ...team.youth.map((p) => ({ p, cantera: true })),
    ...team.players.map((p) => ({ p, cantera: false })),
  ].sort((a, b) => a.p.age - b.p.age);

  const apply = () => {
    if (!reward) return;
    const t = mode === "individual" ? target : target || "cantera";
    const r = redeemReward(reward, t);
    setMsg(r.message);
    if (r.ok) {
      setReward(null);
      setTarget("");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl leading-none">Canjear recompensa QR</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Escanea el código ganado en tus mini juegos. Individual mejora mucho más que grupal, y los jóvenes aprenden más rápido.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/minijuegos" className="wood-sign px-4 py-2 font-display text-lg tracking-wide brass-text">
            MINIJUEGOS
          </Link>
          <Link to="/entrenamiento" className="wood-sign px-4 py-2 font-display text-lg tracking-wide brass-text">
            VOLVER
          </Link>
        </div>
      </div>

      {!reward && (
        <div className="panel mt-6 p-4">
          <button onClick={() => setScan((v) => !v)} className="wood-sign px-4 py-2 font-display tracking-wide brass-text">
            {scan ? "CERRAR CÁMARA" : "ESCANEAR CON LA CÁMARA"}
          </button>
          <button onClick={pasteQR} className="wood-sign ml-2 mt-2 px-4 py-2 font-display tracking-wide brass-text">
            PEGAR QR
          </button>
          <label className="wood-sign ml-2 mt-2 inline-block cursor-pointer px-4 py-2 font-display tracking-wide brass-text">
            SUBIR IMAGEN QR
            <input type="file" accept="image/*" className="hidden" onChange={(e) => { uploadQR(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {scan && <Scanner onCode={read} />}
        </div>
      )}

      {reward && (
        <div className="panel mt-6 space-y-4 p-4">
          <p className="text-2xl">
            {reward.label} · nivel {reward.fuerza}
          </p>
          <div className="flex gap-2">
            {(["individual", "grupal"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setTarget("");
                }}
                className={`wood-sign px-4 py-2 font-display tracking-wide ${mode === m ? "brass-text" : "opacity-60"}`}
              >
                {m === "individual" ? "UN JUGADOR (mayor mejora)" : "GRUPO (mejora repartida)"}
              </button>
            ))}
          </div>

          {mode === "individual" ? (
            <div className="space-y-1">
              {all.map(({ p, cantera }) => (
                <label key={p.id} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input type="radio" name="t" checked={target === p.id} onChange={() => setTarget(p.id)} />
                  <span className="flex-1">
                    {p.name} · {p.age} años · {cantera ? "Cantera" : ageGroup(p.age)}
                  </span>
                  <span className="tabular-nums text-primary">+{rewardGain(reward.fuerza, p.age, false)}</span>
                </label>
              ))}
            </div>
          ) : (
            <div className="space-y-1 text-sm">
              {(["cantera", "plantilla"] as const).map((g) => (
                <label key={g} className="flex cursor-pointer items-center gap-2">
                  <input type="radio" name="g" checked={(target || "cantera") === g} onChange={() => setTarget(g)} />
                  {g === "cantera"
                    ? `Toda la cantera (${team.youth.length})`
                    : `Toda la plantilla (${team.players.length})`}
                </label>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <button
              disabled={mode === "individual" && !target}
              onClick={apply}
              className="wood-sign px-4 py-2 font-display tracking-wide brass-text disabled:opacity-40"
            >
              APLICAR MEJORA
            </button>
            <button onClick={() => setReward(null)} className="px-4 py-2 text-sm text-muted-foreground">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {msg && <p className="mt-4 text-sm">{msg}</p>}
    </div>
  );
}
