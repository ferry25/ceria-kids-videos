import React from "react";
import { Face } from "../menyeberang/characters";
import { Kid } from "../tooth/characters";

const INK = "#2d1b69";

/** Heights of the stacked pieces (base first), in tower units. */
export const BASE_H = 200;
export const PIECE_H = [140, 130, 120];

/** One loose block piece, bottom-center at (0,0). kind 0 = red cube, 1 = green cube, 2 = yellow roof. */
export const Piece: React.FC<{ kind: number }> = ({ kind }) => {
  if (kind === 0)
    return (
      <g>
        <rect x={-100} y={-140} width={200} height={140} rx={18} fill="#ff6b6b" stroke={INK} strokeWidth={8} />
        <rect x={-100} y={-140} width={200} height={28} rx={14} fill="#ffa8a8" stroke={INK} strokeWidth={5} />
        <path d="M0,-98 L12,-74 L38,-72 L18,-55 L24,-30 L0,-43 L-24,-30 L-18,-55 L-38,-72 L-12,-74 Z" fill="#fff36b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  if (kind === 1)
    return (
      <g>
        <rect x={-85} y={-130} width={170} height={130} rx={18} fill="#69db7c" stroke={INK} strokeWidth={8} />
        <rect x={-85} y={-130} width={170} height={26} rx={13} fill="#b2f2bb" stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-55} r={30} fill="#d0ebff" stroke={INK} strokeWidth={5} />
      </g>
    );
  return (
    <g>
      <path d="M-95,0 L0,-120 L95,0 Z" fill="#ffd43b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={0} cy={-42} r={16} fill="#ff922b" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** Y offset (negative, tower units) of where piece k sits when stacked. */
export const pieceSeat = (k: number) => -(BASE_H + PIECE_H.slice(0, k).reduce((a, b) => a + b, 0));

/**
 * "Toto" — original block-tower buddy. The big blue base block wears the face;
 * `stack` pieces (0..3) sit on top. Bottom-center at (0,0).
 */
export const BlockTower: React.FC<{
  frame: number;
  mood: number;
  stack: number;
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  wobble?: number;
}> = ({ frame, mood, stack, blink = false, crying = false, shock = false, wobble = 0 }) => {
  const sway = Math.sin(frame * 0.35) * wobble;
  return (
    <g>
      <ellipse cx={0} cy={4} rx={150} ry={16} fill={INK} opacity={0.15} />
      <g transform={`rotate(${sway}, 0, 0)`}>
        {[0, 1, 2].slice(0, stack).map((k) => (
          <g key={k} transform={`translate(${Math.sin(frame * 0.2 + k) * wobble * 1.5}, ${pieceSeat(k)})`}>
            <Piece kind={k} />
          </g>
        ))}
        <rect x={-130} y={-BASE_H} width={260} height={BASE_H} rx={24} fill="#4dabf7" stroke={INK} strokeWidth={8} />
        <rect x={-130} y={-BASE_H} width={260} height={34} rx={16} fill="#a5d8ff" stroke={INK} strokeWidth={6} />
        {[
          [-100, -30],
          [100, -30],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={10} fill="#d0ebff" />
        ))}
        <g transform="translate(0,-86) scale(1.25)">
          <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
        </g>
      </g>
    </g>
  );
};

/** Plain striped play ball (original), centred at (0,0), radius 60. */
export const Ball: React.FC<{ spin: number }> = ({ spin }) => (
  <g transform={`rotate(${spin})`}>
    <circle r={60} fill="#ffffff" stroke={INK} strokeWidth={7} />
    <path d="M-58,-14 Q0,-40 58,-14 L58,14 Q0,-12 -58,14 Z" fill="#ff8787" />
    <path d="M-14,-58 Q-40,0 -14,58 L14,58 Q-12,0 14,-58 Z" fill="#74c0fc" opacity={0.9} />
    <circle r={60} fill="none" stroke={INK} strokeWidth={7} />
  </g>
);

/**
 * The channel kid (two puffs, orange tee) in her 400x620 box with a free right arm
 * reaching to (hx, hy). `oops` puts both hands over the mouth.
 */
export const KidArm: React.FC<{
  f: number;
  smile: number;
  hx?: number;
  hy?: number;
  oops?: boolean;
  blink?: boolean;
}> = ({ f, smile, hx = 330, hy = 600, oops = false, blink }) => (
  <g>
    <Kid frame={f} smile={smile} blink={blink ?? f % 52 > 48} />
    {oops ? (
      <g>
        <path d="M288,450 Q310,370 232,302" stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
        <circle cx={210} cy={290} r={30} fill="#f4bf94" />
      </g>
    ) : (
      <g>
        <path d={`M288,450 Q${(288 + hx) / 2 + 40},${(450 + hy) / 2 - 20} ${hx},${hy}`} stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={26} fill="#f4bf94" />
      </g>
    )}
  </g>
);

export { Heart } from "../tutup-bersin/characters";
