# Beat/hit map of a music track: python3 -I beats.py track.mp3
# Prints the 8th-note grid phase (120 BPM -> 0.25 s steps) and each slot's hit strength
# ("all" spectral flux / low-band kick flux). Pick strong slots for reveals, whips, pulses.
import subprocess, sys
import numpy as np
SR = 22050
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True).stdout, np.float32)
hop, W = 128, 1024
n = (len(a) - W) // hop
fr = np.stack([a[i * hop:i * hop + W] * np.hanning(W) for i in range(n)])
S = np.log1p(np.abs(np.fft.rfft(fr, axis=1)) * 10); f = np.fft.rfftfreq(W, 1 / SR)
tc = (np.arange(n) * hop + W / 2) / SR
D = np.maximum(0, np.diff(S, axis=0, prepend=S[:1]))
def fl(lo, hi):
    x = D[:, (f >= lo) & (f < hi)].sum(1); x = np.maximum(0, x - np.convolve(x, np.ones(40) / 40, 'same'))
    return x / np.percentile(x, 99.7)
al, lo = fl(0, 11000), fl(30, 200)
ac = np.correlate(al, al, 'full')[len(al) - 1:]; dt = hop / SR
lags = np.arange(int(0.3 / dt), int(1.2 / dt)); per = lags[np.argmax(ac[lags])] * dt
print(f'beat period {per:.3f}s = {60 / per:.1f} BPM; duration {len(a) / SR:.2f}s')
step = 0.25 if abs(per - 0.5) < 0.03 else per / 2
at = lambda x, g: (x[np.abs(tc - g) < 0.03].max() if (np.abs(tc - g) < 0.03).any() else 0)
ph = max((sum(at(al, g) for g in np.arange(p, len(a) / SR, step)), p) for p in np.arange(0, step, 0.005))[1]
print(f'grid = {ph:.3f} + {step}k')
rows = [f'{g:6.2f}:{at(al, g):.1f}/{at(lo, g):.1f}' for g in np.arange(ph, len(a) / SR, step)]
for i in range(0, len(rows), 8): print('  '.join(rows[i:i + 8]))
