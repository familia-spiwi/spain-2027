/* Shared arcade engine for the video-game versions of the games (Canvas 2D, no libraries).
   - game state lives in the game; this file only gives: a responsive canvas, a fixed-step loop that pauses when the tab is hidden,
     particles and floating text, a gentle screen shake (off with Reduce motion), cached images, an avatar and an avatar picker.
   - Safety: nothing flashes; effects fade slowly; reduced motion removes shake and slows everything. No sound. */
import { pk, T, esc } from "./kit.js?v=10";

export const reduced = () => document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const IMGS = new Map();
export function loadImg(src) {
  if (IMGS.has(src)) return IMGS.get(src);
  const p = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  IMGS.set(src, p); return p;
}

export function createArcade(host, { w = 960, h = 540, update, draw, onPause } = {}) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.className = "arcade__cv"; cv.setAttribute("role", "img");
  host.appendChild(cv);
  const ctx = cv.getContext("2d");
  const A = { cv, ctx, W: w, H: h, t: 0, paused: false, parts: [], floats: [], shakeT: 0, running: false, keys: new Set(), fit() {} };
  A.burst = (x, y, color = "#fdd835", n = 14) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 160; A.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.9, c: color, r: 4 + Math.random() * 4 }); } };
  A.float = (x, y, text, color = "#fff") => A.floats.push({ x, y, text, life: 1.2, c: color });
  A.shake = (s = 0.25) => { if (!reduced()) A.shakeT = s; };
  A.pause = (v = !A.paused) => { A.paused = v; if (onPause) onPause(v); };
  const onKey = e => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault(); if (e.type === "keydown") A.keys.add(e.key); else A.keys.delete(e.key); };
  addEventListener("keydown", onKey); addEventListener("keyup", onKey);
  document.addEventListener("visibilitychange", () => { if (document.hidden) A.pause(true); });
  const bo = () => { A._boost = true; A.pause(true); }, bc = () => { A._boost = false; A.pause(false); };
  document.addEventListener("boost-open", bo); document.addEventListener("boost-close", bc);
  let last = 0;
  const frame = ts => {
    if (!A.running) return;
    const dt = Math.min((ts - (last || ts)) / 1000, 0.05); last = ts;
    if (!A.paused) {
      A.t += dt; if (update) update(dt);
      A.parts.forEach(p => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }); A.parts = A.parts.filter(p => p.life > 0);
      A.floats.forEach(f => { f.life -= dt; f.y -= 40 * dt; }); A.floats = A.floats.filter(f => f.life > 0);
      A.shakeT = Math.max(0, A.shakeT - dt);
    }
    ctx.save();
    if (A.shakeT > 0) ctx.translate((Math.random() - 0.5) * 6 * A.shakeT * 4, (Math.random() - 0.5) * 6 * A.shakeT * 4);
    if (draw) draw(ctx, A);
    A.parts.forEach(p => { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
    A.floats.forEach(f => { ctx.globalAlpha = Math.min(1, f.life); ctx.font = "800 28px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 5; ctx.strokeStyle = "#14213d"; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.c; ctx.fillText(f.text, f.x, f.y); });
    ctx.globalAlpha = 1; ctx.restore();
    if (A.paused) { ctx.fillStyle = "rgba(20,33,61,.7)"; ctx.fillRect(0, 0, A.W, A.H); ctx.fillStyle = "#fff"; ctx.font = "800 44px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(T("Paused", "En pausa"), A.W / 2, A.H / 2); }
    requestAnimationFrame(frame);
  };
  A.start = () => { if (!A.running) { A.running = true; last = 0; requestAnimationFrame(frame); } };
  A.stop = () => { A.running = false; document.removeEventListener("boost-open", bo); document.removeEventListener("boost-close", bc); removeEventListener("keydown", onKey); removeEventListener("keyup", onKey); cv.remove(); };
  return A;
}

/* a small round-rect helper and an image-in-frame helper used by several games */
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export function photoCard(ctx, img, x, y, w, h, border = "#fff") {
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5; rr(ctx, x, y, w, h, 10); ctx.fillStyle = border; ctx.fill(); ctx.restore();
  ctx.save(); rr(ctx, x + 4, y + 4, w - 8, h - 8, 7); ctx.clip();
  if (img) { const s = Math.max((w - 8) / img.width, (h - 8) / img.height); ctx.drawImage(img, x + w / 2 - img.width * s / 2, y + h / 2 - img.height * s / 2, img.width * s, img.height * s); } else { ctx.fillStyle = "#ccd"; ctx.fillRect(x, y, w, h); }
  ctx.restore();
}

/* ---------- avatar: a cosmetic character the player chooses (kept per player) ---------- */
export const LOOKS = [
  { shirt: "#e53935", hat: "cap", skin: "#f1c27d" }, { shirt: "#1e88e5", hat: "none", skin: "#c68642" }, { shirt: "#43a047", hat: "crown", skin: "#8d5524" },
  { shirt: "#8e24aa", hat: "wizard", skin: "#f1c27d" }, { shirt: "#fb8c00", hat: "helmet", skin: "#e0ac69" }, { shirt: "#00acc1", hat: "cap", skin: "#ffdbac" }];
export const getLook = () => LOOKS[+(localStorage.getItem(pk("spain27-avatar")) || 0) % LOOKS.length];
export function drawAvatar(ctx, x, y, s, look = getLook(), t = 0, face = 1) {
  const bob = Math.sin(t * 10) * s * 0.04, leg = Math.sin(t * 10) * s * 0.12;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(face, 1);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, s * 0.5, s * 0.32, s * 0.08, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#37474f"; ctx.fillRect(-s * 0.2, s * 0.22, s * 0.14, s * 0.28 + leg); ctx.fillRect(s * 0.06, s * 0.22, s * 0.14, s * 0.28 - leg);
  ctx.fillStyle = look.shirt; rr(ctx, -s * 0.26, -s * 0.06, s * 0.52, s * 0.34, s * 0.08); ctx.fill();
  ctx.fillStyle = look.skin; ctx.beginPath(); ctx.arc(0, -s * 0.22, s * 0.22, 0, 7); ctx.fill();
  ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(s * 0.08, -s * 0.24, s * 0.03, 0, 7); ctx.arc(-s * 0.06, -s * 0.24, s * 0.03, 0, 7); ctx.fill();
  ctx.strokeStyle = "#222"; ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.arc(0, -s * 0.18, s * 0.07, 0.2, Math.PI - 0.2); ctx.stroke();
  const h = look.hat;
  if (h === "cap") { ctx.fillStyle = look.shirt; ctx.beginPath(); ctx.arc(0, -s * 0.28, s * 0.23, Math.PI, 0); ctx.fill(); ctx.fillRect(0, -s * 0.3, s * 0.32, s * 0.05); }
  if (h === "crown") { ctx.fillStyle = "#fbc02d"; ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.38); ctx.lineTo(-s * 0.2, -s * 0.56); ctx.lineTo(-s * 0.1, -s * 0.46); ctx.lineTo(0, -s * 0.58); ctx.lineTo(s * 0.1, -s * 0.46); ctx.lineTo(s * 0.2, -s * 0.56); ctx.lineTo(s * 0.2, -s * 0.38); ctx.fill(); }
  if (h === "wizard") { ctx.fillStyle = "#4a148c"; ctx.beginPath(); ctx.moveTo(-s * 0.26, -s * 0.38); ctx.lineTo(0, -s * 0.78); ctx.lineTo(s * 0.26, -s * 0.38); ctx.fill(); }
  if (h === "helmet") { ctx.fillStyle = "#ffb300"; ctx.beginPath(); ctx.arc(0, -s * 0.27, s * 0.25, Math.PI, 0); ctx.fill(); ctx.fillRect(-s * 0.27, -s * 0.28, s * 0.54, s * 0.05); }
  ctx.restore();
}
/* Choose your character: six looks. Calls done(look) when one is picked (or immediately if already chosen before). */
export function pickAvatar(host, done) {
  if (localStorage.getItem(pk("spain27-avatar")) !== null) return done(getLook());
  host.innerHTML = `<h2>${T("Choose your character", "Elige tu personaje")}</h2><div class="avatar-row">${LOOKS.map((l, i) => `<button class="avatar-btn" type="button" data-i="${i}" aria-label="${T("Character", "Personaje")} ${i + 1}"><canvas width="110" height="130"></canvas></button>`).join("")}</div>`;
  host.querySelectorAll(".avatar-btn").forEach((b, i) => { const c = b.querySelector("canvas").getContext("2d"); drawAvatar(c, 55, 72, 90, LOOKS[i], 0); b.onclick = () => { localStorage.setItem(pk("spain27-avatar"), i); done(LOOKS[i]); }; });
}
export const controlsHTML = (extra = "") => `<div class="arcade__bar"><button class="btn btn--ghost" id="apause" type="button">${T("Pause", "Pausa")}</button>${extra}</div>`;

/* ---------- shared 4-way pad (on-screen buttons + keys) ---------- */
export const padHTML = () => `<div class="pad"><span></span><button class="btn" id="bu" type="button" aria-label="${T("Up", "Arriba")}">^</button><span></span><button class="btn" id="bl" type="button" aria-label="${T("Left", "Izquierda")}">&lt;</button><button class="btn" id="bd" type="button" aria-label="${T("Down", "Abajo")}">v</button><button class="btn" id="br" type="button" aria-label="${T("Right", "Derecha")}">&gt;</button></div>`;
export function bindPad() {
  const hold = { u: 0, d: 0, l: 0, r: 0 };
  [["bu", "u"], ["bd", "d"], ["bl", "l"], ["br", "r"]].forEach(([id, k]) => { const b = document.getElementById(id); if (!b) return; b.addEventListener("pointerdown", e => { e.preventDefault(); hold[k] = 1; }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => hold[k] = 0)); });
  return hold;
}
export function dirOf(A, hold) {
  const k = A.keys;
  return [((k.has("ArrowRight") || k.has("d") || hold.r) ? 1 : 0) - ((k.has("ArrowLeft") || k.has("a") || hold.l) ? 1 : 0), ((k.has("ArrowDown") || k.has("s") || hold.d) ? 1 : 0) - ((k.has("ArrowUp") || k.has("w") || hold.u) ? 1 : 0)];
}
