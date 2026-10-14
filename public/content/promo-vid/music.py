"""Synthesizes an original 60 s soundtrack for each concept (no licensing needed).
usage: python3 music.py A|B|C out.wav
A  keynote: airy pads, arpeggio, soft pulse, risers into each scene
B  the dot: tighter 100 bpm pulse, a tick on every word and a low hit on every big word
C  blocks: warm marimba melody and a wooden clack for every block that lands
"""
import numpy as np, wave, sys

SR = 48000; D = 60.0; n = int(SR * D); t = np.arange(n) / SR
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
L = np.zeros(n); R = np.zeros(n)

def add(sig, start, gain=1.0, pan=0.5):
    i0 = int(start * SR)
    if i0 >= n: return
    k = min(len(sig), n - i0); L[i0:i0 + k] += sig[:k] * gain * (1 - pan) * 2 ** 0.5; R[i0:i0 + k] += sig[:k] * gain * pan * 2 ** 0.5

def lowpass(x, fc):
    k = max(1, int(SR / fc)); return np.convolve(x, np.ones(k) / k, mode='same')

def env(start, dur, a, r):
    e = np.zeros(n); i0 = int(start * SR); i1 = min(n, int((start + dur + r) * SR)); x = np.arange(i0, i1) / SR - start
    e[i0:i1] = np.clip(x / a, 0, 1) * np.clip((dur + r - x) / r, 0, 1); return e

CHORDS = [[50, 57, 64, 66, 69], [47, 54, 61, 62, 66], [43, 50, 57, 59, 66], [45, 52, 59, 61, 64],
          [50, 57, 64, 66, 71], [47, 54, 62, 66, 69], [43, 55, 59, 62, 66], [50, 57, 62, 66, 69]]

def pads(gain):
    global L, R
    for ci, ch in enumerate(CHORDS):
        e = env(ci * 7.5, 7.5, 2.0, 2.5)
        for m in ch:
            for det, pan in ((-0.07, 0.8), (0.07, 0.2)):
                f = hz(m + det); w = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t + 0.3) + 0.12 * np.sin(6 * np.pi * f * t)
                L += w * e * gain * pan; R += w * e * gain * (1 - pan)

def pluck(m, dur=1.4, decay=4.5, bright=0.2):
    x = np.arange(int(dur * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * x) + bright * np.sin(4 * np.pi * f * x)) * np.exp(-x * decay)

def marimba(m):
    x = np.arange(int(1.2 * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * x) * np.exp(-x * 5) + 0.35 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 22) + 0.15 * np.sin(2 * np.pi * f * 10 * x) * np.exp(-x * 60)) * np.minimum(1, x * 600)

def kick(g=0.22):
    x = np.arange(int(0.4 * SR)) / SR; return np.sin(2 * np.pi * (45 + 60 * np.exp(-x * 30)) * x) * np.exp(-x * 9) * g

def boom(g=0.32):
    y = np.arange(int(2.5 * SR)) / SR; return np.sin(2 * np.pi * (38 + 30 * np.exp(-y * 8)) * y) * np.exp(-y * 1.6) * g

def riser(len_s=2.2, g=0.12):
    x = np.arange(int(len_s * SR)) / SR; return lowpass(rng.standard_normal(len(x)), 2500) * (x / len_s) ** 2.5 * g

def tick(f=2400, g=0.08, decay=90):
    x = np.arange(int(0.08 * SR)) / SR; return (np.sin(2 * np.pi * f * x) + 0.5 * rng.standard_normal(len(x)) * 0.3) * np.exp(-x * decay) * g

def clack(g=0.06):
    x = np.arange(int(0.12 * SR)) / SR; f = 700 + rng.random() * 500
    return (np.sin(2 * np.pi * f * x) * np.exp(-x * 60) + lowpass(rng.standard_normal(len(x)), 4000) * np.exp(-x * 120) * 0.6) * g

