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
import { Bear, Door, Heart, KidArm, Plant, Sparkle } from "./characters";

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

const HouseFront: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#ffd6e7" : "#74c0fc"} />
        <stop offset="1" stopColor={glow > 0.5 ? "#fff3bf" : "#d0ebff"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#sky)" />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${((frame * 0.6 + i * 560) % 1400) - 200}, ${80 + i * 70})`} opacity={0.9}>
        <ellipse cx={0} cy={0} rx={90} ry={40} fill="#ffffff" />
        <ellipse cx={60} cy={-20} rx={60} ry={40} fill="#ffffff" />
        <ellipse cx={-55} cy={-10} rx={50} ry={32} fill="#ffffff" />
      </g>
    ))}
    {/* roof */}
    <path d="M-40,700 L540,470 L1120,700 Z" fill="#e8590c" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[0, 1, 2].map((r) => (
      <path key={r} d={`M${60 + r * 110},${660 - r * 44} L${1020 - r * 110},${660 - r * 44}`} stroke="#ff922b" strokeWidth={10} strokeLinecap="round" />
    ))}
    {/* wall */}
    <rect x={0} y={690} width={1080} height={FLOOR - 690} fill="#fff3bf" />
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M0,${760 + i * 120} L1080,${760 + i * 120}`} stroke="#ffe8a1" strokeWidth={8} />
    ))}
    <rect x={0} y={690} width={1080} height={22} fill="#e8a765" stroke={INK} strokeWidth={6} />
    {/* window */}
    <g transform="translate(860, 960)">
      <rect x={-120} y={-120} width={240} height={220} rx={18} fill="#a5d8ff" stroke={INK} strokeWidth={8} />
      <path d="M0,-120 L0,100 M-120,-10 L120,-10" stroke={INK} strokeWidth={7} />
      <path d={`M-140,-140 Q${-100 + 4 * Math.sin(frame * 0.08)},-10 -130,120 L-95,120 Q-110,-10 -80,-140 Z`} fill="#ffa8a8" stroke={INK} strokeWidth={5} />
      <rect x={-140} y={100} width={280} height={22} rx={8} fill="#c77a3a" stroke={INK} strokeWidth={5} />
    </g>
    {/* ground: porch + grass */}
    <rect x={0} y={FLOOR} width={1080} height={360} fill="#8ce99a" />
    <path d={`M240,${FLOOR} L520,${FLOOR} L600,1920 L120,1920 Z`} fill="#e9ecef" stroke="#adb5bd" strokeWidth={5} />
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M${i * 80 + 20},${FLOOR + 60 + (i % 3) * 40} l8,-22 l8,22`} stroke="#51cf66" strokeWidth={5} fill="none" />
    ))}
    <rect x={0} y={FLOOR - 8} width={1080} height={16} fill="#adb5bd" />
  </svg>
);

