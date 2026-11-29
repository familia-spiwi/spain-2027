/* Shared arcade engine for the video-game versions of the games (Canvas 2D, no libraries).
   - game state lives in the game; this file only gives: a responsive canvas, a fixed-step loop that pauses when the tab is hidden,
     particles and floating text, a gentle screen shake (off with Reduce motion), cached images, an avatar and an avatar picker.
   - Safety: nothing flashes; effects fade slowly; reduced motion removes shake and slows everything. No sound. */
import { pk, T, esc } from "./kit.js?v=14";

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

/* ---------- avatar: a character the player designs (kept per player): girl or boy, age, skin, hair, beard, glasses, height, clothes, hat ---------- */
const DEF = { gender: "boy", age: "child", skin: "#f1c27d", hair: "#3b2a1a", style: "short", beard: "none", glasses: false, height: 1, shirt: "#e53935", hat: "none" };
export const LOOKS = [
  { ...DEF, gender: "girl", style: "ponytail", hair: "#7a3e12", shirt: "#8e24aa" }, { ...DEF, skin: "#c68642", hair: "#111111", shirt: "#1e88e5", style: "curly" }, { ...DEF, age: "adult", gender: "girl", skin: "#8d5524", hair: "#111111", style: "long", shirt: "#43a047" },
  { ...DEF, age: "adult", beard: "full", hair: "#5a3a1a", shirt: "#fb8c00" }, { ...DEF, age: "teen", skin: "#e0ac69", hair: "#c9a227", shirt: "#00acc1", glasses: true }, { ...DEF, age: "adult", style: "bald", beard: "short", shirt: "#e53935", skin: "#ffdbac" }];
