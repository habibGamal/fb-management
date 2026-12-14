import json, wave
import numpy as np

SR = 48000
T = 32.0
BPM = 120
BEAT = 60 / BPM
N = int(SR * T * 2)  # render two cycles, keep the second so tails wrap
mix = np.zeros((N, 2), np.float32)
rng = np.random.default_rng(7)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l, sig * r], 1)
    j = min(N, i + len(sig))
    if i < N and j > i:
        mix[i:j] += sig[: j - i] * gain


def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e


def lp(x, a):  # one-pole lowpass
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def hp_noise(n, a=0.6):
    x = rng.standard_normal(n).astype(np.float32)
    return x - lp(x, a)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------- drum one-shots ----------
def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 45 + 95 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 9)).astype(np.float32)


def clap():
    n = int(0.25 * SR)
    x = hp_noise(n, 0.35)
    e = env(n, 0.002, 0.07)
    return (x * e * 0.6).astype(np.float32)


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return (hp_noise(n, 0.85) * env(n, 0.001, 0.06 if open_ else 0.015) * 0.35).astype(np.float32)


K, C, H = kick(), clap(), hat()

# chords per bar (10 bars): Am F C G Am F C G Dm E
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] * 3 + [[50, 53, 57], [53, 57, 60], [52, 56, 59], [52, 56, 59]]
ROOT = [45, 41, 36, 43] * 3 + [38, 41, 40, 40]


def pad(notes, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n, np.float32)
    for m in notes:
        for det in (-0.08, 0.08):
            f = midi(m + 12) * 2 ** (det / 12)
            for h, a in ((1, 1), (2, 0.35), (3, 0.15)):
                s += a * np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6))
    e = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.15).clip(0, 1)
    return (lp(s * e, 0.08) * 0.05).astype(np.float32)


def bass(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    f = midi(m)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    return (s * env(n, 0.004, 0.18) * 0.32).astype(np.float32)


def pluck(m):
    n = int(0.3 * SR); t = np.arange(n) / SR
    f = midi(m)
    s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t)
    return (s * env(n, 0.002, 0.09) * 0.09).astype(np.float32)


for cyc in range(2):
    base = cyc * T
    for bar20 in range(16):
        bar = bar20
        lvl = 0 if bar < 3 else (1 if bar < 7 else 2)
        bt = base + bar20 * 4 * BEAT
        add(pad(CH[bar], 4 * BEAT), bt, 1.0)
        for b in range(4):
            tb = bt + b * BEAT
            if lvl or b in (0, 2): add(K, tb, 0.85 if lvl else 0.6)
            if lvl and b in (1, 3):
                add(C, tb, 0.55)
            for e8 in range(2):
                add(H, tb + e8 * BEAT / 2, 0.5 if e8 else 0.3, 0.3)
                add(bass(ROOT[bar] + (12 if (b == 3 and e8) else 0), BEAT / 2), tb + e8 * BEAT / 2, 1.0)
            # arpeggio on 16ths, chord tones up an octave
            for s16 in (range(4) if lvl == 2 or (lvl == 1 and b % 2) else []):
                notes = CH[bar]
                m = notes[(b * 4 + s16) % 3] + 24
                add(pluck(m), tb + s16 * BEAT / 4, 0.8, -0.35 if s16 % 2 else 0.35)

music = mix.copy()

# ---------- UI sounds ----------
ui = np.zeros_like(mix)


def tone(freqs, dur, d, a=0.002, gain=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) for f in freqs) / len(freqs)
    return (s * env(n, a, d) * gain).astype(np.float32)


def click():
    n = int(0.03 * SR)
    return (hp_noise(n, 0.9) * env(n, 0.0005, 0.006) * 0.9 + tone([2200], 0.03, 0.008, gain=0.25)).astype(np.float32)


def tap():
    n = int(0.06 * SR); t = np.arange(n) / SR
    f = 380 * np.exp(-t * 20) + 160
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.02) * 0.6).astype(np.float32)


def key():
    n = int(0.025 * SR)
    return (hp_noise(n, 0.7) * env(n, 0.0005, 0.005) * 0.6).astype(np.float32)


