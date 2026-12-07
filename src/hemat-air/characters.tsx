import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";
const METAL = "#9fd6f5";
const METAL_DARK = "#3b82b8";
const METAL_LIGHT = "#e3f5ff";

/**
 * "Kero" — original counter-top faucet character.
 * Base on the counter at (0,0); body column from y=-330 to -40, face at (0,-215).
 * Gooseneck curves to the right; the spout opening is at SPOUT = (180,-250).
 */
export const SPOUT: [number, number] = [180, -250];

export const Faucet: React.FC<{ frame: number; mood: number; blink?: boolean; crying?: boolean; shock?: boolean; squash?: number }> = ({
  frame,
  mood,
  blink = false,
  crying = false,
  shock = false,
  squash = 0,
}) => (
  <g transform={`scale(${1 + 0.06 * squash}, ${1 - 0.06 * squash})`}>
    {/* gooseneck */}
    <path d="M0,-300 C0,-420 180,-420 180,-300 L180,-262" stroke={METAL_DARK} strokeWidth={62} fill="none" strokeLinecap="round" />
    <path d="M0,-300 C0,-420 180,-420 180,-300 L180,-262" stroke={METAL} strokeWidth={48} fill="none" strokeLinecap="round" />
    <path d="M14,-330 C24,-390 120,-400 150,-350" stroke={METAL_LIGHT} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.9} />
    <rect x={154} y={-272} width={52} height={26} rx={8} fill={METAL_DARK} stroke={INK} strokeWidth={5} />
    {/* base */}
    <rect x={-95} y={-34} width={190} height={34} rx={14} fill={METAL} stroke={INK} strokeWidth={6} />
    {/* body column */}
    <rect x={-72} y={-320} width={144} height={292} rx={60} fill={METAL} stroke={INK} strokeWidth={7} />
    <rect x={-52} y={-300} width={18} height={200} rx={9} fill={METAL_LIGHT} opacity={0.85} />
    <g transform="translate(0,-205)">
      <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
    </g>
    {/* little blue/red cap */}
    <circle cx={0} cy={-332} r={16} fill="#4dabf7" stroke={INK} strokeWidth={5} />
  </g>
);

/** Cross-shaped tap handle (knob) seen from the front. `turn` in degrees. Base at (0,0). */
export const Knob: React.FC<{ turn: number }> = ({ turn }) => (
  <g>
    <rect x={-22} y={-40} width={44} height={40} rx={8} fill={METAL} stroke={INK} strokeWidth={6} />
    <g transform={`translate(0,-58) rotate(${turn})`}>
      <rect x={-70} y={-15} width={140} height={30} rx={15} fill="#ff6b6b" stroke={INK} strokeWidth={6} />
      <rect x={-15} y={-70} width={30} height={140} rx={15} fill="#ff6b6b" stroke={INK} strokeWidth={6} />
      <circle r={22} fill="#ffffff" stroke={INK} strokeWidth={6} />
    </g>
  </g>
);

/** "Tetes" — little water-drop buddy. Bottom at (0,0), ~120 tall at scale 1. */
export const Drop: React.FC<{ frame: number; mood: number; blink?: boolean; shock?: boolean; crying?: boolean }> = ({
  frame,
  mood,
  blink = false,
  shock = false,
  crying = false,
}) => (
  <g>
    <path d="M0,-130 C30,-90 62,-62 62,-38 C62,-8 34,0 0,0 C-34,0 -62,-8 -62,-38 C-62,-62 -30,-90 0,-130 Z" fill="#74c0fc" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-36,-50 C-38,-66 -26,-80 -16,-90" stroke="#e7f5ff" strokeWidth={9} fill="none" strokeLinecap="round" />
    <g transform="translate(0,-40) scale(0.62)">
      <Face frame={frame} mood={mood} blink={blink} shock={shock} crying={crying} />
    </g>
  </g>
);

/** Potted sprout that perks up with `perk` 0..1. Pot bottom at (0,0). */
export const Sprout: React.FC<{ perk: number; frame: number }> = ({ perk, frame }) => {
  const droop = (1 - perk) * 50;
  const sway = 4 * Math.sin(frame * 0.12) * perk;
  return (
    <g>
      <path d="M-55,-90 L55,-90 L42,0 L-42,0 Z" fill="#e8590c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-62} y={-104} width={124} height={22} rx={8} fill="#ff922b" stroke={INK} strokeWidth={6} />
      <g transform={`translate(0,-100) rotate(${sway})`}>
        <path d={`M0,0 Q${droop * 0.3},-60 ${droop},${-110 + droop * 1.2}`} stroke="#2f9e44" strokeWidth={10} fill="none" strokeLinecap="round" />
        <g transform={`translate(${droop},${-110 + droop * 1.2}) rotate(${droop * 1.4})`}>
          <ellipse cx={-30} cy={-8} rx={32} ry={16} transform="rotate(-25)" fill="#69db7c" stroke={INK} strokeWidth={5} />
          <ellipse cx={30} cy={-8} rx={32} ry={16} transform="rotate(25)" fill="#69db7c" stroke={INK} strokeWidth={5} />
          {perk > 0.6 && <circle cx={0} cy={-26} r={16 * (perk - 0.6) * 2.5} fill="#ff8fab" stroke={INK} strokeWidth={4} />}
        </g>
      </g>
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
