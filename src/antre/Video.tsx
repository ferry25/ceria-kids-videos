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
import { Kid, Sparkle } from "../tooth/characters";

import { Duckling, Slide, SLIDE, chutePoint } from "./characters";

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

const FLOOR = 1500;

const KidAt: React.FC<{ f: number; x: number; y: number; smile: number; hand?: [number, number]; enter?: number; scale?: number }> = ({
  f,
  x,
  y,
  smile,
  hand,
  enter = 1,
  scale = 0.6,
}) => {
  const [hx, hy] = hand ?? [370, 560];
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * enter}) translate(-200,-620)`}>
      <Kid frame={f} smile={smile} blink={f % 52 > 48} />
      <path d={`M288,450 Q${(288 + hx) / 2 + 40},${(450 + hy) / 2 - 20} ${hx},${hy}`} stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
    </g>
  );
};

const DUCKS = [
  { color: "#ffd43b", dark: "#f08c00" },
  { color: "#ffe8a3", dark: "#e67700" },
  { color: "#ffc078", dark: "#e8590c" },
  { color: "#fff3bf", dark: "#f59f00" },
];
const HERO = { color: "#fff9db", dark: "#f08c00", bow: "#74c0fc" };

// ---------------- playground ----------------
const Playground: React.FC<{ frame: number; glow: number; slide?: boolean }> = ({ frame, glow, slide = true }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="atsky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#4dabf7" : "#91a7ff"} />
        <stop offset="1" stopColor="#e7f5ff" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#atsky)" />
    <circle cx={930} cy={640} r={80} fill="#ffe066" opacity={0.6 + 0.4 * glow} />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${((frame * 0.7 + i * 560) % 1300) - 150}, ${680 + i * 110})`}>
        <ellipse rx={110} ry={44} fill="white" />
        <ellipse cx={-50} cy={-28} rx={60} ry={40} fill="white" />
        <ellipse cx={40} cy={-34} rx={70} ry={46} fill="white" />
      </g>
    ))}
    {/* trees */}
    {[90, 1000].map((x, i) => (
      <g key={x} transform={`translate(${x}, 1200)`}>
        <rect x={-18} y={0} width={36} height={160} fill="#a0703f" />
        <circle cy={-40} r={110} fill={i ? "#51cf66" : "#40c057"} />
        <circle cx={-60} cy={10} r={70} fill={i ? "#51cf66" : "#40c057"} />
      </g>
    ))}
    <path d="M0,1300 Q270,1240 540,1290 T1080,1280 L1080,1920 L0,1920 Z" fill="#8ce99a" />
    <rect x={0} y={1420} width={1080} height={500} fill="#69db7c" />
    <ellipse cx={540} cy={FLOOR + 20} rx={520} ry={70} fill="#ffe8a3" />
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M${40 + i * 75},1430 l8,-30 l8,30`} fill="#40c057" />
    ))}
    {slide && <Slide floor={FLOOR} />}
  </svg>
);

const SadScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  return (
    <AbsoluteFill>
      <Playground frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={540} cy={FLOOR + 10} rx={190} ry={26} fill="#00000022" />
        <g transform={`translate(540, ${FLOOR}) scale(${2.1 * enter}) rotate(${3 * Math.sin(f * 0.12)})`}>
          <Duckling frame={f} mood={-1} crying blink={f % 45 > 41} {...HERO} />
        </g>
      </svg>
      <Title lines={["BEBEK KECIL", "MENANGIS?"]} frame={f} at={4} top={190} size={124} color="#ffd36b" />
    </AbsoluteFill>
  );
};

const CrowdScene: React.FC = () => {
  const f = useCurrentFrame();
  const bump = 48;
  const pushed = interpolate(f, [bump, bump + 12], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const crowd = [
    [360, 0],
    [470, 1],
    [580, 2],
    [420, 3],
  ];
  return (
    <AbsoluteFill>
      <Playground frame={f} glow={0.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {crowd.map(([x, k], i) => {
          const jx = 26 * Math.sin(f * 0.7 + i * 1.9);
          const hop = Math.abs(Math.sin(f * 0.35 + i)) * 30;
          const y = i === 3 ? FLOOR + 40 : FLOOR;
          return (
            <g key={i} transform={`translate(${x + jx}, ${y - hop}) scale(1.05) rotate(${8 * Math.sin(f * 0.5 + i)})`}>
              <Duckling frame={f + i * 5} mood={-0.3} flap={1} flip={i % 2 === 1} {...DUCKS[k]} />
            </g>
          );
        })}
        {/* little hero gets bumped out */}
        <g
          transform={`translate(${interpolate(pushed, [0, 1], [700, 190])}, ${FLOOR + 40 - 140 * Math.sin(Math.PI * pushed)}) scale(0.95) rotate(${-360 * pushed})`}
        >
          <Duckling frame={f} mood={f > bump + 12 ? -1 : 0} crying={f > bump + 14} blink={f % 40 > 37} {...HERO} />
        </g>
        {f >= 12 && <Bubble f={f} at={12} x={720} y={760} text="AKU DULUAN!" color="#e8590c" size={64} />}
        {f >= 28 && <Bubble f={f} at={28} x={300} y={980} text="AKU!" color="#c92a2a" size={64} />}
      </svg>
      <Title lines={["SEMUA MAU", "DULUAN!"]} frame={f} at={2} top={190} size={118} color="#ffffff" />
    </AbsoluteFill>
  );
};

const WORDS = ["SATU!", "DUA!", "TIGA!"];
const QX = (q: number) => 380 - 100 * q;

const QueueScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]);
  const said = hits.filter((h) => f >= h).length;
  const order = [0, 1, 2, 3];
  const landing: [number, number][] = [
    [1000, FLOOR + 50],
    [880, FLOOR + 60],
    [770, FLOOR + 60],
  ];
  return (
    <AbsoluteFill>
      <Playground frame={f} glow={0.3 + 0.2 * said} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {order.map((k) => {
          const h = hits[k] ?? 9999;
          const ahead = hits.slice(0, k).reduce((s, hi) => s + interpolate(f, [hi - 16, hi - 6], [0, 1], CLAMP), 0);
          const q = k - ahead;
          const climb = interpolate(f, [h - 16, h - 2], [0, 1], CLAMP);
          const sl = interpolate(f, [h, h + 12], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
          const walk = interpolate(f, [h + 12, h + 22], [0, 1], CLAMP);
          let x = QX(q);
          let y = FLOOR;
          let rot = 0;
          if (climb > 0) {
            x = interpolate(climb, [0, 0.25, 1], [QX(0), SLIDE.ladderX, SLIDE.ladderX + 40]);
            y = interpolate(climb, [0, 0.25, 1], [FLOOR, FLOOR - 20, SLIDE.top - 10]);
          }
          if (sl > 0) {
            const [cx, cy] = [...chutePoint(sl)];
            x = cx;
            y = cy - 20;
            rot = 30 * Math.sin(Math.PI * sl);
          }
          if (sl >= 1 && k < 3) {
            x = interpolate(walk, [0, 1], [SLIDE.chuteEnd[0], landing[k][0]]);
            y = interpolate(walk, [0, 1], [SLIDE.chuteEnd[1], landing[k][1]]);
          }
          const hopQ = climb === 0 && sl === 0 ? 12 * bounce(f + SC[2] + k * 4) : 0;
          const d = k === 3 ? HERO : DUCKS[k];
          return (
            <g key={k} transform={`translate(${x}, ${y - hopQ}) scale(0.9) rotate(${rot})`}>
              <Duckling frame={f + k * 6} mood={sl >= 1 ? 1 : k === 3 ? 0.4 : 0.6} flap={sl > 0 && sl < 1 ? 1 : 0} blink={(f + k * 9) % 46 > 43} {...d} />
            </g>
          );
        })}
        <KidAt f={f} x={110 + 0 * said} y={FLOOR + 30} smile={0.6 + 0.13 * said} hand={[420, 330 - 20 * bounce(f + SC[2])]} scale={0.55} />
        {hits.map((h, i) =>
          f >= h ? <Bubble key={`w${i}`} f={f} at={h} x={[230, 820, 520][i]} y={[680, 700, 560][i]} text={WORDS[i]} size={74} color={["#4c6ef5", "#1098ad", "#2f9e44"][i]} /> : null,
        )}
        {hits.map((h, i) =>
          f >= h + 10 && f < h + 24 ? (
            <g key={`s${i}`} transform={`translate(${SLIDE.chuteEnd[0]}, ${SLIDE.chuteEnd[1] - 60}) scale(${1 + (f - h - 10) / 6}) rotate(${f * 10})`} opacity={1 - (f - h - 10) / 14}>
              <Sparkle size={40} color="#ffffff" />
            </g>
          ) : null,
        )}
      </svg>
      <Title lines={["AYO ANTRE,", "SATU-SATU!"]} frame={f} at={2} top={180} size={112} color="#ffd36b" />
    </AbsoluteFill>
  );
};

const HappyScene: React.FC = () => {
  const f = useCurrentFrame();
  const g = f + SC[3];
  const b = f < 100 ? bounce(g) : 0;
  const enter = popIn(f, 0, 14);
  const sparkles = Array.from({ length: 12 }).map((_, i) => {
    const a = (i / 12) * Math.PI * 2 + f * 0.02;
    const r = 320 + 24 * Math.sin(f * 0.2 + i);
    const tw = 0.5 + 0.5 * Math.sin(f * 0.35 + i * 1.7);
    return (
      <g key={i} transform={`translate(${540 + Math.cos(a) * r}, ${1150 + Math.sin(a) * r * 0.7}) rotate(${f * 3 + i * 20}) scale(${tw * popIn(f, 6 + i, 10)})`}>
        <Sparkle size={30} color={i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#fff36b" : "#ffb3d1"} />
      </g>
    );
  });
  const friends: [number, number, number][] = [
    [620, 1, 1.0],
    [780, 0, 1.0],
    [940, 2, 1.0],
  ];
  return (
    <AbsoluteFill>
      <Playground frame={f} glow={1} slide={false} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {sparkles}
        <ellipse cx={300} cy={FLOOR + 30} rx={150 - 30 * b} ry={22} fill="#00000022" />
        <KidAt f={f} x={300} y={FLOOR + 30 - 90 * b} smile={1} hand={[400, 290 - 30 * b]} enter={enter} scale={0.72} />
        {friends.map(([x, k, s], i) => (
          <g key={i} transform={`translate(${x}, ${FLOOR + 20 - 50 * bounce(g + 4 + i * 5)}) scale(${s * enter})`}>
            <Duckling frame={f + i * 7} mood={1} flap={1} blink={(f + i * 11) % 50 > 47} {...DUCKS[k]} />
          </g>
        ))}
        <g transform={`translate(${780}, ${1180 - 30 * bounce(g + 7)}) scale(${1.5 * enter}) rotate(${5 * Math.sin(f * 0.15)})`}>
          <Duckling frame={f} mood={1} flap={1} blink={f % 50 > 47} {...HERO} />
        </g>
      </svg>
      <Title lines={["SABAR MENUNGGU", "GILIRAN!"]} frame={f} at={4} top={170} size={100} color="#ffd36b" />
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1.15,
          color: "#2d1b69",
          background: "rgba(255,255,255,0.93)",
          border: "5px solid #2d1b69",
          borderRadius: 40,
          padding: "12px 24px 16px",
          zIndex: 2,
          opacity: interpolate(f, [18, 26], [0, 1], CLAMP),
          translate: `0px ${interpolate(f, [18, 26], [20, 0], CLAMP)}px`,
        }}
      >
        Antre satu-satu,
        <br />
        semua kebagian main!
      </div>
    </AbsoluteFill>
  );
};

export const QueueShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("antre_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <CrowdScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <QueueScene />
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
