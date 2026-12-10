import React from "react";
import { Face } from "../menyeberang/characters";
import { Kid } from "../tooth/characters";

const INK = "#2d1b69";

/**
 * "Tisi" — original tissue-box buddy. Bottom-center at (0,0), ~240 wide, ~150 tall box
 * plus a soft tissue puff on top.
 */
export const TissueBox: React.FC<{
  frame: number;
  mood: number;
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  puff?: number; // 0..1 tissue sticking out
  germs?: number; // 0..1 germ spots on the box
}> = ({ frame, mood, blink = false, crying = false, shock = false, puff = 1, germs = 0 }) => {
  const sway = Math.sin(frame * 0.12) * 6;
  return (
    <g>
      <ellipse cx={0} cy={4} rx={140} ry={16} fill={INK} opacity={0.15} />
      {/* tissue puff */}
      <g transform={`translate(0,-150) rotate(${sway * puff}) scale(${0.4 + 0.6 * puff})`}>
        <path
          d="M-50,10 C-70,-30 -40,-70 -10,-60 C0,-100 50,-90 46,-50 C80,-50 76,0 50,10 Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path d="M-20,-30 Q0,-44 18,-26" stroke="#dee2e6" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      {/* box */}
      <rect x={-120} y={-150} width={240} height={150} rx={22} fill="#74c0fc" stroke={INK} strokeWidth={8} />
      <rect x={-120} y={-150} width={240} height={34} rx={16} fill="#a5d8ff" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-133} rx={56} ry={10} fill="#1c3d5a" />
      {/* polka dots */}
      {[
        [-92, -36],
        [92, -40],
        [-84, -94],
        [88, -96],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill="#d0ebff" />
      ))}
      {/* green germ smudges when sneezed on */}
      {germs > 0 &&
        [
          [-92, -60, 15],
          [94, -76, 12],
          [-78, -22, 10],
          [80, -24, 11],
        ].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * germs} fill="#8ce99a" stroke="#2b8a3e" strokeWidth={3} opacity={0.9} />)}
      <g transform="translate(0,-62) scale(1.05)">
        <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
      </g>
    </g>
  );
};

export type ArmPose = "rest" | "elbow" | "tissue" | "wave" | "throw";

/**
 * The channel kid (two puffs, orange tee), waist-up, in her 400x620 box.
 * `sneeze` 0..1 tilts the head back (the "ha..." before "cih!").
 */
export const KidSneezer: React.FC<{
  f: number;
  smile: number;
  pose: ArmPose;
  eyesShut?: boolean;
  waveY?: number;
}> = ({ f, smile, pose, eyesShut = false, waveY = 0 }) => {
  let arm: React.ReactNode;
  if (pose === "elbow") {
    // upper arm from shoulder to elbow, which covers the mouth; forearm up and outward
    arm = (
      <g>
        <path d="M288,450 Q250,360 205,292" stroke="#ffb84d" strokeWidth={50} fill="none" strokeLinecap="round" />
        <path d="M205,292 Q270,230 330,196" stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
        <circle cx={336} cy={190} r={26} fill="#f4bf94" />
        <path d="M200,268 Q192,292 204,316" stroke="#ff9a1f" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    );
  } else if (pose === "tissue") {
    arm = (
      <g>
        <path d="M288,450 Q300,360 232,300" stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
        <circle cx={226} cy={294} r={26} fill="#f4bf94" />
        <path
          d="M150,262 C150,236 186,232 200,244 C214,228 254,236 252,262 C262,290 244,320 200,318 C160,322 140,296 150,262 Z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      </g>
    );
  } else {
    const [hx, hy] = pose === "wave" ? [380, 300 + waveY] : pose === "throw" ? [380, 250] : [330, 600];
    arm = (
      <g>
        <path d={`M288,450 Q${(288 + hx) / 2 + 40},${(450 + hy) / 2 - 20} ${hx},${hy}`} stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={26} fill="#f4bf94" />
      </g>
    );
  }
  return (
    <g>
      <Kid frame={f} smile={smile} blink={eyesShut || f % 52 > 48} />
      {arm}
    </g>
  );
};

/** Little pedal bin, bottom-center at (0,0), ~150 wide, ~200 tall. */
export const Bin: React.FC<{ lid?: number }> = ({ lid = 0 }) => (
  <g>
    <ellipse cx={0} cy={4} rx={90} ry={12} fill={INK} opacity={0.15} />
    <path d="M-70,-180 L70,-180 L58,0 L-58,0 Z" fill="#69db7c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-30, 0, 30].map((x) => (
      <path key={x} d={`M${x},-150 L${x * 0.85},-30`} stroke="#2f9e44" strokeWidth={6} strokeLinecap="round" />
    ))}
    <g transform={`translate(-78,-182) rotate(${-70 * lid})`}>
      <rect x={0} y={-18} width={156} height={22} rx={10} fill="#40c057" stroke={INK} strokeWidth={6} />
      <rect x={60} y={-32} width={36} height={16} rx={6} fill="#40c057" stroke={INK} strokeWidth={5} />
    </g>
  </g>
);

export const Heart: React.FC<{ size: number; color?: string }> = ({ size, color = "#ff5c8a" }) => (
  <path
    d={`M0,${size * 0.35} C${-size},${-size * 0.3} ${-size * 0.45},${-size} 0,${-size * 0.45} C${size * 0.45},${-size} ${size},${-size * 0.3} 0,${size * 0.35} Z`}
    fill={color}
    stroke={INK}
    strokeWidth={size * 0.12}
    strokeLinejoin="round"
  />
);
