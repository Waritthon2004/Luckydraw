import Goat, { type Mood } from "./Goat";

const CONFETTI = ["#ff8fa3", "#ffb861", "#fff3a8", "#ffffff", "#8f7bd6"];

type Props = {
  labels: [string, string];
  moods: [Mood, Mood];
  celebrate: boolean;
  /** เปลี่ยนค่าเพื่อเล่นกระดาษสีรอบใหม่ */
  round: number;
};

export default function Stage({ labels, moods, celebrate, round }: Props) {
  return (
    <div className="stage">
      <Goat digit={labels[0]} mood={moods[0]} fur="#fff8ea" wool="#ffffff" />
      <Goat digit={labels[1]} mood={moods[1]} fur="#d9a273" wool="#fff1dc" />
      {celebrate && (
        <div className="confetti" key={round} aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                background: CONFETTI[i % CONFETTI.length],
                animationDelay: `${(i % 7) * 60}ms`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
