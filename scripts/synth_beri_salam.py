"""Original kids-song instrumental + SFX for the greeting short (beri-salam)."""
import json
import sys
import wave

import numpy as np

song = json.load(open(sys.argv[1]))
out = sys.argv[2]
SR = 44100
fps = song["fps"]
total = song["durationInFrames"] / fps
buf = np.zeros(int(total * SR) + SR * 2)
rng = np.random.default_rng(181)
E = song["eighth"]
BEAT = 2 * E
BAR = 3 * BEAT
S0 = song["songStart"]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def add(at, sig, gain=1.0):
    i = int(at * SR)
    if i < 0:
        sig = sig[-i:]
        i = 0
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += gain * sig[:n]


def bell(f, dur=0.9):
    t = tt(dur)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.45)
    s += 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.2)
    s += 0.18 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.08)
    return s * np.minimum(t / 0.003, 1)


def lead(f, dur):
    """Soft 'singing' lead: pulse wave with vibrato, filtered."""
    t = tt(dur)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.2, 0, 1)
    ph = np.cumsum(f * vib) / SR
    s = np.where(ph % 1 < 0.4, 1.0, -1.0)
    s = np.convolve(s, np.ones(6) / 6, mode="same")
    env = np.minimum(t / 0.02, 1) * (0.7 + 0.3 * np.exp(-t / 0.1))
    rel = int(0.05 * SR)
    env[-rel:] *= np.linspace(1, 0, rel)
    return s * env


def pluck(f, dur=0.6, bright=0.15):
    n = int(dur * SR)
    N = max(2, int(SR / f))
    prev = rng.uniform(-1, 1, N)
    prev = bright * prev + (1 - bright) * np.convolve(prev, np.ones(4) / 4, mode="same")
    chunks = []
    total_n = 0
    while total_n < n:
        chunks.append(prev)
        total_n += N
        prev = 0.996 * 0.5 * (prev + np.concatenate([[prev[-1]], prev[:-1]]))
    s = np.concatenate(chunks)[:n]
    s = np.convolve(s, np.ones(10) / 10, mode="same")
    t = np.arange(n) / SR
    return s * np.linspace(1, 0.6, n) * np.minimum(t / 0.004, 1)


def tri(f, dur):
    t = tt(dur)
    ph = (f * t) % 1
    return (4 * np.abs(ph - 0.5) - 1) * np.exp(-t / 0.35) * np.minimum(t / 0.005, 1)


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def hp(x, k=8):
    return x - np.convolve(x, np.ones(k) / k, mode="same")


def shaker(dur=0.06):
    t = tt(dur)
    return hp(noise(dur), 4) * np.exp(-t / 0.015)


def kick():
    t = tt(0.25)
    f = 110 * np.exp(-t / 0.04) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)


def sob(at):
    for k, (f0, d) in enumerate([(520, 0.16), (470, 0.16), (380, 0.32)]):
        t = tt(d)
        f = f0 * (1 - 0.15 * t / d) * (1 + 0.03 * np.sin(2 * np.pi * 9 * t))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
        env = np.sin(np.pi * np.arange(len(t)) / len(t)) ** 1.5
        add(at + k * 0.19, s * env, 0.12)


def giggle(at, base=900):
    for k in range(5):
        d = 0.06
        t = tt(d)
        f = base * (1 + 0.25 * (k % 2)) * (1 + 0.6 * t / d)
        add(at + k * 0.075, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d), 0.09)


def party_horn(at):
    d = 0.5
    t = tt(d)
    f = 300 + 500 * np.clip(t / 0.15, 0, 1) + 20 * np.sin(2 * np.pi * 18 * t)
    ph = np.cumsum(f) / SR
    s = 2 * (ph % 1) - 1
    s = np.convolve(s, np.ones(5) / 5, mode="same")
    add(at, s * np.minimum(t / 0.02, 1) * np.exp(-np.maximum(t - 0.3, 0) / 0.06), 0.1)


def pop(at):
    d = 0.12
    t = tt(d)
    f = 1400 * np.exp(-t / 0.02) + 200
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)
    add(at, s, 0.35)
    add(at, hp(noise(0.03), 3) * np.exp(-tt(0.03) / 0.006), 0.15)


def brush(start, end, rate=3.0):
    d = end - start
    t = tt(d)
    n = hp(noise(d), 3)
    mod = 0.35 + 0.65 * np.abs(np.sin(np.pi * rate * t))
    env = np.minimum(t / 0.1, 1) * np.minimum((d - t) / 0.15, 1)
    n = np.convolve(n, np.ones(3) / 3, mode="same")
    add(start, n * mod * env, 0.03)


def sparkle(at, gain=0.12):
    for k, m in enumerate([84, 88, 91, 96, 100]):
        add(at + k * 0.06, bell(hz(m), 0.6), gain)




