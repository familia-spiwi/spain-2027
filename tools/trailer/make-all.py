"""Record and build both trailers calmly: waits until the CPU is quiet, records one scene per browser run,
re-records any clip that came out blank, then builds English and Spanish one after the other.
usage: python make-all.py <workdir>   (needs the local server on port 8127)"""
import sys, os, subprocess, time, shutil
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../.."))
W = sys.argv[1]
SCENES = ["home", "wheel", "timers", "route", "games", "walk", "map", "learn", "places", "plan"]

def cpu():
    out = subprocess.run(["wmic", "cpu", "get", "loadpercentage"], capture_output=True, text=True).stdout.split()
    return int(out[1]) if len(out) > 1 and out[1].isdigit() else 0

def wait_quiet(limit=1800):
    t0 = time.time()
    while time.time() - t0 < limit:
        busy = "build.py" in subprocess.run(["wmic", "process", "where", "name='python.exe'", "get", "CommandLine"], capture_output=True, text=True).stdout.replace(os.path.basename(__file__), "")
        if not busy and cpu() < 50: return
        time.sleep(15)

def frame_ok(path, at):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(at), "-i", path, "-frames:v", "1", "-vf", "scale=160:90", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    if len(raw) < 160 * 90: return False
    a = np.frombuffer(raw[:160 * 90], np.uint8).reshape(90, 160).astype(float)
    return a.std() > 10 and 25 < a.mean() < 245      # not blank, not all white, not all black

def scene_line(d, s):
    for l in open(f"{d}/scenes.txt"):
        if l.split() and l.split()[0] == s: return l.split()
    return None

for lang in ("en", "es"):
    d = f"{W}/{lang}"; os.makedirs(d, exist_ok=True)
    for s in SCENES:
        for attempt in range(3):
            wait_quiet()
            r = subprocess.run([sys.executable, f"{HERE}/record.py", d, lang, s], cwd=ROOT, capture_output=True, text=True, timeout=400)
            ln = scene_line(d, s) if os.path.exists(f"{d}/scenes.txt") else None
            v = f"{d}/{s}.webm"
            ok = r.returncode == 0 and ln and os.path.exists(v)
            if ok:
                st = float(ln[1]) + (2.5 if s == "walk" else 1.0)
                ok = frame_ok(v, st) and frame_ok(v, st + 3)
            print(lang, s, "attempt", attempt + 1, "ok" if ok else "BAD", flush=True)
            if ok: break
            time.sleep(10)

for lang in ("en", "es"):
    d = f"{W}/{lang}"
    for f in os.listdir(d):
        if f.startswith(("s_", "h", "o_", "cut", "music", "voice")) and not f.endswith(".webm"): os.remove(f"{d}/{f}")
    wait_quiet()
    subprocess.run([sys.executable, f"{HERE}/build.py", d, lang, f"{d}/trailer-{lang}.mp4"], check=True)
    print("built", lang, flush=True)
