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
import { FingerBuddy, Germ, Heart, HelperArm, KidArm, Sparkle } from "./characters";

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

const Bathroom: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="bathw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#ffe3ef" : "#d0f0ff"} />
        <stop offset="1" stopColor={glow > 0.5 ? "#fff4f9" : "#eefaff"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#bathw)" />
    {/* tiles */}
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={`v${i}`} x={i * 180 + 88} y={520} width={4} height={FLOOR - 520} fill="#ffffff" opacity={0.7} />
    ))}
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={`h${i}`} x={0} y={560 + i * 170} width={1080} height={4} fill="#ffffff" opacity={0.7} />
    ))}
    {/* mirror */}
    <g transform="translate(110, 620)">
      <rect x={0} y={0} width={260} height={320} rx={130} fill="#e7f5ff" stroke={INK} strokeWidth={10} />
      <path d="M70,80 L120,40 M80,140 L170,60" stroke="white" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
    </g>
    {/* towel bar */}
    <g transform="translate(720, 640)">
      <rect x={0} y={0} width={260} height={16} rx={8} fill="#adb5bd" stroke={INK} strokeWidth={5} />
      <path d={`M30,8 L30,${250 + 6 * Math.sin(frame * 0.08)} Q130,${270 + 6 * Math.sin(frame * 0.08)} 230,${250 + 6 * Math.sin(frame * 0.08)} L230,8 Z`} fill="#ffa94d" stroke={INK} strokeWidth={6} />
      <rect x={30} y={180} width={200} height={22} fill="#fff3bf" />
    </g>
    {/* bubbles */}
    {Array.from({ length: 6 }).map((_, i) => {
      const t = ((frame * 0.7 + i * 40) % 240) / 240;
      return <circle key={i} cx={100 + i * 170 + 20 * Math.sin(frame * 0.05 + i)} cy={1500 - 900 * t} r={12 + (i % 3) * 6} fill="white" opacity={0.55 * Math.sin(Math.PI * t)} stroke="#a5d8ff" strokeWidth={3} />;
    })}
    {/* floor */}
    <rect x={0} y={FLOOR} width={1080} height={360} fill="#c3fae8" />
    {Array.from({ length: 7 }).map((_, i) => (
      <rect key={i} x={i * 160} y={FLOOR} width={4} height={360} fill="#96f2d7" />
    ))}
    <rect x={0} y={FLOOR - 8} width={1080} height={14} fill="#63e6be" />
  </svg>
);

const KidAt: React.FC<{ cx: number; s: number; tilt?: number; dy?: number; children: React.ReactNode }> = ({ cx, s, tilt = 0, dy = 0, children }) => (
  <g transform={`translate(${cx - 200 * s}, ${FLOOR + 40 - 620 * s + dy}) scale(${s}) rotate(${tilt}, 200, 620)`}>{children}</g>
);

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

type Fing = { x: number; h: number; ring: string };
const WIDE: Fing[] = [
  { x: 270, h: 360, ring: "#ff922b" },
  { x: 540, h: 420, ring: "#4dabf7" },
  { x: 810, h: 380, ring: "#69db7c" },
];
const RIGHT: Fing[] = [
  { x: 505, h: 330, ring: "#ff922b" },
  { x: 700, h: 380, ring: "#4dabf7" },
  { x: 895, h: 345, ring: "#69db7c" },
];
const FS = 1.3; // finger scale, wide scenes
const RS = 1.12; // finger scale, scenes with the kid
const tipY = (fg: Fing, nail: number, s: number) => FLOOR + 20 - s * (fg.h + nail * 95);

const GERMS = [
  { color: "#9be15d", dark: "#4f8f1f", hat: "#ff6b6b" },
  { color: "#c77dff", dark: "#7b2cbf", hat: undefined },
  { color: "#ffd43b", dark: "#c99a06", hat: "#4dabf7" },
];

