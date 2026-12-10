/* Helpers shared by the grown-ups' planning pages: AI badges, thumbnails, NZ$ ranges, sub-menu, "done" ticks with XP. */
import { ROOT, esc, mark, es } from "./kit.js?v=15";

export const AINAME = { chatgpt: "ChatGPT", gemini: "Gemini", claude: "Claude", perplexity: "Perplexity", copilot: "Copilot" };
export const chips = ai => (ai || []).map(a => `<span class="ai-chip ai-${a}" title="${AINAME[a]}"><img class="ai-logo" src="${ROOT}logos/logo-${a}.png" alt="${AINAME[a]}"></span>`).join("");
export const img = (photo, fallback, cls = "plan-thumb") => `<img class="${cls}" src="${ROOT}photos/${photo}.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='${ROOT}photos/${fallback}.jpg'">`;
const fmt = n => Math.round(n).toLocaleString("en-NZ");
export const nz = r => r == null ? `<span class="muted">not quoted</span>` : r[0] === r[1] ? `NZ$${fmt(r[0])}` : `NZ$${fmt(r[0])} to ${fmt(r[1])}`;
export const btn = (href, label, ghost = true) => `<a class="btn ${ghost ? "btn--ghost" : ""}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;

export function subnav(active) {
  const L = [["overview", "plan/", "Overview"], ["booking", "plan/booking/", "Pending to book"], ["hkstay", "plan/hk-stay/", "Where to stay in HK"], ["things", "plan/things/", "Hong Kong things to do"], ["food", "plan/food/", "Where to eat"], ["maps", "plan/maps/", "Google Maps list"], ["ontrip", "plan/ontrip/", "Whilst on the trip"], ["safety", "plan/safety/", "Safety"], ["insurance", "plan/insurance/", "Insurance"], ["customs", "customs/", "Hong Kong customs"]];
  return `<nav class="subnav" aria-label="Plan sections">${L.map(([id, p, t]) => `<a href="${ROOT}${p}" ${id === active ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;
}
/* "done" ticks, saved on this device; the first tick of each item earns XP */
const KEY = "spain27-plan-ticks";
const state = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
export const isDone = id => !!state()[id];
export const tick = (id, label) => `<label class="tick"><input type="checkbox" data-tick="${esc(id)}" ${isDone(id) ? "checked" : ""}> <span>${esc(label)}</span></label>`;
export function wireTicks(root = document, xp = 4) {
  root.addEventListener("change", ev => {
    const i = ev.target.closest("[data-tick]"); if (!i) return;
    const s = state(); s[i.dataset.tick] = i.checked; localStorage.setItem(KEY, JSON.stringify(s));
    if (i.checked) mark("missions", "tick-" + i.dataset.tick, xp);
    i.closest("article, .card")?.classList.toggle("is-ticked", i.checked);
  });
}
export const englishNote = `<p class="muted english-note">These planning pages are in English only for now.</p>`;

/* ---------- Spanish for the planning pages ----------
   The page scripts write English. When the site is in Spanish, translateDom() swaps each piece of text
   for its Spanish version from data/es.json (anything without a translation, such as place names, stays as it is). */
let MAP = {};
export async function loadEs() { if (es) MAP = await fetch(ROOT + "data/es.json").then(r => r.json()).catch(() => ({})); }
export const tr = s => (es && MAP[s]) || s;
const RULES = [
  [/^(\d) of 5 assistants:?$/, (m) => `${m[1]} de 5 asistentes${/:$/.test(m[0]) ? ":" : ""}`],
  [/^(\d) of 4 assistants$/, m => `${m[1]} de 4 asistentes`], [/^(\d) of 5:$/, m => `${m[1]} de 5:`],
  [/^\/100 overall$/, () => "/100 en total"], [/^\(criteria (\d+)\/100, agreement (\d+)\/100\)$/, m => `(criterios ${m[1]}/100, coincidencia ${m[2]}/100)`],
  [/^(\d(?:\.\d)?)-star, (.+)$/, m => `${m[1].replace(".", ",")} estrellas, ${m[2]}`],
  [/^NZ\$([\d,]+) to ([\d,]+) a night$/, m => `NZ$${m[1]} a ${m[2]} por noche`], [/^NZ\$([\d,]+) to ([\d,]+)$/, m => `NZ$${m[1]} a ${m[2]}`],
  [/^For four: (about )?(NZ\$.+)$/, m => `Para cuatro: ${m[1] ? "unos " : ""}${m[2].replace(" to ", " a ")}`.replace("NZ$", "NZ$")],
  [/^(Hot|Wet) day: (good|OK|poor|avoid)$/, m => `${m[1] === "Hot" ? "Día de calor" : "Día de lluvia"}: ${{ good: "bien", OK: "regular", poor: "mal", avoid: "evitar" }[m[2]]}`],
  [/^(.+) \((\d+)\)$/, m => MAP[m[1]] ? `${MAP[m[1]]} (${m[2]})` : null],
  [/^(.+), (Fri 11 June 2027|Mon 12 July 2027):$/, m => (MAP[m[1]] && MAP[m[2]]) ? `${MAP[m[1]]}, ${MAP[m[2]]}:` : null],
];
export function translateDom(rootEl = document.body) {
  if (!es) return;
  rootEl.querySelectorAll("*").forEach(el => { if (el.children.length && el.children.length < 6 && !/^(script|style)$/i.test(el.tagName)) { const k = el.innerHTML.trim(); if (k.length > 40 && MAP[k]) el.innerHTML = MAP[k]; } });
  const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    const raw = n.nodeValue, t = raw.trim(); if (!t || /^(script|style)$/i.test(n.parentElement?.tagName || "")) return;
    let out = MAP[t];
    if (!out) for (const [re, f] of RULES) { const m = t.match(re); if (m) { out = f(m); if (out) break; } }
    if (!out && t.includes(" · near ")) { const [a, b] = t.split(" · near "); out = `${MAP[a] || a} · cerca de ${MAP[b] || b}`; }
    if (!out && t.startsWith(": ") && MAP[t.slice(2)]) out = ": " + MAP[t.slice(2)];
    if (out) n.nodeValue = raw.replace(t, out);
  });
  rootEl.querySelectorAll("[aria-label]").forEach(e => { const v = MAP[e.getAttribute("aria-label")]; if (v) e.setAttribute("aria-label", v); });
}

/* small lazy map previews (Google Maps embed by place name): only loaded when scrolled into view */
export const mapPrev = url => { try { const q = new URL(url).searchParams.get("query"); return q ? `<div class="mapprev" data-q="${esc(q)}"><span class="mapprev__ph">Map</span></div>` : ""; } catch { return ""; } };
export function mountMaps(root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const q = e.target.dataset.q; e.target.innerHTML = `<iframe title="Map: ${q}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed"></iframe>`; }), { rootMargin: "200px" });
  root.querySelectorAll(".mapprev:not([data-m])").forEach(el => { el.dataset.m = "1"; io.observe(el); });
}
