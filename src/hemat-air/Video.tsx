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
import { Drop, Faucet, Heart, Knob, SPOUT, Sprout } from "./characters";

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

const KidAt: React.FC<{ f: number; x: number; y: number; smile: number; hand?: [number, number]; enter?: number; scale?: number; flip?: boolean }> = ({
  f,
  x,
  y,
  smile,
  hand,
  enter = 1,
  scale = 0.6,
  flip = false,
}) => {
  const [hx, hy] = hand ?? [370, 560];
  return (
    <g transform={`translate(${x}, ${y}) scale(${(flip ? -1 : 1) * scale * enter}, ${scale * enter}) translate(-200,-620)`}>
      <Kid frame={f} smile={smile} blink={f % 52 > 48} />
      <path d={`M288,450 Q${(288 + hx) / 2 + 40},${(450 + hy) / 2 - 20} ${hx},${hy}`} stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
    </g>
  );
};


// ---------------- bathroom ----------------
const INK = "#2d1b69";
const COUNTER_Y = 1390;
const FX = 250;
const FS = 1.4;
const SX = FX + SPOUT[0] * FS; // 502
const SY = COUNTER_Y + SPOUT[1] * FS; // 1040
const RIM_Y = 1300;
const BASIN_W = 130;
const KNOB_X = 710;
const KID_X = 920;
const KID_Y = 1640;
const KID_S = 0.8;
// kid's (flipped) hand on the right tip of the knob, in kid-box coordinates
const KID_HAND: [number, number] = [200 + (KID_X - 775) / KID_S, 620 + (COUNTER_Y - 58 - KID_Y) / KID_S];

const Room: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="bgwall" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#c3fae8" : "#a5b4fc"} />
        <stop offset="1" stopColor="#f1f8ff" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#bgwall)" />
    {/* tiles */}
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={`v${i}`} x={i * 100 - 10} y={480} width={5} height={1080} fill="#ffffff" opacity={0.55} />
    ))}
    {Array.from({ length: 11 }).map((_, i) => (
      <rect key={`h${i}`} x={0} y={480 + i * 100} width={1080} height={5} fill="#ffffff" opacity={0.55} />
    ))}
    {/* window */}
    <g transform="translate(700, 560)">
      <rect x={0} y={0} width={280} height={240} rx={24} fill={glow > 0.5 ? "#74c0fc" : "#91a7ff"} stroke={INK} strokeWidth={10} />
      <circle cx={200} cy={80} r={40} fill="#ffe066" opacity={0.5 + 0.5 * glow} />
      <g transform={`translate(${(frame * 0.8) % 340 - 60}, 150)`}>
        <ellipse rx={60} ry={24} fill="white" />
        <ellipse cx={-26} cy={-16} rx={32} ry={22} fill="white" />
      </g>
      <rect x={133} y={0} width={14} height={240} fill={INK} />
      <rect x={0} y={113} width={280} height={14} fill={INK} />
    </g>
    {/* towel */}
    <g transform="translate(40, 640)">
      <rect x={0} y={-10} width={200} height={16} rx={8} fill="#adb5bd" stroke={INK} strokeWidth={5} />
      <path d="M30,0 L170,0 L170,170 Q100,190 30,170 Z" fill="#ffa8c5" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={30} y={130} width={140} height={14} fill="#ffffff" opacity={0.7} />
    </g>
    {/* floor */}
    <rect x={0} y={1560} width={1080} height={360} fill="#e9ecef" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130} y={1560} width={4} height={360} fill="#ced4da" />
    ))}
  </svg>
);