// ---------------- scenes ----------------
const LongNailScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  const grow = interpolate(f, [8, 34], [0.35, 1], { ...CLAMP, easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill>
      <Bathroom frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {WIDE.map((fg, i) => (
          <g key={i} transform={`translate(${fg.x}, ${FLOOR + 20}) scale(${FS * popIn(f, i * 4, 12)})`}>
            <FingerBuddy frame={f + i * 9} h={fg.h} ring={fg.ring} nail={grow} dirt={interpolate(f, [20, 40], [0.2, 1], CLAMP)} mood={f < 30 ? -0.2 : -1} crying={f > 44} shock={f >= 30 && f <= 44} blink={(f + i * 11) % 47 > 44} />
          </g>
        ))}
        {f >= 30 && <Bubble f={f} at={30} x={540} y={770} text="IIH, KOTOR!" color="#8a5a2b" size={64} />}
        <QMarks f={f} enter={enter} xs={[120, 960]} ys={[1220, 1180]} />
      </svg>
      <Title lines={["KUKU PANJANG,", "KOTOR LAGI?"]} frame={f} at={4} top={180} size={108} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const GermScene: React.FC = () => {
  const f = useCurrentFrame();
  const arrive = [20, 38, 56];
  return (
    <AbsoluteFill>
      <Bathroom frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {WIDE.map((fg, i) => (
          <g key={i} transform={`translate(${fg.x}, ${FLOOR + 20}) scale(${FS})`}>
            <FingerBuddy frame={f + i * 9} h={fg.h} ring={fg.ring} nail={1} dirt={1} mood={-1} shock={f >= arrive[i] && f < arrive[i] + 14} crying={f >= arrive[i] + 14} blink={(f + i * 11) % 47 > 44} />
          </g>
        ))}
        {WIDE.map((fg, i) => {
          const g = GERMS[i];
          const sx = i === 0 ? -120 : i === 1 ? 540 : 1200;
          const sy = i === 1 ? 560 : 900;
          const u = interpolate(f, [arrive[i] - 16, arrive[i]], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
          const tx = fg.x;
          const ty = tipY(fg, 1, FS) + 40;
          const x = lerp(sx, tx, u);
          const y = lerp(sy, ty, u) - 200 * Math.sin(Math.PI * u);
          const s = lerp(0.9, 0.72, u);
          const bob = u >= 1 ? 8 * Math.sin(f * 0.4 + i) : 0;
          return (
            <g key={i} transform={`translate(${x}, ${y + bob}) scale(${s}) rotate(${u < 1 ? u * 360 : 0})`}>
              <Germ frame={f} color={g.color} dark={g.dark} seed={i * 3 + 1} hat={g.hat} />
            </g>
          );
        })}
        {f >= 62 && <Bubble f={f} at={62} x={540} y={770} text="HIHI, RUMAH BARU!" color="#7b2cbf" size={52} />}
      </svg>
      <Title lines={["ADA KUMAN", "SEMBUNYI!"]} frame={f} at={2} top={190} size={108} color="#ffffff" />
    </AbsoluteFill>
  );
};

const TrimScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]); // 27, 51, 75
  const cut = hits.map((h) => f >= h);
  const ask = f >= 2 && f < hits[0] - 6;
  // clipper target positions (jaw tip at the long-nail tip)
  let hx = 1150;
  let hy = 1000;
  hits.forEach((h, k) => {
    const fg = RIGHT[k];
    const tx = fg.x - 4;
    const ty = tipY(fg, 1, RS) + 40;
    const prev = k === 0 ? { x: 1150, y: 1000 } : { x: RIGHT[k - 1].x - 4, y: tipY(RIGHT[k - 1], 1, RS) + 40 };
    if (f >= h - 14) {
      const u = interpolate(f, [h - 14, h - 4], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
      hx = lerp(prev.x, tx, u);
      hy = lerp(prev.y, ty, u);
    }
  });
  if (f >= hits[2] + 8) {
    const u = interpolate(f, [hits[2] + 8, hits[2] + 18], [0, 1], CLAMP);
    hx = lerp(RIGHT[2].x - 4, 1250, u);
    hy = lerp(tipY(RIGHT[2], 1, RS) + 40, 1100, u);
  }
  const close = Math.max(...hits.map((h) => interpolate(f, [h - 3, h, h + 4], [0, 1, 0], CLAMP)));
  return (
    <AbsoluteFill>
      <Bathroom frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {RIGHT.map((fg, i) => (
          <g key={i} transform={`translate(${fg.x}, ${FLOOR + 20}) scale(${RS})`}>
            <FingerBuddy
              frame={f + i * 9}
              h={fg.h}
              ring={fg.ring}
              nail={cut[i] ? 0 : 1}
              dirt={cut[i] ? 0 : 1}
              mood={cut[i] ? 1 : -0.6}
              shine={cut[i] ? interpolate(f - hits[i], [0, 6, 20], [0, 1, 0.6], CLAMP) : 0}
              blink={(f + i * 11) % 47 > 44}
            />
          </g>
        ))}
        {/* germs: sitting in nails, then fly away scared when clipped */}
        {RIGHT.map((fg, i) => {
          const g = GERMS[i];
          const h = hits[i];
          const u = interpolate(f, [h, h + 22], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
          if (u >= 1) return null;
          const x = fg.x + u * (i === 1 ? -380 : 260 + i * 40) * (i === 0 ? -1 : 1);
          const y = tipY(fg, 1, RS) + 40 - 520 * u + 300 * u * u;
          return (
            <g key={i} transform={`translate(${x}, ${y + (u === 0 ? 6 * Math.sin(f * 0.4 + i) : 0)}) scale(${0.62 * (1 - 0.4 * u)}) rotate(${u * 540})`} opacity={1 - u * 0.6}>
              <Germ frame={f} color={g.color} dark={g.dark} seed={i * 3 + 1} hat={g.hat} scared={f >= h - 10} />
            </g>
          );
        })}
        <KidAt cx={210} s={0.8}>
          <KidArm f={f} smile={ask ? 0.5 : 1} hx={ask ? 400 : 380} hy={ask ? 520 : 300 + 25 * Math.sin(f * 0.4)} />
        </KidAt>
        <HelperArm hx={hx} hy={hy} close={close} />
        {ask && <Bubble f={f} at={2} x={290} y={900} text="BUNDA, BANTU YA!" color="#ff4f8b" size={50} />}
        {hits.map((h, k) =>
          f >= h && (k === 2 || f < hits[k + 1]) ? (
            <Bubble key={k} f={f} at={h} x={RIGHT[k].x - 60} y={860} text="TIK!" color={["#e03131", "#1c7ed6", "#2f9e44"][k]} size={70} />
          ) : null,
        )}
        {cut[2] &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${700 + Math.cos(ang) * 260}, ${1230 + Math.sin(ang) * 110}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["BUNDA BANTU", "POTONG KUKU!"]} frame={f} at={2} top={180} size={104} color="#ffd36b" />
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
      <Bathroom frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {hearts}
        {RIGHT.map((fg, i) => (
          <g key={i} transform={`translate(${fg.x}, ${FLOOR + 20 - 40 * (i % 2 ? bounce(g + 7) : b)}) scale(${RS})`}>
            <FingerBuddy frame={f + i * 9} h={fg.h} ring={fg.ring} mood={1} shine={0.5 + 0.5 * Math.sin(f * 0.2 + i)} blink={(f + i * 11) % 45 > 42} />
          </g>
        ))}
        <KidAt cx={210} s={0.8} dy={-60 * b}>
          <KidArm f={f} smile={1} hx={380} hy={300 + 30 * Math.sin(f * 0.4)} />
        </KidAt>
      </svg>
      <Title lines={["KUKU PENDEK,", "BERSIH SEHAT!"]} frame={f} at={4} top={170} size={106} color="#ffd8a8" />
      <div
        style={{
          position: "absolute",
          top: 450,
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
        Kuku panjang? Minta Ayah atau
        <br />
        Bunda potongkan, ya!
      </div>
    </AbsoluteFill>
  );
};

export const NailShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("potong-kuku_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <LongNailScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <GermScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <TrimScene />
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
