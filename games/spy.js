/* Game: PHOTO SAFARI (video-game version of I spy). Format: open world with a quest (hidden-object hunt).
   Read the riddle, explore the park with your character, walk up to the matching photo sign and take its picture.
   A wrong picture only greys the sign out and gives a hint. No lives, no sound, no flashing. */
import { T, txt, esc, shuffle, pick, photos, play, photoSrc, award, stars, gameWin, gameMiss, gameBonus } from "../site/kit.js?v=15";
import { speakerButton, speak, stopSpeaking } from "../engine/accessibility.js?v=2";
import { createArcade, loadImg, photoCard, rr, reduced, controlsHTML, pickAvatar, drawAvatar, getLook } from "../site/arcade.js?v=3";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const ROUNDS = 6, WW = 1800, WH = 1000;
const SPOTS = [[300, 250], [900, 180], [1500, 260], [380, 760], [980, 700], [1520, 780]];
const OK = p => !/^(flag|p-|cur-|logo|map-|earth|wx-hot|wx-rain|wx-nice|h-|r-|a-|f-|s-)/.test(p.id) && !/^(flag|logo|extra|plan)$/.test(p.place);
const BIOMES = [{ bg: "#8bc96b", path: "#c9a96e", patch: "#79b85a", tree: "#2e7d32", name: "park" }, { bg: "#f3e3ab", path: "#e2cb7e", patch: "#ead58b", tree: "#2e9e4f", name: "beach" }, { bg: "#33496f", path: "#52668f", patch: "#2c4066", tree: "#1a2a47", name: "night" }, { bg: "#a9cf7a", path: "#d6b98a", patch: "#98c26a", tree: "#c0572b", name: "autumn" }];

