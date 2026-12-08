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


import { Backpack, Clock, EggPlate, Heart, Milk, RiceBowl, Spoon, Tummy } from "./characters";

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


// ---------------- sets ----------------
const INK = "#2d1b69";
const TABLE_Y = 1400;

const Classroom: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="clsw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#9775fa" />
        <stop offset="1" stopColor="#e5dbff" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#clsw)" />
    {/* blackboard */}
    <rect x={230} y={520} width={620} height={300} rx={22} fill="#c08552" stroke={INK} strokeWidth={8} />
    <rect x={252} y={542} width={576} height={256} rx={12} fill="#2b8a3e" />
    <text x={300} y={640} fontFamily={FONT} fontWeight={600} fontSize={72} fill="#ffffff" opacity={0.85}>A B C</text>
    <text x={560} y={740} fontFamily={FONT} fontWeight={600} fontSize={72} fill="#ffffff" opacity={0.85}>1 2 3</text>
    <path d={`M300,700 q40,${-20 + 4 * Math.sin(frame * 0.1)} 90,0 t90,0`} stroke="#fff3bf" strokeWidth={6} fill="none" opacity={0.8} />
    {/* floor */}
    <rect x={0} y={1560} width={1080} height={360} fill="#ffe8cc" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130} y={1560} width={4} height={360} fill="#f5c69c" />
    ))}
  </svg>
);

const Kitchen: React.FC<{ frame: number; glow: number; ring?: number }> = ({ frame, glow, ring = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="kitw" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#ffd8a8" : "#ffec99"} />
        <stop offset="1" stopColor="#fff9db" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#kitw)" />
    {/* wallpaper dots */}
    {Array.from({ length: 40 }).map((_, i) => (
      <circle key={i} cx={(i % 8) * 140 + ((i >> 3) % 2) * 70 + 30} cy={500 + Math.floor(i / 8) * 180} r={10} fill="#ffffff" opacity={0.6} />
    ))}
    {/* window with morning sun */}
    <g transform="translate(90, 540)">
      <rect x={0} y={0} width={300} height={250} rx={24} fill="#a5d8ff" stroke={INK} strokeWidth={10} />
      <circle cx={90} cy={90} r={48} fill="#ffd43b" opacity={0.7 + 0.3 * glow} />
      <g transform={`translate(${(frame * 0.8) % 360 - 60}, 170)`}>
        <ellipse rx={60} ry={24} fill="white" />
        <ellipse cx={-26} cy={-16} rx={32} ry={22} fill="white" />
      </g>
      <rect x={143} y={0} width={14} height={250} fill={INK} />
      <rect x={0} y={118} width={300} height={14} fill={INK} />
    </g>
    <g transform="translate(850, 640)">
      <Clock frame={frame} ring={ring} />
    </g>
    {/* floor */}
    <rect x={0} y={1560} width={1080} height={360} fill="#d0bfff" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130} y={1560} width={4} height={360} fill="#b197fc" />
    ))}
  </svg>
);

const Table: React.FC = () => (
  <g>
    <rect x={120} y={TABLE_Y + 30} width={36} height={190} fill="#c08552" stroke={INK} strokeWidth={6} />
    <rect x={924} y={TABLE_Y + 30} width={36} height={190} fill="#c08552" stroke={INK} strokeWidth={6} />
    <rect x={40} y={TABLE_Y} width={1000} height={44} rx={14} fill="#e8a46c" stroke={INK} strokeWidth={7} />
    <path d={`M60,${TABLE_Y + 44} L1020,${TABLE_Y + 44} L1000,${TABLE_Y + 100} Q980,${TABLE_Y + 110} 960,${TABLE_Y + 100} L120,${TABLE_Y + 100} Q100,${TABLE_Y + 110} 80,${TABLE_Y + 100} Z`} fill="#ff8787" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={90 + i * 120} y={TABLE_Y + 50} width={40} height={44} fill="#ffffff" opacity={0.5} />
    ))}
  </g>
);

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

