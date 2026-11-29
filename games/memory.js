/* Game: MEMORY HALL (video-game version of Memory match). Format: adventure room (step and flip).
   Cards lie on the floor of a hall. Walk onto a card and press Flip (or Space). Find each photo and its name. Mismatched cards just turn back. No lives, no sound, no flashing. */
import { T, txt, esc, shuffle, photos, play, photoSrc, award, stars, gameWin, gameMiss } from "../site/kit.js?v=10";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";
import { createArcade, loadImg, photoCard, rr, reduced, controlsHTML, pickAvatar, drawAvatar, getLook, padHTML, bindPad, dirOf } from "../site/arcade.js?v=2";

const P = await photos(), D = await play();
const byId = id => P.find(p => p.id === id);
const stage = document.getElementById("stage");
let lvl = 0;

function menu() {
  stopSpeaking();
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Memory Hall", "Sala de la memoria")}</p><h2>${T("Walk, flip and match!", "¡Anda, gira y empareja!")}</h2>
    <p class="lede">${T("Cards lie on the floor. Walk onto a card and press Flip (or Space). Match each photo with its name. If they do not match, they turn back.", "Las cartas están en el suelo. Camina sobre una carta y pulsa Girar (o la barra espaciadora). Une cada foto con su nombre. Si no coinciden, se vuelven a girar.")}</p><div id="pick"></div>`;
  const p2 = document.getElementById("pick");
  pickAvatar(p2, () => { p2.innerHTML = `<p><button class="btn btn--lg" id="go">${T("Enter the hall", "Entrar en la sala")}</button></p>`; document.getElementById("go").onclick = run; });
}

async function run() {
  stopSpeaking();
  const ids = D.memory.levels[lvl], look = getLook();
  const cards = shuffle(ids.flatMap(id => [{ id, kind: "photo" }, { id, kind: "name" }]));
  await Promise.all(ids.map(async id => { byId(id).img = await loadImg(photoSrc(byId(id))); }));
  const cols = cards.length <= 6 ? 3 : 4, rows = Math.ceil(cards.length / cols), tw = 170, th = 104, gx = 40, gy = 26;
  const x0 = 480 - (cols * tw + (cols - 1) * gx) / 2, y0 = 76;
  cards.forEach((c, i) => { c.x = x0 + (i % cols) * (tw + gx); c.y = y0 + Math.floor(i / cols) * (th + gy); c.open = false; c.done = false; });
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Level", "Nivel")} ${lvl + 1} / ${D.memory.levels.length}</p><div class="arcade" id="host"></div>${controlsHTML(`<button class="btn btn--lg" id="flip" type="button">${T("Flip", "Girar")}</button>`)}${padHTML()}
    <p class="quiz__fb" id="fb" aria-live="polite">${T("Walk onto a card and press Flip.", "Camina sobre una carta y pulsa Girar.")}</p>`;
  const fb = document.getElementById("fb"), hold = bindPad();
  let me = { x: 480, y: 500, face: 1, mv: false }, moves = 0, matched = 0, openL = [], lock = false, finished = false;
  const under = () => cards.find(c => me.x > c.x - 6 && me.x < c.x + tw + 6 && me.y > c.y - 4 && me.y < c.y + th + 22);
  const A = createArcade(document.getElementById("host"), {
    update(dt) {
      if (finished) return; const [dx, dy] = dirOf(A, hold), sp = reduced() ? 170 : 230, n = Math.hypot(dx, dy) || 1;
      me.mv = !!(dx || dy); if (dx) me.face = dx; me.x = Math.max(30, Math.min(930, me.x + dx / n * sp * dt)); me.y = Math.max(60, Math.min(520, me.y + dy / n * sp * dt));
      if ((A.keys.has(" ") || A.keys.has("Enter")) && !A._sp) { A._sp = 1; flip(); } if (!A.keys.has(" ") && !A.keys.has("Enter")) A._sp = 0;
    },
    draw(c) {
      c.fillStyle = "#3b2f4a"; c.fillRect(0, 0, 960, 540); c.fillStyle = "#4a3d5c"; for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) c.fillRect(i * 80, j * 80, 80, 80);
      const u = under();
      cards.forEach(cd => {
        const p = byId(cd.id);
        if (cd.open || cd.done) {
          if (cd.kind === "photo") photoCard(c, p.img, cd.x, cd.y, tw, th, cd.done ? "#43a047" : "#fff");
          else { c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 10; c.fillStyle = cd.done ? "#43a047" : "#fff"; rr(c, cd.x, cd.y, tw, th, 10); c.fill(); c.restore(); c.fillStyle = cd.done ? "#fff" : "#14213d"; c.font = "800 19px system-ui, sans-serif"; c.textAlign = "center"; const w = txt(p, "name").split(" "); let l = "", ls = []; w.forEach(x => { if ((l + x).length > 16) { ls.push(l); l = ""; } l += x + " "; }); ls.push(l); ls.forEach((t, k) => c.fillText(t.trim(), cd.x + tw / 2, cd.y + th / 2 + 6 + (k - (ls.length - 1) / 2) * 22)); }
        } else {
          c.fillStyle = "#6a4c93"; rr(c, cd.x, cd.y, tw, th, 10); c.fill(); c.strokeStyle = u === cd ? "#fdd835" : "#b497d6"; c.lineWidth = u === cd ? 5 : 3; c.stroke(); c.fillStyle = "#b497d6"; c.beginPath(); c.arc(cd.x + tw / 2, cd.y + th / 2, 18, 0, 7); c.fill();
        }
      });
      drawAvatar(c, me.x, me.y, 70, look, me.mv ? A.t : 0, me.face);
      c.fillStyle = "#fff"; c.font = "800 22px system-ui, sans-serif"; c.textAlign = "left"; c.fillText(`${T("Moves", "Movimientos")}: ${moves}`, 20, 40); c.textAlign = "right"; c.fillText(`${matched}/${ids.length}`, 940, 40);
    },
    onPause(v) { document.getElementById("apause").textContent = v ? T("Play", "Seguir") : T("Pause", "Pausa"); }
  });
  A.cv.setAttribute("aria-label", T("Memory hall game", "Juego de la sala de la memoria"));
  function flip() {
    if (lock || finished || A.paused) return; const cd = under(); if (!cd || cd.open || cd.done) return;
    cd.open = true; openL.push(cd);
    if (openL.length === 2) {
      moves++; const [a, b] = openL;
      if (a.id === b.id && a.kind !== b.kind) {
        a.done = b.done = true; matched++; openL = []; const p = byId(a.id); A.burst(a.x + tw / 2, a.y + th / 2, "#43a047"); A.burst(b.x + tw / 2, b.y + th / 2, "#fdd835"); gameWin(A.cv);
        fb.textContent = `${txt(p, "name")}. ${txt(p, "caption")}`; if (ttsEnabled()) speak(txt(p, "name"));
        if (matched === ids.length) { finished = true; setTimeout(end, 900); }
      } else { lock = true; gameMiss(); fb.textContent = T("Not a pair. Remember where they are!", "No es pareja. ¡Recuerda dónde están!"); setTimeout(() => { a.open = b.open = false; openL = []; lock = false; }, 1300); }
    }
  }
  document.getElementById("flip").onclick = flip; document.getElementById("apause").onclick = () => A.pause();
  function end() {
    A.stop(); const pairs = ids.length, s = moves <= pairs + 2 ? 3 : moves <= pairs * 2 ? 2 : 1; award("memory", s); const last = lvl === D.memory.levels.length - 1;
    stage.innerHTML = `<h2>${T("You matched them all!", "¡Las has unido todas!")}</h2><p>${stars(s)} ${T(`in ${moves} moves.`, `en ${moves} movimientos.`)}</p>
      <p><button class="btn btn--lg" id="nx">${last ? T("Play again from level 1", "Jugar otra vez desde el nivel 1") : T("Next level", "Siguiente nivel")}</button></p>`;
    document.getElementById("nx").onclick = () => { lvl = last ? 0 : lvl + 1; run(); };
  }
  A.start();
}
menu();
