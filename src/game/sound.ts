// Sonidos sintetizados con Web Audio API: sin archivos, sin descargas, sin coste.
// Todo se genera en el navegador al vuelo.

const STORAGE_KEY = "icm26-sound";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambientOn = false;
let ambientNodes: { stop: () => void } | null = null;
const listeners = new Set<(on: boolean) => void>();

export function isSoundOn(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(STORAGE_KEY) !== "off";
}

export function subscribeSound(fn: (on: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !isSoundOn()) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  return buf;
}

type Tone = {
  freq: number;
  type?: OscillatorType;
  dur?: number;
  gain?: number;
  delay?: number;
  sweepTo?: number;
};

function tone(c: AudioContext, t: Tone) {
  const now = c.currentTime + (t.delay ?? 0);
  const dur = t.dur ?? 0.12;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = t.type ?? "sine";
  osc.frequency.setValueAtTime(t.freq, now);
  if (t.sweepTo) osc.frequency.exponentialRampToValueAtTime(t.sweepTo, now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(t.gain ?? 0.2, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(g);
  g.connect(master!);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function thud(c: AudioContext, delay = 0, level = 0.45, freq = 180) {
  const now = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.14);
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(freq * 6, now);
  filter.frequency.exponentialRampToValueAtTime(freq, now + 0.1);
  const g = c.createGain();
  g.gain.setValueAtTime(level, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
  src.connect(filter);
  filter.connect(g);
  g.connect(master!);
  src.start(now);
  src.stop(now + 0.16);
}

function click(c: AudioContext, delay = 0, level = 0.3) {
  const now = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.05);
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2600;
  filter.Q.value = 3;
  const g = c.createGain();
  g.gain.setValueAtTime(level, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
  src.connect(filter);
  filter.connect(g);
  g.connect(master!);
  src.start(now);
  src.stop(now + 0.06);
}

function paper(c: AudioContext) {
  const now = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.3);
  const filter = c.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1800;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.11, now + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  src.connect(filter);
  filter.connect(g);
  g.connect(master!);
  src.start(now);
  src.stop(now + 0.32);
}

export type Sfx =
  | "piece"
  | "capture"
  | "clock"
  | "page"
  | "door"
  | "success"
  | "fail"
  | "coins"
  | "bell"
  | "talk"
  | "step";

export function play(name: Sfx) {
  const c = audio();
  if (!c || !master) return;
  switch (name) {
    case "step":
      thud(c, 0, 0.16, 110 + Math.random() * 40);
      break;
    case "piece":
      thud(c, 0, 0.42, 190);
      break;
    case "capture":
      thud(c, 0, 0.3, 240);
      thud(c, 0.07, 0.45, 160);
      break;
    case "clock":
      click(c, 0, 0.34);
      tone(c, { freq: 1400, type: "square", dur: 0.04, gain: 0.07 });
      break;
    case "page":
      paper(c);
      break;
    case "door":
      tone(c, { freq: 150, type: "sawtooth", dur: 0.42, gain: 0.07, sweepTo: 95 });
      click(c, 0.44, 0.26);
      break;
    case "success":
      tone(c, { freq: 659, type: "triangle", dur: 0.2, gain: 0.16 });
      tone(c, { freq: 988, type: "triangle", dur: 0.34, gain: 0.14, delay: 0.14 });
      break;
    case "fail":
      tone(c, { freq: 220, type: "triangle", dur: 0.26, gain: 0.15, sweepTo: 130 });
      break;
    case "coins":
      tone(c, { freq: 1760, type: "triangle", dur: 0.09, gain: 0.1 });
      tone(c, { freq: 2340, type: "triangle", dur: 0.11, gain: 0.09, delay: 0.07 });
      tone(c, { freq: 1980, type: "triangle", dur: 0.13, gain: 0.08, delay: 0.15 });
      break;
    case "bell":
      tone(c, { freq: 523, type: "sine", dur: 1.5, gain: 0.1 });
      tone(c, { freq: 1046, type: "sine", dur: 1.1, gain: 0.05 });
      break;
    case "talk":
      tone(c, { freq: 330, type: "triangle", dur: 0.07, gain: 0.07 });
      tone(c, { freq: 392, type: "triangle", dur: 0.07, gain: 0.06, delay: 0.08 });
      break;
  }
}

// Secuencia corta de partida: piezas de madera y pulsaciones del reloj.
export function playMatch() {
  if (!isSoundOn()) return;
  const beats = [0, 220, 430, 690, 950, 1180];
  beats.forEach((ms, i) => {
    window.setTimeout(() => {
      play(i === beats.length - 1 ? "capture" : "piece");
      window.setTimeout(() => play("clock"), 90);
    }, ms);
  });
}

// Brisa de montaña y campanadas lejanas del pueblo.
export function startAmbient() {
  if (ambientOn) return;
  const c = audio();
  if (!c || !master) return;
  ambientOn = true;

  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 4);
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 480;
  filter.Q.value = 0.7;
  const g = c.createGain();
  g.gain.value = 0.0001;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.08;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.022;
  lfo.connect(lfoGain);
  lfoGain.connect(g.gain);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.linearRampToValueAtTime(0.03, c.currentTime + 3);
  src.start();
  lfo.start();

  // campanadas ocasionales del campanario
  const chime = window.setInterval(() => {
    if (Math.random() < 0.45) play("bell");
  }, 42000);

  ambientNodes = {
    stop: () => {
      window.clearInterval(chime);
      try {
        g.gain.cancelScheduledValues(c.currentTime);
        g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.6);
        src.stop(c.currentTime + 0.7);
        lfo.stop(c.currentTime + 0.7);
      } catch {
        /* ya detenido */
      }
    },
  };
}

export function stopAmbient() {
  ambientNodes?.stop();
  ambientNodes = null;
  ambientOn = false;
}

export function setSoundOn(on: boolean) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  }
  if (!on) {
    stopAmbient();
    if (master) master.gain.value = 0;
  } else if (master) {
    master.gain.value = 0.5;
  }
  listeners.forEach((fn) => fn(on));
}
