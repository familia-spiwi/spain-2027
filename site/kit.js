/* Spain 2027 - shared game kit: language helpers, photos, explorer XP / levels / badges, toasts.
   No flashing: toasts simply appear and disappear. Progress lives in localStorage on this device only. */
import { getLang } from "../engine/i18n.js?v=1";

export const ROOT = new URL("../", import.meta.url).href;
export const es = getLang() === "es";
export const T = (en, esp) => (es ? esp : en);
export const txt = (o, f) => (es ? o[f + "_es"] : null) ?? o[f];
export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const shuffle = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
export const pick = (a, n) => shuffle(a).slice(0, n);
export const STAR = `<svg class="star-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="currentColor" stroke="#23282D" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
export const stars = (n, of = 3) => `<span class="stars-row" aria-label="${n} / ${of}">${Array.from({ length: of }, (_, i) => `<span class="${i < n ? "star-on" : "star-off"}">${STAR}</span>`).join("")}</span>`;

let _photos = null;
export async function photos() { return _photos || (_photos = fetch(ROOT + "data/photos.json").then(r => r.json()).then(d => d.photos)); }
export async function play() { return fetch(ROOT + "data/play.json").then(r => r.json()); }
export const photoSrc = p => ROOT + p.file;

/* ---------- explorer progress ---------- */
/* each player has their own progress on this device; Leo keeps the original keys so nothing is lost */
const PL_KEY = "spain27-players", CUR_KEY = "spain27-player";
export const players = () => { try { const p = JSON.parse(localStorage.getItem(PL_KEY) || "null"); if (Array.isArray(p) && p.length) return p; } catch { /* ignore */ } return [{ id: "leo", name: "Leo" }, { id: "diego", name: "Diego" }, { id: "aimee", name: "Aimee" }]; };
export const playerId = () => localStorage.getItem(CUR_KEY) || "leo";
export const isKid = () => { const p = players().find(x => x.id === playerId()); return !!(p && (p.kid === true || (p.kid === undefined && p.id === "leo"))); };
export const playerName = () => (players().find(p => p.id === playerId()) || players()[0]).name;
export const pk = (base, id = playerId()) => id === "leo" ? base : base + ":" + id;
const kKey = () => pk("spain27-progress");
export const LEVELS = [
  { xp: 0, en: "Suitcase Packer", es: "Preparador de maletas" },
  { xp: 30, en: "Plane Spotter", es: "Observador de aviones" },
  { xp: 80, en: "Airport Ace", es: "As del aeropuerto" },
  { xp: 150, en: "Harbour Hero", es: "Héroe del puerto" },
  { xp: 250, en: "Tram Captain", es: "Capitán del tranvía" },
  { xp: 400, en: "Super Explorer", es: "Superexplorador" }
];
export const progress = () => { const d = { xp: 0, done: {}, facts: {}, found: {}, missions: {}, streak: { last: "", count: 0 }, stats: { attempts: 0, correct: 0 } }; try { return { ...d, ...JSON.parse(localStorage.getItem(kKey()) || "{}") }; } catch { return d; } };
/* Two-language challenge (for young players): XP is counted per language. Only once EVERYTHING (all games, quizzes and cards) is finished, the player must also earn LANG_MIN XP in the OTHER language
   before more XP counts; extra XP waits in a bank and is released when both languages have LANG_MIN. */
export const LANG_MIN = 30;
let langWarned = false;
const save = p => {
  try {
    if (isKid()) {
      let old = 0; try { old = JSON.parse(localStorage.getItem(kKey()) || "{}").xp || 0; } catch { /* ignore */ }
      const gain = p.xp - old, L = es ? "es" : "en", other = es ? "en" : "es";
      p.byLang = p.byLang || { en: 0, es: 0 }; if (gain > 0) p.byLang[L] += gain;
      const locked = p.byLang.en < LANG_MIN || p.byLang.es < LANG_MIN;
      if (p.allDone && locked && p.xp > (p.capAt ?? old)) { const keep = Math.max(old, p.capAt ?? old); p.bank = (p.bank || 0) + (p.xp - keep); p.xp = keep;
        if (!langWarned) { langWarned = true; setTimeout(() => toast(T(`Language challenge! To keep levelling up, earn ${Math.max(0, LANG_MIN - p.byLang[other])} more XP in ${other === "es" ? "Spanish" : "English"}. Use the flags at the top.`, `¡Reto de idiomas! Para seguir subiendo, gana ${Math.max(0, LANG_MIN - p.byLang[other])} XP más en ${other === "es" ? "español" : "inglés"}. Usa las banderas de arriba.`)), 300); } }
      else if (!locked && p.bank) { p.xp += p.bank; p.bank = 0; }
    }
    localStorage.setItem(kKey(), JSON.stringify(p));
  } catch { /* private mode */ }
  renderPill();
};
export function levelInfo(xp = progress().xp) {
  let i = 0; LEVELS.forEach((l, k) => { if (xp >= l.xp) i = k; });
  const cur = LEVELS[i], nxt = LEVELS[i + 1];
  return { index: i, name: es ? cur.es : cur.en, xp, toNext: nxt ? nxt.xp - xp : 0, pct: nxt ? Math.round((xp - cur.xp) / (nxt.xp - cur.xp) * 100) : 100, max: !nxt };
}
export function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 4500);
}
/* award(id, stars): first time = 10 XP per star, each extra star later = 5 XP, a replay = 2 XP */
export function award(id, starsEarned = 1) {
  setTimeout(() => celebrate(), 150); if (!/^quiz-/.test(id)) noteGamePlayed();
  const p = progress(), before = levelInfo(p.xp).index, best = p.done[id] || 0;
  let gain = starsEarned > best ? (best === 0 ? 10 * starsEarned : 5 * (starsEarned - best)) : 2;
  p.done[id] = Math.max(best, starsEarned); p.xp += gain; save(p);
  const after = levelInfo(p.xp);
  toast(after.index > before ? T(`Level up! You are now a ${after.name}. +${gain} XP`, `¡Subes de nivel! Ahora eres: ${after.name}. +${gain} XP`) : T(`+${gain} XP`, `+${gain} XP`));
  return gain;
}
export function mark(kind, id, xp = 3) { /* kind: "facts" | "found" | "missions": one-time small rewards */
  const p = progress(); if (p[kind][id]) return false;
  p[kind][id] = true; p.xp += xp; save(p); toast(T(`+${xp} XP`, `+${xp} XP`)); return true;
}

/* ---------- badges ---------- */
export const BADGES = [
  { id: "journey", photo: "nz787", en: "Sky Pilot", es: "Piloto del cielo", how: "Finish the Journey game", how_es: "Termina el juego del viaje", test: p => p.done.journey },
  { id: "airport", photo: "hkg", en: "Airport Ace", es: "As del aeropuerto", how: "Get a passport stamp", how_es: "Consigue un sello del pasaporte", test: () => (JSON.parse(localStorage.getItem(pk("spain27-stamps")) || "[]")).length > 0 },
  { id: "time", photo: "hk-taio", en: "Time Traveller", es: "Viajero del tiempo", how: "Play the Time machine", how_es: "Juega a la máquina del tiempo", test: p => p.done.time },
  { id: "memory", photo: "hk-dimsum", en: "Memory Master", es: "Maestro de la memoria", how: "Win a Memory match", how_es: "Gana una partida de memoria", test: p => p.done.memory },
  { id: "jigsaw", photo: "hk-skyline", en: "Puzzle Pro", es: "Experto en puzles", how: "Solve a puzzle", how_es: "Resuelve un puzle", test: p => p.done.jigsaw },
  { id: "spy", photo: "hk-taxi", en: "Super Spotter", es: "Supervigía", how: "Solve the I Spy riddles", how_es: "Resuelve las adivinanzas", test: p => p.done.spy },
  { id: "sort", photo: "mad-plaza", en: "Sorting Star", es: "Estrella de la clasificación", how: "Sort the baskets", how_es: "Clasifica las cestas", test: p => p.done.sort },
  { id: "words", photo: "mad-alvia", en: "Word Wizard", es: "Mago de las palabras", how: "Build Spanish words", how_es: "Forma palabras en español", test: p => p.done.words },
  { id: "market", photo: "hk-ngong", en: "Market Master", es: "Maestro del mercado", how: "Pay at the market", how_es: "Paga en el mercado", test: p => p.done.market },
  { id: "facts", photo: "vi-correria", en: "Fact Collector", es: "Coleccionista de datos", how: "Collect 10 fact cards", how_es: "Colecciona 10 tarjetas de datos", test: p => Object.keys(p.facts).length >= 10 },
  { id: "photos", photo: "hk-peak", en: "Photo Hunter", es: "Cazador de fotos", how: "Discover 20 photos", how_es: "Descubre 20 fotos", test: p => Object.keys(p.found).length >= 20 },
  { id: "spain", photo: "flag-es", en: "Map Master", es: "Maestro del mapa", how: "Play Spain's Russian dolls", how_es: "Juega a las muñecas rusas de España", test: p => p.done.spain },
  { id: "flags", photo: "flag-nz", en: "Flag Finder", es: "Buscador de banderas", how: "Take the flag quiz", how_es: "Haz el cuestionario de banderas", test: p => p.done["quiz-flags"] },
  { id: "streak", photo: "hkg", en: "On a Roll", es: "En racha", how: "Come back 3 days in a row", how_es: "Vuelve 3 días seguidos", test: p => (p.streak && p.streak.count >= 3) },
  { id: "quiz", photo: "vi-virgen", en: "Quiz Star", es: "Estrella de los cuestionarios", how: "Get 3 stars in any quiz", how_es: "Consigue 3 estrellas en un cuestionario", test: p => Object.entries(p.done).some(([k, v]) => k.startsWith("quiz-") && v >= 3) }
];
export const unlockedBadges = (p = progress()) => BADGES.filter(b => b.test(p));

/* ---------- header pill ---------- */
export function renderPill() {
  const host = document.querySelector(".site-head__inner"); if (!host) return;
  let a = document.getElementById("xp-pill");
  if (!a) { a = document.createElement("a"); a.id = "xp-pill"; a.className = "xp-pill"; a.href = ROOT + "#explorer"; host.insertBefore(a, host.querySelector(".lang-switch") || null); }
  let pb = document.getElementById("player-btn");
  if (!pb) { pb = document.createElement("button"); pb.id = "player-btn"; pb.type = "button"; pb.className = "player-btn"; pb.addEventListener("click", () => openPlayers()); host.insertBefore(pb, a); }
  pb.textContent = playerName(); pb.setAttribute("aria-label", T(`Player: ${playerName()}. Press to change player.`, `Jugador: ${playerName()}. Pulsa para cambiar de jugador.`));
  const L = levelInfo();
  a.setAttribute("aria-label", T(`Explorer level ${L.index + 1}: ${L.name}, ${L.xp} XP`, `Nivel de explorador ${L.index + 1}: ${L.name}, ${L.xp} XP`));
  a.innerHTML = `<span class="xp-pill__lvl">${T("Lv", "Nv")} ${L.index + 1}</span><span class="xp-pill__bar"><i style="width:${L.pct}%"></i></span><span class="xp-pill__name">${esc(L.name)}</span>`;
}
renderPill();
document.addEventListener("shell-ready", renderPill);

/* ---------- learning journal and streak ---------- */
export function log(correct) { const p = progress(); p.stats.attempts++; if (correct) p.stats.correct++; save(p); }
const dayKey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export function touchStreak() {
  const p = progress(), now = new Date(), today = dayKey(now), y = new Date(now); y.setDate(y.getDate() - 1);
  if (p.streak.last === today) return;
  p.streak = { last: today, count: p.streak.last === dayKey(y) ? p.streak.count + 1 : 1 };
  const bonus = Math.min(p.streak.count, 5) * 2; p.xp += bonus; save(p);
  toast(T(`Day ${p.streak.count} in a row! +${bonus} XP`, `¡Día ${p.streak.count} seguido! +${bonus} XP`));
}
const chosen = () => !!localStorage.getItem("spain27-player-chosen");
if (chosen()) touchStreak();

/* ---------- who is playing? ---------- */
const xpOf = id => { try { return JSON.parse(localStorage.getItem(pk("spain27-progress", id)) || "{}").xp || 0; } catch { return 0; } };
function removePlayerData(id) {
  const bases = ["spain27-progress", "spain27-stamps", "spain27-quiz-best", "spain27-game-best", "spain27-asked"];
  bases.forEach(b => localStorage.removeItem(pk(b, id)));
  Object.keys(localStorage).filter(x => x.startsWith("spain27-cd-") && (id === "leo" ? !x.includes(":") : x.endsWith(":" + id))).forEach(x => localStorage.removeItem(x));
}
export function openPlayers() {
  let d = document.getElementById("player-dlg");
  if (!d) { d = document.createElement("dialog"); d.id = "player-dlg"; d.className = "lightbox qdlg"; document.body.appendChild(d);
    d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", () => { if (!chosen()) { localStorage.setItem("spain27-player-chosen", "1"); location.reload(); } }); }
  const cur = playerId();
  d.innerHTML = `<h2>${T("Who is playing?", "¿Quién juega?")}</h2><p class="muted">${T("Each player keeps their own XP, level, badges, cards and streak on this device.", "Cada jugador guarda sus propios XP, nivel, insignias, tarjetas y racha en este dispositivo.")}</p>
    <div class="player-list">${players().map(p => `<div class="player-row"><button class="opt ${p.id === cur ? "is-right" : ""}" type="button" data-id="${esc(p.id)}">${esc(p.name)} <small>${xpOf(p.id)} XP</small></button><button class="btn btn--ghost player-edit" type="button" data-rename="${esc(p.id)}">${T("Rename", "Cambiar nombre")}</button><button class="btn btn--ghost player-edit" type="button" data-remove="${esc(p.id)}">${T("Remove", "Quitar")}</button></div>`).join("")}</div>
    <form class="player-add"><label>${T("Add a player", "Añadir un jugador")}<input name="n" maxlength="20" required autocomplete="off"></label><button class="btn" type="submit">${T("Add", "Añadir")}</button></form>
    <p><button class="btn btn--ghost" type="button" data-close>${T("Close", "Cerrar")}</button> <button class="btn btn--ghost" type="button" data-reset>${T("Reset my progress", "Reiniciar mi progreso")}</button> <button class="btn btn--ghost" type="button" data-transfer>${T("Move to another device", "Pasar a otro dispositivo")}</button></p>`;
  d.querySelector("[data-transfer]").addEventListener("click", () => { d.close(); openTransfer(); });
  d.querySelector("[data-reset]").addEventListener("click", () => { d.close(); openReset(); });
  const pickPlayer = id => { localStorage.setItem(CUR_KEY, id); localStorage.setItem("spain27-player-chosen", "1"); location.reload(); };
  d.querySelectorAll(".player-row .opt").forEach(b => b.addEventListener("click", () => pickPlayer(b.dataset.id)));
  d.querySelectorAll("[data-rename]").forEach(b => b.addEventListener("click", () => {
    const list = players(), p = list.find(x => x.id === b.dataset.rename); if (!p) return;
    const name = (prompt(T("New name for this player:", "Nuevo nombre para este jugador:"), p.name) || "").trim().slice(0, 20); if (!name) return;
    p.name = name; localStorage.setItem(PL_KEY, JSON.stringify(list)); renderPill(); openPlayers(); }));
  d.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => {
    const list = players(), p = list.find(x => x.id === b.dataset.remove); if (!p) return;
    if (list.length <= 1) { alert(T("There must be at least one player.", "Tiene que haber al menos un jugador.")); return; }
    if (!confirm(T(`Remove ${p.name} and all their progress on this device? This cannot be undone.`, `¿Quitar a ${p.name} y todo su progreso en este dispositivo? No se puede deshacer.`))) return;
    removePlayerData(p.id);
    const rest = list.filter(x => x.id !== p.id); localStorage.setItem(PL_KEY, JSON.stringify(rest));
    if (playerId() === p.id) { localStorage.setItem(CUR_KEY, rest[0].id); location.reload(); } else openPlayers(); }));
  d.querySelector("form").addEventListener("submit", ev => { ev.preventDefault(); const name = ev.target.n.value.trim(); if (!name) return;
    const list = players(); let id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "player"; while (list.some(p => p.id === id)) id += "x";
    list.push({ id, name }); localStorage.setItem(PL_KEY, JSON.stringify(list)); pickPlayer(id); });
  if (!d.open) d.showModal();
}
if (!chosen()) setTimeout(askName, 400);

/* ---------- celebration: a small, calm pop of emoji when something is answered right ----------
   One observer watches for the "is-right" / "is-done" class being added anywhere, so every game and quiz gets it.
   No flashing: the emoji float up slowly and fade. With Reduce motion on they just appear and fade without moving. */
const CEL = ["🎆", "🎇", "🎉", "🎆"];
let celLast = 0;
export function celebrate(anchor) {
  const now = Date.now(); if (now - celLast < 500) return; celLast = now;
  const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const ox = r.left + r.width / 2, oy = r.top + r.height / 2, small = document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cv = document.getElementById("confetti"); if (!cv) { cv = document.createElement("canvas"); cv.id = "confetti"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95"; document.body.appendChild(cv); cv._p = []; }
  cv.width = innerWidth; cv.height = innerHeight; const ctx = cv.getContext("2d"), COL = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#ffffff", "#00acc1"];
  const n = small ? 18 : 90; for (let i = 0; i < n; i++) { const a = (-90 + (Math.random() - 0.5) * 140) * Math.PI / 180, sp = small ? 0 : 300 + Math.random() * 520; cv._p.push({ x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, w: 6 + Math.random() * 6, h: 9 + Math.random() * 9, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c: COL[i % COL.length], life: 2.2 + Math.random() * 0.8, age: 0 }); }
  if (cv._run) return; cv._run = true; let last = performance.now();
  const step = ts => { const dt = Math.min((ts - last) / 1000, 0.05); last = ts; ctx.clearRect(0, 0, cv.width, cv.height);
    cv._p = cv._p.filter(q => { q.age += dt; if (q.age > q.life) return false; q.vy += 900 * dt; q.vx *= 0.985; q.vy *= 0.985; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; ctx.save(); ctx.globalAlpha = Math.min(1, (q.life - q.age) * 1.5); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.scale(1, Math.abs(Math.cos(q.rot * 1.7)) * 0.8 + 0.2); ctx.fillStyle = q.c; ctx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); ctx.restore(); return true; });
    if (cv._p.length) requestAnimationFrame(step); else { cv._run = false; cv.remove(); } };
  requestAnimationFrame(step);
}
/* ---------- game bar: score, combo multiplier, power meter and levels, like a video game ----------
   Added to every game and quiz page. Wrong answers only reset the combo: you never lose points or lives. */
const G = { score: 0, combo: 0, best: 0, power: 0, lvl: 1, bar: null };
const POWER = 5;
function hud() {
  if (G.bar || !/\/(games|quizzes)\/(?!index)[^/]+\.html$|\/quizzes\/(play\.html)?$|\/learn\/$/.test(location.pathname)) return;
  const main = document.querySelector("main"); if (!main) return;
  const b = document.createElement("div"); b.className = "hud"; b.setAttribute("role", "status"); b.setAttribute("aria-live", "off");
  b.innerHTML = `<span class="hud__cell"><small>${T("SCORE", "PUNTOS")}</small><b data-h="score">0</b></span>
    <span class="hud__cell"><small>${T("COMBO", "COMBO")}</small><b data-h="combo">x1</b></span>
    <span class="hud__cell"><small>${T("LEVEL", "NIVEL")}</small><b data-h="lvl">1</b></span>
    <span class="hud__power" title="${T("Power meter", "Barra de poder")}"><i data-h="power"></i></span>`;
  main.insertBefore(b, main.firstChild); G.bar = b;
}
function hudDraw() {
  hud(); if (!G.bar) return;
  G.bar.querySelector('[data-h="score"]').textContent = G.score;
  G.bar.querySelector('[data-h="combo"]').textContent = "x" + Math.min(1 + Math.floor(G.combo / 3), 5);
  G.bar.querySelector('[data-h="lvl"]').textContent = G.lvl;
  G.bar.querySelector('[data-h="power"]').style.width = (G.power / POWER * 100) + "%";
}
function pop(el, text) {
  const r = el.getBoundingClientRect(), s = document.createElement("div"); s.className = "pts"; s.textContent = text; s.setAttribute("aria-hidden", "true");
  s.style.left = Math.min(Math.max(r.left + r.width / 2, 30), innerWidth - 60) + "px"; s.style.top = Math.max(r.top, 60) + "px";
  document.body.appendChild(s); setTimeout(() => s.remove(), 1500);
}
export function gameBonus(n) { G.score += n; hudDraw(); }
let wins = 0;
function win(el) {
  wins++; if (wins % 6 === 0 && /\/games\/(?!index)/.test(location.pathname)) setTimeout(() => import("./boost.js?v=1").then(m => m.openBoost()).catch(() => {}), 900);
  const mult = Math.min(1 + Math.floor(G.combo / 3), 5), gain = 10 * mult;
  G.combo++; G.best = Math.max(G.best, G.combo); G.score += gain; G.power++; pop(el, "+" + gain);
  if (G.combo === 3 || G.combo === 6 || G.combo === 9 || G.combo === 12) toast(T(`Combo x${Math.min(1 + Math.floor(G.combo / 3), 5)}! Keep going!`, `¡Combo x${Math.min(1 + Math.floor(G.combo / 3), 5)}! ¡Sigue así!`));
  if (G.power >= POWER) { G.power = 0; G.lvl++; const p = progress(); p.xp += 2; save(p); toast(T(`LEVEL UP! You reached game level ${G.lvl} (+2 XP)`, `¡SUBES DE NIVEL! Nivel de juego ${G.lvl} (+2 XP)`)); }
  hudDraw(); celebrate(el);
}
function miss() { G.combo = 0; hudDraw(); }
try {
  new MutationObserver(list => {
    for (const m of list) {
      const el = m.target, was = (m.oldValue || "").split(/\s+/); if (!el.classList) continue;
      if (el.classList.contains("is-right") && !was.includes("is-right") || el.classList.contains("is-done") && !was.includes("is-done") && el.matches(".mem-card,.step")) { win(el); break; }
      if (el.classList.contains("is-wrong") && !was.includes("is-wrong")) { miss(); break; }
    }
  }).observe(document.body, { attributes: true, attributeFilter: ["class"], attributeOldValue: true, subtree: true });
  addEventListener("DOMContentLoaded", hudDraw); setTimeout(hudDraw, 800);
} catch {}

/* ---------- reset progress: warning, then a multiplication to prove a grown-up means it ---------- */
/* Move progress between devices: download a small file, then load it on the other device. Only this site's keys; no personal data beyond player names. */
const mine = k => /^(spain27|dl)-/.test(k) || k.startsWith("spain27");
export function openTransfer() {
  let d = document.getElementById("transfer-dlg");
  if (!d) { d = document.createElement("dialog"); d.id = "transfer-dlg"; d.className = "lightbox"; document.body.appendChild(d); d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("[data-close]")) d.close(); }); }
  d.innerHTML = `<h2>${T("Move progress to another device", "Pasar el progreso a otro dispositivo")}</h2>
    <p>${T("1. On the device with the progress, press Download. A small file goes to the Downloads folder. 2. Send it to yourself (email, a messaging app, a USB stick). 3. On the other device, press Choose file and pick it.", "1. En el dispositivo con el progreso, pulsa Descargar. Un archivo pequeño va a la carpeta de Descargas. 2. Envíatelo (correo, mensajería, memoria USB). 3. En el otro dispositivo, pulsa Elegir archivo y selecciónalo.")}</p>
    <p><button class="btn" type="button" data-dl>${T("Download my progress", "Descargar mi progreso")}</button></p>
    <hr class="rule"><p class="muted">${T("Loading a file replaces the progress on THIS device (all players, XP, badges, cards, language).", "Cargar un archivo reemplaza el progreso de ESTE dispositivo (todos los jugadores, XP, insignias, tarjetas, idioma).")}</p>
    <p><label class="btn btn--ghost" style="cursor:pointer">${T("Choose file", "Elegir archivo")}<input type="file" accept=".json,application/json" data-file hidden></label></p><p data-msg role="status"></p>
    <p><button class="btn btn--ghost" type="button" data-close>${T("Close", "Cerrar")}</button></p>`;
  const msg = d.querySelector("[data-msg]");
  d.querySelector("[data-dl]").addEventListener("click", () => {
    const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine(k)) data[k] = localStorage.getItem(k); }
    const blob = new Blob([JSON.stringify({ app: "spain-2027", version: 1, saved: new Date().toISOString(), data }, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "spain-2027-progress-" + new Date().toISOString().slice(0, 10) + ".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    msg.textContent = T("Done! Look in your Downloads folder.", "¡Listo! Mira en tu carpeta de Descargas.");
  });
  d.querySelector("[data-file]").addEventListener("change", async ev => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); if (j.app !== "spain-2027" || !j.data) throw 0;
      if (!confirm(T("Replace the progress on this device with the file?", "¿Reemplazar el progreso de este dispositivo con el archivo?"))) return;
      const del = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine(k)) del.push(k); } del.forEach(k => localStorage.removeItem(k));
      Object.entries(j.data).forEach(([k, v]) => { if (mine(k) && typeof v === "string") localStorage.setItem(k, v); });
      msg.textContent = T("Progress loaded! Reloading...", "¡Progreso cargado! Recargando..."); setTimeout(() => location.reload(), 800);
    } catch { msg.textContent = T("That file is not a Spain 2027 progress file.", "Ese archivo no es un archivo de progreso de Spain 2027."); }
  });
  d.showModal();
}

export function openReset() {
  const who = playerName(), a = 6 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
  let d = document.getElementById("reset-dlg"); if (d) d.remove();
  d = document.createElement("dialog"); d.id = "reset-dlg"; d.className = "lightbox qdlg";
  d.innerHTML = `<form method="dialog" class="dlg__body"><h2>${T("Erase all progress?", "¿Borrar todo el progreso?")}</h2>
    <p><strong>${T("Clicking this button will erase all progress, are you sure?", "Pulsar este botón borrará todo el progreso, ¿seguro?")}</strong></p>
    <p>${T(`This clears the games, XP, badges, streak and cards for ${esc(who)} on this device. It cannot be undone.`, `Esto borra los juegos, el XP, las insignias, la racha y las tarjetas de ${esc(who)} en este dispositivo. No se puede deshacer.`)}</p>
    <p>${T("To continue, solve this multiplication:", "Para continuar, resuelve esta multiplicación:")} <strong class="reset-sum">${a} × ${b} = ?</strong></p>
    <p><label class="sr-only" for="reset-ans">${T("Answer", "Respuesta")}</label><input id="reset-ans" class="reset-input" type="number" inputmode="numeric" autocomplete="off"></p>
    <p id="reset-msg" class="muted" role="status"></p>
    <p class="dlg__actions"><button class="btn btn--ghost" value="cancel">${T("No, keep my progress", "No, conservar mi progreso")}</button> <button class="btn" type="button" id="reset-go">${T("Yes, erase it", "Sí, borrarlo")}</button></p></form>`;
  document.body.appendChild(d); d.showModal();
  d.querySelector("#reset-go").addEventListener("click", () => {
    if (+d.querySelector("#reset-ans").value === a * b) { removePlayerData(playerId()); location.reload(); }
    else d.querySelector("#reset-msg").textContent = T("That is not the answer. Nothing was erased.", "Esa no es la respuesta. No se ha borrado nada.");
  });
  d.addEventListener("close", () => d.remove());
}

export { win as gameWin, miss as gameMiss };

/* ---------- first visit: ask the name, and use it everywhere the young explorer is mentioned ---------- */
export function askName() {
  if (document.getElementById("name-dlg")) return;
  const d = document.createElement("dialog"); d.id = "name-dlg"; d.className = "lightbox qdlg";
  const known = players();
  d.innerHTML = `<form method="dialog" class="dlg__body"><h2>${T("Welcome! What is your name?", "¡Bienvenido! ¿Cómo te llamas?")}</h2>
    <p class="muted">${T("The website will use your name for your explorer card and your missions. You can change it later.", "La web usará tu nombre en tu carné de explorador y en tus misiones. Puedes cambiarlo después.")}</p>
    <p><label class="sr-only" for="nm">${T("Your name", "Tu nombre")}</label><input id="nm" class="reset-input" style="width:100%" maxlength="20" autocomplete="off" placeholder="${T("Type your name", "Escribe tu nombre")}"></p>
    <p><label><input type="checkbox" id="nm-kid"> ${T("I am a child (under 12)", "Soy un niño o niña (menos de 12 años)")}</label></p>
    <p><button class="btn btn--lg" type="button" id="nm-go">${T("Let's go!", "¡Vamos!")}</button></p>
    <p class="muted">${T("Already playing here? Tap your name:", "¿Ya juegas aquí? Toca tu nombre:")}</p>
    <div class="player-list">${known.map(p => `<button class="opt" type="button" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join("")}</div></form>`;
  document.body.appendChild(d); d.showModal(); d.addEventListener("cancel", e => e.preventDefault());
  const finish = id => { localStorage.setItem(CUR_KEY, id); localStorage.setItem("spain27-player-chosen", "1"); location.reload(); };
  d.querySelector("#nm-go").addEventListener("click", () => {
    const name = d.querySelector("#nm").value.trim().slice(0, 20); if (!name) { d.querySelector("#nm").focus(); return; }
    const list = players(), hit = list.find(p => p.name.toLowerCase() === name.toLowerCase());
    if (hit) return finish(hit.id);
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 12) || "p" + Date.now().toString(36);
    list.push({ id: list.some(p => p.id === id) ? id + Date.now().toString(36).slice(-3) : id, name, kid: d.querySelector("#nm-kid").checked });
    localStorage.setItem(PL_KEY, JSON.stringify(list)); finish(list[list.length - 1].id);
  });
  d.querySelector("#nm").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); d.querySelector("#nm-go").click(); } });
  d.querySelectorAll(".player-list .opt").forEach(b => b.addEventListener("click", () => finish(b.dataset.id)));
}
/* replace the word Leo with the current player's name in the explorer-facing text (not in the grown-up trip plan, where Leo is a real traveller) */
function personalize() {
  const name = (() => { try { return playerName(); } catch { return "Leo"; } })();
  if (!name || name === "Leo" || /\/plan\//.test(location.pathname)) return;
  const skip = "script,style,textarea,input,[data-who],.plan-card,.timer";
  const run = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const ns = []; while (w.nextNode()) ns.push(w.currentNode);
    ns.forEach(n => { if (/\bLeo\b/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(skip))) n.nodeValue = n.nodeValue.replace(/\bLeo\b/g, name); });
  };
  const go = () => { run(document.body); document.title = document.title.replace(/\bLeo\b/g, name); };
  go(); let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(go, 60); }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