def rumble(at, dur=0.9):
    """Funny tummy rumble."""
    t = tt(dur)
    f = 70 + 25 * np.sin(2 * np.pi * 3 * t) + 15 * np.sin(2 * np.pi * 7.3 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    s = np.tanh(3 * s) * np.sin(np.pi * t / dur) ** 1.2
    add(at, s, 0.22)


def boing(at, f0=260):
    d = 0.35
    t = tt(d)
    f = f0 * (1 + 0.9 * np.exp(-t / 0.05)) * (1 + 0.08 * np.sin(2 * np.pi * 14 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    add(at, s, 0.16)


def water(start, end):
    d = end - start
    t = tt(d)
    n = noise(d)
    n = np.convolve(n, np.ones(5) / 5, mode="same")
    n = hp(n, 12)
    gurgle = 0.6 + 0.4 * np.sin(2 * np.pi * 11 * t + 2 * np.sin(2 * np.pi * 1.3 * t))
    env = np.minimum(t / 0.15, 1) * np.minimum((d - t) / 0.2, 1)
    add(start, n * gurgle * env, 0.05)


def blub(at, f0=500):
    d = 0.09
    t = tt(d)
    f = f0 * (1 + 1.2 * t / d)
    add(at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d), 0.08)

# ---------------- music ----------------
lines = song["lines"]
rhythm = song["rhythm"]
for li, line in enumerate(lines):
    t0 = S0 + li * song["lineSec"]
    cum = 0
    for j, m in enumerate(line["notes"]):
        at = t0 + cum * E
        last_of_song = li == len(lines) - 1 and j == len(line["notes"]) - 1
        dur = rhythm[j] * E * (4 if last_of_song else 0.9)
        add(at, bell(hz(m), 1.4 if last_of_song else 0.9), 0.1)
        add(at, lead(hz(m), dur), 0.02)
        cum += rhythm[j]

QUAL = {0: [0, 4, 7], 1: [0, 3, 7]}
for b, (root, q) in enumerate(song["chords"]):
    at = S0 + b * BAR
    line = b // 2
    # bass on 1, bouncy root-fifth on 3
    add(at, tri(hz(root - 12), BEAT * 0.95), 0.32)
    add(at + 2 * BEAT, tri(hz(root - 5), BEAT * 0.8), 0.22)
    for e in (2, 3, 4, 5):
        for k, iv in enumerate(QUAL[q]):
            add(at + e * E + k * 0.01, pluck(hz(root + 12 + iv), 0.3), 0.1 if e % 2 else 0.13)
    if line >= 1:
        add(at, kick(), 0.4)
        add(at + 2 * BEAT, kick(), 0.25)
        for e in range(6):
            add(at + e * E, shaker(), 0.05 if e % 2 else 0.03)


end_at = S0 + 4 * song["lineSec"]
add(end_at, tri(hz(36), 1.6), 0.3)
add(end_at, kick(), 0.4)
for k, m in enumerate([60, 64, 67, 72]):
    add(end_at + k * 0.03, pluck(hz(m), 1.5, 0.3), 0.1)


# ---------------- sfx ----------------
def swoosh(at, d=0.25):
    t = tt(d)
    n = hp(noise(d), 3) * np.sin(np.pi * t / d) ** 2
    add(at, n, 0.06)


def hmph(at):
    """Grumpy bear 'hmph!': low nasal grunt."""
    d = 0.22
    t = tt(d)
    f = 180 * (1 - 0.25 * t / d)
    s = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) ** 0.7
    add(at, s, 0.12)


def thud(at):
    t = tt(0.2)
    f = 90 * np.exp(-t / 0.05) + 50
    add(at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07), 0.3)
    add(at, hp(noise(0.05), 5) * np.exp(-tt(0.05) / 0.01), 0.08)


def chime(at, base=84):
    for k, m in enumerate([base, base + 4, base + 7]):
        add(at + k * 0.05, bell(hz(m), 0.7), 0.1)


def squelch(at):
    """Muddy splat."""
    d = 0.3
    t = tt(d)
    f = 220 * np.exp(-t / 0.08) + 70
    s = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / 0.1)
    n = np.convolve(noise(d), np.ones(20) / 20, mode="same") * np.exp(-t / 0.06)
    add(at, s, 0.16)
    add(at, n, 0.5)


def scratch(at, n=4):
    """Itchy scratch-scratch."""
    for k in range(n):
        d = 0.09
        t = tt(d)
        add(at + k * 0.13, hp(noise(d), 3) * np.sin(np.pi * t / d), 0.05)




def quack(at, f0=520, gain=0.12):
    """Cartoon duck 'kwek': nasal buzzy blip."""
    d = 0.13
    t = tt(d)
    f = f0 * (1 + 0.25 * np.sin(np.pi * t / d)) * (1 - 0.2 * t / d)
    ph = np.cumsum(f) / SR
    s = 2 * (ph % 1) - 1
    s = np.convolve(s, np.ones(4) / 4, mode="same")
    add(at, s * np.sin(np.pi * t / d) ** 0.6, gain)


