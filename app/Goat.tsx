import { useId } from "react";

export type Mood = "idle" | "rolling" | "happy";

const INK = "#4a3150";
const HORN = "#e3c08f";
const HOOF = "#7d5f78";
const PINK = "#ff9aa8";

type Props = {
  mood: Mood;
  fur: string;
  wool: string;
  /** ข้อความบนป้าย */
  digit?: string;
  /** ที่อยู่รูปถ่าย ถ้าใส่จะแสดงแทนข้อความ */
  photo?: string;
  crown?: boolean;
};

export default function Goat({ digit = "", photo, crown = false, mood, fur, wool }: Props) {
  const clipId = useId();
  const line = { stroke: INK, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  return (
    <svg className={`goat ${mood}`} viewBox="0 0 220 280" aria-hidden="true">
      <path className="tail" d="M176 214q10-26 30-20q8 24-26 40z" fill={wool} {...line} />
      {/* ตัว */}
      <path d="M36 184C16 268 48 270 110 270s94-2 74-86z" fill={fur} {...line} />
      {/* เขา */}
      <path d="M92 48C90 22 74 4 46 4c12 12 16 30 20 54z" fill={HORN} {...line} />
      <path d="M128 48c2-26 18-44 46-44c-12 12-16 30-20 54z" fill={HORN} {...line} />
      <path d="M68 28l14-8M152 28l-14-8" fill="none" {...line} strokeWidth={3.5} />
      {/* หู */}
      <g className="ears">
        <path d="M54 66C30 56 8 72 4 100c22 6 44 0 54-14z" fill={fur} {...line} />
        <path d="M166 66c24-10 46 6 50 34c-22 6-44 0-54-14z" fill={fur} {...line} />
        <path d="M44 75q-20 0-27 16q18 0 29-9zM176 75q20 0 27 16q-18 0-29-9z" fill={PINK} />
      </g>
      {/* หัว */}
      <path
        d="M110 38c40 0 62 18 60 48c-2 22-14 28-22 42c-8 16-22 22-38 22s-30-6-38-22c-8-14-20-20-22-42c-2-30 20-48 60-48z"
        fill={fur}
        {...line}
      />
      {/* ปุยบนหัว */}
      <path
        d="M76 52c-6-14 8-24 18-18c4-12 28-12 32 0c10-6 24 4 18 18c-4 12-16 12-20 6c-4 8-24 8-28 0c-4 6-16 6-20-6z"
        fill={wool}
        {...line}
      />
      {crown && (
        <>
          <path d="M80 34L72-8l21 15l17-25l17 25l21-15l-8 42q-30 9-60 0z" fill="#ffd23f" {...line} />
          <circle cx="110" cy="20" r="6" fill="#c93a63" />
        </>
      )}
      <ellipse cx="110" cy="122" rx="31" ry="21" fill={wool} />
      <ellipse cx="66" cy="106" rx="10" ry="7" fill={PINK} />
      <ellipse cx="154" cy="106" rx="10" ry="7" fill={PINK} />
      {mood === "happy" ? (
        <path d="M66 90q11-15 22 0M132 90q11-15 22 0" fill="none" {...line} />
      ) : (
        <g className="eyes">
          <circle cx="77" cy="87" r="9.500" fill={INK} />
          <circle cx="143" cy="87" r="9.500" fill={INK} />
          <circle cx="80.500" cy="83.500" r="3.500" fill="#fff" />
          <circle cx="146.500" cy="83.500" r="3.500" fill="#fff" />
        </g>
      )}
      <path d="M102 111h16l-8 8z" fill={INK} {...line} strokeWidth={4} />
      <path d="M110 119v5M98 125q6 7 12-1q6 8 12 1" fill="none" {...line} strokeWidth={4} />
      {/* ป้ายที่พุง: รูปถ่ายหรือตัวเลข */}
      {photo ? (
        <>
          <clipPath id={clipId}>
            <rect x="45" y="150" width="130" height="122" rx="22" />
          </clipPath>
          <rect x="45" y="150" width="130" height="122" rx="22" fill="#fffdf6" />
          <image
            href={photo}
            x="45"
            y="150"
            width="130"
            height="122"
            preserveAspectRatio="xMidYMin slice"
            clipPath={`url(#${clipId})`}
          />
          <rect x="45" y="150" width="130" height="122" rx="22" fill="none" {...line} />
        </>
      ) : (
        <>
          <rect x="58" y="152" width="104" height="108" rx="26" fill="#fffdf6" {...line} />
          <text
            className={digit.length > 1 ? "digit small" : "digit"}
            x="110"
            y="212"
            textAnchor="middle"
            dominantBaseline="central"
            fill={INK}
          >
            {digit}
          </text>
        </>
      )}
      {/* เครา: ซ่อนตอนถือรูป จะได้ไม่บังหน้า */}
      {!photo && (
        <path d="M95 146q1 18 15 26q14-8 15-26q-15 7-30 0z" fill={wool} {...line} strokeWidth={4} />
      )}
      {/* กีบเท้า */}
      <rect x={photo ? 25 : 38} y={photo ? 212 : 194} width="32" height="27" rx="11" fill={HOOF} {...line} />
      <rect x={photo ? 163 : 150} y={photo ? 212 : 194} width="32" height="27" rx="11" fill={HOOF} {...line} />
    </svg>
  );
}