try { if (document.readyState === "loading") addEventListener("DOMContentLoaded", personalize); else personalize(); } catch {}

/* ---------- learning breaks for young players: after a game, earn some XP by learning before the next one; a daily limit of games ---------- */
const GAME_XP_BREAK = 8, GAMES_PER_DAY = 4;
const gKey = () => pk("spain27-gate"), today = () => dayKey(new Date());
export function noteGamePlayed() {
  if (!isKid()) return; const g = JSON.parse(localStorage.getItem(gKey()) || "{}");
  const n = g.day === today() ? (g.n || 0) + 1 : 1; localStorage.setItem(gKey(), JSON.stringify({ day: today(), n, needXp: progress().xp + GAME_XP_BREAK }));
}
function gateCheck() {
  if (!isKid() || !/\/games\/(?!index)[^/]+\.html$/.test(location.pathname) || !chosen()) return;
  const g = JSON.parse(localStorage.getItem(gKey()) || "{}"); if (!g.day) return; const xp = progress().xp, sameDay = g.day === today();
  const tooMany = sameDay && g.n >= GAMES_PER_DAY, needLearn = g.needXp && xp + (progress().bank || 0) < g.needXp && sameDay;
  if (!tooMany && !needLearn) return;
  const o = document.createElement("div"); o.className = "gate"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  const base = ROOT;
  o.innerHTML = tooMany ? `<div class="gate__box"><h2>${T("Great playing today!", "¡Qué bien has jugado hoy!")}</h2><p>${T(`You played ${g.n} games. Time for a rest, a book or a walk. You can still learn: read fact cards and do quizzes.`, `Has jugado ${g.n} juegos. Es hora de descansar, leer o pasear. Aún puedes aprender: lee tarjetas y haz cuestionarios.`)}</p>
      <p><a class="btn btn--lg" href="${base}learn/">${T("Learn cards", "Tarjetas")}</a> <a class="btn btn--lg" href="${base}quizzes/">${T("Quizzes", "Cuestionarios")}</a> <button class="btn btn--ghost" id="gate-grown" type="button">${T("Grown-up unlock", "Desbloqueo para mayores")}</button></p></div>`
    : `<div class="gate__box"><h2>${T("Learning break!", "¡Descanso para aprender!")}</h2><p>${T(`Before the next game, earn ${Math.max(1, g.needXp - xp)} more XP by learning: read a fact card or do a quiz.`, `Antes del siguiente juego, gana ${Math.max(1, g.needXp - xp)} XP más aprendiendo: lee una tarjeta o haz un cuestionario.`)}</p>
      <p><a class="btn btn--lg" href="${base}learn/">${T("Learn cards", "Tarjetas")}</a> <a class="btn btn--lg" href="${base}quizzes/">${T("Quizzes", "Cuestionarios")}</a> <a class="btn btn--ghost" href="${base}customs/">${T("Hong Kong customs", "Costumbres de Hong Kong")}</a> <button class="btn btn--ghost" id="gate-grown" type="button">${T("Grown-up unlock", "Desbloqueo para mayores")}</button></p></div>`;
  document.body.appendChild(o);
  o.querySelector("#gate-grown").addEventListener("click", () => { const a = 12 + Math.floor(Math.random() * 6), b = 6 + Math.floor(Math.random() * 4); const v = prompt(T(`Grown-up check: what is ${a} × ${b}?`, `Comprobación para mayores: ¿cuánto es ${a} × ${b}?`)); if (v !== null && +v === a * b) { localStorage.setItem(gKey(), JSON.stringify({ day: today(), n: 0, needXp: 0 })); o.remove(); } });
}
try { if (document.readyState === "loading") addEventListener("DOMContentLoaded", gateCheck); else gateCheck(); } catch {}

