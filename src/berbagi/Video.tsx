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

import { Bunny } from "../menyeberang/characters";
import { Bear, Cake, Heart } from "./characters";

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


// ---------------- room ----------------
const INK = "#2d1b69";
const TABLE_Y = 1380;

const Room: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="bgwall" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#ffc9de" : "#c5b8f0"} />
        <stop offset="1" stopColor="#fff4e6" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#bgwall)" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130 + 40} y={0} width={50} height={1400} fill="#ffffff" opacity={0.18} />
    ))}
    {/* window */}
    <g transform="translate(640, 600)">
      <rect x={0} y={0} width={340} height={300} rx={24} fill={glow > 0.5 ? "#74c0fc" : "#91a7ff"} stroke={INK} strokeWidth={10} />
      <circle cx={250} cy={90} r={46} fill="#ffe066" opacity={0.5 + 0.5 * glow} />
      <g transform={`translate(${(frame * 0.8) % 400 - 60}, 170)`}>
        <ellipse rx={70} ry={28} fill="white" />
        <ellipse cx={-30} cy={-18} rx={38} ry={26} fill="white" />
      </g>
      <rect x={160} y={0} width={14} height={300} fill={INK} />
      <rect x={0} y={140} width={340} height={14} fill={INK} />
    </g>
    {/* picture frame with a drawn flower */}
    <g transform="translate(110, 640)">
      <rect width={220} height={200} rx={14} fill="#fff9db" stroke="#e8590c" strokeWidth={12} />
      <rect x={104} y={100} width={10} height={80} fill="#51cf66" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={109 + 30 * Math.cos((a * Math.PI) / 180)} cy={90 + 30 * Math.sin((a * Math.PI) / 180)} r={22} fill="#ff8fab" />
      ))}
      <circle cx={109} cy={90} r={16} fill="#ffd43b" />
    </g>
    {/* bunting */}
    <path d="M0,520 Q540,600 1080,520" stroke={INK} strokeWidth={5} fill="none" />
    {Array.from({ length: 10 }).map((_, i) => {
      const x = 54 + i * 108;
      const y = 520 + 80 * (1 - ((x - 540) / 540) ** 2) * 0.95;
      const sw = 4 * Math.sin(frame * 0.12 + i);
      return (
        <path
          key={i}
          d={`M${x - 38},${y - 4} L${x + 38},${y - 4} L${x + sw},${y + 70} Z`}
          fill={["#ff6b6b", "#ffd43b", "#51cf66", "#4dabf7", "#cc5de8"][i % 5]}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      );
    })}
    {/* floor */}
    <rect x={0} y={1560} width={1080} height={360} fill="#e9b97a" />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={0} y={1600 + i * 60} width={1080} height={4} fill="#c98b4f" opacity={0.5} />
    ))}
  </svg>
);

/** Table front (drawn ABOVE characters so their legs hide behind it). */
const Table: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <pattern id="gingham" width="60" height="60" patternUnits="userSpaceOnUse">
        <rect width="60" height="60" fill="#ffffff" />
        <rect width="30" height="60" fill="#ff8787" opacity={0.55} />
        <rect width="60" height="30" fill="#ff8787" opacity={0.55} />
      </pattern>
    </defs>
    <rect x={30} y={TABLE_Y - 20} width={1020} height={40} rx={20} fill="#ffe8cc" stroke={INK} strokeWidth={7} />
    <path d={`M40,${TABLE_Y + 10} L1040,${TABLE_Y + 10} L1060,1620 Q540,1650 20,1620 Z`} fill="url(#gingham)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </svg>
);