const normLook = l => ({ ...DEF, ...(l || {}) });
export function getLook() {
  try { const j = localStorage.getItem(pk("spain27-avatar2")); if (j) return normLook(JSON.parse(j)); } catch { /* ignore */ }
  const old = localStorage.getItem(pk("spain27-avatar")); return old !== null ? normLook(LOOKS[+old % LOOKS.length]) : normLook();
}
export const hasLook = () => localStorage.getItem(pk("spain27-avatar2")) !== null || localStorage.getItem(pk("spain27-avatar")) !== null;
const AGE = { child: { h: 0.27, t: 0.9, l: 0.8 }, teen: { h: 0.23, t: 1.0, l: 1.0 }, adult: { h: 0.2, t: 1.1, l: 1.15 } };
export function drawAvatar(ctx, x, y, s, look = getLook(), t = 0, face = 1) {
  look = normLook(look); const S = s * look.height, a = AGE[look.age] || AGE.child, bob = Math.sin(t * 10) * S * 0.03, sw = Math.sin(t * 10) * S * 0.1;
  const legL = 0.26 * S * a.l, torso = 0.32 * S * a.t, hr = a.h * S * 1.15, feet = 0.5 * S, hipY = feet - legL, shY = hipY - torso, headY = shY - hr * 0.9;
  ctx.save(); ctx.translate(x, y + s * 0.5 - S * 0.5 + bob); ctx.scale(face, 1);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, feet, S * 0.3, S * 0.07, 0, 0, 7); ctx.fill();
  const girl = look.gender === "girl", legC = girl ? look.skin : "#37474f", lw = S * 0.12;
  ctx.fillStyle = legC; ctx.fillRect(-S * 0.16, hipY, lw, legL + sw * 0.4); ctx.fillRect(S * 0.04, hipY, lw, legL - sw * 0.4);
  ctx.fillStyle = "#263238"; ctx.fillRect(-S * 0.18, feet - S * 0.04 + sw * 0.4, lw + S * 0.04, S * 0.04); ctx.fillRect(S * 0.02, feet - S * 0.04 - sw * 0.4, lw + S * 0.04, S * 0.04);
  ctx.fillStyle = look.skin; ctx.fillRect(-S * 0.36 + sw * 0.3, shY + S * 0.02, S * 0.09, torso * 0.8); ctx.fillRect(S * 0.27 - sw * 0.3, shY + S * 0.02, S * 0.09, torso * 0.8);
  ctx.fillStyle = look.shirt; rr(ctx, -S * 0.27, shY, S * 0.54, torso, S * 0.08); ctx.fill();
  if (girl) { ctx.fillStyle = look.shirt; ctx.beginPath(); ctx.moveTo(-S * 0.27, hipY - S * 0.06); ctx.lineTo(S * 0.27, hipY - S * 0.06); ctx.lineTo(S * 0.34, hipY + legL * 0.4); ctx.lineTo(-S * 0.34, hipY + legL * 0.4); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(-S * 0.3, hipY + legL * 0.25, S * 0.6, legL * 0.1); }
  else { ctx.fillStyle = "#37474f"; ctx.fillRect(-S * 0.27, hipY - S * 0.05, S * 0.54, S * 0.07); }
  ctx.fillStyle = look.skin; ctx.fillRect(-S * 0.05, shY - S * 0.04, S * 0.1, S * 0.06);
  const st = look.style;
  if (st === "long") { ctx.fillStyle = look.hair; rr(ctx, -hr * 1.05, headY - hr * 0.2, hr * 2.1, hr * 1.75, hr * 0.5); ctx.fill(); }
  if (st === "ponytail") { ctx.fillStyle = look.hair; ctx.beginPath(); ctx.ellipse(-hr * 1.15, headY + hr * 0.4, hr * 0.35, hr * 0.85, 0.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = look.skin; ctx.beginPath(); ctx.arc(0, headY, hr, 0, 7); ctx.fill();
  if (look.beard !== "none") { ctx.fillStyle = look.beard === "full" ? look.hair : "rgba(60,40,20,.35)"; ctx.beginPath(); ctx.arc(0, headY + hr * 0.1, hr * 0.98, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineTo(0, headY + hr * 0.35); ctx.fill(); if (look.beard === "full") { ctx.fillStyle = look.skin; ctx.beginPath(); ctx.ellipse(hr * 0.1, headY + hr * 0.5, hr * 0.28, hr * 0.12, 0, 0, 7); ctx.fill(); } }
  ctx.fillStyle = look.hair;
  if (st === "short" || st === "long" || st === "ponytail") { ctx.beginPath(); ctx.arc(0, headY - hr * 0.1, hr * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(hr, headY - hr * 0.2); ctx.fill(); ctx.fillRect(-hr * 1.04, headY - hr * 0.45, hr * 0.4, hr * 0.7); }
  if (st === "curly") { for (let i = 0; i < 9; i++) { const an = Math.PI * (1.0 + i / 8); ctx.beginPath(); ctx.arc(Math.cos(an) * hr * 0.95, headY + Math.sin(an) * hr * 0.9, hr * 0.38, 0, 7); ctx.fill(); } }
  ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(hr * 0.35, headY - hr * 0.05, hr * 0.1, 0, 7); ctx.arc(-hr * 0.25, headY - hr * 0.05, hr * 0.1, 0, 7); ctx.fill();
  ctx.strokeStyle = "#222"; ctx.lineWidth = Math.max(1.5, S * 0.02); ctx.beginPath(); ctx.arc(hr * 0.05, headY + hr * 0.25, hr * 0.3, 0.2, Math.PI - 0.2); ctx.stroke();
  if (look.glasses) { ctx.strokeStyle = "#111"; ctx.lineWidth = Math.max(1.5, S * 0.02); ctx.beginPath(); ctx.arc(hr * 0.35, headY - hr * 0.05, hr * 0.22, 0, 7); ctx.arc(-hr * 0.25, headY - hr * 0.05, hr * 0.22, 0, 7); ctx.moveTo(hr * 0.13, headY - hr * 0.05); ctx.lineTo(-hr * 0.03, headY - hr * 0.05); ctx.stroke(); }
  const h = look.hat, topY = headY - hr;
  if (h === "cap") { ctx.fillStyle = look.shirt; ctx.beginPath(); ctx.arc(0, headY - hr * 0.1, hr * 1.06, Math.PI, 0); ctx.fill(); ctx.fillRect(0, headY - hr * 0.2, hr * 1.5, hr * 0.2); }
  if (h === "crown") { ctx.fillStyle = "#fbc02d"; ctx.beginPath(); ctx.moveTo(-hr * 0.8, topY + hr * 0.2); ctx.lineTo(-hr * 0.8, topY - hr * 0.5); ctx.lineTo(-hr * 0.4, topY - hr * 0.1); ctx.lineTo(0, topY - hr * 0.6); ctx.lineTo(hr * 0.4, topY - hr * 0.1); ctx.lineTo(hr * 0.8, topY - hr * 0.5); ctx.lineTo(hr * 0.8, topY + hr * 0.2); ctx.fill(); }
  if (h === "wizard") { ctx.fillStyle = "#4a148c"; ctx.beginPath(); ctx.moveTo(-hr * 1.1, topY + hr * 0.3); ctx.lineTo(0, topY - hr * 1.7); ctx.lineTo(hr * 1.1, topY + hr * 0.3); ctx.fill(); }
  if (h === "helmet") { ctx.fillStyle = "#ffb300"; ctx.beginPath(); ctx.arc(0, headY - hr * 0.1, hr * 1.08, Math.PI, 0); ctx.fill(); ctx.fillRect(-hr * 1.1, headY - hr * 0.15, hr * 2.2, hr * 0.18); }
  ctx.restore();
}
/* the editor: live preview plus choices. Used inside a dialog or in place. */
const SKINS = ["#ffdbac", "#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#5c3a21"], HAIRS = ["#111111", "#3b2a1a", "#7a3e12", "#c9a227", "#d9d9d9", "#c0392b", "#6a1b9a"], SHIRTS = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#00acc1", "#37474f"];
export function mountEditor(host, onSave) {
  let L = getLook(); host.innerHTML = `<div class="avedit"><canvas class="avedit__cv" width="200" height="260"></canvas><div class="avedit__form">
    <div class="avedit__row"><span>${T("I am a", "Soy")}</span><div class="seg" data-k="gender"><button type="button" data-v="girl">${T("Girl", "Chica")}</button><button type="button" data-v="boy">${T("Boy", "Chico")}</button></div></div>
    <div class="avedit__row"><span>${T("Age", "Edad")}</span><div class="seg" data-k="age"><button type="button" data-v="child">${T("Child", "Niño/a")}</button><button type="button" data-v="teen">${T("Teen", "Adolescente")}</button><button type="button" data-v="adult">${T("Adult", "Adulto/a")}</button></div></div>
    <div class="avedit__row"><span>${T("Skin", "Piel")}</span><div class="sw" data-k="skin">${SKINS.map(c => `<button type="button" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join("")}</div></div>
    <div class="avedit__row"><span>${T("Hair colour", "Color de pelo")}</span><div class="sw" data-k="hair">${HAIRS.map(c => `<button type="button" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join("")}</div></div>
    <div class="avedit__row"><span>${T("Hair style", "Peinado")}</span><div class="seg" data-k="style"><button type="button" data-v="short">${T("Short", "Corto")}</button><button type="button" data-v="long">${T("Long", "Largo")}</button><button type="button" data-v="ponytail">${T("Ponytail", "Coleta")}</button><button type="button" data-v="curly">${T("Curly", "Rizado")}</button><button type="button" data-v="bald">${T("None", "Sin pelo")}</button></div></div>
    <div class="avedit__row"><span>${T("Beard", "Barba")}</span><div class="seg" data-k="beard"><button type="button" data-v="none">${T("None", "Ninguna")}</button><button type="button" data-v="short">${T("Stubble", "Barba corta")}</button><button type="button" data-v="full">${T("Full", "Barba larga")}</button></div></div>
    <div class="avedit__row"><span>${T("Glasses", "Gafas")}</span><div class="seg" data-k="glasses"><button type="button" data-v="false">${T("No", "No")}</button><button type="button" data-v="true">${T("Yes", "Sí")}</button></div></div>
    <div class="avedit__row"><span>${T("Height", "Altura")}</span><input type="range" min="0.8" max="1.2" step="0.05" value="${L.height}" data-k="height" aria-label="${T("Height", "Altura")}"></div>
    <div class="avedit__row"><span>${T("Clothes", "Ropa")}</span><div class="sw" data-k="shirt">${SHIRTS.map(c => `<button type="button" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join("")}</div></div>
    <div class="avedit__row"><span>${T("Hat", "Gorro")}</span><div class="seg" data-k="hat"><button type="button" data-v="none">${T("None", "Ninguno")}</button><button type="button" data-v="cap">${T("Cap", "Gorra")}</button><button type="button" data-v="crown">${T("Crown", "Corona")}</button><button type="button" data-v="wizard">${T("Wizard", "Mago")}</button><button type="button" data-v="helmet">${T("Helmet", "Casco")}</button></div></div>
    <p><button class="btn btn--lg" type="button" id="avsave">${T("Save my character", "Guardar mi personaje")}</button></p></div></div>`;
  const cv = host.querySelector(".avedit__cv"), c = cv.getContext("2d");
  const draw = () => { c.clearRect(0, 0, 200, 260); c.fillStyle = "#e8f1ff"; c.fillRect(0, 0, 200, 260); drawAvatar(c, 100, 140, 190, L, 0, 1); host.querySelectorAll("[data-k]").forEach(g => { const k = g.dataset.k; g.querySelectorAll("button").forEach(b => b.classList.toggle("on", String(L[k]) === b.dataset.v)); }); };
  host.addEventListener("click", e => { const b = e.target.closest("[data-k] button"); if (!b) return; const k = b.closest("[data-k]").dataset.k; L[k] = k === "glasses" ? b.dataset.v === "true" : b.dataset.v; if (k === "gender" && L.gender === "girl" && L.style === "short") L.style = "long"; draw(); });
  host.querySelector('input[data-k="height"]').addEventListener("input", e => { L.height = +e.target.value; draw(); });
  host.querySelector("#avsave").addEventListener("click", () => { localStorage.setItem(pk("spain27-avatar2"), JSON.stringify(L)); onSave(L); });
  draw();
}
export function openAvatarEditor() {
  let d = document.getElementById("avatar-dlg"); if (d) d.remove(); d = document.createElement("dialog"); d.id = "avatar-dlg"; d.className = "lightbox qdlg avdlg"; document.body.appendChild(d);
  const close = document.createElement("button"); close.className = "btn btn--ghost"; close.type = "button"; close.textContent = T("Close", "Cerrar"); close.onclick = () => d.close();
  const body = document.createElement("div"); d.append(body, close); mountEditor(body, () => { d.close(); location.reload(); }); d.showModal(); d.addEventListener("close", () => d.remove());
}
export function pickAvatar(host, done) {
  if (hasLook()) { done(getLook()); const b = document.createElement("button"); b.className = "btn btn--ghost"; b.type = "button"; b.textContent = T("Change my character", "Cambiar mi personaje"); b.onclick = openAvatarEditor; host.append(b); return; }
  host.innerHTML = `<h2>${T("Design your character", "Diseña tu personaje")}</h2><div id="aved"></div>`; mountEditor(host.querySelector("#aved"), l => done(l));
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
