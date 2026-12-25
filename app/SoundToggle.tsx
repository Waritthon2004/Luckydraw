"use client";

import { useMuted } from "./sound";

export default function SoundToggle() {
  const [muted, setMuted] = useMuted();
  const label = muted ? "เปิดเสียง" : "ปิดเสียง";
  return (
    <button className="sound" onClick={() => setMuted(!muted)} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" />
        <path d={muted ? "M16 9.500l5 5M21 9.500l-5 5" : "M15.500 9q2.500 3 0 6M18.500 6.500q4.500 5.500 0 11"} />
      </svg>
    </button>
  );
}
