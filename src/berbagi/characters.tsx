import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";

/** "Bimo" — original bear cub in a blue shirt. Feet at (0,0), ~300 tall at scale 1. */
export const Bear: React.FC<{ frame: number; mood: number; blink?: boolean; shock?: boolean; crying?: boolean }> = ({
  frame,
  mood,
  blink = false,
  shock = false,
  crying = false,
}) => {
  const fur = "#b9824f";
  const dark = "#6b4226";
  const breathe = Math.sin(frame * 0.15) * 2;
  return (
    <g>
      <ellipse cx={-34} cy={-8} rx={32} ry={15} fill={fur} stroke={dark} strokeWidth={4} />
      <ellipse cx={34} cy={-8} rx={32} ry={15} fill={fur} stroke={dark} strokeWidth={4} />
      <ellipse cx={0} cy={-66 + breathe} rx={66} ry={64} fill="#4dabf7" stroke="#1c5d99" strokeWidth={5} />
      <path d={`M0,${-92 + breathe} l9,18 l20,3 l-15,14 l4,20 l-18,-10 l-18,10 l4,-20 l-15,-14 l20,-3 Z`} fill="#fff36b" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 52},-232)`}>
          <circle r={30} fill={fur} stroke={dark} strokeWidth={5} />
          <circle r={15} fill="#f3d1ad" />
        </g>
      ))}
      <circle cx={0} cy={-175} r={74} fill={fur} stroke={dark} strokeWidth={5} />
      <ellipse cx={0} cy={-150} rx={36} ry={27} fill="#f3d1ad" />
      <g transform="translate(0,-182) scale(0.95)">
        <Face frame={frame} mood={mood} blink={blink} shock={shock} crying={crying} />
      </g>
      <ellipse cx={0} cy={-164} rx={11} ry={8} fill="#3a2418" />
    </g>
  );
};

/** A plain strawberry layer cake, side view, NO face. Plate at y=0, cake ~170 tall, 300 wide.
 * Split into 3 slices; `off[i]` moves slice i (left, middle, right). `plates` = one big plate or one per slice. */
export const Cake: React.FC<{ id: string; off?: [number, number][]; plates?: "one" | "each"; bites?: number[] }> = ({
  id,
  off = [
    [0, 0],
    [0, 0],
    [0, 0],
  ],
  plates = "one",
  bites = [0, 0, 0],
}) => {
  const xs = [-150, -50, 50, 150];
  const body = (
    <g>
      <rect x={-150} y={-160} width={300} height={150} rx={18} fill="#f7c873" stroke={INK} strokeWidth={7} />
      <rect x={-150} y={-98} width={300} height={22} fill="#fff8f0" />
      <rect x={-150} y={-160} width={300} height={44} rx={18} fill="#ff9ec4" />
      <path
        d="M-150,-130 Q-140,-104 -126,-126 Q-110,-96 -92,-122 Q-76,-100 -58,-124 Q-40,-92 -22,-122 Q-4,-102 14,-124 Q32,-94 50,-122 Q68,-100 86,-124 Q104,-96 122,-122 Q138,-106 150,-128 L150,-160 L-150,-160 Z"
        fill="#ff9ec4"
      />
      <rect x={-150} y={-160} width={300} height={150} rx={18} fill="none" stroke={INK} strokeWidth={7} />
      {[-100, 0, 100].map((x) => (
        <g key={x} transform={`translate(${x},-168)`}>
          <path d="M0,22 C-26,10 -26,-20 0,-20 C26,-20 26,10 0,22 Z" fill="#ff3b5c" stroke={INK} strokeWidth={5} />
          <path d="M-12,-20 L0,-30 L12,-20 L0,-14 Z" fill="#51cf66" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={-7} cy={-2} r={2.5} fill="#ffe066" />
          <circle cx={6} cy={6} r={2.5} fill="#ffe066" />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <defs>
        {[0, 1, 2].map((i) => (
          <clipPath key={i} id={`${id}-c${i}`} clipPathUnits="userSpaceOnUse">
            <path
              d={`M${xs[i] - (i === 0 ? 20 : 0)},-220 L${xs[i + 1] + (i === 2 ? 20 : 0)},-220 L${xs[i + 1] + (i === 2 ? 20 : 0)},10 L${xs[i] - (i === 0 ? 20 : 0)},10 Z`}
            />
          </clipPath>
        ))}
      </defs>
      {plates === "one" && (
        <g>
          <ellipse cx={0} cy={6} rx={200} ry={30} fill="#00000022" />
          <ellipse cx={0} cy={-4} rx={190} ry={26} fill="#ffffff" stroke={INK} strokeWidth={6} />
        </g>
      )}
      {[0, 1, 2].map((i) => {
        const cx = (xs[i] + xs[i + 1]) / 2;
        return (
          <g key={i} transform={`translate(${off[i][0]},${off[i][1]})`}>
            {plates === "each" && (
              <g>
                <ellipse cx={cx} cy={6} rx={92} ry={20} fill="#00000022" />
                <ellipse cx={cx} cy={-4} rx={86} ry={18} fill="#ffffff" stroke={INK} strokeWidth={5} />
              </g>
            )}
            <g clipPath={`url(#${id}-c${i})`}>{body}</g>
            {/* bite marks: little circles of "background" on the top-left corner */}
            {bites[i] > 0 &&
              Array.from({ length: bites[i] }).map((_, k) => (
                <circle key={k} cx={xs[i] + 8 + k * 30} cy={-150} r={20} fill="#fff4e6" stroke={INK} strokeWidth={5} />
              ))}
          </g>
        );
      })}
    </g>
  );
};

export const Heart: React.FC<{ size: number; color?: string }> = ({ size, color = "#ff5c8a" }) => (
  <path
    d={`M0,${size * 0.35} C${-size},${-size * 0.3} ${-size * 0.45},${-size} 0,${-size * 0.45} C${size * 0.45},${-size} ${size},${-size * 0.3} 0,${size * 0.35} Z`}
    fill={color}
    stroke={INK}
    strokeWidth={size * 0.12}
    strokeLinejoin="round"
  />
);
