import Confetti from "./Confetti";
import Goat, { type Mood } from "./Goat";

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
      {celebrate && <Confetti key={round} />}
    </div>
  );
}