const Arm: React.FC<{ from: [number, number]; to: [number, number]; color: string; dark: string; w?: number }> = ({ from, to, color, dark, w = 34 }) => (
  <g>
    <path d={`M${from[0]},${from[1]} Q${(from[0] + to[0]) / 2},${Math.min(from[1], to[1]) - 30} ${to[0]},${to[1]}`} stroke={dark} strokeWidth={w + 8} fill="none" strokeLinecap="round" />
    <path d={`M${from[0]},${from[1]} Q${(from[0] + to[0]) / 2},${Math.min(from[1], to[1]) - 30} ${to[0]},${to[1]}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
  </g>
);

const BUNNY_FUR = "#e8c9a0";
const BUNNY_DARK = "#a0703f";
const BEAR_FUR = "#b9824f";
const BEAR_DARK = "#6b4226";

const QMarks: React.FC<{ f: number; enter: number }> = ({ f, enter }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 20) % 60) / 60;
      return (
        <text key={i} x={[200, 540, 880][i]} y={[960, 900, 960][i] - 60 * t} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={110} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={Math.sin(Math.PI * t) * enter}>
          ?
        </text>
      );
    })}
  </>
);

// ---------------- scenes ----------------
const SadScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  const sway = 3 * Math.sin(f * 0.12);
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <QMarks f={f} enter={enter} />
        <g transform={`translate(200, 1420) scale(${1.6 * enter}) rotate(${sway})`}>
          <Bunny frame={f} mood={-1} blink={f % 45 > 41} />
        </g>
        <g transform={`translate(200, ${1420 - 165 * 1.6}) scale(1.36)`} opacity={enter}>
          {/* tears for bunny (Bunny has no crying prop) */}
          {[0, 1, 2].map((k) => {
            const t = ((f + k * 8) % 24) / 24;
            return (
              <g key={k}>
                <circle cx={-19 - 3 * t} cy={60 * t * t} r={6 * (1 - 0.3 * t)} fill="#7fd3ff" opacity={1 - 0.6 * t} />
                <circle cx={19 + 3 * t} cy={60 * ((t + 0.45) % 1) ** 2} r={6 * (1 - 0.3 * t)} fill="#7fd3ff" opacity={1 - 0.6 * t} />
              </g>
            );
          })}
        </g>
        <g transform={`translate(880, 1420) scale(${1.6 * enter}) rotate(${-sway})`}>
          <Bear frame={f} mood={-1} crying blink={f % 47 > 43} />
        </g>
      </svg>
      <Table />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540, ${TABLE_Y}) scale(${1.35 * popIn(f, 6, 14)})`}>
          <Cake id="c1" />
        </g>
        {Array.from({ length: 5 }).map((_, i) => {
          const a = (i / 5) * Math.PI * 2 + f * 0.05;
          return (
            <g key={i} transform={`translate(${540 + Math.cos(a) * 270}, ${1230 + Math.sin(a) * 90}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
              <Sparkle size={26} color="#fff36b" />
            </g>
          );
        })}
      </svg>
      <Title lines={["KUE CUMA SATU,", "GIMANA DONG?"]} frame={f} at={4} top={190} size={112} color="#ff8fb8" />
    </AbsoluteFill>
  );
};

const TugScene: React.FC = () => {
  const f = useCurrentFrame();
  const tugging = f >= 6 && f < 84;
  const cx = 540 + (tugging ? 46 * Math.sin((f - 6) * 0.42) : 0);
  const cs = 1.15;
  const lean = tugging ? 6 * Math.sin((f - 6) * 0.42) : 0;
  const splat = interpolate(f, [56, 66], [0, 1], CLAMP);
  const bunnyShock = f >= 66;
  const bx = 210 + lean * 3;
  const rx = 820 + lean * 3;
  const by = 1420;
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${bx}, ${by}) scale(1.6) rotate(${-8 + lean})`}>
          <Bunny frame={f} mood={bunnyShock ? -0.3 : -0.5} shock={bunnyShock} blink={false} />
        </g>
        <g transform={`translate(${rx}, ${by}) scale(1.6) rotate(${4 + lean})`}>
          <Bear frame={f} mood={-0.5} blink={f % 40 > 37} />
        </g>
      </svg>
      <Table />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${cx}, ${TABLE_Y}) scale(${cs}) rotate(${lean * 0.6})`}>
          <Cake id="c2" />
        </g>
        <Arm from={[bx + 50, by - 150]} to={[cx - 200 * cs, TABLE_Y - 10]} color={BUNNY_FUR} dark={BUNNY_DARK} />
        <Arm from={[rx - 60, by - 155]} to={[cx + 200 * cs, TABLE_Y - 10]} color={BEAR_FUR} dark={BEAR_DARK} />
        {/* pink frosting blob flies onto the bunny's nose */}
        {f >= 56 && (
          <circle
            cx={interpolate(splat, [0, 1], [cx - 60, bx + 20])}
            cy={interpolate(splat, [0, 1], [TABLE_Y - 200, by - 250]) - 160 * Math.sin(Math.PI * splat)}
            r={f >= 66 ? 30 : 22}
            fill="#ff9ec4"
            stroke={INK}
            strokeWidth={5}
          />
        )}
        {f >= 8 && <Bubble f={f} at={8} x={290} y={820} text="PUNYAKU!" color="#e8590c" size={64} />}
        {f >= 30 && <Bubble f={f} at={30} x={790} y={900} text="PUNYAKU!" color="#1971c2" size={64} />}
        {f >= 66 && <Bubble f={f} at={66} x={560} y={640} text="YAAH!" color="#e03131" size={72} />}
      </svg>
      <Title lines={["JANGAN", "REBUTAN!"]} frame={f} at={2} top={190} size={120} color="#ffffff" />
    </AbsoluteFill>
  );
};

const KID_X = 540;
const KID_Y = 1360;
const KID_S = 0.8;

const ShareScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]);
  const spread = interpolate(f, [hits[0], hits[0] + 8], [0, 1], { ...CLAMP, easing: Easing.out(Easing.back(2)) });
  const toL = interpolate(f, [hits[1], hits[1] + 10], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const toR = interpolate(f, [hits[2], hits[2] + 10], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const cs = 1.0;
  const off: [number, number][] = [
    [-26 * spread + (-(KID_X - 100 - 210) + 26) * toL, -60 * Math.sin(Math.PI * toL)],
    [0, 0],
    [26 * spread + (870 - (KID_X + 100) - 26) * toR, -60 * Math.sin(Math.PI * toR)],
  ];
  const tap = f < hits[0] ? interpolate(f, [0, hits[0]], [0, 1], CLAMP) : 1;
  const enter = popIn(f, 0, 12);
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0.6} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(200, 1340) scale(1.45)`}>
          <Bunny frame={f} mood={toL > 0.5 ? 1 : 0} blink={f % 44 > 41} />
        </g>
        <g transform={`translate(880, 1340) scale(1.45)`}>
          <Bear frame={f} mood={toR > 0.5 ? 1 : 0} blink={f % 46 > 43} />
        </g>
        <KidAt f={f} x={KID_X} y={KID_Y} smile={1} scale={KID_S * enter} hand={[300 + 60 * tap, 330 - 40 * Math.sin(tap * Math.PI)]} />
      </svg>
      <Table />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${KID_X}, ${TABLE_Y}) scale(${cs})`}>
          <Cake id="c3" off={off} plates={spread > 0 ? "each" : "one"} />
        </g>
        {f >= hits[0] && f < hits[0] + 14 && (
          <g opacity={1 - (f - hits[0]) / 14}>
            {[-50, 50].map((x) => (
              <rect key={x} x={KID_X + x - 4} y={TABLE_Y - 240} width={8} height={240} rx={4} fill="#ffffff" />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${KID_X - 160 + i * 80}, ${TABLE_Y - 230 - 20 * (f - hits[0])}) scale(0.8)`}>
                <Sparkle size={26} color="#fff36b" />
              </g>
            ))}
          </g>
        )}
        {f >= hits[0] && <Bubble f={f} at={hits[0]} x={540} y={680} text="SATU, DUA, TIGA!" color="#e8590c" size={58} />}
        {f >= hits[1] && <Bubble f={f} at={hits[1]} x={230} y={850} text="UNTUKMU!" color="#2f9e44" size={56} />}
        {f >= hits[2] && <Bubble f={f} at={hits[2]} x={850} y={850} text="UNTUKMU!" color="#1971c2" size={56} />}
      </svg>
      <Title lines={["KITA BAGI", "SAMA RATA!"]} frame={f} at={2} top={180} size={116} color="#ffd36b" />
    </AbsoluteFill>
  );
};

