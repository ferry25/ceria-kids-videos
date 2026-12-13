import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";

/**
 * "Jari-jari kecil" — original little finger buddies. Bottom-center at (0,0), height h.
 * nail: 0 short & neat … 1 long. dirt: 0 clean … 1 dirty (dark band under the long nail).
 */
export const FingerBuddy: React.FC<{
  frame: number;
  mood: number;
  h?: number;
  nail?: number;
  dirt?: number;
  ring?: string;
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  shine?: number;
}> = ({ frame, mood, h = 380, nail = 0, dirt = 0, ring = "#ff922b", blink = false, crying = false, shock = false, shine = 0 }) => {
  const w = 70; // half width
  const ext = nail * 95;
  const sway = Math.sin(frame * 0.12 + h) * 2;
  const top = -h;
  return (
    <g transform={`rotate(${sway}, 0, 0)`}>
      <ellipse cx={0} cy={6} rx={w + 20} ry={14} fill={INK} opacity={0.15} />
      {/* long nail overhang (behind finger tip) */}
      {ext > 1 && (
        <g>
          <path
            d={`M${-w + 16},${top + 50} L${-w + 14},${top - ext + 20} Q${-w + 14},${top - ext} ${-w + 34},${top - ext} L${w - 34},${top - ext} Q${w - 14},${top - ext} ${w - 14},${top - ext + 20} L${w - 16},${top + 50} Z`}
            fill="#fff0f3"
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path
            d={`M${-w + 18},${top + 20} L${-w + 17},${top - ext * 0.55} Q0,${top - ext * 0.75} ${w - 17},${top - ext * 0.55} L${w - 18},${top + 20} Z`}
            fill="#7a5230"
            opacity={0.85 * dirt}
          />
          {dirt > 0.05 &&
            [
              [-26, 0.25],
              [8, 0.4],
              [30, 0.15],
            ].map(([x, u], i) => <circle key={i} cx={x} cy={top - ext * u} r={7} fill="#4a2e16" opacity={dirt} />)}
        </g>
      )}
      {/* finger body */}
      <path
        d={`M${-w},0 L${-w},${top + w} Q${-w},${top} 0,${top} Q${w},${top} ${w},${top + w} L${w},0 Z`}
        fill="#ffd6b0"
        stroke={INK}
        strokeWidth={8}
        strokeLinejoin="round"
      />
      {/* knuckle lines */}
      <path d={`M-24,${top + h * 0.72} Q0,${top + h * 0.75} 24,${top + h * 0.72}`} stroke="#e3a27a" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M-18,${top + h * 0.78} Q0,${top + h * 0.8} 18,${top + h * 0.78}`} stroke="#e3a27a" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* nail plate */}
      <path
        d={`M${-w + 18},${top + 70} L${-w + 18},${top + 34} Q${-w + 20},${top + 12} 0,${top + 12} Q${w - 20},${top + 12} ${w - 18},${top + 34} L${w - 18},${top + 70} Q0,${top + 84} ${-w + 18},${top + 70} Z`}
        fill="#ffe3ea"
        stroke={INK}
        strokeWidth={5}
      />
      <path d={`M${-w + 30},${top + 30} Q${-w + 34},${top + 22} ${-w + 44},${top + 22}`} stroke="white" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
      {shine > 0 && (
        <path d={`M${w - 36},${top + 20} l6,14 l14,6 l-14,6 l-6,14 l-6,-14 l-14,-6 l14,-6 Z`} fill="#fff36b" opacity={shine} />
      )}
      {/* ring band */}
      <rect x={-w + 4} y={-60} width={2 * w - 8} height={26} rx={12} fill={ring} stroke={INK} strokeWidth={5} />
      {/* face */}
      <g transform={`translate(0, ${top + h * 0.42}) scale(1.2)`}>
        <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
      </g>
    </g>
  );
};

/** Generic nail clipper, cutting jaw at (0,0), body to the right. close: 0 open … 1 shut. */
export const Clipper: React.FC<{ close: number }> = ({ close }) => (
  <g>
    <rect x={-6} y={-6} width={150} height={24} rx={12} fill="#adb5bd" stroke={INK} strokeWidth={6} />
    <g transform={`rotate(${-18 * (1 - close)}, 140, -6)`}>
      <rect x={-6} y={-30} width={150} height={24} rx={12} fill="#dee2e6" stroke={INK} strokeWidth={6} />
    </g>
    <g transform={`rotate(${-28 + 20 * close}, 130, -20)`}>
      <rect x={20} y={-54} width={120} height={18} rx={9} fill="#74c0fc" stroke={INK} strokeWidth={5} />
    </g>
    <circle cx={130} cy={-20} r={9} fill="#868e96" stroke={INK} strokeWidth={4} />
  </g>
);

/** Bunda's arm reaching in from the right edge, holding the clipper whose jaw sits at (hx, hy). */
export const HelperArm: React.FC<{ hx: number; hy: number; close: number }> = ({ hx, hy, close }) => {
  const K = 1.45;
  const ax = hx + 150 * K;
  const ay = hy + 14 * K;
  const d = `M1200,${ay + 360} Q${(1200 + ax) / 2 + 80},${ay + 220} ${ax + 30},${ay + 30}`;
  return (
    <g>
      <path d={d} stroke="#f783ac" strokeWidth={84} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#faa2c1" strokeWidth={32} fill="none" strokeLinecap="round" opacity={0.6} />
      <g transform={`translate(${hx}, ${hy}) scale(${K})`}>
        <Clipper close={close} />
        <ellipse cx={150} cy={10} rx={42} ry={34} fill="#d9a07a" stroke={INK} strokeWidth={5} />
        <path d="M112,-4 q-16,8 -4,22" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

export { Germ, Kid, Sparkle } from "../tooth/characters";
export { Heart } from "../tutup-bersin/characters";
export { KidArm } from "../minta-maaf/characters";
