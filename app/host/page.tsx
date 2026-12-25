"use client";

import { useEffect, useRef, useState } from "react";
import Confetti from "../Confetti";
import Goat from "../Goat";
import { randomInt } from "../random";
import { playTick, playWin, unlockSound } from "../sound";
import { AFTER_WIN_MS, say, stopSpeech, unlockSpeech } from "../speech";

// รายชื่อเจ้าภาพ: แก้ชื่อ รูป (ไฟล์อยู่ใน public/hosts) หรือสีแพะได้ที่นี่
const HOSTS = [
  { name: "พี่เมย์", photo: "/hosts/may.png", fur: "#fff8ea", wool: "#ffffff" },
  { name: "พี่แอน", photo: "/hosts/ann.png", fur: "#d9a273", wool: "#fff1dc" },
  { name: "พี่เกรียง", photo: "/hosts/kriang.png", fur: "#a49bb5", wool: "#ece8f3" },
];

// ลำดับที่กำหนดไว้ล่วงหน้า (ไม่ได้สุ่ม) เลขคือตำแหน่งใน HOSTS เริ่มจาก 0
// ครบแล้วครั้งถัดไปจะสุ่มจริง ถ้าอยากให้สุ่มจริงทุกครั้งให้ใช้ []
const FIXED_ORDER = [0, 1, 1, 2, 0, 0, 2]; // เมย์ แอน แอน เกรียง เมย์ เมย์ เกรียง

const STORAGE_KEY = "luckydraw-host-count";
const REVEAL_DELAY_MS = 700; // ให้แพะกระโดดก่อนค่อยเปิดตัวเต็มจอ
const LAPS = 8; // ไฟวิ่งครบกี่รอบก่อนหยุดที่ผู้ถูกเลือก

export default function Host() {
  const [active, setActive] = useState<number | null>(null); // แพะตัวที่ไฟส่องอยู่
  const [winner, setWinner] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [count, setCount] = useState<number | null>(null); // สุ่มไปแล้วกี่ครั้ง, null = ยังโหลดไม่เสร็จ
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let saved = 0;
    try {
      saved = Number(localStorage.getItem(STORAGE_KEY));
    } catch {
      // อ่านไม่ได้ ก็เริ่มนับใหม่
    }
    setCount(Number.isInteger(saved) && saved > 0 ? saved : 0);
    return () => {
      clearTimeout(timer.current);
      stopSpeech();
    };
  }, []);

  function saveCount(value: number) {
    setCount(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // บันทึกไม่ได้ก็ยังสุ่มต่อได้
    }
  }

  function restart() {
    clearTimeout(timer.current);
    stopSpeech();
    saveCount(0);
    setActive(null);
    setWinner(null);
  }

  function roll() {
    if (rolling || count === null) return;
    const round = count;
    const chosen = FIXED_ORDER[round] ?? randomInt(HOSTS.length);
    const lastStep = LAPS * HOSTS.length + chosen;

    clearTimeout(timer.current); // เผื่อกดสุ่มใหม่ก่อนฉากเปิดตัวขึ้น
    unlockSound();
    stopSpeech();
    unlockSpeech();
    setWinner(null);
    setRolling(true);

    function step(i: number) {
      setActive(i % HOSTS.length);
      playTick(i);
      // เริ่มเร็วแล้วค่อยๆ ช้าลงให้ลุ้น
      const delay = 70 + 480 * (i / lastStep) ** 3;
      timer.current = setTimeout(() => (i < lastStep ? step(i + 1) : finish()), delay);
    }

    function finish() {
      setWinner(chosen);
      saveCount(round + 1);
      setRolling(false);
      playWin();
      say(`เจ้าภาพคือ ${HOSTS[chosen].name}`, AFTER_WIN_MS);
      timer.current = setTimeout(() => dialog.current?.showModal(), REVEAL_DELAY_MS);
    }

    step(0);
  }

  let message = "กดปุ่มให้น้องแพะเลือกเจ้าภาพ";
  if (rolling) message = "ใครจะได้เป็นเจ้าภาพน้า...";
  else if (winner !== null) message = `เจ้าภาพคือ ${HOSTS[winner].name} แบ๊ะ!`;

  return (
    <main className="wide">
      <h1>น้องแพะสุ่มเจ้าภาพ</h1>

      <div className="stage hosts">
        {HOSTS.map(({ name, photo, fur, wool }, i) => (
          <div key={name} className={active === null ? "host" : active === i ? "host lit" : "host dim"}>
            <Goat photo={photo} mood={winner === i ? "happy" : "idle"} fur={fur} wool={wool} />
            <span className="name">{name}</span>
          </div>
        ))}
        {winner !== null && <Confetti />}
      </div>

      <p className="message" role="status">{message}</p>

      <button className="roll" onClick={roll} disabled={rolling || count === null}>
        {rolling ? "รอแป๊บนะ" : "สุ่มเจ้าภาพ"}
      </button>

      {count !== null && count > 0 && (
        <p className="count">
          สุ่มไปแล้ว {count} ครั้ง
          <button className="reset" onClick={restart} disabled={rolling}>เริ่มนับใหม่</button>
        </p>
      )}

      <dialog className="reveal" ref={dialog} aria-labelledby="reveal-name">
        {winner !== null && (
          <>
            <Confetti />
            <p>เจ้าภาพของเราคือ</p>
            <Goat {...HOSTS[winner]} mood="happy" crown />
            <h2 id="reveal-name">{HOSTS[winner].name}</h2>
            <button className="roll" onClick={() => dialog.current?.close()}>ปิด</button>
          </>
        )}
      </dialog>
    </main>
  );
}