/* ---------- "everything done" check for young players ----------
   The other-language challenge (and the Spanish word builder, and the English-and-Spanish quiz) only open once the player has finished
   every game, every quiz and collected every card. Words and the two-languages quiz are not counted, since they are the unlock. */
const GAME_IDS = ["memory", "jigsaw", "spy", "sort", "market", "spain", "airport", "time", "journey"];
export async function completion() {
  const [Q, L] = await Promise.all([fetch(ROOT + "data/quizzes.json").then(r => r.json()), fetch(ROOT + "data/learn.json").then(r => r.json())]);
  const p = progress(), qs = Q.quizzes.filter(q => q.id !== "two-languages"), cards = L.topics.map(t => t.id);
  const r = { games: [GAME_IDS.filter(g => p.done[g]).length, GAME_IDS.length], quizzes: [qs.filter(q => p.done["quiz-" + q.id]).length, qs.length], cards: [cards.filter(c => p.facts[c]).length, cards.length] };
  r.all = r.games[0] === r.games[1] && r.quizzes[0] === r.quizzes[1] && r.cards[0] === r.cards[1];
  if (r.all && !p.allDone && isKid()) { p.allDone = true; p.capAt = p.xp; try { localStorage.setItem(kKey(), JSON.stringify(p)); } catch {} toast(T("Everything finished! Now switch language with the flags to unlock more XP and the word builder.", "¡Todo terminado! Ahora cambia de idioma con las banderas para desbloquear más XP y el constructor de palabras.")); }
  return r;
}
async function lockCheck() {
  if (!isKid() || !chosen()) return; setTimeout(() => completion().catch(() => {}), 1500);
  const locked = /\/games\/words\.html$/.test(location.pathname) || /\/quizzes\/play\.html$/.test(location.pathname) && new URLSearchParams(location.search).get("q") === "two-languages";
  if (!locked || progress().allDone) return;
  const c = await completion().catch(() => null); if (!c || c.all) return;
  const o = document.createElement("div"); o.className = "gate"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = `<div class="gate__box"><h2>${T("This opens later!", "¡Esto se abre más adelante!")}</h2><p>${T("The other-language games and quizzes open when you have finished everything in your first language: all the games, all the quizzes and all the cards.", "Los juegos y cuestionarios del otro idioma se abren cuando termines todo en tu primer idioma: todos los juegos, todos los cuestionarios y todas las tarjetas.")}</p>
    <ul><li>${T("Games", "Juegos")}: ${c.games[0]} / ${c.games[1]}</li><li>${T("Quizzes", "Cuestionarios")}: ${c.quizzes[0]} / ${c.quizzes[1]}</li><li>${T("Cards", "Tarjetas")}: ${c.cards[0]} / ${c.cards[1]}</li></ul>
    <p><a class="btn btn--lg" href="${ROOT}games/">${T("Games", "Juegos")}</a> <a class="btn btn--lg" href="${ROOT}quizzes/">${T("Quizzes", "Cuestionarios")}</a> <a class="btn btn--lg" href="${ROOT}learn/">${T("Cards", "Tarjetas")}</a> <button class="btn btn--ghost" id="lk-grown" type="button">${T("Grown-up unlock", "Desbloqueo para mayores")}</button></p></div>`;
  document.body.appendChild(o);
  o.querySelector("#lk-grown").addEventListener("click", () => { const a = 12 + Math.floor(Math.random() * 6), b = 6 + Math.floor(Math.random() * 4); const v = prompt(T(`Grown-up check: what is ${a} × ${b}?`, `Comprobación para mayores: ¿cuánto es ${a} × ${b}?`)); if (v !== null && +v === a * b) o.remove(); });
}
try { if (document.readyState === "loading") addEventListener("DOMContentLoaded", lockCheck); else lockCheck(); } catch {}