def wheee(at, d=0.55):
    t = tt(d)
    f = 500 + 900 * (t / d) ** 0.7
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)
    add(at, s, 0.07)
    add(at, hp(noise(d), 3) * np.sin(np.pi * t / d) ** 2, 0.03)




def honk(at, gain=0.09):
    """Friendly two-tone car horn 'tin tin'."""
    for k in range(2):
        d = 0.16
        t = tt(d)
        s = np.zeros(len(t))
        for f in (392, 494):
            ph = np.cumsum(np.full(len(t), f)) / SR
            s += 2 * (ph % 1) - 1
        s = np.convolve(s, np.ones(6) / 6, mode="same")
        add(at + k * 0.22, s * np.minimum(t / 0.01, 1) * np.minimum((d - t) / 0.02, 1), gain)


def screech(at, d=0.5):
    t = tt(d)
    f = 1900 - 500 * t / d + 60 * np.sin(2 * np.pi * 23 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.5
    add(at, s, 0.04)
    add(at, hp(noise(d), 2) * np.sin(np.pi * t / d), 0.03)


def ding(at, m=88):
    add(at, bell(hz(m), 1.0), 0.14)


def tick(at, n=4, gap=0.25):
    for k in range(n):
        add(at + k * gap, bell(hz(96), 0.08), 0.06)


def hops(at, n=4):
    for k in range(n):
        boing(at + k * 0.16, 300 + 40 * k)



def tug(at, n=4):
    """Comic tug-of-war: stretchy creaks back and forth."""
    for k in range(n):
        d = 0.2
        t = tt(d)
        f = (330 if k % 2 else 260) * (1 + 0.3 * t / d)
        s = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d)
        add(at + k * 0.25, s, 0.07)


def slice_(at):
    """Soft knife 'swish' + plate clink."""
    swoosh(at, 0.2)
    add(at + 0.18, bell(hz(100), 0.25), 0.06)


def munch(at, n=4):
    for k in range(n):
        d = 0.07
        t = tt(d)
        add(at + k * 0.18, np.convolve(noise(d), np.ones(6) / 6, mode="same") * np.sin(np.pi * t / d), 0.12)


def drip(at, n=6, gap=0.5, gain=0.1):
    """Leaky-tap 'tes': short rising plink."""
    for k in range(n):
        d = 0.08
        t = tt(d)
        f = 900 * (1 + 1.5 * t / d)
        add(at + k * gap, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.025), gain)


def click(at):
    add(at, hp(noise(0.02), 2) * np.exp(-tt(0.02) / 0.004), 0.25)
    add(at + 0.04, bell(hz(91), 0.15), 0.06)


def velcro(at, d=0.35):
    """Velcro strap 'kresss'."""
    t = tt(d)
    n = hp(noise(d), 2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 38 * t))) * np.sin(np.pi * t / d) ** 0.5
    add(at, n, 0.07)




def sneeze(at, gain=0.1, muffled=False):
    """Cartoon 'ha-chih': rising breathy hum then a noise burst."""
    d = 0.35
    t = tt(d)
    f = 300 * (1 + 0.8 * t / d)
    hum = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.5
    hum += 0.3 * hp(noise(d), 4) * np.sin(np.pi * t / d)
    add(at, hum, gain * 0.7)
    d2 = 0.3
    t2 = tt(d2)
    burst = hp(noise(d2), 2 if muffled else 6) * np.exp(-t2 / (0.05 if muffled else 0.1))
    if muffled:
        burst = np.convolve(burst, np.ones(40) / 40, mode="same")
    add(at + d, burst, gain * (1.6 if muffled else 2.2))


def flutter(at, n=6):
    for k in range(n):
        add(at + k * 0.09, bell(hz(84 + (k % 3) * 3), 0.12), 0.035)


def knock(at, gain=0.14, m=79):
    """Wooden block 'tok'."""
    t = tt(0.12)
    s = np.sin(2 * np.pi * hz(m) * t) * np.exp(-t / 0.025) + 0.5 * np.sin(2 * np.pi * hz(m) * 2.6 * t) * np.exp(-t / 0.012)
    add(at, s, gain)
    add(at, hp(noise(0.02), 4) * np.exp(-tt(0.02) / 0.004), gain * 0.5)


def tumble(at, n=6):
    for k in range(n):
        knock(at + k * 0.09 + 0.02 * (k % 2), 0.12 - 0.01 * k, 74 + (k * 5) % 12)
    thud(at + n * 0.09)


