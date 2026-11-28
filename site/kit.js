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
const save = p => { try { localStorage.setItem(kKey(), JSON.stringify(p)); } catch { /* private mode */ } renderPill(); };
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
    <p><button class="btn btn--ghost" type="button" data-close>${T("Close", "Cerrar")}</button></p>`;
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
if (!chosen()) setTimeout(openPlayers, 500);
