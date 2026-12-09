import React from "react";
import { Face } from "../menyeberang/characters";
import { Kid } from "../tooth/characters";

const INK = "#2d1b69";

/**
 * "Sepa" — original sneaker buddy, side view. Sole bottom-center at (0,0),
 * toe pointing to +x (use flip to point left). ~270 long, ~140 tall at scale 1.
 */
export const Shoe: React.FC<{
  frame: number;
  mood: number;
  flip?: boolean;
  blink?: boolean;
  crying?: boolean;
  shock?: boolean;
  strap?: number; // 0 open .. 1 closed
  color?: string;
}> = ({ frame, mood, flip = false, blink = false, crying = false, shock = false, strap = 1, color = "#ff6b6b" }) => {
  const strapAng = (1 - strap) * -70;
  return (
    <g transform={`scale(${flip ? -1 : 1},1)`}>
      {/* sole */}
      <path d="M-128,-4 L-128,-26 L136,-26 Q150,-24 146,-8 Q140,0 120,0 L-118,0 Q-128,0 -128,-4 Z" fill="#ffffff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-110,-13 L130,-13" stroke="#ced4da" strokeWidth={5} strokeDasharray="14 10" />
      {/* upper */}
      <path
        d="M-124,-26 L-126,-128 Q-120,-146 -96,-142 L-30,-132 Q0,-92 60,-80 Q132,-66 138,-26 Z"
        fill={color}
        stroke={INK}
        strokeWidth={8}
        strokeLinejoin="round"
      />
      {/* toe cap */}
      <path d="M70,-78 Q132,-66 138,-26 L80,-26 Q64,-52 70,-78 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* ankle opening */}
      <ellipse cx={-80} cy={-140} rx={50} ry={10} fill="#5c2b2b" stroke={INK} strokeWidth={6} />
      {/* shine */}
      <path d="M-110,-110 Q-104,-60 -90,-44" stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.55} />
      {/* face, kept upright (counter-flip) */}
      <g transform={`translate(-46,-72) scale(${flip ? -0.62 : 0.62},0.62)`}>
        <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
      </g>
      {/* velcro strap, hinged at the far side */}
      <g transform={`translate(14,-116) rotate(${strapAng})`}>
        <rect x={-8} y={-14} width={64} height={30} rx={12} fill="#ffd43b" stroke={INK} strokeWidth={6} transform="rotate(32)" />
      </g>
    </g>
  );
};

export type ShoeSpec = {
  x: number;
  y: number;
  flip: boolean;
  mood: number;
  rot?: number;
  crying?: boolean;
  shock?: boolean;
  strap?: number;
  scale?: number;
};

/**
 * The channel kid (two puffs, orange tee) standing, with legs, shorts and shoes.
 * Feet on the ground at (0,0) in parent coords. Shoe x/y are in the kid's local
 * 400-wide box (feet line at y=760; left leg x=160, right leg x=240).
 */
export const KidStanding: React.FC<{
  f: number;
  smile: number;
  hand?: [number, number];
  shoes: ShoeSpec[];
  legKick?: [number, number];
  spread?: number;
}> = ({ f, smile, hand, shoes, legKick = [0, 0], spread = 40 }) => {
  const [hx, hy] = hand ?? [370, 560];
  return (
    <g transform="translate(-200,-760)">
      {/* legs */}
      {[200 - spread, 200 + spread].map((lx, i) => (
        <g key={lx} transform={`translate(0,${-legKick[i]})`}>
          <rect x={lx - 24} y={520} width={48} height={230} rx={22} fill="#f4bf94" stroke="#e8a77a" strokeWidth={4} />
        </g>
      ))}
      <g transform="translate(0,-80)">
      <Kid frame={f} smile={smile} blink={f % 52 > 48} />
      {/* shorts */}
      <path d="M86,585 L314,585 L320,670 L212,670 L200,640 L188,670 L80,670 Z" fill="#4dabf7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M288,450 Q${(288 + hx) / 2 + 40},${(450 + hy) / 2 - 20} ${hx},${hy}`} stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={26} fill="#f4bf94" />
      </g>
      {shoes.map((s, i) => (
        <g key={i} transform={`translate(${s.x},${s.y}) rotate(${s.rot ?? 0}) scale(${s.scale ?? 0.62})`}>
          <Shoe frame={f + i * 7} mood={s.mood} flip={s.flip} crying={s.crying} shock={s.shock} strap={s.strap ?? 1} blink={(f + i * 13) % 50 > 47} />
        </g>
      ))}
    </g>
  );
};

/** Shoe x positions so the ankle sits under each leg. */
export const footX = (leg: 0 | 1, flip: boolean, spread = 40) => {
  const lx = leg === 0 ? 200 - spread : 200 + spread;
  return flip ? lx - 50 : lx + 50;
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

/** Small wooden shoe rack, top-left at (0,0). */
export const ShoeRack: React.FC = () => (
  <g>
    <rect x={0} y={0} width={260} height={20} rx={6} fill="#c08552" stroke={INK} strokeWidth={6} />
    <rect x={0} y={100} width={260} height={20} rx={6} fill="#c08552" stroke={INK} strokeWidth={6} />
    <rect x={6} y={0} width={18} height={200} fill="#a0693c" stroke={INK} strokeWidth={5} />
    <rect x={236} y={0} width={18} height={200} fill="#a0693c" stroke={INK} strokeWidth={5} />
    {[50, 150].map((x, i) => (
      <g key={x} transform={`translate(${x},-2) scale(0.28)`}>
        <path d="M-120,-10 L-120,-110 L-30,-110 Q20,-60 120,-50 L130,-10 Z" fill={i ? "#74c0fc" : "#b197fc"} stroke={INK} strokeWidth={14} />
      </g>
    ))}
    {[60, 170].map((x, i) => (
      <g key={x} transform={`translate(${x},98) scale(0.28)`}>
        <path d="M-120,-10 L-120,-110 L-30,-110 Q20,-60 120,-50 L130,-10 Z" fill={i ? "#69db7c" : "#ffa94d"} stroke={INK} strokeWidth={14} />
      </g>
    ))}
  </g>
);
