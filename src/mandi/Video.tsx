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
import { Germ } from "../tooth/characters";
import { MiniBubble, Mud, ShowerHead, Soap, SoapBubble, TubFront } from "./characters";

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

const MUD_SPOTS: [number, number, number][] = [
  [120, 300, 22],
  [285, 170, 18],
  [150, 520, 30],
  [255, 575, 26],
  [235, 440, 20],
  [300, 330, 14],
];

const KidAt: React.FC<{ f: number; x: number; y: number; smile: number; hand?: [number, number]; enter?: number; mud?: number; scale?: number; children?: React.ReactNode }> = ({
  f,
  x,
  y,
  smile,
  hand,
  enter = 1,
  mud = 0,
  scale = 0.62,
  children,
}) => {
  const [hx, hy] = hand ?? [370, 560];
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * enter}) translate(-200,-620)`}>
      <Kid frame={f} smile={smile} blink={f % 52 > 48} />
      {MUD_SPOTS.map(([mx, my, r], i) => (
        <g key={i} transform={`translate(${mx},${my}) scale(${Math.min(1, Math.max(0, mud * 6 - i))})`} opacity={0.9}>
          <Mud r={r} seed={i} />
        </g>
      ))}
      <path d={`M288,450 Q${(288 + hx) / 2 + 40},${(450 + hy) / 2 - 20} ${hx},${hy}`} stroke="#ffb84d" strokeWidth={46} fill="none" strokeLinecap="round" />
      {children}
    </g>
  );
};

const Stink: React.FC<{ f: number; x: number; y: number; amount: number }> = ({ f, x, y, amount }) => (
  <g transform={`translate(${x},${y})`} opacity={amount}>
    {[-60, 0, 60].map((dx, i) => {
      const t = ((f + i * 12) % 36) / 36;
      return (
        <path
          key={i}
          d={`M${dx},0 q-18,-25 0,-50 q18,-25 0,-50`}
          transform={`translate(0, ${-60 * t})`}
          stroke="#82c91e"
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
          opacity={1 - t}
        />
      );
    })}
  </g>
);


// ---------------- bathroom ----------------
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
const FLOOR = 1500;

const Bathroom: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect width="1080" height="1920" fill={mix("#8fa9b8", "#b8ecff", glow)} />
    {Array.from({ length: 12 }).map((_, r) =>
      Array.from({ length: 8 }).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 140 - 10} y={r * 140 - 20} width={130} height={130} rx={10} fill="#ffffff" opacity={0.18 + 0.1 * ((r + c) % 2)} />
      )),
    )}
    {/* little window with sky */}
    <rect x={720} y={520} width={240} height={240} rx={30} fill={mix("#6b7f99", "#74c0fc", glow)} stroke="#ffffff" strokeWidth={16} />
    <circle cx={800} cy={600} r={34} fill="#ffe066" opacity={0.4 + 0.6 * glow} />
    {/* towel rail */}
    <rect x={90} y={640} width={260} height={14} rx={7} fill="#adb5bd" />
    <path d="M120,647 L120,860 Q170,880 220,860 L220,647 Z" fill="#ff8fab" />
    <path d="M230,647 L230,820 Q280,840 330,820 L330,647 Z" fill="#69db7c" />
    {/* floor */}
    <rect x={0} y={1340} width={1080} height={580} fill={mix("#7d8b95", "#d0ebff", glow)} />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={i * 140} y={1340} width={6} height={580} fill="#ffffff" opacity={0.25} />
    ))}
    <rect x={0} y={1340} width={1080} height={14} fill="#ffffff" opacity={0.5} />
    {/* floating bubbles */}
    {Array.from({ length: 8 }).map((_, i) => {
      const t = ((frame * (0.6 + 0.1 * (i % 3)) + i * 70) % 600) / 600;
      return (
        <g key={i} transform={`translate(${80 + i * 130 + 30 * Math.sin(frame * 0.05 + i)}, ${1400 - 1300 * t})`} opacity={0.25 + 0.6 * glow}>
          <MiniBubble r={14 + (i % 3) * 8} />
        </g>
      );
    })}
  </svg>
);

const Garden: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="mdsky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#74c0fc" />
        <stop offset="1" stopColor="#d0ebff" />
      </linearGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#mdsky)" />
    <circle cx={900} cy={620} r={90} fill="#ffe066" />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${((frame * 0.8 + i * 520) % 1300) - 150}, ${700 + i * 120})`}>
        <ellipse rx={110} ry={44} fill="white" />
        <ellipse cx={-50} cy={-28} rx={60} ry={40} fill="white" />
        <ellipse cx={40} cy={-34} rx={70} ry={46} fill="white" />
      </g>
    ))}
    <path d="M0,1180 Q270,1080 540,1160 T1080,1140 L1080,1920 L0,1920 Z" fill="#8ce99a" />
    <rect x={0} y={1300} width={1080} height={620} fill="#69db7c" />
    {Array.from({ length: 14 }).map((_, i) => (
      <path key={i} d={`M${40 + i * 75},1320 l8,-30 l8,30`} fill="#40c057" />
    ))}
    {/* mud puddle */}
    <ellipse cx={600} cy={FLOOR + 10} rx={360} ry={80} fill="#8b5a2b" />
    <ellipse cx={600} cy={FLOOR + 2} rx={300} ry={56} fill="#a0703f" />
  </svg>
);