const HappyScene: React.FC = () => {
  const f = useCurrentFrame();
  const g = f + SC[3];
  const b = f < 110 ? bounce(g) : 0;
  const munch = (k: number) => (f > 15 && f < 80 ? Math.abs(Math.sin((f + k * 5) * 0.5)) : 0);
  const hearts = Array.from({ length: 8 }).map((_, i) => {
    const t = ((f * 1.2 + i * 17) % 90) / 90;
    return (
      <g key={i} transform={`translate(${120 + i * 120 + 20 * Math.sin(f * 0.1 + i)}, ${1150 - 420 * t}) scale(${Math.sin(Math.PI * t) * popIn(f, 4 + i * 2, 10)})`}>
        <Heart size={34} color={i % 2 ? "#ff5c8a" : "#ff8fab"} />
      </g>
    );
  });
  const pieces: [number, number][] = [
    [-(KID_X - 100 - 210), 0],
    [0, 0],
    [870 - (KID_X + 100), 0],
  ];
  return (
    <AbsoluteFill>
      <Room frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {hearts}
        <g transform={`translate(200, ${1340 - 50 * bounce(g + 4)}) scale(1.45)`}>
          <Bunny frame={f} mood={1 - 0.4 * munch(0)} blink={f % 50 > 47} />
        </g>
        <g transform={`translate(880, ${1340 - 50 * bounce(g + 8)}) scale(1.45)`}>
          <Bear frame={f} mood={1 - 0.4 * munch(1)} blink={f % 52 > 49} />
        </g>
        <KidAt f={f} x={KID_X} y={KID_Y - 60 * b} smile={1 - 0.3 * munch(2)} scale={KID_S} hand={[330, 300 + 20 * Math.sin(f * 0.4)]} />
      </svg>
      <Table />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${KID_X}, ${TABLE_Y})`}>
          <Cake id="c4" off={pieces} plates="each" />
        </g>
        {f >= 14 && <Bubble f={f} at={14} x={540} y={740} text="NYAM NYAM!" color="#e8590c" size={64} />}
      </svg>
      <Title lines={["AYO", "BERBAGI!"]} frame={f} at={4} top={170} size={120} color="#ffd36b" />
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
        Berbagi dengan teman,
        <br />
        semua jadi senang!
      </div>
    </AbsoluteFill>
  );
};

export const ShareShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("berbagi_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <TugScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <ShareScene />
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
