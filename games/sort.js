/* Game: SORTING CONVEYOR (video-game version). Photos ride a factory belt; send each one into the right bin before the shift ends.
   Format: sorting conveyor. Nothing is lost when you miss: the photo bounces back onto the belt. Calm speeds, no flashing, no sound. */
import { T, txt, esc, shuffle, photos, play, photoSrc, award, stars, ROOT, gameWin, gameMiss } from "../site/kit.js?v=13";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";
import { createArcade, loadImg, photoCard, rr, reduced, controlsHTML } from "../site/arcade.js?v=3";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const FLAG = { hk: "hk", spain: "es", madrid: "madrid", vitoria: "vitoria" };
const COL = ["#e53935", "#1e88e5", "#43a047", "#fb8c00"];
let lvl = 0, best = {};

function intro() {
  stopSpeaking();
  const L = D.sort[lvl];
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Shift", "Turno")} ${lvl + 1} / ${D.sort.length}</p><h2>${esc(txt(L, "title"))}</h2>
    <p class="lede">${T("You run the sorting belt. Photos roll by. Press the right bin before they get away: tap the button, or press 1, 2, 3 on the keyboard.", "Manejas la cinta de clasificar. Pasan fotos. Pulsa el contenedor correcto: toca el botón o pulsa 1, 2, 3 en el teclado.")} <span id="ispk"></span></p>
    <p>${esc(txt(L, "help"))}</p><p><button class="btn btn--lg" id="go">${T("Start the shift", "Empezar el turno")}</button></p>`;
  document.getElementById("ispk").append(speakerButton(() => txt(L, "help")));
  document.getElementById("go").onclick = () => run();
}

async function run() {
  const L = D.sort[lvl], items = shuffle(L.items).map(it => ({ ...it, p: P.find(x => x.id === it.photo) }));
  await Promise.all(items.map(async it => { it.img = await loadImg(photoSrc(it.p)); }));
  const flags = {}; for (const b of L.baskets) if (FLAG[b.id]) flags[b.id] = await loadImg(`${ROOT}flags/${FLAG[b.id]}.png`);
  stage.innerHTML = `<div class="arcade" id="host"></div>${controlsHTML()}
    <div class="baskets arcade__bins" style="--n:${L.baskets.length}">${L.baskets.map((b, i) => `<button class="basket" type="button" data-id="${b.id}" data-theme="${b.theme}"><strong>${i + 1}. ${esc(txt(b, "name"))}</strong></button>`).join("")}</div>
    <p class="quiz__fb" id="fb" aria-live="polite">${T("Send each photo to its bin.", "Manda cada foto a su contenedor.")}</p>`;
  const fb = document.getElementById("fb"), n = L.baskets.length, shift = 80;
  const S = { belt: [], sorted: 0, mistakes: 0, left: shift, flying: [], over: false, bins: L.baskets.map((b, i) => ({ id: b.id, bounce: 0, x: 960 * (i + 0.5) / n })) };
  items.forEach((it, i) => S.belt.push({ it, x: -160 - i * 260, y: 150, state: "belt" }));
  const speed = () => (reduced() ? 55 : 80) + lvl * 15 + S.sorted * 2;
  const A = createArcade(document.getElementById("host"), {
    update(dt) {
      S.left -= dt; S.belt.forEach(o => { if (o.state === "belt") { o.x += speed() * dt; if (o.x > 1010) o.x = -170; } });
      S.flying.forEach(f => { f.t += dt / 0.55; });
      S.flying.filter(f => f.t >= 1).forEach(f => { S.flying.splice(S.flying.indexOf(f), 1); land(f); });
      S.bins.forEach(b => { b.bounce = Math.max(0, b.bounce - dt * 3); });
      if (!S.over && (S.left <= 0 || S.sorted === items.length)) { S.over = true; setTimeout(finish, 700); }
    },
    draw(c) {
      const bg = c.createLinearGradient(0, 0, 0, 540); bg.addColorStop(0, "#2b3a55"); bg.addColorStop(1, "#14213d"); c.fillStyle = bg; c.fillRect(0, 0, 960, 540);
      c.fillStyle = "#3d4f73"; for (let i = 0; i < 8; i++) c.fillRect(30 + i * 125, 20, 80, 14);
      /* belt: wide slats that slide slowly (low contrast, never a strobe) */
      c.fillStyle = "#4b5563"; c.fillRect(0, 250, 960, 40); const off = (A.t * speed()) % 80;
      c.fillStyle = "#5b6574"; for (let x = -80; x < 1040; x += 80) c.fillRect(x + off, 252, 40, 36);
      c.fillStyle = "#222c40"; c.fillRect(0, 290, 960, 10);
      const target = S.belt.filter(o => o.state === "belt" && o.x > -20 && o.x < 920).sort((a, b) => b.x - a.x)[0]; S.target = target;
      S.belt.forEach(o => { if (o.state !== "belt" || o.x < -150 || o.x > 960) return; photoCard(c, o.it.img, o.x - 75, 150, 150, 105, o === target ? "#fdd835" : "#fff"); });
      if (target) { c.fillStyle = "#fdd835"; c.beginPath(); c.moveTo(target.x, 140); c.lineTo(target.x - 12, 120); c.lineTo(target.x + 12, 120); c.fill(); }
      S.flying.forEach(f => { const t = f.t, x = f.fx + (f.tx - f.fx) * t, y = f.fy + (f.ty - f.fy) * t - Math.sin(t * Math.PI) * 70, s = 1 - 0.35 * t; photoCard(c, f.o.it.img, x - 75 * s, y - 52 * s, 150 * s, 105 * s); });
      S.bins.forEach((b, i) => {
        const x = b.x, y = 405 - Math.sin(b.bounce * Math.PI) * 14; c.fillStyle = COL[i % 4]; rr(c, x - 105, y, 210, 115, 14); c.fill();
        c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 105, y, 210, 18);
        if (flags[b.id]) { c.drawImage(flags[b.id], x - 36, y + 24, 72, 48); c.strokeStyle = "#fff"; c.lineWidth = 3; c.strokeRect(x - 36, y + 24, 72, 48); }
        c.fillStyle = "#fff"; c.font = "800 22px system-ui, sans-serif"; c.textAlign = "center"; c.fillText(txt(L.baskets[i], "name"), x, y + 100);
      });
      c.fillStyle = "#fff"; c.font = "800 24px system-ui, sans-serif"; c.textAlign = "left"; c.fillText(`${T("Sorted", "Clasificadas")}: ${S.sorted}/${items.length}`, 20, 50);
      c.textAlign = "right"; c.fillText(`${T("Time", "Tiempo")}: ${Math.max(0, Math.ceil(S.left))}`, 940, 50);
    },
    onPause(v) { document.getElementById("apause").textContent = v ? T("Play", "Seguir") : T("Pause", "Pausa"); }
  });
  A.cv.setAttribute("aria-label", T("Sorting belt game", "Juego de cinta de clasificar"));
  function land(f) {
    const o = f.o, bi = S.bins.findIndex(b => b.id === f.id), ok = o.it.cat === f.id;
    if (ok) {
      o.state = "done"; S.sorted++; S.bins[bi].bounce = 1; A.burst(f.tx, f.ty, COL[bi % 4]); A.float(f.tx, 380, "+10", "#fdd835");
      fb.textContent = `${T("Yes!", "¡Sí!")} ${txt(o.it.p, "name")}. ${txt(o.it.p, "caption")}`; gameWin(A.cv); if (ttsEnabled()) speak(txt(o.it.p, "name"));
    } else {
      S.mistakes++; A.shake(); o.state = "belt"; o.x = Math.max(60, Math.min(900, f.fx)); gameMiss();
      const rb = L.baskets.find(b => b.id === o.it.cat); fb.textContent = `${T("Not that bin.", "Ese contenedor no.")} ${txt(o.it.p, "name")} ${T("goes in", "va en")}: ${txt(rb, "name")}.`;
    }
  }
  function send(id) {
    if (S.over || A.paused || !S.target) return; const o = S.target, bi = S.bins.findIndex(b => b.id === id); if (bi < 0) return;
    o.state = "fly"; S.flying.push({ o, id, t: 0, fx: o.x, fy: 202, tx: S.bins[bi].x, ty: 440 });
  }
  stage.querySelectorAll(".basket").forEach(b => b.addEventListener("click", () => send(b.dataset.id)));
  const key = e => { const i = "123".indexOf(e.key); if (i >= 0 && i < n) send(L.baskets[i].id); if (e.key === "ArrowLeft") send(L.baskets[0].id); if (e.key === "ArrowRight") send(L.baskets[n - 1].id); };
  addEventListener("keydown", key);
  document.getElementById("apause").onclick = () => A.pause();
  function finish() {
    removeEventListener("keydown", key); A.stop();
    const frac = S.sorted / items.length, s = frac === 1 && S.mistakes <= 1 ? 3 : frac >= 0.8 ? 2 : 1; award("sort", s);
    const last = lvl === D.sort.length - 1;
    stage.innerHTML = `<h2>${frac === 1 ? T("Shift complete!", "¡Turno completado!") : T("Time is up. Good work!", "Se acabó el tiempo. ¡Buen trabajo!")}</h2><p>${stars(s)}</p>
      <p>${T(`You sorted ${S.sorted} of ${items.length} photos with ${S.mistakes} bounce-backs.`, `Clasificaste ${S.sorted} de ${items.length} fotos con ${S.mistakes} rebotes.`)}</p>
      <p><button class="btn btn--lg" id="nx">${last ? T("Play shift 1 again", "Jugar el turno 1 otra vez") : T("Next shift", "Siguiente turno")}</button> <button class="btn btn--ghost" id="rp">${T("Replay this shift", "Repetir este turno")}</button></p>`;
    document.getElementById("nx").onclick = () => { lvl = last ? 0 : lvl + 1; intro(); };
    document.getElementById("rp").onclick = () => run();
  }
  A.start();
}
intro();
