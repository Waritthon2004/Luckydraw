"use client";

import { useState } from "react";
import { randomInt } from "../random";
import { AFTER_WIN_MS, say } from "../speech";
import Stage from "../Stage";
import { useDraw } from "../useDraw";

const PER_LETTER = 12;
const POOL = Array.from({ length: 60 }, (_, i) => String(i + 1));
// B 1-12, I 13-24, N 25-36, G 37-48, O 49-60
const COLUMNS = [..."BINGO"].map((letter, i) => ({
  letter,
  numbers: POOL.slice(i * PER_LETTER, (i + 1) * PER_LETTER),
}));

const THAI_LETTER: Record<string, string> = { B: "บี", I: "ไอ", N: "เอ็น", G: "จี", O: "โอ" };
const SAY_LETTER_DELAY_MS = 300; // ให้เสียงติ๊งต่องดังก่อน

const columnOf = (n: string) => COLUMNS[Math.floor((Number(n) - 1) / PER_LETTER)];

export default function Bingo() {
  const draw = useDraw({
    storageKey: "luckydraw-bingo",
    pool: POOL,
    alwaysUnique: true,
    split: (n) => [columnOf(n).letter, n],
    spin: (winner) => [
      COLUMNS[randomInt(COLUMNS.length)].letter,
      columnOf(winner).numbers[randomInt(PER_LETTER)], // หมุนเฉพาะเลขในแถวของตัวอักษรที่ออก
    ],
    onReveal: (letter) => say(THAI_LETTER[letter], SAY_LETTER_DELAY_MS, letter),
    onWin: (n) => {
      const { letter } = columnOf(n);
      say(`${THAI_LETTER[letter]} ${n}`, AFTER_WIN_MS, `${letter}, ${n}`);
    },
  });

  const { labels, rolling, result, history, drawn } = draw;
  const [confirming, setConfirming] = useState(false);

  let message = "กดปุ่มให้น้องแพะขานเลขบิงโก";
  if (draw.firstRevealed) message = `ตัว ${labels[0]} มาแล้ว เลขอะไรน้า...`;
  else if (rolling) message = "กำลังเลือกอยู่น้า...";
  else if (result) message = `${columnOf(result).letter} ${result} แบ๊ะ!`;
  else if (draw.empty) message = "ออกครบทั้ง 60 เลขแล้ว";

  function handleReset() {
    if (confirming) draw.reset();
    setConfirming(!confirming);
  }

  return (
    <main className="wide">
      <h1>น้องแพะบิงโก</h1>
      <Stage labels={labels} moods={draw.moods} celebrate={result !== null} round={history.length} />
      <p className="message" role="status">{message}</p>

      <button className="roll" onClick={draw.roll} disabled={!draw.canRoll}>
        {rolling ? "รอแป๊บนะ" : "ขานเลข"}
      </button>

      <section>
        <header>
          <h2>ออกแล้ว {history.length} จาก {POOL.length} เลข</h2>
          {history.length > 0 && (
            <button
              className="reset"
              onClick={handleReset}
              onBlur={() => setConfirming(false)}
              disabled={rolling}
            >
              {confirming ? "กดอีกครั้งเพื่อล้างกระดาน" : "เริ่มเกมใหม่"}
            </button>
          )}
        </header>

        {history.length > 0 && (
          <ol className="history recent" aria-label="5 เลขล่าสุด">
            {history.slice(0, 5).map((n) => (
              <li key={n}>{columnOf(n).letter} {n}</li>
            ))}
          </ol>
        )}

        <div className="board">
          {COLUMNS.map(({ letter, numbers }) => (
            <div className={`column ${letter}`} key={letter}>
              <strong>{letter}</strong>
              {numbers.map((n) => (
                <span key={n} className={drawn.has(n) ? "called" : undefined}>
                  {n}
                  {drawn.has(n) && <span className="sr-only"> ออกแล้ว</span>}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