def whoosh():
    n = int(0.35 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n).astype(np.float32)
    y = lp(x, 0.05) * np.sin(np.pi * t / t[-1]) ** 2
    return (y * 0.9).astype(np.float32)


def drawer():
    thud = tone([90, 140], 0.25, 0.08, gain=0.6)
    n = int(0.4 * SR); t = np.arange(n) / SR
    ring = sum(np.sin(2 * np.pi * f * t) for f in (1830, 2470, 3150)) * np.exp(-t * 12) * 0.06
    out = np.zeros(n, np.float32); out[: len(thud)] += thud; out += ring.astype(np.float32)
    return out


def printer(d=0.42):
    n = int(d * SR); t = np.arange(n) / SR
    buzz = np.sign(np.sin(2 * np.pi * 95 * t)) * 0.5 + rng.standard_normal(n) * 0.25
    gate = (np.sin(2 * np.pi * 14 * t) > -0.2).astype(np.float32)
    return (lp(buzz.astype(np.float32), 0.2) * gate * env(n, 0.01, d) * 0.35).astype(np.float32)


def bell():
    return tone([1318.5, 2637, 3955], 1.0, 0.35, gain=0.35)


def swish():
    n = int(0.22 * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n).astype(np.float32)
    y = (x - lp(x, 0.3)) * np.sin(np.pi * t / t[-1]) ** 3
    return (y * 0.5).astype(np.float32)


SND = {
    'click': click(), 'tap': tap(), 'key': key(), 'scan': tone([2900], 0.04, 0.015, gain=0.12),
    'beep': tone([1760], 0.12, 0.08, gain=0.25), 'drawer': drawer(), 'whoosh': whoosh(),
    'pop': tone([660, 990], 0.12, 0.04, gain=0.25), 'tick': tone([1500], 0.04, 0.012, gain=0.18),
    'kprinter': printer(0.3), 'printer': printer(0.45), 'bell': bell(),
    'chime': np.concatenate([tone([1046.5, 1568], 0.12, 0.08, gain=0.22), tone([1318.5, 1975.5], 0.4, 0.2, gain=0.22)]),
    'notify': np.concatenate([tone([987.8], 0.12, 0.06, gain=0.25), tone([1318.5], 0.4, 0.15, gain=0.25)]),
    'swish': swish(), 'whoosh_s': whoosh()[::2] * 0.6,
    **{f'blip{i}': tone([523.3 * 2 ** (i * 2 / 12), 1046.5 * 2 ** (i * 2 / 12)], 0.18, 0.06, gain=0.22) for i in range(7)},
    'rise': (tone([523.3, 659.3, 784], 0.6, 0.4, a=0.25, gain=0.12)),
}

events = json.load(open('/tmp/mv2/events.json'))
for cyc in range(2):
    for t, kind in events:
        s = SND[kind]
        # place the sound so its measured peak lands on the beat
        pk = int(np.argmax(np.abs(s)))
        tt = cyc * T + t - pk / SR
        i = int(round(tt * SR))
        if i < 0:
            continue
        j = min(N, i + len(s))
        ui[i:j] += np.stack([s, s], 1)[: j - i] * 0.9

out = music[int(T * SR):] * 0.8 + ui[int(T * SR):]
out = np.tanh(out * 1.1) * 0.9

# beat grid check: onset envelope of the music cycle, compare peaks to the 0.5 s grid
m = music[int(T * SR):, 0]
hop = 480
e = np.array([np.sum(m[i:i + hop] ** 2) for i in range(0, len(m) - hop, hop)])
flux = np.maximum(0, np.diff(e))
tempo_lags = np.arange(int(0.3 / (hop / SR)), int(1.0 / (hop / SR)))
ac = [np.dot(flux[:-l], flux[l:]) for l in tempo_lags]
lag = tempo_lags[int(np.argmax(ac))] * hop / SR
print('measured beat period %.3f s -> %.1f BPM' % (lag, 60 / lag))
first = np.argmax(flux > flux.max() * 0.3) * hop / SR
print('first strong onset at %.3f s (downbeat at 0.000)' % first)

pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
with wave.open('/tmp/mv2/audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('peak', np.abs(out).max())
