/* Helpers shared by the grown-ups' planning pages: AI badges, thumbnails, NZ$ ranges, sub-menu, "done" ticks with XP. */
import { ROOT, esc, mark } from "./kit.js?v=2";

export const AINAME = { chatgpt: "ChatGPT", gemini: "Gemini", claude: "Claude", perplexity: "Perplexity", copilot: "Copilot" };
export const chips = ai => (ai || []).map(a => `<span class="ai-chip ai-${a}">${AINAME[a]}</span>`).join("");
export const img = (photo, fallback, cls = "plan-thumb") => `<img class="${cls}" src="${ROOT}photos/${photo}.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='${ROOT}photos/${fallback}.jpg'">`;
const fmt = n => Math.round(n).toLocaleString("en-NZ");
export const nz = r => r == null ? `<span class="muted">not quoted</span>` : r[0] === r[1] ? `NZ$${fmt(r[0])}` : `NZ$${fmt(r[0])} to ${fmt(r[1])}`;
export const btn = (href, label, ghost = true) => `<a class="btn ${ghost ? "btn--ghost" : ""}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;

export function subnav(active) {
  const L = [["overview", "plan/", "Overview"], ["booking", "plan/booking/", "Pending to book"], ["things", "plan/things/", "Hong Kong things to do"], ["food", "plan/food/", "Where to eat"], ["maps", "plan/maps/", "Google Maps list"]];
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
