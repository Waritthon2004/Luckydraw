"use client";

import { useBlessings } from "./blessings";
import { randomInt } from "./random";
import { AFTER_WIN_MS, say } from "./speech";
import Stage from "./Stage";
import { useDraw } from "./useDraw";

const POOL = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0"));

export default function Home() {
  const { blessingFor, reshuffle } = useBlessings();
  const draw = useDraw({
    storageKey: "luckydraw",
    pool: POOL,
    split: (n) => [n[0], n[1]],
    spin: () => [String(randomInt(10)), String(randomInt(10))],
    // ตอนกดปุ่ม history ยังไม่รวมเลขที่กำลังจะออก จึงต้องบวก 1
    onWin: () => say(blessingFor(draw.history.length + 1), AFTER_WIN_MS),
  });
  const { labels, rolling, result, history, noRepeat } = draw;

  function reset() {
    draw.reset();
    reshuffle();
  }

  let message = "กดปุ่มให้น้องแพะช่วยเลือกเลข";
  if (draw.firstRevealed) message = `ตัวแรกได้ ${labels[0]} อีกตัวจะได้อะไรน้า...`;
  else if (rolling) message = "กำลังเลือกอยู่น้า...";
  else if (result) message = `ได้เลข ${result} แล้วแบ๊ะ!`;
  else if (draw.empty) message = "ออกครบทั้ง 100 เลขแล้ว";

  return (
    <main>
      <h1>น้องแพะสุ่มเลข</h1>
      <Stage labels={labels} moods={draw.moods} celebrate={result !== null} round={history.length} />
      <div className="announcement" role="status">
        <p className="message">{message}</p>
        {result && <p className="blessing">{blessingFor(history.length)}</p>}
      </div>

      <button className="roll" onClick={draw.roll} disabled={!draw.canRoll}>
        {rolling ? "รอแป๊บนะ" : "สุ่มเลข"}
      </button>

      <label className="option">
        <input
          type="checkbox"
          checked={noRepeat}
          disabled={rolling}
          onChange={(e) => draw.setNoRepeat(e.target.checked)}
        />
        ไม่เอาเลขซ้ำ{noRepeat && ` (เหลือ ${draw.remaining} เลข)`}
      </label>

      {history.length > 0 && (
        <section>
          <header>
            <h2>เลขที่ออกแล้ว</h2>
            <button className="reset" onClick={reset} disabled={rolling}>ล้างทั้งหมด</button>
          </header>
          <ol className="history">
            {history.map((n, i) => (
              <li key={history.length - i}>{n}</li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
