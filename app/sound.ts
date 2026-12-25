import { useSyncExternalStore } from "react";

const STORAGE_KEY = "luckydraw-muted";
const VOLUME = 0.5;

let context: AudioContext | undefined;
let output: GainNode | undefined;
let muted: boolean | undefined; // undefined = ยังไม่ได้อ่านจากเครื่อง
const listeners = new Set<() => void>();

export function isMuted(): boolean {
  if (muted === undefined) {
    try {
      muted = localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

function setMuted(value: boolean) {
  muted = value;
  if (output) output.gain.value = value ? 0 : VOLUME;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // จำค่าไม่ได้ แต่ยังปิดเปิดเสียงได้
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** เรียก callback ทุกครั้งที่ผู้ใช้กดปิดเสียง */
export function onMute(callback: () => void) {
  return subscribe(() => {
    if (isMuted()) callback();
  });
}

export function useMuted() {
  return [useSyncExternalStore(subscribe, isMuted, () => false), setMuted] as const;
}

/** ต้องเรียกตอนผู้ใช้กดปุ่ม เพราะเบราว์เซอร์ไม่ให้เล่นเสียงเอง */
export function unlockSound() {
  try {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = isMuted() ? 0 : VOLUME;
      output.connect(context.destination);
    }
    void context.resume().catch(() => {});
  } catch {
    // เครื่องที่ไม่มีระบบเสียงก็ยังสุ่มเลขได้
  }
}

function note(frequency: number, delay: number, length: number, type: OscillatorType, volume: number) {
  if (!context || !output || context.state !== "running") return;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(volume, start + 0.005);
  envelope.gain.exponentialRampToValueAtTime(0.001, start + length);
  oscillator.connect(envelope).connect(output);
  oscillator.start(start);
  oscillator.stop(start + length);
}

/** ติ๊กๆ ระหว่างเลขวิ่ง */
export function playTick(step: number) {
  note([520, 620, 700, 620][step % 4], 0, 0.05, "triangle", 0.35);
}

/** ติ๊งต่อง ตอนตัวแรกหยุด */
export function playReveal() {
  note(784, 0, 0.18, "sine", 0.6);
  note(1175, 0.1, 0.35, "sine", 0.6);
}

/** เสียงแพะร้อง "แบ๊ะ~" : เสียงแหบสั่นๆ ผ่านตัวกรองให้เป็นสระแอะ */
function bleat(pitch: number, delay: number, length: number) {
  if (!context || !output || context.state !== "running") return;
  const start = context.currentTime + delay;
  const end = start + length;

  const voice = context.createOscillator();
  voice.type = "sawtooth";
  voice.frequency.setValueAtTime(pitch * 0.85, start);
  voice.frequency.linearRampToValueAtTime(pitch * 1.08, start + 0.1);
  voice.frequency.linearRampToValueAtTime(pitch * 0.88, end);

  // ลูกคอ: สั่นทั้งระดับเสียงและความดัง
  const wobble = context.createOscillator();
  wobble.frequency.value = 11;
  const pitchDepth = context.createGain();
  pitchDepth.gain.value = pitch * 0.05;
  const tremolo = context.createGain();
  tremolo.gain.value = 0.65;
  const tremoloDepth = context.createGain();
  tremoloDepth.gain.value = 0.35;
  wobble.connect(pitchDepth).connect(voice.frequency);
  wobble.connect(tremoloDepth).connect(tremolo.gain);

  const envelope = context.createGain();
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(1.8, start + 0.03);
  envelope.gain.setValueAtTime(1.8, end - length * 0.4);
  envelope.gain.linearRampToValueAtTime(0, end);

  voice.connect(tremolo).connect(envelope);
  for (const [frequency, q, volume] of [[800, 5, 0.9], [1750, 8, 0.7], [2700, 9, 0.35]]) {
    const formant = context.createBiquadFilter();
    formant.type = "bandpass";
    formant.Q.value = q;
    // เริ่มต่ำแล้วเปิดขึ้นเร็วๆ เหมือนอ้าปากจากเสียง "บ"
    formant.frequency.setValueAtTime(frequency * 0.45, start);
    formant.frequency.exponentialRampToValueAtTime(frequency, start + 0.07);
    const level = context.createGain();
    level.gain.value = volume;
    envelope.connect(formant).connect(level).connect(output);
  }

  voice.start(start);
  wobble.start(start);
  voice.stop(end);
  wobble.stop(end);
}

/** ตอนได้ผลครบ: แพะขาวร้อง แพะน้ำตาลร้องรับ แล้วตามด้วยทำนองฉลอง */
export function playWin() {
  bleat(430, 0, 0.6);
  bleat(310, 0.5, 0.75);
  [523, 659, 784, 1047].forEach((f, i) => note(f, 1.15 + i * 0.1, 0.3, "triangle", 0.5));
  [1047, 1319, 1568].forEach((f) => note(f, 1.57, 0.9, "sine", 0.25));
}
