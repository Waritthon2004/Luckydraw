const COLORS = ["#ff8fa3", "#ffb861", "#fff3a8", "#ffffff", "#8f7bd6"];

/** กระดาษสี เปลี่ยน key เพื่อเล่นรอบใหม่ */
export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 7) * 60}ms`,
          }}
        />
      ))}
    </div>
  );
}
