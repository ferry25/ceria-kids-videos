import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";

/** Banana, centred at (0,0), ~150 wide. */
export const Banana: React.FC = () => (
  <g>
    <path d="M-72,-20 Q-40,58 70,10 Q78,2 66,-6 Q-20,30 -52,-30 Z" fill="#ffe066" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-50,-14 Q-20,30 50,8" stroke="#f2c230" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M-56,-28 L-62,-44" stroke="#6b4226" strokeWidth={10} strokeLinecap="round" />
    <circle cx={70} cy={4} r={5} fill="#6b4226" />
  </g>
);

/** Red apple, centred at (0,0), r≈52. */
export const Apple: React.FC = () => (
  <g>
    <path d="M0,-34 C-30,-52 -62,-30 -56,6 C-50,44 -22,56 0,46 C22,56 50,44 56,6 C62,-30 30,-52 0,-34 Z" fill="#ff5c5c" stroke={INK} strokeWidth={6} />
    <path d="M0,-34 Q2,-52 10,-60" stroke="#6b4226" strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d="M8,-50 Q30,-66 44,-50 Q26,-38 8,-50 Z" fill="#69db7c" stroke={INK} strokeWidth={4} />
    <ellipse cx={-26} cy={-14} rx={10} ry={16} fill="white" opacity={0.55} transform="rotate(20 -26 -14)" />
  </g>
);

/** Orange, centred at (0,0), r≈48. */
export const Orange: React.FC = () => (
  <g>
    <circle r={48} fill="#ffa94d" stroke={INK} strokeWidth={6} />
    {[[-14, -10], [12, 6], [-4, 20], [20, -20], [-24, 14]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={2.5} fill="#e8590c" opacity={0.6} />
    ))}
    <path d="M0,-46 l-6,-10 l12,0 Z" fill="#6b4226" />
    <path d="M4,-52 Q24,-70 36,-52 Q20,-42 4,-52 Z" fill="#69db7c" stroke={INK} strokeWidth={4} />
    <ellipse cx={-20} cy={-18} rx={9} ry={14} fill="white" opacity={0.5} transform="rotate(30 -20 -18)" />
  </g>
);

/** Bunch of purple grapes, top at (0,0). */
export const Grapes: React.FC = () => (
  <g>
    <path d="M0,-4 Q6,-24 18,-30" stroke="#6b4226" strokeWidth={6} fill="none" strokeLinecap="round" />
    {[
      [-24, 14], [0, 14], [24, 14], [-12, 36], [12, 36], [0, 58],
    ].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={15} fill="#9775fa" stroke={INK} strokeWidth={4} />
        <circle cx={x - 5} cy={y - 5} r={4} fill="white" opacity={0.6} />
      </g>
    ))}
  </g>
);

export const FRUITS = [Banana, Apple, Orange];
/** Where each fruit rests on top of the basket (relative to the basket origin, unscaled). */
export const FRUIT_SEATS: [number, number, number][] = [
  [-115, -268, -12],
  [10, -262, 0],
  [120, -238, 10],
];

/**
 * "Keranjang Kiki" — original woven fruit basket. Bottom-centre at (0,0), body 440 wide, 210 tall.
 * `has[i]` keeps banana / apple / orange inside; grapes always stay.
 */
export const Basket: React.FC<{
  frame: number;
  mood: number;
  has?: boolean[];
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  squash?: number;
}> = ({ frame, mood, has = [true, true, true], blink = false, crying = false, shock = false, squash = 0 }) => {
  const sx = 1 + 0.08 * squash;
  const sy = 1 - 0.08 * squash;
  const wob = mood < 0 ? 0 : Math.sin(frame * 0.2) * 4;
  return (
    <g transform={`scale(${sx}, ${sy})`}>
      <ellipse cx={0} cy={4} rx={230} ry={18} fill={INK} opacity={0.15} />
      {/* handle */}
      <path d="M-190,-200 C-180,-420 180,-420 190,-200" stroke="#a5652a" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d="M-190,-200 C-180,-420 180,-420 190,-200" stroke="#d9944a" strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* fruits inside */}
      <g transform={`translate(-30, -250) rotate(${wob})`}>
        <Grapes />
      </g>
      {FRUITS.map((F, i) =>
        has[i] ? (
          <g key={i} transform={`translate(${FRUIT_SEATS[i][0]}, ${FRUIT_SEATS[i][1] + (i % 2 ? wob : -wob)}) rotate(${FRUIT_SEATS[i][2]})`}>
            <F />
          </g>
        ) : null,
      )}
      {/* rim + woven body */}
      <path d="M-220,-210 L220,-210 L190,-10 Q0,12 -190,-10 Z" fill="#e8a765" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {[-150, -90, -30, 30, 90, 150].map((x) => (
        <path key={x} d={`M${x},-200 L${x * 0.88},-12`} stroke="#c77a3a" strokeWidth={8} />
      ))}
      {[-150, -95, -40].map((y) => (
        <path key={y} d={`M${-214 + (y + 210) * 0.14},${y} L${214 - (y + 210) * 0.14},${y}`} stroke="#c77a3a" strokeWidth={6} opacity={0.7} />
      ))}
      <rect x={-235} y={-232} width={470} height={38} rx={19} fill="#d08c4c" stroke={INK} strokeWidth={8} />
      {/* face patch */}
      <ellipse cx={0} cy={-100} rx={112} ry={74} fill="#fff4e0" stroke={INK} strokeWidth={6} />
      <g transform="translate(0,-104) scale(1.15)">
        <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
      </g>
    </g>
  );
};

/** Small dining table. Top-centre at (0,0), 560 wide, 300 tall. */
export const Table: React.FC = () => (
  <g>
    <rect x={-250} y={20} width={26} height={280} rx={10} fill="#a5652a" stroke={INK} strokeWidth={6} />
    <rect x={224} y={20} width={26} height={280} rx={10} fill="#a5652a" stroke={INK} strokeWidth={6} />
    <rect x={-290} y={0} width={580} height={36} rx={14} fill="#d08c4c" stroke={INK} strokeWidth={8} />
    <path d="M-280,36 L-250,110 L-200,40 L-150,110 L-100,40 L-50,110 L0,40 L50,110 L100,40 L150,110 L200,40 L250,110 L280,36 Z" fill="#ff8fa3" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

export { Bear, Heart } from "../berbagi/characters";
export { Sparkle } from "../tooth/characters";
export { KidArm } from "../minta-maaf/characters";
export { Candy } from "../makan-sayur/characters";
export { DizzyStars } from "../jarak-layar/characters";
