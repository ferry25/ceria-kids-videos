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

import { PedLight, Bunny, Car, Grownup } from "./characters";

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


// ---------------- street ----------------
const CURB_FAR = 1080;
const CURB_NEAR = 1420;
const FAR_Y = 1065;
const NEAR_Y = 1500;
const zebraX = (y: number): [number, number] => {
  const p = (y - CURB_FAR) / (CURB_NEAR - CURB_FAR);
  return [360 - 60 * p, 720 + 60 * p];
};

const Street: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="mysky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={glow > 0.5 ? "#4dabf7" : "#91a7ff"} />
        <stop offset="1" stopColor="#e7f5ff" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#mysky)" />
    <circle cx={140} cy={600} r={70} fill="#ffe066" opacity={0.6 + 0.4 * glow} />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${((frame * 0.7 + i * 560) % 1300) - 150}, ${560 + i * 100})`}>
        <ellipse rx={110} ry={44} fill="white" />
        <ellipse cx={-50} cy={-28} rx={60} ry={40} fill="white" />
        <ellipse cx={40} cy={-34} rx={70} ry={46} fill="white" />
      </g>
    ))}
    {/* houses & shops */}
    {[
      [0, 760, 210, "#ffa8a8"],
      [200, 820, 180, "#ffd8a8"],
      [370, 740, 230, "#b2f2bb"],
      [590, 800, 200, "#a5d8ff"],
      [780, 720, 300, "#d0bfff"],
    ].map(([x, y, w, c], i) => (
      <g key={i}>
        <rect x={x as number} y={y as number} width={w as number} height={960 - (y as number)} fill={c as string} stroke="#00000018" strokeWidth={4} />
        {[0, 1].map((r) =>
          [0, 1, 2].map((k) =>
            (x as number) + 30 + k * 60 < (x as number) + (w as number) - 40 ? (
              <rect key={`${r}${k}`} x={(x as number) + 30 + k * 60} y={(y as number) + 30 + r * 70} width={36} height={40} rx={6} fill="#fff9db" opacity={0.85} />
            ) : null,
          ),
        )}
      </g>
    ))}
    {/* far sidewalk */}
    <rect x={0} y={950} width={1080} height={CURB_FAR - 950} fill="#e9ecef" />
    <rect x={0} y={CURB_FAR - 14} width={1080} height={14} fill="#adb5bd" />
    {/* road */}
    <rect x={0} y={CURB_FAR} width={1080} height={CURB_NEAR - CURB_FAR} fill="#495057" />
    {Array.from({ length: 6 }).map((_, i) => {
      const x = i * 200 - 40;
      return x + 110 < 270 || x > 830 ? <rect key={i} x={x} y={1242} width={110} height={14} rx={7} fill="#ffd43b" /> : null;
    })}
    {/* zebra cross */}
    {Array.from({ length: 5 }).map((_, i) => {
      const y0 = CURB_FAR + 22 + i * 64;
      const y1 = y0 + 38;
      const [a0, b0] = zebraX(y0);
      const [a1, b1] = zebraX(y1);
      return <path key={i} d={`M${a0},${y0} L${b0},${y0} L${b1},${y1} L${a1},${y1} Z`} fill="#f8f9fa" />;
    })}
    {/* near sidewalk */}
    <rect x={0} y={CURB_NEAR} width={1080} height={1920 - CURB_NEAR} fill="#dee2e6" />
    <rect x={0} y={CURB_NEAR} width={1080} height={20} fill="#adb5bd" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130} y={CURB_NEAR + 20} width={4} height={480} fill="#ced4da" />
    ))}
  </svg>
);

const SadScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  return (
    <AbsoluteFill>
      <Street frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540, 1470) scale(${1.85 * enter}) rotate(${2.5 * Math.sin(f * 0.12)})`}>
          <PedLight frame={f} state="red" mood={-1} crying blink={f % 45 > 41} />
        </g>
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 20) % 60) / 60;
          return (
            <text key={i} x={[230, 850, 800][i]} y={[900, 860, 1150][i] - 60 * t} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={110} fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={Math.sin(Math.PI * t) * enter}>
              ?
            </text>
          );
        })}
      </svg>
      <Title lines={["LAMPU MERAH", "BILANG APA?"]} frame={f} at={4} top={190} size={120} color="#ff8787" />
    </AbsoluteFill>
  );
};

