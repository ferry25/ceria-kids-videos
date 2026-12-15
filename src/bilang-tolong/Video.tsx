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
import { Bear, BearPaws, CRAYONS, Crayon, Heart, KidArm, Sparkle } from "./characters";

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

const Playroom: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="roomw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#ffe8cc" : "#e5dbff"} />
        <stop offset="1" stopColor={glow > 0.5 ? "#fff9db" : "#f3f0ff"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#roomw)" />
    {/* wallpaper dots */}
    {Array.from({ length: 30 }).map((_, i) => (
      <circle key={i} cx={(i % 6) * 190 + 60 + (Math.floor(i / 6) % 2) * 95} cy={520 + Math.floor(i / 6) * 190} r={10} fill="#ffffff" opacity={0.6} />
    ))}
    {/* garland of paper flags */}
    <path d="M-20,470 Q540,560 1100,470" stroke={INK} strokeWidth={5} fill="none" />
    {Array.from({ length: 9 }).map((_, i) => {
      const x = 40 + i * 125;
      const y = 470 + 90 * Math.sin((Math.PI * (x + 20)) / 1120) + 2 * Math.sin(frame * 0.1 + i);
      return <path key={i} d={`M${x - 30},${y - 4} L${x + 30},${y - 4} L${x},${y + 52} Z`} fill={["#ff8787", "#ffd43b", "#74c0fc", "#8ce99a"][i % 4]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    })}
    {/* table */}
    <rect x={0} y={FLOOR} width={1080} height={360} fill="#e8a765" />
    {Array.from({ length: 4 }).map((_, i) => (
      <path key={i} d={`M0,${FLOOR + 60 + i * 80} Q540,${FLOOR + 40 + i * 80} 1080,${FLOOR + 70 + i * 80}`} stroke="#d08c4c" strokeWidth={5} fill="none" />
    ))}
    <rect x={0} y={FLOOR - 10} width={1080} height={18} fill="#c77a3a" />
  </svg>
);

const BOARD = { x: 400, y: 600, w: 640, h: 460 };
const ARC = { cx: 720, cy: 1000, r: [250, 195, 140] };
const arcPt = (k: number, u: number): [number, number] => [ARC.cx - ARC.r[k] * Math.cos(Math.PI * u), ARC.cy - ARC.r[k] * Math.sin(Math.PI * u)];

const Board: React.FC<{ draw: number[]; frame: number; sun?: number }> = ({ draw, frame, sun = 0 }) => (
  <g>
    <rect x={BOARD.x + 12} y={BOARD.y + 14} width={BOARD.w} height={BOARD.h} rx={24} fill={INK} opacity={0.18} />
    <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={24} fill="#ffffff" stroke={INK} strokeWidth={8} />
    <rect x={BOARD.x + BOARD.w / 2 - 50} y={BOARD.y - 18} width={100} height={36} rx={6} fill="#ffe066" opacity={0.85} transform={`rotate(-4, ${BOARD.x + BOARD.w / 2}, ${BOARD.y})`} />
    {ARC.r.map((r, k) => (
      <path
        key={k}
        d={`M${ARC.cx - r},${ARC.cy} A${r},${r} 0 0 1 ${ARC.cx + r},${ARC.cy}`}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - draw[k]}
        stroke={CRAYONS[k].color}
        strokeWidth={46}
        strokeLinecap="round"
        fill="none"
        opacity={draw[k] > 0.001 ? 1 : 0}
      />
    ))}
    {sun > 0 && (
      <g transform={`translate(${BOARD.x + 110}, ${BOARD.y + 100}) scale(${sun}) rotate(${frame * 2})`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={-6} y={-70} width={12} height={26} rx={6} fill="#ffa94d" transform={`rotate(${i * 45})`} />
        ))}
        <circle r={38} fill="#ffd43b" stroke="#f08c00" strokeWidth={6} />
      </g>
    )}
  </g>
);

const KidAt: React.FC<{ cx: number; s: number; dy?: number; children: React.ReactNode }> = ({ cx, s, dy = 0, children }) => (
  <g transform={`translate(${cx - 200 * s}, ${FLOOR + 40 - 620 * s + dy}) scale(${s})`}>{children}</g>
);

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const WIDE_X = [270, 540, 810];
const TABLE_X = [560, 760, 960];

