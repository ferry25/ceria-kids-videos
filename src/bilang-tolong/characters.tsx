import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";

/**
 * "Krayon warna-warni" — original crayon buddies. Bottom-center at (0,0), height h.
 * The face sits on the cream paper wrapper.
 */
export const Crayon: React.FC<{
  frame: number;
  mood: number;
  color: string;
  dark: string;
  h?: number;
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  squash?: number;
}> = ({ frame, mood, color, dark, h = 420, blink = false, crying = false, shock = false, squash = 0 }) => {
  const w = 62;
  const top = -h;
  const tip = top + 95;
  const sway = Math.sin(frame * 0.12 + h) * 2;
  return (
    <g transform={`rotate(${sway}, 0, 0) scale(${1 + 0.12 * squash}, ${1 - 0.12 * squash})`}>
      <ellipse cx={0} cy={6} rx={w + 18} ry={13} fill={INK} opacity={0.15} />
      {/* cone tip */}
      <path d={`M${-w + 8},${tip} L-14,${top + 12} Q0,${top} 14,${top + 12} L${w - 8},${tip} Z`} fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M-30,${tip - 30} L-12,${top + 24}`} stroke="white" strokeWidth={7} strokeLinecap="round" opacity={0.5} />
      {/* body */}
      <rect x={-w} y={tip} width={2 * w} height={-tip} rx={16} fill={color} stroke={INK} strokeWidth={8} />
      {/* wrapper */}
      <rect x={-w} y={tip + 50} width={2 * w} height={190} fill="#fff6e0" stroke={INK} strokeWidth={6} />
      <path d={`M${-w},${tip + 62} l${w / 2},10 l${w / 2},-10 l${w / 2},10 l${w / 2},-10`} stroke={dark} strokeWidth={5} fill="none" />
      <path d={`M${-w},${tip + 228} l${w / 2},-10 l${w / 2},10 l${w / 2},-10 l${w / 2},10`} stroke={dark} strokeWidth={5} fill="none" />
      <rect x={-w + 8} y={-46} width={2 * w - 16} height={14} rx={7} fill={dark} opacity={0.6} />
      <path d={`M${-w + 16},${tip + 10} L${-w + 16},-60`} stroke="white" strokeWidth={8} strokeLinecap="round" opacity={0.35} />
      <g transform={`translate(0, ${tip + 150}) scale(0.95)`}>
        <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
      </g>
    </g>
  );
};

export const CRAYONS = [
  { color: "#ff6b6b", dark: "#c92a2a" },
  { color: "#ffd43b", dark: "#e67700" },
  { color: "#4dabf7", dark: "#1864ab" },
];

/** Bear's paws hugging something in front of the belly (overlay drawn after the held items). */
export const BearPaws: React.FC<{ squeeze: number }> = ({ squeeze }) => (
  <g>
    {[-1, 1].map((s) => (
      <ellipse key={s} cx={s * (84 - 18 * squeeze)} cy={-96} rx={34} ry={28} fill="#b9824f" stroke="#6b4226" strokeWidth={5} />
    ))}
  </g>
);

export { Bear, Heart } from "../berbagi/characters";
export { Kid, Sparkle } from "../tooth/characters";
export { KidArm } from "../minta-maaf/characters";