/** The kid, mirrored so her free arm reaches LEFT (towards the door). Hand coords are in her own 400x620 box. */
const KidMirror: React.FC<{ cx: number; s: number; dy?: number; children: React.ReactNode }> = ({ cx, s, dy = 0, children }) => (
  <g transform={`translate(${cx + 200 * s}, ${FLOOR + 40 - 620 * s + dy}) scale(${-s}, ${s})`}>{children}</g>
);

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------------- scenes ----------------
const SadScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  return (
    <AbsoluteFill>
      <HouseFront frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(160, ${FLOOR})`}>
          <Plant frame={f} />
        </g>
        <g transform={`translate(540, ${FLOOR}) scale(${1.15 * enter})`}>
          <Door id="d1" frame={f} mood={f < 24 ? -0.4 : -1} crying={f > 30} blink={f % 47 > 44} />
        </g>
        {f >= 34 && <Bubble f={f} at={34} x={560} y={800} text="HU HU HU..." color="#1c7ed6" size={66} />}
        <QMarks f={f} enter={enter} xs={[120, 960]} ys={[1300, 1260]} />
      </svg>
      <Title lines={["PINTU RUMAH", "KOK SEDIH?"]} frame={f} at={4} top={170} size={104} color="#ffe066" />
    </AbsoluteFill>
  );
};

const DX = 380;
const DS = 1.1;
const BEAR_S = 1.3;

const RushScene: React.FC = () => {
  const f = useCurrentFrame();
  const run = interpolate(f, [2, 26], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const bx = lerp(1250, DX, run);
  const hop = f < 26 ? 30 * Math.abs(Math.sin(f * 0.6)) : 0;
  const open = interpolate(f, [20, 26, 36, 42], [0, 1, 1, 0], CLAMP);
  const inside = f >= 27;
  const deep = interpolate(f, [27, 38], [0, 1], CLAMP);
  const slam = f >= 42 ? Math.max(0, Math.sin((f - 42) * 0.6)) * Math.exp(-(f - 42) / 8) : 0;
  const bear = (
    <Bear frame={f} mood={0.7} blink={f % 41 > 38} />
  );
  return (
    <AbsoluteFill>
      <HouseFront frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${DX + 300}, ${FLOOR})`}>
          <Plant frame={f} />
        </g>
        <g transform={`translate(${DX}, ${FLOOR}) scale(${DS})`}>
          <Door
            id="d2"
            frame={f}
            mood={f < 20 ? 0.4 : f < 52 ? -0.2 : -1}
            open={open}
            shock={f >= 42 && f < 52}
            crying={f >= 52}
            squash={slam}
            blink={f % 47 > 44}
          >
            {inside && (
              <g transform={`translate(0, ${-20 * deep}) scale(${(BEAR_S / DS) * (1 - 0.35 * deep)})`} opacity={1 - deep}>
                {bear}
              </g>
            )}
          </Door>
        </g>
        {!inside && <g transform={`translate(${bx}, ${FLOOR + 10 - hop}) scale(${BEAR_S})`}>{bear}</g>}
        {f >= 8 && f < 30 && <Bubble f={f} at={8} x={720} y={900} text="AKU MASUK!" color="#e8590c" size={64} />}
        {f >= 42 && f < 54 && (
          <text x={DX} y={FLOOR - 640 - 20 * popIn(f, 42, 6)} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={130} fill="#ff6b6b" stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(-6 ${DX} ${FLOOR - 640})`}>
            BRAK!
          </text>
        )}
        {f >= 54 && <Bubble f={f} at={54} x={660} y={880} text="KOK TANPA SALAM?" color="#1c7ed6" size={58} />}
      </svg>
      <Title lines={["MASUK", "TANPA SALAM!"]} frame={f} at={2} top={170} size={104} color="#ffffff" />
    </AbsoluteFill>
  );
};

const KID3_X = 770;
const KID3_S = 0.76;
const REST: [number, number] = [430, 400];
const KNOCK: [number, number] = [482, 385];

const KnockScene: React.FC = () => {
  const f = useCurrentFrame();
  const knocks = song.popFrames.map((p) => p - SC[2]); // 15, 30, 38
  const greet = 45;
  let k = 0;
  knocks.forEach((p) => {
    k = Math.max(k, interpolate(f, [p - 5, p, p + 4], [0, 1, 0], CLAMP));
  });
  const waving = f >= greet;
  const hb: [number, number] = waving
    ? [400 + 30 * Math.sin(f * 0.5), 170 + 20 * Math.cos(f * 0.5)]
    : [lerp(REST[0], KNOCK[0], k), lerp(REST[1], KNOCK[1], k)];
  const doorMood = interpolate(f, [knocks[0], greet + 20], [-0.7, 1], CLAMP);
  const hit = knocks.reduce((m, p) => Math.max(m, f >= p ? Math.exp(-(f - p) / 3) : 0), 0);
  return (
    <AbsoluteFill>
      <HouseFront frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${DX}, ${FLOOR}) scale(${DS})`}>
          <Door id="d3" frame={f} mood={doorMood} squash={0.4 * hit} blink={f % 47 > 44} crying={f < knocks[0]} />
        </g>
        <KidMirror cx={KID3_X} s={KID3_S} dy={waving ? -12 * Math.abs(Math.sin(f * 0.25)) : 0}>
          <KidArm f={f} smile={f < greet ? 0.5 : 1} hx={hb[0]} hy={hb[1]} />
        </KidMirror>
        {knocks.map((p, i) => {
          const a = interpolate(f, [p, p + 2, p + 8, p + 12], [0, 1, 1, 0], CLAMP);
          return (
            <text key={i} x={[470, 400, 480][i]} y={[1290, 1390, 1490][i] - 20 * a} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={92} fill="#ffd43b" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={a}>
              TOK!
            </text>
          );
        })}
        {waving && f < 72 && <Bubble f={f} at={greet} x={700} y={930} text="SELAMAT PAGI!" color="#ff4f8b" size={66} />}
        {f >= 72 && <Bubble f={f} at={72} x={560} y={800} text="PAGI JUGA!" color="#2f9e44" size={72} />}
        {f >= 72 &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${DX + Math.cos(ang) * 230}, ${FLOOR - 330 + Math.sin(ang) * 260}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["AYO", "BERI SALAM!"]} frame={f} at={2} top={170} size={110} color="#ffd36b" />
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
      <HouseFront frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(320, ${FLOOR}) scale(1.0)`}>
          <Door id="d4" frame={f} mood={1} open={0.55} squash={0.4 * bounce(g + 7)} blink={f % 45 > 42}>
            <g transform={`translate(40, ${-30 * bounce(g)}) scale(1.05)`}>
              <Bear frame={f} mood={1} blink={f % 41 > 38} />
            </g>
          </Door>
        </g>
        {hearts}
        <KidMirror cx={780} s={0.74} dy={-50 * b}>
          <KidArm f={f} smile={1} hx={400 + 30 * Math.sin(f * 0.5)} hy={170 + 20 * Math.cos(f * 0.5)} />
        </KidMirror>
        {f >= 70 && <Bubble f={f} at={70} x={780} y={960} text="DADAH!" color="#ff4f8b" size={72} />}
      </svg>
      <Title lines={["JANGAN LUPA", "BERI SALAM!"]} frame={f} at={4} top={170} size={104} color="#ffe066" />
      <div
        style={{
          position: "absolute",
          top: 440,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 40,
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
        Bertemu bilang “Halo!”, pamit bilang “Dadah!”
        <br />
        Beri salam setiap hari, ya!
      </div>
    </AbsoluteFill>
  );
};

export const GreetingShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("beri-salam_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <RushScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <KnockScene />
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
