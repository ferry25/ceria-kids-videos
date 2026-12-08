import React from "react";
import { Face } from "../menyeberang/characters";

const INK = "#2d1b69";

/**
 * "Peru" — original round tummy buddy. Bottom (feet) at (0,0), ~300 tall at scale 1.
 * `full` 0..1: how full/round the tummy is. `rumble` 0..1 adds wobble + rumble lines.
 */
export const Tummy: React.FC<{ frame: number; mood: number; full?: number; rumble?: number; blink?: boolean; crying?: boolean; shock?: boolean }> = ({
  frame,
  mood,
  full = 0.5,
  rumble = 0,
  blink = false,
  crying = false,
  shock = false,
}) => {
  const wob = rumble * Math.sin(frame * 1.7) * 6;
  const rx = 120 + 30 * full;
  const ry = 125 + 10 * full;
  return (
    <g>
      {/* feet */}
      <ellipse cx={-50} cy={-12} rx={36} ry={18} fill="#e8590c" stroke={INK} strokeWidth={6} />
      <ellipse cx={50} cy={-12} rx={36} ry={18} fill="#e8590c" stroke={INK} strokeWidth={6} />
      <g transform={`translate(${wob},0)`}>
        {/* arms */}
        <path d={`M${-rx + 10},-150 Q${-rx - 40},-110 ${-rx - 20},-70`} stroke="#ffa8a8" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={`M${rx - 10},-150 Q${rx + 40},-110 ${rx + 20},-70`} stroke="#ffa8a8" strokeWidth={26} fill="none" strokeLinecap="round" />
        {/* body */}
        <ellipse cx={0} cy={-ry - 20} rx={rx} ry={ry} fill="#ffc9c9" stroke={INK} strokeWidth={8} />
        <ellipse cx={-rx * 0.45} cy={-ry * 1.55} rx={rx * 0.22} ry={ry * 0.14} fill="#ffffff" opacity={0.6} transform={`rotate(-25 ${-rx * 0.45} ${-ry * 1.55})`} />
        {/* belly button */}
        <path d={`M-10,${-70} Q0,${-58} 10,${-70}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <g transform={`translate(0,${-ry - 50}) scale(1.35)`}>
          <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
        </g>
        {/* rumble lines */}
        {rumble > 0.05 &&
          [-1, 1].map((s) =>
            [0, 1, 2].map((k) => (
              <path
                key={`${s}${k}`}
                d={`M${s * (rx + 30 + k * 22)},${-200 + k * 50} q${s * 14},12 0,24 q${s * -14},12 0,24`}
                stroke={INK}
                strokeWidth={6}
                fill="none"
                strokeLinecap="round"
                opacity={rumble * (0.4 + 0.6 * Math.abs(Math.sin(frame * 0.4 + k)))}
              />
            )),
          )}
      </g>
    </g>
  );
};

/** "Nasi" — rice bowl buddy. Bowl bottom at (0,0); bowl ~260 wide. `amount` 0..1 = rice left. */
export const RiceBowl: React.FC<{ frame: number; mood: number; amount?: number; blink?: boolean; crying?: boolean; shock?: boolean }> = ({
  frame,
  mood,
  amount = 1,
  blink = false,
  crying = false,
  shock = false,
}) => {
  const h = 40 + 70 * amount;
  return (
    <g>
      {/* rice mound */}
      <path d={`M-118,-118 C-110,${-118 - h} 110,${-118 - h} 118,-118 Z`} fill="#ffffff" stroke={INK} strokeWidth={6} />
      {[-60, -20, 25, 65, -40, 45, 0].map((x, i) => (
        <ellipse key={i} cx={x} cy={-130 - (i % 3) * 14 * amount} rx={9} ry={5} fill="#f1f3f5" stroke="#ced4da" strokeWidth={2} transform={`rotate(${i * 30} ${x} ${-130 - (i % 3) * 14 * amount})`} />
      ))}
      {/* bowl */}
      <path d="M-140,-122 L140,-122 C140,-40 90,-14 0,-14 C-90,-14 -140,-40 -140,-122 Z" fill="#74c0fc" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-128,-92 L128,-92" stroke="#ffffff" strokeWidth={10} opacity={0.8} />
      <rect x={-50} y={-18} width={100} height={18} rx={6} fill="#4dabf7" stroke={INK} strokeWidth={6} />
      <g transform="translate(0,-64) scale(0.95)">
        <Face frame={frame} mood={mood} blink={blink} crying={crying} shock={shock} />
      </g>
    </g>
  );
};

/** Sunny-side-up egg on a plate; plate center at (0,0). */
export const EggPlate: React.FC = () => (
  <g>
    <ellipse rx={120} ry={30} fill="#ffffff" stroke={INK} strokeWidth={6} />
    <ellipse rx={92} ry={20} fill="#f1f3f5" />
    <path d="M-70,-6 C-80,-30 -20,-40 0,-30 C30,-46 80,-30 70,-4 C76,14 20,18 0,12 C-30,20 -76,14 -70,-6 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
    <ellipse cx={4} cy={-10} rx={24} ry={16} fill="#ffc53d" stroke={INK} strokeWidth={5} />
    <ellipse cx={-2} cy={-15} rx={8} ry={5} fill="#fff3bf" />
  </g>
);

/** Glass of milk, bottom at (0,0). */
export const Milk: React.FC<{ level?: number }> = ({ level = 0.8 }) => (
  <g>
    <path d="M-42,-160 L42,-160 L34,0 L-34,0 Z" fill="#e7f5ff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${-34 - 8 * level},${-160 * level + 2} L${34 + 8 * level},${-160 * level + 2} L32,-4 L-32,-4 Z`} fill="#ffffff" />
    <rect x={-26} y={-140} width={10} height={110} rx={5} fill="#ffffff" opacity={0.8} />
  </g>
);

/** Spoon, bowl of the spoon at (0,0), handle extending to the lower right. */
export const Spoon: React.FC<{ rice?: boolean }> = ({ rice = false }) => (
  <g>
    <path d="M18,10 L120,90" stroke="#adb5bd" strokeWidth={16} strokeLinecap="round" />
    <path d="M18,10 L120,90" stroke="#dee2e6" strokeWidth={8} strokeLinecap="round" />
    <ellipse rx={30} ry={20} transform="rotate(38)" fill="#dee2e6" stroke={INK} strokeWidth={5} />
    {rice && <ellipse cy={-8} rx={24} ry={14} fill="#ffffff" stroke={INK} strokeWidth={4} />}
  </g>
);

/** Wall clock, center (0,0). */
export const Clock: React.FC<{ frame: number; ring?: number }> = ({ frame, ring = 0 }) => {
  const shake = ring * Math.sin(frame * 2.2) * 8;
  return (
    <g transform={`rotate(${shake})`}>
      {ring > 0.1 && (
        <>
          <circle cx={-62} cy={-72} r={26} fill="#ffd43b" stroke={INK} strokeWidth={6} />
          <circle cx={62} cy={-72} r={26} fill="#ffd43b" stroke={INK} strokeWidth={6} />
        </>
      )}
      <circle r={90} fill="#ff922b" stroke={INK} strokeWidth={8} />
      <circle r={70} fill="#ffffff" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={-4} y={-64} width={8} height={14} rx={3} fill={INK} transform={`rotate(${k * 90})`} />
      ))}
      <rect x={-4} y={-40} width={8} height={44} rx={4} fill={INK} transform={`rotate(${210 + frame * 0.5})`} />
      <rect x={-3} y={-56} width={6} height={60} rx={3} fill="#e03131" transform={`rotate(${frame * 6})`} />
      <circle r={8} fill={INK} />
    </g>
  );
};

/** Small backpack, top-center at (0,0). */
export const Backpack: React.FC = () => (
  <g>
    <rect x={-70} y={0} width={140} height={160} rx={36} fill="#4c6ef5" stroke={INK} strokeWidth={7} />
    <rect x={-46} y={84} width={92} height={56} rx={16} fill="#748ffc" stroke={INK} strokeWidth={5} />
    <path d="M-30,0 Q0,-36 30,0" stroke={INK} strokeWidth={8} fill="none" />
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