def roll(start, d=0.8):
    t = tt(d)
    n = np.convolve(noise(d), np.ones(40) / 40, mode="same")
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)
    add(start, n * mod * np.minimum(t / 0.1, 1) * np.minimum((d - t) / 0.1, 1), 0.5)


fr = lambda f: f / fps


def snip(at):
    """Nail clipper 'tik!': crisp click + tiny high plink."""
    add(at, hp(noise(0.015), 2) * np.exp(-tt(0.015) / 0.003), 0.3)
    knock(at + 0.005, 0.1, 96)
    add(at + 0.03, bell(hz(103), 0.12), 0.05)


def squeak(at, f0=1300, gain=0.07):
    """Small crayon 'cit!' squeak."""
    d = 0.1
    t = tt(d)
    f = f0 * (1 + 0.5 * np.sin(np.pi * t / d))
    add(at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d), gain)


def scribble(at, d=0.45):
    """Crayon on paper: rhythmic waxy scratch."""
    t = tt(d)
    n = hp(noise(d), 3) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / d) ** 0.6
    add(at, n, 0.05)


def tv_hum(at, d=0.6, gain=0.05):
    """Old-TV fizz: soft static + high whine."""
    t = tt(d)
    s = hp(noise(d), 2) * 0.6 + 0.4 * np.sin(2 * np.pi * 3900 * t)
    add(at, s * np.sin(np.pi * t / d) ** 0.8, gain)


def dizzy(at, d=0.8):
    """Cartoon 'wooo' dizzy warble."""
    t = tt(d)
    f = 700 + 250 * np.sin(2 * np.pi * 4 * t)
    add(at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d), 0.06)


def zing(at):
    """Bright glare 'zing!'."""
    d = 0.3
    t = tt(d)
    f = 2200 + 1200 * t / d
    add(at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.08), 0.06)
    add(at, bell(hz(100), 0.3), 0.05)


def step(at, m):
    """Little backwards hop: soft boing + a counting chime."""
    boing(at - 0.05, 340)
    thud(at + 0.12)
    add(at + 0.1, bell(hz(m), 0.6), 0.1)




def creak(at, d=0.45, up=True):
    """Squeaky door hinge 'kriiet'."""
    t = tt(d)
    f = (420 + 380 * (t / d if up else 1 - t / d)) * (1 + 0.04 * np.sin(2 * np.pi * 31 * t))
    ph = np.cumsum(f) / SR
    s = (2 * (ph % 1) - 1) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 17 * t)))
    s = np.convolve(s, np.ones(5) / 5, mode="same")
    add(at, s * np.sin(np.pi * t / d) ** 0.7, 0.045)


def slam(at):
    thud(at)
    thud(at + 0.01)
    knock(at, 0.16, 55)
    add(at, np.convolve(noise(0.25), np.ones(8) / 8, mode="same") * np.exp(-tt(0.25) / 0.05), 0.25)


def gasp(at):
    d = 0.18
    t = tt(d)
    add(at, hp(noise(d), 3) * np.sin(np.pi * t / d) * (0.5 + t / d), 0.06)
    add(at, bell(hz(88), 0.3), 0.05)


# scene 1: sad door sobs
boing(fr(10), 210)
knock(fr(20), 0.06, 70)
sob(1.6)
# scene 2: bear barges in without a greeting, door slams
s2 = song["scenes"][1]
for k in range(5):
    knock(fr(s2 + 4 + k * 4), 0.06, 72 + k * 2)  # pitter-patter
creak(fr(s2 + 22), 0.35, True)
swoosh(fr(s2 + 28), 0.3)
creak(fr(s2 + 36), 0.25, False)
slam(fr(s2 + 42))
gasp(fr(s2 + 45))
sob(fr(s2 + 56))
# scene 3: kid knocks (on the sung "tok tok tok"), greets, door smiles
s3 = song["scenes"][2]
chime(fr(s3 + 3), 79)
for k, p in enumerate(song["popFrames"]):
    knock(fr(p) - 0.01, 0.2, 67)
    knock(fr(p) + 0.005, 0.1, 74)
chime(fr(s3 + 46), 84)
sparkle(fr(s3 + 72), 0.1)
giggle(fr(s3 + 80), 1150)
# scene 4: everyone happy, waving goodbye
s4 = fr(song["scenes"][3])
sparkle(s4)
hops(s4 + 0.5, 4)
giggle(s4 + 1.4, 1000)
party_horn(s4 + 2.2)
sparkle(end_at + 0.1, 0.1)

buf = buf[: int(total * SR)]
buf = np.tanh(buf * 1.1)
buf *= 0.89 / np.max(np.abs(buf))
fade = int(0.3 * SR)
buf[-fade:] *= np.linspace(1, 0, fade)
pcm = (buf * 32767).astype(np.int16)
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(np.stack([pcm, pcm], axis=1).tobytes())
print("wrote", out, round(len(buf) / SR, 2), "s")
