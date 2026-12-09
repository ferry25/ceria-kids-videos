import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import song from "./song.json";
import { Sparkle } from "../tooth/characters";


import { footX, Heart, KidStanding, Shoe, ShoeRack, ShoeSpec } from "./characters";

loadFont({ family: "Fredoka", url: staticFile("fredoka-latin-700-normal.woff2"), weight: "700" });
loadFont({ family: "Fredoka", url: staticFile("fredoka-latin-600-normal.woff2"), weight: "600" });

// ---------------- backgrounds ----------------
const FPS = song.fps;
const SC = song.scenes;
const END = song.durationInFrames;
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT = "Fredoka, sans-serif";

const noteFrames = (line: number) => {
  const out: number[] = [];
  let cum = 0;
  for (const r of song.rhythm) {
    out.push(Math.round((song.songStart + line * song.lineSec + cum * song.eighth) * FPS));
    cum += r;
  }
  return out;
};
const BEAT_FRAMES = song.eighth * 2 * FPS; // 15
const beatPhase = (f: number) => (((f - song.songStart * FPS) % BEAT_FRAMES) + BEAT_FRAMES) % BEAT_FRAMES / BEAT_FRAMES;
const bounce = (f: number) => Math.pow(1 - beatPhase(f), 3);

const popIn = (f: number, at: number, len = 10) =>
  interpolate(f, [at, at + len], [0, 1], { ...CLAMP, easing: Easing.out(Easing.back(2.2)) });

// ---------------- backgrounds ----------------
// ---------------- text ----------------
const Title: React.FC<{ lines: string[]; frame: number; at: number; size?: number; color?: string; top: number }> = ({
  lines,
  frame,
  at,
  size = 112,
  color = "#ffffff",
  top,
}) => (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center" }}>
    {lines.map((l, i) => (
      <div
        key={l}
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.05,
          color,
          WebkitTextStroke: `${size * 0.11}px #2d1b69`,
          paintOrder: "stroke fill",
          textShadow: "0 10px 0 #2d1b69",
          scale: String(popIn(frame, at + i * 5, 12)),
          rotate: `${Math.sin((frame + i * 9) * 0.12) * 2.5}deg`,
          letterSpacing: 1,
        }}
      >
        {l}
      </div>
    ))}
  </div>
);

