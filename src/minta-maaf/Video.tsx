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
import { Ball, BlockTower, Heart, KidArm, Piece, pieceSeat } from "./characters";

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

const Room: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="roomw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#ffd6e7" : "#c5f6fa"} />
        <stop offset="1" stopColor={glow > 0.5 ? "#fff0f6" : "#e3fafc"} />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#roomw)" />
    {/* wallpaper dots */}
    {Array.from({ length: 30 }).map((_, i) => (
      <circle key={i} cx={(i % 6) * 190 + 60 + (Math.floor(i / 6) % 2) * 95} cy={560 + Math.floor(i / 6) * 190} r={14} fill="#ffffff" opacity={0.45} />
    ))}
    {/* window */}
    <g transform="translate(90, 600)">
      <rect x={0} y={0} width={300} height={300} rx={24} fill="#a5d8ff" stroke={INK} strokeWidth={10} />
      <circle cx={210} cy={90} r={46} fill="#ffd43b" />
      <g transform={`translate(${((frame * 0.8) % 400) - 60}, 190)`}>
        <ellipse rx={60} ry={22} fill="white" />
        <ellipse cx={-24} cy={-16} rx={30} ry={20} fill="white" />
      </g>
      <rect x={144} y={0} width={12} height={300} fill="#ffffff" stroke={INK} strokeWidth={4} />
      <rect x={0} y={144} width={300} height={12} fill="#ffffff" stroke={INK} strokeWidth={4} />
    </g>
    {/* shelf with a plant */}
    <g transform="translate(700, 760)">
      <rect x={0} y={0} width={280} height={22} rx={8} fill="#c08552" stroke={INK} strokeWidth={6} />
      <path d="M60,0 L70,-70 L130,-70 L140,0 Z" fill="#ff8787" stroke={INK} strokeWidth={6} />
      <circle cx={80} cy={-100} r={34} fill="#51cf66" stroke={INK} strokeWidth={6} />
      <circle cx={120} cy={-110} r={30} fill="#40c057" stroke={INK} strokeWidth={6} />
      <rect x={180} y={-80} width={60} height={80} rx={10} fill="#ffd43b" stroke={INK} strokeWidth={6} />
    </g>
    {/* floor */}
    <rect x={0} y={FLOOR} width={1080} height={360} fill="#ffe8cc" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130} y={FLOOR} width={4} height={360} fill="#ffc078" />
    ))}
    <rect x={0} y={FLOOR - 8} width={1080} height={14} fill="#e8a46c" />
  </svg>
);

// kid placement: bottom of her 400x620 box sits at (cx, FLOOR+40)
const KidAt: React.FC<{ cx: number; s: number; tilt?: number; dy?: number; children: React.ReactNode }> = ({ cx, s, tilt = 0, dy = 0, children }) => (
  <g transform={`translate(${cx - 200 * s}, ${FLOOR + 40 - 620 * s + dy}) scale(${s}) rotate(${tilt}, 200, 620)`}>{children}</g>
);


const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Kid-local coords for a world point, clamped to what her arm can reach. */
const reach = (cx: number, s: number, wx: number, wy: number) => ({
  hx: Math.max(200, Math.min(520, (wx - (cx - 200 * s)) / s)),
  hy: Math.max(150, Math.min(600, (wy - (FLOOR + 40 - 620 * s)) / s)),
});

