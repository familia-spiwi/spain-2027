"""Record the site for the trailer, one short video per scene (visible Edge: headless Edge cannot draw the 3D walk).
usage: python record.py <workdir> <en|es> [scene ...]
Needs the local server: python -m http.server 8127 in the project folder.
Writes <scene>.webm plus scenes.txt lines: scene start_seconds [crop x y w h] (crop = canvas to blow up to full frame)."""
import sys, asyncio, time, glob, os, shutil
from playwright.async_api import async_playwright
BASE = "http://localhost:8127/"
OUT, LANG = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3:]
PG = None

async def go(path, wait=2500):
    await PG.goto(BASE + path, wait_until="domcontentloaded", timeout=60000); await PG.wait_for_timeout(wait)
    await PG.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")

async def glide(px, ms):
    steps = int(ms / 30)
    for i in range(steps):
        f = (i + 1) / steps; g = i / steps
        await PG.evaluate(f"window.scrollBy(0,{px * ((f*f*(3-2*f)) - (g*g*(3-2*g))):.2f})"); await PG.wait_for_timeout(30)

async def to(sel, off=-90):
    await PG.evaluate(f"(()=>{{const e=document.querySelector({sel!r});if(e){{e.scrollIntoView({{block:'start'}});window.scrollBy(0,{off})}}}})()"); await PG.wait_for_timeout(500)

async def keys(seq):
    for k, ms in seq:
        for x in k.split("+"): await PG.keyboard.down(x)
        await PG.wait_for_timeout(ms)
        for x in k.split("+"): await PG.keyboard.up(x)

async def rect(sel):
    return await PG.evaluate(f"(()=>{{const r=document.querySelector({sel!r}).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}})()")

# each scene: async fn returning optional crop; START marks the moment the good footage begins
async def s_home():
    await go("index.html", 3000); return None
async def s_timers():
    await go("index.html", 2500); await to("#hkdays", -140); return None
async def s_route():
    await go("plan/", 2500); await to(".route-v", -160); return None
async def s_games():
    await go("games/", 3000); return None
async def s_walk():
    await go("places/disneyland/", 2000); await to("#walk")
    await PG.evaluate("document.getElementById('walkstart').click()"); await PG.wait_for_timeout(9000)
    await PG.evaluate("document.querySelector('#walkhost canvas').scrollIntoView({block:'center'})"); await PG.wait_for_timeout(800)
    return await rect("#walkhost canvas")
async def s_map():
    await go("places/disneyland/", 2000); await to("#game")
    await PG.evaluate("document.getElementById('gmstart').click()"); await PG.wait_for_timeout(1500)
    await PG.evaluate("document.querySelector('#gmhost canvas').scrollIntoView({block:'center'})"); await PG.wait_for_timeout(500)
    return await rect("#gmhost canvas")
async def s_wheel():
    await go("index.html", 3000); await to("#hub", -150); return None
async def s_learn():
    await go("learn/", 3000); return None
async def s_places():
    await go("places/hong-kong/", 3500); return None
async def s_plan():
    await go("plan/booking/", 3500); return None
async def s_insure():
    await go("plan/insurance/", 2500); return None

async def walk_act():
    for k, ms in [("ArrowUp", 1500), ("ArrowUp+ArrowLeft", 900), ("ArrowUp", 1800), ("ArrowUp+ArrowRight", 1000), ("ArrowUp", 1800), ("ArrowUp+ArrowLeft", 800), ("ArrowUp", 1800)]:
        for x in ("1", "2", "3"):   # a guide question may be open: answer it so the walk goes on
            await PG.keyboard.press(x); await PG.wait_for_timeout(120)
        await keys([(k, ms)])

async def wheel_act():
    for i in (0, 1, 2, 3, 4, 5):
        await PG.evaluate(f"document.querySelector('.hub__seg[data-i=\"{i}\"]').dispatchEvent(new MouseEvent('click',{{bubbles:true}}))"); await PG.wait_for_timeout(1000)

ACT = {  # what happens after START
    "home": lambda: PG.wait_for_timeout(7000),
    "timers": lambda: glide(450, 6000),
    "route": lambda: glide(700, 7000),
    "games": lambda: glide(300, 6000),
    "walk": lambda: walk_act(),
    "map": lambda: keys([("ArrowUp", 1800), ("ArrowUp+ArrowLeft", 1500), ("ArrowRight", 1400), ("ArrowUp+ArrowRight", 1500), ("ArrowUp", 1200)]),
    "wheel": lambda: wheel_act(),
    "learn": lambda: glide(1400, 7000),
    "places": lambda: glide(1500, 7000),
    "plan": lambda: glide(1300, 7000),
    "insure": lambda: glide(700, 5000),
}
SETUP = {"home": s_home, "timers": s_timers, "route": s_route, "games": s_games, "walk": s_walk, "map": s_map, "wheel": s_wheel,
         "learn": s_learn, "places": s_places, "plan": s_plan, "insure": s_insure}

async def main():
    global PG
    lines = []
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="msedge", headless=False, args=["--window-size=1300,820", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
        for name in (ONLY or list(SETUP)):
            d = f"{OUT}/_{name}"; shutil.rmtree(d, ignore_errors=True)
            ctx = await b.new_context(viewport={"width": 1280, "height": 720}, record_video_dir=d, record_video_size={"width": 1280, "height": 720})
            await ctx.add_init_script(f"localStorage.setItem('dl-lang','{LANG}');localStorage.setItem('spain27-player-chosen','1');")
            PG = await ctx.new_page(); t0 = time.time()
            crop = await SETUP[name]()
            st = time.time() - t0
            await ACT[name]()
            await ctx.close()
            v = glob.glob(d + "/*.webm")[0]; shutil.move(v, f"{OUT}/{name}.webm"); shutil.rmtree(d, ignore_errors=True)
            lines.append(f"{name} {st:.2f}" + ("" if not crop else " " + " ".join(map(str, crop))))
            print(lines[-1], flush=True)
        await b.close()
    old = {}
    if os.path.exists(f"{OUT}/scenes.txt"):
        for l in open(f"{OUT}/scenes.txt"): old[l.split()[0]] = l.strip()
    for l in lines: old[l.split()[0]] = l
    open(f"{OUT}/scenes.txt", "w").write("\n".join(old.values()))

asyncio.run(main())
