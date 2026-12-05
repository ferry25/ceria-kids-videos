import React from "react";

const INK = "#2d1b69";

/** Small cartoon face centred at (0,0), fits in r≈60. mood: -1 sad … 1 happy. */
export const Face: React.FC<{ frame: number; mood: number; blink?: boolean; crying?: boolean; shock?: boolean }> = ({
  frame,
  mood,
  blink = false,
  crying = false,
  shock = false,
}) => {
  const happy = Math.max(0, mood);
  const sad = Math.max(0, -mood);
  const tears = [];
  if (crying) {
    for (let k = 0; k < 3; k++) {
      const t = ((frame + k * 8) % 24) / 24;
      tears.push(<circle key={`l${k}`} cx={-22 - 3 * t} cy={0 + 60 * t * t} r={7 * (1 - 0.3 * t)} fill="#7fd3ff" opacity={1 - 0.6 * t} />);
      tears.push(<circle key={`r${k}`} cx={22 + 3 * t} cy={0 + 60 * ((t + 0.45) % 1) ** 2} r={7 * (1 - 0.3 * t)} fill="#7fd3ff" opacity={1 - 0.6 * t} />);
    }
  }
  return (
    <g>
      {[-22, 22].map((ex, i) => (
        <g key={ex} transform={`translate(${ex},-12)`}>
          {blink ? (
            <path d="M-9,0 Q0,6 9,0" stroke="#2a1a12" strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : (
            <>
              <ellipse rx={shock ? 11 : 9} ry={shock ? 14 : 12} fill="#2a1a12" />
              <circle cx={-3} cy={-4} r={3.5} fill="white" />
            </>
          )}
          <path
            d="M-10,0 Q0,-5 10,0"
            transform={`translate(0,-22) rotate(${(i === 0 ? 1 : -1) * (-18 * sad + 6 * happy)})`}
            stroke="#2a1a12"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      <ellipse cx={-36} cy={8} rx={9} ry={6} fill="#ff8fa3" opacity={0.7} />
      <ellipse cx={36} cy={8} rx={9} ry={6} fill="#ff8fa3" opacity={0.7} />
      {shock ? (
        <ellipse cx={0} cy={22} rx={10} ry={13} fill="#8a2a3c" />
      ) : (
        <path d={`M-18,${18 + 6 * sad} Q0,${18 + 24 * happy - 12 * sad} 18,${18 + 6 * sad}`} stroke="#8a2a3c" strokeWidth={6} fill={happy > 0.3 ? "#8a2a3c" : "none"} strokeLinecap="round" />
      )}
      {tears}
    </g>
  );
};

/**
 * "Lampu Lala" — original pedestrian signal character (two lamps: red = wait, green = walk).
 * Pole base at (0,0); housing from y=-430 to -130. The lit lamp wears the face.
 */
export const PedLight: React.FC<{
  frame: number;
  state: "red" | "green";
  mood: number;
  crying?: boolean;
  shock?: boolean;
  blink?: boolean;
}> = ({ frame, state, mood, crying, shock, blink }) => {
  const lamps = [
    { y: -355, on: state === "red", lit: "#ff4d4d", dim: "#5c1f2a", glow: "#ff8787" },
    { y: -205, on: state === "green", lit: "#3ddc84", dim: "#1d4a35", glow: "#8ce99a" },
  ];
  return (
    <g>
      <ellipse cx={0} cy={0} rx={60} ry={14} fill="#00000025" />
      <rect x={-16} y={-140} width={32} height={140} rx={10} fill="#868e96" stroke={INK} strokeWidth={5} />
      <rect x={-34} y={-14} width={68} height={18} rx={8} fill="#495057" stroke={INK} strokeWidth={4} />
      <rect x={-95} y={-440} width={190} height={320} rx={50} fill="#ffd43b" stroke={INK} strokeWidth={7} />
      {lamps.map((l) => (
        <g key={l.y} transform={`translate(0,${l.y})`}>
          {l.on && <circle r={86 + 4 * Math.sin(frame * 0.3)} fill={l.glow} opacity={0.35} />}
          <circle r={62} fill={l.on ? l.lit : l.dim} stroke={INK} strokeWidth={6} />
          <path d="M-62,-20 Q0,-90 62,-20" fill="none" stroke="#f59f00" strokeWidth={12} strokeLinecap="round" />
          {l.on ? (
            <Face frame={frame} mood={mood} crying={crying} shock={shock} blink={blink} />
          ) : (
            <circle cx={-20} cy={-22} r={10} fill="white" opacity={0.15} />
          )}
        </g>
      ))}
    </g>
  );
};

/** "Popo" — original bunny with a yellow scarf. Feet at (0,0), ~230 tall at scale 1. */
export const Bunny: React.FC<{ frame: number; mood: number; blink?: boolean; shock?: boolean }> = ({ frame, mood, blink = false, shock = false }) => {
  const ear = 6 * Math.sin(frame * 0.25);
  const fur = "#e8c9a0";
  const dark = "#a0703f";
  return (
    <g>
      <ellipse cx={-34} cy={-8} rx={30} ry={14} fill={fur} stroke={dark} strokeWidth={4} />
      <ellipse cx={34} cy={-8} rx={30} ry={14} fill={fur} stroke={dark} strokeWidth={4} />
      <ellipse cx={0} cy={-62} rx={58} ry={58} fill={fur} stroke={dark} strokeWidth={5} />
      <ellipse cx={0} cy={-52} rx={34} ry={36} fill="#fff4e0" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 26},-190) rotate(${s * (12 + ear) + (shock ? s * -10 : 0)})`}>
          <ellipse cx={0} cy={-60} rx={20} ry={62} fill={fur} stroke={dark} strokeWidth={5} />
          <ellipse cx={0} cy={-56} rx={10} ry={44} fill="#ffb3c6" />
        </g>
      ))}
      <circle cx={0} cy={-160} r={58} fill={fur} stroke={dark} strokeWidth={5} />
      <path d="M-52,-112 Q0,-92 52,-112 L48,-96 Q0,-76 -48,-96 Z" fill="#fcc419" stroke="#e67700" strokeWidth={4} strokeLinejoin="round" />
      <path d="M30,-100 l18,40 l-26,-6 Z" fill="#fcc419" stroke="#e67700" strokeWidth={4} strokeLinejoin="round" />
      <g transform="translate(0,-165) scale(0.85)">
        <Face frame={frame} mood={mood} blink={blink} shock={shock} />
      </g>
      <ellipse cx={0} cy={-150} rx={8} ry={6} fill="#ff6b8a" />
      {!shock && mood > 0.2 && <rect x={-7} y={-136} width={14} height={11} rx={3} fill="white" stroke={dark} strokeWidth={2} />}
    </g>
  );
};

/** Plain cartoon car (no face), side view facing right. Wheels touch y=0, spans x -160..160. */
export const Car: React.FC<{ frame: number; moving: number }> = ({ frame, moving }) => (
  <g>
    <ellipse cx={0} cy={4} rx={170} ry={16} fill="#00000030" />
    <path d="M-160,-40 Q-160,-90 -110,-95 L-70,-160 Q-60,-172 -40,-172 L60,-172 Q80,-172 92,-158 L130,-100 Q165,-95 165,-55 L165,-30 Q165,-20 150,-20 L-150,-20 Q-160,-20 -160,-40 Z" fill="#4dabf7" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-58,-150 L-34,-150 L-34,-104 L-90,-104 Z" fill="#d0ebff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-16,-150 L58,-150 L100,-104 L-16,-104 Z" fill="#d0ebff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={150} cy={-62} r={12} fill="#fff3bf" stroke={INK} strokeWidth={4} />
    <rect x={-160} y={-66} width={18} height={14} rx={5} fill="#ff6b6b" stroke={INK} strokeWidth={3} />
    {[-90, 95].map((x) => (
      <g key={x} transform={`translate(${x},-20) rotate(${frame * 14 * moving})`}>
        <circle r={36} fill="#343a40" stroke={INK} strokeWidth={5} />
        <circle r={15} fill="#ced4da" />
        <rect x={-3} y={-15} width={6} height={30} fill="#868e96" />
      </g>
    ))}
  </g>
);

/**
 * "Ayah" — original cartoon grown-up (green shirt). Feet at (0,0), ~1000 tall at scale 1.
 * `hand` = point (local coords) where his right arm (viewer's left) reaches, to hold the kid's hand.
 */
export const Grownup: React.FC<{ frame: number; hand: [number, number]; wave?: number; blink?: boolean }> = ({ frame, hand, wave = 0, blink = false }) => {
  const breathe = Math.sin(frame * 0.15) * 3;
  const [hx, hy] = hand;
  const waveA = -150 + 25 * Math.sin(frame * 0.5) * wave;
  return (
    <g>
      {/* legs */}
      <rect x={-80} y={-400} width={70} height={390} rx={30} fill="#3b5bdb" />
      <rect x={10} y={-400} width={70} height={390} rx={30} fill="#3b5bdb" />
      <ellipse cx={-50} cy={-8} rx={56} ry={24} fill="#495057" />
      <ellipse cx={50} cy={-8} rx={56} ry={24} fill="#495057" />
      {/* torso */}
      <path d={`M-120,-380 C-125,-640 -100,${-760 + breathe} 0,${-760 + breathe} C100,${-760 + breathe} 125,-640 120,-380 Z`} fill="#40c057" />
      <path d={`M-40,${-752 + breathe} Q0,${-700 + breathe} 40,${-752 + breathe}`} stroke="#2b8a3e" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* holding arm (viewer's left) */}
      <path d={`M-100,-690 Q${(-100 + hx) / 2 - 60},${(-690 + hy) / 2} ${hx},${hy}`} stroke="#40c057" strokeWidth={60} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={30} fill="#d9a07a" />
      {/* other arm: rests or waves */}
      <g transform={`translate(100,-690) rotate(${wave > 0 ? waveA : -20})`}>
        <path d="M0,0 Q20,130 0,250" stroke="#40c057" strokeWidth={60} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={262} r={30} fill="#d9a07a" />
      </g>
      {/* neck + head */}
      <rect x={-26} y={-800} width={52} height={50} fill="#c98b62" />
      <circle cx={0} cy={-900} r={125} fill="#d9a07a" />
      <path d="M-122,-920 C-120,-1010 -60,-1040 0,-1040 C70,-1040 125,-1010 122,-920 C100,-975 40,-985 -10,-975 C-60,-985 -100,-965 -122,-920 Z" fill="#2a1a12" />
      <circle cx={-125} cy={-890} r={20} fill="#c98b62" />
      <circle cx={125} cy={-890} r={20} fill="#c98b62" />
      {[-45, 45].map((ex) => (
        <g key={ex} transform={`translate(${ex},-905)`}>
          {blink ? (
            <path d="M-14,0 Q0,8 14,0" stroke="#2a1a12" strokeWidth={6} fill="none" strokeLinecap="round" />
          ) : (
            <>
              <ellipse rx={14} ry={18} fill="#2a1a12" />
              <circle cx={-4} cy={-6} r={5} fill="white" />
            </>
          )}
          <path d="M-18,-34 Q0,-42 18,-34" stroke="#2a1a12" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx={0} cy={-870} rx={10} ry={7} fill="#b87850" />
      <path d="M-38,-840 Q0,-800 38,-840" stroke="#8a2a3c" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};
