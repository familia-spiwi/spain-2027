"""Happy family-travel music, synthesised (numpy, no licence needed): 100 bpm, major key, ukulele-like strums,
glockenspiel tune, hand claps, shaker, soft kick and bass. Uses the instrument kit of Discovery Lab's music.py."""
import os, sys, wave
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../discovery-lab/tools/trailer"))
from music import Mix, hz, SR

def uke(M, m, d=0.5):
    t = M.tt(d); f = hz(m)
    return np.exp(-t * 7) * (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 12) + 0.25 * np.sin(6 * np.pi * f * t) * np.exp(-t * 20))

def glock(M, m, d=0.9):
    t = M.tt(d); f = hz(m)
    return np.exp(-t * 4.5) * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 14))

def render(total, starts, out, key=60):
    M = Mix(total, 2027)
    beat = 60 / 100; bar = 4 * beat; nb = int(total / bar) + 2
    I, V, vi, IV = [0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]
    P = [I, V, vi, IV]
    tune = [[12, 16, 19, 16], [14, 19, 23, 19], [16, 12, 9, 12], [17, 14, 12, 9]]
    strum = [0, 1, 1.5, 2.5, 3, 3.5]
    for i in range(nb):
        ch = [key + n for n in P[i % 4]]; s = i * bar
        M.add(s, M.pad([m - 12 for m in ch], bar, 0.25), 0.05)
        for k, t0 in enumerate(strum):                              # ukulele strum, down-up pattern
            for j, m in enumerate(ch if k % 2 == 0 else ch[::-1]): M.add(s + t0 * beat + j * 0.012, uke(M, m + 12), 0.07)
        if i >= 2:                                                  # glockenspiel tune enters after 2 bars
            for j, n in enumerate(tune[i % 4]): M.add(s + j * beat, glock(M, key + n + 12), 0.09 if j % 2 == 0 else 0.07)
        for j in range(4):
            M.add(s + j * beat, M.kick(0.3, 55, 70), 0.32)
            M.add(s + j * beat, M.bass(ch[0] - 24, beat * 0.8, 1.2), 0.17)
            if j % 2: M.add(s + j * beat, M.clap(), 0.11)
            for h in (0, 0.5): M.add(s + (j + h) * beat, M.shaker(), 0.05 if h else 0.035)
    for s in starts[1:]:                                            # soft whoosh into every cut
        t = M.tt(0.6); nz = np.convolve(M.rng.standard_normal(len(t)), np.ones(8) / 8, "same")
        M.add(max(0, s - 0.35), np.sin(np.pi * t / 0.6) ** 2 * nz, 0.12)
    mus = M.buf; fl = int(2.5 * SR); fi = int(0.3 * SR)
    mus[-fl:] *= np.linspace(1, 0, fl); mus[:fi] *= np.linspace(0, 1, fi)
    mus = np.tanh(1.2 * mus / (np.abs(mus).max() + 1e-9)); mus = mus / (np.abs(mus).max() + 1e-9) * 0.9
    with wave.open(out, "w") as wv:
        wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((mus * 32000).astype(np.int16).tobytes())

if __name__ == "__main__":
    render(20, [0], sys.argv[1] if len(sys.argv) > 1 else "family.wav")
