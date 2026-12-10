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


import { ArmPose, Bin, Heart, KidSneezer, TissueBox } from "./characters";
import { Germ } from "../tooth/characters";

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

const mouthY = (s: number) => FLOOR + 40 - 620 * s + 282 * s;

const GERM_COLORS: [string, string][] = [
  ["#8ce99a", "#2b8a3e"],
  ["#b197fc", "#5f3dc4"],
  ["#ffd43b", "#e67700"],
  ["#66d9e8", "#0b7285"],
];

const FlyingGerms: React.FC<{ f: number; n: number; enter: number }> = ({ f, n, enter }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const a = f * 0.05 + (i / n) * Math.PI * 2;
      const r = 300 + 40 * Math.sin(f * 0.1 + i);
      const [c, d] = GERM_COLORS[i % 4];
      return (
        <g key={i} transform={`translate(${540 + Math.cos(a) * r}, ${1050 + Math.sin(a) * 180}) scale(${0.62 * enter}) rotate(${Math.sin(f * 0.2 + i) * 15})`}>
          <Germ frame={f} color={c} dark={d} seed={i * 3} />
        </g>
      );
    })}
  </>
);

// ---------------- scenes ----------------
const SadTissueScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  const BURST = 27;
  const germs = popIn(f, BURST, 10);
  const shake = f >= BURST && f < BURST + 10 ? Math.sin(f * 2.4) * 10 : 0;
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${540 + shake}, ${FLOOR + 20}) scale(${1.55 * enter})`}>
          <TissueBox frame={f} mood={-1} crying={f > BURST + 12} shock={f >= BURST && f < BURST + 12} blink={f % 47 > 44} germs={germs} puff={0.6} />
        </g>
        {f >= BURST && <FlyingGerms f={f} n={6} enter={germs} />}
        {f < BURST && <QMarks f={f} enter={enter} xs={[300, 780]} ys={[1180, 1180]} />}
        {f >= BURST && <Bubble f={f} at={BURST} x={540} y={760} text="HACIH!" color="#e03131" size={80} />}
      </svg>
      <Title lines={["HACIH!", "KUMAN TERBANG?"]} frame={f} at={4} top={180} size={112} color="#ffd8a8" />
    </AbsoluteFill>
  );
};

const SprayScene: React.FC = () => {
  const f = useCurrentFrame();
  const HA = 14;
  const BURST = 29;
  const S = 1.0;
  const cx = 330;
  const tilt = f < HA ? 0 : f < BURST ? interpolate(f, [HA, BURST - 2], [0, -9], CLAMP) : interpolate(f, [BURST, BURST + 5], [8, 0], CLAMP);
  const my = mouthY(S);
  const box = { x: 840, y: FLOOR + 20 };
  const hitAt = BURST + 22;
  const boxGerms = interpolate(f, [hitAt - 4, hitAt + 6], [0, 1], CLAMP);
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${box.x}, ${box.y}) scale(1.05)`}>
          <TissueBox frame={f} mood={f >= hitAt ? -1 : 0.6} shock={f >= hitAt && f < hitAt + 14} crying={f >= hitAt + 14} germs={boxGerms} blink={f % 41 > 38} />
        </g>
        <KidAt cx={cx} s={S} tilt={tilt}>
          <KidSneezer f={f} smile={f < HA ? 0.6 : f < BURST ? -0.2 : 0.1} pose="rest" eyesShut={f >= HA && f < BURST + 8} />
        </KidAt>
        {/* spray of germs from the mouth to the friend */}
        {f >= BURST &&
          Array.from({ length: 8 }).map((_, i) => {
            const u = interpolate(f, [BURST + i * 1.5, hitAt + i * 1.5], [0, 1], CLAMP);
            const tx = box.x - 90 + (i % 4) * 60;
            const ty = box.y - 160 + Math.floor(i / 4) * 60 - 40;
            const x = cx + 40 + (tx - cx - 40) * u;
            const y = my + (ty - my) * u - 160 * Math.sin(Math.PI * u) * ((i % 3) - 1);
            const [c, d] = GERM_COLORS[i % 4];
            const sc = u >= 1 ? 0.36 : 0.3 + 0.2 * u;
            return (
              <g key={i} transform={`translate(${x}, ${y}) scale(${sc})`}>
                <Germ frame={f} color={c} dark={d} seed={i * 5} />
              </g>
            );
          })}
        {f >= BURST && f < BURST + 10 && (
          <g transform={`translate(${cx + 70}, ${my}) scale(${popIn(f, BURST, 6)})`}>
            {[0, 1, 2, 3, 4].map((k) => (
              <circle key={k} cx={30 + k * 22} cy={(k - 2) * 22} r={10} fill="#d0ebff" stroke={INK} strokeWidth={3} />
            ))}
          </g>
        )}
        {f >= HA && f < BURST && <Bubble f={f} at={HA} x={330} y={840} text="HA... HA..." color="#1c7ed6" size={58} />}
        {f >= BURST && f < hitAt && <Bubble f={f} at={BURST} x={330} y={840} text="HACIH!" color="#e03131" size={70} />}
        {f >= hitAt && <Bubble f={f} at={hitAt} x={780} y={1060} text="IH, KENA!" color="#e03131" size={58} />}
      </svg>
      <Title lines={["TIDAK DITUTUP,", "TEMAN KENA!"]} frame={f} at={2} top={190} size={104} color="#ffffff" />
    </AbsoluteFill>
  );
};

const CoverScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]); // 15, 45, 75
  const S = 0.95;
  const cx = 520;
  let pose: ArmPose = "rest";
  if (f >= hits[0] - 9 && f < hits[0] + 16) pose = "elbow";
  else if (f >= hits[1] - 10 && f < hits[1] + 16) pose = "tissue";
  else if (f >= hits[1] + 16) pose = "throw";
  const shut = (f >= hits[0] - 2 && f < hits[0] + 6) || (f >= hits[1] - 2 && f < hits[1] + 6);
  const tilt = shut ? 5 : 0;
  // thrown tissue: from the raised hand to the bin
  const handX = cx - 200 * S + 380 * S;
  const handY = FLOOR + 40 - 620 * S + 250 * S;
  const bin = { x: 900, y: FLOOR + 30 };
  const u = interpolate(f, [hits[2] - 9, hits[2]], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const tx = handX + (bin.x - handX) * u;
  const ty = handY + (bin.y - 200 - handY) * u - 200 * Math.sin(Math.PI * u);
  const lid = f >= hits[2] - 10 && f < hits[2] + 10 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Room frame={f} glow={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${bin.x}, ${bin.y}) scale(0.9)`}>
          <Bin lid={lid} />
        </g>
        <g transform={`translate(150, ${FLOOR + 20}) scale(0.75)`}>
          <TissueBox frame={f} mood={f >= hits[0] ? 1 : 0.4} blink={f % 43 > 40} puff={f >= hits[1] - 10 && f < hits[1] + 30 ? 0.4 : 1} />
        </g>
        <KidAt cx={cx} s={S} tilt={tilt}>
          <KidSneezer f={f} smile={shut ? -0.1 : f >= hits[2] ? 1 : 0.6} pose={pose} eyesShut={shut} />
        </KidAt>
        {f >= hits[1] + 16 && u < 1 && (
          <g transform={`translate(${tx}, ${ty}) rotate(${u * 400}) scale(0.55)`}>
            <path d="M-50,0 C-50,-30 -10,-34 0,-20 C14,-36 52,-26 50,0 C60,30 30,50 0,46 C-36,50 -60,30 -50,0 Z" fill="#ffffff" stroke={INK} strokeWidth={8} />
          </g>
        )}
        {f >= hits[0] && f < hits[1] - 10 && <Bubble f={f} at={hits[0]} x={820} y={900} text="SIKU!" color="#e8590c" size={70} />}
        {f >= hits[1] && f < hits[2] && <Bubble f={f} at={hits[1]} x={820} y={900} text="TISU!" color="#1c7ed6" size={70} />}
        {f >= hits[2] && <Bubble f={f} at={hits[2]} x={760} y={900} text="BUANG!" color="#2f9e44" size={70} />}
        {f >= hits[2] &&
          [0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2 + f * 0.08;
            return (
              <g key={i} transform={`translate(${bin.x + Math.cos(ang) * 120}, ${bin.y - 120 + Math.sin(ang) * 60}) scale(${0.6 + 0.4 * Math.sin(f * 0.3 + i)})`}>
                <Sparkle size={24} color="#fff36b" />
              </g>
            );
          })}
      </svg>
      <Title lines={["TUTUP PAKAI", "SIKU ATAU TISU!"]} frame={f} at={2} top={180} size={98} color="#ffd36b" />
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
        <g transform={`translate(800, ${FLOOR + 20 - 50 * b}) scale(1.05)`}>
          <TissueBox frame={f} mood={1} blink={f % 45 > 42} />
        </g>
        <KidAt cx={360} s={0.95} dy={-60 * b}>
          <KidSneezer f={f} smile={1} pose="wave" waveY={30 * Math.sin(f * 0.4)} />
        </KidAt>
      </svg>
      <Title lines={["TUTUP MULUT", "WAKTU BERSIN!"]} frame={f} at={4} top={170} size={112} color="#ffd8a8" />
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
        Bersin atau batuk? Tutup pakai siku
        <br />
        atau tisu, lalu cuci tangan ya!
      </div>
    </AbsoluteFill>
  );
};

export const SneezeShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("tutup-bersin_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadTissueScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <SprayScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <CoverScene />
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