// ---------------- scenes ----------------
const HungryScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  const rumble = 0.6 + 0.4 * Math.abs(Math.sin(f * 0.08));
  return (
    <AbsoluteFill>
      <Classroom frame={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(330, 1560) scale(${1.15 * enter})`}>
          <Tummy frame={f} mood={-1} full={0.05} rumble={rumble} crying={f > 20} blink={f % 47 > 44} />
        </g>
        <KidAt f={f} x={830} y={1660} smile={-0.6} scale={0.72 * enter} hand={[230, 540]} />
        {/* school desk in front of the kid */}
        <rect x={660} y={1545} width={340} height={40} rx={10} fill="#c08552" stroke={INK} strokeWidth={6} />
        <rect x={690} y={1585} width={28} height={80} fill="#868e96" stroke={INK} strokeWidth={5} />
        <rect x={942} y={1585} width={28} height={80} fill="#868e96" stroke={INK} strokeWidth={5} />
        <QMarks f={f} enter={enter} xs={[700, 850, 1000]} ys={[1200, 1130, 1210]} />
        {f >= 16 && <Bubble f={f} at={16} x={330} y={1060} text="KRUUK..." color="#e8590c" size={64} />}
      </svg>
      <Title lines={["PERUT", "KERONCONGAN?"]} frame={f} at={4} top={190} size={112} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const RushScene: React.FC = () => {
  const f = useCurrentFrame();
  const run = interpolate(f, [12, 70], [0, 1], CLAMP);
  const kx = -220 + run * 1500;
  const ky = 1700 - Math.abs(Math.sin(f * 0.55)) * 40 * (run > 0 && run < 1 ? 1 : 0);
  const sad = f >= 44;
  return (
    <AbsoluteFill>
      <Kitchen frame={f * 6} glow={0.2} ring={f < 44 ? 1 : 0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Table />
        <g transform={`translate(420, ${TABLE_Y + 4}) scale(1.3)`}>
          <RiceBowl frame={f} mood={sad ? -1 : 0.4} crying={sad} shock={f >= 30 && f < 44} blink={f % 45 > 42} />
        </g>
        <g transform={`translate(700, ${TABLE_Y - 14})`}>
          <EggPlate />
        </g>
        <g transform={`translate(900, ${TABLE_Y + 2})`}>
          <Milk />
        </g>
        <g transform={`translate(${kx}, ${ky})`}>
          <g transform="translate(-150,-250) scale(0.7) rotate(-12)">
            <Backpack />
          </g>
          <g transform="rotate(8)">
            <KidAt f={f} x={0} y={0} smile={0.3} scale={0.62} hand={[400, 470]} />
          </g>
        </g>
        {f >= 4 && f < 44 && <Bubble f={f} at={4} x={830} y={850} text="KRING!" color="#e03131" size={58} />}
        {f >= 44 && <Bubble f={f} at={44} x={380} y={1030} text="TUNGGU!" color="#1c7ed6" size={64} />}
      </svg>
      <Title lines={["LUPA", "SARAPAN!"]} frame={f} at={2} top={190} size={120} color="#ffffff" />
    </AbsoluteFill>
  );
};

const KID_X = 770;
const KID_Y = 1600;
const KID_S = 0.85;
const BOWL_X = 440;
const SPOON_BOWL: [number, number] = [455, 1262];
const SPOON_MOUTH: [number, number] = [735, 1298];

const EatScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]);
  const ease = { ...CLAMP, easing: Easing.inOut(Easing.quad) };
  const u =
    f < hits[0] + 3
      ? interpolate(f, [hits[0] - 11, hits[0]], [0, 1], ease)
      : f < hits[1]
        ? interpolate(f, [hits[0] + 3, hits[0] + 8, hits[1] - 6, hits[1]], [1, 0, 0, 1], ease)
        : interpolate(f, [hits[1] + 4, hits[1] + 12], [1, 0], ease);
  const sx = SPOON_BOWL[0] + (SPOON_MOUTH[0] - SPOON_BOWL[0]) * u;
  const sy = SPOON_BOWL[1] + (SPOON_MOUTH[1] - SPOON_BOWL[1]) * u - 60 * Math.sin(Math.PI * u);
  const theta = 103 * u;
  const a = ((37 + theta) * Math.PI) / 180;
  const hw: [number, number] = [sx + 137 * Math.cos(a), sy + 137 * Math.sin(a)];
  const hand: [number, number] = [200 - (hw[0] - KID_X) / KID_S, 620 + (hw[1] - KID_Y) / KID_S];
  const rice = (f < hits[0] && u > 0.02) || (f >= hits[1] - 8 && f < hits[1]);
  const amount = f < hits[0] ? 1 : f < hits[1] ? 0.6 : 0.25;
  const full = interpolate(f, [hits[0], hits[1], hits[2]], [0.1, 0.5, 1], CLAMP);
  const tummyMood = interpolate(f, [hits[0], hits[2]], [-0.6, 1], CLAMP);
  const chew = f >= hits[0] && f < hits[2] ? 0.5 + 0.5 * Math.sin(f * 0.9) : 1;
  const enter = popIn(f, 0, 12);
  return (
    <AbsoluteFill>
      <Kitchen frame={f} glow={0.6} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <KidAt f={f} x={KID_X} y={KID_Y} smile={chew} scale={KID_S * enter} hand={hand} flip />
        <Table />
        <g transform={`translate(190, ${TABLE_Y + 4 - (f >= hits[2] ? 30 * bounce(f + SC[2]) : 0)}) scale(0.8)`}>
          <Tummy frame={f} mood={tummyMood} full={full} rumble={f < hits[0] ? 0.6 : 0} blink={f % 50 > 47} />
        </g>
        <g transform={`translate(${BOWL_X}, ${TABLE_Y + 4}) scale(1.1)`}>
          <RiceBowl frame={f} mood={1} amount={amount} blink={f % 44 > 41} />
        </g>
        <g transform={`translate(${sx}, ${sy}) rotate(${theta})`}>
          <Spoon rice={rice} />
        </g>
        <g transform={`translate(960, ${TABLE_Y + 2}) scale(0.8)`}>
          <Milk level={0.6} />
        </g>
        {f >= hits[0] && f < hits[1] && <Bubble f={f} at={hits[0]} x={880} y={1000} text="NYAM!" color="#e8590c" size={62} />}
        {f >= hits[1] && f < hits[2] && <Bubble f={f} at={hits[1]} x={880} y={1000} text="NYAM!" color="#e8590c" size={62} />}
        {f >= hits[2] && <Bubble f={f} at={hits[2]} x={300} y={1010} text="KENYANG!" color="#2f9e44" size={58} />}
        {f >= hits[2] &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.06;
            return (
              <g key={i} transform={`translate(${190 + Math.cos(ang) * 170}, ${1250 + Math.sin(ang) * 90}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["SARAPAN", "DULU YA!"]} frame={f} at={2} top={180} size={116} color="#ffd36b" />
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
      <g key={i} transform={`translate(${120 + i * 120 + 20 * Math.sin(f * 0.1 + i)}, ${1300 - 420 * t}) scale(${Math.sin(Math.PI * t) * popIn(f, 4 + i * 2, 10)})`}>
        <Heart size={34} color={i % 2 ? "#ff5c8a" : "#ffa94d"} />
      </g>
    );
  });
  return (
    <AbsoluteFill>
      <Kitchen frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {hearts}
        <g transform={`translate(230, ${1640 - 40 * bounce(g + 5)}) scale(0.95)`}>
          <Tummy frame={f} mood={1} full={1} blink={f % 50 > 47} />
        </g>
        <KidAt f={f} x={KID_X + 40} y={1660 - 50 * b} smile={1} scale={0.8} hand={[380, 300 + 30 * Math.sin(f * 0.4)]} flip />
        <g transform={`translate(520, ${1660 - 36 * bounce(g + 10)}) scale(0.8)`}>
          <RiceBowl frame={f} mood={1} amount={0.1} blink={(f + 11) % 50 > 47} />
        </g>
      </svg>
      <Title lines={["AYO", "SARAPAN!"]} frame={f} at={4} top={170} size={120} color="#ffd8a8" />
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
        Sarapan sebelum sekolah,
        <br />
        badan kuat, semangat belajar!
      </div>
    </AbsoluteFill>
  );
};

export const BreakfastShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("sarapan_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <HungryScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <RushScene />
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
