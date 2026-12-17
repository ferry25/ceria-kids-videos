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
import { Apple, Banana, Basket, Bear, Candy, DizzyStars, FRUIT_SEATS, FRUITS, Heart, KidArm, Sparkle, Table } from "./characters";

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
const TABLE_TOP = FLOOR - 300;

const Kitchen: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="kw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#fff0f6" : "#e6fcf5"} />
        <stop offset="1" stopColor={glow > 0.5 ? "#fff9db" : "#f8f9fa"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#kw)" />
    {/* tiles */}
    {Array.from({ length: 9 }).map((_, r) =>
      Array.from({ length: 8 }).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 140 + (r % 2) * 70 - 70} y={500 + r * 120} width={128} height={108} rx={10} fill="#ffffff" opacity={0.45} />
      )),
    )}
    {/* window */}
    <g transform="translate(800, 660)">
      <rect x={-150} y={-110} width={300} height={260} rx={18} fill="#a5d8ff" stroke={INK} strokeWidth={8} />
      <circle cx={70} cy={-40} r={36} fill="#ffd43b" opacity={0.9} />
      <path d="M-150,100 Q-60,50 30,100 T150,90 L150,150 L-150,150 Z" fill="#8ce99a" />
      <path d="M0,-110 L0,150 M-150,20 L150,20" stroke={INK} strokeWidth={7} />
      <path d={`M-175,-130 Q${-120 + 4 * Math.sin(frame * 0.08)},20 -160,170 L-120,170 Q-140,20 -95,-130 Z`} fill="#ffc078" stroke={INK} strokeWidth={5} />
      <path d={`M175,-130 Q${120 - 4 * Math.sin(frame * 0.08)},20 160,170 L120,170 Q140,20 95,-130 Z`} fill="#ffc078" stroke={INK} strokeWidth={5} />
      <rect x={-190} y={-140} width={380} height={18} rx={9} fill="#c77a3a" />
    </g>
    {/* shelf with jars */}
    <g transform="translate(220, 700)">
      <rect x={-150} y={0} width={300} height={18} rx={8} fill="#c77a3a" stroke={INK} strokeWidth={5} />
      {[-95, 0, 95].map((x, i) => (
        <g key={x} transform={`translate(${x}, 0)`}>
          <rect x={-34} y={-90} width={68} height={90} rx={16} fill={["#ffd8a8", "#d3f9d8", "#ffc9c9"][i]} stroke={INK} strokeWidth={5} />
          <rect x={-38} y={-102} width={76} height={20} rx={8} fill={["#ff922b", "#40c057", "#fa5252"][i]} stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
    {/* floor */}
    <rect x={0} y={FLOOR} width={1080} height={360} fill="#ffd8a8" />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M${i * 150},${FLOOR} L${i * 150 - 60},1920`} stroke="#f0b679" strokeWidth={5} />
    ))}
    <rect x={0} y={FLOOR - 10} width={1080} height={18} fill="#e8a765" />
  </svg>
);

const BasketOnTable: React.FC<{ x: number; s: number; children: React.ReactNode }> = ({ x, s, children }) => (
  <g transform={`translate(${x}, ${TABLE_TOP})`}>
    <g transform="scale(1)">
      <Table />
    </g>
    <g transform={`scale(${s})`}>{children}</g>
  </g>
);

/** The kid, mirrored so her free arm reaches LEFT (towards the table). Hand coords are in her own 400x620 box. */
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
      <Kitchen frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <BasketOnTable x={540} s={1.3 * enter}>
          <Basket frame={f} mood={f < 24 ? -0.4 : -1} crying={f > 30} blink={f % 47 > 44} />
        </BasketOnTable>
        {f >= 34 && <Bubble f={f} at={34} x={560} y={760} text="HU HU HU..." color="#1c7ed6" size={66} />}
        <QMarks f={f} enter={enter} xs={[110, 970]} ys={[1180, 1140]} />
      </svg>
      <Title lines={["KERANJANG BUAH", "KOK SEDIH?"]} frame={f} at={4} top={180} size={100} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const BEAR_S = 1.35;

const IgnoreScene: React.FC = () => {
  const f = useCurrentFrame();
  const run = interpolate(f, [4, 26], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const bx = lerp(1250, 780, run);
  const hop = f < 26 ? 30 * Math.abs(Math.sin(f * 0.6)) : 0;
  const slump = interpolate(f, [54, 64], [0, 1], CLAMP);
  const candyBite = f >= 36 && f < 54;
  return (
    <AbsoluteFill>
      <Kitchen frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <BasketOnTable x={290} s={0.95}>
          <Basket frame={f} mood={f < 26 ? 0.3 : -1} shock={f >= 26 && f < 40} crying={f >= 40} blink={f % 47 > 44} />
        </BasketOnTable>
        <g transform={`translate(${bx}, ${FLOOR + 20 - hop + 20 * slump}) rotate(${-8 * slump}) scale(${BEAR_S}, ${BEAR_S * (1 - 0.06 * slump)})`}>
          <Bear frame={f} mood={f < 54 ? 0.8 : -0.8} blink={f >= 58 ? true : f % 41 > 38} />
          {f < 54 && (
            <g transform={`translate(${candyBite ? -10 : 60}, ${candyBite ? -150 + 6 * Math.sin(f * 1.4) : -110}) scale(0.7)`}>
              <Candy frame={f} color="#ff6b9a" stripe="#ffffff" seed={3} />
            </g>
          )}
          <g transform="translate(0,-265)">
            <DizzyStars frame={f} on={slump} />
          </g>
        </g>
        {f >= 26 && f < 52 && <Bubble f={f} at={26} x={700} y={860} text="MAU PERMEN AJA!" color="#e8590c" size={60} />}
        {f >= 58 && <Bubble f={f} at={58} x={700} y={860} text="AKU LEMAS..." color="#c92a2a" size={66} />}
      </svg>
      <Title lines={["BUAHNYA", "TIDAK DIMAKAN!"]} frame={f} at={2} top={180} size={100} color="#ffffff" />
    </AbsoluteFill>
  );
};

const B3_X = 270;
const B3_S = 0.9;
const KID3_X = 760;
const KID3_S = 0.74;
const LABELS = ["PISANG!", "APEL!", "JERUK!"];
const FRUIT_COLORS = ["#f2c230", "#fa5252", "#fd7e14"];

// kid's mouth / reach points in her (mirrored) box
const MOUTH_BOX: [number, number] = [255, 330];
const REACH_BOX: [number, number] = [430, 420];
const boxToScreen = ([bx, by]: [number, number], dy = 0): [number, number] => [
  KID3_X + 200 * KID3_S - bx * KID3_S,
  FLOOR + 40 - 620 * KID3_S + dy + by * KID3_S,
];

const EatScene: React.FC = () => {
  const f = useCurrentFrame();
  const eats = song.popFrames.map((p) => p - SC[2]); // 45, 60, 75
  const done = f >= eats[2] + 6;
  const has = eats.map((p) => f < p - 12);
  const mood = interpolate(f, [eats[0] - 12, eats[2]], [-0.6, 1], CLAMP);
  // hand: reach, then to the mouth at each eat frame
  let toMouth = 0;
  eats.forEach((p) => {
    toMouth = Math.max(toMouth, interpolate(f, [p - 12, p - 2, p + 4, p + 9], [0, 1, 1, 0], CLAMP));
  });
  if (done) toMouth = 0;
  const hb: [number, number] = done
    ? [380, 250 + 25 * Math.sin(f * 0.4)]
    : [lerp(REACH_BOX[0], MOUTH_BOX[0], toMouth), lerp(REACH_BOX[1], MOUTH_BOX[1], toMouth)];
  const kidDy = done ? -10 : 0;
  const mouth = boxToScreen(MOUTH_BOX, kidDy);
  return (
    <AbsoluteFill>
      <Kitchen frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <BasketOnTable x={B3_X} s={B3_S}>
          <Basket frame={f} mood={mood} has={has} blink={f % 47 > 44} squash={f >= eats[2] ? 0.5 * Math.max(0, Math.sin((f - eats[2]) * 0.5)) : 0} />
        </BasketOnTable>
        <KidMirror cx={KID3_X} s={KID3_S} dy={kidDy}>
          <KidArm f={f} smile={f < 20 ? 0.4 : 1} hx={hb[0]} hy={hb[1]} />
        </KidMirror>
        {FRUITS.map((F, k) => {
          const p = eats[k];
          const u = interpolate(f, [p - 12, p - 2], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
          if (f < p - 12 || f > p + 6) return null;
          const sx = B3_X + FRUIT_SEATS[k][0] * B3_S;
          const sy = TABLE_TOP + FRUIT_SEATS[k][1] * B3_S;
          const x = lerp(sx, mouth[0] - 40, u);
          const y = lerp(sy, mouth[1], u) - 160 * Math.sin(Math.PI * u);
          const shrink = interpolate(f, [p, p + 6], [1, 0], CLAMP);
          return (
            <g key={k} transform={`translate(${x}, ${y}) scale(${0.85 * shrink}) rotate(${u * 25})`}>
              <F />
            </g>
          );
        })}
        {eats.map((p, k) => {
          const a = interpolate(f, [p, p + 4, p + 13, p + 18], [0, 1, 1, 0], CLAMP);
          return (
            <g key={k} opacity={a}>
              <text x={540} y={1000 - 30 * a} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={110} fill={FRUIT_COLORS[k]} stroke={INK} strokeWidth={9} paintOrder="stroke">
                {LABELS[k]}
              </text>
              <text x={mouth[0] - 110} y={mouth[1] - 40} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke">
                NYAM!
              </text>
            </g>
          );
        })}
        {f >= 4 && f < 38 && <Bubble f={f} at={4} x={640} y={900} text="AKU MAU BUAH!" color="#ff4f8b" size={64} />}
        {done && <Bubble f={f} at={eats[2] + 6} x={640} y={900} text="ENAK! SEGAR!" color="#2f9e44" size={70} />}
        {done &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${B3_X + Math.cos(ang) * 230}, ${TABLE_TOP - 170 + Math.sin(ang) * 140}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["AYO MAKAN", "BUAH!"]} frame={f} at={2} top={180} size={110} color="#ffd36b" />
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
      <Kitchen frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <BasketOnTable x={250} s={0.85}>
          <Basket frame={f} mood={1} has={[true, true, true]} blink={f % 45 > 42} squash={0.4 * bounce(g + 7)} />
        </BasketOnTable>
        {hearts}
        <g transform={`translate(${900}, ${FLOOR + 20 - 40 * bounce(g + 7)}) scale(1.1)`}>
          <Bear frame={f} mood={1} blink={f % 41 > 38} />
          <g transform="translate(-58,-120) rotate(-20) scale(0.55)">
            <Apple />
          </g>
        </g>
        <KidMirror cx={600} s={0.72} dy={-50 * b}>
          <KidArm f={f} smile={1} hx={380} hy={250 + 30 * Math.sin(f * 0.4)} />
        </KidMirror>
        <g transform={`translate(${600 - 0.72 * 180 + 2}, ${FLOOR + 40 - 620 * 0.72 - 50 * b + (250 + 30 * Math.sin(f * 0.4)) * 0.72 - 50}) rotate(-15) scale(0.6)`}>
          <Banana />
        </g>
      </svg>
      <Title lines={["MAKAN BUAH,", "BADAN SEHAT!"]} frame={f} at={4} top={170} size={104} color="#ffd8a8" />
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
        Pisang, apel, jeruk…
        <br />
        makan buah setiap hari, ya!
      </div>
    </AbsoluteFill>
  );
};

export const FruitShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("makan-buah_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <IgnoreScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <EatScene />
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