const INK = "#2d1b69";

const DashScene: React.FC = () => {
  const f = useCurrentFrame();
  const hopP = interpolate(f, [6, 30], [0, 1], CLAMP);
  const backP = interpolate(f, [66, 80], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const shock = f >= 30 && f < 70;
  let by = interpolate(hopP, [0, 1], [NEAR_Y + 10, 1300]);
  by = interpolate(backP, [0, 1], [by, NEAR_Y + 10]);
  const hopping = (f >= 6 && f < 30) || (f >= 66 && f < 80);
  const hy = hopping ? 70 * Math.abs(Math.sin(((f - 6) / 6) * Math.PI)) : 0;
  const shake = shock ? 6 * Math.sin(f * 2.2) : 0;
  const carX = interpolate(f, [0, 26, 42], [-320, 380, 540], { ...CLAMP, easing: Easing.out(Easing.quad) });
  const moving = f < 42 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Street frame={f} glow={0.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(960, ${FAR_Y}) scale(0.85)`}>
          <PedLight frame={f} state="red" mood={shock ? -0.4 : 0} shock={shock} blink={f % 40 > 37} />
        </g>
        {moving === 1 &&
          [0, 1, 2].map((i) => <rect key={i} x={carX - 260 - i * 40} y={1250 + i * 34} width={90 - i * 15} height={10} rx={5} fill="#ffffff" opacity={0.7} />)}
        {f >= 30 && f < 46 && (
          <g opacity={1 - (f - 30) / 16}>
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={carX - 90 - i * 30} cy={1350 - i * 10} r={18 + (f - 30) * 1.5} fill="#dee2e6" />
            ))}
          </g>
        )}
        <g transform={`translate(${carX}, 1370) rotate(${f >= 38 && f < 46 ? -2 : 0})`}>
          <Car frame={f} moving={moving} />
        </g>
        <g transform={`translate(${860 + shake}, ${by - hy}) scale(1.05)`}>
          <Bunny frame={f} mood={shock ? -0.3 : f >= 80 ? -0.2 : 0.6} shock={shock} blink={f % 44 > 41} />
        </g>
        {f >= 27 && <Bubble f={f} at={27} x={300} y={1080} text="TIN TIN!" color="#1971c2" size={66} />}
        {f >= 44 && <Bubble f={f} at={44} x={760} y={640} text="AWAS!" color="#e03131" size={72} />}
      </svg>
      <Title lines={["JANGAN LARI", "SEMBARANGAN!"]} frame={f} at={2} top={190} size={112} color="#ffffff" />
    </AbsoluteFill>
  );
};

/** Kid + grown-up holding hands; feet at y, kid centred at x. */
const Pair: React.FC<{ f: number; x: number; y: number; sc: number; smile: number; wave?: number; kidLift?: number }> = ({ f, x, y, sc, smile, wave = 0, kidLift = 0 }) => {
  const ax = x + 390 * sc;
  const hwx = x + 240 * sc;
  const hwy = y - 280 * sc - kidLift * 0.5;
  return (
    <g>
      <ellipse cx={x + 150 * sc} cy={y + 4} rx={330 * sc} ry={40 * sc} fill="#00000022" />
      <g transform={`translate(${ax}, ${y}) scale(${sc})`}>
        <Grownup frame={f} hand={[(hwx - ax) / sc, (hwy - y) / sc]} wave={wave} blink={f % 60 > 56} />
      </g>
      <KidAt f={f} x={x} y={y - kidLift} smile={smile} hand={[200 + (hwx - x) / sc, 620 + (hwy - y + kidLift) / sc]} scale={sc} />
    </g>
  );
};

const CrossScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]);
  const green = f >= hits[1];
  const p = interpolate(f, [hits[2], 86], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.sin) });
  const walking = p > 0 && p < 1;
  const y = interpolate(p, [0, 1], [FAR_Y, NEAR_Y]);
  const sc = interpolate(p, [0, 1], [0.4, 0.6]);
  const bob = walking ? 14 * Math.abs(Math.sin(f * 0.45)) : 0;
  return (
    <AbsoluteFill>
      <Street frame={f} glow={green ? 0.9 : 0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(970, ${FAR_Y}) scale(0.85)`}>
          <PedLight frame={f} state={green ? "green" : "red"} mood={green ? 1 : 0.2} blink={f % 46 > 43} />
        </g>
        <g transform="translate(95, 1370)">
          <Car frame={f} moving={0} />
        </g>
        <g transform={`translate(0, ${-bob}) rotate(${walking ? 1.5 * Math.sin(f * 0.45) : 0}, 540, ${y})`}>
          <Pair f={f} x={interpolate(p, [0, 1], [440, 400])} y={y} sc={sc} smile={green ? 1 : 0.5} />
        </g>
        {f >= hits[0] && <Bubble f={f} at={hits[0]} x={780} y={530} text="TUNGGU..." color="#e03131" size={62} />}
        {f >= hits[1] && <Bubble f={f} at={hits[1]} x={250} y={540} text="HIJAU!" color="#2f9e44" size={70} />}
        {f >= hits[2] && <Bubble f={f} at={hits[2]} x={560} y={790} text="AYO!" color="#e8590c" size={70} />}
      </svg>
      <Title lines={["LEWAT ZEBRA,", "PEGANG TANGAN!"]} frame={f} at={2} top={180} size={108} color="#ffd36b" />
    </AbsoluteFill>
  );
};

