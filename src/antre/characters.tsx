import React from "react";

/**
 * "Kwekki" — original channel character: a little round duckling.
 * Feet at (0,0), ~170 tall at scale 1, facing right. mood: -1 sad … 1 happy.
 */
export const Duckling: React.FC<{
  frame: number;
  mood: number;
  blink?: boolean;
  crying?: boolean;
  color?: string;
  dark?: string;
  bow?: string;
  flap?: number;
  flip?: boolean;
}> = ({ frame, mood, blink = false, crying = false, color = "#ffd43b", dark = "#f08c00", bow, flap = 0, flip = false }) => {
  const happy = Math.max(0, mood);
  const sad = Math.max(0, -mood);
  const wing = -25 * flap * Math.abs(Math.sin(frame * 0.6));
  const tears = [];
  if (crying) {
    for (let k = 0; k < 3; k++) {
      const t = ((frame + k * 8) % 24) / 24;
      tears.push(<circle key={k} cx={38 - 4 * t} cy={-118 + 70 * t * t} r={7 * (1 - 0.3 * t)} fill="#7fd3ff" opacity={1 - 0.6 * t} />);
      tears.push(<circle key={`b${k}`} cx={6 - 4 * t} cy={-118 + 70 * ((t + 0.4) % 1) ** 2} r={6 * (1 - 0.3 * t)} fill="#7fd3ff" opacity={0.8 - 0.5 * t} />);
    }
  }
  return (
    <g transform={flip ? "scale(-1,1)" : undefined}>
      {/* feet */}
      <path d="M-28,-6 l-18,6 l40,0 Z" fill="#ff922b" stroke={dark} strokeWidth={4} strokeLinejoin="round" />
      <path d="M18,-6 l-14,6 l40,0 Z" fill="#ff922b" stroke={dark} strokeWidth={4} strokeLinejoin="round" />
      {/* body */}
      <ellipse cx={-4} cy={-58} rx={72} ry={56} fill={color} stroke={dark} strokeWidth={5} />
      <path d="M-72,-70 q-26,-6 -30,-24 q22,0 34,8" fill={color} stroke={dark} strokeWidth={5} strokeLinejoin="round" />
      {/* wing */}
      <g transform={`translate(-18,-62) rotate(${wing})`}>
        <ellipse cx={0} cy={0} rx={36} ry={22} fill={color} stroke={dark} strokeWidth={5} />
      </g>
      {/* head */}
      <circle cx={26} cy={-128} r={48} fill={color} stroke={dark} strokeWidth={5} />
      <path d="M14,-174 q6,-18 16,-4 q6,-16 14,0" fill={color} stroke={dark} strokeWidth={4} strokeLinejoin="round" />
      {bow && (
        <g transform="translate(0,-170) rotate(-20)">
          <path d="M0,0 l-22,-14 l0,28 Z M0,0 l22,-14 l0,28 Z" fill={bow} stroke="#2d1b69" strokeWidth={3} strokeLinejoin="round" />
          <circle r={6} fill={bow} stroke="#2d1b69" strokeWidth={3} />
        </g>
      )}
      {/* eyes */}
      {[10, 46].map((ex, i) => (
        <g key={ex} transform={`translate(${ex},-134)`}>
          {blink ? (
            <path d="M-9,0 Q0,6 9,0" stroke="#2a1a12" strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : (
            <>
              <ellipse rx={9} ry={12} fill="#2a1a12" />
              <circle cx={-3} cy={-4} r={3.5} fill="white" />
            </>
          )}
          <path
            d="M-10,0 Q0,-5 10,0"
            transform={`translate(0,-20) rotate(${(i === 0 ? 1 : -1) * (-18 * sad + 4 * happy)})`}
            stroke={dark}
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      <ellipse cx={0} cy={-110} rx={10} ry={6} fill="#ff8fa3" opacity={0.6} />
      <ellipse cx={60} cy={-110} rx={9} ry={6} fill="#ff8fa3" opacity={0.6} />
      {/* beak (smiles / pouts) */}
      <path
        d={`M18,${-112} Q46,${-120} 76,${-108} Q48,${-100 + 10 * happy - 4 * sad} 18,${-104} Z`}
        fill="#ff922b"
        stroke="#e8590c"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {happy > 0.4 && <path d="M30,-104 Q48,-92 66,-104" fill="#e8597a" />}
      {tears}
    </g>
  );
};

/** Playground slide. Ladder base at (ladderX, floor), platform at top; chute goes down-right. */
export const SLIDE = { ladderX: 470, top: 860, chuteEnd: [930, 1450] as [number, number] };

export const chutePoint = (p: number): [number, number] => {
  // quadratic bezier from platform edge to chute end
  const [x0, y0] = [560, SLIDE.top];
  const [cx, cy] = [700, 1300];
  const [x1, y1] = SLIDE.chuteEnd;
  const q = 1 - p;
  return [q * q * x0 + 2 * q * p * cx + p * p * x1, q * q * y0 + 2 * q * p * cy + p * p * y1];
};

export const Slide: React.FC<{ floor: number }> = ({ floor }) => {
  const { ladderX, top } = SLIDE;
  return (
    <g>
      {/* ladder */}
      <rect x={ladderX - 50} y={top - 10} width={16} height={floor - top + 10} rx={8} fill="#4dabf7" stroke="#1971c2" strokeWidth={4} />
      <rect x={ladderX + 34} y={top - 10} width={16} height={floor - top + 10} rx={8} fill="#4dabf7" stroke="#1971c2" strokeWidth={4} />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x={ladderX - 40} y={top + 50 + i * 85} width={80} height={12} rx={6} fill="#74c0fc" stroke="#1971c2" strokeWidth={3} />
      ))}
      {/* platform */}
      <rect x={ladderX - 60} y={top - 20} width={160} height={26} rx={12} fill="#ff6b6b" stroke="#c92a2a" strokeWidth={5} />
      <path d={`M${ladderX - 50},${top - 20} L${ladderX - 50},${top - 90} M${ladderX + 90},${top - 20} L${ladderX + 90},${top - 90} M${ladderX - 50},${top - 80} L${ladderX + 90},${top - 80}`} stroke="#fab005" strokeWidth={12} strokeLinecap="round" fill="none" />
      {/* chute */}
      <path d={`M560,${top - 20} Q700,1260 ${SLIDE.chuteEnd[0]},${SLIDE.chuteEnd[1] - 30}`} stroke="#c92a2a" strokeWidth={70} fill="none" strokeLinecap="round" />
      <path d={`M560,${top - 20} Q700,1260 ${SLIDE.chuteEnd[0]},${SLIDE.chuteEnd[1] - 30}`} stroke="#ff8787" strokeWidth={52} fill="none" strokeLinecap="round" />
      <path d={`M560,${top - 30} Q700,1250 ${SLIDE.chuteEnd[0]},${SLIDE.chuteEnd[1] - 40}`} stroke="#ffc9c9" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* chute leg */}
      <rect x={690} y={1150} width={16} height={floor - 1150} rx={8} fill="#4dabf7" stroke="#1971c2" strokeWidth={4} />
    </g>
  );
};
