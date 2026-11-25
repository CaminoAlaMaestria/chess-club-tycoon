// Música instrumental original sintetizada en el navegador; no necesita conexión.
const KEY = "icm26-musica";
let context: AudioContext | null = null;
let interval: number | undefined;
let step = 0;
let nextTime = 0;
const listeners = new Set<(on: boolean) => void>();
const beat = 60 / 92 / 2;
// Ocho compases en do mayor: arpegios ligeros con bajo y una melodía discreta.
const chords = [[60,64,67],[57,60,64],[53,57,60],[55,59,62], [60,64,67],[57,60,64],[53,57,60],[55,59,62]];
const melody = [76,-1,79,-1, 77,-1,76,-1, 72,-1,76,-1, 74,-1,71,-1, 76,-1,79,-1, 81,-1,76,-1, 77,-1,76,-1, 74,-1,72,-1];
function note(midi: number, when: number, duration: number, vol: number, type: OscillatorType = "sine") {
  if (!context) return;
  const osc = context.createOscillator(), gain = context.createGain();
  osc.type = type;
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(vol, when + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain); gain.connect(context.destination);
  osc.start(when); osc.stop(when + duration + 0.02);
}
function schedule() {
  if (!context || context.state !== "running") return;
  if (nextTime < context.currentTime) nextTime = context.currentTime + 0.05;
  while (nextTime < context.currentTime + 0.22) {
    const chord = chords[Math.floor(step / 4) % chords.length]!;
    note(chord[[0,1,2,1][step % 4]!]! + 12, nextTime, 0.42, 0.012, "triangle");
    if (step % 4 === 0) note(chord[0]! - 12, nextTime, 1.0, 0.016);
    const tune = melody[step % melody.length]!;
    if (tune >= 0) note(tune, nextTime, 0.62, 0.012);
    nextTime += beat; step = (step + 1) % 32;
  }
}
export function isMusicOn() { return typeof window !== "undefined" && localStorage.getItem(KEY) !== "off"; }
export function subscribeMusic(cb: (on: boolean) => void) { listeners.add(cb); return () => { listeners.delete(cb); }; }
export function startMusic() {
  if (typeof window === "undefined" || !isMusicOn()) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    context ??= new AC();
    if (context.state === "suspended") void context.resume().catch(() => {});
    if (interval === undefined) { schedule(); interval = window.setInterval(schedule, 100); }
  } catch (e) { console.warn("No se pudo iniciar la música", e); }
}
export function setMusicOn(on: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, on ? "on" : "off");
  if (on) startMusic();
  else {
    if (interval !== undefined) window.clearInterval(interval);
    interval = undefined;
    if (context) void context.suspend().catch(() => {});
  }
  listeners.forEach(fn => fn(on));
}
