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
import { Bear, Cabinet, Cushion, DizzyStars, Heart, KidArm, Sparkle, TV } from "./characters";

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
const CAB_H = 130;

const LivingRoom: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="lrw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#fff0f6" : "#dbe4ff"} />
        <stop offset="1" stopColor={glow > 0.5 ? "#fff9db" : "#edf2ff"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#lrw)" />
    {/* wallpaper stripes */}
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={i * 95 + 20} y={480} width={34} height={FLOOR - 480} fill="#ffffff" opacity={0.35} />
    ))}
    {/* window */}
    <g transform="translate(760, 640)">
      <rect x={-150} y={-110} width={300} height={260} rx={18} fill="#a5d8ff" stroke={INK} strokeWidth={8} />
      <circle cx={70} cy={-40} r={36} fill="#ffd43b" opacity={0.9} />
      <path d="M-150,100 Q-60,50 30,100 T150,90 L150,150 L-150,150 Z" fill="#8ce99a" />
      <path d="M0,-110 L0,150 M-150,20 L150,20" stroke={INK} strokeWidth={7} />
      <path d={`M-175,-130 Q${-120 + 4 * Math.sin(frame * 0.08)},20 -160,170 L-120,170 Q-140,20 -95,-130 Z`} fill="#ff8787" stroke={INK} strokeWidth={5} />
      <path d={`M175,-130 Q${120 - 4 * Math.sin(frame * 0.08)},20 160,170 L120,170 Q140,20 95,-130 Z`} fill="#ff8787" stroke={INK} strokeWidth={5} />
      <rect x={-190} y={-140} width={380} height={18} rx={9} fill="#c77a3a" />
    </g>
    {/* floor */}
    <rect x={0} y={FLOOR} width={1080} height={360} fill="#e8a765" />
    {Array.from({ length: 4 }).map((_, i) => (
      <path key={i} d={`M0,${FLOOR + 60 + i * 80} L1080,${FLOOR + 60 + i * 80}`} stroke="#d08c4c" strokeWidth={5} />
    ))}
    <rect x={0} y={FLOOR - 10} width={1080} height={18} fill="#c77a3a" />
  </svg>
);

const TVOnCabinet: React.FC<{ x: number; s: number; children: React.ReactNode }> = ({ x, s, children }) => (
  <g transform={`translate(${x}, ${FLOOR + 10}) scale(${s})`}>
    <g transform={`translate(0, ${-CAB_H})`}>
      <Cabinet />
    </g>
    <g transform={`translate(0, ${-CAB_H})`}>{children}</g>
  </g>
);

