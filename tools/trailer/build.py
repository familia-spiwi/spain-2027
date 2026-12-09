"""Build the site trailer. usage: python build.py <workdir> <en|es> <out.mp4>
workdir: <scene>.webm + scenes.txt from record.py. Voice = Diego's ElevenLabs clone (Discovery Lab el.py), music = family_music.py."""
import sys, os, subprocess, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "../../../discovery-lab/tools/trailer"))
W, LANG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
ES = LANG == "es"
FB = "C:/Windows/Fonts/segoeuib.ttf"; FR = "C:/Windows/Fonts/segoeui.ttf"; FX = "C:/Windows/Fonts/seguibl.ttf"
if not os.path.exists(FX): FX = FB
RED, GOLD = (214, 40, 40), (255, 196, 0)
FPS, XF = 30, 0.35
e = lambda en, es: es if ES else en

# key, scene, kicker, headline, voice line, min seconds
SEG = [
 ("hook", None, e("SPAIN AND HK 2027", "ESPAÑA Y HK 2027"), e("OUR BIG FAMILY TRIP", "NUESTRO GRAN VIAJE"),
  e("This is our family website for the big trip to Spain, to see our family.", "Esta es nuestra web familiar para el gran viaje a España, a ver a la familia."), 6.0),
 ("wheel", "wheel", e("FIND ANYTHING", "ENCUENTRA TODO"), e("ONE WHEEL, SIX CHOICES", "UNA RUEDA, SEIS OPCIONES"),
  e("Lost? Just tap the wheel and we take you there.", "¿Perdido? Toca la rueda y te llevamos."), 4.6),
 ("route", "route", e("THE ROUTE", "LA RUTA"), e("5 PLACES, 1 ADVENTURE", "5 LUGARES, 1 AVENTURA"),
  e("Dunedin, Auckland, Hong Kong, Madrid, Vitoria. Yes, lots of planes.", "Dunedin, Auckland, Hong Kong, Madrid y Vitoria. Sí, muchos aviones."), 5.5),
 ("walk", "walk", e("PLAY", "JUEGA"), e("WALK ROUND DISNEYLAND", "PASEA POR DISNEYLAND"),
  e("Leo learns by playing: games, quizzes, even Disneyland.", "Leo aprende jugando: juegos, preguntas, ¡y hasta Disneyland!"), 5.5),
 ("map", "map", e("PLAY", "JUEGA"), e("MAP MISSIONS", "MISIONES EN EL MAPA"), "", 3.0),
 ("games", "games", e("PLAY", "JUEGA"), e("GAMES WITH NO LOSING", "JUEGOS SIN PERDER"), "", 3.0),
 ("places", "places", e("LEARN", "APRENDE"), e("HONG KONG UP CLOSE", "HONG KONG DE CERCA"),
  e("Real culture, history and science.", "Cultura, historia y ciencia de verdad."), 4.2),
 ("learn", "learn", e("LEARN", "APRENDE"), e("COLLECT FACT CARDS", "COLECCIONA TARJETAS"), "", 3.0),
 ("plan", "plan", e("PLAN", "PLANIFICA"), e("FLIGHTS, HOTELS, INSURANCE", "VUELOS, HOTELES, SEGURO"),
  e("For the grown-ups: flights, hotels and insurance.", "Para los mayores: vuelos, hoteles y seguro."), 4.6),
 ("timers", "timers", e("COUNTDOWN", "CUENTA ATRÁS"), e("THE DAYS TO GO", "LOS DÍAS QUE FALTAN"),
  e("The countdown is on. The suitcases? Not yet.", "La cuenta atrás ha empezado. ¿Las maletas? Todavía no."), 4.8),
 ("end", None, "", "", e("Spain and Hong Kong, here we come!", "¡España y Hong Kong, allá vamos!"), 3.6),
]
print("chars", sum(len(x[4]) for x in SEG))
if "--count" in sys.argv: sys.exit()

SC = {}
for l in open(f"{W}/scenes.txt"):
    p = l.split()
    if p: SC[p[0]] = (float(p[1]), [int(x) for x in p[2:]] or None)

def run(cmd): subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode().strip())
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS), "-an"]

import el
for k, _, _, _, line, _ in SEG:
    if line and not os.path.exists(f"{W}/v_{k}.mp3"): el.tts(line, LANG, f"{W}/v_{k}.mp3")  # never pay twice