const Lyrics: React.FC<{ frame: number }> = ({ frame }) => {
  let line = -1;
  for (let i = 0; i < song.lines.length; i++) if (frame >= noteFrames(i)[0] - 12) line = i;
  if (line < 0 || frame > END - 20) return null;
  const nf = noteFrames(line);
  const lineIn = popIn(frame, nf[0] - 12, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        bottom: 130,
        display: "flex",
        justifyContent: "center",
        scale: String(0.85 + 0.15 * lineIn),
        opacity: lineIn,
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,0.92)",
          borderRadius: 60,
          padding: "22px 40px 26px",
          boxShadow: "0 10px 0 rgba(45,27,105,0.35)",
          border: "6px solid #2d1b69",
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: Math.min(64, Math.floor(1720 / song.lines[line].syll.join("").length)),
          whiteSpace: "pre",
          color: "#b9b2d6",
        }}
      >
        {song.lines[line].syll.map((s, j) => {
          const on = frame >= nf[j];
          const hit = interpolate(frame - nf[j], [0, 3, 9], [0, 1, 0], CLAMP);
          return (
            <span
              key={j}
              style={{
                display: "inline-block",
                color: on ? "#ff4f8b" : "#b9b2d6",
                translate: `0px ${-14 * hit}px`,
                scale: String(1 + 0.08 * hit),
              }}
            >
              {s}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const SceneIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        scale: String(interpolate(f, [0, 9], [1.15, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) })),
        opacity: interpolate(f, [0, 4], [0, 1], CLAMP),
      }}
    >
      {children}
      <AbsoluteFill style={{ background: "white", opacity: interpolate(f, [0, 6], [0.6, 0], CLAMP) }} />
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{ f: number; at: number; x: number; y: number; text: string; color?: string; size?: number }> = ({
  f,
  at,
  x,
  y,
  text,
  color = "#ff4f8b",
  size = 84,
}) => {
  const w = text.length * size * 0.33 + 70;
  return (
    <g transform={`translate(${x}, ${y}) scale(${popIn(f, at, 8)}) rotate(-5)`}>
      <rect x={-w} y={-size * 0.85} width={2 * w} height={size * 1.7} rx={size * 0.6} fill="#fff36b" stroke="#2d1b69" strokeWidth={8} />
      <path d={`M-30,${size * 0.8} L-60,${size * 1.4} L10,${size * 0.82}`} fill="#fff36b" stroke="#2d1b69" strokeWidth={8} strokeLinejoin="round" />
      <text textAnchor="middle" y={size * 0.34} fontFamily={FONT} fontWeight={700} fontSize={size} fill={color} stroke="#2d1b69" strokeWidth={6} paintOrder="stroke">
        {text}
      </text>
    </g>
  );
};

const QMarks: React.FC<{ f: number; enter: number; xs: number[]; ys: number[] }> = ({ f, enter, xs, ys }) => (
  <>
    {xs.map((x, i) => {
      const t = ((f + i * 20) % 60) / 60;
      return (
        <text key={i} x={x} y={ys[i] - 60 * t} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={90} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={Math.sin(Math.PI * t) * enter}>
          ?
        </text>
      );
    })}
  </>
);


// ---------------- sets ----------------
const INK = "#2d1b69";
const FLOOR = 1560;

const Hallway: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="hallw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#ffc9de" : "#a5d8ff"} />
        <stop offset="1" stopColor={glow > 0.5 ? "#fff0f6" : "#e7f5ff"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#hallw)" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={i * 96 + 20} y={560} width={40} height={1000} fill="#ffffff" opacity={0.25} />
    ))}
    {/* front door */}
    <g transform="translate(700, 760)">
      <rect x={0} y={0} width={280} height={800} rx={20} fill="#e8a46c" stroke={INK} strokeWidth={10} />
      <rect x={40} y={50} width={200} height={260} rx={14} fill="#f4c08f" stroke={INK} strokeWidth={6} />
      <rect x={40} y={370} width={200} height={360} rx={14} fill="#f4c08f" stroke={INK} strokeWidth={6} />
      <circle cx={240} cy={420} r={16} fill="#ffd43b" stroke={INK} strokeWidth={5} />
      <circle cx={140} cy={180} r={50} fill="#a5d8ff" stroke={INK} strokeWidth={6} />
      <circle cx={140 + 12 * Math.sin(frame * 0.05)} cy={168} r={14} fill="#ffd43b" />
    </g>
    {/* shoe rack */}
    <g transform="translate(90, 1360)">
      <ShoeRack />
    </g>
    {/* floor */}
    <rect x={0} y={FLOOR} width={1080} height={360} fill="#ffd8a8" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130} y={FLOOR} width={4} height={360} fill="#f5b67a" />
    ))}
    <ellipse cx={540} cy={FLOOR + 90} rx={360} ry={50} fill="#ffa8a8" opacity={0.7} />
  </svg>
);

const Yard: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#74c0fc" />
        <stop offset="1" stopColor="#d0ebff" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#sky)" />
    <circle cx={900} cy={620} r={90} fill="#ffd43b" />
    {[0, 1].map((k) => (
      <g key={k} transform={`translate(${((frame * (0.6 + k * 0.4) + k * 500) % 1400) - 200}, ${700 + k * 180})`}>
        <ellipse rx={90} ry={34} fill="white" />
        <ellipse cx={-40} cy={-24} rx={48} ry={32} fill="white" />
        <ellipse cx={30} cy={-20} rx={40} ry={28} fill="white" />
      </g>
    ))}
    {/* hills + trees */}
    <ellipse cx={200} cy={1300} rx={420} ry={180} fill="#8ce99a" />
    <ellipse cx={900} cy={1320} rx={420} ry={200} fill="#69db7c" />
    {[160, 860].map((x) => (
      <g key={x} transform={`translate(${x}, 1250)`}>
        <rect x={-18} y={-40} width={36} height={120} fill="#a0693c" stroke={INK} strokeWidth={6} />
        <circle cy={-100} r={90} fill="#40c057" stroke={INK} strokeWidth={7} />
      </g>
    ))}
    <rect x={0} y={1380} width={1080} height={540} fill="#51cf66" />
    <path d={`M0,${FLOOR - 40} L1080,${FLOOR - 40} L1080,${FLOOR + 140} L0,${FLOOR + 140} Z`} fill="#e9ecef" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={i * 150} y={FLOOR - 40} width={6} height={180} fill="#ced4da" />
    ))}
  </svg>
);