const PieceAt: React.FC<{ kind: number; x: number; y: number; s: number; rot?: number }> = ({ kind, x, y, s, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${s}) rotate(${rot})`}>
    <Piece kind={kind} />
  </g>
);

// ---------------- scenes ----------------
const SadTowerScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  const LAND = 27;
  const S = 1.3;
  const tx = 560;
  const u = interpolate(f, [10, LAND], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const roofX = lerp(tx - 40, 220, u);
  const roofY = lerp(FLOOR + 20 - S * 200, FLOOR + 50, u) - 160 * Math.sin(Math.PI * u) * 0.6;
  const shake = f >= LAND && f < LAND + 8 ? Math.sin(f * 2.4) * 8 : 0;
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <PieceAt kind={0} x={380} y={FLOOR + 40} s={0.95 * enter} rot={-10} />
        <PieceAt kind={1} x={840} y={FLOOR + 40} s={0.95 * enter} rot={18} />
        <g transform={`translate(${tx + shake}, ${FLOOR + 20}) scale(${S * enter})`}>
          <BlockTower frame={f} mood={-1} stack={0} crying={f > LAND + 10} shock={f >= LAND && f <= LAND + 10} blink={f % 47 > 44} />
        </g>
        <PieceAt kind={2} x={roofX} y={roofY} s={0.95 * enter} rot={lerp(0, -25, u)} />
        {f >= LAND && <Bubble f={f} at={LAND} x={560} y={1060} text="BRUK!" color="#e03131" size={70} />}
        <QMarks f={f} enter={enter} xs={[180, 900]} ys={[1180, 1150]} />
      </svg>
      <Title lines={["MENARA ROBOH!", "KOK BISA?"]} frame={f} at={4} top={180} size={112} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const KnockScene: React.FC = () => {
  const f = useCurrentFrame();
  const ROLL = 12;
  const HIT = 36;
  const S = 0.95;
  const tx = 790;
  const cx = 260 + interpolate(f, [0, 10], [-300, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const ballR = 48;
  const ballX =
    f < ROLL
      ? 430
      : f < HIT
        ? interpolate(f, [ROLL, HIT], [430, tx - 130 * S - ballR], { ...CLAMP, easing: Easing.in(Easing.quad) })
        : interpolate(f, [HIT, HIT + 14], [tx - 130 * S - ballR, 500], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const ballY = FLOOR + 40 - ballR - (f >= HIT ? 60 * Math.sin(Math.PI * interpolate(f, [HIT, HIT + 14], [0, 1], CLAMP)) : 0);
  const spin = (ballX - 430) * 1.2;
  const fall = interpolate(f, [HIT, HIT + 18], [0, 1], { ...CLAMP, easing: Easing.in(Easing.quad) });
  const landing = [
    { x: 640, y: FLOOR + 50, rot: -8 },
    { x: 990, y: FLOOR + 40, rot: 20 },
    { x: 880, y: FLOOR + 60, rot: -30 },
  ];
  const oops = f >= HIT + 4;
  const hand = f < ROLL + 4 ? { hx: 380, hy: 560 } : { hx: 340, hy: 600 };
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${tx}, ${FLOOR + 20}) scale(${S})`}>
          <BlockTower
            frame={f}
            mood={f < HIT ? 0.8 : -1}
            stack={f < HIT ? 3 : 0}
            wobble={f >= HIT - 4 && f < HIT ? 3 : 0}
            shock={f >= HIT && f < HIT + 30}
            crying={f >= HIT + 30}
            blink={f % 41 > 38}
          />
        </g>
        {f >= HIT &&
          [0, 1, 2].map((k) => {
            const sx = tx;
            const sy = FLOOR + 20 + S * pieceSeat(k);
            const L = landing[k];
            const uk = Math.min(1, fall * (1 + k * 0.15));
            return (
              <PieceAt
                key={k}
                kind={k}
                x={lerp(sx, L.x, uk)}
                y={lerp(sy, L.y, uk) - (120 + 60 * k) * Math.sin(Math.PI * uk)}
                s={S}
                rot={lerp(0, L.rot + (k === 1 ? 360 : 0), uk)}
              />
            );
          })}
        <KidAt cx={cx} s={S} tilt={oops ? -4 : 0}>
          <KidArm f={f} smile={oops ? -0.3 : 0.9} oops={oops} hx={hand.hx} hy={hand.hy} />
        </KidAt>
        <g transform={`translate(${ballX}, ${ballY}) scale(${ballR / 60})`}>
          <Ball spin={spin} />
        </g>
        {f >= 6 && f < HIT && <Bubble f={f} at={6} x={300} y={880} text="AYO MAIN!" color="#1c7ed6" size={58} />}
        {f >= HIT + 4 && <Bubble f={f} at={HIT + 4} x={300} y={880} text="UPS!" color="#e03131" size={80} />}
      </svg>
      <Title lines={["UPS! TIDAK", "SENGAJA..."]} frame={f} at={2} top={190} size={104} color="#ffffff" />
    </AbsoluteFill>
  );
};

const FixScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]); // 27, 51, 75
  const S = 0.95;
  const cx = 280;
  const tx = 780;
  const TS = 1.0;
  const spots = [
    { x: 500, y: FLOOR + 70, s: 0.5 },
    { x: 580, y: FLOOR + 80, s: 0.5 },
    { x: 655, y: FLOOR + 90, s: 0.5 },
  ];
  const placed = hits.filter((h) => f >= h).length;
  const sorry = f >= 3 && f < hits[0] - 8;
  const mood = f < 20 ? -0.7 : [0, 0.4, 0.7, 1][placed];
  let hand = { hx: 330, hy: 600 };
  const pieces = [0, 1, 2].map((k) => {
    const h = hits[k];
    const u = interpolate(f, [h - 12, h], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
    const sp = spots[k];
    const x = lerp(sp.x, tx, u);
    const y = lerp(sp.y, FLOOR + 20 + TS * pieceSeat(k), u) - 180 * Math.sin(Math.PI * u);
    if (f >= h - 14 && f < h + 2) hand = reach(cx, S, x, y);
    return { k, x, y, s: lerp(sp.s, TS, u), flying: f < h, u };
  });
  if (sorry) hand = { hx: 250, hy: 470 };
  if (f >= hits[2] + 4) hand = { hx: 380, hy: 300 + 25 * Math.sin(f * 0.4) };
  const lid = placed === 3;
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${tx}, ${FLOOR + 20}) scale(${TS})`}>
          <BlockTower frame={f} mood={mood} stack={placed} crying={f < 16} blink={f % 43 > 40} />
        </g>
        <KidAt cx={cx} s={S} tilt={sorry ? 6 : 0}>
          <KidArm f={f} smile={sorry ? 0.2 : 0.9} hx={hand.hx} hy={hand.hy} blink={sorry ? f % 20 > 16 : undefined} />
        </KidAt>
        {pieces.filter((p) => p.flying).map((p) => (
          <PieceAt key={p.k} kind={p.k} x={p.x} y={p.y} s={p.s} rot={p.u > 0 ? 0 : [-12, 10, -20][p.k]} />
        ))}
        {sorry && <Bubble f={f} at={3} x={330} y={880} text="MAAF YA!" color="#ff4f8b" size={74} />}
        {hits.map((h, k) =>
          f >= h && (k === 2 || f < hits[k + 1]) ? (
            <Bubble key={k} f={f} at={h} x={760} y={840} text={["SATU!", "DUA!", "TIGA!"][k]} color={["#e03131", "#2f9e44", "#e8590c"][k]} size={62} />
          ) : null,
        )}
        {lid &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${tx + Math.cos(ang) * 200}, ${1150 + Math.sin(ang) * 120}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["BILANG MAAF,", "BANTU SUSUN!"]} frame={f} at={2} top={180} size={100} color="#ffd36b" />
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
      <Room frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {hearts}
        <g transform={`translate(780, ${FLOOR + 20 - 40 * b}) scale(0.95)`}>
          <BlockTower frame={f} mood={1} stack={3} blink={f % 45 > 42} />
        </g>
        <KidAt cx={320} s={0.95} dy={-60 * b}>
          <KidArm f={f} smile={1} hx={380} hy={300 + 30 * Math.sin(f * 0.4)} />
        </KidAt>
      </svg>
      <Title lines={["BERANI BILANG", "MAAF!"]} frame={f} at={4} top={170} size={112} color="#ffd8a8" />
      <div
        style={{
          position: "absolute",
          top: 450,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 46,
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
        Berbuat salah? Bilang maaf,
        <br />
        lalu bantu memperbaiki, ya!
      </div>
    </AbsoluteFill>
  );
};

export const SorryShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("minta-maaf_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadTowerScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <KnockScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <FixScene />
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