/* "back to the quiz" bar: shown after the quiz sent you to learn something first */
function backBar() {
  let b; try { b = JSON.parse(sessionStorage.getItem("spain27-back") || "null"); } catch { b = null; } if (!b || location.pathname === b.url.split("?")[0]) return;
  const bar = document.createElement("div"); bar.className = "backbar"; bar.innerHTML = `<span>${T("Done learning? Press the button and the quiz opens:", "¿Has terminado de aprender? Pulsa el botón y se abre el cuestionario:")} <strong>${esc(b.title)}</strong></span> <a class="btn" href="${esc(b.url)}">${T("Take the quiz", "Hacer el cuestionario")}</a> <button class="btn btn--ghost" type="button" aria-label="${T("Close", "Cerrar")}">×</button>`;
  document.body.appendChild(bar); bar.querySelector("button").onclick = () => { sessionStorage.removeItem("spain27-back"); bar.remove(); }; bar.querySelector("a").onclick = () => { sessionStorage.removeItem("spain27-back"); if (b.id) { const k = pk("spain27-quizok"), o = JSON.parse(localStorage.getItem(k) || "{}"); o[b.id] = 1; localStorage.setItem(k, JSON.stringify(o)); } };
}
try { if (document.readyState === "loading") addEventListener("DOMContentLoaded", backBar); else backBar(); } catch {}
