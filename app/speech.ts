import { isMuted, onMute } from "./sound";

/** รอให้แพะร้องและทำนองฉลองจบก่อนค่อยพูด */
export const AFTER_WIN_MS = 2100;

let pending: ReturnType<typeof setTimeout> | undefined;
let primed = false;

const synth = () => (typeof window !== "undefined" ? window.speechSynthesis : undefined);

function findVoice(lang: string) {
  return synth()?.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
}

/** เรียกตอนผู้ใช้กดปุ่ม: ปลดล็อกเสียงพูดบนมือถือ และให้เบราว์เซอร์เริ่มโหลดรายชื่อเสียง */
export function unlockSpeech() {
  const s = synth();
  if (!s || primed) return;
  primed = true;
  s.getVoices();
  const silent = new SpeechSynthesisUtterance(" ");
  silent.volume = 0;
  s.speak(silent);
}

export function stopSpeech() {
  clearTimeout(pending);
  synth()?.cancel();
}

/** พูดภาษาไทย ถ้าเครื่องไม่มีเสียงไทยจะพูด english แทน หรือเงียบถ้าไม่ได้ให้มา */
export function say(thai: string, delayMs: number, english?: string) {
  clearTimeout(pending);
  pending = setTimeout(() => {
    const s = synth();
    if (!s || isMuted()) return;
    const thaiVoice = findVoice("th");
    const voice = thaiVoice ?? (english ? findVoice("en") : undefined);
    if (!voice) return;
    const utterance = new SpeechSynthesisUtterance(thaiVoice ? thai : english);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.rate = 0.9;
    s.cancel();
    s.speak(utterance);
  }, delayMs);
}

onMute(stopSpeech);
