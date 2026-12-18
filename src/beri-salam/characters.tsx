import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";

export const DOOR_W = 300;
export const DOOR_H = 520;

/**
 * "Pintu Pipi" — original friendly front door. Bottom-centre at (0,0), opening 300 wide, 520 tall.
 * `open` 0..1 swings the panel on its left hinge; `children` are drawn inside the doorway
 * (clipped to it), between the dark hallway and the door panel.
 */
export const Door: React.FC<{
  id: string;
  frame: number;
  mood: number;
  open?: number;
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  squash?: number;
  children?: React.ReactNode;
}> = ({ id, frame, mood, open = 0, blink = false, crying = false, shock = false, squash = 0, children }) => {
  const hw = DOOR_W / 2;
  const sx = 1 + 0.06 * squash;
  const sy = 1 - 0.06 * squash;
  const panelScale = 1 - 0.86 * open;
  return (
    <g transform={`scale(${sx}, ${sy})`}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={-hw} y={-DOOR_H} width={DOOR_W} height={DOOR_H} />
        </clipPath>
      </defs>
      {/* frame */}
      <rect x={-hw - 34} y={-DOOR_H - 34} width={DOOR_W + 68} height={DOOR_H + 34} rx={14} fill="#f4a261" stroke={INK} strokeWidth={9} />
      {/* awning */}
      <path d={`M${-hw - 70},${-DOOR_H - 40} L${hw + 70},${-DOOR_H - 40} L${hw + 40},${-DOOR_H - 110} L${-hw - 40},${-DOOR_H - 110} Z`} fill="#ff6b6b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[-2, -1, 0, 1, 2].map((k) => (
        <path key={k} d={`M${k * 64 - 18},${-DOOR_H - 108} L${k * 72 - 22},${-DOOR_H - 42}`} stroke="#ffe3e3" strokeWidth={14} />
      ))}
      {/* hallway */}
      <rect x={-hw} y={-DOOR_H} width={DOOR_W} height={DOOR_H} fill="#5c3d2e" />
      <rect x={-hw} y={-DOOR_H} width={DOOR_W} height={DOOR_H} fill="#ffd43b" opacity={0.25 * open} />
      <g clipPath={`url(#${id}-clip)`}>{children}</g>
      {/* panel, hinged on the left */}
      <g transform={`translate(${-hw}, 0) scale(${panelScale}, 1) translate(${hw}, 0)`}>
        <rect x={-hw} y={-DOOR_H} width={DOOR_W} height={DOOR_H} rx={10} fill="#38b2ac" stroke={INK} strokeWidth={9} />
        <rect x={-hw + 34} y={-DOOR_H + 250} width={DOOR_W - 68} height={110} rx={14} fill="#4fd1c5" stroke={INK} strokeWidth={6} />
        <rect x={-hw + 34} y={-DOOR_H + 385} width={DOOR_W - 68} height={105} rx={14} fill="#4fd1c5" stroke={INK} strokeWidth={6} />
        {/* face window */}
        <ellipse cx={0} cy={-DOOR_H + 130} rx={105} ry={92} fill="#fff4e0" stroke={INK} strokeWidth={7} />
        <g transform={`translate(0, ${-DOOR_H + 128}) scale(1.35)`}>
          <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
        </g>
        {/* knob */}
        <circle cx={hw - 40} cy={-DOOR_H + 300 + 2 * Math.sin(frame * 0.1)} r={17} fill="#ffd43b" stroke={INK} strokeWidth={6} />
      </g>
      {/* step */}
      <rect x={-hw - 50} y={-4} width={DOOR_W + 100} height={26} rx={8} fill="#ced4da" stroke={INK} strokeWidth={6} />
    </g>
  );
};

/** Little potted plant, bottom-centre at (0,0). */
export const Plant: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {[-30, 0, 30].map((a, i) => (
      <ellipse key={i} cx={0} cy={-150} rx={26} ry={70} fill={i === 1 ? "#40c057" : "#69db7c"} stroke={INK} strokeWidth={5} transform={`rotate(${a + 3 * Math.sin(frame * 0.07 + i)} 0 -90)`} />
    ))}
    <path d="M-60,-100 L60,-100 L45,0 L-45,0 Z" fill="#e8590c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-68} y={-112} width={136} height={24} rx={10} fill="#fd7e14" stroke={INK} strokeWidth={6} />
  </g>
);

export { Bear, Heart } from "../berbagi/characters";
export { Sparkle } from "../tooth/characters";
export { KidArm } from "../minta-maaf/characters";
