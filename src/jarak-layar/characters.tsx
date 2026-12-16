import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";

/**
 * "Tivi Kecil" — original little retro TV with antenna ears. Bottom-center at (0,0), ~420 tall.
 * The screen is its face. `glare` (0..1) makes the screen flash too bright.
 */
export const TV: React.FC<{
  frame: number;
  mood: number;
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  glare?: number;
  squash?: number;
}> = ({ frame, mood, blink = false, crying = false, shock = false, glare = 0, squash = 0 }) => {
  const wig = Math.sin(frame * 0.18) * 6;
  const sx = 1 + 0.08 * squash;
  const sy = 1 - 0.08 * squash;
  return (
    <g transform={`scale(${sx}, ${sy})`}>
      <ellipse cx={0} cy={6} rx={190} ry={16} fill={INK} opacity={0.15} />
      {/* antenna */}
      <path d={`M-10,-300 L${-80 + wig},-410`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d={`M10,-300 L${70 - wig},-420`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <circle cx={-80 + wig} cy={-410} r={16} fill="#ff6b9a" stroke={INK} strokeWidth={6} />
      <circle cx={70 - wig} cy={-420} r={16} fill="#ffd43b" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-300} rx={36} ry={18} fill="#748ffc" stroke={INK} strokeWidth={6} />
      {/* legs */}
      <path d="M-110,-40 L-130,0 M110,-40 L130,0" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      {/* body */}
      <rect x={-180} y={-300} width={360} height={270} rx={46} fill="#38d9a9" stroke={INK} strokeWidth={9} />
      <path d="M-150,-270 Q-160,-200 -150,-120" stroke="white" strokeWidth={9} strokeLinecap="round" opacity={0.35} fill="none" />
      {/* screen */}
      <rect x={-150} y={-275} width={230} height={215} rx={34} fill={glare > 0.05 ? `rgb(${255},${255},${Math.round(255 - 40 * glare)})` : "#c5f6fa"} stroke={INK} strokeWidth={8} />
      <path d="M-128,-250 Q-100,-262 -70,-256" stroke="white" strokeWidth={9} strokeLinecap="round" opacity={0.8} fill="none" />
      {/* knobs + speaker */}
      <circle cx={130} cy={-235} r={22} fill="#fff3bf" stroke={INK} strokeWidth={6} />
      <path d={`M130,-235 l${12 * Math.cos(frame * 0.05)},${12 * Math.sin(frame * 0.05)}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={130} cy={-175} r={18} fill="#ffa8a8" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={110} y={-130 + i * 22} width={40} height={9} rx={4} fill={INK} opacity={0.55} />
      ))}
      <g transform="translate(-35,-160) scale(1.25)">
        <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
      </g>
      {glare > 0.05 &&
        Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + frame * 0.04;
          const r0 = 150;
          const r1 = 150 + 90 * glare;
          return (
            <path
              key={i}
              d={`M${-35 + Math.cos(a) * r0},${-168 + Math.sin(a) * r0 * 0.9} L${-35 + Math.cos(a) * r1},${-168 + Math.sin(a) * r1 * 0.9}`}
              stroke="#ffe066"
              strokeWidth={14}
              strokeLinecap="round"
              opacity={glare}
            />
          );
        })}
    </g>
  );
};

/** Low wooden TV cabinet. Top-center at (0,0), 130 tall. */
export const Cabinet: React.FC = () => (
  <g>
    <rect x={-210} y={0} width={420} height={130} rx={16} fill="#e599f7" stroke={INK} strokeWidth={7} />
    <rect x={-190} y={24} width={180} height={84} rx={12} fill="#f3d9fa" stroke={INK} strokeWidth={5} />
    <rect x={10} y={24} width={180} height={84} rx={12} fill="#f3d9fa" stroke={INK} strokeWidth={5} />
    <circle cx={-30} cy={66} r={7} fill={INK} />
    <circle cx={30} cy={66} r={7} fill={INK} />
  </g>
);

/** Round floor cushion. Center-bottom at (0,0). */
export const Cushion: React.FC<{ color?: string }> = ({ color = "#ffa94d" }) => (
  <g>
    <ellipse cx={0} cy={-20} rx={120} ry={34} fill={color} stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-30} rx={80} ry={16} fill="white" opacity={0.3} />
  </g>
);

/** Little dizzy stars circling a point. */
export const DizzyStars: React.FC<{ frame: number; r?: number; on: number }> = ({ frame, r = 80, on }) => (
  <g opacity={on}>
    {[0, 1, 2].map((i) => {
      const a = frame * 0.2 + (i * Math.PI * 2) / 3;
      return (
        <path
          key={i}
          transform={`translate(${Math.cos(a) * r}, ${Math.sin(a) * r * 0.35}) scale(${0.8 + 0.2 * Math.sin(a)})`}
          d="M0,-18 L5,-6 L18,-5 L8,3 L11,16 L0,9 L-11,16 L-8,3 L-18,-5 L-5,-6 Z"
          fill="#ffd43b"
          stroke={INK}
          strokeWidth={3}
        />
      );
    })}
  </g>
);

export { Bear, Heart } from "../berbagi/characters";
export { Sparkle } from "../tooth/characters";
export { KidArm } from "../minta-maaf/characters";
