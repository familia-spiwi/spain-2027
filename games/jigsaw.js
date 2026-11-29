/* Game: PIECE BUILDER (video-game version of the Photo puzzle). Format: carry-and-assemble.
   Pieces lie on the workshop floor. Grab one, carry it to the frame and drop it where it belongs. A faint ghost of the photo helps. Wrong spot: the piece drops back and you try again. */
import { T, txt, esc, shuffle, photos, play, photoSrc, award, stars, gameWin, gameMiss } from "../site/kit.js?v=11";
import { speakerButton, stopSpeaking } from "../engine/accessibility.js?v=1";
import { createArcade, loadImg, rr, reduced, controlsHTML, pickAvatar, drawAvatar, getLook, padHTML, bindPad, dirOf } from "../site/arcade.js?v=2";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const LEVELS = [{ c: 2, r: 2 }, { c: 3, r: 2 }, { c: 3, r: 3 }, { c: 4, r: 3 }];
let lvl = 0, round = 0;

function menu() {
  stopSpeaking();
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Piece Builder", "Constructor de piezas")}</p><h2>${T("Build the photo!", "¡Construye la foto!")}</h2>
    <p class="lede">${T("Pieces lie on the floor. Walk to one and press Grab (or Space). Carry it to the frame and press Drop (or Space) on the right spot. A faint picture shows where it goes.", "Las piezas están en el suelo. Camina hasta una y pulsa Coger (o la barra espaciadora). Llévala al marco y pulsa Soltar (o espacio) en el sitio correcto. Una imagen tenue muestra dónde va.")}</p><div id="pick"></div>`;
  const p2 = document.getElementById("pick");
  pickAvatar(p2, () => { p2.innerHTML = `<p><button class="btn btn--lg" id="go">${T("Start building", "Empezar a construir")}</button></p>`; document.getElementById("go").onclick = run; });
}

async function run() {
  stopSpeaking();
  const { c: C, r: R } = LEVELS[lvl], id = D.jigsaw[(round + lvl) % D.jigsaw.length], p = P.find(x => x.id === id), img = await loadImg(photoSrc(p)), look = getLook();
  const FX = 450, FY = 100, FW = 480, FH = 320, cw = FW / C, ch = FH / R, ps = 0.55;
  const pieces = shuffle(Array.from({ length: C * R }, (_, i) => i)).map((i, k) => ({ i, x: 40 + (k % 4) * 100 + Math.random() * 14, y: 110 + Math.floor(k / 4) * 95 + Math.random() * 14, placed: false }));
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Level", "Nivel")} ${lvl + 1} / ${LEVELS.length}</p><div class="arcade" id="host"></div>${controlsHTML(`<button class="btn btn--lg" id="grab" type="button">${T("Grab / Drop", "Coger / Soltar")}</button>`)}${padHTML()}
    <p class="quiz__fb" id="fb" aria-live="polite">${T("Walk to a piece and press Grab.", "Camina hasta una pieza y pulsa Coger.")}</p>`;
  const fb = document.getElementById("fb"), hold = bindPad();
  let me = { x: 240, y: 470, face: 1, mv: false }, carry = null, drops = 0, finished = false, placed = 0;
  const A = createArcade(document.getElementById("host"), {
    update(dt) {
      if (finished) return; const [dx, dy] = dirOf(A, hold), sp = reduced() ? 170 : 230, n = Math.hypot(dx, dy) || 1;
      me.mv = !!(dx || dy); if (dx) me.face = dx; me.x = Math.max(30, Math.min(930, me.x + dx / n * sp * dt)); me.y = Math.max(70, Math.min(520, me.y + dy / n * sp * dt));
      if ((A.keys.has(" ") || A.keys.has("Enter")) && !A._sp) { A._sp = 1; act(); } if (!A.keys.has(" ") && !A.keys.has("Enter")) A._sp = 0;
    },
    draw(g) {
      g.fillStyle = "#c9b38a"; g.fillRect(0, 0, 960, 540); g.fillStyle = "#bba37a"; for (let i = 0; i < 24; i++) g.fillRect(i * 40, 0, 2, 540);
      g.fillStyle = "#6d4c2f"; rr(g, FX - 14, FY - 14, FW + 28, FH + 28, 12); g.fill(); g.fillStyle = "#efe6d2"; g.fillRect(FX, FY, FW, FH);
      if (img) { g.save(); g.globalAlpha = 0.22; const s = Math.max(FW / img.width, FH / img.height); g.beginPath(); g.rect(FX, FY, FW, FH); g.clip(); g.drawImage(img, FX + FW / 2 - img.width * s / 2, FY + FH / 2 - img.height * s / 2, img.width * s, img.height * s); g.restore(); }
      g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; for (let i = 1; i < C; i++) { g.beginPath(); g.moveTo(FX + i * cw, FY); g.lineTo(FX + i * cw, FY + FH); g.stroke(); } for (let j = 1; j < R; j++) { g.beginPath(); g.moveTo(FX, FY + j * ch); g.lineTo(FX + FW, FY + j * ch); g.stroke(); }
      const piece = (pc, x, y, s) => { const col = pc.i % C, row = Math.floor(pc.i / C), k = Math.max(FW / img.width, FH / img.height), ox = FX + FW / 2 - img.width * k / 2, oy = FY + FH / 2 - img.height * k / 2;
        g.save(); g.beginPath(); g.rect(x, y, cw * s, ch * s); g.clip(); g.drawImage(img, x - (FX + col * cw - ox) * s - 0 + 0, y - (FY + row * ch - oy) * s, img.width * k * s, img.height * k * s); g.restore(); g.strokeStyle = "#fff"; g.lineWidth = 3; g.strokeRect(x, y, cw * s, ch * s); };
      pieces.forEach(pc => { if (pc.placed) piece(pc, FX + (pc.i % C) * cw, FY + Math.floor(pc.i / C) * ch, 1); else if (pc !== carry && img) piece(pc, pc.x, pc.y, ps); });
      const near = !carry && pieces.find(pc => !pc.placed && Math.abs(me.x - (pc.x + cw * ps / 2)) < 60 && Math.abs(me.y - (pc.y + ch * ps / 2)) < 60);
      if (near) { g.strokeStyle = "#fdd835"; g.lineWidth = 4; g.strokeRect(near.x - 3, near.y - 3, cw * ps + 6, ch * ps + 6); }
      drawAvatar(g, me.x, me.y, 70, look, me.mv ? A.t : 0, me.face);
      if (carry && img) piece(carry, me.x - cw * ps / 2, me.y - 62 - ch * ps, ps);
      g.fillStyle = "#14213d"; g.font = "800 22px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(`${placed}/${pieces.length}`, 20, 44);
    },
    onPause(v) { document.getElementById("apause").textContent = v ? T("Play", "Seguir") : T("Pause", "Pausa"); }
  });
  A.cv.setAttribute("aria-label", T("Photo piece builder game", "Juego de construir la foto"));
  function act() {
    if (finished || A.paused) return;
    if (!carry) { const pc = pieces.filter(q => !q.placed).sort((a, b) => Math.hypot(me.x - (a.x + cw * ps / 2), me.y - (a.y + ch * ps / 2)) - Math.hypot(me.x - (b.x + cw * ps / 2), me.y - (b.y + ch * ps / 2)))[0];
      if (pc && Math.hypot(me.x - (pc.x + cw * ps / 2), me.y - (pc.y + ch * ps / 2)) < 90) { carry = pc; fb.textContent = T("Carry it to the frame and press Drop.", "Llévala al marco y pulsa Soltar."); } else fb.textContent = T("Walk closer to a piece.", "Acércate a una pieza."); return; }
    if (me.x > FX && me.x < FX + FW && me.y > FY - 20 && me.y < FY + FH + 90) {
      const col = Math.max(0, Math.min(C - 1, Math.floor((me.x - FX) / cw))), row = Math.max(0, Math.min(R - 1, Math.floor((me.y - 60 - FY) / ch))), slot = row * C + col;
      if (slot === carry.i) { carry.placed = true; placed++; A.burst(FX + col * cw + cw / 2, FY + row * ch + ch / 2, "#fdd835"); gameWin(A.cv); fb.textContent = T("It fits!", "¡Encaja!"); carry = null; if (placed === pieces.length) { finished = true; setTimeout(end, 900); } }
      else { drops++; gameMiss(); A.shake(); carry.x = Math.max(20, Math.min(380, me.x - 100)); carry.y = Math.max(90, Math.min(450, me.y)); fb.textContent = T("Not that spot. Look at the faint picture!", "Ese sitio no. ¡Mira la imagen tenue!"); carry = null; }
    } else { carry.x = Math.max(20, Math.min(380, me.x - cw * ps / 2)); carry.y = Math.max(90, Math.min(450, me.y - ch * ps / 2)); carry = null; fb.textContent = T("Dropped it. Pick it up again.", "La has soltado. Vuelve a cogerla."); }
  }
  document.getElementById("grab").onclick = act; document.getElementById("apause").onclick = () => A.pause();
  function end() {
    A.stop(); const s = drops <= 1 ? 3 : drops <= 4 ? 2 : 1; award("jigsaw", s); const last = lvl === LEVELS.length - 1;
    stage.innerHTML = `<h2>${T("You built it!", "¡Lo has construido!")}</h2><p>${stars(s)}</p><div class="word-head" style="max-width:520px"><img class="word-pic__img" style="width:160px;height:110px" src="${photoSrc(p)}" alt="${esc(txt(p, "name"))}"><p>${esc(txt(p, "name"))}: ${esc(txt(p, "caption"))} <span id="jfs"></span></p></div>
      <p><button class="btn btn--lg" id="nx">${last ? T("New photo from level 1", "Foto nueva desde el nivel 1") : T("Next level", "Siguiente nivel")}</button></p>`;
    document.getElementById("jfs").append(speakerButton(() => txt(p, "name") + ". " + txt(p, "caption")));
    document.getElementById("nx").onclick = () => { if (last) { lvl = 0; round++; } else lvl++; run(); };
  }
  A.start();
}
menu();
