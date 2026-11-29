/* Game: LETTER RUNNER (video-game version of the Spanish word builder). Format: collect-in-order maze (Pac-Man style).
   Run through the maze and pick up the letters of the Spanish word in the right order. Friendly robots patrol: if one bumps you,
   you go back to the start ledge (no points lost). No sound, no flashing. */
import { T, esc, shuffle, photos, play, photoSrc, award, stars, gameWin, gameMiss } from "../site/kit.js?v=13";
import { speakerButton, speak, stopSpeaking } from "../engine/accessibility.js?v=2";
import { createArcade, loadImg, rr, reduced, controlsHTML, pickAvatar, drawAvatar, getLook } from "../site/arcade.js?v=3";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const MAP = ["################", "#..............#", "#.####.##.####.#", "#..............#", "#.##.######.##.#", "#..............#", "#.####.##.####.#", "#..............#", "################"];
const TS = 60, ROWS = MAP.length, COLS = MAP[0].length;
const wall = (c, r) => r < 0 || c < 0 || r >= ROWS || c >= COLS || MAP[r][c] === "#";

function menu() {
  stopSpeaking();
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Letter Runner", "Corredor de letras")}</p><h2>${T("Collect the Spanish word!", "¡Recoge la palabra en español!")}</h2>
    <p class="lede">${T("Run through the maze and pick up the letters in the right order. Look at the picture to know the word. If a robot bumps you, you just go back to the start.", "Corre por el laberinto y recoge las letras en el orden correcto. Mira la foto para saber la palabra. Si un robot te choca, vuelves al inicio.")}</p>
    <div id="pick"></div>`;
  const pick = document.getElementById("pick");
  pickAvatar(pick, () => { pick.innerHTML = `<p><button class="btn btn--lg" id="go">${T("Start running", "Empezar a correr")}</button></p>`; document.getElementById("go").onclick = run; });
}

async function run() {
  const list = shuffle(D.words).slice(0, 5), look = getLook();
  let wi = 0, bumps = 0, wordsClean = 0;
  stage.innerHTML = `<div class="word-head" id="whead"></div><div class="arcade" id="host"></div>${controlsHTML(`<button class="btn" id="say" type="button">${T("Say it", "Decirlo")}</button>`)}
    <div class="pad"><span></span><button class="btn" id="bu" type="button" aria-label="${T("Up", "Arriba")}">^</button><span></span><button class="btn" id="bl" type="button" aria-label="${T("Left", "Izquierda")}">&lt;</button><button class="btn" id="bd" type="button" aria-label="${T("Down", "Abajo")}">v</button><button class="btn" id="br" type="button" aria-label="${T("Right", "Derecha")}">&gt;</button></div>
    <p class="quiz__fb" id="fb" aria-live="polite">${T("Move with the arrow keys or the buttons.", "Muévete con las flechas o los botones.")}</p>`;
  const fb = document.getElementById("fb"), head = document.getElementById("whead");
  const hold = { u: 0, d: 0, l: 0, r: 0 };
  [["bu", "u"], ["bd", "d"], ["bl", "l"], ["br", "r"]].forEach(([id, k]) => { const b = document.getElementById(id); b.addEventListener("pointerdown", e => { e.preventDefault(); hold[k] = 1; }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => hold[k] = 0)); });
  let W, tokens, bots, c = 0, me, bumpedThis, img;
  const floor = () => { const o = []; for (let r = 1; r < ROWS - 1; r++) for (let q = 1; q < COLS - 1; q++) if (!wall(q, r) && !(r === 7 && q < 3)) o.push([q, r]); return shuffle(o); };
  async function load() {
    W = list[wi]; const p = P.find(x => x.id === W.photo); img = await loadImg(photoSrc(p)); const letters = [...W.word.toUpperCase()]; c = 0; bumpedThis = false;
    const spots = floor(), extra = shuffle([..."AEIOURSTLNDMPCBGV"].filter(ch => !letters.includes(ch))).slice(0, 2);
    tokens = [...letters, ...extra].map((ch, i) => ({ ch, col: spots[i][0], row: spots[i][1], got: false }));
    bots = [{ x: 8 * TS, y: 1.5 * TS, vx: 100, vy: 0 }, { x: 10 * TS, y: 5.5 * TS, vx: -100, vy: 0 }];
    me = { x: 1.5 * TS, y: 7.5 * TS, face: 1, moving: false };
    head.innerHTML = `<img class="word-pic__img" src="${photoSrc(p)}" alt="${esc(W.en)}"><div><p class="eyebrow eyebrow--dot">${T("Word", "Palabra")} ${wi + 1} / ${list.length}</p><p class="lede">${T("Spanish word for", "Palabra en español para")} <strong>${esc(W.en)}</strong> <span id="wspk"></span></p></div>`;
    document.getElementById("wspk").append(speakerButton(() => T("Collect the Spanish word for ", "Recoge la palabra en español para ") + W.en));
  }
  await load();
  const A = createArcade(document.getElementById("host"), {
    update(dt) {
      const k = A.keys, sp = reduced() ? 150 : 200;
      let dx = ((k.has("ArrowRight") || k.has("d") || hold.r) ? 1 : 0) - ((k.has("ArrowLeft") || k.has("a") || hold.l) ? 1 : 0), dy = ((k.has("ArrowDown") || k.has("s") || hold.d) ? 1 : 0) - ((k.has("ArrowUp") || k.has("w") || hold.u) ? 1 : 0);
      me.moving = !!(dx || dy); if (dx) me.face = dx;
      const R = 13, free = (x, y) => !wall(Math.floor((x - R) / TS), Math.floor((y - R) / TS)) && !wall(Math.floor((x + R) / TS), Math.floor((y - R) / TS)) && !wall(Math.floor((x - R) / TS), Math.floor((y + R) / TS)) && !wall(Math.floor((x + R) / TS), Math.floor((y + R) / TS));
      /* steering help: when you walk along a corridor, you are gently pulled to its middle so corners never snag */
      if (dx && !dy) { const ty = (Math.floor(me.y / TS) + 0.5) * TS, d = ty - me.y; if (Math.abs(d) > 0.5 && Math.abs(d) < 30) { const st = Math.sign(d) * Math.min(Math.abs(d), sp * dt * 1.2); if (free(me.x, me.y + st)) me.y += st; } }
      if (dy && !dx) { const tx = (Math.floor(me.x / TS) + 0.5) * TS, d = tx - me.x; if (Math.abs(d) > 0.5 && Math.abs(d) < 30) { const st = Math.sign(d) * Math.min(Math.abs(d), sp * dt * 1.2); if (free(me.x + st, me.y)) me.x += st; } }
      if (dx && free(me.x + dx * sp * dt, me.y)) me.x += dx * sp * dt; if (dy && free(me.x, me.y + dy * sp * dt)) me.y += dy * sp * dt;
      /* if still blocked on one axis, slide toward the nearest opening */
      if (dx && !free(me.x + dx * sp * dt, me.y)) { const ty = (Math.floor(me.y / TS) + 0.5) * TS; if (Math.abs(ty - me.y) > 1 && free(me.x, me.y + Math.sign(ty - me.y) * sp * dt)) me.y += Math.sign(ty - me.y) * sp * dt; }
      if (dy && !free(me.x, me.y + dy * sp * dt)) { const tx = (Math.floor(me.x / TS) + 0.5) * TS; if (Math.abs(tx - me.x) > 1 && free(me.x + Math.sign(tx - me.x) * sp * dt, me.y)) me.x += Math.sign(tx - me.x) * sp * dt; }
      for (const t of tokens) {
        if (t.got) continue; const tx = (t.col + 0.5) * TS, ty = (t.row + 0.5) * TS;
        if (Math.hypot(me.x - tx, me.y - ty) < 34) {
          const need = [...W.word.toUpperCase()][c];
          if (t.ch === need && tokens.filter(z => z.got).length === c) { t.got = true; c++; A.burst(tx, ty, "#fdd835"); A.float(tx, ty - 20, "+10", "#fdd835"); gameWin(A.cv); if (c === W.word.length) done(); }
          else if (!t.warned) { t.warned = true; A.float(tx, ty - 20, T("Not yet", "Aún no"), "#fff"); setTimeout(() => t.warned = false, 1500); }
        }
      }
      bots.forEach(b => { const nx = b.x + b.vx * dt; if (wall(Math.floor((nx + Math.sign(b.vx) * 26) / TS), Math.floor(b.y / TS))) b.vx = -b.vx; else b.x = nx;
        if (Math.hypot(me.x - b.x, me.y - b.y) < 36) { me.x = 1.5 * TS; me.y = 7.5 * TS; bumps++; bumpedThis = true; A.shake(); gameMiss(); A.float(me.x, me.y - 40, T("Back to start!", "¡Al inicio!"), "#fff"); } });
    },
    draw(g) {
      g.fillStyle = "#101a35"; g.fillRect(0, 0, 960, 540);
      for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { if (MAP[r][q] === "#") { g.fillStyle = r === 0 ? "#1d2c55" : "#2f4a8a"; rr(g, q * TS + 2, r * TS + 2, TS - 4, TS - 4, 8); g.fill(); } else { g.fillStyle = (q + r) % 2 ? "#e9f1ff" : "#dbe8ff"; g.fillRect(q * TS, r * TS, TS, TS); } }
      const letters = [...W.word.toUpperCase()]; const sw = 52, x0 = 480 - letters.length * sw / 2;
      letters.forEach((ch, i) => { g.fillStyle = i < c ? "#43a047" : "#0b1430"; rr(g, x0 + i * sw + 3, 8, sw - 6, 44, 8); g.fill(); g.fillStyle = "#fff"; g.font = "800 30px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(i < c ? ch : (i === c ? "?" : "_"), x0 + i * sw + sw / 2, 41); });
      tokens.forEach(t => { if (t.got) return; const x = (t.col + 0.5) * TS, y = (t.row + 0.5) * TS + Math.sin(A.t * 3 + t.col) * 3; g.fillStyle = "#fdd835"; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.strokeStyle = "#b8860b"; g.lineWidth = 3; g.stroke(); g.fillStyle = "#14213d"; g.font = "800 26px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(t.ch, x, y + 9); });
      bots.forEach(b => { g.fillStyle = "#90a4ae"; rr(g, b.x - 24, b.y - 22, 48, 44, 12); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(b.x - 9, b.y - 4, 7, 0, 7); g.arc(b.x + 9, b.y - 4, 7, 0, 7); g.fill(); g.fillStyle = "#14213d"; g.beginPath(); g.arc(b.x - 9 + Math.sign(b.vx) * 2, b.y - 4, 3, 0, 7); g.arc(b.x + 9 + Math.sign(b.vx) * 2, b.y - 4, 3, 0, 7); g.fill(); g.fillStyle = "#e53935"; g.fillRect(b.x - 8, b.y + 8, 16, 4); });
      drawAvatar(g, me.x, me.y + 6, 66, look, me.moving ? A.t : 0, me.face);
    },
    onPause(v) { document.getElementById("apause").textContent = v ? T("Play", "Seguir") : T("Pause", "Pausa"); }
  });
  A.cv.setAttribute("aria-label", T("Letter maze game", "Juego del laberinto de letras"));
  async function done() {
    if (!bumpedThis) wordsClean++; speak(W.word, "es"); fb.innerHTML = `<strong>${esc(W.word)}!</strong> ${esc(W.en)}.`; A.pause(true);
    setTimeout(async () => { wi++; if (wi >= list.length) return end(); await load(); fb.textContent = T("Next word: go!", "Siguiente palabra: ¡vamos!"); A.pause(false); }, 1600);
  }
  document.getElementById("apause").onclick = () => A.pause();
  document.getElementById("say").onclick = () => speak(W.word, "es");
  function end() {
    A.stop(); const s = bumps <= 1 ? 3 : bumps <= 4 ? 2 : 1; award("words", s);
    stage.innerHTML = `<h2>${T("Word wizard!", "¡Mago de las palabras!")}</h2><p>${stars(s)}</p><p>${T(`${wordsClean} of ${list.length} words with no robot bumps.`, `${wordsClean} de ${list.length} palabras sin choques con robots.`)}</p>
      <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
    document.getElementById("again").onclick = run;
  }
  A.start();
}
menu();
