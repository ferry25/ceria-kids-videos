import React from "react";

/**
 * "Bubu" — original channel character: a cheerful soap bubble.
 * Centred at (0,0), radius ~120. mood: -1 sad … 1 happy.
 */
export const SoapBubble: React.FC<{ frame: number; mood: number; blink?: boolean; crying?: boolean; r?: number }> = ({
  frame,
  mood,
  blink = false,
  crying = false,
  r = 120,
}) => {
  const happy = Math.max(0, mood);
  const sad = Math.max(0, -mood);
  const wob = 1 + 0.03 * Math.sin(frame * 0.25);
  const hue = (frame * 2) % 360;
  const tears = [];
  if (crying) {
    for (let side = 0; side < 2; side++) {
      for (let k = 0; k < 3; k++) {
        const t = ((frame + k * 8 + side * 5) % 24) / 24;
        const ex = side === 0 ? -38 : 38;
        tears.push(<circle key={`${side}${k}`} cx={ex + (side ? 6 : -6) * t} cy={14 + 80 * t * t} r={8 * (1 - 0.3 * t)} fill="#7fd3ff" opacity={1 - 0.6 * t} />);
      }
    }
  }
  return (
    <g transform={`scale(${wob}, ${2 - wob})`}>
      <defs>
        <radialGradient id="bubuFill" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="0.55" stopColor="#d7f3ff" stopOpacity={0.75} />
          <stop offset="1" stopColor={`hsl(${hue}, 80%, 78%)`} stopOpacity={0.9} />
        </radialGradient>
      </defs>
      <circle r={r} fill="url(#bubuFill)" stroke={`hsl(${(hue + 120) % 360}, 70%, 62%)`} strokeWidth={8} />
      <ellipse cx={-r * 0.42} cy={-r * 0.5} rx={r * 0.22} ry={r * 0.12} fill="white" transform={`rotate(-35 ${-r * 0.42} ${-r * 0.5})`} />
      <circle cx={r * 0.55} cy={r * 0.45} r={r * 0.07} fill="white" opacity={0.8} />
      {[-38, 38].map((ex, i) => (
        <g key={ex} transform={`translate(${ex},-4)`}>
          {blink ? (
            <path d="M-12,0 Q0,8 12,0" stroke="#1f3a68" strokeWidth={6} fill="none" strokeLinecap="round" />
          ) : (
            <>
              <ellipse rx={13} ry={17} fill="#1f3a68" />
              <circle cx={-4} cy={-6} r={5} fill="white" />
            </>
          )}
          <path
            d="M-14,0 Q0,-6 14,0"
            transform={`translate(0,-30) rotate(${(i === 0 ? 1 : -1) * (-18 * sad + 4 * happy)})`}
            stroke="#1f3a68"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      <ellipse cx={-62} cy={26} rx={15} ry={8} fill="#ff8fa3" opacity={0.6} />
      <ellipse cx={62} cy={26} rx={15} ry={8} fill="#ff8fa3" opacity={0.6} />
      <path d={`M-24,36 Q0,${36 + 28 * happy - 16 * sad} 24,36`} stroke="#1f3a68" strokeWidth={7} fill={happy > 0.3 ? "#e8597a" : "none"} strokeLinecap="round" />
      {tears}
    </g>
  );
};

/** Plain little bubble (no face). */
export const MiniBubble: React.FC<{ r: number }> = ({ r }) => (
  <g>
    <circle r={r} fill="#e9f8ff" fillOpacity={0.55} stroke="#9bd8f5" strokeWidth={Math.max(2, r * 0.08)} />
    <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.22} fill="white" />
  </g>
);

/** Bar of soap (no brand), centred at (0,0). */
export const Soap: React.FC = () => (
  <g>
    <rect x={-70} y={-38} width={140} height={76} rx={30} fill="#ffa8c5" stroke="#d6336c" strokeWidth={6} />
    <rect x={-50} y={-24} width={100} height={20} rx={10} fill="white" opacity={0.45} />
  </g>
);

/** Bathtub front, top edge centred at (0,0), ~640 wide. */
export const TubFront: React.FC = () => (
  <g>
    <rect x={-330} y={-26} width={660} height={44} rx={22} fill="#ffffff" stroke="#74c0fc" strokeWidth={8} />
    <path d="M-310,10 L310,10 Q300,250 200,260 L-200,260 Q-300,250 -310,10 Z" fill="#e7f5ff" stroke="#74c0fc" strokeWidth={8} />
    <rect x={-250} y={255} width={40} height={50} rx={14} fill="#ffd43b" stroke="#f08c00" strokeWidth={5} />
    <rect x={210} y={255} width={40} height={50} rx={14} fill="#ffd43b" stroke="#f08c00" strokeWidth={5} />
  </g>
);

/** Shower head, nozzle centred at (0,0) pointing down. */
export const ShowerHead: React.FC = () => (
  <g>
    <path d="M0,-260 L0,-40" stroke="#adb5bd" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M-80,10 Q0,-90 80,10 Z" fill="#ced4da" stroke="#868e96" strokeWidth={6} />
    {[-50, -25, 0, 25, 50].map((x) => (
      <circle key={x} cx={x} cy={4} r={5} fill="#495057" />
    ))}
  </g>
);

/** Mud splat blob centred at (0,0). */
export const Mud: React.FC<{ r: number; seed?: number }> = ({ r, seed = 0 }) => {
  const N = 9;
  const pts = Array.from({ length: N }).map((_, i) => {
    const a = (i / N) * Math.PI * 2;
    const rr = r * (0.75 + 0.35 * Math.abs(Math.sin(i * 2.3 + seed)));
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  });
  return <polygon points={pts.join(" ")} fill="#8b5a2b" stroke="#6b4220" strokeWidth={3} strokeLinejoin="round" />;
};