const HappyScene: React.FC = () => {
  const f = useCurrentFrame();
  const g = f + SC[3];
  const b = f < 100 ? bounce(g) : 0;
  const enter = popIn(f, 0, 14);
  const sparkles = Array.from({ length: 12 }).map((_, i) => {
    const a = (i / 12) * Math.PI * 2 + f * 0.02;
    const r = 360 + 24 * Math.sin(f * 0.2 + i);
    const tw = 0.5 + 0.5 * Math.sin(f * 0.35 + i * 1.7);
    return (
      <g key={i} transform={`translate(${540 + Math.cos(a) * r}, ${1180 + Math.sin(a) * r * 0.6}) rotate(${f * 3 + i * 20}) scale(${tw * popIn(f, 6 + i, 10)})`}>
        <Sparkle size={30} color={i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#fff36b" : "#ffb3d1"} />
      </g>
    );
  });
  return (
    <AbsoluteFill>
      <Street frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(970, ${FAR_Y}) scale(0.85)`}>
          <PedLight frame={f} state="green" mood={1} blink={f % 50 > 47} />
        </g>
        {sparkles}
        <g transform={`scale(${0.6 + 0.4 * enter})`} style={{ transformOrigin: "400px 1500px" }}>
          <Pair f={f} x={270} y={NEAR_Y} sc={0.66} smile={1} wave={1} kidLift={80 * b} />
        </g>
        <g transform={`translate(880, ${NEAR_Y + 10 - 60 * bounce(g + 6)}) scale(${1.0 * enter})`}>
          <Bunny frame={f} mood={1} blink={f % 50 > 47} />
        </g>
        {f >= 2 && <Bubble f={f} at={2} x={210} y={700} text="← KIRI" color="#4c6ef5" size={60} />}
        {f >= 45 && <Bubble f={f} at={45} x={860} y={700} text="KANAN →" color="#1098ad" size={60} />}
      </svg>
      <Title lines={["LIHAT KIRI,", "LIHAT KANAN!"]} frame={f} at={4} top={170} size={108} color="#ffd36b" />
      <div
        style={{
          position: "absolute",
          top: 430,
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
          opacity: interpolate(f, [18, 26], [0, 1], CLAMP),
          translate: `0px ${interpolate(f, [18, 26], [20, 0], CLAMP)}px`,
        }}
      >
        Menyeberang di zebra cross,
        <br />
        pegang tangan orang dewasa!
      </div>
    </AbsoluteFill>
  );
};

export const CrossingShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("menyeberang_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <DashScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <CrossScene />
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