// ---------------- scenes ----------------
const SadScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  return (
    <AbsoluteFill>
      <Playroom frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {WIDE_X.map((x, i) => (
          <g key={i} transform={`translate(${x}, ${FLOOR + 20}) scale(${1.15 * popIn(f, i * 4, 12)})`}>
            <Crayon frame={f + i * 9} color={CRAYONS[i].color} dark={CRAYONS[i].dark} mood={f < 24 ? -0.4 : -1} crying={f > 30} blink={(f + i * 11) % 47 > 44} />
          </g>
        ))}
        {f >= 34 && <Bubble f={f} at={34} x={540} y={880} text="HU HU HU..." color="#1c7ed6" size={66} />}
        <QMarks f={f} enter={enter} xs={[110, 970]} ys={[1240, 1200]} />
      </svg>
      <Title lines={["KRAYON KOK", "CEMBERUT?"]} frame={f} at={4} top={180} size={112} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const GRAB = [20, 40, 60];
const BEAR_X = 250;
const BEAR_S = 1.5;

const GrabScene: React.FC = () => {
  const f = useCurrentFrame();
  const held = GRAB.filter((a) => f >= a).length;
  const squeeze = Math.max(...GRAB.map((a) => interpolate(f, [a - 2, a + 2, a + 10], [0, 1, 0.3], CLAMP)));
  return (
    <AbsoluteFill>
      <Playroom frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${BEAR_X}, ${FLOOR + 20}) scale(${BEAR_S * popIn(f, 0, 12)})`}>
          <Bear frame={f} mood={held > 0 ? 0.6 : 0.2} blink={f % 41 > 38} />
        </g>
        {CRAYONS.map((c, i) => {
          const a = GRAB[i];
          const u = interpolate(f, [a - 12, a], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
          const tx = BEAR_X + (i - 1) * 20;
          const ty = FLOOR + 20 - BEAR_S * 70 + (i - 1) * 42;
          const x = lerp(TABLE_X[i], tx, u);
          const y = lerp(FLOOR + 20 - 0.85 * 210, ty, u) - 260 * Math.sin(Math.PI * u);
          const s = lerp(0.85, 0.5, u);
          const rot = lerp(0, -82 + (i - 1) * 6, u) + (u >= 1 ? 3 * Math.sin(f * 0.5 + i) : 0);
          return (
            <g key={i} transform={`translate(${x}, ${y}) rotate(${rot}) scale(${s}) translate(0, 210)`}>
              <Crayon frame={f + i * 9} color={c.color} dark={c.dark} mood={u > 0 ? -1 : -0.2} shock={u > 0 && f < a + 10} crying={f >= a + 10} blink={(f + i * 11) % 47 > 44} />
            </g>
          );
        })}
        {held > 0 && (
          <g transform={`translate(${BEAR_X}, ${FLOOR + 20}) scale(${BEAR_S})`}>
            <BearPaws squeeze={squeeze} />
          </g>
        )}
        {f >= 4 && f < 58 && <Bubble f={f} at={4} x={560} y={860} text="SINI! PUNYAKU!" color="#e8590c" size={60} />}
        {f >= 62 && <Bubble f={f} at={62} x={560} y={860} text="ADUH! SAKIT!" color="#c92a2a" size={64} />}
      </svg>
      <Title lines={["DIREBUT", "TANPA PERMISI!"]} frame={f} at={2} top={180} size={104} color="#ffffff" />
    </AbsoluteFill>
  );
};

const DRAW_LEN = 13;
const drawU = (f: number, p: number) => interpolate(f, [p, p + DRAW_LEN], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.sin) });

const CrayonDrawing: React.FC<{ f: number; k: number; p: number; mood: number }> = ({ f, k, p, mood }) => {
  const c = CRAYONS[k];
  const S = 0.7;
  const restX = TABLE_X[k];
  const restY = FLOOR + 20;
  const H = 420;
  const hopIn = interpolate(f, [p - 10, p], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const back = interpolate(f, [p + DRAW_LEN + 1, p + DRAW_LEN + 9], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const blink = (f + k * 11) % 47 > 44;
  if (hopIn <= 0 || back >= 1) {
    const hop = back >= 1 ? 0 : 0;
    return (
      <g transform={`translate(${restX}, ${restY - hop}) scale(${S})`}>
        <Crayon frame={f + k * 9} color={c.color} dark={c.dark} mood={mood} blink={blink} />
      </g>
    );
  }
  // tip-anchored pose while drawing: crayon upside-ish, tip touching the arc
  let tx: number;
  let ty: number;
  let rot: number;
  const start = arcPt(k, 0);
  const end = arcPt(k, 1);
  if (back > 0) {
    tx = lerp(end[0], restX, back);
    ty = lerp(end[1], restY - S * H, back) - 120 * Math.sin(Math.PI * back);
    rot = lerp(170, 360, back);
  } else if (f < p) {
    tx = lerp(restX, start[0], hopIn);
    ty = lerp(restY - S * H, start[1], hopIn) - 200 * Math.sin(Math.PI * hopIn);
    rot = lerp(0, 190, hopIn);
  } else {
    const u = drawU(f, p);
    [tx, ty] = arcPt(k, u);
    rot = 190 - 20 * u;
  }
  return (
    <g transform={`translate(${tx}, ${ty}) rotate(${rot}) scale(${S * 0.8}) translate(0, ${H})`}>
      <Crayon frame={f + k * 9} color={c.color} dark={c.dark} mood={1} blink={blink} />
    </g>
  );
};

const AskScene: React.FC = () => {
  const f = useCurrentFrame();
  const pops = song.popFrames.map((p) => p - SC[2]); // 45, 60, 75
  const ask = f >= 2 && f < 28;
  const yes = f >= 28 && f < pops[0] - 6;
  const draw = pops.map((p) => drawU(f, p));
  return (
    <AbsoluteFill>
      <Playroom frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Board draw={draw} frame={f} />
        <KidAt cx={210} s={0.8}>
          <KidArm f={f} smile={ask ? 0.6 : 1} hx={ask ? 400 : 390} hy={ask ? 470 : 300 + 25 * Math.sin(f * 0.4)} />
        </KidAt>
        {pops.map((p, k) => (
          <CrayonDrawing key={k} f={f} k={k} p={p} mood={f >= 28 ? 1 : -0.3} />
        ))}
        {ask && <Bubble f={f} at={2} x={500} y={1040} text="TOLONG, BOLEH PINJAM?" color="#ff4f8b" size={46} />}
        {yes && <Bubble f={f} at={28} x={760} y={1150} text="BOLEH!" color="#2f9e44" size={72} />}
        {draw[2] >= 1 &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${ARC.cx + Math.cos(ang) * 280}, ${ARC.cy - 120 + Math.sin(ang) * 110}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["BILANG", "TOLONG DULU!"]} frame={f} at={2} top={180} size={108} color="#ffd36b" />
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
      <Playroom frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Board draw={[1, 1, 1]} frame={f} sun={popIn(f, 10, 12)} />
        {hearts}
        {TABLE_X.map((x, i) => (
          <g key={i} transform={`translate(${x}, ${FLOOR + 20 - 40 * (i % 2 ? bounce(g + 7) : b)}) scale(0.7)`}>
            <Crayon frame={f + i * 9} color={CRAYONS[i].color} dark={CRAYONS[i].dark} mood={1} blink={(f + i * 11) % 45 > 42} />
          </g>
        ))}
        <KidAt cx={210} s={0.8} dy={-60 * b}>
          <KidArm f={f} smile={1} hx={380} hy={300 + 30 * Math.sin(f * 0.4)} />
        </KidAt>
      </svg>
      <Title lines={["BILANG TOLONG,", "HATI SENANG!"]} frame={f} at={4} top={170} size={104} color="#ffd8a8" />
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
        Mau pinjam sesuatu? Bilang
        <br />
        “tolong” dulu, ya!
      </div>
    </AbsoluteFill>
  );
};

export const PleaseShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("bilang-tolong_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <GrabScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <AskScene />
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
