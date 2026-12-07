/* Disneyland map video game (top-down, Canvas 2D, shared arcade engine).
   Walk your character round a simplified park map, follow the arrow, finish missions (find a land, find a ride),
   collect coins and meet characters. No timer, no losing, Pause button, no sound, nothing flashes. */
import { T, esc, award, mark } from "../../site/kit.js?v=15";
import { createArcade, rr, drawAvatar, getLook, controlsHTML, padHTML, bindPad, dirOf, reduced } from "../../site/arcade.js?v=3";
import { LANDS, RIDES } from "./lands.js?v=3";

const W = 960, H = 640;
const L = id => LANDS.find(l => l.id === id);
const box = l => ({ x: l.p[0] / 100 * W, y: l.p[1] / 100 * H, w: l.p[2] / 100 * W, h: l.p[3] / 100 * H });
const nm = l => T(l.n[0], l.n[1]);
const shuffle = a => a.slice().sort(() => Math.random() - .5);

export function mountMapGame(host) {
  host.innerHTML = `<div class="arcade">${controlsHTML(`<span id="mgmsg" class="muted" role="status" aria-live="polite"></span>`)}<div id="mgcv"></div>${padHTML()}
  <p class="muted">${T("Move with the arrow keys, W A S D, the buttons, or tap the map where you want to walk.", "Muévete con las flechas, W A S D, los botones o toca el mapa donde quieras ir.")}</p></div>`;
  const msg = host.querySelector("#mgmsg");
  const hold = bindPad();
  const look = getLook();
  const gate = { x: W / 2, y: H * 0.95 };
  const P = { x: gate.x, y: gate.y - 10, face: 1, walk: 0, tx: null, ty: null };
  const spd = reduced() ? 150 : 210;

  /* pins = rides as points on the map */
  const pins = []; LANDS.forEach(l => { const b = box(l); (RIDES[l.id] || []).forEach((r, k) => pins.push({ land: l, k, name: r[0], d: T(r[1], r[2]), x: b.x + b.w * r[3] / 100, y: b.y + b.h * r[4] / 100, seen: false })); });

  /* missions: every land, plus 4 rides, mixed */
  const ms = shuffle(LANDS).map(l => ({ kind: "land", l, text: T(l.q[0], l.q[1]) }));
  shuffle(pins).slice(0, 4).forEach((p, i) => ms.splice(1 + i * 2 + 1, 0, { kind: "ride", p, text: T(`Find the ride "${p.name}" in ${p.land.n[0]}.`, `Encuentra la atracción «${p.name}» en ${p.land.n[1]}.`) }));
  let mi = 0, score = 0, coinsGot = 0, wrong = 0, done = false, banner = null;
  const target = () => ms[mi] && (ms[mi].kind === "land" ? (() => { const b = box(ms[mi].l); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; })() : ms[mi].p);

  /* coins along the paths */
  const coins = []; LANDS.forEach(l => { const b = box(l), ex = b.x + b.w / 2, ey = b.y + b.h / 2; for (let i = 1; i <= 4; i++) { const t = i / 5, mx = gate.x, my = (ey + gate.y) / 2; coins.push({ x: (1 - t) * (1 - t) * gate.x + 2 * (1 - t) * t * mx + t * t * ex, y: (1 - t) * (1 - t) * gate.y + 2 * (1 - t) * t * my + t * t * ey, got: false }); } });

  /* characters wandering the paths (simple coloured friends) */
  const friends = Array.from({ length: 6 }, (_, i) => ({ l: LANDS[i % LANDS.length], t: Math.random(), dir: Math.random() < .5 ? 1 : -1, c: ["#e53935", "#1e88e5", "#fdd835", "#8e24aa", "#43a047", "#fb8c00"][i] }));
  const along = (l, t) => { const b = box(l), ex = b.x + b.w / 2, ey = b.y + b.h / 2, mx = gate.x, my = (ey + gate.y) / 2; return { x: (1 - t) * (1 - t) * gate.x + 2 * (1 - t) * t * mx + t * t * ex, y: (1 - t) * (1 - t) * gate.y + 2 * (1 - t) * t * my + t * t * ey }; };

  const visited = new Set(); let inLand = null;
  const say = (head, body, ms2 = 4) => { banner = { head, body, life: ms2 }; msg.textContent = head + " " + body; };
  const missionText = () => { if (ms[mi]) { msg.textContent = `${T("Mission", "Misión")} ${mi + 1}/${ms.length}: ${ms[mi].text}`; } };

  function finish() {
    done = true; const stars = wrong <= 2 ? 3 : wrong <= 6 ? 2 : 1; award("disney-map", stars);
    say(T("All missions done!", "¡Todas las misiones hechas!"), T(`Score ${score}. Coins ${coinsGot}. Stars: ${stars} of 3.`, `Puntos ${score}. Monedas ${coinsGot}. Estrellas: ${stars} de 3.`), 99);
    const again = document.createElement("button"); again.className = "btn btn--signal"; again.type = "button"; again.textContent = T("Play again", "Jugar otra vez");
    again.onclick = () => { A.stop(); mountMapGame(host); }; host.querySelector(".arcade__bar").appendChild(again);
  }

  function update(dt) {
    let [dx, dy] = dirOf(A, hold);
    if (dx || dy) { P.tx = null; } else if (P.tx != null) { const vx = P.tx - P.x, vy = P.ty - P.y, d = Math.hypot(vx, vy); if (d < 6) P.tx = null; else { dx = vx / d; dy = vy / d; } }
    const n = Math.hypot(dx, dy) || 1; P.x = Math.max(16, Math.min(W - 16, P.x + dx / n * spd * dt)); P.y = Math.max(30, Math.min(H - 8, P.y + dy / n * spd * dt));
    if (dx) P.face = dx > 0 ? 1 : -1; P.walk = (dx || dy) ? P.walk + dt : 0;
    if (banner) { banner.life -= dt; if (banner.life <= 0) { banner = null; missionText(); } }
    coins.forEach(c => { if (!c.got && Math.hypot(c.x - P.x, c.y - P.y) < 22) { c.got = true; coinsGot++; score += 5; A.float(c.x, c.y - 10, "+5", "#fdd835"); } });
    friends.forEach(f => { f.t += f.dir * dt * 0.06 * (reduced() ? .5 : 1); if (f.t > 1 || f.t < 0.05) { f.dir *= -1; f.t = Math.max(0.05, Math.min(1, f.t)); if (f.t <= 0.05) f.l = LANDS[Math.floor(Math.random() * LANDS.length)]; } });
    /* which land am I in? */
    const here = LANDS.find(l => { const b = box(l); return P.x > b.x && P.x < b.x + b.w && P.y > b.y && P.y < b.y + b.h; }) || null;
    if (here !== inLand) {
      inLand = here;
      if (here && !done) {
        const m = ms[mi];
        if (!visited.has(here.id)) { visited.add(here.id); score += 10; mark("found", "dis-land-" + here.id, 1); }
        if (m && m.kind === "land" && m.l === here) { score += 100; A.burst(P.x, P.y - 20, here.c); A.float(P.x, P.y - 40, "+100", "#fff"); say(T("Yes! You found it.", "¡Sí! Lo has encontrado."), (T(here.things[0], here.things_es[0])), 3.5); mi++; if (mi >= ms.length) finish(); }
        else if (m && m.kind === "land") { wrong++; say(T(`This is ${here.n[0]}.`, `Esto es ${here.n[1]}.`), T(here.things[0], here.things_es[0]) + " " + T("Follow the yellow arrow!", "¡Sigue la flecha amarilla!"), 3.5); }
        else say(nm(here), T(here.things[0], here.things_es[0]), 3);
      }
    }
    pins.forEach(p => { if (Math.hypot(p.x - P.x, p.y - P.y) < 22) {
      if (!p.seen) { p.seen = true; score += 15; mark("found", "dis-ride-" + p.land.id + "-" + p.k, 1); }
      const m = ms[mi];
      if (!done && m && m.kind === "ride" && m.p === p) { score += 150; A.burst(p.x, p.y, "#fdd835", 20); A.float(p.x, p.y - 30, "+150", "#fff"); say(p.name, p.d, 4.5); mi++; if (mi >= ms.length) finish(); }
      else if (!banner || banner.head !== p.name) say(p.name, p.d, 3.5);
    } });
  }

  function draw(ctx, A) {
    ctx.fillStyle = "#cfe8c0"; ctx.fillRect(0, 0, W, H);
    /* grass dots */
    ctx.fillStyle = "#bddcae"; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc((i * 137) % W, (i * 89) % H, 3, 0, 7); ctx.fill(); }
    /* paths */
    ctx.strokeStyle = "#ead9b5"; ctx.lineWidth = 26; ctx.lineCap = "round";
    LANDS.forEach(l => { const b = box(l); ctx.beginPath(); ctx.moveTo(gate.x, gate.y); ctx.quadraticCurveTo(gate.x, (b.y + b.h / 2 + gate.y) / 2, b.x + b.w / 2, b.y + b.h / 2); ctx.stroke(); });
    /* lands */
    LANDS.forEach(l => { const b = box(l); ctx.save(); ctx.shadowColor = "rgba(0,0,0,.2)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; rr(ctx, b.x, b.y, b.w, b.h, 22); ctx.fillStyle = l.c; ctx.fill(); ctx.restore();
      ctx.lineWidth = 3; ctx.strokeStyle = visited.has(l.id) ? "#2e7d32" : "rgba(0,0,0,.25)"; rr(ctx, b.x, b.y, b.w, b.h, 22); ctx.stroke();
      ctx.fillStyle = "#14213d"; ctx.font = "800 19px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(nm(l), b.x + b.w / 2, b.y + 26);
      if (visited.has(l.id)) { ctx.fillStyle = "#2e7d32"; ctx.beginPath(); ctx.arc(b.x + b.w - 20, b.y + 20, 11, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + b.w - 25, b.y + 20); ctx.lineTo(b.x + b.w - 21, b.y + 25); ctx.lineTo(b.x + b.w - 14, b.y + 15); ctx.stroke(); } });
    /* castle in the middle of Fantasyland */
    const f = L("fantasy"); if (f) { const b = box(f), cx = b.x + b.w / 2, cy = b.y + b.h * .55; ctx.fillStyle = "#e1bee7"; ctx.fillRect(cx - 26, cy - 20, 52, 34); ctx.fillStyle = "#7b1fa2"; [[-26, 0], [0, -14], [26, 0]].forEach(([ox, oy]) => { ctx.beginPath(); ctx.moveTo(cx + ox - 10, cy - 20 + oy); ctx.lineTo(cx + ox, cy - 44 + oy); ctx.lineTo(cx + ox + 10, cy - 20 + oy); ctx.fill(); }); }
    /* gate */
    ctx.fillStyle = "#c62828"; rr(ctx, gate.x - 70, gate.y - 14, 140, 28, 8); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(T("Gate and station", "Puerta y estación"), gate.x, gate.y + 5);
    /* coins */
    coins.forEach(c => { if (c.got) return; const s = reduced() ? 1 : Math.abs(Math.cos(A.t * 2 + c.x)); ctx.fillStyle = "#fbc02d"; ctx.beginPath(); ctx.ellipse(c.x, c.y, 8 * Math.max(.3, s), 8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#f57f17"; ctx.lineWidth = 2; ctx.stroke(); });
    /* ride pins */
    const m = ms[mi];
    pins.forEach(p => { const isT = m && m.kind === "ride" && m.p === p; ctx.fillStyle = p.seen ? "#2e7d32" : isT ? "#fdd835" : "#d84315"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, isT ? 12 : 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.font = "600 11px system-ui, sans-serif"; const tw = ctx.measureText(p.name).width + 8; ctx.fillStyle = "rgba(255,255,255,.9)"; rr(ctx, p.x - tw / 2, p.y + 13, tw, 16, 5); ctx.fill(); ctx.fillStyle = "#14213d"; ctx.textAlign = "center"; ctx.fillText(p.name, p.x, p.y + 25); });
    /* friends */
    friends.forEach(fr => { const q = along(fr.l, fr.t); ctx.fillStyle = fr.c; ctx.beginPath(); ctx.arc(q.x, q.y - 12, 9, 0, 7); ctx.fill(); ctx.fillRect(q.x - 7, q.y - 4, 14, 14); ctx.fillStyle = "#14213d"; ctx.beginPath(); ctx.arc(q.x - 7, q.y - 20, 4, 0, 7); ctx.arc(q.x + 7, q.y - 20, 4, 0, 7); ctx.fill(); });
    /* player */
    drawAvatar(ctx, P.x, P.y - 22, 46, look, P.walk, P.face);
    if (P.tx != null) { ctx.strokeStyle = "rgba(20,33,61,.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.tx, P.ty, 10, 0, 7); ctx.stroke(); }
    /* arrow to target */
    const tg = !done && target(); if (tg) { const a = Math.atan2(tg.y - P.y, tg.x - P.x), d = Math.hypot(tg.x - P.x, tg.y - P.y); if (d > 50) { ctx.save(); ctx.translate(P.x + Math.cos(a) * 40, P.y - 20 + Math.sin(a) * 40); ctx.rotate(a); ctx.fillStyle = "#fdd835"; ctx.strokeStyle = "#14213d"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    /* HUD */
    ctx.fillStyle = "rgba(20,33,61,.85)"; rr(ctx, 10, 10, 250, 34, 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 16px system-ui, sans-serif"; ctx.textAlign = "left";
    ctx.fillText(`${T("Score", "Puntos")} ${score}   ${T("Coins", "Monedas")} ${coinsGot}   ${Math.min(mi, ms.length)}/${ms.length}`, 22, 33);
    /* banner or mission */
    const head = banner ? banner.head : m ? `${T("Mission", "Misión")} ${mi + 1}: ` : "", body = banner ? banner.body : m ? m.text : "";
    if (head || body) { ctx.font = "600 16px system-ui, sans-serif"; const lines = wrap(ctx, body, W - 320); const bh = 34 + lines.length * 20; ctx.fillStyle = banner ? "rgba(255,255,255,.95)" : "rgba(253,216,53,.95)"; rr(ctx, 270, 8, W - 280, bh, 12); ctx.fill();
      ctx.fillStyle = "#14213d"; ctx.textAlign = "left"; ctx.font = "800 17px system-ui, sans-serif"; ctx.fillText(head, 288, 32); ctx.font = "600 16px system-ui, sans-serif"; lines.forEach((ln, i) => ctx.fillText(ln, 288, 54 + i * 20)); }
  }
  function wrap(ctx, s, mw) { const out = []; let cur = ""; String(s).split(" ").forEach(w => { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > mw && cur) { out.push(cur); cur = w; } else cur = t; }); if (cur) out.push(cur); return out.slice(0, 4); }

  const A = createArcade(host.querySelector("#mgcv"), { w: W, h: H, update, draw, onPause: v => { host.querySelector("#apause").textContent = v ? T("Play", "Jugar") : T("Pause", "Pausa"); } });
  A.cv.style.width = "100%"; A.cv.style.height = "auto"; A.cv.style.borderRadius = "1rem"; A.cv.style.touchAction = "none";
  A.cv.setAttribute("aria-label", T("Map game: walk round the park", "Juego del mapa: pasea por el parque"));
  A.cv.addEventListener("pointerdown", e => { const r = A.cv.getBoundingClientRect(); P.tx = (e.clientX - r.left) / r.width * W; P.ty = (e.clientY - r.top) / r.height * H; });
  host.querySelector("#apause").onclick = () => A.pause();
  missionText(); A.start();
  return A;
}