function menu() {
  stopSpeaking();
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Photo Safari", "Safari fotográfico")}</p><h2>${T("Find it and take the picture!", "¡Encuéntralo y haz la foto!")}</h2>
    <p class="lede">${T("Read the riddle, then explore the park. Walk up to the sign you think matches and press Take photo (or Space). Wrong sign? It just fades, try another.", "Lee la adivinanza y explora el parque. Acércate al cartel que creas correcto y pulsa Hacer foto (o la barra espaciadora). ¿Cartel equivocado? Solo se apaga, prueba otro.")}</p><div id="pick"></div>`;
  const pk2 = document.getElementById("pick");
  pickAvatar(pk2, () => { pk2.innerHTML = `<p><button class="btn btn--lg" id="go">${T("Start the safari", "Empezar el safari")}</button></p>`; document.getElementById("go").onclick = run; });
}

async function run() {
  const look = getLook(), set = pick(D.spy, ROUNDS);
  const trees = Array.from({ length: 46 }, (_, i) => ({ x: (i * 397) % WW, y: (i * 613) % WH, s: 26 + (i * 7) % 20 })).filter(t => !SPOTS.some(s => Math.hypot(t.x - s[0], t.y - s[1]) < 130));
  stage.innerHTML = `<div class="arcade" id="host"></div>${controlsHTML(`<button class="btn" id="shot" type="button">${T("Take photo", "Hacer foto")}</button><button class="btn" id="hint" type="button">${T("Hint", "Pista")}</button><span id="sspk"></span>`)}
    <div class="pad"><span></span><button class="btn" id="bu" type="button" aria-label="${T("Up", "Arriba")}">^</button><span></span><button class="btn" id="bl" type="button" aria-label="${T("Left", "Izquierda")}">&lt;</button><button class="btn" id="bd" type="button" aria-label="${T("Down", "Abajo")}">v</button><button class="btn" id="br" type="button" aria-label="${T("Right", "Derecha")}">&gt;</button></div>
    <p class="quiz__fb" id="fb" aria-live="polite">${T("Walk with the arrow keys or the buttons.", "Anda con las flechas o los botones.")}</p>`;
  const fb = document.getElementById("fb"), hold = { u: 0, d: 0, l: 0, r: 0 };
  [["bu", "u"], ["bd", "d"], ["bl", "l"], ["br", "r"]].forEach(([id, k]) => { const b = document.getElementById(id); b.addEventListener("pointerdown", e => { e.preventDefault(); hold[k] = 1; }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => hold[k] = 0)); });
  let biome = BIOMES[0], coins = [], got = 0, round = 0, score = 0, signs, target, tries = 0, hinted = false, T0, me = { x: 900, y: 460, face: 1, mv: false }, cam = { x: 420, y: 190 }, locked = false;
  async function load() {
    T0 = set[round]; target = P.find(p => p.id === T0.photo); tries = 0; hinted = false; locked = false;
    const pool = shuffle(P.filter(p => OK(p) && p.id !== T0.photo && txt(p, "name") !== txt(target, "name"))).slice(0, 5), all = shuffle([target, ...pool]); biome = BIOMES[round % BIOMES.length];
    coins = shuffle(Array.from({ length: 14 }, () => [80 + Math.random() * (WW - 160), 80 + Math.random() * (WH - 160)])).filter(c => !SPOTS.some(s => Math.hypot(c[0] - s[0], c[1] - s[1]) < 110)).slice(0, 9).map(c => ({ x: c[0], y: c[1], got: false })); got = 0;
    signs = await Promise.all(all.map(async (p, i) => ({ p, img: await loadImg(photoSrc(p)), x: SPOTS[i][0], y: SPOTS[i][1], off: false, ok: false })));
    me.x = 900; me.y = 460; document.getElementById("sspk").replaceChildren(speakerButton(() => T("I spy with my little eye… ", "Veo, veo… ") + txt(T0, "clue")));
    fb.textContent = T("New riddle! Explore and find the matching sign.", "¡Nueva adivinanza! Explora y encuentra el cartel.");
  }
  await load();
  const near = () => signs.filter(s => !s.off && Math.hypot(me.x - s.x, me.y - s.y) < 110).sort((a, b) => Math.hypot(me.x - a.x, me.y - a.y) - Math.hypot(me.x - b.x, me.y - b.y))[0];
  const A = createArcade(document.getElementById("host"), {
    update(dt) {
      const k = A.keys, sp = reduced() ? 170 : 230;
      const dx = ((k.has("ArrowRight") || k.has("d") || hold.r) ? 1 : 0) - ((k.has("ArrowLeft") || k.has("a") || hold.l) ? 1 : 0), dy = ((k.has("ArrowDown") || k.has("s") || hold.d) ? 1 : 0) - ((k.has("ArrowUp") || k.has("w") || hold.u) ? 1 : 0);
      const n = Math.hypot(dx, dy) || 1; me.mv = !!(dx || dy); if (dx) me.face = dx; me.x = Math.max(30, Math.min(WW - 30, me.x + dx / n * sp * dt)); me.y = Math.max(40, Math.min(WH - 30, me.y + dy / n * sp * dt));
      coins.forEach(k => { if (!k.got && Math.hypot(me.x - k.x, me.y - k.y) < 34) { k.got = true; got++; gameBonus(5); A.burst(k.x - cam.x, k.y - cam.y, "#fdd835", 6); fb.textContent = T(`Coin! ${got} of ${coins.length}`, `¡Moneda! ${got} de ${coins.length}`); } });
      cam.x += (me.x - 480 - cam.x) * Math.min(1, dt * 4); cam.y += (me.y - 300 - cam.y) * Math.min(1, dt * 4); cam.x = Math.max(0, Math.min(WW - 960, cam.x)); cam.y = Math.max(0, Math.min(WH - 540, cam.y));
      if ((k.has(" ") || k.has("Enter")) && !A._sp) { A._sp = 1; shoot(); } if (!k.has(" ") && !k.has("Enter")) A._sp = 0;
    },
    draw(c) {
      c.save(); c.translate(-cam.x, -cam.y);
      c.fillStyle = biome.bg; c.fillRect(0, 0, WW, WH); c.fillStyle = biome.path; c.fillRect(0, 440, WW, 90); c.fillRect(840, 0, 80, WH); c.fillStyle = biome.patch;
      for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse((i * 211) % WW, (i * 337) % WH, 60, 22, 0, 0, 7); c.fill(); }
      trees.forEach(t => { c.fillStyle = "#6d4c2f"; c.fillRect(t.x - 5, t.y, 10, t.s); c.fillStyle = biome.tree; c.beginPath(); c.arc(t.x, t.y - 4, t.s, 0, 7); c.fill(); });
      coins.forEach(k => { if (k.got) return; const bounce = Math.sin(A.t * 3 + k.x) * 3; c.fillStyle = "#fdd835"; c.strokeStyle = "#b8860b"; c.lineWidth = 3; c.beginPath(); c.arc(k.x, k.y + bounce, 11, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#b8860b"; c.font = "800 13px system-ui, sans-serif"; c.textAlign = "center"; c.fillText("$", k.x, k.y + bounce + 5); });
      const nr = near();
      signs.forEach(s => {
        c.fillStyle = "#6d4c2f"; c.fillRect(s.x - 6, s.y + 40, 12, 60); c.save(); c.globalAlpha = s.off ? 0.35 : 1;
        photoCard(c, s.img, s.x - 80, s.y - 56, 160, 112, s.ok ? "#43a047" : nr === s ? "#fdd835" : "#fff"); c.restore();
      });
      drawAvatar(c, me.x, me.y, 74, look, me.mv ? A.t : 0, me.face); c.restore();
      c.fillStyle = "rgba(20,33,61,.88)"; rr(c, 20, 14, 920, 64, 14); c.fill(); c.fillStyle = "#fff"; c.font = "700 20px system-ui, sans-serif"; c.textAlign = "left";
      const line = T("I spy with my little eye… ", "Veo, veo… ") + txt(T0, "clue"); wrap(c, line, 36, 40, 890, 24);
      c.textAlign = "right"; c.fillStyle = "#14213d"; c.font = "800 22px system-ui, sans-serif"; c.fillText(`${round + 1} / ${set.length}`, 940, 510);
      if (nr) { c.textAlign = "center"; c.fillStyle = "#14213d"; rr(c, 330, 470, 300, 40, 10); c.fill(); c.fillStyle = "#fff"; c.font = "700 18px system-ui, sans-serif"; c.fillText(T("Press Space or Take photo", "Pulsa Espacio o Hacer foto"), 480, 496); }
    },
    onPause(v) { document.getElementById("apause").textContent = v ? T("Play", "Seguir") : T("Pause", "Pausa"); }
  });
  function wrap(c, text, x, y, w, lh) { let line = ""; for (const wd of text.split(" ")) { const t = line + wd + " "; if (c.measureText(t).width > w && line) { c.fillText(line, x, y); line = wd + " "; y += lh; } else line = t; } c.fillText(line, x, y); }
  A.cv.setAttribute("aria-label", T("Photo safari game", "Juego de safari fotográfico"));
  function shoot() {
    if (locked || A.paused) return; const s = near(); if (!s) { fb.textContent = T("Walk up to a sign first.", "Acércate primero a un cartel."); return; }
    if (s.p.id === target.id) {
      locked = true; s.ok = true; if (tries === 0 && !hinted) score++; A.burst(s.x - cam.x, s.y - cam.y, "#fdd835"); gameWin(A.cv);
      fb.innerHTML = `<strong>${T("Found it!", "¡Lo encontraste!")}</strong> ${esc(txt(target, "name"))}. ${esc(txt(target, "caption"))}`; speak(txt(target, "name"));
      setTimeout(async () => { round++; if (round >= set.length) return end(); await load(); }, 2200);
    } else { tries++; s.off = true; A.shake(); gameMiss(); fb.textContent = T("Not that one. Look again!", "Ese no. ¡Mira otra vez!"); }
  }
  document.getElementById("shot").onclick = shoot;
  document.getElementById("hint").onclick = () => { hinted = true; signs.filter(s => s.p.id !== target.id && !s.off).slice(0, 3).forEach(s => s.off = true); fb.textContent = T("Three wrong signs faded away.", "Tres carteles equivocados se han apagado."); };
  document.getElementById("apause").onclick = () => A.pause();
  function end() {
    A.stop(); const s = score >= ROUNDS - 1 ? 3 : score >= Math.ceil(ROUNDS / 2) ? 2 : 1; award("spy", s);
    stage.innerHTML = `<h2>${T("Super spotter!", "¡Supervigía!")}</h2><p>${stars(s)}</p><p>${T(`You found ${score} of ${ROUNDS} on the first try.`, `Encontraste ${score} de ${ROUNDS} a la primera.`)}</p>
      <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
    document.getElementById("again").onclick = run;
  }
  A.start();
}
menu();