const KidAt: React.FC<{ cx: number; s: number; dy?: number; children: React.ReactNode }> = ({ cx, s, dy = 0, children }) => (
  <g transform={`translate(${cx - 200 * s}, ${FLOOR + 40 - 620 * s + dy}) scale(${s})`}>{children}</g>
);

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------------- scenes ----------------
const SadScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  return (
    <AbsoluteFill>
      <LivingRoom frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <TVOnCabinet x={540} s={1.35 * enter}>
          <TV frame={f} mood={f < 24 ? -0.4 : -1} crying={f > 30} blink={f % 47 > 44} />
        </TVOnCabinet>
        {f >= 34 && <Bubble f={f} at={34} x={560} y={760} text="HU HU HU..." color="#1c7ed6" size={66} />}
        <QMarks f={f} enter={enter} xs={[110, 970]} ys={[1300, 1260]} />
      </svg>
      <Title lines={["TIVI KECIL", "KOK SEDIH?"]} frame={f} at={4} top={180} size={112} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const TV2_X = 300;
const TV2_S = 1.1;
const BEAR_S = 1.35;

const CloseScene: React.FC = () => {
  const f = useCurrentFrame();
  const run = interpolate(f, [4, 26], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const bx = lerp(1250, TV2_X + 250, run);
  const hop = f < 26 ? 30 * Math.abs(Math.sin(f * 0.6)) : 0;
  const lean = interpolate(f, [22, 30], [0, -16], CLAMP) + (f > 30 ? 2 * Math.sin(f * 0.5) : 0);
  const glare = f >= 30 ? 0.65 + 0.35 * Math.sin(f * 0.7) : 0;
  const dizzy = interpolate(f, [52, 60], [0, 1], CLAMP);
  return (
    <AbsoluteFill>
      <LivingRoom frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <TVOnCabinet x={TV2_X} s={TV2_S}>
          <TV frame={f} mood={f < 26 ? 0 : -1} shock={f >= 26 && f < 52} crying={f >= 52} glare={glare} blink={f % 47 > 44} />
        </TVOnCabinet>
        <g transform={`translate(${bx}, ${FLOOR + 20 - hop}) rotate(${lean}) scale(${BEAR_S})`}>
          <Bear frame={f} mood={f < 30 ? 0.8 : -0.8} shock={f >= 30 && f < 52} blink={f >= 52 ? true : f % 41 > 38} />
          <g transform="translate(0,-265)">
            <DizzyStars frame={f} on={dizzy} />
          </g>
        </g>
        {f >= 32 && f < 56 && <Bubble f={f} at={32} x={640} y={860} text="SILAU!" color="#e8590c" size={80} />}
        {f >= 58 && <Bubble f={f} at={58} x={640} y={860} text="MATAKU PERIH!" color="#c92a2a" size={64} />}
      </svg>
      <Title lines={["TERLALU", "DEKAT LAYAR!"]} frame={f} at={2} top={180} size={108} color="#ffffff" />
    </AbsoluteFill>
  );
};

const TV3_X = 200;
const TV3_S = 0.9;
const STEP_X = [430, 590, 750, 900];

const Footprint: React.FC<{ x: number; on: number; label: string; f: number; at: number }> = ({ x, on, label, f, at }) => {
  const num = interpolate(f, [at, at + 4, at + 14, at + 20], [0, 1, 1, 0], CLAMP);
  return (
    <g>
      <g transform={`translate(${x}, ${FLOOR + 55}) scale(${on})`}>
        <ellipse cx={-18} cy={0} rx={14} ry={22} fill="#ffffff" opacity={0.85} />
        <ellipse cx={18} cy={-6} rx={14} ry={22} fill="#ffffff" opacity={0.85} />
      </g>
      <text x={x} y={FLOOR - 500 - 30 * num} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={110} fill="#ff4f8b" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={num}>
        {label}
      </text>
    </g>
  );
};

const StepBackScene: React.FC = () => {
  const f = useCurrentFrame();
  const steps = song.popFrames.map((p) => p - SC[2]); // 45, 60, 75
  let kx = STEP_X[0];
  let dy = 0;
  steps.forEach((p, k) => {
    const u = interpolate(f, [p - 8, p], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
    kx = lerp(kx, STEP_X[k + 1], u);
    dy -= 70 * Math.sin(Math.PI * u);
  });
  const done = f >= steps[2] + 4;
  const tvMood = interpolate(f, [steps[0] - 8, steps[2]], [-0.6, 1], CLAMP);
  return (
    <AbsoluteFill>
      <LivingRoom frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <TVOnCabinet x={TV3_X} s={TV3_S}>
          <TV frame={f} mood={tvMood} blink={f % 47 > 44} squash={f >= steps[2] ? 0.5 * Math.max(0, Math.sin((f - steps[2]) * 0.5)) : 0} />
        </TVOnCabinet>
        <g transform={`translate(${STEP_X[3]}, ${FLOOR + 40})`}>
          <Cushion />
        </g>
        {steps.map((p, k) => (
          <Footprint key={k} x={STEP_X[k + 1]} on={popIn(f, p, 8)} label={String(k + 1)} f={f} at={p} />
        ))}
        <KidAt cx={kx} s={0.74} dy={dy - (done ? 10 : 0)}>
          <KidArm f={f} smile={f < 20 ? 0.3 : 1} hx={done ? 380 : 360} hy={done ? 260 + 25 * Math.sin(f * 0.4) : 470} />
        </KidAt>
        {f >= 4 && f < 40 && <Bubble f={f} at={4} x={600} y={900} text="AYO MUNDUR!" color="#ff4f8b" size={66} />}
        {done && <Bubble f={f} at={steps[2] + 4} x={720} y={900} text="PAS! JAUH!" color="#2f9e44" size={70} />}
        {done &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${TV3_X + Math.cos(ang) * 230}, ${FLOOR - 300 + Math.sin(ang) * 150}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["MUNDUR,", "DUDUK JAUH!"]} frame={f} at={2} top={180} size={108} color="#ffd36b" />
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
      <g key={i} transform={`translate(${120 + i * 120 + 20 * Math.sin(f * 0.1 + i)}, ${1450 - 420 * t}) scale(${Math.sin(Math.PI * t) * popIn(f, 4 + i * 2, 10)})`}>
        <Heart size={34} color={i % 2 ? "#ff5c8a" : "#ffa94d"} />
      </g>
    );
  });
  return (
    <AbsoluteFill>
      <LivingRoom frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <TVOnCabinet x={210} s={0.9}>
          <TV frame={f} mood={1} blink={f % 45 > 42} squash={0.4 * bounce(g + 7)} />
        </TVOnCabinet>
        {hearts}
        <g transform={`translate(${880}, ${FLOOR + 40})`}>
          <Cushion color="#74c0fc" />
        </g>
        <g transform={`translate(${880}, ${FLOOR + 20 - 40 * bounce(g + 7)}) scale(1.05)`}>
          <Bear frame={f} mood={1} blink={f % 41 > 38} />
        </g>
        <g transform={`translate(${620}, ${FLOOR + 40})`}>
          <Cushion />
        </g>
        <KidAt cx={620} s={0.72} dy={-50 * b}>
          <KidArm f={f} smile={1} hx={380} hy={260 + 30 * Math.sin(f * 0.4)} />
        </KidAt>
      </svg>
      <Title lines={["MATA SEHAT,", "HATI SENANG!"]} frame={f} at={4} top={170} size={104} color="#ffd8a8" />
      <div
        style={{
          position: "absolute",
          top: 440,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 44,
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
        Nonton TV? Duduk yang jauh
        <br />
        dari layar, ya!
      </div>
    </AbsoluteFill>
  );
};

export const ScreenDistanceShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("jarak-layar_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <CloseScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <StepBackScene />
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