def overlay(kicker, head, path, big=False):
    im = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    sh = Image.new("RGBA", (1280, 720), (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
    d.rectangle([0, 500, 1280, 720], fill=(0, 0, 0, 150)); sh = sh.filter(ImageFilter.GaussianBlur(45))
    im.alpha_composite(sh); d = ImageDraw.Draw(im)
    fk = ImageFont.truetype(FB, 24); fh = ImageFont.truetype(FX, 84 if big else 60)
    tw = d.textlength(kicker, font=fk); y0 = 530 if big else 565
    d.rounded_rectangle([56, y0, 56 + tw + 36, y0 + 40], radius=20, fill=RED + (255,))
    d.text((74, y0 + 5), kicker, font=fk, fill=(255, 255, 255))
    d.rectangle([56, y0 + 56, 62, y0 + 56 + (92 if big else 66)], fill=GOLD + (255,))
    d.text((80, y0 + 52), head, font=fh, fill=(0, 0, 0, 150)); d.text((76, y0 + 48), head, font=fh, fill=(255, 255, 255))
    im.save(path)

def src(scene, frac=0.0, L=4.0):
    st, crop = SC[scene]; st += 2.0 if scene == 'walk' else 0.6; total = dur(f"{W}/{scene}.webm") - st - 0.3
    start = st + max(0, (total - L) * frac)
    vf = f"crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]},scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720," if crop else ""
    speed = max(1.0, min(1.6, total / L)) if frac == 0 else 1.0
    return start, vf, speed

def clip(scene, L, out, ov=None, frac=0.0, punch=False):
    st, vf, speed = src(scene, frac, L)
    sp = f"setpts=(PTS-STARTPTS)/{speed:.3f}," if speed > 1 else "setpts=PTS-STARTPTS,"
    zoom = "scale=1344:756,crop=1280:720," if punch else ""
    base = f"{sp}fps={FPS},{vf}{zoom}scale=1280:720,tpad=stop_mode=clone:stop_duration=30"
    if ov:
        fc = (f"[0:v]{base}[b];[1:v]format=rgba,fade=t=in:st=0.12:d=0.3:alpha=1[o];"
              f"[b][o]overlay=x='-220*pow(max(0\\,1-(t-0.12)/0.45)\\,3)':y=0,trim=duration={L}[v]")
        run(["ffmpeg", "-y", "-ss", f"{st:.2f}", "-i", f"{W}/{scene}.webm", "-loop", "1", "-i", ov, "-filter_complex", fc, "-map", "[v]", "-t", f"{L:.2f}"] + ENC + [out])
    else:
        run(["ffmpeg", "-y", "-ss", f"{st:.2f}", "-i", f"{W}/{scene}.webm", "-vf", base + f",trim=duration={L}", "-t", f"{L:.2f}"] + ENC + [out])

def endcard(L, out):
    px = np.zeros((720, 1280, 3), np.uint8)
    yy = np.linspace(0, 1, 720)[:, None]; xx = np.linspace(0, 1, 1280)[None, :]
    px[..., 0] = 20 + 30 * xx; px[..., 1] = 40 + 50 * yy; px[..., 2] = 90 + 60 * (1 - yy)
    base = Image.fromarray(px)
    f1 = ImageFont.truetype(FX, 110); f2 = ImageFont.truetype(FB, 44); f3 = ImageFont.truetype(FR, 30)
    n = int(L * FPS)
    proc = subprocess.Popen(["ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1280x720", "-r", str(FPS), "-i", "-"] + ENC + [out],
                            stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for i in range(n):
        t = i / FPS; fr = base.copy(); d = ImageDraw.Draw(fr)
        ease = lambda t0: 1 - (1 - min(1, max(0, (t - t0) / 0.35))) ** 3
        for j, c in enumerate([(0, 36, 125), (222, 41, 16), (255, 196, 0), (0, 150, 64)]):   # NZ, HK, Spain, Basque colours
            w = int(300 * ease(0.05 * j)); d.rectangle([80 + j * 75, 200, 80 + j * 75 + min(70, w), 208], fill=c)
        a = ease(0.1); d.text((80 - int(70 * (1 - a)), 230), e("Spain and HK 2027", "España y HK 2027"), font=f1, fill=tuple(int(255 * a) for _ in range(3)))
        a = ease(0.25); d.text((84 - int(70 * (1 - a)), 370), e("Dunedin · Hong Kong · Madrid · Vitoria", "Dunedin · Hong Kong · Madrid · Vitoria"), font=f2, fill=tuple(int(c * a) for c in GOLD))
        a = ease(0.4); d.text((86, 440), e("Our family trip to see the family in Spain", "Nuestro viaje en familia para ver a la familia en España"), font=f3, fill=tuple(int(230 * a) for _ in range(3)))
        proc.stdin.write(fr.tobytes())
    proc.stdin.close(); proc.wait()

vids, lens = [], []
for k, scene, kick, head, line, mn in SEG:
    vd = dur(f"{W}/v_{k}.mp3") if line else 0
    L = round(max(vd + 0.5, mn), 2); out = f"{W}/s_{k}.mp4"
    if k == "hook":
        picks = [("walk", 0.55), ("map", 0.6), ("places", 0.3), ("home", 0.4)]
        per = L / len(picks); cuts = []
        for j, (s, fr) in enumerate(picks):
            cf = f"{W}/h{j}.mp4"; clip(s, per, cf, frac=fr, punch=True); cuts.append(cf)
        open(f"{W}/hl.txt", "w").write("".join(f"file '{c}'\n" for c in cuts))
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", f"{W}/hl.txt", "-c", "copy", f"{W}/hook_raw.mp4"])
        overlay(kick, head, f"{W}/o_{k}.png", big=True)
        run(["ffmpeg", "-y", "-i", f"{W}/hook_raw.mp4", "-loop", "1", "-i", f"{W}/o_{k}.png", "-filter_complex",
             f"[1:v]format=rgba,fade=t=in:st=0.1:d=0.3:alpha=1[o];[0:v][o]overlay=x='-260*pow(max(0\\,1-(t-0.1)/0.5)\\,3)':y=0,trim=duration={L},fade=t=in:d=0.3[v]",
             "-map", "[v]"] + ENC + [out])
    elif k == "end":
        endcard(L, out)
    else:
        overlay(kick, head, f"{W}/o_{k}.png"); clip(scene, L, out, ov=f"{W}/o_{k}.png")
    vids.append(out); lens.append(L)

TRANS = ["fade", "slideleft", "smoothleft", "circleopen", "slideup", "smoothleft", "slideleft", "wipeleft", "fadeblack"]
inputs = sum([["-i", v] for v in vids], [])
fc, prev, off, starts = [], "[0:v]", 0.0, [0.0]
for i in range(1, len(vids)):
    off += lens[i - 1] - XF; starts.append(off)
    fc.append(f"{prev}[{i}:v]xfade=transition={TRANS[(i - 1) % len(TRANS)]}:duration={XF}:offset={off:.3f}[x{i}]"); prev = f"[x{i}]"
total = starts[-1] + lens[-1]
run(["ffmpeg", "-y"] + inputs + ["-filter_complex", ";".join(fc), "-map", prev] + ENC + [f"{W}/cut.mp4"])

import family_music
family_music.render(total, starts, f"{W}/music.wav")

vin, vfc, vl = [], [], []
for i, (k, *_r) in enumerate(SEG):
    if not SEG[i][4]: continue
    n = len(vl); vin += ["-i", f"{W}/v_{k}.mp3"]; d = int((starts[i] + (0.15 if i == 0 else 0.25)) * 1000)
    vfc.append(f"[{n}:a]aformat=channel_layouts=stereo:sample_rates=48000,adelay={d}|{d}[a{n}]"); vl.append(f"[a{n}]")
vfc.append("".join(vl) + f"amix=inputs={len(vl)}:normalize=0,apad,atrim=duration={total:.2f}[v]")
run(["ffmpeg", "-y"] + vin + ["-filter_complex", ";".join(vfc), "-map", "[v]", f"{W}/voice.wav"])

run(["ffmpeg", "-y", "-i", f"{W}/cut.mp4", "-i", f"{W}/voice.wav", "-i", f"{W}/music.wav", "-filter_complex",
     "[2:a]aformat=channel_layouts=stereo,volume=0.45[m];[1:a]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=450[dm];"
     "[v1][dm]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.2[a]",
     "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "23", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", OUT])
print("done", OUT, round(dur(OUT), 1), "s", round(os.path.getsize(OUT) / 1e6, 1), "MB")