const SadScene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = popIn(f, 0, 14);
  const itch = f > 50 ? Math.sin(f * 1.4) * 14 : 0;
  return (
    <AbsoluteFill>
      <Bathroom frame={f} glow={0} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(720, ${1040 + 10 * Math.sin(f * 0.12)}) scale(${1.15 * enter}) rotate(${6 * Math.sin(f * 0.1)})`}>
          <SoapBubble frame={f} mood={-1} crying blink={f % 45 > 41} />
        </g>
        <g transform={`translate(760, ${FLOOR - 40})`}>
          <Soap />
        </g>
        <KidAt f={f} x={330} y={FLOOR} smile={-0.4} mud={1} hand={[250 + itch, 330]} scale={0.75} />
        <Stink f={f} x={330} y={FLOOR - 520} amount={1} />
      </svg>
      <Title lines={["SIAPA TAKUT", "MANDI?"]} frame={f} at={4} top={190} size={124} color="#ffd36b" />
    </AbsoluteFill>
  );
};

const MudScene: React.FC = () => {
  const f = useCurrentFrame();
  const jumps = [16, 26, 36];
  let hop = 0;
  for (const j of jumps) hop = Math.max(hop, interpolate(f, [j - 10, j - 5, j], [0, 1, 0], CLAMP));
  const mud = interpolate(f, [jumps[0], jumps[2] + 6], [0, 1], CLAMP);
  const germIn = (k: number) => popIn(f, 46 + k * 7, 10);
  return (
    <AbsoluteFill>
      <Garden frame={f} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {jumps.map((j, i) =>
          f >= j && f < j + 20
            ? Array.from({ length: 6 }).map((_, k) => {
                const p = (f - j) / 20;
                const a = Math.PI + (k / 5) * Math.PI;
                return (
                  <g key={`${i}-${k}`} transform={`translate(${560 + Math.cos(a) * 260 * p}, ${FLOOR - 20 + Math.sin(a) * 300 * p + 400 * p * p})`}>
                    <Mud r={18} seed={k} />
                  </g>
                );
              })
            : null,
        )}
        <KidAt f={f} x={560} y={FLOOR - 160 * hop} smile={f < 44 ? 1 : 0.2} mud={mud} hand={[420, 300]} scale={0.75}>
          {[
            [110, 420, "#94d82d", "#5c940d"],
            [300, 470, "#b197fc", "#6741d9"],
            [200, 600, "#ffa94d", "#d9480f"],
          ].map(([gx, gy, c, d], k) => (
            <g key={k} transform={`translate(${gx},${gy}) scale(${0.8 * germIn(k)})`}>
              <Germ frame={f} color={c as string} dark={d as string} seed={k} />
            </g>
          ))}
        </KidAt>
        <Stink f={f} x={560} y={FLOOR - 520} amount={interpolate(f, [55, 70], [0, 1], CLAMP)} />
        <g transform={`translate(190, ${640 + 8 * Math.sin(f * 0.15)}) scale(0.55)`}>
          <SoapBubble frame={f} mood={-0.8} blink={f % 40 > 37} />
        </g>
        {f >= 62 && <Bubble f={f} at={62} x={280} y={860} text="IH, BAU!" color="#5c940d" size={72} />}
      </svg>
      <Title lines={["MAIN LUMPUR,", "KUMAN IKUT!"]} frame={f} at={2} top={190} size={112} color="#ffffff" />
    </AbsoluteFill>
  );
};

const WORDS = ["GOSOK!", "BILAS!", "BERSIH!"];

const BathScene: React.FC = () => {
  const f = useCurrentFrame();
  const hits = song.popFrames.map((p) => p - SC[2]);
  const said = hits.filter((h) => f >= h).length;
  const glow = interpolate(f, [hits[0], hits[2] + 10], [0.1, 0.7], CLAMP);
  const scrub = Math.sin(f * 0.6) * 20;
  const germPos: [number, number][] = [
    [380, 1000],
    [700, 980],
    [540, 900],
  ];
  const wordPos: [number, number][] = [
    [250, 990],
    [830, 990],
    [540, 580],
  ];
  return (
    <AbsoluteFill>
      <Bathroom frame={f} glow={glow} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540, 760) scale(1.1)">
          <ShowerHead />
        </g>
        {/* water drops */}
        {Array.from({ length: 14 }).map((_, i) => {
          const t = ((f * 1.6 + i * 23) % 40) / 40;
          return <ellipse key={i} cx={470 + (i % 7) * 23 + (i % 2 ? 8 : -8) * t} cy={780 + 420 * t} rx={6} ry={14} fill="#4dabf7" opacity={0.85 - 0.5 * t} />;
        })}
        <KidAt f={f} x={540} y={FLOOR - 70 - 10 * bounce(f + SC[2])} smile={0.3 + 0.25 * said} mud={Math.max(0, 1 - 0.34 * said)} hand={[330 + scrub, 470]} scale={0.75}>
          <g transform={`translate(${330 + scrub}, 470)`}>
            {[[-30, -20, 28], [20, -40, 22], [10, 15, 30], [-20, 40, 20]].map(([x, y, r], i) => (
              <g key={i} transform={`translate(${x},${y})`}>
                <MiniBubble r={r} />
              </g>
            ))}
          </g>
        </KidAt>
        {/* foam in the tub */}
        {Array.from({ length: 11 }).map((_, i) => (
          <g key={i} transform={`translate(${250 + i * 58}, ${FLOOR - 190 + 10 * Math.sin(f * 0.2 + i)})`}>
            <MiniBubble r={40 + (i % 3) * 12} />
          </g>
        ))}
        <g transform={`translate(540, ${FLOOR - 170})`}>
          <TubFront />
        </g>
        {hits.map((h, i) =>
          f < h ? (
            <g key={`g${i}`} transform={`translate(${germPos[i][0]}, ${germPos[i][1] + 8 * Math.sin(f * 0.3 + i)}) scale(0.7)`}>
              <Germ frame={f} color={["#94d82d", "#b197fc", "#ffa94d"][i]} dark={["#5c940d", "#6741d9", "#d9480f"][i]} seed={i} scared={f > h - 15} />
            </g>
          ) : f < h + 14 ? (
            <g key={`p${i}`} transform={`translate(${germPos[i][0]}, ${germPos[i][1]}) scale(${1 + (f - h) / 6}) rotate(${f * 10})`} opacity={1 - (f - h) / 14}>
              <Sparkle size={40} color="#ffffff" />
            </g>
          ) : null,
        )}
        {hits.map((h, i) =>
          f >= h ? <Bubble key={`w${i}`} f={f} at={h} x={wordPos[i][0]} y={wordPos[i][1]} text={WORDS[i]} size={72} color={["#4c6ef5", "#1098ad", "#2f9e44"][i]} /> : null,
        )}
        <g transform={`translate(960, ${1200 + 10 * Math.sin(f * 0.2)}) scale(0.5) rotate(${8 * Math.sin(f * 0.25)})`}>
          <SoapBubble frame={f} mood={0.2 + 0.3 * said} blink={f % 44 > 41} />
        </g>
      </svg>
      <Title lines={["AYO MANDI,", "GOSOK BERSIH!"]} frame={f} at={2} top={180} size={108} color="#ffd36b" />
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
    const r = 300 + 24 * Math.sin(f * 0.2 + i);
    const tw = 0.5 + 0.5 * Math.sin(f * 0.35 + i * 1.7);
    return (
      <g key={i} transform={`translate(${540 + Math.cos(a) * r}, ${1150 + Math.sin(a) * r * 0.75}) rotate(${f * 3 + i * 20}) scale(${tw * popIn(f, 6 + i, 10)})`}>
        <Sparkle size={30} color={i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#fff36b" : "#ffb3d1"} />
      </g>
    );
  });
  return (
    <AbsoluteFill>
      <Bathroom frame={f} glow={1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {sparkles}
        <g transform={`translate(800, ${940 - 20 * bounce(g + 7)}) scale(${0.9 * enter}) rotate(${5 * Math.sin(f * 0.15)})`}>
          <SoapBubble frame={f} mood={1} blink={f % 50 > 47} />
        </g>
        <ellipse cx={420} cy={FLOOR} rx={150 - 30 * b} ry={22} fill="#00000022" />
        <KidAt f={f} x={420} y={FLOOR - 90 * b} smile={1} hand={[400, 290 - 30 * b]} enter={enter} scale={0.75} />
        <g transform={`translate(860, ${FLOOR - 40})`}>
          <Soap />
        </g>
      </svg>
      <Title lines={["MANDI DUA KALI", "SEHARI!"]} frame={f} at={4} top={170} size={104} color="#ffd36b" />
      <div
        style={{
          position: "absolute",
          top: 432,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 50,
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
        Pagi dan sore,
        <br />
        badan wangi dan sehat!
      </div>
    </AbsoluteFill>
  );
};

export const BathShort: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1c1440", overflow: "hidden" }}>
      <Audio src={staticFile("mandi_song.wav")} />
      <Sequence from={SC[0]} durationInFrames={SC[1] - SC[0]} layout="absolute-fill">
        <SceneIn>
          <SadScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[1]} durationInFrames={SC[2] - SC[1]} layout="absolute-fill">
        <SceneIn>
          <MudScene />
        </SceneIn>
      </Sequence>
      <Sequence from={SC[2]} durationInFrames={SC[3] - SC[2]} layout="absolute-fill">
        <SceneIn>
          <BathScene />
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
