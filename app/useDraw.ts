import { useEffect, useRef, useState } from "react";
import type { Mood } from "./Goat";
import { pick } from "./random";
import { playReveal, playTick, playWin, unlockSound } from "./sound";
import { stopSpeech, unlockSpeech } from "./speech";

// เวลานับจากตอนกดปุ่ม (มิลลิวินาที)
const FIRST_STOP_MS = 1500; // ตัวแรกหยุด
const SECOND_START_MS = 2500; // เว้นจังหวะ แล้วตัวที่สองเริ่มหมุน
const SECOND_STOP_MS = 4300; // ตัวที่สองหยุด
const TICK_MS = 70;

type Pair = [string, string];

type Options = {
  storageKey: string;
  /** เลขทั้งหมดที่ออกได้ */
  pool: readonly string[];
  /** แยกผลเป็นป้ายของแพะซ้ายกับแพะขวา */
  split: (value: string) => Pair;
  /** ป้ายหลอกๆ ระหว่างหมุน */
  spin: (winner: string) => Pair;
  /** บังคับไม่ให้ออกซ้ำเสมอ */
  alwaysUnique?: boolean;
  /** เรียกตอนตัวแรกหยุด */
  onReveal?: (label: string) => void;
  /** เรียกตอนได้ผลครบ */
  onWin?: (winner: string) => void;
};

export function useDraw({
  storageKey, pool, split, spin, alwaysUnique = false, onReveal, onWin,
}: Options) {
  const [labels, setLabels] = useState<Pair>(["?", "?"]);
  const [moods, setMoods] = useState<[Mood, Mood]>(["idle", "idle"]);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]); // ล่าสุดอยู่หน้าสุด
  const [noRepeat, setNoRepeat] = useState(alwaysUnique);
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  // โหลดของเดิมจากเครื่อง เผื่อรีเฟรชหน้ากลางคัน
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
      if (Array.isArray(saved.history)) {
        setHistory(saved.history.filter((n: string) => pool.includes(n)));
      }
      setNoRepeat(alwaysUnique || saved.noRepeat === true);
    } catch {
      // ข้อมูลเสียหรืออ่านไม่ได้ ก็เริ่มใหม่
    }
    setLoaded(true);
    return () => {
      clearInterval(timer.current);
      stopSpeech();
    };
  }, [storageKey, pool, alwaysUnique]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ history, noRepeat }));
    } catch {
      // บันทึกไม่ได้ก็ยังเล่นต่อได้
    }
  }, [storageKey, history, noRepeat, loaded]);

  const drawn = new Set(history);
  const remaining = pool.length - drawn.size;
  const empty = noRepeat && remaining === 0;

  function roll() {
    if (rolling) return;
    const winner = pick(noRepeat ? pool.filter((n) => !drawn.has(n)) : pool);
    if (winner === undefined) return;

    const final = split(winner);
    const start = performance.now();
    let step = 0;
    let revealed = false;
    unlockSound();
    stopSpeech();
    unlockSpeech();
    setResult(null);
    setRolling(true);
    setLabels(["?", "?"]);
    setMoods(["rolling", "idle"]);

    timer.current = setInterval(() => {
      const elapsed = performance.now() - start;

      if (elapsed >= SECOND_STOP_MS) {
        clearInterval(timer.current);
        setLabels(final);
        setMoods(["happy", "happy"]);
        setRolling(false);
        setResult(winner);
        setHistory((h) => [winner, ...h]);
        playWin();
        onWin?.(winner);
      } else if (elapsed >= SECOND_START_MS) {
        setLabels([final[0], spin(winner)[1]]);
        setMoods(["happy", "rolling"]);
        playTick(step++);
      } else if (elapsed >= FIRST_STOP_MS) {
        setLabels([final[0], "?"]);
        setMoods(["happy", "idle"]);
        if (!revealed) {
          revealed = true;
          playReveal();
          onReveal?.(final[0]);
        }
      } else {
        setLabels([spin(winner)[0], "?"]);
        playTick(step++);
      }
    }, TICK_MS);
  }

  function reset() {
    stopSpeech();
    setHistory([]);
    setResult(null);
    setLabels(["?", "?"]);
    setMoods(["idle", "idle"]);
  }

  return {
    labels, moods, rolling, result, history, drawn, remaining, empty,
    noRepeat, setNoRepeat, roll, reset,
    canRoll: loaded && !rolling && !empty,
    firstRevealed: rolling && moods[0] === "happy",
  };
}