/** Counter, cabinet and vessel basin. `level` 0..1 = water in basin. */
const Counter: React.FC<{ level?: number; frame: number }> = ({ level = 0, frame }) => (
  <g>
    <rect x={240} y={COUNTER_Y + 20} width={520} height={230} rx={14} fill="#ffd8a8" stroke={INK} strokeWidth={7} />
    <line x1={500} y1={COUNTER_Y + 30} x2={500} y2={COUNTER_Y + 240} stroke={INK} strokeWidth={6} />
    <circle cx={470} cy={COUNTER_Y + 130} r={10} fill={INK} />
    <circle cx={530} cy={COUNTER_Y + 130} r={10} fill={INK} />
    <rect x={60} y={COUNTER_Y - 8} width={800} height={34} rx={14} fill="#ffffff" stroke={INK} strokeWidth={7} />
    {/* basin */}
    <path d={`M${SX - BASIN_W},${RIM_Y} Q${SX - BASIN_W + 10},${COUNTER_Y - 6} ${SX},${COUNTER_Y - 6} Q${SX + BASIN_W - 10},${COUNTER_Y - 6} ${SX + BASIN_W},${RIM_Y} Z`} fill="#ffffff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={SX} cy={RIM_Y} rx={BASIN_W} ry={22} fill="#dbe4ff" stroke={INK} strokeWidth={7} />
    {level > 0 && (
      <ellipse cx={SX} cy={RIM_Y + 8 * (1 - level)} rx={(BASIN_W - 12) * (0.6 + 0.4 * level)} ry={16 * (0.6 + 0.4 * level)} fill="#74c0fc" opacity={0.9}>
      </ellipse>
    )}
    {level > 0.9 &&
      [0, 1, 2].map((k) => {
        const t = ((frame + k * 7) % 20) / 20;
        return <circle key={k} cx={SX - 60 + k * 60} cy={RIM_Y - 10 - 14 * Math.sin(Math.PI * t)} r={7} fill="#e7f5ff" opacity={1 - t} />;
      })}
  </g>
);

/** Water stream from the spout down to the rim. */
const Stream: React.FC<{ flow: number; frame: number }> = ({ flow, frame }) => {
  if (flow <= 0.02) return null;
  const w = 36 * flow;
  return (
    <g>
      <rect x={SX - w / 2} y={SY} width={w} height={RIM_Y - SY} rx={w / 2} fill="#74c0fc" stroke="#1c7ed6" strokeWidth={3} />
      {[0, 1, 2, 3].map((k) => {
        const y = SY + (((frame * 14 + k * 65) % (RIM_Y - SY)));
        return <rect key={k} x={SX - w / 4} y={y} width={w / 6} height={36} rx={4} fill="#e7f5ff" opacity={0.9} />;
      })}
      {[0, 1, 2, 3, 4].map((k) => {
        const t = ((frame + k * 5) % 12) / 12;
        const dir = k % 2 ? 1 : -1;
        return <circle key={`s${k}`} cx={SX + dir * (20 + 60 * t) * flow} cy={RIM_Y - 10 - 50 * Math.sin(Math.PI * t)} r={8 * flow} fill="#a5d8ff" stroke="#1c7ed6" strokeWidth={2} />;
      })}
    </g>
  );
};

