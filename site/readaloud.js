/* Read aloud, everywhere: a button that is always visible, a first-time set-up (voice and download), and a speaker button next to every heading.
   The natural voice downloads once (about 60 to 80 MB) and then works without internet. */
import { speak, stopSpeaking, ttsEnabled, setTTS, setVoicePrefs } from "../engine/accessibility.js?v=2";
const ES = (localStorage.getItem("dl-lang") || "en") === "es", L = (en, es) => ES ? es : en;
const SVG = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const clean = el => { const c = el.cloneNode(true); c.querySelectorAll("button, canvas, input, select, textarea, svg, script, style, .a11y-speak, [hidden], .mapprev, dialog").forEach(x => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); };

/* ---- first-time set-up ---- */
function setup(after) {
  let d = document.getElementById("ra-dlg"); if (d) d.remove(); d = document.createElement("dialog"); d.id = "ra-dlg"; d.className = "lightbox qdlg";
  d.innerHTML = `<div class="dlg__body"><p class="eyebrow eyebrow--dot">${L("Read aloud", "Lectura en voz alta")}</p><h2>${L("Let the website read to you", "Deja que la web te lea")}</h2>
    <p>${L("Press any speaker button and the text is read out loud. Choose how you want it to sound. The first time, the natural voice downloads once (about 60 to 80 MB), then it works without internet.", "Pulsa cualquier botón de altavoz y el texto se lee en voz alta. Elige cómo quieres que suene. La primera vez, la voz natural se descarga una sola vez (unos 60 a 80 MB) y luego funciona sin internet.")}</p>
    <fieldset class="ra-set"><legend>${L("Which voice?", "¿Qué voz?")}</legend><label><input type="radio" name="ra-nat" value="1" checked> ${L("Natural voice (best sound, downloads once)", "Voz natural (suena mejor, se descarga una vez)")}</label><label><input type="radio" name="ra-nat" value="0"> ${L("My device's own voice (no download)", "La voz de mi dispositivo (sin descarga)")}</label></fieldset>
    <fieldset class="ra-set"><legend>${L("Woman's or man's voice?", "¿Voz de mujer o de hombre?")}</legend><label><input type="radio" name="ra-g" value="female" checked> ${L("Woman", "Mujer")}</label><label><input type="radio" name="ra-g" value="male"> ${L("Man", "Hombre")}</label></fieldset>
    <p class="cluster"><button class="btn btn--lg" id="ra-go" type="button">${L("Turn on read aloud", "Activar la lectura en voz alta")}</button><button class="btn btn--ghost" id="ra-no" type="button">${L("Not now", "Ahora no")}</button></p></div>`;
  document.body.appendChild(d); d.showModal();
  d.querySelector("#ra-no").onclick = () => { d.close(); d.remove(); };
  d.querySelector("#ra-go").onclick = () => {
    const nat = d.querySelector('[name="ra-nat"]:checked').value === "1", g = d.querySelector('[name="ra-g"]:checked').value;
    setVoicePrefs({ natural: nat, esGender: g, enGender: g }); setTTS(true); d.close(); d.remove(); updateFab();
    setTimeout(() => (after && after()) || speak(L("Read aloud is on. Press the speaker next to any title to hear it.", "La lectura en voz alta está activada. Pulsa el altavoz junto a cualquier título para oírlo.")), 150);
  };
}
document.addEventListener("readaloud-setup", e => setup(() => { const t = e.detail && e.detail.text; if (t) speak(t); }));

/* ---- the always-visible button ---- */
const fab = document.createElement("div"); fab.className = "ra-fab";
fab.innerHTML = `<button type="button" class="ra-fab__main" id="ra-main">${SVG}<span>${L("Read aloud", "Leer en voz alta")}</span></button><button type="button" class="ra-fab__set" id="ra-set" aria-label="${L("Read aloud settings", "Ajustes de lectura en voz alta")}" title="${L("Read aloud settings", "Ajustes de lectura en voz alta")}">⚙</button>`;
document.body.appendChild(fab);
let reading = false;
function updateFab() { fab.querySelector("#ra-main span").textContent = "";
  fab.querySelector("#ra-main").title = reading ? L("Stop reading", "Parar lectura") : ttsEnabled() ? L("Read this section", "Leer esta sección") : L("Read aloud", "Leer en voz alta"); fab.classList.toggle("on", ttsEnabled()); }
function currentBlock() {
  const sel = String(getSelection()||"").trim(); if (sel) return sel;
  const e = document.elementFromPoint(innerWidth / 2, innerHeight * 0.45); const b = e && e.closest("p, li, blockquote, .card, .plan-card, .tile, .callout, h2, h3");
  return b ? clean(b) : "";
}
function currentSection() {
  const cands = [...document.querySelectorAll("main section.block, main article.card, main .card, main section")].filter(s => !s.hidden && !s.closest("[hidden]") && s.getClientRects().length);
  const mid = innerHeight * 0.45; let best = null, bd = 1e9;
  cands.forEach(s => { const r = s.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 40) return; const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if (d < bd || (d === bd && r.height < best.getBoundingClientRect().height)) { bd = d; best = s; } });
  return best || document.querySelector("main");
}
fab.querySelector("#ra-main").addEventListener("click", () => {
  if (reading) { stopSpeaking(); reading = false; updateFab(); return; }
  if (!ttsEnabled()) { setup(); return; }
  const txt = currentBlock().slice(0, 700); if (!txt) return; speak(txt); reading = true; updateFab(); setTimeout(() => { reading = false; updateFab(); }, Math.min(60000, txt.length * 90));
});
fab.querySelector("#ra-set").addEventListener("click", () => setup());
updateFab();

/* ---- a speaker button beside every heading ---- */
function addSpeakers() {
  document.querySelectorAll("main h1, main h2, main h3").forEach(h => {
    if (h.dataset.ra || h.closest("dialog, .hud, .arcade, .gate, .ra-fab, #name-dlg") || h.querySelector(".a11y-speak") || !h.textContent.trim()) return; h.dataset.ra = "1";
    const box = h.closest("article, .card, section") || h.parentElement;
    const get = () => { let t = h.textContent.trim() + ". "; if (h.tagName === "H1") { const l = document.querySelector("main .lede:not([hidden])"); t += l ? clean(l) : ""; } else t += clean(box).replace(h.textContent.trim(), "").slice(0, 1300); return t; };
    const b = document.createElement("button"); b.type = "button"; b.className = "a11y-speak a11y-speak--auto"; b.setAttribute("aria-label", L("Read this aloud", "Leer esto en voz alta")); b.title = L("Read this aloud", "Leer esto en voz alta"); b.innerHTML = SVG;
    b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); if (!ttsEnabled()) { setup(() => speak(get())); return; } speak(get()); });
    h.append(" ", b);
  });
}
addSpeakers(); let tm = 0; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(addSpeakers, 400); }).observe(document.body, { childList: true, subtree: true });