const S = 0.85; // kid scale

// ---------------- scenes ----------------
const SadShoesScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  const bump = Math.max(0, Math.sin(f * 0.18)) ** 6;
  return (
    <AbsoluteFill>
      <Hallway frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* toes pointing at each other: swapped pair */}
        <g transform={`translate(${300 + 40 * bump}, ${FLOOR + 40}) rotate(${-6 * bump}) scale(${1.3 * enter})`}>
          <Shoe frame={f} mood={-1} crying={f > 18} shock={bump > 0.6} blink={f % 47 > 44} />
        </g>
        <g transform={`translate(${780 - 40 * bump}, ${FLOOR + 40}) rotate(${6 * bump}) scale(${1.3 * enter})`}>
          <Shoe frame={f + 9} mood={-1} flip crying={f > 24} shock={bump > 0.6} blink={(f + 20) % 47 > 44} />
        </g>
        <QMarks f={f} enter={enter} xs={[260, 540, 820]} ys={[1240, 1170, 1240]} />
        {f >= 30 && <Bubble f={f} at={30} x={540} y={1060} text="TERBALIK!" color="#e03131" size={62} />}
      </svg>
      <Title lines={["KIRI KOK", "DI KANAN?"]} frame={f} at={4} top={190} size={118} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const TripScene: React.FC = () => {
  const f = useCurrentFrame();
  const TRIP = 46;
  const walk = interpolate(f, [0, TRIP], [0, 1], CLAMP);
  const kx = 180 + walk * 360;
  const fall = interpolate(f, [TRIP, TRIP + 8], [0, 1], { ...CLAMP, easing: Easing.out(Easing.back(1.6)) });
  const wob = f < TRIP ? Math.sin(f * 0.5) * 9 : 0;
  const step = f < TRIP ? Math.sin(f * 0.5) : 0;
  const SP = 90;
  const shoes: ShoeSpec[] = [
    // right leg (viewer's left) wearing a LEFT shoe: toe points inward
    { x: footX(0, false, SP), y: 760 - Math.max(0, step) * 30, flip: false, mood: -0.8, shock: f >= TRIP, crying: f > TRIP + 14, rot: 8 },
    { x: footX(1, true, SP), y: 760 - Math.max(0, -step) * 30, flip: true, mood: -0.8, shock: f >= TRIP, crying: f > TRIP + 14, rot: -8 },
  ];
  return (
    <AbsoluteFill>
      <Yard frame={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${kx}, ${FLOOR + 30 + 40 * fall}) rotate(${wob + 22 * fall}) scale(${S})`}>
          <KidStanding f={f} smile={f >= TRIP ? -0.6 : 0.2} spread={SP} legKick={[Math.max(0, step) * 30, Math.max(0, -step) * 30]} hand={f >= TRIP ? [400, 300] : [380, 540]} shoes={shoes} />
        </g>
        {f >= TRIP && <Bubble f={f} at={TRIP} x={720} y={980} text="ADUH!" color="#e03131" size={72} />}
        {f >= TRIP &&
          [0, 1, 2].map((i) => {
            const a = f * 0.15 + (i * Math.PI * 2) / 3;
            return (
              <g key={i} transform={`translate(${kx + 40 + Math.cos(a) * 120}, ${1060 + Math.sin(a) * 30})`}>
                <Sparkle size={22} color="#ffd43b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["SEPATU", "TERTUKAR!"]} frame={f} at={2} top={190} size={120} color="#ffffff" />
    </AbsoluteFill>
  );
};

const arc = (f: number, hit: number, from: [number, number], to: [number, number]) => {
  const u = interpolate(f, [hit - 12, hit], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  return { x: from[0] + (to[0] - from[0]) * u, y: from[1] + (to[1] - from[1]) * u - 260 * Math.sin(Math.PI * u), u };
};

const PutOnScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]);
  // kid's LEFT foot = viewer's right (leg 1); kid's RIGHT foot = viewer's left (leg 0). Toes point outward.
  const L = arc(f, hits[0], [640, 760], [footX(1, false), 760]);
  const R = arc(f, hits[1], [-240, 760], [footX(0, true), 760]);
  const strap = interpolate(f, [hits[2] - 6, hits[2]], [0, 1], CLAMP);
  const shoes: ShoeSpec[] = [
    { x: R.x, y: R.y, flip: true, mood: R.u >= 1 ? 1 : 0.3, strap, rot: -20 * Math.sin(Math.PI * R.u) },
    { x: L.x, y: L.y, flip: false, mood: L.u >= 1 ? 1 : 0.3, strap, rot: 20 * Math.sin(Math.PI * L.u) },
  ];
  const hand: [number, number] = f < hits[0] ? [420, 640] : f < hits[2] ? [380, 520] : [390, 300 + 20 * Math.sin(f * 0.5)];
  const enter = popIn(f, 0, 12);
  return (
    <AbsoluteFill>
      <Hallway frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(520, ${FLOOR + 30}) scale(${S * enter})`}>
          <KidStanding f={f} smile={f >= hits[0] ? 1 : 0.5} hand={hand} shoes={shoes} />
        </g>
        {f >= hits[0] && f < hits[1] + 4 && <Bubble f={f} at={hits[0]} x={840} y={930} text="KIRI!" color="#1c7ed6" size={60} />}
        {f >= hits[1] && f < hits[2] && <Bubble f={f} at={hits[1]} x={220} y={930} text="KANAN!" color="#e8590c" size={60} />}
        {f >= hits[2] && <Bubble f={f} at={hits[2]} x={840} y={930} text="PAS!" color="#2f9e44" size={76} />}
        {f >= hits[2] &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${520 + Math.cos(ang) * 230}, ${1500 + Math.sin(ang) * 70}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={26} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["KIRI DI KIRI,", "KANAN DI KANAN!"]} frame={f} at={2} top={180} size={98} color="#ffd36b" />
    </AbsoluteFill>
  );
};