/** Overflow spilling down both sides of the basin and off the counter. */
const Spill: React.FC<{ amt: number; frame: number }> = ({ amt, frame }) => {
  if (amt <= 0) return null;
  const len = 260 * amt;
  return (
    <g opacity={0.95}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${SX + s * BASIN_W},${RIM_Y} Q${SX + s * (BASIN_W + 30)},${RIM_Y + 40} ${SX + s * (BASIN_W + 40)},${COUNTER_Y - 6}`} stroke="#74c0fc" strokeWidth={18} fill="none" strokeLinecap="round" />
          <rect x={SX + s * (BASIN_W + 40) - 30} y={COUNTER_Y - 14} width={60 + 60 * amt} height={14} rx={7} fill="#74c0fc" transform={s < 0 ? `translate(${-60 * amt},0)` : undefined} />
        </g>
      ))}
      {/* waterfall off the counter edge on the right */}
      <rect x={840} y={COUNTER_Y + 10} width={18} height={len} rx={9} fill="#74c0fc" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={849 + 10 * Math.sin(frame * 0.5 + k)} cy={COUNTER_Y + 10 + ((frame * 10 + k * 40) % Math.max(1, len))} r={9} fill="#a5d8ff" />
      ))}
      <ellipse cx={850} cy={COUNTER_Y + 30 + 260} rx={140 * amt} ry={22 * amt} fill="#a5d8ff" stroke="#1c7ed6" strokeWidth={3} />
    </g>
  );
};

const FaucetAt: React.FC<{ f: number; mood: number; crying?: boolean; shock?: boolean; enter?: number; hop?: number; squash?: number }> = ({
  f,
  mood,
  crying,
  shock,
  enter = 1,
  hop = 0,
  squash = 0,
}) => (
  <g transform={`translate(${FX}, ${COUNTER_Y - 8 - hop}) scale(${FS * enter})`}>
    <Faucet frame={f} mood={mood} crying={crying} shock={shock} blink={f % 49 > 45} squash={squash} />
  </g>
);

const QMarks: React.FC<{ f: number; enter: number }> = ({ f, enter }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 20) % 60) / 60;
      return (
        <text key={i} x={[560, 740, 920][i]} y={[1000, 920, 1060][i] - 60 * t} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={100} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={Math.sin(Math.PI * t) * enter}>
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
  // a slow drip every beat (15 frames), first at frame 18
  const drips = [0, 1, 2, 3, 4, 5].map((k) => {
    const start = 18 + k * 15;
    const t = (f - start) / 12;
    if (t < 0 || t > 1.6) return null;
    if (t <= 1) return <circle key={k} cx={SX} cy={SY + 10 + (RIM_Y - SY - 10) * t * t} r={12} fill="#74c0fc" stroke="#1c7ed6" strokeWidth={3} />;
    const r = (t - 1) / 0.6;
    return <ellipse key={k} cx={SX} cy={RIM_Y} rx={20 + 60 * r} ry={6 + 10 * r} fill="none" stroke="#1c7ed6" strokeWidth={4} opacity={1 - r} />;
  });
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <QMarks f={f} enter={enter} />
        <g transform={`translate(130, 1600) scale(${0.95 * enter})`}>
          <Sprout perk={0.1} frame={f} />
        </g>
        <Counter frame={f} level={0.3} />
        <g transform={`translate(${KNOB_X}, ${COUNTER_Y - 8})`}>
          <Knob turn={10} />
        </g>
        <FaucetAt f={f} mood={-1} crying enter={enter} />
        {drips}
        {f >= 30 && <Bubble f={f} at={30} x={760} y={760} text="TES... TES..." color="#1c7ed6" size={60} />}
      </svg>
      <Title lines={["KOK KERAN", "MENANGIS?"]} frame={f} at={4} top={190} size={120} color="#a5d8ff" />
    </AbsoluteFill>
  );
};

const SplashScene: React.FC = () => {
  const f = useCurrentFrame();
  const leave = interpolate(f, [40, 70], [0, 1], CLAMP);
  const hopY = f >= 40 && f < 70 ? Math.abs(Math.sin((f - 40) * 0.32)) * 120 : 0;
  const bx = 870 + leave * 420;
  const level = interpolate(f, [0, 30], [0.5, 1], CLAMP);
  const spill = interpolate(f, [26, 70], [0, 1], CLAMP);
  const runners = [0, 1, 2].map((k) => {
    const st = 34 + k * 10;
    const t = interpolate(f, [st, st + 26], [0, 1], CLAMP);
    if (f < st) return null;
    const dir = 1;
    const x = SX + 40 + (180 + 80 * k) * t;
    const y = RIM_Y - 10 - 160 * Math.sin(Math.PI * Math.min(t, 1)) + 300 * Math.max(0, t - 0.5) ** 2;
    return (
      <g key={k} transform={`translate(${x}, ${y}) scale(0.75) rotate(${dir * 20 * Math.sin(f * 0.5)})`}>
        <Drop frame={f} mood={-0.8} shock blink={false} />
      </g>
    );
  });
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Counter frame={f} level={level} />
        <g transform={`translate(${KNOB_X}, ${COUNTER_Y - 8})`}>
          <Knob turn={90} />
        </g>
        <Stream flow={1} frame={f} />
        <Spill amt={spill} frame={f} />
        <FaucetAt f={f} mood={-0.6} shock={f >= 40} squash={0.5 + 0.5 * Math.sin(f * 0.6)} />
        {runners}
        <g transform={`translate(${bx}, ${1640 - hopY}) scale(1.5) rotate(${f < 40 ? 4 * Math.sin(f * 0.5) : 10})`}>
          <Bunny frame={f} mood={1} blink={f % 40 > 37} />
        </g>
        {f >= 8 && f < 40 && <Bubble f={f} at={8} x={830} y={1120} text="CIPRAT!" color="#1c7ed6" size={58} />}
        {f >= 42 && <Bubble f={f} at={42} x={830} y={1150} text="DADAAH!" color="#e8590c" size={58} />}
        {f >= 50 && <Bubble f={f} at={50} x={290} y={790} text="TOLONG!" color="#e03131" size={64} />}
      </svg>
      <Title lines={["AIR TERBUANG", "PERCUMA!"]} frame={f} at={2} top={190} size={112} color="#ffffff" />
    </AbsoluteFill>
  );
};

const CloseScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]);
  const turn = interpolate(f, [hits[0] - 6, hits[0]], [90, 0], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const flow = interpolate(f, [hits[0] - 2, hits[0] + 6], [1, 0], CLAMP);
  const enter = popIn(f, 0, 12);
  const reach = interpolate(f, [4, hits[0] - 6], [0, 1], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const rest: [number, number] = [330, 560];
  const hand: [number, number] = [rest[0] + (KID_HAND[0] - rest[0]) * reach, rest[1] + (KID_HAND[1] - rest[1]) * reach];
  const happy = interpolate(f, [hits[1] - 4, hits[1] + 4], [-0.4, 1], CLAMP);
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0.6} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Counter frame={f} level={0.7} />
        <g transform={`translate(${KNOB_X}, ${COUNTER_Y - 8})`}>
          <Knob turn={turn} />
        </g>
        <Stream flow={flow} frame={f} />
        <FaucetAt f={f} mood={happy} hop={f >= hits[1] ? 24 * bounce(f + SC[2]) : 0} />
        <KidAt f={f} x={KID_X} y={KID_Y} smile={1} scale={KID_S * enter} hand={hand} flip />
        {f >= hits[0] && f < hits[0] + 14 && (
          <g opacity={1 - (f - hits[0]) / 14}>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${KNOB_X + Math.cos(i * 1.57) * (40 + 6 * (f - hits[0]))}, ${COUNTER_Y - 66 + Math.sin(i * 1.57) * (40 + 6 * (f - hits[0]))})`}>
                <Sparkle size={22} color="#fff36b" />
              </g>
            ))}
          </g>
        )}
        {f >= hits[0] && <Bubble f={f} at={hits[0]} x={800} y={1060} text="KLIK!" color="#e8590c" size={64} />}
        {f >= hits[1] && <Bubble f={f} at={hits[1]} x={330} y={740} text="MAKASIH!" color="#2f9e44" size={62} />}
        {f >= hits[2] &&
          [0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2 + f * 0.06;
            return (
              <g key={i} transform={`translate(${FX + Math.cos(a) * 200}, ${1100 + Math.sin(a) * 120}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={26} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["SELESAI PAKAI,", "TUTUP YA!"]} frame={f} at={2} top={180} size={108} color="#ffd36b" />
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
      <g key={i} transform={`translate(${120 + i * 120 + 20 * Math.sin(f * 0.1 + i)}, ${1200 - 420 * t}) scale(${Math.sin(Math.PI * t) * popIn(f, 4 + i * 2, 10)})`}>
        <Heart size={34} color={i % 2 ? "#ff5c8a" : "#74c0fc"} />
      </g>
    );
  });
  return (
    <AbsoluteFill>
      <Room frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {hearts}
        <g transform={`translate(130, 1600) scale(0.95)`}>
          <Sprout perk={interpolate(f, [0, 20], [0.4, 1], CLAMP)} frame={f} />
        </g>
        <Counter frame={f} level={0.5} />
        <g transform={`translate(${KNOB_X}, ${COUNTER_Y - 8})`}>
          <Knob turn={0} />
        </g>
        {[-1, 0, 1].map((k) => (
          <g key={k} transform={`translate(${SX + k * 70}, ${RIM_Y + 4 - 40 * bounce(g + 5 * (k + 1))}) scale(0.62)`}>
            <Drop frame={f + k * 7} mood={1} blink={(f + k * 11) % 50 > 47} />
          </g>
        ))}
        <FaucetAt f={f} mood={1} hop={30 * b} />
        <KidAt f={f} x={KID_X} y={KID_Y - 50 * b} smile={1} scale={KID_S} hand={[380, 300 + 30 * Math.sin(f * 0.4)]} flip />
      </svg>
      <Title lines={["AYO", "HEMAT AIR!"]} frame={f} at={4} top={170} size={120} color="#a5d8ff" />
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
        Matikan keran setelah dipakai,
        <br />
        air tetap terjaga!
      </div>
    </AbsoluteFill>
  );
};

export const SaveWaterShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("hemat_air_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <SplashScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <CloseScene />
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
