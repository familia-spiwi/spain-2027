/* Place pages: photo gallery + "tap the right photo" game + credits.
   Used by places/hong-kong and places/vitoria (<body data-place="hk|vitoria">). */
import { getLang } from "../engine/i18n.js?v=1";
import { speakerButton, stopSpeaking } from "../engine/accessibility.js?v=3";
import { mark, award, progress, T, celebrate } from "./kit.js?v=15";

const ROOT = new URL("../", import.meta.url).href;
const es = getLang() === "es";
const place = document.body.dataset.place;
const { photos } = await fetch(ROOT + "data/photos.json").then(r => r.json());
const mine = photos.filter(p => p.place === place);
const txt = (o, f) => (es ? o[f + "_es"] : null) ?? o[f];
const e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
const short = p => `${p.author}, ${p.license}`;

/* --- gallery ---------------------------------------------------------- */
const grid = document.getElementById("gallery");
grid.innerHTML = mine.map(p => `<figure class="card photo-card" id="ph-${p.id}">
    <button class="photo-card__btn" type="button" data-id="${p.id}" aria-label="${e(txt(p, "name"))} – ${es ? "ampliar" : "enlarge"}">
      <img src="${ROOT}${p.file}" alt="${e(txt(p, "name"))}" loading="lazy" width="1200" height="800"><span class="photo-cover" aria-hidden="true"><b>?</b><small>${T("Tap to discover", "Toca para descubrir")}</small></span></button>
    <figcaption><strong>${e(txt(p, "name"))}</strong><br><span class="speak-row"><span>${e(txt(p, "caption"))}</span><span data-spk="${p.id}"></span></span>
      <small class="muted">${T("Photo:", "Foto:")} ${e(short(p))}</small></figcaption></figure>`).join("");
mine.forEach(p => grid.querySelector(`[data-spk="${p.id}"]`).append(speakerButton(() => txt(p, "name") + ". " + txt(p, "caption"))));

const cnt = document.createElement("p"); cnt.className = "meter-line"; grid.before(cnt);
const upd = () => { const f = progress().found, n = mine.filter(p => f[p.id]).length; cnt.innerHTML = `<strong>${T("Photos discovered", "Fotos descubiertas")}: ${n} / ${mine.length}</strong><span class="meter"><i style="width:${Math.round(n / mine.length * 100)}%"></i></span>`;
  grid.querySelectorAll(".photo-card").forEach(c => { const found = !!f[c.querySelector("[data-id]").dataset.id]; c.classList.toggle("is-found", found); c.classList.toggle("is-covered", !found); c.classList.remove("is-uncovering"); }); };
upd();
const dlg = document.getElementById("lightbox");
grid.addEventListener("click", ev => {
  const b = ev.target.closest(".photo-card__btn"); if (!b) return;
  const p = mine.find(x => x.id === b.dataset.id);
  const fig = b.closest(".photo-card");
  if (fig.classList.contains("is-covered")) { fig.classList.add("is-uncovering"); mark("found", p.id, 1); setTimeout(() => { upd(); celebrate(b); }, 900); return; }
  dlg.querySelector("img").src = ROOT + p.file; dlg.querySelector("img").alt = txt(p, "name");
  dlg.querySelector("p").innerHTML = `<strong>${e(txt(p, "name"))}</strong> – ${e(txt(p, "caption"))}<br><small>${T("Photo:", "Foto:")} ${e(short(p))}</small>`;
  dlg.showModal(); mark("found", p.id, 1); upd();
});
dlg.addEventListener("click", ev => { if (ev.target === dlg || ev.target.closest("[data-close]")) dlg.close(); });

/* --- tap the right photo ---------------------------------------------- */
const box = document.getElementById("challenge");
const ROUNDS = 8;
let round = 0, stars = 0, order = [];
function start() { order = shuffle(mine).slice(0, ROUNDS); round = 0; stars = 0; next(); }
function next() {
  stopSpeaking();
  if (round >= order.length) return end();
  const target = order[round];
  const choices = shuffle([target, ...shuffle(mine.filter(p => p.id !== target.id && txt(p, "name") !== txt(target, "name"))).slice(0, 3)]);
  const prompt = (es ? "Toca la foto de: " : "Tap the photo of: ") + txt(target, "name");
  box.innerHTML = `<p class="eyebrow eyebrow--dot">${es ? "Reto de fotos" : "Photo challenge"} ${round + 1}/${order.length} · ${es ? "Estrellas" : "Stars"}: ${stars}</p>
    <p class="quiz__q"><span>${e(prompt)}</span><span id="pspk"></span></p>
    <div class="pick-grid">${choices.map(c => `<button class="pick" type="button" data-id="${c.id}"><img src="${ROOT}${c.file}" alt="${e(txt(c, "name"))}" loading="lazy"></button>`).join("")}</div>
    <p class="quiz__fb" id="pfb" hidden></p>`;
  document.getElementById("pspk").append(speakerButton(() => prompt));
  let tries = 0;
  box.querySelectorAll(".pick").forEach(b => b.addEventListener("click", () => {
    const fb = document.getElementById("pfb"); fb.hidden = false;
    if (b.dataset.id === target.id) {
      b.classList.add("is-right"); if (tries === 0) stars++;
      fb.textContent = (es ? "¡Correcto! " : "Correct! ") + txt(target, "caption");
      box.querySelectorAll(".pick").forEach(x => x.disabled = true);
      setTimeout(() => { round++; next(); }, 1800);
    } else {
      tries++; b.classList.add("is-wrong"); b.disabled = true;
      fb.textContent = es ? "¡Casi! Prueba otra foto." : "Nearly! Try another photo.";
    }
  }));
}
function end() {
  award("photo-" + place, stars >= 7 ? 3 : stars >= 4 ? 2 : 1);
  box.innerHTML = `<h3>${es ? `¡Has ganado ${stars} de ${order.length} estrellas a la primera!` : `You got ${stars} of ${order.length} stars on the first try!`}</h3>
    <p class="stars" aria-hidden="true"><span class="star-on">${"★".repeat(Math.min(stars, 8))}</span></p>
    <p><button class="btn btn--lg" id="again">${es ? "Jugar otra vez" : "Play again"}</button></p>`;
  document.getElementById("again").onclick = start;
}
start();

/* --- credits for this page's photos ------------------------------------ */
document.getElementById("credits").innerHTML = mine.map(p =>
  `<li>${e(txt(p, "name"))} – ${e(p.author)}, <a href="${e(p.source)}" target="_blank" rel="noopener">${e(p.license)}</a> (Wikimedia Commons)</li>`).join("");

{ const h = decodeURIComponent(location.hash.slice(1)), el = h && document.getElementById(h); if (el && el.classList.contains("photo-card")) { el.classList.add("is-target"); setTimeout(() => el.scrollIntoView({ block: "center" }), 400); } }