const HappyScene: React.FC = () => {
  const f = useCurrentFrame();
  const g = f + SC[3];
  const b = f < 110 ? bounce(g) : 0;
  const hearts = Array.from({ length: 8 }).map((_, i) => {
    const t = ((f * 1.2 + i * 17) % 90) / 90;
    return (
      <g key={i} transform={`translate(${120 + i * 120 + 20 * Math.sin(f * 0.1 + i)}, ${1400 - 420 * t}) scale(${Math.sin(Math.PI * t) * popIn(f, 4 + i * 2, 10)})`}>
        <Heart size={34} color={i % 2 ? "#ff5c8a" : "#ffa94d"} />
      </g>
    );
  });
  const shoes: ShoeSpec[] = [
    { x: footX(0, true), y: 760, flip: true, mood: 1 },
    { x: footX(1, false), y: 760, flip: false, mood: 1 },
  ];
  return (
    <AbsoluteFill>
      <Hallway frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {hearts}
        <ellipse cx={540} cy={FLOOR + 36} rx={150 - 50 * b} ry={18} fill={INK} opacity={0.18} />
        <g transform={`translate(540, ${FLOOR + 30 - 90 * b}) scale(${S})`}>
          <KidStanding f={f} smile={1} hand={[390, 280 + 30 * Math.sin(f * 0.4)]} shoes={shoes} />
        </g>
      </svg>
      <Title lines={["AYO PAKAI", "SENDIRI!"]} frame={f} at={4} top={170} size={120} color="#ffd8a8" />
      <div
        style={{
          position: "absolute",
          top: 460,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 48,
          lineHeight: 1.15,
          color: "#2d1b69",
          background: "rgba(255,255,255,0.93)",
          border: "5px solid #2d1b69",
          borderRadius: 40,
          padding: "12px 24px 16px",
          zIndex: 2,
          opacity: interpolate(f, [24, 32], [0, 1], CLAMP),
          translate: `0px ${interpolate(f, [24, 32], [20, 0], CLAMP)}px`,
        }}
      >
        Kiri di kiri, kanan di kanan.
        <br />
        Aku bisa pakai sepatu sendiri!
      </div>
    </AbsoluteFill>
  );
};

export const ShoeShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("pakai-sepatu_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadShoesScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <TripScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <PutOnScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[3]} durationInFrames={END - SC[3]} layout="absolute-fill">
        <SceneIn>
          <HappyScene />
        </SceneIn>
      </Sequence>
      <Lyrics frame={frame} />
    </AbsoluteFill>
  );
};