def chord_at(s): return CHORDS[min(7, int(s // 7.5))]

style = sys.argv[1].upper()
if style == 'A':
    pads(0.045)
    step = 0.3
    for i, st in enumerate(np.arange(12.8, 55.0, step)):
        m = chord_at(st)[[0, 2, 3, 4, 3, 2][i % 6]] + 12
        add(pluck(m), st, 0.05 * min(1, (st - 12.8) / 6), 0.5 + 0.3 * np.sin(i * 0.9))
    for st in np.arange(7.4, 55.0, 0.6):
        if 21.9 < st < 23.0 or 50.0 < st < 51.2: continue
        add(kick(), st)
    for hit in (6.6, 13.4, 22.9, 33.7, 44.4, 55.2):
        add(riser(), hit - 2.2); add(boom(), hit)
elif style == 'B':
    pads(0.03)
    for st in np.arange(1.2, 54.4, 0.6):
        if 7.7 < st < 8.4 or 23.4 < st < 24.0: continue
        add(kick(0.2), st)
    for i, st in enumerate(np.arange(15.6, 54.0, 0.3)):
        m = chord_at(st)[[0, 3, 2, 4][i % 4]] + 12
        add(pluck(m, 1.0, 6, 0.3), st, 0.035 * min(1, (st - 15.6) / 3), 0.5 + 0.35 * np.sin(i * 1.3))
    words = [1.2, 1.5, 1.8, 2.1, 4.8, 5.04, 5.28, 5.52, 5.76, 6.0, 28.2, 28.8, 29.4, 30.0, 30.6, 50.4, 50.52, 50.64, 50.76, 52.2, 52.32, 52.44]
    for w in words: add(tick(), w, 1.0, 0.5 + (rng.random() - 0.5) * 0.4)
    for hit in (8.4, 11.6, 24.0, 25.2, 26.4, 31.9, 35.3, 38.9, 42.4, 45.6, 54.5):
        add(boom(0.3), hit); add(tick(1600, 0.12, 50), hit)
    for hit in (8.4, 11.6, 38.9, 54.5): add(riser(1.6, 0.1), hit - 1.6)
elif style == 'C':
    pads(0.028)
    melody = [74, 76, 78, 81, 78, 76, 74, 71]
    for i, st in enumerate(np.arange(0.9, 55.0, 0.3)):
        ch = chord_at(st)
        m = (ch[[0, 2, 4, 3][i % 4]] + 12) if i % 8 != 7 else melody[(i // 8) % 8]
        add(marimba(m), st, 0.09 if i % 2 == 0 else 0.05, 0.5 + 0.3 * np.sin(i * 0.7))
    for st in np.arange(4.2, 55.0, 1.2):
        add(kick(0.14), st)
    # the first block lands with a bounce
    for k, (dt, g) in enumerate([(1.12, 0.3), (1.47, 0.12), (1.62, 0.05)]): add(kick(g), 0.4 + dt); add(clack(g * 0.6), 0.4 + dt)
    # landing clacks for each build: rain, framework, pyramid, field, globe, pillars, wordmark
    for start, span, count in ((4.6, 2.6, 70), (12.9, 1.8, 30), (21.8, 3.0, 50), (31.6, 2.0, 40), (43.4, 1.8, 25), (50.6, 1.6, 25), (54.8, 1.6, 30)):
        for c in range(count): add(clack(0.035 + rng.random() * 0.03), start + 0.9 + rng.random() * span, 1.0, rng.random())
    for hit in (4.2, 12.6, 21.4, 31.4, 43.2, 54.6): add(riser(1.5, 0.07), hit - 1.5)
    for hit in (8.0, 15.2, 35.0, 56.6): add(boom(0.22), hit)

for buf in (L, R):
    d = int(0.33 * SR); buf[d:] += buf[:-d] * 0.25
mix = np.stack([L, R], 1)
fade = np.clip((D - t) / 2.5, 0, 1) * np.clip(t / 0.5, 0, 1)
mix *= fade[:, None]; mix = np.tanh(mix * 1.6) / np.tanh(1.6); mix /= np.abs(mix).max() / 0.89
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
